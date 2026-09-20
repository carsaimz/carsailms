// Carsai LMS — v2.18: aprovação automática de pagamentos (server-side)
// Partilhado entre /api/payments/confirm e /api/payments/webhook/[provider].
// v2.23: pagamentos com prem_plan activam/extendem a assinatura Premium (vip_until).
import 'server-only'
import { db } from '@/lib/server-db'
import { notifyDataEvent } from '@/lib/mailer'

type Row = Record<string, unknown>

const PREM_MONTHS: Record<string, number> = { monthly: 1, yearly: 12 }

/** v2.23: estende vip_until do utilizador (assinatura Premium). */
export async function extendVipForPremium(userId: string, plan: string): Promise<boolean> {
  const months = PREM_MONTHS[plan] || 0
  if (!months) return false
  const client = db()
  const pr = await client.from('profiles').select('vip_until').eq('id', userId).maybeSingle()
  const cur = (pr.data as unknown as { vip_until?: string | null } | null)?.vip_until
  const base = cur && new Date(cur).getTime() > Date.now() ? new Date(cur) : new Date()
  const until = new Date(base)
  until.setMonth(until.getMonth() + months)
  const upd = await client.from('profiles').update({ vip_until: until.toISOString() } as never).eq('id', userId)
  if (upd.error) return false
  // notificação in-app (com e-mail/push quando activos)
  client.from('notifications').insert({
    user_id: userId,
    title: 'Premium activo',
    message: `A tua assinatura Premium está activa até ${until.toLocaleDateString('pt-PT')}.`,
    type: 'success',
    link: 'premium',
  } as never).then(() => {}, () => {})
  return true
}

/** v2.23: garante que um pagamento premium aprovado estende o VIP (idempotente na coluna prem_plan). */
export async function ensureVipForPayment(paymentId: string): Promise<void> {
  try {
    const pr = await db().from('payments').select('user_id, prem_plan, status').eq('id', paymentId).maybeSingle()
    const pay = pr.data as unknown as { user_id: string; prem_plan: string | null; status: string } | null
    if (pay?.prem_plan && pay.status === 'approved') await extendVipForPremium(pay.user_id, pay.prem_plan)
  } catch { /* silencioso */ }
}

/** Aprova um pagamento de curso e cria a inscrição (idempotente).
 *  v2.23: se o pagamento for de assinatura (prem_plan), estende o VIP em vez de inscrever. */
export async function approveCoursePayment(paymentId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const pr = await client.from('payments').select('*').eq('id', paymentId).maybeSingle()
  const pay = pr.data as unknown as (Row & { id: string; user_id: string; course_id: string | null; status: string; prem_plan?: string | null }) | null
  if (!pay) return { ok: false, error: 'Pagamento não encontrado' }
  if (pay.status === 'approved') return { ok: true, already: true }

  const upd = await client.from('payments').update({ status: 'approved', note: `${String(pay.note || '')} · Confirmado automaticamente`.trim().slice(0, 300) } as never).eq('id', paymentId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }

  // v2.23: assinatura Premium — estende vip_until (sem inscrição em curso)
  if (pay.prem_plan) {
    await extendVipForPremium(pay.user_id, pay.prem_plan)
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
