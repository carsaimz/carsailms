'use client'
import React from 'react'
import { Award, Clock3, Globe2 } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'

export function HomeWhy() {
  const { t } = useI18n()
  const pillars = [
    { icon: Clock3, title: 'h.why1t', description: 'h.why1d' },
    { icon: Award, title: 'h.why2t', description: 'h.why2d' },
    { icon: Globe2, title: 'h.why3t', description: 'h.why3d' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20" aria-labelledby="home-why-title">
      <Reveal3D preset="rise" once className="mb-10 max-w-2xl">
        <span className="carsai-eyebrow">{t('h.eyebrow')}</span>
        <h2 id="home-why-title" className="carsai-h2 carsai-display mt-2 font-bold">{t('h.whyTitle')}</h2>
        <div className="carsai-rule mt-3" aria-hidden />
      </Reveal3D>
      <div className="grid gap-4 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, description }, index) => (
          <Reveal3D key={title} preset="rise" delay={index * 55} once>
            <article className="group h-full rounded-2xl border bg-card p-6 shadow-sm transition-colors duration-200 hover:border-primary/30 sm:p-7">
              <div className="mb-8 flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span aria-hidden className="carsai-display text-3xl font-semibold tabular-nums text-muted-foreground/25">0{index + 1}</span>
              </div>
              <h3 className="carsai-display text-xl font-semibold">{t(title)}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{t(description)}</p>
            </article>
          </Reveal3D>
        ))}
      </div>
    </section>
  )
}
