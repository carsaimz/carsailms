// Carsai LMS — v2.103.0: SECÇÃO DE ASSINATURAS dos documentos (fixa por baixo,
// única — pedido do dono: «a secção de assinaturas deve ser fixa por baixo
// (única, sem junção de mais nada, apenas secção de assinaturas)»).
// PT: ORDEM do dono — Formador > Carsai Mozambique > Carsai LMS. Nomes com
// aspecto manuscrito (Dancing Script via .font-signature); sem membro adequado
// na equipa, o CEO «Carimo S. Mpinda» assina a plataforma como «Diretor Geral».
// CARIMBOS OFICIAIS nos assets (dono: «guardar nos assets, assim como logo»):
//   /brand/stamp-carsaimz.png (projecto-mãe) e /brand/stamp-lms.png (plataforma)
// — transparentes, sobre as assinaturas de direcão como carimbo real.
// Rótulos fixos em PORTUGUÊS (documento oficial — mesma escola do PDF).
// v2.128 (dono: «já que um lado tem mapa de Moçambique, outro lado coloque o
//     de África»): AfricaMapWatermark na margem DIREITA do cartão — silhueta
//     do continente + Madagascar, estrela dourada marcando MOÇAMBIQUE
//     (paridade com o papel v2.128; mesma tinta clara do mapa MZ).
// v2.127 (dono: «carimbos não são mais os mesmos (oficiais)» / «tirou logo no
//     fundo (o mapa poderia estar de lado)» / «tire aqueles símbolos/círculos
//     e tal» / «melhore design … mais estiloso e único»): CARTÃO REDESENHADO
//     em paridade com o papel v2.127 — CARIMBOS PNG OFICIAIS (sempre estiveram
//     aqui), MARCA D'ÁGUA do logo DE VOLTA ao fundo, MAPA DE MOÇAMBIQUE DE
//     LADO (margem esquerda, MozMapWatermark), MOLDURA CLÁSSICA (filete
//     dourado + linha tracejada + cantos gravados com losango) — FIM das
//     bandas capulana, sol-nascentes, medalhões, insígnias e rabiscos.
// v2.126: mapa de Moçambique no fundo (saía do centro na v2.127 — dono).
// v2.104/2.116/2.116.3: MOTIF_ICON — mapeamento dos ícones lucide dos motivos
//     (usado pelos seletores de motivo dos editores admin/formador).
'use client'
import { Code2, Monitor, Megaphone, Briefcase, Palette, Route, Award,
  Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote } from 'lucide-react'
import type { ComponentType } from 'react'
import type { CertMotif } from '@/lib/certificate-pdf'
import { MOZ_POLYGON, MAPUTO_NORM } from '@/lib/moz-map'
import { AFRICA_POLYGONS, AFRICA_W, AFRICA_H, MOZ_IN_AFRICA } from '@/lib/africa-map'

export interface CertSignatory { name: string; role_title: string }

export const MOTIF_ICON: Record<CertMotif, ComponentType<{ className?: string }>> = {
  code: Code2, monitor: Monitor, megaphone: Megaphone,
  briefcase: Briefcase, palette: Palette, route: Route, laurel: Award,
  // v2.116: sub-categorias — paridade com o mapeamento do PDF
  sheet: Table, doc: FileText, slides: Presentation, camera: Camera,
  video: Clapperboard, mic: Mic, globe: Globe, mobile: Smartphone,
  bot: Bot, network: Network, money: Banknote,
}

const CEO_FALLBACK = 'Carimo S. Mpinda'
const DG_FALLBACK = 'Diretor Geral'

/** Fundo do cartão HTML (v2.128 — paridade com o papel): MARCA D'ÁGUA do logo
 *  ao centro + MAPA DE MOÇAMBIQUE DE LADO na margem esquerda + MAPA DE ÁFRICA
 *  na margem DIREITA. Tudo MUITO suave — embeleza sem nunca atrapalhar a
 *  leitura (sem círculos nem medalhões: «tire aqueles símbolos/círculos e
 *  tal»). */
