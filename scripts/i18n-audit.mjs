// Carsai LMS — auditoria i18n: chaves usadas no código vs 8 dicionários
// Uso: node scripts/i18n-audit.mjs
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SRC = join(ROOT, 'src')

// 1. carregar dicionários (Node 24 faz strip de tipos em .ts)
// v2.158 (DJ): os dicionários vivem em módulos próprios (dict-*.ts) com shims
// dicts-1/2/3 — copiar TODOS p/ tmp com importes resolvidos (extensão .ts)
const TMP = join(ROOT, 'scripts', 'tmp-i18n')
mkdirSync(TMP, { recursive: true })
const DICT_FILES = ['dicts-1.ts', 'dicts-2.ts', 'dicts-3.ts', 'dict-pt.ts', 'dict-en.ts', 'dict-es.ts', 'dict-fr.ts', 'dict-de.ts', 'dict-ar.ts', 'dict-sw.ts', 'dict-zh.ts']
for (const n of DICT_FILES) {
  let s = readFileSync(join(SRC, 'lib/i18n', n), 'utf8')
  s = s.replace(/from '(\.\/dict-[a-z]+)'/g, `from '$1.ts'`)
  s = s.replace(`from './dicts-1'`, `from './dicts-1.ts'`)
  writeFileSync(join(TMP, n), s)
}
const { PT, EN, ES } = await import(join(TMP, 'dicts-1.ts'))
const { FR, DE, AR } = await import(join(TMP, 'dicts-2.ts'))
const { SW, ZH } = await import(join(TMP, 'dicts-3.ts'))
const LANGS = { pt: PT, en: EN, es: ES, fr: FR, de: DE, ar: AR, sw: SW, zh: ZH }

// 2. expansões conhecidas para chaves dinâmicas (template literals)
const EXPANSIONS = {
  'forum.cat.': ['general', 'courses', 'questions', 'suggestions', 'offtopic'],
  'forum.report.': ['spam', 'offensive', 'other'],
  'r.': ['admin', 'instructor', 'student'],
  // v2.116.3: motivos do certificado (escolha manual por curso)
  'cert.motif.': ['code', 'monitor', 'megaphone', 'briefcase', 'palette', 'route', 'laurel',
    'sheet', 'doc', 'slides', 'camera', 'video', 'mic', 'globe', 'mobile', 'bot', 'network', 'money'],
}

// 3. colher ficheiros src (exceto a própria pasta i18n)
const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) { if (!p.includes(`${join('lib', 'i18n')}`)) walk(p) }
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(p)
  }
}
walk(SRC)

const used = new Map()      // key -> [file:line]
const wild = new Map()      // prefixo dinâmico -> [file:line]
const withFallback = new Set()

const RX_LIT = /[^.\w]t\(\s*(['"])((?:[^'"\\\n])*)\1\s*([),])/g
const RX_TPL = /[^.\w]t\(\s*`([^`$]*)\$\{/g

for (const f of files) {
  const src = readFileSync(f, 'utf8')
  const rel = f.replace(ROOT + '/', '')
  const lines = src.split('\n')
  lines.forEach((line, i) => {
    let m
    RX_LIT.lastIndex = 0
    while ((m = RX_LIT.exec(line))) {
      const key = m[2]
      if (!key) continue
      if (m[3] === ',') withFallback.add(key)
      if (!used.has(key)) used.set(key, [])
      used.get(key).push(`${rel}:${i + 1}`)
    }
    RX_TPL.lastIndex = 0
    while ((m = RX_TPL.exec(line))) {
      const pre = m[1]
      if (!wild.has(pre)) wild.set(pre, [])
      wild.get(pre).push(`${rel}:${i + 1}`)
    }
  })
}

// expandir wildcards conhecidos
for (const [pre, locs] of wild) {
  const vals = EXPANSIONS[pre]
  if (vals) { for (const v of vals) { if (!used.has(pre + v)) used.set(pre + v, []) ; used.get(pre + v).push(`${locs[0]} (dinâmico ${pre}*)`) } }
  else wild.unresolved = true
}

// 4. matriz de faltas
const missing = []
for (const [key, locs] of [...used].sort()) {
  const absent = Object.entries(LANGS).filter(([, d]) => !(key in d)).map(([l]) => l)
  if (absent.length) missing.push({ key, absent, locs })
}

console.log(`Chaves usadas no código: ${used.size}`)
console.log(`Chaves em falta (≥1 idioma): ${missing.length}`)
const ptMissing = missing.filter((m) => m.absent.includes('pt'))
const allMissing = missing.filter((m) => m.absent.length === 8)
console.log(`  — em falta em TODOS (mostra chave crua): ${allMissing.length}`)
console.log(`  — em falta em pt (fallback falha): ${ptMissing.length}`)
if (allMissing.length) {
  console.log('\n### FALTAM EM TODOS OS IDIOMAS:')
  for (const m of allMissing) console.log(`  ${m.key}  ← ${m.locs.slice(0, 2).join(', ')}`)
}
if (ptMissing.length) {
  console.log('\n### FALTAM EM PT (e noutros):')
  for (const m of ptMissing) console.log(`  ${m.key}  falta: ${m.absent.join(',')}  ← ${m.locs.slice(0, 2).join(', ')}`)
}
const partial = missing.filter((m) => !m.absent.includes('pt') && m.absent.length < 8)
if (partial.length) {
  console.log('\n### FALTAM SÓ NOUTROS IDIOMAS (mostra PT como fallback):')
  for (const m of partial) console.log(`  ${m.key}  falta: ${m.absent.join(',')}`)
}

// wildcards não resolvidos — inspeção manual
const unres = [...wild.keys()].filter((k) => !EXPANSIONS[k])
if (unres.length) {
  console.log(`\n### WILDCARDS NÃO EXPANDIDOS (${unres.length}) — verificar manualmente:`)
  for (const w of unres) console.log(`  \`${w}*\`  ← ${wild.get(w).slice(0, 3).join(', ')}`)
}

// 5. chaves com fallback explícito (informativo)
if (withFallback.size) console.log(`\n### Com fallback explícito (2.º arg): ${withFallback.size}`)

// 6. chaves nunca usadas (informativo, NÃO apagar)
const unusedCount = Object.values(LANGS).reduce((acc, d) => acc + Object.keys(d).filter((k) => !used.has(k)).length, 0)
console.log(`\nChaves definidas mas não referenciadas por t() literal (info): ~${Math.round(unusedCount / 8)} por idioma`)
