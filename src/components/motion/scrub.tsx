'use client'
import React from 'react'
export type Range = [number, number]

/** Compatibilidade de API: profundidade dinâmica foi removida da interface. */
export function Scrub({ children, className = '', style, testid }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; testid?: string; x?: Range; y?: Range; rotZ?: Range; rotX?: Range; rotY?: Range; scale?: Range; opacity?: Range; refOverride?: React.RefObject<HTMLElement | null>; metric?: 'enter' | 'exit' }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
export function Perspective({ children, className = '', style, testid }: { children: React.ReactNode; amount?: number; className?: string; style?: React.CSSProperties; testid?: string }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
