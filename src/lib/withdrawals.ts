// Carsai LMS — v2.32: saques (withdrawals)
// O formador só vê e levanta o LÍQUIDO: a comissão da plataforma
// (20% verificado · 25% não verificado · instituição 10%+10%) já foi
// retirada no earnings_ledger antes do crédito. Partilhado entre
// /api/data (validação de pedidos) e /api/views (wd_overview).
import 'server-only'
import { db } from '@/lib/server-db'

export function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Saldo levantável do formador — líquido já creditado no ledger
 *  (quota do formador + quota de instituições de que é dono) menos
 *  saques activos. pending/approved/paid ficam reservados; rejected
 *  liberta o valor de volta para o saldo. */
export async function withdrawableBalanceFor(userId: string): Promise<{
  net_total: number
  instructor_total: number
  institution_total: number
  reserved: number
  paid_total: number
  available: number
}> {
  let instructorTotal = 0
  let institutionTotal = 0
  try {
    const led = await db().from('earnings_ledger').select('instructor_amount, institution_amount, institution_id').eq('instructor_id', userId)
    for (const l of (led.data || []) as Record<string, unknown>[]) instructorTotal += Number(l.instructor_amount || 0)
  } catch { /* tabela em falta */ }
  try {
    const insts = await db().from('institutions').select('id').eq('owner_id', userId)
    const ids = ((insts.data || []) as Record<string, unknown>[]).map((i) => String(i.id))
    if (ids.length) {
      const ledInst = await db().from('earnings_ledger').select('institution_amount').in('institution_id', ids)
      for (const l of (ledInst.data || []) as Record<string, unknown>[]) institutionTotal += Number(l.institution_amount || 0)
    }
  } catch { /* sem instituições */ }
  let reserved = 0
  let paidTotal = 0
  try {
    const wds = await db().from('withdrawals').select('amount, status').eq('user_id', userId)
    for (const w of (wds.data || []) as Record<string, unknown>[]) {
      if (w.status === 'rejected') continue
      const a = Number(w.amount || 0)
      if (w.status === 'paid') paidTotal += a
      else reserved += a // pending + approved ficam reservados
    }
  } catch { /* tabela em falta */ }
  return {
    net_total: round2(instructorTotal + institutionTotal),
    instructor_total: round2(instructorTotal),
    institution_total: round2(institutionTotal),
    reserved: round2(reserved),
    paid_total: round2(paidTotal),
    available: Math.max(0, round2(instructorTotal + institutionTotal - reserved - paidTotal)),
  }
}

/** Montante mínimo de saque (MT) — site_settings wd_min_amount, padrão 50. */
export async function minWithdrawalAmount(): Promise<number> {
  try {
    const r = await db().from('site_settings').select('value').eq('key', 'wd_min_amount').maybeSingle()
    const n = Number((r.data as Record<string, unknown> | null)?.value)
    return !isNaN(n) && n > 0 ? n : 50
  } catch { return 50 }
}

/** Etiqueta legível do método (partilhada com a snapshot method_details). */
export function payoutKindLabel(kind: string): string {
  const map: Record<string, string> = { mpesa: 'M-Pesa', emola: 'e-Mola', mkesh: 'mKesh', bank: 'Transferência bancária', other: 'Outro' }
  return map[kind] || kind
}
