// Carsai LMS — entrada na escola: autenticação completa com desenho novo.
// Split-screen: banda de tinta com a voz da marca (desktop) + formulário sobre papel.
// Fluxos: login, registo (com código de convite), esqueceu, confirmação de
// e-mail, 2.º passo TOTP (com códigos de recuperação) e provedores OAuth.
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, navigateToArea, urlFor } from '@/store/app'
import { APP_BUNDLE, API_BASE, setAppSession } from '@/lib/app-shell'
import { wasHeadInjection } from '@/lib/inject-head'
import { maintenanceActive } from '@/lib/maintenance'
import { Btn, Field, Input, cx, Tabs, Check } from '@/ui/pieces'
import { Brand, BrandMark, Sym, VOICE } from '@/ui/brand'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'

function oauthStart(provider: string, authorizeBase: string, redirectTarget: string) {
  if (!authorizeBase) return
  try { if (redirectTarget) sessionStorage.setItem('carsai:oauth-redirect', redirectTarget) } catch { /* ignore */ }
  if (APP_BUNDLE) {
    // na app nativa: janela InAppBrowser com ponte de sessão (mesma origem do site)
    type InAppRef = { close?: () => void; executeScript?: (o: { code: string }, cb: (r: unknown) => void) => void }
    const iab = (window as unknown as { cordova?: { InAppBrowser?: { open: (u: string, t: string, o: string) => InAppRef | null } } }).cordova?.InAppBrowser
    if (!iab) return
    const redirect = encodeURIComponent(`${API_BASE}/auth?src=app-oauth`)
    const browser = iab.open(`${authorizeBase}/auth/v1/authorize?provider=${provider}&redirect_to=${redirect}`, '_blank', 'location=yes,zoom=no,toolbar=yes')
    if (!browser) return
    let done = false
    const poll = window.setInterval(() => {
      try {
        browser.executeScript?.({ code: "window.localStorage.getItem('carsai:app-oauth-session') || ''" }, (res) => {
          const val = Array.isArray(res) ? String(res[0] || '') : String(res || '')
          if (val && val.length > 10 && !done) {
            done = true
            window.clearInterval(poll)
            try { browser.executeScript?.({ code: "window.localStorage.removeItem('carsai:app-oauth-session')" }, () => {}) } catch { /* ignore */ }
            setAppSession(val)
            try { browser.close?.() } catch { /* ignore */ }
            void (async () => {
              await useApp.getState().loadSession()
              const p = useApp.getState().profile
              if (p) navigateToArea(p.role, redirectTarget)
            })()
          }
        })
      } catch { /* janela fechada */ }
    }, 900)
    window.setTimeout(() => window.clearInterval(poll), 5 * 60_000)
    return
  }
  window.location.assign(`${authorizeBase}/auth/v1/authorize?provider=${provider}&redirect_to=${encodeURIComponent(window.location.origin + '/')}`)
}

const OAUTH_STYLE: Record<string, { label: string; bg: string; fg: string; glyph: string }> = {
  google: { label: 'Google', bg: '#ffffff', fg: '#1F1D1A', glyph: 'G' },
  github: { label: 'GitHub', bg: '#201D19', fg: '#F2EDE4', glyph: 'GH' },
  facebook: { label: 'Facebook', bg: '#1877F2', fg: '#ffffff', glyph: 'f' },
  apple: { label: 'Apple', bg: '#201D19', fg: '#F2EDE4', glyph: '' },
  azure: { label: 'Microsoft', bg: '#ffffff', fg: '#1F1D1A', glyph: 'MS' },
  gitlab: { label: 'GitLab', bg: '#ffffff', fg: '#1F1D1A', glyph: 'GL' },
  linkedin: { label: 'LinkedIn', bg: '#0A66C2', fg: '#ffffff', glyph: 'in' },
  discord: { label: 'Discord', bg: '#5865F2', fg: '#ffffff', glyph: 'D' },
}

