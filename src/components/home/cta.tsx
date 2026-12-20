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
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-stone-950 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
          <div aria-hidden className="carsai-blueprint absolute inset-0 opacity-50" />
          <div aria-hidden className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-white/5 text-primary">
              <GraduationCap className="h-6 w-6" />
            </span>
            <span className="carsai-eyebrow text-white/75">{t('h.eyebrow')}</span>
            <h2 id="home-cta-title" className="carsai-h2 carsai-display mt-3 font-bold">{t('h.ctaTitle')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/70 sm:text-base">{t('h.ctaSub')}</p>
            <Button size="lg" variant="secondary" className="relative mt-7 gap-2 text-base" data-testid="home-cta"
              onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}>
              {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Reveal3D>
    </section>
  )
}
