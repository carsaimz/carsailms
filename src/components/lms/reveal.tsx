// Carsai LMS — v2.105: revelar/esconder ao rolar (pedido do produto:
// «animações de texto aparecendo/desaparecendo, em direções diferentes,
// ao dar scroll — no hero e em algumas páginas… desde que não deixe o site lento»)
//
// PERFORMANCE (o requisito exigiu rapidez):
// • UM ÚNICO IntersectionObserver partilhado por toda a app (não um por elemento)
// • só animamos transform + opacity (compositado na GPU, zero layout/paint)
// • durações curtas (≤720ms) e easing de saída rápida
// • v2.110: SEM guard de prefers-reduced-motion — o requisito não via NENHUMA
//   animação (o Android dele reporta reduce) e pediu «Deveria ter animações
//   suaves de entrada e saída…» — agora anima SEMPRE (só GPU)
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
    // v2.110: sem guard reduced-motion — anima sempre; só se o IO não existir
    // (navegador muito antigo) o elemento fica logo visível — via DOM directo
    // (setAttribute), SEM setState síncrono no efeito
    if (typeof IntersectionObserver === 'undefined') {
      el.setAttribute('data-visible', '')
      return
    }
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

/**
 * v2.105 → v2.110: ícone decorativo do herói com SURGIR + flutuação.
 * • SURGIR: o invólucro entra com carsai-pop-in (escala+opacidade, escalonado
 *   pelo delaySec — «surgir»)
 * • flutuação: o ícone em si continua carsai-float (ou carsai-float-hop com
 *   hop — «pular»: salto periódico, v2.110)
 * • posição/tamanho/cor ficam no invólucro; o ícone herda currentColor.
 */
export function FloatIcon({
  Icon, className, delaySec = 0, durSec = 7, hop = false,
}: {
  Icon: React.ComponentType<{ className?: string; style?: CSSProperties }>
  className?: string
  delaySec?: number
  durSec?: number
  /** v2.110: variante que SALTA periodicamente (pular) */
  hop?: boolean
}) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none select-none absolute carsai-pop block ${className || ''}`}
      style={{ animationDelay: `${(delaySec * 0.5).toFixed(2)}s` }}
    >
      <Icon
        className={`h-full w-full ${hop ? 'carsai-float-hop' : 'carsai-float'}`}
        style={{ animationDelay: `${delaySec}s`, animationDuration: `${durSec}s` }}
      />
    </span>
  )
}
