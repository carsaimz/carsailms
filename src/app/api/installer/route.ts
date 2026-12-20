// Carsai LMS — API do instalador / wizard de configuração
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { db, findProfileByEmail } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { normalizePostgresUrl, pgDirectHostIssue, pgConfig } from '@/lib/db-url'
import { getSupabaseAccessToken, getSupabaseDbUrl, getSupabaseProjectRef, getSupabasePublishableKey, getSupabaseSecretKey, getSupabaseUrl, hasIntegrationPostgres, supabaseEnvSources } from '@/lib/env-supabase'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

async function isAdminSession() {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return false
  if (session.t) {
    const { verifySupabaseToken } = await import('@/lib/server-db')
    const su = await verifySupabaseToken(session.t)
    return su?.profile?.role === 'admin'
  }
  return false
}

async function isInstalled() {
  try {
     
    const res = await db().from('site_settings').select('*').eq('key', 'installed').maybeSingle().then((r: any) => r)
    return res.data?.value === true
  } catch { return false }
}

async function installerAuthorized(req: NextRequest): Promise<boolean> {
  if (await isAdminSession()) return true
  const configured = process.env.INSTALLER_SECRET || ''
  const supplied = req.headers.get('x-installer-secret') || ''
  if (configured.length < 32 || supplied.length !== configured.length) return false
  try { return crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(configured)) } catch { return false }
}

