'use client'
import React from 'react'
export function Float({ children, className = '', style, testid }: { children: React.ReactNode; className?: string; amp?: number; rot?: number; dur?: number; delay?: number; style?: React.CSSProperties; testid?: string }) {
  return <div className={className || undefined} style={style} data-testid={testid}>{children}</div>
}
