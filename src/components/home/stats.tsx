// Carsai LMS — NÚMEROS · banda de TINTA com selos (novo)
// Números REAIS da plataforma (public_stats) em serif, sobre banda sempre
// escura com texto creme explícito — legível nos dois modos por construção.
'use client'
import React from 'react'
import { Award, BookOpen, GraduationCap, Trophy } from 'lucide-react'
import { CountUp, Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'
import type { CourseFull, HomeStats } from './types'

export function HomeStats({ stats, courses }: { stats: HomeStats | null; courses: CourseFull[] }) {
  const { t } = useI18n()
  const instructors = new Set(courses.map((course) => course.instructor_name).filter(Boolean)).size
  const items: { Icon: typeof BookOpen; value: number | null; label: string }[] = [
    { Icon: BookOpen, value: stats ? stats.published_courses : null, label: 'h.statsCourses' },
    { Icon: GraduationCap, value: stats ? stats.students : null, label: 'h.statsStudents' },
    { Icon: Award, value: instructors || null, label: 'h.statsInstructors' },
    { Icon: Trophy, value: stats ? stats.certificates : null, label: 'h.statsCert' },
  ]

  return (
    <section className="carsai-strip" data-testid="home-stats">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal3D preset="rise" once>
          <div className="grid grid-cols-2 md:grid-cols-4">
            {items.map(({ Icon, value, label }, index) => (
              <div key={label} className={`group flex flex-col items-start gap-2 px-3 py-8 sm:px-7 lg:py-10 ${index % 2 === 1 ? 'border-l border-white/10' : ''} ${index >= 2 ? 'border-t border-white/10 md:border-t-0' : ''} ${index > 0 ? 'md:border-l md:border-white/10' : ''}`}>
                <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-primary/70 text-primary transition-transform [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-110">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <span className="stat-num mt-1 text-[clamp(1.9rem,4.5vw,2.9rem)] leading-none text-primary">
                  {value === null ? '—' : <CountUp value={value} />}
                </span>
                <span className="text-sm font-medium text-[color:var(--ink-muted)]">{t(label)}</span>
              </div>
            ))}
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