export async function GET() {
  // v2.25: o wizard reutiliza as credenciais do ambiente (.env local / Vercel) sem
  // pedir outra vez — apenas valores públicos (URL/anon) voltam ao cliente;
  // segredos (service key/db url/access token) são usados só server-side
  const env = {
    supabaseUrl: getSupabaseUrl() || null,
    anonKey: getSupabasePublishableKey() || null,
    serviceConfigured: !!getSupabaseSecretKey(),
    dbUrlConfigured: !!getSupabaseDbUrl(),
    accessTokenConfigured: !!getSupabaseAccessToken(),
    projectRef: getSupabaseProjectRef() || null,
    integrationPostgres: hasIntegrationPostgres(),
    // v3.0.0: de onde veio cada credencial («oficial» integração / «manual»)
    sources: supabaseEnvSources(),
    aiConfigured: !!(process.env.OPENROUTER_API_KEY || process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY),
  }
  return NextResponse.json({
    installed: await isInstalled(),
    supabaseConfigured: !!env.supabaseUrl,
    env,
    steps: ['vercel', 'test_supabase', 'apply_schema', 'create_admin', 'seed_settings', 'firebase'],
  })
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'installer', 60, 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  // Todas as operações podem testar endpoints externos, escrever configuração
  // ou criar contas privilegiadas. O bootstrap usa um segredo configurado fora
  // do request; instalações existentes podem usar uma sessão de administrador.
  if (!(await installerAuthorized(req))) {
    return NextResponse.json(
      { ok: false, error: process.env.INSTALLER_SECRET ? 'Autorização do instalador necessária' : 'INSTALLER_SECRET não configurado' },
      { status: process.env.INSTALLER_SECRET ? 401 : 503 },
    )
  }

  // ─── Testar ligação ao Supabase ───────────────────────────────
  if (action === 'test_supabase') {
    // v3.0.0: os campos vazios caem no AMBIENTE (oficial primeiro, manual
    // depois — getSupabaseUrl/getSupabaseSecretKey) — o wizard usa as
    // variáveis da integração sem pedir para as colar outra vez.
    const url = String(body.url || getSupabaseUrl() || '').trim()
    const serviceKey = String(body.service_key || getSupabaseSecretKey() || '').trim()
    if (!url || !serviceKey) {
      return NextResponse.json({ ok: false, error: 'Sem credenciais — preencha URL e service key, ou configure-as no ambiente (.env/Vercel)' })
    }
    try {
      const clean = url.replace(/\/$/, '')
      const r = await fetch(`${clean}/rest/v1/?apikey=${serviceKey}`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      })
      if (!r.ok) return NextResponse.json({ ok: false, error: `HTTP ${r.status}` })
      return NextResponse.json({ ok: true, message: 'Ligação ao Supabase bem-sucedida' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha de ligação' })
    }
  }

  // ─── Aplicar o schema (v2.25) — sem SQL Editor do Supabase ───
  // Fontes, por ordem: db_url do pedido → SUPABASE_DB_URL (env) →
  // Management API (SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF).
  // Se o site já está instalado, exige sessão de admin.
  if (action === 'apply_schema' || action === 'import_schema') {
    const { db_url } = body
    if (await isInstalled() && !(await isAdminSession())) {
      return NextResponse.json({ ok: false, error: 'Sessão de administrador necessária' })
    }
    try {
      const fs = await import('fs')
      const path = await import('path')
      const sqlPath = path.join(process.cwd(), 'supabase', 'schema.sql')
      if (!fs.existsSync(sqlPath)) return NextResponse.json({ ok: false, error: 'schema.sql não encontrado' })
      const sql = fs.readFileSync(sqlPath, 'utf8')

      const viaBody = String(db_url || '').trim()
      const viaEnv = getSupabaseDbUrl().trim()
      const viaMgmt = getSupabaseAccessToken().trim()
      const ref = String(body.project_ref || '').trim() || getSupabaseProjectRef()

      if (viaBody || viaEnv) {
        // v2.121: senhas com #, @, espaços já não partem o parser de URL do pg
        const cs = normalizePostgresUrl(viaBody || viaEnv)
        const pg = await import('pg')
        const client = new pg.Client(pgConfig(cs, 15000))
        try {
          await client.connect()
          await client.query(sql)
          await client.end()
          return NextResponse.json({ ok: true, via: viaBody ? 'db_url' : 'env', message: 'Schema aplicado com sucesso (todas as tabelas + RLS)' })
        } catch (e) {
          await client.end().catch(() => {})
          // v2.123: host directo do Supabase é apenas IPv6 (serverless só tem IPv4)
          const msg = e instanceof Error ? e.message : String(e)
          if (pgDirectHostIssue(msg)) {
            return NextResponse.json({ ok: false, error: `O host directo db.<ref>.supabase.co não responde por IPv4 (${msg.slice(0, 120)}) — ligações directas do Supabase são apenas IPv6. Usa a connection string do SESSION POOLER (Dashboard do Supabase → Connect → Session pooler; porta 5432, utilizador postgres.<ref>) ou aplica o schema via Management API (SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF).` })
          }
          return NextResponse.json({ ok: false, error: `Falha de ligação: ${msg.slice(0, 200)}` })
        }
      }

      if (viaMgmt && ref) {
        // Supabase Management API — executa o SQL no projecto sem SQL Editor
        const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${viaMgmt}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: sql }),
        })
        if (!r.ok) {
          const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string }
          return NextResponse.json({ ok: false, error: j.message || j.error || `Management API HTTP ${r.status}` })
        }
        return NextResponse.json({ ok: true, via: 'management_api', message: 'Schema aplicado via Management API (todas as tabelas + RLS)' })
      }

      return NextResponse.json({
        ok: false,
        error: 'Sem fonte de ligação — preenche a connection string, ou define SUPABASE_DB_URL, as variáveis POSTGRES_* da integração Supabase↔Vercel, ou (SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF) no .env/Vercel',
      })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha na aplicação do schema' })
    }
  }

  if (action === 'test_db') {
    const { db_url } = body
    const pg = await import('pg')
    // v2.121: normaliza a connection string — senha com # não é mais «Invalid URL»
    const cs = normalizePostgresUrl(String(db_url || '').trim())
    if (!cs) return NextResponse.json({ ok: false, error: 'Connection string vazia' })
    const client = new pg.Client(pgConfig(cs, 15000))
    try {
      await client.connect()
      const r = await client.query('select version()')
      await client.end()
      return NextResponse.json({ ok: true, version: r.rows[0]?.version?.slice(0, 60) })
    } catch (e) {
      await client.end().catch(() => {})
      // v2.123: orientação do session pooler quando o host directo não responde
      const msg = e instanceof Error ? e.message : 'Falha de ligação'
      if (pgDirectHostIssue(msg)) {
        return NextResponse.json({ ok: false, error: `O host directo db.<ref>.supabase.co não responde por IPv4 (${msg.slice(0, 120)}) — ligações directas do Supabase são apenas IPv6. Usa a connection string do SESSION POOLER (Dashboard do Supabase → Connect → Session pooler; porta 5432, utilizador postgres.<ref>).` })
      }
      return NextResponse.json({ ok: false, error: msg.slice(0, 200) })
    }
  }

  // ─── Criar conta admin ────────────────────────────────────────
  if (action === 'create_admin') {
    // v3.0.0: fallback ao ambiente quando os campos vêm vazios (oficial → manual)
    const url = String(body.url || getSupabaseUrl() || '').trim()
    const service_key = String(body.service_key || getSupabaseSecretKey() || '').trim()
    const { name, email, password } = body
    if (!url || !service_key) {
      return NextResponse.json({ ok: false, error: 'Sem credenciais do Supabase — preencha o passo da base de dados ou configure o ambiente' })
    }
    try {
      const admin = createClient(String(url).replace(/\/$/, ''), service_key, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
      const existing = await findProfileByEmail(email)
      if (existing) return NextResponse.json({ ok: false, error: 'Este e-mail já tem conta' })
      const { data, error } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { full_name: name },
      })
      if (error) return NextResponse.json({ ok: false, error: error.message })
      const uid = data.user!.id
      const { error: pErr } = await admin.from('profiles').upsert({
        id: uid, full_name: name, email, role: 'admin', status: 'active',
      })
      if (pErr) return NextResponse.json({ ok: false, error: pErr.message })
      return NextResponse.json({ ok: true, uid, message: 'Conta de administrador criada' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha ao criar admin' })
    }
  }

  // ─── Guardar configurações iniciais ──────────────────────────
  if (action === 'seed_settings') {
    // v3.0.0: fallback ao ambiente quando os campos vêm vazios (oficial → manual)
    const url = String(body.url || getSupabaseUrl() || '').trim()
    const service_key = String(body.service_key || getSupabaseSecretKey() || '').trim()
    const { settings } = body
    try {
      const target = url && service_key
        ? createClient(String(url).replace(/\/$/, ''), service_key, { auth: { persistSession: false } })
        : null
      if (!target) return NextResponse.json({ ok: false, error: 'Indique a URL e a service key do Supabase' })
      const entries = Object.entries(settings || {})
      for (const [key, value] of entries) await target.from('site_settings').upsert({ key, value })
      await target.from('site_settings').upsert({ key: 'installed', value: true })
      return NextResponse.json({ ok: true, message: 'Configurações guardadas' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha ao guardar' })
    }
  }

  // ─── Vercel: testar token ─────────────────────────────────────
  if (action === 'test_vercel') {
    try {
      const r = await fetch('https://api.vercel.com/v2/user', {
        headers: { Authorization: `Bearer ${body.token}` },
      })
      if (!r.ok) return NextResponse.json({ ok: false, error: `HTTP ${r.status}` })
      const j = await r.json()
      return NextResponse.json({ ok: true, user: j.user?.username || j.user?.email })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha' })
    }
  }

  // ─── Vercel: criar projecto + variáveis de ambiente ──────────
  if (action === 'vercel_setup') {
    const { token, project_name = 'carsailms', envs, repo, team_id } = body
    const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    const team = team_id ? `?teamId=${team_id}` : ''
    try {
      // criar ou obter projecto
      let projectId: string | null = null
      const get = await fetch(`https://api.vercel.com/v9/projects/${project_name}${team}`, { headers: H })
      if (get.ok) { projectId = (await get.json()).id }
      else {
        const create = await fetch(`https://api.vercel.com/v9/projects${team}`, {
          method: 'POST', headers: H,
          body: JSON.stringify({ name: project_name, framework: 'nextjs' }),
        })
        const j = await create.json()
        if (!create.ok) return NextResponse.json({ ok: false, error: j?.error?.message || 'Falha ao criar projecto' })
        projectId = j.id
      }

      // definir variáveis de ambiente
      const envResults: string[] = []
      for (const env of envs as { key: string; value: string; target?: string[] }[]) {
        const r = await fetch(`https://api.vercel.com/v10/projects/${projectId}/env${team}`, {
          method: 'POST', headers: H,
          body: JSON.stringify({ key: env.key, value: env.value, type: 'encrypted', target: env.target || ['production', 'preview', 'development'] }),
        })
        if (r.status === 409) {
          // já existe → atualizar
          const list = await fetch(`https://api.vercel.com/v9/projects/${projectId}/env${team}`, { headers: H })
          const listJson = await list.json()
          const found = (listJson.envs || []).find((e: { key: string }) => e.key === env.key)
          if (found) {
            await fetch(`https://api.vercel.com/v9/projects/${projectId}/env/${found.id}${team}`, {
              method: 'PATCH', headers: H,
              body: JSON.stringify({ value: env.value, target: env.target || ['production', 'preview', 'development'] }),
            })
            envResults.push(`${env.key}: atualizada`)
          }
        } else if (!r.ok) {
          envResults.push(`${env.key}: ERRO HTTP ${r.status}`)
        } else {
          envResults.push(`${env.key}: criada`)
        }
      }

      return NextResponse.json({ ok: true, projectId, envResults, message: `Projecto "${project_name}" configurado no Vercel` })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha no Vercel' })
    }
  }

  // ─── Vercel: sincronizar variáveis de ambiente (upsert) ─────
  if (action === 'vercel_env_sync') {
    const { token, project_name = 'carsailms', envs, team_id } = body
    const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    const team = team_id ? `?teamId=${team_id}` : ''
    try {
      const get = await fetch(`https://api.vercel.com/v9/projects/${project_name}${team}`, { headers: H })
      if (!get.ok) return NextResponse.json({ ok: false, error: 'Projecto não encontrado no Vercel' })
      const projectId = (await get.json()).id
      const results: string[] = []
      for (const env of envs as { key: string; value: string }[]) {
        const r = await fetch(`https://api.vercel.com/v10/projects/${projectId}/env${team}`, {
          method: 'POST', headers: H,
          body: JSON.stringify({ key: env.key, value: env.value, type: 'encrypted', target: ['production', 'preview', 'development'] }),
        })
        if (r.status === 409) {
          const list = await fetch(`https://api.vercel.com/v9/projects/${projectId}/env${team}`, { headers: H })
          const listJson = await list.json()
          const found = (listJson.envs || []).find((e: { key: string }) => e.key === env.key)
          if (found) {
            const upd = await fetch(`https://api.vercel.com/v9/projects/${projectId}/env/${found.id}${team}`, {
              method: 'PATCH', headers: H,
              body: JSON.stringify({ value: env.value, target: ['production', 'preview', 'development'] }),
            })
            results.push(`${env.key}: ${upd.ok ? 'actualizada' : `ERRO HTTP ${upd.status}`}`)
          }
        } else if (!r.ok) {
          results.push(`${env.key}: ERRO HTTP ${r.status}`)
        } else {
          results.push(`${env.key}: criada`)
        }
      }
      return NextResponse.json({ ok: true, results, message: 'Variáveis de ambiente sincronizadas com a Vercel' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha no Vercel' })
    }
  }

  // ─── Vercel: disparar deploy a partir do GitHub ──────────────
  if (action === 'vercel_deploy') {
    const { token, project_name = 'carsailms', repo = 'carsaimz/carsailms', branch = 'main', team_id } = body
    const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    const team = team_id ? `?teamId=${team_id}` : ''
    try {
      const get = await fetch(`https://api.vercel.com/v9/projects/${project_name}${team}`, { headers: H })
      if (!get.ok) return NextResponse.json({ ok: false, error: 'Projecto não encontrado no Vercel' })
      const projectId = (await get.json()).id
      const r = await fetch(`https://api.vercel.com/v13/deployments${team}`, {
        method: 'POST', headers: H,
        body: JSON.stringify({
          name: project_name,
          target: 'production',
          gitSource: { type: 'github', repo, ref: branch },
        }),
      })
      const j = await r.json()
      if (!r.ok) return NextResponse.json({ ok: false, error: j?.error?.message || 'Falha no deploy (verifique a integração GitHub no Vercel)' })
      return NextResponse.json({ ok: true, url: `https://${j.url}`, message: 'Deploy iniciado' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha no deploy' })
    }
  }

  // ─── Guardar .env local (modo desenvolvimento) ───────────────
  if (action === 'save_env') {
    const { envs } = body
    try {
      const fs = await import('fs')
      const path = await import('path')
      const envPath = path.join(process.cwd(), '.env.local')
      // v3.0.0: MERGE em vez de substituição — as variáveis oficiais da
      // integração (POSTGRES_*, SUPABASE_*, …) já presentes no ficheiro
      // nunca são apagadas por um guardado parcial do wizard.
      const existing: Record<string, string> = {}
      if (fs.existsSync(envPath)) {
        for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
          const m = line.match(/^([A-Z_0-9]+)=(.*)$/)
          if (m) existing[m[1]] = m[2]
        }
      }
      Object.assign(existing, Object(envs || {}))
      const lines = Object.entries(existing).map(([k, v]) => `${k}=${String(v).replace(/\n/g, '\\n')}`)
      fs.writeFileSync(envPath, lines.join('\n') + '\n')
      return NextResponse.json({ ok: true, message: `.env.local guardado (${lines.length} variáveis, merge) — reinicie o servidor para aplicar` })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha ao guardar' })
    }
  }

  return NextResponse.json({ ok: false, error: 'Acção desconhecida' }, { status: 400 })
}
