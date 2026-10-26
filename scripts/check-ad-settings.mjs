// Diagnóstico: onde está o snippet de Monetag — custom_head_html (sem gate VIP)
// ou nas chaves da aba Monetização (com gate VIP)? Lê site_settings via DATABASE_URL.
import pg from 'pg'
const url = (await import('node:fs')).readFileSync('.env', 'utf8').match(/DATABASE_URL=(.*)/)?.[1]?.replace(/^["']|["']$/g, '')
const c = new pg.Client({ connectionString: url })
await c.connect()
const { rows } = await c.query(
  "SELECT key, length(value) AS len, left(replace(value, E'\n', ' '), 160) AS head FROM site_settings WHERE key IN ('custom_head_html','ads_network_head_html','ads_html_tags','ads_js_code','ads_networks_enabled','ads_integrations','ads_slots') ORDER BY key"
)
for (const r of rows) console.log(`— ${r.key} (${r.len} chars): ${r.head}`)
if (!rows.length) console.log('(nenhuma chave de monetização encontrada)')
await c.end()
