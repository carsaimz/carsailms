// Carsai Academy — v2.51 (Lote T-4): lembretes do calendário do estudante
// Cria, de forma IDEMPOTENTE, notificações internas + push para:
//  • aulas ao vivo (lessons.lesson_type='live') e prazos de trabalhos
//    (assignments.due_date) dos cursos em que o utilizador está inscrito;
//  • aviso "Hoje" quando o evento é no dia corrente;
//  • aviso "Falta 1 hora" no intervalo [45 min, 75 min) antes do evento.
// O dedupe usa notifications.dedupe_key (índice único parcial) — chamadas
// lazy (quando o estudante abre a app) e o cron horário podem concorrer
// sem criar duplicados.
import { db } from '@/lib/server-db'
import { sendPushAll } from '@/lib/push-send'

type Row = Record<string, unknown>
type DbClient = ReturnType<typeof db>

export interface ReminderResult {
  created: number
  pushed: number
  status: string
}

const HOUR = 3600_000
const DAY = 86_400_000

function ymdOf(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function hhmmOf(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** Cria (se ainda não existir) a notificação; devolve o título se foi realmente inserida. */
async function upsertReminder(
  client: DbClient,
  userId: string,
  dedupeKey: string,
  title: string,
  message: string,
  link: string,
): Promise<boolean> {
  const { data } = await client
    .from('notifications')
    .upsert(
      { user_id: userId, title, message, link, type: 'calendar', dedupe_key: dedupeKey },
      { onConflict: 'dedupe_key', ignoreDuplicates: true },
    )
    .select('id')
  return Array.isArray(data) && data.length > 0
}

/**
 * Garante os lembretes do dia (próximas 24 h) para um utilizador.
 * Chama-se "ensure" porque pode ser chamado muitas vezes: duplicados são
 * absorvidos pelo índice único de dedupe_key.
 */
export async function ensureCalendarReminders(userId: string, siteUrl = ''): Promise<ReminderResult> {
  const client = db()
  const now = Date.now()
  const horizon = now + DAY
  const base = siteUrl.replace(/\/$/, '')

  const [enrollments, lessons, assignments] = await Promise.all([
    client.from('enrollments').select('course_id').eq('student_id', userId),
    client.from('lessons').select('id, course_id, title, scheduled_at, lesson_type').eq('lesson_type', 'live').gte('scheduled_at', new Date(now - 5 * 60_000).toISOString()).lte('scheduled_at', new Date(horizon).toISOString()),
    client.from('assignments').select('id, course_id, title, due_date').gte('due_date', new Date(now - 5 * 60_000).toISOString()).lte('due_date', new Date(horizon).toISOString()),
  ])
  const myCourses = new Set(((enrollments.data || []) as Row[]).map((e) => String(e.course_id)))
  if (!myCourses.size) return { created: 0, pushed: 0, status: 'no_enrollments' }

  type Ev = { id: string; kind: 'live' | 'assignment'; title: string; at: number; courseId: string }
  const events: Ev[] = []
  for (const l of ((lessons.data || []) as Row[])) {
    if (!myCourses.has(String(l.course_id))) continue
    const at = l.scheduled_at ? new Date(String(l.scheduled_at)).getTime() : 0
    if (at >= now - 5 * 60_000 && at <= horizon) events.push({ id: String(l.id), kind: 'live', title: String(l.title || ''), at, courseId: String(l.course_id) })
  }
  for (const a of ((assignments.data || []) as Row[])) {
    if (!myCourses.has(String(a.course_id))) continue
    const at = a.due_date ? new Date(String(a.due_date)).getTime() : 0
    if (at >= now - 5 * 60_000 && at <= horizon) events.push({ id: String(a.id), kind: 'assignment', title: String(a.title || ''), at, courseId: String(a.course_id) })
  }
  if (!events.length) return { created: 0, pushed: 0, status: 'no_events' }

  const todayYmd = ymdOf(now)
  let created = 0
  const fresh: { title: string; message: string; link: string }[] = []

  for (const ev of events) {
    const label = ev.kind === 'live' ? 'Aula ao vivo' : 'Prazo de trabalho'
    const link = ev.kind === 'live' ? `student/learn?course=${ev.courseId}&l=${ev.id}` : `student/assignments?course=${ev.courseId}`
    const dayKey = `cal_day_${userId}_${ev.kind}_${ev.id}_${ymdOf(ev.at)}`
    const when = `${label} hoje às ${hhmmOf(ev.at)}`
    // Aviso "Hoje" — só quando o evento é no dia corrente
    if (ymdOf(ev.at) === todayYmd) {
      const ok = await upsertReminder(
        client, userId, dayKey,
        `📅 ${when}: ${ev.title}`,
        `${label} agendado para hoje às ${hhmmOf(ev.at)} — não percas.`,
        link,
      )
      if (ok) { created++; fresh.push({ title: `📅 ${when}: ${ev.title}`, message: `${label} agendado para hoje às ${hhmmOf(ev.at)} — não percas.`, link }) }
    }
    // Aviso "Falta 1 hora" — janela [45, 75) minutos antes
    const minsLeft = Math.round((ev.at - now) / 60_000)
    if (minsLeft >= 45 && minsLeft < 75) {
      const hKey = `cal_h1_${userId}_${ev.kind}_${ev.id}_${ymdOf(ev.at)}_${Math.floor(ev.at / HOUR)}`
      const ok = await upsertReminder(
        client, userId, hKey,
        `⏰ Falta 1 hora: ${ev.title}`,
        `${label} começa às ${hhmmOf(ev.at)} — prepara-te.`,
        link,
      )
      if (ok) { created++; fresh.push({ title: `⏰ Falta 1 hora: ${ev.title}`, message: `${label} começa às ${hhmmOf(ev.at)} — prepara-te.`, link }) }
    }
  }

  if (!fresh.length) return { created: 0, pushed: 0, status: 'already_notified' }
  // Push para o que acabou de ser criado (o dedupe absorve corridas concorrentes)
  const push = await sendPushAll(client, [userId], fresh[0].title, fresh.length > 1 ? `Tens ${fresh.length} lembretes novos do calendário` : fresh[0].message, `${base}/${fresh[0].link}`)
  return { created, pushed: push.sent, status: push.status }
}
