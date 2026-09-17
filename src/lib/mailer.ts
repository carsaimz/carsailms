// Carsai LMS — Mailer (SMTP) — envio de e-mails transaccionais e manuais
// Configuração: Admin → Configurações → Email (site_settings smtp_*) com fallback
// para variáveis de ambiente SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS/SMTP_FROM_*.
// Nunca lança: todas as funções engolem erros para não quebrar a operação principal.
import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'
import { getAdminClient } from '@/lib/server-db'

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
    supportEmail: String(s.support_email || 'suporte.carsaimz@gmail.com'),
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
    for (const r of results) r.ok ? sent++ : failed++
  }
  return { sent, failed }
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Template HTML com a marca Carsai (cabeçalho vermelho, corpo, rodapé com contactos). */
export function brandedEmail(title: string, bodyHtml: string, cfg: SmtpConfig, siteName = 'Carsai LMS'): string {
  return `<!doctype html>
<html lang="pt"><body style="margin:0;padding:0;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;color:#1c1917;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f4;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
  <tr><td style="background:linear-gradient(135deg,#dc2626,#b91c1c);padding:28px 32px;">
    <div style="font-size:20px;font-weight:bold;color:#ffffff;">${escapeHtml(siteName)}</div>
    <div style="font-size:13px;color:#fecaca;margin-top:2px;">${escapeHtml(title)}</div>
  </td></tr>
  <tr><td style="padding:32px;font-size:15px;line-height:1.65;color:#292524;">${bodyHtml}</td></tr>
  <tr><td style="padding:20px 32px;background:#fafaf9;border-top:1px solid #e7e5e4;font-size:12px;color:#78716c;line-height:1.6;">
    Precisa de ajuda? Fale connosco: <a href="mailto:${escapeHtml(cfg.supportEmail)}" style="color:#b91c1c;">${escapeHtml(cfg.supportEmail)}</a>
    &nbsp;·&nbsp; <a href="mailto:${escapeHtml(cfg.contactEmail)}" style="color:#b91c1c;">${escapeHtml(cfg.contactEmail)}</a><br/>
    © ${new Date().getFullYear()} ${escapeHtml(siteName)} — Mensagem automática, não responda.
  </td></tr>
</table>
</td></tr></table>
</body></html>`
}

const fmtMoney = (amount: unknown, currency: unknown) => `${Number(amount || 0).toLocaleString('pt-PT')} ${String(currency || 'MZN')}`

async function getEmailOfUser(client: { from: (t: string) => any }, userId: string): Promise<string | null> {
  if (!userId) return null
  const { data } = await client.from('profiles').select('email, full_name, preferences').eq('id', userId).maybeSingle()
  if (!data) return null
  const row = data as Record<string, unknown>
  return String(row.email || '') || null
}

async function getCourseTitle(client: { from: (t: string) => any }, courseId: unknown): Promise<string> {
  if (!courseId) return ''
  const { data } = await client.from('courses').select('title').eq('id', String(courseId)).maybeSingle()
  return data ? String((data as Record<string, unknown>).title || '') : ''
}

const p = (s: string) => `<p style="margin:0 0 14px 0;">${s}</p>`
const h2 = (s: string) => `<h2 style="margin:0 0 14px 0;font-size:18px;color:#b91c1c;">${s}</h2>`
const box = (s: string) => `<div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:8px;padding:14px 16px;margin:0 0 16px 0;">${s}</div>`

/**
 * Notificações automáticas a partir de mutações na API genérica /api/data.
 * Chamada depois de INSERT/UPDATE bem-sucedido; nunca lança.
 */
