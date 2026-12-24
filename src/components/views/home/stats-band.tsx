// Carsai Academy — Faixa de Estatísticas Reais com profundidade 3D (v3.1.0)
'use client'
import React from 'react'
import { BookOpen, GraduationCap, Award, Trophy } from 'lucide-react'
import { Reveal } from '@/components/lms/reveal'
import { Tilt3DCard } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'

export function StatsBand({
  stats,
  instructorsCount,
}: {
  stats: { published_courses: number; students: number; certificates: number } | null
  instructorsCount: number
}) {
  const { t } = useI18n()
  const items = [
    { icon: BookOpen, v: stats ? String(stats.published_courses) : '—', k: 'h.statsCourses' },
    { icon: GraduationCap, v: stats ? String(stats.students) : '—', k: 'h.statsStudents' },
    { icon: Award, v: instructorsCount ? String(instructorsCount) : '—', k: 'h.statsInstructors' },
    { icon: Trophy, v: stats ? String(stats.certificates) : '—', k: 'h.statsCert' },
  ]

  return (
    <section className="border-y bg-muted/40 carsai-section-tight carsai-pattern-bg carsai-stage-3d">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {items.map((s, i) => (
          <Reveal key={s.k} dir="up" delay={Math.min(i * 40, 80)}>
            <Tilt3DCard
              intensity={7}
              className="carsai-panel h-full p-5 md:p-6 flex flex-col items-center md:items-start gap-2.5"
            >
              <div className="w-11 h-11 rounded-2xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center shrink-0">
                <s.icon className="w-5 h-5" aria-hidden />
              </div>
              <p className="carsai-display carsai-stat-num text-3xl md:text-4xl font-semibold leading-none">{s.v}</p>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground text-center md:text-left">{t(s.k)}</p>
            </Tilt3DCard>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
