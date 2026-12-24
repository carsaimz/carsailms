// Carsai Academy — Faixa de patrocinadores (v3.1.0)
'use client'
import React, { useEffect, useState } from 'react'
import { LogoGrid, fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'
import { useI18n } from '@/lib/i18n'

export function SponsorsStrip() {
  const { t } = useI18n()
  const [items, setItems] = useState<BrandLogo[] | null>(null)
  useEffect(() => {
    fetchBrandLogos('sponsor').then(setItems).catch(() => setItems([]))
  }, [])
  if (items === null || items.length === 0) return null
  return (
    <section className="border-t bg-muted/30 py-8" data-testid="sponsors-strip">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-[11px] uppercase tracking-widest text-muted-foreground text-center mb-4">{t('h.sponsors')}</p>
        <LogoGrid items={items} />
      </div>
    </section>
  )
}
