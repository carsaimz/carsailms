'use client'
import React, { type CSSProperties } from 'react'
export function Tilt({ children, className = '', style, testid }: { children: React.ReactNode; className?: string; max?: number; scale?: number; glare?: boolean; style?: CSSProperties; testid?: string }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
