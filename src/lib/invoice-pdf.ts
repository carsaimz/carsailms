// Carsai LMS — v2.98.0: Factura em PDF REAL, gerado no próprio navegador
// PT: o dono pediu «botões de baixar PDF e imprimir» — o print devolvia papel
//     em branco (CSS print global) e não existia descarga. Sem dependências
//     novas (padrão do projecto): construímos o PDF à mão (spec 1.4 — catálogo,
//     página A4, stream de conteúdo, xref). Tipografia Helvetica/Helvetica-Bold
//     + Courier (montado, alinhamento perfeito dos valores). Codificação
//     WinAnsi (latin-1): acentos PT/FR/ES ok; caracteres fora (CJK/árabe,
//     aspas tipográficas, travessões) são normalizados ou substituídos por
//     «?» — rótulos fixos em PORTUGUÊS (documento fiscal em Moçambique).
// EN: Real invoice PDF built in-browser, zero dependencies (PDF 1.4 by hand),
//     WinAnsi encoding, fixed Portuguese fiscal labels.
'use client'

export interface InvoicePdfInput {
  orgName: string; orgNif: string; orgAddress: string; footerNote: string
  number: string; dateStr: string; currency: string
  buyerName: string; buyerEmail: string
  itemTitle: string; amountStr: string
  subtotalStr: string | null; taxLabel: string | null; taxAmountStr: string | null
  method: string; reference: string
  // v2.99: tipo do documento (Inscrição / Certificado / Premium / Doação) —
  // o dono define «factura» como QUALQUER documento da plataforma e quer o tipo visível
  typeLabel?: string | null
}

const A4W = 595.28
const A4H = 841.89
const ML = 56 // margem esquerda
const MR = 56 // margem direita (x máximo = A4W - MR)

/** Normaliza para WinAnsi imprimível e escapa ( ) \ do literal PDF. */
function wa(s: string): string {
  return (s || '')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\u00A1-\u00FF]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

/** Largura de texto Courier = 0.6 em por caractere (monoespaçada). */
const courierW = (len: number, size: number) => len * 0.6 * size

