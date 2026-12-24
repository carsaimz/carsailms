'use client'
// Carsai Academy — v2.136 (AB — roadmap): PRÉ-VISUALIZAÇÃO AO VIVO do motivo do
// certificado no editor (formador e admin). Réplica HTML simplificada da
// moldura do PDF (moldura dupla + anel dourado pontilhado + rosetas de canto),
// com o ÍCONE do motivo escolhido — a mesma lista/art do certificado real.
// Actualiza à medida que o Select muda: o que se vê é o que se imprime.
import { CERT_MOTIFS, type CertMotif } from '@/lib/cert-motifs'
import { MOTIF_ICON } from './cert-signatures'
import { useI18n } from '@/lib/i18n'

export function CertMotifPreview({ motif, title }: { motif?: string | null; title?: string | null }) {
  const { t } = useI18n()
  const valid = (CERT_MOTIFS as readonly string[]).includes(String(motif || ''))
  const m: CertMotif = valid ? (motif as CertMotif) : 'laurel'
  const I = MOTIF_ICON[m]
  return (
    <div className="mt-3 max-w-xs" data-testid="cert-motif-preview">
      <p className="text-xs font-medium text-muted-foreground mb-1.5">{t('cert.preview')}</p>
      <div className="rounded-xl border-2 border-amber-500/60 bg-gradient-to-br from-amber-50 via-white to-amber-50/60 dark:from-amber-950/30 dark:via-background dark:to-amber-950/20 p-[3px] shadow-sm">
        <div className="relative rounded-lg border border-dashed border-amber-500/70 px-3 py-3.5 text-center">
          {/* rosetas de canto — as mesmas 4 posições da moldura PDF */}
          <span className="absolute top-1 left-2 text-amber-500 text-[10px]" aria-hidden>✦</span>
          <span className="absolute top-1 right-2 text-amber-500 text-[10px]" aria-hidden>✦</span>
          <span className="absolute bottom-1 left-2 text-amber-500 text-[10px]" aria-hidden>✦</span>
          <span className="absolute bottom-1 right-2 text-amber-500 text-[10px]" aria-hidden>✦</span>
          <p className="text-[9px] uppercase tracking-[0.25em] text-amber-700/80 dark:text-amber-400/80 font-semibold">Carsai Academy</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">{t('cert.previewTitle')}</p>
          <div className="my-2 flex justify-center">
            <span className="w-12 h-12 rounded-full border-2 border-dashed border-amber-500/70 flex items-center justify-center bg-white/70 dark:bg-white/10">
              <I className="w-6 h-6 text-orange-600" data-testid="cert-motif-preview-icon" />
            </span>
          </div>
          <p className="text-xs font-bold leading-snug line-clamp-2">{title || t('cert.previewCourse')}</p>
          {!valid && (
            <p className="text-[9px] text-muted-foreground mt-1 italic">{t('cert.motifAuto')}</p>
          )}
          <p className="text-[9px] text-muted-foreground mt-1 font-mono">CARSC-·····-····</p>
        </div>
      </div>
    </div>
  )
}
