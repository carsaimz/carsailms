// Carsai LMS — v2.19: Centro de notificações
// POST { action: 'send' }          — staff: fan-out in-app + e-mail (SMTP) + push (Web Push VAPID + FCM legado)
// POST { action: 'mark_read' }     — marca uma notificação própria como lida
// POST { action: 'mark_all_read' } — marca todas as próprias como lidas
// POST { action: 'delete' }        — v2.38: apaga uma notificação própria
// POST { action: 'delete_read' }   — v2.38: apaga todas as próprias já lidas
// POST { action: 'register_push' } — regista token FCM OU subscrição Web Push (endpoint + chaves)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import webpush from 'web-push'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { discordAnnouncement } from '@/lib/discord'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { MAIL, normalizeMailLang, type MailLang } from '@/lib/mail-strings'
import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface Recipient { id: string; email: string; full_name: string; lang: MailLang }

async function currentUser(): Promise<Profile | null> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return null
  const su = await verifySupabaseToken(session.t)
  return su?.profile || null
}

async function getSettings(client: ReturnType<typeof db>, keys: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  const { data } = await client.from('site_settings').select('key, value').in('key', keys)
  for (const row of ((data || []) as Record<string, unknown>[])) out[String(row.key)] = String(row.value ?? '')
  return out
}

/** Resolve destinatários (all | role | user | custom) — sempre a partir de profiles. */
async function resolveRecipients(client: ReturnType<typeof db>, target: string, role: string, userId: string, customIds: string[]): Promise<Recipient[]> {
  let q = client.from('profiles').select('id, email, full_name, preferences')
  if (target === 'user') q = q.eq('id', userId)
  else if (target === 'role') q = q.eq('role', role)
  // v2.38: lista personalizada — múltiplos destinatários escolhidos com checkboxes
  else if (target === 'custom') {
    const ids = [...new Set(customIds)].slice(0, 500)
    if (!ids.length) return []
    q = q.in('id', ids)
  }
  const { data } = await q
  return ((data || []) as Record<string, unknown>[])
    .filter((p) => p.email)
    .map((p) => {
      const prefs = (p.preferences && typeof p.preferences === 'object') ? p.preferences as Record<string, unknown> : {}
      return { id: String(p.id), email: String(p.email), full_name: String(p.full_name || ''), lang: normalizeMailLang(prefs.language) }
    })
}

