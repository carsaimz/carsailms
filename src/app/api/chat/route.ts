// Carsai LMS — Chatbot IA multi-provedor (CarsaiBot) com contexto do banco de dados e da página actual
// v2.13: RAG próprio — responde com base nos chunks indexados dos cursos (embeddings → busca lexical)
// v2.86: núcleo extraído para src/lib/chatbot-engine.ts — o MESMO cérebro
// responde no widget do site e no Discord (/chat e /lms chat).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { defaultModelFor, envProviderChain } from '@/lib/ai-provider'
import { getChatbotConfig, buildDbContext, retrieveKnowledge, realTimeTools, logChat, callChatProvider, pageKnowledge, linksGuidance, handoffGuidance, detectEscalation, replyNeedsHandoff, escalateToHumans, type ChatMsg } from '@/lib/chatbot-engine'
// v2.164 (EG): o provedor «local» corre o GGUF (LFM2.5-230M) no BACKEND —
// import dinâmico, só carregado quando o admin escolhe esse provedor.

import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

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

// v2.86: getChatbotConfig / buildDbContext / retrieveKnowledge / realTimeTools /
// logChat / callChatProvider vivem em @/lib/chatbot-engine (partilhados com o bot do Discord).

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

/** v2.164 (EG): ponte do gerador do modelo local (promise + onToken) para o
 *  formato AsyncGenerator usado pelo SSE — download/montagem à 1.ª chamada. */
async function* iterLocal(messages: ChatMsg[], modelUri: string): AsyncGenerator<string> {
  const { llmGenerate } = await import('@/lib/server-llm')
  const chunks: string[] = []
  let finished = false
  let failed: unknown = null
  // o payload do modelo de 230M é encurtado: system completo (BD/RAG/página/
  // links) + os últimos 6 turnos — cabe nos 4k de contexto com folga
  const trimmed: ChatMsg[] = [messages[0], ...messages.slice(-6)]
  const p = llmGenerate({
    messages: trimmed,
    modelUri,
    onToken: (t) => chunks.push(t),
  }).then(() => { finished = true }, (e) => { failed = e; finished = true })
  while (true) {
    if (chunks.length) yield chunks.shift() as string
    else if (!finished) await new Promise((r) => setTimeout(r, 25))
    else break
  }
  await p.catch(() => undefined)
  if (failed) throw failed
}

/** Gerador principal (v2.37): provedor configurado → cadeia por env → ERRO explícito.
 *  v2.164 (EG): o provedor «local» roda o GGUF no próprio backend (sem API externa).
 *  Nunca responde localmente no cliente: sem IA disponível, lança 'no_provider' que chega ao
 *  widget como evento de erro (traduzido no cliente com cb.noProvider). */
async function* streamProvider(cfg: Record<string, any>, messages: ChatMsg[]): AsyncGenerator<string> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')
  let emitted = false
  // v2.165 (EI): motivo da falha do provedor configurado — vai no erro final
  // (no_provider:<motivo>) para o widget mostrar a causa real em vez da
  // mensagem genérica «nenhum provedor configurado»
  let failReason = ''

  try {
    if (provider === 'local') {
      try { for await (const d of iterLocal(messages, String(cfg.chatbot_local_url || ''))) { emitted = true; yield d } } catch (e) { failReason = e instanceof Error ? e.message.slice(0, 180) : String(e); console.error('[chat] modelo local falhou:', failReason) }
    } else if (provider === 'zai') {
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

  if (!emitted) throw new Error(failReason ? `no_provider:${failReason}` : 'no_provider')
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

// v2.37/v2.86: caminho não-streaming = callChatProvider do motor partilhado
// (cadeia completa: provedor configurado → env; null quando nenhuma IA responde).

// ─── v2.86: ferramentas em tempo real movidas para @/lib/chatbot-engine ───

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
  // v2.162 (EA): + o texto REAL de páginas institucionais quando a pergunta é sobre elas
  const [dbContext, ragText, toolsText, pagesText] = await Promise.all([
    buildDbContext(user),
    retrieveKnowledge(lastUser, cfg),
    realTimeTools(lastUser),
    pageKnowledge(lastUser),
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

  // v2.162 (EA): a pergunta é sobre uma página institucional → o texto REAL da página
  if (pagesText) systemParts.push(pagesText)

  // v2.74: ferramentas em tempo real (câmbio / tempo / wikipédia) quando a pergunta pede dados vivos
  if (toolsText) systemParts.push(toolsText)

  // v2.162 (EC/ED): regra de LINKS clicáveis + como entregar ao suporte — sempre presentes
  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  systemParts.push(linksGuidance(siteBase))
  systemParts.push(handoffGuidance(siteBase, String(cfg.support_email || '')))

  // v2.162 (ED): pedido explícito de ajuda humana → avisa o bot + alerta a equipa
  const askedHuman = detectEscalation(lastUser)
  if (askedHuman) {
    systemParts.push(`\n## Pedido de ajuda humana\nO utilizador precisa de atenção humana e a equipa JÁ FOI notificada (sino aos administradores + e-mail ao suporte). Reconhece com empatia, diz que a equipa foi alertada e orienta: abrir um ticket em [Clique aqui](${siteBase}/student/support).`)
    escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site' })
  }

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
    return sseStream(gen, provider, (full) => {
      logChat(user?.id || null, lastUser, full, meta.engine, page.route)
      // v2.162 (ED): a resposta admite que não conseguiu ajudar → alerta à equipa
      if (!askedHuman && replyNeedsHandoff(full)) {
        escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site' })
      }
    }, meta)
  }

  const reply = await callChatProvider(cfg, payload)
  // v2.37: sem IA disponível → 503 com código 'no_provider' (traduzido no widget);
  // NUNCA há resposta local — o CarsaiBrain é apenas contexto no system prompt.
  if (!reply) {
    logChat(user?.id || null, lastUser, '', 'none', page.route)
    return NextResponse.json({ error: 'no_provider' }, { status: 503 })
  }
  logChat(user?.id || null, lastUser, reply, String(cfg.chatbot_provider || 'zai'), page.route)
  // v2.162 (ED): a resposta admite que não conseguiu ajudar → alerta à equipa
  if (!askedHuman && replyNeedsHandoff(reply)) {
    escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site' })
  }
  return NextResponse.json({ reply, provider: cfg.chatbot_provider || 'zai' })
}
