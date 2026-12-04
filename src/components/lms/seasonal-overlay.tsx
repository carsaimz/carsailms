// Carsai LMS — v2.171 (EO): sobreposição dos TEMAS SAZONAIS SECRETOS.
// Decoração automática nas datas globais (Natal 1–31 dez com NEVE REAL,
// chão de neve acumulada e molduras geladas nos cards/botões, Ano Novo com
// confetti, Ramadan/Eid com estrelas, crescente e lanternas).
// Regras:
//   • 100% CSS/SVG — zero dependências, zero imagens (não pesa no bundle);
//   • pointer-events-none / aria-hidden — nunca bloqueia nem anuncia;
//   • prefers-reduced-motion: reduce → não renderiza nada (acessibilidade);
//   • o admin desliga tudo em Configurações (site_settings.seasonal_themes);
//   • recalcula a cada 30 min (a viragem de dia aplica o tema sozinha);
//   • v2.170 (EN): o gorro no LOGÓTIPO saiu (o produto fará o seu próprio
//     logo temático — nada é desenhado em cima do logo). Em vez disso a
//     neve ganhou 3 camadas de profundidade com cristais de verdade e os
//     CARDS ganham gorro de neve + borda gelada, os BOTÕES um brilho gelado.
//   • v2.171 (EO): o inverno assenta-se — 54 flocos (densidade respondida
//     no mobile por CSS), CHÃO DE NEVE acumulada na base do ecrã, uma
//     vinheta de geada nas bordas e o gorro dos cards com montinhos maiores.
'use client'
import React, { useEffect, useState } from 'react'
import { useApp } from '@/store/app'
import { seasonalThemeFor, type SeasonalTheme } from '@/lib/seasonal'

const CSS = `
@keyframes carsai-snow-fall { 0% { transform: translate3d(0,-6vh,0) } 100% { transform: translate3d(var(--dx,0),106vh,0) } }
@keyframes carsai-sway { 0%,100% { transform: translateX(calc(var(--sx,10px) * -1)) } 50% { transform: translateX(var(--sx,10px)) } }
@keyframes carsai-spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
@keyframes carsai-twinkle { 0%,100% { opacity: .25; transform: scale(.85) } 50% { opacity: 1; transform: scale(1.12) } }
@keyframes carsai-float { 0%,100% { transform: translateY(0) rotate(-2deg) } 50% { transform: translateY(-9px) rotate(2deg) } }
@keyframes carsai-confetti { 0% { transform: translate3d(0,-6vh,0) rotate(0deg); opacity: 1 } 90% { opacity: .9 } 100% { transform: translate3d(var(--dx,0),106vh,0) rotate(660deg); opacity: 0 } }
@keyframes carsai-spark { 0%,100% { opacity: 0; transform: scale(.4) } 45% { opacity: .95; transform: scale(1.15) } 60% { opacity: .35 } }
.carsai-seasonal { position: fixed; inset: 0; pointer-events: none; z-index: 35; overflow: hidden; }
.carsai-seasonal * { pointer-events: none; }
`

/** v2.170 (EN) + v2.171 (EO): MOLDURAS DE NEVE — só durante o Natal, via
 *  body.carsai-xmas. Cards: borda gelada + brilho interior de geada + GORRO
 *  DE NEVE no topo (duas carreiras de montinhos brancos, como neve acumulada)
 *  + floco no canto. Botões: reflexo branco no topo + halo gelado à volta.
 *  Além disso o chão do ECRÃ ganha neve acumulada (.x-ground), as bordas do
 *  ecrã uma vinheta de geada (.x-vig) e a densidade da neve responde ao
 *  ecrã (mobile mostra menos flocos por CSS). Selectores por data-slot
 *  (primitivos shadcn) — sem tocar nas classes dos componentes. */
