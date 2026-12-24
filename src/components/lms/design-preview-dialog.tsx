'use client'
// Carsai Academy — v2.144.0 (BA): PRÉ-VISUALIZAÇÃO «EM GRANDE» dos desenhos.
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
import { siteOrigin } from '@/lib/app-shell' // v2.160 (DU): verifyUrl da pré-visualização nunca localhost
import { certDesignOf, type CertDesign } from '@/lib/cert-designs'
import { idcardDesignOf, type IdcardDesign } from '@/lib/idcard-designs'
import { IdcardCard, type BadgeMember, type BadgeInstitution, type CardCtx } from '@/components/lms/id-cards'
import { useBrandLogo } from '@/components/lms/brand-logo'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

const SAMPLE_INST: BadgeInstitution = { id: 'preview', name: 'Carsai Academy', website: 'carsailms.vercel.app' }
// v2.148 (BL): amostra COM troca de função — a pílula do cargo muda de
// cor (estudante azul, formador teal, equipa do projecto violeta).
// v2.149 (BM): a AMOSTRA também mostra a diferença de CONTEÚDO — o estudante
// tem turma (linha «Turma»), os demais cargos têm «Membro desde» no lugar
// v2.150 (BP): a equipa do projecto mostra um CARGO ESPECÍFICO de amostra
// («Coordenadora Pedagógica») — como os crachás reais da Equipa passam a fazer
const SAMPLE_MEMBER_BASE: BadgeMember = {
  id: 'preview000preview', full_name: 'Ana Paula Macuácua', email: 'ana@exemplo.co.mz',
  member_role: 'student', cohort: '',
}
const PREVIEW_ROLES: { key: string; roleKey: string }[] = [
  { key: 'r.student', roleKey: 'student' },
  { key: 'ins.roleInstructor', roleKey: 'instructor' },
  { key: 'orgAcc.roleTeam', roleKey: 'admin' },
]

/** Pré-visualização de um DESENHO de crachá (membro de amostra). */
export function IdcardDesignPreviewDialog({ design, open, onOpenChange }: {
  design: IdcardDesign | null
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { t } = useI18n()
  const d = idcardDesignOf(design || undefined)
  const [roleKey, setRoleKey] = useState('student')
  // v2.149 (BO): a prévia mostra o LOGÓTIPO real da marca (/logo.png ou o
  // carregado pelo admin) — deixava de ser a caixa de iniciais
  const brandLogo = useBrandLogo()
  const inst: BadgeInstitution = { ...SAMPLE_INST, logo_base64: brandLogo }
  const year = new Date().getFullYear()
  const m: BadgeMember = { ...SAMPLE_MEMBER_BASE, member_role: roleKey, cohort: roleKey === 'student' ? 'A · 2026' : '' }
  const roleLabel = PREVIEW_ROLES.find((r) => r.roleKey === roleKey)?.key || 'r.student'
  const ctx: CardCtx = {
    inst,
    // v2.150 (BP): com a função «Equipa do projecto» a amostra mostra o
    // cargo específico (set.previewCargo) — é o que os crachás reais fazem
    role: roleKey === 'admin' ? t('set.previewCargo') : t(roleLabel),
    dateStr: `01/09/${year}`,
    no: 'MZ-000-0001',
  }
  return (
    <Dialog open={open && !!design} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="idcard-preview-dialog">
        <DialogHeader>
          <DialogTitle>{t('set.preview')} · {t(`set.id_${d}`)}</DialogTitle>
        </DialogHeader>
        {/* v2.148 (BL): trocar a função mostra a DIFERENÇA de cor do cargo
            v2.149 (BM/BN): a AMOSTRA muda de conteúdo (turma só do estudante)
            e os botões ficam EMPILHADOS — um abaixo do outro, nunca em linha */}
        <div className="flex flex-col gap-1.5">
          {PREVIEW_ROLES.map((r) => (
            <button key={r.roleKey} type="button" onClick={() => setRoleKey(r.roleKey)}
              className={`w-full rounded-full px-3 py-1.5 text-[11px] font-semibold border transition-colors ${roleKey === r.roleKey ? 'border-orange-500 bg-orange-500/10 text-orange-600' : 'border-border text-muted-foreground hover:bg-secondary'}`}
              data-testid={`idcard-preview-role-${r.roleKey}`}>
              {t(r.key)}
            </button>
          ))}
        </div>
        <div className="flex justify-center py-2">
          <div className="idcard shadow-xl rounded-[14px] scale-90 origin-top" data-testid="idcard-preview-face">
            <IdcardCard design={d} m={m} c={ctx} t={t} />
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
        // v2.160 (DU): siteOrigin — o QR da pré-visualização segue a produção
        const serial = 'CARSC-0000-0000'
        const u = await buildCertificatePdfUrl({
          kind: 'course',
          serial,
          issuedStr: `01/09/${new Date().getFullYear()}`,
          student: profile?.full_name || 'Ana Paula Macuácua',
          course: t('set.previewCourse'),
          verifyUrl: `${siteOrigin()}/verify/${serial}`,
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
