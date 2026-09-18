// Carsai LMS — Chatbot IA multi-provedor (CarsaiBot) com contexto do banco de dados e da página actual
// v2.13: RAG próprio — responde com base nos chunks indexados dos cursos (embeddings → busca lexical)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getEmbedding, cosineSim } from '@/lib/ai-provider'
import type { Profile, Course } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface ChatMsg { role: 'user' | 'assistant' | 'system'; content: string }
interface PageCtx { route?: string; params?: Record<string, string>; title?: string; excerpt?: string }

async function getSessionUser() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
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

/** Fallback local: responde por regras + RAG — funciona sem nenhum provedor IA (modelo de recuperação próprio). */
function localFallbackReply(question: string, dbContext: string, ragText = ''): string {
  const q = question.toLowerCase()
  const courseLines = dbContext.split('\n').filter((l) => l.startsWith('- ')).slice(0, 6)
  const has = (...w: string[]) => w.some((x) => q.includes(x))
  let body: string
  if (ragText) {
    // modo de recuperação própria: os trechos indexados respondem directamente
    body = `Encontrei isto no conteúdo dos cursos da plataforma:\n\n${ragText}\n\nConsulte a aula correspondente para o contexto completo. Posso ajudar com mais alguma dúvida sobre os cursos, inscrições ou pagamentos?`
  } else if (has('olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hi')) {
    body = 'Olá! Sou o CarsaiBot. Posso ajudar com cursos, inscrições, pagamentos, certificados e suporte. O que procura?'
  } else if (has('preço', 'preco', 'custo', 'quanto', 'preço', 'price', 'custa')) {
    body = `Eis alguns cursos e preços actuais:\n${courseLines.join('\n') || '(catálogo indisponível)'}\n\nOs preços são em Meticais e os cursos gratuitos aparecem como GRATUITO.`
  } else if (has('inscrev', 'matricul', 'entrar no curso', 'enrol', 'registo', 'registar')) {
    body = 'Para se inscrever: 1) crie a sua conta (ou entre), 2) abra a página do curso, 3) clique em Inscrever-se. Em cursos pagos, siga as instruções e envie o comprovativo — o acesso é activado após confirmação pela equipa.'
  } else if (has('pagamento', 'mpesa', 'm-pesa', 'e-mola', 'mola', 'mkesh', 'm-kesh', 'transferência', 'transferencia', 'pagar')) {
    body = 'Aceitamos M-Pesa, e-Mola, M-Kesh e transferência bancária. Após pagar, envie o comprovativo na página de inscrição; a equipa confirma e o curso é activado de imediato.'
  } else if (has('certificado', 'certificate')) {
    body = 'Ao concluir todas as aulas e atingir a pontuação mínima nos testes, o certificado é emitido automaticamente com código único de verificação — pode descarregá-lo em PDF na área do estudante.'
  } else if (has('contacto', 'suporte', 'apoio', 'email', 'telefone', 'help', 'support')) {
    body = 'Pode falar connosco pela página de Contacto (cria um ticket directamente para a equipa) ou pelo e-mail carimosaidempinda@gmail.com. Respondemos em até 24 horas úteis.'
  } else if (has('formador', 'instrutor', 'ensinar', 'instructor', 'teacher')) {
    body = 'Para ser formador: crie a conta, submeta a candidatura com o seu currículo pela página “Virar Formador” e, após aprovação, publique cursos e ganhe com cada inscrição.'
  } else {
    body = `Aqui está um resumo da plataforma:\n${courseLines.join('\n') || '(catálogo indisponível)'}\n\nPergunte-me sobre preços, inscrições, pagamentos, certificados ou suporte!`
  }
  const tail = ragText
    ? ''
    : '\n\n_Resposta local do CarsaiBot (sem provedor IA configurado). Para respostas completas, configure um provedor nas Configurações → Chatbot._'
  return `${body}${tail}`
}

async function callZaiViaEnv(messages: ChatMsg[]): Promise<string | null> {
  // Fallback produção (Vercel): API OpenAI-compatível com variáveis de ambiente
  const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
  const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
  if (!base) return null
  try {
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ messages, max_tokens: 1024, temperature: 0.7 }),
    })
    if (!resp.ok) return null
    const json = await resp.json()
    return json?.choices?.[0]?.message?.content || null
  } catch {
    return null
  }
}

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

