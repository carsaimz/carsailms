// Carsai Academy — v2.94.0: descarregar ficheiros em TODOS os contextos
// PT: No browser usa <a download>. Na app nativa (Capacitor/Cordova) o WebView
//     ignora o atributo download para data-URLs — por isso grava no
//     armazenamento da app via cordova-plugin-file (mesmo padrão do PDF das
//     aulas em student.tsx) e a UI mostra «guardado no dispositivo».
// EN: Browser uses <a download>. In the native app (Capacitor/Cordova) the
//     WebView ignores the download attribute for data-URLs — so the file is
//     written to app storage via cordova-plugin-file (same pattern as the
//     lesson PDF in student.tsx) and the UI reports «saved to device».
'use client'
import { APP_BUNDLE } from './app-shell'

interface FsWriter { onwriteend: (() => void) | null; onerror: ((e: unknown) => void) | null; write: (b: Blob) => void }
interface FsEntry { createWriter: (cb: (w: FsWriter) => void, err?: (e: unknown) => void) => void }
interface FsDir { getFile: (name: string, opts: { create: boolean }, ok: (e: FsEntry) => void, err?: (e: unknown) => void) => void }
interface CordovaWithFs { cordova?: { file?: { dataDirectory?: string; externalDataDirectory?: string } }; resolveLocalFileSystemURL?: (path: string, ok: (dir: FsDir) => void, err?: (e: unknown) => void) => void }

function cordovaFsReady(): boolean {
  if (!APP_BUNDLE || typeof window === 'undefined') return false
  const w = window as unknown as CordovaWithFs
  return typeof w.resolveLocalFileSystemURL === 'function' && !!(w.cordova?.file?.externalDataDirectory || w.cordova?.file?.dataDirectory)
}

/**
 * Descarrega/grava um ficheiro (data-URL, blob: ou URL http).
 * Devolve 'device' (gravado nativamente na app) ou 'browser' (descarga web).
 * Lança erro — o chamador mostra o toast (t('c.error')).
 */
export async function downloadAttachment(name: string, url: string): Promise<'device' | 'browser'> {
  const safe = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60) || 'ficheiro'
  if (cordovaFsReady()) {
    const w = window as unknown as CordovaWithFs
    const dirPath = w.cordova?.file?.externalDataDirectory || w.cordova?.file?.dataDirectory || ''
    const resolve = w.resolveLocalFileSystemURL as NonNullable<CordovaWithFs['resolveLocalFileSystemURL']>
    const blob = await (await fetch(url)).blob()
    await new Promise<void>((res, rej) => {
      resolve(dirPath, (dir) => {
        dir.getFile(safe, { create: true }, (fe) => {
          fe.createWriter((wr) => {
            wr.onwriteend = () => res()
            wr.onerror = (e) => rej(e)
            wr.write(blob)
          }, rej)
        }, rej)
      }, rej)
    })
    return 'device'
  }
  // web: âncora com download (funciona para data-URLs e blobs no navegador)
  const a = document.createElement('a')
  a.href = url
  a.download = safe
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  return 'browser'
}

/**
 * v2.104: abre um URL EXTERNO no browser do SISTEMA (fora da WebView) — usado
 * pela verificação de atualizações da app: o APK descarrega no gestor de
 * downloads do Android e o utilizador instala-o com um toque.
 * Mesmo padrão do openAdLink (InAppBrowser '_system' quando disponível).
 */
export function openExternalUrl(url: string): boolean {
  try {
    const cordova = (window as { cordova?: { InAppBrowser?: { open: (u: string, t: string, o?: string) => void } } }).cordova
    if (cordova?.InAppBrowser?.open) { cordova.InAppBrowser.open(url, '_system'); return true }
  } catch { /* fora da app nativa */ }
  const w = window.open(url, '_blank', 'noopener,noreferrer')
  return !!w
}
