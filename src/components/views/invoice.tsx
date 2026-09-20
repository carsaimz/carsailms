// Carsai LMS — v2.22: Factura com número fiscal (página de impressão)
// Acessível ao dono da conta e ao admin; impressão PDF via ⌘P/Ctrl+P.
'use client'
import React, { useEffect, useState } from 'react'
import { Printer, ArrowLeft, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate } from '@/lib/client'
import { Loading, Empty } from '@/components/lms/shared'

interface InvoiceData {
  invoice: {
    id: string; number: string; amount: number; currency: string; status: string
    created_at: string; kind: string; invoice_meta?: Record<string, unknown> | null
  }
  payment: { method: string; reference: string | null; status: string; created_at: string } | null
  donation: { donor_name: string; method: string; reference: string | null; status: string } | null
  course_title: string
  org: { name: string; nif: string; address: string; footer_note: string }
}

export function InvoicePage({ id, paymentId }: { id?: string; paymentId?: string }) {
  const { t } = useI18n()
  const { navigate, profile, settings } = useApp()
  const [data, setData] = useState<InvoiceData | null>(null)
  const [err, setErr] = useState('')
  // v2.22: nome do site lido directamente das configurações (sem estado duplicado)
  const siteName = String(settings.site_name || 'Carsai LMS')

  useEffect(() => {
    if (!profile) return
    const params: Record<string, string> = {}
    if (id) params.id = id
    if (paymentId) params.payment_id = paymentId
    api.view<InvoiceData>('invoice_full', params)
      .then((r) => setData(r.data))
      .catch((e) => setErr(e instanceof Error ? e.message : 'error'))
  }, [profile, id, paymentId])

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

  return (
    <div className="max-w-3xl mx-auto px-4 py-10" data-testid="invoice-page">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <Button variant="ghost" size="sm" className="-ml-2" onClick={() => navigate(profile.role === 'admin' ? 'admin/payments' : 'student/payments')}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('c.back')}
        </Button>
        <Button size="sm" onClick={() => window.print()} data-testid="invoice-print">
          <Printer className="w-4 h-4 mr-2" /> {t('inv.print')}
        </Button>
      </div>

      <Card className="py-0 print:border-0 print:shadow-none">
        <CardContent className="p-8 sm:p-10 space-y-8">
          {/* cabeçalho: organização + número */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-2xl font-extrabold tracking-tight">{data.org.name || siteName}</p>
              {data.org.address && <p className="text-sm text-muted-foreground mt-1 whitespace-pre-line">{data.org.address}</p>}
              {data.org.nif && <p className="text-sm text-muted-foreground mt-0.5" dir="ltr">{t('inv.nif')}: {data.org.nif}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t('inv.title')}</p>
              <p className="text-xl font-bold font-mono mt-1" dir="ltr" data-testid="invoice-number">{inv.number}</p>
              <p className="text-sm text-muted-foreground mt-1">{fmtDate(inv.created_at)}</p>
              <Badge className="mt-2 bg-emerald-600 text-white border-0 print:bg-emerald-600">{t('inv.paid')}</Badge>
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
        </CardContent>
      </Card>
    </div>
  )
}
