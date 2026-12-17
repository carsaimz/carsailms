// Carsai LMS — v3.1 (reestruturação): FLOAT — flutuação «idle»
//
// «Elementos que acompanham»: objetos 3D da home flutuam suavemente no lugar
// (sobe-desce orgânico, com rotação opcional), cada um com duração/atraso
// diferentes para nunca ficarem sincronizados. WAAPI infinito alternado —
// GPU, zero re-render, adormece sozinho quando o separador sai de foco.
'use client'
import React, { useEffect, useRef } from 'react'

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
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const an = el.animate(
      [
        { transform: `translate3d(0, 0, 0) rotate(0deg)` },
        { transform: `translate3d(0, ${-amp}px, 0) rotate(${rot}deg)` },
      ],
      { duration: dur * 1000, delay: delay * 1000, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    )
    return () => { try { an.cancel() } catch { /* já cancelado */ } }
  }, [amp, rot, dur, delay])

  return (
    <div ref={ref} className={className || undefined} style={style} data-testid={testid}>
      {children}
    </div>
  )
}
