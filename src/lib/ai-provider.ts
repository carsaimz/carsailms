// Carsai Academy — chamadas IA partilhadas (chatbot + quiz-gen + qa-suggest + syllabus-import + content-gen + moderação + embeddings)
// v2.12: chamada IA não-streaming partilhada
// v2.166 (EJ): MULTI-PROVEDORES — a lista de provedores vive na BD
// (site_settings.chatbot_providers) com um PROVITÁRIO (chatbot_active_provider)
// e fallback: quando o prioritário falha, os outros ACTIVOS com chave preenchida
// entram pela ordem da lista. Cada provedor traz endpoint/modelo por omissão do
// seu tipo (editáveis) — o z.ai passou a um provedor normal (base URL + chave na
// BD, sem variáveis de ambiente). O motor GGUF local saiu (instável no serverless).
export type { ProviderEntry } from './ai-catalog'
import { PROVIDER_KINDS, providerKindInfo, entryEndpoint, entryModel, entryLabel, type ProviderEntry } from './ai-catalog'

export interface ChatMsg { role: 'user' | 'assistant' | 'system'; content: string }

export async function getChatbotConfig(): Promise<Record<string, unknown>> {
  const { db } = await import('./server-db')
  try {
    const res = await db().from('site_settings').select('*')
    const rows = (res.data || []) as { key: string; value: unknown }[]
    const cfg: Record<string, unknown> = {}
    for (const row of rows) cfg[row.key] = row.value
    return cfg
  } catch {
    return {} // banco indisponível — segue com defaults
  }
}

// ─── v2.166 (EJ): lista de provedores (BD) → cadeia prioritário + fallback ───

const LEGACY_KINDS = PROVIDER_KINDS.map((k) => k.kind)

const KIND_OK = new Set(LEGACY_KINDS)

/** Analisa e saneia site_settings.chatbot_providers (JSON ou já-array). */
function parseProviderEntries(raw: unknown): ProviderEntry[] {
  let list: unknown[] = []
  if (Array.isArray(raw)) list = raw
  else if (typeof raw === 'string' && raw.trim()) {
    try { const p = JSON.parse(raw); if (Array.isArray(p)) list = p } catch { /* valor podre — ignora */ }
  }
  const seen = new Set<string>()
  const out: ProviderEntry[] = []
  for (const it of list.slice(0, 24)) {
    if (!it || typeof it !== 'object') continue
    const o = it as Record<string, unknown>
    const kind = String(o.kind || '').trim()
    if (!KIND_OK.has(kind)) continue
    const id = String(o.id || '').trim().slice(0, 40) || `${kind}-${out.length}`
    if (seen.has(id)) continue
    seen.add(id)
    out.push({
      id,
      kind,
      label: String(o.label || '').trim().slice(0, 60) || providerKindInfo(kind).label,
      base_url: String(o.base_url || '').trim().slice(0, 300),
      api_key: String(o.api_key || '').trim().slice(0, 400),
      model: String(o.model || '').trim().slice(0, 120),
      enabled: o.enabled !== false,
    })
  }
  return out
}

/** Prioritário + fallbacks a partir da config na BD.
 *  Migração: sem lista na BD, semeia UMA entrada a partir das chaves legadas
 *  do painel (chatbot_provider/chatbot_api_key/…). O provedor legado «local»
 *  (GGUF no servidor, retirado) não é semeado. */
export function resolveProviderList(cfg: Record<string, any>): { active: ProviderEntry | null; fallbacks: ProviderEntry[]; entries: ProviderEntry[] } {
  let entries = parseProviderEntries(cfg?.chatbot_providers)
  if (!entries.length) {
    const kind = String(cfg?.chatbot_provider || '')
    if (KIND_OK.has(kind)) {
      const d = providerKindInfo(kind)
      entries = [{
        id: 'legacy',
        kind,
        label: d.label,
        base_url: String(cfg?.chatbot_base_url || '') || d.baseUrl,
        api_key: String(cfg?.chatbot_api_key || ''),
        model: String(cfg?.chatbot_model || '') || d.model,
        enabled: true,
      }]
    }
  }
  const activeId = String(cfg?.chatbot_active_provider || '')
  // prioritário: o escolhido (se activo) ou, sem escolha, o 1.º activo com chave
  let active = entries.find((e) => e.id === activeId && e.enabled) || null
  if (!active) active = entries.find((e) => e.enabled && e.api_key) || null
  // fallback: activos com CHAVE preenchida, pela ordem da lista (fora o prioritário)
  const fallbacks = entries.filter((e) => e.id !== active?.id && e.enabled && e.api_key)
  return { active, fallbacks, entries }
}

