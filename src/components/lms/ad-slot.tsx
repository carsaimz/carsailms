// Carsai LMS — v2.60: Slot de anúncio estilo AdSense (admin cria em /admin/ads;
// parceiros gerem os seus em /partner/ads com planos e moderação).
// Formatos: banner (faixa horizontal, padrão) · native (cartão in-feed) ·
// interstitial (overlay de ecrã inteiro, no máximo 1× por sessão por local).
// Tipos de conteúdo: HTML, JS, texto, imagem e vídeo (binários em base64).
// VIP nunca vê anúncios — nem sequer os busca (zero pedidos, zero espaços).
// Sem anúncio activo para o placement, não renderiza nada (zero espaços vazios).
// v2.61 (Lote P): rotação ponderada por priority · rodapé de denúncia ·
// AdPreview exportado para o editor do parceiro/admin (contexto real).
// v2.62 (Lote Q): anúncios ADAPTATIVOS — margens POR DENTRO (padding interno:
// texto/HTML nunca tocam nem são cortados pelas bordas) e POR FORA (my-5 no
// invólucro: o anúncio não cola com as secções vizinhas em nenhum local).
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X, Flag } from 'lucide-react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Ad, AdFormat } from '@/lib/types'

function isLive(ad: Ad): boolean {
  if (!ad.is_active) return false
  const now = Date.now()
  if (ad.starts_at && new Date(ad.starts_at).getTime() > now) return false
  if (ad.ends_at && new Date(ad.ends_at).getTime() < now) return false
  // v2.62 (Lote Q-3): meta de impressões — campanha termina ao atingir a meta
  const goal = Number((ad as { impressions_goal?: number | null }).impressions_goal || 0)
  if (goal > 0 && Number(ad.impressions || 0) >= goal) return false
  return true
}

/** v2.60: tracking de anúncios — +1 no servidor (sessão opcional; anónimos contam) */
function trackAd(kind: 'ad_impression' | 'ad_click', adId: string, variant = 0) {
  api.data({ op: kind as unknown as 'select', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }], payload: { variant } })
    .catch(() => {})
}

/** v2.63 (R-5): abre o link do anúncio — na app nativa usa o InAppBrowser
 *  do Cordova (browser do sistema); no navegador mantém window.open. */
export function openAdLink(url: string) {
  try {
    const cordova = (window as { cordova?: { InAppBrowser?: { open: (u: string, t: string, o?: string) => void } } }).cordova
    if (cordova?.InAppBrowser?.open) { cordova.InAppBrowser.open(url, '_system'); return }
  } catch { /* fora da app nativa */ }
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** Renderiza o conteúdo do anúncio conforme o tipo. */
function AdBody({ ad }: { ad: Ad }) {
  if (ad.kind === 'image') {
    const src = ad.content.startsWith('data:') ? ad.content : `data:image/png;base64,${ad.content}`
    const img = <img src={src} alt={ad.name} loading="lazy" />
    return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener">{img}</a> : img
  }
  if (ad.kind === 'video') {
    const src = ad.content.startsWith('data:') ? ad.content : `data:video/mp4;base64,${ad.content}`
    return <video src={src} controls playsInline preload="metadata" className="w-full" />
  }
  if (ad.kind === 'text') {
    // v2.30: texto criado no Quill (HTML rico) — renderiza formatado; texto
    // simples legado mantém o comportamento anterior
    if (/<(p|div|span|br|h[1-6]|ul|ol|li|strong|em|b|i|u|a|img|blockquote|section)[\s>/]/i.test(ad.content)) {
      const clean = ad.content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/ on\w+="[^"]*"/gi, '')
      const rich = <div className="rich-content text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: clean }} />
      return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="hover:underline block">{rich}</a> : rich
    }
    const body = <p className="text-sm leading-relaxed whitespace-pre-wrap">{ad.content}</p>
    return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="hover:underline block">{body}</a> : body
  }
  if (ad.kind === 'js') {
    return (
      <div data-ad-js={ad.id}>
        <AdScript code={ad.content} id={ad.id} />
      </div>
    )
  }
  // html — sanitizado (sem <script>; use o tipo JS para scripts)
  const clean = ad.content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/ on\w+="[^"]*"/gi, '')
  const body = <div dangerouslySetInnerHTML={{ __html: clean }} />
  return ad.link_url ? (
    <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="block">{body}</a>
  ) : body
}

