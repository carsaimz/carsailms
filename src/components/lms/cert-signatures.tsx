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
// v2.104: FUNDO DINÂMICO do fallback HTML (paridade com o PDF) — pontos suaves
// + ícone lucide da CATEGORIA do curso (mesmo mapeamento certMotifFor do PDF).
// v2.116: SUB-CATEGORIAS — 11 ícones novos (mesmos desenhos do PDF) e o título
// do curso afina o motivo (CertCategoryBackground aceita `course`).
// v2.116.3: ESCOLHA MANUAL — `motifOverride` (courses.certificate_motif) fixa o
// desenho; MOTIF_ICON exportado para os editores mostrarem o MESMO ícone.
'use client'
import { Code2, Monitor, Megaphone, Briefcase, Palette, Route, Award,
  Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote } from 'lucide-react'
import type { ComponentType } from 'react'
import { certMotifFor, type CertMotif } from '@/lib/certificate-pdf'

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

/** Fundo dinâmico do cartão HTML: grelha de pontos + ícone da categoria
 *  espelhado nas laterais (tudo MUITO suave — nunca atrapalha a leitura).
 *  v2.105: ícones principais um pouco MENORES (w-20 → w-16) + MAIS ícones
 *  pequenos e rabiscos espalhados por diferentes lados (pedido do dono). */
export function CertCategoryBackground({ category, kind, course, motifOverride }: { category?: string | null; kind: 'course' | 'path'; course?: string | null; motifOverride?: string | null }) {
  // v2.116: o título do curso afina o motivo por SUB-CATEGORIA (paridade PDF)
  // v2.116.3: override MANUAL do curso ganha sempre (mesma regra do PDF)
  const Icon = MOTIF_ICON[certMotifFor(category, kind, course, motifOverride)]
  return (
    <>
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

/** Marca d'água (logo preto e branco muito claro) — fundo do documento. */
export function DocWatermark() {
  return (
    <div className="doc-watermark" aria-hidden>
      <img src="/brand/logo-watermark.jpg" alt="" />
    </div>
  )
}

// ── MOLDURA ORNAMENTADA do cartão HTML (v2.122) ──
// Paridade com a moldura tripla do PDF (mesma linguagem): anel dourado
// PONTILHADO + fio creme por dentro da borda laranja; cada canto ganha nó
// dourado no vértice, roseta (2 círculos + 4 pétalas), losango e SETA DUPLA;
// os meios das margens (topo/fundo) ganham losango laranja com pontos dourados.
// Tudo decorativo (aria-hidden, pointer-events-none) — usar dentro de um
// container `relative overflow-hidden` com borda laranja.
export function CertFrameOverlay() {
  const corner = (cls: string) => (
    <svg aria-hidden viewBox="0 0 84 84" className={`pointer-events-none absolute ${cls} w-16 md:w-[76px] h-16 md:h-[76px]`}>
      <path d="M1.5 1.5 H35 M1.5 1.5 V35" fill="none" stroke="#EA580C" strokeWidth="4.8" />
      <path d="M8 8 H24.5 M8 8 V24.5" fill="none" stroke="#F1A45F" strokeWidth="1.6" />
      <path d="M14 34 L34 14 M10 26 L26 10 M7 19 L19 7" fill="none" stroke="#F1A45F" strokeWidth="2" />
      <circle cx="30" cy="30" r="7.6" fill="none" stroke="#C9962E" strokeWidth="1.8" />
      <circle cx="30" cy="30" r="10.8" fill="none" stroke="#EDD9A3" strokeWidth="1.2" />
      <circle cx="21.4" cy="21.4" r="2.7" fill="#C9962E" />
      <circle cx="38.6" cy="38.6" r="2.7" fill="#C9962E" />
      <circle cx="21.4" cy="38.6" r="2.7" fill="#C9962E" />
      <circle cx="38.6" cy="21.4" r="2.7" fill="#C9962E" />
      <path d="M30 26 L34 30 L30 34 L26 30 Z" fill="#EA580C" />
      <path d="M39 46 L48 48 L46 39" fill="none" stroke="#EA580C" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 51 L53 53 L51 44" fill="none" stroke="#C9962E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="1.5" cy="1.5" r="2.8" fill="#C9962E" />
    </svg>
  )
  return (
    <>
      {/* moldura dourada pontilhada + fio creme (paridade PDF setdash) */}
      <div aria-hidden className="pointer-events-none absolute inset-[5px] rounded-xl border border-dashed border-[#C9962E]/60" />
      <div aria-hidden className="pointer-events-none absolute inset-[8px] rounded-lg border border-[#F1A45F]/30" />
      {corner('left-1.5 top-1.5')}
      {corner('right-1.5 top-1.5 -scale-x-100')}
      {corner('left-1.5 bottom-1.5 -scale-y-100')}
      {corner('right-1.5 bottom-1.5 -scale-100')}
      {/* losango + pontos nos meios das margens (topo/fundo) */}
      <span aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[5px] -translate-y-1/2 flex items-center gap-2.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C9962E]" />
        <span className="w-2.5 h-2.5 rotate-45 bg-orange-600" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#C9962E]" />
      </span>
      <span aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[5px] translate-y-1/2 flex items-center gap-2.5">
        <span className="w-1.5 h-1.5 rounded-full bg-[#C9962E]" />
        <span className="w-2.5 h-2.5 rotate-45 bg-orange-600" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#C9962E]" />
      </span>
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
