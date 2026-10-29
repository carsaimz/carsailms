// QA visual dos desenhos do certificado — gera 1 PDF por desenho, converte
// para PNG (pdftoppm) e guarda em scripts/.qa-cert/<design>.png para inspecção.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { buildCertificatePdfUrl, CERT_DESIGNS } from '../src/lib/certificate-pdf.ts'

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
const OUT = '/home/z/my-project/scripts/.qa-cert'
mkdirSync(OUT, { recursive: true })

for (const design of CERT_DESIGNS) {
  const url = await buildCertificatePdfUrl({
    kind: 'course',
    serial: 'CARSC-2026-000123',
    issuedStr: '29/10/2026',
    student: 'João Macuácua',
    course: 'Curso de Programação Web (acentos: é á ç ã)',
    workload: 12,
    finalGrade: 85.5,
    instructor: 'Formador Exemplar Silva',
    signatoryName: null,
    signatoryRole: null,
    verifyUrl: 'https://carsailms.vercel.app/verify/CARSC-2026-000123',
    assetBase: ASSETS,
    design,
  })
  const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
  const p = `${OUT}/${design}`
  writeFileSync(`${p}.pdf`, buf)
  execSync(`pdftoppm -png -r 72 -singlefile ${p}.pdf ${p}`)
  console.log(`${design}: ${buf.length} bytes → ${p}.png`)
}
console.log('OK')
