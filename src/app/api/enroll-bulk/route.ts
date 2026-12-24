// Carsai Academy — v2.22: Matrícula em lote (contas institucionais)
// Admin: qualquer curso · Formador: apenas os próprios cursos.
// Para cada e-mail: inscreve quem já tem conta; quem não tem, recebe uma conta
// de estudante criada no acto + link de configuração de palavra-passe (action
// link do Supabase) — apresentado ao operador e enviado por e-mail se houver SMTP.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail, sendWelcomeEmail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_PER_BATCH = 200

interface BulkResult {
  email: string
  name: string
  status: 'enrolled' | 'created' | 'already' | 'failed'
  detail?: string
  setup_link?: string
  temp_password?: string
  emailed?: boolean
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'enroll-bulk', 10, 60_000)
  if (limited) return limited
  try {
    const jar = await cookies()
    const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
    const user = session?.t ? await verifySupabaseToken(session.t) : null
    const uid = user?.id || null
    const role = user?.profile?.role || 'guest'
    if (!uid || (role !== 'admin' && role !== 'instructor')) {
      return NextResponse.json({ error: 'Apenas formadores e administradores' }, { status: 403 })
    }
    const isAdmin = role === 'admin'

    const body = await req.json().catch(() => null) as { course_id?: string; emails_text?: string; send_invite?: boolean } | null
    const courseId = String(body?.course_id || '')
    const sendInvite = body?.send_invite === true
    if (!courseId) return NextResponse.json({ error: 'Curso não especificado' }, { status: 400 })

    // curso existe? formador só dono
    const cr = await db().from('courses').select('id, title, instructor_id, status').eq('id', courseId).maybeSingle()
    const course = cr.data as unknown as { id: string; title: string; instructor_id: string; status: string } | null
    if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
    if (!isAdmin && course.instructor_id !== uid) {
      return NextResponse.json({ error: 'Só podes inscrever alunos nos teus próprios cursos' }, { status: 403 })
    }

    // parse dos e-mails (linhas, vírgulas, ponto-e-vírgula, espaços)
    const raw = String(body?.emails_text || '')
    const parts = raw.split(/[\n,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)
    const emails = Array.from(new Set(parts)).filter((e) => e.length <= 120)
    if (!emails.length) return NextResponse.json({ error: 'Nenhum e-mail válido encontrado' }, { status: 400 })
    const invalid = emails.filter((e) => !EMAIL_RE.test(e))
    const valid = emails.filter((e) => EMAIL_RE.test(e))
    if (valid.length > MAX_PER_BATCH) {
      return NextResponse.json({ error: `Máximo de ${MAX_PER_BATCH} e-mails por lote (recebidos ${valid.length})` }, { status: 400 })
    }

    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Supabase não configurado' }, { status: 503 })
    const smtp = await getSmtpConfig()
    const smtpOk = isSmtpConfigured(smtp)
    const site = 'Carsai Academy'
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

    const results: BulkResult[] = []
    for (const email of invalid) {
      results.push({ email, name: '', status: 'failed', detail: 'E-mail inválido' })
    }

    for (const email of valid) {
      try {
        // perfil existente?
        const pr = await admin.from('profiles').select('id, full_name, email, role').ilike('email', email).maybeSingle()
        const profile = pr.data as unknown as { id: string; full_name: string; email: string; role: string } | null
        let userId = profile?.id || ''
        let setupLink = ''
        let tempPassword = ''
        let isNew = false
        let name = profile?.full_name || ''

        if (!userId) {
          // criar conta de estudante (e-mail confirmado; palavra-passe temporária)
          isNew = true
          tempPassword = 'Cs-' + Math.random().toString(36).slice(2, 10) + Math.floor(Math.random() * 90 + 10)
          name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
          const created = await admin.auth.admin.createUser({
            email, password: tempPassword, email_confirm: true,
            user_metadata: { full_name: name },
          })
          if (created.error || !created.data?.user) {
            const msg = created.error?.message || 'Falha ao criar conta'
            results.push({ email, name, status: 'failed', detail: msg.includes('already') ? 'Já existe (auth) mas sem perfil' : msg })
            continue
          }
          userId = created.data.user.id
          await admin.from('profiles').upsert({ id: userId, full_name: name, email, role: 'student', status: 'active' })
          // link de configuração de palavra-passe (operador entrega ao aluno ou vai por e-mail)
          try {
            const link = await admin.auth.admin.generateLink({ type: 'recovery', email })
            setupLink = (link.data as unknown as { properties?: { action_link?: string } })?.properties?.action_link || ''
          } catch { /* link opcional */ }
        } else {
          const er = await admin.from('enrollments').select('id').eq('course_id', courseId).eq('student_id', userId).maybeSingle()
          if (er.data) {
            results.push({ email, name, status: 'already' })
            continue
          }
        }

        // inscrição (idempotente)
        const er2 = await admin.from('enrollments').select('id').eq('course_id', courseId).eq('student_id', userId).maybeSingle()
        if (!er2.data) {
          await admin.from('enrollments').insert({ course_id: courseId, student_id: userId, progress: 0, is_completed: false, status: 'active' } as never)
        }

        results.push(isNew
          ? { email, name, status: 'created', setup_link: setupLink, temp_password: tempPassword }
          : { email, name, status: 'enrolled' })

        // e-mail de convite (SMTP) — boas-vindas para contas novas; aviso para existentes
        let emailed = false
        if (sendInvite && smtpOk && smtp) {
          try {
            if (isNew) {
              const html = brandedEmail('Tens uma conta nova', `
                <h2>Olá, ${name || email}!</h2>
                <p>Foste inscrito no curso <strong>${course.title}</strong> em ${site}.</p>
                <p><strong>Utilizador:</strong> ${email}<br/><strong>Palavra-passe temporária:</strong> ${tempPassword}</p>
                ${setupLink ? `<p><a href="${setupLink}" style="color:#b91c1c;">Definir a minha palavra-passe →</a></p>` : ''}
                <p><a href="${base}/courses" style="color:#b91c1c;">Abrir a plataforma →</a></p>
              `, smtp, site)
              const r = await sendMail({ to: email, subject: `Bem-vindo a ${site} — ${course.title}`, html })
              emailed = r.ok !== false
            } else {
              const html = brandedEmail('Inscrição num curso', `
                <h2>Olá, ${name || email}!</h2>
                <p>Foste inscrito no curso <strong>${course.title}</strong> em ${site}.</p>
                <p><a href="${base}/student/dashboard" style="color:#b91c1c;">Abrir a plataforma →</a></p>
              `, smtp, site)
              const r = await sendMail({ to: email, subject: `Nova inscrição — ${course.title}`, html })
              emailed = r.ok !== false
            }
          } catch { /* e-mail nunca bloqueia a matrícula */ }
        }
        if (results[results.length - 1]) results[results.length - 1].emailed = emailed
      } catch (e) {
        results.push({ email, name: '', status: 'failed', detail: e instanceof Error ? e.message.slice(0, 140) : 'Erro' })
      }
    }

    const summary = {
      enrolled: results.filter((r) => r.status === 'enrolled').length,
      created: results.filter((r) => r.status === 'created').length,
      already: results.filter((r) => r.status === 'already').length,
      failed: results.filter((r) => r.status === 'failed').length,
      emailed: results.filter((r) => r.emailed).length,
    }
    try {
      db().from('activity_logs').insert({
        user_id: uid, user_name: user?.profile?.full_name || '', action: 'enroll.bulk',
        details: `Curso ${course.title}: ${summary.enrolled} inscritos, ${summary.created} contas criadas, ${summary.already} já inscrito(s), ${summary.failed} falhas`,
        created_at: new Date().toISOString(),
      } as never).then(() => {})
    } catch { /* log nunca bloqueia */ }

    return NextResponse.json({ results, summary, course: { id: course.id, title: course.title } })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    }
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro no servidor' }, { status: 500 })
  }
}
