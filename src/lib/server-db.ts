// Carsai LMS — Camada de dados do servidor (apenas Supabase real — produção)
//
// Regra Dourada:
//   - SUPABASE_SERVICE_ROLE_KEY é SECRETO e nunca viaja para o cliente.
//   - SUPABASE_ANON_KEY é pública e pode ser exposta, mas RLS ainda se aplica.
//   - SUPABASE_JWT_SECRET é SECRETO — usado apenas no server-side para validar tokens.
//   - O import "server-only" garante que este arquivo roda apenas no server-side.
import 'server-only'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import type { Profile } from './types'
import {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_JWT_SECRET,
  buildPostgresUrlFromEnv,
  isServiceRoleConfigured,
} from './env-supabase'

export { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET }

export class DbNotConfiguredError extends Error {
  constructor() { super('DB_NOT_CONFIGURED: Supabase não configurado (defina SUPABASE_URL e SUPABASE_ANON_KEY)') }
}

let adminClient: SupabaseClient | null = null

/** Cliente com service-role (apenas server, ignora RLS) */
export function getAdminClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  if (!adminClient) {
    if (!SUPABASE_SERVICE_ROLE_KEY) return null
    adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }
  return adminClient
}

/** Cliente anónimo (server) para signInWithPassword */
export function getAnonClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } })
}

/** Cliente de dados: Supabase real. Sem banco configurado lança DbNotConfiguredError
 *  — as APIs devolvem estado vazio controlado (sem dados falsos). */
export function db(): SupabaseClient {
  const admin = getAdminClient()
  if (admin) return admin
  throw new DbNotConfiguredError()
}

/** Connection string do Postgres montada a partir das env vars (sem colar URL à mão). */
export function getPostgresUrl(password?: string): string {
  return buildPostgresUrlFromEnv(password)
}

/** Indica se o service-role está configurado (operações administrativas). */
export function isServiceRoleConfiguredLocal(): boolean {
  return isServiceRoleConfigured()
}

// ─── Autenticação ────────────────────────────────────────────────
export interface SessionUser { id: string; email: string; profile: Profile | null }

/** Cria a linha profiles em falta (auto-reparação) e devolve-a */
async function ensureProfileRow(
  admin: SupabaseClient,
  uid: string,
  email: string,
  metadata?: Record<string, unknown> | null,
): Promise<Profile | null> {
  const meta = (metadata || {}) as Record<string, unknown>
  const fullName = String(meta.full_name || meta.name || email.split('@')[0] || 'Utilizador')
  const { error } = await admin.from('profiles').upsert({
    id: uid, full_name: fullName, email, role: 'student', status: 'active',
  })
  if (error) return null
  const { data: created } = await admin.from('profiles').select('*').eq('id', uid).maybeSingle()
  return (created as unknown as Profile) || null
}

/** Decodifica e verifica a assinatura de um JWT do Supabase Auth usando
 *  SUPABASE_JWT_SECRET (HS256). Sem dependência externa — usa o crypto nativo do Node.
 *  Devolve o payload se a assinatura for válida, null caso contrário. */
function verifySupabaseJwt(token: string): { sub: string; email?: string; role?: string; aud?: string; exp?: number } | null {
  if (!SUPABASE_JWT_SECRET) return null
  try {
    const [headerB64, payloadB64, sigB64] = token.split('.')
    if (!headerB64 || !payloadB64 || !sigB64) return null
    const data = `${headerB64}.${payloadB64}`
    const sig = Buffer.from(sigB64, 'base64url')
    const expected = crypto.createHmac('sha256', SUPABASE_JWT_SECRET).update(data).digest()
    if (!crypto.timingSafeEqual(sig, expected)) return null
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString())
    if (payload.exp && payload.exp * 1000 < Date.now()) return null
    return payload
  } catch { return null }
}

/** Verifica um access token do supabase-auth. Se a linha profiles não existir,
 *  cria-a automaticamente (auto-reparação — evita utilizadores "fantasma" sem perfil). */
