// Carsai LMS — v2.169 (EM): TEMAS SAZONAIS SECRETOS — o site veste-se sozinho
// nas datas importantes globais, sem interruptor à vista do utilizador:
//   • christmas  — Natal, de 1 a 31 de dezembro (neve em 3 camadas + molduras
//     geladas nos cards/botões; desde v2.170 nada é desenhado sobre o logo);
//   • newyear    — 1 de janeiro (confetti);
//   • ramadan    — mês do Ramadan (calendário islâmico Umm al-Qura);
//   • eid_fitr   — Eid al-Fitr, Shawwal 1–3;
//   • eid_adha   — Eid al-Adha, Dhu al-Hijjah 10–12.
// Timezone do produto: Africa/Maputo (fuso da plataforma). O calendário Hijri
// usa Intl (islamic-umalqura); sem suporte, uma tabela de fallback cobre
// 2026–2030 (as datas reais podem variar ±1 dia com a observação da lua).
// O admin pode desligar tudo em Configurações (site_settings.seasonal_themes).

export type SeasonalTheme = 'christmas' | 'newyear' | 'ramadan' | 'eid_fitr' | 'eid_adha'

const TZ = 'Africa/Maputo'

function gregorianParts(date: Date): { y: number; m: number; d: number } {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    const p: Record<string, string> = {}
    for (const part of fmt.formatToParts(date)) p[part.type] = part.value
    return { y: Number(p.year), m: Number(p.month), d: Number(p.day) }
  } catch {
    // sem Intl/timezone — usa o relógio local (melhor esforço)
    return { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }
  }
}

function hijriParts(date: Date): { y: number; m: number; d: number } | null {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    const p: Record<string, string> = {}
    for (const part of fmt.formatToParts(date)) p[part.type] = part.value
    const m = Number(p.month), d = Number(p.day)
    const y = Number(String(p.year || '').replace(/[^0-9]/g, ''))
    if (!m || !d || !y) return null
    return { y, m, d }
  } catch { return null }
}

// Fallback aproximado (quando o ICU não traz o calendário islâmico). Datas
// públicas conhecidas; a lua pode deslocar ±1 dia — suficiente para um tema.
const HIJRI_FALLBACK: { theme: SeasonalTheme; from: [number, number, number]; to: [number, number, number] }[] = [
  { theme: 'ramadan', from: [2026, 2, 18], to: [2026, 3, 19] },
  { theme: 'eid_fitr', from: [2026, 3, 20], to: [2026, 3, 22] },
  { theme: 'eid_adha', from: [2026, 5, 27], to: [2026, 5, 29] },
  { theme: 'ramadan', from: [2027, 2, 8], to: [2027, 3, 9] },
  { theme: 'eid_fitr', from: [2027, 3, 10], to: [2027, 3, 12] },
  { theme: 'eid_adha', from: [2027, 5, 17], to: [2027, 5, 19] },
  { theme: 'ramadan', from: [2028, 1, 28], to: [2028, 2, 26] },
  { theme: 'eid_fitr', from: [2028, 2, 27], to: [2028, 2, 29] },
  { theme: 'eid_adha', from: [2028, 5, 5], to: [2028, 5, 7] },
  { theme: 'ramadan', from: [2029, 1, 17], to: [2029, 2, 15] },
  { theme: 'eid_fitr', from: [2029, 2, 16], to: [2029, 2, 18] },
  { theme: 'eid_adha', from: [2029, 4, 24], to: [2029, 4, 26] },
  { theme: 'ramadan', from: [2030, 1, 6], to: [2030, 2, 4] },
  { theme: 'eid_fitr', from: [2030, 2, 5], to: [2030, 2, 7] },
  { theme: 'eid_adha', from: [2030, 4, 14], to: [2030, 4, 16] },
]

const tuple = (v: { y: number; m: number; d: number }) => v.y * 10000 + v.m * 100 + v.d

/** Tema sazonal activo agora (null = dia comum). Islâmico primeiro, depois
 *  Natal (todo dezembro) e Ano Novo (1 de janeiro). */
export function seasonalThemeFor(now: Date = new Date()): SeasonalTheme | null {
  const h = hijriParts(now)
  if (h) {
    if (h.m === 9) return 'ramadan'
    if (h.m === 10 && h.d <= 3) return 'eid_fitr'
    if (h.m === 12 && h.d >= 10 && h.d <= 12) return 'eid_adha'
  } else {
    const n = tuple(gregorianParts(now))
    const hit = HIJRI_FALLBACK.find((f) => n >= tuple({ y: f.from[0], m: f.from[1], d: f.from[2] }) && n <= tuple({ y: f.to[0], m: f.to[1], d: f.to[2] }))
    if (hit) return hit.theme
  }
  const g = gregorianParts(now)
  if (g.m === 12) return 'christmas'
  if (g.m === 1 && g.d === 1) return 'newyear'
  return null
}
