// Verifica ligação directa à BD de produção (pg) — leitura segura de schema
import fs from 'node:fs'
import pg from 'pg'

const env = fs.readFileSync('.env', 'utf8')
const m = env.match(/DATABASE_URL=(.*)/)
if (!m) { console.log('NO_URL'); process.exit(1) }
let url = m[1].trim().replace(/^["']|["']$/g, '')
console.log('host:', new URL(url).host, 'db:', new URL(url).pathname)

const cl = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } })
try {
  await cl.connect()
  const r = await cl.query("select column_name from information_schema.columns where table_name='profiles' order by ordinal_position")
  console.log('profiles cols:', r.rows.map(x => x.column_name).join(', '))
  const t = await cl.query("select table_name from information_schema.tables where table_schema='public' order by 1")
  console.log('tables:', t.rows.map(x => x.table_name).join(', '))
} catch (e) {
  console.log('CONN FAIL:', e.message)
  process.exit(1)
} finally {
  await cl.end().catch(() => {})
}
