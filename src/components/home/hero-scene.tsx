// Carsai LMS — v3.2: CENA DE FUNDO INTERACTIVA DO HERÓI (SÓ DESKTOP)
//
// Regra do dono para «site 3D interactivo»: os elementos vivem no FUNDO —
// NUNCA sobre o conteúdo — e contam a história do próprio site. A
// plataforma é aberta a TODO o tipo de curso, por isso a cena fala de
// EDUCAÇÃO UNIVERSAL: uma aula em progresso, um certificado, uma turma
// activa — e luzes abstratas da própria paleta. Nada de terminais,
// editores ou glifos de código (correção do dono, 2026-12-20).
// • ACOMPANHAM (depth positivo) ou SE AFASTAM (depth negativo) do cursor —
//   UM listener no herói + UM rAF, escrita directa no DOM (zero re-render)
// • DESAPARECEM com a saída do herói (o pai usa Scrub) e flutuam «idle»
//   desincronizados (Float)
// • NÃO EXISTEM no telemóvel: o matchMedia (≥1024px + hover + pointer:fine)
//   decide; em mobile NENHUM DOM é renderizado — design leve e minimalista
// • pointer-events-none em tudo e por baixo do conteúdo (z-10 do herói):
//   nunca bloqueiam nem tapam texto — estão no fundo, como é devido.
// Paleta: só variáveis do tema e tints da primária — zero hex novo.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Award, BookOpen, Users } from 'lucide-react'
import { Float } from '@/components/motion'

type SceneEl = {
  /** px que persegue (positivo) ou foge (negativo) do cursor */
  depth: number
  /** graus de rotação por unidade de desvio horizontal */
  rot: number
  /** posição absoluta dentro do herói (margens/fundo — nunca sobre o texto) */
  cls: string
  float?: { amp: number; dur: number; delay: number; rot: number }
  node: React.ReactNode
}

// ── elementos temáticos (educação universal — CSS puro, sem imagens novas) ──

