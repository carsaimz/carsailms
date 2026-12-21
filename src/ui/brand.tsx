// Carsai Academy — marca: símbolo C (três segmentos em degraus) + wordmark.
// Geometria original: arcos com raios crescentes — o percurso que se abre.
'use client'
import React from 'react'

export function Sym({ size = 28, color = '#F06A4E', className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <g stroke={color} strokeWidth={11.6} strokeLinecap="butt">
        <path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" />
        <path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" />
        <path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" />
      </g>
    </svg>
  )
}

/** Lockup completo: símbolo + CARSAI + «academy» — usado no cabeçalho e rodapé */
export function Brand({ onInk = false, sub = true }: { onInk?: boolean; sub?: boolean }) {
  return (
    <span className="brand">
      <Sym size={30} color={onInk ? '#F2EDE4' : '#F06A4E'} />
      <span>
        <span className="brand-word" style={onInk ? { color: 'var(--on-ink)' } : undefined}>CARSAI</span>
        {sub && <span className="brand-sub">ACADEMY</span>}
      </span>
    </span>
  )
}

/** Voz da marca — frases usadas na aterragem e estados vazios */
export const VOICE = {
  claim: 'Aprende uma ideia. Experimenta-a hoje.',
  next: 'O teu próximo passo já está à vista.',
}
