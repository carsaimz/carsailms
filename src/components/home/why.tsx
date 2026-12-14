// Carsai LMS — v3.1: «PORQUÊ» — cartões institucionais limpos
//
// Os cubos 3D girando SAÍRAM daqui (decisão do dono: «os cubos só estão a
// atrapalhar» — cobriam o interior do cartão e roubavam atenção do texto).
// Regra que passa a valer para o site inteiro: os elementos 3D vivem no
// FUNDO ou em pontos específicos (ver src/components/home/hero-scene.tsx),
// nunca sobre o conteúdo. Aqui resta o chip de ícone estático, minimalista.
'use client'
import React from 'react'
import { Clock, Award, Globe } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'

export function HomeWhy() {
  const { t } = useI18n()
  return (
    <section className="bg-muted/40 border-y carsai-section carsai-pattern-bg">
      <div className="max-w-7xl mx-auto px-4">
        <Reveal3D preset="rise" className="text-center mb-10">
          <span className="carsai-eyebrow">{t('h.eyebrow')}</span>
          <h2 className="carsai-h2 carsai-display font-bold mt-2">{t('h.whyTitle')}</h2>
          <div className="carsai-rule mx-auto mt-3" aria-hidden />
        </Reveal3D>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Clock, ti: 'h.why1t', de: 'h.why1d' },
            { icon: Award, ti: 'h.why2t', de: 'h.why2d' },
            { icon: Globe, ti: 'h.why3t', de: 'h.why3d' },
          ].map((w, i) => (
            <Reveal3D key={i} preset={(['left', 'rise', 'right'] as const)[i]} delay={i * 120}>
              <div className="carsai-panel h-full p-7 flex flex-col items-center text-center gap-3">
                <span aria-hidden className="carsai-display carsai-stat-num text-4xl font-semibold text-primary/25 select-none">{['01', '02', '03'][i]}</span>
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center -mt-6">
                  <w.icon className="w-6 h-6" />
                </div>
                <h3 className="carsai-display font-semibold text-lg">{t(w.ti)}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{t(w.de)}</p>
              </div>
            </Reveal3D>
          ))}
        </div>
      </div>
    </section>
  )
}
