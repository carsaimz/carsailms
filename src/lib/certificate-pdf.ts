// Carsai Academy — v2.131.0: CERTIFICADO MODERNO — moldura MINIMALISTA ARREDONDADA
//     (anel laranja 2.2pt + filete dourado 0.7pt, ambos com cantos em Bézier;
//     sai o guilhoché tracejado e os cantos gravados), QUARTOS-DE-DISCO muito
//     claros nos dois cantos SUPERIORES (acento geométrico discreto), BARRA DE
//     GRADIENTE laranja→dourado sob o nome da plataforma, SUBTÍTULO em «pill»
//     arredondada, caixa do curso ARREDONDADA, CARGA/NOTA em chips dourados e
//     contorno suave no QR. Mapas, marca d'água, carimbos oficiais, selo,
//     assinaturas e frase formal MANTIDOS (paridade HTML no cert-signatures).
// v2.128.0: MAPA DE ÁFRICA NO LADO OPOSTO (regra: «já que um lado
//     tem mapa de Moçambique, outro lado coloque o de África») — silhueta do
//     continente (Natural Earth 110m, continent AFRICA + Madagascar) na margem
//     direita, mesma tinta clara do mapa MZ, estrela dourada marcando
//     MOÇAMBIQUE dentro do continente (paridade HTML); helper genérico
//     mapSideOps desenha os dois mapas (MZ esquerda, África direita).
// v2.127.0: CERTIFICADO REDESENHADO — «estiloso e único».
// PT: a revisão do papel v2.126 trouxe (1) os CARIMBOS OFICIAIS de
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
//      • CARIMBOS OFICIAIS (PNG oficiais, alphaScale 0.75) sobre as duas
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
// v2.125: moldura capulana (saem na v2.127 por requisito de produto).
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
// v2.128: contorno de ÁFRICA (lado oposto do papel — Regra: «já que um lado
// tem mapa de Moçambique, outro lado coloque o de África»)
import { AFRICA_POLYGONS, AFRICA_W, AFRICA_H, MOZ_IN_AFRICA } from './africa-map.ts'
// v2.128.1: CertMotif/CERT_MOTIFS vivem em ./cert-motifs.ts (módulo mínimo,
// sem dependências) — os editores client importam a lista de LÁ, para não
// arrastarem pdf-core + qrcode (polyfill buffer) para o bundle inicial do
// navegador. Aqui apenas re-exportado (rota /api/certificates/pdf, testes).
import { CERT_MOTIFS, type CertMotif } from './cert-motifs.ts'
export { CERT_MOTIFS }
export type { CertMotif }
// v2.143 (AW): desenhos (molduras) — lista sem dependências + validador
import { CERT_DESIGNS, certDesignOf, type CertDesign } from './cert-designs.ts'
export { CERT_DESIGNS, certDesignOf }
export type { CertDesign }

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
  // v2.101: idioma dos RÓTULOS do documento (regra: baixar pede idioma)
  lang?: DocLang | string | null
  // v2.116.3: motivo escolhido pelo admin/formador (courses.certificate_motif)
  // v2.127: o papel limpo não desenha medalhões; o campo mantém-se (contrato
  // da API + editores) e o cartão HTML usa-o no seletor de motivos.
  motifOverride?: string | null
  // v2.143 (AW): DESENHO da moldura escolhido pelo admin NA PLATAFORMA
  // (site_settings.certificate_design) — inválido/omisso = «aurora».
  design?: string | null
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

// v2.131: KAPPA do círculo unitário (Bézier ≈ arco) para cantos arredondados
const KAPPA = 0.5523

/** Rectângulo ARREDONDADO (v2.131) — path Bézier em coordenadas TOPO.
 *  fill? → preenche (rg + f); stroke? → traça (RG + S). Cantos sempre dentro
 *  da página (invariante anti-raios dos testes). */
function rrOps(
  ops: string[],
  x: number, yTop: number, w: number, h: number, r: number,
  opts: { fill?: string; stroke?: string; strokeW?: number } = {},
) {
  const y1 = H - yTop          // topo em PDF (y para cima)
  const y0 = y1 - h            // fundo em PDF
  const k = KAPPA * r
  const n = (v: number) => v.toFixed(2)
  const p = [
    `${n(x + r)} ${n(y1)} m`,
    `${n(x + w - r)} ${n(y1)} l`,
    `${n(x + w - r + k)} ${n(y1)} ${n(x + w)} ${n(y1 - r + k)} ${n(x + w)} ${n(y1 - r)} c`,
    `${n(x + w)} ${n(y0 + r)} l`,
    `${n(x + w)} ${n(y0 + r - k)} ${n(x + w - r + k)} ${n(y0)} ${n(x + w - r)} ${n(y0)} c`,
    `${n(x + r)} ${n(y0)} l`,
    `${n(x + r - k)} ${n(y0)} ${n(x)} ${n(y0 + r - k)} ${n(x)} ${n(y0 + r)} c`,
    `${n(x)} ${n(y1 - r)} l`,
    `${n(x)} ${n(y1 - r + k)} ${n(x + r - k)} ${n(y1)} ${n(x + r)} ${n(y1)} c`,
    'h',
  ].join(' ')
  if (opts.fill) ops.push(`${opts.fill} rg ${p} f`)
  if (opts.stroke) ops.push(`${opts.stroke} RG ${opts.strokeW ?? 1} w ${p} S`)
}

/** QUARTO-DE-DISCO (v2.131) — acento geométrico dos cantos superiores.
 *  (cx, cyTop) = centro em coordenadas TOPO; arco ccw de a0 para a1 (rad).
 *  Todos os pontos de controlo ficam dentro da página (invariante). */
