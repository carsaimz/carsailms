// Carsai Academy — v2.51 (B-1): sub-contas institucionais por turma
// Continuação do bulk-enroll (v2.22): o requisito de uma instituição (ou admin)
// cria contas de ESTUDANTE para as suas turmas, agrupadas por "cohort"
// (turma/etiqueta). Acções: create/bulk, set_status (activar/suspender),
// set_cohort, resend_invite (link de configuração de palavra-passe) e delete.
// As contas são membros institution_members com member_role='student' —
// a instituição vê a turma organizada; o aluno continua com conta normal.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

interface OrgAccountResult {
  email: string; name: string; status: 'created' | 'member' | 'failed'
  detail?: string; temp_password?: string; setup_link?: string; emailed?: boolean
}

/** Instituição do utilizador: admin pode passar institution_id; dono vê a própria. */
async function resolveInstitution(uid: string, isAdmin: boolean, institutionId: string) {
  const c = db()
  if (isAdmin && institutionId) {
    const r = await c.from('institutions').select('id, name').eq('id', institutionId).maybeSingle()
    return (r.data as unknown as { id: string; name: string } | null) || null
  }
  const r = await c.from('institutions').select('id, name').eq('owner_id', uid).eq('status', 'active').maybeSingle()
  return (r.data as unknown as { id: string; name: string } | null) || null
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'org-accounts', 20, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  const user = session?.t ? await verifySupabaseToken(session.t) : null
  const uid = user?.id || ''
  const isAdmin = user?.profile?.role === 'admin'
  if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const action = String(body.action || '')
  const inst = await resolveInstitution(uid, isAdmin, String(body.institution_id || ''))
  if (!inst) return NextResponse.json({ error: 'Instituição não encontrada para a tua conta' }, { status: 403 })
  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Supabase não configurado' }, { status: 503 })
  const c = db()
  const smtp = await getSmtpConfig()
  const smtpOk = isSmtpConfigured(smtp)
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

  // ── criar contas (individual com name+email, ou bulk com emails_text+cohort) ──
  if (action === 'create' || action === 'bulk') {
    const cohort = String(body.cohort || '').trim().slice(0, 80)
    let targets: { email: string; name: string }[] = []
    if (action === 'bulk') {
      const parts = String(body.emails_text || '').split(/[\n,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      const emails = [...new Set(parts)].filter((e) => e.length <= 120).slice(0, 100)
      targets = emails.map((e) => ({
        email: e,
        name: e.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()),
      }))
    } else {
      targets = [{ email: String(body.email || '').trim().toLowerCase(), name: String(body.name || '').trim().slice(0, 120) }]
    }
    const results: OrgAccountResult[] = []
    for (const t of targets) {
      if (!EMAIL_RE.test(t.email)) { results.push({ email: t.email, name: t.name, status: 'failed', detail: 'E-mail inválido' }); continue }
      try {
        // perfil existente?
        const pr = await admin.from('profiles').select('id, full_name, role').ilike('email', t.email).maybeSingle()
        const profile = (pr.data as unknown as { id: string; full_name: string; role: string } | null) || null
        const name = t.name || profile?.full_name || t.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
        let userId = profile?.id || ''
        let tempPassword = ''
        let setupLink = ''
        let isNew = false
        if (!userId) {
          isNew = true
          tempPassword = 'Cs-' + Math.random().toString(36).slice(2, 10) + Math.floor(Math.random() * 90 + 10)
          const created = await admin.auth.admin.createUser({
            email: t.email, password: tempPassword, email_confirm: true,
            user_metadata: { full_name: name },
          })
          if (created.error || !created.data?.user) {
            results.push({ email: t.email, name, status: 'failed', detail: created.error?.message || 'Falha ao criar conta' })
            continue
          }
          userId = created.data.user.id
          await admin.from('profiles').upsert({ id: userId, full_name: name, email: t.email, role: 'student', status: 'active' })
          try {
            const link = await admin.auth.admin.generateLink({ type: 'recovery', email: t.email })
            setupLink = (link.data as unknown as { properties?: { action_link?: string } })?.properties?.action_link || ''
          } catch { /* link opcional */ }
        }
        // membro da instituição (student + turma) — idempotente
        const ex = await c.from('institution_members').select('id').eq('institution_id', inst.id).eq('user_id', userId).maybeSingle()
        if (ex.data) { results.push({ email: t.email, name, status: 'member', detail: 'Já é membro da instituição' }); continue }
        await c.from('institution_members').insert({ institution_id: inst.id, user_id: userId, member_role: 'student', status: 'active', cohort: cohort || null, joined_at: new Date().toISOString() } as never)
        let emailed = false
        if (isNew && smtpOk && smtp) {
          try {
            const html = brandedEmail(
              'A tua conta da instituição está pronta',
              `<p>Olá ${name},</p><p>A <b>${inst.name}</b> criou a tua conta na Carsai Academy${cohort ? ` (turma: <b>${cohort}</b>)` : ''}.</p><p><b>E-mail:</b> ${t.email}<br/><b>Palavra-passe temporária:</b> ${tempPassword}</p><p><a href="${base}/auth?tab=login">Entrar na plataforma →</a></p>`,
              smtp, 'Carsai Academy',
            )
            const r = await sendMail({ to: t.email, subject: 'Carsai Academy — a tua conta da instituição', html })
            emailed = r.ok
          } catch { /* e-mail opcional */ }
        }
        results.push(isNew ? { email: t.email, name, status: 'created', temp_password: tempPassword, setup_link: setupLink, emailed } : { email: t.email, name, status: 'member' })
      } catch (e) {
        results.push({ email: t.email, name: t.name, status: 'failed', detail: e instanceof Error ? e.message : 'Erro' })
      }
    }
    return NextResponse.json({ ok: true, results })
  }

  // ── acções por id de membro (dono da instituição) ──
  const memberId = String(body.id || '')
  if (!memberId) return NextResponse.json({ error: 'Membro não especificado' }, { status: 400 })
  const mr = await c.from('institution_members').select('id, user_id, member_role, cohort, status').eq('id', memberId).maybeSingle()
  const member = (mr.data as unknown as { id: string; user_id: string; member_role: string; cohort: string | null; status: string } | null) || null
  if (!member || member.member_role !== 'student') {
    // só pode gerir SUB-CONTAS (student) da própria instituição
    const own = await c.from('institutions').select('id').eq('id', inst.id).eq('owner_id', uid).maybeSingle()
    if (!isAdmin && !own.data) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  }

  if (action === 'set_status') {
    const status = ['active', 'pending', 'rejected'].includes(String(body.status)) ? String(body.status) : 'active'
    await c.from('institution_members').update({ status } as never).eq('id', memberId)
    return NextResponse.json({ ok: true })
  }
  if (action === 'set_cohort') {
    const cohort = String(body.cohort || '').trim().slice(0, 80) || null
    await c.from('institution_members').update({ cohort } as never).eq('id', memberId)
    return NextResponse.json({ ok: true })
  }
  if (action === 'delete') {
    await c.from('institution_members').delete().eq('id', memberId)
    return NextResponse.json({ ok: true })
  }
  if (action === 'resend_invite') {
    const pr = await admin.from('profiles').select('email, full_name').eq('id', member!.user_id).maybeSingle()
    const p = (pr.data as unknown as { email: string; full_name: string } | null)
    if (!p) return NextResponse.json({ error: 'Perfil não encontrado' }, { status: 404 })
    try {
      const link = await admin.auth.admin.generateLink({ type: 'recovery', email: p.email })
      const actionLink = (link.data as unknown as { properties?: { action_link?: string } })?.properties?.action_link || ''
      let emailed = false
      if (smtpOk && smtp) {
        const html = brandedEmail(
          'Redefinir a tua palavra-passe',
          `<p>Olá ${p.full_name || ''},</p><p>Aqui está o link para definires a tua palavra-passe na Carsai Academy (${inst.name}):</p><p><a href="${actionLink}">Definir palavra-passe →</a></p>`,
          smtp, 'Carsai Academy',
        )
        const r = await sendMail({ to: p.email, subject: 'Carsai Academy — define a tua palavra-passe', html })
        emailed = r.ok
      }
      return NextResponse.json({ ok: true, setup_link: actionLink, emailed })
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'Falha ao gerar link' }, { status: 500 })
    }
  }
  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}
