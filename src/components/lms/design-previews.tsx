'use client'
// Carsai Academy — v2.147.0 (BH): MINIATURAS dos desenhos de certificado e dos
// modelos de crachá.
// PT: v2.147 — as miniaturas dos CERTIFICATOS passaram a SVG com as
//     COORDENADAS EXACTAS do PDF (src/lib/certificate-pdf.ts, viewBox A4
//     paisagem 841.89×595.28): a prévia do selector é agora o MESMO desenho
//     que sai no PDF descarregado — o admin deixa de ser surpreendido por
//     molduras «que acabam a meio» ou blocos diferentes. Cada miniatura é
//     decorativa (aria-hidden) e puramente vectorial.
// EN: certificate thumbnails are now SVG with the EXACT PDF coordinates —
//     the picker preview is the same art that comes out of the download.
import type { ReactNode } from 'react'
import { CertDesign } from '@/lib/cert-designs'
import { IdcardDesign } from '@/lib/idcard-designs'

// Paleta do PDF (certificate-pdf.ts) em hex — MESMAS cores dos operadores «rg»
const C = {
  orange: '#EA580C', orangeSoft: '#F1A45F', orangeWash: '#FDF4E7', dark: '#431407',
  gold: '#C9962E', goldSoft: '#EDD9A3',
  navyEsmeralda: '#1E3A5F',
  noitePaper: '#0C0B0A', noiteDot: '#8C6B29', ribbon: '#B91C1C', ribbonDark: '#8C1414',
  blue: '#2563EB', blueSoft: '#8CB8FA',
  navyDiag: '#1E285A', grayDiag: '#9EA8B8', lightDiag: '#C7D9F2',
  petrol: '#172C38', terracota: '#D13C3C', coral: '#FA8C6B', sand: '#F5E0D4',
  classNavy: '#14204A',
  cream: '#FCF2E5', terra: '#B84F28', brown: '#4A2819',
  medalInner: '#F7F2E6',
}
const W = 841.89
const H = 595.28

/** Molde comum: viewBox EXACTO do PDF (A4 paisagem) — as coordenadas das
 *  molduras são copiadas 1:1 das funções frame* do certificate-pdf.ts. */
function CertSvg({ children, bg }: { children: ReactNode; bg?: string }) {
  return (
    <div className="relative overflow-hidden rounded-md bg-white" style={{ width: 128, height: 90, border: '1px solid #E2E8F0' }} aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} width={128} height={90} preserveAspectRatio="none" style={{ display: 'block', background: bg }}>
        {children}
      </svg>
    </div>
  )
}

/** Estrela de 5 pontas (igual a starOps: ponta para cima, r2=0.42r). */
function Star({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts: string[] = []
  for (let i = 0; i <= 5; i++) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
    pts.push(`${cx + r * Math.cos(a)},${cy - r * Math.sin(a)}`)
    const a2 = a + Math.PI / 5
    const r2 = r * 0.42
    pts.push(`${cx + r2 * Math.cos(a2)},${cy - r2 * Math.sin(a2)}`)
  }
  return <polygon points={pts.join(' ')} fill={fill} />
}

function Poly({ pts, fill }: { pts: Array<[number, number]>; fill: string }) {
  return <polygon points={pts.map(([x, y]) => `${x},${y}`).join(' ')} fill={fill} />
}

