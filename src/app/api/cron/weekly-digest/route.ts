// Carsai LMS — v2.51 (Lote T-5): digest semanal do estudante
// Vercel Cron (segundas 08:00 UTC) + chamada manual do admin.
// Para cada estudante activo compõe: prazos da semana, aulas ao vivo,
// aulas novas publicadas e aviso de streak em risco. O resumo entra
// SEMPRE como notificação interna (dedupe por semana ISO); o PUSH
// (v2.52 — U-2) vai logo a seguir à notificação; o E-MAIL só é enviado
// quando o SMTP estiver configurado (senão devolve status honesto
// smtp_not_configured — a infra-estrutura fica pronta para o dono
// activar em Configurações → Email).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { sendPushAll } from '@/lib/push-send'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  const hdr = req.headers.get('authorization') || ''
  if (hdr === `Bearer ${secret}`) return true
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

function isoWeekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

function hhmm(ts: number): string {
  const d = new Date(ts)
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const client = db()
  const now = Date.now()
  const week = 7 * 86_400_000
  const weekKey = isoWeekKey(new Date(now))
  const base = new URL(req.url).origin.replace(/\/$/, '')

  const smtp = await getSmtpConfig()
  const smtpOk = isSmtpConfigured(smtp)

  // perfis com e-mail (cap 200 por corrida — cron semanal aguenta)
  const { data: profiles } = await client.from('profiles').select('id, email, full_name').limit(200)
  const people = ((profiles || []) as { id: string; email: string; full_name: string }[]).filter((p) => p.email)
  if (!people.length) return NextResponse.json({ ok: true, recipients: 0, status: 'no_profiles' })

  const [asgs, lessons, courses, streaks] = await Promise.all([
    client.from('assignments').select('id, course_id, title, due_date').gte('due_date', new Date(now).toISOString()).lte('due_date', new Date(now + week).toISOString()),
    client.from('lessons').select('id, course_id, title, scheduled_at, lesson_type, created_at').gte('scheduled_at', new Date(now).toISOString()).lte('scheduled_at', new Date(now + week).toISOString()),
    client.from('courses').select('id, title, status'),
    client.from('study_streaks').select('user_id, current_streak, last_study_date'),
  ])
  const courseTitle = (id: unknown) => String(((courses.data || []) as { id: string; title: string }[]).find((c) => String(c.id) === String(id))?.title || '')
  const streakOf = (id: string) => ((streaks.data || []) as { user_id: string; current_streak: number; last_study_date: string }[]).find((s) => s.user_id === id)

  const { data: ens } = await client.from('enrollments').select('student_id, course_id').limit(2000)
  const byUser = new Map<string, Set<string>>()
  for (const e of ((ens || []) as { student_id: string; course_id: string }[])) {
    const k = String(e.student_id)
    if (!byUser.has(k)) byUser.set(k, new Set())
    byUser.get(k)!.add(String(e.course_id))
  }

  let notified = 0, emailed = 0, emailsFailed = 0, pushed = 0
  for (const p of people) {
    const mine = byUser.get(String(p.id))
    if (!mine || !mine.size) continue
    const items: string[] = []
    for (const a of ((asgs.data || []) as { id: string; course_id: string; title: string; due_date: string }[])) {
      if (!mine.has(String(a.course_id))) continue
      items.push(`📌 <b>${a.title}</b> — prazo ${hhmm(new Date(a.due_date).getTime())} (${courseTitle(a.course_id)})`)
    }
    for (const l of ((lessons.data || []) as { id: string; course_id: string; title: string; scheduled_at: string; lesson_type: string }[])) {
      if (!mine.has(String(l.course_id)) || l.lesson_type !== 'live') continue
      items.push(`🎥 <b>${l.title}</b> — aula ao vivo ${hhmm(new Date(l.scheduled_at).getTime())} (${courseTitle(l.course_id)})`)
    }
    // streak em risco: tem streak mas não estudou hoje nem ontem
    const st = streakOf(String(p.id))
    const risk = st && st.current_streak > 0 && st.last_study_date
      ? (now - new Date(String(st.last_study_date)).getTime()) > 86_400_000
      : false
    if (risk) items.push(`🔥 <b>Streak em risco</b> — tens ${st!.current_streak} dias seguidos; estuda hoje para não perderes!`)
    if (!items.length) continue

    const title = `📰 O teu resumo da semana (${weekKey})`
    const message = items.slice(0, 12).join('\n')
    // 1) notificação interna — SEMPRE (dedupe por semana)
    const { data: inserted } = await client
      .from('notifications')
      .upsert(
        { user_id: p.id, title, message, link: 'student/dashboard', type: 'digest', dedupe_key: `digest_${p.id}_${weekKey}` },
        { onConflict: 'dedupe_key', ignoreDuplicates: true },
      )
      .select('id')
    if (!Array.isArray(inserted) || !inserted.length) continue // já notificado esta semana
    notified++

    // 2) push — v2.52 (U-2): resumo também por Web Push/FCM (silencioso em falha)
    try {
      const push = await sendPushAll(client, [String(p.id)], title, items[0] ? items[0].replace(/<[^>]+>/g, '') : 'Tens novidades esta semana', `${base}/student/dashboard`)
      pushed += push.sent
    } catch { /* push é best-effort — nunca bloqueia o digest */ }

    // 3) e-mail — só com SMTP configurado
    if (smtpOk) {
      try {
        const html = brandedEmail(
          'O teu resumo semanal',
          `<p>Olá ${p.full_name || ''},</p><p>Aqui vai o que te espera nos próximos dias:</p><ul>${items.slice(0, 12).map((i) => `<li>${i}</li>`).join('')}</ul><p><a href="${base}/student/dashboard">Continuar a aprender →</a></p>`,
          smtp!,
          'Carsai LMS',
        )
        const r = await sendMail({ to: p.email, subject: 'Carsai LMS — o teu resumo semanal', html })
        if (r.ok) emailed++; else emailsFailed++
      } catch { emailsFailed++ }
    }
  }

  return NextResponse.json({ ok: true, week: weekKey, recipients: people.length, notified, emailed, pushed, emails_failed: emailsFailed, status: smtpOk ? 'sent' : 'smtp_not_configured' })
}

export async function GET(req: NextRequest) {
  return POST(req)
}
