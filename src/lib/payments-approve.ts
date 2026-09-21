// Carsai LMS — v2.18: aprovação automática de pagamentos (server-side)
// Partilhado entre /api/payments/confirm e /api/payments/webhook/[provider].
// v2.23: pagamentos com prem_plan activam a assinatura Premium.
// v2.26: Premium já não desbloqueia todos os cursos — cria um prem_grant com
//        quota de cursos à escolha (3-5) + cupão gerado automaticamente (3-5 usos)
//        + estado VIP (cosméticos/emblema); vip_source distingue da loja.
import 'server-only'
import { db } from '@/lib/server-db'
import { notifyDataEvent } from '@/lib/mailer'

type Row = Record<string, unknown>

const PREM_MONTHS: Record<string, number> = { monthly: 1, yearly: 12 }

function premMonths(plan: string): number {
  return PREM_MONTHS[plan] || 0
}

/** código de cupão legível: PREM-AB12-CD34 */
function genCouponCode(): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (n: number) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
  return `PREM-${pick(4)}-${pick(4)}`
}

/** v2.26: benefícios da assinatura — quota de cursos + cupão gerado + VIP cosmético.
 *  Substitui o antigo acesso total aos cursos pagos (pedida pelo dono do projecto). */
export async function grantPremium(userId: string, plan: string, paymentId?: string | null): Promise<boolean> {
  const months = premMonths(plan)
  if (!months) return false
  const client = db()

  // configuração dos benefícios (com valores por omissão 4/4 — dentro do intervalo 3-5)
  let quota = 4
  let couponUses = 4
  try {
    const s = await client.from('site_settings').select('key, value').in('key', ['prem_quota_courses', 'prem_coupon_uses'])
    for (const row of (s.data || []) as { key: string; value: unknown }[]) {
      const n = Number(row.value)
      if (!isNaN(n) && n > 0) {
        if (row.key === 'prem_quota_courses') quota = Math.round(n)
        if (row.key === 'prem_coupon_uses') couponUses = Math.round(n)
      }
    }
  } catch { /* usa os padrão */ }

  const until = new Date()
  until.setMonth(until.getMonth() + months)
  const validUntil = new Date(until)

  // 1) cupão automático (desconto 100%, usos limitados, válido durante a assinatura)
  let code: string | null = null
  try {
    for (let attempt = 0; attempt < 3 && !code; attempt++) {
      const candidate = genCouponCode()
      const dup = await client.from('coupons').select('id').eq('code', candidate).maybeSingle()
      if (dup.data) continue // colisão improvável — tenta outro
      const ins = await client.from('coupons').insert({
        code: candidate, discount_percent: 100, max_uses: couponUses, uses: 0,
        valid_until: validUntil.toISOString(), status: 1,
      } as never)
      if (!ins.error) code = candidate
    }
  } catch { code = null }

  // 2) grant com quota + cupão
  try {
    await client.from('prem_grants').insert({
      user_id: userId,
      payment_id: paymentId || null,
      plan,
      course_quota: quota,
      courses_used: 0,
      coupon_code: code,
      coupon_uses_total: code ? couponUses : 0,
      coupon_uses_left: code ? couponUses : 0,
      status: 'active',
      expires_at: until.toISOString(),
    } as never)
  } catch { /* grant é o benefício principal — falha não deve parar o VIP */ }

  // 3) estado VIP (cosméticos/emblema) marcado como assinatura — a loja usa 'shop'
  const pr = await client.from('profiles').select('vip_until').eq('id', userId).maybeSingle()
  const cur = (pr.data as unknown as { vip_until?: string | null } | null)?.vip_until
  const base = cur && new Date(cur).getTime() > Date.now() ? new Date(cur) : new Date()
  const vipUntil = new Date(base)
  vipUntil.setMonth(vipUntil.getMonth() + months)
  await client.from('profiles').update({ vip_until: vipUntil.toISOString(), vip_source: 'premium' } as never).eq('id', userId)

  // notificação in-app (com e-mail/push quando activos)
  client.from('notifications').insert({
    user_id: userId,
    title: 'Premium activo',
    message: `Assinatura Premium activa até ${until.toLocaleDateString('pt-PT')}. Tens ${quota} curso${quota === 1 ? '' : 's'} à escolha${code ? ` e o cupão ${code} (${couponUses} usos)` : ''}.`,
    type: 'success',
    link: 'premium',
  } as never).then(() => {}, () => {})
  return true
}

