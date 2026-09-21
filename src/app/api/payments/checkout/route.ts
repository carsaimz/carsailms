// Carsai LMS — v2.18: checkout automático (Stripe/PayPal/M-Pesa/e-Mola)
// POST { provider, kind: 'course'|'donation'|'premium', course_id?, plan?, donation?: {...}, phone?, amount?, email?, donor_name? }
// Cria a linha pendente (payments|donations), chama o provedor e devolve
// redirect (stripe/paypal) ou instrução (mpesa/emola push).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { createCheckout, providerStatus, loadPaymentSettings } from '@/lib/payments'
import type { ProviderId } from '@/lib/payments'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'checkout', 10, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  const su = session?.t ? await verifySupabaseToken(session.t) : null
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>

  const provider = String(body.provider || '') as ProviderId
  const kind = body.kind === 'donation' ? 'donation' : body.kind === 'premium' ? 'premium' : 'course'
  if (!['stripe', 'paypal', 'mpesa', 'emola'].includes(provider)) {
    return NextResponse.json({ error: 'Método de pagamento desconhecido' }, { status: 400 })
  }

  // doações anónimas não exigem sessão; pagamento de curso/premium exige
  if (kind !== 'donation' && !su?.profile) {
    return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  }

  const settings = await loadPaymentSettings()
  const status = providerStatus(settings).find((p) => p.id === provider)
  if (!status?.enabled || !status.configured) {
    return NextResponse.json({ error: `${status?.name || provider} não está activo — configura-o no painel admin` }, { status: 400 })
  }

  const origin = req.headers.get('origin') || new URL(req.url).origin

  try {
    if (kind === 'premium') {
      // v2.23: assinatura Premium — preço definido no SERVIDOR (configurações)
      const plan = body.plan === 'yearly' ? 'yearly' : 'monthly'
      const s = await db().from('site_settings').select('key, value').in('key', ['prem_enabled', 'prem_price_monthly', 'prem_price_yearly'])
      const sMap: Record<string, number | boolean> = {}
      for (const row of (s.data || []) as { key: string; value: unknown }[]) {
        const v = typeof row.value === 'string' ? JSON.parse(row.value) : row.value
        sMap[row.key] = typeof v === 'string' ? Number(v) : (v as number | boolean)
      }
      if (sMap.prem_enabled === false) {
        return NextResponse.json({ error: 'A assinatura Premium não está activa' }, { status: 400 })
      }
      const amount = Number(plan === 'monthly' ? sMap.prem_price_monthly : sMap.prem_price_yearly) || 0
      if (amount <= 0) {
        return NextResponse.json({ error: 'Assinatura sem preço definido — configura no painel admin' }, { status: 400 })
      }
      const currency = provider === 'stripe' || provider === 'paypal' ? status.currency : 'MZN'
      const planLabel = plan === 'monthly' ? 'Mensal' : 'Anual'

      const ins = await db().from('payments').insert({
        user_id: su!.profile!.id, course_id: null, method: status.name,
        provider, prem_plan: plan, amount, currency, status: 'pending', reference: null,
        note: `Checkout automático Premium (${planLabel})`,
      } as never).select('id').single()
      if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
      const paymentId = (ins.data as unknown as { id: string }).id

      const r = await createCheckout({
        provider, amount, currency, description: `Carsai LMS — Assinatura Premium (${planLabel})`,
        kind: 'course', refId: paymentId, origin,
      }, { phone: String(body.phone || '') })

      if (!r.ok) {
        await db().from('payments').delete().eq('id', paymentId)
        return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
      }
      if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
      return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null })
    }

    if (kind === 'course') {
      const courseId = String(body.course_id || '')
      const pr = await db().from('courses').select('id, title, price, discount_price, currency, is_free').eq('id', courseId).maybeSingle()
      const course = pr.data as unknown as { id: string; title: string; price: number; discount_price: number | null; currency: string; is_free: boolean } | null
      if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
      if (course.is_free) return NextResponse.json({ error: 'Curso gratuito — inscreve-te directamente' }, { status: 400 })

      const amountMzn = Number(course.discount_price || course.price || 0)
      const amount = provider === 'stripe' || provider === 'paypal'
        ? Number(body.amount || amountMzn) // conversão cambial definida pelo admin nas definições
        : amountMzn
      const currency = provider === 'stripe' || provider === 'paypal' ? status.currency : 'MZN'

      const ins = await db().from('payments').insert({
        user_id: su!.profile!.id, course_id: course.id, method: status.name,
        provider, amount, currency, status: 'pending', reference: null,
        note: `Checkout automático ${status.name}`,
      } as never).select('id').single()
      if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
      const paymentId = (ins.data as unknown as { id: string }).id

      const r = await createCheckout({
        provider, amount, currency, description: `Carsai LMS — ${course.title}`,
        kind: 'course', refId: paymentId, origin,
      }, { phone: String(body.phone || '') })

      if (!r.ok) {
        await db().from('payments').delete().eq('id', paymentId)
        return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
      }
      if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
      return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null })
    }

    // ── doação ──
    const amount = Math.max(1, Math.round(Number(body.amount || 0)))
    if (!amount) return NextResponse.json({ error: 'Valor inválido' }, { status: 400 })
    const donorName = String(body.donor_name || 'Anónimo').slice(0, 80) || 'Anónimo'
    const ins = await db().from('donations').insert({
      donor_name: donorName, email: String(body.email || '') || null,
      amount, currency: provider === 'stripe' || provider === 'paypal' ? status.currency : 'MZN',
      method: status.name, provider, status: 'pending', anonymous: body.anonymous === true,
      message: String(body.message || '').slice(0, 500) || null,
    } as never).select('id').single()
    if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar doação' }, { status: 500 })
    const donationId = (ins.data as unknown as { id: string }).id

    const r = await createCheckout({
      provider, amount, currency: provider === 'stripe' || provider === 'paypal' ? status.currency : 'MZN',
      description: 'Carsai LMS — doação', kind, refId: donationId, origin,
    }, { phone: String(body.phone || '') })

    if (!r.ok) {
      await db().from('donations').delete().eq('id', donationId)
      return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
    }
    if (r.providerRef) await db().from('donations').update({ checkout_ref: r.providerRef } as never).eq('id', donationId)
    return NextResponse.json({ ok: true, donation_id: donationId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null })
  } catch {
    return NextResponse.json({ error: 'Serviço de pagamento indisponível' }, { status: 503 })
  }
}