export function CertCategoryBackground() {
  return (
    <>
      {/* v2.127: LOGO de volta ao fundo (paridade com o papel v2.127) */}
      <img
        src="/brand/logo-watermark.jpg" alt="" aria-hidden
        className="pointer-events-none select-none absolute left-1/2 top-1/2 h-[72%] w-auto -translate-x-1/2 -translate-y-1/2"
      />
      {/* v2.127: MAPA DE MOÇAMBIQUE DE LADO — silhueta na margem esquerda */}
      <MozMapWatermark className="pointer-events-none absolute left-[1.5%] top-1/2 h-[62%] w-auto -translate-y-1/2" />
      {/* v2.128: MAPA DE ÁFRICA na margem direita (paridade com o papel) */}
      <AfricaMapWatermark className="pointer-events-none absolute right-[1.5%] top-1/2 h-[38%] w-auto -translate-y-1/2" />
    </>
  )
}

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
        {/* 2. CARSAI MOZAMBIQUE (projecto-mãe) — CEO como Diretor Geral + carimbo OFICIAL */}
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
        {/* 3. CARSAI LMS (plataforma) — membro da direcão ou CEO + carimbo OFICIAL */}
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
 *  CERTIFICADOS a marca d'água vive no CertCategoryBackground (paridade com
 *  o papel v2.127: o logo voltou ao fundo). */
export function DocWatermark() {
  return (
    <div className="doc-watermark" aria-hidden>
      <img src="/brand/logo-watermark.jpg" alt="" />
    </div>
  )
}

/** MAPA DE MOÇAMBIQUE em SVG — MESMA silhueta do papel (moz-map.ts). No
 *  cartão v2.127 fica DE LADO (margem esquerda). Cores do papel:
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

/** MAPA DE ÁFRICA em SVG (v2.128 — dono: «outro lado coloque o de África») —
 *  MESMA silhueta do papel (africa-map.ts: continente + Madagascar). Na margem
 *  DIREITA do cartão, mesma tinta clara do mapa MZ; estrela dourada marca
 *  MOÇAMBIQUE dentro do continente (paridade com o papel). */
export function AfricaMapWatermark({ className }: { className?: string }) {
  const d = AFRICA_POLYGONS.map((ring) => 'M' + ring.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z').join(' ')
  const [mx, my] = MOZ_IN_AFRICA
  return (
    <svg aria-hidden viewBox={`-32 -22 ${AFRICA_W + 64} ${AFRICA_H + 44}`} className={className}>
      <path d={d} fill="#FAF3E8" stroke="#F2D7B8" strokeWidth="7" strokeLinejoin="round" />
      <MozStar cx={mx} cy={my} r={30} fill="#C9962E" />
    </svg>
  )
}

// ── MOLDURA CLÁSSICA do cartão HTML (v2.127) ──
// Paridade com a MOLDURA CLÁSSICA do PDF: filete dourado + linha fina
// TRACEJADA (guilhoché discreto) + CANTOS GRAVADOS (L duplo dourado/laranja
// com losango âncora). Fim das bandas capulana e dos sol-nascentes.
// Tudo decorativo (aria-hidden, pointer-events-none) — usar dentro de um
// container `relative overflow-hidden` com borda laranja.

/** Canto gravado — L duplo + losango âncora (vira com classes -scale do Tailwind). */
function CornerOrnament({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-8 -8 72 72" className={`pointer-events-none absolute h-14 w-14 ${className ?? ''}`}>
      {/* L dourado */}
      <path d="M0 0 H52 M0 0 V52" fill="none" stroke="#C9962E" strokeWidth="3.2" strokeLinecap="square" />
      {/* L laranja (8pt para dentro) */}
      <path d="M8 8 H36 M8 8 V36" fill="none" stroke="#EA580C" strokeWidth="1.5" strokeLinecap="square" />
      {/* losango âncora no vértice */}
      <polygon points="0,-5 5,0 0,5 -5,0" fill="#EA580C" />
    </svg>
  )
}

export function CertFrameOverlay() {
  return (
    <>
      {/* filete dourado (como a régua 0.9pt do PDF) */}
      <div aria-hidden className="pointer-events-none absolute inset-[10px] border border-[#C9962E]/80" />
      {/* linha fina tracejada — textura guilhoché discreta */}
      <div aria-hidden className="pointer-events-none absolute inset-[15px] border border-dashed border-[#EDD9A3]" />
      {/* CANTOS GRAVADOS (4×) */}
      <CornerOrnament className="left-[14px] top-[14px]" />
      <CornerOrnament className="right-[14px] top-[14px] -scale-x-100" />
      <CornerOrnament className="left-[14px] bottom-[14px] -scale-y-100" />
      <CornerOrnament className="right-[14px] bottom-[14px] -scale-x-100 -scale-y-100" />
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
