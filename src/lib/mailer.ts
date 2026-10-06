// Carsai LMS — Mailer (SMTP) — envio de e-mails transaccionais e manuais
// Configuração: Admin → Configurações → Email (site_settings smtp_*) com fallback
// para variáveis de ambiente SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM_*.
// v2.7: templates nos 8 idiomas (preferência do utilizador em profiles.preferences.language)
//       + e-mail de recuperação de palavra-passe.
// Nunca lança: todas as funções engolem erros para não quebrar a operação principal.
import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { getAdminClient } from '@/lib/server-db'
import { discordFromDataEvent } from '@/lib/discord'
import { MAIL, mailFill, normalizeMailLang, type MailLang, type MailStrings } from '@/lib/mail-strings'

export interface SmtpConfig {
  host: string; port: number; user: string; pass: string
  secure: boolean; fromName: string; fromEmail: string
  supportEmail: string; contactEmail: string
}

export interface SettingsMap { [key: string]: unknown }

async function loadSettingsMap(): Promise<SettingsMap> {
  const client = getAdminClient()
  if (!client) return {}
  const { data } = await client.from('site_settings').select('key, value')
  const map: SettingsMap = {}
  for (const row of (data || []) as { key: string; value: unknown }[]) map[row.key] = row.value
  return map
}

export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  const s = await loadSettingsMap()
  const host = String(s.smtp_host || process.env.SMTP_HOST || '').trim()
  const user = String(s.smtp_user || process.env.SMTP_USER || '').trim()
  const pass = String(s.smtp_password || process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '').trim()
  if (!host || !user || !pass) return null
  const port = Number(s.smtp_port || process.env.SMTP_PORT || 587) || 587
  const secure = s.smtp_secure !== undefined ? s.smtp_secure === true || s.smtp_secure === 'true' : port === 465
  return {
    host, port, user, pass, secure,
    fromName: String(s.smtp_from_name || process.env.SMTP_FROM_NAME || s.site_name || 'Carsai LMS'),
    fromEmail: String(s.smtp_from_email || process.env.SMTP_FROM_EMAIL || user),
    supportEmail: String(s.support_email || 'carimosaidempinda@gmail.com'),
    contactEmail: String(s.contact_email || 'carsaimozambique@gmail.com'),
  }
}

export function isSmtpConfigured(cfg: SmtpConfig | null): boolean {
  return !!cfg && !!cfg.host && !!cfg.user && !!cfg.pass
}

let cachedTransporter: { key: string; t: Transporter } | null = null

function transporter(cfg: SmtpConfig): Transporter {
  const key = `${cfg.host}:${cfg.port}:${cfg.user}:${cfg.secure}`
  if (cachedTransporter?.key === key) return cachedTransporter.t
  const t = nodemailer.createTransport({
    host: cfg.host, port: cfg.port, secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass },
  })
  cachedTransporter = { key, t }
  return t
}

export interface MailResult { ok: boolean; error?: string; messageId?: string }

/** Envia um e-mail. `html` deve ser um documento completo (usar brandedEmail). */
export async function sendMail(opts: { to: string; subject: string; html: string; replyTo?: string }): Promise<MailResult> {
  const cfg = await getSmtpConfig()
  if (!isSmtpConfigured(cfg)) return { ok: false, error: 'SMTP_NOT_CONFIGURED' }
  try {
    const info = await transporter(cfg!).sendMail({
      from: `"${cfg!.fromName}" <${cfg!.fromEmail}>`,
      to: opts.to,
      replyTo: opts.replyTo || cfg!.supportEmail,
      subject: opts.subject,
      html: opts.html,
      text: opts.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    })
    return { ok: true, messageId: info.messageId }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'SMTP error' }
  }
}

