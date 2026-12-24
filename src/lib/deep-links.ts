// Carsai Academy — v2.94.0: deep links «carsailms://» — abrir a app directamente
// numa rota interna (Requisito: «links que comecem com carsailms»).
//
// PT: O APK (Capacitor) recebe o intent-filter pelo cap-android-patch.mjs e o
//     plugin @capacitor/app entrega o URL; aqui convertemos
//     «carsailms://course/<slug>?id=1» na rota interna «course/<slug>?id=1».
//     No browser/PWA o formato «web+carsailms://» é registado no
//     public/manifest.json (protocol_handlers) e o fallback
//     «/?link=carsailms%3A%2F%2F…» cobre QR codes e browsers sem suporte.
// v2.158 (CZ): LINKS HTTPS DO SITE também abrem a app NA PÁGINA certa — era
//     exactamente o relato: clicar num link partilhado e abrir na app caía no
//     início, porque o parse só aceitava os esquemas personalizados e REJEITAVA
//     «https://carsailms.vercel.app/course/x?id=1» (appUrlOpen/getLaunchUrl
//     devolviam null e a app ficava na home). Agora o URL de produção é
//     convertido na rota interna (pathname + query), com allow-list FECHADA de
//     hosts — qualquer outra origem continua rejeitada (nunca navegar para
//     fora). Com o intent-filter https (autoVerify via assetlinks.json, DA),
//     o Android entrega o link à app e ela aterra na página partilhada.
// EN: v2.158 (CZ): PRODUCTION HTTPS links now open the app ON the right page —
//     exactly the reported bug: tapping a shared link and opening in the app
//     landed on the home screen, because the parser only accepted the custom
//     schemes and REJECTED «https://carsailms.vercel.app/course/x?id=1»
//     (appUrlOpen/getLaunchUrl parsed to null and the app stayed home). The
//     production URL now converts to the internal route (pathname + query)
//     with a CLOSED host allow-list — any other origin is still rejected
//     (never navigate off-site). With the https intent-filter (autoVerify via
//     assetlinks.json, DA), Android hands the link to the app and it lands on
//     the shared page.
'use client'
import { APP_BUNDLE } from './app-shell'

const SCHEMES = ['carsailms://', 'web+carsailms://']

/** v2.158 (CZ): origens https que a app aceita como deep link (allow-list fechada). */
const HTTPS_ORIGINS = ['https://carsailms.vercel.app', 'https://www.carsailms.vercel.app']

/** Rota interna: letras, dígitos, / _ - . ~ % (sem : // nem caminhos externos) */
const ROUTE_RE = /^[a-zA-Z0-9][a-zA-Z0-9/_\-.~%]*$/
/** Query: só pares k=v seguros (sem :, /, espaços) */
const QUERY_RE = /^[a-zA-Z0-9=&_\-.~%]*$/

/**
 * Converte um deep link numa rota interna da UI. Devolve null se inválido —
 * NUNCA aceita URLs externas (protecção contra carsailms://https://evil.com).
 * Formas aceites:
 *   carsailms://course/<slug>
 *   carsailms://course/<slug>?id=1
 *   carsailms://open?route=student/messages  (forma codificada, p/ QR e mensagens)
 *   web+carsailms://course/<slug>            (protocol_handlers do manifest PWA)
 *   https://carsailms.vercel.app/course/<slug>?id=1   (v2.158/CZ — App Links)
 *   https://carsailms.vercel.app/?link=carsailms://…  (fallback aninhado)
 */
