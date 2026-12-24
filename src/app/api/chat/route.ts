// Carsai Academy — Chatbot IA multi-provedor (CarsaiBot) com contexto do banco de dados e da página actual
// v2.13: RAG próprio — responde com base nos chunks indexados dos cursos (embeddings → busca lexical)
// v2.86: núcleo extraído para src/lib/chatbot-engine.ts — o MESMO cérebro
// responde no widget do site e no Discord (/chat e /lms chat).
// v2.166 (EJ): MULTI-PROVEDORES — prioritário na BD → fallbacks (activos com
// chave, pela ordem da lista); timeout por provedor + orçamento global; o
// provedor que respondeu fica no evento done (rodapé do widget); o motor GGUF
// local saiu (instável no serverless).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { callProviderDetailed, providerChain } from '@/lib/ai-provider'
import { entryEndpoint, entryModel, entryLabel, type ProviderEntry } from '@/lib/ai-catalog'
import { getChatbotConfig, buildDbContext, retrieveKnowledge, realTimeTools, logChat, pageKnowledge, linksGuidance, handoffGuidance, detectEscalation, replyNeedsHandoff, escalateToHumans, type ChatMsg } from '@/lib/chatbot-engine'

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

// v2.37/v2.86: getChatbotConfig / buildDbContext / retrieveKnowledge / realTimeTools /
// logChat vivem em @/lib/chatbot-engine (partilhados com o bot do Discord);
// a cadeia de provedores (callProviderDetailed / providerChain) vive em @/lib/ai-provider.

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

/** SDK Z.ai — devolve o texto completo (o stream do SDK é não-standard); 1 chunk no SSE.
 *  Só corre quando a entrada z.ai está SEM chave (custo zero; com chave na BD a
 *  entrada fala OpenAI-compatível com o endpoint dela). */
async function* iterZaiSdk(messages: ChatMsg[], model: string): AsyncGenerator<string> {
  const ZAI = (await import('z-ai-web-dev-sdk')).default
  const zai = await ZAI.create()
  const completion: unknown = await zai.chat.completions.create({
    messages: messages as never,
    ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
  })
  const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
  if (content) yield content
}

/** Streaming OpenAI-compatível de UMA entrada — timeout por provedor: nenhuma
 *  tentativa prende o pedido quando há fallbacks à espera. */
async function* iterOpenAICompat(entry: ProviderEntry, messages: ChatMsg[]): AsyncGenerator<string> {
  const resp = await fetch(`${entryEndpoint(entry)}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(entry.api_key ? { Authorization: `Bearer ${entry.api_key}` } : {}) },
    body: JSON.stringify({ model: entryModel(entry), messages, max_tokens: 1024, temperature: 0.7, stream: true }),
    signal: AbortSignal.timeout(45_000),
  })
  if (!resp.ok || !resp.body) {
    const txt = await resp.text().catch(() => '')
    throw new Error(`HTTP ${resp.status}${txt ? ` — ${txt.slice(0, 120).trim()}` : ''}`)
  }
  yield* iterUpstreamSSE(resp, 'openai')
}

/** Streaming Gemini de UMA entrada. */
async function* iterGeminiStream(entry: ProviderEntry, messages: ChatMsg[]): AsyncGenerator<string> {
  const url = `${entryEndpoint(entry)}/models/${entryModel(entry)}:streamGenerateContent?alt=sse&key=${entry.api_key}`
  const resp = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
    }),
    signal: AbortSignal.timeout(45_000),
  })
  if (!resp.ok || !resp.body) {
    const txt = await resp.text().catch(() => '')
    throw new Error(`HTTP ${resp.status}${txt ? ` — ${txt.slice(0, 120).trim()}` : ''}`)
  }
  yield* iterUpstreamSSE(resp, 'gemini')
}

/** Gerador principal (v2.166 EJ): prioritário → fallbacks (activos com chave,
 *  pela ordem da lista). O motivo de cada falha acumula no erro final; o
 *  provedor que respondeu fica no meta.engine (rodapé do widget). */
async function* streamProvider(cfg: Record<string, any>, messages: ChatMsg[], meta?: { engine: string }): AsyncGenerator<string> {
  const chain = providerChain(cfg)
  let emitted = false
  const reasons: string[] = []
  const t0 = Date.now()
  const BUDGET_MS = 50_000

  for (const entry of chain) {
    if (Date.now() - t0 > BUDGET_MS && reasons.length) break // sem tempo para outra tentativa
    try {
      const iter = entry.kind === 'gemini'
        ? iterGeminiStream(entry, messages)
        : entry.kind === 'zai' && !entry.api_key
          ? iterZaiSdk(messages, entryModel(entry))
          : iterOpenAICompat(entry, messages)
      let got = false
      for await (const d of iter) { got = true; emitted = true; if (meta) meta.engine = entryLabel(entry); yield d }
      if (got) break
      reasons.push(`${entryLabel(entry)}: resposta vazia`)
    } catch (e) {
      reasons.push(`${entryLabel(entry)}: ${e instanceof Error ? e.message.slice(0, 120) : 'falhou'}`)
    }
  }

  if (!emitted) throw new Error(reasons.length ? `no_provider:${reasons.join(' · ').slice(0, 180)}` : 'no_provider')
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
    String(cfg.chatbot_system_prompt || 'És o CarsaiBot, o assistente virtual oficial do Carsai Academy. Responde de forma amigável, concisa e útil; usa português de Moçambique por defeito, mas responde no idioma do utilizador.'),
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
    // v2.166 (EJ): meta.engine é preenchido pelo gerador com o provedor que
    // realmente respondeu (prioritário ou um dos fallbacks)
    const meta = { engine: '' }
    const gen = streamProvider(cfg, payload, meta)
    return sseStream(gen, '', (full) => {
      logChat(user?.id || null, lastUser, full, meta.engine || 'none', page.route)
      // v2.162 (ED): a resposta admite que não conseguiu ajudar → alerta à equipa
      if (!askedHuman && replyNeedsHandoff(full)) {
        escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site' })
      }
    }, meta)
  }

  // v2.166 (EJ): caminho não-streaming — cadeia prioritário → fallbacks com o
  // rótulo do provedor que respondeu
  const det = await callProviderDetailed(cfg, payload)
  const reply = det.text
  // sem IA disponível → 503 com código 'no_provider' (traduzido no widget)
  if (!reply) {
    logChat(user?.id || null, lastUser, '', 'none', page.route)
    return NextResponse.json({ error: 'no_provider' }, { status: 503 })
  }
  logChat(user?.id || null, lastUser, reply, det.provider || 'none', page.route)
  // v2.162 (ED): a resposta admite que não conseguiu ajudar → alerta à equipa
  if (!askedHuman && replyNeedsHandoff(reply)) {
    escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site' })
  }
  return NextResponse.json({ reply, provider: det.provider })
}
