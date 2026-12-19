'use client'
import React from 'react'
export function CountUp({ value, className = '', testid }: { value: number; duration?: number; delay?: number; className?: string; testid?: string }) {
  return <span className={className} data-testid={testid}>{value}</span>
}
