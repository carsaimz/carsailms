// Carsai LMS — v2.12: chamada IA não-streaming partilhada (Z.ai SDK → env → OpenAI-compatível → Gemini)
// Usada pela geração assistida de quizzes (/api/quiz-gen). O chat tem a sua própria cadeia
// com streaming em /api/chat — refactor futuro pode unificar os dois.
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
    return {} // banco indisponível — segue com defaults/env
  }
}

async function callZaiViaEnv(messages: ChatMsg[]): Promise<string | null> {
  const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
  const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
  if (!base) return null
  try {
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ messages, max_tokens: 2000, temperature: 0.7 }),
    })
    if (!resp.ok) return null
    const json = await resp.json()
    return json?.choices?.[0]?.message?.content || null
  } catch { return null }
}

// v2.30: modelo por omissão de cada provedor — antes usava sempre
// 'gpt-4o-mini', que NÃO existe na Groq/OpenRouter → HTTP 404 silencioso e
// "nenhum provedor disponível" mesmo com a chave configurada
export const DEFAULT_MODELS: Record<string, string> = {
  zai: 'glm-4.5-flash',
  openai: 'gpt-4o-mini',
  groq: 'llama-3.3-70b-versatile',
  openrouter: 'openai/gpt-4o-mini',
  gemini: 'gemini-2.0-flash',
  custom: 'gpt-4o-mini',
}

export function defaultModelFor(provider: string): string {
  return DEFAULT_MODELS[provider] || 'gpt-4o-mini'
}

/** Igual ao callProvider mas devolve também o MOTIVO da falha de cada tentativa
 *  (v2.30 — diagnóstico: "porque é que diz que não há provedor?").
 *  v2.37: se o provedor configurado falhar, tenta a cadeia de provedores por env. */
export async function callProviderDetailed(cfg: Record<string, any>, messages: ChatMsg[]): Promise<{ text: string | null; error: string | null }> {
  const first = await callConfiguredProviderDetailed(cfg, messages)
  if (first.text) return first
  const configured = String(cfg?.chatbot_provider || 'zai')
  const reasons = [first.error || 'provedor configurado sem resposta']
  for (const name of envProviderChain()) {
    if (configured === name || (configured === 'zai' && name === 'zai-env')) continue // já tentado acima
    const r = await callNamedProvider(name, messages, cfg)
    if (r.text) return r
    reasons.push(`${name}: ${r.error || 'sem resposta'}`)
  }
  return { text: null, error: reasons.join(' · ') }
}

async function callConfiguredProviderDetailed(cfg: Record<string, any>, messages: ChatMsg[]): Promise<{ text: string | null; error: string | null }> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '') || defaultModelFor(provider)
  const reasons: string[] = []

  // v2.164 (EG): provedor «local» — o GGUF (LFM2.5-230M) corre no próprio
  // backend via llama.cpp; nenhuma API externa de IA é chamada. Import dinâmico
  // para o pacote nativo nunca pesar nos caminhos que não o usam.
  if (provider === 'local') {
    try {
      const { llmGenerate } = await import('./server-llm')
      const text = await llmGenerate({ messages, modelUri: String(cfg.chatbot_local_url || '') })
      if (text) return { text, error: null }
      reasons.push('modelo local: resposta vazia')
    } catch (e) {
      reasons.push(`modelo local: ${e instanceof Error ? e.message.slice(0, 140) : 'falhou'}`)
    }
    return { text: null, error: reasons.join(' · ') }
  }

  if (provider === 'zai') {
    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: messages as never,
        ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
      })
      const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
      if (content) return { text: content, error: null }
      reasons.push('Z.ai SDK: resposta vazia')
    } catch (e) {
      reasons.push(`Z.ai SDK: ${e instanceof Error ? e.message.slice(0, 90) : 'indisponível'}`)
    }
    const env = await callZaiViaEnv(messages)
    if (env) return { text: env, error: null }
    reasons.push(process.env.ZAI_BASE_URL ? 'Z.ai env: falhou' : 'Z.ai env: ZAI_BASE_URL não definido')
    // v2.30: chave do painel também serve para a API pública da Z.ai
    if (apiKey) {
      const r = await tryOpenAICompat(`${'https://api.z.ai/api/paas/v4'}`, apiKey, model, messages)
      if (r.text) return r
      if (r.error) reasons.push(`Z.ai API: ${r.error}`)
    }
    return { text: null, error: reasons.join(' · ') }
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  let url = ''
  let body: unknown
  if (provider === 'gemini') {
    if (!apiKey) return { text: null, error: 'Gemini: falta a chatbot_api_key' }
    url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
    body = {
      contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
    }
    const g = await tryGeminiDirect(url, body)
    if (g.text) return g
    return { text: null, error: `gemini: ${g.error || 'resposta vazia'}` }
  }
  const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
  const base = provider === 'custom' ? String(cfg.chatbot_base_url || '').replace(/\/$/, '') : bases[provider]
  if (!base) return { text: null, error: `${provider}: falta o chatbot_base_url` }
  if (!apiKey && provider !== 'custom') return { text: null, error: `${provider}: falta a chatbot_api_key` }
  url = `${base}/chat/completions`
  headers['Authorization'] = `Bearer ${apiKey}`
  body = { model, messages, max_tokens: 2000, temperature: 0.7 }
  const r = await tryOpenAICompat(url, apiKey, model, messages, body, headers)
  if (r.text) return r
  return { text: null, error: r.error ? `${provider}: ${r.error}` : `${provider}: resposta vazia` }
}

