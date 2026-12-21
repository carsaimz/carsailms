// Carsai LMS — marca: logo oficial da plataforma (o «C» com o barrete de
// formatura e o wordmark CARSAI LMS) servido de /logo*.png, com a variante
// preta em fundos claros e a vermelha em fundos escuros. Um logo definido na
// administração (site_settings.logo_base64) substitui sempre os ficheiros.
'use client'
import React from 'react'
import { useApp } from '@/store/app'

/** junta classes (helper local — evita ciclo com pieces.tsx) */
const cx = (...xs: Array<string | false | undefined>) => xs.filter(Boolean).join(' ')

export function Sym({ size = 28, color = '#F06A4E', className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={className} aria-hidden="true">
      <g stroke={color} strokeWidth={11.6} strokeLinecap="butt">
        <path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" />
        <path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" />
        <path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" />
      </g>
    </svg>
  )
}

/** Logotipo oficial — imagem real. Preto em fundo claro; branco no modo
 *  escuro; vermelho sobre superfícies de tinta (rodapé, banda, leitor). */
export function BrandMark({ onInk = false, className }: { onInk?: boolean; className?: string }) {
  const { settings } = useApp()
  const custom = typeof settings?.logo_base64 === 'string' ? (settings.logo_base64 as string) : ''
  const box: React.CSSProperties = { objectFit: 'contain', height: 34, width: 'auto' }
  if (custom) return <img src={custom} alt="Carsai LMS" className={className} style={box} />
  return (
    <span className="brand-mark" data-ink={onInk ? '1' : '0'} aria-hidden="false">
      <img src="/logo-black.png" alt="Carsai LMS" className={cx('bm-logo', 'bm-black', className)} style={box} />
      <img src="/logo-white.png" alt="" className={cx('bm-logo', 'bm-plain', className)} style={box} aria-hidden="true" />
      <img src="/logo.png" alt="" className={cx('bm-logo', 'bm-inkv', className)} style={box} aria-hidden="true" />
    </span>
  )
}

/** Lockup completo: logotipo oficial + wordmark — cabeçalho e rodapé. */
export function Brand({ onInk = false, sub = true }: { onInk?: boolean; sub?: boolean }) {
  return (
    <span className="brand">
      <BrandMark onInk={onInk} />
      <span>
        <span className="brand-word" style={onInk ? { color: 'var(--on-ink)' } : undefined}>CARSAI</span>
        {sub && <span className="brand-sub">LMS</span>}
      </span>
    </span>
  )
}

/** Voz da marca — frases usadas na aterragem e estados vazios */
export const VOICE = {
  claim: 'Aprende hoje, lidera amanhã.',
  next: 'O teu próximo passo já está à vista.',
}
