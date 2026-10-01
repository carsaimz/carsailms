// Carsai LMS — Chatbot IA multi-provedor (CarsaiBot) com contexto do banco de dados e da página actual
// v2.13: RAG próprio — responde com base nos chunks indexados dos cursos (embeddings → busca lexical)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { getEmbedding, cosineSim, callProviderDetailed, defaultModelFor, envProviderChain, type ChatMsg as ProviderMsg } from '@/lib/ai-provider'
import type { Profile, Course } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface ChatMsg { role: 'user' | 'assistant' | 'system'; content: string }
interface PageCtx { route?: string; params?: Record<string, string>; title?: string; excerpt?: string }

async function getSessionUser() {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return { user: null as Profile | null }
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    return { user: su?.profile || null }
  }
  return { user: null as Profile | null }
}

async function getChatbotConfig(): Promise<Record<string, unknown>> {
  try {
    const res = await db().from('site_settings').select('*').then((r: any) => r)
    const rows = (res.data || []) as { key: string; value: unknown }[]
    const cfg: Record<string, unknown> = {}
    for (const row of rows) cfg[row.key] = row.value
    return cfg
  } catch {
    return {} // banco indisponível — segue com defaults
  }
}

/** v2.10: regista a conversa em chat_logs para o painel admin (fire-and-forget — nunca falha o chat). */
function logChat(userId: string | null, question: string, reply: string, provider: string, route?: string): void {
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

async function buildDbContext(user: Profile | null): Promise<string> {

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
async function retrieveKnowledge(question: string, cfg: Record<string, unknown>): Promise<string> {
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

/**
 * v2.37 — CarsaiBrain deixa de responder: é apenas FONTE DE CONTEXTO.
 * O dbContext (catálogo, pontos, streak) e os trechos RAG vão no system prompt
 * para a IA real usar; sem provedor disponível, devolvemos erro explícito
 * ('no_provider') em vez de respostas locais.
 */

// ─── v2.9: streaming (token a token) ─────────────────────────

/** Converte uma resposta SSE upstream (OpenAI/Gemini) num gerador de deltas. */
async function* iterUpstreamSSE(resp: Response, kind: 'openai' | 'gemini'): AsyncGenerator<string> {
  const reader = resp.body?.getReader()
  if (!reader) return
  const decoder = new TextDecoder()
  let buf = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() || ''
      for (const line of lines) {
        const s = line.trim()
        if (!s.startsWith('data:')) continue
        const payload = s.slice(5).trim()
        if (!payload || payload === '[DONE]') continue
        try {
          const json = JSON.parse(payload)
          if (kind === 'openai') {
            const delta = json?.choices?.[0]?.delta?.content || json?.choices?.[0]?.message?.content || ''
            if (delta) yield delta as string
          } else {
            const parts = json?.candidates?.[0]?.content?.parts
            const text = Array.isArray(parts) ? parts.map((p: { text?: string }) => p?.text || '').join('') : ''
            if (text) yield text
          }
        } catch { /* chunk parcial — ignora */ }
      }
    }
  } finally {
    try { reader.releaseLock() } catch { /* ignore */ }
  }
}

/** Streaming OpenAI-compatível (Z.ai env, OpenAI, Groq, OpenRouter, custom). */
async function* streamOpenAICompat(base: string, key: string, model: string, messages: ChatMsg[]): AsyncGenerator<string> {
  const resp = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({ model, messages, max_tokens: 1024, temperature: 0.7, stream: true }),
  })
  if (!resp.ok || !resp.body) throw new Error(`upstream ${resp.status}`)
  yield* iterUpstreamSSE(resp, 'openai')
}

/** SDK Z.ai — devolve o texto completo (o stream do SDK é não-standard); 1 chunk no SSE. */
async function* iterSdkStream(messages: ChatMsg[], model: string): AsyncGenerator<string> {
  const ZAI = (await import('z-ai-web-dev-sdk')).default
  const zai = await ZAI.create()
  const completion: unknown = await zai.chat.completions.create({
    messages: messages as never,
    ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
  })
  const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
  if (content) yield content
}

/** Gerador principal (v2.37): provedor configurado → cadeia por env → ERRO explícito.
 *  Nunca responde localmente: sem IA disponível, lança 'no_provider' que chega ao
 *  widget como evento de erro (traduzido no cliente com cb.noProvider). */
