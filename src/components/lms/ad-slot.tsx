// Carsai LMS — v2.18: Slot de anúncio (admin cria em /admin/ads)
// Suporta HTML, JS, texto, imagem e vídeo (binários em base64). Sem anúncio
// activo para o placement, não renderiza nada (zero espaços vazios).
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { Ad } from '@/lib/types'

function isLive(ad: Ad): boolean {
  if (!ad.is_active) return false
  const now = Date.now()
  if (ad.starts_at && new Date(ad.starts_at).getTime() > now) return false
  if (ad.ends_at && new Date(ad.ends_at).getTime() < now) return false
  return true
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

export function AdSlot({ placement, className, label = true }: { placement: string; className?: string; label?: boolean }) {
  const { t } = useI18n()
  const [ad, setAd] = useState<Ad | null>(null)

  useEffect(() => {
    let alive = true
    api.data<Ad[]>({ op: 'select', table: 'ads', filters: [{ op: 'eq', col: 'placement', val: placement }], limit: 20 })
      .then((r) => {
        if (!alive) return
        const live = ((r.data as unknown as Ad[]) || []).filter(isLive).sort((a, b) => (b.priority || 0) - (a.priority || 0))
        setAd(live[0] || null)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [placement])

  if (!ad) return null
  return (
    <div className={cn('ad-slot relative overflow-hidden rounded-2xl border bg-card', className)} data-testid={`ad-${placement}`} data-ad-name={ad.name}>
      {label && <span className="absolute top-1.5 right-2 z-10 rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-white/80 select-none">{t('ads.label')}</span>}
      <AdBody ad={ad} />
    </div>
  )
}
