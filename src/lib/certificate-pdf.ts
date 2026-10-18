// Carsai LMS — v2.104.0: CERTIFICADO MODERNO em PDF REAL (A4 paisagem).
// PT: o dono pediu «melhore certificado para melhor design e moderno. Logo acima
//     do nome da plataforma, selo, traduções». Redesign v2.101:
//      • LOGO CENTRADO no topo, com o NOME da plataforma ABAIXO (era banda larga)
//      • moldura fina com cantos em L (accent) — visual moderno
//      • curso dentro de uma caixa destacada com barra lateral laranja
//      • RÓTULOS TRADUZIDOS (DocLang — pt/en/es/fr/de/sw; ver doc-labels.ts);
//        nomes próprios e títulos mantêm o original
//      • mantém: marca d'água P&B, assinaturas manuscritas, QR vectorial, serial
// v2.102: FRASE contínua «Certifica-se de que [Nome] concluiu com sucesso o
//     curso [Curso]» — corpo antigo de 2 linhas extinto.
// v2.103 (dono):
//      • CANTOS RICOS — gráficos/setas/símbolos/listras: L duplo + 3 listras
//        diagonais + losango + seta (chevron) apontando ao centro, por canto
//      • SELO minúsculo no canto SUPERIOR DIREITO (era grande na banda do meio)
//      • SECÇÃO DE ASSINATURAS fixa por baixo (única, separada por divisor):
//        Formador > Carsai Mozambique > Carsai LMS (ordem do dono), com os
//        CARIMBOS CIRCULARES novos (assets /brand/stamp-*.png) sobre as
//        assinaturas das duas direcões
// v2.104 (dono: «Ficou ANIMAL … mais detalhes no fundo (desenhos, ícones
//        dinâmicos com base do tipo de curso)» + «textos mais formal e
//        profissional»):
//      • FUNDO RICO — grelha de pontos muito clara + 2 medalhas guilhoché
//        (arcos concêntricos) nas laterais + 2 MEDALHÕES espelhados com o
//        ÍCONE DINÂMICO da categoria do curso (código/monitor/megafone/
//        pasta/paleta; trilha usa rota; genérico usa louros) — tudo vectorial
//        e suficientemente claro para nunca atrapalhar a leitura
//      • FÓRMULA DE ENCERRAMENTO formal (L.closing — «E, para constar aos
//        devidos fins, se lavrou o presente certificado.»)
// v2.116 (roadmap): VARIAÇÕES DE MOTIVO POR SUB-CATEGORIA — além da categoria
//      larga, o TÍTULO do curso afina o ícone: Excel/planilha→tabela,
//      Word/texto→documento, PowerPoint→apresentação, Fotografia→câmera,
//      Vídeo→play, Áudio/podcast→microfone, Web/site→globo, Mobile/APP→
//      telemóvel, IA/robô→bot, Redes/servidor→nós ligados, Finanças→nota.
//      Sem sinal de sub-categoria, mantém os motivos largos da v2.104.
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
  // v2.104: nome/slug da categoria do curso — escolhe o ÍCONE DINÂMICO do fundo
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
  // v2.116.3: motivo ESCOLHIDO pelo admin/formador (courses.certificate_motif) —
  // vazio/inválido mantém a escolha automática por categoria+título
  motifOverride?: string | null
}

