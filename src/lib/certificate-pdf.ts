// Carsai LMS — v2.100.0: CERTIFICADO em PDF REAL (A4 paisagem), gerado no navegador.
// PT: o dono pediu que o botão de baixar NÃO abrisse a página de impressão mas
//     descarregasse o PDF directamente (nome do ficheiro = serial) e que o
//     certificado levasse a identidade toda da plataforma:
//      • NOME + LOGO no cabeçalho (nada de URL — o QR já autentica)
//      • assinaturas de FORMADOR e DIREÇÃO com aspecto MANUSCRITO (fonte
//        Dancing Script embutida — /FontFile2) — direcção = membro da equipa
//        com cargo de director/secretário; sem nenhum, «Carimo S. Mpinda —
//        Diretor Geral»
//      • CARIMBO da plataforma (logo, SEMI-TRANSPARENTE via /SMask)
//      • MARCA D'ÁGUA preto e branco ao fundo
//      • QR de verificação VECTORIAL (rectângulos — nítido a qualquer zoom)
//     Zero dependências (mesma escola da factura v2.98): spec PDF 1.4 à mão.
// EN: Landscape A4 certificate PDF built in-browser: brand header (name+logo,
//     no URL), handwriting-font signatures, transparent stamp, B&W watermark,
//     vector QR. Zero dependencies.
'use client'

import {
  PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg, loadImageWithAlpha,
  addJpegObject, addAlphaImageObject, addSignatureFontObject,
  loadSignatureTtf, qrMatrix, qrOps, drawImageOp,
} from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { signatureTextWidth } from './signature-font.ts'

export interface CertificatePdfInput {
  kind: 'course' | 'path'
  serial: string
  issuedStr: string
  student: string
  course: string
  workload?: number | null
  finalGrade?: number | null
  // formador do curso (assinatura esquerda) — trilhas não têm formador único
  instructor?: string | null
  // direção (membro da equipa); sem membro adequado → CEO como Diretor Geral
  signatoryName?: string | null
  signatoryRole?: string | null
  // URL completo de verificação (${origin}/verify/<serial>) — SÓ dentro do QR
  verifyUrl: string
  assetBase?: string
}

const W = 841.89 // A4 paisagem
const H = 595.28
const ORANGE = '0.918 0.345 0.047'
const ORANGE_SOFT = '0.945 0.643 0.373'
const DARK = '0.263 0.078 0.027' // #431407 (castanho do HTML)

// rótulos fixos em PORTUGUÊS (documento oficial — mesma escola da factura)
const SUBTITLE: Record<'course' | 'path', string> = {
  course: 'Certificado de conclusão de curso',
  path: 'Certificado de conclusão de trilha',
}
const BODY: Record<'course' | 'path', string> = {
  course: 'pela conclusão de todas as aulas do curso, com conclusão verificada pela plataforma.',
  path: 'pela conclusão de todas as aulas da trilha de aprendizagem, com conclusão verificada pela plataforma.',
}
const CEO_FALLBACK = 'Carimo S. Mpinda'
const DG_FALLBACK = 'Diretor Geral'

