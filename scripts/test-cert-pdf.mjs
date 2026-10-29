// Teste do gerador de PDF do CERTIFICADO (v2.128.0) — importa o TS directamente
// (node 24 type-stripping). Valida: paisagem, fonte manuscrita EMBUTIDA
// (/FontFile2), MARCA D'ÁGUA do logo de volta, MOLDURA CLÁSSICA (réguas +
// linha tracejada + cantos gravados), MAPAS DE LADO (Moçambique à esquerda
// com a estrela de Maputo; ÁFRICA à direita com a estrela em Moçambique), CARIMBOS OFICIAIS PNG (ImStampMz/ImStampLms com /SMask — via
// decodificador PNG em JS puro no Node), SELO minúsculo no canto superior
// direito, QR vectorial, NENHUM URL do site, SECÇÃO DE ASSINATURAS com 3
// colunas (Formador > Carsai Mozambique > Carsai LMS), FRASE CONTÍNUA formal,
// RÓTULOS TRADUZIDOS (lang: 'en') e pypdf.
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildCertificatePdfUrl, certMotifFor, certDesignOf, CERT_DESIGNS } from '../src/lib/certificate-pdf.ts'

// node fetch não lê file:// — shim para os assets locais (logo/marca d'água/carimbo/fonte)
const realFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const u = String(input instanceof Request ? input.url : input)
  if (u.startsWith('file://')) {
    const b = readFileSync(fileURLToPath(u))
    return new Response(b)
  }
  return realFetch(input, init)
}

const ASSETS = 'file:///home/z/my-project/public'

let fails = 0
const check = (cond, msg) => { console.log(cond ? `✅ ${msg}` : `❌ ${msg}`); if (!cond) fails++ }

const serial = 'CARSC-2026-000123'
// mapeamento do MOTIVO (mantido para os editores admin/formador — v2.127)
check(certMotifFor('Programação', 'course') === 'code', 'motivo: Programação → código (</>)')
check(certMotifFor('Marketing Digital', 'course') === 'megaphone', 'motivo: Marketing → megafone')
check(certMotifFor('Negócios', 'course') === 'briefcase', 'motivo: Negócios → maleta')
check(certMotifFor('Excel para Empresas', 'course') === 'sheet', 'motivo: Excel → planilha (sub-categoria)')
check(certMotifFor('Trilha XYZ', 'path') === 'route', 'motivo: TRILHA → rota (sempre)')
check(certMotifFor(null, 'course') === 'laurel', 'motivo: sem categoria → louros')
check(certMotifFor('Informática', 'course', 'Excel do Zero ao Avançado') === 'sheet', 'v2.116: Informática + «Excel…» → planilha')
const url1 = await buildCertificatePdfUrl({
  kind: 'course',
  serial,
  issuedStr: '06/10/2026',
  student: 'João Macuácua',
  course: 'Curso de Programação Web (acentos: é á ç ã)',
  workload: 12,
  finalGrade: 85.5,
  instructor: 'Formador Exemplar Silva',
  signatoryName: null, // fallback: CEO como Diretor Geral
  signatoryRole: null,
  verifyUrl: `https://carsailms.vercel.app/verify/${encodeURIComponent(serial)}`,
  assetBase: ASSETS,
  design: 'aurora', // v2.146: o omissão passou a «maputo» — os checks históricos do papel aurora pedem o desenho EXPLÍCITO
})
check(url1.startsWith('data:application/pdf;base64,'), 'URL de PDF válido')
const buf1 = Buffer.from(url1.slice(url1.indexOf(',') + 1), 'base64')
writeFileSync('/home/z/my-project/scripts/.test-cert.pdf', buf1)
console.log(`✅ PDF gerado: ${buf1.length} bytes → scripts/.test-cert.pdf`)
const pdf1 = buf1.toString('latin1')

