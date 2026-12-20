// Carsai LMS — v3.2: cabeçalho de secção EDITORIAL (Console descartado).
//
// Fim do número-capítulo gigante (01/02…) e da etiqueta mono com
// travessões — «não precisa de enumerar as partes» (dono). A secção abre
// com o título em tipografia forte e, quando existe, o link «ver todos».
// A régua tinta fica como separador discreto. UMA entrada por contentor.
'use client'
import React from 'react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'

export function SectionHead({ id, title, allLabel, onAll, dark = false }: {
  id?: string
  title: string
  allLabel?: string
  onAll?: () => void
  dark?: boolean
}) {
  return (
    <Reveal3D preset="rise" once className="relative">
      <div className="flex items-end justify-between gap-6">
        <h2 id={id} className={`text-[clamp(1.5rem,3.1vw,2.15rem)] font-bold leading-tight tracking-[-.03em] ${dark ? 'text-white' : ''}`}>{title}</h2>
        {onAll && (
          <Button variant="ghost" onClick={onAll} className="hidden shrink-0 gap-2 text-sm sm:inline-flex">
            {allLabel} <span aria-hidden className="text-primary">→</span>
          </Button>
        )}
      </div>
      {/* régua tinta — separa o título do conteúdo, discreta */}
      <div aria-hidden className="mt-4 h-px w-14 rounded-full bg-gradient-to-r from-primary to-chart-1" />
    </Reveal3D>
  )
}