const FROST_CSS = `
.carsai-xmas [data-slot="card"] {
  position: relative;
  border-color: rgba(186,220,255,.62);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 3px 8px -3px rgba(255,255,255,.65), 0 1px 12px rgba(147,197,253,.2);
}
.carsai-xmas [data-slot="card"]::before {
  content: "";
  position: absolute;
  top: -6px;
  left: 12px;
  right: 12px;
  height: 12px;
  z-index: 2;
  pointer-events: none;
  background:
    radial-gradient(circle 7px at 14px 12px, rgba(255,255,255,.97) 6.4px, rgba(255,255,255,0) 7px) 0 0 / 30px 12px repeat-x,
    radial-gradient(circle 4.5px at 8px 10px, rgba(255,255,255,.85) 4px, rgba(255,255,255,0) 4.5px) 15px 2px / 21px 10px repeat-x,
    linear-gradient(180deg, rgba(255,255,255,0) 5px, rgba(255,255,255,.9) 5px);
  filter: drop-shadow(0 2px 3px rgba(130,170,220,.4));
}
.carsai-xmas [data-slot="card"]::after {
  content: "";
  position: absolute;
  top: -11px;
  right: 10px;
  width: 20px;
  height: 20px;
  z-index: 2;
  pointer-events: none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='1.7' stroke-linecap='round'%3E%3Cg%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Cg transform='rotate(60 12 12)'%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Cg transform='rotate(120 12 12)'%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Cg transform='rotate(180 12 12)'%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Cg transform='rotate(240 12 12)'%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Cg transform='rotate(300 12 12)'%3E%3Cline x1='12' y1='12' x2='12' y2='2'/%3E%3Cline x1='12' y1='6.2' x2='9.9' y2='4.1'/%3E%3Cline x1='12' y1='6.2' x2='14.1' y2='4.1'/%3E%3Cline x1='12' y1='9.4' x2='10.5' y2='7.9'/%3E%3Cline x1='12' y1='9.4' x2='13.5' y2='7.9'/%3E%3C/g%3E%3Ccircle cx='12' cy='12' r='1.7' fill='%23ffffff'/%3E%3C/g%3E%3C/svg%3E") no-repeat center / contain;
  filter: drop-shadow(0 0 2.5px rgba(120,160,210,.8));
}
.carsai-xmas [data-slot="button"] {
  border-color: rgba(199,226,255,.6);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.42), 0 0 9px rgba(147,197,253,.28);
}

/* v2.171 (EO): CHÃO DE NEVE — neve acumulada na base do ecrã, duas carreiras
 * de montinhos (frente forte, fundo mais suave) sobre uma faixa contínua;
 * o halo azul-claro por cima dá volume. Decorativo, pointer-events-none. */
.x-ground {
  position: absolute;
  left: -2%;
  right: -2%;
  bottom: -2px;
  height: 24px;
  background:
    radial-gradient(circle 12px at 50% 100%, rgba(255,255,255,.98) 11px, rgba(255,255,255,0) 12px) 0 0 / 78px 24px repeat-x,
    radial-gradient(circle 10px at 50% 100%, rgba(255,255,255,.78) 9px, rgba(255,255,255,0) 10px) 34px 3px / 58px 24px repeat-x,
    linear-gradient(0deg, rgba(255,255,255,.92) 0 5px, rgba(255,255,255,0) 5px) 0 0 / 40px 24px repeat-x;
  filter: drop-shadow(0 -2px 3px rgba(125,165,215,.4));
}

/* v2.171 (EO): VINHETA DE GEADA — as bordas do ecrã ficam com um véu gelado
 * muito subtil (o centro fica intacto); visível sobretudo no modo escuro. */
.x-vig {
  position: absolute;
  inset: 0;
  background: radial-gradient(130% 125% at 50% 46%, rgba(200,230,255,0) 62%, rgba(200,230,255,.055) 80%, rgba(225,244,255,.13) 100%);
}

/* Densidade respondida: ecrãs pequenos mostram menos flocos (as camadas
 * vivem em divs próprias, por isso o :nth-child corta por camada). */
@media (max-width: 640px) {
  .x-far > span:nth-child(2n) { display: none; }
  .x-mid > span:nth-child(3n) { display: none; }
  .x-near > span:nth-child(4n) { display: none; }
  .x-ground { height: 17px; }
}
`

/** Determinístico por índice (evita Math.random no render — SSR/CSR iguais). */
const seq = (i: number, mod: number, add: number) => ((i * 9301 + add * 49297) % 233280) / 233280 * mod

/** Cristal de neve — dendrite clássica de 6 braços (SVG inline). Branco com
 *  halo gelado: legível em fundos claros E escuros. Roda enquanto cai. */
function Flake6({ size, spin }: { size: number; spin: number }) {
  const arm = (
    <g>
      <line x1="12" y1="12" x2="12" y2="2" />
      <line x1="12" y1="6.2" x2="9.9" y2="4.1" />
      <line x1="12" y1="6.2" x2="14.1" y2="4.1" />
      <line x1="12" y1="9.4" x2="10.5" y2="7.9" />
      <line x1="12" y1="9.4" x2="13.5" y2="7.9" />
    </g>
  )
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"
      style={{ display: 'block', animation: `carsai-spin ${spin}s linear infinite`,
        filter: 'drop-shadow(0 0 1.5px rgba(120,160,210,.75))' }}>
      <g stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" fill="none">
        {arm}
        <g transform="rotate(60 12 12)">{arm}</g>
        <g transform="rotate(120 12 12)">{arm}</g>
        <g transform="rotate(180 12 12)">{arm}</g>
        <g transform="rotate(240 12 12)">{arm}</g>
        <g transform="rotate(300 12 12)">{arm}</g>
        <circle cx="12" cy="12" r="1.7" fill="#ffffff" stroke="none" />
      </g>
    </svg>
  )
}

