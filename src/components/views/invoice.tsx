// Carsai Academy — v2.22: Factura com número fiscal (página de impressão)
// Acessível ao requisito da conta e ao admin; impressão PDF via ⌘P/Ctrl+P.
// v2.98: BOTÃO «BAIXAR PDF» (PDF real gerado no navegador, src/lib/invoice-pdf.ts,
// zero dependências — via downloadAttachment funciona também na app nativa) e o
// botão IMPRIMIR corrigido — antes saía papel EM BRANCO (a regra print global
// escondia tudo; agora usa body[data-print-target=student_invoice] e limpa
// o atributo no afterprint).
// v2.101 (regra): «a página de factura não devia mostrar o mesmo documento
// renderizado em PDF?» — a página mostra o PRÓPRIO PDF num iframe (a descarga e
// a impressão saem do MESMO ficheiro — zero diferenças de posição); baixar PEDE
// IDIOMA (certificado traduzido como pedido). Fallback: cartão HTML em WebViews
// sem leitor de PDF (APK), que continua a usar o print-target antigo.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Printer, ArrowLeft, FileText, Download } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate } from '@/lib/client'
import { downloadAttachment } from '@/lib/download-file'
// v2.128.1: gerador de PDF carregado SOB DEMANDA (import dinâmico nos 2 pontos
// de uso) — qrcode/pdf-core saem do bundle inicial do navegador (fim do
// polyfill next/dist/compiled/buffer no [app-client] e de erros de chunk
// desactualizado em redes lentas).
import { Loading, Empty } from '@/components/lms/shared'
// v2.100: nome + logo em TODO documento (marca d'água incluída)
import { DocWatermark } from '@/components/lms/cert-signatures'
// v2.101: pedir IDIOMA ao baixar + pré-visualização/impressão do PDF real
import { DocLangDialog, useDocLang } from '@/components/lms/doc-lang-dialog'
import { toDocLang } from '@/lib/doc-labels'
import { canEmbedPdf, printPdfIframe } from '@/components/views/student'

interface InvoiceData {
  invoice: {
    id: string; number: string; amount: number; currency: string; status: string
    created_at: string; kind: string; invoice_meta?: Record<string, unknown> | null
  }
  // v2.99: pay_kind exposto (o documento é DIVIDIDO POR TIPO — inscrição/certificado/premium)
  payment: { method: string; reference: string | null; status: string; created_at: string; pay_kind?: string | null; prem_plan?: string | null } | null
  donation: { donor_name: string; method: string; reference: string | null; status: string } | null
  course_title: string
  org: { name: string; nif: string; address: string; footer_note: string }
}

