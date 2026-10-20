// Carsai LMS — v2.128.0: MAPA DE ÁFRICA NO LADO OPOSTO (dono: «já que um lado
//     tem mapa de Moçambique, outro lado coloque o de África») — silhueta do
//     continente (Natural Earth 110m, continent AFRICA + Madagascar) na margem
//     direita, mesma tinta clara do mapa MZ, estrela dourada marcando
//     MOÇAMBIQUE dentro do continente (paridade HTML); helper genérico
//     mapSideOps desenha os dois mapas (MZ esquerda, África direita).
// v2.127.0: CERTIFICADO REDESENHADO — «estiloso e único».
// PT: o dono analisou o papel v2.126 e pediu (1) os CARIMBOS OFICIAIS de
//     volta («não são mais os mesmos» — os PNG /brand/stamp-*.png de v2.103,
//     texto em arco + aro duplo, tinta vermelha sobre transparente); (2) o
//     LOGO no fundo de volta (a marca d'água P&B tinha saído para dar lugar
//     ao mapa — «o mapa poderia estar de lado»); (3) FIM dos símbolos/
//     círculos (bandas capulana de peixes/flores, sol-nascentes, medalhões,
//     insignias, rabiscos — «tire aqueles símbolos/círculos e tal»); (4)
//     design mais ELEGANTE e único, inspirado em modelos clássicos
//     («pode pegar modelos na internet, analizar e escolher»).
// v2.127 (o novo papel, modelo «classic elegant» dos catálogos 2026):
//      • MOLDURA CLÁSSICA — régua laranja 2.5pt + filete dourado + linha
//        fina TRACEJADA (textura guilhoché discreta) + CANTOS GRAVADOS
//        (L duplo dourado/laranja com losango âncora — sem círculos)
//      • MARCA D'ÁGUA do logo (P&B) de VOLTA ao centro do papel
//      • MAPA DE MOÇAMBIQUE DE LADO — silhueta vertical na margem
//        esquerda, muito clara, estrela dourada em Maputo (identidade)
//      • CARIMBOS OFICIAIS (PNG do dono, alphaScale 0.75) sobre as duas
//        assinaturas de direcão — browser via canvas, servidor via
//        DECODIFICADOR PNG EM JS PURO (loadPngWithAlpha: o sharp nunca
//        entrou no bundle serverless e os carimbos saíam invisíveis)
//      • papel LIMPO: sem bandas capulana, sem medalhões/círculos, sem
//        rabiscos — o nome do estudante é o herói (modelos modernos)
// v2.126 (histórico): carimbos 100% vectoriais (saem na v2.127), snapshot
//     course_title/path_title na emissão, rodapé das pontas removido.
// v2.125.1: a rota GET /api/certificates/pdf recebia «client references» por
//     causa de «use client» nos módulos partilhados — NUNCA mais «use client»
//     aqui (a rota de download das apps importa este gerador).
// v2.125: moldura capulana (saem na v2.127 por pedido do dono).
// v2.122: moldura tripla dourada com rosetas (evoluída para os cantos
//     gravados da v2.127).
// v2.104: frase formal «Certificamos que … concluiu com aproveitamento …».
// v2.102: caixa do curso destacada com barra lateral laranja.
// v2.101: logo em cima, nome da plataforma abaixo, rótulos traduzidos
//     (DocLang — ver doc-labels.ts), marca d'água, fonte manuscrita.
// EN: elegant classic A4-landscape certificate: double orange/gold frame with
//     engraved corners, centered B&W logo watermark, Mozambique map silhouette
//     on the left margin (gold star on Maputo) and Africa continent silhouette
//     on the right margin (gold star on Mozambique), the owner's OFFICIAL rubber
//     stamps (PNG assets) over the direction signatures, QR → public verify
//     page, translated labels (6 Latin-script languages). Zero dependencies;
//     server-side stamps use a pure-JS PNG decoder (no sharp needed).

