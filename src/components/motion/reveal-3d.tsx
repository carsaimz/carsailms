'use client'
import React from 'react'

export type Reveal3DPreset = 'rise' | 'drop' | 'left' | 'right' | 'zoom' | 'flip-x' | 'flip-y' | 'spin'

/** Compatibilidade de API: o novo sistema não executa motion decorativo. */
export function Reveal3D({ children, className = '', style, testid }: { children: React.ReactNode; preset?: Reveal3DPreset; delay?: number; duration?: number; className?: string; style?: React.CSSProperties; testid?: string; once?: boolean }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
