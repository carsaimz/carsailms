// Carsai Academy — Rate limiting: memória (janela deslizante) + RPC distribuído (v2.24).
// Rotas sensíveis usam guardGlobal → RPC rate_limit_hit no Postgres (contadores
// partilhados entre instâncias do Vercel). Sem banco/falha → fallback em memória.
import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient } from './server-db'
import { getSupabaseSecretKey } from './env-supabase'

interface Bucket {
  hits: number[]
}

const buckets = new Map<string, Bucket>()
let lastCleanup = Date.now()

const CLEANUP_INTERVAL = 60_000
const MAX_BUCKETS = 10_000

function cleanup(windowMs: number) {
  const now = Date.now()
  if (now - lastCleanup < CLEANUP_INTERVAL) return
  lastCleanup = now
  for (const [key, bucket] of buckets) {
    if (!bucket.hits.length || now - bucket.hits[bucket.hits.length - 1] > windowMs * 2) buckets.delete(key)
  }
  // segurança contra crescimento sem limite
  if (buckets.size > MAX_BUCKETS) {
    const excess = buckets.size - MAX_BUCKETS
    let i = 0
    for (const key of buckets.keys()) {
      if (i++ >= excess) break
      buckets.delete(key)
    }
  }
}

/** IP do cliente (atrás de proxies/CDN da Vercel) */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    'unknown'
  )
}

export interface RateLimitResult {
  ok: boolean
  remaining: number
  retryAfterSec: number
}

/** Janela deslizante: limit por windowMs por chave (ip + rota). */
export function rateLimit(req: NextRequest, route: string, limit: number, windowMs: number): RateLimitResult {
  cleanup(windowMs)
  const key = `${route}:${clientIp(req)}`
  const now = Date.now()
  const bucket = buckets.get(key) || { hits: [] }
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs)
  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0]
    buckets.set(key, bucket)
    return { ok: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)) }
  }
  bucket.hits.push(now)
  buckets.set(key, bucket)
  return { ok: true, remaining: limit - bucket.hits.length, retryAfterSec: 0 }
}

/** Resposta 429 padrão com cabeçalhos informativos. */
export function tooManyRequests(rl: RateLimitResult): NextResponse {
  return NextResponse.json(
    { error: 'Muitos pedidos. Tente novamente mais tarde. / Too many requests. Please try again later.' },
    { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } },
  )
}

/** Aplica o limite e devolve uma resposta 429 quando excedido (ou null se permitido). */
export function guard(req: NextRequest, route: string, limit: number, windowMs: number): NextResponse | null {
  const rl = rateLimit(req, route, limit, windowMs)
  return rl.ok ? null : tooManyRequests(rl)
}

/** v2.24: tentativa de limite DISTRIBUÍDO via RPC rate_limit_hit (Postgres).
 *  Devolve null quando o RPC não está disponível (schema antigo/falha) —
 *  nesse caso o chamador cai no limite em memória por instância. */
export async function rateLimitGlobal(route: string, key: string, limit: number, windowMs: number): Promise<RateLimitResult | null> {
  const admin = getAdminClient()
  if (!admin || !getSupabaseSecretKey()) return null
  try {
    const { data, error } = await admin.rpc('rate_limit_hit', {
      p_bucket: `${route}:${key}`,
      p_limit: limit,
      p_window_secs: Math.max(1, Math.ceil(windowMs / 1000)),
    })
    if (error || !data) return null
    const r = data as { ok?: boolean; remaining?: number; retry_after?: number }
    return { ok: !!r.ok, remaining: Number(r.remaining || 0), retryAfterSec: Number(r.retry_after || 0) }
  } catch { return null }
}

/** v2.24: guard distribuído — RPC partilhada entre instâncias com fallback em memória.
 *  Usar nas rotas sensíveis (auth, checkout, editor SQL, chat): o limite passa a
 *  valer para TODAS as instâncias serverless, não só a que recebeu o pedido. */
export async function guardGlobal(req: NextRequest, route: string, limit: number, windowMs: number): Promise<NextResponse | null> {
  const g = await rateLimitGlobal(route, clientIp(req), limit, windowMs)
  if (g) return g.ok ? null : tooManyRequests(g)
  const rl = rateLimit(req, route, limit, windowMs)
  return rl.ok ? null : tooManyRequests(rl)
}
