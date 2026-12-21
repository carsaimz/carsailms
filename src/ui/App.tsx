// ═══════════════════════════════════════════════════════════════════════════
// Carsai Academy — raiz da aplicação (nova arquitectura de front-end)
// ─────────────────────────────────────────────────────────────────────────────
// Router com URLs reais (History API) sobre a MESMA base de dados/backend:
// sessão, settings e cosméticos chegam da store. Tudo o que se vê é novo —
// shells, ecrãs, primitivas e o sistema «Papel & Coral».
//
// Code-splitting: aterragem + público no bundle inicial; cada área é chunk
// preguiçoso carregado quando a rota pede (fallback: Loading editorial).
// ═══════════════════════════════════════════════════════════════════════════
'use client'
import React, { lazy, Suspense, useEffect, useState } from 'react'
import { Toaster, toast } from 'sonner'
import { useApp, initRouter, navigateToArea, areaForRole, type Route } from '@/store/app'
import { I18nProvider, useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import { apiUrl, authHeaders, whenIdle } from '@/lib/app-shell'
import { wasHeadInjection } from '@/lib/inject-head'
import { deepLinkFromLocation, installDeepLinkHandler, parseDeepLink } from '@/lib/deep-links'
import { maintenanceActive } from '@/lib/maintenance'
import AppUpdateWatcher from '@/platform/app-update-watcher'
import '@/lib/app-fetch'
import { ConfirmProvider, Loading, Empty, Btn, cx } from '@/ui/pieces'
import { SiteHeader, SiteFooter, SiteBanner, AreaShell, ChatbotWidget } from '@/ui/shells'
import { STUDENT_NAV, INSTRUCTOR_NAV, ADMIN_NAV, ORGANISATION_NAV, PARTNER_NAV, type AreaKey, type AreaNavItem } from '@/ui/nav'
import { Brand } from '@/ui/brand'

// ─── ecrãs públicos (bundle inicial) ────────────────────────────────────────
import { HomePage } from '@/ui/screens/home'
import {
  CoursesPage, CourseDetailPage, BlogPage, PostDetailPage, AboutPage, ContactPage,
  StaticPage, VerifyPage, BecomeInstructorPage,
  TestimonialsPage, PartnersPage, DonatePage,
  InstructorProfilePage,
} from '@/ui/screens/public'
import { AuthPage, ResetPasswordPage } from '@/ui/screens/auth'
import { SettingsPage } from '@/ui/screens/settings'
import { WizardPage } from '@/ui/screens/wizard'
import { OfflineReaderPage } from '@/ui/screens/offline'
import {
  FaqPage, DocsPage, LabPage, InvoicePage, MaintenancePage, MaintenanceAdminBar,
  ToolsPage, RankingPage, PremiumPage,
} from '@/ui/screens/extras'

// ─── loaders estáveis (import() em cache após a 1.ª resolução) ──────────────
const loadLearn = () => import('@/ui/screens/learn')
const loadStudent = () => import('@/ui/screens/student')
const loadInstructor = () => import('@/ui/screens/instructor')
const loadAdmin = () => import('@/ui/screens/admin')
const loadPaths = () => import('@/ui/screens/paths')
const loadShop = () => import('@/ui/screens/shop')
const loadMaterials = () => import('@/ui/screens/materials')
const loadGamification = () => import('@/ui/screens/gamification')
const loadSocial = () => import('@/ui/screens/social')
const loadForum = () => import('@/ui/screens/forum')
const loadControl = () => import('@/ui/screens/control')
const loadTrust = () => import('@/ui/screens/trust')
const loadOps = () => import('@/ui/screens/ops')
const loadOrg = () => import('@/ui/screens/organisation')
const loadPartner = () => import('@/ui/screens/partner')

/** Trilhas públicas (listagem + detalhe). */
function PathsPublic({ id }: { id?: string }) {
  return <LazyMod load={loadPaths} render={(m) => (id ? <m.PathDetailPage id={id} /> : <m.PathsPage />)} />
}
/** Fórum público (listagem). */
function ForumPublic() {
  return <LazyMod load={loadForum} render={(m) => <m.ForumPage />}/>
}

type Mod<T> = { [K in keyof T]: T[K] }

/** Carrega um módulo preguiçoso e passa o namespace ao render. */
function LazyMod<T extends object>({ load, render, label }: {
  load: () => Promise<T>; render: (m: Mod<T>) => React.ReactNode; label?: string
}) {
  const [m, setM] = useState<T | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let alive = true
    load().then((mm) => { if (alive) setM(mm) }).catch((e: Error) => { if (alive) setErr(e.message) })
    return () => { alive = false }
  }, [load])
  if (err) return <Empty title="Falha ao abrir" body={err} />
  if (!m) return <Loading label={label} />
  return <>{render(m as Mod<T>)}</>
}

