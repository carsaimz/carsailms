// Carsai Academy — Cursos em Destaque (v3.1.0)
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Reveal } from '@/components/lms/reveal'
import { CourseCard } from '@/components/lms/shared'
import { Tilt3DCard } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import type { Course } from '@/lib/types'

type CourseSummary = Course & {
  instructor_name?: string; category_name?: string; total_students?: number
  total_lessons?: number; rating?: number; reviews_count?: number
}

export function FeaturedCoursesSection({
  courses,
}: {
  courses: CourseSummary[] | null
}) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const list = courses || []
  const featured = list.filter((c) => c.is_featured).slice(0, 3)

  return (
    <section className="max-w-7xl mx-auto px-4 carsai-section carsai-pattern-bg carsai-stage-3d">
      <div className="flex items-end justify-between mb-8">
        <Reveal dir="left">
          <div>
            <span className="carsai-eyebrow">{t('h.featuredSub')}</span>
            <h2 className="carsai-h2 carsai-display font-bold mt-1.5">{t('h.featured')}</h2>
            <div className="carsai-rule mt-3" aria-hidden />
          </div>
        </Reveal>
        <Button variant="ghost" onClick={() => navigate('courses')} className="gap-1.5 hidden sm:flex">
          {t('c.viewAll')} <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {!courses ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="aspect-[4/3.1] rounded-xl" />)}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="featured-courses">
          {(featured.length ? featured : list.slice(0, 3)).map((c, i) => (
            <Reveal key={c.id} dir="up" delay={Math.min(i * 40, 80)} className="h-full [&>*]:h-full">
              <Tilt3DCard intensity={4} className="h-full rounded-xl">
                <CourseCard course={c} onOpen={(id) => navigate(`course/${id}`)} />
              </Tilt3DCard>
            </Reveal>
          ))}
        </div>
      )}

      <Reveal dir="zoom" className="mt-8 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('courses')} className="gap-1.5 px-8"
          data-testid="home-more-courses">
          {t('h.cta1')} <ArrowRight className="w-4 h-4" />
        </Button>
      </Reveal>
    </section>
  )
}
