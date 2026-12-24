// Carsai Academy — v2.51 (Lote T-5): digest semanal do estudante
// v2.53 (Lote V-1): digest semanal do FORMADOR — inscrições novas, dúvidas
// sem resposta e avaliações 👍/👎 da semana nos cursos dele. Mesma
// infra-estrutura (cron + botão manual no admin): notificação interna com
// dedupe por semana ISO, push best-effort e e-mail só com SMTP activo.
// v2.55 (Lote X-2): ?preview=<userId> — o admin vê o resumo de UM utilizador
// (estudante + formador) ANTES de enviar; não grava notificação, não faz
// push, não envia e-mail. Exige sessão de admin (mesmo sem CRON_SECRET).
// Vercel Cron (segundas 08:00 UTC) + chamada manual do admin.
// Para cada estudante activo compõe: prazos da semana, aulas ao vivo,
// aulas novas publicadas e aviso de streak em risco. O resumo entra
// SEMPRE como notificação interna (dedupe por semana ISO); o PUSH
// (v2.52 — U-2) vai logo a seguir à notificação; o E-MAIL só é enviado
// quando o SMTP estiver configurado (senão devolve status honesto
// smtp_not_configured — a infra-estrutura fica pronta para o requisito
// activar em Configurações → Email).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { sendPushAll } from '@/lib/push-send'
import { discordPlatformDigest, collectPlatformWeeklyStats } from '@/lib/discord'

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

// ── v2.55 — X-2: composição partilhada (envio E pré-visualização) ───────
// As duas funções abaixo produzem EXACTAMENTE os itens que o envio entrega —
// a pré-visualização tem de mostrar o mesmo texto que o utilizador receberia.
type AsgRow = { id: string; course_id: string; title: string; due_date: string }
type LessonRow = { id: string; course_id: string; title: string; scheduled_at: string; lesson_type: string }
type StreakRow = { current_streak: number; last_study_date: string }
function composeStudentDigest(
  mine: Set<string> | undefined,
  asgs: AsgRow[], lessons: LessonRow[],
  courseTitle: (id: unknown) => string, streak: StreakRow | undefined, now: number,
): string[] {
  if (!mine || !mine.size) return []
  const items: string[] = []
  for (const a of asgs) {
    if (!mine.has(String(a.course_id))) continue
    items.push(`📌 <b>${a.title}</b> — prazo ${hhmm(new Date(a.due_date).getTime())} (${courseTitle(a.course_id)})`)
  }
  for (const l of lessons) {
    if (!mine.has(String(l.course_id)) || l.lesson_type !== 'live') continue
    items.push(`🎥 <b>${l.title}</b> — aula ao vivo ${hhmm(new Date(l.scheduled_at).getTime())} (${courseTitle(l.course_id)})`)
  }
  // streak em risco: tem streak mas não estudou hoje nem ontem
  const risk = streak && streak.current_streak > 0 && streak.last_study_date
    ? (now - new Date(String(streak.last_study_date)).getTime()) > 86_400_000
    : false
  if (risk) items.push(`🔥 <b>Streak em risco</b> — tens ${streak!.current_streak} dias seguidos; estuda hoje para não perderes!`)
  return items
}
type NewEnRow = { course_id: string; created_at: string }
type QaRow = { course_id: string; question: string; created_at: string }
type RatingRow = { course_id: string; value: number }
function composeInstructorDigest(
  mineIds: Set<string>, newEns: NewEnRow[], openQa: QaRow[], weekRatings: RatingRow[],
  courseTitle: (id: unknown) => string,
): string[] {
  const items: string[] = []
  let ens = 0
  for (const e of newEns) {
    if (!mineIds.has(String(e.course_id))) continue
    ens++
    if (items.length < 12) items.push(`👥 <b>Nova inscrição</b> em ${courseTitle(e.course_id)} — ${hhmm(new Date(e.created_at).getTime())}`)
  }
  if (ens > 3) items.unshift(`👥 <b>${ens} inscrições novas</b> esta semana nos teus cursos`)
  let open = 0
  for (const qa of openQa) {
    if (!mineIds.has(String(qa.course_id))) continue
    open++
    if (items.filter((i) => i.includes('❓')).length < 5) items.push(`❓ <b>Dúvida sem resposta</b> (${courseTitle(qa.course_id)}): “${String(qa.question).slice(0, 80)}”`)
  }
  if (open > 5) items.push(`❓ …e mais ${open - 5} dúvidas sem resposta — responde no painel do Q&A`)
  const ups = weekRatings.filter((r) => mineIds.has(String(r.course_id)) && r.value === 1).length
  const downs = weekRatings.filter((r) => mineIds.has(String(r.course_id)) && r.value === -1).length
  if (ups || downs) items.push(`👍👎 <b>Avaliações da semana</b>: ${ups} 👍 / ${downs} 👎 nos teus cursos`)
  return items
}

