// Carsai Academy — v2.117.0: ATUALIZAÇÃO da APP — verificação automática + download
// DENTRO do app (regra: «Ao abrir o app (seja desktop ou mobile) deve fazer
// verificação de actualização em segundo plano, assim que houver, deve notificar
// (através de um diálogo). Também deve fazer verificação periódica (a cada 30
// minutos)… e deve ter como baixar nova versão dentro do app (sem redirecionar
// automaticamente para web) e redirecionar para web quando não for possível»)
//
// PT: A verificação pergunta a /api/app-version (fonte de verdade = meta da
//     última release publicada na própria plataforma) e compara com a versão da
//     PRÓPRIA SHELL (Electron injecta window.__CARSAI_SHELL__; Android Capacitor
//     usa o plugin @capacitor/app; sem shell conhecida usa APP_VERSION do bundle).
//     O download é SEMPRE tentado dentro do app (âncora para /api/app-download —
//     o Electron guarda em Downloads e o Android passa ao DownloadManager); só
//     quando impossível é que abre a web (/download-app) no browser do sistema.
// EN: Update check reads /api/app-version and compares with the SHELL version
//     (Electron injects window.__CARSAI_SHELL__; Android uses @capacitor/app).
//     Download is always attempted IN-APP (anchor to /api/app-download — Electron
//     saves to Downloads, Android hands it to DownloadManager); only when that is
//     not possible do we open /download-app in the system browser.
'use client'

import { APP_BUNDLE, API_BASE, apiUrl, isWebsite } from './app-shell'
import { APP_VERSION } from './version'
import { openExternalUrl } from './download-file'

/** Versão publicada de cada plataforma, tal como /api/app-version devolve */
export interface ChangelogEntry { version: string; date: string; title: string; body: string }

export interface AppVersionInfo {
  version: string | null
  windows: { version: string; name?: string | null; size?: number | null } | null
  linux: { version: string; name?: string | null; size?: number | null } | null
  android_beta: { version: string } | null
  windows_portable: { version: string } | null
  linux_deb: { version: string } | null
  /** v2.130: últimas entradas do CHANGELOG («novidades» no diálogo de actualização) */
  changelog?: ChangelogEntry[]
}

/** Plataforma da shell — define QUE release comparar e QUE kind descarregar */
export type ShellKind = 'android' | 'windows' | 'linux' | 'other'

export interface ShellInfo { kind: ShellKind; version: string | null }

interface ElectronShell { version?: string; platform?: string }
interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  Plugins?: { App?: { getInfo?: () => Promise<{ version?: string; build?: string }> } }
}

/** Electron injecta `window.__CARSAI_SHELL__` em cada carga (desktop/main.js) */
function electronShell(): ElectronShell | null {
  if (typeof window === 'undefined') return null
  const s = (window as unknown as { __CARSAI_SHELL__?: ElectronShell }).__CARSAI_SHELL__
  return s && typeof s === 'object' ? s : null
}

function isCapacitor(): boolean {
  if (typeof window === 'undefined') return false
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor
  return typeof cap?.isNativePlatform === 'function' && !!cap.isNativePlatform()
}

/**
 * Plataforma + versão da SHELL actual (o binário da app, não o bundle web).
 * — Electron: window.__CARSAI_SHELL__.version (app.getVersion())
 * — Android:  plugin @capacitor/app → getInfo().version (versionName do APK)
 * — sem shell conhecida: null (o chamador pode usar APP_VERSION do bundle)
 */
export async function shellInfo(): Promise<ShellInfo> {
  const es = electronShell()
  if (es?.version) {
    const p = (es.platform || '').toLowerCase()
    return { kind: p.includes('win') ? 'windows' : p.includes('linux') ? 'linux' : 'other', version: es.version }
  }
  if (isCapacitor()) {
    try {
      const app = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor?.Plugins?.App
      const info = await app?.getInfo?.()
      if (info?.version) return { kind: 'android', version: info.version }
    } catch { /* plugin ausente — segue para o bundle */ }
    return { kind: 'android', version: APP_BUNDLE ? APP_VERSION : null }
  }
  return { kind: 'other', version: APP_BUNDLE ? APP_VERSION : null }
}

