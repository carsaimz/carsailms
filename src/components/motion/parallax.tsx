// Carsai LMS — v3.1 (reestruturação): PARALLAX — camadas que acompanham/afastam
//
// Cada camada desloca-se a um ritmo próprio ao rolar (de +range px a -range px
// no eixo escolhido): camadas com ranges diferentes SE AFASTAM entre si e
// «acompanham» o scroll a velocidades distintas — profundidade sem three.js.
'use client'
import React from 'react'
import { Scrub } from './scrub'

export function Parallax({
  children, range = 120, x = 0, className = '', style, testid, refOverride,
}: {
  children: React.ReactNode
  /** amplitude total em px (metade para cima, metade para baixo) */
  range?: number
  /** amplitude no eixo X (opcional, mesmo formato) */
  x?: number
  className?: string
  style?: React.CSSProperties
  testid?: string
  refOverride?: React.RefObject<HTMLElement | null>
}) {
  return (
    <Scrub y={[range, -range]} x={x ? [x, -x] : undefined} className={className} style={style} testid={testid} refOverride={refOverride}>
      {children}
    </Scrub>
  )
}
