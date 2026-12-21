// Carsai LMS — cabeçalho de secção · Sistema «SELO & ARCO» (novo)
// Sobretítulo com selo, título em serif, contador opcional e «ver todos».
// Nada de quadrados-no-fio, números decorativos nem réguas do design antigo.
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'

export function SectionHead({ id, title, allLabel, onAll, count, dark = false }: {
  id?: string
  title: string
  allLabel?: string
  onAll?: () => void
  count?: number
  dark?: boolean
}) {
  return (
    <Reveal3D preset="rise" once className="relative">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className={`eyebrow ${dark ? 'text-[color:var(--ink-muted)]' : ''}`}>{/* secção */}
            {typeof count === 'number' && count > 0 ? `${count}` : ''}
          </p>
          <h2 id={id} className={`font-display mt-1.5 text-[clamp(1.65rem,3.2vw,2.4rem)] font-bold leading-tight tracking-[-.02em] ${dark ? 'text-[color:var(--ink-text)]' : ''}`}>
            {title}
          </h2>
        </div>
        {onAll && (
          <Button variant="outline" onClick={onAll} className="group shrink-0 gap-2 rounded-full text-sm">
            {allLabel}
            <ArrowRight className="h-4 w-4 transition-transform [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5" />
          </Button>
        )}
      </div>
      <span aria-hidden className={`mt-4 block h-px w-full ${dark ? 'bg-white/12' : 'bg-border'}`} />
    </Reveal3D>
  )
}
