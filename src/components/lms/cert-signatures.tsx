// Carsai LMS — v2.103.0: SECÇÃO DE ASSINATURAS dos documentos (fixa por baixo,
// única — pedido do dono: «a secção de assinaturas deve ser fixa por baixo
// (única, sem junção de mais nada, apenas secção de assinaturas)»).
// PT: ORDEM do dono — Formador > Carsai Mozambique > Carsai LMS. Nomes com
// aspecto manuscrito (Dancing Script via .font-signature); sem membro adequado
// na equipa, o CEO «Carimo S. Mpinda» assina a plataforma como «Diretor Geral».
// CARIMBOS CIRCULARES nos assets (dono: «guardar nos assets, assim como logo»):
//   /brand/stamp-carsaimz.png (projecto-mãe) e /brand/stamp-lms.png (plataforma)
// — transparentes, sobre as assinaturas de direcão como carimbo real.
// Rótulos fixos em PORTUGUÊS (documento oficial — mesma escola do PDF).
// v2.125: MOLDURA CAPULANA (paridade com o PDF) — peixes/flores preenchidos,
// sol-nascente nos cantos (fim dos traços finos).
// v2.126: MAPA DE MOÇAMBIQUE no fundo do cartão (paridade com o PDF — o dono:
// «gostaria de mapa de Moçambique ou algo parecido») — mesmo polígono de
// src/lib/moz-map.ts, tom creme muito claro + estrela dourada em Maputo;
// a marca d'água P&B do logo (DocWatermark) saiu (paridade com o papel).
// v2.104: FUNDO DINÂMICO do fallback HTML (paridade com o PDF) — pontos suaves
// + ícone lucide da CATEGORIA do curso (mesmo mapeamento certMotifFor do PDF).
// v2.116: SUB-CATEGORIAS — 11 ícones novos (mesmos desenhos do PDF) e o título
// do curso afina o motivo (CertCategoryBackground aceita `course`).
// v2.116.3: ESCOLHA MANUAL — `motifOverride` (courses.certificate_motif) fixa o
// desenho; MOTIF_ICON exportado para os editores mostrarem o MESMO ícone.
'use client'
import { Code2, Monitor, Megaphone, Briefcase, Palette, Route, Award,
  Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote } from 'lucide-react'
import { useId } from 'react'
import type { ComponentType } from 'react'
import { certMotifFor, type CertMotif } from '@/lib/certificate-pdf'
import { MOZ_POLYGON, MAPUTO_NORM } from '@/lib/moz-map'

export interface CertSignatory { name: string; role_title: string }

export const MOTIF_ICON: Record<CertMotif, ComponentType<{ className?: string }>> = {
  code: Code2, monitor: Monitor, megaphone: Megaphone,
  briefcase: Briefcase, palette: Palette, route: Route, laurel: Award,
  // v2.116: sub-categorias — paridade com os desenhos vectoriais do PDF
  sheet: Table, doc: FileText, slides: Presentation, camera: Camera,
  video: Clapperboard, mic: Mic, globe: Globe, mobile: Smartphone,
  bot: Bot, network: Network, money: Banknote,
}

// v2.105: estrelinha de 4 pontas (mesma forma dos «rabiscos» do PDF)
function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2l1.8 8.2L22 12l-8.2 1.8L12 22l-1.8-8.2L2 12l8.2-1.8z" />
    </svg>
  )
}

/** Fundo dinâmico do cartão HTML: MAPA DE MOÇAMBIQUE (v2.126) + grelha de
 *  pontos + ícone da categoria espelhado nas laterais (tudo MUITO suave —
 *  nunca atrapalha a leitura).
 *  v2.105: ícones principais um pouco MENORES (w-20 → w-16) + MAIS ícones
 *  pequenos e rabiscos espalhados por diferentes lados (pedido do dono). */
