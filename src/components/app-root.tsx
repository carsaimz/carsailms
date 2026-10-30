// Carsai LMS — Raiz da aplicação (router History API + layouts)
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Header, Footer, SiteBanner } from '@/components/layout/header-footer'
import { ChatbotWidget } from '@/components/layout/chatbot-widget'
import { Loading, BackToTop } from '@/components/lms/shared'
import { BootOverlay } from '@/components/boot-overlay'
import { GlobalShortcuts } from '@/components/lms/shortcuts'
import { useApp, initRouter, areaForRole, navigateToArea } from '@/store/app'
import '@/lib/app-fetch' // v2.27: intercepta fetch da app nativa (API base + Bearer) — deve vir cedo
import { apiUrl, authHeaders } from '@/lib/app-shell' // v2.114: registo do token FCM nativo
import { wasHeadInjection } from '@/lib/inject-head' // v2.137: OAuth recarrega quando já correm scripts de terceiros (VIP/admin nunca herdam anúncios)
import { I18nProvider, useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import { deepLinkFromLocation, installDeepLinkHandler, parseDeepLink } from '@/lib/deep-links'
import {
  LayoutDashboard, BookOpen, CreditCard, Award, MessageSquare, LifeBuoy, User, Trophy, Gift, Route, ShoppingBag, ClipboardList, Radio, Package, Medal,
  Building2, Handshake, Users, UsersRound, CalendarDays, WifiOff, Settings, Table2,
} from 'lucide-react'
import {
  HomePage, CoursesPage, CourseDetailPage, BlogPage, PostDetailPage, AboutPage,
  ContactPage, StaticPage, BecomeInstructorPage, AuthPage, ResetPasswordPage, PremiumPage, InstructorProfilePage,
  RankingPage, VerifyPage,
} from '@/components/views/public'
import { FaqPage } from '@/components/views/faq'
// v2.72 (Z): leitura offline (aulas guardadas no dispositivo)
import { OfflineReaderPage } from '@/components/views/offline'
import { InvoicePage } from '@/components/views/invoice'
import { ConfirmHost } from '@/components/lms/confirm'
// v2.117: vigia de actualizações nas APPS (diálogo ao abrir + toast cada 30 min)
import AppUpdateWatcher from '@/components/app-update-watcher'
import { TestimonialsPage, PartnersPage, DonatePage } from '@/components/views/community'
import { ToolsPage } from '@/components/views/tools'
// v2.111: modo manutenção — página + barra do admin (regra)
import { MaintenancePage, MaintenanceAdminBar } from '@/components/views/maintenance'
import { maintenanceActive } from '@/lib/maintenance'
// v2.66: páginas de documentação (/docs) — hub + 9 guias por audiência
import { DocsPage } from '@/components/views/docs'
import { PathsPage, PathDetailPage, MyPathsPage, PathsAdmin, PathCertificatePrintPage } from '@/components/views/paths'
import { ShopPage, ShopAdmin } from '@/components/views/shop'
import { StudentMaterials, InstructorMaterials, MaterialsAdmin } from '@/components/views/materials'
import { InstructorVerification, VerificationsAdmin, InstructorInstitution, InstitutionsAdmin, CommissionsAdmin, WithdrawalsAdmin } from '@/components/views/trust'
import { AdsAdmin } from '@/components/views/marketing'
import { ReportsAdmin } from '@/components/views/reports'
import {
  StudentDashboard, LearnPage, PaymentsPage, CheckoutPage, CertificatesPage,
  StudentMessages, SupportPage, StudentNotifications, ReferralsPage, NotificationsPage, StudentAssignments, StudentLive, StudentCalendarPage,
  CourseCertificatePrintPage, MyGradesPage,
} from '@/components/views/student'
import { AreaShell, type AreaKey } from '@/components/layout/area-shell'
// v2.82.0: página de Configurações nas áreas autenticadas (pedido do produto)
import { SettingsPage } from '@/components/views/settings'
import { AnalyticsPage, DatabaseAdmin } from '@/components/views/control'
import { GamificationPage, AchievementsPage } from '@/components/views/gamification'
import { KnowledgeAdmin } from '@/components/views/knowledge'
import {
  INSTRUCTOR_NAV, InstructorDashboard, InstructorCourses, CourseEditorPage, InstructorGradebook,
  InstructorStudents, InstructorEarnings, InstructorReviews, InstructorLessons, InstructorAssessments, InstructorLive,
  InstructorWithdrawals, InstructorReports, InstructorReportsPrint, InstructorMessages,
} from '@/components/views/instructor'
import {
  ADMIN_NAV, AdminDashboard, UsersAdmin, CoursesAdmin, CategoriesAdmin, PaymentsAdmin,
  CouponsAdmin, CertificatesAdmin, PostsAdmin, CommentsAdmin, NotificationsAdmin,
  TicketsAdmin, LogsAdmin, ErrorsAdmin, SettingsAdmin, ProfilePage, TestimonialsAdmin, PartnersAdmin, DonationsAdmin, EmailAdmin, GamificationAdmin, ChatbotAdmin, LessonsAdmin, QuizzesAdmin, AdminMessages, BulkEnrollPage, MeritAdmin, BrandLogosAdmin, TeamAdmin,
  InstructorsAdmin, AchievementsAdmin, QAModerationPage,
} from '@/components/views/admin'
// v2.34: áreas da instituição e do parceiro
import {
  ORGANISATION_NAV, OrganisationDashboard, OrganisationMembers, OrganisationCourses,
  OrganisationLessons, OrganisationAudits, OrganisationCommunication, OrganisationEarnings, OrganisationSettings,
} from '@/components/views/organisation'
import { PARTNER_NAV, PartnerDashboard, PartnerAds, PartnerBlog, PartnerPlaybook } from '@/components/views/partner'
import { FriendsPage, PublicProfilePage, GroupsPage } from '@/components/views/social'
// v2.91: fórum da comunidade
import { ForumPage, ForumThreadPage } from '@/components/views/forum'
import { WizardPage } from '@/components/views/wizard'

// v2.145 (BB): itens AGRUPADOS por categoria — Principal, Formação, Comunidade,
// Recompensas, Conta & sistema (cabeçalhos i18n navg.*)
const STUDENT_NAV = [
  { key: 'n.dashboard', path: 'student/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'n.myCourses', path: 'student/dashboard', icon: BookOpen, group: 'navg.learning' },
  { key: 'n.assignments', path: 'student/assignments', icon: ClipboardList, group: 'navg.learning' },
  { key: 'n.grades', path: 'student/grades', icon: Table2, group: 'navg.learning' },
  { key: 'n.calendar', path: 'student/calendar', icon: CalendarDays, group: 'navg.learning' },
  { key: 'n.live', path: 'student/live', icon: Radio, group: 'navg.learning' },
  { key: 'n.paths', path: 'student/paths', icon: Route, group: 'navg.learning' },
  { key: 'mt.nav', path: 'student/materials', icon: Package, group: 'navg.learning' },
  { key: 'n.messages', path: 'student/messages', icon: MessageSquare, group: 'navg.community' },
  { key: 'n.friends', path: 'student/friends', icon: Users, group: 'navg.community' },
  { key: 'n.groups', path: 'student/groups', icon: UsersRound, group: 'navg.community' },
  { key: 'n.shop', path: 'student/shop', icon: ShoppingBag, group: 'navg.rewards' },
  { key: 'n.payments', path: 'student/payments', icon: CreditCard, group: 'navg.rewards' },
  { key: 'n.certificates', path: 'student/certificates', icon: Award, group: 'navg.rewards' },
  { key: 'n.achievements', path: 'student/achievements', icon: Medal, group: 'navg.rewards' },
  { key: 'n.leaderboard', path: 'student/leaderboard', icon: Trophy, group: 'navg.rewards' },
  { key: 'n.referrals', path: 'student/referrals', icon: Gift, group: 'navg.rewards' },
  { key: 'n.support', path: 'student/support', icon: LifeBuoy, group: 'navg.account' },
  { key: 'off.title', path: 'student/offline', icon: WifiOff, group: 'navg.account' },
  { key: 'n.profile', path: 'student/profile', icon: User, group: 'navg.account' },
  // v2.82.0: página de configurações nas áreas autenticadas (pedido do produto)
  { key: 'n.settings', path: 'student/settings', icon: Settings, group: 'navg.account' },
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

/** Perfil com o shell da área da própria conta (v2.34: cada área tem o SEU /profile) */
function ProfileArea({ area }: { area: AreaKey }) {
  const { profile } = useApp()
  if (!profile) return null
  const items = area === 'admin' ? ADMIN_NAV : area === 'instructor' ? INSTRUCTOR_NAV
    : area === 'organisation' ? ORGANISATION_NAV : area === 'partner' ? PARTNER_NAV : STUDENT_NAV
  return <AreaShell area={area} items={items}><ProfilePage /></AreaShell>
}

/** v2.34: /profile legado — redirecciona para o perfil da área da conta */
function ProfileRedirect() {
  const { profile, navigate } = useApp()
  useEffect(() => {
    if (profile) navigate(`${profile.role === 'admin' ? 'admin' : profile.role === 'instructor' ? 'instructor' : 'student'}/profile`, {}, { replace: true })
  }, [profile, navigate])
  return null
}

/** v2.34: guarda da área da INSTITUIÇÃO — dono activo (ou admin). Membros
 *  normais mantêm o acesso às funcionalidades da área do formador. */
function OrgGuard({ children }: { children: React.ReactNode }) {
  const { t } = useI18n()
  const { profile, sessionLoaded, navigate, route } = useApp()
  const [fetched, setFetched] = useState<'loading' | 'ok' | 'no'>('loading')
  // admin tem acesso garantido — resolvido no render, sem setState no efeito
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
    api.view<{ me?: unknown } | null>('org_overview')
      .then((r) => { if (alive) setFetched(r.data ? 'ok' : 'no') })
      .catch(() => { if (alive) setFetched('no') })
    return () => { alive = false }
  }, [sessionLoaded, profile, navigate, route.path])
  if (!sessionLoaded || status === 'loading') return <Loading />
  if (!profile) return null
  if (status === 'no') {
    return (
      <AreaShell area="instructor" items={INSTRUCTOR_NAV}>
        <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="org-no-access">
          <Building2 className="w-14 h-14 mx-auto text-muted-foreground/40" />
          <h1 className="text-xl font-bold">{t('org.noArea')}</h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{t('org.noAreaHint')}</p>
          <Button onClick={() => navigate('instructor/institution')}>{t('org.openInstitution')}</Button>
        </div>
      </AreaShell>
    )
  }
  return <>{children}</>
}

/** v2.34: guarda da área do PARCEIRO — admin ou conta associada a parceiro activo */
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
    api.view<{ partner?: unknown } | null>('partner_overview')
      .then((r) => { if (alive) setFetched(r.data ? 'ok' : 'no') })
      .catch(() => { if (alive) setFetched('no') })
    return () => { alive = false }
  }, [sessionLoaded, profile, navigate, route.path])
  if (!sessionLoaded || status === 'loading') return <Loading />
  if (!profile) return null
  if (status === 'no') {
    return (
      <AreaShell area="student" items={STUDENT_NAV}>
        <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="partner-no-access">
          <Handshake className="w-14 h-14 mx-auto text-muted-foreground/40" />
          <h1 className="text-xl font-bold">{t('pt.noArea')}</h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{t('pt.noAreaHint')}</p>
        </div>
      </AreaShell>
    )
  }
  return <>{children}</>
}