/** Floco suave — gota de neve com borda difusa (não um círculo duro). */
function SoftFlake({ size, halo }: { size: number; halo: boolean }) {
  return (
    <span style={{ display: 'block', width: size, height: size, borderRadius: '9999px',
      background: 'radial-gradient(circle at 38% 38%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.6) 52%, rgba(255,255,255,0) 74%)',
      filter: halo ? 'drop-shadow(0 0 3px rgba(130,170,215,.55))' : undefined }} />
  )
}

type FlakeSpec = {
  left: number; size: number; dur: number; delay: number; dx: number
  sx: number; sway: number; op: number; crystal: boolean; spin: number
}

function Snow() {
  // v2.170 (EN) + v2.171 (EO): três camadas de profundidade — neve de verdade,
  // não pontinhos, agora com densidade de nevasca ligeira (54 no desktop):
  //   longe — pequenos, lentos, desfocados, quase transparentes;
  //   meio  — flocos suaves + primeiros cristais pequenos;
  //   perto — grandes cristais que rodam ao cair + flocos nítidos rápidos.
  // Cada camada vive num div próprio (x-far/x-mid/x-near) para o CSS cortar
  // densidade no mobile sem JavaScript.
  const far: FlakeSpec[] = Array.from({ length: 24 }, (_, i) => ({
    left: seq(i, 100, 1), size: 3.5 + seq(i, 2.5, 2), dur: 17 + seq(i, 8, 3),
    delay: -seq(i, 22, 4), dx: seq(i, 60, 5) - 30, sx: 6 + seq(i, 5, 6),
    sway: 3.4 + seq(i, 2.4, 7), op: 0.32 + seq(i, 0.18, 8), crystal: false, spin: 0,
  }))
  const mid: FlakeSpec[] = Array.from({ length: 18 }, (_, i) => ({
    left: seq(i, 100, 11), size: i % 4 === 1 ? 14 + seq(i, 5, 12) : 6 + seq(i, 4, 12),
    dur: 11 + seq(i, 6, 13), delay: -seq(i, 16, 14), dx: seq(i, 90, 15) - 45,
    sx: 9 + seq(i, 6, 16), sway: 2.8 + seq(i, 2, 17), op: 0.55 + seq(i, 0.3, 18),
    crystal: i % 4 === 1, spin: 8 + seq(i, 6, 19),
  }))
  const near: FlakeSpec[] = Array.from({ length: 12 }, (_, i) => ({
    left: seq(i, 100, 21), size: i % 2 === 0 ? 20 + seq(i, 10, 22) : 10 + seq(i, 4, 22),
    dur: 8 + seq(i, 3.5, 23), delay: -seq(i, 12, 24), dx: seq(i, 120, 25) - 60,
    sx: 12 + seq(i, 8, 26), sway: 3 + seq(i, 1.8, 27), op: 0.85 + seq(i, 0.15, 28),
    crystal: i % 2 === 0, spin: 5 + seq(i, 5, 29),
  }))
  const layer = (arr: FlakeSpec[], blur: number, halo: boolean, key: string, cls: string) => (
    <div className={cls} aria-hidden="true">
      {arr.map((f, i) => (
        <span key={`${key}${i}`} className="absolute" style={{ left: `${f.left}%`, top: '-4vh', opacity: f.op,
          filter: blur ? `blur(${blur}px)` : undefined, willChange: 'transform',
          animation: `carsai-snow-fall ${f.dur}s linear ${f.delay}s infinite`,
          ['--dx' as string]: `${f.dx}px` }}>
          <span style={{ display: 'block', animation: `carsai-sway ${f.sway}s ease-in-out ${-seq(i, 4, 31)}s infinite`,
            ['--sx' as string]: `${f.sx}px` }}>
            {f.crystal ? <Flake6 size={f.size} spin={f.spin} /> : <SoftFlake size={f.size} halo={halo} />}
          </span>
        </span>
      ))}
    </div>
  )
  return <>{layer(far, 1.1, false, 'f', 'x-far')}{layer(mid, 0.4, true, 'm', 'x-mid')}{layer(near, 0, true, 'n', 'x-near')}</>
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

/** Hook do tema activo (só usado pelo overlay). */
function useSeasonalTheme(): SeasonalTheme | null {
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
  // v2.170 (EN): a moldura de neve dos cards/botões liga-se com uma classe no
  // body (o CSS das molduras viaja no <style> abaixo, só quando é Natal).
  useEffect(() => {
    if (!motionOk || theme !== 'christmas') return
    document.body.classList.add('carsai-xmas')
    return () => document.body.classList.remove('carsai-xmas')
  }, [theme, motionOk])
  if (!theme || !motionOk) return null
  return (
    <div className="carsai-seasonal" aria-hidden="true" data-testid={`seasonal-${theme}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS + (theme === 'christmas' ? FROST_CSS : '') }} />
      {theme === 'christmas' && <>
        <span className="x-vig" aria-hidden="true" />
        <Snow />
        <span className="x-ground" aria-hidden="true" />
      </>}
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
