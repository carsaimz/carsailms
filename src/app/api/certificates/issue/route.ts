// Carsai Academy — v2.99: emissão MANUAL de certificados (staff)
//
// requisito: «deve dar para emitir certificado manualmente (mostrar estudantes
// elegíveis com curso concluído, pago ou não — mas deve dar para emitir sem ser
// pago)». A guarda client-side de /api/data (cert_fee > 0 → negado) impede o
// insert directo, por isso existe esta rota staff-only:
//   · valida inscrição CONCLUÍDA (progress ≥ 100 ou is_completed)
//   · chama issueCertificate (idempotente, serial de verificação, notificação
//     in-app + e-mail/push + anúncio no Discord com nome e curso)
//   · NÃO exige pagamento — emitir sem pagar é permitido de propósito
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { issueCertificate } from '@/lib/payments-approve'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'cert-issue', 30, 60_000)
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

  const body = (await req.json().catch(() => ({}))) as { user_id?: string; course_id?: string }
  const userId = String(body.user_id || '')
  const courseId = String(body.course_id || '')
  if (!userId || !courseId) return NextResponse.json({ error: 'Estudante e curso obrigatórios' }, { status: 400 })

  const client = db()
  // formador só emite para os SEUS cursos
  if (!isAdmin) {
    const c = await client.from('courses').select('instructor_id').eq('id', courseId).maybeSingle()
    if (String((c.data as Record<string, unknown> | null)?.instructor_id || '') !== uid) {
      return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
    }
  }

  // o curso tem de estar CONCLUÍDO pelo estudante (mesma regra do checkout)
  const enr = await client.from('enrollments').select('progress, is_completed').eq('course_id', courseId).eq('student_id', userId).maybeSingle()
  const e = enr.data as unknown as { progress: number; is_completed: boolean } | null
  if (!e) return NextResponse.json({ ok: false, error: 'Estudante não inscrito neste curso' }, { status: 400 })
  if (!(e.is_completed || Number(e.progress || 0) >= 100)) {
    return NextResponse.json({ ok: false, error: 'Curso ainda não concluído — sem elegibilidade' }, { status: 400 })
  }

  const res = await issueCertificate(userId, courseId)
  if (!res.ok) return NextResponse.json(res, { status: 500 })
  return NextResponse.json({ ok: true, serial: res.serial, already: res.already || false })
}
