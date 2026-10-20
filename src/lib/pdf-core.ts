// Carsai LMS — v2.100.0: NÚCLEO do gerador de PDF desenhado à mão (zero dependências).
// PT: a v2.98 criou o PDF da factura por causa do «papel em branco»; a v2.100
//     estende a ideia a TODOS os documentos (pedido do dono: «nome e logo em todo
//     documento», carimbo transparente, marca d'água preto e branco e assinaturas
//     com aspecto manuscrito). Este módulo fornece:
//      • PdfBuilder   — assembler binário (objectos/xref com offsets em bytes)
//      • JPEG directo — /DCTDecode passthrough (sem re-codificar, ideal p/ logo)
//      • Transparência — canvas → máscara alfa (/SMask) p/ o CARIMBO do logo
//      • QR vectorial — desenhado a rectângulos (nítido em qualquer zoom)
//      • Fonte manuscrita — TrueType embutido (/FontFile2, Dancing Script subset)
// EN: hand-rolled PDF 1.4 core shared by invoice + certificate builders.
// v2.125.1: SEM «use client» — módulo PARTILHADO (o navegador e as rotas de
//     servidor importam-no; com a directiva, a rota GET /api/certificates/pdf
//     recebia «client references» vazios e o download devolvia 500). As APIs
//     de navegador (canvas/Image) são opt-in e verificadas em runtime.

import { SIGNATURE_FONT } from './signature-font.ts'
import QRCode from 'qrcode'
// ── WinAnsi: normaliza para latin-1 imprimível e escapa literais PDF ──
export function wa(s: string): string {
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

const latin1 = (s: string): Uint8Array => {
  const b = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 0xff
  return b
}
/** Converte texto latin-1 (WinAnsi) para bytes — NUNCA UTF-8 (corromperia acentos). */
export const latin1Bytes = latin1

// ── assembler ────────────────────────────────────────────────────────────
interface PdfObj { head: string; stream?: Uint8Array }

export class PdfBuilder {
  private objs: PdfObj[] = []
  /** Número de objectos já acrescentados (o PRÓXIMO add devolve count+1). */
  get count(): number {
    return this.objs.length
  }
  /** Acrescenta um objecto e devolve o NÚMERO (1-based). */
  add(head: string, stream?: Uint8Array): number {
    this.objs.push({ head, stream })
    return this.objs.length
  }
  /** Monta o ficheiro completo (cabeçalho + objectos + xref em offsets de BYTE). */
  build(catalogNum: number): Uint8Array {
    const parts: (Uint8Array)[] = []
    let len = 0
    const push = (b: Uint8Array) => { parts.push(b); len += b.length }
    push(latin1('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'))
    const offsets: number[] = []
    this.objs.forEach((o, i) => {
      offsets.push(len)
      push(latin1(`${i + 1} 0 obj\n${o.head}\n`))
      if (o.stream) {
        push(latin1('stream\n'))
        push(o.stream)
        push(latin1('\nendstream\n'))
      }
      push(latin1('endobj\n'))
    })
    const xrefPos = len
    let xref = `xref\n0 ${this.objs.length + 1}\n0000000000 65535 f \n`
    for (const off of offsets) xref += `${String(off).padStart(10, '0')} 00000 n \n`
    xref += `trailer\n<< /Size ${this.objs.length + 1} /Root ${catalogNum} 0 R >>\nstartxref\n${xrefPos}\n%%EOF`
    push(latin1(xref))
    const out = new Uint8Array(len)
    let at = 0
    for (const p of parts) { out.set(p, at); at += p.length }
    return out
  }
}

export function bytesToDataUrl(bytes: Uint8Array): string {
  let bin = ''
  const CH = 0x8000
  for (let i = 0; i < bytes.length; i += CH) {
    bin += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + CH)) as unknown as number[])
  }
  return `data:application/pdf;base64,${btoa(bin)}`
}

// ── JPEG directo (logo/cabeçalho/marca d'água) ──────────────────────────
export interface JpegImage { bytes: Uint8Array; w: number; h: number }

/** Dimensões lidas do marcador SOF do JPEG (sem decodificar). */
export function jpegDims(b: Uint8Array): { w: number; h: number } {
  let i = 2
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue }
    const m = b[i + 1]
    if (m === 0xc0 || m === 0xc1 || m === 0xc2 || m === 0xc3 || (m >= 0xc5 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)) {
      return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] }
    }
    const seg = (b[i + 2] << 8) | b[i + 3]
    i += 2 + seg
  }
  return { w: 0, h: 0 }
}