/** v2.26: garante que um pagamento premium aprovado cria o grant (idempotente na coluna prem_plan). */
export async function ensureVipForPayment(paymentId: string): Promise<void> {
  try {
    const pr = await db().from('payments').select('user_id, prem_plan, status').eq('id', paymentId).maybeSingle()
    const pay = pr.data as unknown as { user_id: string; prem_plan: string | null; status: string } | null
    if (pay?.prem_plan && pay.status === 'approved') await grantPremium(pay.user_id, pay.prem_plan, paymentId)
  } catch { /* silencioso */ }
}

/** Aprova um pagamento de curso e cria a inscrição (idempotente).
 *  v2.26: se o pagamento for de assinatura (prem_plan), cria o grant Premium em vez de inscrever. */
export async function approveCoursePayment(paymentId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const pr = await client.from('payments').select('*').eq('id', paymentId).maybeSingle()
  const pay = pr.data as unknown as (Row & { id: string; user_id: string; course_id: string | null; status: string; prem_plan?: string | null }) | null
  if (!pay) return { ok: false, error: 'Pagamento não encontrado' }
  if (pay.status === 'approved') return { ok: true, already: true }

  const upd = await client.from('payments').update({ status: 'approved', note: `${String(pay.note || '')} · Confirmado automaticamente`.trim().slice(0, 300) } as never).eq('id', paymentId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }

  // v2.26: assinatura Premium — grant com quota/cupão + VIP cosmético (sem inscrição em curso)
  if (pay.prem_plan) {
    await grantPremium(pay.user_id, pay.prem_plan, paymentId)
  } else if (pay.course_id) {
    // cria a inscrição se ainda não existir (auto-confirmação do fluxo automático)
    try {
      const ex = await client.from('enrollments').select('id').eq('course_id', pay.course_id).eq('student_id', pay.user_id).maybeSingle()
      if (!ex.data) {
        await client.from('enrollments').insert({ course_id: pay.course_id, student_id: pay.user_id, progress: 0, is_completed: false, status: 'active' } as never)
      }
    } catch { /* inscrição não bloqueia aprovação */ }
  }

  // v2.22: emite a factura (idempotente — falha não bloqueia a aprovação)
  try {
    await client.rpc('issue_invoice', { p_payment_id: paymentId, p_donation_id: null })
  } catch { /* factura é emitida a seguir no fluxo manual se necessário */ }

  // e-mail de pagamento aprovado (mesmo template do fluxo manual)
  void notifyDataEvent('payments', 'update', { ...pay, status: 'approved' }).catch(() => {})
  return { ok: true }
}

/** Aprova uma doação (idempotente). */
export async function approveDonation(donationId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const dr = await client.from('donations').select('*').eq('id', donationId).maybeSingle()
  const don = dr.data as unknown as (Row & { id: string; status: string }) | null
  if (!don) return { ok: false, error: 'Doação não encontrada' }
  if (don.status === 'approved') return { ok: true, already: true }
  const upd = await client.from('donations').update({ status: 'approved' } as never).eq('id', donationId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }
  // v2.22: factura da doação (idempotente)
  try {
    await client.rpc('issue_invoice', { p_payment_id: null, p_donation_id: donationId })
  } catch { /* silencioso */ }
  void notifyDataEvent('donations', 'update', { ...don, status: 'approved' }).catch(() => {})
  return { ok: true }
}

/** v2.22: garante a factura de um pagamento já aprovado (fluxo manual do admin). */
export async function ensureInvoiceForPayment(paymentId: string): Promise<void> {
  try {
    await db().rpc('issue_invoice', { p_payment_id: paymentId, p_donation_id: null })
  } catch { /* silencioso — a factura pode ser emitida mais tarde */ }
}

/** v2.22: garante a factura de uma doação já aprovada (fluxo manual do admin). */
export async function ensureInvoiceForDonation(donationId: string): Promise<void> {
  try {
    await db().rpc('issue_invoice', { p_payment_id: null, p_donation_id: donationId })
  } catch { /* silencioso */ }
}
