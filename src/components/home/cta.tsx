// Carsai LMS — CTA FINAL · portal de tinta (novo)
// Banda SEMPRE escura com texto creme explícito (nunca claro-sobre-claro),
// título em serif, selo de marca e botão vermelho — fechamento editorial.
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function HomeCta() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  return (
    <section className="carsai-strip" aria-labelledby="home-cta-title" data-testid="home-cta-panel">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal3D preset="rise" once>
          <div className="mx-auto max-w-3xl text-center">
            <span className="seal-outline mx-auto grid h-14 w-14 place-items-center text-2xl" aria-hidden>✦</span>
            <p className="eyebrow mt-5 justify-center text-[color:var(--ink-muted)]">{t('h.eyebrow')}</p>
            <h2 id="home-cta-title" className="font-display mt-3 text-[clamp(1.8rem,4vw,2.7rem)] font-bold leading-tight tracking-[-.02em] text-[color:var(--ink-text)]">
              {t('h.ctaTitle')}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[color:var(--ink-muted)] sm:text-base sm:leading-8">
              {t('h.ctaSub')}
            </p>
            <div className="mt-8 flex justify-center">
              <Button size="lg" onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}
                className="gap-2 rounded-full text-base" data-testid="home-cta">
                {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-5 text-xs text-[color:var(--ink-muted)]">
              {t('h.featured')} · {t('h.statsCert')}
            </p>
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
