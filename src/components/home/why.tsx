// Carsai LMS — v3.2: PORQUÊ — três pilares em cartões editoriais.
//
// Fim das barras mono «<porque-01/>» e dos códigos de canto — a secção
// mostra os três pilares da plataforma com ícone, título forte e texto
// tranquilo. O cartão (carsai-surface) acende a borda com a primária no
// hover, sem teatro.
'use client'
import React from 'react'
import { Award, Clock3, Globe2 } from 'lucide-react'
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
      <SectionHead id="home-why-title" title={t('h.whyTitle')} />
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {pillars.map(({ icon: Icon, title, description }, index) => (
          <Reveal3D key={title} preset="rise" delay={index * 55} once className="h-full [&>*]:h-full">
            <article className="carsai-surface group flex h-full flex-col p-6 sm:p-7" data-testid="home-why-module">
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-primary/15">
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
