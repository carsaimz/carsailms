// Carsai LMS — v2.169 (EM): sobreposição dos TEMAS SAZONAIS SECRETOS.
// Decoração discreta e automática nas datas globais (Natal 1–31 dez com NEVE,
// Ano Novo com confetti, Ramadan/Eid com estrelas, crescente e lanternas).
// Regras:
//   • 100% CSS/SVG — zero dependências, zero imagens (não pesa no bundle);
//   • pointer-events-none / aria-hidden — nunca bloqueia nem anuncia;
//   • prefers-reduced-motion: reduce → não renderiza nada (acessibilidade);
//   • o admin desliga tudo em Configurações (site_settings.seasonal_themes);
//   • recalcula a cada 30 min (a viragem de dia aplica o tema sozinha).
'use client'
import React, { useEffect, useState } from 'react'
import { useApp } from '@/store/app'
import { seasonalThemeFor, type SeasonalTheme } from '@/lib/seasonal'

const CSS = `
@keyframes carsai-snow-fall { 0% { transform: translate3d(0,-4vh,0) } 100% { transform: translate3d(var(--dx,0),104vh,0) } }
@keyframes carsai-sway { 0%,100% { margin-left: -14px } 50% { margin-left: 14px } }
@keyframes carsai-twinkle { 0%,100% { opacity: .25; transform: scale(.85) } 50% { opacity: 1; transform: scale(1.12) } }
@keyframes carsai-float { 0%,100% { transform: translateY(0) rotate(-2deg) } 50% { transform: translateY(-9px) rotate(2deg) } }
@keyframes carsai-confetti { 0% { transform: translate3d(0,-6vh,0) rotate(0deg); opacity: 1 } 90% { opacity: .9 } 100% { transform: translate3d(var(--dx,0),106vh,0) rotate(660deg); opacity: 0 } }
@keyframes carsai-spark { 0%,100% { opacity: 0; transform: scale(.4) } 45% { opacity: .95; transform: scale(1.15) } 60% { opacity: .35 } }
.carsai-seasonal { position: fixed; inset: 0; pointer-events: none; z-index: 35; overflow: hidden; }
.carsai-seasonal * { pointer-events: none; }
`

/** Determinístico por índice (evita Math.random no render — SSR/CSR iguais). */
const seq = (i: number, mod: number, add: number) => ((i * 9301 + add * 49297) % 233280) / 233280 * mod

function Snow() {
  const flakes = Array.from({ length: 30 }, (_, i) => ({
    left: seq(i, 100, 1),
    size: 6 + seq(i, 11, 2),
    dur: 9 + seq(i, 9, 3),
    delay: -seq(i, 18, 4),
    dx: seq(i, 90, 5) - 45,
    op: 0.45 + seq(i, 0.45, 6),
  }))
  return (
    <>
      {flakes.map((f, i) => (
        <span key={i} className="absolute top-0 rounded-full bg-white shadow-[0_0_4px_rgba(255,255,255,.75)]"
          style={{ left: `${f.left}%`, width: f.size, height: f.size, opacity: f.op,
            animation: `carsai-snow-fall ${f.dur}s linear ${f.delay}s infinite, carsai-sway ${3 + (i % 4)}s ease-in-out infinite`,
            ['--dx' as string]: `${f.dx}px` }} />
      ))}
    </>
  )
}

function Confetti() {
  const colors = ['#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#ef4444']
  const bits = Array.from({ length: 22 }, (_, i) => ({
    left: seq(i, 100, 11), w: 5 + seq(i, 5, 12), h: 9 + seq(i, 8, 13),
    dur: 7 + seq(i, 6, 14), delay: -seq(i, 14, 15), dx: seq(i, 110, 16) - 55,
    c: colors[i % colors.length], round: i % 3 === 0,
  }))
  return (
    <>
      {bits.map((b, i) => (
        <span key={i} className="absolute top-0"
          style={{ left: `${b.left}%`, width: b.w, height: b.h, background: b.c, borderRadius: b.round ? '9999px' : '2px',
            animation: `carsai-confetti ${b.dur}s linear ${b.delay}s infinite`, ['--dx' as string]: `${b.dx}px` }} />
      ))}
    </>
  )
}