/** Cadeia completa: prioritário primeiro, depois os fallbacks. */
export function providerChain(cfg: Record<string, any>): ProviderEntry[] {
  const { active, fallbacks } = resolveProviderList(cfg)
  return [...(active ? [active] : []), ...fallbacks]
}

// ─── chamada NÃO-streaming de UMA entrada ─────────────────────

const CALL_TIMEOUT_MS = 30_000

/** Uma entrada (provedor) — z.ai/openai/groq/openrouter/custom falam OpenAI-compatível; gemini tem formato próprio. */
export async function callProviderEntry(entry: ProviderEntry, messages: ChatMsg[]): Promise<{ text: string | null; error: string | null }> {
  const label = entryLabel(entry)
  // z.ai sem chave → SDK integrada (caminho de custo zero; com chave na BD é
  // uma chamada OpenAI-compatível normal ao endpoint do provedor)
  if (entry.kind === 'zai' && !entry.api_key) {
    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({ messages: messages as never })
      const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
      if (content) return { text: content, error: null }
      return { text: null, error: `${label}: resposta vazia` }
    } catch (e) {
      return { text: null, error: `${label}: ${e instanceof Error ? e.message.slice(0, 120) : 'SDK indisponível'}` }
    }
  }
  if (entry.kind === 'gemini') {
    if (!entry.api_key) return { text: null, error: `${label}: falta a chave da API` }
    const url = `${entryEndpoint(entry)}/models/${entryModel(entry)}:generateContent?key=${entry.api_key}`
    const body = {
      contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
    }
    const r = await tryGeminiDirect(url, body, label)
    return r.text ? { text: r.text, error: null } : { text: null, error: `${label}: ${r.error || 'resposta vazia'}` }
  }
  if (entry.kind === 'custom' && !entry.base_url) return { text: null, error: `${label}: falta o endpoint (base URL)` }
  if (!entry.api_key) return { text: null, error: `${label}: falta a chave da API` }
  const r = await tryOpenAICompat(`${entryEndpoint(entry)}/chat/completions`, entry.api_key, entryModel(entry), messages, undefined, undefined, label)
  return r.text ? { text: r.text, error: null } : { text: null, error: r.error || `${label}: resposta vazia` }
}

/** v2.166 (EJ): cadeia prioritário → fallbacks, com o MOTIVO de cada falha e
 *  o rótulo do provedor que respondeu. */
export async function callProviderDetailed(cfg: Record<string, any>, messages: ChatMsg[]): Promise<{ text: string | null; error: string | null; provider: string }> {
  const chain = providerChain(cfg)
  const reasons: string[] = []
  for (const entry of chain) {
    const r = await callProviderEntry(entry, messages)
    if (r.text) return { text: r.text, error: null, provider: entryLabel(entry) }
    reasons.push(r.error || `${entryLabel(entry)}: sem resposta`)
  }
  return {
    text: null,
    error: reasons.join(' · ') || (chain.length ? 'sem resposta' : 'nenhum provedor configurado na BD'),
    provider: '',
  }
}

/** POST Gemini (formato próprio de resposta: candidates[].content.parts[].text). */
async function tryGeminiDirect(url: string, body: unknown, label = 'gemini'): Promise<{ text: string | null; error: string | null }> {
  try {
    const resp = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    })
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '')
      let detail = txt.slice(0, 140)
      try { detail = String(JSON.parse(txt)?.error?.message || detail) } catch { /* corpo bruto */ }
      return { text: null, error: `HTTP ${resp.status}${detail ? ` — ${detail.trim()}` : ''}` }
    }
    const json = await resp.json()
    return { text: json?.candidates?.[0]?.content?.parts?.[0]?.text || null, error: null }
  } catch (e) {
    return { text: null, error: e instanceof Error ? e.message.slice(0, 120) : 'erro de rede' }
  }
}

