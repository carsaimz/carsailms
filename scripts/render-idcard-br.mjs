// v2.151.0 (BR): inspecção visual — gera PDFs de cartão (layout card) dos 7
// modelos e converte-os para PNG (pdftoppm) para revisão manual.
import { writeFileSync } from 'node:fs'
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { buildIdcardsPdfUrl } from '../src/lib/idcard-pdf.ts'
import { badgeNumber } from '../src/lib/idbadge.ts'

const logoBytes = readFileSync(fileURLToPath(new URL('../public/brand/logo-print.jpg', import.meta.url)))
const logoB64 = `data:image/jpeg;base64,${logoBytes.toString('base64')}`
const L = { no: 'N.º', cohort: 'Turma', issued: 'Emitido', since: 'Membro desde', contact: 'Contacto', member: 'Membro' }

const m = {
  name: 'Ana Paula Macuácua', role: 'Coordenadora Pedagógica', roleKey: 'admin',
  no: badgeNumber('br-preview-0001-2026'), cohort: '', email: 'ana@carsai.mz',
  dateStr: '29/10/2026', photoJpeg: null, initials: 'AM',
}

for (const design of ['azul', 'teal', 'grafite', 'noturno', 'coral', 'vinho', 'quartz']) {
  const url = await buildIdcardsPdfUrl({
    design, layout: 'card',
    institution: { name: 'Carsai Moçambique', email: 'geral@carsai.mz', website: 'carsailms.vercel.app', logoJpeg: null },
    members: [m], labels: L,
  })
  const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
  writeFileSync(`/tmp/br-card-${design}.pdf`, buf)
  execSync(`pdftoppm -png -r 150 /tmp/br-card-${design}.pdf /tmp/br-card-${design}`, { stdio: 'ignore' })
  console.log(`✓ /tmp/br-card-${design}.png`)
}
console.log('OK')
