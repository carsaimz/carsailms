// Carsai LMS — PORQUÊ · pilares em CARTÕES-ARCO (novo)
// Os três pilares da plataforma em janelas de portal com selos de ícone —
// a hierarquia lê-se pela forma, sem numeração decorativa.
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
    <section className="border-y border-border bg-secondary/40 py-16 sm:py-20" aria-labelledby="home-why-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="home-why-title" title={t('h.whyTitle')} />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map(({ icon: Icon, title, description }, index) => (
            <Reveal3D key={title} preset="rise" delay={index * 70} once className="h-full [&>*]:h-full">
              <div data-testid="home-why-module" className="arch-card group flex h-full flex-col items-center px-6 pb-7 pt-10 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-primary/70 bg-background text-primary transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-110">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="font-display mt-5 text-xl font-bold leading-snug tracking-tight">{t(title)}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{t(description)}</p>
              </div>
            </Reveal3D>
          ))}
        </div>
      </div>
    </section>
  )
}
