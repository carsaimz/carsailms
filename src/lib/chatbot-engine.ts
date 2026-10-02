// Carsai LMS — v2.86: Motor do chatbot IA partilhado (site + Discord)
// Extracted from src/app/api/chat/route.ts so the SAME CarsaiBot (same config,
// same DB context, same RAG over lessons, same real-time tools and same
// provider chain) answers both in the on-site widget and on the Discord
// /chat command. Pure server-side module — never throws to callers.
import { db } from './server-db'
import { getChatbotConfig, callProviderDetailed, getEmbedding, cosineSim, type ChatMsg } from './ai-provider'
import type { Profile, Course } from './types'

export { getChatbotConfig }
export type { ChatMsg }

export const DEFAULT_CHATBOT_PROMPT = 'És o CarsaiBot, o assistente virtual oficial do Carsai LMS. Responde de forma amigável, concisa e útil; usa português de Moçambique por defeito, mas responde no idioma do utilizador.'

/** v2.10: regista a conversa em chat_logs para o painel admin (fire-and-forget — nunca falha o chat). */
export function logChat(userId: string | null, question: string, reply: string, provider: string, route?: string): void {
  try {
    void db().from('chat_logs').insert({
      user_id: userId,
      question: String(question).slice(0, 4000),
      reply: String(reply || '').slice(0, 8000),
      provider,
      page_route: route || null,
    } as never).then(() => undefined, () => undefined)
  } catch { /* silencioso — log nunca bloqueia o chat */ }
}

export async function buildDbContext(user: Profile | null): Promise<string> {
  const q = async (t: string) => (await db().from(t).select('*').then((r: any) => r)).data as Record<string, unknown>[]
  try {
    const [courses, cats, enrollments, profiles] = await Promise.all([
      q('courses'), q('categories'), q('enrollments'), q('profiles'),
    ])
    const published = courses.filter((c) => c.status === 'published') as unknown as Course[]
    const lines: string[] = []
    lines.push(`## Catálogo de cursos (${published.length} publicados):`)
    for (const c of published.slice(0, 20)) {
      const price = c.is_free ? 'GRATUITO' : `${c.discount_price || c.price} ${c.currency}`
      const students = enrollments.filter((e) => e.course_id === c.id).length
      lines.push(`- ${c.title} | Nível: ${c.level} | Preço: ${price} | Alunos: ${students} | Categoria: ${cats.find((k) => k.id === c.category_id)?.name || '—'} | ${c.short_description || ''}`)
    }
    lines.push(`## Categorias: ${cats.map((k) => k.name).join(', ')}`)
    lines.push(`## Plataforma: ${profiles.length} utilizadores registados, ${enrollments.length} inscrições totais.`)
    if (user) {
      const mine = enrollments.filter((e) => e.student_id === user.id)
      lines.push(`## Dados do utilizador actual (${user.full_name}, role: ${user.role}):`)
      lines.push(`- Inscrições: ${mine.map((e) => { const c = courses.find((x) => x.id === e.course_id); return `${c?.title} (${e.progress}% concluído)` }).join('; ') || 'nenhuma ainda'}`)
      // v2.12: contexto de gamificação — o bot pode motivar e orientar ("faltam X pontos para a próxima medalha")
      try {
        const [ptsRow, streakRow, allPts, badgeRows] = await Promise.all([
          db().from('user_points').select('points').eq('user_id', user.id).maybeSingle(),
          db().from('study_streaks').select('current_streak, longest_streak').eq('user_id', user.id).maybeSingle(),
          db().from('user_points').select('points, user_id').order('points', { ascending: false }).limit(200),
          db().from('user_badges').select('id, badge_id, badges(name)').eq('user_id', user.id),
        ])
        const pts = Number((ptsRow.data as unknown as { points?: number } | null)?.points || 0)
        const streak = Number((streakRow.data as unknown as { current_streak?: number } | null)?.current_streak || 0)
        const ranked = ((allPts.data || []) as unknown as { points: number; user_id: string }[]).filter((r) => r.points > pts).length
        const badges = ((badgeRows.data || []) as unknown as { badges?: { name?: string } }[]).map((b) => b.badges?.name).filter(Boolean)
        const nextThreshold = [100, 500, 1000, 2500].find((n) => n > pts)
        lines.push(`- Gamificação: ${pts} pontos (posição ~#${ranked + 1} no ranking), sequência de estudo: ${streak} dia(s), medalhas conquistadas: ${badges.length ? badges.join(', ') : 'nenhuma ainda'}`)
        if (nextThreshold) lines.push(`- Próximo marco de pontos: ${nextThreshold} (faltam ${nextThreshold - pts}) — pode mencionar isto para motivar o utilizador quando relevante`)
      } catch { /* gamificação indisponível — ignora */ }
      if (user.role === 'admin') {
        const pays = await q('payments')
        const approved = pays.filter((p) => p.status === 'approved')
        lines.push(`## Estatísticas admin: receita total = ${approved.reduce((s, p) => s + Number(p.amount || 0), 0)} MZN; pagamentos pendentes = ${pays.filter((p) => p.status === 'pending').length}; utilizadores por role: admin=${profiles.filter((p) => p.role === 'admin').length}, instrutor=${profiles.filter((p) => p.role === 'instructor').length}, estudante=${profiles.filter((p) => p.role === 'student').length}`)
      }
    }
    return lines.join('\n')
  } catch {
    return '(contexto do banco indisponível)'
  }
}

