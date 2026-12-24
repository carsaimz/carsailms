// Carsai Academy — Mailer (SMTP) — envio de e-mails transaccionais e manuais
// Configuração: Admin → Configurações → Email (site_settings smtp_*) com fallback
// para variáveis de ambiente SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM_*.
// v2.7: templates nos 8 idiomas (preferência do utilizador em profiles.preferences.language)
//       + e-mail de recuperação de palavra-passe.
// Nunca lança: todas as funções engolem erros para não quebrar a operação principal.
import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { normSiteName } from '@/lib/utils'
import { after } from 'next/server'
import { getAdminClient } from '@/lib/server-db'
import { sendPushAll } from '@/lib/push-send'
import { discordFromDataEvent } from '@/lib/discord'
import { MAIL, mailFill, normalizeMailLang, type MailLang, type MailStrings } from '@/lib/mail-strings'
// v2.145 (BD): textos dos e-mails complementares (×8 idiomas) — dúvidas,
// verificação, instituições, materiais, anúncios, parcerias, trilhas,
// distintivos, tickets resolvidos, mudanças de cargo/estado, conclusão
import { mbOf, roleI18n, type MbKey } from '@/lib/mail-basic'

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
  map.site_name = normSiteName(map.site_name)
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
    fromName: String(s.smtp_from_name || process.env.SMTP_FROM_NAME || s.site_name || 'Carsai Academy'),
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
export function brandedEmail(title: string, bodyHtml: string, cfg: SmtpConfig, siteName = 'Carsai Academy', lang: MailLang = 'pt'): string {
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

/** v2.159 (DP): contacto para e-mails de NOTIFICAÇÃO — quem desligou
 *  «E-mail de notificações» (preferences.email_off) fica de fora; os
 *  transaccionais puros (recuperar palavra-passe, boas-vindas) não passam
 *  aqui e continuam sempre. (AE v2.136 aplicado também ao envio brandido.) */
async function getNotifContact(client: { from: (t: string) => any }, userId: string): Promise<UserContact | null> {
  try {
    const c = await getContactOfUser(client, userId)
    if (!c) return null
    const { data } = await client.from('profiles').select('preferences').eq('id', userId).maybeSingle()
    const prefs = ((data as Record<string, unknown> | null)?.preferences && typeof (data as Record<string, unknown>).preferences === 'object')
      ? (data as Record<string, unknown>).preferences as Record<string, unknown> : {}
    if (Boolean(prefs.email_off)) return null
    return c
  } catch { return null }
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

/** v2.145 (BD): envio de UM e-mail de evento complementar (texto ×8 de
 *  mail-basic.ts) — corrige name/idioma do destinatário e nunca lança. */
async function sendMb(
  cfg: SmtpConfig, site: string, base: string,
  to: UserContact | { email: string; name?: string; lang?: MailLang },
  key: MbKey, vars: Record<string, string>, path: string,
): Promise<void> {
  try {
    const lang = normalizeMailLang((to as UserContact).lang)
    const m = mbOf(lang, key)
    const filled = (s: string) => mailFill(s, { ...vars, site })
    const html = brandedEmail(filled(m.t), `
      ${h2(filled(m.t))}
      ${p(filled(m.b))}
      ${btn(`${base}/${path.replace(/^\/+/, '')}`, m.c)}
    `, cfg, site, lang)
    await sendMail({ to: to.email, subject: filled(m.s), html })
  } catch { /* e-mail complementar nunca lança */ }
}

/**
 * Notificações automáticas a partir de mutações na API genérica /api/data.
 * Chamada depois de INSERT/UPDATE bem-sucedido; nunca lança.
 * E-mails para a equipa de suporte/admin ficam em PT; para o utilizador no seu idioma.
 * v2.86: `extra.prev` traz a linha ANTES do update (transições de estado);
 *   notificações internas (painel) passaram a ser independentes do SMTP;
 *   novos eventos: mensagens, comentários, avaliações, inscrições (formador),
 *   cursos publicados/pendentes, publicações, trabalhos, quizzes, levantamentos.
 */
export async function notifyDataEvent(table: string, op: string, row: Record<string, unknown> | null, extra?: { prev?: Record<string, unknown> | null; uid?: string | null }): Promise<void> {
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
    const site = String((await loadSettingsMap()).site_name || 'Carsai Academy')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const pt = MAIL.pt
    const prev = extra?.prev as Record<string, unknown> | null | undefined
    const uid = String(extra?.uid || '')

    switch (`${table}:${op}`) {
      case 'payments:update': {
        const status = String(row.status || '')
        if (status !== 'approved' && status !== 'rejected') return
        const c = await getNotifContact(client, String(row.user_id || ''))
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
        const c = await getNotifContact(client, String(row.user_id || ''))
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
        const c = await getNotifContact(client, String(row.student_id || row.user_id || ''))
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
        const c = await getNotifContact(client, String(row.user_id || ''))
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
        const c = await getNotifContact(client, String(t.user_id || ''))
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
        const rc = await getNotifContact(client, recipId)
        if (!rc) break
        const sender = await getNotifContact(client, senderId).catch(() => null)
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
        const au = await getNotifContact(client, authorId)
        if (!au) break
        const commenter = await getNotifContact(client, commenterId).catch(() => null)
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
        const iu = await getNotifContact(client, instrId)
        if (!iu) break
        const reviewer = await getNotifContact(client, reviewerId).catch(() => null)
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
        const iu2 = await getNotifContact(client, instrId2)
        if (!iu2) break
        const sName = (await getNotifContact(client, studentId).catch(() => null))?.name || '—'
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
        const iu3 = await getNotifContact(client, instrId3)
        if (!iu3) break
        const sName3 = (await getNotifContact(client, stuId).catch(() => null))?.name || '—'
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
          const iu4 = await getNotifContact(client, instrId4)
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
          const name4 = (await getNotifContact(client, instrId4).catch(() => null))?.name || '—'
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
            const au5 = await getNotifContact(client, authorId5)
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
          const au6 = await getNotifContact(client, authorId5)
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
        const nameW = (await getNotifContact(client, String(row.user_id || '')).catch(() => null))?.name || '—'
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
        const wu = await getNotifContact(client, String(row.user_id || ''))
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
        const iu5 = await getNotifContact(client, instrId5)
        if (!iu5) break
        const sName5 = (await getNotifContact(client, stuId5).catch(() => null))?.name || '—'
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
        const iu6 = await getNotifContact(client, instrId6)
        if (!iu6) break
        const sName6 = (await getNotifContact(client, stuId6).catch(() => null))?.name || '—'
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

      // ── v2.145 (BD): cobertura COMPLETA dos avisos automáticos ──────────
      // dúvida respondida → o estudante recebe a resposta no e-mail
      case 'lesson_qa:update': {
        if (!row.answer || prev?.answer) break
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        await sendMb(cfg!, site, base, c, 'qa_answered',
          { subject: escapeHtml(String(row.question || '—')).slice(0, 120) },
          `student/learn?course=${String(row.course_id || '')}&lesson=${String(row.lesson_id || '')}`)
        break
      }

      // v2.159 (DL): dúvida NOVA do aluno → o formador do curso recebe o aviso
      // (o sino já existia via qaNotifyInstructor na rota de dados; o e-mail faltava)
      case 'lesson_qa:insert': {
        const courseIdQ = String(row.course_id || '')
        const askerId = String(row.user_id || '')
        if (!courseIdQ || !row.question) break
        const { data: coQ } = await client.from('courses').select('instructor_id, title').eq('id', courseIdQ).maybeSingle()
        const instrIdQ = String((coQ as Record<string, unknown> | null)?.instructor_id || '')
        if (!instrIdQ || instrIdQ === askerId) break // o próprio formador não se avisa
        const iuQ = await getNotifContact(client, instrIdQ)
        if (!iuQ) break
        const asker = (await getNotifContact(client, askerId).catch(() => null))?.name || 'Um estudante'
        await sendMb(cfg!, site, base, iuQ, 'qa_new',
          { name: escapeHtml(asker), subject: escapeHtml(String((coQ as Record<string, unknown>).title || '—')) },
          `instructor/lessons?course=${courseIdQ}&lesson=${String(row.lesson_id || '')}`)
        break
      }

      // verificação de identidade (KYC) aprovada/recusada → formador
      case 'kyc_submissions:update': {
        const stK = String(row.status || '')
        if (!['approved', 'rejected'].includes(stK) || stK === String(prev?.status || '')) break
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        await sendMb(cfg!, site, base, c, stK === 'approved' ? 'kyc_ok' : 'kyc_no', {}, 'instructor/verification')
        break
      }

      // adesão à instituição aprovada/recusada → membro
      case 'institution_members:update': {
        const stI = String(row.status || '')
        if (!['active', 'rejected'].includes(stI) || stI === String(prev?.status || '')) break
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        const instN = await client.from('institutions').select('name').eq('id', String(row.institution_id || '')).maybeSingle()
        await sendMb(cfg!, site, base, c, stI === 'active' ? 'inst_ok' : 'inst_no',
          { subject: escapeHtml(String((instN.data as Record<string, unknown> | null)?.name || '—')) },
          stI === 'active' ? 'instructor/institution' : 'instructor/dashboard')
        break
      }

      // v2.159 (DN): pedido de adesão NOVO → o dono da instituição recebe o aviso
      // (o sino já existia; o e-mail brandido substitui o genérico do fan-out)
      case 'institution_members:insert': {
        const reqRole = String(row.member_role || '')
        const reqStatus = String(row.status || 'pending')
        const reqUser = String(row.user_id || '')
        if (reqRole === 'owner' || reqStatus !== 'pending' || !reqUser) break
        const { data: instReq } = await client.from('institutions').select('name, owner_id').eq('id', String(row.institution_id || '')).maybeSingle()
        const inst = instReq as Record<string, unknown> | null
        const ownerId = String(inst?.owner_id || '')
        if (!ownerId || ownerId === reqUser) break
        const oc = await getNotifContact(client, ownerId)
        if (!oc) break
        const cand = (await getNotifContact(client, reqUser).catch(() => null))?.name || 'Um formador'
        await sendMb(cfg!, site, base, oc, 'inst_req',
          { name: escapeHtml(cand), subject: escapeHtml(String(inst?.name || '—')) },
          'organisation/members')
        break
      }

      // v2.159 (DM): trabalho AVALIADO → o aluno recebe a nota por e-mail
      // (brandido com a nota e o link — substitui o genérico do fan-out)
      case 'assignment_submissions:update': {
        const graded = String(row.status || '') === 'graded' || row.grade != null
        const wasGraded = String(prev?.status || '') === 'graded' || prev?.grade != null
        if (!graded || wasGraded) break
        const stuIdG = String(row.user_id || '')
        if (!stuIdG) break
        const cG = await getNotifContact(client, stuIdG)
        if (!cG) break
        const { data: agG } = await client.from('assignments').select('title').eq('id', String(row.assignment_id || '')).maybeSingle()
        const grade = row.grade != null ? `${Number(row.grade)}` : String(row.status || '—')
        await sendMb(cfg!, site, base, cG, 'as_graded',
          { subject: escapeHtml(String((agG as Record<string, unknown> | null)?.title || 'O teu trabalho')), grade: escapeHtml(grade) },
          'student/assignments')
        break
      }

      // material do vendedor aprovado/recusado
      case 'materials:update': {
        const stM = String(row.status || '')
        if (!['approved', 'rejected'].includes(stM) || stM === String(prev?.status || '')) break
        const c = await getNotifContact(client, String(row.seller_id || ''))
        if (!c) break
        await sendMb(cfg!, site, base, c, stM === 'approved' ? 'material_ok' : 'material_no',
          { subject: escapeHtml(String(row.title || '—')) }, 'instructor/materials')
        break
      }

      // compra de material: cabeça ao vendedor aprovar; depois o comprador recebe
      case 'material_purchases:insert': {
        const { data: mt } = await client.from('materials').select('title, seller_id').eq('id', String(row.material_id || '')).maybeSingle()
        const sellerId = String((mt as Record<string, unknown> | null)?.seller_id || '')
        const buyerId = String(row.buyer_id || '')
        if (!sellerId || sellerId === buyerId) break
        const sc = await getNotifContact(client, sellerId)
        if (!sc) break
        await sendMb(cfg!, site, base, sc, 'mat_sale',
          { subject: escapeHtml(String((mt as Record<string, unknown> | null)?.title || '—')) }, 'instructor/materials')
        break
      }
      case 'material_purchases:update': {
        if (String(row.status || '') !== 'approved' || String(prev?.status || '') === 'approved') break
        const c = await getNotifContact(client, String(row.buyer_id || ''))
        if (!c) break
        const { data: mt2 } = await client.from('materials').select('title').eq('id', String(row.material_id || '')).maybeSingle()
        await sendMb(cfg!, site, base, c, 'mat_ready',
          { subject: escapeHtml(String((mt2 as Record<string, unknown> | null)?.title || '—')) }, 'student/materials')
        break
      }

      // anúncio do parceiro aprovado/recusado
      case 'ads:update': {
        const stA = String(row.status || '')
        if (!['approved', 'rejected'].includes(stA) || stA === String(prev?.status || '')) break
        const c = await getNotifContact(client, String(row.created_by || ''))
        if (!c) break
        await sendMb(cfg!, site, base, c, stA === 'approved' ? 'ad_ok' : 'ad_no',
          { subject: escapeHtml(String(row.name || '—')) }, 'partner/ads')
        break
      }

      // conta de parceiro activada
      case 'partners:update': {
        const stP = String(row.status || '')
        if (!['approved', 'active'].includes(stP) || String(prev?.status || '') === stP) break
        const puid = String(row.user_id || '')
        if (!puid) break
        const c = await getNotifContact(client, puid)
        if (!c) break
        await sendMb(cfg!, site, base, c, 'partner_on', { subject: escapeHtml(String(row.name || '—')) }, 'partner/dashboard')
        break
      }

      // v2.150 (BP): EQUIPA DO PROJECTO — conta ASSOCIADA ao membro (como os
      // parceiros): e-mail «fazes parte da equipa» no idioma da conta, com o
      // CARGO específico (role_title); dispara no insert e quando a associação
      // MUDA no update (conta diferente ou saída→entrada)
      case 'team_members:insert':
      case 'team_members:update': {
        const tmUid = String(row.user_id || '')
        if (!tmUid) break
        if (op === 'update' && String(prev?.user_id || '') === tmUid) break // associação inalterada
        const c = await getNotifContact(client, tmUid)
        if (!c) break
        await sendMb(cfg!, site, base, c, 'team_now', { subject: escapeHtml(String(row.role_title || '—')) }, 'about')
        break
      }

      // trilha — inscrição confirmada
      case 'learning_path_enrollments:insert': {
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        const { data: pt } = await client.from('learning_paths').select('title').eq('id', String(row.path_id || '')).maybeSingle()
        await sendMb(cfg!, site, base, c, 'path_ok',
          { subject: escapeHtml(String((pt as Record<string, unknown> | null)?.title || '—')) }, 'student/paths')
        break
      }

      // distintivo desbloqueado (concessão manual ou automática)
      case 'user_badges:insert': {
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        const { data: bg } = await client.from('badges').select('name').eq('id', String(row.badge_id || '')).maybeSingle()
        await sendMb(cfg!, site, base, c, 'badge',
          { subject: escapeHtml(String((bg as Record<string, unknown> | null)?.name || '—')) }, 'student/achievements')
        break
      }

      // pedido de suporte RESOLVIDO/FECHADO → o autor fica a saber
      case 'tickets:update': {
        const stT = String(row.status || '')
        if (!['resolved', 'closed'].includes(stT) || stT === String(prev?.status || '')) break
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        await sendMb(cfg!, site, base, c, 'ticket_done',
          { subject: escapeHtml(String(row.subject || '—')) }, 'student/support')
        break
      }

      // resposta de UTILIZADOR ao ticket → a equipa de suporte recebe o conteúdo
      // (o formulário de contacto público entra aqui — o corpo da mensagem
      // passa a chegar à equipa, antes perdia-se)
      case 'ticket_replies:insert': {
        if (row.is_admin === true) break
        const { data: tk2 } = await client.from('tickets').select('id, subject, user_id, category').eq('id', String(row.ticket_id || '')).maybeSingle()
        const tk = tk2 as Record<string, unknown> | null
        if (!tk) break
        const author = row.user_id ? (await getNotifContact(client, String(row.user_id)).catch(() => null))?.name : 'Visitante (formulário de contacto)'
        const htmlR = brandedEmail('Nova resposta no suporte', `
          ${h2('Um utilizador respondeu ao pedido')}
          ${box(`<strong>Assunto:</strong> ${escapeHtml(String(tk.subject || '—'))}<br/><strong>Categoria:</strong> ${escapeHtml(String(tk.category || '—'))}<br/><strong>Autor:</strong> ${escapeHtml(author || '—')}<br/><br/>${escapeHtml(String(row.body || '')).slice(0, 600).replace(/\n/g, '<br/>')}`)}
          ${p(`<a href="${base}/admin/tickets" style="color:#b91c1c;">Abrir no painel admin →</a>`)}
        `, cfg!, site)
        await sendMail({ to: cfg!.supportEmail, subject: `[Suporte] Resposta: ${String(tk.subject || site).slice(0, 60)}`, html: htmlR })
        break
      }

      // conta CRIADA pelo admin → e-mail de boas-vindas (a auto-inscrição já tem o seu)
      case 'profiles:insert': {
        const emailNew = String(row.email || '').trim()
        if (!emailNew) break
        const prefs = (row.preferences && typeof row.preferences === 'object') ? row.preferences as Record<string, unknown> : {}
        void sendWelcomeEmail(emailNew, String(row.full_name || ''), normalizeMailLang(prefs.language))
        break
      }

      // conta do UTILIZADOR alterada pelo admin: cargo novo, suspensão, reactivação
      case 'profiles:update': {
        const target = String(row.id || '')
        if (!target || target === uid) break // o actor nunca recebe o próprio aviso
        const c = await getNotifContact(client, target)
        if (!c) break
        const roleA = String(row.role || '')
        const roleP = String(prev?.role || '')
        const stA = String(row.status || '')
        const stP = String(prev?.status || '')
        if (roleA && roleP && roleA !== roleP) {
          const roleLabel = roleI18n(c.lang, roleA)
          await sendMb(cfg!, site, base, c, 'role_now', { role: escapeHtml(roleLabel) }, `${roleA === 'student' ? 'student' : roleA === 'instructor' ? 'instructor' : roleA === 'organisation' ? 'organisation' : roleA === 'partner' ? 'partner' : 'admin'}/dashboard`)
          break
        }
        if (stA === 'suspended' && stP !== 'suspended') {
          await sendMb(cfg!, site, base, c, 'status_suspended', {}, 'student/support')
          break
        }
        if (stA === 'active' && stP === 'suspended') {
          await sendMb(cfg!, site, base, c, 'status_active', {}, 'home')
        }
        break
      }

      // inscrição CONCLUÍDA (todas as aulas) — o certificado pode exigir taxa;
      // o parabéns chega de qualquer forma
      case 'enrollments:update': {
        if (row.is_completed !== true || prev?.is_completed === true) break
        const c = await getNotifContact(client, String(row.student_id || row.user_id || ''))
        if (!c) break
        const course = await getCourseTitle(client, row.course_id)
        if (!course) break
        await sendMb(cfg!, site, base, c, 'course_done', { subject: escapeHtml(course) }, 'student/certificates')
        break
      }

      // v2.161 (DY): AULA AO VIVO AGENDADA → e-mail para TODOS os inscritos do
      // curso, no idioma de cada um. Dispara no INSERT de uma aula live com data
      // futura e no UPDATE que MUDA a data (re-agendamento); re-gravações com a
      // mesma data nunca re-enviam. Respeita o «E-mail de notificações» via
      // getNotifContact; silencioso sem SMTP; tecto de 300 destinatários.
      case 'lessons:insert':
      case 'lessons:update': {
        const lType = String(row.lesson_type || '')
        if (lType !== 'live') break
        const schedStr = String(row.scheduled_at || '')
        const schedMs = schedStr ? new Date(schedStr).getTime() : 0
        if (!schedMs || schedMs <= Date.now()) break
        if (op === 'update' && String(prev?.scheduled_at || '') === schedStr) break
        const courseIdL = String(row.course_id || '')
        const { data: coL } = await client.from('courses').select('title, status').eq('id', courseIdL).maybeSingle()
        const courseL = coL as Record<string, unknown> | null
        if (!courseL || String(courseL.status || '') !== 'published') break
        const whenL = fmtDateTimeMail(schedStr)
        const enrs = await client.from('enrollments').select('student_id').eq('course_id', courseIdL).limit(1000)
        const ids = [...new Set((((enrs.data || []) as { student_id: string }[]).map((x) => String(x.student_id))))]
        for (const sid of ids.slice(0, 300)) {
          const c = await getNotifContact(client, sid).catch(() => null)
          if (!c) continue
          await sendMb(cfg!, site, base, c, 'live_soon', { subject: escapeHtml(String(courseL.title || '—')), title: escapeHtml(String(row.title || '—')), when: whenL }, 'student/live')
        }
        break
      }

      // v2.161 (DY): CERTIFICADO DE TRILHA emitido → e-mail brandido ao
      // estudante (o de CURSO já existia desde a v2.7); mesmo tratamento
      case 'path_certificates:insert': {
        const c = await getNotifContact(client, String(row.user_id || ''))
        if (!c) break
        const { data: pl } = await client.from('learning_paths').select('title').eq('id', String(row.path_id || '')).maybeSingle()
        const pathTitle = String((pl as Record<string, unknown> | null)?.title || '—')
        await sendMb(cfg!, site, base, c, 'path_cert', { subject: escapeHtml(pathTitle), code: escapeHtml(String(row.serial || '—')) }, 'student/certificates')
        break
      }
    }
  } catch { /* e-mails nunca devem quebrar a operação principal */ }
}

/** v2.161 (DY): data/hora legível dos e-mails (dd/mm/aaaa às HH:mm, sempre no
 *  formato LTR neutro — os relógios não se traduzem bem por template). */
function fmtDateTimeMail(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return String(iso)
  const p2 = (n: number) => String(n).padStart(2, '0')
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`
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

// ── v2.134: entrega MULTICANAL das notificações internas (in-app + push + e-mail) ──
// Regra: «notificações importantes devem ser enviadas in-app, push e email
// simultaneamente». O sino (in-app) continua na hora; push e e-mail correm em
// SEGUNDO PLANO (after()) para nunca atrasar a resposta do pedido — se after()
// não estiver disponível (sem contexto de request), corre logo.
// O e-mail reserva-se para o que é transaccional/milestone; eventos de ALTA
// frequência (comentários, avaliações, quizzes, distintivos, submissões)
// ficam só com in-app + push — evita caixas de entrada inundadas.
const NOTIF_EMAIL_SKIP = new Set(['comments', 'reviews', 'quiz_attempts', 'user_badges'])
// v2.159 (DO — FIM DOS E-MAILS DUPLICADOS): todas as tabelas que já têm e-mail
// brandido próprio no notifyDataEvent passam a NÃO receber também o genérico
// do fan-out — antes o mesmo evento chegava 2× à mesma pessoa (ex.: inscrição
// confirmada = e-mail brandido + cópia genérica do sino). O sino e o push
// continuam como estavam; só a cópia por e-mail é que passa a ser UMA.
const NOTIF_BRANDED = new Set([
  'enrollments', 'certificates', 'messages', 'withdrawals',
  'assignment_submissions', 'lesson_qa', 'kyc_submissions',
  'institution_members', 'materials', 'material_purchases',
  'ads', 'partners', 'team_members', 'learning_path_enrollments',
])
const NOTIF_EMAIL_CAP = 60 // máx. e-mails por evento (fan-outs grandes chegam por push + in-app)
const NOTIF_PUSH_CAP = 500 // máx. destinatários de push por evento (igual ao envio manual do admin)

/** E-mail ligado/desligado por evento — alta frequência fica só com in-app + push;
 *  «trabalho avaliado» (milestone do aluno) tem e-mail brandido próprio (v2.159).
 *  v2.159 (DO): tabelas com e-mail brandido próprio ficam SEM o genérico. */
function emailOn(tbl: string, o: string): boolean {
  if (NOTIF_BRANDED.has(tbl)) return false
  return !NOTIF_EMAIL_SKIP.has(tbl)
}

type NotifDb = { from: (t: string) => any }

/** E-mails + nomes dos destinatários numa só query (sem N consultas).
 *  v2.136 (AE — roadmap): quem desligou «E-mail de notificações» nas
 *  Configurações (preferences.email_off) fica fora dos fan-outs de
 *  notificação — e-mails transaccionais (recuperar palavra-passe,
 *  boas-vindas) continuam sempre. */
async function emailsOfUsers(client: NotifDb, ids: string[]): Promise<UserContact[]> {
  if (!ids.length) return []
  try {
    const { data } = await client.from('profiles').select('email, full_name, preferences').in('id', ids).limit(NOTIF_EMAIL_CAP + 10)
    const out: UserContact[] = []
    for (const row of (data || []) as Record<string, unknown>[]) {
      const email = String(row.email || '').trim()
      if (!email) continue
      const prefs = (row.preferences && typeof row.preferences === 'object') ? row.preferences as Record<string, unknown> : {}
      if (Boolean(prefs.email_off)) continue // preferência do utilizador (AE)
      out.push({ email, name: String(row.full_name || ''), lang: normalizeMailLang(prefs.language) })
    }
    return out
  } catch { return [] }
}

/** E-mail brandido no idioma de cada destinatário (agrupa por idioma). */
async function emailFanOut(client: NotifDb, note: { title: string; message: string; link?: string | null }, recipients: UserContact[]): Promise<void> {
  if (!recipients.length) return
  const cfg = await getSmtpConfig()
  if (!isSmtpConfigured(cfg)) return
  const st = await loadSettingsMap()
  if (st.notifications_email_enabled === 'false') return // interruptor global (igual ao envio manual do admin)
  const site = String(st.site_name || 'Carsai Academy')
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const byLang = new Map<MailLang, UserContact[]>()
  for (const r of recipients) {
    const l = r.lang
    if (!byLang.has(l)) byLang.set(l, [])
    byLang.get(l)!.push(r)
  }
  for (const [lang, list] of byLang) {
    const m = MAIL[lang] || MAIL.pt
    const esc = note.message.replace(/</g, '&lt;')
    const url = note.link ? (note.link.startsWith('http') ? note.link : `${base}/#/${String(note.link).replace(/^\/+/, '')}`) : ''
    const html = brandedEmail(note.title,
      `${p(`${m.hi}, <strong>${escapeHtml(list[0].name || '')}</strong>`)}` +
      box(esc) +
      (url ? btn(url, m.open) : ''),
      cfg!, site, lang)
    for (const r of list.slice(0, NOTIF_EMAIL_CAP)) {
      await sendMail({ to: r.email, subject: `${note.title} — ${site}`, html }).catch(() => undefined)
    }
  }
}

/** Push + e-mail da notificação em segundo plano — nunca bloqueia nem lança. */
function queueMulti(client: NotifDb, userIds: string[], note: { title: string; message: string; link?: string | null }, email: boolean): void {
  if (!userIds.length) return
  const run = async () => {
    try {
      await sendPushAll(client as Parameters<typeof sendPushAll>[0], userIds.slice(0, NOTIF_PUSH_CAP), note.title, note.message, note.link || '')
    } catch { /* push nunca bloqueia */ }
    if (email) {
      try {
        await emailFanOut(client, note, await emailsOfUsers(client, userIds.slice(0, NOTIF_EMAIL_CAP)))
      } catch { /* e-mail nunca bloqueia */ }
    }
  }
  try {
    after(() => run())
  } catch {
    void run().catch(() => undefined) // sem contexto de request (caso raro) — corre já
  }
}

// ── v2.86: notificações internas (sino do painel) para as partes interessadas ──
// Independente do SMTP e do Discord. O actor nunca se notifica a si próprio.
// v2.108: throttle por curso para o fan-out «nova aula publicada» (a importação
// de sílabas insere muitas aulas seguidas — só 1 fan-out por curso a cada 10 min).
const internalNotificationsLessonAt = new Map<string, number>()
// v2.133: throttle por curso para o fan-out «curso actualizado» (gravações
// repetidas do mesmo curso em pouco tempo não geram vários avisos).
const internalNotificationsCourseUpdatedAt = new Map<string, number>()

async function internalNotifications(table: string, op: string, row: Record<string, unknown>, extra?: { prev?: Record<string, unknown> | null }): Promise<void> {
  try {
    const client = getAdminClient()
    if (!client) return
    const ins = (payload: Record<string, unknown>) =>
      client.from('notifications').insert({ type: 'info', created_at: new Date().toISOString(), ...payload } as never)
        .then(() => {
          // v2.134: entrega multicanal — push (+ e-mail nos eventos importantes)
          // simultaneamente com o sino; em segundo plano, nunca bloqueia
          const uid = String(payload.user_id || '')
          if (uid) queueMulti(client, [uid], { title: String(payload.title || ''), message: String(payload.message || ''), link: (payload.link as string) || null }, emailOn(table, op))
          return undefined
        }, () => undefined)
    // v2.108 (regra: «adicione mais notificações — instituições, docência,
    // parcerias, patrocínios, aprendizado, etc.»): fan-out em lotes de 500 +
    // lista de admins — reutilizados pelos novos eventos abaixo.
    const fanOut = async (ids: (string | null | undefined)[], payload: Record<string, unknown>, exclude?: string) => {
      const list = [...new Set(ids.map((x) => String(x || '')).filter(Boolean))].filter((x) => x !== exclude)
      const now = new Date().toISOString()
      for (let i = 0; i < list.length; i += 500) {
        await client.from('notifications').insert(
          list.slice(i, i + 500).map((uid2) => ({ user_id: uid2, type: 'info', created_at: now, ...payload })),
        ).then(() => undefined, () => undefined)
      }
      // v2.134: push + e-mail para os destinatários do fan-out (multicanal)
      queueMulti(client, list, { title: String(payload.title || ''), message: String(payload.message || ''), link: (payload.link as string) || null }, emailOn(table, op))
    }
    const adminsOf = async (): Promise<string[]> => {
      try {
        const { data } = await client.from('profiles').select('id').eq('role', 'admin').limit(50)
        return ((data || []) as Record<string, unknown>[]).map((u) => String(u.id)).filter(Boolean)
      } catch { return [] }
    }
    // throttle de aulas publicadas — importação de sílabas NÃO gera 30 fan-outs
    const lessonNotifyAt = internalNotificationsLessonAt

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
      if (course && instrId && instrId !== studentId) {
        const sName = (await getContactOfUser(client, studentId).catch(() => null))?.name || 'Um estudante'
        await ins({
          user_id: instrId, title: 'Novo aluno no teu curso',
          message: `${sName} inscreveu-se em “${String(course.title || '—').slice(0, 80)}”.`,
          link: 'instructor/students', type: 'success', created_by: studentId,
        })
      }
      // v2.108 (aprendizado): RECIBO para o próprio aluno — confirma a inscrição
      if (course && studentId) {
        await ins({
          user_id: studentId, title: 'Inscrição confirmada 🎓',
          message: `Já tens acesso a “${String(course.title || '—').slice(0, 80)}” — bom estudo!`,
          link: 'student/dashboard', type: 'success', created_by: instrId || undefined,
        })
      }
      return
    }

    if (table === 'certificates' && op === 'insert') {
      const { data: co } = await client.from('courses').select('title, instructor_id').eq('id', String(row.course_id || '')).maybeSingle()
      const course = co as Record<string, unknown> | null
      const instrId = String(course?.instructor_id || '')
      const stuId = String(row.user_id || '')
      if (course && instrId && instrId !== stuId) {
        const sName = (await getContactOfUser(client, stuId).catch(() => null))?.name || 'Um estudante'
        await ins({
          user_id: instrId, title: 'Curso concluído 🏅',
          message: `${sName} concluiu “${String(course.title || '—').slice(0, 80)}” e recebeu o certificado ${String(row.serial || '')}.`,
          link: 'instructor/students', type: 'success', created_by: stuId,
        })
      }
      // v2.108 (aprendizado): recibo para o ALUNO — o certificado já está pronto
      if (stuId) {
        await ins({
          user_id: stuId, title: 'O teu certificado está pronto 🏅',
          message: `Concluíste “${String(course?.title || '—').slice(0, 80)}” — descarrega e partilha o certificado ${String(row.serial || '')}.`,
          link: 'student/certificates', type: 'success',
        })
      }
      return
    }

    // v2.133: edição de curso JÁ publicado — não volta a pendente; apenas avisa
    // a administração e os estudantes matriculados que o curso foi actualizado
    // (a transição pendente→publicada segue o anúncio público abaixo)
    if (table === 'courses' && op === 'update' && String(row.status) === 'published') {
      const prevC = extra?.prev as Record<string, unknown> | null | undefined
      if (prevC && String(prevC.status) === 'published') {
        const cidU = String(row.id || '')
        if (cidU) {
          const nowU = Date.now()
          if (!((internalNotificationsCourseUpdatedAt.get(cidU) || 0) > nowU - 10 * 60_000)) {
            internalNotificationsCourseUpdatedAt.set(cidU, nowU)
            if (internalNotificationsCourseUpdatedAt.size > 200) {
              for (const [k, t3] of internalNotificationsCourseUpdatedAt) if (t3 < nowU - 60 * 60_000) internalNotificationsCourseUpdatedAt.delete(k)
            }
            const { data: enrsU } = await client.from('enrollments').select('student_id').eq('course_id', cidU).limit(1000)
            const stuIds = ((enrsU || []) as Record<string, unknown>[]).map((e) => String(e.student_id || ''))
            const admIds = await adminsOf()
            await fanOut([...stuIds, ...admIds], {
              title: 'Curso actualizado 🔄',
              message: `“${String(row.title || '—').slice(0, 80)}” foi actualizado — abre o curso para ver as novidades.`,
              link: `student/learn?course=${cidU}`, type: 'info',
            }, String(row.instructor_id || ''))
          }
          return
        }
      }
    }

    if (table === 'courses' && String(row.status) === 'published') {
      // v2.101 (regra): a aprovação de um curso é NOTÍCIA PÚBLICA — «curso X foi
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
        // v2.134: multicanal — push (até 500) + e-mail (primeiros 60, em segundo
        // plano) para TODOS os utilizadores na aprovação de um curso
        queueMulti(client, ids, { title: 'Novo curso publicado 🎉', message: pubMsg, link: pubLink }, true)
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
      if (instrId && instrId !== stuId) {
        const sName = (await getContactOfUser(client, stuId).catch(() => null))?.name || 'Um estudante'
        await ins({
          user_id: instrId, title: `Quiz concluído: ${Math.round(Number(row.score) || 0)}%`,
          message: `${sName} terminou “${String(qzRow.title || '—').slice(0, 80)}”.`,
          link: `instructor/lessons?course=${String(qzRow.course_id || '')}`, type: 'info', created_by: stuId,
        })
      }
      return
    }

    // ═══ v2.108 (regra: «adicione mais notificações — para acções de instituições,
    // docência, parcerias, patrocínios, aprendizado, etc.») ═══

    // ── DOCÊNCIA: pagamento aprovado → recibo para o aluno ──
    if (table === 'payments' && op === 'update' && String(row.status || '') === 'approved') {
      const stuId = String(row.user_id || '')
      if (stuId) {
        const course = row.course_id ? await getCourseTitle(client, row.course_id).catch(() => null) : null
        await ins({
          user_id: stuId, title: 'Pagamento aprovado ✅',
          message: course
            ? `O pagamento de ${fmtMoney(Number(row.amount) || 0, String(row.currency || 'MZN'))} para “${String(course).slice(0, 80)}” foi aprovado — já podes estudar.`
            : `O pagamento de ${fmtMoney(Number(row.amount) || 0, String(row.currency || 'MZN'))} foi aprovado.`,
          link: 'student/payments', type: 'success',
        })
      }
      return
    }

    // ── DOCÊNCIA: nova aula publicada → alunos inscritos do curso (fan-out;
    //    throttle 10 min/curso para importações de sílabas não inundarem o sino) ──
    if (table === 'lessons' && op === 'insert') {
      const courseId = String(row.course_id || '')
      if (!courseId) return
      const now = Date.now()
      if ((internalNotificationsLessonAt.get(courseId) || 0) > now - 10 * 60_000) return
      internalNotificationsLessonAt.set(courseId, now)
      if (internalNotificationsLessonAt.size > 200) {
        for (const [k, t2] of internalNotificationsLessonAt) if (t2 < now - 60 * 60_000) internalNotificationsLessonAt.delete(k)
      }
      const { data: co } = await client.from('courses').select('title, instructor_id').eq('id', courseId).maybeSingle()
      const course = co as Record<string, unknown> | null
      if (!course) return
      const { data: enrs } = await client.from('enrollments').select('student_id').eq('course_id', courseId).limit(1000)
      const ids = ((enrs || []) as Record<string, unknown>[]).map((e) => String(e.student_id || ''))
      await fanOut(ids, {
        title: 'Nova aula publicada 📚',
        message: `“${String(row.title || '—').slice(0, 80)}” foi adicionada ao curso “${String(course.title || '—').slice(0, 80)}”.`,
        link: `student/learn?course=${courseId}&lesson=${String(row.id || '')}`, type: 'success',
      }, String(course.instructor_id || ''))
      return
    }

    // ── DOCÊNCIA: trabalho avaliado → aluno ──
    if (table === 'assignment_submissions' && op === 'update' && (String(row.status || '') === 'graded' || row.grade != null)) {
      const stuId = String(row.user_id || '')
      if (!stuId) return
      const { data: ag } = await client.from('assignments').select('title').eq('id', String(row.assignment_id || '')).maybeSingle()
      await ins({
        user_id: stuId, title: 'Trabalho avaliado 📝',
        message: `“${String((ag as Record<string, unknown> | null)?.title || 'O teu trabalho').slice(0, 80)}” foi avaliado${row.grade != null ? `: ${Number(row.grade)} valores` : ''}.`,
        link: 'student/assignments', type: 'success',
      })
      return
    }

    // ── APRENDIZADO: trilha — inscrição confirmada ──
    if (table === 'learning_path_enrollments' && op === 'insert') {
      const uid2 = String(row.user_id || '')
      if (!uid2) return
      const { data: pt } = await client.from('learning_paths').select('title').eq('id', String(row.path_id || '')).maybeSingle()
      await ins({
        user_id: uid2, title: 'Inscrição na trilha confirmada 🧭',
        message: `Começaste a trilha “${String((pt as Record<string, unknown> | null)?.title || '—').slice(0, 80)}” — um curso de cada vez, na ordem.`,
        link: 'student/paths', type: 'success',
      })
      return
    }

    // ── APRENDIZADO: badge desbloqueado ──
    if (table === 'user_badges' && op === 'insert') {
      const uid2 = String(row.user_id || '')
      if (!uid2) return
      const { data: bg } = await client.from('badges').select('name, icon').eq('id', String(row.badge_id || '')).maybeSingle()
      const b = (bg as Record<string, unknown> | null) || null
      await ins({
        user_id: uid2, title: `Novo distintivo desbloqueado ${String(b?.icon || '🏅')}`,
        message: `Conquistaste o distintivo “${String(b?.name || '—').slice(0, 60)}” — vê o teu perfil.`,
        link: 'student/achievements', type: 'success',
      })
      return
    }

    // ── INSTITUIÇÕES: pedido de adesão → dono da instituição ──
    if (table === 'institution_members' && op === 'insert') {
      const role = String(row.member_role || '')
      const status = String(row.status || 'pending')
      const memberId = String(row.user_id || '')
      if (role === 'owner' || status !== 'pending' || !memberId) return // criação própria não notifica
      const { data: inst } = await client.from('institutions').select('name, owner_id').eq('id', String(row.institution_id || '')).maybeSingle()
      const i = (inst as Record<string, unknown> | null) || null
      const ownerId = String(i?.owner_id || '')
      if (!i || !ownerId || ownerId === memberId) return
      const mName = (await getContactOfUser(client, memberId).catch(() => null))?.name || 'Um formador'
      await ins({
        user_id: ownerId, title: 'Novo pedido de adesão 🏛️',
        message: `${mName} pediu para entrar na instituição “${String(i.name || '—').slice(0, 60)}”.`,
        link: 'organisation/members', type: 'info', created_by: memberId,
      })
      return
    }

    // ── INSTITUIÇÕES: pedido aprovado/rejeitado → o próprio membro ──
    if (table === 'institution_members' && op === 'update' && ['active', 'rejected'].includes(String(row.status || ''))) {
      const memberId = String(row.user_id || '')
      if (!memberId) return
      const { data: inst } = await client.from('institutions').select('name').eq('id', String(row.institution_id || '')).maybeSingle()
      const ok = String(row.status) === 'active'
      await ins({
        user_id: memberId, title: ok ? 'Adesão aprovada 🎉' : 'Pedido de adesão recusado',
        message: ok
          ? `A tua adesão à instituição “${String((inst as Record<string, unknown> | null)?.name || '—').slice(0, 60)}” foi aprovada — já vês as comissões da instituição.`
          : `O teu pedido para “${String((inst as Record<string, unknown> | null)?.name || '—').slice(0, 60)}” foi recusado.`,
        link: 'instructor/institution', type: ok ? 'success' : 'info',
      })
      return
    }

    // ── INSTITUIÇÕES: material aprovado/rejeitado → vendedor ──
    if (table === 'materials' && op === 'update' && ['approved', 'rejected'].includes(String(row.status || ''))) {
      const sellerId = String(row.seller_id || '')
      if (!sellerId) return
      const ok = String(row.status) === 'approved'
      await ins({
        user_id: sellerId, title: ok ? 'Material aprovado 📦' : 'Material não aprovado',
        message: ok
          ? `“${String(row.title || '—').slice(0, 60)}” já está à venda na loja de materiais.`
          : `“${String(row.title || '—').slice(0, 60)}” foi recusado${row.review_note ? `: ${String(row.review_note).slice(0, 100)}` : '.'}`,
        link: 'instructor/materials', type: ok ? 'success' : 'info',
      })
      return
    }

    // ── INSTITUIÇÕES: compra de material → vendedor; aprovação → comprador ──
    if (table === 'material_purchases' && op === 'insert') {
      const { data: mt } = await client.from('materials').select('title, seller_id').eq('id', String(row.material_id || '')).maybeSingle()
      const m = (mt as Record<string, unknown> | null) || null
      const sellerId = String(m?.seller_id || '')
      const buyerId = String(row.buyer_id || '')
      if (sellerId && sellerId !== buyerId) {
        await ins({
          user_id: sellerId, title: 'Nova compra do teu material 🛒',
          message: `“${String(m?.title || '—').slice(0, 60)}” tem uma compra pendente de aprovação.`,
          link: 'instructor/materials', type: 'info', created_by: buyerId,
        })
      }
      return
    }
    if (table === 'material_purchases' && op === 'update' && String(row.status || '') === 'approved') {
      const buyerId = String(row.buyer_id || '')
      if (!buyerId) return
      const { data: mt } = await client.from('materials').select('title').eq('id', String(row.material_id || '')).maybeSingle()
      await ins({
        user_id: buyerId, title: 'Compra aprovada ✅',
        message: `“${String((mt as Record<string, unknown> | null)?.title || 'O material').slice(0, 60)}” foi aprovado — já podes descarregar.`,
        link: 'student/materials', type: 'success',
      })
      return
    }

    // ── PARCERIAS: anúncio aprovado/rejeitado → autor (parceiro/admin) ──
    if (table === 'ads' && op === 'update' && ['approved', 'rejected'].includes(String(row.status || ''))) {
      const ownerId = String(row.created_by || '')
      if (!ownerId) return
      const ok = String(row.status) === 'approved'
      await ins({
        user_id: ownerId, title: ok ? 'Anúncio aprovado 📣' : 'Anúncio não aprovado',
        message: ok
          ? `“${String(row.name || '—').slice(0, 60)}” já está no ar e a receber impressões.`
          : `“${String(row.name || '—').slice(0, 60)}” foi rejeitado na moderação — revê o conteúdo e volta a submeter.`,
        link: 'partner/ads', type: ok ? 'success' : 'info',
      })
      return
    }

    // ── PARCERIAS: conta de parceiro activada → utilizador associado ──
    if (table === 'partners' && op === 'update' && ['approved', 'active'].includes(String(row.status || ''))) {
      const puid = String(row.user_id || '')
      if (!puid) return
      await ins({
        user_id: puid, title: 'Parceria activa 🤝',
        message: `A parceria “${String(row.name || '—').slice(0, 60)}” está activa — gerencia campanhas, blog e relatórios na tua área.`,
        link: 'partner/dashboard', type: 'success',
      })
      return
    }

    // ── PARCERIAS: nova candidatura → admins ──
    if (table === 'partner_applications' && op === 'insert') {
      await fanOut(await adminsOf(), {
        title: 'Nova candidatura de parceria 🤝',
        message: `${String(row.org_name || '—').slice(0, 60)} (${String(row.kind || '—')}) submeteu uma candidatura — ${String(row.contact_name || row.email || '')}`,
        link: 'admin/partners', type: 'info',
      })
      return
    }

    // ── PATROCÍNIOS: nova doação/patrocínio pendente → admins ──
    if (table === 'donations' && op === 'insert') {
      await fanOut(await adminsOf(), {
        title: 'Nova doação/patrocínio pendente 🎗️',
        message: `${String(row.donor_name || 'Um patrocinador')} prometeu ${fmtMoney(Number(row.amount) || 0, String(row.currency || 'MZN'))} — aguarda comprovativo.`,
        link: 'admin/donations', type: 'info',
      })
      return
    }

    // ── PATROCÍNIOS/DOCÊNCIA: saque aprovado/rejeitado → formador ──
    if (table === 'withdrawals' && op === 'update' && ['approved', 'rejected', 'paid'].includes(String(row.status || ''))) {
      const uid2 = String(row.user_id || '')
      if (!uid2) return
      const ok = ['approved', 'paid'].includes(String(row.status))
      await ins({
        user_id: uid2, title: ok ? 'Saque aprovado 💸' : 'Pedido de saque recusado',
        message: ok
          ? `O saque de ${fmtMoney(Number(row.amount) || 0, String(row.currency || 'MZN'))} foi aprovado${String(row.status) === 'paid' ? ' e pago' : ''}.`
          : `O saque de ${fmtMoney(Number(row.amount) || 0, String(row.currency || 'MZN'))} foi recusado${row.admin_note ? `: ${String(row.admin_note).slice(0, 100)}` : '.'}`,
        link: 'instructor/withdrawals', type: ok ? 'success' : 'info',
      })
      return
    }

    // ── DOCÊNCIA: verificação de identidade (KYC) aprovada/rejeitada ──
    if (table === 'kyc_submissions' && op === 'update' && ['approved', 'rejected'].includes(String(row.status || ''))) {
      const uid2 = String(row.user_id || '')
      if (!uid2) return
      const ok = String(row.status) === 'approved'
      await ins({
        user_id: uid2, title: ok ? 'Verificação aprovada ✔️' : 'Verificação não aprovada',
        message: ok
          ? 'A tua identidade foi verificada — ganhas o selo verificado e saques com limite reduzido.'
          : `A verificação foi recusada${row.review_note ? `: ${String(row.review_note).slice(0, 100)}` : '. Podes voltar a submeter.'}`,
        link: 'instructor/dashboard', type: ok ? 'success' : 'info',
      })
      return
    }

    // ── EQUIPA DO PROJECTO: conta ASSOCIADA ao membro (v2.150 BP) — sino ──
    // dispara no insert com conta e no update que MUDA a associação; o
    // e-mail equivalente vive no notifyDataEvent (team_members:*)
    if (table === 'team_members' && (op === 'insert' || op === 'update')) {
      const tmUid = String(row.user_id || '')
      if (!tmUid) return
      const prevUid = String((extra?.prev as Record<string, unknown> | null | undefined)?.user_id || '')
      if (op === 'update' && prevUid === tmUid) return
      await ins({
        user_id: tmUid, title: 'Fazes parte da equipa do projecto 🎉',
        message: `Foste associado à equipa${row.role_title ? ` com o cargo «${String(row.role_title).slice(0, 60)}»` : ''} — o teu nome já aparece na página Sobre da plataforma.`,
        link: 'about', type: 'success',
      })
      return
    }
  } catch { /* notificações internas nunca bloqueiam */ }
}

