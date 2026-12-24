// Carsai Academy — v2.169 (EM): regras dos TIPOS DE CURSO (padrão vs. ao vivo).
// Fonte única da verdade para cliente e servidor — a separação pedida pelo
// produto: cursos normais têm aulas FIXAS (sem «ao vivo»); o novo tipo
// «ao vivo» só tem aulas AGENDADAS (scheduled_at), explicado em todo o lado
// onde os cursos aparecem (cartões, catálogo, detalhe, player, editor).

export type CourseType = 'standard' | 'live'

/** Tipo efectivo do curso — cursos legados (sem coluna) são 'standard'. */
export function courseTypeOf(course: { course_type?: 'standard' | 'live' | null } | null | undefined): CourseType {
  return course?.course_type === 'live' ? 'live' : 'standard'
}

/**
 * Sequência de aulas que conta para o PROGRESSO:
 *  • padrão — aulas não-live por sort_order (comportamento v2.161: lives fora);
 *  • ao vivo — TODAS as aulas (são sessões agendadas), ordenadas pela data
 *    (sem data → fim, por sort_order). Sem travas sequenciais nem drip: cada
 *    sessão abre pelo próprio horário (estado agendada/ao decorrer/terminada).
 */
export function progressLessons<T extends { lesson_type?: string | null; scheduled_at?: string | null; sort_order?: number | null; created_at?: string }>(
  course: { course_type?: 'standard' | 'live' | null } | null | undefined,
  lessons: T[]
): T[] {
  if (courseTypeOf(course) === 'live') {
    return [...lessons].sort((a, b) => {
      const ta = a.scheduled_at ? new Date(a.scheduled_at).getTime() : Infinity
      const tb = b.scheduled_at ? new Date(b.scheduled_at).getTime() : Infinity
      return ta - tb || (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0)
    })
  }
  return lessons.filter((l) => String(l.lesson_type || '') !== 'live')
}
