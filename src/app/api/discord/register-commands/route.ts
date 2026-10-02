// Carsai LMS — v2.85: registo dos comandos /lms na aplicação Discord (admin)
// POST {} — regista o comando /lms (com todos os subcomandos) na aplicação
// configurada em Admin → Definições → Discord. Prefere escopo de servidor
// (instantâneo) quando discord_guild_id está definido; senão global (pode
// demorar até ~1 hora a propagar no Discord).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { loadDiscordBotCfg, LMS_COMMAND, CHAT_COMMAND } from '@/lib/discord'

export const dynamic = 'force-dynamic'

const DISCORD_API = 'https://discord.com/api/v10'

async function isAdmin(): Promise<boolean> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

export async function POST(_req: NextRequest) {
  const limited = guard(_req, 'discord_register', 4, 60_000)
  if (limited) return limited
  if (!(await isAdmin())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })

  const cfg = await loadDiscordBotCfg()
  if (!cfg.appId || !cfg.botToken) {
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 400 })
  }

  const base = `${DISCORD_API}/applications/${cfg.appId}`
  const url = cfg.guildId ? `${base}/guilds/${cfg.guildId}/commands` : `${base}/commands`
  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: { Authorization: `Bot ${cfg.botToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify([LMS_COMMAND, CHAT_COMMAND]),
    })
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 300)
      return NextResponse.json({ ok: false, error: res.status === 401 ? 'invalid_token' : `discord_${res.status}`, detail }, { status: 502 })
    }
    const data = (await res.json().catch(() => [])) as unknown[]
    return NextResponse.json({ ok: true, scope: cfg.guildId ? 'guild' : 'global', count: Array.isArray(data) ? data.length : 0 })
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message.slice(0, 200) : 'network' }, { status: 502 })
  }
}
