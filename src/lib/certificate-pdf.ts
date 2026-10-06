// Carsai LMS — v2.102.0: CERTIFICADO MODERNO em PDF REAL (A4 paisagem).
// PT: o dono pediu «melhore certificado para melhor design e moderno. Logo acima
//     do nome da plataforma, selo, traduções». Redesign v2.101:
//      • LOGO CENTRADO no topo, com o NOME da plataforma ABAIXO (era banda larga)
//      • SELO vectorial de autenticidade (roseta serrilhada + visto — sealOps)
//      • moldura fina com cantos em L (accent) — visual moderno
//      • curso dentro de uma caixa destacada com barra lateral laranja
//      • RÓTULOS TRADUZIDOS (DocLang — pt/en/es/fr/de/sw; ver doc-labels.ts);
//        nomes próprios e títulos mantêm o original
//      • mantém: marca d'água P&B, assinaturas manuscritas (formador + direção),
//        carimbo transparente, QR vectorial, serial, zero dependências
// v2.102: o dono pediu a FRASE contínua «Certifica-se de que [Nome] concluiu
//     com sucesso curso [Curso]» — sai o corpo de 2 linhas («pela conclusão
//     de todas as aulas…»); a frase abre acima do nome, o conector (completed-
//     Course/Path) liga o nome à caixa do curso, que desceu 24 pt.
// EN: Modern landscape-A4 certificate PDF: centered logo above the platform
//     name, vector authenticity seal, thin frame with corner accents, highlighted
//     course box, translated labels (6 Latin-script languages). Zero dependencies.
'use client'

import {
  PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg, loadImageWithAlpha,
  addJpegObject, addAlphaImageObject, addSignatureFontObject,
  loadSignatureTtf, qrMatrix, qrOps, drawImageOp, sealOps,
} from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { signatureTextWidth } from './signature-font.ts'
import { CERT_LABELS, toDocLang, type DocLang } from './doc-labels.ts'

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
  // v2.101: idioma dos RÓTULOS do documento (o dono: baixar pede idioma)
  lang?: DocLang | string | null
}

const W = 841.89 // A4 paisagem
const H = 595.28
const ORANGE = '0.918 0.345 0.047'      // #EA580C
const ORANGE_SOFT = '0.945 0.643 0.373' // #F1A45F
const ORANGE_WASH = '0.992 0.957 0.906' // caixa do curso (#FDF4E7)
const DARK = '0.263 0.078 0.027'        // #431407

const CEO_FALLBACK = 'Carimo S. Mpinda'