function Router() {
  // v2.111: gate de MANUTENÇÃO — visitantes veem a página (com contagem);
  // o admin navega normalmente (barra discreta); /auth fica acessível (login só admin).
  const { route, settings, profile } = useApp()
  const { t } = useI18n() // v2.157 (CS): skip-link traduzido
  const [p, q] = [route.path, route.params]

  const isArea = p.startsWith('student/') || p.startsWith('instructor/') || p.startsWith('admin/')
    || p.startsWith('organisation/') || p.startsWith('partner/') || p === 'profile'

  // v2.37: rotas com SLUG em vez de id — /course/<slug>, /post/<slug>, /path/<slug>.
  // As vistas course_detail/post_detail já aceitam slug OU id; /course?id=… continua
  // a funcionar (compatibilidade com links antigos e QR codes).
  // v2.39: /u/<username> — perfil público por @username
  const slugFor = (prefix: string): string => {
    const raw = p.slice(prefix.length)
    try { return decodeURIComponent(raw) } catch { return raw }
  }

  const content = (() => {
    // v2.37: detalhe por slug (dentro do closure para manter header/rodapé)
    if (p.startsWith('course/') && p.length > 'course/'.length) return <CourseDetailPage id={slugFor('course/')} />
    if (p.startsWith('post/') && p.length > 'post/'.length) return <PostDetailPage id={slugFor('post/')} />
    if (p.startsWith('path/') && p.length > 'path/'.length) return <PathDetailPage id={slugFor('path/')} />
    if (p.startsWith('u/') && p.length > 'u/'.length) return <PublicProfilePage username={slugFor('u/')} />
    // v2.50 — S-5: QR dos certificados aponta para /verify/<serial> (deep-link directo)
    if (p.startsWith('verify/') && p.length > 'verify/'.length) return <VerifyPage initialSerial={slugFor('verify/')} />
    // v2.91 — fórum da comunidade: /forum (lista) e /forum/<id> (tópico)
    if (p.startsWith('forum/') && p.length > 'forum/'.length) return <ForumThreadPage id={slugFor('forum/')} />
    // v2.51 — T-3: PDF do certificado de trilha (/certificate/path/<serial>)
    if (p.startsWith('certificate/path/') && p.length > 'certificate/path/'.length) return <PathCertificatePrintPage serial={slugFor('certificate/path/')} />
    // v2.64 — S-5: PDF do certificado de CURSO (/certificate/course/<serial>)
    if (p.startsWith('certificate/course/') && p.length > 'certificate/course/'.length) return <CourseCertificatePrintPage serial={slugFor('certificate/course/')} />
    // v2.53 — V-4: relatórios do formador em versão imprimível (/reports/print)
    if (p === 'reports/print') return <InstructorReportsPrint />
    switch (p) {
      // público
      case 'home': return <HomePage />
      case 'courses': return <CoursesPage />
      case 'course': return <CourseDetailPage id={q.id || ''} />
      case 'blog': return <BlogPage />
      case 'post': return <PostDetailPage id={q.id || ''} />
      case 'about': return <AboutPage />
      // v2.68 (W-3): FAQ completo e pesquisavel
      case 'faq': return <FaqPage />
      case 'contact': return <ContactPage />
      case 'terms': return <StaticPage kind="terms" />
      case 'privacy': return <StaticPage kind="privacy" />
      case 'become-instructor': return <BecomeInstructorPage />
      case 'testimonials': return <TestimonialsPage />
      case 'partners': return <PartnersPage />
      case 'donate': return <DonatePage />
      case 'tools': return <ToolsPage />
      // v2.66: documentação completa (/docs, deep-link /docs?tab=student, …)
      case 'docs': return <DocsPage tab={q.tab} />
      case 'paths': return <PathsPage />
      case 'path': return <PathDetailPage id={q.id || ''} />
      case 'premium': return <PremiumPage />
      case 'ranking': return <RankingPage />
      // v2.91: fórum da comunidade
      case 'forum': return <ForumPage />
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
      // v2.156 (CI): as minhas notas — boletim do estudante
      case 'student/grades': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><MyGradesPage /></AreaShell></RoleGuard>
      case 'student/leaderboard': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><GamificationPage /></AreaShell></RoleGuard>
      // v2.43: página dedicada de Conquistas (também disponível ao formador)
      case 'student/achievements': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><AchievementsPage /></AreaShell></RoleGuard>
      case 'student/paths': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><MyPathsPage /></AreaShell></RoleGuard>
      case 'student/shop': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><ShopPage /></AreaShell></RoleGuard>
      case 'student/materials': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentMaterials /></AreaShell></RoleGuard>
      case 'student/referrals': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><ReferralsPage /></AreaShell></RoleGuard>
      case 'student/messages': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentMessages /></AreaShell></RoleGuard>
      case 'student/friends': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><FriendsPage /></AreaShell></RoleGuard>
      case 'student/groups': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><GroupsPage /></AreaShell></RoleGuard>
      case 'student/support': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><SupportPage /></AreaShell></RoleGuard>
      // v2.72 (Z): leitura offline — aulas guardadas no dispositivo
      case 'student/offline': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><OfflineReaderPage /></AreaShell></RoleGuard>
      case 'student/notifications': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentNotifications /></AreaShell></RoleGuard>
      case 'student/assignments': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentAssignments /></AreaShell></RoleGuard>
      case 'student/calendar': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentCalendarPage /></AreaShell></RoleGuard>
      case 'student/live': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><StudentLive /></AreaShell></RoleGuard>
      // instrutor
      case 'instructor/dashboard': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorDashboard /></AreaShell></RoleGuard>
      case 'instructor/courses': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorCourses /></AreaShell></RoleGuard>
      case 'instructor/lessons': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLessons /></AreaShell></RoleGuard>
      case 'instructor/assessments': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorAssessments /></AreaShell></RoleGuard>
      case 'instructor/reports': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorReports /></AreaShell></RoleGuard>
      case 'instructor/live': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLive /></AreaShell></RoleGuard>
      case 'instructor/materials': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorMaterials /></AreaShell></RoleGuard>
      case 'instructor/verification': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorVerification /></AreaShell></RoleGuard>
      case 'instructor/institution': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorInstitution /></AreaShell></RoleGuard>
      case 'instructor/withdrawals': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorWithdrawals /></AreaShell></RoleGuard>
      case 'instructor/course-editor': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><CourseEditorPage courseId={q.id} /></AreaShell></RoleGuard>
      case 'instructor/students': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorStudents /></AreaShell></RoleGuard>
      case 'instructor/gradebook': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorGradebook /></AreaShell></RoleGuard>
      case 'instructor/earnings': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorEarnings /></AreaShell></RoleGuard>
      case 'instructor/reviews': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorReviews /></AreaShell></RoleGuard>
      // v2.43: conquistas do formador (mesma página partilhada)
      case 'instructor/achievements': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><AchievementsPage /></AreaShell></RoleGuard>
      case 'instructor/messages': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorMessages /></AreaShell></RoleGuard>
      case 'instructor/groups': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><GroupsPage /></AreaShell></RoleGuard>
      case 'instructor/notifications': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><NotificationsPage testid="instructor-notifications" /></AreaShell></RoleGuard>
      case 'instructor/bulk-enroll': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><BulkEnrollPage /></AreaShell></RoleGuard>
      // ─── v2.34: área da INSTITUIÇÃO (/organisation/*) ───
      case 'organisation/dashboard': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationDashboard /></AreaShell></OrgGuard>
      case 'organisation/members': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationMembers /></AreaShell></OrgGuard>
      case 'organisation/courses': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationCourses /></AreaShell></OrgGuard>
      case 'organisation/lessons': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationLessons /></AreaShell></OrgGuard>
      case 'organisation/audits': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationAudits /></AreaShell></OrgGuard>
      case 'organisation/communication': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationCommunication /></AreaShell></OrgGuard>
      case 'organisation/earnings': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationEarnings /></AreaShell></OrgGuard>
      case 'organisation/settings': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationSettings /></AreaShell></OrgGuard>
      case 'organisation/profile': return <OrgGuard><AreaShell area="organisation" items={ORGANISATION_NAV}><ProfilePage /></AreaShell></OrgGuard>
      // ─── v2.34: área do PARCEIRO (/partner/*) ───
      case 'partner/dashboard': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><PartnerDashboard /></AreaShell></PartnerGuard>
      // v2.69 — X-5: playbook do parceiro (página imprimível → PDF)
      case 'partner/playbook': return <PartnerGuard><PartnerPlaybook /></PartnerGuard>
      case 'partner/ads': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><PartnerAds /></AreaShell></PartnerGuard>
      case 'partner/blog': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><PartnerBlog /></AreaShell></PartnerGuard>
      case 'partner/profile': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><ProfilePage /></AreaShell></PartnerGuard>
      // admin
      case 'admin/messages': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AdminMessages /></AreaShell></RoleGuard>
      case 'admin/dashboard': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AdminDashboard /></AreaShell></RoleGuard>
      case 'admin/analytics': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AnalyticsPage /></AreaShell></RoleGuard>
      case 'admin/database': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><DatabaseAdmin /></AreaShell></RoleGuard>
      case 'admin/users': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><UsersAdmin /></AreaShell></RoleGuard>
      // v2.43: formadores com estatísticas completas + conquistas dedicadas
      case 'admin/instructors': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><InstructorsAdmin /></AreaShell></RoleGuard>
      case 'admin/achievements': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><AchievementsAdmin /></AreaShell></RoleGuard>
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
      // v2.51: moderação do Q&A — todas as dúvidas da plataforma
      case 'admin/qa': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><QAModerationPage /></AreaShell></RoleGuard>
      case 'admin/notifications': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><NotificationsAdmin /></AreaShell></RoleGuard>
      case 'admin/tickets': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><TicketsAdmin /></AreaShell></RoleGuard>
      case 'admin/email': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><EmailAdmin /></AreaShell></RoleGuard>
      case 'admin/testimonials': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><TestimonialsAdmin /></AreaShell></RoleGuard>
      case 'admin/partners': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><PartnersAdmin /></AreaShell></RoleGuard>
      case 'admin/donations': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><DonationsAdmin /></AreaShell></RoleGuard>
      case 'admin/logs': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><LogsAdmin /></AreaShell></RoleGuard>
      case 'admin/errors': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><ErrorsAdmin /></AreaShell></RoleGuard>
      case 'admin/team': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><TeamAdmin /></AreaShell></RoleGuard>
      case 'admin/collaboration': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><BrandLogosAdmin /></AreaShell></RoleGuard>
      case 'admin/settings': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><SettingsAdmin /></AreaShell></RoleGuard>
      // v2.34: perfil POR ÁREA — cada área tem o seu /profile; /profile legado redirecciona
      case 'student/profile': return <SessionGate><AreaShell area="student" items={STUDENT_NAV}><ProfilePage /></AreaShell></SessionGate>
      // v2.82.0: Configurações da conta — aparência, idioma, conta e sobre (student/instructor/partner; admin e organização já têm as suas)
      case 'student/settings': return <RoleGuard role="student"><AreaShell area="student" items={STUDENT_NAV}><SettingsPage area="student" /></AreaShell></RoleGuard>
      case 'instructor/settings': return <RoleGuard role="instructor"><AreaShell area="instructor" items={INSTRUCTOR_NAV}><SettingsPage area="instructor" /></AreaShell></RoleGuard>
      case 'partner/settings': return <PartnerGuard><AreaShell area="partner" items={PARTNER_NAV}><SettingsPage area="partner" /></AreaShell></PartnerGuard>
      case 'instructor/profile': return <SessionGate><AreaShell area="instructor" items={INSTRUCTOR_NAV}><ProfilePage /></AreaShell></SessionGate>
      case 'admin/profile': return <RoleGuard role="admin"><AreaShell area="admin" items={ADMIN_NAV}><ProfilePage /></AreaShell></RoleGuard>
      case 'profile': return <SessionGate><ProfileRedirect /></SessionGate>
      default:
        return <HomePage />
    }
  })()

  // v2.111: MODO MANUTENÇÃO — tudo bloqueado excepto /auth (login apenas admin)
  if (maintenanceActive(settings) && profile?.role !== 'admin' && p !== 'auth') {
    return <MaintenancePage />
  }

  // v2.14: /auth é página pública (header + rodapé como as restantes) — apenas
  // wizard e reset-password mantêm layout dedicado
  // v2.106: transição de página — key={p} remonta o contentor a cada rota e a
  // animação .carsai-page-in (fade + subir, só GPU) volta a tocar
  if (p === 'wizard' || p === 'reset-password') return <div key={p} className="carsai-page-in">{content}</div>

  // v2.157 (CS): link «saltar para o conteúdo» — 1.º focável de TODAS as shells
  const skipLink = (
    <a
      href="#carsai-main"
      data-testid="skip-link"
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-[100] focus:inline-flex focus:items-center focus:rounded-lg focus:bg-orange-600 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
    >
      {t('c.skipContent')}
    </a>
  )

  // v2.11: áreas (student/instructor/admin/profile) têm shell próprio — sem header/rodapé públicos
  if (isArea) {
    return (
      <div className="min-h-screen flex flex-col">
        {skipLink}
        {/* v2.156 (CJ): aviso global do admin — topo de todas as áreas */}
        <SiteBanner />
        {/* v2.47: [&>div]:w-full — páginas são flex-items deste wrapper; com mx-auto
            as margens auto desligam o stretch e a largura vira fit-content — se o
            min-content de alguma linha (texto nowrap/truncate) ultrapassar o ecrã,
            a PÁGINA INTEIRA alarga e quebra a responsividade (ex.: imagem da trilha
            no celular). w-full garante largura = container sempre. */}
        {/* v2.106: key={p} + .carsai-page-in = transição suave ao navegar */}
        <div id="carsai-main" key={p} className="carsai-page-in flex-1 flex flex-col [&>div]:w-full">{content}</div>
        <ChatbotWidget />
        <GlobalShortcuts />
        {/* v2.111: barra do admin durante a manutenção */}
        {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {skipLink}
      {/* v2.156 (CJ): aviso global do admin — topo de todas as páginas públicas */}
      <SiteBanner />
      <Header />
      {/* v2.106: key={p} + .carsai-page-in = transição suave ao navegar */}
      <div id="carsai-main" key={p} className="carsai-page-in flex-1 flex flex-col [&>div]:w-full">{content}</div>
      <Footer />
      {/* v2.111: voltar ao topo + barra do admin durante a manutenção */}
      <BackToTop />
      {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}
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
        // v2.137: scripts de terceiros injectados no estado de visitante (OAuth
        // volta pela MESMA carga da página) — recarrega para re-avaliar a
        // audiência com a sessão aberta; VIP/admin nunca herdam anúncios.
        if (wasHeadInjection()) { window.location.reload(); return }
      } catch {
        if (!alive) return
        try { sessionStorage.setItem('carsai:oauth-error', '1') } catch { /* ignore */ }
        useApp.getState().navigate('auth', { tab: 'login' }, { replace: true })
      }
    })()
    return () => { alive = false }
  }, [])  
}