/** Sessão de admin REAL (independente do CRON_SECRET) — para o preview. */
async function isAdminSession(): Promise<boolean> {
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
  const week = 7 * 86_400_000
  const weekKey = isoWeekKey(new Date(now))
  const base = new URL(req.url).origin.replace(/\/$/, '')

  // v2.54 — W-4: preferência de digest (semanal/mensal/desligado). O cron
  // semanal (segundas 08:00) entrega a quem escolheu 'weekly'; a corrida
  // mensal (?mode=monthly, dia 1 às 09:00) entrega a quem escolheu 'monthly';
  // 'off' nunca recebe. Sem linha em user_prefs continua semanal (compatível).
  const mode = new URL(req.url).searchParams.get('mode') === 'monthly' ? 'monthly' : 'weekly'
  const span = mode === 'monthly' ? 30 * 86_400_000 : week
  const d0 = new Date(now)
  const periodKey = mode === 'monthly' ? `${d0.getUTCFullYear()}-M${d0.getUTCMonth() + 1}` : weekKey
  const { data: prefsRows } = await client.from('user_prefs').select('user_id, digest_freq').limit(2000)
  const freqOf = new Map<string, string>(((prefsRows || []) as { user_id: string; digest_freq: string }[]).map((r) => [String(r.user_id), r.digest_freq]))
  const wantsDigest = (id: string) => (freqOf.get(id) || 'weekly') === mode

  const smtp = await getSmtpConfig()
  const smtpOk = isSmtpConfigured(smtp)

  // ── v2.55 — X-2: PRÉ-VISUALIZAÇÃO do digest de um utilizador ─────────
  // Usa as MESMAS funções de composição do envio; não grava, não envia.
  const previewUid = new URL(req.url).searchParams.get('preview')
  if (previewUid) {
    if (!(await isAdminSession())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const [pvProfile, pvEnr, pvStreak, pvCourses] = await Promise.all([
      client.from('profiles').select('id, full_name, role').eq('id', previewUid).maybeSingle(),
      client.from('enrollments').select('course_id, created_at').eq('student_id', previewUid),
      client.from('study_streaks').select('current_streak, last_study_date').eq('user_id', previewUid).maybeSingle(),
      client.from('courses').select('id, title').eq('instructor_id', previewUid),
    ])
    const prof = (pvProfile.data || null) as { id: string; full_name: string; role: string } | null
    if (!prof) return NextResponse.json({ error: 'Utilizador não encontrado' }, { status: 404 })
    const mineIds = new Set(((pvEnr.data || []) as { course_id: string }[]).map((e) => String(e.course_id)))
    // aluno: prazos + aulas ao vivo na janela do modo
    const [pvAsgs, pvLessons] = await Promise.all([
      client.from('assignments').select('id, course_id, title, due_date').gte('due_date', new Date(now).toISOString()).lte('due_date', new Date(now + span).toISOString()),
      client.from('lessons').select('id, course_id, title, scheduled_at, lesson_type').gte('scheduled_at', new Date(now).toISOString()).lte('scheduled_at', new Date(now + span).toISOString()),
    ])
    // títulos dos cursos: uma query pequena para resolver nomes nos dois lados
    const { data: pvCourseTitles } = await client.from('courses').select('id, title').limit(2000)
    const titleOf = (id: unknown) => String((((pvCourseTitles || []) as { id: string; title: string }[]).find((c) => String(c.id) === String(id))?.title) || '')
    const sItems = composeStudentDigest(
      mineIds,
      ((pvAsgs.data || []) as AsgRow[]), ((pvLessons.data || []) as LessonRow[]),
      titleOf, (pvStreak.data || undefined) as StreakRow | undefined, now,
    )
    // formador: inscrições novas, dúvidas abertas e avaliações dos SEUS cursos
    let iItems: string[] = []
    const taught = ((pvCourses.data || []) as { id: string; title: string }[])
    if (prof.role === 'instructor' && taught.length) {
      const taughtIds = new Set(taught.map((c) => String(c.id)))
      const since = new Date(now - span).toISOString()
      const [pvNewEns, pvQa, pvRatings] = await Promise.all([
        client.from('enrollments').select('course_id, created_at').gte('created_at', since).limit(2000),
        client.from('lesson_qa').select('course_id, question, created_at').is('answer', null).order('created_at', { ascending: false }).limit(500),
        client.from('lesson_ratings').select('course_id, value, created_at').gte('created_at', since).limit(2000),
      ])
      iItems = composeInstructorDigest(
        taughtIds,
        ((pvNewEns.data || []) as NewEnRow[]), ((pvQa.data || []) as QaRow[]), ((pvRatings.data || []) as RatingRow[]),
        titleOf,
      )
    }
    const { data: pvPref } = await client.from('user_prefs').select('digest_freq').eq('user_id', previewUid).maybeSingle()
    const strip = (s: string) => s.replace(/<[^>]+>/g, '')
    return NextResponse.json({
      ok: true, preview: true, mode, week: weekKey,
      digest_freq: (pvPref as { digest_freq: string } | null)?.digest_freq || 'weekly',
      user: { id: prof.id, name: prof.full_name, role: prof.role },
      student: sItems.length ? { title: `📰 O teu resumo da semana (${weekKey})`, items: sItems.map(strip) } : null,
      instructor: iItems.length ? { title: `📊 Resumo da tua semana de formador (${weekKey})`, items: iItems.map(strip) } : null,
    })
  }

  // perfis com e-mail (cap 200 por corrida — cron semanal aguarda)
  // v2.136 (AE): preferences.email_off (Configurações → Notificações) silencia
  // também o resumo — é um e-mail de notificação, não transaccional.
  const { data: profiles } = await client.from('profiles').select('id, email, full_name, preferences').limit(200)
  const people = ((profiles || []) as { id: string; email: string; full_name: string; preferences?: Record<string, unknown> | null }[])
    .filter((p) => p.email && !(p.preferences && typeof p.preferences === 'object' && Boolean((p.preferences as Record<string, unknown>).email_off)) && wantsDigest(String(p.id)))
  if (!people.length) return NextResponse.json({ ok: true, recipients: 0, status: 'no_profiles' })

  const [asgs, lessons, courses, streaks] = await Promise.all([
    client.from('assignments').select('id, course_id, title, due_date').gte('due_date', new Date(now).toISOString()).lte('due_date', new Date(now + span).toISOString()),
    client.from('lessons').select('id, course_id, title, scheduled_at, lesson_type, created_at').gte('scheduled_at', new Date(now).toISOString()).lte('scheduled_at', new Date(now + span).toISOString()),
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
    const items = composeStudentDigest(
      mine,
      ((asgs.data || []) as AsgRow[]), ((lessons.data || []) as LessonRow[]),
      courseTitle, streakOf(String(p.id)), now,
    )
    if (!items.length) continue

    const title = `📰 O teu resumo da semana (${weekKey})`
    const message = items.slice(0, 12).join('\n')
    // 1) notificação interna — SEMPRE (dedupe por semana)
    const { data: inserted } = await client
      .from('notifications')
      .upsert(
        { user_id: p.id, title, message, link: 'student/dashboard', type: 'digest', dedupe_key: `digest_${p.id}_${periodKey}` },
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
          'Carsai Academy',
        )
        const r = await sendMail({ to: p.email, subject: 'Carsai Academy — o teu resumo semanal', html })
        if (r.ok) emailed++; else emailsFailed++
      } catch { emailsFailed++ }
    }
  }

  // ── v2.53 (Lote V-1): digest semanal do FORMADOR ────────────────────
  // Inscrições novas da semana, dúvidas sem resposta (acumuladas) e
  // avaliações 👍/👎 recebidas nos cursos dele. Dedupe próprio
  // (idigest_<instructor>_<weekKey>) para não interferir com o digest
  // do estudante (um formador também pode ser estudante — recebe os dois).
  const [instrProfs, instrCourses] = await Promise.all([
    client.from('profiles').select('id, email, full_name, role').eq('role', 'instructor').limit(100),
    client.from('courses').select('id, instructor_id, title'),
  ])
  const coursesOf = new Map<string, { id: string; title: string }[]>()
  for (const c of ((instrCourses.data || []) as { id: string; instructor_id: string; title: string }[])) {
    const k = String(c.instructor_id)
    if (!coursesOf.has(k)) coursesOf.set(k, [])
    coursesOf.get(k)!.push({ id: String(c.id), title: c.title })
  }
  const since = new Date(now - span).toISOString()
  const [newEns, openQa, weekRatings] = await Promise.all([
    client.from('enrollments').select('course_id, student_id, created_at').gte('created_at', since).limit(2000),
    client.from('lesson_qa').select('course_id, question, created_at').is('answer', null).order('created_at', { ascending: false }).limit(500),
    client.from('lesson_ratings').select('course_id, value, created_at').gte('created_at', since).limit(2000),
  ])
  let instrNotified = 0, instrEmailed = 0, instrFailed = 0
  for (const p of ((instrProfs.data || []) as { id: string; email: string; full_name: string; role: string }[])) {
    const mine = coursesOf.get(String(p.id)) || []
    if (!mine.length || !p.email || !wantsDigest(String(p.id))) continue
    const mineIds = new Set(mine.map((c) => c.id))
    const courseTitle = (id: unknown) => mine.find((c) => c.id === String(id))?.title || ''
    const items = composeInstructorDigest(
      mineIds,
      ((newEns.data || []) as NewEnRow[]), ((openQa.data || []) as QaRow[]), ((weekRatings.data || []) as RatingRow[]),
      courseTitle,
    )
    if (!items.length) continue

    const title = `📊 Resumo da tua semana de formador (${weekKey})`
    const message = items.slice(0, 12).join('\n')
    const { data: inserted } = await client
      .from('notifications')
      .upsert(
        { user_id: p.id, title, message, link: 'instructor/dashboard', type: 'digest', dedupe_key: `idigest_${p.id}_${periodKey}` },
        { onConflict: 'dedupe_key', ignoreDuplicates: true },
      )
      .select('id')
    if (!Array.isArray(inserted) || !inserted.length) continue
    instrNotified++

    try {
      const push = await sendPushAll(client, [String(p.id)], title, items[0].replace(/<[^>]+>/g, ''), `${base}/instructor/dashboard`)
      void push // push do formador é best-effort (contador fica no digest do estudante)
    } catch { /* nunca bloqueia */ }

    if (smtpOk) {
      try {
        const html = brandedEmail(
          'O teu resumo de formador',
          `<p>Olá ${p.full_name || ''},</p><p>Estado da tua semana nos cursos:</p><ul>${items.slice(0, 12).map((i) => `<li>${i}</li>`).join('')}</ul><p><a href="${base}/instructor/dashboard">Abrir painel do formador →</a></p>`,
          smtp!,
          'Carsai Academy',
        )
        const r = await sendMail({ to: p.email, subject: 'Carsai Academy — resumo semanal do formador', html })
        if (r.ok) instrEmailed++; else instrFailed++
      } catch { instrFailed++ }
    }
  }

  // v2.85: resumo semanal da PLATAFORMA no Discord (evento «digest» — best-effort)
  try {
    const digestSent = await discordPlatformDigest(weekKey)
    void digestSent
  } catch { /* Discord nunca bloqueia o cron */ }

  // v2.86: resumo semanal da PLATAFORMA por E-MAIL para a equipa (resumos automáticos)
  try {
    const smtpCfg = await getSmtpConfig()
    if (isSmtpConfigured(smtpCfg)) {
      const s = await collectPlatformWeeklyStats()
      const f = (n: number) => n.toLocaleString('pt-PT')
      const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      const html = brandedEmail(`Resumo semanal da plataforma — ${weekKey}`, `
        <h2 style="margin:0 0 14px 0;font-size:18px;color:#b91c1c;">Semana ${esc(weekKey)}</h2>
        <div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:8px;padding:14px 16px;margin:0 0 16px 0;">
          <strong>Estudantes:</strong> ${f(s.students)}<br/>
          <strong>Inscrições (total):</strong> ${f(s.enrollments)} — <strong>nesta semana:</strong> ${f(s.weekEn)}<br/>
          <strong>Certificados (total):</strong> ${f(s.certs)} — <strong>nesta semana:</strong> ${f(s.weekCerts)}<br/>
          <strong>Cursos publicados na semana:</strong> ${f(s.weekCourses)}<br/>
          <strong>Receita aprovada na semana:</strong> ${f(s.revenue)} MZN
        </div>
        <p style="margin:0 0 14px 0;"><strong>Top estudante:</strong> ${esc(s.topLine.replace(/\*\*/g, ''))}</p>
        <p style="margin:0;"><a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'}/admin" style="color:#b91c1c;">Abrir o painel admin →</a></p>
      `, smtpCfg!, 'Carsai Academy')
      await sendMail({ to: smtpCfg!.supportEmail, subject: `Carsai Academy — resumo semanal (${weekKey})`, html })
    }
  } catch { /* o resumo por e-mail nunca bloqueia o cron */ }

  return NextResponse.json({ ok: true, mode, week: weekKey, recipients: people.length, notified, emailed, pushed, emails_failed: emailsFailed, instructors_notified: instrNotified, instructors_emailed: instrEmailed, status: smtpOk ? 'sent' : 'smtp_not_configured' })
}

export async function GET(req: NextRequest) {
  return POST(req)
}
