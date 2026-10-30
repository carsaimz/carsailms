// v2.159 (Lote DK–DT): teste dos textos dos e-mails automáticos (mail-basic)
// — todas as chaves ×8 idiomas, placeholders consistentes e os 4 eventos novos
// (ref_new, qa_new, as_graded, inst_req) com as variáveis que o mailer envia.
// Corre com: node scripts/test-mail-basic.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'carsai-mb-'))
try {
  execSync(`npx tsc src/lib/mail-basic.ts src/lib/mail-strings.ts --outDir "${dir}" --module esnext --target es2020 --moduleResolution node --skipLibCheck`, { cwd: process.cwd(), stdio: 'pipe' })
  const { MB } = await import(`file://${join(dir, 'mail-basic.js')}`)

  let pass = 0, fail = 0
  const ok = (label, cond) => { if (cond) { pass++ } else { fail++; console.error(`FAIL: ${label}`) } }
  const LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
  const flatten = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? flatten(v, `${pre}${k}.`) : [`${pre}${k}`])

  // 1) as 8 línguas existem e têm EXACTAMENTE as mesmas chaves
  ok('8 línguas', LANGS.every((l) => MB[l]))
  const base = flatten(MB.pt).sort()
  for (const l of LANGS) ok(`chaves iguais em ${l}`, JSON.stringify(flatten(MB[l]).sort()) === JSON.stringify(base))

  // 2) cada entrada tem s/t/b/c não vazios
  for (const l of LANGS) for (const [k, e] of Object.entries(MB[l])) {
    ok(`${l}.${k}.s`, typeof e.s === 'string' && e.s.length > 3)
    ok(`${l}.${k}.t`, typeof e.t === 'string' && e.t.length > 3)
    ok(`${l}.${k}.b`, typeof e.b === 'string' && e.b.length > 10)
    ok(`${l}.${k}.c`, typeof e.c === 'string' && e.c.length > 3)
  }

  // 3) placeholders consistentes por evento (mesmo conjunto em todas as línguas)
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
  for (const key of Object.keys(MB.pt)) {
    const ref = ph(MB.pt[key].s + MB.pt[key].t + MB.pt[key].b + MB.pt[key].c)
    for (const l of LANGS) ok(`placeholders ${l}.${key}`, ph(MB[l][key].s + MB[l][key].t + MB[l][key].b + MB[l][key].c) === ref)
  }

  // 4) os 4 eventos novos existem com as variáveis certas ×8
  for (const l of LANGS) {
    ok(`${l}.ref_new {name,site}`, ph(MB[l].ref_new.s + MB[l].ref_new.b).includes('name') && ph(MB[l].ref_new.s + MB[l].ref_new.b).includes('site'))
    ok(`${l}.qa_new {name,subject}`, ph(MB[l].qa_new.b).includes('name') && ph(MB[l].qa_new.b).includes('subject'))
    ok(`${l}.as_graded {subject,grade}`, ph(MB[l].as_graded.b).includes('subject') && ph(MB[l].as_graded.b).includes('grade'))
    ok(`${l}.inst_req {name,subject}`, ph(MB[l].inst_req.b).includes('name') && ph(MB[l].inst_req.b).includes('subject'))
  }

  // 5) sem placeholder partido (} órfão ou { sem fecho)
  for (const l of LANGS) for (const [k, e] of Object.entries(MB[l])) {
    const all = e.s + e.t + e.b + e.c
    ok(`chavetas ${l}.${k}`, (all.match(/\{/g) || []).length === (all.match(/\}/g) || []).length)
  }

  console.log(`\ntest-mail-basic: ${pass} verificações, ${fail} falhas`)
  process.exit(fail ? 1 : 0)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
