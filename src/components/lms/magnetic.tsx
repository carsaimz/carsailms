// Carsai Academy — v3.0.0: botões magnéticos — micro-coreografia que segue o cursor
//
// Pedido do dono: «mais animações que sigam o cursor… limpas, cinematográficas».
// Um botão primário que se inclina levemente NA DIREÇÃO do cursor enquanto este
// passa perto, e volta ao lugar com mola suave quando sai — interacção de
// estúdio (Apple/Linear), transform-only, zero re-render.
//
// Regras (Emil Kowalski — animations-that-feel-right):
// • só botões grandes/primários usam (nunca listas ou links de texto)
// • deslocamento máx. 5px + rotação de 0.6° — perceptível, nunca cômico
// • volta com cubic-bezier de saída suave; reduced-motion / html.lite / toque:
//   o componente nem sequer liga os listeners
'use client'
import React, { useCallback, useRef } from 'react'

export function Magnetic({
  children,
  className = '',
  strength = 0.18,
  maxShift = 5,
}: {
  children: React.ReactNode
  className?: string
  /** 0..1 — fracção do delta cursor→centro que o botão persegue */
  strength?: number
  maxShift?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const raf = useRef(0)
  const enabled = useRef<boolean | null>(null)

  const can = useCallback(() => {
    if (enabled.current === null) {
      enabled.current =
        window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches === true &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === false &&
        !document.documentElement.classList.contains('lite')
    }
    return enabled.current
  }, [])

  const apply = useCallback((dx: number, dy: number) => {
    const el = ref.current
    if (!el) return
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${(dx * 0.12).toFixed(2)}deg)`
  }, [])

  const onMove = useCallback((e: React.PointerEvent) => {
    if (!can()) return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const dx = (e.clientX - cx) * strength
    const dy = (e.clientY - cy) * strength
    const d = Math.hypot(dx, dy)
    const k = d > maxShift ? maxShift / d : 1
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      const el2 = ref.current
      if (!el2) return
      el2.style.transition = 'transform 90ms linear'
      apply(dx * k, dy * k)
    })
  }, [apply, can, maxShift, strength])

  const onLeave = useCallback(() => {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(raf.current)
    // volta com mola — 380ms ease-out-quint, o «fim de frase» da interacção
    el.style.transition = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)'
    apply(0, 0)
  }, [apply])

  return (
    <div ref={ref} className={`carsai-magnetic will-change-transform ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  )
}
