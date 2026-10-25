// Carsai LMS — v2.51: envio push partilhado (Web Push VAPID + FCM legado)
// Extraído de src/app/api/notifications/route.ts para ser reutilizável
// pelos lembretes do calendário e pelo digest semanal (sem duplicar código).
// v2.97: FCM HTTP v1 (conta de serviço) — a API legada foi descontinuada
// pela Google para projectos novos (carsai-lms incluído); o caminho ACTUAL
// para enviar push às apps nativas é o v1 com OAuth2 (JWT RS256).
import crypto from 'node:crypto'
import webpush from 'web-push'
import { db } from '@/lib/server-db'

type DbClient = ReturnType<typeof db>

/** Chaves VAPID de site_settings (push_vapid_*) com fallback para env PUSH_VAPID_*. */
export async function getVapidKeys(client: DbClient): Promise<{ pub: string; priv: string }> {
  let pub = '', priv = ''
  try {
    const s = await client.from('site_settings').select('key, value').in('key', ['push_vapid_public', 'push_vapid_private'])
    for (const row of ((s.data || []) as Record<string, unknown>[])) {
      if (row.key === 'push_vapid_public') pub = String(row.value ?? '')
      if (row.key === 'push_vapid_private') priv = String(row.value ?? '')
    }
  } catch { /* segue para env */ }
  return {
    pub: pub || process.env.PUSH_VAPID_PUBLIC_KEY || '',
    priv: priv || process.env.PUSH_VAPID_PRIVATE_KEY || '',
  }
}

/** Envio push via FCM (HTTP legacy — mantido para tokens de apps nativas). */
export async function sendPushFcm(client: DbClient, serverKey: string, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number }> {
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
 *  subs expiradas/inválidas (410/404) são removidas. */
export async function sendPushWeb(client: DbClient, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number; status: string }> {
  const { pub, priv } = await getVapidKeys(client)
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

/** v2.95: chave de servidor FCM da BD (site_settings.push_fcm_key) com fallback
 *  para env FCM_SERVER_KEY — requisito: «Vapid e outras coisas via banco de dados». */
export async function getFcmServerKey(client: DbClient): Promise<string> {
  try {
    const s = await client.from('site_settings').select('value').eq('key', 'push_fcm_key').maybeSingle()
    const v = String((s.data as { value?: unknown } | null)?.value ?? '').trim()
    if (v) return v
  } catch { /* segue para env */ }
  return process.env.FCM_SERVER_KEY || ''
}

/** v2.97: conta de serviço FCM da BD (site_settings.fcm_service_account — JSON
 *  completo colado pelo admin no painel). NULL quando ausente/inválida. */
export async function getFcmServiceAccount(client: DbClient): Promise<{ email: string; key: string; projectId: string } | null> {
  try {
    const s = await client.from('site_settings').select('value').eq('key', 'fcm_service_account').maybeSingle()
    const raw = String((s.data as { value?: unknown } | null)?.value ?? '').trim()
    if (!raw) return null
    const j = JSON.parse(raw) as { client_email?: string; private_key?: string; project_id?: string }
    if (!j.client_email || !j.private_key || !j.project_id) return null
    return { email: String(j.client_email), key: String(j.private_key), projectId: String(j.project_id) }
  } catch { return null }
}

/** cache do access token OAuth2 por conta de serviço (evita assinar JWT a cada envio) */
const fcmTokenCache = new Map<string, { token: string; exp: number }>()

/** JWT RS256 → access token do OAuth2 da Google (scope firebase.messaging). */
async function fcmV1AccessToken(sa: { email: string; key: string }): Promise<string | null> {
  const cached = fcmTokenCache.get(sa.email)
  if (cached && cached.exp > Date.now() + 60_000) return cached.token
  try {
    const now = Math.floor(Date.now() / 1000)
    const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')
    const input = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: sa.email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 })}`
    const signature = crypto.createSign('RSA-SHA256').update(input).sign(sa.key.replace(/\\n/g, '\n'), 'base64url')
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${input}.${signature}` }).toString(),
    })
    const j = (await res.json()) as { access_token?: string; expires_in?: number }
    if (!res.ok || !j.access_token) return null
    fcmTokenCache.set(sa.email, { token: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 })
    return j.access_token
  } catch { return null }
}

/** v2.97: envio push via FCM HTTP v1 (conta de serviço) para tokens das apps
 *  nativas — o mesmo registo push_tokens provider=fcm serve legado e v1. */
export async function sendPushFcmV1(client: DbClient, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number; status: string }> {
  const sa = await getFcmServiceAccount(client)
  if (!sa) return { sent: 0, failed: 0, status: 'fcm_not_configured' }
  const token = await fcmV1AccessToken(sa)
  if (!token) return { sent: 0, failed: 0, status: 'fcm_auth_failed' }
  const { data } = await client.from('push_tokens').select('token').in('user_id', userIds).eq('provider', 'fcm')
  const tokens = ((data || []) as Record<string, unknown>[]).map((r) => String(r.token))
  let sent = 0, failed = 0
  for (const t of tokens) {
    try {
      const res = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.projectId}/messages:send`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: { token: t, notification: { title, body }, data: { link } } }),
      })
      if (res.ok) sent++; else failed++
    } catch { failed++ }
  }
  // 'sent' mesmo com 0 tokens: a configuração está válida (agregação trata como configurado)
  return { sent, failed, status: 'sent' }
}

/** Fan-out completo de push (VAPID + FCM) — usado pelos lembretes e digest.
 *  v2.97: FCM HTTP v1 (conta de serviço) tem prioridade; a chave legada fica
 *  como fallback para quem ainda a tiver activa.
 *  v2.136 (AE — roadmap): respeita a preferência do utilizador — quem desligou
 *  «Push» nas Configurações (preferences.push_off) fica fora de TODOS os
 *  fan-outs (multicanal, digests, lembretes, admin). Notificações in-app e
 *  e-mails transaccionais nunca são afectados. */
export async function sendPushAll(client: DbClient, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number; status: string }> {
  if (!userIds.length) return { sent: 0, failed: 0, status: 'no_recipients' }
  // filtro de preferências (AE): push_off → sem push; falha de BD = envia (best-effort)
  let targets = userIds
  try {
    const { data: prs } = await client.from('profiles').select('id, preferences').in('id', userIds)
    const off = new Set((((prs || []) as Record<string, unknown>[]))
      .filter((p) => (p.preferences && typeof p.preferences === 'object') ? Boolean((p.preferences as Record<string, unknown>).push_off) : false)
      .map((p) => String(p.id)))
    if (off.size) targets = userIds.filter((id) => !off.has(id))
  } catch { /* sem filtro — push continua como antes */ }
  if (!targets.length) return { sent: 0, failed: 0, status: 'no_recipients' }
  const web = await sendPushWeb(client, targets, title, body, link)
  let fcm = { sent: 0, failed: 0 }
  let fcmStatus = 'fcm_not_configured'
  const v1 = await sendPushFcmV1(client, targets, title, body, link)
  if (v1.status !== 'fcm_not_configured') {
    fcm = v1
    fcmStatus = v1.status
  } else {
    const fcmKey = await getFcmServerKey(client)
    if (fcmKey) {
      fcm = await sendPushFcm(client, fcmKey, targets, title, body, link)
      fcmStatus = 'sent'
    }
  }
  return { sent: web.sent + fcm.sent, failed: web.failed + fcm.failed, status: web.status === 'sent' || fcmStatus === 'sent' ? 'sent' : web.status }
}
