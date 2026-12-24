// Carsai Academy — v2.144.0 (AZ): HISTÓRICO ESCOLAR do membro em PDF REAL.
// PT: documento do PRÓPRIO utilizador (rota autenticada /api/transcript/pdf —
//     diferente do certificado, que é público por serial). Lista TODAS as
//     inscrições (concluídas e em curso) com nota final, serial do
//     certificado e data de emissão, mais resumo e QR do perfil público.
//     Mesmo padrão artesanal sem dependências da factura v2.98/certificado
//     v2.100 (pdf-core, WinAnsi, rótulos ×6 idiomas latinos — ar/zh → pt),
//     PAGINADO: cada página tem o cabeçalho da tabela repetido e o rodapé
//     com «Página X de Y».
// EN: member academic transcript PDF — authenticated route, all enrolments
//     with grades and certificate serials, summary + public-profile QR,
//     dependency-free hand-rolled PDF (same core as invoice/certificate),
//     paginated with repeated table header and page numbers.
import { PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg, addJpegObject, drawImageOp, qrMatrix, qrOps } from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { TRANSCRIPT_LABELS, toDocLang, type DocLang } from './doc-labels.ts'

export interface TranscriptRow {
  title: string
  completed: boolean
  /** nota final 0–20 do certificado (null = ainda sem nota) */
  grade: number | null
  certSerial: string | null
  /** data de emissão do certificado (já formatada) ou null */
  issuedStr: string | null
}

export interface TranscriptPdfInput {
  student: string
  email: string
  memberSinceStr: string
  memberNo: string
  rows: TranscriptRow[]
  /** URL do perfil público — vai no QR */
  profileUrl: string
  issuedStr: string
  docNo: string
  lang?: DocLang | string | null
  assetBase?: string
}

const A4W = 595.28
const A4H = 841.89
const ML = 56
const MR = 56
const RIGHT = A4W - MR
const ORANGE: [number, number, number] = [0.918, 0.345, 0.047]

// geometria da tabela — colunas: CURSO 204 | ESTADO 60 | NOTA (dir @ ML+330) |
// CERTIFICADO 110 | EMITIDO (dir @ RIGHT-6)
const T_COLS = { course: ML + 6, status: ML + 216, cert: ML + 342 }
const T_COURSE_W = 204
const T_GRADE_RIGHT = ML + 330  // nota e cabeçalho NOTA alinhados à direita aqui
const T_CERT_RIGHT = ML + 452   // fim da coluna serial (largura máx. 110)
const T_ISSUED_RIGHT = RIGHT - 6
const T_ISSUED_LEFT = ML + 428  // largura disponível da data ≈ 49 pt (não colide: serial acaba @452)
const ROW_H = 21
const ROWS_TOP_P1 = 250 // topo da 1.ª linha (deixa o bloco do membro acima)
const ROWS_TOP_PN = 118 // topo da 1.ª linha nas páginas de continuação
const ROWS_BOTTOM = 726 // resumo/rodapé ficam abaixo

const fmtGrade = (g: number | null): string => g == null ? '—' : `${(Math.round(g * 10) / 10).toFixed(1).replace('.', ',')}/20`

/** Trunca com «...» para caber na largura (Helvetica regular). */
function fit(s: string, maxW: number, size: number): string {
  const t = wa(s)
  if (helvWidth(t, size) <= maxW) return t
  let out = t
  while (out.length > 1 && helvWidth(`${out}...`, size) > maxW) out = out.slice(0, -1)
  return `${out}...`
}

