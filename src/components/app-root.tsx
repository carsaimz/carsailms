// Carsai LMS — Raiz da aplicação (router History API + layouts)
'use client'
import React, { useEffect } from 'react'
import { toast } from 'sonner'
import { Header, Footer } from '@/components/layout/header-footer'
import { ChatbotWidget } from '@/components/layout/chatbot-widget'
import { Loading } from '@/components/lms/shared'
import { GlobalShortcuts } from '@/components/lms/shortcuts'
import { useApp, initRouter, areaForRole, navigateToArea } from '@/store/app'
import '@/lib/app-fetch' // v2.27: intercepta fetch da app nativa (API base + Bearer) — deve vir cedo
import { I18nProvider, useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import {
  LayoutDashboard, BookOpen, CreditCard, Award, MessageSquare, LifeBuoy, User, Trophy, Gift, Route, ShoppingBag, ClipboardList, Radio, Package,
} from 'lucide-react'
import {
  HomePage, CoursesPage, CourseDetailPage, BlogPage, PostDetailPage, AboutPage,
  ContactPage, StaticPage, BecomeInstructorPage, AuthPage, ResetPasswordPage, PremiumPage, InstructorProfilePage,
  RankingPage, VerifyPage,
} from '@/components/views/public'
import { InvoicePage } from '@/components/views/invoice'
import { TestimonialsPage, PartnersPage, DonatePage } from '@/components/views/community'
import { ToolsPage } from '@/components/views/tools'
import { PathsPage, PathDetailPage, MyPathsPage, PathsAdmin } from '@/components/views/paths'
import { ShopPage, ShopAdmin } from '@/components/views/shop'
import { StudentMaterials, InstructorMaterials, MaterialsAdmin } from '@/components/views/materials'
import { InstructorVerification, VerificationsAdmin, InstructorInstitution, InstitutionsAdmin, CommissionsAdmin, WithdrawalsAdmin } from '@/components/views/trust'
import { AdsAdmin } from '@/components/views/marketing'
import { ReportsAdmin } from '@/components/views/reports'
import {
  StudentDashboard, LearnPage, PaymentsPage, CheckoutPage, CertificatesPage,
  MessagesPage, SupportPage, StudentNotifications, ReferralsPage, NotificationsPage, StudentAssignments, StudentLive,
} from '@/components/views/student'
import { AreaShell, type AreaKey } from '@/components/layout/area-shell'
import { AnalyticsPage, DatabaseAdmin } from '@/components/views/control'
import { GamificationPage } from '@/components/views/gamification'
import { KnowledgeAdmin } from '@/components/views/knowledge'
import {
  INSTRUCTOR_NAV, InstructorDashboard, InstructorCourses, CourseEditorPage,
  InstructorStudents, InstructorEarnings, InstructorReviews, InstructorLessons, InstructorAssessments, InstructorLive,
  InstructorWithdrawals,
} from '@/components/views/instructor'
import {
  ADMIN_NAV, AdminDashboard, UsersAdmin, CoursesAdmin, CategoriesAdmin, PaymentsAdmin,
  CouponsAdmin, CertificatesAdmin, PostsAdmin, CommentsAdmin, NotificationsAdmin,
  TicketsAdmin, LogsAdmin, SettingsAdmin, ProfilePage, TestimonialsAdmin, PartnersAdmin, DonationsAdmin, EmailAdmin, GamificationAdmin, ChatbotAdmin, LessonsAdmin, QuizzesAdmin, MessagesAdmin, BulkEnrollPage, MeritAdmin,
} from '@/components/views/admin'
import { WizardPage } from '@/components/views/wizard'

const STUDENT_NAV = [
  { key: 'n.dashboard', path: 'student/dashboard', icon: LayoutDashboard },
  { key: 'n.myCourses', path: 'student/dashboard', icon: BookOpen },
  { key: 'n.assignments', path: 'student/assignments', icon: ClipboardList },
  { key: 'n.live', path: 'student/live', icon: Radio },
  { key: 'n.paths', path: 'student/paths', icon: Route },
  { key: 'n.shop', path: 'student/shop', icon: ShoppingBag },
  { key: 'mt.nav', path: 'student/materials', icon: Package },
  { key: 'n.payments', path: 'student/payments', icon: CreditCard },
  { key: 'n.certificates', path: 'student/certificates', icon: Award },
  { key: 'n.leaderboard', path: 'student/leaderboard', icon: Trophy },
  { key: 'n.referrals', path: 'student/referrals', icon: Gift },
  { key: 'n.messages', path: 'student/messages', icon: MessageSquare },
  { key: 'n.support', path: 'student/support', icon: LifeBuoy },
  { key: 'n.profile', path: 'profile', icon: User },
]

function RoleGuard({ role, children }: { role: 'admin' | 'instructor' | 'student'; children: React.ReactNode }) {
  const { profile, sessionLoaded, navigate, route } = useApp()
  useEffect(() => {
    if (sessionLoaded && !profile) {
      // guarda a rota pretendida para voltar lá após o login (se compatível com o role)
      const here = route.path === 'auth' || route.path === 'home' ? '' : route.path
      navigate('auth', { tab: 'login', ...(here ? { redirect: here } : {}) }, { replace: true })
    }
    // v2.17: cada área é restrita por cargo — formador não entra na área de estudante
    // nem estudante na área de formador; o admin mantém acesso a tudo.
    // Redirecciona sempre para a área da própria conta (o antigo redirect fixo para
    // student/dashboard era no-op quando o intruso já estava em student/*).
    else if (sessionLoaded && profile && profile.role !== role && profile.role !== 'admin') {
      navigate(areaForRole(profile.role), {}, { replace: true })
    }
  }, [sessionLoaded, profile, role, navigate, route.path])
  if (!sessionLoaded) return <Loading />
  if (!profile) return null
  return <>{children}</>
}

/** Exigir apenas sessão iniciada (sem restrição de role) — usado no perfil */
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

/** Perfil com o shell da área da própria conta (admin → nav admin, etc.) */
function ProfileShell() {
  const { profile } = useApp()
  if (!profile) return null
  const area: AreaKey = profile.role === 'admin' ? 'admin' : profile.role === 'instructor' ? 'instructor' : 'student'
  const items = area === 'admin' ? ADMIN_NAV : area === 'instructor' ? INSTRUCTOR_NAV : STUDENT_NAV
  return <AreaShell area={area} items={items}><ProfilePage /></AreaShell>
}

function Router() {
  const { route } = useApp()
  const [p, q] = [route.path, route.params]

  const isArea = p.startsWith('student/') || p.startsWith('instructor/') || p.startsWith('admin/') || p === 'profile'

  const content = (() => {
    switch (p) {
      // público
      case 'home': return <HomePage />
      case 'courses': return <CoursesPage />
      case 'course': return <CourseDetailPage id={q.id || ''} />
      case 'blog': return <BlogPage />
      case 'post': return <PostDetailPage id={q.id || ''} />
      case 'about': return <AboutPage />
      case 'contact': return <ContactPage />
      case 'terms': return <StaticPage kind="terms" />
      case 'privacy': return <StaticPage kind="privacy" />
      case 'become-instructor': return <BecomeInstructorPage />
      case 'testimonials': return <TestimonialsPage />
      case 'partners': return <PartnersPage />
      case 'donate': return <DonatePage />
      case 'tools': return <ToolsPage />
      case 'paths': return <PathsPage />
      case 'path': return <PathDetailPage id={q.id || ''} />
      case 'premium': return <PremiumPage />
      case 'ranking': return <RankingPage />
      case 'verify': return <VerifyPage />
      case 'instructor-profile': return <InstructorProfilePage id={q.id || ''} />
      case 'auth': return <AuthPage tab={q.tab} redirect={q.redirect} />
      case 'invoice': return <SessionGate><InvoicePage id={q.id} paymentId={q.payment} /></SessionGate>
      case 'reset-password': return <ResetPasswordPage token={q.token} />
      case 'wizard': return <WizardPage />
      // estudante — v2.11: shell próprio (header + sidebar offcanvas por área)
      case 'student/dashboard': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentDashboard /></AreaShell></RoleGuard>
      case 'student/learn': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><LearnPage courseId={q.course} initialLessonId={q.l} /></AreaShell></RoleGuard>
      case 'student/payments': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><PaymentsPage courseId={q.course} /></AreaShell></RoleGuard>
      case 'student/checkout': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><CheckoutPage courseId={q.course} /></AreaShell></RoleGuard>
      case 'student/certificates': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><CertificatesPage /></AreaShell></RoleGuard>
      case 'student/leaderboard': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><GamificationPage /></AreaShell></RoleGuard>
      case 'student/paths': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><MyPathsPage /></AreaShell></RoleGuard>
      case 'student/shop': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><ShopPage /></AreaShell></RoleGuard>
      case 'student/materials': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentMaterials /></AreaShell></RoleGuard>
      case 'student/referrals': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><ReferralsPage /></AreaShell></RoleGuard>
      case 'student/messages': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><MessagesPage /></AreaShell></RoleGuard>
      case 'student/support': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><SupportPage /></AreaShell></RoleGuard>
      case 'student/notifications': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentNotifications /></AreaShell></RoleGuard>
      case 'student/assignments': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentAssignments /></AreaShell></RoleGuard>
      case 'student/live': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentLive /></AreaShell></RoleGuard>
      // instrutor
      case 'instructor/dashboard': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorDashboard /></AreaShell></RoleGuard>
      case 'instructor/courses': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorCourses /></AreaShell></RoleGuard>
      case 'instructor/lessons': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLessons /></AreaShell></RoleGuard>
      case 'instructor/assessments': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorAssessments /></AreaShell></RoleGuard>
      case 'instructor/live': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLive /></AreaShell></RoleGuard>
      case 'instructor/materials': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorMaterials /></AreaShell></RoleGuard>
      case 'instructor/verification': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorVerification /></AreaShell></RoleGuard>
      case 'instructor/institution': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorInstitution /></AreaShell></RoleGuard>
      case 'instructor/withdrawals': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorWithdrawals /></AreaShell></RoleGuard>
      case 'instructor/course-editor': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><CourseEditorPage courseId={q.id} /></AreaShell></RoleGuard>
      case 'instructor/students': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorStudents /></AreaShell></RoleGuard>
      case 'instructor/earnings': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorEarnings /></AreaShell></RoleGuard>
      case 'instructor/reviews': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorReviews /></AreaShell></RoleGuard>
      case 'instructor/messages': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><MessagesPage /></AreaShell></RoleGuard>
      case 'instructor/notifications': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><NotificationsPage testid="instructor-notifications" /></AreaShell></RoleGuard>
      case 'instructor/bulk-enroll': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><BulkEnrollPage /></AreaShell></RoleGuard>
      // admin
      case 'admin/messages': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><MessagesAdmin /></AreaShell></RoleGuard>
      case 'admin/dashboard': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AdminDashboard /></AreaShell></RoleGuard>
      case 'admin/analytics': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AnalyticsPage /></AreaShell></RoleGuard>
      case 'admin/database': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><DatabaseAdmin /></AreaShell></RoleGuard>
      case 'admin/users': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><UsersAdmin /></AreaShell></RoleGuard>
      case 'admin/bulk-enroll': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><BulkEnrollPage /></AreaShell></RoleGuard>
      case 'admin/courses': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CoursesAdmin /></AreaShell></RoleGuard>
      case 'admin/lessons': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><LessonsAdmin /></AreaShell></RoleGuard>
      case 'admin/quizzes': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><QuizzesAdmin /></AreaShell></RoleGuard>
      case 'admin/paths': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><PathsAdmin /></AreaShell></RoleGuard>
      case 'admin/shop': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><ShopAdmin /></AreaShell></RoleGuard>
      case 'admin/materials': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><MaterialsAdmin /></AreaShell></RoleGuard>
      case 'admin/commissions': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CommissionsAdmin /></AreaShell></RoleGuard>
      case 'admin/withdrawals': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><WithdrawalsAdmin /></AreaShell></RoleGuard>
      case 'admin/verifications': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><VerificationsAdmin /></AreaShell></RoleGuard>
      case 'admin/institutions': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><InstitutionsAdmin /></AreaShell></RoleGuard>
      case 'admin/ads': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AdsAdmin /></AreaShell></RoleGuard>
      case 'admin/reports': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><ReportsAdmin /></AreaShell></RoleGuard>
      case 'admin/categories': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CategoriesAdmin /></AreaShell></RoleGuard>
      case 'admin/payments': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><PaymentsAdmin /></AreaShell></RoleGuard>
      case 'admin/merit': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><MeritAdmin /></AreaShell></RoleGuard>
      case 'admin/coupons': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CouponsAdmin /></AreaShell></RoleGuard>
      case 'admin/certificates': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CertificatesAdmin /></AreaShell></RoleGuard>
      case 'admin/gamification': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><GamificationAdmin /></AreaShell></RoleGuard>
      case 'admin/chatbot': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><ChatbotAdmin /></AreaShell></RoleGuard>
      case 'admin/knowledge': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><KnowledgeAdmin /></AreaShell></RoleGuard>
      case 'admin/posts': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><PostsAdmin /></AreaShell></RoleGuard>
      case 'admin/comments': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><CommentsAdmin /></AreaShell></RoleGuard>
      case 'admin/notifications': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><NotificationsAdmin /></AreaShell></RoleGuard>
      case 'admin/tickets': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><TicketsAdmin /></AreaShell></RoleGuard>
      case 'admin/email': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><EmailAdmin /></AreaShell></RoleGuard>
      case 'admin/testimonials': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><TestimonialsAdmin /></AreaShell></RoleGuard>
      case 'admin/partners': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><PartnersAdmin /></AreaShell></RoleGuard>
      case 'admin/donations': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><DonationsAdmin /></AreaShell></RoleGuard>
      case 'admin/logs': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><LogsAdmin /></AreaShell></RoleGuard>
      case 'admin/settings': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><SettingsAdmin /></AreaShell></RoleGuard>
      // partilhado
      case 'profile': return <SessionGate><ProfileShell /></SessionGate>
      default:
        return <HomePage />
    }
  })()

  // v2.14: /auth é página pública (header + rodapé como as restantes) — apenas
  // wizard e reset-password mantêm layout dedicado
  if (p === 'wizard' || p === 'reset-password') return <>{content}</>

  // v2.11: áreas (student/instructor/admin/profile) têm shell próprio — sem header/rodapé públicos
  if (isArea) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex flex-col">{content}</div>
        <ChatbotWidget />
        <GlobalShortcuts />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col">{content}</div>
      <Footer />
      <ChatbotWidget />
      <GlobalShortcuts />
    </div>
  )
}

