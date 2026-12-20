// Carsai LMS — v3.1 (reestruturação): FLOAT — flutuação «idle»
// Elementos flutuam suavemente por WAAPI, sem re-render React.
'use client'
import React, { useEffect, useRef } from 'react'
import { LITE_EVENT } from '@/lib/lite-mode'

export function Float({
  children, className = '', amp = 10, rot = 0, dur = 4, delay = 0, style, testid,
}: {
  children: React.ReactNode
  className?: string
  /** amplitude vertical em px */
  amp?: number
  /** amplitude de rotação em graus (opcional) */
  rot?: number
  /** duração do ciclo em segundos */
  dur?: number
  /** atraso inicial em segundos (desincroniza elementos) */
  delay?: number
  style?: React.CSSProperties
  testid?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof el.animate !== 'function') return
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let animation: Animation | null = null
    const shouldReduce = () => Boolean(motionQuery?.matches || document.documentElement.classList.contains('lite'))
    const syncMotion = () => {
      if (shouldReduce()) {
        animation?.cancel()
        animation = null
      } else if (!animation) {
        animation = el.animate(
          [
            { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
            { transform: `translate3d(0, ${-amp}px, 0) rotate(${rot}deg)` },
          ],
          { duration: dur * 1000, delay: delay * 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
        )
      }
    }
    motionQuery?.addEventListener('change', syncMotion)
    window.addEventListener(LITE_EVENT, syncMotion)
    syncMotion()
    return () => {
      animation?.cancel()
      motionQuery?.removeEventListener('change', syncMotion)
      window.removeEventListener(LITE_EVENT, syncMotion)
    }
  }, [amp, rot, dur, delay])

  return (
    <div ref={ref} className={className || undefined} style={style} data-testid={testid}>
      {children}
    </div>
  )
}
