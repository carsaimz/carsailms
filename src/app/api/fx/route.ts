// Carsai Academy — v2.167 (EK): câmbio vs MZN para as DOAÇÕES
// «nas doações nem converte valor doado em outra moeda para MZN» — agora o
// admin e a página pública convertem automaticamente. Fonte: open.er-api.com
// (gratuita, sem chave), cache de 12 h em memória; se a rede falhar, uma tabela
// de referência embebida responde SEMPRE (a resposta diz qual a fonte — o UI
// mostra «≈» para deixar claro que é um valor aproximado).
//   GET /api/fx → { base: 'MZN', rates: { USD: …, EUR: … }, source, updated_at }
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

// Tabela de socorro (referências aproximadas; substituída pela resposta viva
// assim que open.er-api.com responde uma vez)
const FALLBACK: Record<string, number> = {
  MZN: 1, USD: 63.9, EUR: 69.3, GBP: 80.4, ZAR: 3.6, BRL: 11.7, KES: 0.49, MWK: 0.037, ZMW: 2.35,
}

let cache: { t: number; rates: Record<string, number>; source: string } | null = null
const TTL = 12 * 3600_000

export async function GET(req: NextRequest) {
  const limited = guard(req, 'fx', 60, 60_000)
  if (limited) return limited
  if (cache && Date.now() - cache.t < TTL) {
    return NextResponse.json({ base: 'MZN', rates: cache.rates, source: cache.source, updated_at: new Date(cache.t).toISOString() })
  }
  try {
    const ctl = new AbortController()
    const to = setTimeout(() => ctl.abort(), 6_000)
    const r = await fetch('https://open.er-api.com/v6/latest/MZN', { signal: ctl.signal, cache: 'no-store' })
    clearTimeout(to)
    if (r.ok) {
      const j = (await r.json()) as { result?: string; rates?: Record<string, number> }
      if (j.result === 'success' && j.rates && typeof j.rates.USD === 'number') {
        cache = { t: Date.now(), rates: j.rates, source: 'open.er-api.com' }
        return NextResponse.json({ base: 'MZN', rates: cache.rates, source: cache.source, updated_at: new Date(cache.t).toISOString() })
      }
    }
  } catch { /* rede ausente/timeout → socorro */ }
  cache = { t: Date.now(), rates: FALLBACK, source: 'fallback' }
  return NextResponse.json({ base: 'MZN', rates: cache.rates, source: cache.source, updated_at: new Date(cache.t).toISOString() })
}
