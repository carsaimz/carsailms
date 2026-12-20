// Carsai LMS — v3.2: CTA FINAL — a única nota escura da página.
//
// Um painel profundo e calmo (carsai-panel): UMA luz radial da primária,
// título forte e o CTA — sem número-capítulo, sem grelha, sem linha de
// comentário. O encerramento fala a língua do herói em contraste, não em
// decoração.
'use client'
import React from 'react'
import { ArrowRight, GraduationCap } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function HomeCta() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:pb-20" aria-labelledby="home-cta-title">
      <Reveal3D preset="rise" once>
        <div className="carsai-panel relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-16" data-testid="home-cta-panel">
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/10" />
          <div className="relative mx-auto max-w-2xl">
            <span className="relative mx-auto mb-6 grid h-12 w-12 place-items-center rounded-xl border border-white/15 bg-white/5 text-primary">
              <GraduationCap className="h-6 w-6" />
            </span>
            <p className="carsai-label relative text-base text-white/70">{t('h.eyebrow')}</p>
            <h2 id="home-cta-title" className="relative mt-3 text-[clamp(1.6rem,3.6vw,2.4rem)] font-bold tracking-[-.03em]">{t('h.ctaTitle')}</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-sm leading-6 text-white/65 sm:text-base">{t('h.ctaSub')}</p>
            <div className="relative mt-8">
              <Button size="lg" variant="secondary" className="relative gap-2 text-base shadow-lg shadow-black/30" data-testid="home-cta"
                onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}>
                {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="carsai-label relative mt-4 text-sm text-white/50">{t('h.featured')} · {t('h.statsCert')}</p>
            </div>
          </div>
        </div>
      </Reveal3D>
    </section>
  )
}
