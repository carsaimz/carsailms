'use client'
import React, { type CSSProperties, type ReactNode } from 'react'
export type RevealDir = 'up' | 'down' | 'left' | 'right' | 'zoom'
export function Reveal({ children, className = '', style, testid }: { children: ReactNode; dir?: RevealDir; delay?: number; className?: string; style?: CSSProperties; testid?: string }) {
  return <div className={className || undefined} style={style} data-reveal="static" data-visible="" data-testid={testid}>{children}</div>
}
