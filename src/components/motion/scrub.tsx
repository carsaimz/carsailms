// Carsai LMS — v3.1 (reestruturação): SCRUB — transform conduzido pelo scroll
//
// Cada propriedade interpola entre o estado inicial e final, escrita directamente
// no DOM pelo motor partilhado, sem re-render React. O pai fornece perspective
// quando são usadas rotações 3D (rotX/rotY).
'use client'
import React, { useEffect, useRef } from 'react'
import { elementProgress, exitProgress, frameLoop, lerp } from './scroll-engine'
import { LITE_EVENT } from '@/lib/lite-mode'

export type Range = [number, number]

export function Scrub({
  children, className = '', style, testid,
  x, y, rotZ, rotX, rotY, scale, opacity,
  refOverride,
  metric = 'enter',
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  testid?: string
  x?: Range
  y?: Range
  /** rotação 2D em graus */
  rotZ?: Range
  /** rotação 3D X (precisa de perspective no pai) */
  rotX?: Range
  /** rotação 3D Y (precisa de perspective no pai) */
  rotY?: Range
  scale?: Range
  opacity?: Range
  refOverride?: React.RefObject<HTMLElement | null>
  /** 'enter' (a chegar→centro→a sair) ou 'exit' (só a saída do hero). */
  metric?: 'enter' | 'exit'
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let stopLoop: (() => void) | null = null
    const shouldReduce = () => Boolean(motionQuery?.matches || document.documentElement.classList.contains('lite'))
    const clearMotion = () => {
      stopLoop?.()
      stopLoop = null
      el.style.transform = ''
      el.style.opacity = ''
      el.style.willChange = ''
    }
    const paint = () => {
      const src = refOverride?.current ?? el
      if (!src) return
      const p = metric === 'exit' ? exitProgress(src) : elementProgress(src)
      const t: string[] = []
      const tx = x ? lerp(x[0], x[1], p) : 0
      const ty = y ? lerp(y[0], y[1], p) : 0
      if (x || y) t.push(`translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`)
      if (rotZ) t.push(`rotate(${lerp(rotZ[0], rotZ[1], p).toFixed(3)}deg)`)
      if (rotX) t.push(`rotateX(${lerp(rotX[0], rotX[1], p).toFixed(3)}deg)`)
      if (rotY) t.push(`rotateY(${lerp(rotY[0], rotY[1], p).toFixed(3)}deg)`)
      if (scale) t.push(`scale(${lerp(scale[0], scale[1], p).toFixed(4)})`)
      el.style.transform = t.length ? t.join(' ') : ''
      if (opacity) el.style.opacity = lerp(opacity[0], opacity[1], p).toFixed(3)
    }
    const syncMotion = () => {
      if (shouldReduce()) {
        clearMotion()
      } else if (!stopLoop) {
        paint()
        el.style.willChange = 'transform, opacity'
        stopLoop = frameLoop(paint)
      }
    }
    motionQuery?.addEventListener('change', syncMotion)
    window.addEventListener(LITE_EVENT, syncMotion)
    syncMotion()
    return () => {
      clearMotion()
      motionQuery?.removeEventListener('change', syncMotion)
      window.removeEventListener(LITE_EVENT, syncMotion)
    }
  }, [metric])

  return (
    <div ref={ref} className={className || undefined} style={style} data-testid={testid}>
      {children}
    </div>
  )
}

/** Contentor com perspectiva 3D — pai obrigatório de rotX/rotY (Scrub/Tilt). */
export function Perspective({
  children, amount = 1000, className = '', style, testid,
}: {
  children: React.ReactNode
  amount?: number
  className?: string
  style?: React.CSSProperties
  testid?: string
}) {
  return (
    <div className={className || undefined} style={{ perspective: `${amount}px`, ...style }} data-testid={testid}>
      {children}
    </div>
  )
}