export function buildInvoicePdfUrl(input: InvoicePdfInput): string {
  const ops: string[] = []
  const y = (top: number) => (A4H - top).toFixed(2) // mede do topo (mais legível)

  const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, gray = 0) => {
    ops.push(`BT /${font} ${size} Tf ${gray} ${gray} ${gray} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  // texto a CORES (ex.: selo «PAGO» verde)
  const colorText = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, rgb: [number, number, number]) => {
    ops.push(`BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  const textRight = (right: number, top: number, size: number, s: string, font: 'F1' | 'F2' | 'F3' = 'F3', gray = 0) => {
    // valores em Courier (largura exacta) — alinhado à direita do bloco
    const w = font === 'F3' ? courierW(wa(s).length, size) : wa(s).length * 0.5 * size
    text(right - w, top, size, font, s, gray)
  }
  const hline = (x1: number, x2: number, top: number, gray = 0.8, wLine = 0.8) => {
    ops.push(`${gray} ${gray} ${gray} RG ${wLine} w ${x1.toFixed(2)} ${y(top)} m ${x2.toFixed(2)} ${y(top)} l S`)
  }
  const rect = (x: number, top: number, w: number, h: number, gray = 0.94) => {
    ops.push(`${gray} ${gray} ${gray} rg ${x.toFixed(2)} ${(A4H - top - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
  }

  // ── cabeçalho ──────────────────────────────────────────────────────────
  // v2.99: LAYOUT REFEITO — antes, a coluna direita (FACTURA/número/DATA/PAGO)
  // era encadeada na ALTURA do bloco esquerdo (hdrY = top+2) e o selo PAGO a
  // hdrY+45 descia PARA DENTRO da banda CLIENTE/DETALHES → data, «DETALHES» e
  // «PAGO» ficavam empilhados/colidindo. Agora a coluna direita tem POSIÇÃO
  // FIXA (66–121) e a regra + banda CLIENTE/DETALHES começam SEMPRE abaixo
  // do máximos das duas colunas — impossível colidir.
  const right = A4W - MR
  text(ML, 66, 15, 'F2', input.orgName || 'Carsai LMS')
  let top = 84
  for (const line of String(input.orgAddress || '').split('\n').slice(0, 4)) {
    if (line.trim()) text(ML, top, 9, 'F1', line, 0.42)
    top += 12
  }
  if (input.orgNif) { text(ML, top, 9, 'F1', `NIF: ${input.orgNif}`, 0.42); top += 12 }
  // coluna direita FIXA (não depende do bloco esquerdo)
  textRight(right, 66, 8, 'F A C T U R A', 'F1', 0.5)
  textRight(right, 81, 11, input.number || '', 'F3')
  textRight(right, 99, 9, input.dateStr || '', 'F1', 0.42)
  colorText(right - wa('P A G O').length * 0.5 * 9, 116, 9, 'F2', 'P A G O', [0, 0.55, 0.3])
  const RIGHT_BOTTOM = 125 // base do selo PAGO (116) + ~9 pt de fonte
  const ruleY = Math.max(top + 14, RIGHT_BOTTOM + 7, 132)
  hline(ML, right, ruleY, 0.75, 1)

  // ── cliente + detalhes ────────────────────────────────────────────────
  let yb = ruleY + 24
  text(ML, yb, 8, 'F1', 'CLIENTE', 0.5)
  textRight(right, yb, 8, 'DETALHES', 'F1', 0.5)
  yb += 15
  text(ML, yb, 10.5, 'F2', input.buyerName || '-')
  yb += 13
  if (input.buyerEmail) { text(ML, yb, 9, 'F1', input.buyerEmail, 0.42); yb += 12 }
  // coluna DETALHES: Tipo (v2.99) + Metodo + Referencia — deslocamentos FIXOS
  // (antes encadeavam no email e cruzavam o nome do cliente)
  let yr = yb - (input.buyerEmail ? 12 : 0)
  if (input.typeLabel) { textRight(right, yr, 9, `Tipo: ${input.typeLabel}`, 'F1'); yr += 13 }
  textRight(right, yr, 9, `Metodo: ${input.method || '-'}`, 'F1')
  yr += 13
  if (input.reference) textRight(right, yr, 9, `Referencia: ${input.reference}`, 'F1', 0.42)
  // a tabela começa abaixo do MAIOR das duas colunas (cliente vs detalhes)
  const bandBottom = Math.max(yb, yr + 10)
  let yt = bandBottom + 14
  rect(ML, yt, right - ML, 20, 0.93)
  text(ML + 10, yt + 14, 9, 'F2', 'ITEM')
  textRight(right - 10, yt + 14, 9, `VALOR (${input.currency || 'MZN'})`, 'F2')
  yt += 20
  // linha do item (trunca a ~66 chars — cabe na largura com folga)
  const item = input.itemTitle || '-'
  text(ML + 10, yt + 16, 10, 'F1', item.length > 66 ? `${item.slice(0, 65)}...` : item)
  textRight(right - 10, yt + 16, 10, input.amountStr)
  yt += 30
  if (input.subtotalStr && input.taxLabel && input.taxAmountStr) {
    text(ML + 10, yt + 12, 9, 'F1', 'Subtotal', 0.42)
    textRight(right - 10, yt + 12, 9, input.subtotalStr, 'F3', 0.42)
    yt += 24
    text(ML + 10, yt + 12, 9, 'F1', input.taxLabel, 0.42)
    textRight(right - 10, yt + 12, 9, input.taxAmountStr, 'F3', 0.42)
    yt += 24
  }
  rect(ML, yt, right - ML, 24, 0.96)
  text(ML + 10, yt + 16, 11, 'F2', 'TOTAL')
  textRight(right - 10, yt + 16, 11, input.amountStr)
  yt += 24
  hline(ML, right, yt + 10, 0.75, 1)

  // ─- rodapé fiscal ─────────────────────────────────────────────────────
  let yf = yt + 34
  if (input.footerNote) {
    for (const line of String(input.footerNote).split('\n').slice(0, 3)) {
      if (line.trim()) { text(A4W / 2 - (wa(line).length * 0.5 * 8) / 2, yf, 8, 'F1', line, 0.45); yf += 11 }
    }
  }
  text(A4W / 2 - (wa('Processado por Carsai LMS').length * 0.5 * 8) / 2, Math.max(yf, A4H - 40), 8, 'F1', 'Processado por Carsai LMS', 0.55)

  // ── montagem do PDF ───────────────────────────────────────────────────
  const stream = ops.join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4W.toFixed(2)} ${A4H.toFixed(2)}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>',
  ]
  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'
  const offsets: number[] = []
  objs.forEach((o, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xrefPos = pdf.length
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (const off of offsets) pdf += `${String(off).padStart(10, '0')} 00000 n \n`
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`

  // latin-1 → bytes → base64 (todos os chars estão em 0-255)
  let bin = ''
  for (let i = 0; i < pdf.length; i++) bin += String.fromCharCode(pdf.charCodeAt(i) & 0xff)
  return `data:application/pdf;base64,${btoa(bin)}`
}
