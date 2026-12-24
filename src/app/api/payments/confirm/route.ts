// Carsai Academy — v2.18: confirmação no retorno do checkout (redirect flows)
// POST { provider, ref (payments/donations id), session_id? (stripe), token? (paypal order id) }
// O utilizador volta ao site com ?confirm=<id>&provider=… — a UI chama esta rota,
// que valida junto do provedor e aprova o pagamento (server-side).
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'
import { stripeSessionPaid, paypalCapture, mpesaStatus } from '@/lib/payments'
import { approveCoursePayment, approveDonation } from '@/lib/payments-approve'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = guard(req, 'pay-confirm', 20, 60_000)
  if (limited) return limited
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const provider = String(body.provider || '')
  const ref = String(body.ref || '')
  const kind = body.kind === 'donation' ? 'donation' : 'course'
  if (!ref || !provider) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })

  try {
    if (provider === 'stripe') {
      const sessionId = String(body.session_id || '')
      if (!sessionId) return NextResponse.json({ error: 'session_id em falta' }, { status: 400 })
      const r = await stripeSessionPaid(sessionId)
      if (!r.paid) return NextResponse.json({ ok: false, error: r.error || 'Pagamento ainda não confirmado' }, { status: 202 })
      const res = kind === 'donation' ? await approveDonation(ref) : await approveCoursePayment(ref)
      return NextResponse.json(res.ok ? { ok: true } : { ok: false, error: res.error }, { status: res.ok ? 200 : 500 })
    }
    if (provider === 'paypal') {
      const orderId = String(body.token || '')
      if (!orderId) return NextResponse.json({ error: 'token em falta' }, { status: 400 })
      const r = await paypalCapture(orderId)
      if (!r.paid) return NextResponse.json({ ok: false, error: r.error || 'Pagamento não capturado' }, { status: 202 })
      const res = kind === 'donation' ? await approveDonation(r.ref || ref) : await approveCoursePayment(r.ref || ref)
      return NextResponse.json(res.ok ? { ok: true } : { ok: false, error: res.error }, { status: res.ok ? 200 : 500 })
    }
    if (provider === 'mpesa' || provider === 'emola') {
      // push C2B: consulta o estado pela referência guardada no checkout
      const pr = kind === 'donation'
        ? await (await import('@/lib/server-db')).db().from('donations').select('checkout_ref').eq('id', ref).maybeSingle()
        : await (await import('@/lib/server-db')).db().from('payments').select('checkout_ref').eq('id', ref).maybeSingle()
      const row = pr.data as unknown as { checkout_ref: string | null } | null
      if (!row?.checkout_ref) return NextResponse.json({ ok: false, error: 'Sem referência do provedor' }, { status: 404 })
      const r = provider === 'mpesa' ? await mpesaStatus(row.checkout_ref) : { paid: false, error: 'Confirma no telefone — a aprovação chega por webhook' }
      if (!r.paid) return NextResponse.json({ ok: false, pending: true, error: r.error || 'Ainda sem confirmação do provedor' }, { status: 202 })
      const res = kind === 'donation' ? await approveDonation(ref) : await approveCoursePayment(ref)
      return NextResponse.json(res.ok ? { ok: true } : { ok: false, error: res.error }, { status: res.ok ? 200 : 500 })
    }
    return NextResponse.json({ error: 'Provedor desconhecido' }, { status: 400 })
  } catch {
    return NextResponse.json({ error: 'Serviço de pagamento indisponível' }, { status: 503 })
  }
}