export async function buildTranscriptPdfUrl(input: TranscriptPdfInput): Promise<string> {
  const L = TRANSCRIPT_LABELS[toDocLang(input.lang)]
  const base = input.assetBase || ''
  const rows = input.rows || []

  // ── assets (falha suave — sem logo/marca o PDF continua válido) ──
  const logoImg = await loadJpeg('/brand/logo-print.jpg', base).catch(() => null)
  const markImg = await loadJpeg('/brand/logo-watermark.jpg', base).catch(() => null)
  const qr = await qrMatrix(input.profileUrl).catch(() => null)

  // ── paginação ────────────────────────────────────────────────────────────
  const perPage1 = Math.max(1, Math.floor((ROWS_BOTTOM - ROWS_TOP_P1) / ROW_H))
  const perPageN = Math.max(1, Math.floor((ROWS_BOTTOM - ROWS_TOP_PN) / ROW_H))
  const chunks: TranscriptRow[][] = []
  if (rows.length === 0) chunks.push([])
  else {
    chunks.push(rows.slice(0, perPage1))
    for (let i = perPage1; i < rows.length; i += perPageN) chunks.push(rows.slice(i, i + perPageN))
  }
  const total = chunks.length

  // ── objectos partilhados — a ORDEM de add fixa os números de referência ──
  const builder = new PdfBuilder()
  // cada loadJpeg acrescenta 1 XObject (DCTDecode passthrough)
  const markRef = markImg ? addJpegObject(builder, markImg) : null
  const logoRef = logoImg ? addJpegObject(builder, logoImg) : null
  const f1 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const f2 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const f3 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>')

  const courierW = (n: number, size: number) => n * 0.6 * size

  // ── páginas ─────────────────────────────────────────────────────────────
  const pageRefs: number[] = []
  const completedCount = rows.filter((r) => r.completed).length
  const certsCount = rows.filter((r) => r.certSerial).length
  // o objecto /Pages vem DEPOIS das páginas — o número é conhecido: cada
  // página acrescenta 2 objectos (conteúdo + página) e f3 é o último partilhado
  const pagesNum = f3 + 2 * total + 1

  for (let p = 0; p < total; p++) {
    const ops: string[] = []
    const y = (top: number) => (A4H - top).toFixed(2)
    const first = p === 0
    const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, gray = 0) => {
      ops.push(`BT /${font} ${size} Tf ${gray} ${gray} ${gray} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
    }
    const colorText = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, rgb: [number, number, number]) => {
      ops.push(`BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
    }
    const rightText = (right: number, top: number, size: number, s: string, font: 'F1' | 'F2' | 'F3' = 'F3', gray = 0) => {
      const w = font === 'F3' ? courierW(wa(s).length, size) : helvWidth(wa(s), size, font === 'F2')
      text(right - w, top, size, font, s, gray)
    }
    const hline = (x1: number, x2: number, top: number, gray = 0.8, wLine = 0.8) => {
      ops.push(`${gray} ${gray} ${gray} RG ${wLine} w ${x1.toFixed(2)} ${y(top)} m ${x2.toFixed(2)} ${y(top)} l S`)
    }
    const rect = (x: number, top: number, w: number, h: number, gray = 0.94) => {
      ops.push(`${gray} ${gray} ${gray} rg ${x.toFixed(2)} ${(A4H - top - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
    }

    // marca d'água — PRIMEIRA operação (fundo)
    if (markImg && markRef) {
      const wmH = 330
      const wmW = (wmH * markImg.w) / markImg.h
      ops.push(drawImageOp('ImMark', (A4W - wmW) / 2, (A4H - wmH) / 2 + 16, wmW, wmH, y))
    }

    // ── cabeçalho ──
    if (first) {
      const LOGO_H = 40
      let nameX = ML
      if (logoImg && logoRef) {
        const lw = (LOGO_H * logoImg.w) / logoImg.h
        ops.push(drawImageOp('ImLogo', ML, 60, lw, LOGO_H, y))
        nameX = ML + lw + 10
      }
      text(nameX, 66, 15, 'F2', 'Carsai Academy')
      text(nameX, 82, 8.5, 'F1', 'carsailms.vercel.app', 0.42)
      const spaced = (s: string) => s.split('').join(' ')
      rightText(RIGHT, 62, 12.5, spaced(L.title), 'F2')
      const dn = `${L.docNo}: ${input.docNo}`
      text(RIGHT - courierW(wa(dn).length, 8.5), 84, 8.5, 'F3', dn, 0.32)
      const is = `${L.issuedOn}: ${input.issuedStr}`
      text(RIGHT - courierW(wa(is).length, 8.5), 96, 8.5, 'F3', is, 0.32)
    } else {
      text(ML, 58, 10, 'F2', 'Carsai Academy')
      rightText(RIGHT, 58, 10, `${L.title} (${L.contOf})`, 'F2', 0.25)
      text(ML, 74, 9, 'F1', `${L.student}: ${fit(input.student, 250, 9)}`, 0.32)
    }
    hline(ML, RIGHT, 108, 0.75, 0.8)
    ops.push(`${ORANGE[0]} ${ORANGE[1]} ${ORANGE[2]} RG 2.2 w ${ML.toFixed(2)} ${y(110.5)} m ${RIGHT.toFixed(2)} ${y(110.5)} l S`)

    // ── bloco do membro (só na 1.ª página) ──
    if (first) {
      rect(ML, 126, RIGHT - ML, 68, 0.955)
      const col2 = ML + 250
      const field = (x: number, top: number, label: string, value: string, mono = false) => {
        text(x, top, 7.5, 'F1', label.toUpperCase(), 0.45)
        if (mono) text(x, top + 14, 10, 'F3', wa(value))
        else text(x, top + 14, 11, 'F2', fit(value, RIGHT - x - 14, 11))
      }
      field(ML + 12, 138, L.student, input.student)
      field(col2, 138, L.email, fit(input.email, RIGHT - col2 - 14, 11))
      field(ML + 12, 168, L.memberSince, input.memberSinceStr)
      field(col2, 168, L.memberNo, input.memberNo, true)
    }

    // ── cabeçalho da tabela (repetido em todas as páginas) ──
    const tableTop = first ? ROWS_TOP_P1 - 34 : ROWS_TOP_PN - 24
    rect(ML, tableTop, RIGHT - ML, 20, 0.90)
    text(T_COLS.course, tableTop + 6.5, 8.5, 'F2', L.colCourse, 0.18)
    text(T_COLS.status, tableTop + 6.5, 8.5, 'F2', L.colStatus, 0.18)
    rightText(T_GRADE_RIGHT, tableTop + 6.5, 8.5, L.colGrade, 'F2', 0.18)
    text(T_COLS.cert, tableTop + 6.5, 8.5, 'F2', L.colCert, 0.18)
    rightText(T_ISSUED_RIGHT, tableTop + 6.5, 8.5, L.colIssued, 'F2', 0.18)

    // ── linhas ──
    const chunk = chunks[p]
    let ry = tableTop + 20
    if (chunk.length === 0 && first) {
      text(ML + 8, ry + 16, 9.5, 'F1', L.noCourses, 0.4)
      ry += ROW_H
    }
    for (let i = 0; i < chunk.length; i++) {
      const r = chunk[i]
      if (i % 2 === 1) rect(ML, ry, RIGHT - ML, ROW_H, 0.972)
      hline(ML, RIGHT, ry + ROW_H, 0.88, 0.5)
      text(T_COLS.course, ry + 7, 9, 'F1', fit(r.title, T_COURSE_W, 9))
      colorText(T_COLS.status, ry + 7, 8.5, 'F2', r.completed ? L.completed : L.inProgress,
        r.completed ? [0.10, 0.46, 0.26] : [0.72, 0.45, 0.05])
      const g = fmtGrade(r.grade)
      rightText(T_GRADE_RIGHT, ry + 7, 9, g, 'F3', r.grade == null ? 0.5 : 0)
      if (r.certSerial) {
        const ser = wa(r.certSerial)
        let out = ser
        while (out.length > 1 && courierW(out.length, 8) > T_CERT_RIGHT - T_COLS.cert) out = out.slice(0, -1)
        text(T_COLS.cert, ry + 7, 8, 'F3', out === ser ? ser : `${out}...`, 0.2)
      } else {
        text(T_COLS.cert, ry + 7, 8, 'F1', '—', 0.55)
      }
      if (r.issuedStr) {
        const is = wa(r.issuedStr)
        let out = is
        while (out.length > 1 && helvWidth(out, 8) > T_ISSUED_RIGHT - T_ISSUED_LEFT) out = out.slice(0, -1)
        rightText(T_ISSUED_RIGHT, ry + 7, 8, out === is ? is : `${out}...`, 'F1', 0.28)
      } else {
        rightText(T_ISSUED_RIGHT, ry + 7, 8, '—', 'F1', 0.55)
      }
      ry += ROW_H
    }

    // ── resumo + QR (última página) ──
    if (p === total - 1) {
      const sumTop = ry + 18
      const boxH = 74
      rect(ML, sumTop, RIGHT - ML, boxH, 0.955)
      text(ML + 12, sumTop + 10, 8.5, 'F2', L.summary, 0.25)
      const statW = (RIGHT - ML - 96) / 3
      const stat = (i: number, label: string, value: string) => {
        const x = ML + 12 + i * statW
        text(x, sumTop + 28, 7.5, 'F1', label.toUpperCase(), 0.45)
        text(x, sumTop + 42, 17, 'F2', value)
      }
      stat(0, L.completedN, String(completedCount))
      stat(1, L.inProgressN, String(rows.length - completedCount))
      stat(2, L.certsN, String(certsCount))
      if (qr) {
        const pt = 58
        ops.push(qrOps(qr, RIGHT - pt - 10, sumTop + 8, pt, y))
        text(RIGHT - pt - 10, sumTop + boxH - 2, 6.5, 'F1', L.qrHint, 0.4)
      }
    }

    // ── rodapé (todas as páginas) — nota em DUAS linhas ──
    hline(ML, RIGHT, 792, 0.75, 0.8)
    const noteFull = wa(L.docNote)
    let l1 = noteFull
    while (l1.length > 1 && helvWidth(l1, 7) > 420) l1 = l1.slice(0, -1)
    const cut = l1.lastIndexOf(' ')
    if (cut > 40 && helvWidth(noteFull, 7) > 420) l1 = l1.slice(0, cut)
    const l2 = noteFull.slice(l1.length).trim()
    text(ML, 800, 7, 'F1', l1, 0.42)
    if (l2) text(ML, 810, 7, 'F1', l2.slice(0, 160), 0.42)
    const pg = total > 1 ? `${L.page} ${p + 1}/${total}` : `${L.page} 1`
    rightText(RIGHT, 800, 7.5, pg, 'F1', 0.32)

    // ── objectos da página ──
    const stream = ops.join('\n')
    const content = builder.add(`<< /Length ${stream.length} >>`, latin1Bytes(stream))
    const xobjs = [
      markRef ? `/ImMark ${markRef} 0 R` : null,
      logoRef ? `/ImLogo ${logoRef} 0 R` : null,
    ].filter(Boolean).join(' ')
    const page = builder.add(
      `<< /Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 ${A4W.toFixed(2)} ${A4H.toFixed(2)}] ` +
      `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >>` +
      (xobjs ? ` /XObject << ${xobjs} >>` : '') +
      ` >> /Contents ${content} 0 R >>`,
    )
    pageRefs.push(page)
  }

  const pages = builder.add(`<< /Type /Pages /Kids [${pageRefs.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageRefs.length} >>`)
  const catalog = builder.add(`<< /Type /Catalog /Pages ${pages} 0 R >>`)
  return bytesToDataUrl(builder.build(catalog))
}