export function InvoicePage({ id, paymentId }: { id?: string; paymentId?: string }) {
  const { t, lang } = useI18n()
  const { navigate, profile, settings } = useApp()
  const [data, setData] = useState<InvoiceData | null>(null)
  const [err, setErr] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)
  // v2.101: pré-visualização = o PRÓPRIO PDF + diálogo do idioma
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const dlg = useDocLang()
  const docLang = toDocLang(lang)
  // v2.22: nome do site lido directamente das configurações (sem estado duplicado)
  const siteName = String(settings.site_name || 'Carsai Academy')

  useEffect(() => {
    if (!profile) return
    const params: Record<string, string> = {}
    if (id) params.id = id
    if (paymentId) params.payment_id = paymentId
    api.view<InvoiceData>('invoice_full', params)
      .then((r) => setData(r.data))
      .catch((e) => setErr(e instanceof Error ? e.message : 'error'))
  }, [profile, id, paymentId])

  // v2.101: PRÉ-VISUALIZAÇÃO — gera o MESMO PDF que a descarga devolve.
  // (antes dos retornos antecipados — regras dos hooks; recalcula os campos
  // a partir do documento para não depender de closures intermédias)
  useEffect(() => {
    if (!data || !canEmbedPdf()) return
    let alive = true
    ;(async () => {
      try {
        const inv = data.invoice
        const meta = inv.invoice_meta || {}
        const buyerName = String(meta.buyer_name || data.donation?.donor_name || profile?.full_name || '')
        const buyerEmail = String(meta.buyer_email || profile?.email || '')
        const raw = inv.kind === 'donation' ? t('inv.donation') : (data.course_title || String(meta.item_title || ''))
        const itemTitle = raw === 'premium_monthly' ? t('inv.premMonthly') : raw === 'premium_yearly' ? t('inv.premYearly') : raw
        const method = data.payment?.method || data.donation?.method || String(meta.method || '—')
        const reference = data.payment?.reference || data.donation?.reference || (meta.reference as string) || ''
        const taxRate = Number(meta.tax_rate || 0)
        const taxName = String(meta.tax_name || t('inv.tax'))
        const netAmount = meta.net_amount !== undefined ? Number(meta.net_amount) : null
        const taxAmount = meta.tax_amount !== undefined ? Number(meta.tax_amount) : null
        const payKind = String(data.payment?.pay_kind || '')
        const typeLabel = inv.kind === 'donation' ? t('inv.donation')
          : payKind === 'certificate' ? t('pay.typeCertificate')
          : payKind === 'premium' || data.payment?.prem_plan ? t('pay.typePremium')
          : t('pay.typeCourse')
        const { buildInvoicePdfUrl } = await import('@/lib/invoice-pdf')
        const url = await buildInvoicePdfUrl({
          orgName: data.org.name || siteName, orgNif: data.org.nif || '', orgAddress: data.org.address || '', footerNote: data.org.footer_note || '',
          number: inv.number, dateStr: fmtDate(inv.created_at), currency: inv.currency || 'MZN',
          buyerName: buyerName || '-', buyerEmail,
          itemTitle: itemTitle || '-', amountStr: fmtMoney(Number(inv.amount), inv.currency || 'MZN'),
          subtotalStr: taxRate > 0 && netAmount !== null ? fmtMoney(netAmount, inv.currency || 'MZN') : null,
          taxLabel: taxRate > 0 ? `${taxName} (${taxRate}%)` : null,
          taxAmountStr: taxRate > 0 && taxAmount !== null ? fmtMoney(taxAmount, inv.currency || 'MZN') : null,
          method, reference, typeLabel, lang: docLang,
        })
        if (alive) setPdfUrl(url)
      } catch { /* sem preview — o cartão HTML continua */ }
    })()
    return () => { alive = false }
  }, [data, docLang])

  if (!profile) return <div className="max-w-3xl mx-auto px-4 py-12"><Loading /></div>
  if (err) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <Empty icon={FileText} title={t('inv.notFound')} action={
          <Button variant="outline" onClick={() => navigate(profile.role === 'admin' ? 'admin/payments' : 'student/payments')}>
            <ArrowLeft className="w-4 h-4 mr-2" />{profile.role === 'admin' ? t('n.payments') : t('n.payments')}
          </Button>
        } />
      </div>
    )
  }
  if (!data) return <div className="max-w-3xl mx-auto px-4 py-12"><Loading /></div>

  const inv = data.invoice
  const meta = inv.invoice_meta || {}
  const buyerName = String(meta.buyer_name || (data.donation?.donor_name) || profile.full_name || '')
  const buyerEmail = String(meta.buyer_email || profile.email || '')
  // v2.23: item traduzido (token premium) ou título do curso
  const itemTitleRaw = inv.kind === 'donation' ? t('inv.donation') : (data.course_title || String(meta.item_title || ''))
  const itemTitle = itemTitleRaw === 'premium_monthly' ? t('inv.premMonthly')
    : itemTitleRaw === 'premium_yearly' ? t('inv.premYearly') : itemTitleRaw
  const method = data.payment?.method || data.donation?.method || String(meta.method || '—')
  const reference = data.payment?.reference || data.donation?.reference || (meta.reference as string) || ''
  // v2.23: IVA (preço com imposto incluído — snapshot fiscal no momento da emissão)
  const taxRate = Number(meta.tax_rate || 0)
  const taxName = String(meta.tax_name || t('inv.tax'))
  const netAmount = meta.net_amount !== undefined ? Number(meta.net_amount) : null
  const taxAmount = meta.tax_amount !== undefined ? Number(meta.tax_amount) : null

  // v2.99: TIPO do documento — o Regra: «factura é qualquer documento que sai da
  // plataforma», dividido por tipo (inscrição, certificado, premium, doação)
  const payKind = String(data.payment?.pay_kind || '')
  const typeLabel = inv.kind === 'donation' ? t('inv.donation')
    : payKind === 'certificate' ? t('pay.typeCertificate')
    : payKind === 'premium' || data.payment?.prem_plan ? t('pay.typePremium')
    : t('pay.typeCourse')

  // v2.98: imprimir SÓ a factura — escolhe o alvo e LIMPA no afterprint (antes
  // o papel saía em branco: a regra print global escondia toda a página)
  const printInvoiceLegacy = () => {
    const b = document.body as { dataset: Record<string, string> }
    try { b.dataset.printTarget = 'student_invoice' } catch { /* ignora */ }
    const cleanup = () => {
      try { delete b.dataset.printTarget } catch { /* ignora */ }
      window.removeEventListener('afterprint', cleanup)
    }
    window.addEventListener('afterprint', cleanup)
    window.print()
    setTimeout(cleanup, 60_000) // fallback: alguns navegadores não disparam afterprint
  }
  // v2.101: imprimir = o MESMO PDF da descarga (posições fiéis — o carimbo/rodapé
  // ficam onde estão no ficheiro). Sem leitor de PDF: alvo HTML antigo.
  const printInvoice = () => {
    if (canEmbedPdf() && pdfUrl) { printPdfIframe(frameRef.current); return }
    printInvoiceLegacy()
  }

  // v2.101: campos do PDF partilhados pela descarga (pré-visualização é o
  // efeito acima — mesmo gerador, mesmo ficheiro)
  const pdfInput = (langVal: string) => ({
    orgName: data.org.name || siteName, orgNif: data.org.nif || '', orgAddress: data.org.address || '', footerNote: data.org.footer_note || '',
    number: inv.number, dateStr: fmtDate(inv.created_at), currency: inv.currency || 'MZN',
    buyerName: buyerName || '-', buyerEmail,
    itemTitle: itemTitle || '-', amountStr: fmtMoney(Number(inv.amount), inv.currency || 'MZN'),
    subtotalStr: taxRate > 0 && netAmount !== null ? fmtMoney(netAmount, inv.currency || 'MZN') : null,
    taxLabel: taxRate > 0 ? `${taxName} (${taxRate}%)` : null,
    taxAmountStr: taxRate > 0 && taxAmount !== null ? fmtMoney(taxAmount, inv.currency || 'MZN') : null,
    method, reference,
    typeLabel,
    lang: langVal,
  })

  // v2.98: PDF REAL (não é o diálogo de impressão) — gera no navegador e
  // descarrega; na app nativa grava no dispositivo (cordova-plugin-file)
  // v2.101: PEDE O IDIOMA antes (regra: «o mesmo vale para facturas») e
  // actualiza a pré-visualização para o idioma escolhido
  const downloadPdf = async () => {
    const chosen = await dlg.ask()
    if (!chosen) return
    setPdfBusy(true)
    try {
      const { buildInvoicePdfUrl } = await import('@/lib/invoice-pdf')
      const url = await buildInvoicePdfUrl(pdfInput(chosen))
      if (canEmbedPdf()) setPdfUrl(url)
      // v2.100: o PDF da factura leva LOGO no cabeçalho e marca d'água (dentro do gerador)
      const how = await downloadAttachment(`factura-${inv.number}.pdf`, url)
      toast.success(how === 'device' ? t('inv.savedDevice') : t('inv.downloaded'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10" data-testid="invoice-page">
      <div className="flex items-center justify-between gap-3 mb-6 print:hidden">
        <Button variant="ghost" size="sm" className="-ml-2 shrink-0" onClick={() => navigate(profile.role === 'admin' ? 'admin/payments' : 'student/payments')}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('c.back')}
        </Button>
        {/* v2.99: regra dregra — botões com texto > 1 palavra EMPILHADOS (1 acima do outro) */}
        <div className="flex flex-col items-end gap-2">
          <Button size="sm" variant="outline" onClick={downloadPdf} disabled={pdfBusy} data-testid="invoice-download-pdf">
            <Download className="w-4 h-4 mr-2" /> {t('inv.downloadPdf')}
          </Button>
          {/* v2.104 (regra): IMPRIMIR fica para admin/outros — estudante baixa e guarda */}
          {profile?.role !== 'student' && (
            <Button size="sm" onClick={printInvoice} data-testid="invoice-print">
              <Printer className="w-4 h-4 mr-2" /> {t('inv.print')}
            </Button>
          )}
        </div>
      </div>

      {/* v2.101: PRÉ-VISUALIZAÇÃO = o PRÓPRIO PDF (a descarga/impressão saem
          deste ficheiro — posições sempre iguais). Fallback: cartão HTML. */}
      {canEmbedPdf() && pdfUrl ? (
        <div className="rounded-2xl border bg-white shadow-sm overflow-hidden" data-testid="invoice-pdf-preview">
          <iframe ref={frameRef} title="Carsai Academy — Factura" src={pdfUrl} className="block w-full aspect-[595/842]" />
        </div>
      ) : (
      <Card className="py-0 print:border-0 print:shadow-none carsai-card-glow" id="inv-print">
        <CardContent className="p-8 sm:p-10 relative">
          {/* v2.100: marca d'água (logo preto e branco) + LOGO no cabeçalho */}
          <DocWatermark />
          <div className="relative space-y-8">
          {/* cabeçalho: LOGO + organização + número */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {/* v2.103 (regra): o emissor é sempre a PLATAFORMA — «Carsai Academy» */}
              <img src="/brand/logo-print.jpg" alt="Carsai Academy" className="h-14 w-auto rounded-lg shrink-0" />
              <div>
                <p className="text-2xl font-extrabold tracking-tight">Carsai Academy</p>
                {data.org.address && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-line">{data.org.address}</p>}
                {data.org.nif && <p className="text-sm text-muted-foreground mt-0.5" dir="ltr">{t('inv.nif')}: {data.org.nif}</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t('inv.title')}</p>
              <p className="text-xl font-bold font-mono mt-1" dir="ltr" data-testid="invoice-number">{inv.number}</p>
              <p className="text-sm text-muted-foreground mt-1">{fmtDate(inv.created_at)}</p>
              {/* v2.99: tipo do documento visível (qualquer documento da plataforma tem tipo) */}
              <div className="mt-2 flex flex-col items-end gap-1.5">
                <Badge variant="outline" className="text-[11px]" data-testid="invoice-type">{typeLabel}</Badge>
                <Badge className="bg-emerald-600 text-white border-0 print:bg-emerald-600 print-keep-white">{t('inv.paid')}</Badge>
              </div>
            </div>
          </div>

          {/* cliente + detalhes */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">{t('inv.billedTo')}</p>
              <p className="font-semibold">{buyerName || '—'}</p>
              {buyerEmail && <p className="text-sm text-muted-foreground" dir="ltr">{buyerEmail}</p>}
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">{t('inv.details')}</p>
              <p className="text-sm">{t('inv.method')}: {method}</p>
              {reference && <p className="text-sm text-muted-foreground" dir="ltr">{t('st.reference')}: {reference}</p>}
            </div>
          </div>

          {/* linha da factura */}
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/60 text-left">
                  <th className="p-3 font-semibold">{t('inv.item')}</th>
                  <th className="p-3 font-semibold text-right">{t('c.amount')}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-3 font-medium">{itemTitle || '—'}</td>
                  <td className="p-3 text-right font-semibold whitespace-nowrap" data-testid="invoice-amount">{fmtMoney(Number(inv.amount), inv.currency || 'MZN')}</td>
                </tr>
                {/* v2.23: breakdown do IVA quando a taxa está configurada */}
                {taxRate > 0 && netAmount !== null && taxAmount !== null && (
                  <>
                    <tr className="border-t">
                      <td className="p-3 text-muted-foreground">{t('inv.subtotal')}</td>
                      <td className="p-3 text-right whitespace-nowrap">{fmtMoney(netAmount, inv.currency || 'MZN')}</td>
                    </tr>
                    <tr className="border-t">
                      <td className="p-3 text-muted-foreground" dir="ltr">{taxName} ({taxRate}%)</td>
                      <td className="p-3 text-right whitespace-nowrap" data-testid="invoice-tax">{fmtMoney(taxAmount, inv.currency || 'MZN')}</td>
                    </tr>
                  </>
                )}
                <tr className="border-t bg-secondary/40">
                  <td className="p-3 font-bold">{t('inv.total')}</td>
                  <td className="p-3 text-right font-bold whitespace-nowrap">{fmtMoney(Number(inv.amount), inv.currency || 'MZN')}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {data.org.footer_note && (
            <p className="text-xs text-muted-foreground text-center border-t pt-4 whitespace-pre-line">{data.org.footer_note}</p>
          )}
          </div>
        </CardContent>
      </Card>
      )}
      {/* v2.101: diálogo do idioma do documento */}
      <DocLangDialog resolve={dlg.resolve} onClose={dlg.close} />
    </div>
  )
}
