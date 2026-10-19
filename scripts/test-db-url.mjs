// Teste v2.121: normalizePostgresUrl — senhas com #, @, espaços, já codificadas
// Uso: node scripts/test-db-url.mjs  (Node 24 corre .ts nativamente)
import { normalizePostgresUrl, pgSslFor, pgDirectHostIssue } from '../src/lib/db-url.ts'

const cases = [
  ['postgres://postgres:pa#ss@db.x.supabase.co:5432/postgres',
   'postgres://postgres:pa%23ss@db.x.supabase.co:5432/postgres', '# na senha'],
  ['postgresql://postgres:pa#ss@db.x.supabase.co:5432/postgres',
   'postgresql://postgres:pa%23ss@db.x.supabase.co:5432/postgres', 'postgresql+ #'],
  ['postgres://postgres:p@ss@db.x.supabase.co:5432/postgres',
   'postgres://postgres:p%40ss@db.x.supabase.co:5432/postgres', '@ na senha (último @ vence)'],
  ['postgres://postgres:pa ss#w:rd@db.x.supabase.co:5432/postgres',
   'postgres://postgres:pa%20ss%23w%3Ard@db.x.supabase.co:5432/postgres', 'espaço+#+: na senha'],
  ['postgres://postgres:pa%23ss@db.x.supabase.co:5432/postgres',
   'postgres://postgres:pa%23ss@db.x.supabase.co:5432/postgres', 'já codificada — intacta'],
  ['postgres://postgres:sem especial@db.x.supabase.co:5432/postgres?sslmode=require',
   'postgres://postgres:sem%20especial@db.x.supabase.co:5432/postgres?sslmode=require', 'query preservada'],
  ['postgres://postgres:limpa123@db.x.supabase.co:5432/postgres',
   'postgres://postgres:limpa123@db.x.supabase.co:5432/postgres', 'sem especiais — intacta'],
  ['postgresql://admin@localhost:5432/db', 'postgresql://admin@localhost:5432/db', 'sem senha — intacta'],
  ['  postgres://postgres:pa#ss@db.x.supabase.co:5432/postgres  ',
   'postgres://postgres:pa%23ss@db.x.supabase.co:5432/postgres', 'trim'],
  ['não-é-url', 'não-é-url', 'sem esquema — intacta'],
  ['postgres://postgres:pa%ZZss@db.x.supabase.co/db',
   'postgres://postgres:pa%25ZZss@db.x.supabase.co/db', '% solto → %25'],
  ['postgres://postgres:pa%23ss#broke@db.x.co/db',
   'postgres://postgres:pa%23ss%23broke@db.x.co/db', 'mistura %XX + # cru'],
]

let fail = 0
for (const [inp, want, desc] of cases) {
  const got = normalizePostgresUrl(inp)
  if (got !== want) { fail++; console.log(`✗ ${desc}\n   got:  ${got}\n   want: ${want}`) }
  else console.log(`✓ ${desc}`)
}
const once = normalizePostgresUrl('postgres://postgres:pa#ss@db.x.co/db')
if (normalizePostgresUrl(once) === once) console.log('✓ idempotente')
else { fail++; console.log('✗ NÃO idempotente') }
if (pgSslFor('postgres://u:p@localhost/db') === false) console.log('✓ ssl localhost=false')
else { fail++; console.log('✗ ssl localhost') }
if (JSON.stringify(pgSslFor('postgres://u:p@db.x.co/db')) === '{"rejectUnauthorized":false}') console.log('✓ ssl remoto')
else { fail++; console.log('✗ ssl remoto') }

// prova final: o parser REAL do pg descodifica a senha correctamente
const pcs = await import('/home/z/my-project/node_modules/pg-connection-string/index.js')
const real = pcs.parse
  ? pcs.parse
  : (pcs.default?.parse ?? null)
if (real) {
  const p = real(normalizePostgresUrl('postgres://postgres:pa#ss@db.x.supabase.co:5432/postgres'))
  if (p.password === 'pa#ss' && p.host === 'db.x.supabase.co') console.log('✓ pg real: password intacta = pa#ss')
  else { fail++; console.log('✗ pg real parse:', JSON.stringify(p)) }
  const broken = (() => { try { return real('postgres://postgres:pa#ss@db.x.supabase.co:5432/postgres') } catch (e) { return { error: e.message } } })()
  console.log(`— sem normalizar, o pg lê: ${JSON.stringify(broken.password ?? broken.error)} (por isso o bug)`)
}
// v2.123: pgDirectHostIssue — host directo do Supabase (só-IPv6) detectado
if (pgDirectHostIssue('getaddrinfo ENOTFOUND db.hczxijybfcwbtwqlgsqw.supabase.co') === 'POOLER') console.log('✓ pgDirectHostIssue: ENOTFOUND db.<ref>.supabase.co → POOLER')
else { fail++; console.log('✗ pgDirectHostIssue: ENOTFOUND directo') }
if (pgDirectHostIssue('getaddrinfo ENOTFOUND aws-0-eu-central-1.pooler.supabase.com') === null) console.log('✓ pgDirectHostIssue: pooler host → null (não dá pista errada)')
else { fail++; console.log('✗ pgDirectHostIssue: pooler host não devia dar POOLER') }
if (pgDirectHostIssue('password authentication failed for user postgres') === null) console.log('✓ pgDirectHostIssue: erro de senha → null')
else { fail++; console.log('✗ pgDirectHostIssue: erro de senha não devia dar POOLER') }

console.log(fail ? `\n${fail} FALHAS` : '\nTODOS OS TESTES PASSARAM')
process.exit(fail ? 1 : 0)
