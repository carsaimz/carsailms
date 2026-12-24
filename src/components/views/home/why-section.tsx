// Carsai Academy — Secção «Porquê o Carsai Academy?» com painéis 3D (v3.1.0)
'use client'
import React from 'react'
import { Clock, Award, Globe } from 'lucide-react'
import { Reveal } from '@/components/lms/reveal'
import { Tilt3DCard, ScrollTransformLayer } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'

export function WhySection() {
  const { t } = useI18n()
  const reasons = [
    { icon: Clock, ti: 'h.why1t', de: 'h.why1d', dir: 'left' as const, num: '01', ry: 4 },
    { icon: Award, ti: 'h.why2t', de: 'h.why2d', dir: 'up' as const, num: '02', ry: 0 },
    { icon: Globe, ti: 'h.why3t', de: 'h.why3d', dir: 'right' as const, num: '03', ry: -4 },
  ]

  return (
    <section className="bg-muted/40 border-y carsai-section carsai-pattern-bg carsai-stage-3d">
      <div className="max-w-7xl mx-auto px-4">
        <Reveal dir="up" className="text-center mb-10">
          <span className="carsai-eyebrow">{t('h.eyebrow')}</span>
          <h2 className="carsai-h2 carsai-display font-bold mt-2">{t('h.whyTitle')}</h2>
          <div className="carsai-rule mx-auto mt-3" aria-hidden />
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6">
          {reasons.map((w, i) => (
            <ScrollTransformLayer key={w.ti} rotateY={w.ry} translateY={i === 1 ? -14 : 8} className="h-full">
              <Reveal dir={w.dir} delay={Math.min(i * 40, 80)} className="h-full">
                <Tilt3DCard intensity={6} className="carsai-panel h-full p-7 flex flex-col items-center text-center gap-3">
                  <span aria-hidden className="carsai-display carsai-stat-num text-4xl font-semibold text-primary/25 select-none">{w.num}</span>
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/15 text-primary flex items-center justify-center -mt-6">
                    <w.icon className="w-6 h-6" aria-hidden />
                  </div>
                  <h3 className="carsai-display font-semibold text-lg">{t(w.ti)}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{t(w.de)}</p>
                </Tilt3DCard>
              </Reveal>
            </ScrollTransformLayer>
          ))}
        </div>
      </div>
    </section>
  )
}
