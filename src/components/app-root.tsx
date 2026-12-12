// Carsai LMS — Raiz da aplicação (router History API + layouts)
// v2.158 (DB): CODE-SPLITTING por área — o app-root importava TODAS as vistas
// (admin 5.7k linhas, student, instructor, organização, parceiro, …) num único
// grafo eager: o telemóvel descarregava ~29k linhas de vistas antes de pintar
// a página inicial («ser leve no mobile»). Agora só o público + manutenção
// (aterragem e fallback de visitas) ficam no bundle inicial; cada área/página
// vira um chunk React.lazy carregado quando a rota pede, com fallback <Loading/>.
// As barras laterais (NAVs) mudaram para views/nav-config.tsx (dados puros —
// importá-las daqui puxava o módulo inteiro outra vez).
'use client'
import React, { lazy, Suspense, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Header, Footer, SiteBanner } from '@/components/layout/header-footer'
import { ChatbotWidget } from '@/components/layout/chatbot-widget'
import { AppPromoDialog } from '@/components/layout/app-promo-dialog'
// v2.169 (EM): temas sazonais secretos (Natal/Ramadan/Eid/Ano Novo)
import { Loading, BackToTop } from '@/components/lms/shared'
import { BootOverlay } from '@/components/boot-overlay'
import { GlobalShortcuts } from '@/components/lms/shortcuts'
import { useApp, initRouter, areaForRole, navigateToArea } from '@/store/app'
import '@/lib/app-fetch' // v2.27: intercepta fetch da app nativa (API base + Bearer) — deve vir cedo
import { apiUrl, authHeaders, whenIdle } from '@/lib/app-shell' // v2.114: registo do token FCM nativo
import { wasHeadInjection } from '@/lib/inject-head' // v2.137: OAuth recarrega quando já correm scripts de terceiros (VIP/admin nunca herdam anúncios)
import { I18nProvider, useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'
import { deepLinkFromLocation, installDeepLinkHandler, parseDeepLink } from '@/lib/deep-links'
import { PublicLandingPage } from '@/components/views/public-landing'
import {
  CoursesPage, CourseDetailPage, BlogPage, PostDetailPage, AboutPage,
  ContactPage, StaticPage, BecomeInstructorPage, AuthPage, ResetPasswordPage, PremiumPage, InstructorProfilePage,
  RankingPage, VerifyPage,
} from '@/components/views/public'
import { MaintenancePage, MaintenanceAdminBar } from '@/components/views/maintenance'
import { maintenanceActive } from '@/lib/maintenance'
import { STUDENT_NAV, INSTRUCTOR_NAV, ADMIN_NAV, ORGANISATION_NAV, PARTNER_NAV } from '@/components/views/nav-config'
import { CarsaiAreaShell } from '@/components/layout/carsai-area-shell'
import type { AreaKey } from '@/components/layout/area-shell'
import { UniquePublicLayout } from '@/components/layout/unique-public-layout'
// v2.117: vigia de actualizações nas APPS (diálogo ao abrir + toast cada 30 min)
import AppUpdateWatcher from '@/components/app-update-watcher'
import { Building2, Handshake } from 'lucide-react'
// v2.42: host dos modais de confirmação (substitui confirm()/prompt() nativos)
import { ConfirmHost } from '@/components/lms/confirm'

// ─── v2.158 (DB): vistas LAZY — cada módulo vira um chunk próprio ───────────
const FaqPage = lazy(() => import('@/components/views/faq').then((m) => ({ default: m.FaqPage })))
const OfflineReaderPage = lazy(() => import('@/components/views/offline').then((m) => ({ default: m.OfflineReaderPage })))
const InvoicePage = lazy(() => import('@/components/views/invoice').then((m) => ({ default: m.InvoicePage })))
const TestimonialsPage = lazy(() => import('@/components/views/community').then((m) => ({ default: m.TestimonialsPage })))
const PartnersPage = lazy(() => import('@/components/views/community').then((m) => ({ default: m.PartnersPage })))
const DonatePage = lazy(() => import('@/components/views/community').then((m) => ({ default: m.DonatePage })))
const ToolsPage = lazy(() => import('@/components/views/tools').then((m) => ({ default: m.ToolsPage })))
const DocsPage = lazy(() => import('@/components/views/docs').then((m) => ({ default: m.DocsPage })))
// v2.173 (EQ): LABORATÓRIO — prática de código (CodeMirror num chunk próprio via
// React.lazy interno) + terminal Alpine simulado + ferramentas; 100% client-side
const LabPage = lazy(() => import('@/components/views/lab').then((m) => ({ default: m.LabPage })))
const WizardPage = lazy(() => import('@/components/views/wizard').then((m) => ({ default: m.WizardPage })))
const PathsPage = lazy(() => import('@/components/views/paths').then((m) => ({ default: m.PathsPage })))
const PathDetailPage = lazy(() => import('@/components/views/paths').then((m) => ({ default: m.PathDetailPage })))
const MyPathsPage = lazy(() => import('@/components/views/paths').then((m) => ({ default: m.MyPathsPage })))
const PathsAdmin = lazy(() => import('@/components/views/paths').then((m) => ({ default: m.PathsAdmin })))
const PathCertificatePrintPage = lazy(() => import('@/components/views/paths').then((m) => ({ default: m.PathCertificatePrintPage })))
const ShopPage = lazy(() => import('@/components/views/shop').then((m) => ({ default: m.ShopPage })))
const ShopAdmin = lazy(() => import('@/components/views/shop').then((m) => ({ default: m.ShopAdmin })))
const StudentMaterials = lazy(() => import('@/components/views/materials').then((m) => ({ default: m.StudentMaterials })))
const InstructorMaterials = lazy(() => import('@/components/views/materials').then((m) => ({ default: m.InstructorMaterials })))
const MaterialsAdmin = lazy(() => import('@/components/views/materials').then((m) => ({ default: m.MaterialsAdmin })))
const InstructorVerification = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.InstructorVerification })))
const VerificationsAdmin = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.VerificationsAdmin })))
const InstructorInstitution = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.InstructorInstitution })))
const InstitutionsAdmin = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.InstitutionsAdmin })))
const CommissionsAdmin = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.CommissionsAdmin })))
const WithdrawalsAdmin = lazy(() => import('@/components/views/trust').then((m) => ({ default: m.WithdrawalsAdmin })))
const AdsAdmin = lazy(() => import('@/components/views/marketing').then((m) => ({ default: m.AdsAdmin })))
const ReportsAdmin = lazy(() => import('@/components/views/reports').then((m) => ({ default: m.ReportsAdmin })))
const StudentDashboard = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentDashboard })))
const LearnPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.LearnPage })))
const PaymentsPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.PaymentsPage })))
const CheckoutPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.CheckoutPage })))
const CertificatesPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.CertificatesPage })))
const StudentMessages = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentMessages })))
const SupportPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.SupportPage })))
const StudentNotifications = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentNotifications })))
const ReferralsPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.ReferralsPage })))
const NotificationsPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.NotificationsPage })))
const StudentAssignments = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentAssignments })))
const StudentLive = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentLive })))
const StudentCalendarPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.StudentCalendarPage })))
const CourseCertificatePrintPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.CourseCertificatePrintPage })))
const MyGradesPage = lazy(() => import('@/components/views/student').then((m) => ({ default: m.MyGradesPage })))
const SettingsPage = lazy(() => import('@/components/views/settings').then((m) => ({ default: m.SettingsPage })))
const AnalyticsPage = lazy(() => import('@/components/views/control').then((m) => ({ default: m.AnalyticsPage })))
const DatabaseAdmin = lazy(() => import('@/components/views/control').then((m) => ({ default: m.DatabaseAdmin })))
const GamificationPage = lazy(() => import('@/components/views/gamification').then((m) => ({ default: m.GamificationPage })))
const AchievementsPage = lazy(() => import('@/components/views/gamification').then((m) => ({ default: m.AchievementsPage })))
const KnowledgeAdmin = lazy(() => import('@/components/views/knowledge').then((m) => ({ default: m.KnowledgeAdmin })))
const InstructorDashboard = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorDashboard })))
const InstructorCourses = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorCourses })))
const CourseEditorPage = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.CourseEditorPage })))
const InstructorGradebook = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorGradebook })))
const InstructorStudents = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorStudents })))
const InstructorEarnings = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorEarnings })))
const InstructorReviews = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorReviews })))
const InstructorLessons = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorLessons })))
const InstructorAssessments = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorAssessments })))
const InstructorLive = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorLive })))
const InstructorWithdrawals = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorWithdrawals })))
const InstructorReports = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorReports })))
const InstructorReportsPrint = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorReportsPrint })))
const InstructorMessages = lazy(() => import('@/components/views/instructor').then((m) => ({ default: m.InstructorMessages })))
const AdminDashboard = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.AdminDashboard })))
const UsersAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.UsersAdmin })))
const CoursesAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.CoursesAdmin })))
const CategoriesAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.CategoriesAdmin })))
const PaymentsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.PaymentsAdmin })))
const CouponsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.CouponsAdmin })))
const CertificatesAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.CertificatesAdmin })))
const PostsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.PostsAdmin })))
const CommentsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.CommentsAdmin })))
const NotificationsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.NotificationsAdmin })))
const TicketsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.TicketsAdmin })))
const LogsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.LogsAdmin })))
const ErrorsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.ErrorsAdmin })))
const SettingsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.SettingsAdmin })))
const ProfilePage = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.ProfilePage })))
const TestimonialsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.TestimonialsAdmin })))
const PartnersAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.PartnersAdmin })))
const DonationsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.DonationsAdmin })))
const EmailAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.EmailAdmin })))
const GamificationAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.GamificationAdmin })))
const ChatbotAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.ChatbotAdmin })))
const LessonsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.LessonsAdmin })))
const QuizzesAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.QuizzesAdmin })))
const AdminMessages = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.AdminMessages })))
const BulkEnrollPage = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.BulkEnrollPage })))
const MeritAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.MeritAdmin })))
const BrandLogosAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.BrandLogosAdmin })))
const TeamAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.TeamAdmin })))
const InstructorsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.InstructorsAdmin })))
const AchievementsAdmin = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.AchievementsAdmin })))
const QAModerationPage = lazy(() => import('@/components/views/admin').then((m) => ({ default: m.QAModerationPage })))
const OrganisationDashboard = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationDashboard })))
const OrganisationMembers = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationMembers })))
const OrganisationCourses = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationCourses })))
const OrganisationLessons = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationLessons })))
const OrganisationAudits = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationAudits })))
const OrganisationCommunication = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationCommunication })))
const OrganisationEarnings = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationEarnings })))
const OrganisationSettings = lazy(() => import('@/components/views/organisation').then((m) => ({ default: m.OrganisationSettings })))
const PartnerDashboard = lazy(() => import('@/components/views/partner').then((m) => ({ default: m.PartnerDashboard })))
const PartnerAds = lazy(() => import('@/components/views/partner').then((m) => ({ default: m.PartnerAds })))
const PartnerBlog = lazy(() => import('@/components/views/partner').then((m) => ({ default: m.PartnerBlog })))
const PartnerPlaybook = lazy(() => import('@/components/views/partner').then((m) => ({ default: m.PartnerPlaybook })))
const FriendsPage = lazy(() => import('@/components/views/social').then((m) => ({ default: m.FriendsPage })))
const PublicProfilePage = lazy(() => import('@/components/views/social').then((m) => ({ default: m.PublicProfilePage })))
const GroupsPage = lazy(() => import('@/components/views/social').then((m) => ({ default: m.GroupsPage })))
const ForumPage = lazy(() => import('@/components/views/forum').then((m) => ({ default: m.ForumPage })))
const ForumThreadPage = lazy(() => import('@/components/views/forum').then((m) => ({ default: m.ForumThreadPage })))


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
  return <CarsaiAreaShell area={area} items={items}><ProfilePage /></CarsaiAreaShell>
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
      <CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}>
        <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="org-no-access">
          <Building2 className="w-14 h-14 mx-auto text-muted-foreground/40" />
          <h1 className="text-xl font-bold">{t('org.noArea')}</h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{t('org.noAreaHint')}</p>
          <Button onClick={() => navigate('instructor/institution')}>{t('org.openInstitution')}</Button>
        </div>
      </CarsaiAreaShell>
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
      <CarsaiAreaShell area="student" items={STUDENT_NAV}>
        <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="partner-no-access">
          <Handshake className="w-14 h-14 mx-auto text-muted-foreground/40" />
          <h1 className="text-xl font-bold">{t('pt.noArea')}</h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">{t('pt.noAreaHint')}</p>
        </div>
      </CarsaiAreaShell>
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

  // v2.158 (DB): fallback ÚNICO do code-splitting — enquanto o chunk da rota
  // chega, mostra o <Loading/> da plataforma (o mesmo spinner das páginas) em
  // vez de ecrã em branco; as vistas públicas (aterragem/auth) e a manutenção
  // seguem eager, nunca caem aqui.
  const content = (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center p-10"><Loading /></div>
    }>
      {(() => {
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
      case 'home': return (<UniquePublicLayout><PublicLandingPage /></UniquePublicLayout>)
      case 'courses': return (<UniquePublicLayout><CoursesPage /></UniquePublicLayout>)
      case 'course': return (<UniquePublicLayout><CourseDetailPage id={q.id || ''} /></UniquePublicLayout>)
      case 'blog': return (<UniquePublicLayout><BlogPage /></UniquePublicLayout>)
      case 'post': return (<UniquePublicLayout><PostDetailPage id={q.id || ''} /></UniquePublicLayout>)
      case 'about': return (<UniquePublicLayout><AboutPage /></UniquePublicLayout>)
      // v2.68 (W-3): FAQ completo e pesquisavel
      case 'faq': return (<UniquePublicLayout><FaqPage /></UniquePublicLayout>)
      case 'contact': return (<UniquePublicLayout><ContactPage /></UniquePublicLayout>)
      case 'terms': return (<UniquePublicLayout><StaticPage kind="terms" /></UniquePublicLayout>)
      case 'privacy': return (<UniquePublicLayout><StaticPage kind="privacy" /></UniquePublicLayout>)
      // v2.164 (EH): estrutura legal completa — DMCA + Política de Cookies
      case 'dmca': return (<UniquePublicLayout><StaticPage kind="dmca" /></UniquePublicLayout>)
      case 'cookies': return (<UniquePublicLayout><StaticPage kind="cookies" /></UniquePublicLayout>)
      case 'become-instructor': return (<UniquePublicLayout><BecomeInstructorPage /></UniquePublicLayout>)
      case 'testimonials': return (<UniquePublicLayout><TestimonialsPage /></UniquePublicLayout>)
      case 'partners': return (<UniquePublicLayout><PartnersPage /></UniquePublicLayout>)
      case 'donate': return (<UniquePublicLayout><DonatePage /></UniquePublicLayout>)
      case 'tools': return (<UniquePublicLayout><ToolsPage /></UniquePublicLayout>)
      // v2.173 (EQ): laboratório de prática (público e deep-linkable: /lab)
      case 'lab': return (<UniquePublicLayout><LabPage /></UniquePublicLayout>)
      // v2.175 (ES): o laboratório vive DENTRO das shells de estudante e formador
      // (pedidos do produto: «o laboratório na área de estudante e formador») —
      // a sidebar da área permanece visível e a rota continua deep-linkable.
      case 'student/lab': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><LabPage /></CarsaiAreaShell></RoleGuard>
      case 'instructor/lab': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><LabPage /></CarsaiAreaShell></RoleGuard>
      // v2.66: documentação completa (/docs, deep-link /docs?tab=student, …)
      case 'docs': return (<UniquePublicLayout><DocsPage tab={q.tab} /></UniquePublicLayout>)
      case 'paths': return (<UniquePublicLayout><PathsPage /></UniquePublicLayout>)
      case 'path': return (<UniquePublicLayout><PathDetailPage id={q.id || ''} /></UniquePublicLayout>)
      case 'premium': return (<UniquePublicLayout><PremiumPage /></UniquePublicLayout>)
      case 'ranking': return (<UniquePublicLayout><RankingPage /></UniquePublicLayout>)
      // v2.91: fórum da comunidade
      case 'forum': return (<UniquePublicLayout><ForumPage /></UniquePublicLayout>)
      case 'verify': return (<UniquePublicLayout><VerifyPage /></UniquePublicLayout>)
      case 'instructor-profile': return (<UniquePublicLayout><InstructorProfilePage id={q.id || ''} /></UniquePublicLayout>)
      case 'auth': return (<UniquePublicLayout><AuthPage tab={q.tab} redirect={q.redirect} /></UniquePublicLayout>)
      case 'invoice': return (<UniquePublicLayout><SessionGate><InvoicePage id={q.id} paymentId={q.payment} /></SessionGate></UniquePublicLayout>)
      case 'reset-password': return (<UniquePublicLayout><ResetPasswordPage token={q.token} /></UniquePublicLayout>)
      case 'wizard': return (<UniquePublicLayout><WizardPage /></UniquePublicLayout>)
      // estudante — v2.11: shell próprio (header + sidebar offcanvas por área)
      case 'student/dashboard': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentDashboard /></CarsaiAreaShell></RoleGuard>
      case 'student/learn': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><LearnPage courseId={q.course} initialLessonId={q.l} /></CarsaiAreaShell></RoleGuard>
      case 'student/payments': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><PaymentsPage courseId={q.course} /></CarsaiAreaShell></RoleGuard>
      case 'student/checkout': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><CheckoutPage courseId={q.course} /></CarsaiAreaShell></RoleGuard>
      case 'student/certificates': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><CertificatesPage /></CarsaiAreaShell></RoleGuard>
      // v2.156 (CI): as minhas notas — boletim do estudante
      case 'student/grades': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><MyGradesPage /></CarsaiAreaShell></RoleGuard>
      case 'student/leaderboard': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><GamificationPage /></CarsaiAreaShell></RoleGuard>
      // v2.43: página dedicada de Conquistas (também disponível ao formador)
      case 'student/achievements': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><AchievementsPage /></CarsaiAreaShell></RoleGuard>
      case 'student/paths': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><MyPathsPage /></CarsaiAreaShell></RoleGuard>
      case 'student/shop': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><ShopPage /></CarsaiAreaShell></RoleGuard>
      case 'student/materials': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentMaterials /></CarsaiAreaShell></RoleGuard>
      case 'student/referrals': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><ReferralsPage /></CarsaiAreaShell></RoleGuard>
      case 'student/messages': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentMessages /></CarsaiAreaShell></RoleGuard>
      case 'student/friends': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><FriendsPage /></CarsaiAreaShell></RoleGuard>
      case 'student/groups': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><GroupsPage /></CarsaiAreaShell></RoleGuard>
      case 'student/support': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><SupportPage /></CarsaiAreaShell></RoleGuard>
      // v2.72 (Z): leitura offline — aulas guardadas no dispositivo
      case 'student/offline': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><OfflineReaderPage /></CarsaiAreaShell></RoleGuard>
      case 'student/notifications': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentNotifications /></CarsaiAreaShell></RoleGuard>
      case 'student/assignments': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentAssignments /></CarsaiAreaShell></RoleGuard>
      case 'student/calendar': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentCalendarPage /></CarsaiAreaShell></RoleGuard>
      case 'student/live': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><StudentLive /></CarsaiAreaShell></RoleGuard>
      // instrutor
      case 'instructor/dashboard': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorDashboard /></CarsaiAreaShell></RoleGuard>
      case 'instructor/courses': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorCourses /></CarsaiAreaShell></RoleGuard>
      case 'instructor/lessons': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLessons /></CarsaiAreaShell></RoleGuard>
      case 'instructor/assessments': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorAssessments /></CarsaiAreaShell></RoleGuard>
      case 'instructor/reports': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorReports /></CarsaiAreaShell></RoleGuard>
      case 'instructor/live': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorLive /></CarsaiAreaShell></RoleGuard>
      case 'instructor/materials': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorMaterials /></CarsaiAreaShell></RoleGuard>
      case 'instructor/verification': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorVerification /></CarsaiAreaShell></RoleGuard>
      case 'instructor/institution': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorInstitution /></CarsaiAreaShell></RoleGuard>
      case 'instructor/withdrawals': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorWithdrawals /></CarsaiAreaShell></RoleGuard>
      case 'instructor/course-editor': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><CourseEditorPage courseId={q.id} /></CarsaiAreaShell></RoleGuard>
      case 'instructor/students': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorStudents /></CarsaiAreaShell></RoleGuard>
      case 'instructor/gradebook': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorGradebook /></CarsaiAreaShell></RoleGuard>
      case 'instructor/earnings': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorEarnings /></CarsaiAreaShell></RoleGuard>
      case 'instructor/reviews': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorReviews /></CarsaiAreaShell></RoleGuard>
      // v2.43: conquistas do formador (mesma página partilhada)
      case 'instructor/achievements': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><AchievementsPage /></CarsaiAreaShell></RoleGuard>
      case 'instructor/messages': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><InstructorMessages /></CarsaiAreaShell></RoleGuard>
      case 'instructor/groups': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><GroupsPage /></CarsaiAreaShell></RoleGuard>
      case 'instructor/notifications': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><NotificationsPage testid="instructor-notifications" /></CarsaiAreaShell></RoleGuard>
      case 'instructor/bulk-enroll': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><BulkEnrollPage /></CarsaiAreaShell></RoleGuard>
      // ─── v2.34: área da INSTITUIÇÃO (/organisation/*) ───
      case 'organisation/dashboard': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationDashboard /></CarsaiAreaShell></OrgGuard>
      case 'organisation/members': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationMembers /></CarsaiAreaShell></OrgGuard>
      case 'organisation/courses': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationCourses /></CarsaiAreaShell></OrgGuard>
      case 'organisation/lessons': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationLessons /></CarsaiAreaShell></OrgGuard>
      case 'organisation/audits': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationAudits /></CarsaiAreaShell></OrgGuard>
      case 'organisation/communication': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationCommunication /></CarsaiAreaShell></OrgGuard>
      case 'organisation/earnings': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationEarnings /></CarsaiAreaShell></OrgGuard>
      case 'organisation/settings': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><OrganisationSettings /></CarsaiAreaShell></OrgGuard>
      case 'organisation/profile': return <OrgGuard><CarsaiAreaShell area="organisation" items={ORGANISATION_NAV}><ProfilePage /></CarsaiAreaShell></OrgGuard>
      // ─── v2.34: área do PARCEIRO (/partner/*) ───
      case 'partner/dashboard': return <PartnerGuard><CarsaiAreaShell area="partner" items={PARTNER_NAV}><PartnerDashboard /></CarsaiAreaShell></PartnerGuard>
      // v2.69 — X-5: playbook do parceiro (página imprimível → PDF)
      case 'partner/playbook': return <PartnerGuard><PartnerPlaybook /></PartnerGuard>
      case 'partner/ads': return <PartnerGuard><CarsaiAreaShell area="partner" items={PARTNER_NAV}><PartnerAds /></CarsaiAreaShell></PartnerGuard>
      case 'partner/blog': return <PartnerGuard><CarsaiAreaShell area="partner" items={PARTNER_NAV}><PartnerBlog /></CarsaiAreaShell></PartnerGuard>
      case 'partner/profile': return <PartnerGuard><CarsaiAreaShell area="partner" items={PARTNER_NAV}><ProfilePage /></CarsaiAreaShell></PartnerGuard>
      // admin
      case 'admin/messages': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><AdminMessages /></CarsaiAreaShell></RoleGuard>
      case 'admin/dashboard': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><AdminDashboard /></CarsaiAreaShell></RoleGuard>
      case 'admin/analytics': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><AnalyticsPage /></CarsaiAreaShell></RoleGuard>
      case 'admin/database': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><DatabaseAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/users': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><UsersAdmin /></CarsaiAreaShell></RoleGuard>
      // v2.43: formadores com estatísticas completas + conquistas dedicadas
      case 'admin/instructors': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><InstructorsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/achievements': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><AchievementsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/bulk-enroll': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><BulkEnrollPage /></CarsaiAreaShell></RoleGuard>
      case 'admin/courses': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CoursesAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/lessons': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><LessonsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/quizzes': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><QuizzesAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/paths': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><PathsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/shop': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><ShopAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/materials': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><MaterialsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/commissions': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CommissionsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/withdrawals': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><WithdrawalsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/verifications': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><VerificationsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/institutions': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><InstitutionsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/ads': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><AdsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/reports': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><ReportsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/categories': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CategoriesAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/payments': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><PaymentsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/merit': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><MeritAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/coupons': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CouponsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/certificates': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CertificatesAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/gamification': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><GamificationAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/chatbot': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><ChatbotAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/knowledge': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><KnowledgeAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/posts': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><PostsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/comments': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><CommentsAdmin /></CarsaiAreaShell></RoleGuard>
      // v2.51: moderação do Q&A — todas as dúvidas da plataforma
      case 'admin/qa': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><QAModerationPage /></CarsaiAreaShell></RoleGuard>
      case 'admin/notifications': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><NotificationsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/tickets': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><TicketsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/email': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><EmailAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/testimonials': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><TestimonialsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/partners': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><PartnersAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/donations': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><DonationsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/logs': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><LogsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/errors': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><ErrorsAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/team': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><TeamAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/collaboration': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><BrandLogosAdmin /></CarsaiAreaShell></RoleGuard>
      case 'admin/settings': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><SettingsAdmin /></CarsaiAreaShell></RoleGuard>
      // v2.34: perfil POR ÁREA — cada área tem o seu /profile; /profile legado redirecciona
      case 'student/profile': return <SessionGate><CarsaiAreaShell area="student" items={STUDENT_NAV}><ProfilePage /></CarsaiAreaShell></SessionGate>
      // v2.82.0: Configurações da conta — aparência, idioma, conta e sobre (student/instructor/partner; admin e organização já têm as suas)
      case 'student/settings': return <RoleGuard role="student"><CarsaiAreaShell area="student" items={STUDENT_NAV}><SettingsPage area="student" /></CarsaiAreaShell></RoleGuard>
      case 'instructor/settings': return <RoleGuard role="instructor"><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><SettingsPage area="instructor" /></CarsaiAreaShell></RoleGuard>
      case 'partner/settings': return <PartnerGuard><CarsaiAreaShell area="partner" items={PARTNER_NAV}><SettingsPage area="partner" /></CarsaiAreaShell></PartnerGuard>
      case 'instructor/profile': return <SessionGate><CarsaiAreaShell area="instructor" items={INSTRUCTOR_NAV}><ProfilePage /></CarsaiAreaShell></SessionGate>
      case 'admin/profile': return <RoleGuard role="admin"><CarsaiAreaShell area="admin" items={ADMIN_NAV}><ProfilePage /></CarsaiAreaShell></RoleGuard>
      case 'profile': return <SessionGate><ProfileRedirect /></SessionGate>
      default:
        return <PublicLandingPage />
    }
      })()}
    </Suspense>
  )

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
        <AppPromoDialog />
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
      <AppPromoDialog />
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
    // v2.158 (DD): corre OCIOSO — o arranque pinta primeiro (o registo FCM
    // só precisa do token; não compete com o primeiro render no telemóvel).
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
