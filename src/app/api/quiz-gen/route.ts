// Carsai Academy — v2.12: geração assistida de perguntas de quiz por IA (formadores/admin)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getChatbotConfig, callProviderDetailed, type ChatMsg, resolveProviderList } from '@/lib/ai-provider'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface GenQuestion {
  question_type: 'multiple_choice' | 'short_answer'
  question_text: string
  options: { id: string; text: string }[] | null
  correct_answer: string
  points: number
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'quizgen', 10, 5 * 60_000)
  if (limited) return limited

  // só formadores e administradores
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  const role = su?.profile?.role
  if (!su?.profile || (role !== 'instructor' && role !== 'admin')) {
    return NextResponse.json({ error: 'Apenas formadores e administradores' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}))
  const topic = String((body as { topic?: string }).topic || '').trim().slice(0, 500)
  const difficulty = ['easy', 'medium', 'hard'].includes(String((body as { difficulty?: string }).difficulty)) ? String((body as { difficulty?: string }).difficulty) : 'medium'
  const kind = ['multiple_choice', 'short_answer', 'mixed'].includes(String((body as { kind?: string }).kind)) ? String((body as { kind?: string }).kind) : 'mixed'
  const count = Math.min(10, Math.max(1, Number((body as { count?: number }).count) || 5))
  const lang = String((body as { lang?: string }).lang || 'pt').slice(0, 2)
  // v2.130: contexto do curso — a IA lê a descrição do curso e cada aula
  // (títulos + descrições) e baseia as perguntas nesse material real
  const courseId = String((body as { course_id?: string }).course_id || '').trim().slice(0, 36)
  if (!topic && !courseId) return NextResponse.json({ error: 'Tema em falta' }, { status: 400 })

  const cfg = await getChatbotConfig()
  // v2.166 (EJ): rótulo do prioritário (ou vazio) para os logs
  const provider = resolveProviderList(cfg as Record<string, any>).active?.label || ''
  if (cfg.chatbot_enabled === false && role !== 'admin') {
    return NextResponse.json({ error: 'IA desactivada pelo administrador.' }, { status: 403 })
  }

  const typeHint = kind === 'mixed'
    ? 'mistura perguntas de escolha múltipla e resposta curta (cerca de metade de cada)'
    : kind === 'multiple_choice'
      ? 'todas devem ser de escolha múltipla'
      : 'todas devem ser de resposta curta'

  const system: ChatMsg = {
    role: 'system',
    content:
      `És um criador de conteúdo pedagógico para o Carsai Academy. Gera ${count} perguntas de avaliação sobre o tema pedido, em português de Moçambique` +
      (lang !== 'pt' ? ` (ou no idioma "${lang}" se o tema estiver nesse idioma)` : '') +
      `. Dificuldade: ${difficulty}. ${typeHint}. ` +
      `Quando é fornecido o CONTEXTO DO CURSO, baseia CADA pergunta nesse material real: o TÍTULO de cada aula define SOBRE O QUE perguntar e a DESCRIÇÃO define O QUE FOI TRATADO na aula; não inventes temas que não estejam no conteúdo indicado e distribui as perguntas pelas aulas (não todas na primeira). ` +
      `Responde APENAS com um array JSON válido (sem texto antes ou depois, sem markdown), com esta forma exacta: ` +
      `[{"question_type":"multiple_choice"|"short_answer","question_text":"...","options":[{"id":"a","text":"..."},{"id":"b","text":"..."}],"correct_answer":"a","points":10}]. ` +
      `Regras: escolha múltipla tem 4 opções (ids a,b,c,d) e correct_answer é a letra da opção correcta; resposta curta tem options:null e correct_answer é a resposta esperada (curta); points entre 5 e 25.`,
  }
  // v2.130: monta o contexto (curso + aulas) — nunca bloqueia a geração se a
  // leitura falhar (segue só com o tema)
  const ctxLines: string[] = []
  let ctxMeta = 'sem curso'
  if (courseId) {
    try {
      const cr = await db().from('courses').select('title, description').eq('id', courseId).maybeSingle()
      const course = cr.data as unknown as { title?: string; description?: string } | null
      if (course?.title) {
        ctxMeta = course.title.slice(0, 120)
        ctxLines.push(`CURSO: ${course.title}`)
        if (course.description) ctxLines.push(`DESCRIÇÃO DO CURSO: ${course.description.trim().slice(0, 1500)}`)
        const lr = await db().from('lessons').select('title, description').eq('course_id', courseId).order('sort_order').limit(80)
        const lessons = (lr.data as unknown as { title?: string; description?: string }[]) || []
        if (lessons.length) {
          ctxLines.push('AULAS (o TÍTULO define sobre o que perguntar; a DESCRIÇÃO define o que foi tratado na aula):')
          lessons.forEach((l, i) => {
            const d = (l.description || '').trim()
            ctxLines.push(`${i + 1}. ${String(l.title || '').slice(0, 200)}${d ? ` — ${d.slice(0, 400)}` : ''}`)
          })
        }
      }
    } catch { /* sem contexto — segue com o tema */ }
  }
  const user: ChatMsg = {
    role: 'user',
    content: topic
      ? `Tema/foco pedido pelo formador: ${topic}`
      : 'Gera as perguntas a partir do conteúdo do curso abaixo, cobrindo as aulas de forma equilibrada.',
  }
  if (ctxLines.length) {
    user.content += `\n\nCONTEXTO DO CURSO (usa como base do conteúdo):\n${ctxLines.join('\n')}\n\nAs perguntas têm de ser fiéis a este material.`
  }
  // v2.30: diagnóstico — a mensagem de erro indica o MOTIVO (HTTP 401/404,
  // chave em falta, modelo inválido…) em vez de "nenhum provedor" às cegas
  const { text: raw, error: provErr } = await callProviderDetailed(cfg, [system, user])
  if (!raw) {
    return NextResponse.json({ error: `Nenhum provedor IA disponível${provErr ? ` (${provErr})` : ''}. Configure o provedor em Configurações → Chatbot (ou ZAI_* na Vercel).` }, { status: 503 })
  }

  // extrai o array JSON da resposta (tolerante a ```json fences e texto à volta)
  let parsed: unknown = null
  const cleaned = raw.replace(/```(?:json)?/gi, '').trim()
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start !== -1 && end > start) {
    try { parsed = JSON.parse(cleaned.slice(start, end + 1)) } catch { parsed = null }
  }
  if (!Array.isArray(parsed)) {
    return NextResponse.json({ error: 'A IA devolveu um formato inesperado. Tente novamente.' }, { status: 502 })
  }

  const questions: GenQuestion[] = []
  for (const q of parsed as Record<string, unknown>[]) {
    const text = String(q.question_text || '').trim().slice(0, 1000)
    if (!text) continue
    const isMC = String(q.question_type) !== 'short_answer'
    let options: { id: string; text: string }[] | null = null
    let correct = ''
    if (isMC) {
      const opts = Array.isArray(q.options) ? q.options : []
      options = opts
        .map((o, i) => ({ id: String((o as { id?: string }).id) || String.fromCharCode(97 + i), text: String((o as { text?: string }).text || '').trim().slice(0, 300) }))
        .filter((o) => o.text)
        .slice(0, 6)
      if (options.length < 2) continue
      correct = String(q.correct_answer || '').trim().slice(0, 5)
      if (!options.some((o) => o.id === correct)) continue // resposta correcta tem de apontar a uma opção
    } else {
      correct = String(q.correct_answer || '').trim().slice(0, 300)
      if (!correct) continue
    }
    const pts = Math.min(100, Math.max(5, Number(q.points) || 10))
    questions.push({ question_type: isMC ? 'multiple_choice' : 'short_answer', question_text: text, options, correct_answer: correct, points: pts })
    if (questions.length >= count) break
  }
  if (!questions.length) {
    return NextResponse.json({ error: 'A IA devolveu perguntas inválidas. Tente novamente.' }, { status: 502 })
  }

  // log fire-and-forget no chat_logs (auditoria da geração)
  try {
    void db().from('chat_logs').insert({
      user_id: su.profile.id, question: `[quiz-gen] ${topic || '(curso)'} (${difficulty}/${kind}×${count} · ${ctxMeta})`,
      reply: `${questions.length} perguntas geradas`, provider: String(provider), page_route: 'instructor/courses',
    } as never).then(() => undefined, () => undefined)
  } catch { /* nunca bloqueia */ }

  return NextResponse.json({ questions })
}
