// Carsai LMS — v3.2: DESTAQUES — carril horizontal com snap.
//
// Um CARRIL horizontal (carsai-rail) que mostra 3 cursos com o seguinte
// espreitando na borda — arrastável no telemóvel, scroll-snap em todo o
// lado. Cartões de saída em tipografia calma; sem contagem mono, sem
// numeração de capítulo.
'use client'
import React from 'react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { CourseCard } from '@/components/lms/shared'
import { SectionHead } from './section-head'
import type { CourseFull } from './types'

export function HomeFeatured({ courses }: { courses: CourseFull[] | null }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const featured = (courses || []).filter((course) => course.is_featured).slice(0, 3)
  const visible = courses || []

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20" aria-labelledby="home-featured-title">
      <SectionHead id="home-featured-title" title={t('h.featured')} allLabel={t('c.viewAll')} onAll={() => navigate('courses')} />
      {!courses ? (
        <div className="carsai-rail mt-8 gap-5" aria-label={t('h.featured')}>
          {[0, 1, 2].map((index) => <Skeleton key={index} className="aspect-[4/3.1] w-full max-w-sm rounded-2xl" />)}
        </div>
      ) : (
        <div className="carsai-rail mt-8 gap-5 pb-2 -mx-5 px-5 sm:mx-0 sm:px-0" data-testid="featured-courses">
          {(featured.length ? featured : visible.slice(0, 3)).map((course, index) => (
            <Reveal3D key={course.id} preset="left" delay={index * 55} once className="w-[88vw] max-w-sm sm:w-[24rem] [&>*]:h-full">
              <div className="h-full">
                <CourseCard course={course} onOpen={(id) => navigate(`course/${id}`)} />
              </div>
            </Reveal3D>
          ))}
          {/* saída do carril: cartão-link «ver todos» — convida ao arrasto */}
          <button onClick={() => navigate('courses')} data-testid="home-more-courses"
            className="carsai-surface carsai-surface-hover group hidden w-[12rem] flex-col items-center justify-center gap-3 sm:flex">
            <span aria-hidden className="text-3xl text-primary transition-transform duration-200 group-hover:translate-x-1">→</span>
            <span className="carsai-label text-sm">{t('h.cta1')}</span>
          </button>
        </div>
      )}
      <div className="mt-6 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('courses')} className="gap-2 px-7" data-testid="home-more-courses-mobile">
          {t('h.cta1')} <span aria-hidden className="text-primary">→</span>
        </Button>
      </div>
    </section>
  )
}
