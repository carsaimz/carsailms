// Carsai LMS — v3.2: CTA FINAL — banda de TINTA a largura total.
//
// Correcção da falha de contraste (texto branco sobre cartão claro): o
// encerramento passa a uma banda SEMPRE escura (carsai-strip = tinta nos
// dois modos) com texto claro explícito e o botão VERMELHO como nota final.
// Composição de catálogo: régua vermelha, título à esquerda, acção à direita.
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
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-16">
        <Reveal3D preset="rise" once>
          <div className="grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="carsai-label flex items-center gap-3 text-sm" style={{ color: 'var(--carsai-ink-muted)' }}>
                <span aria-hidden className="inline-block h-2.5 w-2.5 bg-primary" />
                {t('h.eyebrow')}
              </p>
              <h2 id="home-cta-title" className="mt-3 max-w-[22ch] text-[clamp(1.7rem,3.6vw,2.5rem)] font-bold leading-tight tracking-[-.03em]"
                style={{ color: 'var(--carsai-ink-text)' }}>
                {t('h.ctaTitle')}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 sm:text-base" style={{ color: 'var(--carsai-ink-muted)' }}>
                {t('h.ctaSub')}
              </p>
            </div>
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <Button size="lg" onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}
                className="gap-2 rounded-[4px] text-base" data-testid="home-cta">
                {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="h-4 w-4" />
              </Button>
              <p className="carsai-label text-sm" style={{ color: 'var(--carsai-ink-muted)' }}>
                {t('h.featured')} · {t('h.statsCert')}
              </p>
            </div>
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
