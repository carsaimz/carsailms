// Carsai Academy — v2.145.0 (BE): PDF dos CRACHÁS de membros — descarregamento real.
// PT: o diálogo dos crachás imprimia (window.print) mas não DESCARREGAVA.
//     Este gerador produz um PDF A4 RETRATO com os cartões 54×85 mm em grelha
//     3×3 (9 por página), nos MESMOS modelos do diálogo HTML — as posições são
//     COPIADAS dos componentes (px→pt pela proporção do cartão), com as ondas
//     desenhadas por amostragem das mesmas curvas de Bézier e transparências
//     PRÉ-MISTURADAS (sem ExtGState). Núcleo artesanal sem dependências
//     (pdf-core). Foto: avatar JPEG embutido directamente; PNG passa por
//     canvas no navegador (no servidor/testes cai para INICIAIS — nunca
//     falha).
// v2.151.0 (BR): DOIS LAYOUTS — «sheet» (folha A4 3×3 para recortar, a
//     grelha de sempre) e «card» (UM crachá numa PÁGINA DO TAMANHO DO
//     CARTÃO, 54×85 mm — sem cabeçalho de folha, sem data, sem «Página 1/1»:
//     só o crachá, pedido literal do produto: «tamanho reduzido, sem data
//     ou algo do tipo, só crachá» — antes o cartão único ficava no cantinho
//     de uma folha A4 vazia). O logótipo passou a OBJECT-CONTAIN (como no
//     HTML) e ganhou presença garantida nos 7 modelos (azul e quartz
//     desenhavam-no só no HTML).
// EN: badge PDF — A4 portrait 3×3 grid; v2.151 adds a «card» layout: ONE
//     badge on a 54×85 mm page (no sheet header, no date, no page number —
//     just the badge); logos switch to object-contain and every template now
//     draws one (HTML and PDF alike); v2.152 ships the noturno BACK on card
//     downloads (2 pages: front + back).
import { PdfBuilder, bytesToDataUrl, wa, latin1Bytes, addJpegObject, addAlphaImageObject, drawImageOp, jpegDims, circlePath, type AlphaImage } from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import type { IdcardDesign } from './idcard-designs.ts'
// v2.148 (BL): tom da FUNÇÃO — a pílula do cargo distingue estudante (azul),
// formador (teal), direcção (âmbar) e equipa do projecto (violeta) com as
// MESMAS cores que os componentes HTML (a prévia é o que se imprime)
// v2.149 (BM): LINHAS POR CARGO — badgeRowsFor/badgeRowCell partilhados com
// os componentes HTML: a «Turma» só existe no crachá do estudante; os demais
// cargos mostram «Membro desde» — a prévia e a descarga têm o MESMO conteúdo
import { BADGE_ROLE_TONES, badgeRowsFor, badgeRowCell, type BadgeRoleKey } from './idcard-designs.ts'

// ── geometria da folha ───────────────────────────────────────────────────
const A4W = 595.28
const A4H = 841.89
const MM = 2.8346457
const CW = 54 * MM   // 153.07 pt
const CH = 85 * MM   // 241.89 pt
const COLS = 3
const MX = (A4W - COLS * CW - 2 * 12) / 2
const MY = 34
const GAP_X = 12
const GAP_Y = 13
const PER_PAGE = COLS * 3

// proporções dos componentes HTML (300×426 px)
const SX = CW / 300
const SY = CH / 426

// ── cores (hex → rgb 0..1) ───────────────────────────────────────────────
const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}
const blend = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const rgb = (c: [number, number, number]) => `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)}`

const C = {
  blue600: hex('#2563EB'), blue400: hex('#60A5FA'),
  teal: hex('#0D9488'), tealD: hex('#0F766E'), tealBg: hex('#F0FDFA'), tealBrd: hex('#99F6E4'),
  zinc900: hex('#18181B'), zinc800: hex('#27272A'), zinc400: hex('#A1A1AA'),
  slate900: hex('#0F172A'), slate700: hex('#334155'), slate400: hex('#94A3B8'), slate200: hex('#E2E8F0'),
  orange: hex('#F97316'), orangeDark: hex('#7C2D12'),
  night: hex('#0C0A09'), white: hex('#FFFFFF') as [number, number, number],
  // v2.146 (BG): paleta dos modelos «vinho» e «quartz»
  wine: hex('#7F1D1D'), wineSoft: hex('#E7C9C9'), wineFaint: hex('#B98F8F'),
  gold: hex('#C9962E'), goldSoft: hex('#EDD9A3'),
  // v2.152 (BS): tons do VERSO do noturno (zinc do Tailwind)
  zinc700: hex('#3F3F46'), zinc500: hex('#71717A'), zinc300: hex('#D4D4D8'),
}

export interface BadgePdfMember {
  name: string
  /** cargo JÁ traduzido (o chamador passa o t() do idioma activo) */
  role: string
  /** v2.148: chave da função — escolhe o tom da pílula do cargo */
  roleKey?: BadgeRoleKey
  no: string
  cohort: string
  email: string
  dateStr: string
  /** JPEG pronto (bytes) — null desenha iniciais */
  photoJpeg?: Uint8Array | null
  initials: string
}