/** E-mail de boas-vindas após registo (chamado do /api/auth). */
/** v2.159 (DK): e-mail «convite aceite» — o convidante recebe +50 pontos
 *  com o nome de quem entrou. Disparada da rota de registo depois do bónus;
 *  silenciosa (nunca bloqueia nem lança). */
export async function notifyReferralBonus(inviterId: string, studentName: string): Promise<void> {
  try {
    const cfg = await getSmtpConfig()
    if (!cfg || !isSmtpConfigured(cfg)) return
    const client = getAdminClient()
    if (!client) return
    const c = await getNotifContact(client, String(inviterId || ''))
    if (!c) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai Academy')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    await sendMb(cfg, site, base, c, 'ref_new', { name: escapeHtml(studentName || '—') }, 'student/referrals')
  } catch { /* nunca bloqueia o registo */ }
}

/** v2.162 (ED): o CarsaiBot não conseguiu ajudar — ALERTA à equipa.
 *  1) sino in-app para todos os admins (tabela notifications, tipo warning);
 *  2) e-mail brandido (PT, convenção dos e-mails de suporte) para o e-mail de
 *     suporte definido nas configurações. Silenciosa: nunca lança, nunca
 *     bloqueia o chat; sem SMTP só o sino sai. */
export async function notifyBotEscalation(opts: {
  question: string; userName: string; userId: string | null; route: string; channel: string
}): Promise<void> {
  try {
    const client = getAdminClient()
    if (!client) return
    const question = String(opts.question || '').replace(/\s+/g, ' ').trim().slice(0, 400)
    const who = String(opts.userName || '').trim() || (opts.userId ? 'utilizador autenticado' : 'visitante público')
    const where = String(opts.route || '—').slice(0, 120)
    const channel = String(opts.channel || 'site')
    const when = new Date().toLocaleString('pt-PT')

    // 1) sino in-app para os administradores (funciona mesmo sem SMTP)
    try {
      const adm = await client.from('profiles').select('id').eq('role', 'admin').limit(50)
      const ids = ((adm.data || []) as { id: string }[]).map((r) => r.id)
      if (ids.length) {
        const now = new Date().toISOString()
        await client.from('notifications').insert(ids.map((id) => ({
          user_id: id,
          title: 'CarsaiBot precisou de ajuda humana',
          message: `${who} (${channel}) perguntou: «${question.slice(0, 220)}» — na rota ${where}. Responde ou abre um ticket para acompanhar.`,
          link: 'admin/tickets', type: 'warning', created_at: now,
        })) as never)
      }
    } catch { /* sino é best-effort */ }

    // 2) e-mail brandido para o suporte (convenção: e-mails de equipa em PT)
    const cfg = await getSmtpConfig()
    if (!cfg || !isSmtpConfigured(cfg)) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai Academy')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const html = brandedEmail('CarsaiBot — pedido de ajuda humana', `
      ${p('O assistente virtual não conseguiu ajudar um utilizador e a conversa precisa de atenção humana.')}
      ${box(`<strong>Utilizador:</strong> ${escapeHtml(who)}<br/>
             <strong>Canal:</strong> ${escapeHtml(channel)}<br/>
             <strong>Rota:</strong> ${escapeHtml(where)}<br/>
             <strong>Quando:</strong> ${escapeHtml(when)}<br/><br/>
             <strong>Pergunta:</strong><br/>${escapeHtml(question) || '—'}`)}
      ${p('Responde ao utilizador ou abre/acompanha um ticket na área de suporte do painel de administração.')}
      ${btn(`${base}/admin/tickets`, 'Abrir área de suporte →')}
    `, cfg, site, 'pt')
    await sendMail({ to: cfg.supportEmail, subject: `[CarsaiBot] Pedido de ajuda humana — ${site}`, html, replyTo: undefined })
  } catch { /* alerta de escalação nunca lança */ }
}

export async function sendWelcomeEmail(email: string, name: string, lang: MailLang = 'pt'): Promise<void> {
  try {
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai Academy')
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
  const site = String((await loadSettingsMap()).site_name || 'Carsai Academy')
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
