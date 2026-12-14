// Carsai LMS — v3.1 (reestruturação): CTA — painel-ink com swooshes vivos
//
// Mantém o painel escuro, a grelha blueprint e os swooshes orgânicos
// (assinatura capulana pintada com as variáveis do tema). O que é novo: os
// dois swooshes GIRAM e ESCALAM ao passar o ecrã (Scrub metric='enter') —
// «elementos que giram e se transformam com o scroll».
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D, Scrub } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function HomeCta() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  return (
    <section className="max-w-7xl mx-auto px-4 py-16">
      <Reveal3D preset="zoom">
        <div className="carsai-panel-ink rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
          <div className="carsai-blueprint" aria-hidden />
          {/* dois swooshes em contra-rotação — transformam-se ao rolar */}
          <Scrub metric="enter" className="absolute inset-0" rotZ={[-14, 10]} scale={[0.85, 1.2]} x={[-20, 20]}>
            <div className="carsai-swoosh -bottom-16 -left-16 w-56 h-56" aria-hidden />
          </Scrub>
          <Scrub metric="enter" className="absolute inset-0" rotZ={[12, -10]} scale={[1.2, 0.85]} x={[16, -16]}>
            <div className="carsai-swoosh carsai-swoosh-2 -top-16 -right-10 w-40 h-40" aria-hidden />
          </Scrub>
          <span className="carsai-eyebrow relative" style={{ color: 'oklch(0.85 0.13 65)' }}>{t('h.eyebrow')}</span>
          <h2 className="carsai-h2 carsai-display font-bold relative mt-3">{t('h.ctaTitle')}</h2>
          <p className="mt-3 text-white/80 max-w-xl mx-auto relative">{t('h.ctaSub')}</p>
          {/* logado → "Explorar cursos" em vez de "Começar agora" (registo) */}
          <Button size="lg" variant="secondary" className="mt-7 relative text-base"
            onClick={() => profile ? navigate('courses') : navigate('auth', { tab: 'register' })}>
            {profile ? t('h.cta1') : t('h.ctaBtn')} <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </Reveal3D>
    </section>
  )
}
