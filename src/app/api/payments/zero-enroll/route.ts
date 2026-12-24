// Carsai Academy — v2.46: inscrição a preço ZERO pelo servidor (pedido do produto)
//
// Dois casos chegam aqui (sempre a partir do checkout):
//  1. Curso gratuito (is_free) — o checkout mostra só a confirmação; esta rota
//     cria a inscrição de forma idempotente e validada no servidor.
//  2. Curso PAGO com cupão de 100% (o desconto chega a 0) — comportamento de
//     gratuito, MAS fica o registo do pagamento aprovado com amount = 0 e a
//     FACTURA correspondente emitida (o requisito pediu: "mantém 0 na factura").
//
// NOTA: VIP da loja / quota Premium / bolsa por mérito continuam pelo insert
// directo de enrollments — o guard de /api/data valida e CONSOME a quota
// (service-role aqui contornaria essa contabilidade).
// Porquê servidor? a RLS só deixa o estudante inserir payments 'pending' e o
// issue_invoice é service_role-only — o fluxo 0 MT tem de ser server-side.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, validateCoupon, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { notifyDataEvent } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'zero-enroll', 12, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })
  const userId = su.profile.id

  const body = (await req.json().catch(() => ({}))) as { course_id?: string; coupon_code?: string }
  const courseId = String(body.course_id || '')
  const couponCode = String(body.coupon_code || '').trim().toUpperCase()
  if (!courseId) return NextResponse.json({ error: 'Curso em falta' }, { status: 400 })

  const client = db()
  try {
    const cr = await client.from('courses').select('id, title, price, discount_price, currency, is_free').eq('id', courseId).maybeSingle()
    const course = cr.data as unknown as { id: string; title: string; price: number; discount_price: number | null; currency: string; is_free: boolean } | null
    if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })

    // idempotência: já inscrito → OK (o checkout mostra o estado de sucesso)
    const ex = await client.from('enrollments').select('id').eq('course_id', courseId).eq('student_id', userId).maybeSingle()
    if (ex.data) return NextResponse.json({ ok: true, already: true })

    // valor final no SERVIDOR (o cliente nunca decide o preço)
    const base = Number(course.discount_price ?? course.price ?? 0)
    let usedCoupon: string | null = null
    if (!course.is_free) {
      // curso pago sem cupão → não é caso 0 MT (VIP/quota/bolsa seguem o guard de /api/data)
      if (!couponCode) return NextResponse.json({ error: 'not_zero' }, { status: 400 })
      const chk = await validateCoupon(client, couponCode, courseId)
      if (!chk.ok) return NextResponse.json({ error: chk.reason || 'Cupom inválido' }, { status: 400 })
      const final = Math.max(0, Math.round((base * (100 - (chk.discount || 0))) / 100))
      if (final > 0) {
        // o cupão não cobre tudo — o cliente usa o checkout normal com o desconto
        return NextResponse.json({ error: 'not_zero', final_amount: final, discount_percent: chk.discount }, { status: 400 })
      }
      usedCoupon = couponCode
    }

    // 1) pagamento 0 MT aprovado + FACTURA (só no caso do cupão 100%)
    if (usedCoupon) {
      const pay = await client.from('payments').insert({
        user_id: userId, course_id: courseId, method: `Cupom ${usedCoupon}`,
        reference: usedCoupon, coupon_code: usedCoupon,
        amount: 0, currency: course.currency || 'MZN', status: 'approved',
        note: `Inscrição gratuita — cupom 100% (${usedCoupon})`.slice(0, 300),
      } as never).select('id').single()
      const paymentId = (pay.data as unknown as { id: string } | null)?.id || null
      if (paymentId) {
        try { await client.rpc('issue_invoice', { p_payment_id: paymentId, p_donation_id: null }) } catch { /* factura pode ser reemitida depois */ }
        // usa o cupão (contador — era nunca incrementado)
        try {
          const c = await client.from('coupons').select('uses').eq('code', usedCoupon).maybeSingle()
          const uses = Number((c.data as unknown as { uses?: number } | null)?.uses || 0)
          await client.from('coupons').update({ uses: uses + 1 } as never).eq('code', usedCoupon)
        } catch { /* contador não bloqueia */ }
        void notifyDataEvent('payments', 'update', {
          id: paymentId, user_id: userId, course_id: courseId, amount: 0,
          currency: course.currency || 'MZN', status: 'approved', method: `Cupom ${usedCoupon}`,
        }).catch(() => {})
      }
    }

    // 2) inscrição (depois do pagamento — o guard de dados exige pagamento aprovado)
    const ins = await client.from('enrollments').insert({
      course_id: courseId, student_id: userId, progress: 0, is_completed: false, status: 'active',
    } as never).select('id').single()
    if (ins.error) return NextResponse.json({ error: 'Falha ao criar inscrição' }, { status: 500 })

    return NextResponse.json({ ok: true, course_id: courseId, coupon: usedCoupon })
  } catch {
    return NextResponse.json({ error: 'Serviço indisponível' }, { status: 503 })
  }
}