export async function buildCertificatePdfUrl(input: CertificatePdfInput): Promise<string> {
  const y = (top: number) => (H - top).toFixed(2)
  const base = input.assetBase || ''
  const ops: string[] = []
  const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3' | 'F5', s: string, gray?: string) => {
    const c = gray ?? '0 0 0'
    ops.push(`BT /${font} ${size} Tf ${c} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  const center = (cx: number, top: number, size: number, font: 'F1' | 'F2' | 'F3' | 'F5', s: string, gray?: string) => {
    const w = font === 'F5' ? signatureTextWidth(wa(s), size) : font === 'F3' ? wa(s).length * 0.6 * size : helvWidth(wa(s), size, font === 'F2')
    text(cx - w / 2, top, size, font, s, gray)
  }

  // ── assets (falha suave — o PDF nunca depende da rede) ──
  const [rMark, rBand, rStamp, rTtf] = await Promise.allSettled([
    loadJpeg('/brand/logo-watermark.jpg', base),
    loadJpeg('/brand/logo-white-orange.jpg', base),
    loadImageWithAlpha('/logo.png', base, 0.5), // carimbo SEMI-TRANSPARENTE
    loadSignatureTtf(base),
  ])
  const markImg = rMark.status === 'fulfilled' ? rMark.value : null
  const bandImg = rBand.status === 'fulfilled' ? rBand.value : null
  const stampImg = rStamp.status === 'fulfilled' ? rStamp.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null

  // ── moldura dupla ──
  ops.push(`${ORANGE} RG 3.5 w 16 16 ${W - 32} ${H - 32} re S`)
  ops.push(`${ORANGE_SOFT} RG 0.8 w 24 24 ${W - 48} ${H - 48} re S`)

  // ── marca d'água (FUNDO — preto e branco, muito clara) ──
  if (markImg) {
    const mh = 300
    const mw = (mh * markImg.w) / markImg.h
    ops.push(drawImageOp('ImMark', (W - mw) / 2, (H - mh) / 2 + 26, mw, mh, y))
  }

  // ── banda do cabeçalho: LOGO + NOME (nada de URL) ──
  ops.push(`${ORANGE} rg 20 ${(H - 84).toFixed(2)} ${W - 40} 64 re f`)
  {
    const name = 'CARSAI LMS'
    const nameW = helvWidth(wa(name), 20, true)
    const logoH = 34
    const logoW = bandImg ? (logoH * bandImg.w) / bandImg.h : 0
    const gap = 12
    const startX = (W - (logoW + gap + nameW)) / 2
    if (bandImg) ops.push(drawImageOp('ImBand', startX, 35, logoW, logoH, y))
    text(bandImg ? startX + logoW + gap : (W - nameW) / 2, 48, 20, 'F2', name, '1 1 1')
  }

  // ── títulos ──
  center(W / 2, 122, 25, 'F2', 'CERTIFICADO', DARK)
  center(W / 2, 144, 10.5, 'F1', SUBTITLE[input.kind], '0.45 0.45 0.45')
  center(W / 2, 170, 9.5, 'F1', 'Concede-se a', '0.45 0.45 0.45')
  // nome do estudante (grande; trunca para caber numa linha)
  const student = input.student || '—'
  center(W / 2, 198, 28, 'F2', student.length > 44 ? `${student.slice(0, 43)}…` : student, DARK)
  // curso/trilha
  const course = input.course || '—'
  center(W / 2, 232, 15, 'F2', course.length > 78 ? `${course.slice(0, 77)}…` : course)
  // corpo (quebra em 2 linhas por largura)
  {
    const words = BODY[input.kind].split(' ')
    const lines: string[] = []
    let cur = ''
    for (const wd of words) {
      const t = cur ? `${cur} ${wd}` : wd
      if (helvWidth(wa(t), 9.5) > 520 && cur) { lines.push(cur); cur = wd } else cur = t
      if (lines.length === 2) break
    }
    if (cur && lines.length < 2) lines.push(cur)
    lines.forEach((ln, i) => center(W / 2, 254 + i * 12, 9.5, 'F1', ln, '0.42 0.42 0.42'))
  }
  // carga horária + nota final (opt-in do formador)
  const extras: string[] = []
  if (input.workload && input.workload > 0) extras.push(`Carga horária: ${input.workload}h`)
  if (input.finalGrade != null) extras.push(`Nota final: ${String(input.finalGrade).replace('.', ',')}%`)
  if (extras.length) center(W / 2, 284, 9.5, 'F1', extras.join('   ·   '), '0.35 0.35 0.35')

  // ── bloco de verificação: emitido | QR vectorial | serial ──
  const QR_PT = 86
  const qrX = W / 2 - QR_PT / 2
  const qrTop = 316
  text(W / 2 - 270, 322, 8, 'F1', 'Emitido em', '0.45 0.45 0.45')
  text(W / 2 - 270, 336, 13, 'F2', input.issuedStr || '-', DARK)
  text(W / 2 + 270 - (wa(input.serial || '').length * 0.6 * 8.5), 336, 8.5, 'F3', input.serial || '')
  text(W / 2 + 270 - helvWidth('Serial', 8, false), 322, 8, 'F1', 'Serial', '0.45 0.45 0.45')
  {
    const m = await qrMatrix(input.verifyUrl)
    ops.push(qrOps(m, qrX, qrTop, QR_PT, y))
  }
  center(W / 2, qrTop + QR_PT + 12, 8, 'F1', 'Leia o código QR para verificar a autenticidade', '0.45 0.45 0.45')

  // ── assinaturas: FORMADOR | DIREÇÃO (nomes em MANUSCRITO) ──
  const colL = W / 2 - 190
  const colR = W / 2 + 190
  const lineW = 230
  const nameTop = 492
  const lineTop = 512
  const capTop = 524
  // a fonte manuscrita SÓ existe quando o TTF foi embutido (fallback: bold)
  const FS: 'F5' | 'F2' = ttf ? 'F5' : 'F2'
  const sig = (cx: number, name: string, caption: string) => {
    if (name) center(cx, nameTop, 24, FS, name)
    else center(cx, nameTop, 10, 'F1', '(assinatura)', '0.6 0.6 0.6')
    ops.push(`0.35 0.35 0.35 RG 0.7 w ${(cx - lineW / 2).toFixed(2)} ${y(lineTop)} m ${(cx + lineW / 2).toFixed(2)} ${y(lineTop)} l S`)
    center(cx, capTop, 8.5, 'F1', caption, '0.45 0.45 0.45')
  }
  sig(colL, input.instructor || '', 'Formador')
  sig(colR, input.signatoryName || CEO_FALLBACK, input.signatoryRole || DG_FALLBACK)

  // ── carimbo (logo SEMI-TRANSPARENTE sobre a assinatura da direção) ──
  if (stampImg) {
    const sh = 104
    const sw = (sh * stampImg.w) / stampImg.h
    ops.push(drawImageOp('ImStamp', colR - sw / 2 + 34, 424, sw, sh, y))
  }

  // ── rodapé ──
  text(28, H - 34, 7.5, 'F1', 'Carsai LMS · certificado verificável', '0.55 0.55 0.55')
  {
    const ft = 'Carsai Mozambique · CarsaiDev'
    const fw = helvWidth(wa(ft), 8, true)
    text(W - 28 - fw, H - 34, 8, 'F2', ft, DARK)
  }

  // ── montagem ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  if (markImg) xobj.push(`/ImMark ${addJpegObject(builder, markImg)} 0 R`)
  if (bandImg) xobj.push(`/ImBand ${addJpegObject(builder, bandImg)} 0 R`)
  if (stampImg) xobj.push(`/ImStamp ${addAlphaImageObject(builder, stampImg)} 0 R`)
  const f1 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const f2 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const f3 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>')
  let f5: number | null = null
  if (ttf) f5 = addSignatureFontObject(builder, ttf)
  const stream = ops.join('\n')
  const content = builder.add(`<< /Length ${stream.length} >>`, latin1Bytes(stream))
  const parentNum = builder.count + 2
  const page = builder.add(
    `<< /Type /Page /Parent ${parentNum} 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] ` +
    `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R${f5 ? ` /F5 ${f5} 0 R` : ''} >>` +
    (xobj.length ? ` /XObject << ${xobj.join(' ')} >>` : '') +
    ` >> /Contents ${content} 0 R >>`,
  )
  const pages = builder.add(`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`)
  const catalog = builder.add(`<< /Type /Catalog /Pages ${pages} 0 R >>`)
  return bytesToDataUrl(builder.build(catalog))
}