/**
 * v2.13 — RAG próprio: recupera trechos reais das aulas indexadas.
 * 1) embeddings (se houver provedor): cosine entre a pergunta e os chunks;
 * 2) sem embeddings: busca lexical via RPC search_knowledge (tsvector pt).
 * Devolve o bloco de contexto ou '' quando nada é relevante/índice vazio.
 */
export async function retrieveKnowledge(question: string, cfg: Record<string, unknown>): Promise<string> {
  try {
    const CLEAN = (s: string) => String(s || '').replace(/\s+/g, ' ').trim()
    const q = CLEAN(question)
    if (q.length < 3) return ''

    type Chunk = { id: string; course_id: string | null; source: string; title: string; content: string; embedding?: number[] | string | null }
    let picked: Chunk[] = []

    const vec = await getEmbedding(q, cfg)
    if (vec) {
      const res = await db().from('knowledge_chunks').select('id, course_id, source, title, content, embedding').limit(800)
      const all = ((res.data || []) as unknown as Chunk[])
        .map((c) => ({ ...c, embedding: typeof c.embedding === 'string' ? (JSON.parse(c.embedding) as number[]) : c.embedding }))
        .filter((c) => Array.isArray(c.embedding) && c.embedding.length > 0)
      picked = all
        .map((c) => ({ c, s: cosineSim(vec, c.embedding as number[]) }))
        .filter((x) => x.s >= 0.3)
        .sort((a, b) => b.s - a.s)
        .slice(0, 6)
        .map((x) => x.c)
    }
    if (!picked.length) {
      // busca lexical (funciona sem nenhum provedor de embeddings)
      const res = await db().rpc('search_knowledge', { p_query: q, p_limit: 6 } as never)
      picked = ((res.data || []) as unknown as Chunk[])
    }
    if (!picked.length) return ''

    // títulos dos cursos para referência
    const ids = [...new Set(picked.map((p) => p.course_id).filter(Boolean) as string[])]
    const titles = new Map<string, string>()
    if (ids.length) {
      const r = await db().from('courses').select('id, title').in('id', ids)
      for (const row of ((r.data || []) as unknown as { id: string; title: string }[])) titles.set(row.id, row.title)
    }

    const lines = picked.map((p, i) => {
      const course = p.course_id ? titles.get(p.course_id) : null
      const where = course ? ` · curso: ${course}` : ''
      return `[${i + 1}] ${p.title}${where}${p.source === 'course' ? ' (apresentação)' : ''}\n${CLEAN(p.content).slice(0, 900)}`
    })
    return lines.join('\n\n')
  } catch { return '' }
}

