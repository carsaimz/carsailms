// Carsai LMS — v3.1 (reestruturação): REVEAL 3D — aparecer/desaparecer ao rolar
//
// Um IntersectionObserver partilhado e animação WAAPI (transform + opacity).
// Respeita prefers-reduced-motion e modo leve, inclusive quando alterados em sessão.
'use client'
import React, { useEffect, useRef } from 'react'
import { LITE_EVENT } from '@/lib/lite-mode'

export type Reveal3DPreset =
  | 'rise'
  | 'drop'
  | 'left'
  | 'right'
  | 'zoom'
  | 'flip-x'
  | 'flip-y'
  | 'spin'

// Estado escondido. A profundidade 3D interactiva do hero é aplicada por Tilt/Scrub.
const HIDDEN: Record<Reveal3DPreset, string> = {
  rise: 'translate3d(0, 30px, 0)',
  drop: 'translate3d(0, -30px, 0)',
  left: 'translate3d(-42px, 0, 0)',
  right: 'translate3d(42px, 0, 0)',
  zoom: 'scale(0.86) translate3d(0, 12px, 0)',
  'flip-x': 'rotateX(-92deg)',
  'flip-y': 'rotateY(-92deg)',
  spin: 'translate3d(0, 26px, 0) rotate(-14deg) scale(0.92)',
}

type Cb = (visible: boolean) => void

// Observer único + callbacks por elemento.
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
  children, preset = 'rise', delay = 0, duration = 440, className = '', style, testid,
  once = false,
}: {
  children: React.ReactNode
  preset?: Reveal3DPreset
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
    const hidden = HIDDEN[preset]
    let current: Animation | null = null
    let hasEntered = false
    let hasAnimated = false

    const commit = (visible: boolean) => {
      el.style.opacity = visible ? '1' : '0'
      el.style.transform = visible ? 'none' : hidden
    }
    const stopCurrent = () => {
      if (current) {
        try { current.cancel() } catch { /* já terminado */ }
        current = null
      }
      el.style.willChange = ''
    }
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const shouldReduce = () => Boolean(motionQuery?.matches || document.documentElement.classList.contains('lite'))
    const onMotionChange = () => {
      if (shouldReduce()) {
        stopCurrent()
        commit(true)
        hasEntered = true
      }
    }
    motionQuery?.addEventListener('change', onMotionChange)
    window.addEventListener(LITE_EVENT, onMotionChange)

    if (shouldReduce()) {
      commit(true)
      hasEntered = true
    } else {
      const rect = el.getBoundingClientRect()
      if (rect.top >= window.innerHeight || rect.bottom <= 0) commit(false)
    }

    const run = (visible: boolean) => {
      if (shouldReduce()) {
        stopCurrent()
        commit(true)
        hasEntered = true
        return
      }
      if (!visible && !hasEntered) {
        commit(false)
        return
      }
      if (visible) hasEntered = true
      if (typeof el.animate !== 'function') { commit(visible); return }

      // Capture the active WAAPI frame BEFORE cancelling; otherwise cancel()
      // removes the animated style and an interrupted scroll visibly jumps.
      const computed = getComputedStyle(el)
      const fromOpacity = !hasAnimated && visible ? '0' : computed.opacity
      const fromTransform = !hasAnimated && visible
        ? hidden
        : (computed.transform === 'none' ? 'none' : computed.transform)
      hasAnimated = true
      stopCurrent()
      el.style.willChange = 'transform, opacity'

      if (visible) {
        current = el.animate(
          [{ opacity: fromOpacity, transform: fromTransform }, { opacity: '1', transform: 'none' }],
          { duration, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' },
        )
        current.onfinish = () => { commit(true); stopCurrent() }
      } else {
        current = el.animate(
          [{ opacity: fromOpacity, transform: fromTransform }, { opacity: '0', transform: hidden }],
          { duration: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'both' },
        )
        current.onfinish = () => { commit(false); stopCurrent() }
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      commit(true)
      return () => {
        motionQuery?.removeEventListener('change', onMotionChange)
        window.removeEventListener(LITE_EVENT, onMotionChange)
      }
    }
    cbs.set(el, (visible) => { if (!once || visible) run(visible) })
    sharedIO()?.observe(el)
    return () => {
      cbs.delete(el)
      sharedIO()?.unobserve(el)
      stopCurrent()
      motionQuery?.removeEventListener('change', onMotionChange)
      window.removeEventListener(LITE_EVENT, onMotionChange)
    }
  }, [preset, once])

  return (
    <div
      ref={ref}
      data-reveal3d={preset}
      className={className || undefined}
      style={{ ...(delay ? { transitionDelay: `${delay}ms` } : null), ...style }}
      data-testid={testid}
    >
      {children}
    </div>
  )
}
