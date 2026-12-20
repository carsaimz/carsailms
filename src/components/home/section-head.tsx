// Carsai LMS — v3.2: cabeçalho de secção da linguagem CONSOLE.
//
// Cada secção abre com o número-capítulo gigante contornado (01, 02…),
// kicker mono e título — em vez do «eyebrow + régua» antigo. Um único
// componente para TODAS as secções da home: hierarquia consistente,
// zero duplicação. A entrada é UMA por contentor (choreograph).
'use client'
import React from 'react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'

export function SectionHead({ chapter, kicker, title, allLabel, onAll, dark = false }: {
  chapter: string
  kicker: string
  title: string
  allLabel?: string
  onAll?: () => void
  dark?: boolean
}) {
  return (
    <Reveal3D preset="rise" once className="relative">
      <div className="flex items-end justify-between gap-6">
        <div className="flex items-end gap-4 sm:gap-6">
          <span aria-hidden className={`carsai-chapter ${dark ? 'carsai-chapter--dark' : ''} font-mono text-[clamp(3.4rem,9vw,6.5rem)] font-bold`}>{chapter}</span>
          <div className="pb-1.5 sm:pb-3">
            <span className={`carsai-kicker ${dark ? 'carsai-kicker--dark' : ''} font-mono text-[10px] sm:text-[11px]`}>{kicker}</span>
            <h2 className={`mt-2 text-[clamp(1.45rem,3vw,2.1rem)] font-bold leading-tight tracking-[-.03em] ${dark ? 'text-white' : ''}`}>{title}</h2>
          </div>
        </div>
        {onAll && (
          <Button variant="ghost" onClick={onAll} className="hidden shrink-0 gap-2 font-mono text-[13px] sm:inline-flex">
            {allLabel} <span aria-hidden className="text-primary">→</span>
          </Button>
        )}
      </div>
      {/* hairline que atravessa — separa o capítulo do conteúdo */}
      <div aria-hidden className="mt-5 h-px bg-gradient-to-r from-primary/45 via-border to-transparent" />
    </Reveal3D>
  )
}
