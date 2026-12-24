// Carsai Academy — v2.86: Integração com Discord (webhook + bot integrado no site + IA /chat)
// O admin configura o webhook do canal Carsai (Admin → Definições → Discord) e
// a plataforma espelha eventos importantes no servidor da comunidade.
// v2.101: SÓ ANÚNCIOS PÚBLICOS chegam ao Discord (regra): courses · posts ·
//   announcements · digest. Mensagens privadas/de grupos, fórum e eventos
//   individuais (pagamentos, inscrições, certificados por aluno, quiz…)
//   NUNCA são enviados — o Discord é o canal PÚBLICO da comunidade.
// v2.159 (DQ/DR): a família pública cresce — trilhas publicadas (paths) e
//   materiais aprovados na loja (materials) também são notícias da comunidade.
// v2.85: BOT INTEGRADO — os comandos /lms passam a responder DIRETAMENTE do site
//   através do endpoint de interacções (/api/discord/interactions) com verificação
//   de assinatura Ed25519. Sem servidor externo, sem correr scripts — o admin cola
//   Application ID + Token + Chave pública nas Definições e clica «Registar comandos».
// v2.86: comando /chat e /lms chat — o MESMO CarsaiBot do site (motor partilhado
//   em chatbot-engine.ts) responde a perguntas no Discord.
// O bot autónomo legado (scripts/carsai-discord-bot.mjs, prefixo !carsai) continua
//   a funcionar para quem o tinha, mas já não é necessário.

import { db } from './server-db'
import { answerDiscordChat } from './chatbot-engine'

export interface DiscordCfg {
  webhook: string
  invite: string
  events: string[]
  raw: Record<string, string>
}

/** v2.85: credenciais do bot integrado (guardadas em site_settings pelo admin). */
export interface DiscordBotCfg {
  appId: string
  botToken: string
  publicKey: string
  guildId: string
  adminIds: string[]
}

const DEFAULT_EVENTS = ['courses', 'posts', 'announcements', 'digest', 'paths', 'materials', 'lives']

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

export async function loadDiscordBotCfg(): Promise<DiscordBotCfg> {
  const out: DiscordBotCfg = { appId: '', botToken: '', publicKey: '', guildId: '', adminIds: [] }
  const keys = ['discord_app_id', 'discord_bot_token', 'discord_public_key', 'discord_guild_id', 'discord_admin_ids']
  try {
    const { data } = await db().from('site_settings').select('key, value').in('key', keys)
    for (const row of ((data || []) as Record<string, unknown>[])) {
      const k = String(row.key)
      const v = String(row.value ?? '').trim()
      if (k === 'discord_app_id') out.appId = v
      if (k === 'discord_bot_token') out.botToken = v
      if (k === 'discord_public_key') out.publicKey = v
      if (k === 'discord_guild_id') out.guildId = v
      if (k === 'discord_admin_ids') out.adminIds = v.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean)
    }
  } catch { /* sem BD — desligado */ }
  if (process.env.DISCORD_APP_ID && !out.appId) out.appId = process.env.DISCORD_APP_ID
  if (process.env.DISCORD_BOT_TOKEN && !out.botToken) out.botToken = process.env.DISCORD_BOT_TOKEN
  if (process.env.DISCORD_PUBLIC_KEY && !out.publicKey) out.publicKey = process.env.DISCORD_PUBLIC_KEY
  if (process.env.DISCORD_GUILD_ID && !out.guildId) out.guildId = process.env.DISCORD_GUILD_ID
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
        username: 'Carsai Academy',
        embeds: [{
          title: embed.title.slice(0, 250),
          ...(embed.description ? { description: embed.description.slice(0, 2000) } : {}),
          ...(embed.url ? { url: embed.url } : {}),
          color: embed.color ?? 0xf97316,
          ...(embed.fields?.length ? { fields: embed.fields.slice(0, 10).map((f) => ({ name: f.name.slice(0, 250), value: f.value.slice(0, 1000), inline: f.inline ?? false })) } : {}),
          footer: { text: 'Carsai Academy · carsailms.vercel.app' },
          timestamp: new Date().toISOString(),
        }],
      }),
    })
    return res.ok
  } catch { return false }
}

