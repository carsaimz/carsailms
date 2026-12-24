'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai Academy — v2.135: anúncio de REDE EXTERNA num PONTO ESPECÍFICO da página.
// O admin escolhe ONDE cada anúncio aparece (Admin → Configurações →
// Monetização → «Anúncios em pontos específicos», site_settings.ads_slots):
//   [{ id, placement, kind: 'html'|'js'|'iframe', enabled, code }]
// Em vez do padrão da rede (ex.: Monetag injeta em qualquer lugar), o anúncio
// só aparece nos pontos montados com <ExternalAdSlot placement="…"/> — nenhum
// outro lugar é mexido pela rede.
// REGRA (igual a AdsNetworkScripts): NUNCA a contas premium (VIP) nem a
// admin; sem configuração para o ponto, não renderiza NADA (zero espaço vazio).
// Tipos: html (snippet HTML/div) · js (script) · iframe (isolado, srcdoc).
// ═══════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from 'react'
import { useApp } from '@/store/app'
import { cn } from '@/lib/utils'

export type ExternalAdKind = 'html' | 'js' | 'iframe'
export interface ExternalAdSlotCfg { id: string; placement: string; kind?: ExternalAdKind; enabled?: boolean; code?: string }
export interface ParsedExternalSlot { id: string; placement: string; kind: ExternalAdKind; enabled: boolean; code: string }

/** Extrai a config de slots de site_settings com tolerância a dados antigos. */
export function parseExternalSlots(v: unknown): ParsedExternalSlot[] {
  if (!Array.isArray(v)) return []
  return (v as ExternalAdSlotCfg[])
    .filter((s) => s && typeof s === 'object' && typeof s.placement === 'string' && String(s.code || '').trim())
    .map((s): ParsedExternalSlot => ({
      id: String(s.id || s.placement),
      placement: s.placement,
      kind: (['html', 'js', 'iframe'].includes(String(s.kind)) ? s.kind : 'html') as ExternalAdKind,
      enabled: s.enabled !== false,
      code: String(s.code || ''),
    }))
}

/** Injecta código no contentor: scripts recriados à mão (innerHTML não executa). */
function fillContainer(el: HTMLElement, code: string, kind: ExternalAdKind): void {
  if (kind === 'iframe') {
    const f = document.createElement('iframe')
    f.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms')
    f.setAttribute('style', 'width:100%;border:0;display:block;min-height:90px')
    f.srcdoc = `<!doctype html><html><body style="margin:0">${code}</body></html>`
    el.appendChild(f)
    return
  }
  if (kind === 'js' || /<script/i.test(code)) {
    const doc = new DOMParser().parseFromString(`<body>${kind === 'js' ? `<script>${code}<\/script>` : code}</body>`, 'text/html')
    for (const node of Array.from(doc.body.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) continue
      if (node.nodeName.toLowerCase() === 'script') {
        const old = node as HTMLScriptElement
        const s = document.createElement('script')
        for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value)
        s.text = old.text
        el.appendChild(s)
      } else {
        try { el.appendChild(document.importNode(node, true)) } catch { /* nó inválido — ignora */ }
      }
    }
    return
  }
  el.innerHTML = code
}

export default function ExternalAdSlot({ placement, className }: { placement: string; className?: string }) {
  const { profile, cosmetics, settings, sessionLoaded, settingsLoaded } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  // null = ainda a decidir (espera sessão/config) · false = pode mostrar · true = bloqueado
  const [blocked, setBlocked] = useState<boolean | null>(null)
  const slot = parseExternalSlots(settings.ads_slots).find((s) => s.placement === placement && s.enabled)

  useEffect(() => {
    if (!settingsLoaded || !sessionLoaded) return
    if (settings.ads_networks_enabled !== true) { setBlocked(true); return }
    if (profile?.role === 'admin') { setBlocked(true); return }
    if (profile && !cosmetics) return // espera cosméticos (VIP check fiável)
    if (cosmetics?.vip_until && new Date(cosmetics.vip_until) > new Date()) { setBlocked(true); return }
    setBlocked(false)
  }, [profile, cosmetics, settings, sessionLoaded, settingsLoaded])

  useEffect(() => {
    if (blocked !== false || !slot || !ref.current || ref.current.dataset.rendered === '1') return
    ref.current.dataset.rendered = '1'
    fillContainer(ref.current, slot.code, slot.kind)
  }, [blocked, slot])

  if (blocked !== false || !slot) return null
  // v2.137: classe rich-html — o conteúdo html do anúncio herda as contenções
  // (tabelas/imagens/iframes nunca esticam a página, igual aos anúncios internos)
  return <div ref={ref} data-testid={`external-ad-${placement}`} className={cn('rich-html my-5 overflow-hidden', className)} />
}
