// Carsai LMS — v2.100.0: assinaturas, carimbo e marca d'água dos DOCUMENTOS.
// PT: pedido do dono para o certificado (e documentos em geral):
//  • lugar de assinatura de FORMADOR e DIREÇÃO — nomes com aspecto manuscrito
//    (fonte Dancing Script via .font-signature); sem membro adequado na equipa,
//    o CEO «Carimo S. Mpinda» assina como «Diretor Geral»
//  • CARIMBO da plataforma (logo, transparente) sobre a área das assinaturas
//  • MARCA D'ÁGUA preto e branco (logo cinza muito claro) ao fundo do documento
// Rótulos fixos em PORTUGUÊS (documento oficial — mesma escola do PDF).
'use client'

export interface CertSignatory { name: string; role_title: string }

const CEO_FALLBACK = 'Carimo S. Mpinda'
const DG_FALLBACK = 'Diretor Geral'

export function CertSignatures({ instructor, signatory }: { instructor?: string | null; signatory?: CertSignatory | null }) {
  const dirName = signatory?.name || CEO_FALLBACK
  const dirRole = signatory?.role_title || DG_FALLBACK
  return (
    <div className="relative flex flex-wrap items-end justify-center gap-10 sm:gap-24 pt-3 pb-1" data-testid="cert-signatures">
      {/* carimbo: logo TRANSPARENTE sobre a área das assinaturas (direção) */}
      <img
        src="/logo.png" alt="" aria-hidden
        className="pointer-events-none select-none absolute right-[6%] -bottom-1 w-20 sm:w-24 opacity-35"
      />
      <div className="text-center min-w-44">
        <p className="font-signature text-2xl leading-none h-9 flex items-end justify-center px-3 break-words">
          {instructor || '\u00A0'}
        </p>
        <div className="border-t border-[#431407]/40 mt-1 pt-1">
          <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">Formador</p>
        </div>
      </div>
      <div className="text-center min-w-44">
        <p className="font-signature text-2xl leading-none h-9 flex items-end justify-center px-3 break-words">
          {dirName}
        </p>
        <div className="border-t border-[#431407]/40 mt-1 pt-1">
          <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">{dirRole}</p>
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