export async function notifyDataEvent(table: string, op: string, row: Record<string, unknown> | null): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const client = getAdminClient()
    if (!client) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

    switch (`${table}:${op}`) {
      case 'payments:update': {
        const status = String(row.status || '')
        if (status !== 'approved' && status !== 'rejected') return
        const to = await getEmailOfUser(client, String(row.user_id || ''))
        if (!to) return
        const course = await getCourseTitle(client, row.course_id)
        if (status === 'approved') {
          const html = brandedEmail('Pagamento confirmado', `
            ${h2('Pagamento confirmado ✓')}
            ${p('Olá! O seu pagamento foi aprovado e o acesso ao curso já está activo.')}
            ${box(`<strong>Curso:</strong> ${escapeHtml(course || '—')}<br/><strong>Valor:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Método:</strong> ${escapeHtml(String(row.method || '—'))}`)}
            ${p(`<a href="${base}/courses" style="color:#b91c1c;">Começar a aprender agora →</a>`)}
          `, cfg!, site)
          await sendMail({ to, subject: `Pagamento confirmado — ${course || site}`, html })
        } else {
          const html = brandedEmail('Pagamento não aprovado', `
            ${h2('Pagamento não aprovado')}
            ${p('O comprovativo enviado não pôde ser confirmado. Veja os detalhes abaixo e contacte o suporte se tiver dúvidas.')}
            ${box(`<strong>Valor:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Referência:</strong> ${escapeHtml(String(row.reference || '—'))}<br/><strong>Nota da equipa:</strong> ${escapeHtml(String(row.note || '—'))}`)}
            ${p(`<a href="${base}/student/payments" style="color:#b91c1c;">Ver os meus pagamentos →</a>`)}
          `, cfg!, site)
          await sendMail({ to, subject: `Pagamento não aprovado — ${site}`, html })
        }
        break
      }

      case 'certificates:insert': {
        const to = await getEmailOfUser(client, String(row.user_id || ''))
        if (!to) return
        const course = await getCourseTitle(client, row.course_id)
        const serial = String(row.serial || '')
        const html = brandedEmail('Certificado emitido', `
          ${h2('Parabéns! O seu certificado está pronto')}
          ${p('Concluiu o curso com sucesso. O certificado com código único de verificação já está disponível na sua conta.')}${box(`<strong>Curso:</strong> ${escapeHtml(course || '—')}<br/><strong>Código:</strong> <code>${escapeHtml(serial)}</code>`)}
          ${p(`<a href="${base}/student/certificates" style="color:#b91c1c;">Descarregar certificado →</a><br/><small>Qualquer pessoa pode verificar o código em ${base}/tools?verify=${encodeURIComponent(serial)}</small>`)}
        `, cfg!, site)
        await sendMail({ to, subject: `Certificado emitido — ${course || site}`, html })
        break
      }

      case 'enrollments:insert': {
        if (String(row.status || 'active') === 'cancelled') return
        const to = await getEmailOfUser(client, String(row.student_id || row.user_id || ''))
        if (!to) return
        const course = await getCourseTitle(client, row.course_id)
        if (!course) return
        const html = brandedEmail('Inscrição registada', `
          ${h2('Bem-vindo ao curso!')}
          ${p('A sua inscrição foi registada. Bons estudos — conte connosco para o acompanhar em cada aula.')}
          ${box(`<strong>Curso:</strong> ${escapeHtml(course)}`)}
          ${p(`<a href="${base}/student/dashboard" style="color:#b91c1c;">Ir para o meu painel →</a>`)}
        `, cfg!, site)
        await sendMail({ to, subject: `Inscrição confirmada — ${course}`, html })
        break
      }

      case 'tickets:insert': {
        const to = await getEmailOfUser(client, String(row.user_id || ''))
        const subject = String(row.subject || '')
        if (to) {
          const html = brandedEmail('Recebemos o seu pedido de suporte', `
            ${h2('Pedido recebido')}
            ${p('A nossa equipa já recebeu o seu pedido e responderá em breve (normalmente em até 24 horas úteis).')}
            ${box(`<strong>Assunto:</strong> ${escapeHtml(subject || '—')}<br/><strong>Prioridade:</strong> ${escapeHtml(String(row.priority || 'normal'))}`)}
            ${p(`<a href="${base}/student/support" style="color:#b91c1c;">Acompanhar no suporte →</a>`)}
          `, cfg!, site)
          await sendMail({ to, subject: `Recebemos o seu pedido — ${site}`, html })
        }
        // notifica a equipa de suporte
        const html2 = brandedEmail('Novo ticket de suporte', `
          ${h2('Novo ticket')}
          ${box(`<strong>Assunto:</strong> ${escapeHtml(subject || '—')}<br/><strong>Categoria:</strong> ${escapeHtml(String(row.category || '—'))}<br/><strong>Prioridade:</strong> ${escapeHtml(String(row.priority || '—'))}`)}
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
        const to = await getEmailOfUser(client, String(t.user_id || ''))
        if (!to) return
        const html = brandedEmail('Resposta do suporte', `
          ${h2('O suporte respondeu ao seu pedido')}
          ${p(`Assunto: <strong>${escapeHtml(String(t.subject || '—'))}</strong>`)}
          ${box(String(row.body || '').slice(0, 600).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br/>'))}
          ${p(`<a href="${base}/student/support" style="color:#b91c1c;">Ver a conversa →</a>`)}
        `, cfg!, site)
        await sendMail({ to, subject: `Resposta do suporte — ${site}`, html })
        break
      }

      case 'donations:update': {
        const status = String(row.status || '')
        if (status !== 'confirmed' && status !== 'rejected') return
        const to = String(row.email || '')
        if (!to) return
        const confirmed = status === 'confirmed'
        const html = brandedEmail(confirmed ? 'Doação confirmada' : 'Doação não confirmada', confirmed ? `
          ${h2('Muito obrigado pela sua doação!')}
          ${p('A sua contribuição foi confirmada e vai apoiar directamente a formação digital de moçambicanos. Obrigado por acreditar nesta missão.')}
          ${box(`<strong>Valor:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Referência:</strong> ${escapeHtml(String(row.reference || '—'))}`)}
        ` : `
          ${h2('Doação não confirmada')}
          ${p('Não conseguimos confirmar o comprovativo da doação. Se acredita que é um erro, contacte o suporte.')}
          ${box(`<strong>Valor:</strong> ${fmtMoney(row.amount, row.currency)}<br/><strong>Referência:</strong> ${escapeHtml(String(row.reference || '—'))}`)}
        `, cfg!, site)
        await sendMail({ to, subject: `${confirmed ? 'Doação confirmada' : 'Doação não confirmada'} — ${site}`, html })
        break
      }

      case 'partner_applications:insert': {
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
export async function sendWelcomeEmail(email: string, name: string): Promise<void> {
  try {
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) return
    const site = String((await loadSettingsMap()).site_name || 'Carsai LMS')
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const html = brandedEmail('Bem-vindo à plataforma', `
      ${h2(`Olá, ${escapeHtml(name || 'estudante')}!`)}
      ${p(`A sua conta no ${escapeHtml(site)} foi criada com sucesso. A partir de agora pode inscrever-se em cursos, aprender ao seu ritmo e receber certificados verificáveis.`)}
      ${box('<strong>Como começar:</strong><br/>1. Explore o catálogo de cursos<br/>2. Inscreva-se no curso que quiser<br/>3. Conclua as aulas e receba o certificado')}
      ${p(`<a href="${base}/courses" style="color:#b91c1c;">Explorar cursos →</a>`)}
    `, cfg!, site)
    await sendMail({ to: email, subject: `Bem-vindo ao ${site}`, html })
  } catch { /* ignore */ }
}
