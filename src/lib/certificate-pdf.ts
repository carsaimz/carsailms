// Carsai LMS — v2.126.0: CERTIFICADO — MAPA DE MOÇAMBIQUE no fundo + CARIMBOS
// VECTORIAIS + ÍCONES DA CATEGORIA de volta + rodapé limpo (A4 paisagem).
// v2.126 (dono):
//      • «sem carimbos» — os carimbos PNG/sharp NUNCA chegavam ao serverless
//        (o import dinâmico escapava ao file-trace) → agora CARIMBOS 100%
//        VECTORIAIS (anéis + texto em ARCO + estrelas + arte central: mini-map
//        no carimbo CarsaiMz, barrete de formatura no Carsai LMS; tinta
//        vermelha semi-transparente /GSs, inclinados sobre as assinaturas)
//      • «sem nome de curso» — SNAPSHOT do título na emissão (certificates.
//        course_title / path_certificates.path_title, schema + fallback no
//        select) — apagar o curso já não apaga o nome do papel
//      • «tire as palavras do footer dos dois cantos» — rodapé removido
//      • «voltasse àquele método de mostrar ícones no fundo com base na
//        categoria … mapa de Moçambique ou algo parecido» — 4 medalhões da
//        categoria nas laterais + MAPA VECTORIAL DE MOÇAMBIQUE como marca de
//        água central (substitui a marca d'água P&B do logo), estrela de
//        Maputo; src/lib/moz-map.ts partilhado com o cartão HTML
// v2.125 (dono: «os traços são finos … não me referia só a
//     traços, mas sim um desenho ou pintura para deixar o certificado
//     autêntico (autenticamente moçambicano/africano)»):
//      • BANDA CAPULANA contínua (topo/fundo) com PEIXES e FLORES PREENCHIDOS
//        alternados + pontos dourados — os motivos clássicos do tecimento
//      • SOL-NASCENTE PREENCHIDO nos 4 cantos (12 raios sólidos)
//      • COLUNAS de losangos cheios nas laterais; flor grande no meio do topo
//        e peixe terracota sobre ondas no meio do fundo
//      • INSIGNIA dos medalhões dinâmicos: disco creme + anel laranja + pontos
//      • CORRECÇÃO de um bug antigo: o helper `arc` emitia coordenadas LOCAIS
//        nos Béziers (sem X()/Y()) — raios diagonais disparavam da medalha ao
//        canto da página nos motivos louros/megafone/microfone/globo; agora
//        arcos circulares verdadeiros (tangentes K=(4/3)·tan(θ/4))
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
//        Formador > Carsai Mozambique > Carsai LMS (ordem do dono)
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
// v2.125.1: SEM «use client» — módulo PARTILHADO. A rota de servidor
//     /api/certificates/pdf (download nas APPS) importa este gerador; com a
//     directiva, recebia «client references» e o download devolvia
//     {"error":"Erro ao gerar o certificado"}.
// v2.126: os carimbos são VECTORIAIS (stampOps) — a via PNG/canvas/sharp
//     (pdf-core.loadImageWithAlpha*) saiu deste gerador.

