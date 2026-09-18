// Carsai LMS — Raiz da aplicação (router History API + layouts)
'use client'
import React, { useEffect } from 'react'
import { Header, Footer } from '@/components/layout/header-footer'
import { ChatbotWidget } from '@/components/layout/chatbot-widget'
import { Loading } from '@/components/lms/shared'
import { useApp, initRouter } from '@/store/app'
import { I18nProvider } from '@/lib/i18n'
import {
  LayoutDashboard, BookOpen, CreditCard, Award, MessageSquare, LifeBuoy, User, Trophy,
} from 'lucide-react'
import {
  HomePage, CoursesPage, CourseDetailPage, BlogPage, PostDetailPage, AboutPage,
  ContactPage, StaticPage, BecomeInstructorPage, AuthPage, ResetPasswordPage,
} from '@/components/views/public'
import { TestimonialsPage, PartnersPage, DonatePage } from '@/components/views/community'
import { ToolsPage } from '@/components/views/tools'
import {
  AreaShell, StudentDashboard, LearnPage, PaymentsPage, CertificatesPage,
  MessagesPage, SupportPage, StudentNotifications,
} from '@/components/views/student'
import { GamificationPage } from '@/components/views/gamification'
import {
  INSTRUCTOR_NAV, InstructorDashboard, InstructorCourses, CourseEditorPage,
  InstructorStudents, InstructorEarnings, InstructorReviews,
} from '@/components/views/instructor'
import {
  ADMIN_NAV, AdminDashboard, UsersAdmin, CoursesAdmin, CategoriesAdmin, PaymentsAdmin,
  CouponsAdmin, CertificatesAdmin, PostsAdmin, CommentsAdmin, NotificationsAdmin,
  TicketsAdmin, LogsAdmin, SettingsAdmin, ProfilePage, TestimonialsAdmin, PartnersAdmin, DonationsAdmin, EmailAdmin, GamificationAdmin, ChatbotAdmin,
} from '@/components/views/admin'
import { WizardPage } from '@/components/views/wizard'

const STUDENT_NAV = [
  { key: 'n.dashboard', path: 'student/dashboard', icon: LayoutDashboard },
  { key: 'n.myCourses', path: 'student/dashboard', icon: BookOpen },
  { key: 'n.payments', path: 'student/payments', icon: CreditCard },
  { key: 'n.certificates', path: 'student/certificates', icon: Award },
  { key: 'n.leaderboard', path: 'student/leaderboard', icon: Trophy },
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
    else if (sessionLoaded && profile && profile.role !== role && profile.role !== 'admin') navigate('student/dashboard')
  }, [sessionLoaded, profile, role, navigate, route.path])
  if (!sessionLoaded) return <Loading />
  if (!profile) return null
  return <>{children}</>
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
      case 'auth': return <AuthPage tab={q.tab} redirect={q.redirect} />
      case 'reset-password': return <ResetPasswordPage token={q.token} />
      case 'wizard': return <WizardPage />
      // estudante
      case 'student/dashboard': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><StudentDashboard /></AreaShell></RoleGuard>
      case 'student/learn': return <RoleGuard role="student"><div className="py-6"><LearnPage courseId={q.course} /></div></RoleGuard>
      case 'student/payments': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><PaymentsPage courseId={q.course} /></AreaShell></RoleGuard>
      case 'student/certificates': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><CertificatesPage /></AreaShell></RoleGuard>
      case 'student/leaderboard': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><GamificationPage /></AreaShell></RoleGuard>
      case 'student/messages': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><MessagesPage /></AreaShell></RoleGuard>
      case 'student/support': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><SupportPage /></AreaShell></RoleGuard>
      case 'student/notifications': return <RoleGuard role="student"><AreaShell items={STUDENT_NAV}><StudentNotifications /></AreaShell></RoleGuard>
      // instrutor
      case 'instructor/dashboard': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><InstructorDashboard /></AreaShell></RoleGuard>
      case 'instructor/courses': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><InstructorCourses /></AreaShell></RoleGuard>
      case 'instructor/course-editor': return <RoleGuard role="instructor"><div className="py-6"><CourseEditorPage courseId={q.id} /></div></RoleGuard>
      case 'instructor/students': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><InstructorStudents /></AreaShell></RoleGuard>
      case 'instructor/earnings': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><InstructorEarnings /></AreaShell></RoleGuard>
      case 'instructor/reviews': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><InstructorReviews /></AreaShell></RoleGuard>
      case 'instructor/messages': return <RoleGuard role="instructor"><AreaShell items={INSTRUCTOR_NAV}><MessagesPage /></AreaShell></RoleGuard>
      // admin
      case 'admin/dashboard': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><AdminDashboard /></AreaShell></RoleGuard>
      case 'admin/users': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><UsersAdmin /></AreaShell></RoleGuard>
      case 'admin/courses': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><CoursesAdmin /></AreaShell></RoleGuard>
      case 'admin/categories': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><CategoriesAdmin /></AreaShell></RoleGuard>
      case 'admin/payments': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><PaymentsAdmin /></AreaShell></RoleGuard>
      case 'admin/coupons': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><CouponsAdmin /></AreaShell></RoleGuard>
      case 'admin/certificates': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><CertificatesAdmin /></AreaShell></RoleGuard>
      case 'admin/gamification': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><GamificationAdmin /></AreaShell></RoleGuard>
      case 'admin/chatbot': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><ChatbotAdmin /></AreaShell></RoleGuard>
      case 'admin/posts': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><PostsAdmin /></AreaShell></RoleGuard>
      case 'admin/comments': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><CommentsAdmin /></AreaShell></RoleGuard>
      case 'admin/notifications': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><NotificationsAdmin /></AreaShell></RoleGuard>
      case 'admin/tickets': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><TicketsAdmin /></AreaShell></RoleGuard>
      case 'admin/email': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><EmailAdmin /></AreaShell></RoleGuard>
      case 'admin/testimonials': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><TestimonialsAdmin /></AreaShell></RoleGuard>
      case 'admin/partners': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><PartnersAdmin /></AreaShell></RoleGuard>
      case 'admin/donations': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><DonationsAdmin /></AreaShell></RoleGuard>
      case 'admin/logs': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><LogsAdmin /></AreaShell></RoleGuard>
      case 'admin/settings': return <RoleGuard role="admin"><AreaShell items={ADMIN_NAV}><SettingsAdmin /></AreaShell></RoleGuard>
      // partilhado
      case 'profile': return <RoleGuard role="student"><div className="py-8"><ProfilePage /></div></RoleGuard>
      default:
        return <HomePage />
    }
  })()

  if (p === 'auth' || p === 'wizard' || p === 'reset-password') return <>{content}</>

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex flex-col">{content}</div>
      {isArea ? null : <Footer />}
      <ChatbotWidget />
    </div>
  )
}

function RootWithRouter() {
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
