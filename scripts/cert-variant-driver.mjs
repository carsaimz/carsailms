import { writeFileSync } from 'node:fs'
import { buildCertificatePdfUrl } from '../src/lib/cert-variant.ts'
const url = await buildCertificatePdfUrl({
  kind: 'course', serial: 'CARSC-2026-000123', issuedStr: '06/10/2026',
  student: 'João Macuácua', course: 'Curso de Programação Web', workload: 12, finalGrade: 85.5,
  instructor: 'Formador Exemplar Silva', verifyUrl: 'https://carsailms.vercel.app/verify/CARSC-2026-000123',
  assetBase: 'file:///home/z/my-project/public', lang: 'pt',
})
writeFileSync('/tmp/cert-variant.pdf', Buffer.from(url.split(',')[1], 'base64'))
console.log('ok')
