// Carsai LMS — CATÁLOGO · Sistema «SELO & ARCO» (novo)
// TODOS os cursos publicados numa grelha de fichas com JANELA EM ARCO —
// fim de qualquer carril/vitrine de 3. Destacados primeiro; preço em selo;
// meta em pílulas. Toda a informação de antes preservada (testids incluídos).
'use client'
import React from 'react'
import { ArrowRight, BarChart3, GraduationCap, Layers } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { B64Image } from '@/components/lms/shared'
import { fmtMoney } from '@/lib/client'
import { SectionHead } from './section-head'
import type { CourseFull } from './types'

export function HomeFeatured({ courses }: { courses: CourseFull[] | null }) {
  const { t } = useI18n()
  const { navigate } = useApp()

  const ordered = React.useMemo(() => {
    const all = courses || []
    const feat = all.filter((c) => c.is_featured)
    const rest = all.filter((c) => !c.is_featured)
    return [...feat, ...rest]
  }, [courses])

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20" aria-labelledby="home-featured-title">
      <SectionHead id="home-featured-title" title={t('h.featured')} allLabel={t('c.viewAll')} onAll={() => navigate('courses')}
        count={courses ? ordered.length : undefined} />

      {!courses ? (
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((index) => <Skeleton key={index} className="aspect-[4/3.6] w-full rounded-2xl" />)}
        </div>
      ) : ordered.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{t('h.featured')} — 0</p>
      ) : (
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="featured-courses">
          {ordered.map((course, index) => {
            const price = course.is_free ? t('co.free') : fmtMoney((course.discount_price as number) || course.price, course.currency)
            const hasDiscount = !course.is_free && course.discount_price && course.discount_price < course.price
            return (
              <Reveal3D key={course.id} preset="rise" delay={Math.min(index, 6) * 45} once className="h-full [&>*]:h-full">
                <article
                  data-testid={`catalog-card-${course.slug || course.id}`}
                  onClick={() => navigate(`course/${course.slug || course.id}`)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`course/${course.slug || course.id}`) } }}
                  role="button"
                  tabIndex={0}
                  className="carsai-surface carsai-surface-hover group flex h-full cursor-pointer flex-col overflow-hidden pt-2"
                >
                  {/* janela em arco — a assinatura da casa */}
                  <div className="arch-frame relative mx-3 aspect-[16/9] bg-muted">
                    <B64Image src={course.thumbnail_base64} alt={course.title} seed={course.id} loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]" />
                    <div className="absolute left-0 top-0 flex gap-1.5 p-3">
                      {course.is_free && <Badge className="rounded-full bg-emerald-700 text-white">{t('co.free')}</Badge>}
                      {hasDiscount && <Badge className="rounded-full bg-primary text-primary-foreground">-{Math.round((1 - course.discount_price! / course.price) * 100)}%</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5 pt-4">
                    <div className="flex items-center gap-2.5">
                      {course.category_name && <span className="eyebrow text-[11px]">{course.category_name}</span>}
                      {course.is_featured && <span className="seal-outline ml-auto h-6 w-6 text-[10px]">★</span>}
                    </div>
                    <h3 className="font-display mt-2 line-clamp-2 text-xl font-bold leading-snug tracking-tight">{course.title}</h3>
                    {course.instructor_name && (
                      <p className="mt-1.5 text-sm text-muted-foreground">{course.instructor_name}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
                      {typeof course.total_lessons === 'number' && (
                        <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5 text-primary/80" aria-hidden />{course.total_lessons}</span>
                      )}
                      {typeof course.total_students === 'number' && (
                        <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5 text-primary/80" aria-hidden />{course.total_students}</span>
                      )}
                      {typeof course.level === 'string' && course.level && (
                        <span className="flex items-center gap-1.5"><BarChart3 className="h-3.5 w-3.5 text-primary/80" aria-hidden />{course.level}</span>
                      )}
                    </div>
                    <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
                      <span className="stat-num text-lg">{price}</span>
                      <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:border-primary [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-primary [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary-foreground">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal3D>
            )
          })}
        </div>
      )}

      <div className="mt-10 flex justify-center">
        <button onClick={() => navigate('courses')} data-testid="home-more-courses"
          className="group inline-flex items-center gap-2 rounded-full border border-border bg-transparent px-7 py-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary">
          {t('h.cta1')} <ArrowRight className="h-4 w-4 transition-transform [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1" />
        </button>
      </div>
    </section>
  )
}