async function* streamProvider(cfg: Record<string, any>, messages: ChatMsg[]): AsyncGenerator<string> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')
  let emitted = false

  try {
    if (provider === 'zai') {
      try { for await (const d of iterSdkStream(messages, model)) { emitted = true; yield d } } catch (e) { console.error('[chat] zai SDK falhou:', e instanceof Error ? e.message : e) }
      if (!emitted) {
        const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
        const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
        if (base) {
          try { for await (const d of streamOpenAICompat(base, key, model || 'glm-4.5-flash', messages)) { emitted = true; yield d } } catch (e) { console.error('[chat] zai env falhou:', e instanceof Error ? e.message : e) }
        }
      }
      // a key do painel admin funciona também no provider Z.ai (GLM público)
      if (!emitted && apiKey) {
        try { for await (const d of streamOpenAICompat('https://api.z.ai/api/paas/v4', apiKey, model || 'glm-4.5-flash', messages)) { emitted = true; yield d } } catch (e) { console.error('[chat] zai admin-key falhou:', e instanceof Error ? e.message : e) }
      }
    } else if (provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:streamGenerateContent?alt=sse&key=${apiKey}`
      const resp = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
          systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
        }),
      })
      if (resp.ok) { for await (const d of iterUpstreamSSE(resp, 'gemini')) { emitted = true; yield d } }
      else console.error(`[chat] gemini HTTP ${resp.status}`)
    } else {
      const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
      const base = provider === 'custom' ? String(cfg.chatbot_base_url || '') : bases[provider]
      if (base) {
        try {
          // modelo por omissão por provedor (Groq/OpenRouter não têm gpt-4o-mini)
          for await (const d of streamOpenAICompat(base, apiKey, model || defaultModelFor(provider), messages)) { emitted = true; yield d }
        } catch (e) { console.error(`[chat] ${provider} falhou:`, e instanceof Error ? e.message : e) }
      } else {
        console.error(`[chat] provider ${provider} sem base URL configurada`)
      }
    }
  } catch (e) { console.error('[chat] stream geral:', e instanceof Error ? e.message : e) }

  // v2.37: fallback por variáveis de ambiente (qualquer provedor com chave)
  if (!emitted) {
    for (const name of envProviderChain()) {
      if (name === provider || (provider === 'zai' && name === 'zai-env')) continue // já tentado acima
      try {
        for await (const d of streamNamedProvider(name, messages)) { emitted = true; yield d }
        if (emitted) { console.error(`[chat] respondido via fallback env: ${name}`); break }
      } catch (e) { console.error(`[chat] fallback env ${name} falhou:`, e instanceof Error ? e.message : e) }
    }
  }

  if (!emitted) throw new Error('no_provider')
}

/** Streaming por NOME de provedor (cadeia env) — usa o modelo por omissão de cada um. */
async function* streamNamedProvider(name: string, messages: ChatMsg[]): AsyncGenerator<string> {
  switch (name) {
    case 'zai-env': {
      const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
      if (!base) return
      const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
      yield* streamOpenAICompat(base, key, process.env.ZAI_MODEL || 'glm-4.5-flash', messages)
      return
    }
    case 'openrouter':
    case 'groq':
    case 'openai': {
      const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
      const keys: Record<string, string> = { openai: process.env.OPENAI_API_KEY || '', groq: process.env.GROQ_API_KEY || '', openrouter: process.env.OPENROUTER_API_KEY || '' }
      if (!keys[name]) return
      yield* streamOpenAICompat(bases[name], keys[name], defaultModelFor(name), messages)
      return
    }
    case 'gemini': {
      const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || ''
      if (!key) return
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${key}`
      const resp = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
          systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
        }),
      })
      if (resp.ok) yield* iterUpstreamSSE(resp, 'gemini')
      return
    }
    default: return
  }
}