// estrutura
check(pdf1.includes('/FontFile2'), 'fonte manuscrita EMBUTIDA (/FontFile2 — Dancing Script)')
check(pdf1.includes('/ImMark'), 'v2.127: MARCA D\'ÁGUA do logo DE VOLTA (ImMark)')
check(/cm \/ImMark Do Q/.test(pdf1), 'v2.127: marca d\'água desenhada no fundo (cm /ImMark Do Q)')
check(pdf1.includes('/ImLogo'), 'logo do cabeçalho presente (ImLogo)')
check((pdf1.match(/\/ImStampMz \d+ 0 R/g) || []).length === 1, 'v2.127: carimbo OFICIAL CarsaiMz no XObject (ImStampMz)')
check((pdf1.match(/\/ImStampLms \d+ 0 R/g) || []).length === 1, 'v2.127: carimbo OFICIAL Carsai LMS no XObject (ImStampLms)')
check((pdf1.match(/\/SMask \d+ 0 R/g) || []).length === 3, 'v2.147: transparência REAL no papel (logo PNG + carimbos, /SMask ×3)')
check(!pdf1.includes('/ExtGState'), 'v2.127: sem ExtGState (fim da tinta vectorial — os PNG trazem o próprio alfa)')
check(!pdf1.includes('/ImBand'), 'banda larga antiga EXTINTA (ImBand removido na v2.101)')
check(!pdf1.includes('carsailms.vercel.app/verify'), 'NENHUM URL de autenticação no papel (só o QR)')
check(/MediaBox \[0 0 841\.89 595\.28\]/.test(pdf1), 'A4 PAISAGEM (841.89 × 595.28)')

