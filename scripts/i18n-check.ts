// Carsai LMS — Verificador de completeness i18n
// Uso: bun run scripts/i18n-check.ts   (ou: npx tsx scripts/i18n-check.ts)
// Compara as chaves de todos os dicionários com o PT (referência) e lista:
//  - chaves EM FALTA em cada idioma
//  - chaves EXTRA (não existem em PT)
//  - valores vazios
import { DICTS } from '../src/lib/i18n/dicts'

const ref = DICTS.pt
const refKeys = Object.keys(ref).sort()

console.log(`Referência PT: ${refKeys.length} chaves\n`)

let totalMissing = 0
for (const [code, dict] of Object.entries(DICTS)) {
  if (code === 'pt') continue
  const keys = new Set(Object.keys(dict))
  const missing = refKeys.filter((k) => !keys.has(k))
  const extra = [...keys].filter((k) => !(k in ref)).sort()
  const empty = refKeys.filter((k) => keys.has(k) && !String(dict[k] ?? '').trim())
  totalMissing += missing.length
  console.log(`[${code}] missing=${missing.length} extra=${extra.length} empty=${empty.length}`)
  if (missing.length) console.log('  MISSING: ' + missing.join(', '))
  if (extra.length) console.log('  EXTRA:   ' + extra.join(', '))
  if (empty.length) console.log('  EMPTY:   ' + empty.join(', '))
}
console.log(`\nTotal de chaves em falta (todos os idiomas): ${totalMissing}`)
