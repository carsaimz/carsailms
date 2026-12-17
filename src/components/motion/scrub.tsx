// Carsai LMS — v3.1 (reestruturação): SCRUB — transform conduzido pelo scroll
//
// «Elementos que giram, se transformam, aparecem ou desaparecem ao rolar»:
// cada propriedade (x, y, rotação, escala, opacidade) interpola entre um
// valor INICIAL (elemento a chegar, p=0) e FINAL (a sair, p=1), pintado com
// escrita DIRECTA no DOM (sem re-render React) pelo motor partilhado.
//
// Regras:
// • o wrapper NÃO deve levar classes utilitárias de transform (elas seriam
//   sobrescritas pelo scrub); posicionamento/lay-out pode (ex.: absolute inset-0)
// • para rotações 3D (rotX/rotY) o pai precisa de `perspective` — use <Perspective>
'use client'
import React, { useEffect, useRef } from 'react'
import { elementProgress, exitProgress, frameLoop, lerp } from './scroll-engine'

export type Range = [number, number]

export function Scrub({
  children, className = '', style, testid,
  x, y, rotZ, rotX, rotY, scale, opacity,
  // medir o progresso a partir de OUTRO elemento (ex.: a secção do herói,
  // para as camadas interiores seguirem a saída dela em conjunto)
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
  /** métrica de progresso: 'enter' (a chegar→centro→a sair, para secções
   * normais) ou 'exit' (só a saída — heróis de ecrã inteiro, que ao
   * carregar já estão centrados) */
  metric?: 'enter' | 'exit'
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      el.style.transform = ''
      if (opacity) el.style.opacity = '1'
      return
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
    paint()
    el.style.willChange = 'transform, opacity'
    const stop = frameLoop(paint)
    return () => { stop(); el.style.willChange = '' }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