/** Injecta JS de anúncio de forma controlada (conteúdo criado apenas pelo admin). */
function AdScript({ code, id }: { code: string; id: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const host = ref.current
    if (!host) return
    try {
      const s = document.createElement('script')
      s.type = 'text/javascript'
      s.dataset.adId = id
      s.text = code
      host.appendChild(s)
      return () => { try { host.removeChild(s) } catch { /* já removido */ } }
    } catch { /* ignora */ }
  }, [code, id])
  return <div ref={ref} />
}

/** Chip "Anúncio" — identifica o bloco como publicidade (v2.60) */
function AdChip({ sponsored = false }: { sponsored?: boolean }) {
  const { t } = useI18n()
  return (
    <span className="inline-block rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-white/80 select-none">
      {sponsored ? t('ads.sponsored') : t('ads.label')}
    </span>
  )
}

/** v2.61 (Lote P-5): diálogo de denúncia de anúncio — motivo + nota opcional */
function AdReportDialog({ adId, open, onClose }: { adId: string; open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const [reason, setReason] = useState('inappropriate')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async () => {
    setBusy(true)
    try {
      await api.data({ op: 'ad_report' as unknown as 'select', table: 'ads', payload: { ad_id: adId, reason, note } })
      toast.success(t('ads.reportSent'))
      setNote(''); setReason('inappropriate'); onClose()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="max-w-sm" data-testid="ad-report-dialog">
        <DialogHeader><DialogTitle className="flex items-center gap-2 text-base"><Flag className="w-4 h-4 text-rose-500" /> {t('ads.reportTitle')}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">{t('ads.reportReason')}</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="mt-1" data-testid="ad-report-reason"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="inappropriate">{t('ads.reportInappropriate')}</SelectItem>
                <SelectItem value="misleading">{t('ads.reportMisleading')}</SelectItem>
                <SelectItem value="spam">{t('ads.reportSpam')}</SelectItem>
                <SelectItem value="other">{t('ads.reportOther')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">{t('ads.reportNote')}</Label>
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="mt-1" maxLength={300} data-testid="ad-report-note" />
          </div>
          <Button className="w-full" onClick={() => void send()} disabled={busy} data-testid="ad-report-send">
            {busy ? <span className="w-4 h-4 mr-1.5 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" /> : <Flag className="w-4 h-4 mr-1.5" />} {t('ads.reportSend')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Rodapé discreto de denúncia (padrão AdSense) — v2.61 */
function AdReportLink({ onReport }: { onReport: () => void }) {
  const { t } = useI18n()
  return (
    <button
      type="button" data-testid="ad-report-link" onClick={(e) => { e.stopPropagation(); onReport() }}
      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground/70 hover:text-rose-600 transition-colors select-none"
    >
      <Flag className="w-3 h-3" /> {t('ads.report')}
    </button>
  )
}

export function AdSlot({ placement, className, label = true, testid }: {
  placement: string; className?: string; label?: boolean; testid?: string
}) {
  const { t } = useI18n()
  const { cosmetics } = useApp()
  // v2.60: VIP nunca vê anúncios — para qualquer local e qualquer formato
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false
  const [ad, setAd] = useState<Ad | null>(null)
  const [interOpen, setInterOpen] = useState(false)
  const [repOpen, setRepOpen] = useState(false)
  const shownFor = useRef<string | null>(null)
  // v2.63 (R-3): variante A/B escolhida — 0 = criativo A, 1 = criativo B
  const [variant, setVariant] = useState(0)

  // anúncios antigos sem format → 'banner'
  const format: 'banner' | 'interstitial' | 'native' =
    ad?.format === 'interstitial' || ad?.format === 'native' ? ad.format : 'banner'

  // criativo efectivo conforme a variante (A = linha, B = variants[0])
  const creative: Ad = React.useMemo(() => {
    if (!ad) return ad as unknown as Ad
    const vb = (ad.variants || [])[0]
    if (variant === 1 && vb && vb.content) return { ...ad, content: vb.content, link_url: vb.link_url ?? ad.link_url }
    return ad
  }, [ad, variant])

  useEffect(() => {
    // v2.60: VIP não busca anúncios (o guard de render abaixo esconde tudo)
    if (isVip) return
    let alive = true
    api.data<Ad[]>({ op: 'select', table: 'ads', filters: [{ op: 'eq', col: 'placement', val: placement }], limit: 20 })
      .then((r) => {
        if (!alive) return
        const live = ((r.data as unknown as Ad[]) || []).filter(isLive)
        // v2.61 (Lote P-2): rotação ponderada — priority maior aparece mais vezes;
        // entre iguais, sorteio uniforme (estilo AdSense, roda a cada carregamento)
        const weights = live.map((a) => Math.max(0, Number(a.priority) || 0) + 1)
        const total = weights.reduce((s, w) => s + w, 0)
        let pick: Ad | null = null
        if (total > 0) {
          let rnd = Math.random() * total
          for (let i = 0; i < live.length; i++) { rnd -= weights[i]; if (rnd < 0) { pick = live[i]; break } }
        }
        const chosen = pick || live[live.length - 1] || null
        // v2.63 (R-3): teste A/B — com criativo B definido, divide 50/50
        const hasB = !!(chosen && (chosen.variants || [])[0]?.content)
        setVariant(hasB ? (Math.random() < 0.5 ? 0 : 1) : 0)
        setAd(chosen)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [placement, isVip])

  // impressão: banner/native contam ao montar; interstitial conta ao ABRIR
  useEffect(() => {
    if (!ad || isVip || format === 'interstitial') return
    const key = `${ad.id}:${variant}`
    if (shownFor.current === key) return
    shownFor.current = key
    trackAd('ad_impression', ad.id, variant)
  }, [ad, format, isVip, variant])

  // v2.60: interstitial — no máximo 1× por sessão por local; abre após ~2.5 s
  useEffect(() => {
    if (!ad || isVip || format !== 'interstitial') return
    const key = `ad_interstitial_seen_${placement}`
    try { if (sessionStorage.getItem(key)) return } catch { /* storage indisponível */ }
    const timer = setTimeout(() => {
      try { sessionStorage.setItem(key, '1') } catch { /* ignora */ }
      setInterOpen(true)
      trackAd('ad_impression', ad.id, variant)
    }, 2500)
    return () => clearTimeout(timer)
  }, [ad, format, placement, isVip, variant])

  if (!ad || isVip) return null
  const slotId = testid || `ad-${placement}`
  const report = <AdReportLink onReport={() => setRepOpen(true)} />
  const repDlg = <AdReportDialog adId={ad.id} open={repOpen} onClose={() => setRepOpen(false)} />
  // v2.63 (R-3): renderiza o criativo da variante sorteada (A/B)
  const body = <AdBody ad={creative} />

  // ── INTERSTITIAL: overlay de ecrã inteiro (fecha no X ou no fundo) ──
  if (format === 'interstitial') {
    if (!interOpen) return null
    return (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        data-testid="ad-interstitial" data-ad-name={ad.name} role="dialog" aria-modal="true"
        onClick={() => setInterOpen(false)}
      >
        {repDlg}
        <div
          className="relative w-full max-w-lg rounded-2xl border bg-card shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute top-2 left-2 z-10"><AdChip /></div>
          <button
            type="button" data-testid="ad-interstitial-close" aria-label={t('ads.close')} title={t('ads.close')}
            onClick={() => setInterOpen(false)}
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/45 text-white/90 hover:bg-black/70 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="p-5 pt-9" onClick={() => trackAd('ad_click', ad.id, variant)}>
            {body}
          </div>
          <div className="px-4 pb-3 flex justify-end">{report}</div>
        </div>
      </div>
    )
  }

  // ── NATIVO: cartão in-feed, com o estilo dos cartões à volta ──
  if (format === 'native') {
    return (
      // v2.62: my-5 por fora — não colar às secções vizinhas
      <div className={cn('relative my-5', className)} data-testid={slotId}>
        {repDlg}
        <div
          data-testid="ad-slot-native" data-ad-name={ad.name}
          className="ad-slot relative rounded-2xl border bg-card p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => {
            trackAd('ad_click', ad.id, variant)
            // kinds sem <a> no corpo (vídeo/js) navegam aqui; os restantes já
            // navegam pela âncora do AdBody · v2.63: InAppBrowser na app nativa
            if (creative.link_url && (creative.kind === 'video' || creative.kind === 'js')) openAdLink(creative.link_url)
          }}
        >
          {label && <div className="mb-2"><AdChip /></div>}
          {body}
          <div className="flex items-center justify-between gap-2 mt-2">
            {ad.link_url
              ? <p className="text-[10px] uppercase tracking-wide text-muted-foreground select-none">{t('ads.sponsored')}</p>
              : <span />}
            {report}
          </div>
        </div>
      </div>
    )
  }

  // ── BANNER (padrão): faixa horizontal ──
  return (
    // v2.62: my-5 por fora — não colar às secções vizinhas
    <div className={cn('relative my-5', className)} data-testid={slotId}>
      {repDlg}
      <div
        data-testid="ad-slot-banner" data-ad-name={ad.name}
        className="ad-slot relative flex min-h-[90px] items-center justify-center overflow-hidden rounded-2xl border bg-card p-3 sm:p-4"
      >
        {label && <div className="absolute top-1.5 right-2 z-10"><AdChip /></div>}
        <div className="w-full" onClick={() => trackAd('ad_click', ad.id, variant)}>
          {body}
        </div>
        <div className="absolute bottom-1.5 right-2 z-10">{report}</div>
      </div>
    </div>
  )
}

// v2.61 (Lote P-3): pré-visualização estática em contexto real — usada no
// editor do parceiro e do admin antes de submeter (sem tracking, sem fetch).
export function AdPreview({ kind, content, format = 'banner', link_url, name }: {
  kind: Ad['kind']; content: string; format?: AdFormat; link_url?: string | null; name?: string
}) {
  const { t } = useI18n()
  if (!content) return <p className="text-xs text-muted-foreground text-center py-6">—</p>
  // JS NÃO executa na pré-visualização (segurança) — mostra o código
  if (kind === 'js') {
    return (
      <div className="rounded-xl border bg-card p-3" data-testid="ad-preview-js">
        <div className="mb-1.5"><AdChip /></div>
        <pre className="text-[10px] font-mono max-h-40 overflow-y-auto whitespace-pre-wrap text-muted-foreground">{content.slice(0, 600)}</pre>
      </div>
    )
  }
  const previewAd: Ad = {
    id: 'preview', name: name || t('ads.preview'), placement: 'preview',
    kind, content, link_url: link_url || null, is_active: true,
    priority: 0, impressions: 0, clicks: 0,
  }
  if (format === 'interstitial') {
    return (
      <div className="relative rounded-xl bg-black/60 p-4" data-testid="ad-preview-interstitial">
        <div className="relative mx-auto max-w-xs rounded-xl border bg-card shadow-lg overflow-hidden">
          <div className="absolute top-1.5 left-1.5 z-10"><AdChip /></div>
          <span className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-black/45 text-white/80 flex items-center justify-center text-[10px]"><X className="w-3 h-3" /></span>
          <div className="p-3 pt-8 pointer-events-none"><AdBody ad={previewAd} /></div>
        </div>
      </div>
    )
  }
  if (format === 'native') {
    return (
      <div className="rounded-xl border bg-card p-3 shadow-sm" data-testid="ad-preview-native">
        <div className="mb-1.5"><AdChip /></div>
        <div className="pointer-events-none"><AdBody ad={previewAd} /></div>
      </div>
    )
  }
  return (
    // v2.62: preview espelha o adaptativo — padding interno igual ao real
    <div className="flex min-h-[70px] items-center justify-center overflow-hidden rounded-xl border bg-card relative p-3 sm:p-4" data-testid="ad-preview-banner">
      <div className="absolute top-1.5 right-1.5 z-10"><AdChip /></div>
      <div className="w-full pointer-events-none"><AdBody ad={previewAd} /></div>
    </div>
  )
}