export function AuthPage({ tab: initialTab, redirect: redirectParam }: { tab?: string; redirect?: string }) {
  const { t, lang } = useI18n()
  const { profile, sessionLoaded, loadSession, refreshSession, navigate, route } = useApp()
  const [tab, setTab] = useState(initialTab === 'register' ? 'register' : 'login')
  const [mode, setMode] = useState<'form' | 'forgot' | 'forgotSent' | 'verifyEmail'>('form')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [oauth, setOauth] = useState<{ providers: Record<string, boolean>; authorize_base: string } | null>(null)
  const [oauthError, setOauthError] = useState('')
  const [mfaStep, setMfaStep] = useState(false)
  const [mfaCode, setMfaCode] = useState('')
  const [mfaToken, setMfaToken] = useState('')
  const [mfaRec, setMfaRec] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const redirectTarget = redirectParam || route.params.redirect || ''
  const [refCode, setRefCode] = useState(String(route.params.ref || '').trim().toUpperCase())
  const [refState, setRefState] = useState<'idle' | 'checking' | 'ok' | 'bad'>('idle')
  const [refName, setRefName] = useState('')
  const [pwdShow, setPwdShow] = useState(false)
  const [capsOn, setCapsOn] = useState(false)
  const loggedIn = sessionLoaded && !!profile

  useEffect(() => { if (sessionLoaded && !profile) refreshSession() /* eslint-disable-line */ }, [])

  useEffect(() => {
    api.authProviders().then(setOauth).catch(() => setOauth({ providers: {}, authorize_base: '' }))
    const id = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem('carsai:oauth-error')
        if (saved) {
          setOauthError(saved === '1' ? (t('au.oauthFailed') || 'Falha na autenticação') : saved)
          sessionStorage.removeItem('carsai:oauth-error')
        }
      } catch { /* ignore */ }
    }, 0)
    return () => window.clearTimeout(id)
  }, [t])

  useEffect(() => {
    if (sessionLoaded && profile) navigateToArea(profile.role, redirectTarget)
  }, [sessionLoaded, profile]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (tab !== 'register') return
    const code = refCode.trim().toUpperCase()
    if (!code) { setRefState('idle'); setRefName(''); return }
    setRefState('checking')
    const id = window.setTimeout(async () => {
      try {
        const r = await api.auth('check-ref', { ref: code })
        setRefState(r.valid ? 'ok' : 'bad')
        setRefName(r.name || '')
      } catch { setRefState('idle') }
    }, 600)
    return () => window.clearTimeout(id)
  }, [refCode, tab])

  const finishLogin = async (p: { role?: string } | null | undefined) => {
    if (!p) throw new Error(t('au.noSession') || 'sem sessão')
    if (p.role !== 'admin' && maintenanceActive(useApp.getState().settings)) {
      try { await useApp.getState().logout() } catch { /* ignore */ }
      throw new Error(t('maint.loginBlocked') || 'Em manutenção')
    }
    useApp.setState({ profile: p as never })
    toast.success(t('au.sessionStarted') || 'Sessão iniciada')
    navigateToArea(p.role || 'student', redirectTarget)
    if (wasHeadInjection()) window.location.reload()
  }

  const submit = async () => {
    setError('')
    if (tab === 'register' && !acceptTerms) { setError(t('au.termsRequired') || 'Aceita os termos para continuar'); return }
    setBusy(true)
    try {
      const res = await api.auth(tab === 'login' ? 'login' : 'register', {
        ...form, lang,
        ...(tab === 'register' && refCode.trim() ? { ref: refCode.trim().toUpperCase() } : {}),
      })
      if (res.mfa_required) { setMfaToken(res.mfa_token || ''); setMfaStep(true); return }
      if (res.needsConfirm) { setMode('verifyEmail'); return }
      let p = res.profile ?? undefined
      if (!p) { await loadSession(); p = useApp.getState().profile ?? undefined }
      await finishLogin(p)
    } catch (e) {
      setError(e instanceof Error ? e.message : (t('c.error') || 'Erro'))
    } finally { setBusy(false) }
  }

  const verifyMfa = async () => {
    setError('')
    if (!mfaRec && !/^\d{6}$/.test(mfaCode)) { setError(t('au.mfaHint') || '6 dígitos'); return }
    if (mfaRec && mfaCode.trim().length < 6) { setError(t('au.mfaRecUse') || 'código de recuperação'); return }
    setBusy(true)
    try {
      const res = await api.auth('mfa_login_verify', { code: mfaCode.trim(), recovery: mfaRec, ...(mfaToken ? { mfa_token: mfaToken } : {}) })
      let p = res.profile ?? undefined
      if (!p) { await loadSession(); p = useApp.getState().profile ?? undefined }
      await finishLogin(p)
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg === 'MFA_INVALID_CODE' || /invalid/i.test(msg)) setError(t('au.mfaBadCode') || 'Código inválido')
      else setError(msg || (t('c.error') || 'Erro'))
    } finally { setBusy(false) }
  }

  const cancelMfa = async () => {
    setMfaStep(false); setMfaCode(''); setError('')
    try { await api.auth('mfa_cancel', {}) } catch { /* ignore */ }
  }

  const submitForgot = async () => {
    setError('')
    if (!form.email) { setError(t('au.resetNoToken') || 'escreve o e-mail'); return }
    setBusy(true)
    try {
      const r = await api.auth('forgot', { email: form.email })
      const mail = r as unknown as { mailSent?: boolean; mailConfigured?: boolean }
      if (mail.mailConfigured === false) toast.warning(t('au.mailNotConfigured') || 'correio não configurado')
      else if (mail.mailSent === false) toast.warning(t('au.mailFailed') || 'falha ao enviar')
      setMode('forgotSent')
    } catch (e) {
      setError(e instanceof Error ? e.message : (t('c.error') || 'Erro'))
    } finally { setBusy(false) }
  }

  const providers = Object.entries(oauth?.providers || {}).filter(([, on]) => on)

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', minHeight: '80vh' }} className="auth-split">
      {/* banda de marca (desktop) */}
      <aside className="auth-ink hidden-m" style={{ background: 'var(--surface-ink)', color: 'var(--on-ink)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 'clamp(32px,5vw,56px)', position: 'relative', overflow: 'hidden' }}>
        <svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.35 }}>
          <circle cx="380" cy="180" r="190" fill="none" stroke="#F06A4E" strokeWidth="26" strokeDasharray="520 380" transform="rotate(120 380 180)" />
          <circle cx="380" cy="180" r="130" fill="none" stroke="#8B7DB8" strokeWidth="20" strokeDasharray="380 240" transform="rotate(220 380 180)" />
          <circle cx="380" cy="180" r="80" fill="none" stroke="#7C8F52" strokeWidth="18" strokeDasharray="240 180" transform="rotate(320 380 180)" />
        </svg>
        <div className="row" style={{ justifyContent: 'space-between', position: 'relative' }}>
          <Brand onInk sub={false} />
        </div>
        <div style={{ position: 'relative', maxWidth: 420 }}>
          <p style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(1.7rem, 2.6vw, 2.3rem)', fontWeight: 700, lineHeight: 1.2 }}>{VOICE.claim}</p>
          <p style={{ marginTop: 12, color: 'var(--on-ink-mute)', fontSize: '0.95rem', lineHeight: 1.6 }}>
            {t('au.pitch') || 'Cursos práticos com certificado, trilhas orientadas e uma comunidade que aprende fazendo.'}
          </p>
        </div>
        <p style={{ position: 'relative', fontSize: '0.75rem', color: 'var(--on-ink-mute)' }}>© {new Date().getFullYear()} Carsai LMS</p>
      </aside>

      {/* formulário */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(24px,5vw,48px)' }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div className="row" style={{ gap: 10, marginBottom: 24, justifyContent: 'center' }}>
            <Sym size={30} />
            <span className="brand-word">CARSAI</span>
          </div>

          {loggedIn ? (
            <div className="callout c-olive" style={{ justifyContent: 'space-between' }}>
              <span>{t('au.alreadyIn') || 'Sessão já iniciada'}</span>
              <Btn v="ink" sm onClick={() => navigateToArea(profile!.role, redirectTarget)}>{t('au.goNow') || 'Continuar'}</Btn>
            </div>
          ) : null}

          {mode === 'verifyEmail' ? (
            <div className="stack" style={{ gap: 16, textAlign: 'center' }}>
              <h2 className="t-h2">{t('au.verifyEmailTitle') || 'Confirma o e-mail'}</h2>
              <p className="t-body">{t('au.verifyEmailSub') || 'Enviamos um link de confirmação. Abre-o para activar a conta e entrar.'}</p>
              <Btn v="out" block onClick={() => { setMode('form'); setTab('login') }}>{t('au.backToLogin') || 'Voltar ao login'}</Btn>
            </div>
          ) : mfaStep ? (
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="t-h2">{t('au.mfaTitle') || 'Verificação em dois passos'}</h2>
              <p className="t-body">{mfaRec ? (t('au.mfaRecHint') || 'Escreve um código de recuperação (XXXX-XXXX).') : (t('au.mfaHint') || 'Escreve os 6 dígitos da aplicação autenticadora.')}</p>
              <Field label={t('au.mfaCode') || 'Código'}>
                <Input value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} placeholder={mfaRec ? 'XXXX-XXXX' : '000000'} inputMode="text"
                  onKeyDown={(e) => { if (e.key === 'Enter') void verifyMfa() }} autoFocus />
              </Field>
              {error && <p className="field-error">{error}</p>}
              <Btn v="coral" block loading={busy} onClick={() => void verifyMfa()}>{t('au.mfaVerify') || 'Confirmar'}</Btn>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <button className="btn-link" onClick={() => setMfaRec((v) => !v)}>{mfaRec ? (t('au.mfaUseTotp') || 'Usar código TOTP') : (t('au.mfaUseRec') || 'Usar código de recuperação')}</button>
                <button className="btn-link" onClick={() => void cancelMfa()}>{t('c.cancel') || 'Cancelar'}</button>
              </div>
            </div>
          ) : mode === 'forgot' || mode === 'forgotSent' ? (
            <div className="stack" style={{ gap: 16 }}>
              <h2 className="t-h2">{t('au.forgotTitle') || 'Recuperar palavra-passe'}</h2>
              {mode === 'forgot' ? (
                <>
                  <p className="t-body">{t('au.forgotSub') || 'Enviaremos um link de recuperação para o teu e-mail.'}</p>
                  <Field label="E-mail"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nome@exemplo.com" autoFocus /></Field>
                  {error && <p className="field-error">{error}</p>}
                  <Btn v="coral" block loading={busy} onClick={() => void submitForgot()}>{t('au.sendLink') || 'Enviar link'}</Btn>
                  <button className="btn-link" onClick={() => setMode('form')}>{t('au.backToLogin') || 'Voltar'}</button>
                </>
              ) : (
                <>
                  <div className="callout c-olive">{t('au.forgotSent') || 'Se o e-mail existir na plataforma, o link de recuperação já foi enviado.'}</div>
                  <Btn v="out" block onClick={() => { setMode('form'); setTab('login') }}>{t('au.backToLogin') || 'Voltar ao login'}</Btn>
                </>
              )}
            </div>
          ) : (
            <>
              <Tabs on={tab} onChange={setTab} tabs={[
                { id: 'login', label: t('c.login') || 'Entrar' },
                { id: 'register', label: t('c.register') || 'Criar conta' },
              ]} />
              <div className="stack mt-3" style={{ gap: 14 }}>
                {tab === 'register' && (
                  <Field label={t('c.name') || 'Nome'}>
                    <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('au.fullName') || 'Nome completo'} autoFocus />
                  </Field>
                )}
                <Field label="E-mail">
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nome@exemplo.com" autoComplete="email" />
                </Field>
                <Field label={t('c.password') || 'Palavra-passe'} error={capsOn ? (t('au.capsLock') || 'Caps Lock activo') : undefined}>
                  <div style={{ position: 'relative' }}>
                    <Input type={pwdShow ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••" autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                      style={{ paddingRight: 40 }}
                      onKeyUp={(e) => setCapsOn(e.getModifierState?.('CapsLock') || false)} />
                    <button type="button" aria-label={t('au.togglePwd') || 'mostrar/esconder'} onClick={() => setPwdShow((v) => !v)}
                      style={{ position: 'absolute', right: 10, top: 8, color: 'var(--ink-faint)' }}>
                      {pwdShow ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </Field>
                {tab === 'register' && (
                  <>
                    <Field label={t('au.refCode') || 'Código de convite (opcional)'} hint={refState === 'ok' && refName ? `${t('au.invitedBy') || 'Convidado por'} ${refName}` : undefined}>
                      <Input value={refCode} onChange={(e) => setRefCode(e.target.value.toUpperCase())} placeholder="CRS-XXXXXX"
                        className={refState === 'bad' ? 'input-err' : undefined} />
                    </Field>
                    <Check label={t('au.acceptTerms') || 'Aceito os Termos e a Política de Privacidade'} checked={acceptTerms} onChange={setAcceptTerms} />
                  </>
                )}
                {error && <p className="field-error">{error}</p>}
                <Btn v="coral" block lg loading={busy} onClick={() => void submit()} icon={<ArrowRight size={15} />}>
                  {tab === 'login' ? (t('c.login') || 'Entrar') : (t('au.createAccount') || 'Criar conta')}
                </Btn>
                {tab === 'login' && (
                  <button className="btn-link" onClick={() => setMode('forgot')}>{t('au.forgot') || 'Esqueceu a palavra-passe?'}</button>
                )}
                {providers.length > 0 && (
                  <>
                    <div className="row" style={{ gap: 12, alignItems: 'center', margin: '8px 0' }}>
                      <hr style={{ flex: 1 }} /><span className="t-tiny">{t('au.or') || 'ou'}</span><hr style={{ flex: 1 }} />
                    </div>
                    <div className="stack" style={{ gap: 8 }}>
                      {providers.map(([prov]) => {
                        const st = OAUTH_STYLE[prov] || { label: prov, bg: '#FBF8F2', fg: '#1F1D1A', glyph: prov.slice(0, 2).toUpperCase() }
                        return (
                          <button key={prov} onClick={() => oauthStart(prov, oauth?.authorize_base || '', redirectTarget)}
                            className="btn btn-out btn-block"
                            style={{ background: st.bg, color: st.fg, borderColor: 'var(--line-strong)' }}>
                            <span style={{ fontWeight: 800 }}>{st.glyph}</span>{t('au.continueWith') || 'Continuar com'} {st.label}
                          </button>
                        )
                      })}
                    </div>
                  </>
                )}
                {oauthError && <p className="field-error">{oauthError}</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── recuperação com token (link do e-mail) ─────────────────────────────── */
export function ResetPasswordPage({ token }: { token?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [pwd, setPwd] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const submit = async () => {
    if (!pwd || pwd.length < 8) { toast.error(t('au.pwdShort') || 'Mínimo de 8 caracteres'); return }
    setBusy(true)
    try {
      await api.auth('reset', { token, password: pwd })
      setDone(true)
      toast.success(t('au.pwdChanged') || 'Palavra-passe alterada')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }} className="stack">
        <div className="row" style={{ gap: 10, justifyContent: 'center', marginBottom: 16 }}><BrandMark /><span className="brand-word">CARSAI</span></div>
        {done ? (
          <>
            <p className="t-body" style={{ textAlign: 'center' }}>{t('au.resetDone') || 'Tudo pronto. Entra com a nova palavra-passe.'}</p>
            <Btn v="ink" block onClick={() => navigate('auth', { tab: 'login' })}>{t('c.login') || 'Entrar'}</Btn>
          </>
        ) : (
          <>
            <h2 className="t-h2" style={{ textAlign: 'center' }}>{t('au.resetTitle') || 'Nova palavra-passe'}</h2>
            <Field label={t('c.password')}><Input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} autoFocus placeholder="••••••••" onKeyDown={(e) => { if (e.key === 'Enter') void submit() }} /></Field>
            <Btn v="coral" block loading={busy} onClick={() => void submit()}>{t('au.savePwd') || 'Guardar'}</Btn>
          </>
        )}
      </div>
    </div>
  )
}

void urlFor
void cx
