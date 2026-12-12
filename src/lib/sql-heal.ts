// Carsai LMS — v2.169 (EM): auto-reparação pontual da coluna courses.course_type.
// A separação «padrão vs. ao vivo» escreve course_type em /api/data; se a coluna
// ainda não existe na BD (Reparar schema não correu), a escrita v2.75 largaria o
// campo em silêncio e o tipo nunca chegaria à BD. Aqui tentamos CRIAR a coluna
// uma única vez por instância, pelas vias do editor SQL (v2.167):
//   1. RPC exec_sql com a SERVICE KEY (v2.178 — a via que existe em qualquer
//      instalação feita pelo wizard: exec_sql é SECURITY DEFINER e só o
//      service_role a pode executar; sem SUPABASE_DB_URL nem token de
//      Management API era a única via que faltava e o tipo «ao vivo» perdia-se
//      em silêncio em cada gravação de curso);
//   2. pg directo (SUPABASE_DB_URL);
//   3. Management API (token + project ref).
// Sem nenhuma via, devolve false e a gravação segue sem a coluna (degradação
// suave — o «Reparar schema» cria-a mais tarde). Falhas têm COOLDOWN de 60 s
// para não martelar a BD em cada pedido até alguém reparar as credenciais.
import { getAdminClient } from '@/lib/server-db'
import { normalizePostgresUrl, pgSslFor } from '@/lib/db-url'
import { getSupabaseAccessToken, getSupabaseDbUrl, getSupabaseProjectRef } from '@/lib/env-supabase'

// v2.178 (EM): UMA instrução só — o exec_sql corre a string com `execute q`
// (plpgsql), que não aceita vários comandos; o ALTER + a CHECK vivem dentro
// de um único DO block (funciona igual no pg directo e na Management API).
const DDL = `do $$ begin
  alter table courses add column if not exists course_type text not null default 'standard';
  begin
    alter table courses add constraint courses_course_type_check check (course_type in ('standard','live'));
  exception when duplicate_object then null; end;
end $$;`

let healed = false
let lastFail = 0
const FAIL_COOLDOWN_MS = 60_000

export function courseTypeHealDone(): boolean {
  return healed
}

type RpcLike = { error: { code?: string; message?: string } | null; data: { kind?: string } | null }

/** v2.178 (EM): via RPC — a função exec_sql criada pelo wizard/editor SQL.
 *  Aceita as 3 assinaturas que existiram ao longo do tempo (query / sql /
 *  query+max_rows); PGRST202/42883 = assinatura errada ou função em falta →
 *  tenta a seguinte; outro erro (permissões, SQL) → a via não serve. */
async function healViaRpc(): Promise<boolean> {
  const admin = getAdminClient()
  if (!admin) return false
  const calls = [
    () => admin.rpc('exec_sql', { query: DDL }) as unknown as Promise<RpcLike>,
    () => admin.rpc('exec_sql', { sql: DDL }) as unknown as Promise<RpcLike>,
    () => admin.rpc('exec_sql', { query: DDL, max_rows: 1 }) as unknown as Promise<RpcLike>,
  ]
  for (const call of calls) {
    try {
      const res = await call()
      if (!res.error) return true
      const code = String(res.error.code || '')
      const msg = String(res.error.message || '')
      const missing = code === 'PGRST202' || code === '42883' || /could not find the function|does not exist in the schema cache|function public\.exec_sql.*does not exist/i.test(msg)
      if (!missing) return false // erro real (permissões/SQL) — RPC não serve
    } catch { /* assinatura seguinte */ }
  }
  return false
}

export async function healCourseTypeColumn(): Promise<boolean> {
  if (healed) return true
  if (Date.now() - lastFail < FAIL_COOLDOWN_MS) return false
  // 1) RPC exec_sql com a service key (a via universal do wizard — v2.178)
  if (await healViaRpc()) { healed = true; return true }
  // 2) pg directo
  const cs = normalizePostgresUrl(getSupabaseDbUrl())
  if (cs) {
    try {
      const pg = await import('pg')
      const client = new pg.Client({ connectionString: cs, ssl: pgSslFor(cs), connectionTimeoutMillis: 15_000 })
      await client.connect()
      try { await client.query(DDL); healed = true; return true } finally { await client.end().catch(() => {}) }
    } catch { /* segue para a Management API */ }
  }
  // 3) Management API
  const tok = getSupabaseAccessToken()
  const ref = getSupabaseProjectRef()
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
  lastFail = Date.now()
  return false
}