export async function loadJpeg(src: string, base = ''): Promise<JpegImage> {
  const r = await fetch(base + src)
  if (!r.ok) throw new Error(`fetch ${src} → ${r.status}`)
  const bytes = new Uint8Array(await r.arrayBuffer())
  const { w, h } = jpegDims(bytes)
  if (!w || !h) throw new Error(`SOF ausente em ${src}`)
  return { bytes, w, h }
}

// ── transparência real (carimbo): canvas → JPEG (RGB) + máscara alfa ────
// v2.125.1: rgbFilter escolhe o filtro do canal RGB (/DCTDecode no browser,
// /FlateDecode no servidor — PNG decodificado não é JPEG); «none» = RGB cru.
export interface AlphaImage { rgb: Uint8Array; rgbFilter: 'DCTDecode' | 'FlateDecode' | 'none'; w: number; h: number; alpha: Uint8Array; alphaFlate: boolean }

async function deflateBytes(data: Uint8Array): Promise<{ bytes: Uint8Array; flate: boolean } | null> {
  try {
    if (typeof CompressionStream === 'undefined') return null
    const cs = new CompressionStream('deflate') // wrapper zlib = /FlateDecode
    const wr = cs.writable.getWriter()
    void wr.write(data as unknown as BufferSource)
    void wr.close()
    const buf = await new Response(cs.readable).arrayBuffer()
    return { bytes: new Uint8Array(buf), flate: true }
  } catch {
    return null
  }
}

/**
 * Carrega PNG/JPG com alpha: o canal RGB vira JPEG (passthrough /DCTDecode) e o
 * alfa vira /SMask (FlateDecode quando CompressionStream existe). Em contexto
 * sem canvas (testes node) lança — o chamador usa o fallback JPEG achatado.
 */
export async function loadImageWithAlpha(src: string, base = '', alphaScale = 1): Promise<AlphaImage> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') throw new Error('sem canvas')
  const img = new Image()
  img.crossOrigin = 'anonymous'
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = () => rej(new Error(`img ${src}`))
    img.src = base + src
  })
  const cv = document.createElement('canvas')
  cv.width = img.naturalWidth
  cv.height = img.naturalHeight
  const ctx = cv.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('canvas 2d indisponível')
  ctx.drawImage(img, 0, 0)
  const px = ctx.getImageData(0, 0, cv.width, cv.height).data
  const n = cv.width * cv.height
  const rgb = new Uint8Array(n * 3)
  const alpha = new Uint8Array(n)
  for (let i = 0; i < n; i++) {
    rgb[i * 3] = px[i * 4]
    rgb[i * 3 + 1] = px[i * 4 + 1]
    rgb[i * 3 + 2] = px[i * 4 + 2]
    // alphaScale: carimbo é desenhado SEMI-TRANSPARENTE (o dono: «logo, transparente»)
    alpha[i] = Math.round(px[i * 4 + 3] * alphaScale)
  }
  // RGB → JPEG via canvas (qualidade alta, passthrough DCTDecode)
  const blob = await new Promise<Blob | null>((res) => cv.toBlob((b) => res(b), 'image/jpeg', 0.95))
  if (!blob) throw new Error('toBlob falhou')
  const jpeg = new Uint8Array(await blob.arrayBuffer())
  const d = await deflateBytes(alpha)
  return { rgb: jpeg, rgbFilter: 'DCTDecode', w: cv.width, h: cv.height, alpha: d ? d.bytes : alpha, alphaFlate: !!d }
}

