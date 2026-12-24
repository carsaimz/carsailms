// Carsai Academy — Envio de e-mails (admin): mensagens manuais para utilizadores seleccionados + teste SMTP
// POST { mode: 'send', to: { type: 'all' | 'role' | 'list', value? }, subject, html }
// POST { mode: 'test' }  — envia e-mail de teste para o e-mail do próprio admin (ou body.to)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { sendMail, sendBulkMail, brandedEmail, getSmtpConfig, isSmtpConfigured } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MAX_RECIPIENTS = 500

async function isAdminUser(): Promise<{ admin: boolean; email: string; name: string }> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return { admin: false, email: '', name: '' }
  const su = await verifySupabaseToken(session.t)
  if (!su?.profile || su.profile.role !== 'admin') return { admin: false, email: '', name: '' }
  return { admin: true, email: String(su.profile.email || ''), name: String(su.profile.full_name || '') }
}

async function logAdminAction(name: string, action: string, details: string) {
  try { await db().from('activity_logs').insert({ user_id: null, user_name: name, action, details, created_at: new Date().toISOString() } as never) } catch { /* ignore */ }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'email_send', 10, 60_000)
  if (limited) return limited
  const me = await isAdminUser()
  if (!me.admin) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })

  const body = await req.json().catch(() => null) as
    { mode?: 'send' | 'test'; to?: { type: 'all' | 'role' | 'list'; value?: string } | string; subject?: string; html?: string } | null
  if (!body) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })

  const cfg = await getSmtpConfig()
  if (!isSmtpConfigured(cfg)) {
    return NextResponse.json({ error: 'SMTP não configurado — defina os dados em Configurações → Email (ou variáveis SMTP_* no servidor).', smtpConfigured: false }, { status: 503 })
  }

  // ── E-mail de teste ─────────────────────────────────────────
  if (body.mode === 'test') {
    const to = String(typeof body.to === 'string' ? body.to : body.to?.value || me.email).trim()
    if (!EMAIL_RE.test(to)) return NextResponse.json({ error: 'E-mail de destino inválido' }, { status: 400 })
    const r = await sendMail({
      to,
      subject: `Teste de e-mail — ${cfg!.fromName}`,
      html: brandedEmail('Teste de configuração SMTP', `
        <p style="margin:0 0 14px 0;">Se recebeu esta mensagem, a configuração SMTP da plataforma está a funcionar correctamente.</p>
        <div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:8px;padding:14px 16px;margin:0 0 16px 0;">
          <strong>Servidor:</strong> ${cfg!.host}:${cfg!.port} (secure: ${cfg!.secure ? 'sim' : 'não'})<br/>
          <strong>Remetente:</strong> ${cfg!.fromEmail}<br/>
          <strong>Hora:</strong> ${new Date().toLocaleString('pt-PT')}
        </div>
      `, cfg!),
    })
    if (r.ok) await logAdminAction(me.name, 'email.test', `E-mail de teste enviado para ${to}`)
    return NextResponse.json(r.ok ? { ok: true } : { error: r.error }, { status: r.ok ? 200 : 502 })
  }

  // ── Envio manual ────────────────────────────────────────────
  const subject = String(body.subject || '').trim()
  const html = String(body.html || '').trim()
  if (!subject || !html) return NextResponse.json({ error: 'Assunto e mensagem são obrigatórios' }, { status: 400 })

  const sel = body.to && typeof body.to === 'object' ? body.to : { type: 'all' as const }
  let recipients: string[] = []

  try {
    if (sel.type === 'list') {
      recipients = String(sel.value || '')
        .split(/[,;\s]+/)
        .map((e) => e.trim().toLowerCase())
        .filter((e) => EMAIL_RE.test(e))
    } else {
      let q = db().from('profiles').select('email')
      if (sel.type === 'role') {
        const role = String(sel.value || '')
        if (!['admin', 'instructor', 'student'].includes(role)) return NextResponse.json({ error: 'Perfil inválido' }, { status: 400 })
        q = q.eq('role', role)
      }
      const { data } = await q.limit(MAX_RECIPIENTS)
      recipients = ((data || []) as { email?: string }[])
        .map((r) => String(r.email || '').toLowerCase())
        .filter((e) => EMAIL_RE.test(e))
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro ao obter destinatários' }, { status: 500 })
  }

  recipients = [...new Set(recipients)].slice(0, MAX_RECIPIENTS)
  if (!recipients.length) return NextResponse.json({ error: 'Nenhum destinatário válido encontrado' }, { status: 400 })

  const full = brandedEmail(subject, html, cfg!)
  const { sent, failed } = await sendBulkMail(recipients, subject, full, cfg!.supportEmail)
  await logAdminAction(me.name, 'email.sent', `E-mail "${subject}" enviado a ${sent} destinatários (${failed} falhas)`)
  return NextResponse.json({ ok: true, sent, failed, total: recipients.length })
}
