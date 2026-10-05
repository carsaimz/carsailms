// Carsai LMS — v2.94.0: deep links «carsailms://» — abrir a app directamente
// numa rota interna (pedido do dono: «links que comecem com carsailms»).
//
// PT: O APK (Capacitor) recebe o intent-filter pelo cap-android-patch.mjs e o
//     plugin @capacitor/app entrega o URL; aqui convertemos
//     «carsailms://course/<slug>?id=1» na rota interna «course/<slug>?id=1».
//     No browser/PWA o formato «web+carsailms://» é registado no
//     public/manifest.json (protocol_handlers) e o fallback
//     «/?link=carsailms%3A%2F%2F…» cobre QR codes e browsers sem suporte.
// EN: The APK (Capacitor) gets the intent-filter via cap-android-patch.mjs and
//     the @capacitor/app plugin delivers the URL; here we convert
//     «carsailms://course/<slug>?id=1» into the internal route. On web/PWA,
//     «web+carsailms://» is registered in public/manifest.json and the
//     «/?link=…» fallback covers QR codes and browsers without the scheme.
'use client'
import { APP_BUNDLE } from './app-shell'

const SCHEMES = ['carsailms://', 'web+carsailms://']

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
 */
export function parseDeepLink(raw: string | null | undefined): string | null {
  if (!raw) return null
  const s = String(raw).trim()
  let rest: string | null = null
  for (const sch of SCHEMES) {
    if (s.toLowerCase().startsWith(sch)) { rest = s.slice(sch.length); break }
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
    // que o link de abertura não se perde (ex.: intent de cold start)
    try {
      const launch = await App.getLaunchUrl()
      if (launch?.url) {
        const route = parseDeepLink(launch.url)
        if (route) useApp.getState().navigate(route)
      }
    } catch { /* sem launch url */ }
  } catch { /* plugin ausente (web) — silencioso */ }
}