// ── v2.127: decodificador PNG em JS PURO (fim do sharp) ────────────────
// PT: o sharp nunca entrava no bundle serverless (o import dinâmico opaco
//     escapava ao file-trace do Next) e os carimbos oficiais saíam do PDF
//     descarregado nas APPS SEM imagem. PNG é simples: chunks + zlib
//     (RFC 1950) + des-filtro por linha — tudo em JS puro, sem imports
//     nativos. O stream descomprime com DecompressionStream('deflate'),
//     que existe NO NAVEGADOR e no NODE 18+ (Vercel): paridade total entre
//     browser, serverless e testes, sem bundler e sem binários.
// EN: pure-JS PNG decoder (chunks + zlib inflate + per-scanline un-filter)
//     using DecompressionStream — available in browsers AND Node 18+, so the
//     official stamp PNGs embed identically in the browser, on Vercel and in
//     tests. Replaces the sharp-based server path that never made it into
//     the serverless bundle.
export async function loadPngWithAlpha(src: string, base = '', alphaScale = 1): Promise<AlphaImage> {
  const r = await fetch(base + src)
  if (!r.ok) throw new Error(`fetch ${src} → ${r.status}`)
  const buf = new Uint8Array(await r.arrayBuffer())
  if (buf.length < 24 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4e || buf[3] !== 0x47) {
    throw new Error(`${src}: não é PNG`)
  }
  let w = 0, h = 0, bitDepth = 8, colorType = 6, interlace = 0
  const idat: Uint8Array[] = []
  let plte: Uint8Array | null = null
  let trns: Uint8Array | null = null
  let off = 8
  while (off + 8 <= buf.length) {
    const len = (buf[off] << 24) | (buf[off + 1] << 16) | (buf[off + 2] << 8) | buf[off + 3]
    const type = String.fromCharCode(buf[off + 4], buf[off + 5], buf[off + 6], buf[off + 7])
    if (off + 12 + len > buf.length) break
    const data = buf.subarray(off + 8, off + 8 + len)
    if (type === 'IHDR') {
      w = (data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3]
      h = (data[4] << 24) | (data[5] << 16) | (data[6] << 8) | data[7]
      bitDepth = data[8]
      colorType = data[9]
      interlace = data[12]
    } else if (type === 'IDAT') idat.push(data)
    else if (type === 'PLTE') plte = data
    else if (type === 'tRNS') trns = data
    else if (type === 'IEND') break
    off += 12 + len
  }
  if (!w || !h || !idat.length) throw new Error(`${src}: PNG sem IHDR/IDAT`)
  if (bitDepth !== 8) throw new Error(`${src}: bitDepth ${bitDepth} não suportado (só 8)`)
  if (interlace) throw new Error(`${src}: PNG interlaçado não suportado`)
  if (typeof DecompressionStream === 'undefined') throw new Error(`${src}: DecompressionStream indisponível`)
  const total = idat.reduce((a, b) => a + b.length, 0)
  const z = new Uint8Array(total)
  let p = 0
  for (const c of idat) { z.set(c, p); p += c.length }
  const ds = new DecompressionStream('deflate') // PNG = wrapper zlib (RFC 1950)
  const wr = ds.writable.getWriter()
  void wr.write(z as unknown as BufferSource)
  void wr.close()
  const raw = new Uint8Array(await new Response(ds.readable).arrayBuffer())
  const ch = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 0 || colorType === 3 ? 1 : 0
  if (!ch) throw new Error(`${src}: colorType ${colorType} não suportado`)
  const stride = w * ch
  if (raw.length < (stride + 1) * h) throw new Error(`${src}: IDAT curto`)
  const n = w * h
  const rgb = new Uint8Array(n * 3)
  const alpha = new Uint8Array(n)
  const un = new Uint8Array(stride)
  const prev = new Uint8Array(stride)
  let px = 0
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1))
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? un[i - ch] : 0
      const b = prev[i]
      const c = i >= ch ? prev[i - ch] : 0
      let v = line[i]
      if (f === 1) v += a
      else if (f === 2) v += b
      else if (f === 3) v += (a + b) >> 1
      else if (f === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c)
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      un[i] = v & 0xff
    }
    prev.set(un)
    for (let x = 0; x < w; x++, px++) {
      const o = x * ch
      if (colorType === 6) {
        rgb[px * 3] = un[o]; rgb[px * 3 + 1] = un[o + 1]; rgb[px * 3 + 2] = un[o + 2]
        alpha[px] = Math.round(un[o + 3] * alphaScale)
      } else if (colorType === 2) {
        rgb[px * 3] = un[o]; rgb[px * 3 + 1] = un[o + 1]; rgb[px * 3 + 2] = un[o + 2]
        alpha[px] = 255
      } else if (colorType === 0) {
        rgb[px * 3] = rgb[px * 3 + 1] = rgb[px * 3 + 2] = un[o]
        alpha[px] = 255
      } else if (colorType === 4) {
        rgb[px * 3] = rgb[px * 3 + 1] = rgb[px * 3 + 2] = un[o]
        alpha[px] = Math.round(un[o + 1] * alphaScale)
      } else {
        const idx = un[o]
        rgb[px * 3] = plte ? plte[idx * 3] : 0
        rgb[px * 3 + 1] = plte ? plte[idx * 3 + 1] : 0
        rgb[px * 3 + 2] = plte ? plte[idx * 3 + 2] : 0
        alpha[px] = trns && idx < trns.length ? Math.round(trns[idx] * alphaScale) : trns ? 0 : 255
      }
    }
  }
  const [eRgb, eAlpha] = await Promise.all([deflateBytes(rgb), deflateBytes(alpha)])
  return {
    rgb: eRgb ? eRgb.bytes : rgb,
    rgbFilter: eRgb ? 'FlateDecode' : 'none',
    w, h,
    alpha: eAlpha ? eAlpha.bytes : alpha,
    alphaFlate: !!eAlpha,
  }
}

