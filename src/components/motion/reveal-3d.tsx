// Carsai LMS — v3.1 (reestruturação): REVEAL 3D — aparecer/desaparecer ao rolar
//
// O dono pediu (v3.1): «elementos … aparecem ou desaparecem com o scroll».
// O Reveal antigo (v2.105) foi neutralizado em v2.163 por decisão de produto
// dessa altura; aqui volta em versão 3D — e em AMBAS as direcções: entra
// quando chega ao ecrã e sai (desfaz-se) quando o ecrã o deixa.
//
// Implementação (mesma disciplina de performance do site inteiro):
// • UM ÚNICO IntersectionObserver partilhado por todos os Reveal3D
// • animação por WAAPI (element.animate) — só transform + opacity (GPU)
// • entrada: preset 3D → identidade (≤720ms, easing elástico suave)
// • saída: estado actual → preset (340ms) — lê o estilo COMPUTADO no momento
//   do cancelamento para nunca «saltar» no meio de uma entrada
// • respeita prefers-reduced-motion: o conteúdo fica imediatamente visível
//   e não cria trabalho de WAAPI/IntersectionObserver desnecessário
'use client'
import React, { useEffect, useRef } from 'react'

export type Reveal3DPreset =
  | 'rise'    // sobe do fundo com leve inclinação
  | 'drop'    // desce do topo
  | 'left'    // entra da esquerda com viragem 3D
  | 'right'   // entra da direita com viragem 3D
  | 'zoom'    // aproxima (escala + subida)
  | 'flip-x'  // flip completo no eixo X (cartões)
  | 'flip-y'  // flip completo no eixo Y
  | 'spin'    // entra a girar (rotação 2D + escala)

// estado ESCONDIDO de cada preset (o estado visível é sempre «identidade»)
const HIDDEN: Record<Reveal3DPreset, string> = {
  rise: 'translate3d(0, 30px, 0) rotateX(-7deg)',
  drop: 'translate3d(0, -30px, 0)',
  left: 'translate3d(-42px, 0, 0) rotateY(12deg)',
  right: 'translate3d(42px, 0, 0) rotateY(-12deg)',
  zoom: 'scale(0.86) translate3d(0, 12px, 0)',
  'flip-x': 'rotateX(-92deg)',
  'flip-y': 'rotateY(-92deg)',
  spin: 'translate3d(0, 26px, 0) rotate(-14deg) scale(0.92)',
}

type Cb = (visible: boolean) => void

// observer único + callbacks por elemento (o mesmo padrão do Reveal antigo)
let io: IntersectionObserver | null = null
const cbs = new Map<Element, Cb>()

function sharedIO(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return null
  if (!io) {
    io = new IntersectionObserver(
      (entries) => { for (const e of entries) cbs.get(e.target)?.(e.isIntersecting) },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
  }
  return io
}

export function Reveal3D({
  children, preset = 'rise', delay = 0, duration = 700, className = '', style, testid,
  // uma-só-vez: entra e NÃO se desfaz ao sair (para números/hero — o dono
  // quer ver desaparecer na generalidade, mas conteúdo denso cansa se
  // reanimar sempre) — por omissão anima nos dois sentidos
  once = false,
}: {
  children: React.ReactNode
  preset?: Reveal3DPreset
  /** atraso em ms — escadinha/stagger dentro de uma grelha */
  delay?: number
  duration?: number
  className?: string
  style?: React.CSSProperties
  testid?: string
  once?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.style.opacity = '1'
      el.style.transform = 'none'
      return
    }
    const hidden = HIDDEN[preset]
    let current: Animation | null = null

    const commit = (visible: boolean) => {
      el.style.opacity = visible ? '1' : '0'
      el.style.transform = visible ? 'none' : hidden
    }
    const stopCurrent = () => {
      if (current) { try { current.cancel() } catch { /* já terminado */ } current = null }
    }

    const run = (visible: boolean) => {
      if (typeof el.animate !== 'function') { commit(visible); return }
      stopCurrent()
      if (visible) {
        // entrada: do preset para a identidade
        current = el.animate(
          [{ opacity: '0', transform: hidden }, { opacity: '1', transform: 'none' }],
          { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
        )
        current.onfinish = () => { commit(true); stopCurrent() }
      } else {
        // saída: do estado COMPUTADO actual para o preset (sem saltos)
        const cs = getComputedStyle(el)
        const fromTr = cs.transform === 'none' ? 'none' : cs.transform
        current = el.animate(
          [{ opacity: cs.opacity === '0' ? '0' : '1', transform: fromTr }, { opacity: '0', transform: hidden }],
          { duration: 340, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'both' },
        )
        current.onfinish = () => { commit(false); stopCurrent() }
      }
    }

    // primeiro paint: o que já está no ecrã entra logo com a animação (o
    // efeito «escada» do herói); o que está abaixo do vinco esconde-se já
    // (invisível — zero flash) e entra quando o scroll o alcançar
    if (typeof window !== 'undefined') {
      const r = el.getBoundingClientRect()
      const inView = r.top < window.innerHeight && r.bottom > 0
      if (!inView) el.style.opacity = '0'
    }

    if (typeof IntersectionObserver === 'undefined') { commit(true); return }
    cbs.set(el, (visible) => { if (!once || visible) run(visible) })
    sharedIO()!.observe(el)
    return () => { cbs.delete(el); sharedIO()?.unobserve(el); stopCurrent() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, once])

  return (
    <div
      ref={ref}
      data-reveal3d={preset}
      className={className || undefined}
      style={{ willChange: 'transform, opacity', ...(delay ? { transitionDelay: `${delay}ms` } : null), ...style }}
      data-testid={testid}
    >
      {children}
    </div>
  )
}