/* ─── guardas ─────────────────────────────────────────────────────────────── */
function RoleGuard({ role, children }: { role: 'admin' | 'instructor' | 'student'; children: React.ReactNode }) {
  const { profile, sessionLoaded, navigate, route } = useApp()
  useEffect(() => {
    if (sessionLoaded && !profile) {
      const here = route.path === 'auth' || route.path === 'home' ? '' : route.path
      navigate('auth', { tab: 'login', ...(here ? { redirect: here } : {}) }, { replace: true })
    } else if (sessionLoaded && profile && profile.role !== role && profile.role !== 'admin') {
      navigate(areaForRole(profile.role), {}, { replace: true })
    }
  }, [sessionLoaded, profile, role, navigate, route.path])
  if (!sessionLoaded) return <Loading />
  if (!profile) return null
  return <>{children}</>
}

function SessionGate({ children }: { children: React.ReactNode }) {
  const { profile, sessionLoaded, navigate, route } = useApp()
  useEffect(() => {
    if (sessionLoaded && !profile) {
      const here = route.path === 'auth' || route.path === 'home' ? '' : route.path
      navigate('auth', { tab: 'login', ...(here ? { redirect: here } : {}) }, { replace: true })
    }
  }, [sessionLoaded, profile, navigate, route.path])
  if (!sessionLoaded) return <Loading />
  if (!profile) return null
  return <>{children}</>
}

/** Instituição: dono activo (ou admin). */
function OrgGuard({ children }: { children: React.ReactNode }) {
  const { t } = useI18n()
  const { profile, sessionLoaded, navigate, route } = useApp()
  const [fetched, setFetched] = useState<'loading' | 'ok' | 'no'>('loading')
  const status = profile?.role === 'admin' ? 'ok' : fetched
  useEffect(() => {
    if (!sessionLoaded) return
    if (!profile) {
      const here = route.path === 'auth' || route.path === 'home' ? '' : route.path
      navigate('auth', { tab: 'login', ...(here ? { redirect: here } : {}) }, { replace: true })
      return
    }
    if (profile.role === 'admin') return
    let alive = true
    api.view('my_institution')
      .then((r) => { if (alive) setFetched(r.data ? 'ok' : 'no') })
      .catch(() => { if (alive) setFetched('no') })
    return () => { alive = false }
  }, [sessionLoaded, profile, navigate, route.path])
  if (!sessionLoaded || status === 'loading') return <Loading />
  if (status === 'no') {
    return (
      <div className="area-content">
        <Empty
          title={t('org.notOwner') || 'Instituição'}
          body={t('org.notOwnerHint') || 'A área de instituição abre-se a contas que são donas de uma instituição verificada.'}
          action={<Btn v="out" onClick={() => navigate('instructor/institution')}>{t('ins.nav') || 'Verificação'}</Btn>}
        />
      </div>
    )
  }
  return <>{children}</>
}

