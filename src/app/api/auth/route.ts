// Carsai LMS — API de autenticação (login, registo, sessão, logout)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { isDemoMode, demoLogin, demoRegister, verifySupabaseToken, getAnonClient, getAdminClient, db, findProfileByEmail } from '@/lib/server-db'
import { SESSION_COOKIE, encodeSession, decodeSession, sessionCookieOptions } from '@/lib/session'
import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function setSessionCookie(payload: Parameters<typeof encodeSession>[0]) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, encodeSession(payload), sessionCookieOptions())
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  if (action === 'login') {
    const { email, password } = body
    if (isDemoMode()) {
      const user = await demoLogin(email, password)
      if (!user) return NextResponse.json({ error: 'Credenciais inválidas' }, { status: 401 })
      await setSessionCookie({ u: user.id, demo: true, exp: Date.now() + 7 * 86400000 })
      return NextResponse.json({ profile: user.profile })
    }
    const anon = getAnonClient()
    if (!anon) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/#/wizard)' }, { status: 503 })
    const { data, error } = await anon.auth.signInWithPassword({ email, password })
    if (error || !data.session) return NextResponse.json({ error: error?.message || 'Credenciais inválidas' }, { status: 401 })
    const { data: profile } = await db().from('profiles').select('*').eq('id', data.user.id).maybeSingle()
    await setSessionCookie({
      u: data.user.id, t: data.session.access_token, r: data.session.refresh_token,
      exp: Date.now() + 7 * 86400000,
    })
    return NextResponse.json({ profile: profile || { id: data.user.id, email, role: 'student', full_name: data.user.user_metadata?.full_name || '' } })
  }

  if (action === 'register') {
    const { name, email, password } = body
    if (!name || !email || !password) return NextResponse.json({ error: 'Preencha todos os campos' }, { status: 400 })
    if (String(password).length < 6) return NextResponse.json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres' }, { status: 400 })
    if (isDemoMode()) {
      const dup = await findProfileByEmail(email)
      if (dup) return NextResponse.json({ error: 'Este e-mail já está registado' }, { status: 400 })
      const user = await demoRegister(name, email, password)
      await setSessionCookie({ u: user.id, demo: true, exp: Date.now() + 7 * 86400000 })
      return NextResponse.json({ profile: user.profile })
    }
    const anon = getAnonClient()
    if (!anon) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/#/wizard)' }, { status: 503 })
    const { data, error } = await anon.auth.signUp({ email, password, options: { data: { full_name: name } } })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    const uid = data.user?.id
    if (uid && data.session) {
      const admin = getAdminClient()!
      const { data: prof } = await admin.from('profiles').select('*').eq('id', uid).maybeSingle()
      if (!prof) await admin.from('profiles').upsert({ id: uid, full_name: name, email, role: 'student', status: 'active' })
      const { data: profile } = await db().from('profiles').select('*').eq('id', uid).maybeSingle()
      await setSessionCookie({ u: uid, t: data.session.access_token, r: data.session.refresh_token, exp: Date.now() + 7 * 86400000 })
      return NextResponse.json({ profile })
    }
    return NextResponse.json({ ok: true, needsConfirm: true, message: 'Verifique o seu e-mail para confirmar a conta.' })
  }

  if (action === 'logout') {
    const jar = await cookies()
    jar.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}

export async function GET() {
  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return NextResponse.json({ profile: null, demoMode: isDemoMode() })

  if (session.demo) {
    const { loadDemo } = await import('@/lib/demo-store')
    const profile = loadDemo().profiles.find((u) => (u as unknown as Profile).id === session.u) as unknown as Profile
    return NextResponse.json({ profile: profile || null, demoMode: true })
  }

  let user = session.t ? await verifySupabaseToken(session.t) : null
  if (!user && session.r) {
    try {
      const anon = getAnonClient()!
      const { data } = await anon.auth.refreshSession({ refresh_token: session.r })
      if (data.session) {
        await setSessionCookie({ u: session.u, t: data.session.access_token, r: data.session.refresh_token, exp: Date.now() + 7 * 86400000 })
        user = await verifySupabaseToken(data.session.access_token)
      }
    } catch { /* expirado */ }
  }
  if (!user) return NextResponse.json({ profile: null, demoMode: false })
  return NextResponse.json({ profile: user.profile, demoMode: false })
}