const W = 841.89 // A4 paisagem
const H = 595.28
const ORANGE = '0.918 0.345 0.047'      // #EA580C
const ORANGE_SOFT = '0.945 0.643 0.373' // #F1A45F
const ORANGE_WASH = '0.992 0.957 0.906' // caixa do curso (#FDF4E7)
const DARK = '0.263 0.078 0.027'        // #431407
// v2.122 (dono: «melhore a moldura — setas, pinturas, cores, etc.»): DOURADO
// clássico de certificado entra na paleta — moldura intermédia pontilhada,
// rosetas de canto, nós e pontos; fica harmonioso com o laranja/creme
const GOLD = '0.788 0.588 0.180'        // #C9962E — dourado clássico
const GOLD_SOFT = '0.929 0.851 0.639'   // #EDD9A3 — dourado claro
// v2.104: tons CLAROS do fundo — mais discretos que ORANGE_SOFT para nunca
// competir com o conteúdo (o dono: «desenhos bonitos, mas que não atrapalhe»)
const BG_DOT = '0.953 0.922 0.882'      // pontos da grelha (#F3EBE1)
const BG_GUIDE = '0.962 0.906 0.843'    // arcos guilhoché (#F6E7D7)
const BG_ICON = '0.951 0.843 0.722'     // ícone da categoria (#F2D7B8)

const CEO_FALLBACK = 'Carimo S. Mpinda'

/** Motivo do ícone dinâmico — v2.104 (dono: «ícones dinâmicos com base do tipo
 *  de curso»). Mapeia o nome/slug da categoria para um desenho vectorial.
 *  v2.116: SUB-CATEGORIAS — o título do curso (quando passado em `course`)
 *  afina o motivo para 11 desenhos novos; sem sinal, mantém os motivos largos.
 *  Exportado para o fallback HTML usar o MESMO mapeamento (lucide). */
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

/**
 * v2.104: desenha UM medalhão de categoria centrado em (cx, cyTop) — círculo
 * duplo fino + ícone vectorial do motivo. Tudo em tons claros (fundo).
 * Coordenadas em TOPO (cyTop), como o resto do gerador.
 * v2.105: parâmetro `scale` (dono: «espalhe mais ícones, com tamanho um pouco
 * reduzido») — q + cm ESCALA todo o desenho À VOLTA do centro do medalhão,
 * por isso o mesmo motivo funciona de r=27 a r=13 sem nova matemática.
 */
