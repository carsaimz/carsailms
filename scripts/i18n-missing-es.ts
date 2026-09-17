// Imprime PT + EN + ES para as chaves em falta em ES (para traduzir)
import { DICTS } from '../src/lib/i18n/dicts'

const ref = DICTS.pt
const refKeys = Object.keys(ref).sort()
const keys = new Set(Object.keys(DICTS.es))
const missing = refKeys.filter((k) => !keys.has(k))
for (const k of missing) {
  console.log(JSON.stringify({ k, pt: ref[k], en: DICTS.en[k] }))
}
