// Carsai Academy — Motor 3D Minimalista Orientado ao Scroll (v3.1.0)
//
// Performance (60fps GPU-only):
// • Zero WebGL/Three.js, zero re-renders React ao fazer scroll
// • Apenas transform / opacity / perspective / border-radius via DOM refs
// • Um único listener passivo de scroll sincronizado com requestAnimationFrame
// • Respeita prefers-reduced-motion, html.lite e desactiva efeitos pesados em toque
'use client'
import React, { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import { Code2, Braces, Terminal, Server, Database, GraduationCap, Layers, Cpu, ShieldCheck, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

function motionDisabled(): boolean {
  if (typeof window === 'undefined') return true
  if (document.documentElement.classList.contains('lite')) return true
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function isDesktopWide(): boolean {
  if (typeof window === 'undefined') return false
  return window.innerWidth >= 1024
}

/** Barra de progresso hairline fixa no topo — acompanha o scroll via CSS var. */
export function ScrollProgressRail() {
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, window.scrollY / max))
      document.documentElement.style.setProperty('--carsai-scroll-p', p.toFixed(4))
    }
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="carsai-scroll-rail" aria-hidden="true">
      <div className="carsai-scroll-rail-fill" />
    </div>
  )
}

interface CompanionSpec {
  id: string
  side: 'left' | 'right'
  topPct: number
  label: string
  Icon: React.ComponentType<{ className?: string }>
  start: number // scroll progress (0..1) onde começa a aparecer
  end: number   // scroll progress (0..1) onde desaparece
  driftX: number
  driftY: number
  rotY: number
  rotZ: number
  depth: number
}

const COMPANIONS: CompanionSpec[] = [
  { id: 'c-code', side: 'left', topPct: 22, label: '</>', Icon: Code2, start: 0.04, end: 0.56, driftX: -28, driftY: -64, rotY: 22, rotZ: -10, depth: 28 },
  { id: 'c-braces', side: 'right', topPct: 26, label: '{ }', Icon: Braces, start: 0.06, end: 0.62, driftX: 30, driftY: 52, rotY: -24, rotZ: 12, depth: 36 },
  { id: 'c-term', side: 'left', topPct: 48, label: 'CLI', Icon: Terminal, start: 0.18, end: 0.78, driftX: -36, driftY: 46, rotY: 26, rotZ: 8, depth: 24 },
  { id: 'c-server', side: 'right', topPct: 50, label: 'SYS', Icon: Server, start: 0.22, end: 0.84, driftX: 34, driftY: -58, rotY: -20, rotZ: -9, depth: 32 },
  { id: 'c-db', side: 'left', topPct: 72, label: 'SQL', Icon: Database, start: 0.36, end: 0.94, driftX: -24, driftY: -44, rotY: 18, rotZ: -7, depth: 20 },
  { id: 'c-edu', side: 'right', topPct: 74, label: 'EDU', Icon: GraduationCap, start: 0.4, end: 0.98, driftX: 26, driftY: -48, rotY: -18, rotZ: 9, depth: 26 },
  { id: 'c-layers', side: 'left', topPct: 36, label: 'UI', Icon: Layers, start: 0.52, end: 1.0, driftX: -32, driftY: 38, rotY: 20, rotZ: 11, depth: 30 },
  { id: 'c-cpu', side: 'right', topPct: 38, label: 'API', Icon: Cpu, start: 0.54, end: 1.0, driftX: 28, driftY: -42, rotY: -22, rotZ: -10, depth: 28 },
  { id: 'c-shield', side: 'left', topPct: 60, label: 'CERT', Icon: ShieldCheck, start: 0.64, end: 1.0, driftX: -22, driftY: -36, rotY: 16, rotZ: -6, depth: 18 },
  { id: 'c-globe', side: 'right', topPct: 62, label: 'WEB', Icon: Globe, start: 0.62, end: 1.0, driftX: 24, driftY: 40, rotY: -16, rotZ: 7, depth: 22 },
]

/**
 * Elementos 3D ambientais nas margens laterais (visíveis apenas em ecrãs largos ≥1440px).
 * Acompanham, se afastam, giram, transformam forma (border-radius) e aparecem/desaparecem
 * conforme o scroll — sempre relacionados a educação, código, web e sistemas.
 */
