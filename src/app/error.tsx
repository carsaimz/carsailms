// Carsai Academy — erro da raiz (error.tsx é CLIENT + recebe error/reset).
// Fora do AppRoot: lê o idioma de localStorage sobre DICTS (leve).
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

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [txt, setTxt] = useState({ title: 'Algo correu mal', body: 'Ocorreu um erro inesperado ao abrir esta página. Tenta de novo — se continuar, volta ao início.', again: 'Tentar de novo', home: 'Voltar ao início' })
  useEffect(() => {
    console.error('Carsai Academy — erro de renderização:', error)
    setTxt({ title: pick('err.errorTitle', txt.title), body: pick('err.errorBody', txt.body), again: pick('err.tryAgain', txt.again), home: pick('err.goHome', 'Voltar ao início') })
  }, [error])

  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px 16px' }} data-testid="root-error">
      <div style={{ maxWidth: 440, textAlign: 'center' }}>
        <svg width="64" height="64" viewBox="0 0 100 100" fill="none" style={{ margin: '0 auto 20px' }} aria-hidden="true">
          <g stroke="#F06A4E" strokeWidth="11.6" opacity="0.5">
            <path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" />
            <path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" />
            <path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" />
          </g>
        </svg>
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: '1.8rem', margin: 0 }}>{txt.title}</h1>
        <p style={{ color: 'var(--ink-mute)', lineHeight: 1.6, marginTop: 10 }}>{txt.body}</p>
        {error?.digest ? <p style={{ marginTop: 8, fontSize: '0.72rem', color: 'var(--ink-faint)', fontFamily: 'var(--mono)' }}>#{error.digest}</p> : null}
        <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button type="button" onClick={reset} className="btn btn-ink" style={{ minHeight: 44 }}>{txt.again}</button>
          <Link href="/" className="btn btn-out" style={{ minHeight: 44 }}>{txt.home}</Link>
        </div>
      </div>
    </div>
  )
}
