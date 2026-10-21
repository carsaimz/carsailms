// Carsai LMS — v2.11: API de gestão de base de dados (apenas administradores)
// Ações: tables (listar + contagens) | browse (registos paginados + pesquisa)
//        | delete (apagar registo) | export (CSV até 5000 linhas)
//        | update (v2.16: editar linha) | insert (v2.16: criar linha)
//        | sql (v2.20: editor SQL — RPC exec_sql com fallback pg directo v2.26)
//        | clear_logs (v2.26: limpar logs admin/chatbot) | backup (v2.24)
//        | apply_schema (v2.26: reaplica o schema sem SQL Editor)
// Usa o cliente service-role (ignora RLS) — acesso restrito a role=admin e
// limitado às tabelas da whitelist abaixo. Operações são registadas em activity_logs.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAdminClient, verifySupabaseToken, DbNotConfiguredError, SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest, type SessionPayload } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { normalizePostgresUrl, pgSslFor, pgDirectHostIssue } from '@/lib/db-url'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

// Whitelist de tabelas geríveis + chave primária. `readonly` bloqueia delete.
const TABLES: Record<string, { pk: string; readonly?: boolean }> = {
  profiles: { pk: 'id' },
  categories: { pk: 'id' },
  courses: { pk: 'id' },
  lessons: { pk: 'id' },
  quizzes: { pk: 'id' },
  quiz_questions: { pk: 'id' },
  quiz_attempts: { pk: 'id' },
  enrollments: { pk: 'id' },
  lesson_progress: { pk: 'id' },
  payments: { pk: 'id' },
  coupons: { pk: 'id' },
  invoices: { pk: 'id' },
  certificates: { pk: 'id' },
  reviews: { pk: 'id' },
  posts: { pk: 'id' },
  comments: { pk: 'id' },
  notifications: { pk: 'id' },
  conversations: { pk: 'id' },
  messages: { pk: 'id' },
  tickets: { pk: 'id' },
  ticket_replies: { pk: 'id' },
  assignments: { pk: 'id' },
  assignment_submissions: { pk: 'id' },
  activity_logs: { pk: 'id', readonly: true },
  chat_logs: { pk: 'id', readonly: true },
  points_ledger: { pk: 'id', readonly: true },
  study_streaks: { pk: 'user_id', readonly: true },
  user_points: { pk: 'user_id', readonly: true },
  password_resets: { pk: 'id', readonly: true },
  site_settings: { pk: 'key' },
  testimonials: { pk: 'id' },
  partners: { pk: 'id' },
  donations: { pk: 'id' },
  partner_applications: { pk: 'id' },
  badges: { pk: 'id' },
  user_badges: { pk: 'id' },
  question_bank: { pk: 'id' },
  // v2.26: benefícios premium (quota/cupão), favoritos e cosméticos
  prem_grants: { pk: 'id' },
  course_wishlist: { pk: 'id' },
  shop_items: { pk: 'id' },
  shop_purchases: { pk: 'id', readonly: true },
  user_cosmetics: { pk: 'id' },
}

const PAGE_SIZE = 25

// ── v2.24: MFA para operações administrativas sensíveis ──────────
// Com o 2FA (TOTP) activo, acções destrutivas/editor SQL exigem a verificação
// no login (AAL2). Cache de 5 min para não consultar o GoTrue a cada pedido.
const mfaEnrolledCache = new Map<string, { t: number; enrolled: boolean }>()

async function hasVerifiedMfa(uid: string): Promise<boolean> {
  const hit = mfaEnrolledCache.get(uid)
  if (hit && Date.now() - hit.t < 5 * 60_000) return hit.enrolled
  let enrolled = false
  const svc = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (SUPABASE_URL && svc) {
    try {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/mfa/factors?user_id=${encodeURIComponent(uid)}`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${svc}` },
        cache: 'no-store',
      })
      if (r.ok) {
        const j = (await r.json()) as { factors?: { status?: string; verified?: boolean }[] }
        enrolled = (j.factors || []).some((f) => f.status === 'verified' || f.verified === true)
      }
    } catch { /* indisponível → assume sem MFA */ }
  }
  mfaEnrolledCache.set(uid, { t: Date.now(), enrolled })
  return enrolled
}

/** Ações que exigem AAL2 quando o utilizador tem MFA activo */
const MFA_SENSITIVE_ACTIONS = new Set(['sql', 'delete', 'update', 'insert', 'backup', 'clear_logs', 'apply_schema'])

