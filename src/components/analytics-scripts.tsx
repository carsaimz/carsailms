'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai Academy — v2.44: scripts de terceiros definidos pelo admin
// (Google Analytics / Google Tag, Firebase, Facebook Pixel, etc.)
// SEM editar o HTML directamente.
// PT: O admin cola o snippet em Admin → Configurações → "Analytics &
//     integrações" (site_settings.custom_head_html). Este componente lê o
//     valor da loja global (carregada de /api/settings) e INJECTA-O no <head>
//     em runtime — criar elementos <script> reais (innerHTML não executa
//     scripts). Vantagem: o snippet fica activo em TODAS as páginas (incluindo
//     /b, /c, /t e o bundle da app nativa) sem reescrita do HTML e sem redeploy.
// EN: v2.44: third-party scripts defined by the admin (GA / Google Tag,
//     Firebase, etc.) WITHOUT editing HTML directly. Reads the value from the
//     global store (loaded from /api/settings) and INJECTS it into <head> at
//     runtime — real <script> elements are created (innerHTML does not execute
//     scripts).
// v2.137: MESMA REGRA DE AUDIÊNCIA das redes de monetização (AdsNetworkScripts).
//     Antes injectava para TODOS incondicionalmente — snippets de anúncios
//     colados aqui (ex.: Monetag, antes de existir a aba Monetização) apareciam
//     mesmo a premium (VIP) e a admin. Agora: espera sessão + cosméticos;
//     admin e VIP (vip_until no futuro) NUNCA recebem estes scripts.
//     As tags meta/link de verificação continuam a sair no SERVIDOR (layout) —
//     os crawlers não executam JS e continuam a vê-las.
// ═══════════════════════════════════════════════════════════════
import { useEffect } from 'react'
import { useApp } from '@/store/app'
import { injectHtml } from '@/lib/inject-head'
import { adsAudienceAllowed } from '@/components/ads-network-scripts'

export default function AnalyticsScripts() {
  const { profile, cosmetics, settings, sessionLoaded, settingsLoaded } = useApp()

  useEffect(() => {
    // v2.137: mesma regra de audiência das redes de monetização (partilhada)
    if (!adsAudienceAllowed({ profile, cosmetics, sessionLoaded, settingsLoaded })) return
    const html = typeof settings.custom_head_html === 'string' ? settings.custom_head_html : ''
    if (html.trim()) injectHtml(html) // dedupe interno: nunca corre 2× na mesma carga
  }, [profile, cosmetics, settings, sessionLoaded, settingsLoaded])

  return null
}