const streams = [...pdf1.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const content = streams.filter((s) => s.includes(' Tj')).pop() || ''

// ── v2.131: MOLDURA MODERNA (anel laranja arredondado + filete dourado +
//    quartos-de-disco nos cantos superiores; guilhoché e cantos gravados fora) ──
check(content.includes('0.918 0.345 0.047 RG 2.2 w'), 'v2.131: ANEL laranja ARREDONDADO (2.2pt, Bézier)')
check(content.includes('0.788 0.588 0.180 RG 0.7 w'), 'v2.131: filete DOURADO interior (0.7pt, Bézier)')
check(!content.includes('[0.9 2.7]'), 'v2.131: linha TRACEJADA guilhoché EXTINTA')
check(!content.includes('0.788 0.588 0.180 RG 1.6 w'), 'v2.131: CANTOS GRAVADOS (L dourado) EXTINTOS')
check(!content.includes('0.918 0.345 0.047 RG 0.8 w'), 'v2.131: L laranja dos cantos EXTINTO')
check(content.includes('0.992 0.957 0.906 rg 16.00 579.28 m'), 'v2.131: quarto-de-DISCO sup-esq (creme, centro 16,579.28)')
check(content.includes('0.929 0.851 0.639 rg 825.89 579.28 m'), 'v2.131: quarto-de-DISCO sup-dir (dourado claro, centro 825.89,579.28)')
// v2.131: BARRA DE GRADIENTE laranja→dourado (30 segmentos 5×3 sob o nome)
check((content.match(/ rg \d+\.\d+ \d+\.\d+ 5\.00 3 re f/g) || []).length === 30, 'v2.131: BARRA DE GRADIENTE (30 segmentos de 5×3)')
check(content.includes('0.918 0.345 0.047 rg 345.94 480.78 5.00 3 re f'), 'v2.131: gradiente COMEÇA no laranja (segmento 0)')
check(content.includes('0.788 0.588 0.180 rg 490.94 480.78 5.00 3 re f'), 'v2.131: gradiente TERMINA no dourado (segmento 29)')
// QR vectorial: muitos rectângulos 're f' no stream de conteúdo
const rects = (content.match(/re f/g) || []).length
check(rects > 60, `QR desenhado a rectângulos vectoriais (${rects} re f > 60)`)
// ── v2.128: MAPAS DE LADO — Moçambique (esquerda) + ÁFRICA (direita) ──
check((content.match(/0\.982 0\.952 0\.908 rg/g) || []).length === 2, 'v2.128: DOIS mapas preenchidos (MZ + África, creme ~7% tinta)')
check((content.match(/0\.951 0\.843 0\.722 RG 1\.1 w 1 J 1 j/g) || []).length === 2, 'v2.128: contorno DOS DOIS mapas (MZ + África; sem medalhões)')
check((content.match(/0\.788 0\.588 0\.180 rg/g) || []).length === 3, 'v2.131: estrelas DOURADAS ×2 + FIM do gradiente (3 preenchimentos)')
// o SEGUNDO mapa (África) vive na margem DIREITA — coordenadas x > 650 no caminho
const mapFills = content.match(/0\.982 0\.952 0\.908 rg [\s\S]*? h f/g) || []
check(mapFills.length === 2 && mapFills[1].split(/\s+/).some((t) => { const v = parseFloat(t); return !isNaN(v) && v > 650 }), 'v2.128: mapa de África na margem DIREITA (x > 650)')
// ── v2.127: PAPEL LIMPO — sem capulana, sem círculos/medalhões/rabiscos ──
check(!content.includes('0.678 0.196 0.118 rg'), 'v2.127: peixes TERRACOTA extintos (banda capulana saiu)')
check(!content.includes('0.996 0.984 0.957 rg'), 'v2.127: olhos/corações CREME extintos (capulana saiu)')
check((content.match(/0\.918 0\.345 0\.047 rg/g) || []).length === 2, 'v2.131: laranja preenchido = início do gradiente + barra da caixa do curso')
check((content.match(/0\.945 0\.643 0\.373 RG 0\.8 w/g) || []).length === 2, 'v2.131: laranja-suave = DIVISOR de assinaturas + contorno do QR (×2)')
// v2.131: SUBTÍTULO em PILL arredondada + caixa do curso ARREDONDADA + CHIPS
check((content.match(/0\.992 0\.957 0\.906 rg/g) || []).length === 4, 'v2.131: creme = disco sup-esq + PILL do subtítulo + caixa do curso + selo (×4)')
check((content.match(/0\.929 0\.851 0\.639 rg/g) || []).length === 3, 'v2.131: dourado claro = disco sup-dir + 2 CHIPS de carga/nota (×3)')
check(content.includes(`${(841.89 / 2 - 267).toFixed(2)} ${(595.28 - 269 - 28).toFixed(2)} 4.5 28 re f`), 'v2.131: BARRA lateral da caixa do curso (4.5×28 dentro do canto arredondado)')
check(!content.includes('300.00 197.28 m'), 'v2.127: insígnia creme dos medalhões EXTINTA')
check(!content.includes('297.00 197.28 m'), 'v2.127: medalhão ESQUERDO dos ícones EXTINTO (cx=270)')
check(!content.includes('598.89 197.28 m'), 'v2.127: medalhão DIREITO dos ícones EXTINTO (cx=W−270)')
check(!content.includes('0.953 0.922 0.882 rg'), 'v2.127: grelha de pontos do fundo EXTINTA')
check(!content.includes('80.00 410.28 m'), 'v2.127: rabiscos (estrelinhas) EXTINTOS — topo')
check(!content.includes('80.00 168.28 m'), 'v2.127: rabiscos (estrelinhas) EXTINTOS — fundo')
check(!content.includes('140.00 546.28 m'), 'v2.127: losangos soltos junto à moldura EXTINTOS')
check(!content.includes('0.722 0.129 0.180'), 'v2.127: tinta vermelha vectorial EXTINTA (carimbos são os PNG oficiais)')
// ── v2.127: CARIMBOS OFICIAIS (PNG) sobre as duas assinaturas de direcão ──
check((content.match(/cm \/ImStampMz Do Q/g) || []).length === 1, 'v2.127: carimbo CarsaiMz desenhado sobre a assinatura do meio')
check((content.match(/cm \/ImStampLms Do Q/g) || []).length === 1, 'v2.127: carimbo Carsai LMS desenhado sobre a assinatura da direita')
check(/72\.00 0 0 72\.00 410\.94 61\.28 cm \/ImStampMz Do Q/.test(content), 'v2.127: carimbo na posição OFICIAL v2.103 (72pt, topo 462)')
check(content.includes('(CERTIFICADO)'), 'título CERTIFICADO presente')
// v2.102/2.104: FRASE CONTÍNUA FORMAL — «Certificamos que [Nome] concluiu com
// aproveitamento o curso [Curso]» + fórmula de encerramento
check(content.includes('(Certificamos que)'), 'frase formal: «Certificamos que» presente (v2.104)')
check(!content.includes('(Certifica-se de que)'), 'frase impessoal antiga EXTINTA (v2.104)')
check(content.includes('(concluiu com aproveitamento o curso)'), 'frase formal: conector «com aproveitamento» (v2.104)')
check(!content.includes('(concluiu com sucesso o curso)'), 'conector antigo «com sucesso» EXTINTO (v2.104)')
check(!content.includes('Concede-se a'), 'frase: «Concede-se a» EXTINTO (v2.102)')
check(!content.includes('conclusão verificada'), 'corpo antigo de 2 linhas EXTINTO')
// invariantes de posição (PDF-y = 595.28 − topo): 191→404.28, 223→372.28, 252→343.28, caixa em 295.28
check(/404\.28 Tm \(Certificamos que\)/.test(content), 'frase formal: «Certificamos que» em cima (y=404.28)')
check(/343\.28 Tm \(concluiu com aproveitamento o curso\)/.test(content), 'frase formal: conector entre o nome e a caixa (y=343.28)')
check(!content.includes('295.28 540 34 re f'), 'v2.131: caixa do curso ARREDONDADA (rect flat extinto)')
// v2.104: fórmula de encerramento formal (topo 350 → y=245.28)
check(/245\.28 Tm \(E, para constar aos devidos fins/.test(content), 'v2.104: fórmula de encerramento formal (y=245.28)')
// v2.125: INVARIANTE anti-raios — nenhum ponto de Bézier fora da página
{
  let offPage = 0
  for (const seg of content.match(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) c(?!m)/g) || []) {
    const ns = seg.slice(0, -2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < 6; i += 2) {
      if (ns[i] < -0.5 || ns[i] > 842.4 || ns[i + 1] < -0.5 || ns[i + 1] > 595.8) offPage++
    }
  }
  check(offPage === 0, `v2.125: SEM pontos de Bézier fora da página (bug antigo dos raios diagonais — ${offPage} off-page)`)
}
// v2.127: INVARIANTE de LINHAS — nenhum ponto m/l fora da página (apanha
// braços de canto/medalhões mal orientados; o bug do sinal do Y dos cantos)
{
  let offLine = 0
  for (const m of content.matchAll(/(-?[\d.]+) (-?[\d.]+) m /g)) {
    const xs = Number(m[1]), ys = Number(m[2])
    if (xs < -0.5 || xs > 842.4 || ys < -0.5 || ys > 595.8) offLine++
  }
  for (const m of content.matchAll(/ (-?[\d.]+) (-?[\d.]+) l /g)) {
    const xs = Number(m[1]), ys = Number(m[2])
    if (xs < -0.5 || xs > 842.4 || ys < -0.5 || ys > 595.8) offLine++
  }
  check(offLine === 0, `v2.127: SEM pontos de linha fora da página (cantos gravados dentro do papel — ${offLine} off-page)`)
}
check(content.includes('(Formador)'), 'assinatura do FORMADOR (legenda)')
// v2.103: SECÇÃO DE ASSINATURAS — 3 colunas na ordem do dono
check(content.includes('(Diretor Geral · Carsai Mozambique)'), 'v2.103: coluna Carsai Mozambique (CEO como Diretor Geral)')
check(content.includes('(Diretor Geral · Carsai LMS)'), 'v2.103: coluna Carsai LMS (fallback do CEO)')
check((content.match(/\(Carimo S\. Mpinda\)/g) || []).length === 2, 'v2.103: CEO assina as DUAS colunas de direcão (2×)')
check(content.includes('0.945 0.643 0.373 RG 0.8 w 88 ' + (595.28 - 470).toFixed(2)), 'v2.103: divisor da secção de assinaturas (y=125.28)')
// v2.103: SELO minúsculo no canto superior direito
check(!content.includes('292.98 190.28 m'), 'v2.103: SELO antigo da banda EXTINTO')
check(content.includes('794.85 471.28 m'), 'v2.103: SELO minúsculo no canto superior direito (r=16)')
check(content.includes('(Carimo S. Mpinda)'), 'fallback da direção: CEO «Carimo S. Mpinda»')
check(content.includes('Diretor Geral'), 'cargo do fallback: «Diretor Geral»')
check(content.includes('Carga horária: 12h'), 'carga horária presente')
check(content.includes('Nota final: 85,5%'), 'nota final presente (com vírgula PT)')
// v2.101: logo ACIMA do nome (logo cm y=507.28 > baseline do nome 489.28)
check(/507\.28 cm \/ImLogo/.test(content), 'logo desenhado no topo (y=507.28)')
check(/489\.28 Tm \(CARSAI LMS\)/.test(content), 'nome da plataforma ABAIXO do logo (y=489.28)')
// v2.126: rodapé das duas pontas REMOVIDO — mantido na v2.127
check(!content.includes('documento oficial'), 'v2.126: palavra do rodapé esquerdo EXTINTA (documento oficial)')
check(!content.includes('CarsaiDev'), 'v2.126: palavra do rodapé direito EXTINTA (CarsaiDev)')
// v2.101: SELO vectorial — roseta serrilhada (96 segmentos 'l') + visto (1 J 1 j)
check(content.includes('1 J 1 j'), 'SELO: visto central de traço redondo (1 J 1 j)')
const sealSegs = (content.match(/\d+\.\d+ \d+\.\d+ l /g) || []).length
check(sealSegs >= 96, `SELO: roseta serrilhada (${sealSegs} segmentos ≥ 96)`)
check(content.includes('0.992 0.957 0.906 rg'), 'SELO: preenchimento claro presente')

// ── v2.127: variante TRADUZIDA (lang: 'en') — rótulos em INGLÊS ──
const urlEn = await buildCertificatePdfUrl({
  kind: 'course',
  serial: 'CARSC-2026-000123',
  issuedStr: '06/10/2026',
  student: 'João Macuácua',
  course: 'Curso de Programação Web',
  workload: 12,
  finalGrade: 85.5,
  instructor: 'Formador Exemplar Silva',
  signatoryName: null,
  signatoryRole: null,
  verifyUrl: 'https://carsailms.vercel.app/verify/x',
  assetBase: ASSETS,
  lang: 'en',
})
const bufEn = Buffer.from(urlEn.slice(urlEn.indexOf(',') + 1), 'base64')
const pdfEn = bufEn.toString('latin1')
const streamsEn = [...pdfEn.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const contentEn = streamsEn.filter((s) => s.includes(' Tj')).pop() || ''
check(contentEn.includes('(Course Completion Certificate)'), 'tradução EN: subtítulo em inglês')
check(contentEn.includes('(This is to certify that)'), 'tradução EN: «This is to certify that»')
check(contentEn.includes('(has successfully completed the course)'), 'tradução EN: conector formal «has successfully completed» (v2.104)')
check(!contentEn.includes('(successfully completed the course)'), 'tradução EN: conector antigo sem «has» EXTINTO')
check(contentEn.includes('(In witness whereof'), 'tradução EN: fórmula de encerramento formal (v2.104)')
check(!contentEn.includes('(Certifica-se de que)'), 'tradução EN: sem frase PT')
check(contentEn.includes('(General Director · Carsai Mozambique)'), 'tradução EN: coluna Carsai Mozambique traduzida')
check(contentEn.includes('(Instructor)'), 'tradução EN: legenda «Instructor»')
check(contentEn.includes('Final grade: 85.5%'), 'tradução EN: nota com ponto decimal')
check(!contentEn.includes('(Formador)'), 'tradução EN: sem rótulos PT')
check(contentEn.includes('(CERTIFICATE)'), 'tradução EN: título «CERTIFICATE»')

// variante TRILHA: sem formador, sem extras — e assinatura da direção explícita
const url2 = await buildCertificatePdfUrl({
  kind: 'path',
  serial: 'CARSP-2026-000009',
  issuedStr: '06/10/2026',
  student: 'Maria Manuela',
  course: 'Trilha Completa de Marketing Digital',
  verifyUrl: 'https://carsailms.vercel.app/verify/CARSP-2026-000009',
  signatoryName: 'Ana Secretária',
  signatoryRole: 'Secretária Geral',
  assetBase: ASSETS,
  lang: 'pt',
})
const buf2 = Buffer.from(url2.slice(url2.indexOf(',') + 1), 'base64')
writeFileSync('/home/z/my-project/scripts/.test-cert2.pdf', buf2)
const pdf2 = buf2.toString('latin1')
const streams2 = [...pdf2.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const content2 = streams2.filter((s) => s.includes(' Tj')).pop() || ''
check(content2.includes('(Ana Secretária)'), 'direção usa o MEMBRO da equipa quando existe')
check(content2.includes('(Secretária Geral · Carsai LMS)'), 'cargo do membro + entidade (Carsai LMS)')
check(content2.includes('(concluiu com aproveitamento a trilha de aprendizagem)'), 'trilha: conector FORMAL da TRILHA (v2.104)')
check(!content2.includes('(concluiu com sucesso a trilha'), 'trilha: conector antigo EXTINTO')
check(!content2.includes('(Carga horária'), 'trilha: sem carga horária quando não existe')
check(content2.includes('cm /ImStampMz Do Q'), 'trilha: carimbos oficiais também no papel de TRILHA')

// pypdf: páginas + texto principal extraível
try {
  const { execSync } = await import('node:child_process')
  const out = execSync(`python3 - <<'EOF'
from pypdf import PdfReader
for f in ['/home/z/my-project/scripts/.test-cert.pdf', '/home/z/my-project/scripts/.test-cert2.pdf']:
    r = PdfReader(f)
    p = r.pages[0]
    t = p.extract_text() or ''
    print(f, len(r.pages), round(float(p.mediabox.width)), round(float(p.mediabox.height)), 'CERTIFICADO' in t, 'João' in t, 'Formador' in t, 'Carsai Mozambique' in t, 'Certificamos que' in t)
EOF`, { encoding: 'utf8' })
  console.log(out.trim())
  const lines = out.trim().split('\n').map((l) => l.split(' '))
  check(lines.every((l) => l[1] === '1'), 'pypdf: 1 página em ambas as variantes')
  check(lines.every((l) => l[2] === '842' && l[3] === '595'), 'pypdf: paisagem 842×595')
  check(lines.every((l) => l[4] === 'True'), 'pypdf: título CERTIFICADO extraído')
  check(lines[0][5] === 'True' && lines[0][6] === 'True', 'pypdf: estudante e Formador extraídos (curso)')
  check(lines[0][7] === 'True', 'pypdf: «Carsai Mozambique» (coluna de assinatura) extraído')
  check(lines.every((l) => l[8] === 'True'), 'pypdf: frase formal «Certificamos que» extraída em ambas')
} catch (e) {
  console.log('⚠️ pypdf indisponível — validação estrutural apenas')
}


// ── v2.143 (AW): DESENHOS DO CERTIFICADO — molduras escolhíveis pelo admin ──
check(certDesignOf('esmeralda') === 'esmeralda', 'v2.143: certDesignOf valida id válido')
check(certDesignOf('xpto') === 'maputo' && certDesignOf(null) === 'maputo' && certDesignOf('aurora') === 'aurora', 'v2.146: certDesignOf cai no «maputo» por omissão (maputo é a nova omissão)')
check(CERT_DESIGNS.length === 8, 'v2.146: 8 desenhos no catálogo (5 + maputo + classico + capulana)')
const DESIGN_INPUT = {
  kind: 'course', serial, issuedStr: '06/10/2026', student: 'João Macuácua',
  course: 'Curso de Programação Web', verifyUrl: `https://carsailms.vercel.app/verify/${serial}`,
  assetBase: ASSETS, lang: 'pt',
}
const contentOf = (u) => {
  const pdf = Buffer.from(u.slice(u.indexOf(',') + 1), 'base64').toString('latin1')
  const cts = [...pdf.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
  return cts.filter((s) => s.includes(' Tj')).pop() || ''
}
const contentsD = {}
for (const d of ['esmeralda', 'noite', 'ondas', 'diagonal', 'maputo', 'classico', 'capulana']) {
  const u = await buildCertificatePdfUrl({ ...DESIGN_INPUT, design: d })
  const buf = Buffer.from(u.slice(u.indexOf(',') + 1), 'base64')
  writeFileSync(`/home/z/my-project/scripts/.test-cert-${d}.pdf`, buf)
  contentsD[d] = contentOf(u)
  check(contentsD[d].includes('(CERTIFICADO)'), `v2.143/${d}: corpo intacto (título + textos)`)
  let off = 0
  for (const seg of contentsD[d].match(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) c(?!m)/g) || []) {
    const ns = seg.slice(0, -2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < 6; i += 2) if (ns[i] < -0.5 || ns[i] > 842.4 || ns[i + 1] < -0.5 || ns[i + 1] > 595.8) off++
  }
  for (const m of contentsD[d].matchAll(/(-?[\d.]+) (-?[\d.]+) m /g)) { const x = +m[1], yy = +m[2]; if (x < -0.5 || x > 842.4 || yy < -0.5 || yy > 595.8) off++ }
  check(off === 0, `v2.143/${d}: moldura DENTRO da página (${off} pontos fora)`)
}
{ // esmeralda: faixas verdes + barra navy; SEM anel laranja arredondado
  const c = contentsD['esmeralda']
  check(c.includes('0.055 0.36 0.23 rg'), 'v2.143/esmeralda: faixa diagonal verde escura presente')
  check(c.includes(`0.118 0.227 0.373 rg 0 ${(595.28 - 10).toFixed(2)}`), 'v2.143/esmeralda: BARRA azul-marinho na base')
  check(!c.includes('0.918 0.345 0.047 RG 2.2 w'), 'v2.143/esmeralda: SEM anel laranja (moldura própria)')
}
{ // noite: papel escuro, sem marca d'água, LOGÓTIPO BRANCO (v2.147), QR sobre prancha branca
  const c = contentsD['noite']
  check(c.includes('0.047 0.043 0.039 rg 0 0 841.89 595.28 re f'), 'v2.143/noite: PAPEL ESCURO preenchido')
  check(!c.includes('/ImMark'), 'v2.143/noite: SEM marca d\u2019água jpg (papel escuro)')
  check(c.includes('cm /ImLogo Do Q'), 'v2.147/noite: LOGÓTIPO BRANCO desenhado (PNG transparente, antes saía)')
  check(c.includes('1 1 1 rg'), 'v2.143/noite: PRANCHA BRANCA atrás do QR')
  check(c.includes('0.725 0.11 0.11 rg'), 'v2.143/noite: fitas vermelhas da medalha')
}
{ // ondas: bandas azuis; logótipo PNG de volta (v2.147); só o mapa de África (MZ sai p/ a medalha)
  const c = contentsD['ondas']
  check((c.match(/0\.145 0\.388 0\.922 rg 0/g) || []).length === 2, 'v2.143/ondas: ondas azuis topo+base (×2)')
  check(c.includes('cm /ImLogo Do Q'), 'v2.147/ondas: logótipo PNG transparente regressa ao cabeçalho')
  check((c.match(/0\.92 0\.945 0\.985 rg/g) || []).length === 1, 'v2.143/ondas: SÓ 1 mapa (África — MZ sai para a medalha de louros)')
}
{ // diagonal: blocos geométricos + emblema serrado; SEM selo redondo nem mapa de África
  const c = contentsD['diagonal']
  check(c.includes('0.118 0.157 0.353 rg'), 'v2.143/diagonal: bloco navy presente')
  check(!c.includes('794.85 471.28 m'), 'v2.143/diagonal: SEM selo redondo (emblema serrado ocupa o lugar)')
  check((c.match(/0\.93 0\.945 0\.985 rg/g) || []).length === 1, 'v2.143/diagonal: SÓ o mapa MZ (África sai — blocos na margem)')
}
{ // v2.146/maputo: editorial terracota/petróleo (contribuição própria); omissão do catálogo
  const c = contentsD['maputo']
  check(c.includes('0.82 0.235 0.235 rg'), 'v2.146/maputo: faixa terracota à esquerda')
  check(c.includes('0.090 0.173 0.220 rg'), 'v2.146/maputo: barra petróleo na base + bloco no canto')
  check(c.includes('0.98 0.55 0.42 rg'), 'v2.146/maputo: filete coral à esquerda')
  check(certDesignOf('xpto') === 'maputo' && certDesignOf(null) === 'maputo', 'v2.146/maputo: omissão do catálogo (maputo)')
  check((c.match(/0\.96 0\.88 0\.83 rg/g) || []).length >= 2, 'v2.146/maputo: mapas com tinta própria areia')
  // v2.147 (BH): a linha interior coral FECHOU — o traço antigo (só topo+direita)
  // «acabava a meio» no canto inferior direito (reclamação do produto)
  check(c.includes('0.98 0.55 0.42 RG 0.8 w 24 571.28 m 817.89 571.28 l 817.89 24 l 24 24 l 24 571.28 S'),
    'v2.147/maputo: linha interior coral FECHADA nas 4 margens (antes acabava a meio)')
}
{ // v2.147 (BH): QR compacto no canto inferior ESQUERDO, sem esmagar a fórmula de encerramento
  // o QR desenha-se por rectângulos «re f» — com 52 pt continuam muitos
  check((content.match(/re f/g) || []).length > 60, 'v2.147/aurora: QR vectorial presente')
  // legenda do QR alinhada à margem (baseline y-top 441 → PDF 154.28)
  check(content.includes('154.28 Tm'), 'v2.147/aurora: legenda do QR na nova posição (baixo-esq.)')
}
{ // v2.146/classico: dupla moldura navy+dourada, losangos nos cantos; corpo intacto, DOIS mapas
  const c = contentsD['classico']
  check(c.includes('0.078 0.125 0.290 RG 2.4 w'), 'v2.146/classico: contorno navy 2.4 pt')
  check(c.includes('0.788 0.588 0.180 RG 0.8 w'), 'v2.146/classico: filete dourado 0.8 pt')
  check(c.includes('0.078 0.125 0.290 rg'), 'v2.146/classico: losangos navy nos cantos')
  check(!c.includes('0.918 0.345 0.047 RG 2.2 w'), 'v2.146/classico: SEM anel laranja (moldura própria)')
  check((c.match(/0\.945 0\.940 0\.920 rg/g) || []).length === 2, 'v2.146/classico: DOIS mapas com tinta própria')
}
{ // v2.146/capulana: bandas de triângulos topo+base + filete dourado; DOIS mapas
  const c = contentsD['capulana']
  check(c.includes('0.722 0.310 0.157 rg'), 'v2.146/capulana: triângulos terracota')
  check(c.includes('0.290 0.157 0.098 rg'), 'v2.146/capulana: triângulos castanhos')
  check(c.includes('0.988 0.949 0.898 rg 0 0 841.89 42 re f'), 'v2.146/capulana: banda creme da base (42 pt)')
  check(c.includes('0.788 0.588 0.180 RG 1.2 w'), 'v2.146/capulana: filete dourado das bandas')
  check((c.match(/0\.97 0\.93 0\.88 rg/g) || []).length === 2, 'v2.146/capulana: DOIS mapas com tinta própria')
}

console.log(fails === 0 ? '\n🎉 TODOS OS CHECKS PASSARAM' : `\n💥 ${fails} check(s) falharam`)
process.exit(fails === 0 ? 0 : 1)
