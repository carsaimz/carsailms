#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════
// Carsai Academy — Instalador interactivo (CLI)
// Configura: Supabase (schema + admin), Firebase, Vercel (env + deploy)
// Uso: node scripts/installer.mjs
// ═══════════════════════════════════════════════════════════════
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline'
import { fileURLToPath } from 'node:url'
import crypto from 'node:crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
// v3.0.0: versão lida do package.json — o banner nunca mais envelhece sozinho
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version || '0.0.0'

const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  orange: '\x1b[38;5;208m', green: '\x1b[32m', red: '\x1b[31m', cyan: '\x1b[36m', yellow: '\x1b[33m',
}
const log = (s = '') => console.log(s)
const ok = (s) => log(`${C.green}✔${C.reset} ${s}`)
const fail = (s) => log(`${C.red}✖ ${s}${C.reset}`)
const info = (s) => log(`${C.cyan}ℹ${C.reset} ${s}`)
const title = (s) => log(`\n${C.bold}${C.orange}━━ ${s}${C.reset}`)

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const ask = (q, def = '') => new Promise((res) => {
  rl.question(`${C.bold}?${C.reset} ${q}${def ? ` ${C.dim}[${def}]${C.reset}: ` : ': '}`, (a) => res(a.trim() || def))
})
const askSecret = (q) => new Promise((res) => {
  rl.question(`${C.bold}?${C.reset} ${q} ${C.dim}(oculto)${C.reset}: `, (a) => res(a.trim()))
})

function saveEnv(envs) {
  const file = path.join(ROOT, '.env.local')
  const lines = Object.entries(envs).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`)
  fs.writeFileSync(file, lines.join('\n') + '\n')
  ok(`.env.local guardado (${lines.length} variáveis)`)
}

// ─── Testes ────────────────────────────────────────────────────
async function testSupabase(url, serviceKey) {
  const r = await fetch(`${url.replace(/\/$/, '')}/rest/v1/?apikey=${serviceKey}`, {
    headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
  })
  return r.ok
}

async function importSchema(dbUrl) {
  const sql = fs.readFileSync(path.join(ROOT, 'supabase', 'schema.sql'), 'utf8')
  const { default: pg } = await import('pg')
  const client = new pg.Client({
    connectionString: dbUrl,
    ssl: dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
  })
  await client.connect()
  await client.query(sql)
  await client.end()
}

async function createAdmin(url, serviceKey, { name, email, password }) {
  const { createClient } = await import('@supabase/supabase-js')
  const admin = createClient(url.replace(/\/$/, ''), serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } })
  if (error) throw error
  const uid = data.user.id
  const { error: pErr } = await admin.from('profiles').upsert({ id: uid, full_name: name, email, role: 'admin', status: 'active' })
  if (pErr) throw pErr
  return uid
}

async function seedSettings(url, serviceKey, settings) {
  const { createClient } = await import('@supabase/supabase-js')
  const admin = createClient(url.replace(/\/$/, ''), serviceKey, { auth: { persistSession: false } })
  for (const [key, value] of Object.entries(settings)) {
    await admin.from('site_settings').upsert({ key, value: JSON.parse(JSON.stringify(value)) })
  }
}

async function vercelSetup(token, projectName, envs, repo) {
  const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  // projecto
  let projectId = null
  let r = await fetch(`https://api.vercel.com/v9/projects/${projectName}`, { headers: H })
  if (r.ok) projectId = (await r.json()).id
  else {
    r = await fetch('https://api.vercel.com/v9/projects', { method: 'POST', headers: H, body: JSON.stringify({ name: projectName, framework: 'nextjs' }) })
    const j = await r.json()
    if (!r.ok) throw new Error(j?.error?.message || 'Falha ao criar projecto Vercel')
    projectId = j.id
    ok(`Projecto "${projectName}" criado na Vercel`)
  }
  // env vars
  for (const env of envs) {
    const res = await fetch(`https://api.vercel.com/v10/projects/${projectId}/env`, {
      method: 'POST', headers: H,
      body: JSON.stringify({ key: env.key, value: env.value, type: 'encrypted', target: ['production', 'preview', 'development'] }),
    })
    if (res.status === 409) {
      const list = await (await fetch(`https://api.vercel.com/v9/projects/${projectId}/env`, { headers: H })).json()
      const found = (list.envs || []).find((e) => e.key === env.key)
      if (found) {
        await fetch(`https://api.vercel.com/v9/projects/${projectId}/env/${found.id}`, {
          method: 'PATCH', headers: H,
          body: JSON.stringify({ value: env.value, target: ['production', 'preview', 'development'] }),
        })
        info(`${env.key}: atualizada`)
      }
    } else if (res.ok) info(`${env.key}: criada`)
    else fail(`${env.key}: HTTP ${res.status}`)
  }
  return projectId
}

async function vercelDeploy(token, projectName, repo, branch = 'main') {
  const H = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
  const r = await fetch('https://api.vercel.com/v13/deployments', {
    method: 'POST', headers: H,
    body: JSON.stringify({ name: projectName, target: 'production', gitSource: { type: 'github', repo, ref: branch } }),
  })
  const j = await r.json()
  if (!r.ok) throw new Error(j?.error?.message || 'Falha no deploy (a integração GitHub↔Vercel está activa?)')
  return j.url || `${projectName}.vercel.app`
}

