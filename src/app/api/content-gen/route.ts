// Carsai Academy — v2.13: geração de conteúdo de curso por IA (formadores/admin)
// POST { kind: 'short' | 'full', topic } → { text }
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getChatbotConfig, callProvider, type ChatMsg, resolveProviderList } from '@/lib/ai-provider'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const limited = guard(req, 'contentgen', 15, 5 * 60_000)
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
  const kind = ['short', 'full'].includes(String((body as { kind?: string }).kind)) ? String((body as { kind?: string }).kind) : 'short'
  const topic = String((body as { topic?: string }).topic || '').trim().slice(0, 500)
  const lang = String((body as { lang?: string }).lang || 'pt').slice(0, 2)
  if (!topic) return NextResponse.json({ error: 'Tema em falta' }, { status: 400 })

  const cfg = await getChatbotConfig()
  if (cfg.chatbot_enabled === false && role !== 'admin') {
    return NextResponse.json({ error: 'IA desactivada pelo administrador.' }, { status: 403 })
  }

  const instruction = kind === 'short'
    ? 'Escreve uma descrição CURTA (1–2 frases, máximo 220 caracteres, sem aspas nem markdown) para vender o curso: o que o aluno aprende e o benefício prático. Responde apenas com o texto.'
    : 'Escreve uma descrição COMPLETA do curso em Markdown: parágrafo de introdução + secção "O que vai aprender" com 4–6 bullets + secção "Para quem é este curso" com 2–3 bullets. Máximo ~1200 caracteres. Responde apenas com o Markdown.'

  const system: ChatMsg = {
    role: 'system',
    content:
      `És um especialista em conteúdo pedagógico do Carsai Academy (plataforma moçambicana de cursos online). Escreves em português de Moçambique` +
      (lang !== 'pt' ? ` (ou no idioma "${lang}" se o tema estiver nesse idioma)` : '') +
      `. Tom profissional, claro e encorajador. ${instruction}`,
  }
  const user: ChatMsg = { role: 'user', content: `Curso: ${topic}` }

  const raw = await callProvider(cfg, [system, user])
  const text = String(raw || '').trim()
  if (!text) {
    return NextResponse.json({ error: 'Nenhum provedor IA disponível — adiciona e testa provedores em Definições › Chatbot.' }, { status: 503 })
  }

  // log fire-and-forget (auditoria)
  try {
    void db().from('chat_logs').insert({
      user_id: su.profile.id, question: `[content-gen] ${kind}: ${topic}`,
      reply: text.slice(0, 8000), provider: resolveProviderList(cfg as Record<string, any>).active?.label || '', page_route: 'instructor/courses',
    } as never).then(() => undefined, () => undefined)
  } catch { /* nunca bloqueia */ }

  return NextResponse.json({ text: text.slice(0, kind === 'short' ? 500 : 4000) })
}
