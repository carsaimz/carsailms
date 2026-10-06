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
'use client'
import { Code2, Monitor, Megaphone, Briefcase, Palette, Route, Award } from 'lucide-react'
import type { ComponentType } from 'react'
import { certMotifFor, type CertMotif } from '@/lib/certificate-pdf'

export interface CertSignatory { name: string; role_title: string }

const MOTIF_ICON: Record<CertMotif, ComponentType<{ className?: string }>> = {
  code: Code2, monitor: Monitor, megaphone: Megaphone,
  briefcase: Briefcase, palette: Palette, route: Route, laurel: Award,
}

/** Fundo dinâmico do cartão HTML: grelha de pontos + ícone da categoria
 *  espelhado nas laterais (tudo MUITO suave — nunca atrapalha a leitura). */
export function CertCategoryBackground({ category, kind }: { category?: string | null; kind: 'course' | 'path' }) {
  const Icon = MOTIF_ICON[certMotifFor(category, kind)]
  return (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(234,88,12,0.07) 1px, transparent 1.5px)', backgroundSize: '24px 24px' }} />
      <Icon aria-hidden className="pointer-events-none absolute left-[5%] top-[38%] w-20 h-20 text-orange-400/20" />
      <Icon aria-hidden className="pointer-events-none absolute right-[5%] top-[38%] w-20 h-20 text-orange-400/20 -scale-x-100" />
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
