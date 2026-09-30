// Lote X (2.ª geração) — verificador de chaves t() usadas no código vs dicionário PT
// Uso: npx tsx scripts/key-usage-check.ts [--json]
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DICTS } from '../src/lib/i18n/dicts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pt = DICTS.pt as Record<string, unknown>
const ptKeys = new Set(Object.keys(pt))

// flatten nested keys (se o dict for aninhado)
function flatten(obj: Record<string, unknown>, prefix = '', out = new Set<string>()): Set<string> {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k
    out.add(key)
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v as Record<string, unknown>, key, out)
  }
  return out
}
// Detecta se o dict é plano (chaves com pontos) ou aninhado
const sampleKeys = Object.keys(pt)
const nested = sampleKeys.some((k) => !k.includes('.') && pt[k] && typeof pt[k] === 'object')
const allKeys = nested ? flatten(pt) : ptKeys

function walk(dir: string, exts: string[], out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    const s = statSync(p)
    if (s.isDirectory()) {
      if (e === 'node_modules' || e === '.next' || e === '.git') continue
      walk(p, exts, out)
    } else if (exts.some((x) => e.endsWith(x))) out.push(p)
  }
  return out
}

const files = walk(join(ROOT, 'src'), ['.ts', '.tsx'])
const used = new Map<string, { file: string; line: number }[]>()
let dynamicCount = 0
const re = /\bt\(\s*(['"])((?:\\.|(?!\1).)+?)\1/g

for (const f of files) {
  const src = readFileSync(f, 'utf8')
  const lines = src.split('\n')
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i]
    if (/t\(\s*`/.test(L)) dynamicCount++
    let m: RegExpExecArray | null
    const local = new RegExp(re.source, 'g')
    while ((m = local.exec(L))) {
      const key = m[2].replace(/\\'/g, "'").replace(/\\"/g, '"')
      if (!used.has(key)) used.set(key, [])
      used.get(key)!.push({ file: f.replace(ROOT + '/', ''), line: i + 1 })
    }
  }
}

// chaves usadas mas ausentes no PT (exatas)
const missing: { key: string; locs: { file: string; line: number }[] }[] = []
// chaves com prefixo dinâmico: t('n.'+x) já contadas como dynamic
for (const [key, locs] of [...used.entries()].sort()) {
  if (allKeys.has(key)) continue
  // falsos positivos comuns: função t local de outra coisa (ex: teste) — ignora keys obviamente não-i18n
  missing.push({ key, locs })
}

console.log(`Chaves PT: ${allKeys.size} · ficheiros varridos: ${files.length} · usos t('...') únicos: ${used.size} · dinâmicos t(\`...\`): ${dynamicCount}`)
if (missing.length === 0) {
  console.log('✅ 0 chaves usadas em código em falta no PT')
} else {
  console.log(`❌ ${missing.length} chaves usadas em código EM FALTA no PT:`)
  for (const m of missing) {
    console.log(`  - "${m.key}"  ←  ${m.locs.slice(0, 3).map((l) => `${l.file}:${l.line}`).join(', ')}${m.locs.length > 3 ? ` (+${m.locs.length - 3})` : ''}`)
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(missing.map((m) => m.key), null, 2))
}
