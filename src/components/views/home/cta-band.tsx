// Carsai Academy — Banda CTA final com profundidade 3D (v3.1.0)
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Reveal } from '@/components/lms/reveal'
import { ScrollTransformLayer } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function CtaBand() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()

  return (
    <section className="max-w-7xl mx-auto px-4 py-16 carsai-stage-3d">
      <ScrollTransformLayer scaleFrom={0.96} scaleTo={1.01} rotateX={3}>
        <Reveal dir="zoom">
          <div className="carsai-panel-ink rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
            <div className="carsai-blueprint" aria-hidden />
            <div className="carsai-swoosh -bottom-16 -left-16 w-56 h-56" aria-hidden />
            <div className="carsai-swoosh carsai-swoosh-2 -top-16 -right-10 w-40 h-40" aria-hidden />
            <span className="carsai-eyebrow relative" style={{ color: 'var(--chart-1)' }}>{t('h.eyebrow')}</span>
            <h2 className="carsai-h2 carsai-display font-bold relative mt-3">{t('h.ctaTitle')}</h2>
            <p className="mt-3 text-white/80 max-w-xl mx-auto relative">{t('h.ctaSub')}</p>
            <Button size="lg" variant="secondary" className="mt-7 relative text-base shadow-xl"
              onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}>
              {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Reveal>
      </ScrollTransformLayer>
    </section>
  )
}
