// Teste rápido: BRAND_RE + parser do batch (mesma lógica de manual-translate.tsx)
const BRAND_RE = /(Carsai|كارسي)[\s\u00a0]*(Msumbiji|Mussumbiji|Mosambique|Moçambique|Mozambik|莫桑比克|موزمبيق|موزمبيق)/gi
const fixBrand = (s) => s.replace(BRAND_RE, (_m, prefix) => `${prefix} Mozambique`)

const cases = [
  ['Carsai Msumbiji ilizindua kozi mpya ya programu', 'Carsai Mozambique ilizindua kozi mpya ya programu'],
  ['CarsaiMsumbiji ilizindua', 'Carsai Mozambique ilizindua'],
  ['Bienvenue chez Carsai Mosambique', 'Bienvenue chez Carsai Mozambique'],
  ['كارسي موزمبيق تطلق', 'كارسي Mozambique تطلق'],
  ['Carsai莫桑比克发布了新课程', 'Carsai Mozambique发布了新课程'],
  ['Carsai Mozambique launched', 'Carsai Mozambique launched'], // já correcto — inalterado
  ['Visite Moçambique', 'Visite Moçambique'], // país sem "Carsai" — inalterado
]
let bad = 0
for (const [inp, want] of cases) {
  const got = fixBrand(inp)
  const ok = got === want
  if (!ok) bad++
  console.log(`${ok ? 'OK ' : 'FAIL'} "${inp}" → "${got}"${ok ? '' : ` (esperado "${want}")`}`)
}

// parser do batch: os 2 formatos reais observados via curl
const parse = (j, n) => {
  if (Array.isArray(j) && j.length === n) {
    return j.map((it) => (Array.isArray(it) ? (typeof it[0] === 'string' ? it[0] : null) : (typeof it === 'string' ? it : null)))
  }
  return null
}
const fmt1 = ['Habari za dunia', 'Habari za leo', 'Carsai Msumbiji ilizindua kozi mpya ya programu', 'M-Pesa']
const fmt2 = [['Walimwengu', 'alz'], ['Habari za leo', 'pt']]
console.log('fmt1:', parse(fmt1, 4))
console.log('fmt2:', parse(fmt2, 2))
console.log('mismatch:', parse(['a', 'b'], 4))
process.exit(bad ? 1 : 0)
