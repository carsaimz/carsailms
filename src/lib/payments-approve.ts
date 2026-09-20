// Carsai LMS — v2.18: aprovação automática de pagamentos (server-side)
// Partilhado entre /api/payments/confirm e /api/payments/webhook/[provider].
import 'server-only'
import { db } from '@/lib/server-db'
import { notifyDataEvent } from '@/lib/mailer'

type Row = Record<string, unknown>

/** Aprova um pagamento de curso e cria a inscrição (idempotente). */
export async function approveCoursePayment(paymentId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const pr = await client.from('payments').select('*').eq('id', paymentId).maybeSingle()
  const pay = pr.data as unknown as (Row & { id: string; user_id: string; course_id: string; status: string }) | null
  if (!pay) return { ok: false, error: 'Pagamento não encontrado' }
  if (pay.status === 'approved') return { ok: true, already: true }

  const upd = await client.from('payments').update({ status: 'approved', note: `${String(pay.note || '')} · Confirmado automaticamente`.trim().slice(0, 300) } as never).eq('id', paymentId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }

  // cria a inscrição se ainda não existir (auto-confirmação do fluxo automático)
  try {
    const ex = await client.from('enrollments').select('id').eq('course_id', pay.course_id).eq('student_id', pay.user_id).maybeSingle()
    if (!ex.data) {
      await client.from('enrollments').insert({ course_id: pay.course_id, student_id: pay.user_id, progress: 0, is_completed: false, status: 'active' } as never)
    }
  } catch { /* inscrição não bloqueia aprovação */ }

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