export interface BadgePdfInput {
  design: IdcardDesign
  institution: {
    name: string; email?: string; website?: string
    logoJpeg?: Uint8Array | null
    /** v2.147: logótipo COM transparência (SMask) — ganha ao logoJpeg */
    logoAlpha?: AlphaImage | null
  }
  members: BadgePdfMember[]
  /** rótulos traduzidos (o chamador passa t() — iguais aos do diálogo) */
  labels: { no: string; cohort: string; issued: string; since: string; contact: string; member: string;
    /** v2.152 (BS): notas do VERSO do noturno (o verso entra na descarga card) */
    back1?: string; back2?: string; back3?: string }
  /** v2.151 (BR): «sheet» = folha A4 3×3 (por omissão); «card» = UM crachá
   *  numa página 54×85 mm — sem cabeçalho, data ou número de página */
  layout?: 'sheet' | 'card'
  /** data da geração — só usada no layout «sheet» (o «card» é só o crachá) */
  generatedStr?: string
}

/** Trunca com «...» para caber na largura (Helvetica; bold ≈ 1.08×). */
function fit(s: string, maxW: number, size: number, bold = false): string {
  const t = wa(s)
  const w = (txt: string) => helvWidth(txt, size) * (bold ? 1.08 : 1)
  if (w(t) <= maxW) return t
  let out = t
  while (out.length > 1 && w(`${out}...`) > maxW) out = out.slice(0, -1)
  return `${out}...`
}

/** v2.152 (BS): quebra texto em linhas que cabem na largura — as notas do
 *  verso do noturno quebram sozinhas no HTML; no PDF a quebra é manual. */
function wrapTxt(s: string, maxW: number, size: number): string[] {
  const words = wa(s).split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w
    if (!cur || helvWidth(test, size) <= maxW) cur = test
    else { lines.push(cur); cur = w }
  }
  if (cur) lines.push(cur)
  return lines.length ? lines : ['']
}

/** Amostragem de curva cúbica de Bézier (as ondas do HTML). */
function cubic(x0: number, y0: number, cx1: number, cy1: number, cx2: number, cy2: number, x3: number, y3: number, n = 24): [number, number][] {
  const pts: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    const x = u * u * u * x0 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x3
    const y = u * u * u * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y3
    pts.push([x, y])
  }
  return pts
}

/** Converte um avatar (data-URL base64) em bytes JPEG prontos para embutir. */
export async function memberPhotoJpeg(b64: string | null | undefined): Promise<Uint8Array | null> {
  if (!b64) return null
  try {
    if (b64.startsWith('data:image/jpeg') || b64.startsWith('data:image/jpg')) {
      const raw = b64.slice(b64.indexOf(',') + 1)
      const bin = atob(raw)
      const out = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
      return out
    }
    if (b64.startsWith('data:image/png') && typeof document !== 'undefined') {
      const img = new Image()
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('img')); img.src = b64 })
      const cv = document.createElement('canvas')
      const side = Math.min(img.naturalWidth, img.naturalHeight)
      cv.width = 320; cv.height = 320
      const ctx = cv.getContext('2d')
      if (!ctx) return null
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 320, 320)
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 320, 320)
      const blob = await new Promise<Blob | null>((res) => cv.toBlob((b) => res(b), 'image/jpeg', 0.92))
      if (!blob) return null
      return new Uint8Array(await blob.arrayBuffer())
    }
  } catch { return null }
  return null
}