/** v2.20: callback OAuth (Google/GitHub) — o provedor devolve o utilizador ao site
 *  com tokens no fragmento (#access_token=…). Este efeito global:
 *   1. extrai e limpa o fragmento;  2. valida os tokens no servidor (/api/auth oauth)
 *   que cria a sessão por cookie;   3. navega para a área da conta (ou /auth com erro).
 *  Corre uma única vez, na carga da página — antes de qualquer rota renderizar. */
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
    // limpa o fragmento de imediato (evita re-processamento e tokens visíveis)
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    if (providerError && !access) {
      try { sessionStorage.setItem('carsai:oauth-error', providerError) } catch { /* ignore */ }
      useApp.getState().navigate('auth', { tab: 'login' }, { replace: true })
      return
    }
    if (!access) return // fragmento desconhecido — ignorar
    // ── v2.27: ponte OAuth da app nativa — a página corre no InAppBrowser do site
    // (redirect ?src=app-oauth): troca os tokens pela sessão assinada e entrega-a à
    // app via localStorage do site (a app lê com executeScript e fecha a janela).
    if (new URLSearchParams(window.location.search).get('src') === 'app-oauth') {
      let alive0 = true
      ;(async () => {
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
            document.title = 'Carsai LMS — sessão entregue à app ✓'
          } else {
            document.title = 'Carsai LMS — falha ao entregar a sessão'
          }
        } catch { document.title = 'Carsai LMS — falha ao entregar a sessão' }
      })()
      return () => { alive0 = false }
    }
    let alive = true
    ;(async () => {
      try {
        const res = await api.auth('oauth', { access_token: access, refresh_token: refresh })
        if (!alive) return
        if (!res.profile) throw new Error(t('au.oauthFailed'))
        toast.success(t('au.sessionStarted'))
        await useApp.getState().loadSession()
        let redirect = ''
        try {
          redirect = sessionStorage.getItem('carsai:oauth-redirect') || ''
          sessionStorage.removeItem('carsai:oauth-redirect')
        } catch { /* ignore */ }
        navigateToArea(res.profile.role, redirect)
      } catch {
        if (!alive) return
        try { sessionStorage.setItem('carsai:oauth-error', '1') } catch { /* ignore */ }
        useApp.getState().navigate('auth', { tab: 'login' }, { replace: true })
      }
    })()
    return () => { alive = false }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

function RootWithRouter() {
  useOAuthCallback()
  useEffect(() => {
    const cleanup = initRouter((r) => {
      useApp.setState({ route: r })
    })
    useApp.getState().loadSession()
    useApp.getState().loadSettings()
    return cleanup
  }, [])

  return <Router />
}

export default function AppRoot() {
  return (
    <I18nProvider>
      <RootWithRouter />
    </I18nProvider>
  )
}
