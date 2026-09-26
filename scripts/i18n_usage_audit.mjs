#!/usr/bin/env node
// Carsai LMS — auditoria i18n v2.45: chaves USADAS no código vs DEFINIDAS nos dicionários
// PT: detecta (1) chaves usadas mas sem definição em NENHUMA língua (aparecem cruas para todos)
//     (2) chaves usadas, definidas em PT mas em falta noutras línguas (caem no fallback PT)
// EN: finds keys used in code but undefined in dictionaries (shown raw), and keys
//     defined in PT but missing in other languages (silent PT fallback).
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = new URL('../', import.meta.url).pathname

// ── carregar dicionários (import dinâmico dos TS via regex de pares) ──
function parseDicts(file) {
  const src = readFileSync(join(ROOT, file), 'utf8')
  const dicts = {}
  // blocos: export const PT: Dict = { ... }
  const re = /export\s+const\s+(PT|EN|ES|FR|DE|AR|SW|ZH)\s*:\s*Dict\s*=\s*\{/g
  let m
  while ((m = re.exec(src))) {
    const lang = m[1].toLowerCase()
    // corpo balanceado a partir do '{' final do match
    let i = src.indexOf('{', m.index + m[0].length - 1)
    let depth = 0
    let j = i
    for (; j < src.length; j++) {
      if (src[j] === '{') depth++
      else if (src[j] === '}') { depth--; if (depth === 0) break }
    }
    const body = src.slice(i + 1, j)
    const keys = new Set()
    const kre = /['"]([a-zA-Z0-9_.\-]+)['"]\s*:/g
    let km
    while ((km = kre.exec(body))) keys.add(km[1])
    dicts[lang] = keys
  }
  return dicts
}

const dicts = { ...parseDicts('src/lib/i18n/dicts-1.ts'), ...parseDicts('src/lib/i18n/dicts-2.ts'), ...parseDicts('src/lib/i18n/dicts-3.ts') }
console.log('línguas carregadas:', Object.keys(dicts).join(','), '| chaves PT:', dicts.pt?.size)

// ── varrer o código por t('key') / t("key") ──
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f)
    const st = statSync(p)
    if (st.isDirectory()) walk(p, out)
    else if (/\.(tsx?|mjs)$/.test(f) && !p.includes('/scripts/')) out.push(p)
  }
  return out
}
const used = new Map() // key -> [file:line]
const dynamic = [] // t(`lv.${...}`) prefixos
for (const f of walk(join(ROOT, 'src'))) {
  const src = readFileSync(f, 'utf8')
  const lines = src.split('\n')
  lines.forEach((line, idx) => {
    // v2.51: regex GLOBAL — antes só apanhava a 1.ª t() por linha (ternários perdiam chaves)
    const stat = /\bt\(\s*['"]([^'"]+)['"]/g
    let sm
    while ((sm = stat.exec(line))) {
      const k = sm[1]
      if (!used.has(k)) used.set(k, [])
      used.get(k).push(`${f.replace(ROOT, '')}:${idx + 1}`)
    }
    const dyn = /\bt\(\s*`([a-zA-Z0-9_.]+)\$\{/.exec(line)
    if (dyn) dynamic.push(`${dyn[1]}*  (${f.replace(ROOT, '')}:${idx + 1})`)
  })
}
console.log('\n── chaves usadas no código:', used.size, '| prefixos dinâmicos:', dynamic.length)

// ── 1) usadas mas nunca definidas (todas as línguas) ──
const missingEverywhere = [...used.keys()].filter((k) => !dicts.pt?.has(k))
console.log('\n❌ USADAS E NUNCA DEFINIDAS (' + missingEverywhere.length + '):')
for (const k of missingEverywhere.sort()) console.log('  ', k, '→', (used.get(k) || []).slice(0, 2).join(', '))

// ── 2) definidas em PT mas em falta noutras línguas ──
console.log('\n⚠️  EM FALTA POR LÍNGUA (definidas em PT):')
for (const lang of Object.keys(dicts)) {
  if (lang === 'pt') continue
  const miss = [...dicts.pt].filter((k) => !dicts[lang].has(k))
  console.log(`   ${lang}: ${miss.length}`)
  if (miss.length && miss.length <= 40) console.log('     ', miss.join(', '))
}

// ── 3) definidas mas nunca usadas (informativo, não é erro) ──
const unused = [...(dicts.pt || [])].filter((k) => !used.has(k) && !dynamic.some((d) => k.startsWith(d.replace(/\*.*$/, ''))))
console.log('\nℹ️  definidas mas não usadas:', unused.length, '(informativo)')