export function CertDesignThumb({ design }: { design: CertDesign }) {
  switch (design) {
    case 'esmeralda': {
      const greens = ['#0E5C3B', '#177347', '#218C57', '#38A66B', '#59BD85', '#8CD6A8', '#BFEBCC']
      return (
        <CertSvg>
          {greens.map((g, i) => {
            const d1 = 18 + i * 22, d2 = d1 + 11
            return (
              <g key={i}>
                <Poly pts={[[d1, 0], [d2, 0], [0, d2], [0, d1]]} fill={g} />
                <Poly pts={[[W - d1, H], [W - d2, H], [W, H - d2], [W, H - d1]]} fill={g} />
              </g>
            )
          })}
          <rect x="0" y={H - 10} width={W} height="10" fill={C.navyEsmeralda} />
        </CertSvg>
      )
    }
    case 'noite': {
      const dots: ReactNode[] = []
      for (let x = 12; x < W - 8; x += 16) {
        const tone = ((x / 16) | 0) % 2 === 0 ? C.gold : C.noiteDot
        dots.push(<circle key={`t${x}`} cx={x} cy="14" r="1.1" fill={tone} />)
        dots.push(<circle key={`b${x}`} cx={x} cy={H - 14} r="1.1" fill={tone} />)
      }
      const mx = W - 70, my = 64
      return (
        <CertSvg bg={C.noitePaper}>
          {/* ondas douradas duplas (topo/base) — mesmas curvas do PDF */}
          <path d={`M0 46 C140 32.5 280 62.5 421 46 C560 31 706 59.5 ${W} 46`} fill="none" stroke={C.gold} strokeWidth="1.6" />
          <path d={`M0 64 C140 54.1 280 76.1 421 64 C560 53 706 73.9 ${W} 64`} fill="none" stroke={C.goldSoft} strokeWidth="0.7" />
          <path d={`M0 549.28 C140 562.78 280 532.78 421 549.28 C560 564.28 706 535.78 ${W} 549.28`} fill="none" stroke={C.gold} strokeWidth="1.6" />
          <path d={`M0 531.28 C140 540.18 280 522.38 421 531.28 C560 540.28 706 522.38 ${W} 531.28`} fill="none" stroke={C.goldSoft} strokeWidth="0.7" />
          {dots}
          {/* medalha com fitas vermelhas (canto superior direito) */}
          <Poly pts={[[mx - 10, my + 2], [mx - 2, my - 14], [mx + 2, my - 10], [mx - 6, my + 6]]} fill={C.ribbon} />
          <Poly pts={[[mx + 10, my + 2], [mx + 2, my - 14], [mx - 2, my - 10], [mx + 6, my + 6]]} fill={C.ribbonDark} />
          <circle cx={mx} cy={my} r="17" fill={C.gold} />
          <circle cx={mx} cy={my} r="12.5" fill="none" stroke={C.noitePaper} strokeWidth="1.4" />
          <Star cx={mx} cy={my} r={5} fill={C.noitePaper} />
        </CertSvg>
      )
    }
    case 'ondas':
      return (
        <CertSvg>
          <path d={`M0 0 L0 52 C140 66 300 34 421 52 C560 66 706 34 ${W} 52 L${W} 0 Z`} fill={C.blueSoft} />
          <path d={`M0 0 L0 40 C140 52 300 24 421 40 C560 52 706 24 ${W} 40 L${W} 0 Z`} fill={C.blue} />
          <path d={`M0 ${H} L0 ${H - 52} C140 ${H - 66} 300 ${H - 34} 421 ${H - 52} C560 ${H - 66} 706 ${H - 34} ${W} ${H - 52} L${W} ${H} Z`} fill={C.blueSoft} />
          <path d={`M0 ${H} L0 ${H - 40} C140 ${H - 52} 300 ${H - 24} 421 ${H - 40} C560 ${H - 52} 706 ${H - 24} ${W} ${H - 40} L${W} ${H} Z`} fill={C.blue} />
          {/* medalha de louros à esquerda */}
          <circle cx="54" cy="298" r="15" fill={C.gold} />
          <circle cx="54" cy="298" r="11" fill={C.medalInner} />
          <Star cx={54} cy={298} r={4.5} fill={C.gold} />
          {([[-8, -7], [-11, 0], [-8, 7], [8, -7], [11, 0], [8, 7]] as const).map(([dx, dy], i) => (
            <circle key={i} cx={54 + dx} cy={298 + dy} r="1.8" fill={C.gold} />
          ))}
        </CertSvg>
      )
    case 'diagonal': {
      const CUT = 200
      const cx = W - 44, cy = H - 44
      const teeth: string[] = []
      for (let i = 0; i < 32; i++) {
        const a = (i * Math.PI) / 16
        const r = i % 2 === 0 ? 19 : 15.5
        teeth.push(`${cx + r * Math.cos(a)},${cy - r * Math.sin(a)}`)
      }
      return (
        <CertSvg>
          <Poly pts={[[W - 64, 0], [W, 0], [W, CUT], [W - 90, CUT]]} fill={C.navyDiag} />
          <Poly pts={[[W - 84, 0], [W - 64, 0], [W - 90, CUT], [W - 110, CUT]]} fill={C.grayDiag} />
          <Poly pts={[[W - 100, 0], [W - 84, 0], [W - 110, CUT], [W - 126, CUT]]} fill={C.blue} />
          <Poly pts={[[W - 112, 0], [W - 100, 0], [W - 126, CUT], [W - 138, CUT]]} fill={C.lightDiag} />
          <Poly pts={[[0, H], [0, H - 46], [54, H]]} fill={C.lightDiag} />
          <Poly pts={[[0, H - 30], [0, H - 62], [34, H - 30]]} fill={C.blue} />
          <polygon points={teeth.join(' ')} fill={C.blue} />
          <circle cx={cx} cy={cy} r="13" fill="#F2F4FB" />
          {/* coroa: base + 3 pontas */}
          <rect x={cx - 6} y={cy - 4} width="12" height="3" fill={C.navyDiag} />
          <Poly pts={[[cx - 6, cy + 1], [cx - 6, cy - 5.5], [cx - 2.2, cy + 1]]} fill={C.navyDiag} />
          <Poly pts={[[cx - 2.2, cy + 1], [cx, cy - 7.5], [cx + 2.2, cy + 1]]} fill={C.navyDiag} />
          <Poly pts={[[cx + 2.2, cy + 1], [cx + 6, cy - 5.5], [cx + 6, cy + 1]]} fill={C.navyDiag} />
        </CertSvg>
      )
    }
    case 'maputo':
      return (
        <CertSvg>
          <rect x="0" y={H - 11} width={W} height="11" fill={C.petrol} />
          <rect x="0" y="0" width="11" height={H} fill={C.terracota} />
          <rect x="11" y="0" width="3" height={H} fill={C.coral} />
          <Poly pts={[[W - 112, 0], [W, 0], [W, 112], [W - 42, 72]]} fill={C.petrol} />
          <Poly pts={[[W - 82, 0], [W - 56, 0], [W - 26, 62], [W - 48, 76]]} fill={C.coral} />
          <Poly pts={[[0, H], [0, H - 78], [48, H]]} fill={C.sand} />
          <Poly pts={[[0, H - 28], [0, H - 58], [30, H - 28]]} fill={C.terracota} />
          {/* losangos do canto superior esquerdo */}
          <Poly pts={[[36, 26], [48, 38], [36, 50], [24, 38]]} fill={C.coral} />
          <Poly pts={[[36, 32], [42, 38], [36, 44], [30, 38]]} fill={C.petrol} />
          <Poly pts={[[61, 53], [69, 61], [61, 69], [53, 61]]} fill={C.sand} />
          {/* v2.147: linha interior FECHADA (igual ao PDF) */}
          <rect x="24" y="24" width={W - 48} height={H - 48} fill="none" stroke={C.coral} strokeWidth="0.8" />
        </CertSvg>
      )
    case 'classico': {
      const diamond = (cx: number, cy: number, r1: number, r2: number) => (
        <g key={`${cx}-${cy}`}>
          <Poly pts={[[cx, cy - r1], [cx + r1, cy], [cx, cy + r1], [cx - r1, cy]]} fill={C.classNavy} />
          <Poly pts={[[cx, cy - r2], [cx + r2, cy], [cx, cy + r2], [cx - r2, cy]]} fill={C.gold} />
        </g>
      )
      return (
        <CertSvg>
          <rect x="20" y="20" width={W - 40} height={H - 40} rx="4" fill="none" stroke={C.classNavy} strokeWidth="2.4" />
          <rect x="30" y="30" width={W - 60} height={H - 60} rx="2" fill="none" stroke={C.gold} strokeWidth="0.8" />
          {diamond(20, 20, 9, 5.5)}
          {diamond(W - 20, 20, 9, 5.5)}
          {diamond(20, H - 20, 9, 5.5)}
          {diamond(W - 20, H - 20, 9, 5.5)}
          {[[W / 2, 20], [W / 2, H - 20], [20, H / 2], [W - 20, H / 2]].map(([cx, cy]) => (
            <Poly key={`${cx}-${cy}`} pts={[[cx, cy - 6], [cx + 6, cy], [cx, cy + 6], [cx - 6, cy]]} fill={C.gold} />
          ))}
        </CertSvg>
      )
    }
    case 'capulana': {
      const BH = 42, tw = 28
      const tris: ReactNode[] = []
      for (let x = 0, i = 0; x < W; x += tw, i++) {
        const cA = i % 2 === 0 ? C.terra : C.brown
        const cB = i % 2 === 0 ? C.brown : C.terra
        tris.push(<Poly key={`a${i}`} pts={[[x, 0], [x + tw, 0], [x + tw / 2, 20]]} fill={cA} />)
        tris.push(<Poly key={`b${i}`} pts={[[x, BH], [x + tw, BH], [x + tw / 2, BH - 20]]} fill={cB} />)
        tris.push(<Poly key={`c${i}`} pts={[[x, H], [x + tw, H], [x + tw / 2, H - 20]]} fill={cA} />)
        tris.push(<Poly key={`d${i}`} pts={[[x, H - BH], [x + tw, H - BH], [x + tw / 2, H - BH + 20]]} fill={cB} />)
      }
      return (
        <CertSvg>
          <rect x="0" y={H - BH} width={W} height={BH} fill={C.cream} />
          <rect x="0" y="0" width={W} height={BH} fill={C.cream} />
          {tris}
          <line x1="0" y1={BH + 5} x2={W} y2={BH + 5} stroke={C.gold} strokeWidth="1.2" />
          <line x1="0" y1={H - BH - 5} x2={W} y2={H - BH - 5} stroke={C.gold} strokeWidth="1.2" />
        </CertSvg>
      )
    }
    default: // aurora — anel laranja + filete dourado + quartos-de-disco
      return (
        <CertSvg>
          <path d="M16 16 L16 -96 A112 112 0 0 1 128 16 Z" fill={C.orangeWash} />
          <path d={`M${W - 16} 16 L${W - 128} 16 A112 112 0 0 1 ${W - 16} -96 Z`} fill={C.goldSoft} />
          <rect x="16" y="16" width={W - 32} height={H - 32} rx="18" fill="none" stroke={C.orange} strokeWidth="2.2" />
          <rect x="26" y="26" width={W - 52} height={H - 52} rx="12" fill="none" stroke={C.gold} strokeWidth="0.7" />
        </CertSvg>
      )
  }
}

