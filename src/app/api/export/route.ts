// Carsai Academy — v2.138 (AH): EXPORTAR OS MEUS DADOS (self-service)
// Devolve um JSON com TODOS os dados que a plataforma guarda sobre o
// utilizador autenticado — perfil, aprendizagem, testes, certificados,
// pagamentos, pontos, contribuições (posts/fórum/comentários), notificações
// e preferências — como anexo descarregável. Só a PRÓPRIA conta acede
// (cookie assinado ou Bearer da app nativa); nenhum campo de outros
// utilizadores é incluído. Listas limitadas para não estourar a memória.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getAdminClient } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'export', 5, 3600_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.u) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })

  const uid = session.u
  const adb = admin // admin não é null a partir daqui (guard acima)
  // cada tabela vem isolada: se uma falhar (schema antigo, renome, etc.) as
  // restantes continuam — o export nunca rebenta por causa de uma tabela
  async function pull(table: string, col = 'user_id', limit = 1000): Promise<Row[]> {
    try {
      const { data } = await adb.from(table).select('*').eq(col, uid).limit(limit)
      return ((data || []) as Row[])
    } catch { return [] }
  }

  const [profile, enrollments, pathEnrollments, progress, attempts, certificates,
    pathCertificates, payments, withdrawals, points, notifications, posts,
    threads, replies, comments, reviews, wishlist, materials, memberships, submissions] = await Promise.all([
    pull('profiles', 'id', 1),
    pull('enrollments'),
    pull('learning_path_enrollments'),
    pull('lesson_progress'),
    pull('quiz_attempts'),
    pull('certificates'),
    pull('path_certificates'),
    pull('payments'),
    pull('withdrawals'),
    pull('user_points'),
    pull('notifications', 'user_id', 500),
    pull('posts', 'author_id'),
    pull('forum_threads', 'author_id'),
    pull('forum_replies', 'author_id'),
    pull('comments', 'author_id'),
    pull('reviews'),
    pull('course_wishlist'),
    pull('materials', 'seller_id'),
    pull('institution_members', 'user_id'),
    pull('assignment_submissions'),
  ])

  // preferências da própria linha do perfil (o export não serve hashes nem
  // códigos de recuperação — mesmo sendo da conta, segredos não saem daqui)
  const prof = profile[0] || {}
  const prefs = (prof.preferences && typeof prof.preferences === 'object') ? { ...prof.preferences as Row } : {}
  delete prefs.mfa_recovery // nunca exportar hashes de códigos de 2FA
  const safeProfile = { ...prof, preferences: prefs }

  const bundle = {
    exported_at: new Date().toISOString(),
    app: 'Carsai Academy',
    format: 'carsailms-data-export/1',
    profile: safeProfile,
    learning: {
      enrollments,
      learning_path_enrollments: pathEnrollments,
      lesson_progress: progress,
      quiz_attempts: attempts,
      certificates,
      path_certificates: pathCertificates,
      assignment_submissions: submissions,
    },
    money: { payments, withdrawals },
    gamification: { user_points: points },
    contributions: { posts, forum_threads: threads, forum_replies: replies, comments, reviews, materials },
    notifications,
    wishlist,
  }

  const day = new Date().toISOString().slice(0, 10)
  return new NextResponse(JSON.stringify(bundle, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="carsai-academy-meus-dados-${day}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
