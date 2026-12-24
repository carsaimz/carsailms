// Carsai Academy — v2.23: elegibilidade de bolsas por mérito (pré-visualização)
// POST { course_id, user_id? (só admin) } → melhor regra aplicável + valores
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, bestMeritFor, meritStatsFor } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = guard(req, 'merit', 30, 60_000)
  if (limited) return limited

  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const courseId = String((body as { course_id?: string })?.course_id || '')
  if (!courseId) return NextResponse.json({ error: 'Dados em falta' }, { status: 400 })

  // admin pode pré-visualizar a elegibilidade de outro utilizador
  const isAdmin = su.profile.role === 'admin'
  const requested = String((body as { user_id?: string })?.user_id || '')
  const userId = isAdmin && requested ? requested : su.profile.id

  const stats = await meritStatsFor(db(), userId)
  const merit = await bestMeritFor(db(), userId, courseId, stats)

  // preço do curso para o cliente calcular o valor final
  const { data: course } = await db().from('courses').select('price, discount_price, currency, is_free').eq('id', courseId).maybeSingle()
  const c = (course as unknown as { price?: number; discount_price?: number | null; currency?: string; is_free?: boolean } | null) || {}
  const base = Number(c.discount_price ?? c.price ?? 0)
  const percent = merit.eligible ? (merit.kind === 'free' ? 100 : Number(merit.percent || 0)) : 0
  const final = Math.max(0, Math.round((base * (100 - percent)) / 100))

  return NextResponse.json({
    eligible: merit.eligible,
    kind: merit.kind || null,
    percent: merit.eligible && merit.kind === 'percent' ? Number(merit.percent || 0) : 0,
    rule_name: merit.rule_name || null,
    stats,
    base_amount: base,
    final_amount: final,
    currency: c.currency || 'MZN',
    is_free: !!c.is_free,
  })
}
