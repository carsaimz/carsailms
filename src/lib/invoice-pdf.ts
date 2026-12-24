// Carsai Academy — v2.98.0: Factura em PDF REAL, gerado no próprio navegador
// PT: requisito: «botões de baixar PDF e imprimir» — o print devolvia papel
//     em branco (CSS print global) e não existia descarga. Sem dependências
//     novas (padrão do projecto): construímos o PDF à mão (spec 1.4 — catálogo,
//     página A4, stream de conteúdo, xref). Tipografia Helvetica/Helvetica-Bold
//     + Courier (montado, alinhamento perfeito dos valores). Codificação
//     WinAnsi (latin-1): acentos PT/FR/ES ok; caracteres fora (CJK/árabe,
//     aspas tipográficas, travessões) são normalizados ou substituídos por
//     «?» — rótulos fixos em PORTUGUÊS (documento fiscal em Moçambique).
// v2.99: layout da coluna direita em posição FIXA (fim do empilhamento).
// v2.100.0 (regra: «nome e logo em todo documento» + marca d'água):
//     • LOGO da marca no cabeçalho (JPEG /DCTDecode passthrough — zero deps)
//     • MARCA D'ÁGUA preto e branco (logo cinza claro, primeira operação = fundo)
//     • núcleo partilhado src/lib/pdf-core.ts (assembler binário + xref em bytes)
//     • ASSÍNCRONA: busca os assets /brand antes de montar — degrada sem logo
// v2.101: RÓTULOS TRADUZIDOS (DocLang — pt/en/es/fr/de/sw, doc-labels.ts);
//     geometria INTACTA (as 14 invariantes de coordenadas mantêm-se) — o idioma
//     só troca o TEXTO dos rótulos. Padrão: pt (documento fiscal original).
// EN: Real invoice PDF built in-browser, zero dependencies (PDF 1.4 by hand),
//     WinAnsi encoding, translated labels (6 Latin-script languages), brand logo
//     + B&W watermark. Geometry unchanged since v2.99.
'use client'

import { PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg, addJpegObject, drawImageOp } from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { INVOICE_LABELS, toDocLang, type DocLang } from './doc-labels.ts'

export interface InvoicePdfInput {
  orgName: string; orgNif: string; orgAddress: string; footerNote: string
  number: string; dateStr: string; currency: string
  buyerName: string; buyerEmail: string
  itemTitle: string; amountStr: string
  subtotalStr: string | null; taxLabel: string | null; taxAmountStr: string | null
  method: string; reference: string
  // v2.99: tipo do documento (Inscrição / Certificado / Premium / Doação) —
  // o requisito define «factura» como QUALQUER documento da plataforma e quer o tipo visível
  typeLabel?: string | null
  // v2.100: base para buscar assets (testes node usam file://; vazio = mesma origem)
  assetBase?: string
  // v2.101: idioma dos RÓTULOS (regra: baixar pede idioma; nomes mantêm o original)
  lang?: DocLang | string | null
}

const A4W = 595.28
const A4H = 841.89
const ML = 56 // margem esquerda
const MR = 56 // margem direita (x máximo = A4W - MR)