export function CertCategoryBackground({ category, kind, course, motifOverride }: { category?: string | null; kind: 'course' | 'path'; course?: string | null; motifOverride?: string | null }) {
  // v2.116: o título do curso afina o motivo por SUB-CATEGORIA (paridade PDF)
  // v2.116.3: override MANUAL do curso ganha sempre (mesma regra do PDF)
  const Icon = MOTIF_ICON[certMotifFor(category, kind, course, motifOverride)]
  return (
    <>
      {/* v2.126: MAPA DE MOÇAMBIQUE — mesma marca de água do PDF */}
      <MozMapWatermark className="pointer-events-none absolute left-1/2 top-1/2 h-[92%] w-auto -translate-x-1/2 -translate-y-1/2" />
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(234,88,12,0.07) 1px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
      {/* medalhões principais — flanqueiam o meio (agora w-16) */}
      <Icon aria-hidden className="pointer-events-none absolute left-[5%] top-[38%] w-16 h-16 text-orange-400/20" />
      <Icon aria-hidden className="pointer-events-none absolute right-[5%] top-[38%] w-16 h-16 text-orange-400/20 -scale-x-100" />
      {/* medalhões pequenos aninhados nas laterais (meia-altura) */}
      <Icon aria-hidden className="pointer-events-none absolute left-[2.5%] top-[48%] w-7 h-7 text-orange-300/15" />
      <Icon aria-hidden className="pointer-events-none absolute right-[2.5%] top-[48%] w-7 h-7 text-orange-300/15 -scale-x-100" />
      {/* estrelinhas + losangos espalhados (paridade com o PDF) */}
      <Sparkle className="pointer-events-none absolute left-[6%] top-[31%] w-3 h-3 text-orange-300/25" />
      <Sparkle className="pointer-events-none absolute right-[6%] top-[31%] w-3 h-3 text-orange-300/25" />
      <Sparkle className="pointer-events-none absolute left-[6%] top-[71%] w-3 h-3 text-orange-300/25" />
      <Sparkle className="pointer-events-none absolute right-[6%] top-[71%] w-3 h-3 text-orange-300/25" />
      <Sparkle className="pointer-events-none absolute left-[13%] top-[74%] w-2 h-2 text-orange-300/20" />
      <Sparkle className="pointer-events-none absolute right-[13%] top-[74%] w-2 h-2 text-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute left-[9%] top-[34%] w-2 h-2 rotate-45 bg-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute right-[9%] top-[34%] w-2 h-2 rotate-45 bg-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute left-[9%] top-[67%] w-2 h-2 rotate-45 bg-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute right-[9%] top-[67%] w-2 h-2 rotate-45 bg-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute left-[16%] top-[8%] w-1.5 h-1.5 rotate-45 bg-orange-300/20" />
      <span aria-hidden className="pointer-events-none absolute right-[16%] top-[8%] w-1.5 h-1.5 rotate-45 bg-orange-300/20" />
    </>
  )
}

const CEO_FALLBACK = 'Carimo S. Mpinda'
const DG_FALLBACK = 'Diretor Geral'