/** E-mail em massa (mesmo HTML para N destinatários; envia em lotes paralelos). */
export async function sendBulkMail(to: string[], subject: string, html: string, replyTo?: string, batchSize = 5): Promise<{ sent: number; failed: number }> {
  let sent = 0, failed = 0
  for (let i = 0; i < to.length; i += batchSize) {
    const batch = to.slice(i, i + batchSize)
    const results = await Promise.all(batch.map((addr) => sendMail({ to: addr, subject, html, replyTo })))
    for (const r of results) { if (r.ok) sent++; else failed++ }
  }
  return { sent, failed }
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const DIRS: Partial<Record<MailLang, string>> = { ar: 'rtl' }

/** Template HTML com a marca Carsai (cabeçalho vermelho, corpo, rodapé com contactos) no idioma indicado. */
export function brandedEmail(title: string, bodyHtml: string, cfg: SmtpConfig, siteName = 'Carsai LMS', lang: MailLang = 'pt'): string {
  const m = MAIL[lang] || MAIL.pt
  const dir = DIRS[lang] || 'ltr'
  return `<!doctype html>
<html lang="${lang}" dir="${dir}"><body style="margin:0;padding:0;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;color:#1c1917;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f4;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
  <tr><td style="background:linear-gradient(135deg,#dc2626,#b91c1c);padding:28px 32px;">
    <div style="font-size:20px;font-weight:bold;color:#ffffff;">${escapeHtml(siteName)}</div>
    <div style="font-size:13px;color:#fecaca;margin-top:2px;">${escapeHtml(title)}</div>
  </td></tr>
  <tr><td style="padding:32px;font-size:15px;line-height:1.65;color:#292524;">${bodyHtml}</td></tr>
  <tr><td style="padding:20px 32px;background:#fafaf9;border-top:1px solid #e7e5e4;font-size:12px;color:#78716c;line-height:1.6;">
    ${escapeHtml(m.help)} <a href="mailto:${escapeHtml(cfg.supportEmail)}" style="color:#b91c1c;">${escapeHtml(cfg.supportEmail)}</a>
    &nbsp;·&nbsp; <a href="mailto:${escapeHtml(cfg.contactEmail)}" style="color:#b91c1c;">${escapeHtml(cfg.contactEmail)}</a><br/>
    © ${new Date().getFullYear()} ${escapeHtml(siteName)} — ${escapeHtml(m.auto)}
  </td></tr>
</table>
</td></tr></table>
</body></html>`
}

const fmtMoney = (amount: unknown, currency: unknown) => `${Number(amount || 0).toLocaleString('pt-PT')} ${String(currency || 'MZN')}`

export interface UserContact { email: string; name: string; lang: MailLang; role?: string }

/** E-mail, nome, idioma (preferences.language) e papel de um utilizador. */
async function getContactOfUser(client: { from: (t: string) => any }, userId: string): Promise<UserContact | null> {
  if (!userId) return null
  const { data } = await client.from('profiles').select('email, full_name, preferences, role').eq('id', userId).maybeSingle()
  if (!data) return null
  const row = data as Record<string, unknown>
  const email = String(row.email || '') || null
  if (!email) return null
  const prefs = (row.preferences && typeof row.preferences === 'object') ? row.preferences as Record<string, unknown> : {}
  return { email, name: String(row.full_name || ''), lang: normalizeMailLang(prefs.language), role: String(row.role || 'student') }
}

/** Idioma a partir do endereço de e-mail (procura o perfil; fallback pt). */
async function getLangByEmail(client: { from: (t: string) => any }, email: string): Promise<MailLang> {
  try {
    const { data } = await client.from('profiles').select('preferences').eq('email', email).limit(1).maybeSingle()
    const prefs = (data as Record<string, unknown> | null)?.preferences as Record<string, unknown> | undefined
    return normalizeMailLang(prefs?.language)
  } catch { return 'pt' }
}

async function getCourseTitle(client: { from: (t: string) => any }, courseId: unknown): Promise<string> {
  if (!courseId) return ''
  const { data } = await client.from('courses').select('title').eq('id', String(courseId)).maybeSingle()
  return data ? String((data as Record<string, unknown>).title || '') : ''
}

const p = (s: string) => `<p style="margin:0 0 14px 0;">${s}</p>`
const h2 = (s: string) => `<h2 style="margin:0 0 14px 0;font-size:18px;color:#b91c1c;">${s}</h2>`
const box = (s: string) => `<div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:8px;padding:14px 16px;margin:0 0 16px 0;">${s}</div>`
const btn = (href: string, label: string) => `<a href="${href}" style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;">${escapeHtml(label)}</a>`

/**
 * Notificações automáticas a partir de mutações na API genérica /api/data.
 * Chamada depois de INSERT/UPDATE bem-sucedido; nunca lança.
 * E-mails para a equipa de suporte/admin ficam em PT; para o utilizador no seu idioma.
 * v2.86: `extra.prev` traz a linha ANTES do update (transições de estado);
 *   notificações internas (painel) passaram a ser independentes do SMTP;
 *   novos eventos: mensagens, comentários, avaliações, inscrições (formador),
 *   cursos publicados/pendentes, publicações, trabalhos, quizzes, levantamentos.
 */
export async function notifyDataEvent(table: string, op: string, row: Record<string, unknown> | null, extra?: { prev?: Record<string, unknown> | null }): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    // v2.38: espelhar eventos no Discord — independente do SMTP (não bloqueia o e-mail)
    void discordFromDataEvent(table, op, row, extra).catch(() => {})
    // v2.86: notificações internas (sino do painel) — também independente do SMTP
    await internalNotifications(table, op, row, extra)
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const client = getAdminClient()
    if (!client) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const pt = MAIL.pt
    const prev = extra?.prev as Record<string, unknown> | null | undefined

    switch (`${table}:${op}`) {
      case 'payments:update': {
        const status = String(row.status || '')
        if (status !== 'approved' && status !== 'rejected') return
        const c = await getContactOfUser(client, String(row.user_id || ''))
        if (!c) return
        const course = await getCourseTitle(client, row.course_id)
        const m = MAIL[c.lang]
        const vars = { site, course, name: c.name }
        if (status === 'approved') {
          const html = brandedEmail(mailFill(m.pa_title, vars), `
            ${h2(m.pa_h2)}
            ${p(m.pa_body)}
            ${box(`<strong>${m.lbl_course}:</strong> ${escapeHtml(course || '—')}<br/><strong>${m.lbl_value}:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>${m.lbl_method}:</strong> ${escapeHtml(String(row.method || '—'))}`)}
            ${btn(`${base}/courses`, m.pa_cta)}
          `, cfg!, site, c.lang)
          await sendMail({ to: c.email, subject: mailFill(m.s_pay_ok, { site }), html })
        } else {
          const html = brandedEmail(mailFill(m.pr_title, vars), `
            ${h2(m.pr_h2)}
            ${p(m.pr_body)}
            ${box(`<strong>${m.lbl_value}:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>${m.lbl_ref}:</strong> ${escapeHtml(String(row.reference || '—'))}<br/><strong>${m.lbl_note}:</strong> ${escapeHtml(String(row.note || '—'))}`)}
            ${btn(`${base}/student/payments`, m.pr_cta)}
          `, cfg!, site, c.lang)
          await sendMail({ to: c.email, subject: mailFill(m.s_pay_no, { site }), html })
        }
        break
      }

      case 'certificates:insert': {
        const c = await getContactOfUser(client, String(row.user_id || ''))
        if (!c) return
        const course = await getCourseTitle(client, row.course_id)
        const serial = String(row.serial || '')
        const m = MAIL[c.lang]
        const html = brandedEmail(m.ce_title, `
          ${h2(m.ce_h2)}
          ${p(m.ce_body)}
          ${box(`<strong>${m.lbl_course}:</strong> ${escapeHtml(course || '—')}<br/><strong>${m.lbl_code}:</strong> <code>${escapeHtml(serial)}</code>`)}
          ${p(`${btn(`${base}/student/certificates`, m.ce_cta)}<br/><small>${mailFill(m.ce_verify, { url: `${base}/tools?verify=${encodeURIComponent(serial)}` })}</small>`)}
        `, cfg!, site, c.lang)
        await sendMail({ to: c.email, subject: mailFill(m.s_cert, { site }), html })
        break
      }

      case 'enrollments:insert': {
        if (String(row.status || 'active') === 'cancelled') return
        const c = await getContactOfUser(client, String(row.student_id || row.user_id || ''))
        if (!c) return
        const course = await getCourseTitle(client, row.course_id)
        if (!course) return
        const m = MAIL[c.lang]
        const html = brandedEmail(m.en_title, `
          ${h2(m.en_h2)}
          ${p(m.en_body)}
          ${box(`<strong>${m.lbl_course}:</strong> ${escapeHtml(course)}`)}
          ${btn(`${base}/student/dashboard`, m.en_cta)}
        `, cfg!, site, c.lang)
        await sendMail({ to: c.email, subject: mailFill(m.s_enroll, { site }), html })
        break
      }

      case 'tickets:insert': {
        const c = await getContactOfUser(client, String(row.user_id || ''))
        const subject = String(row.subject || '')
        if (c) {
          const m = MAIL[c.lang]
          const html = brandedEmail(m.ti_title, `
            ${h2(m.ti_h2)}
            ${p(m.ti_body)}
            ${box(`<strong>${m.lbl_subject}:</strong> ${escapeHtml(subject || '—')}<br/><strong>${m.lbl_priority}:</strong> ${escapeHtml(String(row.priority || 'normal'))}`)}
            ${btn(`${base}/student/support`, m.ti_cta)}
          `, cfg!, site, c.lang)
          await sendMail({ to: c.email, subject: mailFill(m.s_ticket, { site }), html })
        }
        // notifica a equipa de suporte (PT — idioma da equipa)
        const html2 = brandedEmail(pt.tr_title, `
          ${h2('Novo ticket')}
          ${box(`<strong>${pt.lbl_subject}:</strong> ${escapeHtml(subject || '—')}<br/><strong>Categoria:</strong> ${escapeHtml(String(row.category || '—'))}<br/><strong>${pt.lbl_priority}:</strong> ${escapeHtml(String(row.priority || '—'))}`)}
          ${p(`<a href="${base}/admin/tickets" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
        `, cfg!, site)
        await sendMail({ to: cfg!.supportEmail, subject: `[Suporte] Novo ticket: ${subject || site}`, html: html2 })
        break
      }

      case 'ticket_replies:insert': {
        if (row.is_admin !== true) return
        const { data: tk } = await client.from('tickets').select('user_id, subject').eq('id', String(row.ticket_id || '')).maybeSingle()
        if (!tk) return
        const t = tk as Record<string, unknown>
        const c = await getContactOfUser(client, String(t.user_id || ''))
        if (!c) return
        const m = MAIL[c.lang]
        const html = brandedEmail(m.tr_title, `
          ${h2(m.tr_h2)}
          ${p(mailFill(m.tr_subject, { subject: `<strong>${escapeHtml(String(t.subject || '—'))}</strong>` }))}
          ${box(String(row.body || '').slice(0, 600).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br/>'))}
          ${btn(`${base}/student/support`, m.tr_cta)}
        `, cfg!, site, c.lang)
        await sendMail({ to: c.email, subject: mailFill(m.s_reply, { site }), html })
        break
      }

      case 'donations:update': {
        const status = String(row.status || '')
        if (status !== 'confirmed' && status !== 'rejected') return
        const to = String(row.email || '')
        if (!to) return
        const lang = await getLangByEmail(client, to)
        const m = MAIL[lang]
        const confirmed = status === 'confirmed'
        const moneyBox = `${box(`<strong>${m.lbl_value}:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>${m.lbl_ref}:</strong> ${escapeHtml(String(row.reference || '—'))}`)}`
        const html = brandedEmail(confirmed ? m.dc_title : m.dr_title, confirmed ? `
          ${h2(m.dc_h2)}
          ${p(m.dc_body)}
          ${moneyBox}
        ` : `
          ${h2(m.dr_h2)}
          ${p(m.dr_body)}
          ${moneyBox}
        `, cfg!, site, lang)
        await sendMail({ to, subject: mailFill(confirmed ? m.s_don_ok : m.s_don_no, { site }), html })
        break
      }

      case 'partner_applications:insert': {
        // e-mail para a equipa (PT — gestão interna)
        const html = brandedEmail('Nova candidatura de parceria', `
          ${h2('Nova candidatura recebida')}
          ${box(`<strong>Organização:</strong> ${escapeHtml(String(row.org_name || '—'))}<br/><strong>Contacto:</strong> ${escapeHtml(String(row.contact_name || '—'))}<br/><strong>E-mail:</strong> ${escapeHtml(String(row.email || '—'))}<br/><strong>Telefone:</strong> ${escapeHtml(String(row.phone || '—'))}<br/><strong>Tipo:</strong> ${escapeHtml(String(row.kind || '—'))}<br/><strong>Mensagem:</strong> ${escapeHtml(String(row.message || '—')).slice(0, 400)}`)}
          ${p(`<a href="${base}/admin/partners" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
        `, cfg!, site)
        await sendMail({ to: cfg!.supportEmail, subject: `[Parcerias] Candidatura: ${String(row.org_name || site)}`, html })
        break
      }

      // ── v2.86: e-mails automáticos para acções importantes ────────────

      case 'messages:insert': {
        // destinatário = o OUTRO participante; e-mail com tecto (1 por conversa/10 min)
        const convId = String(row.conversation_id || '')
        const senderId = String(row.sender_id || '')
        if (!convId || !senderId) break
        const { data: cv } = await client.from('conversations').select('participant1, participant2').eq('id', convId).maybeSingle()
        const c = cv as Record<string, unknown> | null
        if (!c) break
        const recipId = String(c.participant1) === senderId ? String(c.participant2 || '') : String(c.participant1 || '')
        if (!recipId || recipId === senderId) break
        const rc = await getContactOfUser(client, recipId)
        if (!rc) break
        const sender = await getContactOfUser(client, senderId).catch(() => null)
        const bodyText = String(row.body || '').trim()
        const preview = (bodyText || `📎 ${String(row.attachment_name || 'anexo')}`).slice(0, 500)
        const area = rc.role === 'instructor' ? 'instructor' : rc.role === 'admin' ? 'admin' : 'student'
        const m = MAIL[rc.lang]
        const html = brandedEmail(mailFill(m.ms_title, { site }), `
          ${h2(m.ms_h2)}
          ${p(mailFill(m.ms_body, { name: escapeHtml(sender?.name || '—') }))}
          ${box(escapeHtml(preview).replace(/\n/g, '<br/>'))}
          ${btn(`${base}/${area}/messages?c=${convId}`, m.ms_cta)}
        `, cfg!, site, rc.lang)
        // fire-and-forget com tecto — o chat nunca espera pelo SMTP
        if (emailThrottle(`msg:${convId}:${recipId}`, 10 * 60_000)) {
          void sendMail({ to: rc.email, subject: mailFill(m.s_msg, { site }), html })
        }
        break
      }

      case 'comments:insert': {
        const { data: po } = await client.from('posts').select('id, title, slug, author_id').eq('id', String(row.post_id || '')).maybeSingle()
        const post = po as Record<string, unknown> | null
        if (!post) break
        const authorId = String(post.author_id || '')
        const commenterId = String(row.user_id || '')
        if (!authorId || authorId === commenterId) break
        const au = await getContactOfUser(client, authorId)
        if (!au) break
        const commenter = await getContactOfUser(client, commenterId).catch(() => null)
        const m = MAIL[au.lang]
        const html = brandedEmail(mailFill(m.cm_title, { site }), `
          ${h2(m.cm_h2)}
          ${p(mailFill(m.cm_body, { subject: escapeHtml(String(post.title || '—')) }))}
          ${box(`<strong>${escapeHtml(commenter?.name || '—')}:</strong> ${escapeHtml(String(row.body || '')).slice(0, 600).replace(/\n/g, '<br/>')}`)}
          ${btn(`${base}/post/${encodeURIComponent(String(post.slug || post.id))}`, m.cm_cta)}
        `, cfg!, site, au.lang)
        await sendMail({ to: au.email, subject: mailFill(m.s_cmt, { site }), html })
        break
      }

      case 'reviews:insert': {
        const { data: co } = await client.from('courses').select('title, slug, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
        const course = co as Record<string, unknown> | null
        if (!course) break
        const instrId = String(course.instructor_id || '')
        const reviewerId = String(row.user_id || '')
        if (!instrId || instrId === reviewerId) break
        const iu = await getContactOfUser(client, instrId)
        if (!iu) break
        const reviewer = await getContactOfUser(client, reviewerId).catch(() => null)
        const stars = '⭐'.repeat(Math.min(5, Math.max(1, Number(row.rating) || 1)))
        const m = MAIL[iu.lang]
        const html = brandedEmail(mailFill(m.rv_title, { site }), `
          ${h2(m.rv_h2)}
          ${p(mailFill(m.rv_body, { subject: escapeHtml(String(course.title || '—')) }))}
          ${box(`<strong>${stars}</strong> (${Number(row.rating) || 1}/5)<br/><strong>${escapeHtml(reviewer?.name || '—')}:</strong> ${escapeHtml(String(row.comment || '—')).slice(0, 600)}`)}
          ${btn(`${base}/instructor/reviews`, m.rv_cta)}
        `, cfg!, site, iu.lang)
        await sendMail({ to: iu.email, subject: mailFill(m.s_rev, { site }), html })
        break
      }

      case 'enrollments:insert': {
        // v2.86: além do e-mail do estudante (acima), o FORMADOR do curso fica a saber
        if (String(row.status || 'active') === 'cancelled') break
        const { data: co2 } = await client.from('courses').select('title, slug, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
        const course2 = co2 as Record<string, unknown> | null
        const instrId2 = String(course2?.instructor_id || '')
        const studentId = String(row.student_id || row.user_id || '')
        if (!instrId2 || instrId2 === studentId) break
        const iu2 = await getContactOfUser(client, instrId2)
        if (!iu2) break
        const sName = (await getContactOfUser(client, studentId).catch(() => null))?.name || '—'
        const m2 = MAIL[iu2.lang]
        const html2 = brandedEmail(mailFill(m2.et_title, { site }), `
          ${h2(m2.et_h2)}
          ${p(mailFill(m2.et_body, { name: escapeHtml(sName), subject: escapeHtml(String(course2?.title || '—')) }))}
          ${btn(`${base}/instructor/students`, m2.et_cta)}
        `, cfg!, site, iu2.lang)
        await sendMail({ to: iu2.email, subject: mailFill(m2.s_enr_t, { site }), html: html2 })
        break
      }

      case 'certificates:insert': {
        // v2.86: o formador também recebe (o aluno já recebe acima)
        const { data: co3 } = await client.from('courses').select('title, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
        const course3 = co3 as Record<string, unknown> | null
        const instrId3 = String(course3?.instructor_id || '')
        const stuId = String(row.user_id || '')
        if (!instrId3 || instrId3 === stuId) break
        const iu3 = await getContactOfUser(client, instrId3)
        if (!iu3) break
        const sName3 = (await getContactOfUser(client, stuId).catch(() => null))?.name || '—'
        const m3 = MAIL[iu3.lang]
        const html3 = brandedEmail(mailFill(m3.ct_title, { site }), `
          ${h2(m3.ct_h2)}
          ${p(mailFill(m3.ct_body, { name: escapeHtml(sName3), subject: escapeHtml(String(course3?.title || '—')), code: escapeHtml(String(row.serial || '—')) }))}
          ${btn(`${base}/instructor/students`, m3.ct_cta)}
        `, cfg!, site, iu3.lang)
        await sendMail({ to: iu3.email, subject: mailFill(m3.s_cert_t, { site }), html: html3 })
        break
      }

      case 'courses:insert':
      case 'courses:update': {
        const st = String(row.status || '')
        const wasPublished = table === 'courses:update' && prev && String(prev.status || '') === 'published'
        const instrId4 = String(row.instructor_id || '')
        if (st === 'published' && !wasPublished && instrId4) {
          const iu4 = await getContactOfUser(client, instrId4)
          if (iu4) {
            const m4 = MAIL[iu4.lang]
            const html4 = brandedEmail(mailFill(m4.pb_title, { site }), `
              ${h2(m4.pb_h2)}
              ${p(mailFill(m4.pb_body, { subject: escapeHtml(String(row.title || '—')) }))}
              ${btn(`${base}/course/${encodeURIComponent(String(row.slug || row.id || ''))}`, m4.pb_cta)}
            `, cfg!, site, iu4.lang)
            await sendMail({ to: iu4.email, subject: mailFill(m4.s_pub, { site }), html: html4 })
          }
        }
        if (st === 'pending') {
          // submetido para aprovação — a equipa decide (PT)
          const name4 = (await getContactOfUser(client, instrId4).catch(() => null))?.name || '—'
          const htmlT = brandedEmail('Novo curso para aprovação', `
            ${h2('Um formador submeteu um curso')}
            ${box(`<strong>Curso:</strong> ${escapeHtml(String(row.title || '—'))}<br/><strong>Formador:</strong> ${escapeHtml(name4)}`)}
            ${p(`<a href="${base}/admin/courses" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
          `, cfg!, site)
          await sendMail({ to: cfg!.supportEmail, subject: `[Cursos] Para aprovação: ${String(row.title || site)}`, html: htmlT })
        }
        break
      }

      case 'posts:insert':
      case 'posts:update': {
        const stp = String(row.status || '')
        const authorId5 = String(row.author_id || '')
        if (!authorId5) break
        if (table === 'posts:insert') {
          // rascunho de PARCEIRO → a equipa publica (PT)
          if (stp === 'draft') {
            const au5 = await getContactOfUser(client, authorId5)
            if (au5?.role === 'partner') {
              const htmlT2 = brandedEmail('Nova publicação de parceiro para revisão', `
                ${h2('Um parceiro submeteu um artigo')}
                ${box(`<strong>Título:</strong> ${escapeHtml(String(row.title || '—'))}<br/><strong>Parceiro:</strong> ${escapeHtml(au5.name || '—')}`)}
                ${p(`<a href="${base}/admin/blog" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
              `, cfg!, site)
              await sendMail({ to: cfg!.supportEmail, subject: `[Blog] Publicação pendente: ${String(row.title || site)}`, html: htmlT2 })
            }
          }
          break
        }
        // update: publicado AGORA → avisa o autor (se não foi ele próprio a publicar)
        const wasPub = prev && String(prev.status || '') === 'published'
        if (stp === 'published' && !wasPub) {
          const au6 = await getContactOfUser(client, authorId5)
          if (au6) {
            const m6 = MAIL[au6.lang]
            const html6 = brandedEmail(mailFill(m6.po_title, { site }), `
              ${h2(m6.po_h2)}
              ${p(mailFill(m6.po_body, { subject: escapeHtml(String(row.title || '—')) }))}
              ${btn(`${base}/post/${encodeURIComponent(String(row.slug || row.id || ''))}`, m6.po_cta)}
            `, cfg!, site, au6.lang)
            await sendMail({ to: au6.email, subject: mailFill(m6.s_pub2, { site }), html: html6 })
          }
        }
        break
      }

      case 'withdrawals:insert': {
        // equipa fica a saber do pedido (a notificação interna do formador já existe na rota)
        const nameW = (await getContactOfUser(client, String(row.user_id || '')).catch(() => null))?.name || '—'
        const htmlT3 = brandedEmail('Novo pedido de levantamento', `
          ${h2('Um formador pediu um saque')}
          ${box(`<strong>Formador:</strong> ${escapeHtml(nameW)}<br/><strong>Valor:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Método:</strong> ${escapeHtml(String(row.method_kind || '—'))}<br/><strong>Detalhes:</strong> ${escapeHtml(String(row.method_details || '—'))}`)}
          ${p(`<a href="${base}/admin/withdrawals" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
        `, cfg!, site)
        await sendMail({ to: cfg!.supportEmail, subject: `[Financeiro] Levantamento ${fmtMoney(row.amount, row.currency)} — ${nameW}`, html: htmlT3 })
        break
      }

      case 'withdrawals:update': {
        const stw = String(row.status || '')
        const prevSt = prev ? String(prev.status || 'pending') : 'pending'
        if (!['approved', 'paid', 'rejected'].includes(stw) || stw === prevSt) break
        const wu = await getContactOfUser(client, String(row.user_id || ''))
        if (!wu) break
        const mw = MAIL[wu.lang]
        const stLabel = stw === 'approved' ? mw.wd_st_approved : stw === 'paid' ? mw.wd_st_paid : mw.wd_st_rejected
        const htmlw = brandedEmail(mailFill(mw.wd_title, { site }), `
          ${h2(mw.wd_h2)}
          ${p(mw.wd_body)}
          ${box(`<strong>${mw.lbl_value}:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Estado:</strong> ${escapeHtml(stLabel)}${row.admin_note ? `<br/><strong>${mw.lbl_note}:</strong> ${escapeHtml(String(row.admin_note))}` : ''}`)}
          ${btn(`${base}/instructor/withdrawals`, mw.wd_cta)}
        `, cfg!, site, wu.lang)
        await sendMail({ to: wu.email, subject: mailFill(mw.s_wd, { site }), html: htmlw })
        break
      }

      case 'assignment_submissions:insert': {
        const { data: ag } = await client.from('assignments').select('title, course_id').eq('id', String(row.assignment_id || '')).maybeSingle()
        const asg = ag as Record<string, unknown> | null
        if (!asg) break
        const { data: co5 } = await client.from('courses').select('instructor_id').eq('id', String(asg.course_id || '')).maybeSingle()
        const instrId5 = String((co5 as Record<string, unknown> | null)?.instructor_id || '')
        const stuId5 = String(row.user_id || '')
        if (!instrId5 || instrId5 === stuId5) break
        const iu5 = await getContactOfUser(client, instrId5)
        if (!iu5) break
        const sName5 = (await getContactOfUser(client, stuId5).catch(() => null))?.name || '—'
        const m5 = MAIL[iu5.lang]
        const html5 = brandedEmail(mailFill(m5.as_title, { site }), `
          ${h2(m5.as_h2)}
          ${p(mailFill(m5.as_body, { name: escapeHtml(sName5), subject: escapeHtml(String(asg.title || '—')) }))}
          ${btn(`${base}/instructor/lessons?course=${String(asg.course_id || '')}`, m5.as_cta)}
        `, cfg!, site, iu5.lang)
        await sendMail({ to: iu5.email, subject: mailFill(m5.s_asg, { site }), html: html5 })
        break
      }

      case 'quiz_attempts:insert': {
        if (!['submitted', 'graded'].includes(String(row.status || ''))) break
        const { data: qzr } = await client.from('quizzes').select('title, course_id').eq('id', String(row.quiz_id || '')).maybeSingle()
        const qzRow = qzr as Record<string, unknown> | null
        if (!qzRow) break
        const { data: co6 } = await client.from('courses').select('instructor_id').eq('id', String(qzRow.course_id || '')).maybeSingle()
        const instrId6 = String((co6 as Record<string, unknown> | null)?.instructor_id || '')
        const stuId6 = String(row.user_id || '')
        if (!instrId6 || instrId6 === stuId6) break
        const iu6 = await getContactOfUser(client, instrId6)
        if (!iu6) break
        const sName6 = (await getContactOfUser(client, stuId6).catch(() => null))?.name || '—'
        const m6q = MAIL[iu6.lang]
        const score = Math.round(Number(row.score) || 0)
        const html6q = brandedEmail(mailFill(m6q.qz_title, { site }), `
          ${h2(m6q.qz_h2)}
          ${p(mailFill(m6q.qz_body, { name: escapeHtml(sName6), subject: escapeHtml(String(qzRow.title || '—')) }))}
          ${box(`<strong>Nota:</strong> ${score}%${row.feedback ? `<br/><strong>${m6q.lbl_note}:</strong> ${escapeHtml(String(row.feedback)).slice(0, 300)}` : ''}`)}
          ${btn(`${base}/instructor/lessons?course=${String(qzRow.course_id || '')}`, m6q.qz_cta)}
        `, cfg!, site, iu6.lang)
        await sendMail({ to: iu6.email, subject: mailFill(m6q.s_qz, { site }), html: html6q })
        break
      }

      case 'ad_reports:insert': {
        // equipa de moderação (PT) — o Discord já espelha
        const htmlT4 = brandedEmail('Nova denúncia de anúncio', `
          ${h2('Um anúncio foi denunciado')}
          ${box(`<strong>Anúncio:</strong> ${escapeHtml(String(row.ad_id || '—'))}<br/><strong>Motivo:</strong> ${escapeHtml(String(row.reason || '—'))}${row.note ? `<br/><strong>Nota:</strong> ${escapeHtml(String(row.note)).slice(0, 300)}` : ''}`)}
          ${p(`<a href="${base}/admin/ads" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
        `, cfg!, site)
        await sendMail({ to: cfg!.supportEmail, subject: '[Anúncios] Nova denúncia', html: htmlT4 })
        break
      }
    }
  } catch { /* e-mails nunca devem quebrar a operação principal */ }
}

// ── v2.86: tecto de e-mails de mensagens (1 por conversa/destinatário por janela) ──
const emailThrottleMap = new Map<string, number>()

function emailThrottle(key: string, windowMs: number): boolean {
  const now = Date.now()
  const last = emailThrottleMap.get(key) || 0
  if (now - last < windowMs) return false
  emailThrottleMap.set(key, now)
  // higiene: o mapa não cresce sem limite
  if (emailThrottleMap.size > 500) {
    for (const [k, t] of emailThrottleMap) if (now - t > 60 * 60_000) emailThrottleMap.delete(k)
  }
  return true
}

// ── v2.86: notificações internas (sino do painel) para as partes interessadas ──
// Independente do SMTP e do Discord. O actor nunca se notifica a si próprio.
async function internalNotifications(table: string, op: string, row: Record<string, unknown>, extra?: { prev?: Record<string, unknown> | null }): Promise<void> {
  try {
    const client = getAdminClient()
    if (!client) return
    const ins = (payload: Record<string, unknown>) =>
      client.from('notifications').insert({ type: 'info', created_at: new Date().toISOString(), ...payload } as never)
        .then(() => undefined, () => undefined)

    if (table === 'messages' && op === 'insert') {
      const convId = String(row.conversation_id || '')
      const senderId = String(row.sender_id || '')
      if (!convId || !senderId) return
      const { data: cv } = await client.from('conversations').select('participant1, participant2').eq('id', convId).maybeSingle()
      const c = cv as Record<string, unknown> | null
      if (!c) return
      const recipId = String(c.participant1) === senderId ? String(c.participant2 || '') : String(c.participant1 || '')
      if (!recipId || recipId === senderId) return
      const sender = await getContactOfUser(client, senderId).catch(() => null)
      const { data: rr } = await client.from('profiles').select('role').eq('id', recipId).maybeSingle()
      const area = String((rr as Record<string, unknown> | null)?.role || 'student') === 'instructor' ? 'instructor' : 'student'
      const preview = (String(row.body || '').trim() || `📎 ${String(row.attachment_name || 'anexo')}`).slice(0, 140)
      await ins({
        user_id: recipId, title: 'Nova mensagem',
        message: `${sender?.name || 'Alguém'}: ${preview}`,
        link: `${area}/messages?c=${convId}`, type: 'message', created_by: senderId,
      })
      return
    }

    if (table === 'comments' && op === 'insert') {
      const { data: po } = await client.from('posts').select('title, slug, author_id').eq('id', String(row.post_id || '')).maybeSingle()
      const post = po as Record<string, unknown> | null
      const authorId = String(post?.author_id || '')
      const commenterId = String(row.user_id || '')
      if (!post || !authorId || authorId === commenterId) return
      const commenter = await getContactOfUser(client, commenterId).catch(() => null)
      await ins({
        user_id: authorId, title: 'Novo comentário no teu artigo',
        message: `${commenter?.name || 'Alguém'} comentou “${String(post.title || '—').slice(0, 80)}”: ${String(row.body || '').slice(0, 140)}`,
        link: `/post/${encodeURIComponent(String(post.slug || row.post_id))}`, type: 'comment', created_by: commenterId,
      })
      return
    }

    if (table === 'reviews' && op === 'insert') {
      const { data: co } = await client.from('courses').select('title, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
      const course = co as Record<string, unknown> | null
      const instrId = String(course?.instructor_id || '')
      const reviewerId = String(row.user_id || '')
      if (!course || !instrId || instrId === reviewerId) return
      const stars = '⭐'.repeat(Math.min(5, Math.max(1, Number(row.rating) || 1)))
      await ins({
        user_id: instrId, title: `Nova avaliação ${stars} (${Number(row.rating) || 1}/5)`,
        message: `“${String(course.title || '—').slice(0, 80)}” recebeu uma avaliação nova${row.comment ? `: ${String(row.comment).slice(0, 120)}` : '.'}`,
        link: 'instructor/reviews', type: 'review', created_by: reviewerId,
      })
      return
    }

    if (table === 'enrollments' && op === 'insert' && String(row.status || 'active') !== 'cancelled') {
      const { data: co } = await client.from('courses').select('title, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
      const course = co as Record<string, unknown> | null
      const instrId = String(course?.instructor_id || '')
      const studentId = String(row.student_id || row.user_id || '')
      if (!course || !instrId || instrId === studentId) return
      const sName = (await getContactOfUser(client, studentId).catch(() => null))?.name || 'Um estudante'
      await ins({
        user_id: instrId, title: 'Novo aluno no teu curso',
        message: `${sName} inscreveu-se em “${String(course.title || '—').slice(0, 80)}”.`,
        link: 'instructor/students', type: 'success', created_by: studentId,
      })
      return
    }

    if (table === 'certificates' && op === 'insert') {
      const { data: co } = await client.from('courses').select('title, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
      const course = co as Record<string, unknown> | null
      const instrId = String(course?.instructor_id || '')
      const stuId = String(row.user_id || '')
      if (!course || !instrId || instrId === stuId) return
      const sName = (await getContactOfUser(client, stuId).catch(() => null))?.name || 'Um estudante'
      await ins({
        user_id: instrId, title: 'Curso concluído 🏅',
        message: `${sName} concluiu “${String(course.title || '—').slice(0, 80)}” e recebeu o certificado ${String(row.serial || '')}.`,
        link: 'instructor/students', type: 'success', created_by: stuId,
      })
      return
    }

    if (table === 'courses' && String(row.status) === 'published') {
      // v2.101 (dono): a aprovação de um curso é NOTÍCIA PÚBLICA — «curso X foi
      // adicionado e aprovado com sucesso» chega a TODOS os utilizadores (antes
      // era só para o formador). Guard: só na TRANSIÇÃO para published.
      const prev = extra?.prev as Record<string, unknown> | null | undefined
      if (prev && String(prev.status) === 'published') return
      const cTitle = String(row.title || '—').slice(0, 80)
      const pubMsg = `“${cTitle}” foi adicionado e aprovado com sucesso — já está disponível no catálogo.`
      const pubLink = `/course/${encodeURIComponent(String(row.slug || row.id || ''))}`
      // fan-out público (como o «Enviar a todos» do admin) — em lotes de 500
      try {
        const { data: users } = await client.from('profiles').select('id').limit(2000)
        const ids = ((users || []) as Record<string, unknown>[]).map((u) => String(u.id)).filter(Boolean)
        const now = new Date().toISOString()
        for (let i = 0; i < ids.length; i += 500) {
          await client.from('notifications').insert(
            ids.slice(i, i + 500).map((uid) => ({
              user_id: uid, title: 'Novo curso publicado 🎉', message: pubMsg, link: pubLink,
              type: 'success', created_at: now,
            })) as never,
          ).then(() => undefined, () => undefined)
        }
      } catch { /* notificação pública nunca bloqueia */ }
      return
    }

    if (table === 'posts' && op === 'update' && String(row.status) === 'published') {
      const authorId = String(row.author_id || '')
      if (!authorId) return
      await ins({
        user_id: authorId, title: 'Publicação publicada 📝',
        message: `O teu artigo “${String(row.title || '—').slice(0, 80)}” já está publicado no blog.`,
        link: `/post/${encodeURIComponent(String(row.slug || row.id || ''))}`, type: 'success',
      })
      return
    }

    if (table === 'assignment_submissions' && op === 'insert') {
      const { data: ag } = await client.from('assignments').select('title, course_id').eq('id', String(row.assignment_id || '')).maybeSingle()
      const asg = ag as Record<string, unknown> | null
      if (!asg) return
      const { data: co } = await client.from('courses').select('instructor_id').eq('id', String(asg.course_id || '')).maybeSingle()
      const instrId = String((co as Record<string, unknown> | null)?.instructor_id || '')
      const stuId = String(row.user_id || '')
      if (!instrId || instrId === stuId) return
      const sName = (await getContactOfUser(client, stuId).catch(() => null))?.name || 'Um estudante'
      await ins({
        user_id: instrId, title: 'Novo trabalho para avaliar',
        message: `${sName} submeteu “${String(asg.title || '—').slice(0, 80)}”.`,
        link: `instructor/lessons?course=${String(asg.course_id || '')}`, type: 'info', created_by: stuId,
      })
      return
    }

    if (table === 'quiz_attempts' && op === 'insert' && ['submitted', 'graded'].includes(String(row.status || ''))) {
      const { data: qzr } = await client.from('quizzes').select('title, course_id').eq('id', String(row.quiz_id || '')).maybeSingle()
      const qzRow = qzr as Record<string, unknown> | null
      if (!qzRow) return
      const { data: co } = await client.from('courses').select('instructor_id').eq('id', String(qzRow.course_id || '')).maybeSingle()
      const instrId = String((co as Record<string, unknown> | null)?.instructor_id || '')
      const stuId = String(row.user_id || '')
      if (!instrId || instrId === stuId) return
      const sName = (await getContactOfUser(client, stuId).catch(() => null))?.name || 'Um estudante'
      await ins({
        user_id: instrId, title: `Quiz concluído: ${Math.round(Number(row.score) || 0)}%`,
        message: `${sName} terminou “${String(qzRow.title || '—').slice(0, 80)}”.`,
        link: `instructor/lessons?course=${String(qzRow.course_id || '')}`, type: 'info', created_by: stuId,
      })
      return
    }
  } catch { /* notificações internas nunca bloqueiam */ }
}

/** E-mail de boas-vindas após registo (chamado do /api/auth). */
export async function sendWelcomeEmail(email: string, name: string, lang: MailLang = 'pt'): Promise<void> {
  try {
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const m: MailStrings = MAIL[lang] || MAIL.pt
    const vars = { name: name || '…', site }
    const html = brandedEmail(m.w_title, `
      ${h2(mailFill(m.w_hello, vars))}
      ${p(mailFill(m.w_body, vars))}
      ${box(`<strong>${m.w_steps}</strong><br/>1. ${m.w_step1}<br/>2. ${m.w_step2}<br/>3. ${m.w_step3}`)}
      ${p(btn(`${base}/courses`, m.w_cta))}
    `, cfg!, site, lang)
    await sendMail({ to: email, subject: mailFill(m.s_welcome, { site }), html })
  } catch { /* ignore */ }
}

/** E-mail de recuperação de palavra-passe (chamado do /api/auth action=forgot). */
export async function sendPasswordResetEmail(email: string, name: string, resetUrl: string, lang: MailLang = 'pt'): Promise<MailResult> {
  const cfg = await getSmtpConfig()
  if (!isSmtpConfigured(cfg)) return { ok: false, error: 'SMTP_NOT_CONFIGURED' }
  const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
  const m = MAIL[lang] || MAIL.pt
  const vars = { name: name || '…', site }
  const html = brandedEmail(m.rs_title, `
    ${h2(mailFill(m.rs_h2, vars))}
    ${p(m.rs_body)}
    ${p(btn(resetUrl, m.rs_btn))}
    ${p(`<small>${escapeHtml(resetUrl)}</small>`)}
    ${p(`<small>${m.rs_expiry}<br/>${m.rs_ignore}</small>`)}
  `, cfg!, site, lang)
  return sendMail({ to: email, subject: mailFill(m.s_reset, { site }), html })
}
