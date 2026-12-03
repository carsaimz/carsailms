// Carsai LMS — v2.169 (EM): auto-reparação pontual da coluna courses.course_type.
// A separação «padrão vs. ao vivo» escreve course_type em /api/data; se a coluna
// ainda não existe na BD (Reparar schema não correu), a escrita v2.75 largaria o
// campo em silêncio e o tipo nunca chegaria à BD. Aqui tentamos CRIAR a coluna
// uma única vez por instância, pelas mesmas vias do editor SQL (v2.167):
//   1. pg directo (SUPABASE_DB_URL);  2. Management API (token + project ref).
// Sem as credenciais, devolve false e a gravação segue sem a coluna (degradação
// suave — o «Reparar schema» cria-a mais tarde).
import { normalizePostgresUrl, pgSslFor } from '@/lib/db-url'

const DDL = `alter table courses add column if not exists course_type text not null default 'standard';
do $$ begin
  alter table courses add constraint courses_course_type_check check (course_type in ('standard','live'));
exception when duplicate_object then null; end $$;`

let healed = false

export function courseTypeHealDone(): boolean {
  return healed
}

export async function healCourseTypeColumn(): Promise<boolean> {
  if (healed) return true
  // 1) pg directo
  const cs = normalizePostgresUrl(String(process.env.SUPABASE_DB_URL || '').trim())
  if (cs) {
    try {
      const pg = await import('pg')
      const client = new pg.Client({ connectionString: cs, ssl: pgSslFor(cs), connectionTimeoutMillis: 15_000 })
      await client.connect()
      try { await client.query(DDL); healed = true; return true } finally { await client.end().catch(() => {}) }
    } catch { /* segue para a Management API */ }
  }
  // 2) Management API
  const tok = String(process.env.SUPABASE_ACCESS_TOKEN || '').trim()
  const ref = String(process.env.SUPABASE_PROJECT_REF || '').trim()
  if (tok && ref) {
    try {
      const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: DDL }),
        cache: 'no-store',
      })
      if (r.ok) { healed = true; return true }
    } catch { /* sem via */ }
  }
  return false
}
