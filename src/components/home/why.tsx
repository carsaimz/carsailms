// Carsai LMS — v3.2: PORQUÊ — módulos com frame Console (do zero).
//
// Três pilares como MÓDULOS de sistema: cada cartão abre com uma barra
// mono (<porque-01/>), o ícone à direita e a descrição abaixo — o frame
// de códigos de canto (carsai-frame) acende com a primária no hover.
'use client'
import React from 'react'
import { ArrowUpRight, Award, Clock3, Globe2 } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'
import { SectionHead } from './section-head'

export function HomeWhy() {
  const { t } = useI18n()
  const pillars = [
    { icon: Clock3, title: 'h.why1t', description: 'h.why1d' },
    { icon: Award, title: 'h.why2t', description: 'h.why2d' },
    { icon: Globe2, title: 'h.why3t', description: 'h.why3d' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20" aria-labelledby="home-why-title">
      <SectionHead chapter="03" kicker={t('h.eyebrow')} title={t('h.whyTitle')} />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, description }, index) => (
          <Reveal3D key={title} preset="rise" delay={index * 55} once className="h-full [&>*]:h-full">
            <article className="carsai-frame carsai-frame-hover group flex h-full flex-col p-6 sm:p-7" data-testid="home-why-module">
              {/* barra mono do módulo */}
              <div className="mb-7 flex items-center justify-between">
                <span className="font-mono text-[11px] tracking-wider text-muted-foreground/70">&lt;porque-{String(index + 1).padStart(2, '0')}/&gt;</span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground/30 transition-all duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5" aria-hidden />
              </div>
              <span className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-primary/8 text-primary ring-1 ring-primary/15 transition-colors duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-primary/14">
                <Icon className="h-5.5 w-5.5" aria-hidden />
              </span>
              <h3 className="text-lg font-bold tracking-tight">{t(title)}</h3>
              <p className="mt-2.5 text-sm leading-6.5 text-muted-foreground">{t(description)}</p>
            </article>
          </Reveal3D>
        ))}
      </div>
    </section>
  )
}
