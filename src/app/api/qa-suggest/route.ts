// Carsai Academy — v2.51 (B-5): sugestão de resposta do CarsaiBot no Q&A
// O FORMADOR (dono do curso) ou admin pede uma sugestão para responder a
// uma dúvida: o servidor pesquisa knowledge_chunks do curso (RAG — RPC
// search_knowledge + trechos do curso) e pede à IA uma resposta curta e
// pedagógica. Fallback honesto: sem IA disponível, devolve o melhor trecho
// do material do curso (prefixado como citação) — nunca inventa conteúdo.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { callProviderDetailed, getChatbotConfig } from '@/lib/ai-provider'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function POST(req: NextRequest) {
  const limited = guard(req, 'qa-suggest', 15, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  const user = session?.t ? await verifySupabaseToken(session.t) : null
  const uid = user?.id || ''
  const isAdmin = user?.profile?.role === 'admin'
  if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const qaId = String(body.qa_id || '')
  if (!qaId) return NextResponse.json({ error: 'qa_id em falta' }, { status: 400 })

  const client = db()
  const qr = await client.from('lesson_qa').select('id, course_id, question, answer').eq('id', qaId).maybeSingle()
  const qa = (qr.data as unknown as { id: string; course_id: string; question: string; answer: string | null } | null) || null
  if (!qa) return NextResponse.json({ error: 'Dúvida não encontrada' }, { status: 404 })

  // permissão: admin ou formador DONO do curso
  if (!isAdmin) {
    const cr = await client.from('courses').select('instructor_id').eq('id', qa.course_id).maybeSingle()
    const owner = (cr.data as unknown as { instructor_id: string } | null)?.instructor_id
    if (owner !== uid) return NextResponse.json({ error: 'Só o formador do curso pode pedir sugestões' }, { status: 403 })
  }

  // contexto RAG: trechos do material do curso (semântico quando há embeddings; lexical por defeito)
  const chunks: string[] = []
  try {
    const rpc = await client.rpc('search_knowledge', { p_query: qa.question.slice(0, 300), p_limit: 5 })
    for (const r of ((rpc.data || []) as unknown as { content?: string; course_id?: string }[])) {
      if (r.content) chunks.push(String(r.content))
    }
  } catch { /* segue sem RPC */ }
  if (chunks.length < 2) {
    const kc = await client.from('knowledge_chunks').select('content, title').eq('course_id', qa.course_id).limit(20)
    for (const k of ((kc.data || []) as unknown as { content: string; title: string }[])) {
      chunks.push(k.content ? `${k.title ? k.title + ': ' : ''}${k.content}` : '')
    }
  }
  const context = chunks.filter(Boolean).map((c) => c.slice(0, 600)).slice(0, 6).join('\n---\n')

  const cfg = await getChatbotConfig()
  const sys = 'És o assistente pedagógico do formador da plataforma Carsai Academy. Com base APENAS no material do curso abaixo, redige uma resposta curta (máximo 120 palavras), clara, em português de Moçambique, direta à dúvida do estudante. Não inventes factos que não estejam no material. Responde apenas com o texto da resposta, sem saudações nem prefixos.'
  const userMsg = `Material do curso:\n${context || '(sem material indexado)'}\n\nDúvida do estudante: ${qa.question}\n\nRedige a resposta para o formador enviar.`
  const r = await callProviderDetailed(cfg, [
    { role: 'system', content: sys },
    { role: 'user', content: userMsg },
  ])

  if (r.text && r.text.trim()) {
    return NextResponse.json({ ok: true, suggestion: r.text.trim().slice(0, 1200), source: 'ai' })
  }
  // fallback: citação do material (nunca inventa)
  const firstChunk = chunks.filter(Boolean)[0]
  if (firstChunk) {
    return NextResponse.json({ ok: true, suggestion: `Do material do curso:\n\n${firstChunk.slice(0, 500)}`, source: 'material' })
  }
  return NextResponse.json({ ok: false, error: r.error || 'Sem provedor de IA e sem material indexado — escreve a resposta manualmente.' }, { status: 503 })
}
