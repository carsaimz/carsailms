// Teste do gerador de PDF da factura (v2.98.0) — importa o TS directamente
// (node 24 faz type-stripping nativo) e valida com pypdf no python.
import { writeFileSync } from 'node:fs'
import { buildInvoicePdfUrl } from '../src/lib/invoice-pdf.ts'

const url = buildInvoicePdfUrl({
  orgName: 'Carsai LMS', orgNif: '4001234567', orgAddress: 'Av. Julius Nyerere, 780\nMaputo, Moçambique', footerNote: 'Obrigado pela confiança!\nFactura processada electronicamente.',
  number: 'FT 2026/000123', dateStr: '06/10/2026', currency: 'MZN',
  buyerName: 'João Macuácua', buyerEmail: 'joao@example.com',
  itemTitle: 'Curso de Programação Web — acesso vitalício (acentos: é á ç ã)', amountStr: '12 500,00 MZN',
  subtotalStr: '10 869,57 MZN', taxLabel: 'IVA (16%)', taxAmountStr: '1 630,43 MZN',
  method: 'M-Pesa', reference: 'MP241006.1234.A56789',
})

if (!url.startsWith('data:application/pdf;base64,')) { console.error('❌ URL inválido'); process.exit(1) }
const b64 = url.slice(url.indexOf(',') + 1)
const buf = Buffer.from(b64, 'base64')
const out = '/home/z/my-project/scripts/.test-inv.pdf'
writeFileSync(out, buf)
console.log(`✅ PDF gerado: ${buf.length} bytes → ${out}`)