/** Parceiro: candidatura aprovada (ou admin). */
function PartnerGuard({ children }: { children: React.ReactNode }) {
  const { t } = useI18n()
  const { profile, sessionLoaded, navigate, route } = useApp()
  const [fetched, setFetched] = useState<'loading' | 'ok' | 'no'>('loading')
  const status = profile?.role === 'admin' ? 'ok' : fetched
  useEffect(() => {
    if (!sessionLoaded) return
    if (!profile) {
      const here = route.path === 'auth' || route.path === 'home' ? '' : route.path
      navigate('auth', { tab: 'login', ...(here ? { redirect: here } : {}) }, { replace: true })
      return
    }
    if (profile.role === 'admin') return
    let alive = true
    api.view('partner_overview')
      .then((r) => { if (alive) setFetched(r.data ? 'ok' : 'no') })
      .catch(() => { if (alive) setFetched('no') })
    return () => { alive = false }
  }, [sessionLoaded, profile, navigate, route.path])
  if (!sessionLoaded || status === 'loading') return <Loading />
  if (status === 'no') {
    return (
      <div className="area-content">
        <Empty
          title={t('pt.notPartner') || 'Programa de parceiros'}
          body={t('pt.notPartnerHint') || 'Esta área abre-se a contas com parceria aprovada.'}
          action={<Btn v="coral" onClick={() => navigate('partners')}>{t('n.partners') || 'Parceiros'}</Btn>}
        />
      </div>
    )
  }
  return <>{children}</>
}

function navOf(area: AreaKey): AreaNavItem[] {
  return area === 'admin' ? ADMIN_NAV : area === 'instructor' ? INSTRUCTOR_NAV
    : area === 'organisation' ? ORGANISATION_NAV : area === 'partner' ? PARTNER_NAV : STUDENT_NAV
}

/** Perfil dentro do shell da própria área. */
function ProfileArea({ area }: { area: AreaKey }) {
  const guard = area === 'organisation' ? <OrgGuardInner /> : area === 'partner' ? <PartnerGuardInner /> : null
  if (guard) return guard
  const gated = area === 'student' ? <SessionGate><ProfileShell area={area} /></SessionGate>
    : area === 'admin' ? <RoleGuard role="admin"><ProfileShell area={area} /></RoleGuard>
      : <RoleGuard role="instructor"><ProfileShell area={area} /></RoleGuard>
  return gated
}
function ProfileShell({ area }: { area: AreaKey }) {
  return <LazyMod load={loadAdmin} render={(m) => <AreaShell area={area} items={navOf(area)}><m.ProfilePage /></AreaShell>} />
}
function OrgGuardInner() {
  return <OrgGuard><ProfileShell area="organisation" /></OrgGuard>
}
function PartnerGuardInner() {
  return <PartnerGuard><ProfileShell area="partner" /></PartnerGuard>
}

function ProfileRedirect() {
  const { profile, navigate } = useApp()
  useEffect(() => {
    if (profile) navigate(`${profile.role === 'admin' ? 'admin' : profile.role === 'instructor' ? 'instructor' : 'student'}/profile`, {}, { replace: true })
  }, [profile, navigate])
  return null
}

/* ─── overlay de arranque (papel + símbolo) ──────────────────────────────── */
function BootOverlay() {
  const sessionLoaded = useApp((s) => s.sessionLoaded)
  const settingsLoaded = useApp((s) => s.settingsLoaded)
  const [gone, setGone] = useState(false)
  const ready = sessionLoaded && settingsLoaded
  useEffect(() => {
    if (ready) {
      const t = setTimeout(() => setGone(true), 340)
      return () => clearTimeout(t)
    }
  }, [ready])
  if (gone) return null
  return (
    <div className={ready ? 'boot-veil hidden' : 'boot-veil'} aria-hidden="true">
      <Brand />
      <span className="spinner" style={{ marginTop: 14 }} />
    </div>
  )
}

/* ─── voltar ao topo ─────────────────────────────────────────────────────── */
function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button
      aria-label="voltar ao topo"
      className="no-print"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{ position: 'fixed', right: 16, bottom: 80, zIndex: 65, width: 40, height: 40, borderRadius: 'var(--r1)', background: 'var(--paper-raised)', border: '1px solid var(--line-strong)', color: 'var(--ink-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >↑</button>
  )
}

/* ─── reportador global de erros → /api/errors (dedupe 30 s) ─────────────── */
function installErrorReporter(): void {
  if (typeof window === 'undefined') return
  const w = window as unknown as { __carsaiErrHook?: boolean }
  if (w.__carsaiErrHook) return
  w.__carsaiErrHook = true
  let lastSent = 0
  const report = (message: string, stack: string) => {
    const now = Date.now()
    if (now - lastSent < 30_000) return
    lastSent = now
    try {
      void fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, stack, path: window.location.pathname }),
      }).catch(() => {})
    } catch { /* silencioso */ }
  }
  window.addEventListener('error', (e) => {
    if (e.message) report(e.message.slice(0, 500), `${e.message}\n${e.filename || ''}:${e.lineno || 0}`)
  })
  window.addEventListener('unhandledrejection', (e) => {
    const reason = e.reason
    const msg = reason instanceof Error ? reason.message : String(reason || 'unhandled rejection')
    if (msg && msg !== 'unhandled rejection') report(msg.slice(0, 500), reason instanceof Error ? String(reason.stack || '') : '')
  })
}