/** v2.35: repórter global de erros do cliente — envia window.onerror e
 *  unhandledrejection para /api/errors (com dedupe de 30 s, silencioso).
 *  O admin vê os relatórios em Admin → Erros. */
function installErrorReporter() {
  if (typeof window === 'undefined') return
  const w = window as unknown as { __carsaiErrHook?: boolean }
  if (w.__carsaiErrHook) return
  w.__carsaiErrHook = true
  let lastSent = 0
  const report = (message: string, stack: string) => {
    const now = Date.now()
    if (now - lastSent < 30_000) return // máx. 1 relatório / 30 s
    lastSent = now
    try {
      const hash = window.location.hash.replace(/^#\//, '')
      void fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, stack, path: hash || window.location.pathname }),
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

/** v2.37 FIX: na v2.35 este componente substituiu o RootWithRouter mas PERDEU a
 *  inicialização do router (initRouter) e o carregamento da sessão/settings —
 *  as rotas ficavam presas no home (o URL mudava, a vista não) e a sessão não
 *  carregava. Tudo restaurado aqui, com o repórter de erros da v2.35. */
// v2.114.0: push NATIVO (FCM) — canal Android real. O FCM entrega mesmo com a
// app fechada (o Google Play services acorda o listener; NÃO é preciso ler a
// base de dados nem manter a app aberta). Grava o token em push_tokens
// (provider 'fcm') — o servidor já envia por FCM HTTP v1/legacy. Se o build
// não tiver google-services.json, o registo falha em silêncio e a app continua
// como sempre (o push web/browser fica intacto).
async function initNativePush(): Promise<void> {
  try {
    const { Capacitor } = await import('@capacitor/core')
    if (typeof Capacitor.isNativePlatform !== 'function' || !Capacitor.isNativePlatform()) return
    const { PushNotifications } = await import('@capacitor/push-notifications')
    const perm = await PushNotifications.requestPermissions()
    if (perm.receive !== 'granted') return
    await PushNotifications.register()
    PushNotifications.addListener('registration', (t) => {
      // a sessão pode ainda estar a carregar — repete até 5× (3 s) em 401/5xx/rede
      let tries = 0
      const post = async (): Promise<void> => {
        tries++
        try {
          const res = await fetch(apiUrl('/api/notifications'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeaders() },
            body: JSON.stringify({ action: 'register_push', platform: 'android', token: t.value }),
          })
          if ((res.status === 401 || res.status >= 500) && tries < 5) window.setTimeout(() => { void post() }, 3000)
        } catch { if (tries < 5) window.setTimeout(() => { void post() }, 3000) }
      }
      void post()
    })
    // toque na notificação (app fechada ou aberta) → abre o link interno seguro
    PushNotifications.addListener('pushNotificationActionPerformed', (a) => {
      const data = (a.notification?.data || {}) as { link?: string }
      const raw = String(data.link || '')
      const r = raw.startsWith('/') ? parseDeepLink(`carsailms://${raw.replace(/^\/+/, '')}`) : parseDeepLink(raw)
      if (r) useApp.getState().navigate(r, {}, { replace: false })
    })
  } catch { /* sem FCM (google-services.json ausente) — segue sem push nativo */ }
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
    // v2.94.0: deep links carsailms:// (app nativa via @capacitor/app) +
    // fallback web ?link=carsailms%3A%2F%2F… (QR codes / protocol_handlers)
    void installDeepLinkHandler()
    // v2.114.0: push NATIVO (FCM) na app Android — o Google acorda o listener
    // mesmo com a app fechada (não precisa do banco nem da app aberta).
    // Sem google-services.json o register falha e a app segue como hoje.
    void initNativePush()
    const dl = deepLinkFromLocation()
    if (dl) useApp.getState().navigate(dl, {}, { replace: true })
    return cleanup
  }, [])

  return <Router />
}

export default function AppRoot() {
  return (
    <I18nProvider>
      {/* v2.94.0: overlay de arranque — cobre a página até a BD responder */}
      <BootOverlay />
      <RouterWithErrorReporter />
      {/* v2.42: host dos modais de confirmação (substitui confirm()/prompt() nativos) */}
      <ConfirmHost />
      {/* v2.117: actualizações — diálogo ao abrir + verificação cada 30 min nas apps */}
      <AppUpdateWatcher />
    </I18nProvider>
  )
}
