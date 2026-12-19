'use client'
import React from 'react'
export function Parallax({ children, className = '', style, testid }: { children: React.ReactNode; range?: number; x?: number; className?: string; style?: React.CSSProperties; testid?: string; refOverride?: React.RefObject<HTMLElement | null> }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
