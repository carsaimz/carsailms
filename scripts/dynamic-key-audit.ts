/* Auditoria de chaves DINÂMICAS t(`família.${valor}`) — corre a cada lote.
 * Uso: npx tsx scripts/dynamic-key-audit.ts
 * Extrai uniões de src/lib/types.ts (ShopAnim/ShopKind/ShopRarity/MaterialType),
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
console.log(`\n=== TOTAL em falta: ${totalMissing} ===`)