/** Gerador principal: escolhe o melhor caminho de streaming por provedor; fallback local (com RAG). */
async function* streamProvider(cfg: Record<string, any>, messages: ChatMsg[], question: string, dbContext: string, ragText = ''): AsyncGenerator<string> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')
  let emitted = false

  try {
    if (provider === 'zai') {
      try { for await (const d of iterSdkStream(messages, model)) { emitted = true; yield d } } catch { /* tenta env */ }
      if (!emitted) {
        const base = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
        const key = process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || ''
        if (base) {
          try { for await (const d of streamOpenAICompat(base, key, model || 'glm-4.5-flash', messages)) { emitted = true; yield d } } catch { /* fallback local */ }
        }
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
    } else {
      const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
      const base = provider === 'custom' ? String(cfg.chatbot_base_url || '') : bases[provider]
      if (base) {
        try {
          for await (const d of streamOpenAICompat(base, apiKey, model || 'gpt-4o-mini', messages)) { emitted = true; yield d }
        } catch { /* fallback local */ }
      }
    }
  } catch { /* cai para fallback local abaixo */ }

  if (!emitted) yield localFallbackReply(question, dbContext, ragText)
}

/** Resposta SSE com deltas de texto para o widget; acumula o texto e chama onDone no fim. */
function sseStream(gen: AsyncGenerator<string>, provider: string, onDone?: (full: string) => void): Response {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`))
      let full = ''
      try {
        for await (const chunk of gen) { full += chunk; send({ t: chunk }) }
        send({ done: true, provider })
      } catch {
        try { send({ done: true, error: 'Erro durante a resposta' }) } catch { /* cliente desconectou */ }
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

async function callProvider(cfg: Record<string, any>, messages: ChatMsg[], question: string, dbContext: string, ragText = ''): Promise<string> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')

  if (provider === 'zai') {
    // 1) Z.ai (GLM) via z-ai-web-dev-sdk — config em .z-ai-config (projecto, home ou /etc)
    try {

      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({

        messages: messages as any,
        ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
      })
      const content = completion.choices[0]?.message?.content
      if (content) return content
    } catch { /* tenta fallback por variáveis de ambiente */ }
    // 2) Variáveis de ambiente ZAI_BASE_URL / ZAI_API_KEY (produção Vercel)
    const viaEnv = await callZaiViaEnv(messages)
    if (viaEnv) return viaEnv
    // 3) Fallback local por regras + RAG com contexto do banco
    return localFallbackReply(question, dbContext, ragText)
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  let url = ''
  let body: unknown

  if (provider === 'gemini') {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent?key=${apiKey}`
    body = {
      contents: messages.filter((m) => m.role !== 'system').map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
      systemInstruction: { parts: [{ text: messages.find((m) => m.role === 'system')?.content || '' }] },
    }
  } else {
    // OpenAI-compatível: openai, groq, openrouter, custom
    const bases: Record<string, string> = {
      openai: 'https://api.openai.com/v1',
      groq: 'https://api.groq.com/openai/v1',
      openrouter: 'https://openrouter.ai/api/v1',
    }
    const base = provider === 'custom' ? String(cfg.chatbot_base_url || '').replace(/\/$/, '') : bases[provider]
    if (!base) return localFallbackReply(question, dbContext, ragText)
    url = `${base}/chat/completions`
    headers['Authorization'] = `Bearer ${apiKey}`
    body = { model: model || 'gpt-4o-mini', messages, max_tokens: 1024, temperature: 0.7 }
  }

  try {
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '')
      console.error(`[chat] provider ${provider} HTTP ${resp.status}: ${txt.slice(0, 200)}`)
      return localFallbackReply(question, dbContext, ragText)
    }
    const json = await resp.json()
    if (provider === 'gemini') {
      return json?.candidates?.[0]?.content?.parts?.[0]?.text || localFallbackReply(question, dbContext, ragText)
    }
    return json?.choices?.[0]?.message?.content || localFallbackReply(question, dbContext, ragText)
  } catch {
    return localFallbackReply(question, dbContext, ragText)
  }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'chat', 20, 5 * 60_000)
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

  const dbContext = await buildDbContext(user)

  // v2.13: RAG próprio — trechos reais das aulas indexadas (embeddings → busca lexical)
  const ragText = await retrieveKnowledge(lastUser, cfg)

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
    return sseStream(streamProvider(cfg, payload, lastUser, dbContext, ragText), provider, (full) =>
      logChat(user?.id || null, lastUser, full, provider, page.route))
  }

  const reply = await callProvider(cfg, payload, lastUser, dbContext, ragText)
  logChat(user?.id || null, lastUser, reply, String(cfg.chatbot_provider || 'zai'), page.route)
  return NextResponse.json({ reply, provider: cfg.chatbot_provider || 'zai' })
}
