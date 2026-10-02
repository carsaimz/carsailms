// v2.85 — teste real do endpoint de interacções do Discord (assinatura Ed25519)
// Uso: node scripts/test-discord-interactions.mjs <publicKeyHex> <privPemFile>
// O dev server deve ter sido iniciado com DISCORD_PUBLIC_KEY=<publicKeyHex>.
import { createPrivateKey, sign as cryptoSign } from 'node:crypto'
import { readFileSync } from 'node:fs'

const PUB = process.argv[2]
const pem = readFileSync(process.argv[3], 'utf8')
const priv = createPrivateKey(pem)
const BASE = 'http://localhost:3000/api/discord/interactions'

function signedBody(payload) {
  const body = JSON.stringify(payload)
  const ts = String(Math.floor(Date.now() / 1000))
  const sig = cryptoSign(null, Buffer.concat([Buffer.from(ts), Buffer.from(body)]), priv)
  return { body, headers: { 'Content-Type': 'application/json', 'X-Signature-Ed25519': sig.toString('hex'), 'X-Signature-Timestamp': ts } }
}

async function post(body, headers) {
  const res = await fetch(BASE, { method: 'POST', body, headers })
  return { status: res.status, json: await res.json().catch(() => null) }
}

let fails = 0
const check = (name, cond, extra = '') => {
  console.log(`${cond ? '✅' : '❌'} ${name}${extra ? ` — ${extra}` : ''}`)
  if (!cond) fails++
}

// A: GET de estado
{
  const res = await fetch(BASE)
  const j = await res.json().catch(() => null)
  check('GET estado', res.status === 200 && j?.ok && j?.configured === true, JSON.stringify(j))
}

// B: sem assinatura → 401
{
  const r = await post(JSON.stringify({ type: 1 }), { 'Content-Type': 'application/json' })
  check('sem assinatura → 401', r.status === 401, `status ${r.status}`)
}

// C: assinatura inválida → 401
{
  const body = JSON.stringify({ type: 1 })
  const r = await post(body, { 'Content-Type': 'application/json', 'X-Signature-Ed25519': 'ff'.repeat(64), 'X-Signature-Timestamp': '1234567890' })
  check('assinatura inválida → 401', r.status === 401, `status ${r.status}`)
}

// D: PING assinado → {type:1}
{
  const { body, headers } = signedBody({ type: 1 })
  const r = await post(body, headers)
  check('PING assinado → {type:1}', r.status === 200 && r.json?.type === 1, JSON.stringify(r.json))
}

// E: /lms ajuda (comando assinado) → {type:5} (deferred, follow-up depois)
{
  const { body, headers } = signedBody({
    type: 2, token: 'test-interaction-token', application_id: '1111111111111111111',
    member: { user: { id: '999', username: 'tester', global_name: 'Testador' } },
    data: { id: '1', name: 'lms', type: 1, options: [{ name: 'ajuda', type: 1 }] },
  })
  const r = await post(body, headers)
  check('/lms ajuda → {type:5}', r.status === 200 && r.json?.type === 5, JSON.stringify(r.json))
}

// F: /lms anuncio sem adminIds configurados → {type:5} (segue follow-up com erro no Discord)
{
  const { body, headers } = signedBody({
    type: 2, token: 'test-interaction-token-2', application_id: '1111111111111111111',
    member: { user: { id: '999', username: 'tester' } },
    data: { id: '2', name: 'lms', type: 1, options: [{ name: 'anuncio', type: 1, options: [{ name: 'mensagem', type: 3, value: 'Teste' }] }] },
  })
  const r = await post(body, headers)
  check('/lms anuncio → {type:5}', r.status === 200 && r.json?.type === 5, JSON.stringify(r.json))
}

// G (v2.86): /chat mensagem:… → {type:5} (deferred; a resposta da IA segue por follow-up)
{
  const { body, headers } = signedBody({
    type: 2, token: 'test-interaction-token-chat', application_id: '1111111111111111111',
    member: { user: { id: '999', username: 'tester', global_name: 'Testador' } },
    data: { id: '3', name: 'chat', type: 1, options: [{ name: 'mensagem', type: 3, value: 'Olá CarsaiBot, isto é um teste v2.86' }] },
  })
  const r = await post(body, headers)
  check('/chat mensagem → {type:5}', r.status === 200 && r.json?.type === 5, JSON.stringify(r.json))
}

// H (v2.86): /lms chat mensagem:… → {type:5}
{
  const { body, headers } = signedBody({
    type: 2, token: 'test-interaction-token-lmschat', application_id: '1111111111111111111',
    member: { user: { id: '999', username: 'tester', global_name: 'Testador' } },
    data: { id: '4', name: 'lms', type: 1, options: [{ name: 'chat', type: 1, options: [{ name: 'mensagem', type: 3, value: 'Teste /lms chat v2.86' }] }] },
  })
  const r = await post(body, headers)
  check('/lms chat mensagem → {type:5}', r.status === 200 && r.json?.type === 5, JSON.stringify(r.json))
}

console.log(fails ? `\n${fails} FALHAS` : '\nTODOS OS TESTES PASSARAM')
process.exit(fails ? 1 : 0)
