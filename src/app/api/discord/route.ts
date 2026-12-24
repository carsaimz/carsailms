// Carsai Academy — v2.38: teste do webhook do Discord (admin)
// POST { action: 'test', webhook? } — envia mensagem de teste no webhook configurado
// (ou no passado no corpo, ainda não guardado). Nunca expõe o webhook guardado.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { loadDiscordCfg, discordSend } from '@/lib/discord'

export const dynamic = 'force-dynamic'

async function isAdmin(): Promise<boolean> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'discord_test', 6, 60_000)
  if (limited) return limited
  if (!(await isAdmin())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })

  const body = (await req.json().catch(() => ({}))) as { action?: string; webhook?: string }
  const cfg = await loadDiscordCfg()
  // webhook passado no corpo (ainda não guardado nas definições) tem prioridade no teste
  const webhook = String(body.webhook || '').trim() || cfg.webhook
  if (!webhook) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 400 })
  if (!/^https:\/\/(canary\.|ptb\.)?discord(app)?\.com\/api\/webhooks\//.test(webhook)) {
    return NextResponse.json({ ok: false, error: 'invalid_url' }, { status: 400 })
  }

  const ok = await discordSend({ ...cfg, webhook }, {
    title: '✅ Teste de integração — Carsai Academy',
    description: 'Se vês esta mensagem no canal, a ligação entre a plataforma e o Discord está a funcionar.',
    color: 0x22c55e,
  })
  return NextResponse.json({ ok })
}