/* ─── callback OAuth (tokens no fragmento → sessão por cookie) ───────────── */
function useOAuthCallback() {
  const { t } = useI18n()
  useEffect(() => {
    if (typeof window === 'undefined') return
    const hash = window.location.hash
    if (!hash || hash.length < 2) return
    const frag = new URLSearchParams(hash.slice(1))
    const access = frag.get('access_token')
    const refresh = frag.get('refresh_token')
    const providerError = frag.get('error') || frag.get('error_description')
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (providerError && !access) {
      try { sessionStorage.setItem('carsai:oauth-error', providerError) } catch { /* ignore */ }
      useApp.getState().navigate('auth', { tab: 'login' }, { replace: true })
      return
    }
    if (!access) return
    // ponte OAuth da app nativa (InAppBrowser entrega a sessão via localStorage)
    if (new URLSearchParams(window.location.search).get('src') === 'app-oauth') {
      let alive0 = true
      void (async () => {
        try {
          const r = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Carsai-App': '1' },
            body: JSON.stringify({ action: 'oauth', access_token: access, refresh_token: refresh }),
          })
          const j = (await r.json()) as { session?: string }
          if (!alive0) return
          if (j.session) {
            try { window.localStorage.setItem('carsai:app-oauth-session', j.session) } catch { /* ignore */ }
            document.title = 'Carsai Academy — sessão entregue'
          } else document.title = 'Carsai Academy — falha ao entregar a sessão'
        } catch { document.title = 'Carsai Academy — falha ao entregar a sessão' }
      })()
      return () => { alive0 = false }
    }
    let alive = true
    void (async () => {
      try {
        const res = await api.auth('oauth', { access_token: access, refresh_token: refresh })
        if (!alive) return
        if (!res.profile) throw new Error(t('au.oauthFailed') || 'oauth')
        toast.success(t('au.sessionStarted') || 'Sessão iniciada')
        await useApp.getState().loadSession()
        let redirect = ''
        try {
          redirect = sessionStorage.getItem('carsai:oauth-redirect') || ''
          sessionStorage.removeItem('carsai:oauth-redirect')
        } catch { /* ignore */ }
        navigateToArea(res.profile.role, redirect)
        if (wasHeadInjection()) { window.location.reload(); return }
      } catch {
        if (!alive) return
        try { sessionStorage.setItem('carsai:oauth-error', '1') } catch { /* ignore */ }
        useApp.getState().navigate('auth', { tab: 'login' }, { replace: true })
      }
    })()
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/* ─── push nativo (FCM) — mesmo contrato ─────────────────────────────────── */
async function initNativePush(): Promise<void> {
  try {
    const { Capacitor } = await import('@capacitor/core')
    if (typeof Capacitor.isNativePlatform !== 'function' || !Capacitor.isNativePlatform()) return
    const { PushNotifications } = await import('@capacitor/push-notifications')
    const perm = await PushNotifications.requestPermissions()
    if (perm.receive !== 'granted') return
    await PushNotifications.register()
    PushNotifications.addListener('registration', (tk) => {
      let tries = 0
      const post = async (): Promise<void> => {
        tries++
        try {
          const res = await fetch(apiUrl('/api/notifications'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ action: 'register_push', platform: 'android', token: tk.value }),
          })
          if ((res.status === 401 || res.status >= 500) && tries < 5) window.setTimeout(() => { void post() }, 3000)
        } catch { if (tries < 5) window.setTimeout(() => { void post() }, 3000) }
      }
      void post()
    })
    PushNotifications.addListener('pushNotificationActionPerformed', (a) => {
      const data = (a.notification?.data || {}) as { link?: string }
      const raw = String(data.link || '')
      const r = raw.startsWith('/') ? parseDeepLink(`carsailms://${raw.replace(/^\/+/, '')}`) : parseDeepLink(raw)
      if (r) useApp.getState().navigate(r, {}, { replace: false })
    })
  } catch { /* sem FCM — segue sem push nativo */ }
}