/** v2.26: tabelas de logs que o admin pode limpar */
const CLEARABLE_LOGS: Record<string, string> = {
  activity_logs: 'logs do admin',
  chat_logs: 'conversas do chatbot',
  password_resets: 'pedidos de recuperação de palavra-passe',
}

/** v2.20: divide um script SQL em instruções, respeitando strings, dollar-quotes
 *  ($$…$$ e $tag$…$tag$), identificadores "quotados" e comentários de linha e de bloco. */
export function splitSqlStatements(src: string): string[] {
  const out: string[] = []
  let cur = ''
  let i = 0
  const n = src.length
  let st: 'norm' | 'sq' | 'dq' | 'line' | 'block' = 'norm'
  let dollar: string | null = null
  while (i < n) {
    const c = src[i]
    const c2 = src.slice(i, i + 2)
    if (st === 'norm') {
      if (dollar) {
        if (src.startsWith(dollar, i)) { cur += dollar; i += dollar.length; dollar = null; continue }
        cur += c; i++; continue
      }
      if (c === "'") { st = 'sq'; cur += c; i++; continue }
      if (c === '"') { st = 'dq'; cur += c; i++; continue }
      if (c2 === '--') { st = 'line'; cur += c2; i += 2; continue }
      if (c2 === '/*') { st = 'block'; cur += c2; i += 2; continue }
      if (c === '$') {
        const m = /^\$[A-Za-z_]*\$/.exec(src.slice(i))
        if (m) { dollar = m[0]; cur += m[0]; i += m[0].length; continue }
      }
      if (c === ';') { out.push(cur); cur = ''; i++; continue }
      cur += c; i++; continue
    }
    if (st === 'sq') {
      if (c === "'") {
        if (src[i + 1] === "'") { cur += "''"; i += 2; continue }
        st = 'norm'; cur += c; i++; continue
      }
      cur += c; i++; continue
    }
    if (st === 'dq') {
      if (c === '"') { st = 'norm'; cur += c; i++; continue }
      cur += c; i++; continue
    }
    if (st === 'line') {
      if (c === '\n') { st = 'norm'; cur += c; i++; continue }
      cur += c; i++; continue
    }
    if (c2 === '*/') { st = 'norm'; cur += c2; i += 2; continue }
    cur += c; i++; continue
  }
  if (cur.trim()) out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

async function getSessionUser(): Promise<{ user: NonNullable<Awaited<ReturnType<typeof verifySupabaseToken>>>; session: SessionPayload } | null> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    if (su) return { user: su, session }
  }
  return null
}

async function logActivity(userId: string | null, name: string, action: string, details: string) {
  try {
    getAdminClient()?.from('activity_logs').insert({ user_id: userId, user_name: name, action, details, created_at: new Date().toISOString() } as never).then(() => {})
  } catch { /* ignore */ }
}

/** Descobre colunas de uma tabela a partir de uma linha de amostra */
async function columnsOf(admin: NonNullable<ReturnType<typeof getAdminClient>>, table: string): Promise<string[]> {
  const { data } = await admin.from(table).select('*').limit(1)
  const row = (data || [])[0] as Row | undefined
  return row ? Object.keys(row) : []
}

/** v2.123: tipos REAIS das colunas via OpenAPI do PostgREST (cache 10 min).
 *  A amostra antiga confundia jsonb com texto — um valor escalar JSON volta como
 *  string em JS e o ilike rebentava com «operator does not exist: jsonb ~~* unknown». */
const colTypesCache = new Map<string, { t: number; types: Record<string, string> }>()
async function columnTypesOf(table: string): Promise<Record<string, string>> {
  const hit = colTypesCache.get(table)
  if (hit && Date.now() - hit.t < 10 * 60_000) return hit.types
  const svc = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!SUPABASE_URL || !svc) return hit?.types || {}
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: { apikey: svc, Authorization: `Bearer ${svc}` },
      cache: 'no-store',
    })
    if (!r.ok) return hit?.types || {}
    const spec = (await r.json()) as { definitions?: Record<string, { properties?: Record<string, { format?: string }> }> }
    const props = spec.definitions?.[table]?.properties || {}
    const types: Record<string, string> = {}
    for (const [k, v] of Object.entries(props)) types[k] = String(v.format || '')
    colTypesCache.set(table, { t: Date.now(), types })
    return types
  } catch {
    return hit?.types || {}
  }
}

type SqlResult = { index: number; sql: string; kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean; error?: string }

