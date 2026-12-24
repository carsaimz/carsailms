// Carsai Academy — v2.86: Endpoint de interacções do Discord (BOT INTEGRADO NO SITE)
// O Discord envia POST para aqui quando alguém usa /lms ou /chat — o site responde
// sem servidor externo, sem scripts e sem hospedagem extra. O admin activa em
// Admin → Definições → Discord colando Application ID + Token + Chave pública
// e clicando «Registar comandos /lms».
//
// Fluxo: Discord POST (assinado Ed25519) → PING responde {type:1} → comandos
// respondem {type:5} (deferred, "a pensar…") e o resultado real segue por
// follow-up via after() — nunca estoura o limite de 3 s do Discord.
import { NextRequest, NextResponse, after } from 'next/server'
import { loadDiscordCfg, loadDiscordBotCfg, verifyDiscordSig, runLmsCommand, LMS_COMMAND, CHAT_COMMAND, type LmsEmbed } from '@/lib/discord'

export const dynamic = 'force-dynamic'

const DISCORD_API = 'https://discord.com/api/v10'

type Msg = LmsEmbed | { content: string }

async function followUp(appId: string, token: string, msg: Msg): Promise<void> {
  try {
    const payload: Record<string, unknown> = 'title' in msg
      ? {
          embeds: [{
            title: msg.title.slice(0, 250),
            ...(msg.description ? { description: msg.description.slice(0, 2000) } : {}),
            ...(msg.url ? { url: msg.url } : {}),
            color: msg.color ?? 0xf97316,
            ...(msg.fields?.length ? { fields: msg.fields.slice(0, 10) } : {}),
            footer: { text: 'Carsai Academy · carsailms.vercel.app' },
          }],
        }
      : { content: String(msg.content).slice(0, 2000) }
    await fetch(`${DISCORD_API}/webhooks/${appId}/${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch { /* follow-up best-effort */ }
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('x-signature-ed25519') || ''
  const timestamp = req.headers.get('x-signature-timestamp') || ''

  const [bot, site] = await Promise.all([loadDiscordBotCfg(), loadDiscordCfg()])
  if (!bot.publicKey || !bot.appId || !bot.botToken) {
    return NextResponse.json({ error: 'Bot não configurado — Admin → Definições → Discord' }, { status: 503 })
  }
  if (!verifyDiscordSig(bot.publicKey, signature, timestamp, body)) {
    return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 })
  }

  let ix: {
    type?: number
    token?: string
    member?: { user?: { id?: string; username?: string; global_name?: string | null } }
    user?: { id?: string; username?: string; global_name?: string | null }
    data?: { name?: string; options?: { name?: string; type?: number; value?: string; options?: { name?: string; value?: string }[] }[] }
  }
  try {
    ix = JSON.parse(body)
  } catch {
    return NextResponse.json({ error: 'Payload inválido' }, { status: 400 })
  }

  // 1) PING — o Discord valida o endpoint ao guardar a URL no portal
  if (ix.type === 1) {
    return NextResponse.json({ type: 1 })
  }

  // 2) Comandos de aplicação — /lms <subcomando> e /chat <mensagem> (v2.86)
  if (ix.type === 2 && ix.token && (ix.data?.name === 'lms' || ix.data?.name === 'chat')) {
    const isChat = ix.data.name === 'chat'
    let sub = 'ajuda'
    const subOpts: Record<string, string> = {}
    if (isChat) {
      // /chat tem as opções ao nível raiz (sem subcomando)
      for (const o of (ix.data.options || [])) if (o?.name) subOpts[String(o.name)] = String(o.value ?? '')
      sub = 'chat'
    } else {
      const top = (ix.data.options || [])[0] || {}
      sub = String(top.name || 'ajuda')
      for (const o of (top.options || [])) if (o?.name) subOpts[String(o.name)] = String(o.value ?? '')
    }
    const du = ix.member?.user ?? ix.user
    const member = du?.id ? { id: String(du.id), name: String(du.global_name || du.username || 'staff') } : null
    const token = ix.token

    // responde logo "a pensar…" (dentro do prazo de 3 s) e resolve depois
    const res = NextResponse.json({ type: 5 })
    after(async () => {
      try {
        const msg = await runLmsCommand(sub, subOpts, member, bot, site)
        await followUp(bot.appId, token, msg)
      } catch {
        await followUp(bot.appId, token, { content: '⚠️ Ocorreu um erro a falar com a plataforma — tenta outra vez.' })
      }
    })
    return res
  }

  return NextResponse.json({ error: 'Tipo de interacção não suportado' }, { status: 400 })
}

// utilidade para o admin confirmar que o endpoint está no ar
export async function GET() {
  const bot = await loadDiscordBotCfg()
  return NextResponse.json({
    ok: true,
    command: `/lms (${LMS_COMMAND.options.length} subcomandos) · ${CHAT_COMMAND.name}`,
    configured: !!(bot.publicKey && bot.appId && bot.botToken),
  })
}
