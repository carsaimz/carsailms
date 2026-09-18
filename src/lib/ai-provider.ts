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

/** Devolve o texto da IA ou null se nenhum provedor responder. */
export async function callProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string | null> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')

  if (provider === 'zai') {
    try {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: messages as never,
        ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
      })
      const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
      if (content) return content
    } catch { /* tenta env */ }
    return await callZaiViaEnv(messages)
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  let url = ''
  let body: unknown
  if (provider === 'gemini') {
    if (!apiKey) return null
    url = `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent?key=${apiKey}`
    body = {
      contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
    }
  } else {
    const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
    const base = provider === 'custom' ? String(cfg.chatbot_base_url || '').replace(/\/$/, '') : bases[provider]
    if (!base) return null
    url = `${base}/chat/completions`
    headers['Authorization'] = `Bearer ${apiKey}`
    body = { model: model || 'gpt-4o-mini', messages, max_tokens: 2000, temperature: 0.7 }
  }
  try {
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
    if (!resp.ok) return null
    const json = await resp.json()
    if (provider === 'gemini') return json?.candidates?.[0]?.content?.parts?.[0]?.text || null
    return json?.choices?.[0]?.message?.content || null
  } catch { return null }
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
