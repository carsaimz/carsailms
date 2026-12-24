// Carsai Academy — v2.18: checkout automático (Stripe/PayPal/M-Pesa/e-Mola)
// POST { provider, kind: 'course'|'donation'|'premium'|'certificate', course_id?, plan?, donation?: {...}, phone?, amount?, email?, donor_name? }
// Cria a linha pendente (payments|donations), chama o provedor e devolve
// redirect (stripe/paypal) ou instrução (mpesa/emola push).
// v2.33: métodos em USD — o montante MZN é convertido no SERVIDOR com a taxa
// usd_mzn_rate (1 USD = X MT) para Stripe/PayPal; certificado com taxa 250 MT.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, validateCoupon, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { createCheckout, providerStatus, loadPaymentSettings } from '@/lib/payments'
import { approveCoursePayment, courseTestRule, CERT_TEST_RULE_MSG } from '@/lib/payments-approve'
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
  const kind = body.kind === 'donation' ? 'donation' : body.kind === 'premium' ? 'premium' : body.kind === 'certificate' ? 'certificate' : 'course'
  if (!['stripe', 'paypal', 'mpesa', 'emola'].includes(provider)) {
    return NextResponse.json({ error: 'Método de pagamento desconhecido' }, { status: 400 })
  }

  // doações anónimas não exigem sessão; pagamento de curso/premium/certificado exige
  if (kind !== 'donation' && !su?.profile) {
    return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  }

  const settings = await loadPaymentSettings()
  const status = providerStatus(settings).find((p) => p.id === provider)
  if (!status?.enabled || !status.configured) {
    return NextResponse.json({ error: `${status?.name || provider} não está activo — configura-o no painel admin` }, { status: 400 })
  }

  // v2.33: taxa de conversão MZN→USD (1 USD = X MT) — configurable no admin
  const usdRate = Math.max(0.01, Number(settings.usd_mzn_rate) || 64)
  const inUsd = provider === 'stripe' || provider === 'paypal'
  const toProviderAmount = (mzn: number): number =>
    inUsd ? Math.max(0.5, Math.round((mzn / usdRate) * 100) / 100) : Math.round(mzn)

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
      const amountMzn = Number(plan === 'monthly' ? sMap.prem_price_monthly : sMap.prem_price_yearly) || 0
      const amount = toProviderAmount(amountMzn)
      if (amountMzn <= 0) {
        return NextResponse.json({ error: 'Assinatura sem preço definido — configura no painel admin' }, { status: 400 })
      }
      const currency = inUsd ? status.currency : 'MZN'
      const planLabel = plan === 'monthly' ? 'Mensal' : 'Anual'

      const ins = await db().from('payments').insert({
        user_id: su!.profile!.id, course_id: null, method: status.name,
        provider, prem_plan: plan, amount, currency, status: 'pending', reference: null,
        note: `Checkout automático Premium (${planLabel})`,
      } as never).select('id').single()
      if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
      const paymentId = (ins.data as unknown as { id: string }).id

      const r = await createCheckout({
        provider, amount, currency, description: `Carsai Academy — Assinatura Premium (${planLabel})`,
        kind: 'course', refId: paymentId, origin,
      }, { phone: String(body.phone || '') })

      if (!r.ok) {
        await db().from('payments').delete().eq('id', paymentId)
        return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
      }
      if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
      return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null })
    }

    // ── v2.33: taxa de certificado (250 MT por omissão) ──
    // ── v2.35: também certificado de TRILHA (path_id, path_cert_fee) ──
    if (kind === 'certificate') {
      const courseId = String(body.course_id || '')
      const pathId = String(body.path_id || '')
      if (!courseId && !pathId) return NextResponse.json({ error: 'Curso ou trilha em falta' }, { status: 400 })
      const uid = su!.profile!.id
      let amount: number
      let currency: string
      let description: string
      let note: string

      if (pathId && !courseId) {
        const [pr, pe] = await Promise.all([
          db().from('learning_paths').select('id, title, status').eq('id', pathId).maybeSingle(),
          db().from('learning_path_enrollments').select('id').eq('path_id', pathId).eq('user_id', uid).maybeSingle(),
        ])
        const path = pr.data as unknown as { id: string; title: string; status: string } | null
        if (!path) return NextResponse.json({ error: 'Trilha não encontrada' }, { status: 404 })
        if (!pe.data) return NextResponse.json({ error: 'Inscreve-te na trilha primeiro' }, { status: 400 })
        const ex = await db().from('path_certificates').select('id').eq('user_id', uid).eq('path_id', pathId).maybeSingle()
        if (ex.data) return NextResponse.json({ error: 'O certificado desta trilha já foi emitido' }, { status: 400 })
        // todos os cursos publicados concluídos a 100%
        const items = await db().from('learning_path_items').select('course_id').eq('path_id', pathId)
        const courseIds = ((items.data as unknown as { course_id: string }[]) || []).map((i) => i.course_id)
        const cs = courseIds.length ? await db().from('courses').select('id').in('id', courseIds).eq('status', 'published') : { data: [] }
        const published = ((cs.data as unknown as { id: string }[]) || []).map((c) => c.id)
        if (!published.length) return NextResponse.json({ error: 'A trilha não tem cursos publicados' }, { status: 400 })
        const enr = await db().from('enrollments').select('course_id, progress, is_completed').eq('student_id', uid).in('course_id', published)
        const rows = (enr.data as unknown as { course_id: string; progress: number; is_completed: boolean }[]) || []
        const pending = published.filter((cid) => {
          const e = rows.find((r) => r.course_id === cid)
          return !e || (Number(e.progress || 0) < 100 && !e.is_completed)
        })
        if (pending.length) return NextResponse.json({ error: 'Completa todos os cursos da trilha para pedir o certificado' }, { status: 400 })
        const feeRow = await db().from('site_settings').select('value').eq('key', 'path_cert_fee').maybeSingle()
        const feeMzn = Number((feeRow.data as Record<string, unknown> | null)?.value)
        const fee = !isNaN(feeMzn) && feeMzn > 0 ? feeMzn : 250
        // v2.50 — S-6: cupão de TRILHA — desconto validado e aplicado NO SERVIDOR
        let amountMzn = fee
        const couponCode = String(body.coupon_code || '').trim().toUpperCase()
        let couponApplied: string | null = null
        if (couponCode) {
          const chk = await validateCoupon(db(), couponCode, '', pathId)
          if (!chk.ok) return NextResponse.json({ error: chk.reason || 'Cupom inválido' }, { status: 400 })
          amountMzn = Math.max(0, Math.round((amountMzn * (100 - (chk.discount || 0))) / 100))
          couponApplied = couponCode
        }
        if (amountMzn <= 0) {
          // cupão de 100% — certificado emitido logo (pagamento 0 MT aprovado no servidor)
          const insFree = await db().from('payments').insert({
            user_id: uid, path_id: path.id, course_id: null, method: `${status.name} · cupão`, provider, pay_kind: 'certificate',
            amount: 0, currency: 'MZN', status: 'pending',
            ...(couponApplied ? { coupon_code: couponApplied } : {}),
            note: `Certificado de trilha grátis (cupão ${couponApplied}) — ${path.title.slice(0, 100)}`,
          } as never).select('id').single()
          if (insFree.error || !insFree.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
          const freeId = (insFree.data as unknown as { id: string }).id
          await approveCoursePayment(freeId)
          return NextResponse.json({ ok: true, free: true, path_id: pathId, coupon: couponApplied })
        }
        const amount = toProviderAmount(amountMzn)
        currency = inUsd ? status.currency : 'MZN'
        description = `Carsai Academy — Certificado de trilha: ${path.title}`.slice(0, 120)
        note = `Taxa de certificado de trilha — ${path.title.slice(0, 120)}`

        const ins = await db().from('payments').insert({
          user_id: uid, path_id: path.id, course_id: null, method: status.name, provider, pay_kind: 'certificate',
          amount, currency, status: 'pending', reference: null,
          ...(couponApplied ? { coupon_code: couponApplied } : {}), note,
        } as never).select('id').single()
        if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
        const paymentId = (ins.data as unknown as { id: string }).id
        const r = await createCheckout({ provider, amount, currency, description, kind: 'course', refId: paymentId, origin }, { phone: String(body.phone || '') })
        if (!r.ok) {
          await db().from('payments').delete().eq('id', paymentId)
          return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
        }
        if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
        return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null, amount, currency, usd_rate: usdRate })
      }

      const [cr, en] = await Promise.all([
        db().from('courses').select('id, title, currency').eq('id', courseId).maybeSingle(),
        db().from('enrollments').select('progress, is_completed').eq('course_id', courseId).eq('student_id', uid).maybeSingle(),
      ])
      const course = cr.data as unknown as { id: string; title: string; currency: string } | null
      const enr = en.data as unknown as { progress: number; is_completed: boolean } | null
      if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
      if (!enr || (Number(enr.progress || 0) < 100 && !enr.is_completed)) {
        return NextResponse.json({ error: 'Completa o curso a 100% para pedir o certificado' }, { status: 400 })
      }
      // v2.130: regra dos testes — curso com testes exige todos feitos + média > 80% (8 valores)
      // (bloqueia ANTES do pagamento — ninguém paga a taxa sem estar elegível)
      const rule = await courseTestRule(uid, courseId).catch(() => null)
      if (rule && !rule.met) return NextResponse.json({ error: CERT_TEST_RULE_MSG }, { status: 400 })
      const ex = await db().from('certificates').select('id').eq('user_id', uid).eq('course_id', courseId).maybeSingle()
      if (ex.data) return NextResponse.json({ error: 'O certificado deste curso já foi emitido' }, { status: 400 })
      const feeRow = await db().from('site_settings').select('value').eq('key', 'cert_fee').maybeSingle()
      const feeMzn = Number((feeRow.data as Record<string, unknown> | null)?.value)
      const fee = !isNaN(feeMzn) && feeMzn > 0 ? feeMzn : 250
      amount = toProviderAmount(fee)
      currency = inUsd ? status.currency : 'MZN'
      description = `Carsai Academy — Certificado: ${course.title}`.slice(0, 120)
      note = `Taxa de certificado — ${course.title.slice(0, 120)}`

      const ins = await db().from('payments').insert({
        user_id: uid, course_id: course.id, method: status.name, provider, pay_kind: 'certificate',
        amount, currency, status: 'pending', reference: null, note,
      } as never).select('id').single()
      if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
      const paymentId = (ins.data as unknown as { id: string }).id

      const r = await createCheckout({
        provider, amount, currency, description,
        kind: 'course', refId: paymentId, origin,
      }, { phone: String(body.phone || '') })

      if (!r.ok) {
        await db().from('payments').delete().eq('id', paymentId)
        return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
      }
      if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
      return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null, amount, currency, usd_rate: usdRate })
    }

    if (kind === 'course') {
      const courseId = String(body.course_id || '')
      const pr = await db().from('courses').select('id, title, price, discount_price, currency, is_free').eq('id', courseId).maybeSingle()
      const course = pr.data as unknown as { id: string; title: string; price: number; discount_price: number | null; currency: string; is_free: boolean } | null
      if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
      if (course.is_free) return NextResponse.json({ ok: true, free: true, course_id: courseId })

      // v2.33: conversão MZN→USD no SERVIDOR (a taxa usd_mzn_rate é do admin —
      // o cliente nunca define o montante cobrado pelos provedores)
      // v2.46: cupão validado e aplicado NO SERVIDOR (antes o auto cobrava o
      // preço cheio mesmo com cupão aplicado no checkout)
      let amountMzn = Number(course.discount_price || course.price || 0)
      const couponCode = String(body.coupon_code || '').trim().toUpperCase()
      let couponApplied: string | null = null
      if (couponCode) {
        const chk = await validateCoupon(db(), couponCode, courseId)
        if (!chk.ok) return NextResponse.json({ error: chk.reason || 'Cupom inválido' }, { status: 400 })
        amountMzn = Math.max(0, Math.round((amountMzn * (100 - (chk.discount || 0))) / 100))
        couponApplied = couponCode
        if (amountMzn <= 0) {
          // cupão de 100% — o checkout troca para o fluxo gratuito (zero-enroll),
          // que cria a inscrição + pagamento 0 MT + factura a 0
          return NextResponse.json({ ok: true, free: true, course_id: courseId, coupon: couponCode })
        }
      }
      const amount = toProviderAmount(amountMzn)
      const currency = inUsd ? status.currency : 'MZN'

      const ins = await db().from('payments').insert({
        user_id: su!.profile!.id, course_id: course.id, method: status.name,
        provider, amount, currency, status: 'pending', reference: null,
        ...(couponApplied ? { coupon_code: couponApplied } : {}),
        note: couponApplied ? `Checkout automático ${status.name} · cupom ${couponApplied}` : `Checkout automático ${status.name}`,
      } as never).select('id').single()
      if (ins.error || !ins.data) return NextResponse.json({ error: 'Falha ao criar pagamento' }, { status: 500 })
      const paymentId = (ins.data as unknown as { id: string }).id

      const r = await createCheckout({
        provider, amount, currency, description: `Carsai Academy — ${course.title}`,
        kind: 'course', refId: paymentId, origin,
      }, { phone: String(body.phone || '') })

      if (!r.ok) {
        await db().from('payments').delete().eq('id', paymentId)
        return NextResponse.json({ error: r.error || 'Falha no checkout' }, { status: 502 })
      }
      if (r.providerRef) await db().from('payments').update({ checkout_ref: r.providerRef } as never).eq('id', paymentId)
      return NextResponse.json({ ok: true, payment_id: paymentId, redirect_url: r.redirectUrl || null, instruction: r.instruction || null, amount, currency, usd_rate: usdRate })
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
    const donAmount = Math.max(1, Math.round(Number(body.amount || 0)))
    const donCurrency = inUsd ? status.currency : 'MZN'

    const r = await createCheckout({
      provider, amount: inUsd ? toProviderAmount(donAmount) : donAmount, currency: donCurrency,
      description: 'Carsai Academy — doação', kind, refId: donationId, origin,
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
