'use client'
import React from 'react'
import { Award, BookOpen, GraduationCap, Trophy } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'
import type { CourseFull, HomeStats } from './types'

export function HomeStats({ stats, courses }: { stats: HomeStats | null; courses: CourseFull[] }) {
  const { t } = useI18n()
  const instructors = new Set(courses.map((course) => course.instructor_name).filter(Boolean)).size
  const items: { icon: typeof BookOpen; value: number | null; label: string }[] = [
    { icon: BookOpen, value: stats ? stats.published_courses : null, label: 'h.statsCourses' },
    { icon: GraduationCap, value: stats ? stats.students : null, label: 'h.statsStudents' },
    { icon: Award, value: instructors || null, label: 'h.statsInstructors' },
    { icon: Trophy, value: stats ? stats.certificates : null, label: 'h.statsCert' },
  ]

  return (
    <section className="border-b bg-muted/35">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-border/70 px-5 py-7 sm:px-8 md:grid-cols-4 md:divide-y-0 lg:py-9">
        {items.map(({ icon: Icon, value, label }, index) => (
          <Reveal3D key={label} preset="rise" delay={index * 45} once className="group flex items-center gap-3 px-3 py-4 sm:px-5 md:py-2">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border bg-background text-primary shadow-sm">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-2xl font-semibold leading-none tracking-tight tabular-nums sm:text-3xl">{value === null ? '—' : value.toLocaleString()}</span>
              <span className="mt-1 block truncate text-[11px] font-medium uppercase tracking-[.12em] text-muted-foreground">{t(label)}</span>
            </span>
          </Reveal3D>
        ))}
      </div>
    </section>
  )
}
