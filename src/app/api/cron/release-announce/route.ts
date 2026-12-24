// Carsai Academy — v2.136 (AC — roadmap): AVISO DE NOVA VERSÃO (cron diário).
// Quando o hub publica uma release nova (site_settings.app_release_meta),
// TODOS os utilizadores activos recebem UMA notificação in-app + push
// «Nova versão disponível» com o que mudou (ligação para /download-app).
// ── Anti-repetição ─────────────────────────────────────────────────
// site_settings.release_announced_version guarda a última versão anunciada;
// o cron só avisa quando a meta publicada é DIFERENTE. Corridas no mesmo dia,
// falhas parciais e redeploys nunca duplicam o aviso.
// ── Canais ─────────────────────────────────────────────────────────
// in-app (até 2000, em lotes de 500) + push VAPID/FCM via sendPushAll
// (até 500 — o mesmo tecto do envio manual do admin). SEM e-mail de
// propósito: actualização de versão é aviso leve, não transacção.
// v2.161 (DW): o push é sempre activo — sendPushAll já não lê preferências.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { sendPushAll } from '@/lib/push-send'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const ANNOUNCED_KEY = 'release_announced_version'
const META_KEY = 'app_release_meta'
const MAX_INAPP = 2000
const PUSH_CAP = 500
const CHUNK = 500

async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  const hdr = req.headers.get('authorization') || ''
  if (hdr === `Bearer ${secret}`) return true
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  try {
    const client = db()
    const { data: metaRow } = await client.from('site_settings').select('value').eq('key', META_KEY).maybeSingle()
    const meta = (metaRow?.value ?? null) as Record<string, unknown> | null
    const version = String((meta as { version?: string } | null)?.version || '').trim()
    if (!version) return NextResponse.json({ ok: true, announced: false, reason: 'no_release' })

    const { data: annRow } = await client.from('site_settings').select('value').eq('key', ANNOUNCED_KEY).maybeSingle()
    const announced = String((annRow?.value as string) || '').trim()
    if (announced === version) return NextResponse.json({ ok: true, announced: false, reason: 'already', version })

    // destinatários: contas activas (suspensas ficam fora)
    const { data: people, error } = await client.from('profiles').select('id, status').limit(MAX_INAPP)
    if (error) return NextResponse.json({ ok: false, error: 'Falha ao ler perfis' }, { status: 200 })
    const ids = ((people || []) as { id: string; status?: string }[])
      .filter((p) => String(p.status || '') !== 'suspended')
      .map((p) => p.id)
    if (!ids.length) return NextResponse.json({ ok: true, announced: false, reason: 'no_users' })

    const title = 'Nova versão disponível'
    const message = `A versão ${version} já está publicada — abre a página de download para actualizar a app e ver as novidades.`
    const link = 'download-app'

    // in-app em lotes (insert múltiplo — 1 linha por utilizador)
    let inapp = 0
    for (let i = 0; i < Math.min(ids.length, MAX_INAPP); i += CHUNK) {
      const rows = ids.slice(i, i + CHUNK).map((uid) => ({ user_id: uid, title, message, type: 'info', link }))
      const r = await client.from('notifications').insert(rows as never)
      if (!r.error) inapp += rows.length
    }

    // push (até PUSH_CAP) — v2.161 (DW): sempre activo, sem preferência de desligar
    let push: { sent: number; failed: number; status: string } = { sent: 0, failed: 0, status: 'skipped' }
    try {
      push = await sendPushAll(client, ids.slice(0, PUSH_CAP), title, message, link)
    } catch { /* push nunca bloqueia o anúncio */ }

    await client.from('site_settings').upsert({ key: ANNOUNCED_KEY, value: version } as never)
    return NextResponse.json({ ok: true, announced: true, version, inapp, push: push.sent, push_status: push.status })
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Erro' }, { status: 200 })
  }
}
