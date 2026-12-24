// Carsai Academy — v2.99: aprovação MANUAL pelo admin com o FLUXO COMPLETO
//
// o requisito relatou: «na factura de certificado, ao aprovar pagamento, deve emitir
// certificado imediatamente». A aprovação manual antiga (PaymentsAdmin) fazia um
// update directo do status + insert de inscrição — BYPASSAVA approveCoursePayment:
// certificados não eram emitidos, cupões não contabilizavam, comissões não
// repartiam, a factura RPC não corria. Esta rota chama o MESMO caminho do fluxo
// automático (approveCoursePayment/approveDonation), que já trata:
//   · pay_kind='certificate' → issueCertificate/issuePathCertificate IMEDIATO
//   · prem_plan → grant Premium · course → inscrição + splitEarnings
//   · rpc issue_invoice (factura fiscal) · e-mail/push/Discord (notifyDataEvent)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { approveCoursePayment } from '@/lib/payments-approve'
import { notifyDataEvent } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'pay-approve', 30, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })
  const uid = su.profile.id
  const role = String((su.profile as unknown as { role?: string }).role || '')
  const isAdmin = role === 'admin'
  const isStaff = isAdmin || role === 'instructor'
  if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })

  const body = (await req.json().catch(() => ({}))) as { payment_id?: string; action?: string }
  const paymentId = String(body.payment_id || '')
  const action = body.action === 'reject' ? 'reject' : 'approve'
  if (!paymentId) return NextResponse.json({ error: 'Pagamento em falta' }, { status: 400 })

  const client = db()
  const pr = await client.from('payments').select('id, course_id, user_id, status').eq('id', paymentId).maybeSingle()
  const pay = pr.data as unknown as { id: string; course_id: string | null; user_id: string; status: string } | null
  if (!pay) return NextResponse.json({ error: 'Pagamento não encontrado' }, { status: 404 })
  // formador só aprova pagamentos dos SEUS cursos (espelha payments_full)
  if (!isAdmin) {
    if (!pay.course_id) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
    const c = await client.from('courses').select('instructor_id').eq('id', pay.course_id).maybeSingle()
    if (String((c.data as Record<string, unknown> | null)?.instructor_id || '') !== uid) {
      return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
    }
  }

  if (action === 'approve') {
    // fluxo COMPLETO — emite certificado imediatamente quando pay_kind='certificate'
    const res = await approveCoursePayment(paymentId)
    return NextResponse.json(res.ok ? { ok: true, already: res.already || false } : { ok: false, error: res.error }, { status: res.ok ? 200 : 500 })
  }

  // rejeição — update directo + espelho de notificações (como o fluxo antigo)
  const upd = await client.from('payments').update({ status: 'rejected' } as never).eq('id', paymentId)
  if (upd.error) return NextResponse.json({ ok: false, error: 'Falha ao rejeitar' }, { status: 500 })
  void notifyDataEvent('payments', 'update', { ...pay, status: 'rejected' }).catch(() => {})
  return NextResponse.json({ ok: true })
}
