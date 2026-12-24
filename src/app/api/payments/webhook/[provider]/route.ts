// Carsai Academy — v2.18: webhooks dos provedores de pagamento (server-to-server)
// POST /api/payments/webhook/stripe|paypal|mpesa|emola
// Localiza o pagamento/doação pela referência e aprova (idempotente).
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/server-db'
import { stripeSessionPaid, paypalCapture } from '@/lib/payments'
import { approveCoursePayment, approveDonation } from '@/lib/payments-approve'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

/** Extrai a nossa referência (ref do pagamento/doação) + providerRef do payload. */
function extractRef(payload: Record<string, unknown>): { ref: string | null; providerRef: string | null; orderId: string | null } {
  // Stripe event
  if (payload.type === 'checkout.session.completed' || payload.type === 'checkout.session.async_payment_succeeded') {
    const obj = (payload.data as { object?: Record<string, unknown> } | undefined)?.object || {}
    const md = (obj.metadata as { ref?: string } | undefined) || {}
    return { ref: md.ref || (obj.client_reference_id as string) || null, providerRef: (obj.id as string) || null, orderId: null }
  }
  // PayPal event
  if (payload.event_type) {
    const resource = (payload.resource as Record<string, unknown>) || {}
    const pu = ((resource.purchase_units as Record<string, unknown>[]) || [])[0] || {}
    return {
      ref: (pu.custom_id as string) || (resource.custom_id as string) || null,
      providerRef: (resource.id as string) || null,
      orderId: (resource.supplementary_data as { related_ids?: { order_id?: string } } | undefined)?.related_ids?.order_id || (resource.id as string) || null,
    }
  }
  // M-Pesa callback (JSON ou form-data convertido) / e-Mola
  const flat = payload as Record<string, unknown>
  const ref = (flat.input_ThirdPartyReference as string) || (flat.reference as string) || (flat.client_reference_id as string) || null
  const providerRef = (flat.input_TransactionID as string) || (flat.transaction_id as string) || (flat.id as string) || null
  return { ref, providerRef, orderId: null }
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params
  const ct = req.headers.get('content-type') || ''
  let payload: Record<string, unknown> = {}
  if (ct.includes('application/json')) {
    payload = (await req.json().catch(() => ({}))) as Record<string, unknown>
  } else {
    // M-Pesa envia form-encoded nas callbacks
    const text = await req.text()
    payload = Object.fromEntries(new URLSearchParams(text).entries())
  }

  try {
    if (provider === 'stripe') {
      const type = String(payload.type || '')
      if (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') {
        const { ref } = extractRef(payload)
        if (!ref) return NextResponse.json({ ok: false, error: 'ref em falta' }, { status: 400 })
        const obj = (payload.data as { object?: { metadata?: { kind?: string } } } | undefined)?.object
        const kind = String(obj?.metadata?.kind || 'course')
        const res = kind === 'donation' ? await approveDonation(ref) : await approveCoursePayment(ref)
        return NextResponse.json(res.ok ? { received: true } : { received: false, error: res.error }, { status: res.ok ? 200 : 500 })
      }
      return NextResponse.json({ received: true, ignored: type })
    }

    if (provider === 'paypal') {
      const type = String(payload.event_type || '')
      if (type === 'CHECKOUT.ORDER.APPROVED' || type === 'PAYMENT.CAPTURE.COMPLETED' || type === 'CHECKOUT.ORDER.COMPLETED') {
        const { ref, orderId } = extractRef(payload)
        if (!ref) return NextResponse.json({ ok: false, error: 'ref em falta' }, { status: 400 })
        if (orderId) {
          const cap = await paypalCapture(orderId)
          if (!cap.paid && !cap.error?.includes('already')) return NextResponse.json({ ok: false, error: cap.error || 'não capturado' }, { status: 202 })
        }
        const res = await approveCoursePayment(ref)
        return NextResponse.json(res.ok ? { received: true } : { received: false, error: res.error }, { status: res.ok ? 200 : 500 })
      }
      return NextResponse.json({ received: true, ignored: type })
    }

    if (provider === 'mpesa') {
      const { ref, providerRef } = extractRef(payload)
      const code = String(payload.output_ResponseCode || '')
      if (!ref) return NextResponse.json({ ok: false, error: 'ref em falta' }, { status: 400 })
      if (code === 'INS-0' && providerRef) {
        await db().from('payments').update({ checkout_ref: providerRef } as never).eq('id', ref)
        const res = await approveCoursePayment(ref)
        return NextResponse.json(res.ok ? { received: true } : { received: false }, { status: res.ok ? 200 : 500 })
      }
      return NextResponse.json({ received: true, ignored: code })
    }

    if (provider === 'emola') {
      const { ref } = extractRef(payload)
      const status = String(payload.status || '')
      if (ref && (status === 'success' || status === 'completed')) {
        const res = await approveCoursePayment(ref)
        return NextResponse.json(res.ok ? { received: true } : { received: false }, { status: res.ok ? 200 : 500 })
      }
      return NextResponse.json({ received: true, ignored: status })
    }

    return NextResponse.json({ error: 'Provedor desconhecido' }, { status: 404 })
  } catch {
    return NextResponse.json({ error: 'Webhook falhou' }, { status: 500 })
  }
}

/** Verificação simples de vida para os provedores (GET). */
export async function GET(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params
  const sig = crypto.randomBytes(4).toString('hex')
  return NextResponse.json({ ok: true, provider, nonce: sig, hint: 'configura este URL no portal do provedor' })
}
