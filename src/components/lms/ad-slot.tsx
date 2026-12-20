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
// v2.64 (Lote S): segmentação por idioma/país (target_langs/target_countries
// via /api/geo) · limite de frequência da intersticial (N/dia por utilizador) ·
// A/B MULTI (3+ criativos com pesos e vencedor declarado).
// v2.65 (Lote T): segmentação por dispositivo (target_device: app nativa vs
// navegador) · limite diário TAMBÉM em banner/nativo · matchesTargeting
// exportado para a pré-visualização segmentada do editor.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X, Flag } from 'lucide-react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { adPacingDue, adPacingConsume } from '@/lib/ad-pacing'
import { hardenRichHtml } from '@/components/lms/shared' // v2.137: tabelas de anúncios HTML contidas (mesma regra das aulas)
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

// v2.108: trava de concorrência — quando há VÁRIAS colocações intersticiais na
// mesma página, só a primeira que chegar ao ritmo abre (as outras libertam).
let interstitialClaim: string | null = null

/** v2.63 (R-5): abre o link do anúncio — na app nativa usa o InAppBrowser
 *  do Cordova (browser do sistema); no navegador mantém window.open. */
export function openAdLink(url: string) {
  try {
    const cordova = (window as { cordova?: { InAppBrowser?: { open: (u: string, t: string, o?: string) => void } } }).cordova
    if (cordova?.InAppBrowser?.open) { cordova.InAppBrowser.open(url, '_system'); return }
  } catch { /* fora da app nativa */ }
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** Renderiza o conteúdo do anúncio conforme o tipo.
 *  v2.113 (regra: «melhore a renderização e responsividade de anúncios
 *  (principalmente de JavaScript ou GIF, videos e imagens)») — TODO o
 *  conteúdo fica dentro de contentores responsivos: imagens/GIF escalam
 *  (w-full, altura automática, teto de altura, object-contain), vídeo idem,
 *  JS e HTML vivem em hosts com max-width !important contra larguras fixas
 *  (ver .carsai-ad-host/.carsai-ad-html em globals.css). */
function AdBody({ ad }: { ad: Ad }) {
  if (ad.kind === 'image') {
    const src = ad.content.startsWith('data:') ? ad.content : `data:image/png;base64,${ad.content}`
    // v2.113: w-full + max-h + object-contain — GIF/JPG/PNG de QUALQUER tamanho
    // escalam para a largura do slot sem estourar a altura nem distorcer
    const img = <img src={src} alt={ad.name} loading="lazy" className="w-full h-auto max-h-[420px] object-contain rounded-lg" />
    return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="block w-full">{img}</a> : img
  }
  if (ad.kind === 'video') {
    const src = ad.content.startsWith('data:') ? ad.content : `data:video/mp4;base64,${ad.content}`
    // v2.113: altura proporcional com teto — vídeos altos não empurram o layout
    return <video src={src} controls playsInline preload="metadata" className="w-full h-auto max-h-[70vh] rounded-lg" />
  }
  if (ad.kind === 'text') {
    // v2.30: texto criado no Quill (HTML rico) — renderiza formatado; texto
    // simples legado mantém o comportamento anterior
    if (/<(p|div|span|br|h[1-6]|ul|ol|li|strong|em|b|i|u|a|img|blockquote|section)[\s>/]/i.test(ad.content)) {
      // v2.137: hardenRichHtml — tabelas embrulhadas com profundidade segura
      // (mesma regra das aulas); classe rich-html herda as contenções
      const rich = <div className="rich-html rich-content text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: hardenRichHtml(ad.content) }} />
      return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="hover:underline block">{rich}</a> : rich
    }
    const body = <p className="text-sm leading-relaxed whitespace-pre-wrap">{ad.content}</p>
    return ad.link_url ? <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="hover:underline block">{body}</a> : body
  }
  if (ad.kind === 'js') {
    return (
      // v2.113: host RESPONSIVO — o que o script injectar (iframe, img, div
      // com largura fixa) fica preso ao slot (carsai-ad-host em globals.css)
      <div data-ad-js={ad.id} className="carsai-ad-host w-full min-h-[60px] flex items-center justify-center overflow-hidden">
        <AdScript code={ad.content} id={ad.id} />
      </div>
    )
  }
  // html — sanitizado (sem <script>; use o tipo JS para scripts)
  // v2.113: host responsivo (carsai-ad-html em globals.css)
  const clean = ad.content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/ on\w+="[^"]*"/gi, '')
  const body = <div className="carsai-ad-html w-full" dangerouslySetInnerHTML={{ __html: clean }} />
  return ad.link_url ? (
    <a href={ad.link_url} target="_blank" rel="noreferrer noopener" className="block">{body}</a>
  ) : body
}

