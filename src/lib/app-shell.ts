// Carsai Academy — v2.27: modo app (Cordova/Electron) — UI completa embutida
// PT: A app nativa carrega a UI inteira localmente (export estático) e fala
//     com a API de produção em HTTPS, autenticando por header Bearer (a
//     sessão assinada viaja no header em vez do cookie httpOnly, porque o
//     WebView de outra origem não partilha cookies de forma fiável).
// EN: The native app loads the whole UI locally (static export) and talks to
//     the production HTTPS API, authenticating via Bearer header (the signed
//     session travels in the header instead of the httpOnly cookie, because
//     the WebView origin cannot reliably share cookies cross-origin).
'use client'

/** Activo quando o bundle foi construído com NEXT_PUBLIC_APP_BUNDLE=1 */
export const APP_BUNDLE = process.env.NEXT_PUBLIC_APP_BUNDLE === '1'

/** Base da API em modo app (produção por omissão) */
export const API_BASE = APP_BUNDLE
  ? (process.env.NEXT_PUBLIC_API_BASE || 'https://carsailms.vercel.app')
  : ''

const SESSION_KEY = 'carsai_app_session'

/** Sessão assinada guardada pela app (string opaque body.sig — igual à do cookie) */
export function getAppSession(): string | null {
  if (!APP_BUNDLE || typeof window === 'undefined') return null
  try { return window.localStorage.getItem(SESSION_KEY) } catch { return null }
}

export function setAppSession(value: string | null): void {
  if (!APP_BUNDLE || typeof window === 'undefined') return
  try {
    if (value) window.localStorage.setItem(SESSION_KEY, value)
    else window.localStorage.removeItem(SESSION_KEY)
  } catch { /* storage indisponível */ }
}

/** Headers de autenticação da app (Bearer + marcador para o servidor devolver a sessão) */
export function authHeaders(): Record<string, string> {
  if (!APP_BUNDLE) return {}
  const h: Record<string, string> = { 'X-Carsai-App': '1' }
  const s = getAppSession()
  if (s) h.Authorization = `Bearer ${s}`
  return h
}

/** v2.125: verdadeiro SÓ na app Android (Capacitor) — a WebView do Android não
 *  tem leitor de PDF embutido: o preview de documentos passa para o cartão HTML
 *  e as descargas seguem o caminho NATIVO (DownloadListener → DownloadManager). */
export function isAndroidApp(): boolean {
  if (typeof window === 'undefined' || !APP_BUNDLE) return false
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
  return typeof cap?.isNativePlatform === 'function' && !!cap.isNativePlatform()
}

/** Converte um caminho relativo ('/api/data') na URL absoluta da API */
export function apiUrl(path: string): string {
  if (!API_BASE) return path
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

/** v2.114.0: verdadeiro SÓ no site — falso dentro das apps (Android Capacitor,
 *  desktop Electron). Regra: «botão para baixar o aplicativo só deve aparecer
 *  no site» — quem já usa a app não precisa de a descarregar. No servidor
 *  devolve true (SSR); os componentes só a mostram após o mount, para nunca
 *  haver desvio de hidratação. */
export function isWebsite(): boolean {
  if (typeof window === 'undefined') return true
  if (APP_BUNDLE) return false
  const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
  if (typeof cap?.isNativePlatform === 'function' && cap.isNativePlatform()) return false
  if (typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent)) return false
  return true
}

/** v2.160 (DU): origem PÚBLICA do site — para TODOS os links partilhados
 *  (posts, cursos, certificados, carteirinha, QR codes). Relato: na app o link
 *  partilhado ficava «https://localhost/...» porque window.location.origin na
 *  WebView (Capacitor/Electron) NÃO é a origem de produção. Regras:
 *  — app nativa (APP_BUNDLE): API_BASE (produção por omissão);
 *  — dev local (localhost/127.0.0.1): produção — partilhar um link de dev não
 *    serve a ninguém fora da máquina;
 *  — site real: a origem actual (mantém preview deployments a funcionar).
 *  O SSR devolve NEXT_PUBLIC_SITE_URL || produção, como o mailer/discord. */
export function siteOrigin(): string {
  if (APP_BUNDLE) return process.env.NEXT_PUBLIC_API_BASE || 'https://carsailms.vercel.app'
  const fallback = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  if (typeof window === 'undefined') return fallback
  const o = window.location.origin
  if (!/^https?:\/\//i.test(o)) return fallback // file:// (Electron velho) etc.
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(o)) return fallback
  return o
}

/** v2.160 (DU): corre `fn` quando o browser está OCIOSO — o arranque pinta
 *  primeiro, o trabalho não-crítico (push nativo, cosméticos) vem depois.
 *  requestIdleCallback quando existe; fallback setTimeout 1.5 s. */
export function whenIdle(fn: () => void, timeoutMs = 3000): void {
  if (typeof window === 'undefined') return
  const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
  if (typeof w.requestIdleCallback === 'function') w.requestIdleCallback(() => fn(), { timeout: timeoutMs })
  else window.setTimeout(fn, 1500)
}