function motifOps(ops: string[], motif: CertMotif, cx: number, cyTop: number, r: number, scale = 1) {
  const cyPdf = H - cyTop
  if (scale !== 1) {
    // matriz de escala sobre o centro: p' = centro + scale·(p − centro)
    ops.push(`q ${scale} 0 0 ${scale} ${(cx * (1 - scale)).toFixed(2)} ${(cyPdf * (1 - scale)).toFixed(2)} cm`)
  }
  const X = (dx: number) => (cx + dx).toFixed(2)
  const Y = (dy: number) => (H - cyTop + dy).toFixed(2) // dy em TOPO: +para baixo
  const line = (x1: number, y1: number, x2: number, y2: number, w = 1) =>
    ops.push(`${BG_ICON} RG ${w} w ${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S`)
  const dotFill = (dx: number, dy: number, s = 1.6) =>
    ops.push(`${BG_ICON} rg ${X(dx - s / 2)} ${Y(dy - s / 2)} ${s} ${s} re f`)
  const arc = (dx: number, dy: number, rad: number, a0: number, a1: number, w = 1) => {
    // arco aproximado por Béziers (pos-fixo PDF) — passo de 45°
    const K = 0.2652 // kappa·4/π ≈ tangente para 45°
    const pts: string[] = [`${X(dx + rad * Math.cos(a0))} ${Y(-dy - rad * Math.sin(a0))} m`]
    for (let a = a0 + Math.PI / 4; a <= a1 + 1e-6; a += Math.PI / 4) {
      const p0x = dx + rad * Math.cos(a - Math.PI / 8), p0y = -dy - rad * Math.sin(a - Math.PI / 8)
      const p3x = dx + rad * Math.cos(a), p3y = -dy - rad * Math.sin(a)
      const c1x = dx + rad * Math.cos(a - Math.PI / 8) + K * rad * Math.cos(a - Math.PI / 8 + Math.PI / 2)
      const c1y = -dy - rad * Math.sin(a - Math.PI / 8) + K * rad * Math.sin(a - Math.PI / 8 + Math.PI / 2)
      pts.push(`${c1x.toFixed(2)} ${c1y.toFixed(2)} ${(p0x + (p3x - p0x) * 0.5).toFixed(2)} ${(p0y + (p3y - p0y) * 0.5).toFixed(2)} ${p3x.toFixed(2)} ${p3y.toFixed(2)} c`)
    }
    ops.push(`${BG_ICON} RG ${w} w 1 J ${pts.join(' ')} S`)
  }
  // círculos do medalhão (Bézier pos-fixo, como sealOps/circlePath)
  const circle = (rad: number, w: number, gray: string) => {
    const seg = 14
    const parts: string[] = []
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2
      const px = (cx + rad * Math.cos(a)).toFixed(2)
      const py = (H - cyTop + rad * Math.sin(a)).toFixed(2)
      parts.push(i === 0 ? `${px} ${py} m` : `${px} ${py} l`)
    }
    ops.push(`${gray} RG ${w} w ${parts.join(' ')} S`)
  }
  circle(r, 1.1, BG_ICON)
  circle(r - 3.2, 0.6, BG_GUIDE)
  switch (motif) {
    case 'code': { // < / >
      line(-11, -7, -17, 0, 1.2); line(-17, 0, -11, 7, 1.2)
      line(11, -7, 17, 0, 1.2); line(17, 0, 11, 7, 1.2)
      line(-3.5, 9, 3.5, -9, 1.2)
      break
    }
    case 'monitor': { // ecrã + suporte
      ops.push(`${BG_ICON} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      line(0, -9, 0, -13); line(-6, -13, 6, -13)
      break
    }
    case 'megaphone': { // corneta + ondas
      ops.push(`${BG_ICON} RG 1.1 w ${X(-15)} ${Y(-4)} m ${X(-2)} ${Y(-9)} l ${X(-2)} ${Y(9)} l ${X(-15)} ${Y(4)} l h S`)
      line(-2, 0, 3, 0); line(3, -5, 3, 5, 0.9)
      arc(6, 0, 5, -Math.PI / 3, Math.PI / 3, 0.9)
      arc(6, 0, 9, -Math.PI / 3, Math.PI / 3, 0.9)
      break
    }
    case 'briefcase': { // maleta
      ops.push(`${BG_ICON} RG 1.1 w ${X(-13)} ${Y(-8)} ${26} ${16} re S`)
      ops.push(`${BG_ICON} RG 0.9 w ${X(-5)} ${Y(8)} m ${X(-5)} ${Y(12)} l ${X(5)} ${Y(12)} l ${X(5)} ${Y(8)} l S`)
      line(-13, 0, 13, 0, 0.9)
      break
    }
    case 'palette': { // paleta + tintas (círculo interno + 3 pontos de tinta)
      const pr: string[] = []
      const seg = 14
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2
        pr.push(i === 0 ? `${X(10 * Math.cos(a))} ${Y(10 * Math.sin(a))} m` : `${X(10 * Math.cos(a))} ${Y(10 * Math.sin(a))} l`)
      }
      ops.push(`${BG_ICON} RG 1.1 w ${pr.join(' ')} S`)
      dotFill(-4, 4, 2); dotFill(4, 4, 2); dotFill(0, -4, 2)
      break
    }
    case 'route': { // rota da trilha: curva + paragens + bandeira
      ops.push(`${BG_ICON} RG 1 w ${X(-15)} ${Y(-8)} m ${X(-5)} ${Y(-8)} ${X(-5)} ${Y(6)} ${X(5)} ${Y(6)} c S`)
      ops.push(`${BG_ICON} RG 1 w ${X(5)} ${Y(6)} m ${X(12)} ${Y(6)} ${X(13)} ${Y(9)} ${X(15)} ${Y(9)} c S`)
      dotFill(-15, -8, 3); dotFill(0, -1, 2.4)
      line(15, 9, 15, 15, 1); ops.push(`${BG_ICON} rg ${X(15)} ${Y(15)} 6 3.6 re f`)
      break
    }
    // ── v2.116: SUB-CATEGORIAS (11 desenhos novos, mesmo estilo/traço claro) ──
    case 'sheet': { // planilha/base de dados: grelha 3×3
      ops.push(`${BG_ICON} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      line(-13, 3, 13, 3, 0.9); line(-13, -3, 13, -3, 0.9)
      line(-4.3, -9, -4.3, 9, 0.9); line(4.3, -9, 4.3, 9, 0.9)
      break
    }
    case 'doc': { // documento/processador: página + dobra + linhas de texto
      ops.push(`${BG_ICON} RG 1.1 w ${X(-9)} ${Y(-12)} ${18} ${24} re S`)
      line(-5, -6, 5, -6, 0.9); line(-5, 0, 5, 0, 0.9); line(-5, 6, 2, 6, 0.9)
      ops.push(`${BG_ICON} RG 1 w ${X(5)} ${Y(-12)} m ${X(9)} ${Y(-8)} l S`)
      break
    }
    case 'slides': { // apresentação: quadro + suporte
      ops.push(`${BG_ICON} RG 1.1 w ${X(-13)} ${Y(-10)} ${26} ${15} re S`)
      line(0, 5, 0, 10, 1.1); line(-6, 13, 6, 13, 1.1)
      line(-6, 13, 0, 10, 0.9); line(6, 13, 0, 10, 0.9)
      line(-8, -5, 2, -5, 0.9); line(-8, 0, 5, 0, 0.9)
      break
    }
    case 'camera': { // fotografia: corpo + objectiva + prisma + flash
      ops.push(`${BG_ICON} RG 1.1 w ${X(-14)} ${Y(-8)} ${28} ${16} re S`)
      ops.push(`${BG_ICON} RG 1.1 w ${X(-6)} ${Y(-11)} ${12} ${3} re S`)
      circle(4.5, 1.1, BG_ICON)
      dotFill(10, -4, 1.8)
      break
    }
    case 'video': { // vídeo: ecrã + play
      ops.push(`${BG_ICON} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      ops.push(`${BG_ICON} rg ${X(-3)} ${Y(-4)} m ${X(5)} ${Y(0)} l ${X(-3)} ${Y(4)} l h f`)
      break
    }
    case 'mic': { // áudio/podcast: microfone com garra + haste + base
      ops.push(`${BG_ICON} RG 1.1 w ${X(-4)} ${Y(-13)} ${8} ${9} re S`)
      line(-2, -10, 2, -10, 0.7); line(-2, -7, 2, -7, 0.7)
      arc(0, 3, 4, Math.PI, 2 * Math.PI, 1.1)
      line(0, 1, 0, 9, 1.1); line(-5, 9, 5, 9, 1.1)
      break
    }
    case 'globe': { // web/internet: globo com meridiano + equador
      circle(11, 1.1, BG_ICON)
      arc(0, 0, 5, -Math.PI / 2, Math.PI / 2, 0.9)
      arc(0, 0, 5, Math.PI / 2, Math.PI * 1.5, 0.9)
      line(-11, 0, 11, 0, 0.9)
      break
    }
    case 'mobile': { // telemóvel/aplicativos: corpo + altifalante + botão
      ops.push(`${BG_ICON} RG 1.1 w ${X(-8)} ${Y(-13)} ${16} ${26} re S`)
      line(-3, -9, 3, -9, 0.8)
      dotFill(0, 9, 2)
      break
    }
    case 'bot': { // IA/robôs: cabeça + olhos + antena + orelhas
      ops.push(`${BG_ICON} RG 1.1 w ${X(-11)} ${Y(-5)} ${22} ${14} re S`)
      dotFill(-4.5, 2, 2.2); dotFill(4.5, 2, 2.2)
      line(-4, 6, 4, 6, 0.9)
      line(0, -5, 0, -10, 1.1); dotFill(0, -11.5, 1.8)
      line(-11, 4, -14, 4, 1); line(11, 4, 14, 4, 1)
      break
    }
    case 'network': { // redes/servidores: nós ligados ao centro
      dotFill(0, 0, 2.4)
      dotFill(-11, -9, 3); dotFill(11, -9, 3); dotFill(0, 11, 3)
      line(-11, -9, 0, 0, 0.9); line(11, -9, 0, 0, 0.9); line(0, 11, 0, 0, 0.9)
      line(-11, -9, 11, -9, 0.7)
      break
    }
    case 'money': { // finanças: nota + moeda central
      ops.push(`${BG_ICON} RG 1.1 w ${X(-14)} ${Y(-8)} ${28} ${16} re S`)
      circle(4.5, 1, BG_ICON)
      dotFill(-9, 0, 1.6); dotFill(9, 0, 1.6)
      break
    }
    default: { // laurel: ramos + estrela
      arc(-9, 0, 9, Math.PI * 0.75, Math.PI * 1.45, 1.1)
      arc(9, 0, 9, Math.PI * 1.55, Math.PI * 2.25, 1.1)
      dotFill(-15, -6, 1.7); dotFill(-12, -11, 1.7); dotFill(-7, -14, 1.7)
      dotFill(15, -6, 1.7); dotFill(12, -11, 1.7); dotFill(7, -14, 1.7)
      // estrela de 5 pontas (linhas)
      const star: string[] = []
      for (let i = 0; i <= 5; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
        star.push(`${X(4.5 * Math.cos(a))} ${Y(4.5 * Math.sin(a))} ${i === 0 ? 'm' : 'l'}`)
      }
      ops.push(`${BG_ICON} rg ${star.join(' ')} h f`)
      break
    }
  }
  if (scale !== 1) ops.push('Q')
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
  // v2.103: carimbos CIRCULARES nos assets (dono: «guardar nos assets, assim
  // como logo, e preparar as rotas/URLs para pegar carimbo») — /brand/*.png
  const [rMark, rLogo, rStampMz, rStampLms, rTtf] = await Promise.allSettled([
    loadJpeg('/brand/logo-watermark.jpg', base),
    loadJpeg('/brand/logo-print.jpg', base),
    loadImageWithAlpha('/brand/stamp-carsaimz.png', base, 0.75),
    loadImageWithAlpha('/brand/stamp-lms.png', base, 0.75),
    loadSignatureTtf(base),
  ])
  const markImg = rMark.status === 'fulfilled' ? rMark.value : null
  const logoImg = rLogo.status === 'fulfilled' ? rLogo.value : null
  const stampMz = rStampMz.status === 'fulfilled' ? rStampMz.value : null
  const stampLms = rStampLms.status === 'fulfilled' ? rStampLms.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null

  // ── moldura + ORNAMENTOS de canto ──
  // v2.122 (dono: «melhore a moldura — setas, pinturas, cores, etc.»):
  //   • MOLDURA TRIPLA — externa laranja cheia (2.4pt), INTERMÉDIA DOURADA
  //     PONTILHADA (0.9pt, setdash — clássico de certificado) e fio interno
  //     suave (0.6pt creme)
  //   • canto: nó dourado no vértice + ROSETA dourada (círculo + 4 pétalas)
  //     a ancorar o losango + SETA DUPLA (») em vez da simples
  //   • MEIOS das margens superior/inferior: losango laranja + pontos dourados
  //     (a moldura deixa de ser «vazia» nas margens)
  // v2.103 — origem: «gráficos/desenhos ou setas, símbolos ou listras … que
  //     não atrapalhe nada» (L duplo + listras + losango + seta mantidos)
  ops.push(`${ORANGE} RG 2.4 w 14 14 ${W - 28} ${H - 28} re S`)
  ops.push(`[2.6 2.6] 0 d ${GOLD} RG 0.9 w 21 21 ${W - 42} ${H - 42} re S [] 0 d`)
  ops.push(`${ORANGE_SOFT} RG 0.6 w 25 25 ${W - 50} ${H - 50} re S`)
  // helpers de CÍRCULO (Bézier) — simétricos, dispensam a transformação por canto
  const CK = 0.5523
  const circlePath = (ax: number, ay: number, r: number) => {
    const k = CK * r
    const n = (v: number) => v.toFixed(2)
    return `${n(ax)} ${n(ay + r)} m ${n(ax + k)} ${n(ay + r)} ${n(ax + r)} ${n(ay + k)} ${n(ax + r)} ${n(ay)} c ${n(ax + r)} ${n(ay - k)} ${n(ax + k)} ${n(ay - r)} ${n(ax)} ${n(ay - r)} c ${n(ax - k)} ${n(ay - r)} ${n(ax - r)} ${n(ay - k)} ${n(ax - r)} ${n(ay)} c ${n(ax - r)} ${n(ay + k)} ${n(ax - k)} ${n(ay + r)} ${n(ax)} ${n(ay + r)} c h`
  }
  const ring = (ax: number, ay: number, r: number, color: string, w: number) =>
    ops.push(`${color} RG ${w} w ${circlePath(ax, ay, r)} S`)
  const dot = (ax: number, ay: number, r: number, color: string) =>
    ops.push(`${color} rg ${circlePath(ax, ay, r)} f`)
  const ci = 27 // recuo dos cantos
  const corners: [number, number, number, number][] = [
    [ci, ci, 1, 1], [W - ci, ci, -1, 1], [ci, H - ci, 1, -1], [W - ci, H - ci, -1, -1],
  ]
  // ponto canónico (lx, ly ≥ 0 a partir do canto) transformado por canto
  const P = (cx0: number, cy0: number, dx: number, dy: number, lx: number, ly: number) =>
    `${(cx0 + dx * lx).toFixed(2)} ${(cy0 + dy * ly).toFixed(2)}`
  // absoluto (para formas simétricas — círculos/nós)
  const A = (cx0: number, cy0: number, dx: number, dy: number, lx: number, ly: number): [number, number] =>
    [cx0 + dx * lx, cy0 + dy * ly]
  for (const [cx0, cy0, dx, dy] of corners) {
    // NÓ dourado no vértice do canto (mini-losango preenchido — v2.122)
    const [vx, vy] = A(cx0, cy0, dx, dy, 0, 0)
    ops.push(`${GOLD} rg ${vx.toFixed(2)} ${(vy + 2.8).toFixed(2)} m ${(vx + 2.8).toFixed(2)} ${vy.toFixed(2)} l ${vx.toFixed(2)} ${(vy - 2.8).toFixed(2)} l ${(vx - 2.8).toFixed(2)} ${vy.toFixed(2)} l h f`)
    // L externo (armadura)
    ops.push(`${ORANGE} RG 2.4 w ${P(cx0, cy0, dx, dy, 0, 0)} m ${P(cx0, cy0, dx, dy, 34, 0)} l S`)
    ops.push(`${ORANGE} RG 2.4 w ${P(cx0, cy0, dx, dy, 0, 0)} m ${P(cx0, cy0, dx, dy, 0, 34)} l S`)
    // L interno fino
    ops.push(`${ORANGE_SOFT} RG 0.8 w ${P(cx0, cy0, dx, dy, 6.5, 6.5)} m ${P(cx0, cy0, dx, dy, 24.5, 6.5)} l S`)
    ops.push(`${ORANGE_SOFT} RG 0.8 w ${P(cx0, cy0, dx, dy, 6.5, 6.5)} m ${P(cx0, cy0, dx, dy, 6.5, 24.5)} l S`)
    // LISTRAS diagonais — a corda exterior liga as pontas do L
    ops.push(`${ORANGE} RG 1.2 w ${P(cx0, cy0, dx, dy, 14, 34)} m ${P(cx0, cy0, dx, dy, 34, 14)} l S`)
    ops.push(`${ORANGE_SOFT} RG 1 w ${P(cx0, cy0, dx, dy, 10, 26)} m ${P(cx0, cy0, dx, dy, 26, 10)} l S`)
    ops.push(`${ORANGE_SOFT} RG 1 w ${P(cx0, cy0, dx, dy, 7, 19)} m ${P(cx0, cy0, dx, dy, 19, 7)} l S`)
    // ROSETA DOURADA (v2.122) — círculo + 4 pétalas emolduram o losango
    const [rx, ry] = A(cx0, cy0, dx, dy, 30, 30)
    ring(rx, ry, 7.6, GOLD, 0.9)
    ring(rx, ry, 10.8, GOLD_SOFT, 0.6)
    const [d1x, d1y] = A(cx0, cy0, dx, dy, 21.4, 21.4)
    const [d2x, d2y] = A(cx0, cy0, dx, dy, 38.6, 38.6)
    const [d3x, d3y] = A(cx0, cy0, dx, dy, 21.4, 38.6)
    const [d4x, d4y] = A(cx0, cy0, dx, dy, 38.6, 21.4)
    dot(d1x, d1y, 1.35, GOLD); dot(d2x, d2y, 1.35, GOLD)
    dot(d3x, d3y, 1.35, GOLD); dot(d4x, d4y, 1.35, GOLD)
    // LOSANGO (símbolo) preenchido
    ops.push(`${ORANGE} rg ${P(cx0, cy0, dx, dy, 30, 34)} m ${P(cx0, cy0, dx, dy, 34, 30)} l ${P(cx0, cy0, dx, dy, 30, 26)} l ${P(cx0, cy0, dx, dy, 26, 30)} l h f`)
    // SETA DUPLA (v2.122) — dois chevrons apontando ao centro
    ops.push(`${ORANGE} RG 1.4 w 1 J 1 j ${P(cx0, cy0, dx, dy, 39, 46)} m ${P(cx0, cy0, dx, dy, 48, 48)} l ${P(cx0, cy0, dx, dy, 46, 39)} l S`)
    ops.push(`${GOLD} RG 1.1 w 1 J 1 j ${P(cx0, cy0, dx, dy, 44, 51)} m ${P(cx0, cy0, dx, dy, 53, 53)} l ${P(cx0, cy0, dx, dy, 51, 44)} l S`)
  }
  // MEIOS das margens (v2.122) — losango + pontos nos topos/fundos da moldura
  for (const my of [21, H - 21]) {
    const mx = W / 2
    ops.push(`${ORANGE} rg ${mx.toFixed(2)} ${(my + 4.6).toFixed(2)} m ${(mx + 4.6).toFixed(2)} ${my.toFixed(2)} l ${mx.toFixed(2)} ${(my - 4.6).toFixed(2)} l ${(mx - 4.6).toFixed(2)} ${my.toFixed(2)} l h f`)
    dot(mx - 11, my, 1.5, GOLD); dot(mx + 11, my, 1.5, GOLD)
    dot(mx - 17.5, my, 1.0, ORANGE_SOFT); dot(mx + 17.5, my, 1.0, ORANGE_SOFT)
  }

  // ── FUNDO RICO (v2.104 — dono: «mais detalhes no fundo (desenhos, ícones
  //    dinâmicos com base do tipo de curso, etc.)»): grelha de pontos +
  //    guilhoché lateral + medalhões com o ícone da categoria. Tudo MUITO
  //    claro (tons BG_*) — embelez sem nunca atrapalhar a leitura ──
  const motif = certMotifFor(input.category, input.kind, input.course, input.motifOverride)
  // 1) grelha de pontos (1pt, passo 26) — só nas bandas superior/inferior
  //    laterais (x<250 ou x>W-250) para não texturizar atrás do texto central
  for (let gx = 44; gx <= W - 44; gx += 26) {
    for (const gy of [64, 90, 116, H - 64, H - 90, H - 116]) {
      ops.push(`${BG_DOT} rg ${gx.toFixed(2)} ${(H - gy).toFixed(2)} 1 1 re f`)
    }
  }
  // 2) medalhas guilhoché nas laterais (meia-saída da página) — arcos concêntricos
  const guilloche = (cx: number, cyTop: number) => {
    for (const [rad, w] of [[92, 0.7], [78, 0.5], [64, 0.5]] as [number, number][]) {
      const seg = 20
      const parts: string[] = []
      for (let i = 0; i <= seg; i++) {
        const a = -Math.PI / 2 + (i / seg) * Math.PI // meia-volta virada para dentro
        parts.push(i === 0 ? `${(cx + rad * Math.cos(a)).toFixed(2)} ${(H - cyTop + rad * Math.sin(a)).toFixed(2)} m` : `${(cx + rad * Math.cos(a)).toFixed(2)} ${(H - cyTop + rad * Math.sin(a)).toFixed(2)} l`)
      }
      ops.push(`${BG_GUIDE} RG ${w} w ${parts.join(' ')} S`)
    }
  }
  guilloche(0, H / 2 + 8)
  guilloche(W, H / 2 + 8)
  // 3) MEDALHÕES DINÂMICOS espelhados na banda do meio (flanqueiam data/QR —
  //    áreas vazias x≈270 e x≈572; nada colide)
  motifOps(ops, motif, 270, 398, 27)
  motifOps(ops, motif, W - 270, 398, 27)
  // 4) v2.105: MAIS ÍCONES, MENORES e espalhados (dono: «espalhe mais ícones,
  //    com tamanho um pouco reduzido») — medalhões pequenos (r=13, escala ½)
  //    ANINHADOS no centro dos arcos guilhoché das laterais
  motifOps(ops, motif, 44, H / 2 + 8, 13, 0.5)
  motifOps(ops, motif, W - 44, H / 2 + 8, 13, 0.5)
  // 5) v2.105: RABISCOS espalhados por diferentes lados/lugares (dono: «mais
  //    desenhos») — estrelinhas de 4 pontas e losangos nos vazios das laterais,
  //    MUITO claros (tons BG_*) — embelezam sem nunca atrapalhar a leitura
  const sparkle = (cx: number, cyTop: number, s: number, gray: string) => {
    const cy = H - cyTop
    const p = (dx: number, dy: number) => `${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}`
    ops.push(`${gray} rg ${p(0, s)} m ${p(s * 0.28, s * 0.28)} l ${p(s, 0)} l ${p(s * 0.28, -s * 0.28)} l ${p(0, -s)} l ${p(-s * 0.28, -s * 0.28)} l ${p(-s, 0)} l ${p(-s * 0.28, s * 0.28)} l h f`)
  }
  const diamond = (cx: number, cyTop: number, s: number, gray: string) => {
    const cy = H - cyTop
    ops.push(`${gray} rg ${cx.toFixed(2)} ${(cy + s).toFixed(2)} m ${(cx + s).toFixed(2)} ${cy.toFixed(2)} l ${cx.toFixed(2)} ${(cy - s).toFixed(2)} l ${(cx - s).toFixed(2)} ${cy.toFixed(2)} l h f`)
  }
  sparkle(58, 190, 5, BG_GUIDE); diamond(76, 206, 2.4, BG_DOT)
  sparkle(W - 58, 190, 5, BG_GUIDE); diamond(W - 76, 206, 2.4, BG_DOT)
  sparkle(58, 432, 5, BG_GUIDE); diamond(76, 418, 2.4, BG_DOT)
  sparkle(W - 58, 432, 5, BG_GUIDE); diamond(W - 76, 418, 2.4, BG_DOT)
  diamond(140, 52, 3, BG_GUIDE); diamond(W - 140, 52, 3, BG_GUIDE)
  sparkle(116, 452, 3.4, BG_DOT); sparkle(W - 116, 452, 3.4, BG_DOT)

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

  // ── CARIMBOS CIRCULARES (assets) sobre as duas assinaturas de direcão ──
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
