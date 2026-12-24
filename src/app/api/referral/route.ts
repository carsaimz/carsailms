// Carsai Academy — v2.14: Programa de referências
// GET /api/referral — devolve código de convite (gera se faltar), link, convidados e pontos ganhos
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { randomBytes } from 'crypto'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

/** Código curto sem caracteres ambíguos (CRS-XXXXXX) */
function genCode(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = randomBytes(6)
  let s = ''
  for (let i = 0; i < 6; i++) s += alphabet[bytes[i] % alphabet.length]
  return `CRS-${s}`
}

export async function GET(req: NextRequest) {
  const limited = guard(req, 'referral', 30, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  let profileId = ''
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    profileId = su?.profile?.id || ''
  }
  if (!profileId) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })

  const client = db()
  try {
    // garante código (geração "lazy" para contas anteriores à v2.14)
    let code: string | null = null
    const { data: row } = await client.from('profiles').select('referral_code').eq('id', profileId).maybeSingle()
    code = (row as { referral_code?: string } | null)?.referral_code || null
    if (!code) {
      for (let i = 0; i < 5 && !code; i++) {
        const cand = genCode()
        const { error } = await client
          .from('profiles')
          .update({ referral_code: cand })
          .eq('id', profileId)
          .is('referral_code', null)
        if (!error) code = cand
      }
    }
    let invited = 0
    try {
      const { count } = await client.from('profiles').select('id', { count: 'exact', head: true }).eq('referred_by', profileId)
      invited = count || 0
    } catch { /* schema ainda não re-importado — devolve 0 */ }
    let points = 0
    try {
      const { data: led } = await client.from('points_ledger').select('points').eq('user_id', profileId).eq('action', 'referral')
      points = ((led || []) as { points: number }[]).reduce((s, r) => s + Number(r.points || 0), 0)
    } catch { /* schema ainda não re-importado — devolve 0 */ }
    const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
    return NextResponse.json({ code: code || '', link: code ? `${base}/auth?tab=register&ref=${code}` : '', invited, points })
  } catch {
    return NextResponse.json({ code: '', link: '', invited: 0, points: 0 })
  }
}
