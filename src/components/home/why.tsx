// Carsai LMS — v3.1 (reestruturação): «PORQUÊ» — cubos 3D temáticos
//
// Os três cartões institucionais (mesmos textos/ícones principais) ganham um
// CUBO 3D em rotação contínua: a face frontal mantém o ícone original
// (relógio/certificado/globo) e as faces laterais/topo/fundo mostram os
// temas da plataforma — programação (Code2), terminal Linux do lab
// (Terminal), livros e capelo — «elementos relacionados á educação, assim
// como programação, desenvolvimento web, sistema, mas que não saiam fora do
// contexto do projecto». WAAPI infinito, só transform (GPU).
'use client'
import React, { useEffect, useRef } from 'react'
import { Clock, Award, Globe, Code2, Terminal, BookOpen, GraduationCap, type LucideIcon } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'

// Cubo 3D com 6 faces de ícones, girando continuamente no eixo Y (com leve
// inclinação X para o olho ler duas faces ao mesmo tempo — sensação de volume)
function Cube3D({ front, sides, size = 56 }: { front: LucideIcon; sides: LucideIcon[]; size?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function') return
    const an = el.animate(
      [
        { transform: 'rotateX(-16deg) rotateY(0deg)' },
        { transform: 'rotateX(-16deg) rotateY(360deg)' },
      ],
      { duration: 10000, iterations: Infinity, easing: 'linear' },
    )
    return () => { try { an.cancel() } catch { /* já cancelado */ } }
  }, [])
  const half = size / 2
  const faces: { t: string; Icon: LucideIcon }[] = [
    { t: `translateZ(${half}px)`, Icon: front },
    { t: `rotateY(90deg) translateZ(${half}px)`, Icon: sides[0] ?? front },
    { t: `rotateY(180deg) translateZ(${half}px)`, Icon: sides[1] ?? front },
    { t: `rotateY(-90deg) translateZ(${half}px)`, Icon: sides[2] ?? front },
    { t: `rotateX(90deg) translateZ(${half}px)`, Icon: sides[3] ?? front },
    { t: `rotateX(-90deg) translateZ(${half}px)`, Icon: sides[4] ?? front },
  ]
  return (
    <div className="relative shrink-0" style={{ perspective: 620, width: size, height: size }} aria-hidden>
      <div ref={ref} style={{ width: size, height: size, position: 'relative', transformStyle: 'preserve-3d' }}>
        {faces.map((f, i) => (
          <div key={i}
            style={{ position: 'absolute', inset: 0, transform: f.t, backfaceVisibility: 'hidden' }}
            className="rounded-lg border border-border/60 bg-background/95 text-primary flex items-center justify-center shadow-sm">
            <f.Icon className="w-5 h-5" />
          </div>
        ))}
      </div>
    </div>
  )
}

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
            { front: Clock, sides: [Code2, Terminal, BookOpen, GraduationCap, Code2] as LucideIcon[], ti: 'h.why1t', de: 'h.why1d' },
            { front: Award, sides: [GraduationCap, BookOpen, Code2, Terminal, Award] as LucideIcon[], ti: 'h.why2t', de: 'h.why2d' },
            { front: Globe, sides: [Terminal, Code2, GraduationCap, BookOpen, Globe] as LucideIcon[], ti: 'h.why3t', de: 'h.why3d' },
          ].map((w, i) => (
            <Reveal3D key={i} preset={(['left', 'rise', 'right'] as const)[i]} delay={i * 120}>
              <div className="carsai-panel h-full p-7 flex flex-col items-center text-center gap-3">
                <span aria-hidden className="carsai-display carsai-stat-num text-4xl font-semibold text-primary/25 select-none">{['01', '02', '03'][i]}</span>
                {/* o cubo substitui o chip estático do ícone — o ícone principal
                    fica na face frontal, os temas da plataforma nas outras */}
                <div className="-mt-7 mb-1">
                  <Cube3D front={w.front} sides={w.sides} />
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
