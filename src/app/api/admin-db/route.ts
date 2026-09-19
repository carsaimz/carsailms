// Carsai LMS — v2.11: API de gestão de base de dados (apenas administradores)
// Ações: tables (listar + contagens) | browse (registos paginados + pesquisa)
//        | delete (apagar registo) | export (CSV até 5000 linhas)
//        | update (v2.16: editar linha) | insert (v2.16: criar linha)
// Usa o cliente service-role (ignora RLS) — acesso restrito a role=admin e
// limitado às tabelas da whitelist abaixo. Operações são registadas em activity_logs.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAdminClient, verifySupabaseToken, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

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

async function getSessionUser() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    if (su) return su.profile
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
  const limited = guard(req, 'admin-db', 90, 60_000)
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
    action?: string; table?: string; page?: number; search?: string; id?: string; payload?: Row
  }
  const user = await getSessionUser()
  if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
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

    default:
      return NextResponse.json({ error: 'Ação desconhecida' }, { status: 400 })
  }
}
