// Teste do gerador de PDF do HISTÓRICO ESCOLAR (v2.144.0 AZ) — importa o TS
// directamente (node 24 type-stripping). Valida: A4 RETRATO, PAGINAÇÃO
// (cabeçalho da tabela repetido, /Count, «Página X/Y»), RÓTULOS traduzidos
// (lang en/pt), NOTA formatada «16,5/20», zebra + RESUMO + contagens,
// MARCA D'ÁGUA + logo, QR do perfil (só no QR — URL nunca em texto claro),
// NENHUM ponto fora da página (invariante anti-transbordo, retrato) e
// docNote no rodapé.
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildTranscriptPdfUrl } from '../src/lib/transcript-pdf.ts'
import { badgeNumber } from '../src/lib/idbadge.ts'

const realFetch = globalThis.fetch
globalThis.fetch = async (input, init) => {
  const u = String(input instanceof Request ? input.url : input)
  if (u.startsWith('file://')) {
    const b = readFileSync(fileURLToPath(u))
    return new Response(b)
  }
  return realFetch(input, init)
}

let fails = 0
let n = 0
function check(ok, label) {
  n++
  if (!ok) { fails++; console.error(`  ✗ ${label}`) } else console.log(`  ✓ ${label}`)
}

const ASSETS = 'file:///home/z/my-project/public'

const ROWS_SMALL = [
  { title: 'Introdução à Programação Web', completed: true, grade: 16.47, certSerial: 'CARSC-AB12-3456', issuedStr: '12/01/2026' },
  { title: 'Excel para o Escritório — do zero ao avançado com muitos exemplos práticos', completed: true, grade: 19.95, certSerial: 'CARSC-CD78-9012', issuedStr: '02/03/2026' },
  { title: 'Marketing Digital para Pequenas Empresas em Moçambique', completed: false, grade: null, certSerial: null, issuedStr: null },
]

const decode = (u) => Buffer.from(u.slice(u.indexOf(',') + 1), 'base64')
const streamsOf = (buf) => [...buf.toString('latin1').matchAll(/stream\n([\s\S]*?)\nendstream/g)].map((m) => m[1])
const contentOf = (buf) => streamsOf(buf).filter((s) => s.includes(' Tj')).join('\n')

// ── 1. documento básico (1 página, pt) ──────────────────────────────────
console.log('\n— Básico (1 página, pt) —')
const base = {
  student: 'Ana Paula Macuácua', email: 'ana.paula@exemplo.co.mz',
  memberSinceStr: '05/11/2025', memberNo: badgeNumber('a1b2c3d4e5'),
  rows: ROWS_SMALL,
  profileUrl: 'https://carsailms.vercel.app/u/ana.paula',
  issuedStr: '28/10/2026', docNo: 'HIST-A1B2-2610', lang: 'pt',
  assetBase: ASSETS,
}
const u1 = await buildTranscriptPdfUrl(base)
const b1 = decode(u1)
writeFileSync('/home/z/my-project/scripts/.test-transcript-1.pdf', b1)
const raw1 = b1.toString('latin1')
check(raw1.startsWith('%PDF-1.4'), 'v2.144: cabeçalho PDF 1.4')
check((raw1.match(/\/Type \/Page[^s]/g) || []).length === 1, 'v2.144: 1 página (3 linhas)')
check((raw1.match(/\/Count 1/g) || []).length === 1, 'v2.144: /Count 1')
const c1 = contentOf(b1)
check(c1.includes('H I S T O R I C O') && c1.includes('E S C O L A R'), 'v2.144: título HISTORICO ESCOLAR (espalhado)')
check(c1.includes('Ana Paula Macuácua'), 'v2.144: nome do membro')
check(c1.includes('16,5/20'), 'v2.144: nota formatada «16,5/20»')
check(c1.includes('19,9/20') || c1.includes('20,0/20'), 'v2.144: nota máxima arredondada')
check(c1.includes('CARSC-AB12-3456'), 'v2.144: serial do certificado')
check(c1.includes('Concluido') && c1.includes('Em curso'), 'v2.144: estados concluído/em curso')
check(c1.includes('RESUMO'), 'v2.144: bloco RESUMO')
check(c1.includes('/ImMark'), 'v2.144: marca d\u2019água presente')
check(!c1.includes('carsailms.vercel.app/u/ana'), 'v2.144: URL do perfil SÓ dentro do QR (nunca texto)')
check(c1.includes('Documento gerado automaticamente'), 'v2.144: nota do rodapé')

