#!/usr/bin/env node
// Carsai Academy — Smoke tests de produção (v2.24)
// Verifica, contra o ambiente de produção, os fluxos críticos que não criam dados:
//   1. Homepage com o rodapé a mostrar a versão actual do package.json (com retries — deploy pode demorar)
//   2. Páginas públicas essenciais com HTTP 200 (/courses, /auth, /premium)
//   3. API de sessão sem cookie → profile null (auth está de pé)
//   4. API de definições públicas → site_name presente
// Uso: node scripts/smoke.mjs  (env: BASE_URL, SMOKE_RETRIES, SMOKE_WAIT_SECS)
import { readFileSync } from 'node:fs'

const BASE = (process.env.BASE_URL || 'https://carsailms.vercel.app').replace(/\/+$/, '')
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const VERSION = pkg.version
const RETRIES = Number(process.env.SMOKE_RETRIES || 8)
const WAIT = Number(process.env.SMOKE_WAIT_SECS || 30)

let failures = 0
const ok = (name) => console.log(`  ✅ ${name}`)
const fail = (name, extra = '') => { console.log(`  ❌ ${name} ${extra}`.trimEnd()); failures++ }
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000))

async function statusOf(path) {
  try {
    const r = await fetch(`${BASE}${path}`, { redirect: 'follow', signal: AbortSignal.timeout(30_000) })
    return { status: r.status, text: await r.text() }
  } catch (e) {
    return { status: 0, text: String(e) }
  }
}

async function jsonOf(path) {
  const r = await statusOf(path)
  try { return { status: r.status, json: JSON.parse(r.text) } } catch { return { status: r.status, json: null } }
}

// 1. versão no rodapé (retries — o deploy da Vercel pode ainda estar a propagar-se)
console.log(`\n[1] Rodapé de produção com a versão v${VERSION}`)
let versionSeen = false
const GRACE = Number(process.env.SMOKE_GRACE_SECS || 180) // janela de propagação do deploy (s)
const t0 = Date.now()
for (let attempt = 1; attempt <= RETRIES; attempt++) {
  const { status, text } = await statusOf('/')
  if (status === 200 && text.includes(`v${VERSION}`)) { versionSeen = true; break }
  const seen = status === 200 ? (text.match(/v\d+\.\d+\.\d+/) || [`HTTP ${status}`])[0] : `HTTP ${status}`
  // v2.44.1: só conclui "diferença real" DEPOIS da janela de propagação — durante o
  // deploy a produção ainda serve a versão anterior durante ~1–3 min (não é falha).
  if (status === 200 && /v\d+\.\d+\.\d+/.test(text) && (Date.now() - t0) / 1000 >= GRACE) {
    console.log(`  produção responde ${seen}; esperado v${VERSION} — diferença real após ${GRACE}s de graça`)
    break
  }
  console.log(`  tentativa ${attempt}/${RETRIES}: ${seen} — a aguardar ${WAIT}s…`)
  await sleep(WAIT)
}
if (versionSeen) ok(`v${VERSION} visível em ${BASE}/`)
else fail(`rodapé não mostra v${VERSION}`)

// 2. páginas públicas
console.log('\n[2] Páginas públicas com HTTP 200')
for (const p of ['/courses', '/auth', '/premium']) {
  const { status } = await statusOf(p)
  status === 200 ? ok(`GET ${p} → 200`) : fail(`GET ${p}`, `→ ${status}`)
}

// 3. API de sessão sem cookie
console.log('\n[3] API de autenticação (sem sessão → profile null)')
{
  const { status, json } = await jsonOf('/api/auth')
  const good = status === 200 && json && json.profile === null
  good ? ok('/api/auth → { profile: null }') : fail('/api/auth', `→ ${status} ${JSON.stringify(json).slice(0, 120)}`)
}

// 4. definições públicas
console.log('\n[4] API de definições públicas')
{
  const { status, json } = await jsonOf('/api/settings')
  const s = json?.settings
  const good = status === 200 && s && typeof s.site_name === 'string' && s.site_name.length > 0
  good ? ok(`/api/settings → site_name "${s?.site_name}"`) : fail('/api/settings', `→ ${status}`)
}

console.log(failures === 0 ? '\n🎉 SMOKE OK — produção saudável\n' : `\n💥 SMOKE FALHOU — ${failures} verificação(ões)\n`)
process.exit(failures === 0 ? 0 : 1)