/* ─── router ─────────────────────────────────────────────────────────────── */
function slugFor(prefix: string, route: Route): string {
  return route.path.startsWith(prefix) ? route.path.slice(prefix.length).replace(/^\/+/, '') : ''
}

function Router() {
  const { t } = useI18n()
  const { route, profile, settings } = useApp()
  const p = route.path
  const q = route.params

  const isArea = p.startsWith('student/') || p.startsWith('instructor/') || p.startsWith('admin/')
    || p.startsWith('organisation/') || p.startsWith('partner/') || p === 'profile'

  const content = (
    <Suspense fallback={<Loading />}>
      {(() => {
        // rotas com profundidade dinâmica
        if (p.startsWith('course/') && p.length > 'course/'.length) return <CourseDetailPage id={slugFor('course/', route)} />
        if (p.startsWith('post/') && p.length > 'post/'.length) return <PostDetailPage id={slugFor('post/', route)} />
        if (p.startsWith('path/') && p.length > 'path/'.length) return <LazyMod load={loadPaths} render={(m) => <m.PathDetailPage id={slugFor('path/', route)} />} />
        if (p.startsWith('u/') && p.length > 'u/'.length) return <LazyMod load={loadSocial} render={(m) => <m.PublicProfilePage username={slugFor('u/', route)} />} />
        if (p.startsWith('verify/') && p.length > 'verify/'.length) return <VerifyPage initialSerial={slugFor('verify/', route)} />
        if (p.startsWith('forum/') && p.length > 'forum/'.length) return <LazyMod load={loadForum} render={(m) => <m.ForumThreadPage id={slugFor('forum/', route)} />} />
        if (p.startsWith('certificate/path/') && p.length > 'certificate/path/'.length) return <LazyMod load={loadPaths} render={(m) => <m.PathCertificatePrintPage serial={slugFor('certificate/path/', route)} />} />
        if (p.startsWith('certificate/course/') && p.length > 'certificate/course/'.length) return <LazyMod load={loadStudent} render={(m) => <m.CourseCertificatePrintPage serial={slugFor('certificate/course/', route)} />} />
        if (p === 'reports/print') return <LazyMod load={loadInstructor} render={(m) => <m.InstructorReportsPrint />} />
        switch (p) {
          // ─── público ───
          case 'home': return <HomePage />
          case 'courses': return <CoursesPage />
          case 'course': return <CourseDetailPage id={q.id || ''} />
          case 'blog': return <BlogPage />
          case 'post': return <PostDetailPage id={q.id || ''} />
          case 'about': return <AboutPage />
          case 'faq': return <FaqPage />
          case 'contact': return <ContactPage />
          case 'terms': return <StaticPage kind="terms" />
          case 'privacy': return <StaticPage kind="privacy" />
          case 'cookies': return <StaticPage kind="cookies" />
          case 'dmca': return <StaticPage kind="dmca" />
          case 'verify': return <VerifyPage initialSerial={q.id || ''} />
          case 'become-instructor': return <BecomeInstructorPage />
          case 'testimonials': return <TestimonialsPage />
          case 'partners': return <PartnersPage />
          case 'donate': return <DonatePage />
          case 'tools': return <ToolsPage />
          case 'docs': return <DocsPage />
          case 'lab': return <LabPage />
          case 'ranking': return <RankingPage />
          case 'premium': return <PremiumPage />
          case 'auth': return <AuthPage />
          case 'reset-password': return <ResetPasswordPage token={q.token} />
          case 'invoice': return <InvoicePage id={q.id || ''} />
          case 'wizard': return <WizardPage />
          case 'paths': return <PathsPublic />
          case 'path': return <PathsPublic id={q.id || ''} />
          case 'forum': return <ForumPublic />
          case 'i': return <InstructorProfilePage id={q.id || ''} />
          case 'instructor-profile': return <InstructorProfilePage id={q.id || ''} />
          // ─── estudante ───
          case 'student/dashboard': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentDashboard /></AreaShell></RoleGuard>} />
          case 'student/learn': return <LazyMod load={loadLearn} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.LearnPage courseId={q.course} initialLessonId={q.l} /></AreaShell></RoleGuard>} />
          case 'student/assignments': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentAssignments /></AreaShell></RoleGuard>} />
          case 'student/grades': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.MyGradesPage /></AreaShell></RoleGuard>} />
          case 'student/calendar': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentCalendarPage /></AreaShell></RoleGuard>} />
          case 'student/live': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentLive /></AreaShell></RoleGuard>} />
          case 'student/payments': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.PaymentsPage courseId={q.course} /></AreaShell></RoleGuard>} />
          case 'student/checkout': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.CheckoutPage courseId={q.course} /></AreaShell></RoleGuard>} />
          case 'student/certificates': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.CertificatesPage /></AreaShell></RoleGuard>} />
          case 'student/messages': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentMessages /></AreaShell></RoleGuard>} />
          case 'student/support': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.SupportPage /></AreaShell></RoleGuard>} />
          case 'student/notifications': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentNotifications /></AreaShell></RoleGuard>} />
          case 'student/referrals': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.ReferralsPage /></AreaShell></RoleGuard>} />
          case 'student/paths': return <LazyMod load={loadPaths} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.MyPathsPage /></AreaShell></RoleGuard>} />
          case 'student/shop': return <LazyMod load={loadShop} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.ShopPage /></AreaShell></RoleGuard>} />
          case 'student/materials': return <LazyMod load={loadMaterials} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.StudentMaterials /></AreaShell></RoleGuard>} />
          case 'student/leaderboard': return <LazyMod load={loadGamification} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.GamificationPage /></AreaShell></RoleGuard>} />
          case 'student/achievements': return <LazyMod load={loadGamification} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.AchievementsPage /></AreaShell></RoleGuard>} />
          case 'student/friends': return <LazyMod load={loadSocial} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.FriendsPage /></AreaShell></RoleGuard>} />
          case 'student/groups': return <LazyMod load={loadSocial} render={(m) => <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><m.GroupsPage /></AreaShell></RoleGuard>} />
          case 'student/offline': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><OfflineReaderPage /></AreaShell></RoleGuard>
          case 'student/lab': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><LabPage /></AreaShell></RoleGuard>
          case 'instructor/lab': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><LabPage /></AreaShell></RoleGuard>
          // ─── instrutor ───
          case 'instructor/dashboard': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorDashboard /></AreaShell></RoleGuard>} />
          case 'instructor/courses': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorCourses /></AreaShell></RoleGuard>} />
          case 'instructor/course-editor': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.CourseEditorPage courseId={q.id} /></AreaShell></RoleGuard>} />
          case 'instructor/lessons': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorLessons /></AreaShell></RoleGuard>} />
          case 'instructor/assessments': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorAssessments /></AreaShell></RoleGuard>} />
          case 'instructor/reports': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorReports /></AreaShell></RoleGuard>} />
          case 'instructor/live': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorLive /></AreaShell></RoleGuard>} />
          case 'instructor/materials': return <LazyMod load={loadMaterials} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorMaterials /></AreaShell></RoleGuard>} />
          case 'instructor/students': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role={profile?.role === 'admin' ? 'admin' : 'instructor'}><AreaShell area={profile?.role === 'admin' ? 'admin' : 'instructor'} items={navOf(profile?.role === 'admin' ? 'admin' : 'instructor')}><m.InstructorStudents /></AreaShell></RoleGuard>} />
          case 'instructor/gradebook': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorGradebook /></AreaShell></RoleGuard>} />
          case 'instructor/earnings': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorEarnings /></AreaShell></RoleGuard>} />
          case 'instructor/reviews': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role={profile?.role === 'admin' ? 'admin' : 'instructor'}><AreaShell area={profile?.role === 'admin' ? 'admin' : 'instructor'} items={navOf(profile?.role === 'admin' ? 'admin' : 'instructor')}><m.InstructorReviews /></AreaShell></RoleGuard>} />
          case 'instructor/achievements': return <LazyMod load={loadGamification} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.AchievementsPage /></AreaShell></RoleGuard>} />
          case 'instructor/messages': return <LazyMod load={loadInstructor} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorMessages /></AreaShell></RoleGuard>} />
          case 'instructor/groups': return <LazyMod load={loadSocial} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.GroupsPage /></AreaShell></RoleGuard>} />
          case 'instructor/notifications': return <LazyMod load={loadStudent} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.NotificationsPage /></AreaShell></RoleGuard>} />
          case 'instructor/bulk-enroll': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.BulkEnrollPage /></AreaShell></RoleGuard>} />
          case 'instructor/withdrawals': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorWithdrawals /></AreaShell></RoleGuard>} />
          case 'instructor/verification': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorVerification /></AreaShell></RoleGuard>} />
          case 'instructor/institution': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><m.InstructorInstitution /></AreaShell></RoleGuard>} />
          // ─── instituição ───
          case 'organisation/dashboard': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationDashboard /></AreaShell></OrgGuard>} />
          case 'organisation/members': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationMembers /></AreaShell></OrgGuard>} />
          case 'organisation/courses': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationCourses /></AreaShell></OrgGuard>} />
          case 'organisation/lessons': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationLessons /></AreaShell></OrgGuard>} />
          case 'organisation/audits': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationAudits /></AreaShell></OrgGuard>} />
          case 'organisation/communication': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationCommunication /></AreaShell></OrgGuard>} />
          case 'organisation/earnings': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationEarnings /></AreaShell></OrgGuard>} />
          case 'organisation/settings': return <LazyMod load={loadOrg} render={(m) => <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><m.OrganisationSettings /></AreaShell></OrgGuard>} />
          case 'organisation/profile': return <ProfileArea area="organisation" />
          // ─── parceiro ───
          case 'partner/dashboard': return <LazyMod load={loadPartner} render={(m) => <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><m.PartnerDashboard /></AreaShell></PartnerGuard>} />
          case 'partner/playbook': return <LazyMod load={loadPartner} render={(m) => <PartnerGuard><m.PartnerPlaybook /></PartnerGuard>} />
          case 'partner/ads': return <LazyMod load={loadPartner} render={(m) => <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><m.PartnerAds /></AreaShell></PartnerGuard>} />
          case 'partner/blog': return <LazyMod load={loadPartner} render={(m) => <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><m.PartnerBlog /></AreaShell></PartnerGuard>} />
          case 'partner/profile': return <ProfileArea area="partner" />
          case 'partner/settings': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><SettingsPage area="partner" /></AreaShell></PartnerGuard>
          // ─── admin ───
          case 'admin/dashboard': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.AdminDashboard /></AreaShell></RoleGuard>} />
          case 'admin/analytics': return <LazyMod load={loadControl} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.AnalyticsPage /></AreaShell></RoleGuard>} />
          case 'admin/database': return <LazyMod load={loadControl} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.DatabaseAdmin /></AreaShell></RoleGuard>} />
          case 'admin/users': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.UsersAdmin /></AreaShell></RoleGuard>} />
          case 'admin/instructors': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.InstructorsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/achievements': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.AchievementsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/bulk-enroll': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.BulkEnrollPage /></AreaShell></RoleGuard>} />
          case 'admin/team': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.TeamAdmin /></AreaShell></RoleGuard>} />
          case 'admin/courses': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CoursesAdmin /></AreaShell></RoleGuard>} />
          case 'admin/lessons': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.LessonsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/quizzes': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.QuizzesAdmin /></AreaShell></RoleGuard>} />
          case 'admin/paths': return <LazyMod load={loadPaths} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.PathsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/shop': return <LazyMod load={loadShop} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.ShopAdmin /></AreaShell></RoleGuard>} />
          case 'admin/materials': return <LazyMod load={loadMaterials} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.MaterialsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/commissions': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CommissionsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/withdrawals': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.WithdrawalsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/verifications': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.VerificationsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/institutions': return <LazyMod load={loadTrust} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.InstitutionsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/ads': return <LazyMod load={loadOps} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.AdsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/reports': return <LazyMod load={loadOps} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.ReportsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/categories': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CategoriesAdmin /></AreaShell></RoleGuard>} />
          case 'admin/payments': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.PaymentsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/merit': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.MeritAdmin /></AreaShell></RoleGuard>} />
          case 'admin/coupons': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CouponsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/certificates': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CertificatesAdmin /></AreaShell></RoleGuard>} />
          case 'admin/gamification': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.GamificationAdmin /></AreaShell></RoleGuard>} />
          case 'admin/chatbot': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.ChatbotAdmin /></AreaShell></RoleGuard>} />
          case 'admin/knowledge': return <LazyMod load={loadOps} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.KnowledgeAdmin /></AreaShell></RoleGuard>} />
          case 'admin/posts': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.PostsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/comments': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.CommentsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/qa': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.QAModerationPage /></AreaShell></RoleGuard>} />
          case 'admin/notifications': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.NotificationsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/tickets': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.TicketsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/email': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.EmailAdmin /></AreaShell></RoleGuard>} />
          case 'admin/testimonials': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.TestimonialsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/partners': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.PartnersAdmin /></AreaShell></RoleGuard>} />
          case 'admin/donations': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.DonationsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/logs': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.LogsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/errors': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.ErrorsAdmin /></AreaShell></RoleGuard>} />
          case 'admin/collaboration': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.BrandLogosAdmin /></AreaShell></RoleGuard>} />
          case 'admin/messages': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.AdminMessages /></AreaShell></RoleGuard>} />
          case 'admin/settings': return <LazyMod load={loadAdmin} render={(m) => <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><m.SettingsAdmin /></AreaShell></RoleGuard>} />
          // ─── conta ───
          case 'student/profile': return <ProfileArea area="student" />
          case 'instructor/profile': return <ProfileArea area="instructor" />
          case 'admin/profile': return <ProfileArea area="admin" />
          case 'profile': return <SessionGate><ProfileRedirect /></SessionGate>
          case 'student/settings': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><SettingsPage area="student" /></AreaShell></RoleGuard>
          case 'instructor/settings': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><SettingsPage area="instructor" /></AreaShell></RoleGuard>
          default: return <HomePage />
        }
      })()}
    </Suspense>
  )

  // manutenção — tudo bloqueado excepto /auth (login admin)
  if (maintenanceActive(settings) && profile?.role !== 'admin' && p !== 'auth') {
    return <MaintenancePage />
  }

  // wizard e reset-password mantêm layout dedicado (sem header/rodapé)
  if (p === 'wizard' || p === 'reset-password') return <div key={p} className="page-in">{content}</div>

  const skipLink = (
    <a href="#carsai-main" data-testid="skip-link" className="sr-only"
      onFocus={(e) => { (e.target as HTMLElement).classList.remove('sr-only') }}
      onBlur={(e) => { (e.target as HTMLElement).classList.add('sr-only') }}
      style={{ position: 'fixed', top: 8, left: 8, zIndex: 100 }}>
      {t('c.skipContent') || 'Saltar para o conteúdo'}
    </a>
  )

  if (isArea) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }} className="area-frame">
        {skipLink}
        <SiteBanner />
        <div id="carsai-main" key={p} className="page-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>{content}</div>
        <ChatbotWidget />
        {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {skipLink}
      <SiteBanner />
      <SiteHeader />
      <div id="carsai-main" key={p} className="page-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%' }}>{content}</div>
      <SiteFooter />
      <BackToTop />
      {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}
      <ChatbotWidget />
    </div>
  )
}

function RouterWithErrorReporter() {
  useOAuthCallback()
  useEffect(() => { installErrorReporter() }, [])
  useEffect(() => {
    const cleanup = initRouter((r) => {
      useApp.setState({ route: r })
    })
    useApp.getState().loadSession()
    useApp.getState().loadSettings()
    void installDeepLinkHandler()
    whenIdle(() => void initNativePush())
    const dl = deepLinkFromLocation()
    if (dl) useApp.getState().navigate(dl, {}, { replace: true })
    return cleanup
  }, [])
  return <Router />
}

export default function AppRoot() {
  return (
    <I18nProvider>
      <ConfirmProvider>
        <BootOverlay />
        <RouterWithErrorReporter />
        <AppUpdateWatcher />
        <Toaster position="bottom-right" theme="light" />
      </ConfirmProvider>
    </I18nProvider>
  )
}
