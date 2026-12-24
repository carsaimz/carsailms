// Carsai Academy — v2.100.0: PDF do CERTIFICADO descarregado DIRECTAMENTE.
// PT: o Regra: «o botão de baixar de certificado não deve levar para página de
//     impressão, mas sim baixar PDF directamente (com serial como nome do
//     arquivo)». Este utilitário busca os dados públicos (verify_certificate —
//     inclui formador e direção), gera o PDF no navegador (src/lib/certificate-
//     pdf.ts) e devolve o download (nativo grava no dispositivo, como os
//     anexos v2.94). O nome do ficheiro é SEMPRE o serial.
// v2.125: NA APP o PDF vinha como data:-URL e a WebView do Android ignorava o
//     clique (nada acontecia). Agora: nas apps o download passa pela rota
//     GET /api/certificates/pdf (attachment HTTPS) — o DownloadListener nativo
//     (shell ≥ 2.124.0) entrega ao DownloadManager → pasta Downloads do
//     sistema (Carsai Academy/Certificados); shells antigas abrem o URL no browser
//     do sistema; Electron guarda em ~/Downloads; o site continua a gerar o
//     PDF localmente (custo zero no servidor).
// EN: Direct certificate PDF download — public verify data → in-browser PDF →
//     downloadAttachment with the serial as filename. Since v2.125 native
//     shells download via the /api/certificates/pdf route instead of data:
//     URLs (the Android WebView silently ignored those).
'use client'

import { api, fmtDate } from './client'
import { apiUrl, siteOrigin } from './app-shell'
// v2.128.1: gerador carregado SOB DEMANDA — o import estático arrastava
// pdf-core + qrcode (polyfill next/dist/compiled/buffer) para o bundle inicial
// de quem só quer VER a lista de certificados.
import { downloadAttachment, openExternalUrl } from './download-file'
import { shellInfo, newerThan, NATIVE_DOWNLOAD_SINCE } from './app-update'
import type { DocLang } from './doc-labels.ts'

export interface CertDataForPdf {
  serial: string
  issued_at: string
  student: string
  course: string
  kind: 'course' | 'path'
  // v2.104: categoria do curso (ícone dinâmico do fundo) — opcional
  category?: string | null
  // v2.116.3: motivo ESCOLHIDO pelo admin/formador (courses.certificate_motif)
  certificate_motif?: string | null
  workload?: number | null
  final_grade?: number | null
  instructor?: string | null
  signatory?: { name: string; role_title: string } | null
}

export function certificatePdfFilename(serial: string): string {
  return `certificado-${serial}.pdf`
}

/** Gera o PDF do certificado a partir dos dados (URL de verificação = só QR).
 *  v2.101: `lang` escolhe o idioma dos RÓTULOS (regra: baixar pede idioma).
 *  v2.143 (AW): o DESENHO da moldura vem das configurações da plataforma
 *  (site_settings.certificate_design, já em memória no store) — o admin escolhe
 *  e TODOS os certificados gerados no navegador passam a usá-lo. */
export async function buildCertPdfFromData(cert: CertDataForPdf, origin: string, assetBase = '', lang: DocLang | string = 'pt'): Promise<string> {
  const { buildCertificatePdfUrl } = await import('./certificate-pdf')
  const { certDesignOf } = await import('./cert-designs')
  const { useApp } = await import('@/store/app')
  const design = certDesignOf(String(useApp.getState().settings?.certificate_design ?? ''))
  return buildCertificatePdfUrl({
    kind: cert.kind,
    serial: cert.serial,
    issuedStr: fmtDate(cert.issued_at),
    student: cert.student,
    course: cert.course,
    category: cert.category ?? null,
    motifOverride: cert.certificate_motif ?? null,
    workload: cert.workload ?? null,
    finalGrade: cert.final_grade ?? null,
    instructor: cert.instructor ?? null,
    signatoryName: cert.signatory?.name ?? null,
    signatoryRole: cert.signatory?.role_title ?? null,
    verifyUrl: `${origin}/verify/${encodeURIComponent(cert.serial)}`,
    assetBase,
    lang,
    design,
  })
}

/** Busca os dados públicos e devolve-os prontos para o PDF (ou lança erro). */
export async function fetchCertForPdf(serial: string, kind: 'course' | 'path'): Promise<CertDataForPdf> {
  const r = await api.view<CertDataForPdf | null>('verify_certificate', { serial })
  const cert = r.data
  if (!cert || cert.kind !== kind) throw new Error('certificado não encontrado')
  return cert
}

export type CertDownloadHow = 'native' | 'browser' | 'web'
export interface CertDownloadResult { how: CertDownloadHow; url?: string }

/**
 * v2.125: DESCARGA do PDF do certificado no contexto certo para cada plataforma.
 * — APP Android (shell ≥ 2.124.0): âncora para /api/certificates/pdf (HTTPS
 *   attachment) → DownloadListener nativo → DownloadManager → pasta Downloads
 *   do sistema (Carsai Academy/Certificados; progresso nas notificações);
 * — APP Android ANTIGA (≤ 2.123.0, sem listener): o mesmo URL abre no BROWSER
 *   do sistema (antes a WebView ignorava a data-URL e nada acontecia);
 * — Desktop (Electron): o mesmo URL cai no will-download → ~/Downloads;
 * — Navegador web: gera o PDF LOCALMENTE (data-URL — como sempre, sem custo
 *   no servidor).
 * Devolve o caminho seguido (+ URL gerado no caso web) — o chamador escolhe o
 * toast e, nas páginas de impressão, reutiliza o PDF como pré-visualização.
 */
export async function downloadCertPdfSmart(cert: CertDataForPdf, lang: DocLang | string): Promise<CertDownloadResult> {
  const shell = await shellInfo()
  const inApp = shell.kind !== 'other'
  if (inApp) {
    const url = apiUrl(`/api/certificates/pdf?serial=${encodeURIComponent(cert.serial)}&kind=${cert.kind}&lang=${encodeURIComponent(String(lang))}`)
    // shell Android antiga (sem DownloadListener nativo): browser do sistema
    if (shell.kind === 'android' && shell.version && !newerThan(shell.version, NATIVE_DOWNLOAD_SINCE)) {
      openExternalUrl(url)
      return { how: 'browser', url }
    }
    try {
      const a = document.createElement('a')
      a.href = url
      a.download = ''
      a.rel = 'noopener'
      document.body.appendChild(a)
      a.click()
      a.remove()
      return { how: 'native', url }
    } catch {
      openExternalUrl(url)
      return { how: 'browser', url }
    }
  }
  // web: geração local (data-URL) — como antes
  // v2.160 (DU): siteOrigin — o QR do PDF gerado no site segue a produção
  const origin = siteOrigin()
  const url = await buildCertPdfFromData(cert, origin, '', lang)
  await downloadAttachment(certificatePdfFilename(cert.serial), url)
  return { how: 'web', url }
}
