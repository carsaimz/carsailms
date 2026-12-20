// Carsai LMS — v3.1 (reestruturação): TILT — cartão 3D que inclina com o cursor
// A inclinação usa a cor primária do tema e só responde a ponteiros de rato.
'use client'
import React, { useEffect, useRef, type CSSProperties } from 'react'
import { LITE_EVENT } from '@/lib/lite-mode'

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
    const hoverQuery = window.matchMedia?.('(any-hover: hover) and (any-pointer: fine)')
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let tx = 0, ty = 0
    let cx = 0, cy = 0
    let hovering = false
    let raf = 0
    const canTilt = () => Boolean(hoverQuery?.matches && !motionQuery?.matches && !document.documentElement.classList.contains('lite'))
    const resetImmediately = () => {
      tx = 0; ty = 0; cx = 0; cy = 0; hovering = false
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      el.style.transform = ''
      el.style.setProperty('--mx', '50%')
      el.style.setProperty('--my', '50%')
    }
    const apply = () => {
      el.style.transform = `perspective(900px) rotateX(${(-cy).toFixed(2)}deg) rotateY(${cx.toFixed(2)}deg)${hovering ? ` scale(${scale})` : ''}`
      const mx = ((cx / (max * 2)) + 0.5) * 100
      const my = ((cy / (max * 2)) + 0.5) * 100
      el.style.setProperty('--mx', `${mx.toFixed(1)}%`)
      el.style.setProperty('--my', `${my.toFixed(1)}%`)
    }
    const settle = () => {
      raf = 0
      if (!canTilt()) { resetImmediately(); return }
      cx += (tx - cx) * 0.16
      cy += (ty - cy) * 0.16
      apply()
      if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) raf = window.requestAnimationFrame(settle)
      else { cx = tx; cy = ty; apply() }
    }
    const poke = () => { if (!raf) raf = window.requestAnimationFrame(settle) }
    const onMove = (e: PointerEvent) => {
      if (!canTilt() || e.pointerType !== 'mouse') return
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
      if (canTilt()) poke()
      else resetImmediately()
    }
    const syncMotion = () => { if (!canTilt()) resetImmediately() }
    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave, { passive: true })
    hoverQuery?.addEventListener('change', syncMotion)
    motionQuery?.addEventListener('change', syncMotion)
    window.addEventListener(LITE_EVENT, syncMotion)
    syncMotion()
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      hoverQuery?.removeEventListener('change', syncMotion)
      motionQuery?.removeEventListener('change', syncMotion)
      window.removeEventListener(LITE_EVENT, syncMotion)
      resetImmediately()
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
