// Carsai LMS — v2.35: Health check (monitorização)
// GET /api/health — público, sem dados pessoais: versão, latência da BD e uptime.
// Usado pelo workflow GitHub Actions (uptime.yml) e por qualquer monitor externo.
import { NextResponse } from 'next/server'
import { db, DbNotConfiguredError } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

const APP_VERSION = '2.110.0'

export async function GET() {
  const started = Date.now()
  let dbOk = false
  let dbError: string | null = null
  try {
    const client = db()
    const { error } = await client.from('site_settings').select('key', { head: true }).limit(1)
    if (error) dbError = error.message
    else dbOk = true
  } catch (e) {
    if (e instanceof DbNotConfiguredError) dbError = 'not_configured'
    else dbError = e instanceof Error ? e.message : 'db_error'
  }
  const dbMs = Date.now() - started
  const ok = dbOk
  return NextResponse.json(
    { ok, version: APP_VERSION, db: { ok: dbOk, ms: dbMs, error: dbError }, time: new Date().toISOString() },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  )
}