function quarterDiscOps(ops: string[], cx: number, cyTop: number, r: number, a0: number, a1: number, color: string) {
  const cy = H - cyTop
  const px = (a: number) => cx + r * Math.cos(a)
  const py = (a: number) => cy + r * Math.sin(a)
  const tx = (a: number) => -Math.sin(a)
  const ty = (a: number) => Math.cos(a)
  const p0x = px(a0), p0y = py(a0)
  const p3x = px(a1), p3y = py(a1)
  const p1x = p0x + r * KAPPA * tx(a0), p1y = p0y + r * KAPPA * ty(a0)
  const p2x = p3x - r * KAPPA * tx(a1), p2y = p3y - r * KAPPA * ty(a1)
  const n = (v: number) => v.toFixed(2)
  ops.push(`${color} rg ${n(cx)} ${n(cy)} m ${n(p0x)} ${n(p0y)} l ${n(p1x)} ${n(p1y)} ${n(p2x)} ${n(p2y)} ${n(p3x)} ${n(p3y)} c h f`)
}

// ── v2.143 (AW): PALETAS POR DESENHO — a moldura muda, o corpo é o mesmo.
//    Cores em espaço PDF «r g b» (0–1). Campos: paper (fundo do papel, null =
//    branco), ink (texto principal), softInk/faintInk (rótulos), accent
//    (barra do curso/QR), accentSoft (contornos), boxFill/chipFill/pillFill
//    (caixa, chips, subtítulo), pillInk, divider, sigLine/sigInk, sealA/sealB,
//    headerInk («CARSAI ACADEMY»), gradA→gradB (barra de gradiente), mapFill/
//    mapStroke (silhuetas laterais), serialInk, watermark (marca d'água JPG
//    só em papéis claros), qrPlate (prancha branca atrás do QR em papéis
//    escuros), logo (logótipo no cabeçalho) + logoWhite (variante BRANCA —
//    v2.147: o logótipo é PNG TRANSPARENTE (/logo.png e /brand/logo-white.png);
//    papéis escuros usam a variante branca em vez de omitir).
interface DesignPalette {
  paper: string | null
  dark: boolean
  ink: string
  softInk: string
  faintInk: string
  serialInk: string
  accent: string
  accentSoft: string
  boxFill: string
  chipFill: string
  pillFill: string
  pillInk: string
  divider: string
  sigLine: string
  sigInk: string
  sealA: string
  sealB: string
  headerInk: string
  gradA: [number, number, number]
  gradB: [number, number, number]
  mapFill: string
  mapStroke: string
  watermark: boolean
  qrPlate: string | null
  logo: boolean
  logoWhite: boolean
}

