'use client'
// Carsai Academy — v2.149.0 (BO): LOGÓTIPO DA MARCA para os crachás e prévias.
// PT: as prévias «em grande» e os crachás da PLATAFORMA (admin, carteirinha)
//     ficavam sem logótipo porque só olhavam para settings.logo_base64 — que
//     só existe quando o admin CARREGA um logótipo próprio. O logótipo de
//     origem da plataforma é o ficheiro /logo.png (PNG transparente); este
//     hook resolve a marca REAL: logótipo carregado → /logo.png (descarregado
//     UMA vez e partilhado por todos os cartões). Os componentes HTML já
//     aplicam a chave de transparência (logo-alpha) por cima.
// EN: brand logo resolution for badges/previews — custom upload first, then
//     the transparent /logo.png fetched once and cached module-wide.
import { useEffect, useState } from 'react'
import { useApp } from '@/store/app'

let cachedLogo: string | null = null
let pendingLogo: Promise<string | null> | null = null

/** /logo.png como data URL — descarregado UMA vez (null fora do navegador). */
export function defaultBrandLogo(): Promise<string | null> {
  if (cachedLogo) return Promise.resolve(cachedLogo)
  if (typeof fetch === 'undefined' || typeof FileReader === 'undefined') return Promise.resolve(null)
  if (!pendingLogo) {
    pendingLogo = fetch('/logo.png')
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => (b
        ? new Promise<string | null>((res) => {
            const fr = new FileReader()
            fr.onload = () => { cachedLogo = String(fr.result || '') || null; res(cachedLogo) }
            fr.onerror = () => res(null)
            fr.readAsDataURL(b)
          })
        : null))
      .catch(() => null)
  }
  return pendingLogo
}

/** Logótipo da MARCA para crachás/prévias: upload do admin → /logo.png. */
export function useBrandLogo(): string | null {
  const custom = (useApp((s) => s.settings?.logo_base64) as string | undefined) || null
  const [fallback, setFallback] = useState<string | null>(cachedLogo)
  useEffect(() => {
    if (custom || cachedLogo) {
      if (cachedLogo && cachedLogo !== fallback) setFallback(cachedLogo)
      return
    }
    let alive = true
    defaultBrandLogo().then((u) => { if (alive && u) setFallback(u) })
    return () => { alive = false }
  }, [custom, fallback])
  return custom || fallback
}