export async function buildIdcardsPdfUrl(input: BadgePdfInput): Promise<string> {
  const D = input.design
  const members = input.members || []
  // v2.151 (BR): layout «card» — a página É o cartão (54×85 mm), um por PDF
  const cardMode = input.layout === 'card'
  // v2.152 (BS): VERSO do noturno — em layout «card» o PDF sai com 2 páginas
  // por membro (frente + verso), como o HTML já desenha; a folha A4 continua
  // só-frente (grelha para recortar)
  const backMode = cardMode && D === 'noturno'
  const PW = cardMode ? CW : A4W
  const PH = cardMode ? CH : A4H
  const MXc = cardMode ? 0 : MX
  const MYc = cardMode ? 0 : MY
  const perPage = cardMode ? 1 : PER_PAGE
  const pages = cardMode
    ? (backMode ? Math.max(1, members.length * 2) : Math.max(1, members.length))
    : Math.max(1, Math.ceil(members.length / perPage))
  const siteShort = (input.institution.website || 'Carsai Academy').replace(/^https?:\/\//, '')

  // ── assets partilhados — a ORDEM de add fixa as refs ──
  const builder = new PdfBuilder()
  let logoRef: number | null = null
  let logoDim = { w: 1, h: 1 }
  // v2.147: PNG com alfa (fundo branco removido) tem prioridade — o JPEG
  // achatado desenhava uma caixa branca sobre cabeçalhos coloridos
  if (input.institution.logoAlpha && input.institution.logoAlpha.w && input.institution.logoAlpha.h) {
    try {
      logoDim = { w: input.institution.logoAlpha.w, h: input.institution.logoAlpha.h }
      logoRef = addAlphaImageObject(builder, input.institution.logoAlpha)
    } catch { logoRef = null }
  }
  if (!logoRef && input.institution.logoJpeg && input.institution.logoJpeg.length) {
    try {
      const dims = jpegDims(input.institution.logoJpeg)
      if (dims.w && dims.h) {
        logoDim = dims
        logoRef = addJpegObject(builder, { bytes: input.institution.logoJpeg, w: dims.w, h: dims.h })
      }
    } catch { logoRef = null }
  }
  const photos: ({ ref: number; w: number; h: number } | null)[] = members.map((m) => {
    if (!m.photoJpeg || !m.photoJpeg.length) return null
    try {
      const dims = jpegDims(m.photoJpeg)
      if (!dims.w || !dims.h) return null
      return { ref: addJpegObject(builder, { bytes: m.photoJpeg, w: dims.w, h: dims.h }), w: dims.w, h: dims.h }
    } catch { return null }
  })

  const f1 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const f2 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const f3 = builder.add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>')
  const pagesNum = f3 + 2 * pages + 1
  const pageRefs: number[] = []

  for (let p = 0; p < pages; p++) {
    const ops: string[] = []
    const yOf = (top: number) => (PH - top).toFixed(2)
    const text = (x: number, top: number, size: number, font: 'F1' | 'F2' | 'F3', s: string, c: [number, number, number]) => {
      ops.push(`BT /${font} ${size} Tf ${rgb(c)} rg 1 0 0 1 ${x.toFixed(2)} ${yOf(top)} Tm (${wa(s)}) Tj ET`)
    }
    const rect = (x: number, top: number, w: number, h: number, c: [number, number, number]) => {
      ops.push(`${rgb(c)} rg ${x.toFixed(2)} ${yOf(top + h)} ${w.toFixed(2)} ${h.toFixed(2)} re f`)
    }
    const strokeRect = (x: number, top: number, w: number, h: number, c: [number, number, number], lw = 0.8) => {
      ops.push(`${rgb(c)} RG ${lw} w ${x.toFixed(2)} ${yOf(top + h)} ${w.toFixed(2)} ${h.toFixed(2)} re S`)
    }
    // polígono por pontos em px locais do cartão (x0,y0) — fecha automaticamente
    const polyPx = (x0: number, y0: number, pts: [number, number][], c: [number, number, number]) => {
      const path = pts.map(([px, py], i) => `${(x0 + px * SX).toFixed(2)} ${parseFloat(yOf(y0 + py * SY)).toFixed(2)} ${i === 0 ? 'm' : 'l'}`).join(' ')
      ops.push(`${rgb(c)} rg ${path} h f`)
    }
    const fillCirclePt = (cx: number, cyTop: number, r: number, c: [number, number, number]) => {
      ops.push(`q ${rgb(c)} rg 1 0 0 1 ${cx.toFixed(2)} ${yOf(cyTop)} cm ${circlePath(0, 0, r)} f Q`)
    }
    // v2.151 (BR): LOGÓTIPO em OBJECT-CONTAIN (como o object-contain do HTML
    // InstLogo) — o cover antigo cortava logótipos largos; desenha centrado
    // na caixa e devolve false quando não há logótipo (o chamador desenha a
    // caixa de iniciais, igual aos outros modelos).
    const logoContain = (x: number, top: number, w: number, h: number): boolean => {
      if (!logoRef) return false
      const scale = Math.min(w / logoDim.w, h / logoDim.h)
      const dw = logoDim.w * scale, dh = logoDim.h * scale
      ops.push('q')
      ops.push(drawImageOp(`Im${logoRef}`, x + (w - dw) / 2, top + (h - dh) / 2, dw, dh, yOf))
      ops.push('Q')
      return true
    }
    const photoCircle = (ph: { ref: number; w: number; h: number } | null, cx: number, cyTop: number, r: number) => {
      if (!ph) return
      const scale = Math.max((2 * r) / ph.w, (2 * r) / ph.h)
      const dw = ph.w * scale, dh = ph.h * scale
      ops.push('q')
      ops.push(`${circlePath(cx, parseFloat(yOf(cyTop)), r)} W n`)
      ops.push(drawImageOp(`Im${ph.ref}`, cx - dw / 2, cyTop - dh / 2, dw, dh, yOf))
      ops.push('Q')
    }

    // ── cabeçalho/rodapé da folha (SÓ no layout «sheet»; o «card» é só o crachá) ──
    if (!cardMode) {
      text(MX, 16, 8, 'F2', fit(`${input.institution.name} — ${input.labels.member}`, 240, 8, true), [0.45, 0.45, 0.5])
      if (input.generatedStr) text(A4W - MX - helvWidth(wa(input.generatedStr), 8), 16, 8, 'F1', input.generatedStr, [0.45, 0.45, 0.5])
      const pg = `Página ${p + 1}/${pages}`
      text((A4W - helvWidth(wa(pg), 8)) / 2, A4H - 16, 8, 'F1', pg, [0.45, 0.45, 0.5])
    }

    // ── cartões ──
    // v2.152 (BS): com verso, as páginas vão em PARES (0=frente, 1=verso) do
    // MESMO membro — o índice do membro é ⌊p/2⌋; sem verso, p * perPage
    const isBack = backMode && p % 2 === 1
    const mi0 = backMode ? Math.floor(p / 2) : p * perPage
    const slice = members.slice(mi0, mi0 + perPage)
    for (let i = 0; i < slice.length; i++) {
      const m = slice[i]
      const ph = photos[mi0 + i]
      const col = i % COLS
      const row = Math.floor(i / COLS)
      const x0 = MXc + col * (CW + GAP_X)
      const y0 = MYc + row * (CH + GAP_Y)
      // coordenadas locais em PX do desenho HTML (300×426)
      const P = (px: number, py: number): [number, number] => [x0 + px * SX, y0 + py * SY]
      const tx = (px: number, py: number, sizePx: number, font: 'F1' | 'F2' | 'F3', s: string, c: [number, number, number], bold = false) => {
        const [ax, at] = P(px, py)
        const size = sizePx * SX
        const w = helvWidth(wa(s), size) * (bold ? 1.08 : 1)
        text(pxAlign(px, ax, w), at, size, font, s, c)
      }
      // v2.146: 244 = centro da foto do «quartz» — ambos os eixos centram
      const pxAlign = (px: number, ax: number, w: number) => (px === 150 || px === 244 ? ax - w / 2 : ax) // 150 = centro do cartão; 244 = centro da foto quartz
      const tRight = (pxRight: number, py: number, sizePx: number, s: string, c: [number, number, number], font: 'F1' | 'F2' | 'F3' = 'F1') => {
        const size = sizePx * SX
        const w = helvWidth(wa(s), size)
        text(x0 + pxRight * SX - w, y0 + py * SY, size, font, s, c)
      }
      const rectPx = (px: number, py: number, pw: number, phh: number, c: [number, number, number]) => {
        rect(x0 + px * SX, y0 + py * SY, pw * SX, phh * SY, c)
      }
      const circlePx = (px: number, py: number, rPx: number, c: [number, number, number]) => {
        fillCirclePt(x0 + px * SX, y0 + py * SY, rPx * SX, c)
      }
      const initialsAt = (px: number, py: number, sizePx: number) => {
        // sem foto: iniciais — escuras sobre o círculo laranja (grafite/noturno), cinzas nos claros
        const ic: [number, number, number] = ph ? C.white : (D === 'grafite' || D === 'noturno' ? blend(C.orange, C.night, 0.72) : C.slate400)
        tx(px, py, sizePx, 'F2', m.initials, ic, true)
      }
      // v2.149 (BM): linhas de dados POR CARGO — a MESMA função dos componentes
      // HTML (badgeRowsFor): turma só do estudante; «Membro desde» nos demais.
      const data = { no: m.no, cohort: m.cohort || '', email: m.email || '', dateStr: m.dateStr }
      // v2.151 (BR): logótipo na caixa (px,py,tamanho) — object-contain; sem
      // logótipo desenha a caixa de iniciais (mesmo padrão de todos os modelos)
      const logoAt = (px: number, py: number, sizePx: number): boolean =>
        logoContain(x0 + px * SX, y0 + py * SY, sizePx * SX, sizePx * SY)
      const instIni = input.institution.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || 'C'
      const allRows: [string, string][] = badgeRowsFor(m.roleKey || 'student', data).map((k) => badgeRowCell(k, data, input.labels))
      const rowsN = (n: number) => (allRows.length > n ? allRows.slice(0, n) : allRows)
      // v2.148 (BL): PÍLULA DA FUNÇÃO — rectângulo cheio com o tom da função e
      // texto branco, centrado em cxPx (o HTML desenha o mesmo elemento com
      // border-radius; no PDF a caixa é o equivalente tipográfico do crachá)
      const toneOf = (dark = false) => hex(BADGE_ROLE_TONES[m.roleKey || 'student'][dark ? 'onDark' : 'onLight'])
      const rolePill = (cxPx: number, topPx: number, leftPx?: number) => {
        const size = 8.5 * SX
        const label = wa(m.role.toUpperCase())
        const wpt = helvWidth(label, size) * 1.08 + 14 * SX
        const px0 = leftPx !== undefined ? x0 + leftPx * SX : x0 + cxPx * SX - wpt / 2
        rect(px0, y0 + topPx * SY, wpt, 15 * SY, toneOf())
        text(px0 + 7 * SX, y0 + (topPx + 10.6) * SY, size, 'F2', m.role.toUpperCase(), C.white)
      }
      // onda do HTML (Wave a/b) — âncora topo; flip = ancorada à base
      const wave = (px0: number, py0: number, wPx: number, hPx: number, a: [number, number, number], bBlended: [number, number, number], flip = false) => {
        const fy = (yy: number) => (flip ? hPx - yy : yy)
        const pathOps = (pts: [number, number][]) => pts.map(([xx, yy], k) => {
          const [ax, at] = P(px0 + xx, py0 + yy)
          return `${ax.toFixed(2)} ${parseFloat(yOf(at)).toFixed(2)} ${k === 0 ? 'm' : 'l'}`
        }).join(' ')
        const seg1 = cubic(0, fy(34), 45, fy(10), 95, fy(52), 150, fy(34))
        const seg2 = cubic(150, fy(34), 205, fy(16), 255, fy(50), 300, fy(30))
        const baseY = parseFloat(yOf(y0 + (py0 + (flip ? 0 : hPx)) * SY)).toFixed(2)
        const pathA = `${pathOps([...seg1, ...seg2.slice(1)])} ${(x0 + (px0 + wPx) * SX).toFixed(2)} ${baseY} l ${(x0 + px0 * SX).toFixed(2)} ${baseY} l h f`
        ops.push(`${rgb(a)} rg ${pathA}`)
        const seg3 = cubic(0, fy(52), 55, fy(28), 105, fy(66), 160, fy(48))
        const seg4 = cubic(160, fy(48), 215, fy(32), 260, fy(62), 300, fy(46))
        const pathB = `${pathOps([...seg3, ...seg4.slice(1)])} ${(x0 + (px0 + wPx) * SX).toFixed(2)} ${baseY} l ${(x0 + px0 * SX).toFixed(2)} ${baseY} l h f`
        ops.push(`${rgb(bBlended)} rg ${pathB}`)
      }

      // ── v2.152 (BS): VERSO do noturno — página 2 da descarga do cartão;
      // espelha o verso do HTML (banda laranja, Emitido/Membro desde, N.º,
      // notas de uso, contacto) — SEM «validade» (saiu na v2.151) ──
      if (isBack) {
        rectPx(0, 0, 300, 426, C.night)
        rectPx(0, 0, 300, 42, C.orange)
        tx(16, 14, 11, 'F2', fit(input.institution.name.toUpperCase(), 264 * SX, 11 * SX, true), C.night, true)
        const bkDate = allRows.find(([k]) => k === input.labels.issued || k === input.labels.since) || allRows[1]
        if (bkDate) {
          tx(20, 64, 8, 'F2', bkDate[0].toUpperCase(), C.zinc500)
          tRight(280, 61, 10.5, bkDate[1], C.orange, 'F2')
        }
        tx(20, 90, 8, 'F2', input.labels.no.toUpperCase(), C.zinc500)
        tRight(280, 87, 10.5, m.no, blend(C.night, C.white, 0.89), 'F3')
        ops.push(`${rgb(C.zinc700)} RG 0.8 w ${(x0 + 20 * SX).toFixed(2)} ${parseFloat(yOf(y0 + 110 * SY)).toFixed(2)} m ${(x0 + 280 * SX).toFixed(2)} ${parseFloat(yOf(y0 + 110 * SY)).toFixed(2)} l S`)
        const notes = [input.labels.back1, input.labels.back2, input.labels.back3].filter(Boolean) as string[]
        let ny = 130
        notes.forEach((s, ni) => {
          const lines = wrapTxt(`${ni + 1}. ${s}`, 258 * SX, 8.5 * SX)
          lines.forEach((ln, li) => tx(20, ny + li * 12.5, 8.5, 'F1', ln, C.zinc300))
          ny += lines.length * 12.5 + 11
        })
        ops.push(`${rgb(C.zinc700)} RG 0.8 w ${(x0 + 20 * SX).toFixed(2)} ${parseFloat(yOf(y0 + 386 * SY)).toFixed(2)} m ${(x0 + 280 * SX).toFixed(2)} ${parseFloat(yOf(y0 + 386 * SY)).toFixed(2)} l S`)
        tx(150, 398, 8, 'F1', fit(input.institution.email || siteShort, 240 * SX, 8 * SX), C.zinc500)
      } else {
      // base do cartão
      rectPx(0, 0, 300, 426, D === 'noturno' ? C.night : C.white)
      strokeRect(x0, y0, CW, CH, D === 'azul' ? C.slate200 : D === 'teal' ? C.tealBg : D === 'grafite' ? C.zinc400 : D === 'coral' ? hex('#FED7AA') : D === 'vinho' ? C.wineSoft : D === 'quartz' ? C.slate200 : hex('#292524'), 1)

      if (D === 'azul') {
        // ondas do cabeçalho (96px): a #2563EB, b #60A5FA @0.55 pré-misturado
        wave(0, 0, 300, 96, C.blue600, blend(C.blue600, C.blue400, 0.55))
        // v2.151 (BR): LOGÓTIPO centrado no topo (troca a pílula decorativa —
        // «garante que cada modelo tem logo»); prévia == descarga
        if (!logoAt(134, 10, 32)) { rectPx(134, 10, 32, 32, blend(C.blue600, C.white, 0.35)); tx(150, 18, 13, 'F2', instIni, C.white, true) }
        // foto circular central (top 62, size 92, anel branco 3px)
        circlePx(150, 108, 49, C.white)
        photoCircle(ph, x0 + 150 * SX, y0 + 108 * SY, 46 * SX)
        if (!ph) initialsAt(150, 102, 32)
        tx(150, 164, 15, 'F2', fit(m.name, 280 * SX, 15 * SX, true), C.slate900, true)
        rolePill(150, 184)
        // grelha 2×2 (top 226) — linhas POR CARGO (v2.149): turma só do estudante
        rowsN(4).forEach(([k, v], gi) => {
          const gx = gi % 2 === 0 ? 16 : 154
          const gy = 226 + Math.floor(gi / 2) * 40
          tx(gx, gy, 8, 'F2', k.toUpperCase(), C.slate400)
          tx(gx, gy + 12, 10, v === m.no ? 'F3' : 'F2', fit(v, 130 * SX, 10 * SX, v !== m.no), C.slate700, v !== m.no)
        })
        // rodapé azul (bottom ~38px)
        rectPx(0, 388, 300, 38, C.blue600)
        tx(16, 400, 10, 'F2', fit(input.institution.name, 180 * SX, 10 * SX, true), C.white, true)
        tRight(284, 402, 8.5, fit(siteShort, 90 * SX, 8.5 * SX), blend(C.blue600, C.white, 0.75))
      }

      if (D === 'teal') {
        // cabeçalho teal com curva assimétrica na base (aprox. das bordas 46%/26%)
        const edge = [...cubic(0, 74, 90, 58, 200, 92, 300, 62), ...cubic(300, 62, 300, 62, 300, 62, 300, 0).slice(1)]
        const path = edge.map(([xx, yy], k) => { const [ax, at] = P(xx, yy); return `${ax.toFixed(2)} ${parseFloat(yOf(at)).toFixed(2)} ${k === 0 ? 'm' : 'l'}` }).join(' ')
        ops.push(`${rgb(C.teal)} rg ${path} ${(x0 + 300 * SX).toFixed(2)} ${parseFloat(yOf(y0)).toFixed(2)} l ${(x0).toFixed(2)} ${parseFloat(yOf(y0)).toFixed(2)} l h f`)
        // logótipo quadrado (v2.151: object-contain)
        if (!logoAt(16, 16, 32)) { rectPx(16, 16, 32, 32, blend(C.teal, C.white, 0.85)); tx(32, 24, 13, 'F2', instIni, C.tealD, true) }
        tx(56, 20, 11, 'F2', fit(input.institution.name, 220 * SX, 11 * SX, true), C.white, true)
        tx(56, 36, 8, 'F1', fit(siteShort.toUpperCase(), 220 * SX, 8 * SX), blend(C.teal, C.white, 0.8))
        // foto circular (top 78, size 90, anel branco)
        circlePx(150, 123, 48, C.white)
        photoCircle(ph, x0 + 150 * SX, y0 + 123 * SY, 45 * SX)
        if (!ph) initialsAt(150, 117, 32)
        // faixa do nome (skewX −12°)
        polyPx(x0, y0, [[-8, 186], [300, 186], [292, 222], [-16, 222]], C.teal)
        tx(14, 200, 15, 'F2', fit(m.name, 270 * SX, 15 * SX, true), C.white, true)
        // v2.148: faixa do cargo com o TOM DA FUNÇÃO
        polyPx(x0, y0, [[-8, 228], [210, 228], [202, 254], [-16, 254]], toneOf())
        tx(14, 239, 10, 'F2', fit(m.role.toUpperCase(), 200 * SX, 10 * SX), C.white)
        // dados POR CARGO (v2.149) — rótulo à esquerda, valor à direita
        rowsN(3).forEach(([k, v], ri) => {
          const ry = 288 + ri * 24
          tx(20, ry, 8, 'F2', k.toUpperCase(), C.slate400)
          tRight(280, ry + 1, v === m.no ? 9.5 : 10, fit(v, 200 * SX, (v === m.no ? 9.5 : 10) * SX), C.slate700, v === m.no ? 'F3' : 'F2')
        })
        // rodapé claro
        rectPx(0, 384, 300, 42, C.tealBg)
        ops.push(`${rgb(C.tealBrd)} RG 1.1 w ${(x0).toFixed(2)} ${parseFloat(yOf(y0 + 384 * SY)).toFixed(2)} m ${(x0 + CW).toFixed(2)} ${parseFloat(yOf(y0 + 384 * SY)).toFixed(2)} l S`)
        tx(16, 398, 9, 'F2', fit(input.institution.email || input.institution.name, 200 * SX, 9 * SX, true), C.tealD, true)
        tRight(284, 399, 8.5, 'Carsai Academy', blend(C.teal, C.slate700, 0.4))
      }

      if (D === 'grafite') {
        // cabeçalho escuro (118px) com foto circular laranja + logótipo
        rectPx(0, 0, 300, 118, C.zinc800)
        circlePx(150, 63, 46, C.orange)
        photoCircle(ph, x0 + 150 * SX, y0 + 63 * SY, 43 * SX)
        if (!ph) initialsAt(150, 57, 32)
        if (!logoAt(12, 12, 32)) { rectPx(12, 12, 32, 32, blend(C.zinc800, C.white, 0.16)); tx(28, 20, 13, 'F2', instIni, C.white, true) }
        tRight(288, 14, 10, fit(input.institution.name, 128 * SX, 10 * SX, true), blend(C.zinc800, C.white, 0.9), 'F2')
        // corpo
        tx(150, 132, 15, 'F2', fit(m.name, 280 * SX, 15 * SX, true), C.zinc900, true)
        rolePill(150, 150)
        // linhas de dados com separadores — POR CARGO (v2.149)
        rowsN(4).forEach(([k, v], ri) => {
          const ry = 180 + ri * 26
          tx(20, ry, 8, 'F2', k.toUpperCase(), C.zinc400)
          if (v === m.no) tRight(280, ry + 1, 9.5, v, C.slate700, 'F3')
          else tRight(280, ry + 1, 10, fit(v, 190 * SX, 10 * SX), C.slate700, 'F2')
          ops.push(`${rgb(C.slate200)} RG 0.6 w ${(x0 + 20 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} m ${(x0 + 280 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} l S`)
        })
        // ondas laranja na base (64px): ORG@0.9 pré-misturado sobre branco + faixa escura
        wave(0, 426 - 64, 300, 64, blend(C.white, C.orange, 0.9), C.zinc800, true)
        tx(150, 426 - 16, 8.5, 'F2', fit(siteShort, 260 * SX, 8.5 * SX), C.zinc400)
      }

      if (D === 'noturno') {
        // ondas topo (80px) laranja + faixa
        wave(0, 0, 300, 80, C.orange, blend(C.orange, C.orangeDark, 0.55))
        if (!logoAt(16, 14, 32)) { rectPx(16, 14, 32, 32, blend(C.night, C.white, 0.14)); tx(32, 22, 13, 'F2', instIni, C.white, true) }
        tRight(284, 14, 10, fit(input.institution.name, 128 * SX, 10 * SX, true), C.white, 'F2')
        tRight(284, 30, 7.5, input.labels.member.toUpperCase(), blend(C.orange, C.white, 0.55))
        // foto circular (top 96, size 96, anel laranja)
        circlePx(150, 144, 51, C.orange)
        photoCircle(ph, x0 + 150 * SX, y0 + 144 * SY, 48 * SX)
        if (!ph) initialsAt(150, 138, 34)
        tx(150, 204, 16, 'F2', fit(m.name, 280 * SX, 16 * SX, true), C.white, true)
        rolePill(150, 224)
        if (allRows.some(([k]) => k === input.labels.cohort)) tx(150, 248, 9, 'F1', fit(m.cohort, 280 * SX, 9 * SX), C.zinc400)
        // linhas N.º + (Emitido do estudante / Membro desde dos demais) — v2.149
        const ntNo = allRows.find(([k]) => k === input.labels.no)
        const ntDate = allRows.find(([k]) => k === input.labels.issued || k === input.labels.since) || allRows[1]
        const ntLines: [string, string][] = []
        if (ntNo) ntLines.push(ntNo)
        if (ntDate && ntDate !== ntNo) ntLines.push(ntDate)
        ntLines.forEach(([k, v], li) => {
          const ly = 286 + li * 20
          tx(24, ly, 8, 'F2', k.toUpperCase(), C.zinc400)
          tRight(276, ly + 1, v === m.no ? 9.5 : 9.5, v, v === m.no ? blend(C.night, C.white, 0.85) : blend(C.night, C.white, 0.85), v === m.no ? 'F3' : 'F2')
        })
        // ondas base (52px) invertidas
        wave(0, 426 - 52, 300, 52, C.orange, blend(C.orange, C.orangeDark, 0.55), true)
        tx(150, 426 - 12, 8.5, 'F2', fit(siteShort, 260 * SX, 8.5 * SX), blend(C.orange, C.white, 0.7))
      }

      if (D === 'coral') {
        // v2.146 (contribuição própria): editorial coral + azul-petróleo
        const PETROL = hex('#0F4C5C'), CORAL = hex('#FB7185'), PALE = hex('#FFF1F2')
        rectPx(0, 0, 300, 82, PETROL)
        if (!logoAt(16, 16, 32)) { rectPx(16, 16, 32, 32, CORAL); tx(32, 24, 13, 'F2', instIni, C.white, true) }
        tx(56, 18, 11, 'F2', fit(input.institution.name, 210 * SX, 11 * SX, true), C.white, true)
        tx(56, 34, 8, 'F1', 'MEMBER IDENTITY', blend(PETROL, C.white, 0.8))
        circlePx(150, 108, 46, CORAL); photoCircle(ph, x0 + 150 * SX, y0 + 108 * SY, 43 * SX)
        if (!ph) initialsAt(150, 102, 32)
        tx(20, 170, 15, 'F2', fit(m.name, 260 * SX, 15 * SX, true), C.slate900, true)
        rolePill(0, 188, 20)
        const rows = rowsN(4)
        rows.forEach(([k, v], ri) => { const ry = 232 + ri * 29; tx(20, ry, 8, 'F2', k.toUpperCase(), C.slate400); tRight(280, ry + 1, 10, fit(v, 190 * SX, 10 * SX), C.slate700, 'F2'); ops.push(`${rgb(C.slate200)} RG 0.6 w ${(x0 + 20 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} m ${(x0 + 280 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} l S`) })
        rectPx(0, 390, 300, 36, CORAL); tx(16, 402, 9, 'F2', fit(input.institution.name, 180 * SX, 9 * SX, true), C.white, true); tRight(284, 404, 8.5, 'Carsai Academy', PALE)
      }

      if (D === 'vinho') {
        // v2.146 (BG): clássico institucional — cabeçalho vinho (76px) com
        // logótipo + filete dourado, foto circular ao centro com anel dourado,
        // linhas de dados com separador pontilhado e rodapé com filete vinho.
        rectPx(0, 0, 300, 76, C.wine)
        if (!logoAt(16, 16, 32)) { rectPx(16, 16, 32, 32, blend(C.wine, C.white, 0.16)); tx(32, 24, 13, 'F2', instIni, C.white, true) }
        tx(56, 20, 11, 'F2', fit(input.institution.name, 220 * SX, 11 * SX, true), C.white, true)
        tx(56, 36, 8, 'F1', fit(siteShort.toUpperCase(), 220 * SX, 8 * SX), blend(C.wine, C.white, 0.72))
        // filete dourado sob a faixa (3px)
        rectPx(0, 76, 300, 3, C.gold)
        // foto circular central (top 96, size 88, anel dourado 3px)
        circlePx(150, 140, 47, C.gold)
        photoCircle(ph, x0 + 150 * SX, y0 + 140 * SY, 44 * SX)
        if (!ph) initialsAt(150, 134, 32)
        tx(150, 192, 15, 'F2', fit(m.name, 280 * SX, 15 * SX, true), C.slate900, true)
        rolePill(150, 210)
        // linhas de dados com separador pontilhado (a tracejado — [ ] 2 dash) — POR CARGO (v2.149)
        const rows = rowsN(4)
        rows.forEach(([k, v], ri) => {
          const ry = 252 + ri * 26
          tx(20, ry, 8, 'F2', k.toUpperCase(), C.wineFaint)
          if (v === m.no) tRight(280, ry + 1, 9.5, v, C.slate700, 'F3')
          else tRight(280, ry + 1, 10, fit(v, 190 * SX, 10 * SX), C.slate700, 'F2')
          if (ri < rows.length - 1) ops.push(`${rgb(C.wineSoft)} RG 0.7 w [1.6 2.2] 0 d ${(x0 + 20 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} m ${(x0 + 280 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} l S [] 0 d`)
        })
        // rodapé claro com filete vinho (2px)
        ops.push(`${rgb(C.wine)} RG 1.6 w ${(x0).toFixed(2)} ${parseFloat(yOf(y0 + 384 * SY)).toFixed(2)} m ${(x0 + CW).toFixed(2)} ${parseFloat(yOf(y0 + 384 * SY)).toFixed(2)} l S`)
        tx(16, 398, 9, 'F2', fit(input.institution.email || input.institution.name, 200 * SX, 9 * SX, true), C.wine, true)
        tRight(284, 399, 8.5, 'Carsai Academy', C.zinc400)
      }

      if (D === 'quartz') {
        // v2.146 (BG): moderno minimalista — barra lateral escura (12px) com
        // ponta laranja na base, foto no canto superior direito, tipografia à
        // esquerda com régua laranja sobre o nome.
        rectPx(0, 0, 12, 426, C.slate900)
        rectPx(0, 426 - 44, 12, 44, C.orange)
        // foto circular no canto (top 22, size 66, anel claro)
        circlePx(244, 55, 36, C.slate200)
        photoCircle(ph, x0 + 244 * SX, y0 + 55 * SY, 33 * SX)
        if (!ph) initialsAt(244, 49, 24)
        // instituição no topo-esquerda — v2.151 (BR): LOGÓTIPO ao lado do nome
        // (o quartz era um dos modelos sem logo; agora espelha o HTML)
        if (!logoAt(24, 18, 30)) { rectPx(24, 18, 30, 30, C.slate200); tx(39, 25, 12, 'F2', instIni, C.slate700, true) }
        tx(62, 22, 12, 'F2', fit(input.institution.name, 140 * SX, 12 * SX, true), C.slate900, true)
        tx(62, 40, 8, 'F1', fit(siteShort, 140 * SX, 8 * SX), C.slate400)
        // régua laranja + nome + cargo
        rectPx(24, 116, 32, 3, C.orange)
        tx(24, 134, 16, 'F2', fit(m.name, 252 * SX, 16 * SX, true), C.zinc900, true)
        rolePill(0, 152, 24)
        // linhas de dados com separadores — POR CARGO (v2.149)
        const rows = rowsN(4)
        rows.forEach(([k, v], ri) => {
          const ry = 208 + ri * 26
          tx(24, ry, 8, 'F2', k.toUpperCase(), C.slate400)
          if (v === m.no) tRight(276, ry + 1, 9.5, v, C.slate700, 'F3')
          else tRight(276, ry + 1, 10, fit(v, 180 * SX, 10 * SX), C.slate700, 'F2')
          if (ri < rows.length - 1) ops.push(`${rgb(C.slate200)} RG 0.6 w ${(x0 + 24 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} m ${(x0 + 276 * SX).toFixed(2)} ${parseFloat(yOf(y0 + (ry + 18) * SY)).toFixed(2)} l S`)
        })
        // rodapé — site centrado (tx com px=150 centra via pxAlign)
        tx(150, 426 - 16, 8.5, 'F1', fit(siteShort, 240 * SX, 8.5 * SX), C.zinc400)
      }
      } // fim: else da frente (isBack desenha só o verso)
    }

    // ── página: conteúdo + objecto ──
    const content = latin1Bytes(ops.join('\n'))
    const contentRef = builder.add(`<< /Length ${content.length} >>`, content)
    const xobjs = [
      logoRef ? `/Im${logoRef} ${logoRef} 0 R` : '',
      ...photos.filter(Boolean).map((q) => `/Im${q!.ref} ${q!.ref} 0 R`),
    ].filter(Boolean).join(' ')
    const pageRef = builder.add(
      `<< /Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] ` +
      `/Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> ${xobjs ? `/XObject << ${xobjs} >>` : ''} >> ` +
      `/Contents ${contentRef} 0 R >>`,
    )
    pageRefs.push(pageRef)
  }

  // /Pages em pagesNum (o próximo add), /Catalog a seguir — build(catalog)
  builder.add(`<< /Type /Pages /Kids [${pageRefs.map((r) => `${r} 0 R`).join(' ')}] /Count ${pages} >>`)
  const catalogRef = builder.add(`<< /Type /Catalog /Pages ${pagesNum} 0 R >>`)
  const bytes = builder.build(catalogRef)
  return bytesToDataUrl(bytes)
}
