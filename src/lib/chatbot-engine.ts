// Carsai Academy — v2.86: Motor do chatbot IA partilhado (site + Discord)
// Extracted from src/app/api/chat/route.ts so the SAME CarsaiBot (same config,
// same DB context, same RAG over lessons, same real-time tools and same
// provider chain) answers both in the on-site widget and on the Discord
// /chat command. Pure server-side module — never throws to callers.
import { db } from './server-db'
import { normSiteName } from './utils'
import { getChatbotConfig, callProviderDetailed, getEmbedding, cosineSim, type ChatMsg } from './ai-provider'
import type { Profile, Course } from './types'

export { getChatbotConfig }
export type { ChatMsg }

export const DEFAULT_CHATBOT_PROMPT = 'És o CarsaiBot, o assistente virtual oficial do Carsai Academy. Responde de forma amigável, concisa e útil; usa português de Moçambique por defeito, mas responde no idioma do utilizador.'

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
    const r = await fetch(url, { signal: c.signal, cache: 'no-store', headers: { 'User-Agent': 'CarsaiAcademy/2.74 (+carsailms.vercel.app)' } })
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

/** Monta o system prompt a partir do contexto já recolhido (BD + páginas + RAG + ferramentas).
 *  v2.162: acrescenta `pagesText` (EA) e as regras de LINKS (EC) + handoff (ED) — aplicadas
 *  em TODOS os canais (widget do site e Discord). */
export function buildSystemPrompt(cfg: Record<string, unknown>, parts: { dbContext: string; ragText: string; toolsText: string; pagesText?: string; extra: string[] }): string {
  const out: string[] = [
    String(cfg.chatbot_system_prompt || DEFAULT_CHATBOT_PROMPT),
    String(cfg.chatbot_sources || ''),
    `\n\n## Contexto actual da base de dados (gerado em ${new Date().toLocaleString('pt-PT')}):\n${parts.dbContext}`,
  ]
  if (parts.pagesText) {
    out.push(parts.pagesText)
  }
  if (parts.ragText) {
    out.push(`\n## Base de conhecimento Carsai (trechos reais indexados das aulas)\n${parts.ragText}\n\nUse estes trechos como fonte prioritária quando responderem à pergunta — cite o nome da aula/curso de onde tirou a informação. Se nenhum trecho for relevante, ignore-os.`)
  }
  if (parts.toolsText) out.push(parts.toolsText)
  for (const e of parts.extra) out.push(e)
  out.push(linksGuidance())
  out.push(handoffGuidance(String(SITE_BASE), String(cfg.support_email || '')))
  return out.join('\n')
}

/** Caminho não-streaming — cadeia completa (provedor configurado → env). */
export async function callChatProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string | null> {
  const r = await callProviderDetailed(cfg, messages)
  if (!r.text) console.error(`[chat-engine] sem IA disponível: ${r.error}`)
  return r.text
}

// ─── v2.162 — EA: o bot LÊ páginas reais · EC: links clicáveis · ED: escalação ───

/** Base pública do site (servidor) — para links e instruções de navegação. */
const SITE_BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

