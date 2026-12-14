// Carsai LMS — v3.1 (reestruturação): COUNT-UP — números que contam ao aparecer
//
// As estatísticas REAIS da plataforma (public_stats) contam de 0 até ao valor
// na primeira vez que entram no ecrã — «elementos que se transformam».
// SSR desenha o valor FINAL (SEO + sem layout shift); a animação substitui
// no cliente quando o número cruza o vinco.
'use client'
import React, { useEffect, useRef } from 'react'
import { clamp01 } from './scroll-engine'

export function CountUp({
  value, duration = 1500, delay = 0, className = '', testid,
}: {
  value: number
  duration?: number
  delay?: number
  className?: string
  testid?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { el.textContent = String(value); return }
    let raf = 0
    let done = false
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting || done) continue
        done = true
        io.disconnect()
        const t0 = performance.now() + delay
        const step = (now: number) => {
          const p = clamp01((now - t0) / duration)
          const ease = 1 - Math.pow(1 - p, 3) // ease-out cúbico
          el.textContent = String(Math.round(value * ease))
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => { io.disconnect(); if (raf) cancelAnimationFrame(raf) }
  }, [value, duration, delay])

  return (
    <span ref={ref} className={className} data-testid={testid}>
      {value}
    </span>
  )
}
