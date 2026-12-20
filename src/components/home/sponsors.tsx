// Carsai LMS — v3.1 (reestruturação): FAIXA DE PATROCINADORES
//
// Código v2.38/v2.45 mantido (grelha fixa, sem duplicação de logotipos, só
// quando o admin adicionou patrocinadores activos) — agora vestido na
// linguagem Console: etiqueta mono com kicker em vez do label simples.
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
    <section className="carsai-strip bg-muted/30 py-9" data-testid="sponsors-strip">
      <div className="max-w-7xl mx-auto px-4">
        <p className="carsai-kicker font-mono mb-5 justify-center text-[10px] sm:text-[11px]">{t('h.sponsors')}</p>
        <Reveal3D preset="rise">
          <LogoGrid items={items} />
        </Reveal3D>
      </div>
    </section>
  )
}
