// Carsai LMS — Chatbot IA multi-provedor com contexto do banco de dados
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession } from '@/lib/session'
import type { Profile, Course } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface ChatMsg { role: 'user' | 'assistant' | 'system'; content: string }

async function getSessionUser() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return { user: null as Profile | null }
  if (session.demo) {
    const { loadDemo } = await import('@/lib/demo-store')
    const p = loadDemo().profiles.find((u) => (u as { id?: string }).id === session.u) as unknown as Profile
    return { user: p || null }
  }
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    return { user: su?.profile || null }
  }
  return { user: null as Profile | null }
}

async function getChatbotConfig(): Promise<Record<string, unknown>> {
   
  const res = await db().from('site_settings').select('*').then((r: any) => r)
  const rows = (res.data || []) as { key: string; value: unknown }[]
  const cfg: Record<string, unknown> = {}
  for (const row of rows) cfg[row.key] = row.value
  return cfg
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

 
async function callProvider(cfg: Record<string, any>, messages: ChatMsg[]): Promise<string> {
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')

  if (provider === 'zai') {
    // Z.ai (GLM) via z-ai-web-dev-sdk — disponível por defeito
    try {
       
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
         
        messages: messages as any,
        ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
      })
      return completion.choices[0]?.message?.content || 'Não consegui gerar uma resposta.'
    } catch (e) {
      return `⚠️ Provedor Z.ai indisponível: ${e instanceof Error ? e.message : 'erro'}. Configure outro provedor nas Configurações → Chatbot.`
    }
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
    if (!base) return 'Provedor não configurado corretamente.'
    url = `${base}/chat/completions`
    headers['Authorization'] = `Bearer ${apiKey}`
    body = { model: model || 'gpt-4o-mini', messages, max_tokens: 1024, temperature: 0.7 }
  }

  const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '')
    return `⚠️ Erro do provedor (${resp.status}): ${txt.slice(0, 200)}`
  }
  const json = await resp.json()
  if (provider === 'gemini') {
    return json?.candidates?.[0]?.content?.parts?.[0]?.text || 'Resposta vazia do provedor.'
  }
  return json?.choices?.[0]?.message?.content || 'Resposta vazia do provedor.'
}

export async function POST(req: NextRequest) {
  const { messages } = await req.json().catch(() => ({ messages: [] }))
  if (!Array.isArray(messages) || !messages.length) return NextResponse.json({ error: 'Mensagens ausentes' }, { status: 400 })

  const { user } = await getSessionUser()
  const cfg = await getChatbotConfig()

  if (cfg.chatbot_enabled === false && user?.role !== 'admin') {
    return NextResponse.json({ error: 'Chatbot desactivado pelo administrador.' }, { status: 403 })
  }

  const systemParts: string[] = [
    String(cfg.chatbot_system_prompt || 'És o assistente virtual do Carsai LMS. Responde de forma amigável e útil.'),
    String(cfg.chatbot_sources || ''),
    `\n\n## Contexto actual da base de dados (gerado em ${new Date().toLocaleString('pt-PT')}):\n${await buildDbContext(user)}`,
  ]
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

  const reply = await callProvider(cfg, payload)
  return NextResponse.json({ reply, provider: cfg.chatbot_provider || 'zai' })
}
