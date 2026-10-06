// Teste do gerador de PDF da factura (v2.99.0) — importa o TS directamente
// (node 24 faz type-stripping nativo), valida estrutura com pypdf e AGORA
// também as INVARIANTES DE LAYOUT (o dono viu data/DETALHES/PAGO empilhados).
import { writeFileSync } from 'node:fs'
import { buildInvoicePdfUrl } from '../src/lib/invoice-pdf.ts'

const A4H = 841.89
/** extrai [x, y(do topo), texto] do stream (Tm é medido do fundo → converte) */
function opsOf(url) {
  const b64 = url.slice(url.indexOf(',') + 1)
  const pdf = Buffer.from(b64, 'base64').toString('latin1')
  const m = pdf.match(/stream\n([\s\S]*?)\nendstream/)
  const out = []
  const re = /1 0 0 1 ([\d.]+) ([\d.]+) Tm \(([^)]*)\) Tj/g
  let mm
  while ((mm = re.exec(m[1]))) out.push({ x: +mm[1], top: A4H - +mm[2], text: mm[3] })
  return out
}
const find = (ops, prefix) => ops.find((o) => o.text.startsWith(prefix))

let fails = 0
const check = (cond, msg) => { console.log(cond ? `✅ ${msg}` : `❌ ${msg}`); if (!cond) fails++ }

const base = {
  orgName: 'Carsai LMS', orgNif: '4001234567', orgAddress: 'Av. Julius Nyerere, 780\nMaputo, Moçambique', footerNote: 'Obrigado pela confiança!\nFactura processada electronicamente.',
  number: 'FT 2026/000123', dateStr: '06/10/2026', currency: 'MZN',
  buyerName: 'João Macuácua', buyerEmail: 'joao@example.com',
  itemTitle: 'Curso de Programação Web — acesso vitalício (acentos: é á ç ã)', amountStr: '12 500,00 MZN',
  subtotalStr: '10 869,57 MZN', taxLabel: 'IVA (16%)', taxAmountStr: '1 630,43 MZN',
  method: 'M-Pesa', reference: 'MP241006.1234.A56789',
}

// ── variante 1: COM tipo (Certificado) ──
const url1 = buildInvoicePdfUrl({ ...base, typeLabel: 'Certificado' })
if (!url1.startsWith('data:application/pdf;base64,')) { console.error('❌ URL inválido'); process.exit(1) }
const buf1 = Buffer.from(url1.slice(url1.indexOf(',') + 1), 'base64')
writeFileSync('/home/z/my-project/scripts/.test-inv.pdf', buf1)
console.log(`✅ PDF gerado: ${buf1.length} bytes → scripts/.test-inv.pdf`)

const ops = opsOf(url1)
const date = find(ops, '06/10/2026')
const pago = find(ops, 'P A G O')
const detalhes = find(ops, 'DETALHES')
const tipo = find(ops, 'Tipo: Certificado')
const metodo = find(ops, 'Metodo:')
const ref = find(ops, 'Referencia:')
const cliente = find(ops, 'CLIENTE')

// coluna direita FIXA: data(99) < PAGO(116) < regra < DETALHES(banda)
check(!!date && !!pago && !!detalhes, 'DATA, PAGO e DETALHES presentes')
const gapDataPago = date && pago ? (pago.top - date.top).toFixed(1) : '?'
check(date && pago && pago.top - date.top >= 12, `DATA->PAGO afastados (${gapDataPago} pt >= 12)`)
const gapPagoDet = pago && detalhes ? (detalhes.top - pago.top).toFixed(1) : '?'
check(pago && detalhes && detalhes.top - pago.top >= 20, `PAGO→DETALHES afastados (${gapPagoDet} pt >= 20) — fim do empilhamento`)
check(!!tipo, 'linha «Tipo: Certificado» presente (v2.99)')
check(tipo && metodo && metodo.top - tipo.top >= 10, 'Tipo→Metodo espaçados')
check(metodo && ref && ref.top - metodo.top >= 10, 'Metodo→Referencia espaçados')
check(cliente && detalhes && Math.abs(cliente.top - detalhes.top) < 0.5, 'CLIENTE e DETALHES na mesma linha')
check(detalhes && metodo && metodo.top > detalhes.top + 10, 'DETALHES acima do Metodo (coluna direita coerente)')

// ── variante 2: SEM tipo (compatibilidade) e SEM IVA ──
const url2 = buildInvoicePdfUrl({ ...base, typeLabel: null, subtotalStr: null, taxLabel: null, taxAmountStr: null })
const ops2 = opsOf(url2)
const pago2 = find(ops2, 'P A G O')
const det2 = find(ops2, 'DETALHES')
const met2 = find(ops2, 'Metodo:')
check(pago2 && det2 && det2.top - pago2.top >= 20, 'sem tipo: PAGO→DETALHES continuam afastados')
check(det2 && met2 && met2.top > det2.top + 10, 'sem tipo: DETALHES acima do Metodo')

// pypdf (se disponível): 1 página + acentos + Tipo
writeFileSync('/home/z/my-project/scripts/.test-inv2.pdf', Buffer.from(url2.slice(url2.indexOf(',') + 1), 'base64'))
try {
  const { execSync } = await import('node:child_process')
  const out = execSync(`python3 - <<'EOF'
from pypdf import PdfReader
for f in ['/home/z/my-project/scripts/.test-inv.pdf', '/home/z/my-project/scripts/.test-inv2.pdf']:
    r = PdfReader(f)
    t = r.pages[0].extract_text() or ''
    print(f, len(r.pages), 'Certificado' in t, 'João' in t, 'IVA' in t)
EOF`, { encoding: 'utf8' })
  console.log(out.trim())
  const lines = out.trim().split('\n').map((l) => l.split(' '))
  check(lines.every((l) => l[1] === '1'), 'pypdf: ambas as variantes com 1 página')
  check(lines[0][3] === 'True' && lines[1][3] === 'True', 'pypdf: acentos PT extraídos nas 2 variantes')
  check(lines[0][2] === 'True', 'pypdf: variante com tipo contém «Certificado»')
} catch (e) {
  console.log('⚠️ pypdf indisponível — validação estrutural apenas')
}

console.log(fails === 0 ? '\n🎉 TODOS OS CHECKS PASSARAM' : `\n💥 ${fails} check(s) falharam`)
process.exit(fails === 0 ? 0 : 1)
