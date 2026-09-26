// Carsai LMS — v2.52 (Lote U-1): exportação do calendário do estudante em .ics
// Devolve um ficheiro text/calendar com os prazos de trabalhos e as aulas ao
// vivo dos cursos em que o utilizador está inscrito (janela −35 d → +210 d,
// igual ao calendário da app). Sem credenciais externas: o ficheiro é gerado
// no servidor e abre em Google Calendar / Apple Calendar / Outlook.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

function icsDate(d: Date): string {
  // FORMATO iCalendar: YYYYMMDDTHHMMSSZ (UTC)
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}T${String(d.getUTCHours()).padStart(2, '0')}${String(d.getUTCMinutes()).padStart(2, '0')}00Z`
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** RFC 5545: linhas com no máximo 75 octetos — continuadas por espaço. */
function foldIcsLine(line: string): string {
  if (line.length <= 73) return line
  const parts: string[] = []
  let rest = line
  while (rest.length > 73) {
    parts.push(rest.slice(0, 73))
    rest = ' ' + rest.slice(73)
  }
  parts.push(rest)
  return parts.join('\r\n')
}

export async function GET(req: NextRequest) {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })
  const uid = su.profile.id

  const client = db()
  const now = Date.now()
  const from = now - 35 * 86400000
  const to = now + 210 * 86400000
  const base = new URL(req.url).origin.replace(/\/$/, '')

  const [enrollments, assignments, lessons, courses] = await Promise.all([
    client.from('enrollments').select('course_id').eq('student_id', uid),
    client.from('assignments').select('id, course_id, title, description, due_date').gte('due_date', new Date(from).toISOString()).lte('due_date', new Date(to).toISOString()),
    client.from('lessons').select('id, course_id, title, description, scheduled_at, lesson_type').eq('lesson_type', 'live').gte('scheduled_at', new Date(from).toISOString()).lte('scheduled_at', new Date(to).toISOString()),
    client.from('courses').select('id, title'),
  ])
  const myCourses = new Set(((enrollments.data || []) as Row[]).map((e) => String(e.course_id)))
  const courseTitle = (id: unknown) => String(((courses.data || []) as Row[]).find((c) => String(c.id) === String(id))?.title || '')

  type Ev = { uidKey: string; kind: 'live' | 'assignment'; title: string; desc: string; at: number; courseId: string; lessonId: string | null }
  const events: Ev[] = []
  for (const a of ((assignments.data || []) as Row[])) {
    if (!myCourses.has(String(a.course_id))) continue
    const at = a.due_date ? new Date(String(a.due_date)).getTime() : 0
    if (!at) continue
    events.push({ uidKey: `asg-${String(a.id)}`, kind: 'assignment', title: String(a.title || 'Prazo'), desc: String(a.description || '').slice(0, 300), at, courseId: String(a.course_id), lessonId: a.lesson_id ? String(a.lesson_id) : null })
  }
  for (const l of ((lessons.data || []) as Row[])) {
    if (!myCourses.has(String(l.course_id))) continue
    const at = l.scheduled_at ? new Date(String(l.scheduled_at)).getTime() : 0
    if (!at) continue
    events.push({ uidKey: `les-${String(l.id)}`, kind: 'live', title: String(l.title || 'Aula ao vivo'), desc: String(l.description || '').slice(0, 300), at, courseId: String(l.course_id), lessonId: String(l.id) })
  }
  events.sort((x, y) => x.at - y.at)

  const stamp = icsDate(new Date(now))
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Carsai LMS//Calendario do estudante//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape('Carsai LMS — o meu calendário')}`,
  ]
  for (const ev of events) {
    const end = new Date(ev.at + (ev.kind === 'live' ? 3600_000 : 86400_000))
    const label = ev.kind === 'live' ? 'Aula ao vivo' : 'Prazo de trabalho'
    const link = ev.kind === 'live' ? `${base}/student/learn?course=${ev.courseId}&l=${ev.lessonId}` : `${base}/student/assignments?course=${ev.courseId}`
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.uidKey}@carsailms`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(new Date(ev.at))}`,
      `DTEND:${icsDate(end)}`,
      foldIcsLine(`SUMMARY:${icsEscape(`${ev.kind === 'live' ? '🎥' : '📌'} ${ev.title} — ${courseTitle(ev.courseId)}`)}`),
      foldIcsLine(`DESCRIPTION:${icsEscape(`${label} · ${courseTitle(ev.courseId)}\n${ev.desc}\n${link}`)}`),
      foldIcsLine(`URL:${link}`),
      'BEGIN:VALARM',
      'TRIGGER:-PT1H',
      'ACTION:DISPLAY',
      foldIcsLine(`DESCRIPTION:${icsEscape(`${label} daqui a 1 hora: ${ev.title}`)}`),
      'END:VALARM',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')

  const body = lines.join('\r\n') + '\r\n'
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="carsai-calendario.ics"',
      'Cache-Control': 'no-store',
    },
  })
}