/** Converte HTML simples (settings com rich-text) em texto plano legível. */
function htmlToText(s: string): string {
  return String(s || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Normaliza para comparação: minúsculas + sem acentos (ex.: «condições» → «condicoes»). */
function fold(s: string): string {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

type PageKey = 'terms' | 'privacy' | 'dmca' | 'cookies' | 'about' | 'instructor' | 'support' | 'app'

/** Detecta de que página institucional a pergunta trata (×8 idiomas, sem acentos). */
function detectPageIntent(question: string): PageKey | null {
  const q = fold(question)
  if (/\b(termo|termos|condic\w*|utilizac\w*|uso da plataforma|uso do site|terms|conditions|terminos|condiciones|nutzungs|agb|masharti|条款|服务条款|使用条款|شروط|احكام)/.test(q)) return 'terms'
  if (/\b(privacidade|privacy|privacidad|datenschutz|dados pessoais|personal data|datos personales|faragha|隐私|个人信息|خصوصية|بيانات شخصية)/.test(q)) return 'privacy'
  // v2.164 (EH): páginas legais novas — DMCA (direitos de autor) e Cookies
  if (/\b(dmca|copyright|direitos de autor|direitos autorais|autorais|viola(c|ç)(a|ã)o de copyright|obra minha|meu conte[uú]do roubado|takedown|remo(c|ç)(a|ã)o de conte[uú]do|urudhi|版权|侵权|著作权|حقوق النشر|نزع المحتوى)/.test(q)) return 'dmca'
  if (/\b(cookies?|cookie policy|politica de cookies|política de cookies|kuki|kuki za|arquivos de sess(a|ã)o|files de sessi[oó]n|ficheiros de sess[aã]o|كوكيز|ملفات تعريف الارتباط|クッキー|cookies 政策)/.test(q)) return 'cookies'
  if (/\b(quem somos|quem criou|quem e o carsai|sobre a plataforma|sobre o carsai|sobre o site|sobre a empresa|contact(o|ar|os|ar-nos)|contato|falar com a equipa|about (the )?(platform|us|carsai|site)|acerca de(la|lo)? plataforma|ueber (uns|die plattform)|kontakt|kuhusu (sisi|platform)|mawasiliano|关于我们|联系我们|من نحن|اتصل بنا)/.test(q)) return 'about'
  if (/\b(formador(es)?|instrutor(es)?|instructor|ensinar|lecionar|virar formador|ser formador|docente|teacher|become (a )?(teacher|instructor)|mwalimu|kufundisha|讲师|教师|成为一名(教师|讲师)|lehrer|dozierende)/.test(q)) return 'instructor'
  if (/\b(suporte|support|soporte|hilfe|tickets?|assistencia|ajuda humana|msaada|客服|工单|支持|دعم|تذكرة دعم)/.test(q)) return 'support'
  if (/\b(app\b|aplicativo|aplicacao|aplicativos|download|baixar|instalar|descarga(r)?\b|apk\b|programu|应用|下载|安装|تطبيق|تحميل التطبيق)/.test(q)) return 'app'
  return null
}

const PAGE_CACHE = new Map<string, { at: number; text: string }>()
const PAGE_TTL = 10 * 60_000

async function readSettings(): Promise<Record<string, unknown>> {
  try {
    const res = await db().from('site_settings').select('key, value')
    const m: Record<string, unknown> = {}
    for (const row of ((res.data || []) as { key: string; value: unknown }[])) m[String(row.key)] = row.value
    m.site_name = normSiteName(m.site_name)
    return m
  } catch { return {} }
}

/**
 * v2.162 (EA) — O bot lê o conteúdo REAL de uma página institucional.
 * A pergunta («como funcionam os termos?») é mapeada para a página, e o texto
 * EXACTO que a página renderiza (site_settings — a mesma fonte da vista) entra
 * no system prompt com instruções de «onde clicar» + link clicável.
 * Devolve '' quando a pergunta não é sobre nenhuma página conhecida.
 */
export async function pageKnowledge(question: string): Promise<string> {
  try {
    const key = detectPageIntent(question)
    if (!key) return ''
    const hit = PAGE_CACHE.get(key)
    if (hit && Date.now() - hit.at < PAGE_TTL) return hit.text
    const s = await readSettings()
    const site = String(s.site_name || 'Carsai Academy')
    const support = String(s.support_email || '').trim()
    const contact = String(s.contact_email || '').trim()
    const wa = String(s.whatsapp || '').trim()
    let title = ''; let route = ''; let body = ''
    if (key === 'terms') {
      title = 'Termos e Condições'; route = 'terms'
      body = htmlToText(String(s.terms_content || ''))
    } else if (key === 'privacy') {
      title = 'Política de Privacidade'; route = 'privacy'
      body = htmlToText(String(s.privacy_content || ''))
    } else if (key === 'dmca') {
      // v2.164 (EH): a página DMCA é i18n (sem conteúdo custom obrigatório) —
      // o bot recebe um resumo factual com os passos reais e o e-mail do agente
      title = 'DMCA / Direitos de autor'; route = 'dmca'
      body = [
        `A plataforma respeita direitos de autor e responde a notificações DMCA válidas (17 U.S.C. § 512).`,
        `Agente designado: ${contact || support || 'o e-mail de contacto da plataforma'} (assunto: DMCA).`,
        'Notificação válida inclui: identificação da obra; URL exacto do conteúdo; nome, morada, telefone e e-mail do titular ou representante; declaração de boa-fé; declaração de exactidão e autorização; assinatura.',
        'Após notificação válida: avaliação, remoção ou desativação do acesso e aviso ao responsável pelo conteúdo.',
        'Contra-notificação: o responsável pode responder; se válida, o conteúdo pode ser reposto em 10-14 dias úteis salvo acção judicial.',
        'Utilizadores reincidentes perdem a conta.',
      ].join('\n')
    } else if (key === 'cookies') {
      title = 'Política de Cookies'; route = 'cookies'
      body = [
        'A plataforma usa cookies e armazenamento local para: sessão e autenticação (essenciais), segurança, e preferências do utilizador (idioma, tema/ambiente, modo leve, posição do chatbot).',
        'Não há cookies de publicidade rastreante próprios; serviços de terceiros (Google Fonts, Firebase push, processadores de pagamento) podem definir os seus próprios cookies nos seus domínios.',
        'O utilizador controla cookies nas definições do navegador; bloquear os essenciais impede o início de sessão.',
      ].join('\n')
    } else if (key === 'instructor') {
      title = 'Virar formador'; route = 'become-instructor'
      body = htmlToText(String(s.become_instructor_info || ''))
    } else if (key === 'about') {
      title = 'Sobre a plataforma / Contacto'; route = 'about'
      body = [
        `Nome da plataforma: ${site}`,
        htmlToText(String(s.site_tagline || '')),
        htmlToText(String(s.site_description || '')),
        contact ? `E-mail de contacto geral: ${contact}` : '',
        support ? `E-mail de suporte: ${support}` : '',
        wa ? `WhatsApp: ${wa}` : '',
      ].filter(Boolean).join('\n')
    } else if (key === 'support') {
      title = 'Suporte e tickets'; route = 'student/support'
      body = [
        'Como obter ajuda humana na plataforma:',
        '1. Com conta: menu → Suporte → «Novo ticket» — descreve o problema; a equipa responde no mesmo ticket e o estado muda (aberto/respondido/fechado).',
        `2. Por e-mail: ${support || contact || 'o e-mail de suporte indicado na página Sobre'}.`,
        '3. Antes de abrir ticket, o bot (CarsaiBot) responde dúvidas sobre cursos, inscrições, pagamentos e navegação no ícone de chat.',
      ].join('\n')
    } else {
      title = 'Aplicação móvel e desktop'; route = 'download-app'
      body = [
        `${site} tem aplicações nativas publicadas em cada versão:`,
        '- Android: APK assinada (instalável — o navegador pede confirmação depois de baixar).',
        '- Windows e Linux: instaladores desktop.',
        '- Página de download: menu «Aplicação» no site, ou o link abaixo.',
      ].join('\n')
    }
    if (!body || body.length < 20) return ''
    const text = [
      `\n## Conteúdo REAL da página «${title}» (lido agora — é o mesmo texto que a página mostra ao utilizador)`,
      body.slice(0, 3500),
      `\nInstruções: responde com base EXACTA neste texto; diz ao utilizador ONDE clicar (menu/secção/botão) e termina com um link clicável em Markdown: [Clique aqui](${SITE_BASE}/${route}).`,
      'Se a informação pedida não está neste texto, diz que não a encontraste nesta página e orienta para o suporte — NÃO inventes.',
    ].join('\n')
    PAGE_CACHE.set(key, { at: Date.now(), text })
    return text
  } catch { return '' }
}

/** v2.162 (EC) — Regra de LINKS: o bot dá sempre links clicáveis completos. */
export function linksGuidance(base: string = SITE_BASE): string {
  return [
    `\n## Regra de LINKS (obrigatória)`,
    `Sempre que indicares uma página, curso, trilha, publicação ou recurso da plataforma, escreve um link CLICÁVEL completo em Markdown: [Clique aqui](${base}/rota) — nunca deixes só o caminho (ex.: /courses), nunca inventes endereços.`,
    `Rotas úteis: ${base}/courses (catálogo) · ${base}/student/paths (trilhas) · ${base}/student/live (aulas ao vivo) · ${base}/terms (termos) · ${base}/privacy (privacidade) · ${base}/dmca (direitos de autor) · ${base}/cookies (cookies) · ${base}/about (sobre/contacto) · ${base}/student/support (suporte/tickets) · ${base}/download-app (aplicações) · ${base}/post/<slug> (blog) · ${base}/c/<slug> (curso).`,
    `Usa SEMPRE o domínio ${base} — nunca localhost nem domínios inventados.`,
  ].join('\n')
}

/** v2.162 (ED) — Como entregar ao suporte quando o bot não sabe/pode ajudar. */
export function handoffGuidance(base: string = SITE_BASE, supportEmail: string = ''): string {
  return [
    `\n## Quando NÃO souberes ou NÃO puderes ajudar`,
    `Sê honesto: diz que não tens essa informação, desculpa-te brevemente e orienta para ajuda humana: (1) abrir um ticket de suporte — [Clique aqui](${base}/student/support) (menu → Suporte → Novo ticket);${supportEmail ? ` (2) escrever para ${supportEmail}.` : ''}`,
    'Nunca inventes políticas, preços, datas ou factos; nunca prometas acções que só a equipa humana pode fazer (reembolsos, alterações de conta, desbloqueios).',
  ].join('\n')
}

// v2.162 (ED) — deteção de escalação: pedido explícito de humano OU frustração
export function detectEscalation(question: string): boolean {
  const q = fold(question)
  return /(falar com (o |a |um |uma |ao |com a |com o )*(alguem|humano|pessoa|suporte|admin|administrador|atendente|operador|equipa)|talk to (a |the )?(human|person|agent|support|admin|someone)|hablar con (alguien|soporte|una persona|un agente)|parlare con (una persona|il supporto)|preciso de ajuda humana|quero ajuda humana|atendimento humano|human (support|agent)|kuongea na mtu|ongea na mtu|اريد التحدث مع|التحدث مع الدعم|مع موظف الدعم|转人工|人工客服|找人工)/.test(q)
    || /(ninguem (me )?(responde|ajuda|soluciona|resolve)|nao funciona nada|ja tentei tudo|estou (muito )?frustrad|nothing works|tried everything|very frustrated|estoy muy frustrad|nada funciona|si kitu hakifanyi kazi)/.test(q)
}

/** A resposta do bot admite que não conseguiu ajudar → escala também. */
export function replyNeedsHandoff(reply: string): boolean {
  const r = fold(String(reply || ''))
  return /(nao (posso|consigo) (te )?(ajudar|responder|acessar)|nao tenho (essa |esta )?(informacao|informac\w+|acesso|capacidade)|nao sei responder|nao encontrei essa informacao|can(')?t help (you|with)|cannot help (you|with)|i don(')?t have (that|this|access)|no puedo ayudarte|no tengo esa informacion)/.test(r)
}

const ESCALATION_GAP = 30 * 60_000
const escalationHits = new Map<string, number>()

/** Dispara o alerta à equipa (sino in-app + e-mail ao suporte, via mailer com
 *  import dinâmico — evita o ciclo engine→mailer→discord→engine).
 *  Rate-limit: 1 alerta / 30 min por utilizador. Nunca lança, nunca bloqueia. */
export function escalateToHumans(opts: { question: string; userId: string | null; userName: string; route: string; channel: string }): void {
  try {
    const key = opts.userId || `${opts.channel}:${opts.route}`
    const now = Date.now()
    if (now - (escalationHits.get(key) || 0) < ESCALATION_GAP) return
    escalationHits.set(key, now)
    void (async () => {
      try {
        const { notifyBotEscalation } = await import('./mailer')
        await notifyBotEscalation(opts)
      } catch { /* alerta é best-effort */ }
    })()
  } catch { /* nunca bloqueia o chat */ }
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

export interface DiscordChatResult { ok: boolean; text: string; throttled?: boolean; escalate?: boolean }

/** Responde a uma pergunta vinda do Discord com o MESMO chatbot do site.
 *  v2.162: páginas reais (EA), links (EC) e escalação (ED — `escalate: true`
 *  quando o pedido/final da resposta indica ajuda humana). */
export async function answerDiscordChat(question: string, discordName: string, discordUserId: string): Promise<DiscordChatResult> {
  const q = String(question || '').trim()
  if (!q) return { ok: false, text: 'Escreve a tua pergunta: `/chat mensagem:…` (ou `/lms chat mensagem:…`).' }
  if (discordChatThrottled(String(discordUserId || 'anon'))) {
    return { ok: false, throttled: true, text: '⚠️ Estás a falar rápido demais — espera um pouco e tenta outra vez.' }
  }
  const cfg = await getChatbotConfig()
  if (cfg.chatbot_enabled === false) return { ok: false, text: 'O CarsaiBot está desactivado pelo administrador da plataforma.' }
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const [dbContext, ragText, toolsText, pagesText] = await Promise.all([
    buildDbContext(null),
    retrieveKnowledge(q, cfg),
    realTimeTools(q),
    pageKnowledge(q),
  ])
  const extra: string[] = [
    `\n## Canal: Discord\nEstás a responder no Discord, como bot oficial do Carsai Academy. Formata em Markdown do Discord (sem HTML, sem tabelas, sem cabeçalhos #), com um máximo de ~1.800 caracteres. O utilizador chama-se «${discordName || 'membro'}» no Discord e pode não ter conta na plataforma — quando fizer sentido, convida-o a explorar ${base}.`,
  ]
  const askedHuman = detectEscalation(q)
  if (askedHuman) {
    extra.push(`\n## Pedido de ajuda humana\nO utilizador precisa de atenção humana e a equipa JÁ FOI notificada. Reconhece com empatia, diz que a equipa foi alertada e orienta: abrir um ticket de suporte em [Clique aqui](${base}/student/support) — ou o comando «/lms suporte» aqui no Discord.`)
  }
  const system = buildSystemPrompt(cfg, {
    dbContext,
    ragText,
    toolsText,
    pagesText,
    extra,
  })
  const messages: ChatMsg[] = [
    { role: 'system', content: system },
    { role: 'user', content: q.slice(0, 1500) },
  ]
  const reply = await callChatProvider(cfg, messages)
  logChat(null, q, reply || '', 'discord', 'discord:/chat')
  const escalate = askedHuman || replyNeedsHandoff(reply || '')
  if (escalate) {
    escalateToHumans({ question: q, userId: null, userName: discordName || 'membro do Discord', route: 'discord:/chat', channel: 'discord' })
  }
  if (!reply) return { ok: false, text: '⚠️ A IA não está disponível neste momento — tenta mais tarde ou fala connosco em /lms suporte.', escalate }
  return { ok: true, text: reply, escalate }
}
