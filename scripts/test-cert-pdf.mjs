// Teste do gerador de PDF do CERTIFICADO (v2.103.0) — importa o TS directamente
// (node 24 type-stripping). Valida: paisagem, fonte manuscrita EMBUTIDA
// (/FontFile2), marca d'água + LOGO acima do nome, ORNAMENTOS de canto
// (listras/losango/setas — v2.103), SELO minúsculo no canto superior direito,
// QR vectorial, NENHUM URL do site, SECÇÃO DE ASSINATURAS com 3 colunas
// (Formador > Carsai Mozambique > Carsai LMS — v2.103), FRASE CONTÍNUA
// («Certifica-se de que [Nome] concluiu com sucesso o curso [Curso]» — v2.102),
// RÓTULOS TRADUZIDOS (lang: 'en') e pypdf.
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildCertificatePdfUrl, certMotifFor } from '../src/lib/certificate-pdf.ts'

// node fetch não lê file:// — shim para os assets locais (logo/marca d'água/fonte)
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
// v2.104: mapeamento do ÍCONE DINÂMICO por categoria (unidade)
check(certMotifFor('Programação', 'course') === 'code', 'motivo: Programação → código (</>)')
check(certMotifFor('Marketing Digital', 'course') === 'megaphone', 'motivo: Marketing → megafone')
check(certMotifFor('Negócios', 'course') === 'briefcase', 'motivo: Negócios → maleta')
check(certMotifFor('Design', 'course') === 'palette', 'motivo: Design → paleta')
check(certMotifFor('Informática', 'course') === 'code', 'motivo: Informática → código (informática também casa code)')
check(certMotifFor('Excel para Empresas', 'course') === 'sheet', 'motivo: Excel → planilha (v2.116: sub-categoria ganha ao monitor)')
check(certMotifFor('Trilha XYZ', 'path') === 'route', 'motivo: TRILHA → rota (sempre)')
check(certMotifFor(null, 'course') === 'laurel', 'motivo: sem categoria → louros')
// v2.116: SUB-CATEGORIA — o TÍTULO do curso afina o motivo
check(certMotifFor('Informática', 'course', 'Excel do Zero ao Avançado') === 'sheet', 'v2.116: Informática + «Excel…» → planilha')
check(certMotifFor('Marketing Digital', 'course', 'Fotografia com telemóvel') === 'camera', 'v2.116: Marketing + «Fotografia…» → câmera')
check(certMotifFor('Tecnologias', 'course', 'Criação de Websites com HTML e CSS') === 'globe', 'v2.116: + «Websites/HTML» → globo')
check(certMotifFor('Programação', 'course', 'IA com ChatGPT para todos') === 'bot', 'v2.116: + «IA/ChatGPT» → robô')
check(certMotifFor('Negócios', 'course', 'Finanças pessoais e orçamento') === 'money', 'v2.116: + «Finanças» → nota')
check(certMotifFor('Educação', 'course', 'Word para professores') === 'doc', 'v2.116: + «Word» → documento')
check(certMotifFor('Marketing Digital', 'course', 'Podcast do zero') === 'mic', 'v2.116: + «Podcast» → microfone')
check(certMotifFor('Marketing Digital', 'course', 'Curso de Vídeo') === 'video', 'v2.116: + «Vídeo» → play')
check(certMotifFor('Marketing Digital', 'course') === 'megaphone', 'v2.116: SEM sinal de sub-categoria mantém o motivo largo')
check(certMotifFor('Culinária', 'course', 'Guia de bolos') === 'laurel', 'v2.116: sem correspondência → louros')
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
})
check(url1.startsWith('data:application/pdf;base64,'), 'URL de PDF válido')
const buf1 = Buffer.from(url1.slice(url1.indexOf(',') + 1), 'base64')
writeFileSync('/home/z/my-project/scripts/.test-cert.pdf', buf1)
console.log(`✅ PDF gerado: ${buf1.length} bytes → scripts/.test-cert.pdf`)
const pdf1 = buf1.toString('latin1')