/** POST Gemini (formato próprio de resposta: candidates[].content.parts[].text). */
async function tryGeminiDirect(url: string, body: unknown): Promise<{ text: string | null; error: string | null }> {
  try {
    const resp = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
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

/** POST OpenAI-compatível com diagnóstico do erro HTTP (v2.30). */
async function tryOpenAICompat(url: string, _key: string, _model: string, messages: ChatMsg[], body?: unknown, headers?: Record<string, string>): Promise<{ text: string | null; error: string | null }> {
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: headers || { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || { messages, max_tokens: 2000, temperature: 0.7 }),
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

// ─── v2.37: cadeia de fallback por variáveis de ambiente ───
// O chat NÃO tem mais respostas locais (CarsaiBrain só fornece CONTEXTO à IA).
// Se o provedor configurado no painel falhar, tentamos automaticamente os
// provedores que tenham chaves em variáveis de ambiente (Vercel).

/** Provedores com credenciais em variáveis de ambiente, por ordem de tentativa. */
export function envProviderChain(): string[] {
  const list: string[] = []
  if (process.env.ZAI_BASE_URL) list.push('zai-env')
  if (process.env.OPENROUTER_API_KEY) list.push('openrouter')
  if (process.env.GROQ_API_KEY) list.push('groq')
  if (process.env.OPENAI_API_KEY) list.push('openai')
  if (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY) list.push('gemini')
  return list
}

/** Chama um provedor pelo NOME (independente da config do painel) — usado no fallback env. */
export async function callNamedProvider(name: string, messages: ChatMsg[], cfg: Record<string, any> = {}): Promise<{ text: string | null; error: string | null }> {
  switch (name) {
    case 'zai-env': {
      const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
      if (!base) return { text: null, error: 'ZAI_BASE_URL não definido' }
      const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
      const model = process.env.ZAI_MODEL || DEFAULT_MODELS.zai
      return tryOpenAICompat(`${base}/chat/completions`, key, model, messages,
        { model, messages, max_tokens: 2000, temperature: 0.7 },
        { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) })
    }
    case 'openrouter': {
      const key = process.env.OPENROUTER_API_KEY || ''
      if (!key) return { text: null, error: 'OPENROUTER_API_KEY não definida' }
      const model = String(cfg?.chatbot_model || '') || DEFAULT_MODELS.openrouter
      return tryOpenAICompat('https://openrouter.ai/api/v1/chat/completions', key, model, messages,
        { model, messages, max_tokens: 2000, temperature: 0.7 },
        { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` })
    }
    case 'groq': {
      const key = process.env.GROQ_API_KEY || ''
      if (!key) return { text: null, error: 'GROQ_API_KEY não definida' }
      const model = String(cfg?.chatbot_model || '') || DEFAULT_MODELS.groq
      return tryOpenAICompat('https://api.groq.com/openai/v1/chat/completions', key, model, messages,
        { model, messages, max_tokens: 2000, temperature: 0.7 },
        { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` })
    }
    case 'openai': {
      const key = process.env.OPENAI_API_KEY || ''
      if (!key) return { text: null, error: 'OPENAI_API_KEY não definida' }
      const model = String(cfg?.chatbot_model || '') || DEFAULT_MODELS.openai
      return tryOpenAICompat('https://api.openai.com/v1/chat/completions', key, model, messages,
        { model, messages, max_tokens: 2000, temperature: 0.7 },
        { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` })
    }
    case 'gemini': {
      const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || ''
      if (!key) return { text: null, error: 'GEMINI_API_KEY não definida' }
      const model = DEFAULT_MODELS.gemini
      const sys = messages.find((m) => m.role === 'system')?.content || ''
      const body = {
        contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        ...(sys ? { systemInstruction: { parts: [{ text: sys }] } } : {}),
      }
      return tryGeminiDirect(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, body)
    }
    default:
      return { text: null, error: `provedor desconhecido: ${name}` }
  }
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
    const resp = await fetch(`${base.replace(/\/$/, '')}/embeddings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ model, input: text.slice(0, 8000) }),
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
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'models/text-embedding-004', content: { parts: [{ text: text.slice(0, 8000) }] } }),
    })
    if (!resp.ok) return null
    const json = await resp.json()
    const arr = json?.embedding?.values
    return Array.isArray(arr) && arr.length > 0 ? (arr as number[]) : null
  } catch { return null }
}

/**
 * Gera um embedding para o texto usando a cadeia de provedores:
 * cfg (Configurações → Chatbot: openai/custom/gemini) → env ZAI_BASE_URL (OpenAI-compatível).
 * Devolve null quando não há nenhum provedor de embeddings — o RAG cai para busca lexical.
 */
export async function getEmbedding(text: string, cfg?: Record<string, any>): Promise<number[] | null> {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return null
  let c = cfg
  if (!c) { try { c = await getChatbotConfig() } catch { c = {} } }
  const provider = String(c?.chatbot_provider || 'zai')
  const apiKey = String(c?.chatbot_api_key || '')

  // 1) provedor configurado no admin
  if (provider === 'openai') {
    const r = await embedOpenAICompat('https://api.openai.com/v1', apiKey, String(c?.chatbot_embed_model || 'text-embedding-3-small'), clean)
    if (r) return r
  } else if (provider === 'custom' && c?.chatbot_base_url) {
    const r = await embedOpenAICompat(String(c.chatbot_base_url), apiKey, String(c?.chatbot_embed_model || 'text-embedding-3-small'), clean)
    if (r) return r
  } else if (provider === 'gemini') {
    const r = await embedGemini(apiKey, clean)
    if (r) return r
  }

  // 2) variáveis de ambiente (Z.ai / OpenAI-compatível na Vercel)
  const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
  if (base) {
    const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
    const model = process.env.ZAI_EMBED_MODEL || String(c?.chatbot_embed_model || '') || 'text-embedding-3-small'
    const r = await embedOpenAICompat(base, key, model, clean)
    if (r) return r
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