function Stars({ tone, count }: { tone: string; count: number }) {
  const stars = Array.from({ length: count }, (_, i) => ({
    left: seq(i, 96, 21), top: seq(i, 55, 22), size: 2 + seq(i, 3.5, 23),
    dur: 2.6 + seq(i, 3.4, 24), delay: -seq(i, 5, 25),
  }))
  return (
    <>
      {stars.map((s, i) => (
        <span key={i} className="absolute rounded-full" style={{ left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size, background: tone, boxShadow: `0 0 6px ${tone}`,
          animation: `carsai-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
      ))}
    </>
  )
}

function Sparkles({ tone, count }: { tone: string; count: number }) {
  const bits = Array.from({ length: count }, (_, i) => ({
    left: seq(i, 92, 31), top: seq(i, 70, 32), size: 3 + seq(i, 4, 33),
    dur: 3.4 + seq(i, 4, 34), delay: seq(i, 6, 35),
  }))
  return (
    <>
      {bits.map((s, i) => (
        <span key={i} className="absolute" style={{ left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size, background: tone, borderRadius: '9999px',
          boxShadow: `0 0 10px ${tone}`,
          animation: `carsai-spark ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
      ))}
    </>
  )
}

function Crescent({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M46 8a26 26 0 1 0 12 44 22 22 0 1 1-12-44z" fill="currentColor" opacity="0.9" />
      <path d="M50 6l1.7 4.4L56 12l-4.3 1.6L50 18l-1.7-4.4L44 12l4.3-1.6z" fill="currentColor" opacity="0.65" />
    </svg>
  )
}

function Lantern({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 48" className={className} aria-hidden="true">
      <rect x="13" y="0" width="6" height="4" rx="1.5" fill="currentColor" opacity="0.8" />
      <path d="M16 4 C9 8 6 14 6 22 c0 10 5 18 10 22 c5 -4 10 -12 10 -22 c0 -8 -3 -14 -10 -18z" fill="currentColor" opacity="0.28" stroke="currentColor" strokeWidth="1.6" />
      <line x1="16" y1="4" x2="16" y2="44" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="10" y1="18" x2="22" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <line x1="10" y1="27" x2="22" y2="27" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  )
}

/** Gorro de Natal no LOGÓTIPO (o extra pedido — discreto e só em dezembro). */
export function SantaHat({ className = 'absolute -top-2.5 -right-2 w-7 h-7 rotate-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 44" className={className} aria-hidden="true" data-testid="santa-hat">
      <path d="M10 30 C12 14 24 6 36 10 C42 12 42 20 38 26 C32 34 20 34 10 30z" fill="#dc2626" />
      <path d="M38 10 C44 9 46 15 42 19 C40 21 37 20 36 17 C35 14 36 11 38 10z" fill="#f8fafc" />
      <rect x="6" y="27" width="26" height="7" rx="3.5" fill="#f8fafc" />
      <circle cx="10" cy="31" r="5" fill="#f8fafc" />
    </svg>
  )
}

/** Hook do tema activo (partilhado pelo overlay e pelo gorro do logo). */
export function useSeasonalTheme(): SeasonalTheme | null {
  const seasonal = useApp((s) => s.settings?.seasonal_themes)
  const [theme, setTheme] = useState<SeasonalTheme | null>(null)
  useEffect(() => {
    if (seasonal === false) { setTheme(null); return }
    const upd = () => setTheme(seasonalThemeFor())
    upd()
    const id = setInterval(upd, 30 * 60_000)
    return () => clearInterval(id)
  }, [seasonal])
  return theme
}

export function SeasonalOverlay() {
  const theme = useSeasonalTheme()
  const [motionOk, setMotionOk] = useState(true)
  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
      setMotionOk(!mq.matches)
      const on = () => setMotionOk(!mq.matches)
      mq.addEventListener?.('change', on)
      return () => mq.removeEventListener?.('change', on)
    } catch { /* sem matchMedia — assume ok */ }
  }, [])
  if (!theme || !motionOk) return null
  return (
    <div className="carsai-seasonal" aria-hidden="true" data-testid={`seasonal-${theme}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {theme === 'christmas' && <Snow />}
      {theme === 'newyear' && <Confetti />}
      {theme === 'ramadan' && (
        <>
          <Stars tone="#fbbf24" count={26} />
          <Crescent className="absolute top-6 right-8 w-12 h-12 text-amber-300/80" />
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="absolute top-0 text-amber-500/70" style={{ left: `${8 + i * 26}%`, animation: `carsai-float ${4 + i}s ease-in-out infinite` }}>
              <Lantern className="w-6 h-9" />
            </span>
          ))}
        </>
      )}
      {(theme === 'eid_fitr' || theme === 'eid_adha') && (
        <>
          <Stars tone="#34d399" count={18} />
          <Sparkles tone="#fbbf24" count={12} />
          <Crescent className="absolute top-6 right-8 w-11 h-11 text-emerald-400/80" />
        </>
      )}
    </div>
  )
}
