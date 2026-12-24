// Carsai Academy — v2.51 (Lote T-4): cron dos lembretes do calendário
// Vercel Cron (horário) + chamada manual do admin. Para cada estudante
// inscrito em cursos com aula ao vivo ou prazo de trabalho nas próximas
// 24 h, garante as notificações "Hoje" / "Falta 1 hora" (idempotente —
// o índice único notifications.dedupe_key absorve duplicados).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { ensureCalendarReminders } from '@/lib/calendar-reminders'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Autorização: header Bearer CRON_SECRET (Vercel Cron envia automaticamente
 *  quando a env está definida) OU sessão de admin (botão manual). Quando
 *  CRON_SECRET não está definido, a rota fica aberta — só gera lembretes. */
async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  const hdr = req.headers.get('authorization') || ''
  if (hdr === `Bearer ${secret}`) return true
  // fallback: admin autenticado (execução manual pela UI)
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const client = db()
  const now = Date.now()
  const horizon = now + 86_400_000

  // cursos com eventos nas próximas 24 h
  const [lessons, assignments] = await Promise.all([
    client.from('lessons').select('course_id').eq('lesson_type', 'live').gte('scheduled_at', new Date(now).toISOString()).lte('scheduled_at', new Date(horizon).toISOString()),
    client.from('assignments').select('course_id').gte('due_date', new Date(now).toISOString()).lte('due_date', new Date(horizon).toISOString()),
  ])
  const courseIds = [
    ...new Set([
      ...((lessons.data || []) as { course_id: string }[]).map((r) => String(r.course_id)),
      ...((assignments.data || []) as { course_id: string }[]).map((r) => String(r.course_id)),
    ]),
  ]
  if (!courseIds.length) return NextResponse.json({ ok: true, recipients: 0, created: 0, pushed: 0, status: 'no_events' })

  // estudantes inscritos nesses cursos (cap 300 por corrida)
  const { data: ens } = await client.from('enrollments').select('student_id').in('course_id', courseIds).limit(300)
  const userIds = [...new Set(((ens || []) as { student_id: string }[]).map((r) => String(r.student_id)))]
  const base = new URL(req.url).origin

  let created = 0, pushed = 0
  const statuses: Record<string, number> = {}
  for (const uid of userIds) {
    try {
      const r = await ensureCalendarReminders(uid, base)
      created += r.created
      pushed += r.pushed
      statuses[r.status] = (statuses[r.status] || 0) + 1
    } catch { /* um utilizador com erro não para a corrida */ }
  }
  return NextResponse.json({ ok: true, recipients: userIds.length, created, pushed, statuses })
}

export async function GET(req: NextRequest) {
  return POST(req)
}