// estrutura
check(pdf1.includes('/FontFile2'), 'fonte manuscrita EMBUTIDA (/FontFile2 — Dancing Script)')
check(!pdf1.includes('/ImMark'), 'v2.126: marca d\u2019água P&B do logo EXTINTA (lugar do mapa de Moçambique)')
check(pdf1.includes('/ImLogo'), 'logo do cabeçalho presente (ImLogo)')
check(!pdf1.includes('/ImBand'), 'banda larga antiga EXTINTA (ImBand removido na v2.101)')
check(!pdf1.includes('/ImStamp'), 'v2.126: carimbos PNG/sharp EXTINTOS (agora vectoriais — eram invisíveis no serverless)')
check(pdf1.includes('/ExtGState << /GSs << /Type /ExtGState /ca 0.78'), 'v2.126: transparência real da tinta do carimbo (/GSs ca 0.78)')
check(!pdf1.includes('carsailms.vercel.app/verify'), 'NENHUM URL de autenticação no papel (só o QR)')
check(/MediaBox \[0 0 841\.89 595\.28\]/.test(pdf1), 'A4 PAISAGEM (841.89 × 595.28)')
// QR vectorial: muitos rectângulos 're f' no stream de conteúdo
const streams = [...pdf1.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const content = streams.filter((s) => s.includes(' Tj')).pop() || ''
const rects = (content.match(/re f/g) || []).length
check(rects > 60, `QR desenhado a rectângulos vectoriais (${rects} re f > 60)`)
// v2.126: MAPA DE MOÇAMBIQUE no fundo + ÍCONES DA CATEGORIA nas laterais
check(content.includes('0.982 0.952 0.908 rg'), 'v2.126: MAPA DE MOÇAMBIQUE preenchido no fundo (creme ~7% tinta)')
check(content.includes('0.951 0.843 0.722 RG 1.2 w 1 J 1 j'), 'v2.126: contorno do mapa de Moçambique (traço BG_ICON)')
check(content.includes('0.788 0.588 0.180 rg'), 'v2.126: estrela DOURADA de Maputo no mapa')
check((content.match(/0\.951 0\.843 0\.722 RG 1\.1 w/g) || []).length >= 4, 'v2.126: medalhões da categoria nas laterais (4 × círculo exterior)')
// v2.126: CARIMBOS VECTORIAIS — texto em ARCO + anéis + transparência
const countStamps = (content.match(/\/GSs gs/g) || []).length
check(countStamps === 2, `v2.126: DOIS carimbos vectoriais (mz + lms — ${countStamps}/2)`)
check((content.match(/\(V\) Tj/g) || []).length === 1, 'v2.126: carimbo LMS com «VERIFICADO» em arco inferior')
check((content.match(/\(O\) Tj/g) || []).length === 4, 'v2.126: arcos dos carimbos presentes (MOZAMBIQUE 1 + CERTIFICADO OFICIAL 2 + VERIFICADO 1 = 4× O)')
check((content.match(/0\.722 0\.129 0\.180 (RG|rg)/g) || []).length >= 16, `v2.126: tinta VERMELHA dos carimbos (${(content.match(/0\.722 0\.129 0\.180 (RG|rg)/g) || []).length} traços ≥ 16: anéis, estrelas, arte central, arcos)`)
check(/q 0\.99255 -0\.12187 0\.12187 0\.99255|q 0\.99452 0\.10453 -0\.10453 0\.99452/.test(content), 'v2.126: carimbos INCLINADOS (cm de rotação −7°/+6°)')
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
check(/295\.28 540 34 re f/.test(content), 'caixa do curso desceu para a posição v2.102 (y=295.28)')
// v2.104: fórmula de encerramento formal (topo 350 → y=245.28)
check(/245\.28 Tm \(E, para constar aos devidos fins/.test(content), 'v2.104: fórmula de encerramento formal (y=245.28)')
// v2.104: FUNDO RICO — pontos + medalhões dinâmicos + v2.125 ARTE CAPULANA
check((content.match(/0\.953 0\.922 0\.882 rg/g) || []).length >= 150, `v2.104: grelha de pontos do fundo (${(content.match(/0\.953 0\.922 0\.882 rg/g) || []).length} pontos ≥ 150)`)
check(content.includes('297.00 197.28 m'), 'v2.104: medalhão ESQUERDO do ícone (cx=270, y=398)')
check(content.includes('598.89 197.28 m'), 'v2.104: medalhão DIREITO do ícone (cx=W−270)')
check((content.match(/0\.945 0\.643 0\.373 (RG|rg)/g) || []).length >= 10, 'v2.104/2.125: ícone vectorial da categoria (tom laranja-suave) presente (2×)')
// v2.125: ARTE CAPULANA — bandas de peixes/flores PREENCHIDOS, sol-nascente,
// colunas de losangos e insignia dos medalhões (fim dos traços finos)
check((content.match(/0\.678 0\.196 0\.118 rg/g) || []).length >= 6, `v2.125: peixes TERRACOTA na banda capulana (${(content.match(/0\.678 0\.196 0\.118 rg/g) || []).length} ≥ 6)`)
check((content.match(/0\.918 0\.345 0\.047 rg/g) || []).length >= 40, `v2.125: raios do SOL-NASCENTE + motivos laranja preenchidos (${(content.match(/0\.918 0\.345 0\.047 rg/g) || []).length} ≥ 40)`)
check((content.match(/0\.996 0\.984 0\.957 rg/g) || []).length >= 20, `v2.125: olhos/corações CREME nos desenhos (${(content.match(/0\.996 0\.984 0\.957 rg/g) || []).length} ≥ 20)`)
check(content.includes('300.00 197.28 m'), 'v2.125: INSIGNIA creme dos medalhões (disco r=30 em cx=270 — início do circlePath do pdf-core)')
check(content.includes('0.788 0.588 0.180 RG 1 w 34 34 773.89 527.28 re S'), 'v2.125: linha-limite dourada da banda capulana')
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
// v2.105: rabiscos espalhados (posições v2.125 — afastados das flores da coluna)
check(content.includes('80.00 410.28 m') && content.includes('761.89 410.28 m'), 'v2.105: estrelinhas espelhadas em cima (topo 190)')
check(content.includes('80.00 168.28 m') && content.includes('761.89 168.28 m'), 'v2.105: estrelinhas espelhadas em baixo (topo 432)')
check(content.includes('96.00 391.68 m') && content.includes('745.89 391.68 m'), 'v2.105: losangos espelhados (topo 206)')
check(content.includes('140.00 546.28 m') && content.includes('701.89 546.28 m'), 'v2.105: losangos do topo junto à moldura (topo 52)')
check(content.includes('116.00 146.68 m'), 'v2.105: estrelinha pequena junto às assinaturas (topo 452)')
check(content.includes('(Formador)'), 'assinatura do FORMADOR (legenda)')
// v2.103: SECÇÃO DE ASSINATURAS — 3 colunas na ordem do dono
check(content.includes('(Diretor Geral · Carsai Mozambique)'), 'v2.103: coluna Carsai Mozambique (CEO como Diretor Geral)')
check(content.includes('(Diretor Geral · Carsai LMS)'), 'v2.103: coluna Carsai LMS (fallback do CEO)')
check((content.match(/\(Carimo S\. Mpinda\)/g) || []).length === 2, 'v2.103: CEO assina as DUAS colunas de direcão (2×)')
check(content.includes('0.945 0.643 0.373 RG 0.8 w 88 ' + (595.28 - 470).toFixed(2)), 'v2.103: divisor da secção de assinaturas (y=125.28)')
check((content.match(/ h f/g) || []).length >= 20, 'v2.125: formas preenchidas da capulana (peixes/flores/losangos/sol)')
check((content.match(/0\.788 0\.588 0\.180 rg/g) || []).length >= 8, 'v2.125: losangos/flores DOURADOS preenchidos nas colunas e bandas')
// v2.103: SELO minúsculo no canto superior direito (era 258/H-405 r33)
check(!content.includes('292.98 190.28 m'), 'v2.103: SELO antigo da banda EXTINTO')
check(content.includes('794.85 471.28 m'), 'v2.103: SELO minúsculo no canto superior direito (r=16)')
check(content.includes('(Carimo S. Mpinda)'), 'fallback da direção: CEO «Carimo S. Mpinda»')
check(content.includes('Diretor Geral'), 'cargo do fallback: «Diretor Geral»')
check(content.includes('Carga horária: 12h'), 'carga horária presente')
check(content.includes('Nota final: 85,5%'), 'nota final presente (com vírgula PT)')
// v2.101: logo ACIMA do nome (logo cm y=507.28 > baseline do nome 489.28)
check(/507\.28 cm \/ImLogo/.test(content), 'logo desenhado no topo (y=507.28)')
check(/489\.28 Tm \(CARSAI LMS\)/.test(content), 'nome da plataforma ABAIXO do logo (y=489.28)')

// ── v2.116: PDF com SUB-CATEGORIA (planilha no fundo) ──
const urlSub = await buildCertificatePdfUrl({
  kind: 'course',
  serial: `${serial}-B`,
  issuedStr: '13/10/2026',
  student: 'Ana Machava',
  course: 'Excel do Zero ao Avançado',
  category: 'Informática',
  instructor: 'Formador Exemplar Silva',
  signatoryName: 'Direcão LMS',
  signatoryRole: 'Diretora Pedagógica',
  verifyUrl: `https://carsailms.vercel.app/verify/${encodeURIComponent(serial)}-B`,
  assetBase: ASSETS,
  lang: 'pt',
})
check(urlSub.startsWith('data:application/pdf;base64,'), 'v2.116: segundo PDF válido (Informática + Excel → planilha)')
const pdfSub = Buffer.from(urlSub.slice(urlSub.indexOf(',') + 1), 'base64').toString('latin1')
const contentSub = ([...pdfSub.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1]).filter((s) => s.includes(' Tj')).pop()) || ''
// grelha 3×3 da planilha: rect do motivo em cx=270 (X(-13)=257, Y(-9)=188.28)
check(contentSub.includes('257.00 188.28 26 18 re S'), 'v2.116: medalhão planilha (grelha 26×18) no lugar do ícone (cx=270)')
check(contentSub.includes('(Excel do Zero ao Avançado)'), 'v2.116: título do curso na caixa')
check(!contentSub.includes('carsailms.vercel.app/verify'), 'v2.116: segundo PDF também sem URL no papel')
check(!/rg 20 /.test(content), 'sem rect da banda antiga (x=20 largura W-40)')
check(content.includes('540 34 re f'), 'curso em caixa destacada (540×34)')
// v2.126: rodapé das duas pontas REMOVIDO (dono: «tire as palavras do footer
// dos dois cantos») — sem «documento oficial» nem «CarsaiDev» no papel
check(!content.includes('documento oficial'), 'v2.126: palavra do rodapé esquerdo EXTINTA (documento oficial)')
check(!content.includes('CarsaiDev'), 'v2.126: palavra do rodapé direito EXTINTA (CarsaiDev)')
check(!content.includes('41.28 Tm (Carsai LMS'), 'v2.126: linha de rodapé extinta (a banda capulana fica sozinha)')
// v2.101: SELO vectorial — roseta serrilhada (96 segmentos 'l') + visto (1 J 1 j)
check(content.includes('1 J 1 j'), 'SELO: visto central de traço redondo (1 J 1 j)')
const sealSegs = (content.match(/\d+\.\d+ \d+\.\d+ l /g) || []).length
check(sealSegs >= 96, `SELO: roseta serrilhada (${sealSegs} segmentos ≥ 96)`)
check(content.includes('0.992 0.957 0.906 rg'), 'SELO: preenchimento claro presente')

// v2.101: variante TRADUZIDA (lang: 'en') — rótulos em INGLÊS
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
// v2.102/2.104: frase contínua traduzida + registo formal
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
// v2.104: TRILHA → motivo ROTA (curva + paragens + bandeira)
check(content2.includes('255.00 189.28 m'), 'v2.104: motivo ROTA nos medalhões (trilha)')

// v2.104: variante com CATEGORIA — «Programação» → motivo CÓDIGO (< / >)
const urlCat = await buildCertificatePdfUrl({
  kind: 'course',
  serial: 'CARSC-2026-000124',
  issuedStr: '06/10/2026',
  student: 'João Macuácua',
  course: 'Curso de Programação Web',
  category: 'Programação',
  verifyUrl: 'https://carsailms.vercel.app/verify/x2',
  assetBase: ASSETS,
  lang: 'pt',
})
const bufCat = Buffer.from(urlCat.slice(urlCat.indexOf(',') + 1), 'base64')
const pdfCat = bufCat.toString('latin1')
const streamsCat = [...pdfCat.matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const contentCat = streamsCat.filter((s) => s.includes(' Tj')).pop() || ''
check((contentCat.match(/0\.945 0\.643 0\.373 RG 1\.2 w (259\.00|560\.89)/g) || []).length === 2, 'v2.104/2.125: motivo CÓDIGO (< / >) nos 2 medalhões (categoria «Programação» — esq. 259.00/dir. 560.89)')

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

console.log(fails === 0 ? '\n🎉 TODOS OS CHECKS PASSARAM' : `\n💥 ${fails} check(s) falharam`)
process.exit(fails === 0 ? 0 : 1)
