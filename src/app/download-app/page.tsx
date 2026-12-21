// Carsai Academy — página de download das aplicações (Android/Windows/Linux).
// Standalone (fora das shells): cabeçalho mínimo, cartões por plataforma com
// botões empilhados (regra do produto) e novidades da última versão.
'use client'
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { DICTS } from '@/lib/i18n/dicts-client'

function pick(key: string, fallback: string): string {
  try {
    const lang = localStorage.getItem('carsai_lang') || 'pt'
    const d = (DICTS as Record<string, Record<string, string>>)[lang] || (DICTS as Record<string, Record<string, string>>).pt
    return d[key] || (DICTS as Record<string, Record<string, string>>).pt[key] || fallback
  } catch { return fallback }
}

interface Rel { tag_name?: string; published_at?: string; body?: string; assets?: { name: string; size: number }[] }

const PLATS: Array<{ kind: string; label: string; btn1: string; btn2?: string; btn2Kind?: string; glyph: string }> = [
  { kind: 'android', label: 'Android (APK)', btn1: 'Descarregar APK', glyph: 'A' },
  { kind: 'windows', label: 'Windows (instalador)', btn1: 'Descarregar .exe', btn2: 'Versão portátil', btn2Kind: 'win_portable', glyph: 'W' },
  { kind: 'linux', label: 'Linux (AppImage)', btn1: 'Descarregar .AppImage', btn2: 'Pacote .deb', btn2Kind: 'lin_deb', glyph: 'L' },
]

export default function DownloadAppPage() {
  const [rel, setRel] = useState<Rel | null>(null)
  const [busy, setBusy] = useState('')
  useEffect(() => {
    fetch('/api/app-version', { headers: { Accept: 'application/json' } })
      .then((r) => r.json())
      .then((j: { release?: Rel; latest?: Rel }) => setRel((j.release || j.latest || null) as Rel))
      .catch(() => setRel(null))
  }, [])
  const dl = (kind: string, tag?: string) => {
    setBusy(kind + (tag || ''))
    const a = document.createElement('a')
    a.href = tag ? `/api/app-download?kind=${kind}&tag=${encodeURIComponent(tag)}` : `/api/app-download?kind=${kind}`
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => setBusy(''), 1200)
  }
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--line)', background: 'rgba(247,243,236,0.92)', position: 'sticky', top: 0, backdropFilter: 'blur(10px)' }}>
        <div className="wrap row-between" style={{ height: 60 }}>
          <span className="row" style={{ gap: 10 }}>
            <svg width="26" height="26" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <g stroke="#F06A4E" strokeWidth="11.6"><path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" /><path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" /><path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" /></g>
            </svg>
            <b style={{ letterSpacing: '0.12em' }}>CARSAI</b>
          </span>
          <Link href="/" className="btn btn-out btn-sm">← {pick('dl.back', 'Voltar ao início')}</Link>
        </div>
      </div>
      <main className="wrap band" style={{ flex: 1 }}>
        <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h1 className="fio-title">{pick('dl.title', 'Aplicações Carsai')}</h1></div>
        <p className="t-lead" style={{ maxWidth: 560 }}>{pick('dl.sub', 'A escola completa na tua aplicação: cursos offline, notificações e a mesma conta.')}</p>
        <div className="grid grid-3 mt-6" style={{ alignItems: 'stretch' }}>
          {PLATS.map((p) => (
            <div key={p.kind} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span className="avatar avatar-coral" style={{ width: 40, height: 40 }}>{p.glyph}</span>
              <b style={{ fontFamily: 'var(--serif)', fontSize: '1.05rem' }}>{p.label}</b>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
                <button className="btn btn-ink btn-block" disabled={busy === p.kind} onClick={() => dl(p.kind, rel?.tag_name)}>{busy === p.kind ? '…' : p.btn1}</button>
                {p.btn2 && <button className="btn btn-out btn-block" disabled={busy === p.btn2Kind} onClick={() => dl(p.btn2Kind!, rel?.tag_name)}>{p.btn2}</button>}
              </div>
            </div>
          ))}
        </div>
        {rel && (
          <section className="mt-8">
            <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h2 className="fio-title">{pick('dl.whatsNew', 'Novidades')} {rel.tag_name ? `· ${rel.tag_name}` : ''}</h2></div>
            <div className="panel"><div className="panel-body t-body" style={{ whiteSpace: 'pre-wrap' }}>{(rel.body || '—').slice(0, 1200)}</div></div>
          </section>
        )}
      </main>
      <footer className="site-foot">
        <div className="wrap fio-line"><span>© {new Date().getFullYear()} Carsai Mozambique</span><Link href="/" className="btn-link">{pick('dl.back', 'Voltar ao início')}</Link></div>
      </footer>
    </div>
  )
}