export function parseDeepLink(raw: string | null | undefined): string | null {
  if (!raw) return null
  const s = String(raw).trim()
  const lower = s.toLowerCase()
  // v2.158 (CZ): https de produção → rota interna (App Links / link partilhado
  // aberto na app). Origem TEM de estar na allow-list; hosts estranhos → null.
  if (lower.startsWith('https://') || lower.startsWith('http://')) {
    for (const origin of HTTPS_ORIGINS) {
      if (lower === origin) return null // raiz nua → home (não é deep link)
      if (lower.startsWith(origin + '/') || lower.startsWith(origin + '?')) {
        // rigor: «..» no cru é rejeitado como nos esquemas (mesmo que new URL
        // normalise /../ — defesa em profundidade, zero surpresas)
        if (s.slice(origin.length).includes('..')) return null
        try {
          const u = new URL(s)
          const nested = u.searchParams.get('link') || u.searchParams.get('open') || u.searchParams.get('dl')
          if (nested) return parseDeepLink(nested) // ?link=carsailms://… (fallback antigo)
          const path = u.pathname.replace(/^\/+/, '')
          if (!path) return null
          return parseDeepLink(`carsailms://${path}${u.search}`)
        } catch { return null }
      }
    }
    return null // outra origem — NUNCA navegar para fora
  }
  let rest: string | null = null
  for (const sch of SCHEMES) {
    if (lower.startsWith(sch)) { rest = s.slice(sch.length); break }
  }
  if (rest === null) return null
  // forma codificada «open?route=<rota url-encoded>»
  if (rest.toLowerCase().startsWith('open?route=')) {
    try { rest = decodeURIComponent(rest.slice('open?route='.length)) } catch { return null }
  }
  // ANTES do strip: «carsailms:////evil.com» chega aqui como «//evil.com» —
  // URL de outra origem disfarçada. Rejeitar logo (protecção de duplo slash).
  if (!rest || rest.includes('://') || rest.startsWith('//') || rest.includes('..')) return null
  rest = rest.replace(/^\/+/, '')
  if (!rest) return null
  const qIdx = rest.indexOf('?')
  const path = qIdx === -1 ? rest : rest.slice(0, qIdx)
  const query = qIdx === -1 ? '' : rest.slice(qIdx + 1)
  if (!ROUTE_RE.test(path)) return null
  if (query && !QUERY_RE.test(query)) return null
  return query ? `${path}?${query}` : path
}

/** Gera um deep link de partilha para uma rota interna. */
export function deepLinkFor(path: string, params?: Record<string, string>): string {
  const qs = params && Object.keys(params).length
    ? `?${Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`
    : ''
  return `carsailms://${path}${qs}`
}

/** Fallback web: procura ?link= / ?open= / ?dl= com um deep link no URL actual. */
export function deepLinkFromLocation(): string | null {
  if (typeof window === 'undefined') return null
  try {
    const sp = new URLSearchParams(window.location.search)
    return parseDeepLink(sp.get('link') || sp.get('open') || sp.get('dl'))
  } catch { return null }
}

/**
 * Instala o ouvinte de deep links na APP NATIVA (Capacitor @capacitor/app,
 * importado a pedido — zero custo no bundle web). Corre uma vez no arranque.
 */
export async function installDeepLinkHandler(): Promise<void> {
  if (!APP_BUNDLE || typeof window === 'undefined') return
  try {
    const [{ App }, { useApp }] = await Promise.all([
      import('@capacitor/app'),
      import('@/store/app'),
    ])
    App.addListener('appUrlOpen', ({ url }) => {
      const route = parseDeepLink(url)
      if (route) useApp.getState().navigate(route)
    })
    // arranque a frio: o plugin dispara appUrlOpen, mas o getLaunchUrl garante
    // que o link de abertura não se perde (ex.: intent de cold start).
    // v2.158 (CZ): replace — o link de LANÇAMENTO substitui a entrada «home»
    // (o voltar nativo cai na home em vez de reproduzir o próprio link).
    try {
      const launch = await App.getLaunchUrl()
      if (launch?.url) {
        const route = parseDeepLink(launch.url)
        if (route) useApp.getState().navigate(route, {}, { replace: true })
      }
    } catch { /* sem launch url */ }
  } catch { /* plugin ausente (web) — silencioso */ }
}
