// Carsai Academy — 404 global (fora do AppRoot; lê o idioma da localStorage)
'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DICTS } from '@/lib/i18n/dicts-client'

function pick(key: string, fallback: string): string {
  try {
    const lang = localStorage.getItem('carsai_lang') || 'pt'
    const d = (DICTS as Record<string, Record<string, string>>)[lang] || (DICTS as Record<string, Record<string, string>>).pt
    return d[key] || (DICTS as Record<string, Record<string, string>>).pt[key] || fallback
  } catch { return fallback }
}

export default function NotFound() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 480, textAlign: 'center' }}>
        <svg width="72" height="72" viewBox="0 0 100 100" fill="none" style={{ margin: '0 auto 24px' }} aria-hidden="true">
          <g stroke="#F06A4E" strokeWidth="11.6">
            <path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" />
            <path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" />
            <path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" />
          </g>
        </svg>
        <div className="t-meta">{pick('nf.404', 'Página não encontrada')}</div>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '2.4rem', margin: '12px 0 8px' }}>404</h1>
        <p style={{ color: 'var(--ink-mute)', fontSize: '0.95rem', lineHeight: 1.6 }}>
          {mounted ? pick('nf.404Body', 'O endereço que abriste não existe ou mudou de sítio. O percurso continua no catálogo.') : '…'}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 28, flexWrap: 'wrap' }}>
          <Link href="/" className="btn btn-ink">Início</Link>
          <Link href="/courses" className="btn btn-out">Cursos</Link>
        </div>
      </div>
    </div>
  )
}