// transbordo — TODOS os pontos dentro da página A4 RETRATO (595.28×841.89)
{
  let off = 0
  for (const seg of c1.match(/(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+) c(?!m)/g) || []) {
    const ns = seg.slice(0, -2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < 6; i += 2) if (ns[i] < -0.5 || ns[i] > 595.8 || ns[i + 1] < -0.5 || ns[i + 1] > 842.4) off++
  }
  for (const m of c1.matchAll(/(-?[\d.]+) (-?[\d.]+) m /g)) { const x = +m[1], yy = +m[2]; if (x < -0.5 || x > 595.8 || yy < -0.5 || yy > 842.4) off++ }
  check(off === 0, `v2.144: geometria DENTRO da página (${off} pontos fora)`)
}

// ── 2. tradução (en) ─────────────────────────────────────────────────────
console.log('\n— Rótulos em inglês —')
const u2 = await buildTranscriptPdfUrl({ ...base, lang: 'en' })
const c2 = contentOf(decode(u2))
check(c2.includes('ACADEMIC TRANSCRIPT') || c2.includes('A C A D E M I C'), 'v2.144/en: título traduzido')
check(c2.includes('Completed') && c2.includes('In progress'), 'v2.144/en: estados traduzidos')
check(c2.includes('SUMMARY'), 'v2.144/en: resumo traduzido')

// ── 3. paginação (40 linhas → 2 páginas) ────────────────────────────────
console.log('\n— Paginação —')
const many = Array.from({ length: 40 }, (_, i) => ({
  title: `Curso de teste número ${i + 1} — módulo avançado`, completed: i % 2 === 0,
  grade: i % 2 === 0 ? 10 + (i % 10) : null, certSerial: i % 2 === 0 ? `CARSC-T${String(i).padStart(2, '0')}-0000` : null,
  issuedStr: i % 2 === 0 ? '01/06/2026' : null,
}))
const u3 = await buildTranscriptPdfUrl({ ...base, rows: many })
const b3 = decode(u3)
writeFileSync('/home/z/my-project/scripts/.test-transcript-2.pdf', b3)
const raw3 = b3.toString('latin1')
check((raw3.match(/\/Type \/Page[^s]/g) || []).length === 2, 'v2.144: 40 linhas → 2 páginas')
check((raw3.match(/\/Count 2/g) || []).length === 1, 'v2.144: /Count 2')
const all3 = streamsOf(b3).filter((s) => s.includes(' Tj'))
check(all3.length === 2, 'v2.144: 2 streams de conteúdo com texto')
check(all3[1].includes('continuacao'), 'v2.144: cabeçalho de continuação na 2.ª página')
check(all3[1].includes('CURSO') && all3[1].includes('ESTADO'), 'v2.144: cabeçalho da tabela REPETIDO na 2.ª página')
check(all3.join('\n').includes('Pagina 1/2') && all3.join('\n').includes('Pagina 2/2'), 'v2.144: «Página X/Y» no rodapé')

// 60 linhas → 3 páginas (22 + 28 + 10)
const many60 = Array.from({ length: 60 }, (_, i) => ({
  title: `Disciplina ${i + 1}`, completed: true, grade: 14, certSerial: `CARSC-X${String(i).padStart(3, '0')}-0000`, issuedStr: '01/06/2026',
}))
const raw4 = decode(await buildTranscriptPdfUrl({ ...base, rows: many60 })).toString('latin1')
check((raw4.match(/\/Type \/Page[^s]/g) || []).length === 3, 'v2.144: 60 linhas → 3 páginas (22+28+10)')

// ── 4. sem inscrições ────────────────────────────────────────────────────
console.log('\n— Estado vazio —')
const c5 = contentOf(decode(await buildTranscriptPdfUrl({ ...base, rows: [] })))
check(c5.includes('Sem inscricoes registadas'), 'v2.144: mensagem de estado vazio')
check(c5.includes('RESUMO'), 'v2.144: resumo presente mesmo vazio (0/0/0)')

// ── 5. número de membro compartilhado com os crachás ────────────────────
console.log('\n— Número de membro —')
check(badgeNumber('a1b2c3d4e5') === 'MZ-A1B-2C3D', 'v2.144: badgeNumber estável (MZ-XXX-XXXX)')

console.log(fails === 0 ? `\n🎉 TODOS OS ${n} CHECKS PASSARAM` : `\n💥 ${fails}/${n} check(s) falharam`)
process.exit(fails === 0 ? 0 : 1)