import {
  PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg,
  addJpegObject, addAlphaImageObject, addSignatureFontObject,
  loadSignatureTtf, qrMatrix, qrOps, drawImageOp, sealOps,
  loadStampImage,
} from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { signatureTextWidth } from './signature-font.ts'
import { CERT_LABELS, toDocLang, type DocLang } from './doc-labels.ts'
// v2.126: contorno de MOÇAMBIQUE (silhueta lateral do papel)
import { MOZ_POLYGON, MAPUTO_NORM } from './moz-map.ts'
// v2.128: contorno de ÁFRICA (lado oposto do papel — dono: «já que um lado
// tem mapa de Moçambique, outro lado coloque o de África»)
import { AFRICA_POLYGONS, AFRICA_W, AFRICA_H, MOZ_IN_AFRICA } from './africa-map.ts'

export interface CertificatePdfInput {
  kind: 'course' | 'path'
  serial: string
  issuedStr: string
  student: string
  course: string
  // categoria do curso (contexto; o papel limpo v2.127 já não desenha ícones)
  category?: string | null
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
  // v2.116.3: motivo escolhido pelo admin/formador (courses.certificate_motif)
  // v2.127: o papel limpo não desenha medalhões; o campo mantém-se (contrato
  // da API + editores) e o cartão HTML usa-o no seletor de motivos.
  motifOverride?: string | null
}

const W = 841.89 // A4 paisagem
const H = 595.28
const ORANGE = '0.918 0.345 0.047'      // #EA580C
const ORANGE_SOFT = '0.945 0.643 0.373' // #F1A45F
const ORANGE_WASH = '0.992 0.957 0.906' // caixa do curso (#FDF4E7)
const DARK = '0.263 0.078 0.027'        // #431407
const GOLD = '0.788 0.588 0.180'        // #C9962E — dourado clássico
const GOLD_SOFT = '0.929 0.851 0.639'   // #EDD9A3 — dourado claro
// v2.126: tons CLAROS do mapa lateral (fundo — nunca competem com o texto)
const BG_ICON = '0.951 0.843 0.722'     // contorno do mapa (#F2D7B8)
const MAP_FILL = '0.982 0.952 0.908'    // preenchimento do mapa (creme ~7%)

const CEO_FALLBACK = 'Carimo S. Mpinda'

/** Motivo do ícone dinâmico — v2.104. Mapeia o nome/slug da categoria para um
 *  desenho vectorial. v2.116: SUB-CATEGORIAS — o título do curso (quando
 *  passado em `course`) afina o motivo para 11 desenhos novos; sem sinal,
 *  mantém os motivos largos.
 *  Exportado para o cartão HTML e os editores (admin/formador) usarem o MESMO
 *  mapeamento (lucide). v2.127: o PAPEL limpo já não desenha medalhões, mas o
 *  mapeamento mantém-se (contrato dos editores e do seletor de motivos). */
export type CertMotif = 'code' | 'monitor' | 'megaphone' | 'briefcase' | 'palette' | 'route' | 'laurel'
  | 'sheet' | 'doc' | 'slides' | 'camera' | 'video' | 'mic' | 'globe' | 'mobile' | 'bot' | 'network' | 'money'
// v2.116.3 (roadmap): ESCOLHA MANUAL — o admin/formador pode fixar o motivo do
// certificado POR CURSO (courses.certificate_motif); ''/inválido = automático.
// Lista exportada para os editores validarem e para o certMotifFor aceitar.
export const CERT_MOTIFS: readonly CertMotif[] = ['code', 'monitor', 'megaphone', 'briefcase', 'palette', 'route', 'laurel',
  'sheet', 'doc', 'slides', 'camera', 'video', 'mic', 'globe', 'mobile', 'bot', 'network', 'money'] as const
