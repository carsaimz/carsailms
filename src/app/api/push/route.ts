// Carsai Academy — v2.35: Web Push (VAPID)
// POST { action: 'generate_vapid' } — admin: gera par de chaves VAPID e grava nas
//   configurações (push_vapid_public/push_vapid_private) — sem terminal, sem PC.
// POST { action: 'status' }         — admin: indica se as chaves/FCM estão configuradas.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { generateVAPIDKeys } from 'web-push'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

async function isAdmin(): Promise<boolean> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'push', 10, 60_000)
  if (limited) return limited
  if (!(await isAdmin())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const action = String(body.action || '')

  if (action === 'generate_vapid') {
    try {
      const keys = generateVAPIDKeys()
      const client = db()
      await client.from('site_settings').upsert({ key: 'push_vapid_public', value: keys.publicKey } as never)
      await client.from('site_settings').upsert({ key: 'push_vapid_private', value: keys.privateKey } as never)
      return NextResponse.json({ ok: true, public_key: keys.publicKey })
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'Falha ao gerar chaves' }, { status: 500 })
    }
  }

  if (action === 'status') {
    try {
      const { data } = await db().from('site_settings').select('key, value').in('key', ['push_vapid_public', 'push_vapid_private', 'push_fcm_key'])
      const map = new Map(((data || []) as Record<string, unknown>[]).map((r) => [String(r.key), String(r.value ?? '')]))
      const hasVapid = Boolean((map.get('push_vapid_public') || process.env.PUSH_VAPID_PUBLIC_KEY) && (map.get('push_vapid_private') || process.env.PUSH_VAPID_PRIVATE_KEY))
      const hasFcm = Boolean(map.get('push_fcm_key') || process.env.FCM_SERVER_KEY)
      const { count } = await db().from('push_tokens').select('id', { count: 'exact', head: true })
      return NextResponse.json({ ok: true, vapid: hasVapid, fcm: hasFcm, subscriptions: count || 0 })
    } catch (e) {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro' }, { status: 500 })
    }
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}
