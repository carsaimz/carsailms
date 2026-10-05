// Carsai LMS — v2.51: envio push partilhado (Web Push VAPID + FCM legado)
// Extraído de src/app/api/notifications/route.ts para ser reutilizável
// pelos lembretes do calendário e pelo digest semanal (sem duplicar código).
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
 *  para env FCM_SERVER_KEY — o dono pediu «Vapid e outras coisas via banco de dados». */
export async function getFcmServerKey(client: DbClient): Promise<string> {
  try {
    const s = await client.from('site_settings').select('value').eq('key', 'push_fcm_key').maybeSingle()
    const v = String((s.data as { value?: unknown } | null)?.value ?? '').trim()
    if (v) return v
  } catch { /* segue para env */ }
  return process.env.FCM_SERVER_KEY || ''
}

/** Fan-out completo de push (VAPID + FCM) — usado pelos lembretes e digest. */
export async function sendPushAll(client: DbClient, userIds: string[], title: string, body: string, link: string): Promise<{ sent: number; failed: number; status: string }> {
  if (!userIds.length) return { sent: 0, failed: 0, status: 'no_recipients' }
  const web = await sendPushWeb(client, userIds, title, body, link)
  const fcmKey = await getFcmServerKey(client)
  if (fcmKey) {
    const fcm = await sendPushFcm(client, fcmKey, userIds, title, body, link)
    return { sent: web.sent + fcm.sent, failed: web.failed + fcm.failed, status: web.status === 'sent' || fcm.sent ? 'sent' : web.status }
  }
  return web
}