export function certMotifFor(category: string | null | undefined, kind: 'course' | 'path', course?: string | null, override?: string | null): CertMotif {
  if (kind === 'path') return 'route'
  // v2.116.3: override MANUAL do curso ganha sempre (se for um motivo válido)
  if (override && (CERT_MOTIFS as readonly string[]).includes(override)) return override as CertMotif
  const norm = (v: string | null | undefined) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const s = norm(category)
  if (!s) return 'laurel'
  // v2.116: SUB-CATEGORIA — categoria + título do curso afins primeiro (mais
  // específicos); «informatica + Excel» dá planilha, não o monitor largo
  const both = `${s} ${norm(course)}`
  if (/(excel|planilha|spreadsheet|folha de calculo|base de dados|dados\b)/.test(both)) return 'sheet'
  if (/(word|processador|documento|redac|\btexto\b)/.test(both)) return 'doc'
  if (/(powerpoint|apresenta|slide|pitch)/.test(both)) return 'slides'
  if (/(fotograf|camera|photo|imagem)/.test(both)) return 'camera'
  if (/(video|filme|cinema|premiere|edicao de video|youtube)/.test(both)) return 'video'
  if (/(audio|podcast|microf|musica|radio|sonor|som\b)/.test(both)) return 'mic'
  if (/(site|internet|html|css|landing|seo|blog)/.test(both)) return 'globe'
  if (/(mobile|aplicativ|android|\bios\b|flutter|telemovel)/.test(both)) return 'mobile'
  if (/(inteligencia artificial|chatgpt|machine learn|\bia\b|robo|automacao|prompt)/.test(both)) return 'bot'
  if (/(rede|network|servidor|sistem|infraestrutura|nuvem|cloud|seguranca)/.test(both)) return 'network'
  if (/(financ|contabil|invest|econom|fatura|imposto|salario|orcamento|dinheiro)/.test(both)) return 'money'
  if (/(cod|program|dev|softwar|web|comput|inform|produt|office|dados|data)/.test(s)) return 'code'
  if (/(marketing|mega|vend|public|trafego|social|comunic)/.test(s)) return 'megaphone'
  if (/(negoci|business|empreend|gesta|financ|contabil|econom)/.test(s)) return 'briefcase'
  if (/(design|arte|grafic|paleta|visual|multim|fotograf)/.test(s)) return 'palette'
  if (/(informatic|monitor|computad|inform|produtiv|excel|word)/.test(s)) return 'monitor'
  return 'laurel'
}

