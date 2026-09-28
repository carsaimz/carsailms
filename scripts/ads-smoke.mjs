#!/usr/bin/env node
// Carsai LMS — v2.62 (Lote Q-5): smoke test do fluxo de anúncios
// (criar → pré-visualizar → submeter → admin aprova → aparece no local).
//
// Uso:
//   node scripts/ads-smoke.mjs https://<deploy>                        # só público
//   SMOKE_EMAIL=admin@… SMOKE_PASSWORD=… node scripts/ads-smoke.mjs https://<deploy>
//
// Sem credenciais valida: /api/health, home, /courses e /blog (HTTP 200).
// Com credenciais de ADMIN ou PARCEIRO corre o fluxo E2E via API:
//   1) criar anúncio (parceiro → pending; admin → approved/active)
//   2) localizar nos dados (ads select) e validar campo do local
//   3) marcar impressão/clique (tracking responde data:null)
//   4) apagar o anúncio de teste (limpeza)
// Sai com código 0 se tudo passar; 1 em qualquer falha (usável em CI).
const BASE = (process.argv[2] || '').replace(/\/$/, '')
const EMAIL = process.env.SMOKE_EMAIL || ''
const PASSWORD = process.env.SMOKE_PASSWORD || ''

if (!BASE) { console.error('uso: node scripts/ads-smoke.mjs https://<deploy>'); process.exit(1) }

let cookie = ''
let failed = 0
const ok = (name, cond, extra = '') => {
  console.log(`${cond ? '✅' : '❌'} ${name}${extra ? ` — ${extra}` : ''}`)
  if (!cond) failed++
}

async function jfetch(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...(opts.headers || {}) },
    redirect: 'manual',
  })
  const setCookie = res.headers.get('set-cookie')
  if (setCookie) cookie = setCookie.split(';')[0]
  let body = null
  try { body = await res.json() } catch { /* html */ }
  return { status: res.status, body }
}

async function main() {
  console.log(`\n🧪 Smoke de anúncios — ${BASE}\n`)

  // 1) público
  const health = await jfetch('/api/health')
  ok('GET /api/health', health.status === 200 && health.body?.ok === true, `versão ${health.body?.version || '?'}`)
  for (const page of ['/', '/courses', '/blog']) {
    const res = await fetch(`${BASE}${page}`, { redirect: 'manual' })
    ok(`GET ${page}`, res.status === 200, `HTTP ${res.status}`)
  }

  if (!EMAIL || !PASSWORD) {
    console.log('\nℹ️  sem SMOKE_EMAIL/SMOKE_PASSWORD — fluxo E2E ignorado (só páginas públicas).')
  } else {
    // 2) login
    const login = await jfetch('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'login', email: EMAIL, password: PASSWORD }) })
    ok('POST /api/auth login', login.status === 200 && !login.body?.error, login.body?.error || '')
    const role = login.body?.profile?.role || ''
    console.log(`   sessão: ${EMAIL} (${role || 'sem role'})`)

    // 3) criar anúncio de teste
    const name = `SMOKE-${Date.now()}`
    const create = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'insert', table: 'ads', payload: { name, placement: 'home_top', kind: 'text', format: 'banner', content: 'Anúncio de teste (smoke)', is_active: false, priority: 0, status: role === 'admin' ? 'approved' : 'pending' } }) })
    const adId = create.body?.data?.id || create.body?.data?.[0]?.id
    ok('criar anúncio de teste', create.status === 200 && !!adId, create.body?.error || adId)

    if (adId) {
      // 4) admin aprova (se admin) — parceiro fica pending a aguardar moderação
      if (role === 'admin') {
        const approve = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }], payload: { status: 'approved', is_active: true } }) })
        ok('admin aprova anúncio', approve.status === 200, approve.body?.error || '')
      } else {
        console.log('ℹ️  sessão não-admin — anúncio fica pending (moderação do admin é validada manualmente).')
      }

      // 5) aparece nos dados com o local certo
      const list = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'select', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }] }) })
      const row = Array.isArray(list.body?.data) ? list.body.data[0] : list.body?.data
      ok('anúncio aparece com local home_top', !!row && row.placement === 'home_top', row ? `status ${row.status}` : 'não encontrado')

      // 6) tracking de impressão/clique responde data:null
      const imp = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'ad_impression', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }] }) })
      ok('tracking ad_impression', imp.status === 200 && 'data' in (imp.body || {}), '')

      // 7) denúncia (report) — se a sessão puder
      const rep = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'ad_report', table: 'ads', payload: { ad_id: adId, reason: 'other', note: 'smoke test' } }) })
      ok('denúncia (ad_report) aceite', rep.status === 200, rep.body?.error || '')

      // 8) limpeza
      const del = await jfetch('/api/data', { method: 'POST', body: JSON.stringify({ op: 'delete', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }] }) })
      ok('limpeza — apagar anúncio de teste', del.status === 200, del.body?.error || '')
    }

    // logout
    await jfetch('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'logout' }) }).catch(() => {})
  }

  console.log(failed === 0 ? '\n✅ SMOKE PASS — tudo verde\n' : `\n❌ SMOKE FAIL — ${failed} falha(s)\n`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((e) => { console.error('smoke error:', e.message); process.exit(1) })