/** v2.26: executa instruções via ligação postgres directa (db_url do pedido ou
 *  SUPABASE_DB_URL no servidor) — fallback quando o RPC exec_sql ainda não existe
 *  na base de dados (schema não re-importado). Devolve null sem fonte configurada.
 *  v2.121: a connection string passa por normalizePostgresUrl — senhas com #, @,
 *  espaços etc. já não partem o parser de URL do pg («DB_ERROR: Invalid URL»). */
async function runSqlViaPg(stmts: string[], dbUrl?: string): Promise<{ results: SqlResult[] } | { connectError: string } | null> {
  const cs = normalizePostgresUrl(String(dbUrl || process.env.SUPABASE_DB_URL || '').trim())
  if (!cs) return null
  try {
    const pg = await import('pg')
    const client = new pg.Client({
      connectionString: cs,
      ssl: pgSslFor(cs),
    })
    await client.connect()
    const results: SqlResult[] = []
    for (let idx = 0; idx < stmts.length; idx++) {
      const s = stmts[idx]
      try {
        const r = await client.query(s)
        if (r.command === 'SELECT') {
          const rows = (r.rows || []) as Row[]
          results.push({ index: idx, sql: s, kind: 'select', rows: rows.slice(0, 500), count: rows.length, truncated: rows.length > 500 })
        } else {
          results.push({ index: idx, sql: s, ok: true, count: r.rowCount ?? undefined })
        }
      } catch (e) {
        results.push({ index: idx, sql: s, error: e instanceof Error ? e.message : 'Erro SQL' })
        break
      }
    }
    await client.end()
    return { results }
  } catch (e) {
    // v2.123: a falha de LIGAÇÃO deixa de ser engolida — o editor SQL mostrava
    // «SQL_MISSING_FN» (enganoso) quando na verdade o host nem sequer respondeu
    return { connectError: e instanceof Error ? e.message : String(e) }
  }
}

// v2.63: fonte do schema para 'apply_schema'/'schema_info' — PRIMEIRO o repo
// (GitHub main, sempre a versão mais recente; o bundle do deploy pode ficar
// velho), fallback para o schema.sql embarcado. Repo privado funciona com
// GITHUB_TOKEN/GH_TOKEN; SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH permitem
// apontar para outra fonte. Validação de conteúdo evita aplicar um 404/HTML.
type SchemaSource = {
  sql: string
  origin: 'github' | 'custom_url' | 'bundled'
  version: string | null
  bytes: number
  repo_status: number | null
  repo_error: string | null
}
function parseSchemaVersion(sql: string): string | null {
  const m = /--\s*Schema version:\s*([0-9][\w.]*)/i.exec(sql)
  return m ? m[1] : null
}
async function loadSchemaSource(): Promise<SchemaSource> {
  const fs = await import('fs')
  const path = await import('path')
  const sqlPath = path.join(process.cwd(), 'supabase', 'schema.sql')
  const bundled = fs.existsSync(sqlPath) ? fs.readFileSync(sqlPath, 'utf8') : ''
  const bundledInfo = { ok: !!bundled, version: parseSchemaVersion(bundled), bytes: bundled.length }
  void bundledInfo
  const useCustom = !!String(process.env.SCHEMA_URL || '').trim()
  const url = String(process.env.SCHEMA_URL || '').trim() ||
    `https://raw.githubusercontent.com/${String(process.env.SCHEMA_REPO || 'carsaimz/carsailms')}/${String(process.env.SCHEMA_BRANCH || 'main')}/supabase/schema.sql`
  const ctl = new AbortController()
  const to = setTimeout(() => ctl.abort(), 12_000)
  try {
    const tok = String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim()
    const r = await fetch(url, {
      signal: ctl.signal,
      cache: 'no-store',
      headers: {
        'User-Agent': 'carsai-lms-schema',
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
      },
    })
    if (!r.ok) {
      return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: r.status, repo_error: `HTTP ${r.status}${r.status === 404 && !tok ? ' — repo privado: defina GITHUB_TOKEN nas env vars' : ''}` }
    }
    const txt = await r.text()
    if (txt.length < 1000 || !/create\s+table/i.test(txt)) {
      return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: r.status, repo_error: 'conteúdo inválido (não parece SQL do schema)' }
    }
    return { sql: txt, origin: useCustom ? 'custom_url' : 'github', version: parseSchemaVersion(txt), bytes: txt.length, repo_status: r.status, repo_error: null }
  } catch (e) {
    return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: null, repo_error: String((e as Error).message || e).slice(0, 120) }
  } finally { clearTimeout(to) }
}

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'admin-db', 90, 60_000)
  if (limited) return limited
  try {
    return await handle(req)
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
    }
    throw e
  }
}