/** Estrela de 5 pontas PREENCHIDA centrada em (cx, cyPdf) — PDF pos-fixo. */
function starOps(ops: string[], cx: number, cyPdf: number, r: number, gray: string) {
  const pts: string[] = []
  for (let i = 0; i <= 5; i++) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cyPdf + r * Math.sin(a)).toFixed(2)} ${i === 0 ? 'm' : 'l'}`)
    const a2 = a + Math.PI / 5
    const r2 = r * 0.42
    pts.push(`${(cx + r2 * Math.cos(a2)).toFixed(2)} ${(cyPdf + r2 * Math.sin(a2)).toFixed(2)} l`)
  }
  ops.push(`${gray} rg ${pts.join(' ')} h f`)
}

// ── v2.127: MAPAS DE LADO (dono: «o mapa poderia estar de lado ou como
//    iconezinhos»; v2.128: «já que um lado tem mapa de Moçambique, outro lado
//    coloque o de África») — silhuetas MUITO claras nas margens, estrela
//    dourada no ponto de identidade (Maputo no MZ; Moçambique em África).
//    Identidade sem ocupar o centro (que voltou a ser da marca d'água). ──
/** Helper genérico: desenha UMA silhueta de lado — anéis num espaço SW×SH
 *  (y para baixo) escalados para caber na caixa, preenchidos + contorno
 *  claro + estrela dourada opcional no ponto de identidade. */
function mapSideOps(
  ops: string[],
  rings: readonly (readonly [number, number])[][],
  spaceW: number, spaceH: number,
  star: readonly [number, number] | null,
  cx: number, cyTop: number, w: number, h: number,
) {
  const s = Math.min(w / spaceW, h / spaceH)
  const x0 = cx - (spaceW * s) / 2
  const y0 = cyTop - h / 2 // topo da caixa (coordenadas TOPO)
  const PX = (nx: number) => x0 + nx * s
  const PY = (ny: number) => (H - (y0 + ny * s)).toFixed(2)
  // TODOS os anéis num SÓ caminho (sub-caminhos m…l…h) — continente + ilhas
  // (Madagascar; no MZ é um anel único — mesmo caminho serve para os dois)
  const path = rings.map((ring) =>
    ring.map(([nx, ny], j) => `${j === 0 ? `${PX(nx).toFixed(2)} ${PY(ny)} m` : `${PX(nx).toFixed(2)} ${PY(ny)} l`}`).join(' ') + ' h',
  ).join(' ')
  ops.push(`${MAP_FILL} rg ${path} f`)
  ops.push(`${BG_ICON} RG 1.1 w 1 J 1 j ${path} S`)
  // estrela dourada no ponto de identidade (Maputo / Moçambique em África)
  if (star) starOps(ops, PX(star[0]), H - (y0 + star[1] * s), Math.max(4.5, 9 * s), GOLD)
}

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
  // v2.127: CARIMBOS OFICIAIS de volta (PNG do dono, v2.103) + MARCA D'ÁGUA
  // P&B do logo de volta ao centro. No servidor os PNG são decodificados em
  // JS puro (loadPngWithAlpha) — o sharp nunca entrou no bundle serverless.
  const [rLogo, rMark, rTtf, rStampMz, rStampLms] = await Promise.allSettled([
    loadJpeg('/brand/logo-print.jpg', base),
    loadJpeg('/brand/logo-watermark.jpg', base),
    loadSignatureTtf(base),
    loadStampImage('/brand/stamp-carsaimz.png', base, 0.75),
    loadStampImage('/brand/stamp-lms.png', base, 0.75),
  ])
  const logoImg = rLogo.status === 'fulfilled' ? rLogo.value : null
  const markImg = rMark.status === 'fulfilled' ? rMark.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null
  const stampMz = rStampMz.status === 'fulfilled' ? rStampMz.value : null
  const stampLms = rStampLms.status === 'fulfilled' ? rStampLms.value : null

  // ── MOLDURA CLÁSSICA (v2.127 — dono: «melhore design … modelos na internet …
  //    mais estiloso e único»; «tire aqueles símbolos/círculos e tal»): régua
  //    laranja + filete dourado + linha fina TRACEJADA (textura guilhoché
  //    discreta dos diplomas clássicos) + CANTOS GRAVADOS (L duplo com losango
  //    âncora). Nada de círculos, bandas ou medalhões — papel limpo. ──
  ops.push(`${ORANGE} RG 2.5 w 16 16 ${W - 32} ${H - 32} re S`)
  ops.push(`${GOLD} RG 0.9 w 26 26 ${W - 52} ${H - 52} re S`)
  ops.push(`${GOLD_SOFT} RG 0.5 w [0.9 2.7] 0 d 31 31 ${W - 62} ${H - 62} re S [] 0 d`)
  // CANTOS GRAVADOS — L duplo dourado/laranja + losango âncora (sem círculos)
  // cx/cyTop em coordenadas TOPO; sx/sy apontam os braços PARA DENTRO do papel:
  // topo (sy=+1) desce, fundo (sy=−1) sobe — no PDF (y para cima) isso é
  // SEMPRE subtrair: Y(dy) = cy − sy·dy (braços nunca saem da página).
  const corner = (cx: number, cyTop: number, sx: 1 | -1, sy: 1 | -1) => {
    const cy = H - cyTop
    const X = (dx: number) => cx + sx * dx
    const Y = (dy: number) => cy - sy * dy
    // L dourado (1.6pt): 52pt de braço
    ops.push(`${GOLD} RG 1.6 w 1 J ${X(0).toFixed(2)} ${Y(0).toFixed(2)} m ${X(52).toFixed(2)} ${Y(0).toFixed(2)} l ${X(0).toFixed(2)} ${Y(0).toFixed(2)} m ${X(0).toFixed(2)} ${Y(52).toFixed(2)} l S`)
    // L laranja (0.8pt): 28pt de braço, 8pt para dentro
    ops.push(`${ORANGE} RG 0.8 w 1 J ${X(8).toFixed(2)} ${Y(8).toFixed(2)} m ${X(36).toFixed(2)} ${Y(8).toFixed(2)} l ${X(8).toFixed(2)} ${Y(8).toFixed(2)} m ${X(8).toFixed(2)} ${Y(36).toFixed(2)} l S`)
    // losango âncora no vértice
    const d = 3.4
    ops.push(`${ORANGE} rg ${cx.toFixed(2)} ${(cy + sy * d).toFixed(2)} m ${(cx + sx * d).toFixed(2)} ${cy.toFixed(2)} l ${cx.toFixed(2)} ${(cy - sy * d).toFixed(2)} l ${(cx - sx * d).toFixed(2)} ${cy.toFixed(2)} l h f`)
  }
  corner(40, 40, 1, 1)
  corner(W - 40, 40, -1, 1)
  corner(40, H - 40, 1, -1)
  corner(W - 40, H - 40, -1, -1)

  // ── marca d'água (FUNDO — logo P&B, de VOLTA ao centro; dono: «tirou logo
  //    no fundo») — o jpg já nasce claro, desenhado sem máscara ──
  if (markImg) {
    const mh = 300
    const mw = (mh * markImg.w) / markImg.h
    ops.push(drawImageOp('ImMark', (W - mw) / 2, (H - mh) / 2 + 20, mw, mh, y))
  }

  // ── v2.127/2.128: MAPAS DE LADO — Moçambique na margem ESQUERDA (dono:
  //    «o mapa poderia estar de lado») e ÁFRICA na DIREITA (dono: «já que um
  //    lado tem mapa de Moçambique, outro lado coloque o de África»), ambos
  //    muito claros, centrados no mesmo eixo; estrela dourada de identidade ──
  mapSideOps(ops, [MOZ_POLYGON], 614.2, 1000, MAPUTO_NORM, 118, 253, 126, 206)
  mapSideOps(ops, AFRICA_POLYGONS, AFRICA_W, AFRICA_H, MOZ_IN_AFRICA, W - 118, 253, 126, 132)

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
  // «Certificamos que» abre a frase (v2.104: formal)…
  center(W / 2, 191, 9.5, 'F1', L.certifiesThat, '0.45 0.45 0.45')
  // nome do estudante (grande; trunca para caber numa linha) — o HERÓI do papel
  const student = input.student || '—'
  center(W / 2, 223, 27, 'F2', student.length > 44 ? `${student.slice(0, 43)}…` : student, DARK)
  // …e o conector liga o nome à caixa do curso («concluiu com aproveitamento…»)
  center(W / 2, 252, 10.5, 'F1', input.kind === 'path' ? L.completedPath : L.completedCourse, '0.45 0.45 0.45')

  // curso/trilha numa CAIXA destacada com barra lateral laranja (v2.102)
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
  // v2.104: FÓRMULA DE ENCERRAMENTO formal («E, para constar aos devidos fins…»)
  center(W / 2, 350, 8.5, 'F1', L.closing, '0.5 0.5 0.5')

  // ── banda do meio: data+serial | QR (o SELO foi para o canto superior direito) ──
  text(88, 366, 8, 'F1', L.issuedOn, '0.45 0.45 0.45')
  text(88, 382, 13, 'F2', input.issuedStr || '-', DARK)
  text(88, 406, 8, 'F1', L.serial, '0.45 0.45 0.45')
  text(88, 421, 9, 'F3', input.serial || '')

  const QR_PT = 70
  const qrX = 340 // QR mais à esquerda — a secção de assinaturas ocupa a direita
  const qrTop = 356
  {
    const m = await qrMatrix(input.verifyUrl)
    ops.push(qrOps(m, qrX, qrTop, QR_PT, y))
  }
  center(qrX + QR_PT / 2, 441, 7.5, 'F1', L.qrHint, '0.45 0.45 0.45')

  // SELO de autenticidade — MINÚSCULO no canto SUPERIOR DIREITO (v2.103, dono:
  // «tirar selo ou colocar no canto superior direito (minúsculo)»)
  ops.push(sealOps(W - 64, H - 124, 16, ORANGE_WASH, ORANGE))

  // ── SECÇÃO DE ASSINATURAS (v2.103): fixa POR BAIXO, única, separada por
  //    divisor — nada aqui além das assinaturas. Ordem do dono:
  //    Formador > Carsai Mozambique > Carsai LMS ──
  ops.push(`${ORANGE_SOFT} RG 0.8 w 88 ${y(470)} m ${(W - 88).toFixed(2)} ${y(470)} l S`)
  const col1 = 150
  const col2 = W / 2
  const col3 = W - 150
  const lineW = 150
  const nameTop = 500
  const lineTop = 528
  const capTop = 542
  // a fonte manuscrita SÓ existe quando o TTF foi embutido (fallback: bold)
  const FS: 'F5' | 'F2' = ttf ? 'F5' : 'F2'
  const sig = (cx: number, name: string, caption: string) => {
    if (name) center(cx, nameTop, 17, FS, name)
    else center(cx, nameTop, 10, 'F1', L.sigEmpty, '0.6 0.6 0.6')
    ops.push(`0.35 0.35 0.35 RG 0.7 w ${(cx - lineW / 2).toFixed(2)} ${y(lineTop)} m ${(cx + lineW / 2).toFixed(2)} ${y(lineTop)} l S`)
    center(cx, capTop, 8.5, 'F1', caption, '0.45 0.45 0.45')
  }
  sig(col1, input.instructor || '', L.instructor)
  sig(col2, CEO_FALLBACK, `${L.dgRole} · Carsai Mozambique`)
  sig(col3, input.signatoryName || CEO_FALLBACK, `${input.signatoryRole || L.dgRole} · Carsai LMS`)

  // ── CARIMBOS OFICIAIS (v2.127 — dono: «carimbos não são mais os mesmos
  //    (oficiais)»): os PNG do dono de v2.103 voltam, sobre as duas
  //    assinaturas de direcão, semi-transparentes (alphaScale 0.75) e SEM
  //    inclinação — como foram desenhados. Browser: canvas; servidor: JS puro. ──
  const stampTop = 462
  const stampH = 72
  if (stampMz) {
    const sw = (stampH * stampMz.w) / stampMz.h
    ops.push(drawImageOp('ImStampMz', col2 - sw / 2 + 26, stampTop, sw, stampH, y))
  }
  if (stampLms) {
    const sw = (stampH * stampLms.w) / stampLms.h
    ops.push(drawImageOp('ImStampLms', col3 - sw / 2 + 26, stampTop, sw, stampH, y))
  }

  // ── v2.126: rodapé das duas pontas REMOVIDO (dono: «tire as palavras do
  //    footer dos dois cantos») — mantido na v2.127 ──

  // ── montagem ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  if (logoImg) xobj.push(`/ImLogo ${addJpegObject(builder, logoImg)} 0 R`)
  if (markImg) xobj.push(`/ImMark ${addJpegObject(builder, markImg)} 0 R`)
  if (stampMz) xobj.push(`/ImStampMz ${addAlphaImageObject(builder, stampMz)} 0 R`)
  if (stampLms) xobj.push(`/ImStampLms ${addAlphaImageObject(builder, stampLms)} 0 R`)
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
