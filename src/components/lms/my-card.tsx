'use client'
// Carsai LMS — v2.144.0 (AY): CARTEIRINHA DIGITAL DO MEMBRO.
// PT: qualquer membro (estudante ou formador) vê a PRÓPRIA carteirinha no
//     painel — o cartão usa o MODELO escolhido pelo admin na plataforma
//     (site_settings.idcard_design, os mesmos 4 modelos dos crachás da
//     instituição), com foto/iniciais, nome, função, número de matrícula,
//     emissão e VALIDADE. O QR leva ao perfil público (/u/<username>) —
//     qualquer pessoa que o escaneia vê quem o portador diz ser.
//     Acções: PARTILHAR (Web Share → área de transferência) e IMPRIMIR
//     (o cartão sozinho em 54×85 mm, via classe print-idcards do AX).
// EN: personal digital member card on the dashboards — same templates as the
//     institution badges (admin-picked), QR to the public profile, share and
//     single-card print.
import { useEffect, useMemo, useState } from 'react'
import { IdCard, Loader2, Printer, QrCode, Share2, Copy, Download } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fmtDate } from '@/lib/client'
import { useApp } from '@/store/app'
import { idcardDesignOf } from '@/lib/idcard-designs'
import { badgeNumber, IdcardCard, downloadBadgePdfOne, memberRoleLabel, type BadgeInstitution, type BadgeMember, type CardCtx } from '@/components/lms/id-cards'
import { useBrandLogo } from '@/components/lms/brand-logo'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'

/** Cartão do PRÓPRIO utilizador — dados derivados do perfil em memória. */
function useMyCardCtx() {
  const { t } = useI18n()
  const profile = useApp((s) => s.profile)
  const settings = useApp((s) => s.settings)
  // v2.149 (BO): a carteirinha mostra o LOGÓTIPO real (upload do admin → /logo.png)
  const brandLogo = useBrandLogo()
  return useMemo(() => {
    if (!profile) return null
    const m: BadgeMember = {
      id: profile.id,
      full_name: profile.full_name,
      email: profile.email,
      member_role: profile.role,
      avatar_base64: profile.avatar_base64 ?? null,
      joined_at: profile.created_at ?? null,
    }
    const year = new Date().getFullYear()
    const since = new Date(profile.created_at || `${year}-01-01`).getFullYear()
    // v2.147: a instituição do cartão carrega a marca REAL da plataforma
    // (nome + logo) em vez da constante fixa — o PDF sai com o mesmo logo
    // v2.149: o logo agora é o da MARCA (upload → /logo.png), não só o upload
    const inst: BadgeInstitution = {
      id: 'platform',
      name: String(settings?.site_name || 'Carsai LMS'),
      logo_base64: brandLogo,
      website: 'carsailms.vercel.app',
      contact_email: String(settings?.contact_email || ''),
    }
    const c: CardCtx = {
      inst,
      // v2.148: o mesmo rótulo dos crachás («Equipa do projecto» para admin)
      role: memberRoleLabel(profile.role, t),
      dateStr: profile.created_at ? fmtDate(profile.created_at) : `${year}`,
      validStr: `${since + 1}`,
      no: badgeNumber(profile.id),
    }
    return { m, c, inst, handle: profile.username || profile.id }
  }, [profile, settings, t, brandLogo])
}