const fmtInt = (n: unknown) => Number(n || 0).toLocaleString('pt-PT')

async function profileName(client: ReturnType<typeof db>, id: unknown): Promise<string> {
  if (!id) return '—'
  try {
    const { data } = await client.from('profiles').select('full_name').eq('id', String(id)).maybeSingle()
    return String((data as Record<string, unknown> | null)?.full_name || '—')
  } catch { return '—' }
}

/** Espelho dos eventos de dados no Discord (chamado de notifyDataEvent — antes do gate SMTP).
 *  v2.101 (regra): «nenhuma mensagem dentro da plataforma deve ser ir pro Discord,
 *  só notificações PÚBLICAS e não individuais ou específicas». Restaram APENAS os
 *  anúncios públicos de conteúdo: curso aprovado/publicado e post publicado.
 *  Mensagens privadas/de grupos, fórum, pagamentos, inscrições, certificados
 *  individuais, quiz, trabalhos, etc. NUNCA mais chegam ao Discord.
 *  `extra.prev` (v2.86) traz a linha ANTES do update — transições de estado sem
 *  re-notificar (ex.: curso que já estava publicado não repete anúncio). */
export async function discordFromDataEvent(table: string, op: string, row: Record<string, unknown>, extra?: { prev?: Record<string, unknown> | null }): Promise<void> {
  try {
    if (!row || (op !== 'insert' && op !== 'update')) return
    const cfg = await loadDiscordCfg()
    if (!cfg.webhook) return
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    const ev = (e: string) => cfg.events.includes(e)
    const client = db()

    // v2.101: aprovação de curso = notícia PÚBLICA — «curso X foi adicionado e
    // aprovado com sucesso» (exemplo literal do produto)
    if (table === 'courses' && ev('courses') && String(row.status) === 'published') {
      const prev = extra?.prev as Record<string, unknown> | null | undefined
      if (op === 'update' && prev && String(prev.status) === 'published') return
      const instructor = await profileName(client, row.instructor_id)
      const price = row.is_free ? '🆓 Grátis' : `${row.discount_price ?? row.price ?? 0} ${row.currency || 'MZN'}`
      await discordSend(cfg, {
        title: `✅ Curso aprovado e publicado: ${String(row.title || '—')}`,
        description: `O curso **${String(row.title || '—')}** foi adicionado e aprovado com sucesso — já está disponível no catálogo público.`,
        url: `${base}/course/${encodeURIComponent(String(row.slug || row.id || ''))}`,
        color: 0x22c55e,
        fields: [
          { name: 'Formador', value: instructor, inline: true },
          { name: 'Preço', value: price, inline: true },
        ],
      })
      return
    }

    // conteúdo público do blog (anúncio público — mantido)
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

    // v2.159 (DQ): trilha publicada = notícia pública (só na TRANSIÇÃO para published)
    if (table === 'learning_paths' && ev('paths') && String(row.status) === 'published') {
      const prevP = extra?.prev as Record<string, unknown> | null | undefined
      if (op === 'update' && prevP && String(prevP.status) === 'published') return
      let nCourses = 0
      try {
        const { count } = await client.from('learning_path_items').select('id', { count: 'exact', head: true }).eq('path_id', String(row.id || ''))
        nCourses = count || 0
      } catch { /* contagem opcional */ }
      const lvl = String(row.level || '').trim()
      await discordSend(cfg, {
        title: `🧭 Nova trilha publicada: ${String(row.title || '—')}`,
        description: String(row.short_description || row.description || '').slice(0, 300) || undefined,
        url: `${base}/student/paths`,
        color: 0x8b5cf6,
        fields: [
          ...(nCourses ? [{ name: 'Cursos na trilha', value: String(nCourses), inline: true }] : []),
          ...(lvl ? [{ name: 'Nível', value: lvl, inline: true }] : []),
          ...(row.sequential ? [{ name: 'Ordem', value: 'Sequencial (um curso de cada vez)', inline: true }] : []),
        ],
      })
      return
    }

    // v2.159 (DR): material aprovado entra na LOJA pública = notícia da comunidade
    if (table === 'materials' && ev('materials') && String(row.status) === 'approved') {
      const prevM = extra?.prev as Record<string, unknown> | null | undefined
      if (op === 'update' && prevM && String(prevM.status) === 'approved') return
      const price = Number(row.price) > 0 ? `${row.price} ${row.currency || 'MZN'}` : '🆓 Grátis'
      await discordSend(cfg, {
        title: `🛍️ Novo material na loja: ${String(row.title || '—')}`,
        description: String(row.description || '').slice(0, 300) || undefined,
        url: `${base}/student/materials`,
        color: 0x0ea5e9,
        fields: [
          { name: 'Preço', value: price, inline: true },
          { name: 'Tipo', value: String(row.material_type || '—'), inline: true },
        ],
      })
      return
    }

    // v2.161 (DY): AULA AO VIVO AGENDADA = notícia da comunidade — o anúncio
    // sai no INSERT de uma live com data futura e no UPDATE que muda a data
    // (re-agendamento); re-gravações com a mesma data nunca repetem. Só cursos
    // PUBLICADOS (regra v2.101: o Discord é canal público de conteúdo).
    if (table === 'lessons' && ev('lives') && String(row.lesson_type || '') === 'live') {
      const schedStr = String(row.scheduled_at || '')
      const schedMs = schedStr ? new Date(schedStr).getTime() : 0
      if (!schedMs || schedMs <= Date.now()) return
      const prevL = extra?.prev as Record<string, unknown> | null | undefined
      if (op === 'update' && String(prevL?.scheduled_at || '') === schedStr) return
      const { data: coD } = await client.from('courses').select('title, slug, status').eq('id', String(row.course_id || '')).maybeSingle()
      const courseD = coD as Record<string, unknown> | null
      if (!courseD || String(courseD.status || '') !== 'published') return
      const dL = new Date(schedMs)
      const p2 = (n: number) => String(n).padStart(2, '0')
      const whenD = `${p2(dL.getUTCDate())}/${p2(dL.getUTCMonth() + 1)}/${dL.getUTCFullYear()} ${p2(dL.getUTCHours())}:${p2(dL.getUTCMinutes())} UTC`
      const slugD = String(courseD.slug || row.course_id || '')
      await discordSend(cfg, {
        title: `🔴 Aula ao vivo agendada: ${String(row.title || '—')}`,
        description: `O curso **${String(courseD.title || '—')}** tem uma aula ao vivo a ${whenD}. Marca na agenda — o link da sala está na página do curso.`,
        url: `${base}/course/${encodeURIComponent(slugD)}`,
        color: 0xef4444,
        fields: [
          { name: 'Curso', value: String(courseD.title || '—'), inline: true },
          { name: 'Quando', value: whenD, inline: true },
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

/** v2.86: estatísticas semanais da plataforma — partilhadas pelo digest do Discord e pelo e-mail da equipa. */
export interface PlatformWeeklyStats {
  students: number; enrollments: number; certs: number
  weekEn: number; weekCerts: number; revenue: number; topLine: string
  weekCourses: number // v2.159 (DS): cursos publicados na semana
}

export async function collectPlatformWeeklyStats(): Promise<PlatformWeeklyStats> {
  const client = db()
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString()
  const count = async (t: string, gte = false) => {
    try {
      const q = client.from(t).select('id', { count: 'exact', head: true })
      const { count: n } = gte ? await q.gte('created_at', since) : await q
      return n || 0
    } catch { return 0 }
  }
  const countStudents = async () => {
    try {
      const { count: n } = await client.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student')
      return n || 0
    } catch { return 0 }
  }
  const countWeekCourses = async () => {
    try {
      const { count: n } = await client.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'published').gte('created_at', since)
      return n || 0
    } catch { return 0 }
  }
  const [students, enrollments, certs, weekEn, weekCerts, weekCourses] = await Promise.all([
    countStudents(),
    count('enrollments'),
    count('certificates'),
    count('enrollments', true),
    count('certificates', true),
    countWeekCourses(),
  ])
  let revenue = 0
  try {
    const { data } = await client.from('payments').select('amount, currency').eq('status', 'approved').gte('created_at', since).limit(1000)
    for (const p of ((data || []) as Record<string, unknown>[])) revenue += Number(p.amount) || 0
  } catch { /* sem receita esta semana */ }
  let topLine = '—'
  try {
    const { data } = await client.from('user_points').select('user_id, points').order('points', { ascending: false }).limit(1)
    const top = (data || [])[0] as Record<string, unknown> | undefined
    if (top) topLine = `**${await profileName(client, top.user_id)}** — ${fmtInt(top.points)} pts`
  } catch { /* sem ranking */ }
  return { students, enrollments, certs, weekEn, weekCerts, revenue, topLine, weekCourses }
}

/** v2.85: resumo semanal da plataforma no Discord (evento «digest» — chamado pelo cron). */
export async function discordPlatformDigest(weekKey: string): Promise<boolean> {
  try {
    const cfg = await loadDiscordCfg()
    if (!cfg.webhook || !cfg.events.includes('digest')) return false
    const { students, enrollments, certs, weekEn, weekCerts, revenue, topLine, weekCourses } = await collectPlatformWeeklyStats()
    return await discordSend(cfg, {
      title: `📊 Resumo semanal da plataforma (${weekKey})`,
      color: 0xf97316,
      fields: [
        { name: 'Estudantes', value: fmtInt(students), inline: true },
        { name: 'Inscrições (total)', value: fmtInt(enrollments), inline: true },
        { name: 'Certificados (total)', value: fmtInt(certs), inline: true },
        { name: 'Inscrições na semana', value: fmtInt(weekEn), inline: true },
        { name: 'Certificados na semana', value: fmtInt(weekCerts), inline: true },
        { name: 'Receita aprovada na semana', value: `${fmtInt(revenue)} MZN`, inline: true },
        { name: 'Cursos publicados na semana', value: fmtInt(weekCourses), inline: true }, // v2.159 (DS)
        { name: '🥇 Top estudante', value: topLine, inline: false },
      ],
    })
  } catch { return false }
}

// ══════════════════════════════════════════════════════════════════
// v2.85 — BOT INTEGRADO (endpoint de interacções, sem servidor externo)
// ══════════════════════════════════════════════════════════════════

import crypto from 'crypto'

/**
 * Verifica a assinatura Ed25519 do Discord (headers X-Signature-Ed25519 /
 * X-Signature-Timestamp). A chave pública da aplicação é hex de 32 bytes —
 * constrói-se um SubjectPublicKeyInfo DER à volta dela para o Node verificar.
 */
export function verifyDiscordSig(publicKeyHex: string, sigHex: string, timestamp: string, body: string): boolean {
  try {
    if (!publicKeyHex || !sigHex || !timestamp || !/^[0-9a-f]+$/i.test(sigHex)) return false
    const raw = Buffer.from(publicKeyHex, 'hex')
    if (raw.length !== 32) return false
    const spki = Buffer.concat([Buffer.from('302a300506032b6570032100', 'hex'), raw])
    const key = crypto.createPublicKey({ key: spki, format: 'der', type: 'spki' })
    return crypto.verify(
      null,
      Buffer.concat([Buffer.from(timestamp, 'utf8'), Buffer.from(body, 'utf8')]),
      key,
      Buffer.from(sigHex, 'hex'),
    )
  } catch { return false }
}

/** Definição do comando /lms registado no Discord (subcomandos = tudo sob /lms). */
export const LMS_COMMAND = {
  name: 'lms',
  description: 'Carsai Academy — plataforma de ensino',
  description_localizations: {
    'en-US': 'Carsai Academy — learning platform',
    'es-ES': 'Carsai Academy — plataforma de aprendizaje',
  },
  options: [
    { type: 1, name: 'ajuda', description: 'Lista os comandos do Carsai Academy' },
    { type: 1, name: 'chat', description: 'Fala com o CarsaiBot (IA do site)', options: [{ type: 3, name: 'mensagem', description: 'A tua pergunta para a IA', required: true, max_length: 800 }] },
    { type: 1, name: 'stats', description: 'Estatísticas da plataforma' },
    { type: 1, name: 'cursos', description: 'Últimos cursos publicados', options: [{ type: 3, name: 'busca', description: 'Pesquisa por título ou formador', required: false, max_length: 60 }] },
    { type: 1, name: 'trilhas', description: 'Trilhas de aprendizagem publicadas' }, // v2.159 (DT)
    { type: 1, name: 'materiais', description: 'Novidades da loja de materiais' }, // v2.159 (DT)
    { type: 1, name: 'top', description: 'Ranking de estudantes' },
    { type: 1, name: 'verificar', description: 'Verifica um certificado', options: [{ type: 3, name: 'serial', description: 'Código do certificado (ex.: CARSP-2026-0001)', required: true, max_length: 40 }] },
    { type: 1, name: 'anuncio', description: 'Anúncio do staff (restrito a IDs autorizados)', options: [{ type: 3, name: 'mensagem', description: 'Texto do anúncio', required: true, max_length: 400 }] },
    { type: 1, name: 'suporte', description: 'Contactos e ligações de apoio' },
  ],
} as const

/** v2.86: atalho directo — /chat chama o MESMO CarsaiBot do widget do site. */
export const CHAT_COMMAND = {
  name: 'chat',
  description: 'CarsaiBot — assistente IA do Carsai Academy',
  options: [
    { type: 3, name: 'mensagem', description: 'A tua pergunta (cursos, plataforma, câmbio, tempo, …)', required: true, max_length: 800 },
  ],
} as const

export interface LmsEmbed {
  title: string
  description?: string
  url?: string
  color?: number
  fields?: { name: string; value: string; inline?: boolean }[]
}

const ERR = (t: string): LmsEmbed => ({ title: `⚠️ ${t}`, color: 0xef4444 })

/** Executa um subcomando /lms e devolve a mensagem (embed) para o Discord. */
export async function runLmsCommand(
  sub: string,
  opts: Record<string, string>,
  member: { id: string; name: string } | null,
  bot: DiscordBotCfg,
  site: DiscordCfg,
): Promise<LmsEmbed> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const client = db()
  const orange = 0xf97316

  try {
    switch (sub) {
      case 'chat': {
        // v2.86: o MESMO chatbot do site (config, contexto da BD, RAG das aulas,
        // ferramentas em tempo real e cadeia de provedores) responde no Discord.
        const question = String(opts.mensagem || '').trim()
        if (!question) return ERR('Escreve a tua pergunta: `/lms chat mensagem:…`')
        const r = await answerDiscordChat(question, member?.name || 'membro', member?.id || 'dm')
        if (!r.ok) return ERR(r.text)
        const text = r.text.length > 1900 ? `${r.text.slice(0, 1900)}…` : r.text
        return {
          title: '🤖 CarsaiBot',
          description: text,
          color: 0x8b5cf6,
          url: base,
        }
      }

      case 'ajuda':
      default:
        return {
          title: '🤖 Carsai Academy — Comandos',
          description: [
            '`/chat mensagem` — falar com o CarsaiBot (IA)',
            '`/lms stats` — estatísticas da plataforma',
            '`/lms cursos [busca]` — cursos publicados',
            '`/lms trilhas` — trilhas de aprendizagem',
            '`/lms materiais` — novidades da loja',
            '`/lms top` — ranking de estudantes',
            '`/lms verificar <serial>` — verificar certificado',
            '`/lms anuncio <mensagem>` — anúncio do staff (restrito)',
            '`/lms suporte` — contactos de apoio',
            '',
            `🌐 ${base}`,
          ].join('\n'),
          color: orange,
        }

      case 'stats': {
        const [courses, profiles, certs, enrollments] = await Promise.all([
          client.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'published'),
          client.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
          client.from('certificates').select('id', { count: 'exact', head: true }),
          client.from('enrollments').select('id', { count: 'exact', head: true }),
        ])
        return {
          title: '📊 Carsai Academy — Estatísticas',
          color: orange,
          fields: [
            { name: 'Cursos publicados', value: fmtInt(courses.count), inline: true },
            { name: 'Estudantes', value: fmtInt(profiles.count), inline: true },
            { name: 'Certificados', value: fmtInt(certs.count), inline: true },
            { name: 'Inscrições', value: fmtInt(enrollments.count), inline: true },
          ],
          url: base,
        }
      }

      case 'cursos': {
        const q = String(opts.busca || '').trim()
        let qy = client.from('courses').select('title, slug, price, discount_price, currency, is_free, instructor_id').eq('status', 'published').order('created_at', { ascending: false }).limit(q ? 50 : 5)
        if (q) qy = qy.ilike('title', `%${q}%`)
        const { data } = await qy
        const list = (data || []) as Record<string, unknown>[]
        if (!list.length) return ERR(q ? `Nenhum curso encontrado para "${q}".` : 'Ainda não há cursos publicados.')
        const names = new Map<string, string>()
        const ids = [...new Set(list.map((c) => String(c.instructor_id || '')))].filter(Boolean)
        if (ids.length) {
          const { data: pros } = await client.from('profiles').select('id, full_name').in('id', ids)
          for (const pr of ((pros || []) as Record<string, unknown>[])) names.set(String(pr.id), String(pr.full_name || '—'))
        }
        return {
          title: q ? `📚 Cursos: "${q}"` : '📚 Últimos cursos',
          color: orange,
          description: list.slice(0, 5).map((c) => {
            const price = c.is_free ? '🆓 Grátis' : `**${c.discount_price ?? c.price} ${c.currency || 'MZN'}**`
            return `**[${c.title}](${base}/course/${encodeURIComponent(String(c.slug || c.id))})** — ${price}\n👤 ${names.get(String(c.instructor_id || '')) || '—'}`
          }).join('\n\n'),
        }
      }

      case 'trilhas': {
        // v2.159 (DT): trilhas publicadas — informação pública da comunidade
        const { data: paths } = await client.from('learning_paths').select('title, slug, short_description, level, sequential').eq('status', 'published').order('created_at', { ascending: false }).limit(5)
        const listP = (paths || []) as Record<string, unknown>[]
        if (!listP.length) return ERR('Ainda não há trilhas publicadas.')
        return {
          title: '🧭 Trilhas de aprendizagem',
          color: 0x8b5cf6,
          description: listP.map((p2) => `**${p2.title}**${p2.level ? ` · ${p2.level}` : ''}${p2.sequential ? ' · sequencial' : ''}\n${String(p2.short_description || '').slice(0, 140)}`).join('\n\n'),
          url: `${base}/student/paths`,
        }
      }

      case 'materiais': {
        // v2.159 (DT): novidades da loja — informação pública da comunidade
        const { data: mats } = await client.from('materials').select('title, description, price, currency, material_type').eq('status', 'approved').order('created_at', { ascending: false }).limit(5)
        const listM = (mats || []) as Record<string, unknown>[]
        if (!listM.length) return ERR('A loja de materiais ainda não tem artigos aprovados.')
        return {
          title: '🛍️ Loja de materiais — novidades',
          color: 0x0ea5e9,
          description: listM.map((m2) => {
            const price = Number(m2.price) > 0 ? `**${m2.price} ${m2.currency || 'MZN'}**` : '🆓 Grátis'
            return `**${m2.title}** — ${price}\n${String(m2.description || '').slice(0, 140)}`
          }).join('\n\n'),
          url: `${base}/student/materials`,
        }
      }

      case 'top': {
        const { data: up } = await client.from('user_points').select('user_id, points').order('points', { ascending: false }).limit(10)
        const rows = (up || []) as Record<string, unknown>[]
        if (!rows.length) return ERR('Ranking indisponível — ainda sem pontos atribuídos.')
        const { data: pros } = await client.from('profiles').select('id, full_name').in('id', rows.map((r) => String(r.user_id)))
        const names = new Map(((pros || []) as Record<string, unknown>[]).map((p) => [String(p.id), String(p.full_name || 'Anónimo')]))
        const medal = ['🥇', '🥈', '🥉']
        return {
          title: '🏆 Top estudantes',
          color: 0xeab308,
          description: rows.map((r, i) => `${medal[i] || `**${i + 1}.**`} **${names.get(String(r.user_id)) || 'Anónimo'}** — ${fmtInt(r.points)} pts`).join('\n'),
          url: `${base}/ranking`,
        }
      }

      case 'verificar': {
        const serial = String(opts.serial || '').trim()
        if (!serial) return ERR('Indica o código: `/lms verificar serial:CARSP-2026-0001`')
        const { data } = await client.from('certificates').select('serial, issued_at, user_id, course_id').eq('serial', serial).maybeSingle()
        const c = (data as Record<string, unknown> | null) || null
        if (!c) return { title: `❌ Certificado \`${serial}\` não encontrado`, description: `Confirma o código em ${base}/verify`, color: 0xef4444 }
        const [student, course] = await Promise.all([
          profileName(client, c.user_id),
          client.from('courses').select('title').eq('id', String(c.course_id || '')).maybeSingle(),
        ])
        return {
          title: '✅ Certificado válido',
          color: 0x22c55e,
          url: `${base}/verify?serial=${encodeURIComponent(serial)}`,
          fields: [
            { name: 'Estudante', value: student, inline: true },
            { name: 'Curso', value: String((course.data as Record<string, unknown> | null)?.title || '—'), inline: true },
            { name: 'Emitido', value: String(c.issued_at || '—').slice(0, 10), inline: true },
            { name: 'Série', value: `\`${serial}\``, inline: true },
          ],
        }
      }

      case 'anuncio': {
        if (!member) return ERR('Só disponível num servidor (não em mensagens directas).')
        if (!bot.adminIds.length) return ERR('Anúncios restritos — o admin deve colar os IDs Discord autorizados em Admin → Definições → Discord (campo «IDs Discord do staff»).')
        if (!bot.adminIds.includes(member.id)) return ERR('Sem permissão — só os IDs Discord do staff configurados na plataforma podem anunciar.')
        const msg = String(opts.mensagem || '').trim().slice(0, 400)
        if (!msg) return ERR('Escreve a mensagem: `/lms anuncio mensagem:…`')
        // espelha também no webhook (canal oficial) se o evento «announcements» estiver activo
        void discordAnnouncement(`Anúncio de ${member.name || 'staff'} (via Discord)`, msg, null)
        return {
          title: `📢 Anúncio de ${member.name || 'staff'}`,
          description: msg,
          color: orange,
          url: base,
        }
      }

      case 'suporte': {
        let contact = ''
        try {
          const { data } = await client.from('site_settings').select('key, value').in('key', ['contact_email', 'support_email', 'whatsapp'])
          for (const r of ((data || []) as Record<string, unknown>[])) {
            const v = String(r.value || '')
            if (v) contact += `${r.key === 'whatsapp' ? '📱 WhatsApp' : '✉️'} ${v}\n`
          }
        } catch { /* sem contactos configurados */ }
        return {
          title: '🛟 Apoio — Carsai Academy',
          description: [
            contact || `✉️ ${base}/contact`,
            site.invite ? `💬 Comunidade: ${site.invite}` : '',
            `❓ FAQ: ${base}/faq`,
            `🏅 Verificar certificados: ${base}/verify`,
          ].filter(Boolean).join('\n'),
          color: 0x0ea5e9,
        }
      }
    }
  } catch {
    return ERR('Ocorreu um erro a falar com a plataforma — tenta outra vez.')
  }
}
