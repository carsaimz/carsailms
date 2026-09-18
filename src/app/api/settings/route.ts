// Carsai LMS — Configurações do site (site_settings)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const SENSITIVE = ['chatbot_api_key', 'smtp_password', 'smtp_user', 'api_secret']
const PUBLIC_DEFAULTS: Record<string, unknown> = {
  site_name: 'Carsai LMS', site_tagline: 'Aprende hoje, lidera amanhã', primary_color: '#f97316',
  contact_email: 'carsaimozambique@gmail.com', support_email: 'carimosaidempinda@gmail.com', contact_phone: '', whatsapp: '', address: '', currency: 'MZN',
  payment_methods: [], facebook: '', instagram: '', youtube: '',
  github: '', linkedin: '', twitter: '', tiktok: '', telegram: '',
  installed: false,
  chatbot_enabled: true, site_description: '', logo_base64: null, become_instructor_info: '',
  terms_content: '', privacy_content: '',
  donation_goal: 0, donation_info: '',
}

async function isAdminUser() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return false
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    return su?.profile?.role === 'admin'
  }
  return false
}

export async function GET(req: NextRequest) {
  const limited = guard(req, 'settings', 120, 60_000)
  if (limited) return limited
  try {
    const admin = await isAdminUser()
     
    const res = await db().from('site_settings').select('*').then((r: any) => r)
    const rows = (res.data || []) as { key: string; value: unknown }[]
    const settings: Record<string, unknown> = { ...PUBLIC_DEFAULTS }
    for (const row of rows) {
      if (!admin && SENSITIVE.includes(row.key)) continue
      settings[row.key] = row.value
    }
    return NextResponse.json({ settings, notConfigured: false })
  } catch (e) {
    const notConfigured = e instanceof Error && e.message.startsWith('DB_NOT_CONFIGURED')
    return NextResponse.json({ settings: PUBLIC_DEFAULTS, notConfigured })
  }
}

export async function PUT(req: NextRequest) {
  const limited = guard(req, 'settings_put', 30, 60_000)
  if (limited) return limited
  if (!(await isAdminUser())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
  try {
    for (const [key, value] of Object.entries(body)) {
      await admin.from('site_settings').upsert({ key, value })
    }
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro' }, { status: 500 })
  }
}
