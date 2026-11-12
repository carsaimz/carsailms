// Carsai LMS — v2.163 (EE): contexto COMPACTO do sistema para a IA LOCAL do
// widget (o modelo LFM2.5-230M corre no aparelho do utilizador — sem provedor
// de nuvem). Usa as MESMAS fontes do /api/chat (BD, RAG, páginas institucionais,
// ferramentas em tempo real, regras de links e handoff) mas comprimidas para
// caber no contexto pequeno de um modelo de 230M (n_ctx 4096).
//
// Este endpoint NÃO chama nenhuma IA — devolve apenas o texto do system prompt.
// Também corre os detectores de escalada (ED): se o utilizador pedir um humano,
// a equipa é avisada mesmo no modo local (o bot recebe a ordem de o dizer).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { getChatbotConfig, buildDbContext, retrieveKnowledge, realTimeTools, pageKnowledge, linksGuidance, handoffGuidance, detectEscalation, escalateToHumans, type ChatMsg } from '@/lib/chatbot-engine'
import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

/** Corta com tolerância (nunca a meio de uma palavra, sempre com aviso de corte). */
function clip(s: string, max: number): string {
  const t = String(s || '').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max)
  const sp = cut.lastIndexOf(' ')
  return `${(sp > max * 0.6 ? cut.slice(0, sp) : cut).trimEnd()}…`
}

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'chatctx', 30, 5 * 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({ messages: [] }))
  const messages = Array.isArray(body.messages) ? (body.messages as ChatMsg[]) : []
  const page = (body.page || {}) as { route?: string; title?: string; excerpt?: string }
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content || ''
  if (!lastUser) return NextResponse.json({ error: 'Mensagens ausentes' }, { status: 400 })

  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  let user: Profile | null = null
  if (session?.t) user = (await verifySupabaseToken(session.t))?.profile || null

  const cfg = await getChatbotConfig()

  // Mesmas fontes em paralelo (v2.74/v2.162) — mas com tectos apertados:
  // um modelo de 230M afoga-se em contexto longo; pouco e bom vale mais.
  const [dbContext, ragText, toolsText, pagesText] = await Promise.all([
    buildDbContext(user),
    retrieveKnowledge(lastUser, cfg),
    realTimeTools(lastUser),
    pageKnowledge(lastUser),
  ])

  const siteBase = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

  const parts: string[] = [
    clip(String(cfg.chatbot_system_prompt || 'És o CarsaiBot, o assistente virtual oficial do Carsai LMS. Responde de forma amigável, concisa e útil; usa português de Moçambique por defeito, mas responde no idioma do utilizador.'), 420),
    linksGuidance(siteBase),
    handoffGuidance(siteBase, String(cfg.support_email || '')),
    // Regras específicas do modelo local (230M — curto, directo, sem divagar)
    `\n## Como responder (modelo local, pequeno)\n- Respostas CURTAS: 2 a 6 frases, no máximo 120 palavras.\n- Frases simples e directas; sem listas longas, sem títulos, sem tabelas.\n- Só afirma aquilo que está no contexto abaixo; se não souberes, diz «não tenho a certeza» e orienta para o suporte com um link [Clique aqui](${siteBase}/student/support).\n- Escreve os links SEMPRE no formato [Clique aqui](URL) — nunca URL nu.`,
  ]

  if (dbContext) parts.push(`\n## Dados do utilizador e da plataforma\n${clip(dbContext, 900)}`)
  if (ragText) parts.push(`\n## Base de conhecimento (trechos reais dos cursos)\n${clip(ragText, 900)}`)
  if (pagesText) parts.push(clip(pagesText, 1200))
  if (toolsText) parts.push(clip(toolsText, 500))

  // Contexto da página onde o utilizador está (mesma ideia do /api/chat, mais curto)
  if (page.route || page.title || page.excerpt) {
    parts.push(`\n## Página actual\n- Rota: ${page.route || '—'}\n- Título: ${page.title || '—'}\n- Conteúdo visível: ${clip(String(page.excerpt || ''), 700)}`)
  }

  // ED: pedido explícito de humano no modo LOCAL também alerta a equipa
  let escalated = false
  if (detectEscalation(lastUser)) {
    escalated = true
    escalateToHumans({ question: lastUser, userId: user?.id || null, userName: user?.full_name || '', route: page.route || '', channel: 'site-local' })
    parts.push(`\n## Pedido de ajuda humana\nA equipa JÁ FOI notificada. Diz ao utilizador, com empatia, que a equipa foi alertada e orienta para o ticket: [Clique aqui](${siteBase}/student/support).`)
  }

  const system = parts.join('\n')
  return NextResponse.json({ system, escalated })
}