// ─── v2.74: FERRAMENTAS em tempo real com APIs PÚBLICAS (sem chave, com timeout, nunca falham o chat) ───
const WX_CODE: Record<number, string> = {
  0: 'céu limpo', 1: 'essencialmente limpo', 2: 'parcialmente nublado', 3: 'nublado',
  45: 'nevoeiro', 48: 'nevoeiro com geada', 51: 'chuvisco leve', 53: 'chuvisco', 55: 'chuvisco intenso',
  61: 'chuva leve', 63: 'chuva', 65: 'chuva forte', 66: 'chuva gelada', 67: 'chuva gelada forte',
  71: 'neve leve', 73: 'neve', 75: 'neve forte', 77: 'grãos de neve',
  80: 'pancadas leves', 81: 'pancadas de chuva', 82: 'pancadas violentas',
  85: 'pancadas de neve', 95: 'trovoada', 96: 'trovoada com granizo', 99: 'trovoada com granizo forte',
}

async function fetchJson(url: string, ms = 4000): Promise<unknown> {
  try {
    const c = new AbortController()
    const tm = setTimeout(() => c.abort(), ms)
    const r = await fetch(url, { signal: c.signal, cache: 'no-store', headers: { 'User-Agent': 'CarsaiLMS/2.74 (+carsailms.vercel.app)' } })
    clearTimeout(tm)
    if (!r.ok) return null
    return await r.json()
  } catch { return null }
}

/** Câmbio do dia — open.er-api.com (gratuito, sem chave). Base USD → cruzadas para MZN. */
async function toolFx(): Promise<string | null> {
  const j = await fetchJson('https://open.er-api.com/v6/latest/USD') as { rates?: Record<string, number>; time_last_update_utc?: string } | null
  const r = j?.rates
  if (!j || !r?.MZN) return null
  const f = (v?: number) => (v && Number.isFinite(v) ? v.toLocaleString('pt-PT', { maximumFractionDigits: 2 }) : '—')
  const cross = (code: string) => (r[code] ? r.MZN / r[code] : undefined)
  const parts = [
    `1 USD = ${f(r.MZN)} MZN`,
    `1 EUR = ${f(cross('EUR'))} MZN`,
    `1 GBP = ${f(cross('GBP'))} MZN`,
    `1 ZAR = ${f(cross('ZAR'))} MZN`,
    `1 BRL = ${f(cross('BRL'))} MZN`,
  ]
  const upd = (j.time_last_update_utc || '').trim()
  return `- Câmbio de hoje (fonte: open.er-api.com${upd ? `; actualizado: ${upd}` : ''}):\n  ${parts.join(' · ')}`
}

/** Meteorologia actual + máx/mín de hoje — Open-Meteo (gratuito, sem chave).
 *  Geocodificação: Open-Meteo → Nominatim/OSM → coords de Maputo por omissão. */
async function geolocate(city: string): Promise<{ lat: number; lon: number; place: string } | null> {
  const g = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`, 3500) as { results?: { latitude: number; longitude: number; name: string; country?: string }[] } | null
  const r0 = g?.results?.[0]
  if (r0) return { lat: r0.latitude, lon: r0.longitude, place: `${r0.name}${r0.country ? `, ${r0.country}` : ''}` }
  const n = await fetchJson(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`, 3500) as { lat: string; lon: string; display_name: string }[] | null
  const r1 = Array.isArray(n) ? n[0] : null
  if (r1) return { lat: Number(r1.lat), lon: Number(r1.lon), place: r1.display_name.split(',').slice(0, 2).join(',') }
  return null
}

