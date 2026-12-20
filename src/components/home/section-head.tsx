// Carsai LMS — v3.2: cabeçalho de secção «VERMELHO & TINTA».
//
// Novo rosto: quadrado vermelho pequeno como marcador (não número, não
// régua gradiente), título em tipografia forte, contador opcional da casa
// (ex.: «12») em figura, e o link «ver todos» à direita. Um fio atravessa
// por baixo de tudo, do título até à margem.
'use client'
import React from 'react'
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
      <div className="flex items-end justify-between gap-6 border-b border-border/70 pb-3.5">
        <div className="flex items-center gap-4">
          <span aria-hidden className="h-3 w-3 shrink-0 bg-primary" />
          <h2 id={id} className={`text-[clamp(1.5rem,3.1vw,2.15rem)] font-bold leading-tight tracking-[-.03em] ${dark ? 'text-white' : ''}`}>{title}</h2>
          {typeof count === 'number' && count > 0 && (
            <span className="carsai-figure text-sm text-muted-foreground">{count}</span>
          )}
        </div>
        {onAll && (
          <Button variant="ghost" onClick={onAll} className="hidden shrink-0 gap-2 text-sm sm:inline-flex">
            {allLabel} <span aria-hidden className="text-primary">→</span>
          </Button>
        )}
      </div>
    </Reveal3D>
  )
}