// ─── Main ──────────────────────────────────────────────────────
async function main() {
  log()
  log(`${C.bold}${C.orange}╔══════════════════════════════════════════════╗${C.reset}`)
  {
    const label = ` C A R S A I   L M S   v${VERSION} `
    const pad = Math.max(0, 46 - label.length)
    log(`${C.bold}${C.orange}║${' '.repeat(Math.floor(pad / 2))}${label}${' '.repeat(Math.ceil(pad / 2))}║${C.reset}`)
  }
  log(`${C.bold}${C.orange}║     Instalador — Carsai Mozambique           ║${C.reset}`)
  log(`${C.bold}${C.orange}╚══════════════════════════════════════════════╝${C.reset}`)
  log(`${C.dim}  Configuração de: Supabase · Firebase · Vercel${C.reset}\n`)

  const envs = {}
  if (fs.existsSync(path.join(ROOT, '.env.local'))) {
    const raw = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8')
    for (const line of raw.split('\n')) {
      const m = line.match(/^([A-Z_0-9]+)=(.*)$/)
      if (m) envs[m[1]] = m[2]
    }
    info('Configuração existente detectada (.env.local) — ENTER mantém os valores actuais')
  }

  // 1. Supabase — v3.0.0: variáveis OFICIAIS primeiro (integração
  //    Supabase↔Vercel: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY),
  //    manuais/legadas como fallback — o mesmo contrato do /api/health.
  title('1/6 · Base de dados — Supabase')
  info('URL/chave: https://supabase.com → Settings → API (ou deixe ENTER se já estão no .env.local)')
  const sbUrlDef = envs.SUPABASE_URL || envs.NEXT_PUBLIC_SUPABASE_URL || ''
  const sbAnonDef = envs.SUPABASE_PUBLISHABLE_KEY || envs.SUPABASE_ANON_KEY || envs.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || envs.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  const svcEnv = envs.SUPABASE_SECRET_KEY || envs.SUPABASE_SERVICE_ROLE_KEY || ''
  let sbUrl = await ask('URL do projecto', sbUrlDef)
  let sbAnon = await ask('Chave anónima (publishable/anon)', sbAnonDef)
  let sbService = await askSecret(`Service key (secret/service_role)${svcEnv ? ' [guardada no ambiente]' : ''}`) || svcEnv

  let schemaOk = false
  if (sbUrl && sbService) {
    process.stdout.write(`${C.dim}  a testar ligação…${C.reset}`)
    if (await testSupabase(sbUrl, sbService)) {
      process.stdout.write(`\r${C.green}✔ Ligação ao Supabase OK${C.reset}          \n`)
      // grava nos dois nomes: oficial (SUPABASE_*) e manual (NEXT_PUBLIC_*/SERVICE_ROLE)
      envs.SUPABASE_URL = envs.SUPABASE_URL || sbUrl
      envs.SUPABASE_PUBLISHABLE_KEY = envs.SUPABASE_PUBLISHABLE_KEY || sbAnon
      envs.SUPABASE_SECRET_KEY = envs.SUPABASE_SECRET_KEY || sbService
      envs.NEXT_PUBLIC_SUPABASE_URL = sbUrl
      envs.NEXT_PUBLIC_SUPABASE_ANON_KEY = sbAnon
      envs.SUPABASE_SERVICE_ROLE_KEY = sbService
    } else {
      fail('Ligação falhou — verifique URL e service key')
    }
  }

  // 2. Schema — v3.0.0: a connection string também pode vir do ambiente
  //    (POSTGRES_URL / POSTGRES_PRISMA_URL / POSTGRES_URL_NON_POOLING da
  //    integração, ou SUPABASE_DB_URL manual) — ENTER usa a detectada.
  title('2/6 · Importar schema (28 tabelas + RLS)')
  const dbUriEnv = envs.POSTGRES_URL || envs.POSTGRES_PRISMA_URL || envs.POSTGRES_URL_NON_POOLING || envs.SUPABASE_DB_URL || ''
  info('Connection string: Supabase → Connect → Session pooler — ou ENTER usa a do ambiente' + (dbUriEnv ? ' (detectada ✔)' : ''))
  const dbUrl = (await askSecret(`Postgres URI${dbUriEnv ? ' [detectada no ambiente]' : ''}`)) || dbUriEnv
  if (dbUrl) {
    process.stdout.write(`${C.dim}  a importar schema…${C.reset}`)
    try {
      await importSchema(dbUrl)
      process.stdout.write(`\r${C.green}✔ Schema importado com sucesso!${C.reset}          \n`)
      schemaOk = true
    } catch (e) {
      process.stdout.write('\n')
      fail(`Falha: ${e.message}`)
      info('Alternativa: cole supabase/schema.sql no SQL Editor do Supabase')
    }
  } else {
    info('Saltado — importe manualmente via SQL Editor se necessário')
  }

  // 3. Admin
  title('3/6 · Conta de administrador')
  if (sbUrl && sbService) {
    const name = await ask('Nome do administrador', 'Administrador Carsai')
    const email = await ask('E-mail', 'admin@carsai.co.mz')
    const password = await askSecret('Palavra-passe (min. 6 caracteres)')
    if (email && password) {
      try {
        await createAdmin(sbUrl, sbService, { name, email, password })
        ok(`Administrador criado: ${email}`)
      } catch (e) {
        if (String(e.message).includes('already')) fail('Este e-mail já tem conta')
        else fail(e.message)
      }
    }
  } else if (envs.SUPABASE_URL && envs.SUPABASE_SECRET_KEY) {
    // v3.0.0: credenciais oficiais no ambiente chegam para criar o admin
    const name = await ask('Nome do administrador', 'Administrador Carsai')
    const email = await ask('E-mail', 'admin@carsai.co.mz')
    const password = await askSecret('Palavra-passe (min. 6 caracteres)')
    if (email && password) {
      try {
        await createAdmin(envs.SUPABASE_URL, envs.SUPABASE_SECRET_KEY, { name, email, password })
        ok(`Administrador criado: ${email}`)
      } catch (e) {
        if (String(e.message).includes('already')) fail('Este e-mail já tem conta')
        else fail(e.message)
      }
    }
  } else {
    info('Saltado — configure o Supabase primeiro (o wizard web também permite criar)')
  }

  // 4. Configurações iniciais
  title('4/6 · Configurações iniciais do site')
  const siteName = await ask('Nome do site', 'Carsai Academy')
  const tagline = await ask('Slogan', 'Aprende hoje, lidera amanhã')
  const contactEmail = await ask('E-mail de contacto', 'geral@carsai.co.mz')
  if (sbUrl && sbService) {
    try {
      await seedSettings(sbUrl, sbService, {
        site_name: siteName, site_tagline: tagline, contact_email: contactEmail,
        installed: true,
      })
      ok('site_settings inicializadas (installed = true)')
    } catch (e) { fail(e.message) }
  }

  // 5. Firebase
  title('5/6 · Firebase — notificações push (opcional)')
  info('Console: https://console.firebase.google.com → Configurações do projecto → As suas apps')
  const fbKey = await askSecret('Firebase API Key (vazio = saltar)')
  if (fbKey) {
    envs.NEXT_PUBLIC_FIREBASE_API_KEY = fbKey
    envs.NEXT_PUBLIC_FIREBASE_PROJECT_ID = await ask('Firebase Project ID', '')
    envs.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID = await ask('Messaging Sender ID', '')
    envs.NEXT_PUBLIC_FIREBASE_APP_ID = await ask('Firebase App ID', '')
    ok('Firebase configurado')
  } else {
    info('Saltado — pode configurar depois no wizard web (/#/wizard)')
  }

  // 6. Vercel
  title('6/6 · Vercel — variáveis de ambiente + deploy (opcional)')
  info('Token: https://vercel.com/account/tokens')
  const vToken = await askSecret('Vercel token (vazio = saltar)')
  const vProject = await ask('Nome do projecto', 'carsailms')
  const vRepo = await ask('GitHub repo (dono/nome)', 'carsaimz/carsailms')
  if (vToken) {
    try {
      saveEnv(envs) // garante .env antes do deploy
      await vercelSetup(vToken, vProject, Object.entries(envs).map(([key, value]) => ({ key, value })), vRepo)
      const url = await vercelDeploy(vToken, vProject, vRepo)
      ok(`Deploy iniciado: https://${url}`)
      ok('URL final: https://carsailms.vercel.app (assim que o build terminar)')
    } catch (e) { fail(e.message) }
  } else {
    info('Saltado — faça deploy com: npx vercel --prod')
  }

  // fim
  saveEnv(envs)
  const secret = crypto.randomBytes(24).toString('hex')
  const envPath = path.join(ROOT, '.env.local')
  fs.appendFileSync(envPath, `AUTH_SECRET=${secret}\n`)

  log()
  title('Resumo')
  ok(`Nome do site: ${siteName}`)
  ok(`Supabase: ${sbUrl ? C.green + 'configurado' + C.reset : C.yellow + 'pendente' + C.reset}`)
  ok(`Schema: ${schemaOk ? C.green + 'importado' + C.reset : C.yellow + 'verificar' + C.reset}`)
  ok(`Firebase: ${envs.NEXT_PUBLIC_FIREBASE_API_KEY ? C.green + 'configurado' + C.reset : C.dim + 'opcional' + C.reset}`)
  log()
  info(`${C.bold}Próximos passos:${C.reset}`)
  log(`  ${C.dim}1.${C.reset} npm run dev        → testar localmente`)
  log(`  ${C.dim}2.${C.reset} npx vercel --prod  → publicar (ou já feito acima)`)
  log(`  ${C.dim}3.${C.reset} Android: npm i && npx cap add android && npx cap sync`)
  log(`  ${C.dim}4.${C.reset} /#/wizard no site reabre o assistente`)
  log()
  rl.close()
}

main().catch((e) => { fail(e.message); rl.close(); process.exit(1) })
