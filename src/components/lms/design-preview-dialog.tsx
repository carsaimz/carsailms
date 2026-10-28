'use client'
// Carsai LMS — v2.144.0 (BA): PRÉ-VISUALIZAÇÃO «EM GRANDE» dos desenhos.
// PT: nas Configurações (admin), o olho ao lado de cada miniatura abre o
//     modelo EM TAMANHO REAL antes de o escolher:
//       · certificado — o PDF REAL gerado no navegador (buildCertificatePdfUrl
//         com dados de amostra + o desenho a pré-visualizar; o que se vê é o
//         que se imprime);
//       · crachá — os MESMOS componentes do AX com um membro de amostra.
// EN: full-size design previews in admin settings — a real in-browser PDF for
//     certificate designs and the real badge components for ID-card designs.
import { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { certDesignOf, type CertDesign } from '@/lib/cert-designs'
import { idcardDesignOf, type IdcardDesign } from '@/lib/idcard-designs'
import { IdcardCard, type BadgeMember, type BadgeInstitution, type CardCtx } from '@/components/lms/id-cards'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const SAMPLE_INST: BadgeInstitution = { id: 'preview', name: 'Carsai LMS', website: 'carsailms.vercel.app' }
const SAMPLE_MEMBER: BadgeMember = {
  id: 'preview000preview', full_name: 'Ana Paula Macuácua', email: 'ana@exemplo.co.mz',
  member_role: 'student', cohort: 'Turma A 2026',
}

/** Pré-visualização de um DESENHO de crachá (membro de amostra). */
export function IdcardDesignPreviewDialog({ design, open, onOpenChange }: {
  design: IdcardDesign | null
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { t } = useI18n()
  const d = idcardDesignOf(design || undefined)
  const year = new Date().getFullYear()
  const ctx: CardCtx = {
    inst: SAMPLE_INST,
    role: t('r.student'),
    dateStr: `01/09/${year}`,
    validStr: `${year + 1}`,
    no: 'MZ-000-0001',
  }
  return (
    <Dialog open={open && !!design} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="idcard-preview-dialog">
        <DialogHeader>
          <DialogTitle>{t('set.preview')} · {t(`set.id_${d}`)}</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center py-2">
          <div className="idcard shadow-xl rounded-[14px] scale-90 origin-top" data-testid="idcard-preview-face">
            <IdcardCard design={d} m={SAMPLE_MEMBER} c={ctx} t={t} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center">{t('set.previewIdHint')}</p>
      </DialogContent>
    </Dialog>
  )
}

/** Pré-visualização de um DESENHO de certificado — PDF REAL no navegador. */
export function CertDesignPreviewDialog({ design, open, onOpenChange }: {
  design: CertDesign | null
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { t, lang } = useI18n()
  const profile = useApp((s) => s.profile)
  const [url, setUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open || !design) return
    let alive = true
    setUrl(null)
    setBusy(true)
    ;(async () => {
      try {
        const { buildCertificatePdfUrl } = await import('@/lib/certificate-pdf')
        const origin = window.location.origin
        const serial = 'CARSC-0000-0000'
        const u = await buildCertificatePdfUrl({
          kind: 'course',
          serial,
          issuedStr: `01/09/${new Date().getFullYear()}`,
          student: profile?.full_name || 'Ana Paula Macuácua',
          course: t('set.previewCourse'),
          verifyUrl: `${origin}/verify/${serial}`,
          lang,
          design: certDesignOf(design),
        })
        if (alive) setUrl(u)
      } catch { /* sem assets → sem pré-visualização */ }
      finally { if (alive) setBusy(false) }
    })()
    return () => { alive = false }
  }, [open, design, lang, profile?.full_name, t])

  return (
    <Dialog open={open && !!design} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" data-testid="cert-preview-dialog">
        <DialogHeader>
          <DialogTitle>{t('set.preview')} · {design ? t(`set.cd_${certDesignOf(design)}`) : ''}</DialogTitle>
        </DialogHeader>
        {busy && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> {t('c.loading')}
          </div>
        )}
        {!busy && url && (
          <>
            <iframe src={url} title="preview" className="w-full rounded-lg border bg-muted" style={{ height: '58vh' }} data-testid="cert-preview-frame" />
            <div className="flex justify-end">
              <Button size="sm" variant="outline" asChild>
                <a href={url} download={`certificado-preview-${design}.pdf`} data-testid="cert-preview-download">
                  <Download className="w-4 h-4 mr-1.5" /> {t('set.previewDl')}
                </a>
              </Button>
            </div>
          </>
        )}
        {!busy && !url && <p className="text-sm text-muted-foreground py-10 text-center">{t('c.error')}</p>}
        <p className="text-xs text-muted-foreground">{t('set.previewCertHint')}</p>
      </DialogContent>
    </Dialog>
  )
}
