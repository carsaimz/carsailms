// Carsai Academy — v2.116.2: purga RESILIENTE das partes base64 legado (app_*_part_*)
// ═══════════════════════════════════════════════════════════════════════════
// PT: A purga v2.116.1 tentava UM DELETE de ~480 MB — o Supabase (pooler
//     partilhado) cancela statements longos (statement_timeout ~8 s) e a
//     função da Vercel tem maxDuration 10 s por omissão: o DELETE morria sem
//     apagar nada. Esta versão:
//       1. lista as chaves das partes (payload pequeno — só a coluna key);
//       2. APAGA em LOTES de 20 chaves (.in) — cada statement fica < 1 s;
//       3. corre em segundo plano via after() (a resposta nunca fica refém);
//       4. publica o estado num header X-Settings-Purge (observável com curl,
//          sem valores — só contagens/erros).
// EN: Resilient purge of the legacy base64 parts: list keys, delete in small
//     batches, run in the background, expose progress via a header.
import { getAdminClient } from '@/lib/server-db'

export const LEGACY_PARTS_PATTERN = 'app_%_part_%'
const BATCH = 20

export interface PurgeResult {
  found: number
  deleted: number
  batches: number
  errors: string[]
}

/** Apaga as partes que correspondem ao padrão, em lotes pequenos. Idempotente. */
export async function purgePartsMatching(pattern: string): Promise<PurgeResult> {
  const out: PurgeResult = { found: 0, deleted: 0, batches: 0, errors: [] }
  const admin = getAdminClient()
  if (!admin) {
    out.errors.push('sem SUPABASE_SERVICE_ROLE_KEY — purga impossível (RLS bloqueia o anon)')
    return out
  }
  // 1. chaves das partes (só a coluna key — os valores TOAST não são lidos)
  const keysRes = await admin.from('site_settings').select('key').like('key', pattern).limit(5000)
  if (keysRes.error) {
    out.errors.push(`list: ${keysRes.error.message}`)
    return out
  }
  const keys = ((keysRes.data || []) as { key: string }[]).map((r) => r.key)
  out.found = keys.length
  // 2. lotes de 20 — cada statement é pequeno (nunca statement_timeout)
  for (let i = 0; i < keys.length; i += BATCH) {
    const batch = keys.slice(i, i + BATCH)
    const del = await admin.from('site_settings').delete({ count: 'exact' }).in('key', batch)
    out.batches++
    if (del.error) {
      out.errors.push(`batch ${out.batches}: ${del.error.message}`)
      continue // prossegue com os restantes lotes
    }
    out.deleted += del.count ?? 0
  }
  return out
}

export interface PurgeStatus extends PurgeResult {
  state: 'idle' | 'running' | 'done' | 'error'
  started_at?: string
  finished_at?: string
}

const g = globalThis as unknown as { __carsaiPurge?: PurgeStatus }
export function purgeStatus(): PurgeStatus {
  return g.__carsaiPurge ?? { state: 'idle', found: 0, deleted: 0, batches: 0, errors: [] }
}

/** Purga global das partes legado (todos os tipos), com estado por instância. */
export async function purgeLegacyParts(): Promise<PurgeStatus> {
  const prev = purgeStatus()
  if (prev.state === 'running') return prev
  const st: PurgeStatus = { ...prev, state: 'running', errors: [] }
  g.__carsaiPurge = st
  st.started_at = new Date().toISOString()
  try {
    const r = await purgePartsMatching(LEGACY_PARTS_PATTERN)
    st.found = r.found
    st.deleted = r.deleted
    st.batches = r.batches
    st.errors = r.errors
    st.state = r.errors.length && r.deleted === 0 ? 'error' : 'done'
  } catch (e) {
    st.state = 'error'
    st.errors.push(e instanceof Error ? e.message : String(e))
  } finally {
    st.finished_at = new Date().toISOString()
    console.log(`[purge] ${st.state}: encontradas ${st.found}, apagadas ${st.deleted}, lotes ${st.batches}, erros ${st.errors.length}${st.errors.length ? ' — ' + st.errors.slice(0, 3).join(' | ') : ''}`)
  }
  return st
}

/** Corre no máximo UMA vez por instância (depois de concluída, não repete). */
export function purgeLegacyPartsOnceInBackground(): void {
  const st = purgeStatus()
  if (st.state === 'running' || st.state === 'done') return
  // disparo fora do caminho crítico — o chamador usa after() do next/server
  void purgeLegacyParts().catch(() => {})
}
