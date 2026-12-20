// Carsai LMS — v3.2: PORQUÊ — manifesto em LINHAS, não em cartões.
//
// Estrutura NOVA: em vez de três cartões iguais, uma lista editorial de
// pilares — cada linha é um par ícone+título à esquerda e texto à direita,
// separada por fio. A régua vermelha de 3px à esquerda de cada linha é a
// assinatura. A hierarquia lê-se pela disposição, sem numeração.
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
      <div className="mt-2">
        {pillars.map(({ icon: Icon, title, description }, index) => (
          <Reveal3D key={title} preset="rise" delay={index * 55} once>
            <div
              data-testid="home-why-module"
              className="group grid grid-cols-1 items-start gap-4 border-b border-border/70 py-7 sm:grid-cols-[auto_1fr_1.4fr] sm:gap-8"
            >
              {/* régua vermelha + ícone — a coluna de identidade */}
              <div className="flex items-center gap-4 sm:w-44">
                <span aria-hidden className="h-9 w-[3px] shrink-0 bg-primary transition-opacity [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-70" />
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] border border-border text-primary">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
              </div>
              <h3 className="text-xl font-bold leading-snug tracking-tight sm:pt-1">{t(title)}</h3>
              <p className="text-sm leading-6.5 text-muted-foreground sm:pt-2 sm:text-[15px]">{t(description)}</p>
            </div>
          </Reveal3D>
        ))}
      </div>
    </section>
  )
}
