// Carsai LMS — v3.1 (reestruturação): ESTATÍSTICAS — números reais que contam
//
// Os números continuam REAIS (public_stats — a mesma fonte do Sobre e de
// /status; nada de valores decorativos, regra do dono). O que é novo: cada
// cartão entra com flip 3D (Reveal3D 'flip-x', perspective na grelha) e o
// número CONTA de 0 até ao valor real na primeira vez que cruza o ecrã
// (CountUp) — «elementos que se transformam com o scroll».
'use client'
import React from 'react'
import { BookOpen, GraduationCap, Award, Trophy } from 'lucide-react'
import { Reveal3D, CountUp, Perspective } from '@/components/motion'
import { useI18n } from '@/lib/i18n'
import type { CourseFull, HomeStats } from './types'

export function HomeStats({ stats, courses }: { stats: HomeStats | null; courses: CourseFull[] }) {
  const { t } = useI18n()
  // Formadores = contagem distinta sobre a lista COMPLETA de cursos publicados
  const instructors = new Set(courses.map((c) => c.instructor_name)).size
  const items: { icon: typeof BookOpen; num: number | null; k: string }[] = [
    { icon: BookOpen, num: stats ? stats.published_courses : null, k: 'h.statsCourses' },
    { icon: GraduationCap, num: stats ? stats.students : null, k: 'h.statsStudents' },
    { icon: Award, num: instructors || null, k: 'h.statsInstructors' },
    { icon: Trophy, num: stats ? stats.certificates : null, k: 'h.statsCert' },
  ]
  return (
    <section className="border-y bg-muted/40 carsai-section-tight carsai-pattern-bg">
      <Perspective amount={900}>
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
          {items.map((s, i) => (
            <Reveal3D key={i} preset="flip-x" delay={i * 110} className="relative flex flex-col items-center md:items-start md:pl-12 gap-1">
              {/* divisor vertical institucional (desktop) + ícone discreto */}
              <span aria-hidden className="hidden md:block absolute left-0 top-1 bottom-1 w-px bg-gradient-to-b from-border via-border/60 to-transparent" />
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mb-1">
                <s.icon className="w-5 h-5" />
              </div>
              <p className="carsai-display carsai-stat-num text-3xl md:text-4xl font-semibold leading-none">
                {s.num === null ? '—' : <CountUp value={s.num} delay={i * 90} />}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t(s.k)}</p>
            </Reveal3D>
          ))}
        </div>
      </Perspective>
    </section>
  )
}
