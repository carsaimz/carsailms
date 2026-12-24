// Carsai Academy — v2.35: Relatórios de erro do cliente (monitorização auto-hospedada)
// POST /api/errors — grava erros de JS (window.onerror / unhandledrejection) na BD,
//   com rate limit e truncagem defensiva. O cliente NUNCA insere directamente
//   (RLS sem INSERT) — só esta API, via service role.
// A listagem/gestão é feita no painel do admin via /api/data (error_reports).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

async function currentUid(): Promise<string | null> {
  try {
    const jar = await cookies()
    const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
    if (!session?.t) return null
    const su = await verifySupabaseToken(session.t)
    return su?.profile?.id || null
  } catch { return null }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'errors', 6, 60_000)
  if (limited) return limited
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>

  const message = String(body.message || '').slice(0, 500).trim()
  if (!message) return NextResponse.json({ ok: true }) // silencioso — nada útil para gravar
  const stack = String(body.stack || '').slice(0, 4000)
  const path = String(body.path || '').slice(0, 300)
  const userAgent = String(req.headers.get('user-agent') || '').slice(0, 300)
  const uid = await currentUid()

  try {
    await db().from('error_reports').insert({
      user_id: uid,
      path: path || null,
      message,
      stack: stack || null,
      user_agent: userAgent || null,
    } as never)
    return NextResponse.json({ ok: true })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) return NextResponse.json({ ok: true }) // sem BD — silencioso
    return NextResponse.json({ ok: true }) // nunca perturba o utilizador
  }
}
