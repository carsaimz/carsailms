// Carsai Academy — Motor de gamificação (v2.8)
// Atribui pontos de forma idempotente via RPC add_points/check_badges (schema.sql).
// Nunca falha o pedido principal: todos os erros são engolidos.
import type { Profile } from '@/lib/types'

type DbClient = ReturnType<typeof import('./server-db').db>

// Tabela de prémios (mantida em sincronia com o widget "Como ganhar pontos")
export const POINTS_TABLE = {
  lesson: 10,
  quiz: 25,
  enrollment: 5,
  course: 100,
  certificate: 50,
  review: 15,
  path_enroll: 10,
} as const

export type PointsAction = keyof typeof POINTS_TABLE

async function award(client: DbClient, userId: string, action: PointsAction | 'manual', refId: string | null, points: number) {
  await client.rpc('add_points', { p_user: userId, p_action: action, p_ref: refId, p_points: points })
  await client.rpc('check_badges', { p_user: userId })
}

/** v2.9: actividade de aprendizagem alimenta o streak diário (RPC idempotente). */
async function touchStreak(client: DbClient, userId: string) {
  try {
    await client.rpc('touch_streak', { p_user: userId })
  } catch { /* streak nunca bloqueia a operação principal */ }
}

/** v2.10: avalia e reclama os bónus dos desafios semanais (RPC idempotente). */
async function claimChallenges(client: DbClient, userId: string) {
  try {
    await client.rpc('claim_challenges', { p_user: userId })
  } catch { /* desafios nunca bloqueiam a operação principal */ }
}

/**
 * Chamada após mutações em /api/data — converte acções de aprendizagem
 * em pontos (uma vez por (utilizador, acção, referência)).
 *  op: 'insert' | 'update' · payload: dados enviados · row: linha resultante
 */
export async function awardForMutation(
  client: DbClient,
  table: string,
  op: 'insert' | 'update',
  payload: Record<string, unknown> | undefined,
  row: Record<string, unknown> | null | undefined,
  userId: string | null,
): Promise<void> {
  if (!userId) return
  try {
    switch (table) {
      case 'lesson_progress': {
        const done = op === 'insert' ? !!payload?.is_completed : payload?.is_completed === true
        if (done) {
          const ref = String(row?.lesson_id || payload?.lesson_id || '')
          if (ref) await award(client, userId, 'lesson', ref, POINTS_TABLE.lesson)
          await touchStreak(client, userId)
          await claimChallenges(client, userId)
        }
        break
      }
      case 'quiz_attempts': {
        if (op === 'insert') {
          const ref = String(row?.quiz_id || payload?.quiz_id || '')
          if (ref) await award(client, userId, 'quiz', ref, POINTS_TABLE.quiz)
          await touchStreak(client, userId)
          await claimChallenges(client, userId)
        }
        break
      }
      case 'enrollments': {
        if (op === 'insert') {
          const ref = String(row?.course_id || payload?.course_id || '')
          if (ref) await award(client, userId, 'enrollment', ref, POINTS_TABLE.enrollment)
        } else if (op === 'update' && payload?.is_completed === true) {
          const ref = String(row?.course_id || '')
          if (ref) await award(client, userId, 'course', ref, POINTS_TABLE.course)
        }
        break
      }
      // v2.17: inscrição numa trilha de aprendizagem
      case 'learning_path_enrollments': {
        if (op === 'insert') {
          const ref = String(row?.path_id || payload?.path_id || '')
          if (ref) await award(client, userId, 'path_enroll', ref, POINTS_TABLE.path_enroll)
        }
        break
      }
      case 'certificates': {
        if (op === 'insert') {
          const ref = String(row?.course_id || payload?.course_id || '')
          if (ref) await award(client, userId, 'certificate', ref, POINTS_TABLE.certificate)
        }
        break
      }
      case 'reviews': {
        if (op === 'insert') {
          const ref = String(row?.course_id || payload?.course_id || '')
          if (ref) await award(client, userId, 'review', ref, POINTS_TABLE.review)
        }
        break
      }
      default:
        break
    }
  } catch { /* gamificação nunca bloqueia a operação principal */ }
}

/** Notificação in-app quando o utilizador conquista uma medalha automática. */
export async function notifyNewBadge(client: DbClient, profile: Profile | null, userId: string): Promise<void> {
  if (!profile) return
  try {
    const { data } = await client
      .from('user_badges')
      .select('badge_id, awarded_at')
      .eq('user_id', userId)
      .order('awarded_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    const ub = data as { badge_id?: string; awarded_at?: string } | null
    if (!ub?.badge_id || !ub.awarded_at) return
    // só notifica se a medalha foi atribuída nos últimos segundos (ou seja, agora)
    if (Date.now() - new Date(ub.awarded_at).getTime() > 15_000) return
    const { data: badge } = await client.from('badges').select('name').eq('id', ub.badge_id).maybeSingle()
    const name = (badge as { name?: string } | null)?.name
    if (!name) return
    await client.from('notifications').insert({
      user_id: userId,
      title: `🏅 ${name}`,
      message: 'Parabéns! Conquistaste uma nova medalha na Carsai Academy.',
      link: '/student/leaderboard',
      type: 'gamification',
    } as never)
  } catch { /* silencioso */ }
}
