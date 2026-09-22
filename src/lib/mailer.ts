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

export interface UserContact { email: string; name: string; lang: MailLang }

/** E-mail, nome e idioma (preferences.language) de um utilizador. */
async function getContactOfUser(client: { from: (t: string) => any }, userId: string): Promise<UserContact | null> {
  if (!userId) return null
  const { data } = await client.from('profiles').select('email, full_name, preferences').eq('id', userId).maybeSingle()
  if (!data) return null
  const row = data as Record<string, unknown>
  const email = String(row.email || '') || null
  if (!email) return null
  const prefs = (row.preferences && typeof row.preferences === 'object') ? row.preferences as Record<string, unknown> : {}
  return { email, name: String(row.full_name || ''), lang: normalizeMailLang(prefs.language) }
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
 */
export async function notifyDataEvent(table: string, op: string, row: Record<string, unknown> | null): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    // v2.38: espelhar eventos no Discord — independente do SMTP (não bloqueia o e-mail)
    void discordFromDataEvent(table, op, row).catch(() => {})
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const client = getAdminClient()
    if (!client) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const pt = MAIL.pt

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
    }
  } catch { /* e-mails nunca devem quebrar a operação principal */ }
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