// aula em progresso — um curso com capa e barra de progresso
function LessonCard() {
  return (
    <div className="w-48 rounded-xl border border-border/70 bg-card/85 shadow-lg backdrop-blur-sm overflow-hidden text-left">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/60">
        <span className="grid h-6 w-6 place-items-center rounded-md bg-primary/10 text-primary">
          <BookOpen className="h-3.5 w-3.5" aria-hidden />
        </span>
        <span className="text-[11px] font-medium text-foreground/70">Aula 3 de 12</span>
      </div>
      <div className="px-3 py-3 space-y-1.5" aria-hidden>
        <div className="h-1.5 rounded-full bg-primary/40 w-3/4" />
        <div className="h-1.5 rounded-full bg-primary/25 w-1/2 ml-3" />
        <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
          <div className="h-full w-1/3 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  )
}

// certificado — a recompensa de toda a formação, em qualquer área
function CertificateCard() {
  return (
    <div className="w-44 rounded-xl border border-border/70 bg-card/85 shadow-lg backdrop-blur-sm overflow-hidden text-left">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/60">
        <span className="grid h-6 w-6 place-items-center rounded-md bg-chart-1/10 text-chart-1">
          <Award className="h-3.5 w-3.5" aria-hidden />
        </span>
        <span className="text-[11px] font-medium text-foreground/70">Certificado</span>
      </div>
      <div className="px-3 py-3 space-y-1.5" aria-hidden>
        <div className="h-1.5 rounded-full bg-foreground/15 w-2/3" />
        <div className="h-1.5 rounded-full bg-foreground/10 w-1/2" />
        <div aria-hidden className="mt-2 flex gap-1">
          <span className="h-1 w-6 rounded-full bg-primary" />
          <span className="h-1 w-3 rounded-full bg-chart-1" />
          <span className="h-1 w-2 rounded-full bg-foreground/20" />
        </div>
      </div>
    </div>
  )
}

// turma activa — colegas a aprender em simultâneo (comunidade)
function CohortCard() {
  return (
    <div className="flex items-center gap-3 rounded-full border border-border/70 bg-card/85 px-4 py-2.5 shadow-lg backdrop-blur-sm">
      <div className="flex -space-x-2" aria-hidden>
        <span className="h-6 w-6 rounded-full border-2 border-card bg-gradient-to-br from-primary to-chart-1" />
        <span className="h-6 w-6 rounded-full border-2 border-card bg-gradient-to-br from-chart-2 to-primary" />
        <span className="h-6 w-6 rounded-full border-2 border-card bg-gradient-to-br from-chart-1 to-chart-2" />
      </div>
      <span className="flex items-center gap-1.5 text-[11px] font-medium text-foreground/70">
        <Users className="h-3.5 w-3.5 text-primary" aria-hidden /> em aula agora
      </span>
    </div>
  )
}

// luz abstrata — anel suave da paleta (geometria, sem símbolos)
function Ring({ cls }: { cls: string }) {
  return <span aria-hidden className={`block rounded-full border-[1.5px] border-primary/15 ${cls}`} />
}

const SCENE: SceneEl[] = [
  { depth: 20, rot: -5, cls: 'left-[4%] top-[10%]', float: { amp: 6, dur: 5.2, delay: 0.4, rot: 2 }, node: <LessonCard /> },
  { depth: -28, rot: 4, cls: 'right-[6%] top-[7%]', node: <Ring cls="h-40 w-40" /> },
  { depth: -14, rot: -6, cls: 'left-[57%] top-[44%]', node: <Ring cls="h-24 w-24 border-primary/12" /> },
  { depth: 30, rot: 6, cls: 'left-[4%] bottom-[16%]', float: { amp: 7, dur: 6, delay: 1.2, rot: -2 }, node: <CohortCard /> },
  { depth: -32, rot: -4, cls: 'left-[42%] bottom-[5%]', float: { amp: 6, dur: 6.4, delay: 0.8, rot: 2 }, node: <CertificateCard /> },
  { depth: 12, rot: 5, cls: 'right-[6%] bottom-[18%]', node: <Ring cls="h-28 w-28 border-chart-1/15" /> },
]

const DESKTOP_MQ = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

export function HeroScene({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  // só desktop com cursor fino — telemóvel/tablet não renderizam DOM nenhum
  const [on, setOn] = useState(false)
  const [ready, setReady] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia?.(DESKTOP_MQ)
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const upd = () => setOn(mq.matches && !motion?.matches && !document.documentElement.classList.contains('lite'))
    upd()
    mq.addEventListener('change', upd)
    motion?.addEventListener('change', upd)
    const observer = new MutationObserver(upd)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => { mq.removeEventListener('change', upd); motion?.removeEventListener('change', upd); observer.disconnect() }
  }, [])

  // parallax com o cursor: UM listener no próprio herói + UM rAF
  // (os filhos ACOMPANHAM ou SE AFASTAM conforme a profundidade de cada um)
  useEffect(() => {
    if (!on) return
    const root = rootRef.current
    const section = sectionRef.current
    if (!root || !section) return
    const kids = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]'))
    let tx = 0, ty = 0   // alvo (−1..1 a partir do centro do herói)
    let cx = 0, cy = 0   // actual (suavizado — seguimento orgânico)
    let raf = 0
    const apply = () => {
      for (const k of kids) {
        const d = Number(k.dataset.depth || 0)
        const r = Number(k.dataset.rot || 0)
        k.style.transform = `translate3d(${(cx * d).toFixed(2)}px, ${(cy * d * 0.6).toFixed(2)}px, 0) rotate(${(cx * r).toFixed(2)}deg)`
      }
    }
    const settle = () => {
      cx += (tx - cx) * 0.075
      cy += (ty - cy) * 0.075
      apply()
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = window.requestAnimationFrame(settle)
      else raf = 0
    }
    const poke = () => { if (!raf) raf = window.requestAnimationFrame(settle) }
    const onMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect()
      if (!r.width || !r.height) return
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      poke()
    }
    const onLeave = () => { tx = 0; ty = 0; poke() }
    section.addEventListener('mousemove', onMove, { passive: true })
    section.addEventListener('mouseleave', onLeave, { passive: true })
    const t0 = window.setTimeout(() => setReady(true), 30)
    return () => {
      section.removeEventListener('mousemove', onMove)
      section.removeEventListener('mouseleave', onLeave)
      window.clearTimeout(t0)
      if (raf) window.cancelAnimationFrame(raf)
      for (const k of kids) k.style.transform = ''
    }
  }, [on, sectionRef])

  if (!on) return null
  return (
    <div ref={rootRef} aria-hidden
      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
      {SCENE.map((g, i) => (
        <div key={i} data-depth={g.depth} data-rot={g.rot}
          className={`absolute will-change-transform ${g.cls}`}>
          {g.float
            ? <Float amp={g.float.amp} dur={g.float.dur} delay={g.float.delay} rot={g.float.rot}>{g.node}</Float>
            : g.node}
        </div>
      ))}
    </div>
  )
}
