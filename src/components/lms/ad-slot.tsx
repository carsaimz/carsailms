// Carsai LMS — v2.60: Slot de anúncio estilo AdSense (admin cria em /admin/ads;
// parceiros gerem os seus em /partner/ads com planos e moderação).
// Formatos: banner (faixa horizontal, padrão) · native (cartão in-feed) ·
// interstitial (overlay de ecrã inteiro, no máximo 1× por sessão por local).
// Tipos de conteúdo: HTML, JS, texto, imagem e vídeo (binários em base64).
// VIP nunca vê anúncios — nem sequer os busca (zero pedidos, zero espaços).
// Sem anúncio activo para o placement, não renderiza nada (zero espaços vazios).
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'
import type { Ad } from '@/lib/types'

function isLive(ad: Ad): boolean {
  if (!ad.is_active) return false
  const now = Date.now()
  if (ad.starts_at && new Date(ad.starts_at).getTime() > now) return false
  if (ad.ends_at && new Date(ad.ends_at).getTime() < now) return false
  return true
}

/** v2.60: tracking de anúncios — +1 no servidor (sessão opcional; anónimos contam) */
function trackAd(kind: 'ad_impression' | 'ad_click', adId: string) {
  api.data({ op: kind as unknown as 'select', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }] })
    .catch(() => {})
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

export function AdSlot({ placement, className, label = true, testid }: {
  placement: string; className?: string; label?: boolean; testid?: string
}) {
  const { t } = useI18n()
  const { cosmetics } = useApp()
  // v2.60: VIP nunca vê anúncios — para qualquer local e qualquer formato
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false
  const [ad, setAd] = useState<Ad | null>(null)
  const [interOpen, setInterOpen] = useState(false)
  const shownFor = useRef<string | null>(null)

  // anúncios antigos sem format → 'banner'
  const format: 'banner' | 'interstitial' | 'native' =
    ad?.format === 'interstitial' || ad?.format === 'native' ? ad.format : 'banner'

  useEffect(() => {
    // v2.60: VIP não busca anúncios (o guard de render abaixo esconde tudo)
    if (isVip) return
    let alive = true
    api.data<Ad[]>({ op: 'select', table: 'ads', filters: [{ op: 'eq', col: 'placement', val: placement }], limit: 20 })
      .then((r) => {
        if (!alive) return
        const live = ((r.data as unknown as Ad[]) || []).filter(isLive).sort((a, b) => (b.priority || 0) - (a.priority || 0))
        setAd(live[0] || null)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [placement, isVip])

  // impressão: banner/native contam ao montar; interstitial conta ao ABRIR
  useEffect(() => {
    if (!ad || isVip || format === 'interstitial') return
    if (shownFor.current === ad.id) return
    shownFor.current = ad.id
    trackAd('ad_impression', ad.id)
  }, [ad, format, isVip])

  // v2.60: interstitial — no máximo 1× por sessão por local; abre após ~2.5 s
  useEffect(() => {
    if (!ad || isVip || format !== 'interstitial') return
    const key = `ad_interstitial_seen_${placement}`
    try { if (sessionStorage.getItem(key)) return } catch { /* storage indisponível */ }
    const timer = setTimeout(() => {
      try { sessionStorage.setItem(key, '1') } catch { /* ignora */ }
      setInterOpen(true)
      trackAd('ad_impression', ad.id)
    }, 2500)
    return () => clearTimeout(timer)
  }, [ad, format, placement, isVip])

  if (!ad || isVip) return null
  const slotId = testid || `ad-${placement}`

  // ── INTERSTITIAL: overlay de ecrã inteiro (fecha no X ou no fundo) ──
  if (format === 'interstitial') {
    if (!interOpen) return null
    return (
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        data-testid="ad-interstitial" data-ad-name={ad.name} role="dialog" aria-modal="true"
        onClick={() => setInterOpen(false)}
      >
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
          <div className="p-5 pt-9" onClick={() => trackAd('ad_click', ad.id)}>
            <AdBody ad={ad} />
          </div>
        </div>
      </div>
    )
  }

  // ── NATIVO: cartão in-feed, com o estilo dos cartões à volta ──
  if (format === 'native') {
    return (
      <div className={cn('relative', className)} data-testid={slotId}>
        <div
          data-testid="ad-slot-native" data-ad-name={ad.name}
          className="ad-slot relative rounded-2xl border bg-card p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => {
            trackAd('ad_click', ad.id)
            // kinds sem <a> no corpo (vídeo/js) navegam aqui; os restantes já
            // navegam pela âncora do AdBody
            if (ad.link_url && (ad.kind === 'video' || ad.kind === 'js')) window.open(ad.link_url, '_blank', 'noopener,noreferrer')
          }}
        >
          {label && <div className="mb-2"><AdChip /></div>}
          <AdBody ad={ad} />
          {ad.link_url && <p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground select-none">{t('ads.sponsored')}</p>}
        </div>
      </div>
    )
  }

  // ── BANNER (padrão): faixa horizontal ──
  return (
    <div className={cn('relative', className)} data-testid={slotId}>
      <div
        data-testid="ad-slot-banner" data-ad-name={ad.name}
        className="ad-slot relative flex min-h-[90px] items-center justify-center overflow-hidden rounded-2xl border bg-card"
      >
        {label && <div className="absolute top-1.5 right-2 z-10"><AdChip /></div>}
        <div className="w-full" onClick={() => trackAd('ad_click', ad.id)}>
          <AdBody ad={ad} />
        </div>
      </div>
    </div>
  )
}
