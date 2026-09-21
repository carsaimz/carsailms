// Carsai LMS — v2.12: validação de cupom em tempo real (pré-visualização no formulário de pagamento)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, validateCoupon, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = guard(req, 'coupon', 20, 60_000)
  if (limited) return limited

  // requer sessão — evita enumeração de cupons por visitantes anónimos
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })

  const body = await req.json().catch(() => null)
  const code = String((body as { code?: string })?.code || '').trim()
  const courseId = String((body as { course_id?: string })?.course_id || '')
  if (!code || !courseId) return NextResponse.json({ valid: false, reason: 'Dados em falta' }, { status: 400 })

  const chk = await validateCoupon(db(), code, courseId)
  if (!chk.ok) return NextResponse.json({ valid: false, reason: chk.reason || 'Cupom inválido' })

  // devolve o preço do curso para o cliente calcular o valor final
  const { data: course } = await db().from('courses').select('price, discount_price, currency, is_free').eq('id', courseId).maybeSingle()
  const c = (course as unknown as { price?: number; discount_price?: number | null; currency?: string; is_free?: boolean } | null) || {}
  const base = Number(c.discount_price ?? c.price ?? 0)
  const final = Math.max(0, Math.round((base * (100 - (chk.discount || 0))) / 100))
  return NextResponse.json({ valid: true, discount_percent: chk.discount, base_amount: base, final_amount: final, currency: c.currency || 'MZN', is_free: !!c.is_free })
}