export async function buildInvoicePdfUrl(input: InvoicePdfInput): Promise<string> {
  const ops: string[] = []
  const y = (top: number) => (A4H - top).toFixed(2) // mede do topo (mais legível)
  const base = input.assetBase || ''
  // v2.101: rótulos do idioma escolhido (fallback pt)
  const L = INVOICE_LABELS[toDocLang(input.lang)]
  /** «FACTURA» → «F A C T U R A» (títulos espalhados como na v2.98). */
  const spaced = (s: string) => s.split('').join(' ')

  const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, gray = 0) => {
    ops.push(`BT /${font} ${size} Tf ${gray} ${gray} ${gray} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  // texto a CORES (ex.: selo «PAGO» verde)
  const colorText = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, rgb: [number, number, number]) => {
    ops.push(`BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg 1 0 0 1 ${x.toFixed(2)} ${y(top)} Tm (${wa(s)}) Tj ET`)
  }
  const textRight = (right: number, top: number, size: number, s: string, font: 'F1' | 'F2' | 'F3' = 'F3', gray = 0) => {
    // valores em Courier (largura exacta) — alinhado à direita do bloco
    const w = font === 'F3' ? courierW(wa(s).length, size) : helvWidth(wa(s), size, font === 'F2')
    text(right - w, top, size, font, s, gray)
  }
  const textCenter = (cx: number, top: number, size: number, s: string, font: 'F1' | 'F2' | 'F3', gray = 0) => {
    const w = font === 'F3' ? courierW(wa(s).length, size) : helvWidth(wa(s), size, font === 'F2')
    text(cx - w / 2, top, size, font, s, gray)
  }
  const hline = (x1: number, x2: number, top: number, gray = 0.8, wLine = 0.8) => {
    ops.push(`${gray} ${gray} ${gray} RG ${wLine} w ${x1.toFixed(2)} ${y(top)} m ${x2.toFixed(2)} ${y(top)} l S`)
  }
  const rect = (x: number, top: number, w: number, h: number, gray = 0.94) => {
    ops.push(`${gray} ${gray} ${gray} rg ${x.toFixed(2)} ${(A4H - top - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
  }

  // ── assets (falha suave: sem rede/asset o PDF continua válido) ──
  let logoImg: Awaited<ReturnType<typeof loadJpeg>> | null = null
  let markImg: Awaited<ReturnType<typeof loadJpeg>> | null = null
  const rLogo = loadJpeg('/brand/logo-print.jpg', base).catch(() => null)
  const rMark = loadJpeg('/brand/logo-watermark.jpg', base).catch(() => null)
  logoImg = await rLogo
  markImg = await rMark

  // ── marca d'água no FUNDO — primeira operação do stream ──
  const wmOps: string[] = []
  if (markImg) {
    const wmH = 330
    const wmW = (wmH * markImg.w) / markImg.h
    wmOps.push(drawImageOp('ImMark', (A4W - wmW) / 2, (A4H - wmH) / 2 + 16, wmW, wmH, y))
  }

  // ── cabeçalho ──────────────────────────────────────────────────────────
  // v2.99: a coluna direita (FACTURA/número/DATA/PAGO) tem POSIÇÃO FIXA
  // (66–121) e a regra + banda CLIENTE/DETALHES começam SEMPRE abaixo do
  // máximo das duas colunas — impossível colidir.
  // v2.100: LOGO à esquerda; endereço/NIF indentados alinhados com o nome.
  const right = A4W - MR
  const LOGO_H = 40
  let nameX = ML
  if (logoImg) {
    const lw = (LOGO_H * logoImg.w) / logoImg.h
    ops.push(drawImageOp('ImLogo', ML, 60, lw, LOGO_H, y))
    nameX = ML + lw + 10
  }
  // v2.103 (regra): a factura é um documento da PLATAFORMA — o emissor é sempre
  // «Carsai Academy» (o org.name da BD podia estar com o nome do projecto-mãe)
  text(nameX, 66, 15, 'F2', 'Carsai Academy')
  const addrX = logoImg ? nameX : ML
  let top = 84
  for (const line of String(input.orgAddress || '').split('\n').slice(0, 4)) {
    if (line.trim()) text(addrX, top, 9, 'F1', line, 0.42)
    top += 12
  }
  if (input.orgNif) { text(addrX, top, 9, 'F1', `NIF: ${input.orgNif}`, 0.42); top += 12 }
  // coluna direita FIXA (não depende do bloco esquerdo)
  const docTitle = spaced(L.docTitle)
  const paid = spaced(L.paid)
  textRight(right, 66, 8, docTitle, 'F1', 0.5)
  textRight(right, 81, 11, input.number || '', 'F3')
  textRight(right, 99, 9, input.dateStr || '', 'F1', 0.42)
  colorText(right - wa(paid).length * 0.5 * 9, 116, 9, 'F2', paid, [0, 0.55, 0.3])
  const RIGHT_BOTTOM = 125 // base do selo PAGO (116) + ~9 pt de fonte
  const ruleY = Math.max(top + 14, RIGHT_BOTTOM + 7, 132)
  hline(ML, right, ruleY, 0.75, 1)

  // ── cliente + detalhes ────────────────────────────────────────────────
  let yb = ruleY + 24
  text(ML, yb, 8, 'F1', L.client, 0.5)
  textRight(right, yb, 8, L.details, 'F1', 0.5)
  yb += 15
  text(ML, yb, 10.5, 'F2', input.buyerName || '-')
  yb += 13
  if (input.buyerEmail) { text(ML, yb, 9, 'F1', input.buyerEmail, 0.42); yb += 12 }
  // coluna DETALHES: Tipo (v2.99) + Metodo + Referencia — deslocamentos FIXOS
  let yr = yb - (input.buyerEmail ? 12 : 0)
  if (input.typeLabel) { textRight(right, yr, 9, `${L.type}: ${input.typeLabel}`, 'F1'); yr += 13 }
  textRight(right, yr, 9, `${L.method}: ${input.method || '-'}`, 'F1')
  yr += 13
  if (input.reference) textRight(right, yr, 9, `${L.reference}: ${input.reference}`, 'F1', 0.42)
  // a tabela começa abaixo do MAIOR das duas colunas (cliente vs detalhes)
  const bandBottom = Math.max(yb, yr + 10)
  let yt = bandBottom + 14
  rect(ML, yt, right - ML, 20, 0.93)
  text(ML + 10, yt + 14, 9, 'F2', L.item)
  textRight(right - 10, yt + 14, 9, `${L.value} (${input.currency || 'MZN'})`, 'F2')
  yt += 20
  // linha do item (trunca a ~66 chars — cabe na largura com folga)
  const item = input.itemTitle || '-'
  text(ML + 10, yt + 16, 10, 'F1', item.length > 66 ? `${item.slice(0, 65)}...` : item)
  textRight(right - 10, yt + 16, 10, input.amountStr)
  yt += 30
  if (input.subtotalStr && input.taxLabel && input.taxAmountStr) {
    text(ML + 10, yt + 12, 9, 'F1', L.subtotal, 0.42)
    textRight(right - 10, yt + 12, 9, input.subtotalStr, 'F3', 0.42)
    yt += 24
    text(ML + 10, yt + 12, 9, 'F1', input.taxLabel, 0.42)
    textRight(right - 10, yt + 12, 9, input.taxAmountStr, 'F3', 0.42)
    yt += 24
  }
  rect(ML, yt, right - ML, 24, 0.96)
  text(ML + 10, yt + 16, 11, 'F2', L.total)
  textRight(right - 10, yt + 16, 11, input.amountStr)
  yt += 24
  hline(ML, right, yt + 10, 0.75, 1)

  // ─- rodapé fiscal ─────────────────────────────────────────────────────
  let yf = yt + 34
  if (input.footerNote) {
    for (const line of String(input.footerNote).split('\n').slice(0, 3)) {
      if (line.trim()) { textCenter(A4W / 2, yf, 8, line, 'F1', 0.45); yf += 11 }
    }
  }
  textCenter(A4W / 2, Math.max(yf, A4H - 40), 8, L.processedBy, 'F1', 0.55)

  // ── montagem do PDF (ordem: imagens → fontes → conteúdo → page/pages/cat) ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  if (markImg) {
    const n = addJpegObject(builder, markImg)
    xobj.push(`/ImMark ${n} 0 R`)
  }
  if (logoImg) {
    const n = addJpegObject(builder, logoImg)
    xobj.push(`/ImLogo ${n} 0 R`)
  }
  const f1 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const f2 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const f3 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>')
  const stream = [...wmOps, ...ops].join('\n')
  const content = builder.add(`<< /Length ${stream.length} >>`, latin1Bytes(stream))
  // /Parent = objecto das PAGES, acrescentado imediatamente a seguir (num fixo)
  const parentNum = builder.count + 2
  const page = builder.add(
    `<< /Type /Page /Parent ${parentNum} 0 R /MediaBox [0 0 ${A4W.toFixed(2)} ${A4H.toFixed(2)}] ` +
    `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >>` +
    (xobj.length ? ` /XObject << ${xobj.join(' ')} >>` : '') +
    ` >> /Contents ${content} 0 R >>`,
  )
  const pages = builder.add(`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`)
  const catalog = builder.add(`<< /Type /Catalog /Pages ${pages} 0 R >>`)
  return bytesToDataUrl(builder.build(catalog))
}

/** Largura de texto Courier = 0.6 em por caractere (monoespaçada). */
const courierW = (len: number, size: number) => len * 0.6 * size