/** Resposta SSE com deltas de texto para o widget; acumula o texto e chama onDone no fim. */
function sseStream(gen: AsyncGenerator<string>, provider: string, onDone?: (full: string) => void, meta?: { engine: string }): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`))
      let full = ''
      try {
        for await (const chunk of gen) { full += chunk; send({ t: chunk }) }
        send({ done: true, provider, engine: meta?.engine || provider })
      } catch (e) {
        // v2.37: erros viajam com a mensagem real (ex.: 'no_provider' — traduzido no widget)
        try { send({ done: true, error: e instanceof Error && e.message ? e.message : 'Erro durante a resposta' }) } catch { /* cliente desconectou */ }
      }
      try { onDone?.(full) } catch { /* log nunca falha o stream */ }
      try { controller.close() } catch { /* ignore */ }
    },
  })
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}

/** v2.37: caminho não-streaming — usa callProviderDetailed (cadeia completa:
 *  provedor configurado → env). Devolve null quando NENHUMA IA responde —
 *  o POST devolve 503 'no_provider'; não há resposta local. */
async function callProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string | null> {
  const r = await callProviderDetailed(cfg, messages as ProviderMsg[])
  if (!r.text) console.error(`[chat] sem IA disponível: ${r.error}`)
  return r.text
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
async function realTimeTools(question: string): Promise<string> {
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

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'chat', 20, 5 * 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({ messages: [] }))
  const { messages } = body as { messages: ChatMsg[] }
  const page = (body.page || {}) as PageCtx
  if (!Array.isArray(messages) || !messages.length) return NextResponse.json({ error: 'Mensagens ausentes' }, { status: 400 })

  const { user } = await getSessionUser()
  const cfg = await getChatbotConfig()
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || ''

  if (cfg.chatbot_enabled === false && user?.role !== 'admin') {
    return NextResponse.json({ error: 'Chatbot desactivado pelo administrador.' }, { status: 403 })
  }

  // v2.74: contexto da BD, RAG e ferramentas públicas correm EM PARALELO
  const [dbContext, ragText, toolsText] = await Promise.all([
    buildDbContext(user),
    retrieveKnowledge(lastUser, cfg),
    realTimeTools(lastUser),
  ])

  const systemParts: string[] = [
    String(cfg.chatbot_system_prompt || 'És o CarsaiBot, o assistente virtual oficial do Carsai LMS. Responde de forma amigável, concisa e útil; usa português de Moçambique por defeito, mas responde no idioma do utilizador.'),
    String(cfg.chatbot_sources || ''),
    `\n\n## Contexto actual da base de dados (gerado em ${new Date().toLocaleString('pt-PT')}):\n${dbContext}`,
  ]

  if (ragText) {
    systemParts.push(
      `\n## Base de conhecimento Carsai (trechos reais indexados das aulas)\n${ragText}\n\nUse estes trechos como fonte prioritária quando responderem à pergunta — cite o nome da aula/curso de onde tirou a informação. Se nenhum trecho for relevante, ignore-os.`,
    )
  }

  // v2.74: ferramentas em tempo real (câmbio / tempo / wikipédia) quando a pergunta pede dados vivos
  if (toolsText) systemParts.push(toolsText)

  // Contexto da página onde o utilizador está (ajuda o bot a explicar o que está no ecrã)
  if (page.route || page.title || page.excerpt) {
    const safeParams = Object.entries(page.params || {})
      .filter(([, v]) => typeof v === 'string' && v.length <= 80)
      .map(([k, v]) => `${k}=${v}`).join('&') || '—'
    const excerpt = String(page.excerpt || '').slice(0, 1500)
    systemParts.push(
      `\n## Página actual onde o utilizador está\n- Rota: ${page.route || '—'} ${safeParams !== '—' ? `(${safeParams})` : ''}\n- Título da página: ${page.title || '—'}\n- Conteúdo visível na página (recorte):\n${excerpt}\n\nUsa este contexto para dar respostas específicas sobre aquilo que o utilizador está a ver nesta página (ex.: nome do curso, preço, secção, formulário) e para o orientar nos próximos passos.`,
    )
  }

  if (user?.role === 'admin') {
    systemParts.push('\nO utilizador actual é ADMINISTRADOR. Pode responder perguntas de análise com base nas estatísticas acima. Seja conciso e factual.')
  } else if (user) {
    systemParts.push('\nO utilizador está autenticado — personalize as respostas com os dados dele quando relevante. Nunca reveja dados de outros utilizadores.')
  } else {
    systemParts.push('\nO utilizador é um visitante público. Ajude com informações sobre cursos, inscrições e pagamentos. Convide-o a criar conta.')
  }

  const payload: ChatMsg[] = [
    { role: 'system', content: systemParts.join('\n') },
    ...messages.slice(-12).map((m: ChatMsg) => ({ role: m.role, content: String(m.content).slice(0, 4000) })),
  ]

  // v2.9: streaming token a token (SSE) quando o cliente pede stream
  if (body.stream === true) {
    const provider = String(cfg.chatbot_provider || 'zai')
    const meta = { engine: provider }
    const gen = streamProvider(cfg, payload)
    return sseStream(gen, provider, (full) =>
      logChat(user?.id || null, lastUser, full, meta.engine, page.route), meta)
  }

  const reply = await callProvider(cfg, payload)
  // v2.37: sem IA disponível → 503 com código 'no_provider' (traduzido no widget);
  // NUNCA há resposta local — o CarsaiBrain é apenas contexto no system prompt.
  if (!reply) {
    logChat(user?.id || null, lastUser, '', 'none', page.route)
    return NextResponse.json({ error: 'no_provider' }, { status: 503 })
  }
  logChat(user?.id || null, lastUser, reply, String(cfg.chatbot_provider || 'zai'), page.route)
  return NextResponse.json({ reply, provider: cfg.chatbot_provider || 'zai' })
}
