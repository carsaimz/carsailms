// Carsai Academy — sala de imprensa (logo, declaração, contactos)
'use client'
import React from 'react'
import Link from 'next/link'

const ASSETS = [
  { label: 'Símbolo (PNG)', href: '/brand/logo.png' },
  { label: 'Símbolo branco (PNG)', href: '/brand/logo-white.png' },
  { label: 'Cartão de marca (JPG)', href: '/brand/logo-print.jpg' },
  { label: 'Ícone 512 (PNG)', href: '/icon-512.png' },
]

export default function PressPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--line)' }}>
        <div className="wrap row-between" style={{ height: 60 }}>
          <b style={{ letterSpacing: '0.12em' }}>CARSAI</b>
          <Link href="/" className="btn btn-out btn-sm">← Início</Link>
        </div>
      </div>
      <main className="wrap band wrap-narrow" style={{ flex: 1 }}>
        <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h1 className="fio-title">Sala de imprensa</h1></div>
        <p className="t-lead mt-3">A Carsai Academy é a escola digital da Carsai Mozambique: formação prática com certificado, de Moçambique para a comunidade PALOP e o mundo.</p>
        <div className="panel mt-6"><div className="panel-body">
          <h2 className="t-h3 mb-2">Declaração oficial</h2>
          <p className="t-body">«A aprendizagem muda o trabalho quando sai da teoria. Construímos percursos curtos e práticos para que qualquer pessoa aprenda uma ideia e a experimente no mesmo dia.» — equipa Carsai</p>
        </div></div>
        <h2 className="t-h3 mt-8 mb-3">Recursos</h2>
        <div className="stack" style={{ gap: 8 }}>
          {ASSETS.map((a) => (
            <a key={a.href} href={a.href} target="_blank" rel="noreferrer" className="list-row" style={{ alignItems: 'center' }}>
              <b className="grow" style={{ fontSize: '0.94rem' }}>{a.label}</b>
              <span className="btn-link">Abrir →</span>
            </a>
          ))}
        </div>
        <h2 className="t-h3 mt-8 mb-2">Contactos</h2>
        <p className="t-body">imprensa@carsaimz.com · geral@carsaimz.com</p>
      </main>
      <footer className="site-foot">
        <div className="wrap fio-line"><span>© {new Date().getFullYear()} Carsai Mozambique</span></div>
      </footer>
    </div>
  )
}