export async function verifySupabaseToken(token: string): Promise<SessionUser | null> {
  // 1) Tenta verificação local via JWT (SUPABASE_JWT_SECRET) — mais rápido,
  //    funciona sem chamar a API do Supabase e sem rede.
  if (SUPABASE_JWT_SECRET) {
    const payload = verifySupabaseJwt(token)
    if (payload) {
      const admin = getAdminClient()
      if (!admin) return null
      let profile = await admin.from('profiles').select('*').eq('id', payload.sub).maybeSingle()
      if (!profile.data) {
        await ensureProfileRow(admin, payload.sub, payload.email || '', { full_name: payload.sub })
        profile = await admin.from('profiles').select('*').eq('id', payload.sub).maybeSingle()
      }
      return { id: payload.sub, email: payload.email || '', profile: (profile.data as unknown as Profile) || null }
    }
  }
  // 2) Fallback: chama a API do Supabase (admin.auth.getUser).
  const admin = getAdminClient()
  if (!admin) return null
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return null
  let profile = await admin.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  if (!profile.data) {
    await ensureProfileRow(admin, data.user.id, data.user.email || '', data.user.user_metadata)
    profile = await admin.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  }
  return { id: data.user.id, email: data.user.email || '', profile: (profile.data as unknown as Profile) || null }
}

export async function findProfileByEmail(email: string): Promise<Profile | null> {
  const { data } = await db().from('profiles').select('*').ilike('email', email).maybeSingle()
  return (data as unknown as Profile) || null
}

// ─── v2.12: Cupões ───────────────────────────────────────────────
export interface CouponCheck {
  ok: boolean
  reason?: string
  discount?: number
  coupon_id?: string
}

/** Valida um cupom contra um curso: activo, dentro da validade, com usos
 *  disponíveis e compatível com o curso (restrito a curso/categoria). */
export async function validateCoupon(
  client: SupabaseClient,
  code: string,
  courseId: string,
  pathId?: string,
): Promise<CouponCheck> {
  const clean = String(code || '').trim().toUpperCase()
  if (!clean) return { ok: false, reason: 'Cupom vazio' }
  // v2.50 — S-6: cupão de TRILHA (desconto na taxa do certificado da trilha)
  if (pathId && !courseId) {
    try {
      const { data, error } = await client.from('coupons')
        .select('id, code, discount_percent, max_uses, uses, valid_until, status, path_id')
        .eq('code', clean).maybeSingle()
      if (error || !data) return { ok: false, reason: 'Cupom indisponível' }
      const c = data as unknown as Record<string, unknown>
      if (Number(c.status) !== 1) return { ok: false, reason: 'Cupom inactivo' }
      if (Number(c.discount_percent) <= 0) return { ok: false, reason: 'Cupom sem desconto' }
      if (Number(c.uses) >= Number(c.max_uses)) return { ok: false, reason: 'Cupom esgotado' }
      if (c.valid_until && new Date(String(c.valid_until)).getTime() < Date.now()) {
        return { ok: false, reason: 'Cupom expirado' }
      }
      if (c.path_id && String(c.path_id) !== String(pathId)) {
        return { ok: false, reason: 'Cupom não aplicável a esta trilha' }
      }
      if (!c.path_id) {
        return { ok: false, reason: 'Cupom não aplicável a esta trilha' }
      }
      return { ok: true, discount: Number(c.discount_percent), coupon_id: String(c.id) }
    } catch { return { ok: false, reason: 'Cupom indisponível' } }
  }
  let coupon: Record<string, unknown> | null = null
  try {
    const { data, error } = await client.from('coupons')
      .select('id, code, discount_percent, max_uses, uses, valid_until, status, course_id, category_id')
      .eq('code', clean).maybeSingle()
    if (error) return { ok: false, reason: 'Cupom indisponível' }
    coupon = (data as unknown as Record<string, unknown>) || null
  } catch { return { ok: false, reason: 'Cupom indisponível' } }
  if (!coupon) return { ok: false, reason: 'Cupom não encontrado' }
  if (Number(coupon.status) !== 1) return { ok: false, reason: 'Cupom inactivo' }
  if (Number(coupon.discount_percent) <= 0) return { ok: false, reason: 'Cupom sem desconto' }
  if (Number(coupon.uses) >= Number(coupon.max_uses)) return { ok: false, reason: 'Cupom esgotado' }
  if (coupon.valid_until && new Date(String(coupon.valid_until)).getTime() < Date.now()) {
    return { ok: false, reason: 'Cupom expirado' }
  }
  if (coupon.course_id && String(coupon.course_id) !== String(courseId)) {
    return { ok: false, reason: 'Cupom não aplicável a este curso' }
  }
  if (coupon.category_id) {
    try {
      const { data: course } = await client.from('courses').select('category_id').eq('id', courseId).maybeSingle()
      const cat = (course as unknown as { category_id?: string } | null)?.category_id
      if (!cat || String(cat) !== String(coupon.category_id)) {
        return { ok: false, reason: 'Cupom não aplicável a este curso' }
      }
    } catch { return { ok: false, reason: 'Cupom não aplicável a este curso' } }
  }
  return { ok: true, discount: Number(coupon.discount_percent), coupon_id: String(coupon.id) }
}

