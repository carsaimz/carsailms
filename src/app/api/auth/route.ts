// Carsai LMS — API de autenticação (login, registo, sessão, logout, recuperação de palavra-passe)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createHash, randomBytes } from 'crypto'
import { verifySupabaseToken, getAnonClient, getAdminClient, db, SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/server-db'
import { SESSION_COOKIE, encodeSession, decodeSession, sessionCookieOptions } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { sendWelcomeEmail, sendPasswordResetEmail } from '@/lib/mailer'
import { normalizeMailLang } from '@/lib/mail-strings'
import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function setSessionCookie(payload: Parameters<typeof encodeSession>[0]) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, encodeSession(payload), sessionCookieOptions())
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'auth', 30, 5 * 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  if (action === 'login') {
    const { email, password } = body
    const anon = getAnonClient()
    if (!anon) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const { data, error } = await anon.auth.signInWithPassword({ email, password })
    if (error || !data.session) return NextResponse.json({ error: error?.message || 'Credenciais inválidas' }, { status: 401 })
    // garante a linha profiles (auto-reparação de utilizadores "fantasma")
    const admin = getAdminClient()
    if (admin) {
      const { data: prof } = await admin.from('profiles').select('id').eq('id', data.user.id).maybeSingle()
      if (!prof) {
        await admin.from('profiles').upsert({
          id: data.user.id,
          full_name: String(data.user.user_metadata?.full_name || email.split('@')[0] || 'Utilizador'),
          email, role: 'student', status: 'active',
        })
      }
    }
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
    const anon = getAnonClient()
    if (!anon) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const lang = normalizeMailLang(body.lang)
    // v2.14: código de convite (referências) — resolvido antes de criar o perfil
    let referrer: { id: string; full_name: string } | null = null
    const refCode = String(body.ref || '').trim().toUpperCase()
    if (refCode) {
      try {
        const admin0 = getAdminClient()
        if (admin0) {
          const { data: ref } = await admin0.from('profiles').select('id, full_name').eq('referral_code', refCode).maybeSingle()
          referrer = (ref as { id: string; full_name: string } | null) || null
        }
      } catch { /* schema antigo — segue sem referência */ }
    }
    const { data, error } = await anon.auth.signUp({ email, password, options: { data: { full_name: name } } })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    const uid = data.user?.id
    if (uid && data.session) {
      const admin = getAdminClient()!
      const { data: prof } = await admin.from('profiles').select('*').eq('id', uid).maybeSingle()
      if (!prof) await admin.from('profiles').upsert({ id: uid, full_name: name, email, role: 'student', status: 'active', preferences: { language: lang }, ...(referrer ? { referred_by: referrer.id } : {}) })
      else if (referrer) await admin.from('profiles').update({ referred_by: referrer.id }).eq('id', uid).is('referred_by', null)
      // v2.14: bónus de referência — quem convidou +50, o novo aluno +20 (idempotente via add_points)
      if (referrer && referrer.id !== uid) {
        try {
          await admin.rpc('add_points', { p_user: referrer.id, p_action: 'referral', p_ref: uid, p_points: 50 })
          await admin.rpc('add_points', { p_user: uid, p_action: 'referral', p_ref: referrer.id, p_points: 20 })
          await admin.rpc('check_badges', { p_user: referrer.id })
          await admin.from('notifications').insert({
            user_id: referrer.id,
            title: '🎁 Novo aluno por convite',
            message: `${name} entrou na Carsai LMS com o seu convite (+50 pontos).`,
            link: '/student/referrals',
            type: 'referral',
          } as never)
        } catch { /* gamificação nunca bloqueia o registo */ }
      }
      const { data: profile } = await db().from('profiles').select('*').eq('id', uid).maybeSingle()
      await setSessionCookie({ u: uid, t: data.session.access_token, r: data.session.refresh_token, exp: Date.now() + 7 * 86400000 })
      void sendWelcomeEmail(email, name, lang) // e-mail de boas-vindas (silencioso se SMTP ausente)
      return NextResponse.json({ profile })
    }
    void sendWelcomeEmail(email, name, lang)
    return NextResponse.json({ ok: true, needsConfirm: true, message: 'Verifique o seu e-mail para confirmar a conta.' })
  }

  if (action === 'logout') {
    const jar = await cookies()
    jar.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
    return NextResponse.json({ ok: true })
  }

  // ── v2.20: OAuth (Google/GitHub) — o browser chega do provedor com tokens no
  // fragmento (#access_token=…); o cliente envia-os aqui para verificação.
  // verifySupabaseToken valida o token no Supabase e cria o perfil se faltar (auto-reparação).
  if (action === 'oauth') {
    const access = String(body.access_token || '')
    const refresh = String(body.refresh_token || '')
    if (!access) return NextResponse.json({ error: 'Token em falta' }, { status: 400 })
    const user = await verifySupabaseToken(access)
    if (!user) return NextResponse.json({ error: 'Token inválido ou expirado' }, { status: 401 })
    await setSessionCookie({ u: user.id, t: access, r: refresh, exp: Date.now() + 7 * 86400000 })
    return NextResponse.json({ profile: user.profile })
  }

  // ── Recuperação de palavra-passe (v2.7) ───────────────────────
  // Gera token de uso único (1 h), guarda apenas o hash e envia link por e-mail.
  if (action === 'forgot') {
    const limited = guard(req, 'forgot', 5, 15 * 60_000)
    if (limited) return limited
    const email = String(body.email || '').trim().toLowerCase()
    if (!email) return NextResponse.json({ error: 'Indique o seu e-mail' }, { status: 400 })
    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    // Resposta genérica sempre (não revela se o e-mail existe)
    const generic = { ok: true, message: 'Se o e-mail existir na plataforma, enviámos um link de recuperação.' }
    try {
      const { data: prof } = await admin.from('profiles').select('id, full_name, email, preferences').ilike('email', email).maybeSingle()
      if (!prof) return NextResponse.json(generic)
      const p = prof as Record<string, unknown>
      const prefs = (p.preferences && typeof p.preferences === 'object') ? p.preferences as Record<string, unknown> : {}
      const lang = normalizeMailLang(prefs.language)
      const token = randomBytes(32).toString('hex')
      const tokenHash = createHash('sha256').update(token).digest('hex')
      const expires = new Date(Date.now() + 3600_000).toISOString()
      // invalida tokens anteriores deste utilizador
      await admin.from('password_resets').update({ used_at: new Date().toISOString() }).eq('user_id', String(p.id)).is('used_at', null)
      const { error: insErr } = await admin.from('password_resets').insert({ user_id: p.id, token_hash: tokenHash, expires_at: expires })
      if (insErr) return NextResponse.json(generic)
      const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
      const resetUrl = `${base}/reset-password?token=${token}`
      void sendPasswordResetEmail(String(p.email || email), String(p.full_name || ''), resetUrl, lang)
    } catch { /* silencioso — resposta genérica já enviada abaixo */ }
    return NextResponse.json(generic)
  }

  // Define nova palavra-passe a partir do token recebido por e-mail
  if (action === 'reset') {
    const limited = guard(req, 'forgot', 10, 15 * 60_000)
    if (limited) return limited
    const { token, password } = body
    if (!token || !password) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })
    if (String(password).length < 6) return NextResponse.json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres' }, { status: 400 })
    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const tokenHash = createHash('sha256').update(String(token)).digest('hex')
    const { data: rec } = await admin.from('password_resets').select('id, user_id, expires_at, used_at').eq('token_hash', tokenHash).maybeSingle()
    const r = rec as Record<string, unknown> | null
    if (!r || r.used_at || new Date(String(r.expires_at)).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Link inválido ou expirado. Peça um novo link.' }, { status: 400 })
    }
    const { error: upErr } = await admin.auth.admin.updateUserById(String(r.user_id), { password: String(password) })
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 400 })
    await admin.from('password_resets').update({ used_at: new Date().toISOString() }).eq('id', String(r.id))
    await admin.from('password_resets').update({ used_at: new Date().toISOString() }).eq('user_id', String(r.user_id)).is('used_at', null)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}

export async function GET(req: NextRequest) {
  // ── v2.20: provedores OAuth activados no Supabase (para os botões da autenticação) ──
  if (new URL(req.url).searchParams.get('providers')) {
    const providers = { google: false, github: false }
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
          headers: { apikey: SUPABASE_ANON_KEY },
          cache: 'no-store',
        })
        if (r.ok) {
          const s = (await r.json()) as { external?: Record<string, boolean> }
          providers.google = !!s.external?.google
          providers.github = !!s.external?.github
        }
      } catch { /* indisponível → botões escondidos */ }
    }
    return NextResponse.json({ providers })
  }

  const jar = await cookies()
  const session = decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return NextResponse.json({ profile: null })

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
  if (!user) return NextResponse.json({ profile: null })
  return NextResponse.json({ profile: user.profile })
}