/** Miniatura do MODELO de crachá (proporção 54×85 mm ≈ 0.635). */
export function IdcardDesignThumb({ design }: { design: IdcardDesign }) {
  const base = 'relative overflow-hidden rounded-md bg-white'
  switch (design) {
    case 'teal':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #CCFBF1' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-7" style={{ background: '#0D9488', borderRadius: '0 0 40% 30% / 0 0 30% 22%' }} />
          <div className="absolute top-9 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-teal-50 border-2 border-white" />
          <div className="absolute top-[58px] left-1 h-2.5" style={{ width: '78%', background: '#0D9488', transform: 'skewX(-12deg)' }} />
          <div className="absolute top-[74px] left-1 h-1.5 w-10" style={{ background: '#0F766E', transform: 'skewX(-12deg)' }} />
        </div>
      )
    case 'grafite':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E4E4E7' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-8" style={{ background: '#27272A' }} />
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-zinc-200 border-2" style={{ borderColor: '#F97316' }} />
          <div className="absolute top-[46px] left-0 right-0 text-center"><div className="mx-auto w-9 h-1 rounded bg-zinc-300" /></div>
          <div className="absolute bottom-0 left-0 right-0 h-5">
            <svg viewBox="0 0 64 20" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path d="M0 8 C 12 2, 26 14, 40 8 C 50 4, 58 10, 64 6 L 64 20 L 0 20 Z" fill="#F97316" />
            </svg>
          </div>
        </div>
      )
    case 'noturno':
      return (
        <div className={base} style={{ width: 64, height: 92, background: '#0C0A09' }} aria-hidden>
          <svg viewBox="0 0 64 92" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <path d="M0 8 C 12 2, 26 14, 40 7 C 50 3, 58 10, 64 6 L 64 0 L 0 0 Z" fill="#F97316" />
            <path d="M0 84 C 12 90, 26 78, 40 85 C 50 89, 58 82, 64 86 L 64 92 L 0 92 Z" fill="#F97316" />
          </svg>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-zinc-800 border-2" style={{ borderColor: '#F97316' }} />
          <div className="absolute top-[48px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-zinc-600" /></div>
          <div className="absolute top-[56px] left-0 right-0"><div className="mx-auto w-6 h-1 rounded bg-orange-900/70" /></div>
        </div>
      )
    case 'coral':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #FED7AA' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-8" style={{ background: '#0F4C5C' }} />
          <div className="absolute top-2 left-2 w-5 h-5 rounded-md" style={{ background: '#FB7185' }} />
          <div className="absolute top-2 right-2 w-6 h-1 rounded bg-white/70" />
          <div className="absolute top-2 right-2 mt-2 w-4 h-1 rounded bg-white/40" />
          <div className="absolute top-11 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-orange-50 border-2" style={{ borderColor: '#FB7185' }} />
          <div className="absolute top-[55px] left-0 right-0 text-center"><div className="mx-auto w-10 h-1 rounded" style={{ background: '#0F4C5C' }} /></div>
          <div className="absolute top-[63px] left-0 right-0 text-center"><div className="mx-auto w-6 h-1 rounded" style={{ background: '#FB7185' }} /></div>
          <div className="absolute bottom-0 left-0 right-0 h-3.5" style={{ background: '#FB7185' }} />
        </div>
      )
    case 'vinho':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E7C9C9' }} aria-hidden>
          <div className="absolute top-0 left-0 right-0 h-6" style={{ background: '#7F1D1D' }} />
          <div className="absolute left-0 right-0 h-[2px]" style={{ top: 24, background: '#C9962E' }} />
          <div className="absolute top-8 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-stone-100 border-2" style={{ borderColor: '#C9962E' }} />
          <div className="absolute top-[48px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-slate-300" /></div>
          <div className="absolute top-[55px] left-0 right-0"><div className="mx-auto w-7 h-1 rounded" style={{ background: '#7F1D1D' }} /></div>
          <div className="absolute top-[63px] left-2 right-2 h-px" style={{ background: '#E7C9C9' }} />
          <div className="absolute top-[70px] left-2 right-2 h-px" style={{ background: '#E7C9C9' }} />
          <div className="absolute bottom-0 left-0 right-0 h-3 bg-white" style={{ borderTop: '1.5px solid #7F1D1D' }} />
        </div>
      )
    case 'quartz':
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E2E8F0' }} aria-hidden>
          <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: '#0F172A' }} />
          <div className="absolute left-0 bottom-0 w-1.5 h-5" style={{ background: '#F97316' }} />
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-100 border-2 border-slate-200" />
          <div className="absolute top-3 left-3 w-8 h-1.5 rounded bg-slate-800" />
          <div className="absolute top-[18px] left-3 w-5 h-1 rounded bg-slate-300" />
          <div className="absolute top-[30px] left-3 w-4 h-0.5 rounded bg-orange-500" />
          <div className="absolute top-[36px] left-3 w-9 h-1.5 rounded bg-zinc-300" />
          <div className="absolute top-[46px] left-3 right-3 h-px bg-slate-100" />
          <div className="absolute top-[54px] left-3 right-3 h-px bg-slate-100" />
          <div className="absolute top-[62px] left-3 right-3 h-px bg-slate-100" />
        </div>
      )
    default: // azul
      return (
        <div className={base} style={{ width: 64, height: 92, border: '1px solid #E2E8F0' }} aria-hidden>
          <svg viewBox="0 0 64 26" className="absolute top-0 left-0 w-full" preserveAspectRatio="none">
            <path d="M0 8 C 12 2, 26 14, 40 7 C 50 3, 58 10, 64 6 L 64 0 L 0 0 Z" fill="#2563EB" />
            <path d="M0 15 C 12 9, 26 20, 40 13 C 50 9, 58 16, 64 12 L 64 0 L 0 0 Z" fill="#60A5FA" opacity="0.55" />
          </svg>
          <div className="absolute top-6 left-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-slate-100 border-2 border-white shadow" />
          <div className="absolute top-[44px] left-0 right-0"><div className="mx-auto w-10 h-1 rounded bg-slate-300" /></div>
          <div className="absolute top-[50px] left-0 right-0"><div className="mx-auto w-6 h-1 rounded bg-blue-200" /></div>
          <div className="absolute bottom-0 left-0 right-0 h-3.5" style={{ background: '#2563EB' }} />
        </div>
      )
  }
}
