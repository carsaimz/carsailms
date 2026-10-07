// Carsai LMS — v2.105: revelar/esconder ao rolar (pedido do dono:
// «animações de texto aparecendo/desaparecendo, em direções diferentes,
// ao dar scroll — no hero e em algumas páginas… desde que não deixe o site lento»)
//
// PERFORMANCE (o dono exigiu rapidez):
// • UM ÚNICO IntersectionObserver partilhado por toda a app (não um por elemento)
// • só animamos transform + opacity (compositado na GPU, zero layout/paint)
// • durações curtas (≤650ms) e easing de saída rápida
// • prefers-reduced-motion: tudo visível de imediato, sem animação
'use client'
import React, { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type RevealDir = 'up' | 'down' | 'left' | 'right' | 'zoom'

type Cb = (visible: boolean) => void
// observer único + registo de callbacks por elemento
let io: IntersectionObserver | null = null
const cbs = new Map<Element, Cb>()

function sharedIO(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null
  if (!io) {
    io = new IntersectionObserver(
      (entries) => { for (const e of entries) cbs.get(e.target)?.(e.isIntersecting) },
      // threshold baixo + margem negativa: entra cedo suficiente para parecer
      // natural, mas só quando realmente visível (não anima fora do ecrã)
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
  }
  return io
}

const reduced = () =>
  typeof window !== 'undefined' && typeof matchMedia !== 'undefined' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Envolve um bloco e anima-o quando entra/sai do viewport.
 * dir = direção de onde o elemento CHEGA (up: sobe para o lugar,
 * left: vem da esquerda, right: vem da direita, down: desce, zoom: aproxima).
 * Ao sair do ecrã volta ao estado inicial — «aparecer/desaparecer» ao rolar.
 */
export function Reveal({
  children, dir = 'up', delay = 0, className = '', style, testid,
}: {
  children: ReactNode
  dir?: RevealDir
  /** atraso em ms (escadinha/stagger dentro de uma grelha) */
  delay?: number
  className?: string
  style?: CSSProperties
  testid?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [vis, setVis] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // prefers-reduced-motion (ou IntersectionObserver indisponível): o CSS
    // («@media (prefers-reduced-motion: reduce)») já mostra tudo SEM animar —
    // não é preciso estado (e evita setState síncrono no efeito)
    if (reduced() || typeof IntersectionObserver === 'undefined') return
    cbs.set(el, setVis)
    sharedIO()!.observe(el)
    return () => { cbs.delete(el); sharedIO()?.unobserve(el) }
  }, [])

  return (
    <div
      ref={ref}
      data-reveal={dir}
      data-visible={vis ? '' : undefined}
      className={className || undefined}
      style={{ ...(delay ? { transitionDelay: `${delay}ms` } : null), ...style }}
      data-testid={testid}
    >
      {children}
    </div>
  )
}

/** v2.105: ícone decorativo flutuante do herói — pequeno, lento e subtio. */
export function FloatIcon({
  Icon, className, delaySec = 0, durSec = 7,
}: {
  Icon: React.ComponentType<{ className?: string; style?: CSSProperties }>
  className?: string
  delaySec?: number
  durSec?: number
}) {
  return (
    <Icon
      aria-hidden
      className={`pointer-events-none select-none absolute carsai-float ${className}`}
      // duração/atraso variados por ícone — animação só de transform (GPU)
      style={{ animationDelay: `${delaySec}s`, animationDuration: `${durSec}s` }}
    />
  )
}