/** POST OpenAI-compatível com diagnóstico do erro HTTP. */
export async function tryOpenAICompat(url: string, _key: string, _model: string, messages: ChatMsg[], body?: unknown, headers?: Record<string, string>, label = 'openai'): Promise<{ text: string | null; error: string | null }> {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: headers || { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || { messages, max_tokens: 2000, temperature: 0.7 }),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    })
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '')
      let detail = txt.slice(0, 140)
      try { detail = String(JSON.parse(txt)?.error?.message || detail) } catch { /* corpo bruto */ }
      return { text: null, error: `HTTP ${resp.status}${detail ? ` — ${detail.trim()}` : ''}` }
    }
    const json = await resp.json()
    return { text: json?.choices?.[0]?.message?.content || null, error: json?.choices?.[0]?.message?.content ? null : 'resposta vazia' }
  } catch (e) {
    return { text: null, error: e instanceof Error ? e.message.slice(0, 120) : 'erro de rede' }
  }
}

/** Devolve o texto da IA ou null se nenhum provedor responder. */
export async function callProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string | null> {
  return (await callProviderDetailed(cfg, messages)).text
}

// ─── v2.13: embeddings para a base de conhecimento (RAG) ───────────

/** Similaridade de coseno entre dois vectores (0 = nada a ver, 1 = idênticos). */
export function cosineSim(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length)
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < n; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i] }
  if (!na || !nb) return 0
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

async function embedOpenAICompat(base: string, key: string, model: string, text: string): Promise<number[] | null> {
  try {
    const resp = await fetch(`${base.replace(/\/+$/, '')}/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ model, input: text.slice(0, 8000) }),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    })
    if (!resp.ok) return null
    const json = await resp.json()
    const arr = json?.data?.[0]?.embedding
    return Array.isArray(arr) && arr.length > 0 ? (arr as number[]) : null
  } catch { return null }
}

async function embedGemini(key: string, text: string): Promise<number[] | null> {
  if (!key) return null
  try {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'models/text-embedding-004', content: { parts: [{ text: text.slice(0, 8000) }] } }),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    })
    if (!resp.ok) return null
    const json = await resp.json()
    const arr = json?.embedding?.values
    return Array.isArray(arr) && arr.length > 0 ? (arr as number[]) : null
  } catch { return null }
}

/**
 * Gera um embedding para o texto percorrendo a cadeia de provedores
 * (prioritário → fallbacks): os OpenAI-compatíveis usam /embeddings, o Gemini
 * o seu endpoint próprio. O modelo de embedding continua a ser o
 * chatbot_embed_model (ou text-embedding-3-small) — os modelos de CHAT não
 * servem para embeddings. Devolve null quando nenhum provedor tem embeddings —
 * o RAG cai para busca lexical.
 */
export async function getEmbedding(text: string, cfg?: Record<string, any>): Promise<number[] | null> {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return null
  let c = cfg
  if (!c) { try { c = await getChatbotConfig() } catch { c = {} } }
  const embedModel = String(c?.chatbot_embed_model || '') || 'text-embedding-3-small'
  for (const entry of providerChain(c as Record<string, any>)) {
    if (!entry.api_key) continue
    if (entry.kind === 'gemini') {
      const r = await embedGemini(entry.api_key, clean)
      if (r) return r
    } else {
      const r = await embedOpenAICompat(entryEndpoint(entry), entry.api_key, embedModel, clean)
      if (r) return r
    }
  }
  return null
}

/** Divide texto longo em chunks (~1100 caracteres) respeitando parágrafos, com sobreposição. */
export function chunkText(text: string, maxLen = 1100, overlap = 120): string[] {
  const clean = String(text || '').replace(/\r/g, '').trim()
  if (!clean) return []
  if (clean.length <= maxLen) return [clean]
  const paras = clean.split(/\n{2,}/)
  const chunks: string[] = []
  let cur = ''
  for (const p of paras) {
    if ((cur + '\n\n' + p).length <= maxLen || !cur) {
      cur = cur ? `${cur}\n\n${p}` : p
    } else {
      chunks.push(cur.trim())
      cur = (cur.slice(-overlap) + '\n\n' + p).slice(-maxLen)
    }
  }
  if (cur.trim()) chunks.push(cur.trim())
  // chunk único gigante (parágrafo enorme) — corte duro
  const out: string[] = []
  for (const ch of chunks) {
    if (ch.length <= maxLen * 1.3) out.push(ch)
    else for (let i = 0; i < ch.length; i += maxLen) out.push(ch.slice(i, i + maxLen))
  }
  return out.filter((c) => c.trim().length > 40)
}
