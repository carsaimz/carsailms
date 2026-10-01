/* Auditoria de chaves DINÂMICAS t(`família.${valor}`) — corre a cada lote.
 * Uso: npx tsx scripts/dynamic-key-audit.ts
 * Extrai uniões de src/lib/types.ts (ShopAnim/ShopKind/ShopRarity/MaterialType),
 * DOCS_TABS + TOUR_STEPS de src/components/views/docs.tsx (v2.76.1 — família docs.*),
 * compara candidatos por família com os 8 dicionários e lista o que falta.
 */
import { PT, EN, ES } from '../src/lib/i18n/dicts-1'
import { FR, DE, AR } from '../src/lib/i18n/dicts-2'
import { SW, ZH } from '../src/lib/i18n/dicts-3'
import { readFileSync } from 'fs'
import { join } from 'path'

const DICTS: Record<string, Record<string, string>> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, ar: AR, sw: SW, zh: ZH }

// uniões de tipos lidas do código-fonte (fonte da verdade)
const typesSrc = readFileSync(join(process.cwd(), 'src/lib/types.ts'), 'utf8')
function union(name: string): string[] {
  const m = typesSrc.match(new RegExp(`export type ${name} = ([^\\n]+)`))
  if (!m) return []
  return [...m[1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1])
}

const shopAnim = union('ShopAnim')
const shopKind = union('ShopKind')
const shopRarity = union('ShopRarity')
const materialType = union('MaterialType')

// candidatos por família (valores emitidos pelo servidor/forms — auditados à mão)
const FAMILIES: Record<string, string[]> = {
  'nf.type.': ['info', 'success', 'warning', 'error', 'ads', 'calendar', 'digest', 'gamification', 'mention', 'referral', 'shop', 'totp', 'profiles', 'friend_request', 'friend_accepted', 'group'],
  'lty.': ['text', 'video', 'quiz', 'pdf'],
  'mt.type_': materialType.length ? materialType : ['book', 'manual', 'slides', 'exercises', 'other'],
  'shop.shape_': ['pill', 'rounded', 'square', 'hexagon', 'shield', 'ring'],
  'shop.rarity_': shopRarity.length ? shopRarity : ['common', 'rare', 'epic', 'legendary'],
  'shop.kind_': shopKind.length ? shopKind : ['tag', 'frame', 'vip', 'cover'],
  'shop.anim_': shopAnim.length ? shopAnim : [],
  'wd.kind_': ['mpesa', 'emola', 'mkesh', 'bank'],
  'r.': ['student', 'instructor', 'admin', 'partner'],
  // apenas estados realmente emitidos: cursos (draft/pending/approved/rejected/published),
  // utilizadores (active/suspended/inactive), pagamentos+doações (pending/confirmed/failed/cancelled/paid),
  // tickets (open/answered/closed), submissões (pending/graded/rejected)
  's.': ['draft', 'pending', 'approved', 'rejected', 'published', 'completed', 'active', 'graded', 'confirmed', 'open', 'closed', 'suspended', 'inactive', 'failed', 'cancelled', 'paid', 'answered', 'scheduled'],
  'st.': ['high', 'medium', 'low'],
  'lv.': ['beginner', 'intermediate', 'advanced'],
}

let totalMissing = 0
for (const [fam, values] of Object.entries(FAMILIES)) {
  const existing = Object.keys(DICTS.pt).filter((k) => k.startsWith(fam)).sort()
  const lines: string[] = []
  for (const v of values) {
    const key = fam + v
    const missing = Object.entries(DICTS).filter(([, d]) => !(key in d) || !String(d[key] ?? '').trim()).map(([l]) => l)
    if (missing.length) { lines.push(`  ✗ ${key} — falta em: ${missing.join(', ')}`); totalMissing++ }
    else if (!existing.includes(key)) lines.push(`  · ${key} ok (novo)`)
  }
  const dead = existing.filter((k) => !values.includes(k.slice(fam.length)))
  console.log(`\n[${fam}*] ${existing.length} chaves no dict, ${values.length} candidatos`)
  if (lines.length) console.log(lines.join('\n'))
  if (dead.length) console.log(`  ? no dict mas sem candidato conhecido: ${dead.join(', ')}`)
}

// v2.76.1: família composta do hub /docs — chaves docs.<tab>.tN/bN derivam de DOCS_TABS
// (chaves dinâmicas DUPlas: família + índice). Sem este bloco, uma secção nova em
// docs.tsx sem traduções passava batida (foi assim que nasceu o buraco de cursos t1/b1/t2/b2).
const docsSrc = readFileSync(join(process.cwd(), 'src/components/views/docs.tsx'), 'utf8')
const docsTabs = [...docsSrc.matchAll(/\{ key: '(\w+)', n: (\d+)/g)].map((m) => ({ key: m[1], n: Number(m[2]) }))
const docsTour = (docsSrc.match(/const TOUR_STEPS = \[([^\]]+)\]/)?.[1] || '').split(',').map((s) => s.trim()).filter(Boolean)
const docsCandidates: string[] = [
  'docs.title', 'docs.sub', 'docs.searchPh', 'docs.searchEmpty', 'docs.tourStep',
  'docs.tourSkip', 'docs.tourNext', 'docs.tourFinish', 'docs.hubBack', 'docs.moreT', 'docs.moreB',
]
for (const { key, n } of docsTabs) {
  docsCandidates.push(`docs.${key}.card`, `docs.${key}.cardd`)
  for (let i = 1; i <= n; i++) docsCandidates.push(`docs.${key}.t${i}`, `docs.${key}.b${i}`)
}
for (const s of docsTour) docsCandidates.push(`docs.tour${s}`)
docsCandidates.push('docs.courses.empty', 'docs.courses.lessons', 'docs.courses.instructor', 'docs.courses.durationL', 'docs.courses.cert', 'docs.courses.certL', 'docs.courses.certYes', 'docs.courses.open')
{
  const docsLines: string[] = []
  for (const key of docsCandidates) {
    const missing = Object.entries(DICTS).filter(([, d]) => !(key in d) || !String(d[key] ?? '').trim()).map(([l]) => l)
    if (missing.length) { docsLines.push(`  ✗ ${key} — falta em: ${missing.join(', ')}`); totalMissing++ }
  }
  console.log(`\n[docs.*] ${docsCandidates.length} candidatos (DOCS_TABS ×t/b + card/cardd + tour + estáticas)`)
  if (docsLines.length) console.log(docsLines.join('\n'))
}
console.log(`\n=== TOTAL em falta: ${totalMissing} ===`)