export async function buildCertificatePdfUrl(input: CertificatePdfInput): Promise<string> {
  const y = (top: number) => (H - top).toFixed(2)
  const base = input.assetBase || ''
  const L = CERT_LABELS[toDocLang(input.lang)]
  const ops: string[] = []
  const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3' | 'F5', s: string, gray?: string) => {
    const c = gray ?? '0 0 0'
    ops.push(`BT /${font} ${size} Tf ${c} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  const center = (cx: number, top: number, size: number, font: 'F1' | 'F2' | 'F3' | 'F5', s: string, gray?: string) => {
    const w = font === 'F5' ? signatureTextWidth(wa(s), size) : font === 'F3' ? wa(s).length * 0.6 * size : helvWidth(wa(s), size, font === 'F2')
    text(cx - w / 2, top, size, font, s, gray)
  }
  /** v2.101: texto com ESPAÇAMENTO entre letras (Tc) — centrado e com reset. */
  const centerSpaced = (cx: number, top: number, size: number, font: 'F1' | 'F2', s: string, tc: number, gray?: string) => {
    const s2 = wa(s)
    const w = helvWidth(s2, size, font === 'F2') + Math.max(0, s2.length - 1) * tc
    ops.push(`BT /${font} ${size} Tf ${tc} Tc ${gray ?? '0 0 0'} rg 1 0 0 1 ${(cx - w / 2).toFixed(2)} ${y(top)} Tm (${s2}) Tj 0 Tc ET`)
  }

  // ── assets (falha suave — o PDF nunca depende da rede) ──
  const [rMark, rLogo, rStamp, rTtf] = await Promise.allSettled([
    loadJpeg('/brand/logo-watermark.jpg', base),
    loadJpeg('/brand/logo-print.jpg', base),
    loadImageWithAlpha('/logo.png', base, 0.5), // carimbo SEMI-TRANSPARENTE
    loadSignatureTtf(base),
  ])
  const markImg = rMark.status === 'fulfilled' ? rMark.value : null
  const logoImg = rLogo.status === 'fulfilled' ? rLogo.value : null
  const stampImg = rStamp.status === 'fulfilled' ? rStamp.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null

  // ── moldura moderna: linha fina + CANTOS em L ──
  ops.push(`${ORANGE_SOFT} RG 0.9 w 16 16 ${W - 32} ${H - 32} re S`)
  const arm = 34
  const ci = 27 // recuo dos cantos
  const corners: [number, number, number, number][] = [
    [ci, ci, 1, 1], [W - ci, ci, -1, 1], [ci, H - ci, 1, -1], [W - ci, H - ci, -1, -1],
  ]
  for (const [cx0, cy0, dx, dy] of corners) {
    ops.push(`${ORANGE} RG 2.4 w ${cx0} ${cy0} m ${cx0 + dx * arm} ${cy0} l S`)
    ops.push(`${ORANGE} RG 2.4 w ${cx0} ${cy0} m ${cx0} ${cy0 + dy * arm} l S`)
  }

  // ── marca d'água (FUNDO — preto e branco, muito clara) ──
  if (markImg) {
    const mh = 290
    const mw = (mh * markImg.w) / markImg.h
    ops.push(drawImageOp('ImMark', (W - mw) / 2, (H - mh) / 2 + 20, mw, mh, y))
  }

  // ── cabeçalho: LOGO em cima, NOME da plataforma ABAIXO (pedido do dono) ──
  if (logoImg) {
    const lh = 46
    const lw = (lh * logoImg.w) / logoImg.h
    ops.push(drawImageOp('ImLogo', W / 2 - lw / 2, 42, lw, lh, y))
  }
  centerSpaced(W / 2, 106, 15, 'F2', 'CARSAI LMS', 3, DARK)
  ops.push(`${ORANGE} rg ${(W - 56) / 2} ${(H - 114).toFixed(2)} 56 2.4 re f`)

  // ── títulos + FRASE CONTÍNUA (v2.102 — pedido do dono) ──
  centerSpaced(W / 2, 142, 27, 'F2', L.title, 5, DARK)
  center(W / 2, 163, 10.5, 'F1', input.kind === 'path' ? L.subtitlePath : L.subtitleCourse, '0.45 0.45 0.45')
  // «Certifica-se de que» abre a frase…
  center(W / 2, 191, 9.5, 'F1', L.certifiesThat, '0.45 0.45 0.45')
  // nome do estudante (grande; trunca para caber numa linha)
  const student = input.student || '—'
  center(W / 2, 223, 27, 'F2', student.length > 44 ? `${student.slice(0, 43)}…` : student, DARK)
  // …e o conector liga o nome à caixa do curso («concluiu com sucesso o curso»)
  center(W / 2, 252, 10.5, 'F1', input.kind === 'path' ? L.completedPath : L.completedCourse, '0.45 0.45 0.45')

  // curso/trilha numa CAIXA destacada com barra lateral laranja (v2.102: desceu
  // 24 pt — ocupa o espaço do corpo antigo, que saiu)
  const course = input.course || '—'
  const courseTxt = course.length > 72 ? `${course.slice(0, 71)}…` : course
  ops.push(`${ORANGE_WASH} rg ${(W / 2 - 270).toFixed(2)} ${(H - 300).toFixed(2)} 540 34 re f`)
  ops.push(`${ORANGE} rg ${(W / 2 - 270).toFixed(2)} ${(H - 300).toFixed(2)} 5 34 re f`)
  center(W / 2, 288, 13.5, 'F2', courseTxt, DARK)
  // carga horária + nota final (opt-in do formador)
  // v2.101: separador decimal segue o idioma do documento (en = ponto)
  const dec = toDocLang(input.lang) === 'en' ? '.' : ','
  const extras: string[] = []
  if (input.workload && input.workload > 0) extras.push(`${L.workload}: ${input.workload}h`)
  if (input.finalGrade != null) extras.push(`${L.finalGrade}: ${String(input.finalGrade).replace('.', dec)}%`)
  if (extras.length) center(W / 2, 336, 9.5, 'F1', extras.join('   ·   '), '0.35 0.35 0.35')

  // ── banda inferior: data+serial | SELO | QR | assinaturas ──
  text(88, 382, 8, 'F1', L.issuedOn, '0.45 0.45 0.45')
  text(88, 398, 13, 'F2', input.issuedStr || '-', DARK)
  text(88, 426, 8, 'F1', L.serial, '0.45 0.45 0.45')
  text(88, 441, 9, 'F3', input.serial || '')

  // SELO de autenticidade (vectorial) — entre o serial e o QR
  ops.push(sealOps(258, H - 405, 33, ORANGE_WASH, ORANGE))

  const QR_PT = 70
  const qrX = 340 // QR mais à esquerda — as assinaturas precisam da direita
  const qrTop = 372
  {
    const m = await qrMatrix(input.verifyUrl)
    ops.push(qrOps(m, qrX, qrTop, QR_PT, y))
  }
  center(qrX + QR_PT / 2, 457, 7.5, 'F1', L.qrHint, '0.45 0.45 0.45')

  // assinaturas: FORMADOR | DIREÇÃO (nomes em MANUSCRITO) — v2.101: colunas
  // mais à direita e nome a 17pt (22pt sobrepunha o QR e a moldura)
  const colL = 588
  const colR = 750
  const lineW = 118
  const nameTop = 396
  const lineTop = 424
  const capTop = 438
  // a fonte manuscrita SÓ existe quando o TTF foi embutido (fallback: bold)
  const FS: 'F5' | 'F2' = ttf ? 'F5' : 'F2'
  const sig = (cx: number, name: string, caption: string) => {
    if (name) center(cx, nameTop, 17, FS, name)
    else center(cx, nameTop, 10, 'F1', L.sigEmpty, '0.6 0.6 0.6')
    ops.push(`0.35 0.35 0.35 RG 0.7 w ${(cx - lineW / 2).toFixed(2)} ${y(lineTop)} m ${(cx + lineW / 2).toFixed(2)} ${y(lineTop)} l S`)
    center(cx, capTop, 8.5, 'F1', caption, '0.45 0.45 0.45')
  }
  sig(colL, input.instructor || '', L.instructor)
  sig(colR, input.signatoryName || CEO_FALLBACK, input.signatoryRole || L.dgRole)

  // ── carimbo (logo SEMI-TRANSPARENTE sobre a assinatura da direção) ──
  if (stampImg) {
    const sh = 84
    const sw = (sh * stampImg.w) / stampImg.h
    ops.push(drawImageOp('ImStamp', colR - sw / 2 + 10, 354, sw, sh, y))
  }

  // ── rodapé ──
  text(28, 566, 7.5, 'F1', `Carsai LMS · ${L.footer}`, '0.55 0.55 0.55')
  {
    const ft = 'Carsai Mozambique · CarsaiDev'
    const fw = helvWidth(wa(ft), 8, true)
    text(W - 28 - fw, 566, 8, 'F2', ft, DARK)
  }

  // ── montagem ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  if (markImg) xobj.push(`/ImMark ${addJpegObject(builder, markImg)} 0 R`)
  if (logoImg) xobj.push(`/ImLogo ${addJpegObject(builder, logoImg)} 0 R`)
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
