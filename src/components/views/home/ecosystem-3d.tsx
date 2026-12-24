// Carsai Academy — Ecossistema 3D de Aprendizagem (v3.1.0)
// Três pilares oficiais com renders 3D gerados em estúdio (zero placeholders)
// que deslizam, giram suavemente e criam profundidade real ao fazer scroll.
// Usa exclusivamente chaves i18n já traduzidas nos 8 dicionários.
'use client'
import React from 'react'
import { ArrowRight, Code2, Server, GraduationCap } from 'lucide-react'
import { Reveal } from '@/components/lms/reveal'
import { Tilt3DCard, ScrollTransformLayer } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function Ecosystem3DSection() {
  const { t } = useI18n()
  const { navigate } = useApp()

  const pillars = [
    {
      id: 'webdev',
      num: '01',
      img: '/brand/pillar-webdev-3d.jpg',
      Icon: Code2,
      title: t('n.courses'),
      desc: t('co.browseSub'),
      route: 'courses',
      tx: -16,
      ry: 5,
    },
    {
      id: 'systems',
      num: '02',
      img: '/brand/pillar-systems-3d.jpg',
      Icon: Server,
      title: t('n.lab'),
      desc: t('lab.rt.simDesc'),
      route: 'lab',
      tx: 0,
      ry: 0,
    },
    {
      id: 'academy',
      num: '03',
      img: '/brand/pillar-academy-3d.jpg',
      Icon: GraduationCap,
      title: t('n.verify'),
      desc: t('verify.sub'),
      route: 'verify',
      tx: 16,
      ry: -5,
    },
  ]

  return (
    <section className="relative bg-muted/30 border-y carsai-section carsai-pattern-bg overflow-x-clip carsai-stage-3d">
      <div className="carsai-halo" aria-hidden />
      <div className="max-w-7xl mx-auto px-4 relative">
        <Reveal dir="up" className="text-center max-w-2xl mx-auto mb-12">
          <span className="carsai-eyebrow">{t('navg.learning')}</span>
          <h2 className="carsai-h2 carsai-display font-bold mt-2">{t('h.ecosystem')}</h2>
          <div className="carsai-rule mx-auto mt-3" aria-hidden />
        </Reveal>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((p, idx) => (
            <ScrollTransformLayer
              key={p.id}
              translateX={p.tx}
              translateY={idx === 1 ? -18 : 12}
              rotateY={p.ry}
              scaleFrom={0.97}
              scaleTo={1.01}
              className="h-full"
            >
              <Reveal dir={(['left', 'up', 'right'] as const)[idx]} delay={Math.min(idx * 40, 80)} className="h-full">
                <button
                  type="button"
                  onClick={() => navigate(p.route)}
                  className="w-full h-full text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-2xl"
                >
                  <Tilt3DCard
                    intensity={8}
                    className="carsai-obsidian-frame h-full rounded-2xl overflow-hidden flex flex-col text-white"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-950">
                      <img
                        src={p.img}
                        alt={p.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                      />
                      <span
                        aria-hidden
                        className="absolute top-3.5 right-3.5 carsai-display carsai-stat-num text-xs font-semibold px-2.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-white/85"
                      >
                        {p.num}
                      </span>
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                        style={{ background: 'linear-gradient(to top, #0c0a09, transparent)' }}
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1 gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                          <p.Icon className="w-4 h-4" aria-hidden />
                        </span>
                        <h3 className="carsai-display font-semibold text-lg text-white">{p.title}</h3>
                      </div>
                      <p className="text-sm text-stone-400 leading-relaxed flex-1">{p.desc}</p>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary mt-2 group-hover:gap-2.5 transition-[gap]">
                        {t('c.viewAll')} <ArrowRight className="w-3.5 h-3.5" aria-hidden />
                      </span>
                    </div>
                  </Tilt3DCard>
                </button>
              </Reveal>
            </ScrollTransformLayer>
          ))}
        </div>
      </div>
    </section>
  )
}
