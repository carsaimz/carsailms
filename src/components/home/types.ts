// Carsai LMS — v3.1 (reestruturação): tipos partilhados da home
import type { Course, Lesson, Post, Profile, Review } from '@/lib/types'

// Curso enriquecido que as vistas públicas carregam (a mesma forma que
// public.tsx definia — mantida para CourseCard e grid de destaque)
export type CourseFull = Course & {
  instructor_name?: string
  category_name?: string
  total_students?: number
  total_lessons?: number
  rating?: number
  reviews_count?: number
  instructor?: Profile
  lessons?: Lesson[]
  reviews?: (Review & { user_name?: string; user_avatar?: string | null; user_username?: string | null })[]
  enrolled?: boolean
}

// Estatísticas REAIS (vista public_stats — a mesma fonte do Sobre e de /status)
export type HomeStats = { published_courses: number; students: number; certificates: number }

// Últimos posts do blog
export type HomePost = Post & { author_name?: string; comments_count?: number }