// ─── v2.23: Bolsas por mérito ────────────────────────────────────
export interface MeritCheck {
  eligible: boolean
  kind?: 'percent' | 'free'
  percent?: number
  rule_id?: string
  rule_name?: string
}

export interface MeritStats {
  points: number
  streak: number
  completed: number
}

/** Métricas de mérito do utilizador: pontos, streak actual e cursos concluídos. */
export async function meritStatsFor(client: SupabaseClient, userId: string): Promise<MeritStats> {
  const stats: MeritStats = { points: 0, streak: 0, completed: 0 }
  try {
    const [pts, stk, enr] = await Promise.all([
      client.from('user_points').select('points').eq('user_id', userId).maybeSingle(),
      client.from('study_streaks').select('current_streak').eq('user_id', userId).maybeSingle(),
      client.from('enrollments').select('id', { count: 'exact', head: true }).eq('student_id', userId).eq('is_completed', true),
    ])
    stats.points = Number((pts.data as unknown as { points?: number } | null)?.points || 0)
    stats.streak = Number((stk.data as unknown as { current_streak?: number } | null)?.current_streak || 0)
    stats.completed = enr.count || 0
  } catch { /* tabelas em falta — métricas a zero */ }
  return stats
}

/** Melhor regra de bolsa aplicável ao utilizador e curso (gratis > maior desconto).
 *  Tolerante a tabelas em falta: devolve sem elegibilidade em vez de falhar. */
export async function bestMeritFor(
  client: SupabaseClient,
  userId: string,
  courseId: string,
  stats?: MeritStats,
): Promise<MeritCheck> {
  try {
    const { data: rules } = await client.from('merit_rules').select('*').eq('status', 1)
    const list = (rules as unknown as {
      id: string; name: string; kind: string; percent: number; min_points: number
      min_streak: number; min_courses: number; scope: string; course_id: string | null
      starts_at: string | null; ends_at: string | null
    }[] | null) || []
    const now = Date.now()
    const st = stats || await meritStatsFor(client, userId)
    let best: MeritCheck = { eligible: false }
    for (const r of list) {
      if (r.starts_at && new Date(r.starts_at).getTime() > now) continue
      if (r.ends_at && new Date(r.ends_at).getTime() < now) continue
      if (r.scope === 'course' && String(r.course_id || '') !== String(courseId)) continue
      if (st.points < Number(r.min_points || 0)) continue
      if (st.streak < Number(r.min_streak || 0)) continue
      if (st.completed < Number(r.min_courses || 0)) continue
      const cand: MeritCheck = { eligible: true, kind: r.kind === 'free' ? 'free' : 'percent', percent: Number(r.percent || 0), rule_id: r.id, rule_name: r.name }
      const better = !best.eligible
        || (cand.kind === 'free' && best.kind !== 'free')
        || (cand.kind === best.kind && (cand.percent || 0) > (best.percent || 0))
      if (better) best = cand
    }
    return best
  } catch {
    return { eligible: false }
  }
}

/** Cria utilizador admin no Supabase (usado pelo instalador/wizard) */
export async function createAdminUser(name: string, email: string, password: string) {
  const admin = getAdminClient()
  if (!admin) return { ok: false, error: 'Supabase não configurado' }
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: name },
  })
  if (error) return { ok: false, error: error.message }
  const uid = data.user!.id
  const { error: pErr } = await admin.from('profiles').upsert({
    id: uid, full_name: name, email, role: 'admin', status: 'active',
  })
  return { ok: !pErr, error: pErr?.message, uid }
}