import {
  PdfBuilder, bytesToDataUrl, wa, latin1Bytes, loadJpeg,
  addJpegObject, addSignatureFontObject,
  loadSignatureTtf, qrMatrix, qrOps, drawImageOp, sealOps, circlePath,
} from './pdf-core.ts'
import { helvWidth } from './helvetica-metrics.ts'
import { signatureTextWidth } from './signature-font.ts'
import { CERT_LABELS, toDocLang, type DocLang } from './doc-labels.ts'
// v2.126: contorno de MOÇAMBIQUE (fundo do papel + arte do carimbo CarsaiMz)
import { MOZ_POLYGON, MAPUTO_NORM } from './moz-map.ts'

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
// v2.125: TERRACOTA da capulana — vermelho-terra moçambicano para os peixes
const RED = '0.678 0.196 0.118'         // #AD321E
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
function motifOps(ops: string[], motif: CertMotif, cx: number, cyTop: number, r: number, scale = 1, tone: string = BG_ICON) {
  const cyPdf = H - cyTop
  if (scale !== 1) {
    // matriz de escala sobre o centro: p' = centro + scale·(p − centro)
    ops.push(`q ${scale} 0 0 ${scale} ${(cx * (1 - scale)).toFixed(2)} ${(cyPdf * (1 - scale)).toFixed(2)} cm`)
  }
  const X = (dx: number) => (cx + dx).toFixed(2)
  const Y = (dy: number) => (H - cyTop + dy).toFixed(2) // dy em TOPO: +para baixo
  const line = (x1: number, y1: number, x2: number, y2: number, w = 1) =>
    ops.push(`${tone} RG ${w} w ${X(x1)} ${Y(y1)} m ${X(x2)} ${Y(y2)} l S`)
  const dotFill = (dx: number, dy: number, s = 1.6) =>
    ops.push(`${tone} rg ${X(dx - s / 2)} ${Y(dy - s / 2)} ${s} ${s} re f`)
  const arc = (dx: number, dy: number, rad: number, a0: number, a1: number, w = 1) => {
    // arco aproximado por Béziers (pos-fixo PDF) — passo de 45°
    // v2.125: CORRECÇÃO — os pontos de controlo eram emitidos em coordenadas
    //   LOCAIS (dx/dy em volta de 0,0) em vez de ABSOLUTAS (X()/Y()); o PDF
    //   usa coordenadas absolutas, por isso o arco disparava da medalha até
    //   ao CANTO da página (raios diagonais atravessavam o certificado nos
    //   motivos louros/megafone/microfone/globo). Tudo passa por X()/Y().
    const K = 0.2652 // kappa·4/π ≈ tangente para 45°
    const pt = (lx: number, ly: number) => `${X(lx)} ${Y(ly)}`
    const pts: string[] = [`${pt(dx + rad * Math.cos(a0), dy - rad * Math.sin(a0))} m`]
    for (let a = a0 + Math.PI / 4; a <= a1 + 1e-6; a += Math.PI / 4) {
      const p0x = dx + rad * Math.cos(a - Math.PI / 8), p0y = dy - rad * Math.sin(a - Math.PI / 8)
      const p3x = dx + rad * Math.cos(a), p3y = dy - rad * Math.sin(a)
      const c1x = dx + rad * Math.cos(a - Math.PI / 8) + K * rad * Math.cos(a - Math.PI / 8 + Math.PI / 2)
      const c1y = dy - rad * Math.sin(a - Math.PI / 8) - K * rad * Math.sin(a - Math.PI / 8 + Math.PI / 2)
      const mx = p0x + (p3x - p0x) * 0.5, my = p0y + (p3y - p0y) * 0.5
      pts.push(`${pt(c1x, c1y)} ${pt(mx, my)} ${pt(p3x, p3y)} c`)
    }
    ops.push(`${tone} RG ${w} w 1 J ${pts.join(' ')} S`)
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
  circle(r, 1.1, tone)
  circle(r - 3.2, 0.6, BG_GUIDE)
  switch (motif) {
    case 'code': { // < / >
      line(-11, -7, -17, 0, 1.2); line(-17, 0, -11, 7, 1.2)
      line(11, -7, 17, 0, 1.2); line(17, 0, 11, 7, 1.2)
      line(-3.5, 9, 3.5, -9, 1.2)
      break
    }
    case 'monitor': { // ecrã + suporte
      ops.push(`${tone} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      line(0, -9, 0, -13); line(-6, -13, 6, -13)
      break
    }
    case 'megaphone': { // corneta + ondas
      ops.push(`${tone} RG 1.1 w ${X(-15)} ${Y(-4)} m ${X(-2)} ${Y(-9)} l ${X(-2)} ${Y(9)} l ${X(-15)} ${Y(4)} l h S`)
      line(-2, 0, 3, 0); line(3, -5, 3, 5, 0.9)
      arc(6, 0, 5, -Math.PI / 3, Math.PI / 3, 0.9)
      arc(6, 0, 9, -Math.PI / 3, Math.PI / 3, 0.9)
      break
    }
    case 'briefcase': { // maleta
      ops.push(`${tone} RG 1.1 w ${X(-13)} ${Y(-8)} ${26} ${16} re S`)
      ops.push(`${tone} RG 0.9 w ${X(-5)} ${Y(8)} m ${X(-5)} ${Y(12)} l ${X(5)} ${Y(12)} l ${X(5)} ${Y(8)} l S`)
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
      ops.push(`${tone} RG 1.1 w ${pr.join(' ')} S`)
      dotFill(-4, 4, 2); dotFill(4, 4, 2); dotFill(0, -4, 2)
      break
    }
    case 'route': { // rota da trilha: curva + paragens + bandeira
      ops.push(`${tone} RG 1 w ${X(-15)} ${Y(-8)} m ${X(-5)} ${Y(-8)} ${X(-5)} ${Y(6)} ${X(5)} ${Y(6)} c S`)
      ops.push(`${tone} RG 1 w ${X(5)} ${Y(6)} m ${X(12)} ${Y(6)} ${X(13)} ${Y(9)} ${X(15)} ${Y(9)} c S`)
      dotFill(-15, -8, 3); dotFill(0, -1, 2.4)
      line(15, 9, 15, 15, 1); ops.push(`${tone} rg ${X(15)} ${Y(15)} 6 3.6 re f`)
      break
    }
    // ── v2.116: SUB-CATEGORIAS (11 desenhos novos, mesmo estilo/traço claro) ──
    case 'sheet': { // planilha/base de dados: grelha 3×3
      ops.push(`${tone} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      line(-13, 3, 13, 3, 0.9); line(-13, -3, 13, -3, 0.9)
      line(-4.3, -9, -4.3, 9, 0.9); line(4.3, -9, 4.3, 9, 0.9)
      break
    }
    case 'doc': { // documento/processador: página + dobra + linhas de texto
      ops.push(`${tone} RG 1.1 w ${X(-9)} ${Y(-12)} ${18} ${24} re S`)
      line(-5, -6, 5, -6, 0.9); line(-5, 0, 5, 0, 0.9); line(-5, 6, 2, 6, 0.9)
      ops.push(`${tone} RG 1 w ${X(5)} ${Y(-12)} m ${X(9)} ${Y(-8)} l S`)
      break
    }
    case 'slides': { // apresentação: quadro + suporte
      ops.push(`${tone} RG 1.1 w ${X(-13)} ${Y(-10)} ${26} ${15} re S`)
      line(0, 5, 0, 10, 1.1); line(-6, 13, 6, 13, 1.1)
      line(-6, 13, 0, 10, 0.9); line(6, 13, 0, 10, 0.9)
      line(-8, -5, 2, -5, 0.9); line(-8, 0, 5, 0, 0.9)
      break
    }
    case 'camera': { // fotografia: corpo + objectiva + prisma + flash
      ops.push(`${tone} RG 1.1 w ${X(-14)} ${Y(-8)} ${28} ${16} re S`)
      ops.push(`${tone} RG 1.1 w ${X(-6)} ${Y(-11)} ${12} ${3} re S`)
      circle(4.5, 1.1, tone)
      dotFill(10, -4, 1.8)
      break
    }
    case 'video': { // vídeo: ecrã + play
      ops.push(`${tone} RG 1.1 w ${X(-13)} ${Y(-9)} ${26} ${18} re S`)
      ops.push(`${tone} rg ${X(-3)} ${Y(-4)} m ${X(5)} ${Y(0)} l ${X(-3)} ${Y(4)} l h f`)
      break
    }
    case 'mic': { // áudio/podcast: microfone com garra + haste + base
      ops.push(`${tone} RG 1.1 w ${X(-4)} ${Y(-13)} ${8} ${9} re S`)
      line(-2, -10, 2, -10, 0.7); line(-2, -7, 2, -7, 0.7)
      arc(0, 3, 4, Math.PI, 2 * Math.PI, 1.1)
      line(0, 1, 0, 9, 1.1); line(-5, 9, 5, 9, 1.1)
      break
    }
    case 'globe': { // web/internet: globo com meridiano + equador
      circle(11, 1.1, tone)
      arc(0, 0, 5, -Math.PI / 2, Math.PI / 2, 0.9)
      arc(0, 0, 5, Math.PI / 2, Math.PI * 1.5, 0.9)
      line(-11, 0, 11, 0, 0.9)
      break
    }
    case 'mobile': { // telemóvel/aplicativos: corpo + altifalante + botão
      ops.push(`${tone} RG 1.1 w ${X(-8)} ${Y(-13)} ${16} ${26} re S`)
      line(-3, -9, 3, -9, 0.8)
      dotFill(0, 9, 2)
      break
    }
    case 'bot': { // IA/robôs: cabeça + olhos + antena + orelhas
      ops.push(`${tone} RG 1.1 w ${X(-11)} ${Y(-5)} ${22} ${14} re S`)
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
      ops.push(`${tone} RG 1.1 w ${X(-14)} ${Y(-8)} ${28} ${16} re S`)
      circle(4.5, 1, tone)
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
      ops.push(`${tone} rg ${star.join(' ')} h f`)
      break
    }
  }
  if (scale !== 1) ops.push('Q')
}

// ── v2.126: MAPA DE MOÇAMBIQUE no fundo (dono: «gostaria de mapa de Moçambique
//    ou algo parecido») — contorno vectorial MUITO claro no centro do papel
//    (substitui a marca d'água P&B do logo), com estrela dourada em Maputo ──
const MAP_FILL = '0.982 0.952 0.908' // preenchimento do mapa (creme quente, ~7% tinta)
function mozMapOps(ops: string[], cx: number, cyTop: number, w: number, h: number) {
  const s = Math.min(w / 614.2, h / 1000) // MOZ_POLYGON vive num espaço 614.2×1000
  const x0 = cx - (614.2 * s) / 2
  const y0 = cyTop - h / 2 // topo da caixa (coordenadas TOPO)
  const PX = (nx: number) => x0 + nx * s
  const PY = (ny: number) => (H - (y0 + ny * s)).toFixed(2)
  const path = MOZ_POLYGON.map(([nx, ny], i) => `${i === 0 ? `${PX(nx).toFixed(2)} ${PY(ny)} m` : `${PX(nx).toFixed(2)} ${PY(ny)} l`}`).join(' ')
  ops.push(`${MAP_FILL} rg ${path} h f`)
  ops.push(`${BG_ICON} RG 1.2 w 1 J 1 j ${path} h S`)
  // estrela dourada na posição de MAPUTO (identidade do país no papel)
  const [mx, my] = MAPUTO_NORM
  starOps(ops, PX(mx), H - (y0 + my * s), Math.max(4.5, 9 * s), GOLD)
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

// ── v2.126: TEXTO EM ARCO (para os carimbos vectoriais) — cada caractere com a
//    sua matriz Tm (rotação tangente ao círculo). «top» = texto direito no arco
//    superior (lê-se da esquerda para a direita); «bottom» = arco inferior com o
//    topo dos caracteres virado para o CENTRO (como nos carimbos reais). ──
function arcTextOps(ops: string[], cx: number, cyPdf: number, r: number, s: string, size: number, mode: 'top' | 'bottom', gray: string) {
  const chars = [...wa(s)]
  if (!chars.length) return
  const ws = chars.map((ch) => helvWidth(ch, size, true))
  const track = size * 0.3
  const total = ws.reduce((a, b) => a + b, 0) + track * (chars.length - 1)
  let acc = 0
  for (let i = 0; i < chars.length; i++) {
    const mid = acc + ws[i] / 2 // distância ao longo do arco
    acc += ws[i] + track
    const off = (total / 2 - mid) / r
    const phi = mode === 'top' ? Math.PI / 2 + off : (3 * Math.PI) / 2 - off
    const rho = mode === 'top' ? phi - Math.PI / 2 : phi - (3 * Math.PI) / 2
    const x = cx + r * Math.cos(phi)
    const y = cyPdf + r * Math.sin(phi)
    ops.push(`BT /F2 ${size} Tf ${gray} rg ${Math.cos(rho).toFixed(5)} ${Math.sin(rho).toFixed(5)} ${(-Math.sin(rho)).toFixed(5)} ${Math.cos(rho).toFixed(5)} ${x.toFixed(2)} ${y.toFixed(2)} Tm (${wa(chars[i])}) Tj ET`)
  }
}

// ── v2.126: CARIMBO CIRCULAR 100% VECTORIAL (fim da dependência sharp/PNG) ──
// PT: em produção o import dinâmico do sharp nunca entrava no bundle serverless
// (new Function esconde-o do file-trace do Next) e o PDF descarregado nas apps
// saía SEM carimbos. Agora o carimbo é desenhado como no estúdio: anéis, texto
// em arco (topo + fundo), estrelas laterais e arte central (mapa de Moçambique
// no carimbo CarsaiMz; barrete de formatura no carimbo Carsai LMS), tudo num só
// tom de tinta vermelha com transparência real (/GSs) que cruza as assinaturas
// como um carimbo autêntico. Paridade browser/servidor automática.
const STAMP_INK = '0.722 0.129 0.180' // vermelho de tinta de carimbo (#B8212E)
function stampOps(ops: string[], cx: number, cyTop: number, r: number, variant: 'mz' | 'lms', rotDeg: number) {
  const cy = H - cyTop
  const th = (rotDeg * Math.PI) / 180
  const c = Math.cos(th), s = Math.sin(th)
  // rotação em torno do centro do carimbo (q … Q mantém o resto do papel)
  ops.push(`q ${c.toFixed(5)} ${s.toFixed(5)} ${(-s).toFixed(5)} ${c.toFixed(5)} ${(cx - c * cx + s * cy).toFixed(2)} ${(cy - s * cx - c * cy).toFixed(2)} cm /GSs gs`)
  const circle = (rad: number, w: number) => ops.push(`${STAMP_INK} RG ${w} w ${circlePath(cx, cy, rad)} S`)
  circle(r, 2.6)
  circle(r - 5.5, 0.8)
  const top = variant === 'mz' ? 'CARSAI MOZAMBIQUE' : 'CARSAI LMS'
  const bottom = variant === 'mz' ? 'CERTIFICADO OFICIAL' : 'VERIFICADO'
  arcTextOps(ops, cx, cy, r - 10.5, top, variant === 'mz' ? 6.6 : 7.4, 'top', STAMP_INK)
  arcTextOps(ops, cx, cy, r - 10.5, bottom, variant === 'mz' ? 6.2 : 7.0, 'bottom', STAMP_INK)
  starOps(ops, cx - (r - 11), cy, 2.6, STAMP_INK)
  starOps(ops, cx + (r - 11), cy, 2.6, STAMP_INK)
  if (variant === 'mz') {
    // arte central: MINI-MAPA de Moçambique (silhueta de tinta) — como o carimbo
    // de uma instituição moçambicana que carimba com a forma do país
    const mh = r * 1.02
    const mw = (mh * 614.2) / 1000
    const ms = mh / 1000
    const mx0 = cx - mw / 2
    const my0 = cy + mh / 2 // topo da caixa em PDF-y
    const path = MOZ_POLYGON.map(([nx, ny], i) => `${(mx0 + nx * ms).toFixed(2)} ${(my0 - ny * ms).toFixed(2)} ${i === 0 ? 'm' : 'l'}`).join(' ')
    ops.push(`${STAMP_INK} RG 1.15 w 1 J 1 j ${path} h S`)
  } else {
    // arte central: BARRETE DE FORMATURA (mortarboard) + borla — certificado escolar
    const cap: string[] = []
    cap.push(`${(cx - 15).toFixed(2)} ${(cy - 2).toFixed(2)} m`) // ponta esquerda (abre o caminho)
    cap.push(`${cx.toFixed(2)} ${(cy + 5).toFixed(2)} l`)
    cap.push(`${(cx + 15).toFixed(2)} ${(cy - 2).toFixed(2)} l`)
    cap.push(`${cx.toFixed(2)} ${(cy - 9).toFixed(2)} l`)
    ops.push(`${STAMP_INK} rg ${cap.join(' ')} h f`)
    // base (cabeça) + borla
    ops.push(`${STAMP_INK} RG 1.1 w ${circlePath(cx, cy + 9, 5.2)} S`)
    ops.push(`${STAMP_INK} RG 1.1 w ${(cx + 14).toFixed(2)} ${(cy - 1).toFixed(2)} m ${(cx + 14).toFixed(2)} ${(cy + 9).toFixed(2)} l S`)
    ops.push(`${STAMP_INK} rg ${circlePath(cx + 14, cy + 11.5, 1.8)} f`)
  }
  ops.push('Q')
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
  // v2.126: FIM dos carimbos PNG/sharp — em produção (Vercel serverless) o
  // import dinâmico do sharp nunca entrava no bundle (o `new Function` esconde
  // -o do file-trace do Next) e o PDF descarregado nas apps saía SEM carimbos
  // (o dono: «sem carimbos»). Agora são VECTORIAIS (stampOps) — sem rede, sem
  // sharp, paridade browser/servidor automática. A marca d'água P&B do logo
  // deu lugar ao MAPA DE MOÇAMBIQUE no fundo (pedido do dono).
  const [rLogo, rTtf] = await Promise.allSettled([
    loadJpeg('/brand/logo-print.jpg', base),
    loadSignatureTtf(base),
  ])
  const logoImg = rLogo.status === 'fulfilled' ? rLogo.value : null
  const ttf = rTtf.status === 'fulfilled' ? rTtf.value : null

  // ── MOLDURA CAPULANA (v2.125 — dono: «os traços são finos … não me referia
  //    só a traços, mas sim um desenho ou pintura para deixar o certificado
  //    autêntico (autenticamente moçambicano/africano)»): banda CAPULANA
  //    contínua com PEIXES e FLORES PREENCHIDOS (os motivos clássicos do
  //    tecido moçambicano), SOL-NASCENTE nos 4 cantos, colunas de losangos
  //    nas laterais, flor grande no topo e peixe sobre ondas no rodapé —
  //    FORMAS SÓLIDAS e coloridas (laranja/terracota/dourado), sem traços
  //    finos. Tudo vectorial, fora da área de texto. ──
  ops.push(`${ORANGE} RG 3 w 14 14 ${W - 28} ${H - 28} re S`)
  ops.push(`${GOLD} RG 1 w 34 34 ${W - 68} ${H - 68} re S`)
  ops.push(`${ORANGE_SOFT} RG 0.6 w 37 37 ${W - 74} ${H - 74} re S`)
  // helpers de CÍRCULO — circlePath vem do pdf-core (mesmo formato Bézier)
  const ring = (ax: number, ay: number, r: number, color: string, w: number) =>
    ops.push(`${color} RG ${w} w ${circlePath(ax, ay, r)} S`)
  const dot = (ax: number, ay: number, r: number, color: string) =>
    ops.push(`${color} rg ${circlePath(ax, ay, r)} f`)
  // — desenhos CAPULANA (v2.125): peixe, flor, losango, sol, ondas —
  const CREAM = '0.996 0.984 0.957'
  const fish = (cx: number, cy: number, s: number, gray: string, flip = 1) => {
    // corpo amêndoa + cauda triangular + olho claro — motivo clássico capulana
    const j = s * 0.36 // junta da cauda
    ops.push(`${gray} rg ${(cx + s * 0.5).toFixed(2)} ${(cy + flip * s * 0.02).toFixed(2)} m ` +
      `${(cx + s * 0.1).toFixed(2)} ${(cy + flip * s * 0.17).toFixed(2)} ${(cx - s * 0.16).toFixed(2)} ${(cy + flip * s * 0.13).toFixed(2)} ${(cx - j).toFixed(2)} ${(cy + flip * s * 0.02).toFixed(2)} c ` +
      `${(cx - s * 0.16).toFixed(2)} ${(cy - flip * s * 0.11).toFixed(2)} ${(cx + s * 0.1).toFixed(2)} ${(cy - flip * s * 0.14).toFixed(2)} ${(cx + s * 0.5).toFixed(2)} ${(cy - flip * s * 0.02).toFixed(2)} c h f`)
    ops.push(`${gray} rg ${(cx - j + 1.2).toFixed(2)} ${cy.toFixed(2)} m ${(cx - j - s * 0.2).toFixed(2)} ${(cy + flip * s * 0.18).toFixed(2)} l ${(cx - j - s * 0.2).toFixed(2)} ${(cy - flip * s * 0.18).toFixed(2)} l h f`)
    ops.push(`${CREAM} rg ${(cx + s * 0.2).toFixed(2)} ${(cy + flip * s * 0.02).toFixed(2)} 1.5 1.5 re f`)
  }
  const flower = (cx: number, cy: number, s: number, gray: string, heart = GOLD) => {
    // 8 pétalas preenchidas + coração — segunda flor clássica da capulana
    const pr = s * 0.16, R = s * 0.3
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      ops.push(`${gray} rg ${circlePath(cx + R * Math.cos(a), cy + R * Math.sin(a), pr)} f`)
    }
    ops.push(`${heart} rg ${circlePath(cx, cy, s * 0.18)} f`)
    ops.push(`${CREAM} rg ${circlePath(cx, cy, s * 0.06)} f`)
  }
  const diamondF = (cx: number, cy: number, s: number, gray: string) => {
    ops.push(`${gray} rg ${cx.toFixed(2)} ${(cy + s).toFixed(2)} m ${(cx + s).toFixed(2)} ${cy.toFixed(2)} l ${cx.toFixed(2)} ${(cy - s).toFixed(2)} l ${(cx - s).toFixed(2)} ${cy.toFixed(2)} l h f`)
  }
  const sunburst = (cx: number, cy: number, r: number) => {
    // SOL-NASCENTE (identidade moçambicana): 12 raios PREENCHIDOS + disco
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2
      const w = 0.24
      const r1 = r * 0.52
      ops.push(`${ORANGE} rg ${(cx + r1 * Math.cos(a - w)).toFixed(2)} ${(cy + r1 * Math.sin(a - w)).toFixed(2)} m ${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)} l ${(cx + r1 * Math.cos(a + w)).toFixed(2)} ${(cy + r1 * Math.sin(a + w)).toFixed(2)} l h f`)
    }
    ops.push(`${GOLD} rg ${circlePath(cx, cy, r * 0.52)} f`)
    ops.push(`${DARK} rg ${circlePath(cx, cy, r * 0.22)} f`)
    ops.push(`${CREAM} rg ${circlePath(cx, cy, r * 0.09)} f`)
  }
  const waves = (cx: number, cy: number, s: number, gray: string) => {
    // ondas ÀS COSTAS do peixe (arcs laterais dentro da banda — nunca saem da moldura)
    for (const side of [-1, 1]) {
      const x0 = cx + side * s * 0.85
      ops.push(`${gray} RG 1.4 w 1 J ${x0.toFixed(2)} ${(cy - s * 0.14).toFixed(2)} m ${(x0 + side * s * 0.14).toFixed(2)} ${(cy + s * 0.16).toFixed(2)} ${(x0 + side * s * 0.36).toFixed(2)} ${(cy + s * 0.16).toFixed(2)} ${(x0 + side * s * 0.5).toFixed(2)} ${(cy - s * 0.14).toFixed(2)} c S`)
    }
  }
  // BANDAS CAPULANA topo/fundo — fila alternada peixe ↔ flor com pontos dourados
  // (os motivos saltam a zona central: lá vive o ornamento maior do meio)
  for (const [cy, flip] of [[H - 22, -1], [22, 1]] as [number, number][]) {
    for (let x = 58, i = 0; x <= W - 50; x += 36, i++) {
      if (Math.abs(x - W / 2) < 34) continue
      if (i % 2 === 0) fish(x, cy, 15, i % 4 === 0 ? ORANGE : RED, flip)
      else flower(x, cy, 15, i % 4 === 1 ? GOLD : ORANGE)
      if (Math.abs(x + 18 - W / 2) >= 34) dot(x + 18, cy, 1.5, GOLD_SOFT)
    }
  }
  // COLUNAS laterais — corrente de losangos preenchidos com pontos
  for (const cx of [22, W - 22]) {
    for (let yy = 52, i = 0; yy <= H - 52; yy += 30, i++) {
      diamondF(cx, yy, 4.2, i % 2 === 0 ? GOLD : ORANGE_SOFT)
      if (yy + 15 <= H - 52) dot(cx, yy + 15, 1.2, GOLD_SOFT)
    }
  }
  // CANTOS — sol-nascente preenchido (sobre a banda, como na capulana)
  sunburst(30, 30, 15); sunburst(W - 30, 30, 15)
  sunburst(30, H - 30, 15); sunburst(W - 30, H - 30, 15)
  // MEIOS das margens — topo: flor maior · fundo: peixe sobre ondas
  flower(W / 2, H - 22, 19, ORANGE, DARK)
  fish(W / 2, 22, 19, RED)
  waves(W / 2, 22, 19, GOLD)

  // ── FUNDO RICO (v2.104 — dono: «mais detalhes no fundo (desenhos, ícones
  //    dinâmicos com base do tipo de curso, etc.)»): grelha de pontos +
  //    flores capulana pálidas + medalhões com o ícone da categoria. Tudo
  //    MUITO claro (tons BG_*) — embelez sem nunca atrapalhar a leitura ──
  const motif = certMotifFor(input.category, input.kind, input.course, input.motifOverride)
  // 1) grelha de pontos (1pt, passo 26) — só nas bandas superior/inferior
  //    laterais (x<250 ou x>W-250) para não texturizar atrás do texto central
  for (let gx = 44; gx <= W - 44; gx += 26) {
    for (const gy of [64, 90, 116, H - 64, H - 90, H - 116]) {
      ops.push(`${BG_DOT} rg ${gx.toFixed(2)} ${(H - gy).toFixed(2)} 1 1 re f`)
    }
  }
  // 2) v2.125: FLORES CAPULANA pálidas nas colunas interiores (eram arcos
  //    guilhoché de traço fino — saem; a capulana entra em formas cheias)
  flower(48, H / 2 + 8, 11, BG_GUIDE, BG_ICON)
  flower(W - 48, H / 2 + 8, 11, BG_GUIDE, BG_ICON)
  flower(48, H / 2 - 66, 9, BG_GUIDE, BG_ICON)
  flower(W - 48, H / 2 - 66, 9, BG_GUIDE, BG_ICON)
  flower(48, H / 2 + 82, 9, BG_GUIDE, BG_ICON)
  flower(W - 48, H / 2 + 82, 9, BG_GUIDE, BG_ICON)
  // 3) MEDALHÕES DINÂMICOS espelhados na banda do meio (flanqueiam data/QR —
  //    áreas vazias x≈270 e x≈572) — v2.125: INSIGNIA com disco creme, anel
  //    laranja cheio e pontos dourados (o ícone ganha contraste e peso)
  const badge = (cx: number, cyTop: number) => {
    const cy = H - cyTop
    ops.push(`${CREAM} rg ${circlePath(cx, cy, 30)} f`)
    ring(cx, cy, 27, ORANGE, 1.5)
    ring(cx, cy, 30.5, GOLD, 0.8)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + Math.PI / 8
      dot(cx + 35 * Math.cos(a), cy + 35 * Math.sin(a), 1.4, GOLD)
    }
  }
  badge(270, 398)
  badge(W - 270, 398)
  motifOps(ops, motif, 270, 398, 27, 1, ORANGE_SOFT)
  motifOps(ops, motif, W - 270, 398, 27, 1, ORANGE_SOFT)
  // 4) v2.105: RABISCOS espalhados por diferentes lados/lugares (dono: «mais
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
  sparkle(80, 190, 5, BG_GUIDE); diamond(96, 206, 2.4, BG_DOT)
  sparkle(W - 80, 190, 5, BG_GUIDE); diamond(W - 96, 206, 2.4, BG_DOT)
  sparkle(80, 432, 5, BG_GUIDE); diamond(96, 418, 2.4, BG_DOT)
  sparkle(W - 80, 432, 5, BG_GUIDE); diamond(W - 96, 418, 2.4, BG_DOT)
  diamond(140, 52, 3, BG_GUIDE); diamond(W - 140, 52, 3, BG_GUIDE)
  sparkle(116, 452, 3.4, BG_DOT); sparkle(W - 116, 452, 3.4, BG_DOT)

  // ── v2.126: MAPA DE MOÇAMBIQUE como marca de água central (dono: «gostaria
  //    de mapa de Moçambique ou algo parecido») — muito claro, nunca compete
  //    com o texto; estrela dourada em Maputo. Substitui a marca d'água P&B. ──
  mozMapOps(ops, W / 2, 285, 200, 316)
  // ── v2.126: ÍCONES DA CATEGORIA de volta AO FUNDO (dono: «voltasse àquele
  //    método de mostrar ícones no fundo com base na categoria do curso») —
  //    4 medalhões claros nas laterais, mesmo motivo dinâmico dos 2 principais ──
  motifOps(ops, motif, 150, 152, 17, 0.63, BG_ICON)
  motifOps(ops, motif, W - 150, 152, 17, 0.63, BG_ICON)
  motifOps(ops, motif, 150, 310, 17, 0.63, BG_ICON)
  motifOps(ops, motif, W - 150, 310, 17, 0.63, BG_ICON)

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

  // ── CARIMBOS VECTORIAIS (v2.126) sobre as duas assinaturas de direcão ──
  // vermelho de tinta com transparência real (/GSs), inclinados como um
  // carimbo de mão — cruzam as linhas das assinaturas (autêntico)
  stampOps(ops, col2 + 30, 498, 40, 'mz', -7)
  stampOps(ops, col3 + 30, 498, 40, 'lms', 6)

  // ── v2.126: rodapé das duas pontas REMOVIDO (dono: «tire as palavras do
  //    footer dos dois cantos») — a banda capulana fica sozinha na margem ──

  // ── montagem ──
  const builder = new PdfBuilder()
  const xobj: string[] = []
  if (logoImg) xobj.push(`/ImLogo ${addJpegObject(builder, logoImg)} 0 R`)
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
    ` /ExtGState << /GSs << /Type /ExtGState /ca 0.78 /CA 0.78 >> >>` + // v2.126: tinta do carimbo semi-transparente
    (xobj.length ? ` /XObject << ${xobj.join(' ')} >>` : '') +
    ` >> /Contents ${content} 0 R >>`,
  )
  const pages = builder.add(`<< /Type /Pages /Kids [${page} 0 R] /Count 1 >>`)
  const catalog = builder.add(`<< /Type /Catalog /Pages ${pages} 0 R >>`)
  return bytesToDataUrl(builder.build(catalog))
}