/** v2.127: CARIMBOS OFICIAIS — os PNG do dono (/brand/stamp-*.png, v2.103)
 *  voltam ao papel, browser E servidor. No navegador usa o canvas (como
 *  sempre); sem DOM (serverless/testes) usa o decodificador PNG puro de
 *  cima — o sharp que nunca entrou no bundle ficou EXTINTO. */
export async function loadStampImage(src: string, base = '', alphaScale = 1): Promise<AlphaImage> {
  if (typeof document !== 'undefined' && typeof Image !== 'undefined') {
    try {
      return await loadImageWithAlpha(src, base, alphaScale)
    } catch { /* cai para o decodificador JS puro */ }
  }
  return loadPngWithAlpha(src, base, alphaScale)
}

/** Objecto XObject de imagem JPEG (/DCTDecode). */
export function addJpegObject(builder: PdfBuilder, img: JpegImage): number {
  return builder.add(
    `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>`,
    img.bytes,
  )
}

/** Objectos de imagem COM transparência: devolve o número do XObject (SMask incluído). */
export function addAlphaImageObject(builder: PdfBuilder, img: AlphaImage): number {
  const smask = builder.add(
    `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceGray /BitsPerComponent 8` +
    (img.alphaFlate ? ' /Filter /FlateDecode' : '') +
    ` /Length ${img.alpha.length} >>`,
    img.alpha,
  )
  return builder.add(
    `<< /Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceRGB /BitsPerComponent 8` +
    (img.rgbFilter !== 'none' ? ` /Filter /${img.rgbFilter}` : '') +
    ` /SMask ${smask} 0 R /Length ${img.rgb.length} >>`,
    img.rgb,
  )
}

// ── fonte manuscrita (TrueType embutido) ────────────────────────────────
/** Embute a Dancing Script subset (/FontFile2) e devolve o número do objecto da fonte. */
export function addSignatureFontObject(builder: PdfBuilder, ttf: Uint8Array): number {
  const F = SIGNATURE_FONT
  const file = builder.add(`<< /Length ${ttf.length} /Length1 ${ttf.length} >>`, ttf)
  const desc = builder.add(
    `<< /Type /FontDescriptor /FontName /${F.name} /Flags 40 /FontBBox [${F.bbox.join(' ')}] ` +
    `/ItalicAngle ${F.italicAngle} /Ascent ${F.ascent} /Descent ${F.descent} /CapHeight ${F.capHeight} /StemV 80 /FontFile2 ${file} 0 R >>`,
  )
  return builder.add(
    `<< /Type /Font /Subtype /TrueType /BaseFont /${F.name} /FirstChar 32 /LastChar 255 ` +
    `/Widths [${F.widths.join(' ')}] /Encoding /WinAnsiEncoding /FontDescriptor ${desc} 0 R >>`,
  )
}

export async function loadSignatureTtf(base = ''): Promise<Uint8Array> {
  const r = await fetch(base + SIGNATURE_FONT.file)
  if (!r.ok) throw new Error(`fonte ${SIGNATURE_FONT.file} → ${r.status}`)
  return new Uint8Array(await r.arrayBuffer())
}

// ── QR vectorial ─────────────────────────────────────────────────────────
export interface QrMatrix { size: number; data: Uint8Array }

export async function qrMatrix(text: string): Promise<QrMatrix> {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' })
  const size = qr.modules.size
  const raw = qr.modules.data as unknown as Uint8Array
  return { size, data: raw }
}

/**
 * Desenha o QR a rectângulos (agrupa sequências horizontais escuras — menos
 * operadores, ficheiro mais pequeno). `pt` = lado total do QR em pontos.
 */
