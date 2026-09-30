// Verifica famílias dinâmicas t(`prefixo.${valor}`) contra o dicionário PT
import { DICTS } from '../src/lib/i18n/dicts'
const pt = DICTS.pt as Record<string, string>

const families: Record<string, string[]> = {
  'nf.type.': ['info', 'success', 'warning', 'shop', 'referral', 'gamification', 'digest', 'ads', 'totp', 'profiles', 'mention', 'calendar'],
  'r.': ['student', 'instructor', 'admin', 'organisation', 'partner', 'sponsor', 'vip'],
  's.': ['draft', 'published', 'open', 'answered', 'closed', 'pending', 'approved', 'rejected', 'paid', 'failed', 'resolved', 'ignored', 'disabled', 'archived', 'active', 'completed', 'cancelled', 'sent'],
  'lv.': ['beginner', 'intermediate', 'advanced'],
  'lty.': ['video', 'text', 'quiz', 'live', 'book', 'assignment'],
  'wd.kind_': ['donation', 'course', 'vip', 'shop', 'other'],
  'shop.kind_': ['course', 'vip', 'item', 'bundle'],
  'st.': ['high', 'normal', 'low'],
  'th.look_': ['default', 'ocean', 'forest', 'sunset', 'midnight'],
}

let bad = 0
for (const [prefix, vals] of Object.entries(families)) {
  const missing = vals.filter((v) => !pt[prefix + v])
  if (missing.length) {
    bad++
    console.log(`❌ ${prefix}* em falta: ${missing.join(', ')}`)
  } else {
    console.log(`✅ ${prefix}* ok (${vals.length})`)
  }
}
console.log(bad === 0 ? 'TODAS as famílias cobertas' : `${bad} famílias com faltas`)