/** Injecta JS de anúncio de forma controlada (conteúdo criado apenas pelo admin).
 *  v2.113: o host do script é um bloco w-full — o conteúdo injectado fica
 *  limitado pelas regras .carsai-ad-host (max-width 100% !important). */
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
  return <div ref={ref} className="carsai-ad-host w-full flex items-center justify-center overflow-hidden" />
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

/** v2.64 (S-1): correspondência de segmentação — listas separadas por vírgula
 *  ('pt,en' / 'MZ,PT'); VAZIO = sem restrição (serve a todos). Idioma: código
 *  da interface, comparado também pela base ('pt' cobre 'pt-BR'); país: ISO 2
 *  letras, case-insensitive — país desconhecido só vê anúncios SEM filtro.
 *  v2.65 (T-1): device ('native' | 'web') vs target_device ('' = todos) —
 *  EXPORTADO para a pré-visualização segmentada do editor (T-3). */
export function matchesTargeting(ad: Ad, lang: string, country: string, device: 'native' | 'web' = 'web', category = ''): boolean {
  const langs = String(ad.target_langs || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (langs.length > 0) {
    const loc = (lang || '').toLowerCase()
    const base = loc.split('-')[0]
    if (!loc || !langs.some((l) => l === loc || l === base || l.split('-')[0] === base)) return false
  }
  const cts = String(ad.target_countries || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
  if (cts.length > 0 && (!country || !cts.includes(country.toUpperCase()))) return false
  const dev = String((ad as { target_device?: string | null }).target_device || '').trim().toLowerCase()
  if (dev === 'native' || dev === 'web') { if (dev !== device) return false }
  // v2.66 (U-3): categorias — nomes separados por vírgula, case-insensitive;
  // página SEM categoria não serve anúncio com filtro de categoria
  const cats = String((ad as { target_categories?: string | null }).target_categories || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (cats.length > 0 && (!category || !cats.includes(category.trim().toLowerCase()))) return false
  return true
}

/** v2.65 (T-1): plataforma actual — app nativa (Cordova) vs navegador. */
export function currentDevice(): 'native' | 'web' {
  try { if (typeof window !== 'undefined' && (window as { cordova?: unknown }).cordova) return 'native' } catch { /* ignora */ }
  return 'web'
}

/** v2.65 (T-3): simulação de segmentação para a pré-visualização segmentada
 *  do editor — espelha matchesTargeting mas aceita '*' numa dimensão para a
 *  SALTAR (idioma/dispositivo "qualquer"); país vazio = desconhecido (só vê
 *  anúncios sem filtro de país), tal como no AdSlot real. */
export function matchesSim(
  ad: { target_langs?: string | null; target_countries?: string | null; target_device?: string | null; target_categories?: string | null },
  lang: string, country: string, device: string, category = '*',
): boolean {
  const langs = String(ad.target_langs || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (langs.length > 0 && lang !== '*') {
    const loc = (lang || '').toLowerCase()
    const base = loc.split('-')[0]
    if (!loc || !langs.some((l) => l === loc || l === base || l.split('-')[0] === base)) return false
  }
  const cts = String(ad.target_countries || '').split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
  if (cts.length > 0 && !cts.includes(country.trim().toUpperCase())) return false
  const dev = String(ad.target_device || '').trim().toLowerCase()
  if ((dev === 'native' || dev === 'web') && device !== '*' && dev !== device) return false
  // v2.66 (U-3): categoria — '*' salta a dimensão; '' = página sem categoria
  const cats = String(ad.target_categories || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
  if (cats.length > 0 && category !== '*' && (!category || !cats.includes(category.trim().toLowerCase()))) return false
  return true
}

/** v2.65 (T-3): idiomas da interface para a simulação (os 8 da plataforma). */
export const SIM_LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh'] as const

/** v2.65 (T-4): limite diário TAMBÉM em banner/nativo — contagem por
 *  anúncio+dia no dispositivo (estilo AdSense); 0 = sem limite. A intersticial
 *  mantém o seu próprio gating de sessão/dia (v2.64 S-2). */
function capKey(ad: Ad): string | null {
  const fmt = ad.format === 'interstitial' || ad.format === 'native' ? ad.format : 'banner'
  if (fmt === 'interstitial') return null // intersticial tem gating próprio
  const cap = Math.max(0, Math.round(Number(ad.frequency_cap ?? 0)))
  if (cap === 0) return null
  return `ad_fmt_${ad.id}_${new Date().toISOString().slice(0, 10)}`
}

function underDailyCap(ad: Ad): boolean {
  const k = capKey(ad)
  if (!k) return true
  try { return Number(localStorage.getItem(k) || 0) < Math.max(0, Math.round(Number(ad.frequency_cap ?? 0))) } catch { return true }
}

function countDailyCap(ad: Ad) {
  const k = capKey(ad)
  if (!k) return
  try { localStorage.setItem(k, String(Number(localStorage.getItem(k) || 0) + 1)) } catch { /* ignora */ }
}

/** v2.64 (S-4): escolha da variante do criativo — vencedor declarado serve
 *  sempre (0 = A, 1 = B, …); caso contrário, sorteio PONDERADO entre A
 *  (peso ab_weight) e as variantes com conteúdo (peso de cada item; sem
 *  peso = 1 → distribuição uniforme, compatível com o 50/50 antigo). */
function pickVariant(chosen: Ad): number {
  const vs = chosen.variants || []
  const winner = chosen.winner_variant === null || chosen.winner_variant === undefined ? null : Number(chosen.winner_variant)
  if (winner !== null && Number.isInteger(winner) && winner >= 0 && winner <= vs.length
    && (winner === 0 || !!vs[winner - 1]?.content)) return winner
  const pool: { idx: number; weight: number }[] = [{ idx: 0, weight: Math.max(1, Math.round(Number(chosen.ab_weight) || 1)) }]
  vs.forEach((v, i) => { if (v && v.content) pool.push({ idx: i + 1, weight: Math.max(1, Math.round(Number(v.weight) || 1)) }) })
  if (pool.length === 1) return 0
  const total = pool.reduce((s, p) => s + p.weight, 0)
  let rnd = Math.random() * total
  for (const p of pool) { rnd -= p.weight; if (rnd < 0) return p.idx }
  return 0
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
      {/* v2.84: z-[70] — o diálogo de denúncia aberto a partir da INTERSTICIAL
          (z-[60]) ficava ATRÁS dela (overlay/content a z-50): o utilizador
          carregava em «Reportar» e NADA parecia acontecer. */}
      <DialogContent className="max-w-sm z-[70]" overlayClassName="z-[70]" data-testid="ad-report-dialog">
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

export function AdSlot({ placement, className, label = true, testid, category = '' }: {
  placement: string; className?: string; label?: boolean; testid?: string; category?: string
}) {
  const { t, lang } = useI18n()
  // v2.108: profile (sessão iniciada?) entra no pacing — visitante 10 páginas,
  // sessão iniciada 15 (regra: «em cada 10 - 15 cliques/páginas»)
  const { cosmetics, profile } = useApp()
  // v2.60: VIP nunca vê anúncios — para qualquer local e qualquer formato
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false
  // v2.134 (regra): admin também nunca vê anúncios internos nem de redes externas
  const isAdmin = profile?.role === 'admin'
  const [ad, setAd] = useState<Ad | null>(null)
  const [interOpen, setInterOpen] = useState(false)
  const [repOpen, setRepOpen] = useState(false)
  // v2.68 (W-1): contagem decrescente da intersticial — o botão de fechar (e o
  // fecho pelo fundo) só funcionam quando chega a 0 (duração configurável por
  // anúncio: ads.close_after, predefinição 10 s; ver mapa closeTotal abaixo)
  const [closeIn, setCloseIn] = useState(0)
  const shownFor = useRef<string | null>(null)
  // v2.63 (R-3): variante A/B escolhida — 0 = criativo A, 1 = B, … (v2.64: multi)
  const [variant, setVariant] = useState(0)
  // v2.64 (S-1): país do visitante via /api/geo (cache por sessão) — os
  // anúncios só são buscados DEPOIS da tentativa de geo (para o filtro de
  // país valer à primeira; sem header de geo o país fica '' = sem filtro)
  const [country, setCountry] = useState('')
  const [geoReady, setGeoReady] = useState(false)
  useEffect(() => {
    let alive = true
    // leitura síncrona do storage adiada para microtask (react-hooks/set-state-in-effect)
    Promise.resolve().then(() => {
      if (!alive) return
      try {
        const c = sessionStorage.getItem('carsai_geo_country')
        if (c !== null) { setCountry(c); setGeoReady(true); return }
      } catch { /* storage indisponível */ }
      fetch('/api/geo').then((r) => r.json()).then((j) => {
        if (!alive) return
        const c = String((j as { country?: string }).country || '').toUpperCase().slice(0, 2)
        try { sessionStorage.setItem('carsai_geo_country', c) } catch { /* ignora */ }
        setCountry(c)
      }).catch(() => { /* geo é best-effort */ }).finally(() => { if (alive) setGeoReady(true) })
    })
    return () => { alive = false }
  }, [])

  // anúncios antigos sem format → 'banner'
  const format: 'banner' | 'interstitial' | 'native' =
    ad?.format === 'interstitial' || ad?.format === 'native' ? ad.format : 'banner'

  // criativo efectivo conforme a variante (0 = A = linha; 1+ = variants[i-1])
  const creative: Ad = React.useMemo(() => {
    if (!ad) return ad as unknown as Ad
    const vb = variant > 0 ? (ad.variants || [])[variant - 1] : null
    if (vb && vb.content) return { ...ad, content: vb.content, link_url: vb.link_url ?? ad.link_url }
    return ad
  }, [ad, variant])

  useEffect(() => {
    // v2.60: VIP não busca anúncios (o guard de render abaixo esconde tudo)
    // v2.64 (S-1): espera o geo (país) para o filtro de segmentação valer à
    // primeira; um anúncio segmentado por idioma/país não desperdiça impressão
    // v2.134: admin também não busca
    if (isVip || isAdmin || !geoReady) return
    let alive = true
    api.data<Ad[]>({ op: 'select', table: 'ads', filters: [{ op: 'eq', col: 'placement', val: placement }], limit: 20 })
      .then((r) => {
        if (!alive) return
        const live = ((r.data as unknown as Ad[]) || [])
          .filter(isLive)
          .filter((a) => matchesTargeting(a, lang, country, currentDevice(), category)) // v2.64 (S-1) + v2.65 (T-1) + v2.66 (U-3)
          .filter(underDailyCap) // v2.65 (T-4): cap diário também em banner/nativo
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
        // v2.64 (S-4): A/B MULTI — vencedor declarado serve sempre; caso
        // contrário, sorteio ponderado entre A (ab_weight) e variantes (peso)
        setVariant(chosen ? pickVariant(chosen) : 0)
        setAd(chosen)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [placement, isVip, isAdmin, geoReady, country, lang, category])

  // impressão: banner/native contam ao montar; interstitial conta ao ABRIR
  useEffect(() => {
    if (!ad || isVip || isAdmin || format === 'interstitial') return
    const key = `${ad.id}:${variant}`
    if (shownFor.current === key) return
    shownFor.current = key
    trackAd('ad_impression', ad.id, variant)
    countDailyCap(ad) // v2.65 (T-4): conta para o limite diário de banner/nativo
  }, [ad, format, isVip, isAdmin, variant])

  // v2.60: interstitial — no máximo 1× por sessão por local; abre após ~2.5 s
  // v2.64 (S-2): LIMITE DE FREQUÊNCIA — máximo frequency_cap por utilizador/dia
  // (contagem local por anúncio+dia) — "respiro" estilo AdSense.
  // v2.108 (regra: «anúncios interstitial devem aparecer em cada 10 (visitantes)
  // - 15 (não-visitantes) cliques/páginas»): a GATE principal passou a ser o
  // PACING GLOBAL por páginas navegadas (src/lib/ad-pacing.ts). O cap diário
  // por anúncio mantém-se SÓ quando o admin definiu frequency_cap > 0 (o
  // default 3 deixou de existir — bloqueava o ritmo pedido); o «1× por sessão
  // por local» foi substituído pelo pacing + trava de concorrência entre
  // colocações na mesma página.
  useEffect(() => {
    if (!ad || isVip || isAdmin || format !== 'interstitial') return
    const cap = Math.max(0, Math.round(Number(ad.frequency_cap ?? 0)))
    const dayKey = cap > 0 ? `ad_intst_${ad.id}_${new Date().toISOString().slice(0, 10)}` : ''
    if (dayKey) {
      try { if (Number(localStorage.getItem(dayKey) || 0) >= cap) return } catch { /* storage indisponível */ }
    }
    const logged = !!profile
    if (!adPacingDue(logged)) return
    if (interstitialClaim && interstitialClaim !== placement) return // outra colocação abre
    interstitialClaim = placement
    const timer = setTimeout(() => {
      if (interstitialClaim === placement) interstitialClaim = null
      try {
        if (dayKey) localStorage.setItem(dayKey, String(Number(localStorage.getItem(dayKey) || 0) + 1))
      } catch { /* ignora */ }
      adPacingConsume() // reinicia a contagem de páginas
      setInterOpen(true)
      // v2.68 (W-1): arranca a contagem até o fecho (clamp 0–60 s)
      const ca = Math.max(0, Math.min(60, Math.round(Number(ad.close_after ?? 10))))
      setCloseIn(ca)
      trackAd('ad_impression', ad.id, variant)
    }, 2500)
    return () => { clearTimeout(timer); if (interstitialClaim === placement) interstitialClaim = null }
  }, [ad, format, placement, isVip, isAdmin, variant, profile])

  // v2.68 (W-1): tique-taque 1×/s enquanto a intersticial estiver aberta e
  // houver contagem — ao chegar a 0 o fecho fica disponível
  useEffect(() => {
    if (!interOpen || closeIn <= 0) return
    const iv = setInterval(() => setCloseIn((n) => (n <= 1 ? 0 : n - 1)), 1000)
    return () => clearInterval(iv)
  }, [interOpen, closeIn])

  if (!ad || isVip || isAdmin) return null
  const slotId = testid || `ad-${placement}`
  const report = <AdReportLink onReport={() => setRepOpen(true)} />
  const repDlg = <AdReportDialog adId={ad.id} open={repOpen} onClose={() => setRepOpen(false)} />
  // v2.63 (R-3): renderiza o criativo da variante sorteada (A/B)
  const body = <AdBody ad={creative} />

  // ── INTERSTITIAL: overlay de ecrã inteiro ──
  // v2.108 (regra: «quando a contagem termina e permite fechar, ela fecha
  // clicando em qualquer lugar, até fora do anúncio»): o fecho pelo FUNDO foi
  // REMOVIDO — só o botão ✕ fecha. Cliques dentro do cartão (e do diálogo de
  // denúncia, que é um portal) nunca fecham.
  if (format === 'interstitial') {
    if (!interOpen) return null
    const canClose = closeIn <= 0
    return (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        data-testid="ad-interstitial" data-ad-name={ad.name} role="dialog" aria-modal="true"
      >
        {repDlg}
        <div
          className="relative w-full max-w-lg rounded-2xl border bg-card shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute top-2 left-2 z-10"><AdChip /></div>
          {canClose ? (
            <button
              type="button" data-testid="ad-interstitial-close" aria-label={t('ads.close')} title={t('ads.close')}
              onClick={() => setInterOpen(false)}
              className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-black/45 text-white/90 hover:bg-black/70 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <span
              data-testid="ad-interstitial-countdown" aria-live="polite"
              className="absolute top-2 right-2 z-10 h-8 px-3 rounded-full bg-black/45 text-white/90 text-xs font-semibold flex items-center justify-center tabular-nums"
            >
              {t('ads.closeIn').replace('{n}', String(closeIn))}
            </span>
          )}
          <div className="p-5 pt-9 max-h-[68vh] overflow-y-auto" onClick={() => trackAd('ad_click', ad.id, variant)}>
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
          role="button" tabIndex={0} aria-label={ad.name || t('ads.sponsored')}
          onClick={() => {
            trackAd('ad_click', ad.id, variant)
            // kinds sem <a> no corpo (vídeo/js) navegam aqui; os restantes já
            // navegam pela âncora do AdBody · v2.63: InAppBrowser na app nativa
            if (creative.link_url && (creative.kind === 'video' || creative.kind === 'js')) openAdLink(creative.link_url)
          }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}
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
        <div className="w-full" role="button" tabIndex={0} aria-label={ad.name || t('ads.sponsored')}
          onClick={() => trackAd('ad_click', ad.id, variant)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }}>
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
