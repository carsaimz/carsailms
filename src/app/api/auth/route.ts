// Carsai Academy — API de autenticação (login, registo, sessão, logout, recuperação de palavra-passe)
import { NextRequest, NextResponse, after } from 'next/server'
import { cookies } from 'next/headers'
import { createHash, randomBytes } from 'crypto'
import { verifySupabaseToken, getAnonClient, getAdminClient, db, SUPABASE_URL, SUPABASE_ANON_KEY, type SessionUser } from '@/lib/server-db'
import { SESSION_COOKIE, MFA_COOKIE, encodeSession, decodeSession, sessionCookieOptions, sessionFromRequest, isAppRequest } from '@/lib/session'
import { guard, guardGlobal } from '@/lib/rate-limit'
import { sendWelcomeEmail, sendPasswordResetEmail, notifyReferralBonus } from '@/lib/mailer'
import { normalizeMailLang } from '@/lib/mail-strings'
import type { Profile } from '@/lib/types'
import { getSupabaseSecretKey } from '@/lib/env-supabase'

export const dynamic = 'force-dynamic'

async function setSessionCookie(payload: Parameters<typeof encodeSession>[0]) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, encodeSession(payload), sessionCookieOptions())
}

// ─── v2.24: MFA TOTP (GoTrue REST) ──────────────────────────────
// Activar/verificar/desactivar 2FA e o 2.º passo do login. O cliente nunca
// guarda tokens — tudo circula em cookies assinados httpOnly.

const mfaFactorCache = new Map<string, { t: number; enrolled: boolean }>()

function serviceKey(): string {
  return getSupabaseSecretKey()
}

async function goTrue(path: string, opts: { method?: string; token?: string; service?: boolean; body?: unknown } = {}) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  const headers: Record<string, string> = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }
  if (opts.service && serviceKey()) headers.Authorization = `Bearer ${serviceKey()}`
  else if (opts.token) headers.Authorization = `Bearer ${opts.token}`
  try {
    return await fetch(`${SUPABASE_URL}/auth/v1${path}`, {
      method: opts.method || 'POST',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    })
  } catch { return null }
}

/** v2.39.3: extrai a causa REAL de uma resposta GoTrue — nunca mais "MFA_FAILED" cego.
 *  Consume o corpo (text) com tolerância a corpos não-JSON (proxy/HTML) e devolve
 *  códigos estáveis que o cliente traduz: MFA_NETWORK, MFA_DISABLED, MFA_INVALID_CODE,
 *  MFA_HTTP_<status>: <detalhe>. */
async function mfaErrFrom(r: Response | null): Promise<string> {
  if (!r) return 'MFA_NETWORK'
  let raw = ''
  try { raw = await r.text() } catch { /* corpo já consumido ou vazio */ }
  let j: Record<string, unknown> | null = null
  try { j = raw ? JSON.parse(raw) as Record<string, unknown> : null } catch { /* corpo não-JSON */ }
  const pick = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '')
  const msg = pick(j?.msg) || pick(j?.message) || pick(j?.error_description)
    || pick(j?.error_code) || pick((j as Record<string, unknown> | null)?.error)
  const numCode = typeof j?.code === 'number' ? j.code : (typeof j?.code === 'string' && /^\d{3}$/.test(j.code) ? Number(j.code) : NaN)
  if (/invalid totp|invalid code|totp_invalid|Invalid TOTP/i.test(msg)) return 'MFA_INVALID_CODE'
  if (/mfa.?disab|not enabled|disallowed|feature.*not.*enabl/i.test(msg)) return 'MFA_DISABLED'
  // v2.46.1: 404 do ROUTER do GoTrue ("404 page not found" em texto puro, sem JSON)
  // = o serviço Auth deste projecto NÃO tem as rotas MFA (build antigo) —
  // código estável para o cliente mostrar instruções claras em vez do erro cru
  if (r.status === 404 && !j && /404 page not found/i.test(raw)) return 'MFA_UNAVAILABLE'
  const status = Number.isFinite(numCode) ? numCode : r.status
  const detail = msg || (raw && !j ? raw.slice(0, 140) : '')
  return `MFA_HTTP_${status}${detail ? `: ${detail}` : ''}`
}

