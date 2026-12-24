// Carsai Academy — v3.2.0: palco 3D reutilizável para páginas internas e dashboards
// 100% CSS/GPU (perspectiva, formas flutuantes e tilt dos cartões existentes),
// sem WebGL e desligado em mobile estreito / prefers-reduced-motion / html.lite.
'use client'
import React, { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Page3DBackdrop({
  tone = 'ink',
  className,
}: {
  tone?: 'ink' | 'light'
  className?: string
}) {
  return (
    <div
      className={cn('carsai-3d-backdrop', tone === 'light' && 'carsai-3d-backdrop-light', className)}
      aria-hidden="true"
    >
      <span className="carsai-3d-grid" />
      <span className="carsai-shape carsai-shape-cube carsai-shape-a" />
      <span className="carsai-shape carsai-shape-ring carsai-shape-b" />
      <span className="carsai-shape carsai-shape-slab carsai-shape-c" />
      <span className="carsai-shape carsai-shape-pill carsai-shape-d" />
    </div>
  )
}

export function Page3DHero({
  icon: Icon,
  eyebrow,
  title,
  subtitle,
  actions,
  variant = 'page',
  align = 'left',
  className,
}: {
  icon?: React.ComponentType<{ className?: string }>
  eyebrow?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  variant?: 'page' | 'dashboard'
  align?: 'left' | 'center'
  className?: string
}) {
  const dashboard = variant === 'dashboard'
  return (
    <section
      className={cn(
        'carsai-page-hero carsai-stage-3d',
        dashboard && 'carsai-page-hero-dash',
        align === 'center' && 'text-center',
        className,
      )}
    >
      <Page3DBackdrop tone={dashboard ? 'light' : 'ink'} />
      <div className={cn(
        'relative z-10 flex flex-col gap-6',
        align === 'center' ? 'items-center' : 'md:flex-row md:items-end md:justify-between',
      )}>
        <div className={cn('min-w-0', align === 'center' ? 'max-w-2xl mx-auto flex flex-col items-center' : 'max-w-2xl')}>
          {eyebrow ? <span className="carsai-eyebrow relative z-10">{eyebrow}</span> : null}
          <div className={cn('flex gap-4 mt-3', align === 'center' ? 'flex-col items-center' : 'items-center')}>
            {Icon ? (
              <span className="carsai-hero-icon-3d shrink-0" aria-hidden="true">
                <Icon className="w-6 h-6 md:w-7 md:h-7" />
              </span>
            ) : null}
            <div className="min-w-0">
              <h1 className={cn(
                'carsai-display font-bold leading-tight',
                dashboard ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl',
              )}>
                {title}
              </h1>
              {subtitle ? (
                <p className={cn(
                  'mt-2 text-sm md:text-base leading-relaxed',
                  dashboard ? 'text-muted-foreground' : 'text-white/75',
                )}>
                  {subtitle}
                </p>
              ) : null}
            </div>
          </div>
        </div>
        {actions ? (
          <div
            className={cn(
              'relative z-10 flex w-full flex-col gap-2 shrink-0 [&>*]:w-full',
              align === 'center' ? 'max-w-sm mx-auto' : 'md:w-56',
            )}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </section>
  )
}
