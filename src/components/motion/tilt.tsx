// Carsai LMS — v3.1 (reestruturação): TILT — cartão 3D que inclina com o cursor
//
// «Design profissional, minimalista e 3D»: os cartões clicáveis da home
// inclinam em perspectiva quando o ponteiro passa por cima (com brilho que
// segue o cursor, pintado com a primária do TEMA — zero cores novas).
// Só corre em (pointer:fine) — telemóvel/desktop tátil ficam estáticos
// (o toque não tem cursor para seguir).
'use client'
import React, { useEffect, useRef, type CSSProperties } from 'react'

export function Tilt({
  children, className = '', max = 8, scale = 1.015, glare = true, style, testid,
}: {
  children: React.ReactNode
  className?: string
  /** inclinação máxima em graus */
  max?: number
  scale?: number
  /** brilho que segue o cursor (usa --primary do tema) */
  glare?: boolean
  style?: CSSProperties
  testid?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return
    if (!window.matchMedia?.('(pointer:fine)').matches) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    let tx = 0, ty = 0   // alvo (graus)
    let cx = 0, cy = 0   // actual (suavizado — seguimento orgânico)
    let hovering = false
    let raf = 0

    const apply = () => {
      el.style.transform = `perspective(900px) rotateX(${(-cy).toFixed(2)}deg) rotateY(${(cx).toFixed(2)}deg)${hovering ? ` scale(${scale})` : ''}`
      // posição do brilho: -max..max → 0..100%
      const mx = ((cx / (max * 2)) + 0.5) * 100
      const my = ((cy / (max * 2)) + 0.5) * 100
      el.style.setProperty('--mx', `${mx.toFixed(1)}%`)
      el.style.setProperty('--my', `${my.toFixed(1)}%`)
    }
    const settle = () => {
      raf = 0
      cx += (tx - cx) * 0.16
      cy += (ty - cy) * 0.16
      apply()
      if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) raf = window.requestAnimationFrame(settle)
      else { cx = tx; cy = ty; apply() }
    }
    const poke = () => { if (!raf) raf = window.requestAnimationFrame(settle) }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      tx = (px - 0.5) * 2 * max
      ty = (py - 0.5) * 2 * max
      hovering = true
      poke()
    }
    const onLeave = () => {
      tx = 0; ty = 0; hovering = false
      poke()
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [max, scale])

  return (
    <div
      ref={ref}
      className={className || undefined}
      style={{ '--mx': '50%', '--my': '50%', transformStyle: 'preserve-3d', ...style } as CSSProperties}
      data-testid={testid}
    >
      {children}
      {glare && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: 'radial-gradient(560px circle at var(--mx) var(--my), color-mix(in oklab, var(--primary) 10%, transparent), transparent 45%)' }}
        />
      )}
    </div>
  )
}
