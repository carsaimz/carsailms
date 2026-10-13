// Carsai LMS — v2.100.0: PDF do CERTIFICADO descarregado DIRECTAMENTE.
// PT: o dono: «o botão de baixar de certificado não deve levar para página de
//     impressão, mas sim baixar PDF directamente (com serial como nome do
//     arquivo)». Este utilitário busca os dados públicos (verify_certificate —
//     inclui formador e direção), gera o PDF no navegador (src/lib/certificate-
//     pdf.ts) e devolve o download (nativo grava no dispositivo, como os
//     anexos v2.94). O nome do ficheiro é SEMPRE o serial.
// EN: Direct certificate PDF download — public verify data → in-browser PDF →
//     downloadAttachment with the serial as filename.
'use client'

import { api, fmtDate } from './client'
import { buildCertificatePdfUrl } from './certificate-pdf'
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
 *  v2.101: `lang` escolhe o idioma dos RÓTULOS (o dono: baixar pede idioma). */
export async function buildCertPdfFromData(cert: CertDataForPdf, origin: string, assetBase = '', lang: DocLang | string = 'pt'): Promise<string> {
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
  })
}

/** Busca os dados públicos e devolve-os prontos para o PDF (ou lança erro). */
export async function fetchCertForPdf(serial: string, kind: 'course' | 'path'): Promise<CertDataForPdf> {
  const r = await api.view<CertDataForPdf | null>('verify_certificate', { serial })
  const cert = r.data
  if (!cert || cert.kind !== kind) throw new Error('certificado não encontrado')
  return cert
}