async function toolWeather(question: string): Promise<string | null> {
  let city = 'Maputo'
  const m = question.match(/(?:em|no|na|para|de|in|at)\s+([A-ZÀ-Þ][\wÀ-ÿ'’\- ]{1,28})/)
  if (m) city = m[1].trim().replace(/\s+(hoje|amanhã|agora|today|tomorrow|agora mesmo)$/i, '').slice(0, 40) || 'Maputo'
  const loc = await geolocate(city)
  const lat = loc?.lat ?? -25.9655
  const lon = loc?.lon ?? 32.5832
  const place = loc ? loc.place : `${city} (sem geocodificação — valores de Maputo)`
  const w = await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`) as { current?: Record<string, number>; daily?: Record<string, number[]> } | null
  const c = w?.current
  if (!c) return null
  const desc = WX_CODE[c.weather_code as number] || 'condição não catalogada'
  const max = w?.daily?.temperature_2m_max?.[0]
  const min = w?.daily?.temperature_2m_min?.[0]
  return `- Tempo em ${place} (fonte: Open-Meteo, neste momento): ${Math.round(c.temperature_2m)}°C, ${desc}, humidade ${Math.round(c.relative_humidity_2m)}%, vento ${Math.round(c.wind_speed_10m)} km/h${max != null ? `, máx/mín de hoje: ${Math.round(max)}°/${min != null ? Math.round(min) : '—'}°` : ''}`
}

/** Conhecimento geral — Wikipédia PT (REST summary) com fallback DuckDuckGo Instant Answer
 *  (ambos gratuitos e sem chave; o DDG devolve abstract tipicamente da Wikipédia EN — o modelo traduz). */
async function toolWiki(question: string): Promise<string | null> {
  let topic = question
    .replace(/^.*?(?:quem (?:é|foi|são)|o que (?:é|são)|wikip[eé]dia|biografia|história de|história do|história da|who (?:is|was)|what (?:is|are))\s+/i, '')
    .replace(/[?¿!¡.]+$/, '')
    .trim()
    .slice(0, 80)
  if (!topic || topic.length < 2) topic = question.replace(/[?¿!¡.]+$/, '').trim().slice(0, 80)
  if (!topic) return null
  const s = await fetchJson(`https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&srlimit=1&format=json`, 3500) as { query?: { search?: { title: string }[] } } | null
  const title = s?.query?.search?.[0]?.title
  if (title) {
    const sum = await fetchJson(`https://pt.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`, 3500) as { extract?: string; content_urls?: { desktop?: { page?: string } } } | null
    if (sum?.extract) {
      const url = sum.content_urls?.desktop?.page ? ` (${sum.content_urls.desktop.page})` : ''
      return `- Wikipédia «${title}»${url}: ${sum.extract.slice(0, 700)}`
    }
  }
  // fallback: DuckDuckGo Instant Answer (sem chave)
  const ddg = await fetchJson(`https://api.duckduckgo.com/?q=${encodeURIComponent(topic)}&format=json&no_html=1&skip_disambig=1&t=carsailms`, 4000) as { Heading?: string; AbstractText?: string; AbstractURL?: string } | null
  if (ddg?.AbstractText) return `- ${ddg.Heading || topic} (fonte: DuckDuckGo/Wikipédia${ddg.AbstractURL ? ` — ${ddg.AbstractURL}` : ''}): ${ddg.AbstractText.slice(0, 700)}`
  return null
}

/** Detecta intenção na pergunta e recolhe (em paralelo) só as ferramentas relevantes. */
export async function realTimeTools(question: string): Promise<string> {
  const q = question.toLowerCase()
  const jobs: Promise<string | null>[] = []
  if (/(câmbio|cambio|cotaç|cotac|taxa de|dólar|dolar|dollar|euro|rand|meticai|metical|usd|eur\b|mzn|zar|gbp|moeda|exchange|divisa)/i.test(q)) jobs.push(toolFx())
  if (/(tempo|clima|meteorolog|previsão|previsao|chuva|temperatura|weather|forecast|húmidade|humidade)/i.test(q)) jobs.push(toolWeather(question))
  if (/(quem (é|foi|são)|o que (é|são)|wikip[eé]dia|biografia|história de|história do|história da|who (is|was)|what (is|are))/i.test(q)) jobs.push(toolWiki(question))
  if (!jobs.length) return ''
  const out = (await Promise.all(jobs)).filter(Boolean) as string[]
  if (!out.length) return ''
  return `\n## Ferramentas em tempo real (dados públicos recolhidos AGORA)\n${out.join('\n')}\n\nSe estes dados responderem à pergunta, usa-os e menciona a fonte e que são em tempo real. Se não forem relevantes, ignora-os silenciosamente.`
}

/** Monta o system prompt a partir do contexto já recolhido (BD + RAG + ferramentas). */
export function buildSystemPrompt(cfg: Record<string, unknown>, parts: { dbContext: string; ragText: string; toolsText: string; extra: string[] }): string {
  const out: string[] = [
    String(cfg.chatbot_system_prompt || DEFAULT_CHATBOT_PROMPT),
    String(cfg.chatbot_sources || ''),
    `\n\n## Contexto actual da base de dados (gerado em ${new Date().toLocaleString('pt-PT')}):\n${parts.dbContext}`,
  ]
  if (parts.ragText) {
    out.push(`\n## Base de conhecimento Carsai (trechos reais indexados das aulas)\n${parts.ragText}\n\nUse estes trechos como fonte prioritária quando responderem à pergunta — cite o nome da aula/curso de onde tirou a informação. Se nenhum trecho for relevante, ignore-os.`)
  }
  if (parts.toolsText) out.push(parts.toolsText)
  for (const e of parts.extra) out.push(e)
  return out.join('\n')
}

/** Caminho não-streaming — cadeia completa (provedor configurado → env). */
export async function callChatProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string | null> {
  const r = await callProviderDetailed(cfg, messages)
  if (!r.text) console.error(`[chat-engine] sem IA disponível: ${r.error}`)
  return r.text
}

// ─── v2.86 — CarsaiBot no DISCORD (/chat e /lms chat) ────────────────
// Mesmo cérebro do widget do site: config do painel, contexto da BD, RAG das
// aulas, ferramentas em tempo real e cadeia de provedores. Rate-limit simples
// em memória por utilizador do Discord (a instância serverless é reutilizada).

const DISCORD_CHAT_LIMIT = 10
const DISCORD_CHAT_WINDOW = 5 * 60_000
const discordChatHits = new Map<string, number[]>()

export function discordChatThrottled(discordUserId: string): boolean {
  const now = Date.now()
  const arr = (discordChatHits.get(discordUserId) || []).filter((t) => now - t < DISCORD_CHAT_WINDOW)
  if (arr.length >= DISCORD_CHAT_LIMIT) {
    discordChatHits.set(discordUserId, arr)
    return true
  }
  arr.push(now)
  discordChatHits.set(discordUserId, arr)
  return false
}

export interface DiscordChatResult { ok: boolean; text: string; throttled?: boolean }

/** Responde a uma pergunta vinda do Discord com o MESMO chatbot do site. */
export async function answerDiscordChat(question: string, discordName: string, discordUserId: string): Promise<DiscordChatResult> {
  const q = String(question || '').trim()
  if (!q) return { ok: false, text: 'Escreve a tua pergunta: `/chat mensagem:…` (ou `/lms chat mensagem:…`).' }
  if (discordChatThrottled(String(discordUserId || 'anon'))) {
    return { ok: false, throttled: true, text: '⚠️ Estás a falar rápido demais — espera um pouco e tenta outra vez.' }
  }
  const cfg = await getChatbotConfig()
  if (cfg.chatbot_enabled === false) return { ok: false, text: 'O CarsaiBot está desactivado pelo administrador da plataforma.' }
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const [dbContext, ragText, toolsText] = await Promise.all([
    buildDbContext(null),
    retrieveKnowledge(q, cfg),
    realTimeTools(q),
  ])
  const system = buildSystemPrompt(cfg, {
    dbContext,
    ragText,
    toolsText,
    extra: [
      `\n## Canal: Discord\nEstás a responder no Discord, como bot oficial do Carsai LMS. Formata em Markdown do Discord (sem HTML, sem tabelas, sem cabeçalhos #), com um máximo de ~1.800 caracteres. O utilizador chama-se «${discordName || 'membro'}» no Discord e pode não ter conta na plataforma — quando fizer sentido, convida-o a explorar ${base}.`,
    ],
  })
  const messages: ChatMsg[] = [
    { role: 'system', content: system },
    { role: 'user', content: q.slice(0, 1500) },
  ]
  const reply = await callChatProvider(cfg, messages)
  logChat(null, q, reply || '', 'discord', 'discord:/chat')
  if (!reply) return { ok: false, text: '⚠️ A IA não está disponível neste momento — tenta mais tarde ou fala connosco em /lms suporte.' }
  return { ok: true, text: reply }
}