export function Scroll3DCompanions() {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    if (motionDisabled()) return
    let raf = 0

    const update = () => {
      raf = 0
      if (!isDesktopWide() || motionDisabled()) return
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, window.scrollY / max))

      COMPANIONS.forEach((c, idx) => {
        const el = itemRefs.current[idx]
        if (!el) return
        const span = Math.max(0.01, c.end - c.start)
        const local = Math.min(1, Math.max(0, (p - c.start) / span))
        // Curva suave aparece → permanece → desaparece (sinusoidal)
        const vis = p <= c.start || p >= c.end ? 0 : Math.sin(local * Math.PI)
        // Afastamento lateral cresce no meio e suaviza nas bordas
        const spread = (local - 0.5) * 2
        const tx = c.driftX * Math.abs(spread)
        const ty = c.driftY * spread
        const ry = c.rotY * spread
        const rz = c.rotZ * Math.sin(local * Math.PI * 1.4)
        const sc = 0.86 + vis * 0.18
        // Morphing orgânico subtil entre pill e squircle
        const rad = Math.round(14 + Math.sin(local * Math.PI) * 14)

        el.style.opacity = (vis * 0.72).toFixed(3)
        el.style.borderRadius = `${rad}px`
        el.style.transform = `perspective(900px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${(c.depth * vis).toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(3)})`
      })
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-20 hidden 2xl:block overflow-hidden" aria-hidden="true">
      {COMPANIONS.map((c, idx) => (
        <div
          key={c.id}
          ref={(el) => { itemRefs.current[idx] = el }}
          style={{
            top: `${c.topPct}%`,
            [c.side]: '1.5rem',
            opacity: 0,
          }}
          className="carsai-companion-node carsai-glass-chip-light fixed px-3 py-2 flex items-center gap-2 text-[11px] font-mono font-semibold tracking-wider select-none"
        >
          <span className="w-6 h-6 rounded-lg bg-primary/12 text-primary flex items-center justify-center shrink-0">
            <c.Icon className="w-3.5 h-3.5" />
          </span>
          <span className="opacity-80">{c.label}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * Wrapper de cartão com inclinação 3D interactiva no desktop (GPU-only).
 * Zero re-renders React: manipula apenas CSS vars (--tilt-x/--tilt-y) e transform.
 */
export function Tilt3DCard({
  children,
  className,
  intensity = 6,
  style,
}: {
  children: ReactNode
  className?: string
  intensity?: number
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || motionDisabled() || !isDesktopWide()) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / Math.max(1, rect.width)
    const y = (e.clientY - rect.top) / Math.max(1, rect.height)
    const rotY = (x - 0.5) * intensity * 2
    const rotX = (0.5 - y) * intensity * 2
    el.style.setProperty('--tilt-x', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--tilt-y', `${(y * 100).toFixed(1)}%`)
    el.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, -4px, 0)`
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'perspective(950px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn('carsai-tilt-card', className)}
      style={style}
    >
      {children}
    </div>
  )
}

/**
 * Elemento cujo transform/opacity/radius responde directamente à posição de scroll
 * relativa ao seu contentor (ex.: camadas da escultura 3D e cards dos pilares).
 */
export function ScrollTransformLayer({
  children,
  className,
  translateY = 0,
  translateX = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scaleFrom = 1,
  scaleTo = 1,
  fadeEdge = false,
}: {
  children: ReactNode
  className?: string
  translateY?: number
  translateX?: number
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  scaleFrom?: number
  scaleTo?: number
  fadeEdge?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (motionDisabled()) return
    const el = ref.current
    if (!el) return
    let raf = 0

    const update = () => {
      raf = 0
      if (!isDesktopWide() || motionDisabled()) {
        el.style.transform = ''
        el.style.opacity = ''
        return
      }
      const rect = el.getBoundingClientRect()
      const vh = Math.max(1, window.innerHeight)
      // -1 abaixo do ecrã, 0 centrado no viewport, +1 acima do ecrã
      const center = rect.top + rect.height / 2
      const norm = Math.max(-1.2, Math.min(1.2, (vh / 2 - center) / (vh * 0.72)))
      const t = (norm + 1) / 2 // 0..1 aproximado
      const tx = translateX * norm
      const ty = translateY * norm
      const rx = rotateX * norm
      const ry = rotateY * norm
      const rz = rotateZ * norm
      const sc = scaleFrom + (scaleTo - scaleFrom) * Math.max(0, Math.min(1, t))
      el.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(3)})`
      if (fadeEdge) {
        const edgeOp = Math.max(0.28, 1 - Math.abs(norm) * 0.55)
        el.style.opacity = edgeOp.toFixed(3)
      }
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (raf) window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [translateY, translateX, rotateX, rotateY, rotateZ, scaleFrom, scaleTo, fadeEdge])

  return (
    <div ref={ref} className={cn('carsai-preserve-3d', className)} style={{ willChange: 'transform' }}>
      {children}
    </div>
  )
}
