// Carsai LMS — v3.2: NÚMEROS — banda de TINTA (vermelho & preto).
//
// Os números REAIS da plataforma numa faixa escura de largura total,
// sempre legível nos dois modos (carsai-strip = tinta em ambos): figuras
// em VERMELHO (carsai-figure pinta a primária dentro da banda), etiquetas
// calmas em texto claro. Nenhuma decoração — a identidade é a própria faixa.
'use client'
import React from 'react'
import { BookOpen, GraduationCap, Award, Trophy } from 'lucide-react'
import { Reveal3D, CountUp } from '@/components/motion'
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
              <div key={label} className={`group flex flex-col gap-1.5 px-2 py-7 sm:px-6 lg:py-9 ${index % 2 === 1 ? 'border-l border-white/10' : ''} ${index >= 2 ? 'border-t border-white/10 md:border-t-0' : ''} ${index > 0 ? 'md:border-l md:border-white/10' : ''}`}>
                <span className="carsai-label flex items-center gap-2 text-sm" style={{ color: 'var(--carsai-ink-muted)' }}>
                  <Icon className="h-4 w-4 text-primary" aria-hidden />
                  {t(label)}
                </span>
                <span className="carsai-figure text-[clamp(1.9rem,4.5vw,2.9rem)] leading-none text-primary">
                  {value === null ? '—' : <CountUp value={value} />}
                </span>
              </div>
            ))}
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
