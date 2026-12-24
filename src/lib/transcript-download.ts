// Carsai Academy — v2.144.0 (AZ): DESCARGA do HISTÓRICO ESCOLAR (PDF privado).
// PT: ao contrário do certificado (público por serial — âncora HTTPS na app),
//     o histórico é PRIVADO: a rota /api/transcript/pdf exige sessão. Assim a
//     descarga é SEMPRE um fetch autenticado (authHeaders na app nativa,
//     cookie no navegador) → blob → ficheiro:
//       · app nativa: downloadAttachment(data-URL) → Downloads do sistema;
//       · navegador: âncora object-URL (como o export de dados v2.138).
// EN: transcript PDF download — the route is session-protected, so the file is
//     always fetched with auth headers and saved as a blob (native: data-URL
//     via downloadAttachment; web: object-URL anchor).
'use client'

import { apiUrl, authHeaders } from './app-shell'
import { downloadAttachment } from './download-file'
import { shellInfo } from './app-update'

export const transcriptPdfFilename = 'carsailms-historico.pdf'

/** Busca o PDF autenticado e devolve o blob (lança erro com a mensagem da API). */
async function fetchTranscriptBlob(lang: string): Promise<Blob> {
  const r = await fetch(apiUrl(`/api/transcript/pdf?lang=${encodeURIComponent(lang)}`), {
    headers: { ...authHeaders() },
    credentials: 'include',
  })
  if (!r.ok) {
    let msg = `HTTP ${r.status}`
    try { msg = (await r.json())?.error || msg } catch { /* corpo não-JSON */ }
    throw new Error(msg)
  }
  return r.blob()
}

/** blob → data-URL (FileReader — o downloadAttachment nativo espera URL). */
function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => resolve(String(fr.result))
    fr.onerror = () => reject(new Error('read fail'))
    fr.readAsDataURL(b)
  })
}

/**
 * Descarrega o histórico no idioma pedido. Devolve «device» quando o ficheiro
 * foi entregue ao DownloadManager/Downloads nativo, «browser» quando abriu no
 * browser do sistema e «web» na âncora do navegador.
 */
export async function downloadTranscriptPdf(lang: string): Promise<'device' | 'browser' | 'web'> {
  const blob = await fetchTranscriptBlob(lang)
  const shell = await shellInfo()
  if (shell.kind !== 'other') {
    const dataUrl = await blobToDataUrl(blob)
    return downloadAttachment(transcriptPdfFilename, dataUrl)
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = transcriptPdfFilename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'web'
}
