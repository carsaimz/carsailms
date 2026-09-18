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
