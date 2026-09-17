// Carsai LMS — API do instalador / wizard de configuração
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { db, findProfileByEmail } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

async function isAdminSession() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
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

export async function GET() {
  return NextResponse.json({
    installed: await isInstalled(),
    supabaseConfigured: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    steps: ['vercel', 'test_supabase', 'import_schema', 'create_admin', 'seed_settings', 'firebase'],
  })
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'installer', 60, 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  // ─── Testar ligação ao Supabase ───────────────────────────────
  if (action === 'test_supabase') {
    const { url, service_key } = body
    try {
      const clean = String(url).replace(/\/$/, '')
      const r = await fetch(`${clean}/rest/v1/?apikey=${service_key}`, {
        headers: { apikey: service_key, Authorization: `Bearer ${service_key}` },
      })
      if (!r.ok) return NextResponse.json({ ok: false, error: `HTTP ${r.status}` })
      return NextResponse.json({ ok: true, message: 'Ligação ao Supabase bem-sucedida' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha de ligação' })
    }
  }

  // ─── Testar e importar schema via ligação Postgres ───────────
  if (action === 'import_schema') {
    const { db_url } = body
    try {
      const fs = await import('fs')
      const path = await import('path')
      const sqlPath = path.join(process.cwd(), 'supabase', 'schema.sql')
      if (!fs.existsSync(sqlPath)) return NextResponse.json({ ok: false, error: 'schema.sql não encontrado' })
      const sql = fs.readFileSync(sqlPath, 'utf8')
      const pg = await import('pg')
      const client = new pg.Client({
        connectionString: String(db_url),
        ssl: String(db_url).includes('localhost') || String(db_url).includes('127.0.0.1') ? false : { rejectUnauthorized: false },
      })
      await client.connect()
      await client.query(sql)
      await client.end()
      return NextResponse.json({ ok: true, message: 'Schema importado com sucesso (28 tabelas + RLS)' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha na importação' })
    }
  }

  if (action === 'test_db') {
    const { db_url } = body
    try {
      const pg = await import('pg')
      const client = new pg.Client({
        connectionString: String(db_url),
        ssl: String(db_url).includes('localhost') || String(db_url).includes('127.0.0.1') ? false : { rejectUnauthorized: false },
      })
      await client.connect()
      const r = await client.query('select version()')
      await client.end()
      return NextResponse.json({ ok: true, version: r.rows[0]?.version?.slice(0, 60) })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha de ligação' })
    }
  }

  // ─── Criar conta admin ────────────────────────────────────────
  if (action === 'create_admin') {
    const { url, service_key, name, email, password } = body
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
    const { url, service_key, settings } = body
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
      const lines = Object.entries(envs || {}).map(([k, v]) => `${k}=${String(v).replace(/\n/g, '\\n')}`)
      fs.writeFileSync(envPath, lines.join('\n') + '\n')
      return NextResponse.json({ ok: true, message: '.env.local guardado — reinicie o servidor para aplicar' })
    } catch (e) {
      return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Falha ao guardar' })
    }
  }

  return NextResponse.json({ ok: false, error: 'Acção desconhecida' }, { status: 400 })
}
