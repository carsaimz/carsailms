// Carsai LMS — v3.1 (reestruturação): FAIXA DE PATROCINADORES
//
// Código v2.38/v2.45 mantido (grelha fixa, sem duplicação de logotipos, só
// quando o admin adicionou patrocinadores activos) — mudou de sítio:
// agora vive no módulo da home em vez de public.tsx.
'use client'
import React, { useEffect, useState } from 'react'
import { Reveal3D } from '@/components/motion'
import { useI18n } from '@/lib/i18n'
import { LogoGrid, fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'

export function SponsorsStrip() {
  const { t } = useI18n()
  const [items, setItems] = useState<BrandLogo[] | null>(null)
  useEffect(() => { fetchBrandLogos('sponsor').then(setItems).catch(() => setItems([])) }, [])
  if (items === null || items.length === 0) return null
  return (
    <section className="border-t bg-muted/30 py-8" data-testid="sponsors-strip">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground text-center mb-4">{t('h.sponsors')}</p>
        <Reveal3D preset="rise">
          <LogoGrid items={items} />
        </Reveal3D>
      </div>
    </section>
  )
}
