'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai LMS — v2.44: scripts de terceiros definidos pelo admin
// (Google Analytics / Google Tag, Firebase, Facebook Pixel, etc.)
// SEM editar o HTML directamente.
// PT: O admin cola o snippet em Admin → Configurações → "Analytics &
//     integrações" (site_settings.custom_head_html). Este componente carrega
//     o valor do endpoint público /api/settings e INJECTA-O no <head> em
//     runtime — criar elementos <script> reais (innerHTML não executa scripts).
//     Vantagem: o snippet fica activo em TODAS as páginas (incluindo /b, /c,
//     /t e o bundle da app nativa) sem reescrita do HTML e sem redeploy.
// EN: v2.44: third-party scripts defined by the admin (GA / Google Tag,
//     Firebase, etc.) WITHOUT editing HTML directly. The admin pastes the
//     snippet in Admin → Settings; this component loads it from the public
//     /api/settings endpoint and INJECTS it into <head> at runtime — real
//     <script> elements are created (innerHTML does not execute scripts).
// ═══════════════════════════════════════════════════════════════
import { useEffect } from 'react'

/** Injects nodes parsed from raw HTML into the document head (scripts execute). */
function injectHtml(html: string) {
  const doc = new DOMParser().parseFromString(`<head>${html}</head>`, 'text/html')
  const head = document.head
  for (const node of Array.from(doc.head.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) {
      if (node.textContent?.trim()) continue // texto solto não faz sentido no head
      continue
    }
    if (node.nodeName.toLowerCase() === 'script') {
      const old = node as HTMLScriptElement
      const s = document.createElement('script')
      for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value)
      s.text = old.text
      head.appendChild(s)
    } else {
      try { head.appendChild(document.importNode(node, true)) } catch { /* nó inválido — ignora */ }
    }
  }
}

export default function AnalyticsScripts() {
  useEffect(() => {
    let cancelled = false
    // busca leve e tolerante a falhas — nunca bloqueia nem quebra a app
    fetch('/api/settings', { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { settings?: Record<string, unknown> } | null) => {
        if (cancelled || !j?.settings) return
        const html = j.settings.custom_head_html
        if (typeof html === 'string' && html.trim()) injectHtml(html)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])
  return null
}
