// Carsai LMS — v2.38: Integração com Discord
// O admin configura o webhook do canal Carsai (Admin → Definições → Discord) e
// a plataforma espelha eventos importantes no servidor da comunidade.
// Eventos activáveis: payments · enrollments · certificates · posts · donations · announcements
// O bot autónomo para o Discord vive em scripts/carsai-discord-bot.mjs (discord.js).

import { db } from './server-db'

export interface DiscordCfg {
  webhook: string
  invite: string
  events: string[]
  raw: Record<string, string>
}

const DEFAULT_EVENTS = ['payments', 'enrollments', 'certificates', 'posts', 'donations']

export async function loadDiscordCfg(): Promise<DiscordCfg> {
  const out: DiscordCfg = { webhook: '', invite: '', events: DEFAULT_EVENTS, raw: {} }
  try {
    const { data } = await db().from('site_settings').select('key, value').in('key', ['discord_webhook_url', 'discord_invite_url', 'discord_events'])
    for (const row of ((data || []) as Record<string, unknown>[])) {
      const k = String(row.key)
      const v = String(row.value ?? '')
      out.raw[k] = v
      if (k === 'discord_webhook_url') out.webhook = v
      if (k === 'discord_invite_url') out.invite = v
      if (k === 'discord_events') {
        const list = v.split(',').map((s) => s.trim()).filter(Boolean)
        if (list.length) out.events = list
      }
    }
  } catch { /* sem BD — desligado */ }
  if (process.env.DISCORD_WEBHOOK_URL && !out.webhook) out.webhook = process.env.DISCORD_WEBHOOK_URL
  if (process.env.DISCORD_INVITE_URL && !out.invite) out.invite = process.env.DISCORD_INVITE_URL
  return out
}

/** Envia um embed para o webhook. Nunca lança — falhas são silenciosas. */
export async function discordSend(cfg: DiscordCfg, embed: {
  title: string
  description?: string
  url?: string
  color?: number
  fields?: { name: string; value: string; inline?: boolean }[]
}): Promise<boolean> {
  if (!cfg.webhook) return false
  try {
    const res = await fetch(cfg.webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'Carsai LMS',
        embeds: [{
          title: embed.title.slice(0, 250),
          ...(embed.description ? { description: embed.description.slice(0, 2000) } : {}),
          ...(embed.url ? { url: embed.url } : {}),
          color: embed.color ?? 0xf97316,
          ...(embed.fields?.length ? { fields: embed.fields.slice(0, 10).map((f) => ({ name: f.name.slice(0, 250), value: f.value.slice(0, 1000), inline: f.inline ?? false })) } : {}),
          footer: { text: 'Carsai LMS · carsailms.vercel.app' },
          timestamp: new Date().toISOString(),
        }],
      }),
    })
    return res.ok
  } catch { return false }
}

/** Espelho dos eventos de dados no Discord (chamado de notifyDataEvent — antes do gate SMTP). */
export async function discordFromDataEvent(table: string, op: string, row: Record<string, unknown>): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    const cfg = await loadDiscordCfg()
    if (!cfg.webhook) return
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const ev = (e: string) => cfg.events.includes(e)

    if (table === 'payments' && ev('payments') && String(row.status) === 'approved') {
      await discordSend(cfg, {
        title: '💰 Pagamento aprovado',
        description: 'Uma nova receita foi confirmada na plataforma.',
        url: `${base}/admin/payments`,
        color: 0x22c55e,
        fields: [
          { name: 'Valor', value: `${row.amount ?? '—'} ${row.currency || 'MZN'}`, inline: true },
          { name: 'Método', value: String(row.method || '—'), inline: true },
          { name: 'Tipo', value: String(row.pay_kind || 'curso'), inline: true },
        ],
      })
      return
    }

    if (table === 'enrollments' && ev('enrollments') && op === 'insert' && String(row.status || 'active') !== 'cancelled') {
      await discordSend(cfg, {
        title: '🎓 Nova inscrição',
        description: 'Um estudante acabou de se inscrever num curso.',
        url: `${base}/courses`,
        color: 0xf97316,
      })
      return
    }

    if (table === 'certificates' && ev('certificates') && op === 'insert') {
      await discordSend(cfg, {
        title: '🏅 Certificado emitido',
        description: `Série \`${String(row.serial || '—')}\` — verificar em ${base}/verify`,
        color: 0xeab308,
      })
      return
    }

    if (table === 'posts' && ev('posts') && String(row.status) === 'published') {
      const slug = row.slug ? String(row.slug) : String(row.id || '')
      await discordSend(cfg, {
        title: `📝 Post publicado: ${String(row.title || '—')}`,
        description: String(row.excerpt || '').slice(0, 300),
        url: `${base}/post/${encodeURIComponent(slug)}`,
        color: 0x3b82f6,
      })
      return
    }

    if (table === 'donations' && ev('donations') && String(row.status) === 'approved') {
      await discordSend(cfg, {
        title: '❤️ Doação aprovada',
        description: 'Obrigado por apoiar a plataforma!',
        url: `${base}/donate`,
        color: 0xef4444,
        fields: [
          { name: 'Valor', value: `${row.amount ?? '—'} ${row.currency || 'MZN'}`, inline: true },
          { name: 'Nome', value: String(row.donor_name || row.anonymous ? 'Anónimo' : row.donor_name || '—'), inline: true },
        ],
      })
      return
    }
  } catch { /* silencioso — Discord nunca derruba fluxos */ }
}

/** Anúncios do staff (Admin → Notificações → Enviar) também chegam ao Discord. */
export async function discordAnnouncement(title: string, message: string, link?: string | null): Promise<void> {
  try {
    const cfg = await loadDiscordCfg()
    if (!cfg.webhook || !cfg.events.includes('announcements')) return
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const url = link ? (link.startsWith('http') ? link : `${base}/${link.replace(/^\//, '')}`) : base
    await discordSend(cfg, {
      title: `📢 ${title}`,
      description: message || undefined,
      url,
      color: 0xf97316,
    })
  } catch { /* silencioso */ }
}
