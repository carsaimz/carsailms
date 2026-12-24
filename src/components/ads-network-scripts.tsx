'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai Academy — v2.134: scripts das REDES DE MONETIZAÇÃO (Monetag, AdSense,
// etc.) definidos pelo admin em Admin → Configurações → Monetização
// (site_settings.ads_networks_enabled + ads_network_head_html).
// v2.135: MAIS CAMPOS de integração, sempre com a mesma regra de audiência:
//  · ads_html_tags  — tags HTML extra; as <meta>/<link> já saem no SERVIDOR
//    (layout.tsx); aqui só entram os <script> desse snippet.
//  · ads_js_code    — script JS de anúncios (JS cru ou <script src>…).
//  · ads_integrations — integrações NOMEADAS (Unity Ads, LevelPlay, AppLovin…)
//    [{ id, name, enabled, code }] — o code de cada uma activa é executado.
// REGRA: anúncios de redes externas NUNCA aparecem a contas premium (VIP)
// nem a admin — a injecção espera pela sessão e pela loja de cosméticos
// (vip_until) antes de decidir. Visitantes e contas normais vêem.
// v2.137: dedupe central no inject-head (revalidação das settings re-disparava
// o efeito e o mesmo snippet corria 2×).
// ═══════════════════════════════════════════════════════════════
import { useEffect } from 'react'
import { useApp } from '@/store/app'
import { injectHtml, injectScriptCode } from '@/lib/inject-head'

/** JS cru (sem tags) → embrulha em <script>; snippet com tags → injecta tal e qual. */
function injectCode(raw: string): void {
  const code = String(raw || '').trim()
  if (!code) return
  if (/<script/i.test(code)) { injectHtml(code); return }
  injectScriptCode(code)
}

export default function AdsNetworkScripts() {
  const { profile, cosmetics, settings, sessionLoaded, settingsLoaded } = useApp()

  useEffect(() => {
    if (!settingsLoaded || !sessionLoaded) return // espera sessão + config (evita flash para admin/VIP)
    if (settings.ads_networks_enabled !== true) return
    if (profile?.role === 'admin') return // admin nunca vê
    if (profile && !cosmetics) return // sessão iniciada mas cosméticos ainda a carregar — espera (VIP check fiável)
    if (cosmetics?.vip_until && new Date(cosmetics.vip_until) > new Date()) return // premium/VIP nunca vê

    // v2.134: snippet principal da rede (Monetag/AdSense/…)
    injectHtml(String(settings.ads_network_head_html || ''))
    // v2.135: tags HTML extra (só os <script> — as meta/link já saíram no servidor)
    injectHtml(String(settings.ads_html_tags || ''))
    // v2.135: script JS dedicado de anúncios
    injectCode(String(settings.ads_js_code || ''))
    // v2.135: integrações nomeadas activas (Unity Ads, LevelPlay, AppLovin MAX…)
    const integrations = Array.isArray(settings.ads_integrations) ? settings.ads_integrations : []
    for (const it of integrations as { id?: unknown; enabled?: unknown; code?: unknown }[]) {
      if (!it || it.enabled === false) continue
      injectCode(String(it.code || ''))
    }
  }, [profile, cosmetics, settings, sessionLoaded, settingsLoaded])

  return null
}

// v2.137: regra de audiência partilhada com AnalyticsScripts — exportada para
// futuros pontos de injecção (mesma espera de sessão+cosméticos, nunca VIP/admin).
export function adsAudienceAllowed(s: {
  profile: { role?: string } | null
  cosmetics: { vip_until?: string | null } | null
  sessionLoaded: boolean
  settingsLoaded: boolean
}): boolean {
  if (!s.settingsLoaded || !s.sessionLoaded) return false
  if (s.profile?.role === 'admin') return false
  if (s.profile && !s.cosmetics) return false
  if (s.cosmetics?.vip_until && new Date(s.cosmetics.vip_until) > new Date()) return false
  return true
}
