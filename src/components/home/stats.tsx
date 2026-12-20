// Carsai LMS — v3.2: ESTATÍSTICAS — faixa editorial a hairline (do zero).
//
// Fim dos cartões-caixa com ícone: os números REAIS da plataforma ficam
// numa única faixa de largura total, número gigante + etiqueta mono,
// separadores verticais a fio. Contam ao entrar (CountUp — delight budget
// de superfície rara); SSR desenha o valor final (zero layout shift).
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
    <section className="carsai-strip bg-background" data-testid="home-stats">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal3D preset="rise" once>
          <div className="grid grid-cols-2 md:grid-cols-4">
            {items.map(({ Icon, value, label }, index) => (
              <div key={label} className={`group flex flex-col gap-1.5 px-2 py-7 sm:px-6 lg:py-9 ${index % 2 === 1 ? 'border-l border-border/70' : ''} ${index >= 2 ? 'border-t border-border/70 md:border-t-0' : ''} ${index > 0 ? 'md:border-l md:border-border/70' : ''}`}>
                <span className="flex items-center gap-2 text-muted-foreground/80">
                  <Icon className="h-4 w-4 text-primary/80" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-[.16em]">{t(label)}</span>
                </span>
                <span className="text-[clamp(1.9rem,4.5vw,2.9rem)] font-bold leading-none tracking-[-.03em] tabular-nums transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary">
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