/** v2.138 (AG): quantos códigos de recuperação continuam disponíveis (não usados) */
async function recoveryCodesLeft(uid: string): Promise<number> {
  try {
    const { data } = await db().from('profiles').select('preferences').eq('id', uid).maybeSingle()
    const prefs = (data as { preferences?: Record<string, unknown> } | null)?.preferences
    const rec = (prefs && typeof prefs === 'object' ? prefs as Record<string, unknown> : {}).mfa_recovery
    const list = (rec && typeof rec === 'object' ? rec as { codes?: { used_at?: string | null }[] } : {}).codes || []
    return list.filter((c) => !c.used_at).length
  } catch { return 0 }
}

/** O utilizador tem factores TOTP verificados? (cache 5 min; via service role) */
async function hasVerifiedMfa(uid: string): Promise<boolean> {
  const hit = mfaFactorCache.get(uid)
  if (hit && Date.now() - hit.t < 5 * 60_000) return hit.enrolled
  let enrolled = false
  try {
    const r = await goTrue(`/admin/mfa/factors?user_id=${encodeURIComponent(uid)}`, { method: 'GET', service: true })
    if (r?.ok) {
      const j = (await r.json()) as { factors?: { status?: string; verified?: boolean }[] }
      enrolled = (j.factors || []).some((f) => f.status === 'verified' || f.verified === true)
    }
  } catch { /* indisponível → assume sem MFA */ }
  mfaFactorCache.set(uid, { t: Date.now(), enrolled })
  return enrolled
}

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'auth', 30, 5 * 60_000)
  if (limited) return limited
  const body = await req.json().catch(() => ({}))
  const action = body.action as string

  // v2.155 (CA): validação do código de referência do registo — o campo é
  // opcional, mas confirma em tempo real se o convite existe. Sem enumeração:
  // 12 pedidos/minuto/IP (além do tecto global de auth) e a resposta só
  // devolve o PRIMEIRO nome de quem convidou quando o código é válido.
  if (action === 'check-ref') {
    const limitedRef = guard(req, 'check-ref', 12, 60_000)
    if (limitedRef) return limitedRef
    const refCodeIn = String(body.ref || '').trim().toUpperCase()
    if (!refCodeIn) return NextResponse.json({ valid: false, name: '' })
    try {
      const admin0 = getAdminClient()
      const { data } = admin0
        ? await admin0.from('profiles').select('full_name').eq('referral_code', refCodeIn).maybeSingle()
        : { data: null }
      const fullName = ((data as { full_name?: string } | null)?.full_name || '').trim()
      return NextResponse.json({ valid: !!fullName, name: fullName.split(/\s+/)[0] || '' })
    } catch { return NextResponse.json({ valid: false, name: '' }) }
  }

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
    // v2.24: MFA — com TOTP verificado, o login exige o 2.º passo (código da app)
    if (await hasVerifiedMfa(data.user.id)) {
      const pre = {
        u: data.user.id, t: data.session.access_token, r: data.session.refresh_token,
        exp: Date.now() + 10 * 60_000, k: 'mfa',
      } as const
      const jar0 = await cookies()
      jar0.set(MFA_COOKIE, encodeSession(pre), { ...sessionCookieOptions(), maxAge: 600 })
      // v2.27: app nativa não guarda cookies cross-origin → pré-sessão vai na resposta
      return NextResponse.json({ mfa_required: true, ...(isAppRequest(req) ? { mfa_token: encodeSession(pre) } : {}) })
    }
    const sessPayload = {
      u: data.user.id, t: data.session.access_token, r: data.session.refresh_token,
      exp: Date.now() + 7 * 86400000,
    }
    await setSessionCookie(sessPayload)
    // v2.27: app nativa — devolve a sessão assinada (guarda em localStorage + Bearer)
    return NextResponse.json({
      profile: profile || { id: data.user.id, email, role: 'student', full_name: data.user.user_metadata?.full_name || '' },
      ...(isAppRequest(req) ? { session: encodeSession(sessPayload) } : {}),
    })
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
            message: `${name} entrou na Carsai Academy com o seu convite (+50 pontos).`,
            link: '/student/referrals',
            type: 'referral',
          } as never)
          // v2.159 (DK): o convidante recebe TAMBÉM o e-mail «convite aceite»
          void notifyReferralBonus(referrer.id, name)
        } catch { /* gamificação nunca bloqueia o registo */ }
      }
      const { data: profile } = await db().from('profiles').select('*').eq('id', uid).maybeSingle()
      const regPayload = { u: uid, t: data.session.access_token, r: data.session.refresh_token, exp: Date.now() + 7 * 86400000 }
      await setSessionCookie(regPayload)
      void sendWelcomeEmail(email, name, lang) // e-mail de boas-vindas (silencioso se SMTP ausente)
      // v2.145 (BC): criação de conta registada na auditoria (actividade completa)
      try { await admin.from('activity_logs').insert({ user_id: uid, user_name: name, action: 'account.created', details: `Registo via e-mail (${lang})`, created_at: new Date().toISOString() } as never) } catch { /* auditoria nunca bloqueia */ }
      // v2.101: Discord NÃO recebe eventos individuais (regra: só notícias públicas)
      return NextResponse.json({ profile, ...(isAppRequest(req) ? { session: encodeSession(regPayload) } : {}) })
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
    const oaPayload = { u: user.id, t: access, r: refresh, exp: Date.now() + 7 * 86400000 }
    await setSessionCookie(oaPayload)
    return NextResponse.json({ profile: user.profile, ...(isAppRequest(req) ? { session: encodeSession(oaPayload) } : {}) })
  }

  // ── Recuperação de palavra-passe (v2.7) ───────────────────────
  // Gera token de uso único (1 h), guarda apenas o hash e envia link por e-mail.
  if (action === 'forgot') {
    const limited = await guardGlobal(req, 'forgot', 5, 15 * 60_000)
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
      // v2.43: AGUARDA o envio e reporta se o correio está configurado — antes
      // era fire-and-forget e o utilizador ficava à espera de um e-mail que
      // nunca chegava quando o SMTP não estava configurado
      const mail = await sendPasswordResetEmail(String(p.email || email), String(p.full_name || ''), resetUrl, lang)
      return NextResponse.json({ ...generic, mailSent: !!mail.ok, mailConfigured: mail.error !== 'SMTP_NOT_CONFIGURED' })
    } catch { /* silencioso — resposta genérica já enviada abaixo */ }
    return NextResponse.json(generic)
  }

  // Define nova palavra-passe a partir do token recebido por e-mail
  if (action === 'reset') {
    const limited = await guardGlobal(req, 'forgot', 10, 15 * 60_000)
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

  // ── v2.43: admin define a palavra-passe de QUALQUER utilizador ──
  // (Requisito: "e-mail de reset nunca chega → admin deve poder mudar senha")
  if (action === 'admin_set_password') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const adminCheck = getAdminClient()
    if (!adminCheck) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const { data: meRow } = await adminCheck.from('profiles').select('role').eq('id', session.u).maybeSingle()
    if ((meRow as unknown as { role?: string } | null)?.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const { user_id, password } = body
    if (!user_id || !password) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })
    if (String(password).length < 6) return NextResponse.json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres' }, { status: 400 })
    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const { error: upErr } = await admin.auth.admin.updateUserById(String(user_id), { password: String(password) })
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 400 })
    try {
      await admin.from('audit_logs').insert({
        action: 'admin_set_password', actor_id: session.u, target_type: 'profiles',
        target_id: String(user_id), details: 'Palavra-passe redefinida pelo admin',
      } as never)
    } catch { /* tabela opcional */ }
    return NextResponse.json({ ok: true })
  }

  // ── v2.24: MFA TOTP — activação, verificação no login, desactivação ──
  if (action === 'mfa_status') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    return NextResponse.json({ enrolled: await hasVerifiedMfa(session.u), recovery_left: await recoveryCodesLeft(session.u) })
  }

  // ── v2.138 (AG): códigos de recuperação do 2FA ──────────────────────
  // 10 códigos de uso único (XXXX-XXXX) gerados no servidor; só o HASH
  // sha256 fica em profiles.preferences.mfa_recovery — o código em claro
  // é mostrado UMA vez na resposta. Servem para entrar quando o telefone
  // com a aplicação autenticadora não está disponível.
  if (action === 'mfa_recovery_generate') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    if (!(await hasVerifiedMfa(session.u))) return NextResponse.json({ error: 'MFA_NO_FACTOR' }, { status: 400 })
    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const codes: string[] = []
    const hashed: { h: string; used_at: string | null }[] = []
    for (let i = 0; i < 10; i++) {
      const core = randomBytes(4).toString('hex').toUpperCase() // 8 hex
      codes.push(`${core.slice(0, 4)}-${core.slice(4)}`)
      hashed.push({ h: createHash('sha256').update(core).digest('hex'), used_at: null })
    }
    const { data: cur } = await admin.from('profiles').select('preferences').eq('id', session.u).maybeSingle()
    const prefs = (cur as { preferences?: Record<string, unknown> } | null)?.preferences
    const next = { ...((prefs && typeof prefs === 'object') ? prefs as Record<string, unknown> : {}), mfa_recovery: { generated_at: new Date().toISOString(), codes: hashed } }
    const { error: upErr } = await admin.from('profiles').update({ preferences: next }).eq('id', session.u)
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 })
    return NextResponse.json({ codes, left: codes.length })
  }

  if (action === 'mfa_enroll') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const r = await goTrue('/mfa/factors', { token: session.t, body: { factor_type: 'totp', friendly_name: 'Carsai Academy' } })
    if (!r?.ok) {
      // v2.39.3: causa real — MFA desactivado no Supabase, token expirado, rede, etc.
      return NextResponse.json({ error: await mfaErrFrom(r) }, { status: 400 })
    }
    const j = await r.json().catch(() => null)
    const e = j as { id?: string; totp?: { qr_code?: string; secret?: string } } | null
    if (!e?.id || !e.totp?.qr_code) {
      return NextResponse.json({ error: 'MFA_HTTP_200: resposta inesperada — sem QR/secret do factor TOTP' }, { status: 400 })
    }
    return NextResponse.json({ factor_id: e.id, qr_code: e.totp.qr_code, secret: e.totp?.secret })
  }

  if (action === 'mfa_verify') {
    // activação: challenge + verify do factor criado em mfa_enroll
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const factorId = String(body.factor_id || '')
    const code = String(body.code || '').replace(/\s+/g, '')
    if (!factorId || !/^\d{6}$/.test(code)) return NextResponse.json({ error: 'MFA_INVALID_CODE' }, { status: 400 })
    const ch = await goTrue('/mfa/challenge', { token: session.t, body: { factor_id: factorId } })
    if (!ch?.ok) return NextResponse.json({ error: await mfaErrFrom(ch) }, { status: 400 })
    const chj = await ch.json().catch(() => null) as { id?: string } | null
    if (!chj?.id) return NextResponse.json({ error: 'MFA_HTTP_200: challenge sem id' }, { status: 400 })
    const vf = await goTrue(`/mfa/factors/${encodeURIComponent(factorId)}/verify`, { token: session.t, body: { challenge_id: chj.id, code } })
    if (!vf?.ok) return NextResponse.json({ error: await mfaErrFrom(vf) }, { status: 400 })
    mfaFactorCache.delete(session.u)
    await setSessionCookie({ u: session.u, t: session.t, r: session.r, exp: Date.now() + 7 * 86400000, a2: Date.now() })
    return NextResponse.json({ ok: true })
  }

  if (action === 'mfa_login_verify') {
    // 2.º passo do login: verifica o código TOTP com a pré-sessão AAL1 (cookie curto
    // no browser; token na resposta do login quando é a app nativa — v2.27)
    const jar = await cookies()
    const pre = (isAppRequest(req) && body.mfa_token)
      ? decodeSession(String(body.mfa_token))
      : decodeSession(jar.get(MFA_COOKIE)?.value)
    if (!pre || pre.k !== 'mfa' || !pre.t) {
      return NextResponse.json({ error: 'MFA_SESSION_EXPIRED' }, { status: 401 })
    }
    const code = String(body.code || '').replace(/\s+/g, '')
    // v2.138 (AG): código de RECUPERAÇÃO (XXXX-XXXX) em vez do TOTP de 6 dígitos —
    // quando o telefone com a aplicação autenticadora não está disponível.
    // Formato ≠ 6 dígitos → caminho de recuperação: hash sha256 comparado com
    // profiles.preferences.mfa_recovery; um código só serve uma vez (used_at).
    if (!/^\d{6}$/.test(code)) {
      const core = code.replace(/-/g, '').toUpperCase()
      if (!/^[A-Z0-9]{8}$/.test(core)) return NextResponse.json({ error: 'MFA_INVALID_CODE' }, { status: 400 })
      const h = createHash('sha256').update(core).digest('hex')
      const admin = getAdminClient()
      if (!admin) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
      const { data: prof } = await admin.from('profiles').select('preferences').eq('id', pre.u).maybeSingle()
      const prefs = (prof as { preferences?: Record<string, unknown> } | null)?.preferences
      const rec = (prefs && typeof prefs === 'object' ? prefs as Record<string, unknown> : {}).mfa_recovery
      const list = (rec && typeof rec === 'object' ? rec as { codes?: { h?: string; used_at?: string | null }[] } : {}).codes || []
      const hit = list.find((c) => c.h === h && !c.used_at)
      if (!hit) return NextResponse.json({ error: 'MFA_INVALID_CODE' }, { status: 401 })
      hit.used_at = new Date().toISOString()
      const nextPrefs = { ...((prefs && typeof prefs === 'object') ? prefs as Record<string, unknown> : {}) }
      nextPrefs.mfa_recovery = { ...(rec as Record<string, unknown>), codes: list }
      await admin.from('profiles').update({ preferences: nextPrefs }).eq('id', pre.u)
      // a pré-sessão AAL1 traz o access_token do 1.º passo (palavra-passe) —
      // válido no Supabase; basta promovê-la a sessão completa com a2
      const su = await verifySupabaseToken(pre.t)
      if (!su) return NextResponse.json({ error: 'MFA_SESSION_EXPIRED' }, { status: 401 })
      if (!isAppRequest(req)) jar.set(MFA_COOKIE, '', { path: '/', maxAge: 0 })
      const recPayload = { u: pre.u, t: pre.t, r: pre.r || '', exp: Date.now() + 7 * 86400000, a2: Date.now() }
      await setSessionCookie(recPayload)
      return NextResponse.json({ profile: su.profile, recovery_used: true, ...(isAppRequest(req) ? { session: encodeSession(recPayload) } : {}) })
    }
    let fid = String(body.factor_id || pre.f || '')
    if (!fid) {
      const r = await goTrue(`/admin/mfa/factors?user_id=${encodeURIComponent(pre.u)}`, { method: 'GET', service: true })
      const j = r ? await r.json().catch(() => null) : null
      const f = ((j?.factors || []) as { id?: string; status?: string }[]).find((x) => x.status === 'verified')
      fid = String(f?.id || '')
    }
    if (!fid) return NextResponse.json({ error: 'MFA_NO_FACTOR' }, { status: 400 })
    const ch = await goTrue('/mfa/challenge', { token: pre.t, body: { factor_id: fid } })
    if (!ch?.ok) return NextResponse.json({ error: await mfaErrFrom(ch) }, { status: 401 })
    const chj = await ch.json().catch(() => null) as { id?: string } | null
    if (!chj?.id) return NextResponse.json({ error: 'MFA_HTTP_200: challenge sem id' }, { status: 401 })
    const vf = await goTrue(`/mfa/factors/${encodeURIComponent(fid)}/verify`, { token: pre.t, body: { challenge_id: chj.id, code } })
    if (!vf?.ok) return NextResponse.json({ error: await mfaErrFrom(vf) }, { status: 401 })
    // o verify devolve nova sessão com AAL2 (amr inclui mfa/totp)
    const vj = await vf.json().catch(() => null)
    const tok = (vj || {}) as { access_token?: string; refresh_token?: string; token?: { access_token?: string; refresh_token?: string }; session?: { access_token?: string; refresh_token?: string } }
    const at = tok.access_token || tok.token?.access_token || tok.session?.access_token || pre.t
    const rt = tok.refresh_token || tok.token?.refresh_token || tok.session?.refresh_token || pre.r
    mfaFactorCache.delete(pre.u)
    const su = await verifySupabaseToken(at)
    if (!su) return NextResponse.json({ error: 'Sessão inválida' }, { status: 401 })
    if (!isAppRequest(req)) jar.set(MFA_COOKIE, '', { path: '/', maxAge: 0 })
    const mfaPayload = { u: pre.u, t: at, r: rt, exp: Date.now() + 7 * 86400000, a2: Date.now() }
    await setSessionCookie(mfaPayload)
    return NextResponse.json({ profile: su.profile, ...(isAppRequest(req) ? { session: encodeSession(mfaPayload) } : {}) })
  }

  if (action === 'mfa_cancel') {
    const jar = await cookies()
    jar.set(MFA_COOKIE, '', { path: '/', maxAge: 0 })
    return NextResponse.json({ ok: true })
  }

  // ── v2.138 (AJ): alterar palavra-passe SEM sair da conta ────────────
  // Verifica a palavra-passe actual (signInWithPassword — como o reset por
  // e-mail faz), define a nova via admin API e revoga as OUTRAS sessões
  // (scope=others) — a sessão actual continua válida.
  if (action === 'change_password') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    const bearer = await sessionFromRequest()
    const s = bearer ?? session
    if (!s?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const current = String(body.current_password || '')
    const next = String(body.password || '')
    if (!current || next.length < 6) return NextResponse.json({ error: 'A palavra-passe deve ter pelo menos 6 caracteres' }, { status: 400 })
    const anon = getAnonClient()
    if (!anon) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const { data: prof } = await db().from('profiles').select('email').eq('id', s.u).maybeSingle()
    const email = (prof as { email?: string } | null)?.email
    if (!email) return NextResponse.json({ error: 'Conta não encontrada' }, { status: 404 })
    const chk = await anon.auth.signInWithPassword({ email, password: current })
    if (chk.error) return NextResponse.json({ error: 'WRONG_PASSWORD' }, { status: 401 })
    const admin = getAdminClient()
    if (!admin) return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    const { error: upErr } = await admin.auth.admin.updateUserById(s.u, { password: next })
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 400 })
    // revoga as restantes sessões (todos os refresh tokens excepto o actual)
    try { await fetch(`${SUPABASE_URL}/auth/v1/logout?scope=others`, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY || '', Authorization: `Bearer ${s.t}` }, body: '{}' }) } catch { /* best-effort */ }
    return NextResponse.json({ ok: true })
  }

  // ── v2.138 (AI): terminar sessão em TODOS os dispositivos ───────────
  // POST /auth/v1/logout?scope=global com o token do utilizador revoga TODOS
  // os refresh tokens da conta: os outros dispositivos falham o refresh no
  // próximo me() e voltam ao ecrã de login. A sessão actual também sai.
  if (action === 'logout_everywhere') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    const bearer = await sessionFromRequest()
    const s = bearer ?? session
    if (!s?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    if (SUPABASE_URL) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout?scope=global`, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY || '', Authorization: `Bearer ${s.t}` }, body: '{}' })
      } catch { /* best-effort — o cookie local é limpo na mesma */ }
    }
    const jar = await cookies()
    jar.set(SESSION_COOKIE, '', { path: '/', maxAge: 0 })
    jar.set(MFA_COOKIE, '', { path: '/', maxAge: 0 })
    return NextResponse.json({ ok: true })
  }

  if (action === 'mfa_disable') {
    const session = decodeSession((await cookies()).get(SESSION_COOKIE)?.value)
    if (!session) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    if (!serviceKey()) return NextResponse.json({ error: 'Desactivar o 2FA requer a chave service/secret do Supabase' }, { status: 400 })
    const r = await goTrue(`/admin/mfa/factors?user_id=${encodeURIComponent(session.u)}`, { method: 'GET', service: true })
    const j = r ? await r.json().catch(() => null) : null
    const factors = ((j?.factors || []) as { id?: string; status?: string; verified?: boolean }[]).filter((f) => f.status === 'verified' || f.verified === true)
    for (const f of factors) {
      if (f.id) await goTrue(`/admin/mfa/factors/${encodeURIComponent(f.id)}`, { method: 'DELETE', service: true })
    }
    mfaFactorCache.delete(session.u)
    await setSessionCookie({ u: session.u, t: session.t, r: session.r, exp: Date.now() + 7 * 86400000 })
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}

/**
 * v2.135: heartbeat de INATIVIDADE — grava preferences.last_seen_at (throttle
 * 60 min por sessão, corre em segundo plano via after(); nunca atrasa a
 * resposta). Quando a conta volta a ter actividade, limpa os avisos de
 * inatividade já enviados (v2.167: preferences.inactivity_last_email e o
 * legado inactivity_notified) para que o cron «7 em 7 dias» recomece do zero.
 */
function touchLastSeenInBackground(user: SessionUser): void {
  if (!user?.id) return
  after(async () => {
    try {
      const prefs = { ...((user.profile?.preferences && typeof user.profile.preferences === 'object') ? user.profile.preferences as Record<string, unknown> : {}) }
      const last = typeof prefs.last_seen_at === 'string' ? Date.parse(prefs.last_seen_at) : 0
      const notified = (prefs.inactivity_notified && typeof prefs.inactivity_notified === 'object') ? prefs.inactivity_notified as Record<string, string> : null
      const emailed = typeof prefs.inactivity_last_email === 'string' ? prefs.inactivity_last_email : null
      if (Date.now() - (last || 0) < 60 * 60_000 && !notified && !emailed) return // throttle 1 h (sem avisos a limpar)
      prefs.last_seen_at = new Date().toISOString()
      if (notified) delete prefs.inactivity_notified // voltou — cron recomeça a contar do zero
      if (emailed) delete prefs.inactivity_last_email // v2.167 (EK): idem no marcador novo
      await db().from('profiles').update({ preferences: prefs }).eq('id', user.id)
    } catch { /* heartbeat é best-effort */ }
  })
}

export async function GET(req: NextRequest) {
  // ── v2.20: provedores OAuth activados no Supabase (para os botões da autenticação) ──
  // v2.95: devolve TODOS os providers que o Supabase reporta como activos
  // (Requisito: «só quando activados») — o login social é sempre via
  // Supabase third-party OAuth; os botões aparecem sozinhos quando o requisito
  // activa o provedor na consola. Lista fechada = chaves estranhas nunca passam.
  if (new URL(req.url).searchParams.get('providers')) {
    const SAFE: Record<string, string> = {
      google: 'Google', github: 'GitHub', facebook: 'Facebook', apple: 'Apple',
      azure: 'Microsoft', gitlab: 'GitLab', bitbucket: 'Bitbucket', discord: 'Discord',
      linkedin_oidc: 'LinkedIn', keycloak: 'Keycloak', twitter: 'X (Twitter)',
      spotify: 'Spotify', twitch: 'Twitch', workos: 'WorkOS', figma: 'Figma',
    }
    const providers: Record<string, boolean> = {}
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const r = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
          headers: { apikey: SUPABASE_ANON_KEY },
          cache: 'no-store',
        })
        if (r.ok) {
          const s = (await r.json()) as { external?: Record<string, boolean> }
          for (const [k, on] of Object.entries(s.external || {})) {
            if (SAFE[k] && on === true) providers[k] = true
          }
        }
      } catch { /* indisponível → botões escondidos */ }
    }
    // v2.27: authorize_base acompanha a resposta — a app nativa (bundle sem env)
    // precisa dele para iniciar o fluxo OAuth
    return NextResponse.json({ providers, authorize_base: SUPABASE_URL || '' })
  }

  const jar = await cookies()
  // v2.27: app nativa envia a sessão no header Authorization (sem cookies)
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return NextResponse.json({ profile: null })

  let user = session.t ? await verifySupabaseToken(session.t) : null
  if (!user && session.r) {
    try {
      const anon = getAnonClient()!
      const { data } = await anon.auth.refreshSession({ refresh_token: session.r })
      if (data.session) {
        const refPayload = { u: session.u, t: data.session.access_token, r: data.session.refresh_token, exp: Date.now() + 7 * 86400000 }
        await setSessionCookie(refPayload)
        user = await verifySupabaseToken(data.session.access_token)
        if (user && isAppRequest(req)) {
          touchLastSeenInBackground(user)
          return NextResponse.json({ profile: user.profile, session: encodeSession(refPayload) })
        }
      }
    } catch { /* expirado */ }
  }
  if (!user) return NextResponse.json({ profile: null })
  touchLastSeenInBackground(user)
  return NextResponse.json({ profile: user.profile })
}