export function CertSignatures({ instructor, signatory }: { instructor?: string | null; signatory?: CertSignatory | null }) {
  const dirName = signatory?.name || CEO_FALLBACK
  const dirRole = signatory?.role_title || DG_FALLBACK
  return (
    <div className="border-t-2 border-[#EA580C]/30 mt-5 pt-4" data-testid="cert-signatures">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 justify-items-center">
        {/* 1. FORMADOR — sem carimbo */}
        <div className="relative text-center min-w-40">
          <p className="font-signature text-2xl leading-none h-9 flex items-end justify-center px-3 break-words">
            {instructor || '\u00A0'}
          </p>
          <div className="border-t border-[#431407]/40 mt-1 pt-1">
            <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">Formador</p>
          </div>
        </div>
        {/* 2. CARSAI MOZAMBIQUE (projecto-mãe) — CEO como Diretor Geral + carimbo */}
        <div className="relative text-center min-w-40">
          <img
            src="/brand/stamp-carsaimz.png" alt="" aria-hidden
            className="pointer-events-none select-none absolute -top-6 -right-2 w-20 opacity-75"
          />
          <p className="font-signature text-2xl leading-none h-9 flex items-end justify-center px-3 break-words">
            {CEO_FALLBACK}
          </p>
          <div className="border-t border-[#431407]/40 mt-1 pt-1">
            <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">Diretor Geral · Carsai Mozambique</p>
          </div>
        </div>
        {/* 3. CARSAI LMS (plataforma) — membro da direcão ou CEO + carimbo */}
        <div className="relative text-center min-w-40">
          <img
            src="/brand/stamp-lms.png" alt="" aria-hidden
            className="pointer-events-none select-none absolute -top-6 -right-2 w-20 opacity-75"
          />
          <p className="font-signature text-2xl leading-none h-9 flex items-end justify-center px-3 break-words">
            {dirName}
          </p>
          <div className="border-t border-[#431407]/40 mt-1 pt-1">
            <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">{dirRole} · Carsai LMS</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/** Marca d'água P&B do logo — mantida para a FACTURA (invoice.tsx). Nos
 *  CERTIFICADOS saiu na v2.126: o papel e o cartão usam o MAPA DE MOÇAMBIQUE
 *  (MozMapWatermark) — pedido do dono. */
export function DocWatermark() {
  return (
    <div className="doc-watermark" aria-hidden>
      <img src="/brand/logo-watermark.jpg" alt="" />
    </div>
  )
}

/** v2.126: MAPA DE MOÇAMBIQUE em SVG — MESMA marca de água do PDF (moz-map.ts;
 *  nos certificados substitui a marca d'água P&B do logo). Cores do papel:
 *  preenchimento #FAF3E8, contorno #F2D7B8, estrela de Maputo #C9962E. */
function MozStar({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts: string[] = []
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    pts.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`)
    const a2 = a + Math.PI / 5
    pts.push(`${cx + r * 0.42 * Math.cos(a2)},${cy + r * 0.42 * Math.sin(a2)}`)
  }
  return <polygon points={pts.join(' ')} fill={fill} />
}

export function MozMapWatermark({ className }: { className?: string }) {
  const d = 'M' + MOZ_POLYGON.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z'
  const [mx, my] = MAPUTO_NORM
  return (
    <svg aria-hidden viewBox="-32 -22 678 1044" className={className}>
      <path d={d} fill="#FAF3E8" stroke="#F2D7B8" strokeWidth="7" strokeLinejoin="round" />
      <MozStar cx={mx} cy={my} r={30} fill="#C9962E" />
    </svg>
  )
}

// ── MOLDURA CAPULANA do cartão HTML (v2.125) ──
// Paridade com a MOLDURA CAPULANA do PDF (mesma linguagem visual): bandas
// topo/fundo com PEIXES e FLORES PREENCHIDOS alternados (motivos clássicos do
// tecido moçambicano) via SVG <pattern> (preenche qualquer largura), colunas
// de losangos nas laterais, SOL-NASCENTE nos 4 cantos, flor maior no meio do
// topo e peixe terracota sobre ondas no meio do fundo. Fim dos traços finos —
// agora são desenhos SÓLIDOS, autenticamente moçambicanos.
// Tudo decorativo (aria-hidden, pointer-events-none) — usar dentro de um
// container `relative overflow-hidden` com borda laranja.
const CAP = {
  orange: '#EA580C',
  red: '#AD321E',
  gold: '#C9962E',
  goldSoft: '#EDD9A3',
  dark: '#431407',
  cream: '#FDF4E7',
} as const

/** Peixe capulana (corpo amêndoa + cauda + olho) — desenho PREENCHIDO. */
function CapFish({ flip = false, color = CAP.orange }: { flip?: boolean; color?: string }) {
  return (
    <g transform={flip ? 'scale(1,-1)' : undefined} fill={color}>
      <path d="M8 0 Q2.4 -3.6 -5.8 0 Q2.4 3.6 8 0 Z" />
      <path d="M-4.6 0 L-11.6 -3.6 L-11.6 3.6 Z" />
      <circle cx="4.6" cy="0.3" r="1" fill={CAP.cream} />
    </g>
  )
}

/** Flor capulana (8 pétalas preenchidas + coração + ponto creme). */
function CapFlower({ color = CAP.orange, heart = CAP.gold, s = 1 }: { color?: string; heart?: string; s?: number }) {
  const petals = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2
    return <circle key={k} cx={4.8 * s * Math.cos(a)} cy={4.8 * s * Math.sin(a)} r={2.4 * s} fill={color} />
  })
  return (
    <g>
      {petals}
      <circle r={2.7 * s} fill={heart} />
      <circle r={0.9 * s} fill={CAP.cream} />
    </g>
  )
}

/** Losango preenchido (colunas laterais). */
function CapDiamond({ color }: { color: string }) {
  return <path d="M0 -4.2 L4.2 0 L0 4.2 L-4.2 0 Z" fill={color} />
}

/** SOL-NASCENTE preenchido (12 raios sólidos + disco dourado) — cantos. */
function CapSunburst({ className }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, k) => {
    const a = (k / 12) * Math.PI * 2
    const w = 0.24
    const r1 = 7.8, r2 = 15
    const pts = [
      `${r1 * Math.cos(a - w)},${r1 * Math.sin(a - w)}`,
      `${r2 * Math.cos(a)},${r2 * Math.sin(a)}`,
      `${r1 * Math.cos(a + w)},${r1 * Math.sin(a + w)}`,
    ].join(' ')
    return <polygon key={k} points={pts} fill={CAP.orange} />
  })
  return (
    <svg aria-hidden viewBox="-16 -16 32 32" className={className}>
      {rays}
      <circle r={7.8} fill={CAP.gold} />
      <circle r={3.3} fill={CAP.dark} />
      <circle r={1.35} fill={CAP.cream} />
    </svg>
  )
}

export function CertFrameOverlay() {
  // ids únicos por instância — vários cartões na mesma página nunca colidem
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const bandTop = `capT${uid}`
  const bandBot = `capB${uid}`
  const colL = `capL${uid}`
  const colR = `capR${uid}`
  return (
    <>
      {/* BANDAS CAPULANA topo/fundo — peixe ↔ flor alternados + pontos dourados */}
      <svg aria-hidden className="pointer-events-none absolute left-0 right-0 top-[3px] h-[22px] w-full">
        <defs>
          <pattern id={bandTop} width="72" height="22" patternUnits="userSpaceOnUse">
            <g transform="translate(18 11)"><CapFish color={CAP.orange} /></g>
            <circle cx="36" cy="11" r="1.5" fill={CAP.goldSoft} />
            <g transform="translate(54 11)"><CapFlower color={CAP.gold} /></g>
            <circle cx="0" cy="11" r="1.5" fill={CAP.goldSoft} />
          </pattern>
        </defs>
        <rect width="100%" height="22" fill={`url(#${bandTop})`} />
      </svg>
      <svg aria-hidden className="pointer-events-none absolute left-0 right-0 bottom-[3px] h-[22px] w-full">
        <defs>
          <pattern id={bandBot} width="72" height="22" patternUnits="userSpaceOnUse">
            <g transform="translate(18 11)"><CapFish flip color={CAP.red} /></g>
            <circle cx="36" cy="11" r="1.5" fill={CAP.goldSoft} />
            <g transform="translate(54 11)"><CapFlower color={CAP.orange} /></g>
            <circle cx="0" cy="11" r="1.5" fill={CAP.goldSoft} />
          </pattern>
        </defs>
        <rect width="100%" height="22" fill={`url(#${bandBot})`} />
      </svg>
      {/* linha-limite dourada (como no PDF, y=34) */}
      <div aria-hidden className="pointer-events-none absolute left-[5px] right-[5px] top-[31px] h-px bg-[#C9962E]/80" />
      <div aria-hidden className="pointer-events-none absolute left-[5px] right-[5px] bottom-[31px] h-px bg-[#C9962E]/80" />
      {/* COLUNAS laterais — corrente de losangos + pontos */}
      <svg aria-hidden className="pointer-events-none absolute left-[3px] top-[31px] bottom-[31px] w-[22px] h-auto">
        <defs>
          <pattern id={colL} width="22" height="30" patternUnits="userSpaceOnUse">
            <g transform="translate(11 7)"><CapDiamond color={CAP.gold} /></g>
            <circle cx="11" cy="22" r="1.2" fill={CAP.goldSoft} />
          </pattern>
        </defs>
        <rect width="22" height="100%" fill={`url(#${colL})`} />
      </svg>
      <svg aria-hidden className="pointer-events-none absolute right-[3px] top-[31px] bottom-[31px] w-[22px] h-auto">
        <defs>
          <pattern id={colR} width="22" height="30" patternUnits="userSpaceOnUse">
            <g transform="translate(11 7)"><CapDiamond color={CAP.goldSoft} /></g>
            <circle cx="11" cy="22" r="1.2" fill={CAP.gold} />
          </pattern>
        </defs>
        <rect width="22" height="100%" fill={`url(#${colR})`} />
      </svg>
      {/* CANTOS — sol-nascente preenchido */}
      <CapSunburst className="pointer-events-none absolute left-[6px] top-[6px] w-10 h-10" />
      <CapSunburst className="pointer-events-none absolute right-[6px] top-[6px] w-10 h-10" />
      <CapSunburst className="pointer-events-none absolute left-[6px] bottom-[6px] w-10 h-10" />
      <CapSunburst className="pointer-events-none absolute right-[6px] bottom-[6px] w-10 h-10" />
      {/* MEIOS — topo: flor maior · fundo: peixe terracota sobre ondas */}
      <svg aria-hidden viewBox="-14 -14 28 28" className="pointer-events-none absolute left-1/2 top-[3px] -translate-x-1/2 w-8 h-8">
        <CapFlower color={CAP.orange} heart={CAP.dark} s={1.35} />
      </svg>
      <svg aria-hidden viewBox="-26 -13 52 26" className="pointer-events-none absolute left-1/2 bottom-[3px] -translate-x-1/2 w-14 h-7">
        <g transform="translate(-13 0)"><path d="M0 -4.5 Q5 -9 10 -4.5" fill="none" stroke={CAP.gold} strokeWidth="1.6" strokeLinecap="round" /></g>
        <g transform="translate(0 0)"><CapFish color={CAP.red} /></g>
        <g transform="translate(13 0)"><path d="M0 -4.5 Q5 -9 10 -4.5" fill="none" stroke={CAP.gold} strokeWidth="1.6" strokeLinecap="round" /></g>
      </svg>
    </>
  )
}

// ── SELO de autenticidade (SVG) — MESMO desenho da roseta do PDF ──
// (pdf-core.ts sealOps: bordo serrilhado r(θ)=r·(1+0.06·cos 14θ), aro duplo,
//  visto central de traço largo) — v2.103: MINÚSCULO no canto superior direito
//  do cartão (paridade com o PDF).
function scallopD(cx: number, cy: number, r: number): string {
  const N = 112
  let d = ''
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2
    const rr = r * (1 + 0.06 * Math.cos(14 * th))
    d += `${i === 0 ? 'M' : 'L'}${(cx + rr * Math.cos(th)).toFixed(2)} ${(cy + rr * Math.sin(th)).toFixed(2)} `
  }
  return `${d}Z`
}

export function CertSeal({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 128" className={className} aria-hidden data-testid="cert-seal">
      <path d={scallopD(64, 64, 56)} fill="#FDF4E7" stroke="#EA580C" strokeWidth="2.2" />
      <circle cx="64" cy="64" r="44" fill="none" stroke="#EA580C" strokeWidth="1.8" />
      <circle cx="64" cy="64" r="40.5" fill="none" stroke="#EA580C" strokeWidth="0.9" />
      <path d="M46 66 L58 78 L84 48" fill="none" stroke="#EA580C" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