/** Envio push via FCM (HTTP legacy — mantido para tokens de apps nativas). */
async function sendPushFcm(client: ReturnType<typeof db>, serverKey: string, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number }> {
  const { data } = await client.from('push_tokens').select('token').in('user_id', userIds).eq('provider', 'fcm')
  const tokens = ((data || []) as Record<string, unknown>[]).map((r) => String(r.token))
  let sent = 0, failed = 0
  for (const token of tokens) {
    try {
      const res = await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: { Authorization: `key=${serverKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: token, notification: { title, body }, data: { link } }),
      })
      if (res.ok) sent++; else failed++
    } catch { failed++ }
  }
  return { sent, failed }
}

/** v2.35: envio Web Push real (VAPID) para as subscrições registadas —
 *  chaves lidas de site_settings (push_vapid_*) ou env PUSH_VAPID_*;
 *  subs expiradas/inválidas (410/404) são removidas. */
async function sendPushWeb(client: ReturnType<typeof db>, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number; status: string }> {
  let pub = '', priv = ''
  try {
    const s = await client.from('site_settings').select('key, value').in('key', ['push_vapid_public', 'push_vapid_private'])
    for (const row of ((s.data || []) as Record<string, unknown>[])) {
      if (row.key === 'push_vapid_public') pub = String(row.value ?? '')
      if (row.key === 'push_vapid_private') priv = String(row.value ?? '')
    }
  } catch { /* segue para env */ }
  pub = pub || process.env.PUSH_VAPID_PUBLIC_KEY || ''
  priv = priv || process.env.PUSH_VAPID_PRIVATE_KEY || ''
  if (!pub || !priv) return { sent: 0, failed: 0, status: 'vapid_not_configured' }

  const { data } = await client.from('push_tokens').select('id, token, keys').in('user_id', userIds).eq('provider', 'webpush')
  const subs = ((data || []) as unknown as { id: string; token: string; keys: { p256dh?: string; auth?: string } | null }[])
  let sent = 0, failed = 0
  const dead: string[] = []
  for (const sub of subs) {
    try {
      await webpush.sendNotification(
        { endpoint: sub.token, keys: { p256dh: String(sub.keys?.p256dh || ''), auth: String(sub.keys?.auth || '') } },
        JSON.stringify({ title, body, link }),
        { vapidDetails: { subject: 'mailto:carsaimozambique@gmail.com', publicKey: pub, privateKey: priv } },
      )
      sent++
    } catch (e) {
      failed++
      const st = (e as { statusCode?: number }).statusCode
      if (st === 404 || st === 410) dead.push(sub.id) // subscrição expirada — remove
    }
  }
  if (dead.length) await client.from('push_tokens').delete().in('id', dead)
  return { sent, failed, status: 'sent' }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'notifications', 30, 60_000)
  if (limited) return limited
  const profile = await currentUser()
  if (!profile) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const action = String(body.action || '')
  const client = db()

  // ── registar token push (qualquer utilizador autenticado) ──
  // v2.35: Web Push (endpoint + keys p256dh/auth) OU token FCM legado
  if (action === 'register_push') {
    const platform = ['web', 'android', 'ios'].includes(String(body.platform)) ? String(body.platform) : 'web'
    const endpoint = String(body.endpoint || '').trim()
    if (endpoint && body.keys && typeof body.keys === 'object') {
      // subscrição Web Push (PushManager.subscribe) — provider 'webpush'
      const keys = body.keys as Record<string, unknown>
      const p256dh = String(keys.p256dh || '')
      const auth = String(keys.auth || '')
      if (!p256dh || !auth) return NextResponse.json({ error: 'chaves da subscrição em falta' }, { status: 400 })
      const { error } = await client.from('push_tokens').upsert(
        { user_id: profile.id, token: endpoint.slice(0, 1000), platform, provider: 'webpush', keys: { p256dh, auth } } as never,
        { onConflict: 'token' },
      )
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ ok: true, provider: 'webpush' })
    }
    const token = String(body.token || '').trim()
    if (!token) return NextResponse.json({ error: 'token em falta' }, { status: 400 })
    const { error } = await client.from('push_tokens').upsert(
      { user_id: profile.id, token, platform, provider: 'fcm' } as never,
      { onConflict: 'token' },
    )
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    return NextResponse.json({ ok: true, provider: 'fcm' })
  }

  // ── marcar como lida (apenas as próprias) ──
  if (action === 'mark_read') {
    const id = String(body.id || '')
    if (!id) return NextResponse.json({ error: 'id em falta' }, { status: 400 })
    await client.from('notifications').update({ read_at: new Date().toISOString() } as never)
      .eq('id', id).eq('user_id', profile.id)
    return NextResponse.json({ ok: true })
  }
  if (action === 'mark_all_read') {
    await client.from('notifications').update({ read_at: new Date().toISOString() } as never)
      .eq('user_id', profile.id).is('read_at', null)
    return NextResponse.json({ ok: true })
  }

  // ── v2.38: apagar notificações próprias (uma, ou todas as já lidas) ──
  if (action === 'delete') {
    const id = String(body.id || '')
    if (!id) return NextResponse.json({ error: 'id em falta' }, { status: 400 })
    await client.from('notifications').delete().eq('id', id).eq('user_id', profile.id)
    return NextResponse.json({ ok: true })
  }
  if (action === 'delete_read') {
    await client.from('notifications').delete().eq('user_id', profile.id).not('read_at', 'is', null)
    return NextResponse.json({ ok: true })
  }

  // ── envio (staff apenas) ──
  if (action === 'send') {
    if (profile.role !== 'admin' && profile.role !== 'instructor') {
      return NextResponse.json({ error: 'Apenas instrutores e administradores' }, { status: 403 })
    }
    const title = String(body.title || '').trim().slice(0, 160)
    const message = String(body.message || '').trim().slice(0, 2000)
    const link = String(body.link || '').trim().slice(0, 300) || null
    const type = ['info', 'success', 'warning'].includes(String(body.type)) ? String(body.type) : 'info'
    // v2.38: 'custom' — destinatários escolhidos numa lista com checkboxes
    const target = ['all', 'role', 'user', 'custom'].includes(String(body.target)) ? String(body.target) : 'all'
    const wantEmail = body.send_email === true
    const wantPush = body.send_push === true
    if (!title) return NextResponse.json({ error: 'Título obrigatório' }, { status: 400 })

    const customIds = Array.isArray(body.user_ids) ? (body.user_ids as unknown[]).map((x) => String(x)).filter(Boolean) : []
    const recipients = await resolveRecipients(client, target, String(body.role || 'student'), String(body.user_id || ''), customIds)
    if (recipients.length === 0) return NextResponse.json({ error: 'Nenhum destinatário encontrado' }, { status: 400 })

    // limite defensivo por envio (serverless)
    const capped = recipients.slice(0, 500)

    // 1) fan-out in-app (uma linha por destinatário → leitura individual + auditoria)
    const now = new Date().toISOString()
    const rows = capped.map((r) => ({ user_id: r.id, title, message, link, type, created_by: profile.id, created_at: now }))
    const { data: inserted, error } = await client.from('notifications').insert(rows as never).select('id, user_id')
    if (error || !inserted) return NextResponse.json({ error: error?.message || 'Falha ao inserir' }, { status: 400 })
    const rowByUser = new Map<string, string>()
    for (const row of (inserted as Record<string, unknown>[])) rowByUser.set(String(row.user_id), String(row.id))

    // 2) e-mail — quando activado: SMTP configurado + toggle global notifications_email_enabled
    const settings = await getSettings(client, ['notifications_email_enabled', 'push_fcm_key', 'site_name'])
    let emails = { sent: 0, failed: 0 }
    let emailStatus = 'disabled'
    if (wantEmail) {
      const cfg = await getSmtpConfig()
      if (!isSmtpConfigured(cfg)) emailStatus = 'smtp_not_configured'
      else if (settings.notifications_email_enabled === 'false') emailStatus = 'globally_disabled'
      else {
        emailStatus = 'sent'
        // agrupa por idioma para o template brandido no idioma de cada destinatário
        const byLang = new Map<MailLang, Recipient[]>()
        for (const r of capped) { const l = r.lang; if (!byLang.has(l)) byLang.set(l, []); byLang.get(l)!.push(r) }
        const site = settings.site_name || 'Carsai LMS'
        const emailedUsers: string[] = []
        for (const [lang, list] of byLang) {
          const m = MAIL[lang] || MAIL.pt
          const esc = message.replace(/</g, '&lt;')
          const url = link ? (link.startsWith('http') ? link : `https://carsailms.vercel.app/#/${link.replace(/^\//, '')}`) : ''
          const html = brandedEmail(title,
            `<p style="margin:0 0 14px 0;">${m.hi}, <strong>${list[0].full_name || ''}</strong></p>` +
            `<div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:8px;padding:14px 16px;margin:0 0 16px 0;"><p style="margin:0;">${esc}</p></div>` +
            (url ? `<a href="${url}" style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;">${m.open}</a>` : ''),
            cfg!, site, lang)
          for (const r of list) {
            const res = await sendMail({ to: r.email, subject: `${title} — ${site}`, html })
            if (res.ok) { emails.sent++; emailedUsers.push(r.id) } else emails.failed++
          }
        }
        const ids = emailedUsers.map((u) => rowByUser.get(u)).filter(Boolean) as string[]
        if (ids.length) await client.from('notifications').update({ emailed_at: now } as never).in('id', ids)
      }
    }

    // 3) push — v2.35: Web Push real (VAPID) + FCM legado (apps nativas)
    let push = { sent: 0, failed: 0, status: 'disabled' }
    if (wantPush) {
      const ids = capped.map((c) => rowByUser.get(c.id)).filter(Boolean) as string[]
      const web = await sendPushWeb(client, capped.map((c) => c.id), title, message, link || '')
      const key = settings.push_fcm_key || process.env.FCM_SERVER_KEY || ''
      let fcm = { sent: 0, failed: 0 }
      let fcmStatus = 'fcm_not_configured'
      if (key) {
        fcm = await sendPushFcm(client, key, capped.map((c) => c.id), title, message, link || '')
        fcmStatus = 'sent'
      }
      push = {
        sent: web.sent + fcm.sent,
        failed: web.failed + fcm.failed,
        status: web.status === 'sent' || fcmStatus === 'sent' ? 'sent'
          : web.status === 'vapid_not_configured' && fcmStatus === 'fcm_not_configured' ? 'not_configured' : 'disabled',
      }
      if (push.sent > 0) {
        await client.from('notifications').update({ pushed_at: now } as never).in('id', ids)
      }
    }

    // 4) v2.38: espelhar o anúncio no Discord (se o webhook estiver configurado)
    void discordAnnouncement(title, message, link).catch(() => {})

    return NextResponse.json({
      ok: true,
      in_app: (inserted as unknown[]).length,
      emails,
      push: { sent: push.sent, failed: push.failed, status: push.status },
      email_status: emailStatus,
      recipients: capped.length,
      truncated: recipients.length > capped.length,
    })
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}
