// Carsai LMS — v3.1 (reestruturação): CURSOS EM DESTAQUE — cartões 3D
//
// Mesma fonte de dados (courses_public, destaque do admin), mesmo CourseCard
// da plataforma; o que é novo: cada cartão entra em escada 3D (Reveal3D
// 'rise') e INCLINA com o cursor (Tilt 6° + brilho da primária do tema).
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D, Tilt } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { CourseCard } from '@/components/lms/shared'
import type { CourseFull } from './types'

export function HomeFeatured({ courses }: { courses: CourseFull[] | null }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const featured = (courses || []).filter((c) => c.is_featured).slice(0, 3)
  const list = courses || []
  return (
    <section className="max-w-7xl mx-auto px-4 carsai-section carsai-pattern-bg">
      <div className="flex items-end justify-between mb-8">
        <Reveal3D preset="left">
          <div>
            <span className="carsai-eyebrow">{t('h.featuredSub')}</span>
            <h2 className="carsai-h2 carsai-display font-bold mt-1.5">{t('h.featured')}</h2>
            <div className="carsai-rule mt-3" aria-hidden />
          </div>
        </Reveal3D>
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
            <Reveal3D key={c.id} preset="rise" delay={i * 110} className="h-full [&>*]:h-full">
              <Tilt max={6} className="relative h-full rounded-xl">
                <CourseCard course={c} onOpen={(id) => navigate(`course/${id}`)} />
              </Tilt>
            </Reveal3D>
          ))}
        </div>
      )}
      {/* botão "ver mais" no telemóvel — o do cabeçalho só existe ≥sm */}
      <Reveal3D preset="zoom" className="mt-8 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('courses')} className="gap-1.5 px-8"
          data-testid="home-more-courses">
          {t('h.cta1')} <ArrowRight className="w-4 h-4" />
        </Button>
      </Reveal3D>
    </section>
  )
}