async function handle(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    action?: string; table?: string; page?: number; search?: string; id?: string; payload?: Row; query?: string; before?: string; db_url?: string
  }
  const su = await getSessionUser()
  if (!su || su.user.profile?.role !== 'admin') return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const user = su.user.profile!
  // v2.24: com 2FA activo, operações sensíveis exigem verificação no login (AAL2)
  if (MFA_SENSITIVE_ACTIONS.has(String(body.action)) && !su.session.a2 && (await hasVerifiedMfa(user.id))) {
    return NextResponse.json({ error: 'MFA_REQUIRED' }, { status: 403 })
  }
  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })

  const T = String(body.table || '')

  switch (body.action) {
    // ── Lista de tabelas + contagem de registos ────────────────
    case 'tables': {
      const list = await Promise.all(Object.entries(TABLES).map(async ([name, cfg]) => {
        try {
          const { count, error } = await admin.from(name).select('*', { count: 'exact', head: true })
          return { name, count: error ? -1 : (count ?? 0), readonly: !!cfg.readonly, pk: cfg.pk }
        } catch {
          return { name, count: -1, readonly: !!cfg.readonly, pk: cfg.pk }
        }
      }))
      return NextResponse.json({ data: list })
    }

    // ── Registos paginados com pesquisa ────────────────────────
    case 'browse': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      const page = Math.max(0, Number(body.page || 0))
      const search = String(body.search || '').trim()

      let cols = await columnsOf(admin, T)
      let q = admin.from(T).select('*', { count: 'exact' })
      // v2.123: tipos reais (OpenAPI) — texto suporta ilike; jsonb NÃO (varre em JS)
      const types = await columnTypesOf(T)
      const TEXTY = new Set(['character varying', 'text', 'character'])
      const textCols = Object.keys(types).filter((c) => !c.endsWith('_base64') && TEXTY.has(types[c]))
      const hasJsonb = Object.values(types).some((f) => f === 'jsonb' || f === 'json')
      // varredura em memória: jsonb não suporta ilike no PostgREST — cobre texto E jsonb
      const scanSearch = async (): Promise<NextResponse> => {
        const scan = await admin.from(T).select('*').order(cfg.pk, { ascending: false }).limit(2000)
        const needle = search.toLowerCase()
        const all = ((scan.data || []) as Row[]).filter((r) =>
          Object.values(r).some((v) => v != null && JSON.stringify(v).toLowerCase().includes(needle))
        )
        const outCols = cols.length ? cols : (all.length ? Object.keys(all[0] as Row) : [])
        const nScanned = ((scan.data || []) as Row[]).length
        return NextResponse.json({ data: { rows: all.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE), count: all.length, columns: outCols, page, page_size: PAGE_SIZE, ...(nScanned >= 2000 ? { scanned: nScanned } : {}) } })
      }
      if (search) {
        const safe = search.replace(/[,()%]/g, '')
        if (Object.keys(types).length) {
          if (hasJsonb) return await scanSearch()
          if (!textCols.length) return NextResponse.json({ data: { rows: [], count: 0, columns: cols, page, page_size: PAGE_SIZE } })
          q = q.or(textCols.map((c) => `${c}.ilike.%${safe}%`).join(','))
        } else {
          // OpenAPI indisponível → heurística por amostra (só colunas de texto curtas)
          const sample = await admin.from(T).select('*').limit(20)
          const rows = (sample.data || []) as Row[]
          if (rows.length) {
            const allCols = Object.keys(rows[0] as Row)
            const uuidish = /^[0-9a-f]{8}-[0-9a-f]{4}/i
            const searchable = allCols.filter((c) => {
              if (c.endsWith('_base64')) return false
              const val = rows.find((r) => r[c] !== null && r[c] !== undefined)?.[c]
              if (typeof val !== 'string') return false
              if (uuidish.test(val)) return false
              return val.length <= 500
            })
            if (searchable.length) {
              q = q.or(searchable.map((c) => `${c}.ilike.%${safe}%`).join(','))
            } else {
              return NextResponse.json({ data: { rows: [], count: 0, columns: cols, page, page_size: PAGE_SIZE } })
            }
          }
        }
        if (!cols.length) cols = await columnsOf(admin, T)
      }
      q = q.order(cfg.pk, { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1)
      const { data, count, error } = await q
      if (error) {
        // v2.123: rede de segurança — se o ilike ainda topar um tipo exótico, refaz por varredura
        if (/~~\*|jsonb/i.test(String(error.message))) return await scanSearch()
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      return NextResponse.json({ data: { rows: (data || []) as Row[], count: count ?? 0, columns: cols, page, page_size: PAGE_SIZE } })
    }

    // ── Apagar registo (tabelas não readonly) ──────────────────
    case 'delete': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const id = String(body.id || '')
      if (!id) return NextResponse.json({ error: 'ID em falta' }, { status: 400 })
      const { error } = await admin.from(T).delete().eq(cfg.pk, id)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_deleted', `${T}[${cfg.pk}=${id}]`)
      return NextResponse.json({ data: { ok: true } })
    }

    // ── v2.16: editar linha (tabelas não readonly; pk imutável) ─
    case 'update': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const id = String(body.id || '')
      if (!id) return NextResponse.json({ error: 'ID em falta' }, { status: 400 })
      const payload = body.payload
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Object.keys(payload).length) {
        return NextResponse.json({ error: 'Sem alterações' }, { status: 400 })
      }
      // a chave primária nunca é editável; colunas desconhecidas (não presentes na amostra) são ignoradas
      const known = new Set(await columnsOf(admin, T))
      const clean = Object.fromEntries(
        Object.entries(payload).filter(([k, v]) => k !== cfg.pk && known.has(k) && v !== undefined)
      )
      if (!Object.keys(clean).length) return NextResponse.json({ error: 'Sem alterações' }, { status: 400 })
      // v2.115: site_settings não é escombreira (esteve em 93% da quota de 500 MB)
      if (T === 'site_settings' && JSON.stringify(clean).length > 600_000) {
        return NextResponse.json({ error: 'Valor demasiado grande para site_settings (>600 KB) — use GitHub Releases/Storage' }, { status: 413 })
      }
      const { error } = await admin.from(T).update(clean as never).eq(cfg.pk, id)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_updated', `${T}[${cfg.pk}=${id}] campos: ${Object.keys(clean).join(', ')}`)
      return NextResponse.json({ data: { ok: true } })
    }

    // ── v2.16: criar linha (tabelas não readonly) ───────────────
    case 'insert': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const payload = body.payload
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Object.keys(payload).length) {
        return NextResponse.json({ error: 'Sem dados' }, { status: 400 })
      }
      const known = new Set(await columnsOf(admin, T))
      const clean = Object.fromEntries(
        Object.entries(payload).filter(([k, v]) => k !== 'created_at' && k !== 'updated_at' && v !== undefined && (!known.size || known.has(k)))
      )
      if (!Object.keys(clean).length) return NextResponse.json({ error: 'Sem dados' }, { status: 400 })
      // v2.115: site_settings não é escombreira — valores >600 KB nunca entram
      if (T === 'site_settings' && JSON.stringify(clean).length > 600_000) {
        return NextResponse.json({ error: 'Valor demasiado grande para site_settings (>600 KB) — use GitHub Releases/Storage' }, { status: 413 })
      }
      const { data, error } = await admin.from(T).insert(clean as never).select().single()
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_inserted', `${T}[${cfg.pk}=${String((data as Row)?.[cfg.pk] ?? '')}]`)
      return NextResponse.json({ data })
    }

    // ── Exportação CSV (até 5000 linhas) ───────────────────────
    case 'export': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      const { data, error } = await admin.from(T).select('*').order(cfg.pk, { ascending: false }).limit(5000)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      const rows = (data || []) as Row[]
      const columns = rows.length ? Object.keys(rows[0] as Row) : await columnsOf(admin, T)
      return NextResponse.json({ data: { rows, columns } })
    }

    // ── v2.20: Editor SQL (requer a função exec_sql do schema.sql) ──
    case 'sql': {
      const limitedSql = await guardGlobal(req, 'admin-sql', 15, 60_000)
      if (limitedSql) return limitedSql
      const raw = String(body.query || '')
      if (!raw.trim()) return NextResponse.json({ error: 'Consulta vazia' }, { status: 400 })
      // a função exec_sql valida o papel do JWT (só service_role passa) — sem a
      // service key o RPC seria bloqueado; avisamos antes com uma mensagem clara
      if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
        return NextResponse.json({ error: 'SQL_NO_SERVICE_ROLE' }, { status: 400 })
      }
      const stmts = splitSqlStatements(raw)
      if (!stmts.length) return NextResponse.json({ error: 'Consulta vazia' }, { status: 400 })
      const capped = stmts.length > 100
      const list = capped ? stmts.slice(0, 100) : stmts
      const results: SqlResult[] = []
      for (let idx = 0; idx < list.length; idx++) {
        const s = list[idx]
        const { data, error } = await admin.rpc('exec_sql', { query: s, max_rows: 500 })
        if (error) {
          const code = String((error as { code?: string }).code || '')
          const msg = String(error.message || '')
          if (code === 'PGRST202' || msg.includes('exec_sql')) {
            // v2.26: exec_sql ainda não existe → tenta a ligação postgres directa
            const fb = await runSqlViaPg(list, body.db_url)
            if (fb && 'results' in fb) {
              await logActivity(user.id, user.full_name, 'db.sql_exec', `${list.length} instrução(ões) via pg: ${raw.replace(/\s+/g, ' ').slice(0, 140)}`)
              return NextResponse.json({ data: { results: fb.results, total: stmts.length, capped, via: 'pg' } })
            }
            if (fb && 'connectError' in fb) {
              // v2.123: a ligação postgres falhou (ex.: host directo só-IPv6) —
              // o UI mostra a orientação do session pooler em vez de «Missing_fn»
              results.push({ index: idx, sql: s, error: `SQL_PG_FAIL:${fb.connectError.slice(0, 200)}` })
            } else {
              results.push({ index: idx, sql: s, error: 'SQL_MISSING_FN' })
            }
          } else {
            results.push({ index: idx, sql: s, error: msg })
          }
          break // para no primeiro erro (como o editor do Supabase)
        }
        const r = (data || {}) as { kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean }
        results.push({ index: idx, sql: s, kind: r.kind, rows: r.rows, count: r.count, truncated: r.truncated, ok: r.ok })
      }
      await logActivity(user.id, user.full_name, 'db.sql_exec', `${list.length} instrução(ões): ${raw.replace(/\s+/g, ' ').slice(0, 180)}`)
      return NextResponse.json({ data: { results, total: stmts.length, capped } })
    }

    // ── v2.26: limpar logs (admin, chatbot, recuperações) ───────
    case 'clear_logs': {
      const table = String(body.table || '')
      if (!CLEARABLE_LOGS[table]) return NextResponse.json({ error: 'Tabela não pode ser limpa por aqui' }, { status: 403 })
      let del = admin.from(table).delete({ count: 'exact' })
      const before = String(body.before || '').trim()
      if (before) {
        const d = new Date(before)
        if (isNaN(d.getTime())) return NextResponse.json({ error: 'Data inválida' }, { status: 400 })
        del = del.lt('created_at', d.toISOString())
      } else {
        // v2.30: o PostgREST exige sempre uma cláusula WHERE no DELETE —
        // sem filtro de data, exclui apenas o UUID zero (apaga tudo menos isto)
        del = del.neq('id', '00000000-0000-0000-0000-000000000000')
      }
      const { count, error } = await del
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      // deixa um único registo de auditoria (a própria limpeza)
      await logActivity(user.id, user.full_name, 'logs.cleared', `${CLEARABLE_LOGS[table]} — ${count ?? 0} registo(s) apagado(s)${before ? ` (antes de ${before.slice(0, 10)})` : ''}`)
      return NextResponse.json({ data: { ok: true, deleted: count ?? 0 } })
    }

    // ── v2.63: estado do schema (o que o "Reparar schema" vai aplicar) ──
    // versão do bundle vs versão no repo GitHub — sem escrever nada na BD
    case 'schema_info': {
      const src = await loadSchemaSource()
      return NextResponse.json({ data: {
        bundled_version: parseSchemaVersion(await (async () => { const fs = await import('fs'); const path = await import('path'); const p = path.join(process.cwd(), 'supabase', 'schema.sql'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '' })()),
        apply_source: src.origin,
        apply_version: src.version,
        apply_bytes: src.bytes,
        repo_status: src.repo_status,
        repo_error: src.repo_error,
        github_token_set: !!String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim(),
      } })
    }

    // ── v2.26: reaplicar o schema (repara exec_sql em falta sem SQL Editor) ──
    // v2.59: o schema.sql cresceu para ~750 KB — executado como UM client.query()
    // qualquer excepção (connect falhado, SQL inválido, timeout do Vercel) rebentava
    // fora do try/catch e o Next devolvia texto puro → o browser mostrava
    // "Resposta inválida". Agora: divisão em instruções, execução sequencial com
    // relatório, erros "already exists" ignorados (reparação idempotente) e SEMPRE
    // uma resposta JSON com a causa real.
    // v2.63: o SQL vem PRIMEIRO do repo (GitHub main — sempre actual, mesmo que
    // o bundle do deploy esteja velho) com fallback para o bundle; a resposta
    // indica a fonte e a versão ("-- Schema version: X") do que foi aplicado.
    case 'apply_schema': {
      const src = await loadSchemaSource()
      const sql = src.sql
      if (!sql) return NextResponse.json({ error: 'schema.sql não encontrado (repo indisponível e bundle vazio)' }, { status: 500 })
      const repoMeta = { schema_source: src.origin, schema_version: src.version, schema_bytes: src.bytes, repo_status: src.repo_status, repo_error: src.repo_error }
      const viaBody = String(body.db_url || '').trim()
      const viaEnv = String(process.env.SUPABASE_DB_URL || '').trim()
      const viaMgmt = String(process.env.SUPABASE_ACCESS_TOKEN || '').trim()
      const ref = String(process.env.SUPABASE_PROJECT_REF || '').trim()
      // dividir em instruções fora de blocos $$ / aspas / comentários
      const splitSql = (src: string): string[] => {
        const out: string[] = []
        let cur = ''
        let inS = false
        let dollar: string | null = null
        for (let i = 0; i < src.length; i++) {
          const ch = src[i]
          const two = src.slice(i, i + 2)
          if (!inS && !dollar && two === '--') { const nl = src.indexOf('\n', i); cur += src.slice(i, nl === -1 ? src.length : nl); i = nl === -1 ? src.length : nl; continue }
          if (!inS && !dollar && two === '/*') { const end = src.indexOf('*/', i + 2); i = end === -1 ? src.length : end + 1; continue }
          if (!inS && !dollar && ch === "'" ) { inS = true; cur += ch; continue }
          if (inS) { if (ch === "'" && src[i + 1] === "'") { cur += "''"; i++; continue } if (ch === "'") inS = false; cur += ch; continue }
          if (!dollar && ch === '$') {
            const m = /^(\$[A-Za-z0-9_]*\$)/.exec(src.slice(i))
            if (m) { dollar = m[1]; cur += m[1]; i += m[1].length - 1; continue }
          }
          if (dollar) {
            if (src.startsWith(dollar, i)) { cur += dollar; i += dollar.length - 1; dollar = null; continue }
            cur += ch; continue
          }
          if (ch === ';') { if (cur.trim()) out.push(cur.trim()); cur = ''; continue }
          cur += ch
        }
        if (cur.trim()) out.push(cur.trim())
        return out
      }
      const IGNORE = new Set(['42P07', '42710', '42701', '42P06', '42723', '23505', '42P16'])
      const statements = splitSql(sql)
      const runStatements = async (
        exec: (stmt: string) => Promise<void>,
      ): Promise<{ applied: number; skipped: number; failed: number; errors: string[] }> => {
        let applied = 0; let skipped = 0; let failed = 0
        const errors: string[] = []
        for (const stmt of statements) {
          try { await exec(stmt); applied++ }
          catch (err) {
            const e = err as { code?: string; message?: string }
            const code = String(e.code || '')
            const msg = String(e.message || err)
            if (IGNORE.has(code) || /already exists/i.test(msg)) { skipped++; continue }
            failed++
            if (errors.length < 5) errors.push(`${code || 'SQL'}: ${msg.slice(0, 160)}`)
          }
        }
        return { applied, skipped, failed, errors }
      }
      try {
        if (viaBody || viaEnv) {
          // v2.121: normaliza a connection string (senha com #, @, espaços já não
          // rebenta com «DB_ERROR: Invalid URL») e verifica se o exec_sql ficou criado
          const cs = normalizePostgresUrl(viaBody || viaEnv)
          const pg = await import('pg')
          const client = new pg.Client({
            connectionString: cs,
            ssl: pgSslFor(cs),
            connectionTimeoutMillis: 15000,
          })
          try {
            await client.connect()
            const rep = await runStatements((stmt) => client.query(stmt))
            let execSqlOk: boolean | null = null
            try {
              const chk = await client.query("select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname = 'exec_sql' and n.nspname = 'public' limit 1")
              execSqlOk = (chk.rowCount ?? 0) > 0
            } catch { execSqlOk = null }
            await logActivity(user.id, user.full_name, 'db.schema_applied', `schema reaplicado por instruções (${viaBody ? 'db_url do pedido' : 'env'}; fonte ${src.origin} ${src.version || '?'}): ${rep.applied} ok, ${rep.skipped} já existiam, ${rep.failed} falharam, exec_sql ${execSqlOk === null ? '?' : execSqlOk ? 'criado' : 'AUSENTE'}`)
            return NextResponse.json({ data: { ok: rep.failed === 0, via: viaBody ? 'db_url' : 'env', statements: statements.length, exec_sql_ok: execSqlOk, ...repoMeta, ...rep } })
          } catch (err) {
            // v2.123: o host DIRECTO do Supabase (db.<ref>.supabase.co) é apenas IPv6
            // em projectos sem add-on IPv4 — a Vercel só resolve IPv4 → «getaddrinfo
            // ENOTFOUND». Sem Management API configurada, devolve a orientação do
            // session pooler em vez de um DB_ERROR crú; com ela, segue para o caminho mgmt.
            const msg = err instanceof Error ? err.message : String(err)
            if (!(viaMgmt && ref)) {
              if (pgDirectHostIssue(msg)) {
                return NextResponse.json({ error: `PG_POOLER_NEEDED:${msg.slice(0, 200)}`, ...repoMeta }, { status: 502 })
              }
              return NextResponse.json({ error: `DB_ERROR: ${msg.slice(0, 220)}`, ...repoMeta }, { status: 500 })
            }
            // a ligação pg falhou ANTES de aplicar qualquer instrução (connect é o
            // 1.º passo) — o schema ainda não foi tocado; a Management API assume
          } finally { await client.end().catch(() => {}) }
        }
        if (viaMgmt && ref) {
          // a Management API aceita apenas UMA instrução por pedido neste endpoint —
          // enviar por blocos (limitado: erros de "already exists" contam como ignorados)
          let applied = 0; let skipped = 0; let failed = 0
          const errors: string[] = []
          const list = statements.slice(0, 400) // tecto de segurança de tempo do Vercel
          for (const stmt of list) {
            try {
              const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${viaMgmt}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: stmt }),
              })
              if (!r.ok) {
                const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string }
                throw Object.assign(new Error(j.message || j.error || `Management API HTTP ${r.status}`), { code: '' })
              }
              applied++
            } catch (err) {
              const msg = String((err as Error).message || err)
              if (/already exists/i.test(msg)) { skipped++; continue }
              failed++
              if (errors.length < 5) errors.push(msg.slice(0, 160))
            }
          }
          // v2.121: confirma se o exec_sql ficou criado (o requisito pergunta «SQL diz
          // que a função exec_sql não existe» — agora o relatório mostra o estado)
          let execSqlOk: boolean | null = null
          try {
            const chk = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${viaMgmt}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ query: "select count(*)::int as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname = 'exec_sql' and n.nspname = 'public'" }),
            })
            if (chk.ok) {
              const j = (await chk.json()) as { n?: number }[]
              execSqlOk = Array.isArray(j) && Number(j[0]?.n) > 0
            }
          } catch { execSqlOk = null }
          await logActivity(user.id, user.full_name, 'db.schema_applied', `schema reaplicado via Management API (fonte ${src.origin} ${src.version || '?'}): ${applied} ok, ${skipped} já existiam, ${failed} falharam, exec_sql ${execSqlOk === null ? '?' : execSqlOk ? 'criado' : 'AUSENTE'}`)
          return NextResponse.json({ data: { ok: failed === 0, via: 'management_api', statements: list.length, exec_sql_ok: execSqlOk, ...repoMeta, applied, skipped, failed, errors } })
        }
        return NextResponse.json({ error: 'NO_DB_SOURCE' }, { status: 400 })
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        return NextResponse.json({ error: `DB_ERROR: ${msg.slice(0, 220)}` }, { status: 500 })
      }
    }


    // ── v2.24: Backup completo em JSON (todas as tabelas geríveis) ──
    case 'backup': {
      const MAX_ROWS = 1000
      const tables: Record<string, { count: number; truncated: boolean; rows: Row[] }> = {}
      for (const [name, cfg] of Object.entries(TABLES)) {
        try {
          const { count } = await admin.from(name).select('*', { count: 'exact', head: true })
          const total = count ?? 0
          const { data, error } = await admin.from(name).select('*').order(cfg.pk, { ascending: false }).limit(MAX_ROWS)
          tables[name] = { count: total, truncated: total > MAX_ROWS, rows: (error ? [] : (data || [])) as Row[] }
        } catch {
          tables[name] = { count: -1, truncated: false, rows: [] }
        }
      }
      await logActivity(user.id, user.full_name, 'db.backup', `backup JSON de ${Object.keys(TABLES).length} tabelas`)
      return NextResponse.json({
        data: {
          generated_at: new Date().toISOString(),
          app: 'carsai-lms',
          version: process.env.npm_package_version || '2.24.0',
          max_rows_per_table: MAX_ROWS,
          tables,
        },
      })
    }

    default:
      return NextResponse.json({ error: 'Ação desconhecida' }, { status: 400 })
  }
}