/** semver X.Y.Z — verdade se a > b (igual ao comparador das Configurações) */
export function newerThan(a: string, b: string): boolean {
  const pa = a.replace(/^v/i, '').split('.').map(Number)
  const pb = b.replace(/^v/i, '').split('.').map(Number)
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0)
  return false
}

/** Última versão publicada para a plataforma da shell (null = sem release) */
export function fetchLatest(info: AppVersionInfo, kind: ShellKind): { version: string; size?: number | null } | null {
  if (kind === 'android') return info.version ? { version: info.version } : null
  if (kind === 'windows') return info.windows?.version ? { version: info.windows.version, size: info.windows.size ?? null } : null
  if (kind === 'linux') return info.linux?.version ? { version: info.linux.version, size: info.linux.size ?? null } : null
  return null
}

/** Lê /api/app-version (a mesma rota das Configurações → Sobre) */
export async function fetchAppVersion(): Promise<AppVersionInfo | null> {
  try {
    const res = await fetch(apiUrl('/api/app-version'), { headers: { Accept: 'application/json' } })
    if (!res.ok) return null
    return (await res.json()) as AppVersionInfo
  } catch { return null }
}

/** kind de download na /api/app-download para a plataforma da shell */
export function downloadKindFor(kind: ShellKind): string | null {
  return kind === 'android' ? 'android' : kind === 'windows' ? 'windows' : kind === 'linux' ? 'linux' : null
}

/**
 * v2.124.0 = 1.ª versão da app Android com DownloadListener NATIVO (a
 * MainActivity entrega as descargas ao DownloadManager do Android, com
 * progresso nas notificações e o instalador a abrir no fim). Versões ANTERIORES
 * da shell não têm esse listener — a WebView ignora a resposta «attachment» e
 * nada acontecia; nelas, o download passa a abrir no BROWSER do sistema
 * (Chrome baixa o APK com progresso na notificação), em vez de falhar em
 * silêncio.
 */
export const NATIVE_DOWNLOAD_SINCE = '2.123.0'

/**
 * v2.117: DOWNLOAD DENTRO DO APP — âncora invisível para o stream
 * /api/app-download?kind=… (o ficheiro NUNCA sai do servidor como token; ver
 * v2.115). Cada shell trata do resto:
 * — Electron: navegação same-origin → will-download (main.js) → guarda em
 *   Downloads e abre a pasta no fim;
 * — Android (Capacitor WebView) com shell ≥ 2.124.0: DownloadListener nativo →
 *   DownloadManager com notificação de progresso e o instalador a abrir no fim;
 * — Android com shell ANTIGA (≤ 2.123.0, sem listener nativo): abre o APK no
 *   browser do sistema — antes a WebView ignorava a resposta e nada acontecia;
 * — browser normal: descarga comum, sem sair da página.
 * Devolve false quando a plataforma não tem kind de download (mac → web).
 */
export function inAppDownload(kind: ShellKind, shellVersion?: string | null): boolean {
  if (typeof window === 'undefined') return false
  const k = downloadKindFor(kind)
  if (!k) return false
  // shell Android antiga (sem DownloadListener nativo): browser do sistema
  if (kind === 'android' && shellVersion && !newerThan(shellVersion, NATIVE_DOWNLOAD_SINCE)) {
    if (openExternalUrl(apiUrl('/api/app-download?kind=android'))) return true
    // sem InAppBrowser disponível — tenta a âncora na mesma (melhor esforço)
  }
  try {
    const a = document.createElement('a')
    a.href = apiUrl(`/api/app-download?kind=${k}`)
    a.download = ''
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    return true
  } catch { return false }
}

/**
 * FALLBACK (regra: «redirecionar para web quando não for possível») — abre a
 * página /download-app no browser do SISTEMA (Electron: shell.openExternal via
 * window.open; app: cordova InAppBrowser '_system' / nova janela).
 */
export function openWebDownload(): boolean {
  const url = `${API_BASE || ''}/download-app`
  return openExternalUrl(url)
}

/** A verificação automática só corre NAS APPS (Electron/Android) — no site a UI
 *  já é sempre a mais recente (Vercel serve o último deploy). */
export function shouldAutoCheck(): boolean {
  if (typeof window === 'undefined') return false
  return !isWebsite()
}
