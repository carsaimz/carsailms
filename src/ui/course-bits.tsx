// Carsai LMS — peças de curso partilhadas (capa tipográfica, cartão, preço)
// A capa é COMPOSIÇÃO tipográfica (papel + inicial serif + bloco de categoria):
// nenhuma imagem de reserva, nenhuma fotografia genérica.
'use client'
import React from 'react'
import { useApp, urlFor } from '@/store/app'
import { useI18n } from '@/lib/i18n'
import { fmtMoney } from './data'
import { CatDot, catColor, cx } from './pieces'

export interface CourseLite {
  id: string
  title: string
  slug?: string
  short_description?: string | null
  price: number
  discount_price?: number | null
  currency: string
  is_free?: boolean
  level?: string
  category_name?: string | null
  instructor_name?: string | null
  total_students?: number
  total_lessons?: number
  rating?: number | null
  reviews_count?: number
  is_featured?: boolean
  instructor_id?: string
  course_type?: string | null
  duration?: number | null
}

/** Capa tipográfica: papel, inicial serif gigante, bloco de categoria e trama. */
export function CourseCover({ course, tall }: { course: CourseLite; tall?: boolean }) {
  const initial = (course.title || '?').trim().slice(0, 1).toUpperCase()
  const col = catColor(course.category_name)
  return (
    <div className="card-cover" style={tall ? { aspectRatio: '4 / 4.6' } : undefined}>
      <div
        style={{
          position: 'absolute', inset: 0,
          background: `linear-gradient(135deg, var(--paper-raised) 0%, var(--paper-sunken) 100%)`,
        }}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.5 }} aria-hidden="true">
        <circle cx="118" cy="96" r="64" fill="none" stroke={col} strokeWidth="1.2" />
        <circle cx="118" cy="96" r="48" fill="none" stroke={col} strokeWidth="1" opacity="0.6" />
        <circle cx="118" cy="96" r="33" fill="none" stroke={col} strokeWidth="0.8" opacity="0.35" />
      </svg>
      <span
        style={{
          position: 'absolute', left: '12%', top: '14%',
          fontFamily: 'var(--serif)', fontWeight: 700, fontStyle: 'italic',
          fontSize: 'clamp(3.2rem, 7vw, 5rem)', color: col, lineHeight: 1,
        }}
        aria-hidden="true"
      >{initial}</span>
      {course.category_name && (
        <span className="chip" style={{ position: 'absolute', left: 12, bottom: 12, background: 'var(--paper-raised)' }}>
          <CatDot name={course.category_name} />{course.category_name}
        </span>
      )}
    </div>
  )
}

export function levelLabel(level: string | null | undefined, t: (k: string, f?: string) => string): string {
  if (level === 'beginner') return t('c.levelBeginner') || 'Iniciante'
  if (level === 'intermediate') return t('c.levelIntermediate') || 'Intermédio'
  if (level === 'advanced') return t('c.levelAdvanced') || 'Avançado'
  return ''
}

export function CoursePrice({ course }: { course: CourseLite }) {
  const free = course.is_free || !course.price || Number(course.price) === 0
  const disc = course.discount_price != null && Number(course.discount_price) > 0 && Number(course.discount_price) < Number(course.price)
  if (free) return <span className="price price-free">Grátis</span>
  if (disc) {
    return (
      <span className="row" style={{ gap: 8 }}>
        <span className="price">{fmtMoney(Number(course.discount_price), course.currency)}</span>
        <span className="price-strike">{fmtMoney(Number(course.price), course.currency)}</span>
      </span>
    )
  }
  return <span className="price">{fmtMoney(Number(course.price), course.currency)}</span>
}

/** Cartão de curso (catálogo, home, dashboard) */
export function CourseCard({ course }: { course: CourseLite }) {
  const { navigate } = useApp()
  const { t } = useI18n()
  const open = () => navigate(`course/${course.slug || course.id}`)
  return (
    <a href={urlFor(`course/${course.slug || course.id}`)} onClick={(e) => { e.preventDefault(); open() }} className="card card-hov course-card" style={{ height: '100%' }}>
      <CourseCover course={course} />
      <div className="course-card-body">
        <div className="course-meta">
          {course.course_type === 'live'
            ? <span className="chip chip-coral">{t('c.live') || 'Ao vivo'}</span>
            : null}
          {course.level && <span>{levelLabel(course.level, t)}</span>}
          {typeof course.total_lessons === 'number' && course.total_lessons > 0 && (
            <span>· {course.total_lessons} {t('c.lessons') || 'aulas'}</span>
          )}
        </div>
        <h3 className="course-title">{course.title}</h3>
        {course.short_description && <p className="t-small" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{course.short_description}</p>}
        <div className="course-meta" style={{ marginTop: 2 }}>
          {course.instructor_name && <span>{course.instructor_name}</span>}
          {typeof course.total_students === 'number' && <span>· {course.total_students} {t('c.students') || 'estudantes'}</span>}
        </div>
        <div className="course-foot">
          <CoursePrice course={course} />
          {typeof course.rating === 'number' && course.rating > 0 && (
            <span className="t-small" style={{ fontWeight: 700, color: 'var(--amber)' }}>★ {course.rating.toFixed(1)}{course.reviews_count ? ` (${course.reviews_count})` : ''}</span>
          )}
        </div>
      </div>
    </a>
  )
}
