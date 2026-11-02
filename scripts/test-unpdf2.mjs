// v2.162: prova rápida de que a extracção de texto (unpdf 2.0.1, major bump do
// dependabot) continua a funcionar com a API usada em src/lib/file-text.ts.
// Corre com: node scripts/test-unpdf2.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'carsai-unpdf-'))
try {
  // file-text.ts usa exactamente estas duas chamadas — provadas aqui com o unpdf real
  const { extractText, getDocumentProxy } = await import('unpdf')

  // PDF mínimo com texto embutido (gerado à mão, sem dependências)
  const stream = `BT /F1 14 Tf 50 700 Td (Unpdf two point zero extraction probe) Tj ET`
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ]
  let pdf = '%PDF-1.4\n'
  const offs = []
  for (const o of objs) { offs.push(pdf.length); pdf += o }
  const xref = pdf.length
  pdf += `xref\n0 6\n0000000000 65535 f \n`
  for (const off of offs) pdf += String(off).padStart(10, '0') + ' 00000 n \n'
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const b64 = Buffer.from(pdf, 'latin1').toString('base64')
  const buf = Buffer.from(b64, 'base64')
  const pdfProxy = await getDocumentProxy(new Uint8Array(buf))
  const { text } = await extractText(pdfProxy, { mergePages: true })
  const stripped = String(text || '').replace(/\s+\n/g, '\n').trim()
  const okText = stripped.includes('Unpdf two point zero extraction probe')
  console.log(okText ? 'unpdf 2.0.1: EXTRAÇÃO OK — "' + stripped.slice(0, 60) + '"' : 'unpdf 2.0.1 FALHOU: "' + stripped.slice(0, 80) + '"')
  process.exit(okText ? 0 : 1)
} finally {
  try { rmSync(dir, { recursive: true, force: true }) } catch { /* ignore */ }
}