const PALETTES: Record<CertDesign, DesignPalette> = {
  aurora: {
    paper: null, dark: false,
    ink: DARK, softInk: '0.45 0.45 0.45', faintInk: '0.5 0.5 0.5', serialInk: '0 0 0',
    accent: ORANGE, accentSoft: ORANGE_SOFT,
    boxFill: ORANGE_WASH, chipFill: GOLD_SOFT, pillFill: ORANGE_WASH, pillInk: DARK,
    divider: ORANGE_SOFT, sigLine: '0.35 0.35 0.35', sigInk: '0 0 0',
    sealA: ORANGE_WASH, sealB: ORANGE, headerInk: DARK,
    gradA: [0.918, 0.345, 0.047], gradB: [0.788, 0.588, 0.180],
    mapFill: MAP_FILL, mapStroke: BG_ICON, watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  esmeralda: {
    paper: null, dark: false,
    ink: '0.059 0.176 0.290', softInk: '0.35 0.42 0.47', faintInk: '0.45 0.50 0.55', serialInk: '0 0 0',
    accent: '0.059 0.470 0.298', accentSoft: '0.42 0.78 0.58',
    boxFill: '0.914 0.973 0.937', chipFill: '0.82 0.93 0.86', pillFill: '0.914 0.973 0.937', pillInk: '0.059 0.176 0.290',
    divider: '0.42 0.78 0.58', sigLine: '0.40 0.44 0.47', sigInk: '0.059 0.176 0.290',
    sealA: '0.914 0.973 0.937', sealB: '0.059 0.470 0.298', headerInk: '0.118 0.227 0.373',
    gradA: [0.086, 0.420, 0.270], gradB: [0.420, 0.750, 0.550],
    mapFill: '0.90 0.95 0.92', mapStroke: '0.55 0.75 0.63', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  noite: {
    paper: '0.047 0.043 0.039', dark: true,
    ink: '0.965 0.937 0.851', softInk: '0.71 0.67 0.57', faintInk: '0.56 0.53 0.46', serialInk: '0.85 0.83 0.78',
    accent: GOLD, accentSoft: GOLD,
    boxFill: '0.145 0.133 0.110', chipFill: '0.24 0.21 0.13', pillFill: '0.24 0.21 0.13', pillInk: GOLD_SOFT,
    divider: '0.45 0.41 0.32', sigLine: '0.42 0.39 0.32', sigInk: '0.965 0.937 0.851',
    sealA: '0.24 0.21 0.13', sealB: GOLD, headerInk: GOLD,
    gradA: [0.788, 0.588, 0.180], gradB: [0.929, 0.851, 0.639],
    // v2.147: logótipo BRANCO transparente no papel escuro (antes saía — o JPG
    // nascia para papel branco e ficava numa caixa branca)
    mapFill: '0.17 0.155 0.125', mapStroke: '0.42 0.36 0.24', watermark: false, qrPlate: '1 1 1', logo: true, logoWhite: true,
  },
  ondas: {
    paper: null, dark: false,
    ink: '0.118 0.227 0.482', softInk: '0.38 0.45 0.55', faintInk: '0.48 0.53 0.60', serialInk: '0 0 0',
    accent: '0.145 0.388 0.922', accentSoft: '0.55 0.72 0.98',
    boxFill: '0.925 0.949 0.988', chipFill: '0.859 0.906 0.980', pillFill: '0.925 0.949 0.988', pillInk: '0.118 0.227 0.482',
    divider: '0.55 0.72 0.98', sigLine: '0.42 0.47 0.55', sigInk: '0.118 0.227 0.482',
    sealA: '0.925 0.949 0.988', sealB: '0.145 0.388 0.922', headerInk: '0.145 0.388 0.922',
    gradA: [0.145, 0.388, 0.922], gradB: [0.420, 0.620, 0.950],
    // v2.147: a onda superior já não empurra o logótipo — PNG transparente regressa
    mapFill: '0.92 0.945 0.985', mapStroke: '0.60 0.72 0.90', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  // v2.146 (contribuição própria): «maputo» — editorial terracota/petróleo com
  // assinatura moçambicana; mantém muito espaço branco para o nome ser o herói.
  maputo: {
    paper: null, dark: false,
    ink: '0.090 0.173 0.220', softInk: '0.31 0.40 0.43', faintInk: '0.44 0.50 0.52', serialInk: '0.05 0.12 0.15',
    accent: '0.82 0.235 0.235', accentSoft: '0.98 0.55 0.42',
    boxFill: '0.992 0.944 0.920', chipFill: '0.98 0.84 0.75', pillFill: '0.93 0.96 0.95', pillInk: '0.090 0.173 0.220',
    divider: '0.85 0.55 0.42', sigLine: '0.35 0.42 0.43', sigInk: '0.090 0.173 0.220',
    sealA: '0.98 0.84 0.75', sealB: '0.82 0.235 0.235', headerInk: '0.090 0.173 0.220',
    gradA: [0.82, 0.235, 0.235], gradB: [0.98, 0.55, 0.42],
    mapFill: '0.96 0.88 0.83', mapStroke: '0.86 0.55 0.42', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  diagonal: {
    paper: null, dark: false,
    ink: '0.118 0.157 0.353', softInk: '0.40 0.44 0.50', faintInk: '0.50 0.53 0.58', serialInk: '0 0 0',
    accent: '0.114 0.306 0.710', accentSoft: '0.68 0.76 0.92',
    boxFill: '0.933 0.949 0.988', chipFill: '0.859 0.890 0.960', pillFill: '0.114 0.306 0.710', pillInk: '1 1 1',
    divider: '0.68 0.76 0.92', sigLine: '0.42 0.46 0.53', sigInk: '0.118 0.157 0.353',
    sealA: '0.95 0.96 0.99', sealB: '0.114 0.306 0.710', headerInk: '0.118 0.157 0.353',
    gradA: [0.118, 0.157, 0.353], gradB: [0.145, 0.388, 0.922],
    mapFill: '0.93 0.945 0.985', mapStroke: '0.62 0.70 0.88', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  // v2.146 (BF): «classico» — diploma formal de sempre; tinta azul-marinho,
  // acentos dourados, papel branco com marca d'água e logotipo (dupla moldura
  // desenhada em frameClassico).
  classico: {
    paper: null, dark: false,
    ink: '0.078 0.125 0.290', softInk: '0.36 0.40 0.47', faintInk: '0.47 0.50 0.55', serialInk: '0 0 0',
    accent: '0.078 0.125 0.290', accentSoft: '0.788 0.588 0.180',
    boxFill: '0.965 0.957 0.930', chipFill: '0.929 0.851 0.639', pillFill: '0.965 0.957 0.930', pillInk: '0.078 0.125 0.290',
    divider: '0.788 0.588 0.180', sigLine: '0.42 0.44 0.50', sigInk: '0.078 0.125 0.290',
    sealA: '0.965 0.957 0.930', sealB: '0.078 0.125 0.290', headerInk: '0.078 0.125 0.290',
    gradA: [0.078, 0.125, 0.290], gradB: [0.788, 0.588, 0.180],
    mapFill: '0.945 0.940 0.920', mapStroke: '0.62 0.60 0.52', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
  // v2.146 (BF): «capulana» — identidade moçambicana; tinta castanha escura,
  // acentos terracota, papel branco com marca d'água e logotipo (bandas de
  // triângulos em frameCapulana).
  capulana: {
    paper: null, dark: false,
    ink: '0.23 0.12 0.06', softInk: '0.42 0.30 0.22', faintInk: '0.50 0.38 0.30', serialInk: '0 0 0',
    accent: '0.722 0.310 0.157', accentSoft: '0.88 0.62 0.42',
    boxFill: '0.992 0.957 0.906', chipFill: '0.957 0.878 0.760', pillFill: '0.992 0.957 0.906', pillInk: '0.23 0.12 0.06',
    divider: '0.88 0.62 0.42', sigLine: '0.45 0.36 0.30', sigInk: '0.23 0.12 0.06',
    sealA: '0.992 0.957 0.906', sealB: '0.722 0.310 0.157', headerInk: '0.290 0.157 0.098',
    gradA: [0.722, 0.310, 0.157], gradB: [0.788, 0.588, 0.180],
    mapFill: '0.97 0.93 0.88', mapStroke: '0.72 0.52 0.40', watermark: true, qrPlate: null, logo: true, logoWhite: false,
  },
}

/** Círculo PREENCHIDO (v2.143) — 4 arcos Bézier, coordenadas TOPO. */
function circleFill(ops: string[], cxTop: number, cyTop: number, r: number, color: string) {
  const cy = H - cyTop
  const k = KAPPA * r
  const n = (v: number) => v.toFixed(2)
  ops.push(`${color} rg ` +
    `${n(cxTop)} ${n(cy - r)} m ` +
    `${n(cxTop + k)} ${n(cy - r)} ${n(cxTop + r)} ${n(cy - k)} ${n(cxTop + r)} ${n(cy)} c ` +
    `${n(cxTop + r)} ${n(cy + k)} ${n(cxTop + k)} ${n(cy + r)} ${n(cxTop)} ${n(cy + r)} c ` +
    `${n(cxTop - k)} ${n(cy + r)} ${n(cxTop - r)} ${n(cy + k)} ${n(cxTop - r)} ${n(cy)} c ` +
    `${n(cxTop - r)} ${n(cy - k)} ${n(cxTop - k)} ${n(cy - r)} ${n(cxTop)} ${n(cy - r)} c h f`)
}

/** Círculo CONTORNADO (v2.143) — coordenadas TOPO. */
function circleStroke(ops: string[], cxTop: number, cyTop: number, r: number, color: string, w: number) {
  const cy = H - cyTop
  const k = KAPPA * r
  const n = (v: number) => v.toFixed(2)
  ops.push(`${color} RG ${w} w ` +
    `${n(cxTop)} ${n(cy - r)} m ` +
    `${n(cxTop + k)} ${n(cy - r)} ${n(cxTop + r)} ${n(cy - k)} ${n(cxTop + r)} ${n(cy)} c ` +
    `${n(cxTop + r)} ${n(cy + k)} ${n(cxTop + k)} ${n(cy + r)} ${n(cxTop)} ${n(cy + r)} c ` +
    `${n(cxTop - k)} ${n(cy + r)} ${n(cxTop - r)} ${n(cy + k)} ${n(cxTop - r)} ${n(cy)} c ` +
    `${n(cxTop - r)} ${n(cy - k)} ${n(cxTop - k)} ${n(cy - r)} ${n(cxTop)} ${n(cy - r)} c h S`)
}

/** Polígono PREENCHIDO (v2.143) — pontos em coordenadas TOPO. */
function polyFill(ops: string[], pts: Array<[number, number]>, color: string) {
  const p = pts.map(([xt, yt], i) => `${xt.toFixed(2)} ${(H - yt).toFixed(2)} ${i === 0 ? 'm' : 'l'}`).join(' ')
  ops.push(`${color} rg ${p} h f`)
}

// ── v2.143 (AW): MOLDURAS POR DESENHO — cada função desenha APENAS a arte
//    da moldura (cantos, bandas, ondas, emblemas); a paleta do corpo é
//    aplicada no corpo. Todas as coordenadas ficam dentro da página. ──

/** «esmeralda» — faixas diagonais verdes nos cantos sup-esq/inf-dir + barra
 *  azul-marinho na base (inspirado em modelos com linhas geométricas
 *  degradê). d = offset do canto; cada faixa tem 11 pt com 11 pt de vão. */
function frameEsmeralda(ops: string[]) {
  const NAVY = '0.118 0.227 0.373'
  const greens = ['0.055 0.36 0.23', '0.09 0.45 0.28', '0.13 0.55 0.34', '0.22 0.65 0.42', '0.35 0.74 0.52', '0.55 0.84 0.66', '0.75 0.92 0.80']
  for (let i = 0; i < greens.length; i++) {
    const d1 = 18 + i * 22
    const d2 = d1 + 11
    polyFill(ops, [[d1, 0], [d2, 0], [0, d2], [0, d1]], greens[i])
    polyFill(ops, [[W - d1, H], [W - d2, H], [W, H - d2], [W, H - d1]], greens[i])
  }
  // barra azul-marinho na base (10 pt, largura toda)
  ops.push(`${NAVY} rg 0 ${(H - 10).toFixed(2)} ${W.toFixed(2)} 10 re f`)
}

/** «noite» — papel escuro (preenchido à parte), ondas douradas duplas no topo
 *  e na base, fileiras de pontos dourados e medalha com fitas vermelhas no
 *  canto superior direito. */
function frameNoite(ops: string[]) {
  const wave = (yBase: number, amp: number, color: string, w: number) => {
    // onda de 3 lombadas a atravessar a largura (coordenadas TOPO)
    const p = [
      `0 ${(H - (yBase + Math.sin(0) * amp)).toFixed(2)} m`,
      `140 ${(H - (yBase - amp * 0.9)).toFixed(2)} 280 ${(H - (yBase + amp * 1.1)).toFixed(2)} 421 ${(H - yBase).toFixed(2)} c`,
      `560 ${(H - (yBase - amp * 1.0)).toFixed(2)} 706 ${(H - (yBase + amp * 0.9)).toFixed(2)} ${(W).toFixed(2)} ${(H - yBase).toFixed(2)} c`,
    ].join(' ')
    ops.push(`${color} RG ${w} w 1 J ${p} S`)
  }
  wave(46, 15, GOLD, 1.6)
  wave(64, 11, GOLD_SOFT, 0.7)
  wave(H - 46, -15, GOLD, 1.6)
  wave(H - 64, -11, GOLD_SOFT, 0.7)
  // fileiras de pontos dourados (topo/base, alternando dois tons)
  for (let x = 12; x < W - 8; x += 16) {
    const tone = ((x / 16) | 0) % 2 === 0 ? GOLD : '0.55 0.42 0.16'
    circleFill(ops, x, 14, 1.1, tone)
    circleFill(ops, x, H - 14, 1.1, tone)
  }
  // medalha com fitas vermelhas (canto superior direito)
  const mx = W - 70, my = 64
  polyFill(ops, [[mx - 10, my + 2], [mx - 2, my - 14], [mx + 2, my - 10], [mx - 6, my + 6]], '0.725 0.11 0.11')
  polyFill(ops, [[mx + 10, my + 2], [mx + 2, my - 14], [mx - 2, my - 10], [mx + 6, my + 6]], '0.55 0.08 0.08')
  circleFill(ops, mx, my, 17, GOLD)
  circleStroke(ops, mx, my, 12.5, '0.047 0.043 0.039', 1.4)
  starOps(ops, mx, H - my, 5, '0.047 0.043 0.039')
}

/** «ondas» — bandas de ondas azuis no topo e na base + medalha de louros à
 *  esquerda (onda clara atrás, onda principal à frente). */
function frameOndas(ops: string[]) {
  const BLUE = '0.145 0.388 0.922'
  const BLUE_SOFT = '0.55 0.72 0.98'
  // — ondas: faixa entre a curva e a MARGEM (topo: y=H; base: y=0) —
  const waveFill = (yTop: number, c1y: number, c2y: number, color: string, top: boolean) => {
    const yb = H - yTop
    const ey = top ? H : 0
    const p = [
      `0 ${ey.toFixed(2)} m`,
      `0 ${yb.toFixed(2)} l`,
      `140 ${(H - c1y).toFixed(2)} 300 ${(H - c2y).toFixed(2)} 421 ${yb.toFixed(2)} c`,
      `560 ${(H - c1y).toFixed(2)} 706 ${(H - c2y).toFixed(2)} ${(W).toFixed(2)} ${yb.toFixed(2)} c`,
      `${W.toFixed(2)} ${ey.toFixed(2)} l h f`,
    ].join(' ')
    ops.push(`${color} rg ${p}`)
  }
  // topo: clara (mais funda) atrás + principal à frente — ONDAS RASAS para
  // não invadir o cabeçalho nem as assinaturas (o papel tem 595 pt de altura)
  waveFill(52, 66, 34, BLUE_SOFT, true)
  waveFill(40, 52, 24, BLUE, true)
  // base: espelhada (crista a 40/52 pt da margem — as assinaturas ficam a 53)
  waveFill(H - 52, H - 66, H - 34, BLUE_SOFT, false)
  waveFill(H - 40, H - 52, H - 24, BLUE, false)
  // medalha de louros à esquerda (meio da margem)
  const lx = 54, ly = 298
  circleFill(ops, lx, ly, 15, GOLD)
  circleFill(ops, lx, ly, 11, '0.97 0.95 0.90')
  starOps(ops, lx, H - ly, 4.5, GOLD)
  for (const [dx, dy] of [[-8, -7], [-11, 0], [-8, 7], [8, -7], [11, 0], [8, 7]] as const) {
    circleFill(ops, lx + dx, ly + dy, 1.8, GOLD)
  }
}

/** «maputo» (v2.146, contribuição própria) — moldura editorial premium
 *  inspirada em terracota, petróleo e geometrias capulana; mantém muito
 *  espaço branco para o nome ser o herói. */
function frameMaputo(ops: string[]) {
  const PETROL = '0.090 0.173 0.220', TERRACOTA = '0.82 0.235 0.235', CORAL = '0.98 0.55 0.42', SAND = '0.96 0.88 0.83'
  ops.push(`${PETROL} rg 0 ${(H - 11).toFixed(2)} ${W.toFixed(2)} 11 re f`)
  ops.push(`${TERRACOTA} rg 0 0 11 ${H.toFixed(2)} re f`)
  ops.push(`${CORAL} rg 11 0 3 ${H.toFixed(2)} re f`)
  polyFill(ops, [[W - 112, 0], [W, 0], [W, 112], [W - 42, 72]], PETROL)
  polyFill(ops, [[W - 82, 0], [W - 56, 0], [W - 26, 62], [W - 48, 76]], CORAL)
  polyFill(ops, [[0, H], [0, H - 78], [48, H]], SAND)
  polyFill(ops, [[0, H - 28], [0, H - 58], [30, H - 28]], TERRACOTA)
  // losangos discretos no canto superior esquerdo, assinatura geométrica
  for (const [cx, cy, r, c] of [[36, 38, 12, CORAL], [36, 38, 6, PETROL], [61, 61, 8, SAND]] as const) {
    polyFill(ops, [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]], c)
  }
  // v2.147: linha interior fina FECHADA (o traço antigo só tinha topo+direita
  // e «acabava a meio» no canto inferior direito — fecho completo nas 4 margens)
  ops.push(`${CORAL} RG 0.8 w 24 ${(H - 24).toFixed(2)} m ${(W - 24).toFixed(2)} ${(H - 24).toFixed(2)} l ${(W - 24).toFixed(2)} 24 l 24 24 l 24 ${(H - 24).toFixed(2)} S`)
}

/** «classico» (v2.146) — diploma formal de sempre: dupla moldura (contorno
 *  azul-marinho 2.4 pt + filete dourado 0.8 pt), losangos NAVY/dourados nos
 *  QUATRO CANTOS da moldura exterior e losangos dourados a meio das margens
 *  (topo/base/esquerda/direita) — a gramática visual dos diplomas clássicos. */
function frameClassico(ops: string[]) {
  const NAVY = '0.078 0.125 0.290'
  const GOLD = '0.788 0.588 0.180'
  rrOps(ops, 20, 20, W - 40, H - 40, 4, { stroke: NAVY, strokeW: 2.4 })
  rrOps(ops, 30, 30, W - 60, H - 60, 2, { stroke: GOLD, strokeW: 0.8 })
  // losango PREENCHIDO duplo (navy sob dourado) — sem contorno, sem alfa
  const diamond = (cx: number, cyTop: number, r1: number, r2: number) => {
    polyFill(ops, [[cx, cyTop - r1], [cx + r1, cyTop], [cx, cyTop + r1], [cx - r1, cyTop]], NAVY)
    polyFill(ops, [[cx, cyTop - r2], [cx + r2, cyTop], [cx, cyTop + r2], [cx - r2, cyTop]], GOLD)
  }
  diamond(20, 20, 9, 5.5)
  diamond(W - 20, 20, 9, 5.5)
  diamond(20, H - 20, 9, 5.5)
  diamond(W - 20, H - 20, 9, 5.5)
  // losangos dourados a meio das margens (fecho do desenho)
  const mid = (cx: number, cyTop: number) => polyFill(ops, [[cx, cyTop - 6], [cx + 6, cyTop], [cx, cyTop + 6], [cx - 6, cyTop]], GOLD)
  mid(W / 2, 20)
  mid(W / 2, H - 20)
  mid(20, H / 2)
  mid(W - 20, H / 2)
}

/** «capulana» (v2.146) — bandas de triângulos (tecido capulana) no topo e na
 *  base em tons terra (terracota/castanho alternados sobre creme) + filete
 *  dourado na margem interna de cada banda. Todos os pontos dentro da página. */
function frameCapulana(ops: string[]) {
  const CREAM = '0.988 0.949 0.898'
  const TERRA = '0.722 0.310 0.157'
  const BROWN = '0.290 0.157 0.098'
  const GOLD = '0.788 0.588 0.180'
  const BH = 42
  ops.push(`${CREAM} rg 0 ${(H - BH).toFixed(2)} ${W.toFixed(2)} ${BH} re f`)
  ops.push(`${CREAM} rg 0 0 ${W.toFixed(2)} ${BH} re f`)
  const tw = 28
  for (let x = 0, i = 0; x < W; x += tw, i++) {
    const cA = i % 2 === 0 ? TERRA : BROWN
    const cB = i % 2 === 0 ? BROWN : TERRA
    // topo: triângulo apontado para baixo (fila 1) + para cima (fila 2)
    polyFill(ops, [[x, 0], [x + tw, 0], [x + tw / 2, 20]], cA)
    polyFill(ops, [[x, BH], [x + tw, BH], [x + tw / 2, BH - 20]], cB)
    // base: espelhado
    polyFill(ops, [[x, H], [x + tw, H], [x + tw / 2, H - 20]], cA)
    polyFill(ops, [[x, H - BH], [x + tw, H - BH], [x + tw / 2, H - BH + 20]], cB)
  }
  ops.push(`${GOLD} RG 1.2 w 0 ${(BH + 5).toFixed(2)} m ${W.toFixed(2)} ${(BH + 5).toFixed(2)} l S`)
  ops.push(`${GOLD} RG 1.2 w 0 ${(H - BH - 5).toFixed(2)} m ${W.toFixed(2)} ${(H - BH - 5).toFixed(2)} l S`)
}

/** «diagonal» — blocos geométricos diagonais no canto superior direito + eco
 *  no canto inferior esquerdo + emblema serrado com coroa (substitui o selo).
 *  O mapa de África é dispensado NESTE desenho (colidia com os blocos). */
function frameDiagonal(ops: string[]) {
  const NAVY = '0.118 0.157 0.353'
  const GRAY = '0.62 0.66 0.72'
  const BLUE = '0.145 0.388 0.922'
  const LIGHT = '0.78 0.85 0.95'
  const CUT = 200
  polyFill(ops, [[W - 64, 0], [W, 0], [W, CUT], [W - 90, CUT]], NAVY)
  polyFill(ops, [[W - 84, 0], [W - 64, 0], [W - 90, CUT], [W - 110, CUT]], GRAY)
  polyFill(ops, [[W - 100, 0], [W - 84, 0], [W - 110, CUT], [W - 126, CUT]], BLUE)
  polyFill(ops, [[W - 112, 0], [W - 100, 0], [W - 126, CUT], [W - 138, CUT]], LIGHT)
  // eco no canto inferior esquerdo
  polyFill(ops, [[0, H], [0, H - 46], [54, H]], LIGHT)
  polyFill(ops, [[0, H - 30], [0, H - 62], [34, H - 30]], BLUE)
  // emblema serrado com coroa (canto inferior direito — descolado da linha de
  // assinatura, que termina em x = W−75)
  const cx = W - 44, cy = H - 44
  const teeth = 16, r1 = 19, r2 = 15.5
  const pts: Array<[number, number]> = []
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth
    const r = i % 2 === 0 ? r1 : r2
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  polyFill(ops, pts, BLUE)
  circleFill(ops, cx, cy, 13, '0.95 0.96 0.99')
  // coroa: base + 3 pontas
  polyFill(ops, [[cx - 6, cy + 4], [cx + 6, cy + 4], [cx + 6, cy + 1], [cx - 6, cy + 1]], BLUE)
  polyFill(ops, [[cx - 6, cy + 1], [cx - 6, cy - 5.5], [cx - 2.2, cy + 1]], BLUE)
  polyFill(ops, [[cx - 2.2, cy + 1], [cx, cy - 7.5], [cx + 2.2, cy + 1]], BLUE)
  polyFill(ops, [[cx + 2.2, cy + 1], [cx + 6, cy - 5.5], [cx + 6, cy + 1]], BLUE)
  circleFill(ops, cx - 4.5, cy + 7, 1.1, BLUE)
  circleFill(ops, cx, cy + 7.6, 1.1, BLUE)
  circleFill(ops, cx + 4.5, cy + 7, 1.1, BLUE)
}

function drawFrame(ops: string[], design: CertDesign) {
  if (design === 'esmeralda') frameEsmeralda(ops)
  else if (design === 'noite') frameNoite(ops)
  else if (design === 'ondas') frameOndas(ops)
  else if (design === 'diagonal') frameDiagonal(ops)
  else if (design === 'maputo') frameMaputo(ops)
  else if (design === 'classico') frameClassico(ops)
  else if (design === 'capulana') frameCapulana(ops)
  // «aurora» = o papel actual (desenhado no corpo, quartos-de-disco + anéis)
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

// ── v2.127: MAPAS DE LADO (regra: «o mapa poderia estar de lado ou como
//    iconezinhos»; v2.128: «já que um lado tem mapa de Moçambique, outro lado
//    coloque o de África») — silhuetas MUITO claras nas margens, estrela
//    dourada no ponto de identidade (Maputo no MZ; Moçambique em África).
//    Identidade sem ocupar o centro (que voltou a ser da marca d'água). ──
/** Helper genérico: desenha UMA silhueta de lado — anéis num espaço SW×SH
 *  (y para baixo) escalados para caber na caixa, preenchidos + contorno
 *  claro + estrela dourada opcional no ponto de identidade. v2.143: cores
 *  POR DESENHO (a paleta do «noite» é mais escura). */
function mapSideOps(
  ops: string[],
  rings: readonly (readonly [number, number])[][],
  spaceW: number, spaceH: number,
  star: readonly [number, number] | null,
  cx: number, cyTop: number, w: number, h: number,
  fill: string = MAP_FILL, stroke: string = BG_ICON,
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
  ops.push(`${fill} rg ${path} f`)
  ops.push(`${stroke} RG 1.1 w 1 J 1 j ${path} S`)
  // estrela dourada no ponto de identidade (Maputo / Moçambique em África)
  if (star) starOps(ops, PX(star[0]), H - (y0 + star[1] * s), Math.max(4.5, 9 * s), GOLD)
}

export async function buildCertificatePdfUrl(input: CertificatePdfInput): Promise<string> {
  const y = (top: number) => (H - top).toFixed(2)
  const base = input.assetBase || ''
  const L = CERT_LABELS[toDocLang(input.lang)]
  // v2.143 (AW): DESENHO escolhido pelo admin na plataforma → paleta do papel
  const design = certDesignOf(input.design)
  const P = PALETTES[design]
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
  // v2.127: CARIMBOS OFICIAIS de volta (PNG oficiais, v2.103) + MARCA D'ÁGUA
  // P&B do logo de volta ao centro. No servidor os PNG são decodificados em
  // JS puro (loadPngWithAlpha) — o sharp nunca entrou no bundle serverless.
  // v2.147: o LOGO do cabeçalho é PNG TRANSPARENTE (/logo.png; variante
  // /brand/logo-white.png nos papéis escuros) — o JPG de impressão fica só
  // como socorro se o PNG falhar. O fundo branco do JPG era visível em
  // papéis de cor e obrigava a omitir o logótipo no «noite».
  const [rLogoColor, rLogoWhite, rMark, rTtf, rStampMz, rStampLms] = await Promise.allSettled([
    loadStampImage('/logo.png', base),
    loadStampImage('/brand/logo-white.png', base),
    loadJpeg('/brand/logo-watermark.jpg', base),
    loadSignatureTtf(base),
    loadStampImage('/brand/stamp-carsaimz.png', base, 0.75),
    loadStampImage('/brand/stamp-lms.png', base, 0.75),
  ])
  const logoColorImg = rLogoColor.status === 'fulfilled' ? rLogoColor.value : null
  const logoWhiteImg = rLogoWhite.status === 'fulfilled' ? rLogoWhite.value : null
  const markImg = rMark.status === 'fulfilled' ? rMark.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null
  const stampMz = rStampMz.status === 'fulfilled' ? rStampMz.value : null
  const stampLms = rStampLms.status === 'fulfilled' ? rStampLms.value : null

  // ── MOLDURA (v2.143 — POR DESENHO): «aurora» mantém o papel actual (anel
  //    laranja arredondado + filete dourado + quartos-de-disco); os restantes
  //    desenhos trazem a sua própria arte (diagonais verdes, noite dourada,
  //    ondas azuis, blocos diagonais). Papel escuro (noite) preenche primeiro. ──
  if (P.paper) ops.push(`${P.paper} rg 0 0 ${W.toFixed(2)} ${H.toFixed(2)} re f`)
  if (design === 'aurora') {
    quarterDiscOps(ops, 16, 16, 112, -Math.PI / 2, 0, ORANGE_WASH)                    // canto sup-esq
    quarterDiscOps(ops, W - 16, 16, 112, Math.PI, Math.PI * 1.5, GOLD_SOFT)           // canto sup-dir
    rrOps(ops, 16, 16, W - 32, H - 32, 18, { stroke: P.accent, strokeW: 2.2 })
    rrOps(ops, 26, 26, W - 52, H - 52, 12, { stroke: GOLD, strokeW: 0.7 })
  } else {
    drawFrame(ops, design)
  }

  // ── marca d'água (FUNDO — logo P&B; REGRA: «tirou logo no fundo») — só em
  //    papéis CLAROS (o jpg nasce para papel branco; no «noite» sai). ──
  if (markImg && P.watermark) {
    const mh = 300
    const mw = (mh * markImg.w) / markImg.h
    ops.push(drawImageOp('ImMark', (W - mw) / 2, (H - mh) / 2 + 20, mw, mh, y))
  }

  // ── v2.127/2.128: MAPAS DE LADO — Moçambique na margem ESQUERDA e ÁFRICA na
  //    DIREITA, muito claros, cores por desenho. Excepções: no «diagonal» o
  //    mapa de África sai (os blocos geométricos ocupam essa margem); no
  //    «ondas» o mapa de Moçambique sai (a medalha de louros fica no lugar). ──
  if (design !== 'ondas') mapSideOps(ops, [MOZ_POLYGON], 614.2, 1000, MAPUTO_NORM, 118, 253, 126, 206, P.mapFill, P.mapStroke)
  if (design !== 'diagonal') mapSideOps(ops, AFRICA_POLYGONS, AFRICA_W, AFRICA_H, MOZ_IN_AFRICA, W - 118, 253, 126, 132, P.mapFill, P.mapStroke)

  // ── cabeçalho: LOGO TRANSPARENTE em cima (variante BRANCA nos papéis
  //    escuros — v2.147; antes o «noite»/«ondas» ficavam sem logótipo) ──
  const logoImg = P.logo ? ((P.logoWhite ? logoWhiteImg : logoColorImg) ?? logoColorImg ?? logoWhiteImg) : null
  if (logoImg) {
    const lh = 46
    const lw = (lh * logoImg.w) / logoImg.h
    ops.push(drawImageOp('ImLogo', W / 2 - lw / 2, 42, lw, lh, y))
  }
  centerSpaced(W / 2, 106, 15, 'F2', 'CARSAI ACADEMY', 3, P.headerInk)
  // v2.131: BARRA DE GRADIENTE (30 segmentos de 5pt — cores POR DESENHO)
  {
    const SEG = 30, GW = 150, GH = 3, gx0 = W / 2 - GW / 2, gTop = 111.5
    const lerp = (a: number, b: number, i: number) => (a + (b - a) * (i / (SEG - 1))).toFixed(3)
    for (let i = 0; i < SEG; i++) {
      ops.push(`${lerp(P.gradA[0], P.gradB[0], i)} ${lerp(P.gradA[1], P.gradB[1], i)} ${lerp(P.gradA[2], P.gradB[2], i)} rg ${(gx0 + (i * GW) / SEG).toFixed(2)} ${(H - gTop - GH).toFixed(2)} ${(GW / SEG).toFixed(2)} ${GH} re f`)
    }
  }

  // ── títulos + FRASE CONTÍNUA (v2.102) — v2.131: subtítulo numa PILL ──
  centerSpaced(W / 2, 142, 27, 'F2', L.title, 5, P.ink)
  {
    const sub = input.kind === 'path' ? L.subtitlePath : L.subtitleCourse
    const subW = helvWidth(wa(sub), 10.5, false)
    rrOps(ops, W / 2 - subW / 2 - 20, 150, subW + 40, 24, 12, { fill: P.pillFill })
    center(W / 2, 163, 10.5, 'F1', sub, P.pillInk)
  }
  // «Certificamos que» abre a frase (v2.104: formal)…
  center(W / 2, 191, 9.5, 'F1', L.certifiesThat, P.softInk)
  // nome do estudante (grande; trunca para caber numa linha) — o HERÓI do papel
  const student = input.student || '—'
  center(W / 2, 223, 27, 'F2', student.length > 44 ? `${student.slice(0, 43)}…` : student, P.ink)
  // …e o conector liga o nome à caixa do curso («concluiu com aproveitamento…»)
  center(W / 2, 252, 10.5, 'F1', input.kind === 'path' ? L.completedPath : L.completedCourse, P.softInk)

  // curso/trilha numa CAIXA ARREDONDADA com barra lateral laranja (v2.102;
  // v2.131: cantos em Bézier — moderno)
  const course = input.course || '—'
  const courseTxt = course.length > 72 ? `${course.slice(0, 71)}…` : course
  rrOps(ops, W / 2 - 270, 266, 540, 34, 10, { fill: P.boxFill })
  ops.push(`${P.accent} rg ${(W / 2 - 267).toFixed(2)} ${(H - 269 - 28).toFixed(2)} 4.5 28 re f`)
  center(W / 2, 288, 13.5, 'F2', courseTxt, P.ink)
  // v2.131: carga horária + nota final em CHIPS arredondados dourados (opt-in
  // do formador); separador decimal segue o idioma do documento (en = ponto)
  const dec = toDocLang(input.lang) === 'en' ? '.' : ','
  const chips: string[] = []
  if (input.workload && input.workload > 0) chips.push(`${L.workload}: ${input.workload}h`)
  if (input.finalGrade != null) chips.push(`${L.finalGrade}: ${String(input.finalGrade).replace('.', dec)}%`)
  if (chips.length) {
    const CH_H = 18, CH_TOP = 318, CH_GAP = 14, PAD = 14
    const widths = chips.map((c) => helvWidth(wa(c), 9, true) + PAD * 2)
    const total = widths.reduce((a, b) => a + b, 0) + CH_GAP * (chips.length - 1)
    let cx0 = W / 2 - total / 2
    chips.forEach((c, i) => {
      rrOps(ops, cx0, CH_TOP, widths[i], CH_H, CH_H / 2, { fill: P.chipFill })
      center(cx0 + widths[i] / 2, CH_TOP + 13, 9, 'F2', c, P.ink)
      cx0 += widths[i] + CH_GAP
    })
  }
  // v2.104: FÓRMULA DE ENCERRAMENTO formal («E, para constar aos devidos fins…»)
  center(W / 2, 350, 8.5, 'F1', L.closing, P.faintInk)

  // ── banda do meio: QR à ESQUERDA (pequeno — v2.147: 52 pt, sem esmagar a
  //    fórmula de encerramento) | data+serial ao lado | assinaturas à direita ──
  const colInfo = 170
  text(colInfo, 366, 8, 'F1', L.issuedOn, P.softInk)
  text(colInfo, 382, 13, 'F2', input.issuedStr || '-', P.ink)
  text(colInfo, 406, 8, 'F1', L.serial, P.softInk)
  text(colInfo, 421, 9, 'F3', input.serial || '', P.serialInk)

  const QR_PT = 52
  const qrX = 88
  const qrTop = 372
  {
    const m = await qrMatrix(input.verifyUrl)
    // v2.143: NO «NOITE» (papel escuro) o QR leva PRANCHA BRANCA atrás — os
    // módulos pretos só leem sobre claro; nos claros mantém-se só o contorno.
    if (P.qrPlate) rrOps(ops, qrX - 8, qrTop - 8, QR_PT + 16, QR_PT + 16, 8, { fill: P.qrPlate })
    rrOps(ops, qrX - 8, qrTop - 8, QR_PT + 16, QR_PT + 16, 8, { stroke: P.accentSoft, strokeW: 0.8 })
    ops.push(qrOps(m, qrX, qrTop, QR_PT, y))
  }
  // v2.147: legenda do QR ALINHADA à margem (centrada no QR de 52 pt saía
  // da página — a frase é mais larga que o prato do código)
  text(qrX - 8, qrTop + QR_PT + 17, 7.5, 'F1', L.qrHint, P.softInk)

  // SELO de autenticidade — MINÚsculo no canto SUPERIOR DIREITO (v2.103; no
  // «diagonal» o emblema serrado com coroa da moldura ocupa esse papel)
  if (design !== 'diagonal') ops.push(sealOps(W - 64, H - 124, 16, P.sealA, P.sealB))

  // ── SECÇÃO DE ASSINATURAS (v2.103): fixa POR BAIXO, única, separada por
  //    divisor — nada aqui além das assinaturas. Ordem do produto:
  //    Formador > Carsai Mozambique > Carsai Academy ──
  ops.push(`${P.divider} RG 0.8 w 88 ${y(470)} m ${(W - 88).toFixed(2)} ${y(470)} l S`)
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
    if (name) center(cx, nameTop, 17, FS, name, P.sigInk)
    else center(cx, nameTop, 10, 'F1', L.sigEmpty, P.softInk)
    ops.push(`${P.sigLine} RG 0.7 w ${(cx - lineW / 2).toFixed(2)} ${y(lineTop)} m ${(cx + lineW / 2).toFixed(2)} ${y(lineTop)} l S`)
    center(cx, capTop, 8.5, 'F1', caption, P.softInk)
  }
  sig(col1, input.instructor || '', L.instructor)
  sig(col2, CEO_FALLBACK, `${L.dgRole} · Carsai Mozambique`)
  sig(col3, input.signatoryName || CEO_FALLBACK, `${input.signatoryRole || L.dgRole} · Carsai Academy`)

  // ── CARIMBOS OFICIAIS (v2.127 — Regra: «carimbos não são mais os mesmos
  //    (oficiais)»): os PNG oficiais de v2.103 voltam, sobre as duas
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

  // ── v2.126: rodapé das duas pontas REMOVIDO (regra: «tire as palavras do
  //    footer dos dois cantos») — mantido na v2.127 ──

  // ── montagem ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  // v2.147: o logótipo é PNG com alfa (SMask) — ou JPEG socorro se o PNG falhar
  if (logoImg) {
    const op = 'alpha' in logoImg ? addAlphaImageObject(builder, logoImg) : addJpegObject(builder, logoImg)
    xobj.push(`/ImLogo ${op} 0 R`)
  }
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
