// Carsai Academy — v2.52 (Lote U-1): exportação do calendário do estudante em .ics
// v2.55 (Lote X): o feed passa a incluir TAMBÉM os cursos que o utilizador
// LECIONA (formador vê os horários dos seus cursos na mesma subscrição) e
// ganha o modo ?reset=1, que revoga o token WebCal e gera outro (o URL antigo
// deixa de funcionar) — botão no perfil.
// Devolve um ficheiro text/calendar com os prazos de trabalhos e as aulas ao
// vivo dos cursos em que o utilizador está inscrito OU leciona (janela
// −35 d → +210 d, igual ao calendário da app). Sem credenciais externas: o
// ficheiro é gerado no servidor e abre em Google/Apple/Outlook.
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
  // v2.54 — W-1: três modos — (a) ?token=<uuid> é a SUBSCRIÇÃO WebCal
  // (Google/Apple/Outlook actualizam sozinhos, sem sessão); (b) ?info=1 com
  // sessão devolve o token/URL do utilizador (cria a linha user_prefs à
  // 1.ª vez); (c) sem parâmetros mantém o download .ics autenticado da v2.52.
  const params = new URL(req.url).searchParams
  const tok = params.get('token')
  const client = db()
  let uid = ''
  let viaToken = false
  if (tok) {
    const { data: prow } = await client.from('user_prefs').select('user_id').eq('ics_token', tok).maybeSingle()
    if (!prow) return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    uid = String((prow as { user_id: string }).user_id)
    viaToken = true
  } else {
    const jar = await cookies()
    const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
    if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const su = await verifySupabaseToken(session.t)
    if (!su?.profile) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })
    uid = su.profile.id
  }

  const info = params.get('info') === '1'
  const now = Date.now()
  const from = now - 35 * 86400000
  const to = now + 210 * 86400000
  const base = new URL(req.url).origin.replace(/\/$/, '')

  if (info) {
    const { data: pref } = await client.from('user_prefs').select('ics_token').eq('user_id', uid).maybeSingle()
    let token = (pref as { ics_token: string } | null)?.ics_token || ''
    if (!token) {
      const ins = await client.from('user_prefs').insert({ user_id: uid }).select('ics_token').single()
      token = (ins.data as { ics_token: string } | null)?.ics_token || ''
    }
    if (!token) return NextResponse.json({ error: 'Não foi possível gerar o token' }, { status: 500 })
    return NextResponse.json({ ok: true, token, url: `${base}/api/ics?token=${token}` })
  }

  // v2.55 — X-1: revogar o token WebCal (só com sessão — quem só tem o token
  // não pode o substituir; o requisito da conta faz isto no perfil). O URL antigo
  // deixa de funcionar logo à primeira consulta do calendário externo.
  if (params.get('reset') === '1') {
    if (viaToken) return NextResponse.json({ error: 'Sessão necessária para revogar o token' }, { status: 401 })
    const newToken = crypto.randomUUID()
    const { data: pref } = await client.from('user_prefs').select('user_id').eq('user_id', uid).maybeSingle()
    if (pref) await client.from('user_prefs').update({ ics_token: newToken }).eq('user_id', uid)
    else await client.from('user_prefs').insert({ user_id: uid, ics_token: newToken })
    return NextResponse.json({ ok: true, token: newToken, url: `${base}/api/ics?token=${newToken}` })
  }

  const [enrollments, assignments, lessons, courses] = await Promise.all([
    client.from('enrollments').select('course_id').eq('student_id', uid),
    client.from('assignments').select('id, course_id, title, description, due_date').gte('due_date', new Date(from).toISOString()).lte('due_date', new Date(to).toISOString()),
    client.from('lessons').select('id, course_id, title, description, scheduled_at, lesson_type').eq('lesson_type', 'live').gte('scheduled_at', new Date(from).toISOString()).lte('scheduled_at', new Date(to).toISOString()),
    client.from('courses').select('id, title, instructor_id'),
  ])
  // v2.55 — X-5: formador também subscreve os horários dos SEUS cursos —
  // aulas ao vivo e prazos de trabalhos entram no mesmo feed (união com as
  // inscrições; estudante puro não nota diferença).
  const myCourses = new Set(((enrollments.data || []) as Row[]).map((e) => String(e.course_id)))
  for (const c of ((courses.data || []) as Row[])) {
    if (c.instructor_id && String(c.instructor_id) === uid) myCourses.add(String(c.id))
  }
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
    'PRODID:-//Carsai Academy//Calendario do estudante//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape('Carsai Academy — o meu calendário')}`,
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
