'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai LMS — v2.134: scripts das REDES DE MONETIZAÇÃO (Monetag, AdSense,
// etc.) definidos pelo admin em Admin → Configurações → Monetização
// (site_settings.ads_networks_enabled + ads_network_head_html).
// REGRA: anúncios de redes externas NUNCA aparecem a contas premium (VIP)
// nem a admin — a injecção espera pela sessão e pela loja de cosméticos
// (vip_until) antes de decidir. Visitantes e contas normais vêem.
// As <meta>/<link> de VERIFICAÇÃO entram à parte, no SERVIDOR (layout.tsx —
// crawlers de verificação não executam JavaScript); aqui só executam scripts.
// ═══════════════════════════════════════════════════════════════
import { useEffect } from 'react'
import { useApp } from '@/store/app'
import { injectHtml } from '@/lib/inject-head'

export default function AdsNetworkScripts() {
  const { profile, cosmetics, settings, sessionLoaded, settingsLoaded } = useApp()

  useEffect(() => {
    if (!settingsLoaded || !sessionLoaded) return // espera sessão + config (evita flash para admin/VIP)
    if (settings.ads_networks_enabled !== true) return
    const html = String(settings.ads_network_head_html || '')
    if (!html.trim()) return
    if (profile?.role === 'admin') return // admin nunca vê
    if (profile && !cosmetics) return // sessão iniciada mas cosméticos ainda a carregar — espera (VIP check fiável)
    if (cosmetics?.vip_until && new Date(cosmetics.vip_until) > new Date()) return // premium/VIP nunca vê
    injectHtml(html)
  }, [profile, cosmetics, settings, sessionLoaded, settingsLoaded])

  return null
}
