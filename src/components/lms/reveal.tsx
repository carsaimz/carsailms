// Carsai Academy — v3.0.0: revelar ao rolar — ENTRADAS CURTAS, UMA VEZ.
// O dono reportou: «Reduza animações de aparecimento (reveal) das informações
// ao dar scroll, ou reduza o atraso, pois levam tempo para aparecer».
// Correcção (filosofia Emil Kowalski — remove-animations/choreograph):
// • duração ≤240ms + curva ease-out forte (cubic-bezier(0.23,1,0.32,1), no CSS)
// • deslocamento pequeno (8-12px), sem rotateY decorativo
// • REVELA UMA VEZ: ao sair do ecrã o conteúdo PERMANECE visível — voltar a
//   subir não re-anima nada (antes o conteúdo desaparecia e re-animava a cada
//   scroll, o que é o que mais «atrasava» a informação)
// • delays de stagger limitados a 80ms (ver usos nos views)
//
// PERFORMANCE (mantido):
// • UM ÚNICO IntersectionObserver partilhado por toda a app (não um por elemento)
// • só animamos transform + opacity (compositado na GPU, zero layout/paint)
// • reduced-motion e html.lite mostram tudo imediatamente, sem animação (CSS)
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
 * Envolve um bloco e anima-o UMA vez quando entra no viewport.
 * dir = direção de onde o elemento CHEGA (up: sobe para o lugar,
 * left: vem da esquerda, right: vem da direita, down: desce, zoom: aproxima).
 * Depois de visível permanece visível — sem «desaparecer» ao sair do ecrã,
 * sem re-animação ao voltar a subir (v3.0.0, pedido do dono).
 */
export function Reveal({
  children, dir = 'up', delay = 0, className = '', style, testid,
}: {
  children: ReactNode
  dir?: RevealDir
  /** atraso em ms — MÁXIMO 80ms (escadinha curta; ver choreograph: total < 300ms) */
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
    // sem IntersectionObserver (navegador muito antigo) ou reduced-motion:
    // o elemento fica logo visível — via DOM directo (setAttribute), SEM
    // setState síncrono no efeito (o CSS reduced-motion já mostra tudo)
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    if (typeof IntersectionObserver === 'undefined' || reduce) {
      el.setAttribute('data-visible', '')
      return
    }
    const onSee: Cb = (visible) => {
      if (!visible) return // só a entrada interessa: depois fica visível
      setVis(true)
      // revelado UMA vez — deixa de observar (zero trabalho em scrolls futuros)
      cbs.delete(el)
      io?.unobserve(el)
    }
    cbs.set(el, onSee)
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