export function qrOps(m: QrMatrix, x: number, top: number, pt: number, yOf: (top: number) => string): string {
  const cell = pt / m.size
  const ops: string[] = ['0 0 0 rg']
  for (let r = 0; r < m.size; r++) {
    let c = 0
    while (c < m.size) {
      if (m.data[r * m.size + c]) {
        let run = 1
        while (c + run < m.size && m.data[r * m.size + c + run]) run++
        const rx = (x + c * cell).toFixed(2)
        const rw = (run * cell).toFixed(2)
        const ry = (parseFloat(yOf(top + (r + 1) * cell))).toFixed(2)
        const rh = (cell + 0.15).toFixed(2)
        ops.push(`${rx} ${ry} ${rw} ${rh} re f`)
        c += run
      } else c++
    }
  }
  ops.push('0 0 0 rg')
  return ops.join(' ')
}

/** Op de desenho de imagem: q W H x y cm /Name Do Q (y medido do TOPO). */
export function drawImageOp(name: string, x: number, top: number, w: number, h: number, yOf: (top: number) => string): string {
  return `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(parseFloat(yOf(top + h))).toFixed(2)} cm /${name} Do Q`
}

// ── v2.101: SELO vectorial de autenticidade (roseta serrilhada + visto) ──
// PT: o dono pediu um «selo» no certificado moderno. Desenhado à mão (sem
//     imagens): roseta com bordo serrilhado r(θ)=r·(1+0.06·cos 14θ), aro
//     interior duplo e um VISTO de traço largo com pontas redondas.
// EN: vector authenticity seal — scalloped rosette + inner rings + round check.

/** Caminho de círculo fechado (4 curvas de Bézier, constante 0.5523).
 *  ⚠️ PDF é POS-FIXO: as 6 coordenadas vêm ANTES do operador «c» (e «c» é
 *  minúscula — «C» não existe no PDF; o poppler reclamava das duas formas). */
export function circlePath(cx: number, cy: number, r: number): string {
  const k = 0.5523 * r
  const f = (n: number) => n.toFixed(2)
  return (
    `${f(cx + r)} ${f(cy)} m ` +
    `${f(cx + r)} ${f(cy + k)} ${f(cx + k)} ${f(cy + r)} ${f(cx)} ${f(cy + r)} c ` +
    `${f(cx - k)} ${f(cy + r)} ${f(cx - r)} ${f(cy + k)} ${f(cx - r)} ${f(cy)} c ` +
    `${f(cx - r)} ${f(cy - k)} ${f(cx - k)} ${f(cy - r)} ${f(cx)} ${f(cy - r)} c ` +
    `${f(cx + k)} ${f(cy - r)} ${f(cx + r)} ${f(cy - k)} ${f(cx + r)} ${f(cy)} c h `
  )
}

/**
 * SELO de autenticidade — coordenadas no ESPAÇO PDF (y de baixo para cima).
 * fillSoft = preenchimento claro («r g b»), stroke = cor dos traços.
 * Devolve as ops prontas (preencher roseta, contornar, aros, visto).
 */
export function sealOps(cx: number, cy: number, r: number, fillSoft: string, stroke: string): string {
  const ops: string[] = []
  const N = 112
  const edge = (th: number) => r * (1 + 0.06 * Math.cos(14 * th))
  let path = ''
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2
    path += `${(cx + edge(th) * Math.cos(th)).toFixed(2)} ${(cy + edge(th) * Math.sin(th)).toFixed(2)} ${i === 0 ? 'm' : 'l'} `
  }
  ops.push(`${fillSoft} rg ${path}h f`)
  ops.push(`${stroke} RG 1.1 w ${path}h S`)
  ops.push(`${stroke} RG 0.9 w ${circlePath(cx, cy, r * 0.8)}S`)
  ops.push(`${stroke} RG 0.45 w ${circlePath(cx, cy, r * 0.73)}S`)
  // visto central — traço largo, pontas/junções redondas
  const w = r * 0.115
  ops.push(
    `${stroke} RG ${w.toFixed(2)} w 1 J 1 j ` +
      `${(cx - r * 0.32).toFixed(2)} ${cy.toFixed(2)} m ` +
      `${(cx - r * 0.06).toFixed(2)} ${(cy - r * 0.24).toFixed(2)} l ` +
      `${(cx + r * 0.36).toFixed(2)} ${(cy + r * 0.28).toFixed(2)} l S`,
  )
  return ops.join('\n')
}
