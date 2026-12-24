// Carsai Academy — v2.85: registo dos comandos /lms e /chat na aplicação Discord (admin)
// POST {} — regista o comando /lms (7 subcomandos) + o comando raiz /chat na
// aplicação configurada em Admin → Definições → Discord. Prefere escopo de
// servidor (instantâneo) quando discord_guild_id está definido; senão global
// (pode demorar até ~1 hora a propagar no Discord).
//
// v2.86.1: FIX do erro 50240 «You cannot remove this app's Entry Point command
// in a bulk update operation» — o PUT de sobrescrita em lote DEVE incluir o
// comando de Entry Point (type 4) que a aplicação já tiver; antes do PUT
// buscamos os comandos existentes e preservamos o(s) do tipo 4 intactos.
// Se o PUT ainda assim falhar, fazemos fallback a POST individual (que NÃO
// apaga nada) para os comandos que faltam.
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

type AnyCmd = Record<string, unknown>

// Campos permitidos num command de escrita (ignora os read-only da resposta GET)
const WRITABLE = ['id', 'type', 'name', 'name_localizations', 'description', 'description_localizations', 'options', 'default_member_permissions', 'dm_permission', 'contexts', 'integration_types', 'handler'] as const

function cleanCmd(c: AnyCmd): AnyCmd {
  const out: AnyCmd = {}
  for (const k of WRITABLE) if (c[k] !== undefined) out[k] = c[k]
  return out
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
  const headers = { Authorization: `Bot ${cfg.botToken}`, 'Content-Type': 'application/json' }

  try {
    // v2.86.1: preservar o comando Entry Point (type 4) — apps com Activities/
    // «primary entry point» rejeitam o bulk overwrite que o remove (code 50240)
    const payload: AnyCmd[] = [LMS_COMMAND, CHAT_COMMAND] as unknown as AnyCmd[]
    try {
      const ex = await fetch(url, { headers: { Authorization: headers.Authorization } })
      if (ex.ok) {
        const list = (await ex.json().catch(() => [])) as AnyCmd[]
        const entry = Array.isArray(list) ? list.filter((c) => c && c.type === 4).map(cleanCmd) : []
        if (entry.length) payload.push(...entry)
      }
    } catch { /* melhor esforço — segue com o PUT normal */ }

    const res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify(payload) })
    if (res.ok) {
      const data = (await res.json().catch(() => [])) as unknown[]
      return NextResponse.json({ ok: true, scope: cfg.guildId ? 'guild' : 'global', count: Array.isArray(data) ? data.length : 0 })
    }

    // Fallback: POST individual não apaga os comandos existentes (o PUT em lote é o único que pode)
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    const created: string[] = []
    const lastErr = detail
    for (const cmd of [LMS_COMMAND, CHAT_COMMAND] as unknown as AnyCmd[]) {
      try {
        const r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(cmd) })
        if (r.ok) created.push(String((cmd as { name?: string }).name || '?'))
        else if (r.status !== 401 && r.status !== 403) {
          const j = (await r.json().catch(() => null)) as { errors?: { name?: { _errors?: string[] } } } | null
          // 50035 = comando já existe com essas opções → considera ok
          if (j && JSON.stringify(j).includes('50035')) created.push(String((cmd as { name?: string }).name || '?'))
        }
      } catch { /* segue */ }
    }
    if (created.length) {
      return NextResponse.json({ ok: true, scope: cfg.guildId ? 'guild' : 'global', count: created.length, via: 'post', detail: lastErr })
    }
    // v2.87.1: 403/404 com escopo de servidor = o bot NÃO está nesse servidor
    // (ou o ID do servidor está errado) — mensagem clara em vez de erro cru
    if ((res.status === 403 || res.status === 404) && cfg.guildId) {
      return NextResponse.json({ ok: false, error: 'bot_not_in_guild', detail: lastErr }, { status: 502 })
    }
    return NextResponse.json({ ok: false, error: res.status === 401 ? 'invalid_token' : `discord_${res.status}`, detail: lastErr }, { status: 502 })
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message.slice(0, 200) : 'network' }, { status: 502 })
  }
}
