// Carsai LMS — v2.11: API de gestão de base de dados (apenas administradores)
// Ações: tables (listar + contagens) | browse (registos paginados + pesquisa)
//        | delete (apagar registo) | export (CSV até 5000 linhas)
//        | update (v2.16: editar linha) | insert (v2.16: criar linha)
//        | sql (v2.20: editor SQL — divide o script e executa via RPC exec_sql)
// Usa o cliente service-role (ignora RLS) — acesso restrito a role=admin e
// limitado às tabelas da whitelist abaixo. Operações são registadas em activity_logs.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAdminClient, verifySupabaseToken, DbNotConfiguredError, SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, type SessionPayload } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'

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
const MFA_SENSITIVE_ACTIONS = new Set(['sql', 'delete', 'update', 'insert', 'backup'])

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
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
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
    action?: string; table?: string; page?: number; search?: string; id?: string; payload?: Row; query?: string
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
      if (search) {
        // pesquisa apenas em colunas de texto curtas (evita ilike em uuid/binário)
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
            q = q.or(searchable.map((c) => `${c}.ilike.%${search.replace(/[,()%]/g, '')}%`).join(','))
          } else {
            return NextResponse.json({ data: { rows: [], count: 0, columns: cols, page, page_size: PAGE_SIZE } })
          }
        }
        if (!cols.length) cols = await columnsOf(admin, T)
      }
      q = q.order(cfg.pk, { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1)
      const { data, count, error } = await q
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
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
      type SqlResult = { index: number; sql: string; kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean; error?: string }
      const results: SqlResult[] = []
      for (let idx = 0; idx < list.length; idx++) {
        const s = list[idx]
        const { data, error } = await admin.rpc('exec_sql', { query: s, max_rows: 500 })
        if (error) {
          const code = String((error as { code?: string }).code || '')
          const msg = String(error.message || '')
          if (code === 'PGRST202' || msg.includes('exec_sql')) {
            results.push({ index: idx, sql: s, error: 'SQL_MISSING_FN' })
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
