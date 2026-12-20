'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { CourseCard } from '@/components/lms/shared'
import type { CourseFull } from './types'

export function HomeFeatured({ courses }: { courses: CourseFull[] | null }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const featured = (courses || []).filter((course) => course.is_featured).slice(0, 3)
  const visible = courses || []

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20" aria-labelledby="home-featured-title">
      <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
        <div>
          <span className="carsai-eyebrow">{t('h.featuredSub')}</span>
          <h2 id="home-featured-title" className="carsai-h2 carsai-display mt-2 font-bold">{t('h.featured')}</h2>
          <div className="carsai-rule mt-3" aria-hidden />
        </div>
        <Button variant="ghost" onClick={() => navigate('courses')} className="hidden gap-2 sm:inline-flex">
          {t('c.viewAll')} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
      {!courses ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label={t('h.featured')}>
          {[0, 1, 2].map((index) => <Skeleton key={index} className="aspect-[4/3.1] rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="featured-courses">
          {(featured.length ? featured : visible.slice(0, 3)).map((course, index) => (
            <Reveal3D key={course.id} preset="rise" delay={index * 55} once className="h-full [&>*]:h-full">
              <div className="h-full rounded-2xl">
                <CourseCard course={course} onOpen={(id) => navigate(`course/${id}`)} />
              </div>
            </Reveal3D>
          ))}
        </div>
      )}
      <div className="mt-7 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('courses')} className="gap-2 px-7" data-testid="home-more-courses">
          {t('h.cta1')} <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  )
}