/** Diálogo com a carteirinha em grande + QR do perfil público. */
export function MyMemberCardDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useI18n()
  const card = useMyCardCtx()
  const design = idcardDesignOf(String(useApp((s) => s.settings?.idcard_design ?? '')))
  const [qr, setQr] = useState<string | null>(null)
  const [printing, setPrinting] = useState(false)
  const [dlBusy, setDlBusy] = useState(false)

  useEffect(() => {
    if (!open || !card) return
    let alive = true
    const origin = window.location.origin
    import('qrcode').then((m) => m.default.toDataURL(`${origin}/u/${encodeURIComponent(card.handle)}`, { margin: 1, width: 320 }))
      .then((u) => { if (alive) setQr(u) })
      .catch(() => { if (alive) setQr(null) })
    return () => { alive = false }
  }, [open, card])

  if (!card) return null

  const share = async () => {
    const url = `${window.location.origin}/u/${encodeURIComponent(card.handle)}`
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Carsai LMS', text: t('mc.shareText').replace('{name}', card.m.full_name), url })
      } else {
        await navigator.clipboard.writeText(url)
        toast.success(t('mc.copied'))
      }
    } catch { /* cancelado pelo utilizador — silencioso */ }
  }

  const print = () => {
    setPrinting(true)
    document.documentElement.classList.add('print-idcards')
    window.setTimeout(() => {
      window.print()
      window.setTimeout(() => {
        document.documentElement.classList.remove('print-idcards')
        setPrinting(false)
      }, 120)
    }, 60)
  }

  // v2.147 (BJ): o PRÓPRIO membro descarrega a carteirinha em PDF (A4, 1 cartão,
  // modelo escolhido na plataforma) — o botão fica no «perfil de cada um»
  const download = async () => {
    if (!card) return
    setDlBusy(true)
    try {
      await downloadBadgePdfOne({ m: card.m, c: card.c, institution: card.inst, design, t })
      toast.success(t('orgAcc.badgeDownloadOk'))
    } catch { toast.error(t('c.error')) } finally { setDlBusy(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="my-card-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <IdCard className="w-5 h-5 text-orange-500" /> {t('mc.title')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 py-1">
          <div className="idcards-print flex justify-center">
            <div className="idcard shadow-xl rounded-[14px]" data-testid="my-card-face">
              <IdcardCard design={design} m={card.m} c={card.c} t={t} />
            </div>
          </div>
          {qr && (
            <div className="flex items-center gap-3 rounded-xl border bg-background p-3" data-testid="my-card-qr">
              <img src={qr} alt="QR" className="w-20 h-20 rounded-md" />
              <div className="min-w-0">
                <p className="text-xs font-semibold flex items-center gap-1.5"><QrCode className="w-3.5 h-3.5 text-muted-foreground" /> {t('mc.qrTitle')}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{t('mc.qrHint')}</p>
              </div>
            </div>
          )}
          {/* v2.149 (BN): botões EMPILHADOS — um abaixo do outro, nunca em linha */}
          <div className="flex flex-col gap-2 w-full">
            <Button size="sm" variant="outline" className="w-full" onClick={share} data-testid="my-card-share">
              <Share2 className="w-4 h-4 mr-1.5" /> {t('mc.share')} <Copy className="w-3 h-3 ml-1 opacity-50" />
            </Button>
            {/* v2.147 (BJ): descarga do crachá em PDF real */}
            <Button size="sm" variant="outline" className="w-full" onClick={() => void download()} disabled={dlBusy} data-testid="my-card-download">
              {dlBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Download className="w-4 h-4 mr-1.5" />} {t('orgAcc.badgeDownload')}
            </Button>
            <Button size="sm" variant="outline" className="w-full" onClick={print} disabled={printing} data-testid="my-card-print">
              {printing ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Printer className="w-4 h-4 mr-1.5" />} {t('mc.print')}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground text-center">{t('mc.hint')}</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Faixa compacta nos painéis — abre o diálogo da carteirinha. */
export function MemberCardTeaser({ testid = 'my-card-teaser' }: { testid?: string }) {
  const { t } = useI18n()
  const profile = useApp((s) => s.profile)
  const [open, setOpen] = useState(false)
  if (!profile) return null
  return (
    <>
      <Card className="py-0" data-testid={testid}>
        <CardContent className="p-4 flex flex-wrap items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center shrink-0">
            <IdCard className="w-5 h-5 text-orange-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{t('mc.title')}</p>
            <p className="text-xs text-muted-foreground truncate">{t('mc.sub')}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setOpen(true)} data-testid={`${testid}-open`}>
            {t('mc.view')}
          </Button>
        </CardContent>
      </Card>
      <MyMemberCardDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
