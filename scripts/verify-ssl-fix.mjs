// v2.186: prova do bug «self-signed certificate in certificate chain» e da correcção.
// 1) Reproduz o comportamento antigo: sslmode=require no URL APAGA o ssl explícito.
// 2) Mostra que pgConfig() (forceNoVerifyUrl + ssl explícito) fica rejectUnauthorized=false.
import { readFileSync } from 'node:fs'

// replicação exacta do db-url.ts para o teste (sem import TS)
const forceNoVerifyUrl = (cs) => {
  const raw = String(cs || '')
  if (!raw) return raw
  if (raw.includes('localhost') || raw.includes('127.0.0.1')) return raw
  return raw.replace(/sslmode=([^&\s]+)/gi, (full, v) =>
    String(v).toLowerCase() === 'disable' ? full : 'sslmode=no-verify')
}
const pgSslFor = (cs) => (cs.includes('localhost') || cs.includes('127.0.0.1') ? false : { rejectUnauthorized: false })
const pgConfig = (cs, timeoutMs = 15000) => {
  const url = forceNoVerifyUrl(cs)
  return { connectionString: url, ssl: pgSslFor(url), connectionTimeoutMillis: timeoutMs }
}

const pg = (await import('pg')).default
const supabaseLike = 'postgresql://postgres.proj:pass@aws-0-eu-west-3.pooler.supabase.com:5432/postgres?sslmode=require'

// ANTES (comportamento antigo): ssl explícito passado à mão
const oldClient = new pg.Client({ connectionString: supabaseLike, ssl: { rejectUnauthorized: false } })
console.log('ANTES  ssl final :', JSON.stringify(oldClient.connectionParameters.ssl))

// AGORA (pgConfig): URL reescrito + ssl explícito
const cfg = pgConfig(supabaseLike, 15000)
const newClient = new pg.Client(cfg)
console.log('AGORA  url       :', cfg.connectionString.replace(supabaseLike.split('@')[0].split('//')[0] + '//', '***//'))
console.log('AGORA  ssl final :', JSON.stringify(newClient.connectionParameters.ssl))
console.log('idempotente      :', forceNoVerifyUrl(forceNoVerifyUrl(supabaseLike)) === forceNoVerifyUrl(supabaseLike))

const sslOk = newClient.connectionParameters.ssl && newClient.connectionParameters.ssl.rejectUnauthorized === false
console.log(sslOk ? '✅ CORRECÇÃO VERIFICADA — rejectUnauthorized=false chega ao TLS' : '❌ AINDA REPRODUZ O BUG')
process.exit(sslOk ? 0 : 1)
