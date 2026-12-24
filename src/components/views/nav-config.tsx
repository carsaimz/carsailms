// Carsai Academy — v2.158 (DB): configuração das barras laterais num módulo LEVE.
// As constantes viviam DENTRO das views pesadas (admin.tsx 5.7k linhas,
// student/instructor/…) e o app-root importava-as a partir daí — o que puxava
// TODO o módulo para o bundle inicial e matava o code-splitting das áreas.
// Agora: dados puros (ícone + chave i18n + rota + grupo) num ficheiro pequeno,
// importado pelo app-root e pelo AreaShell sem arrastar as vistas.
// EN: sidebar config lives in a LIGHT module — the constants used to live inside
// the heavy view modules and app-root imported them from there, pulling every
// area into the initial bundle and defeating lazy-loading. Pure data now.
'use client'
import type { AreaNavItem } from '@/components/layout/area-shell'
import {
  LayoutDashboard, BookOpen, ClipboardList, Table2, CalendarDays, Radio, Route, Package,
  MessageSquare, Users, UsersRound, ShoppingBag, CreditCard, Award, Medal, Trophy, Gift,
  LifeBuoy, WifiOff, User, Settings,
  BarChart3, Globe, GraduationCap, Briefcase, UserPlus, PlayCircle, HelpCircle, Tag,
  FileBarChart2, FileText, MessageCircle, MessageCircleQuestion, MessageSquareQuote, Bot,
  BrainCircuit, Wallet, Percent, Banknote, Coins, Heart, Megaphone, Handshake, Images,
  Mail, Bell, BadgeCheck, Building2, ScrollText, Bug, Database, ListVideo, ClipboardCheck,
  FlaskConical,
  Star, Newspaper,
} from 'lucide-react'

// v2.145 (BB): itens AGRUPADOS por categoria — Principal, Formação, Comunidade, Recompensas, Conta
export const STUDENT_NAV: AreaNavItem[] = [
  { key: 'n.dashboard', path: 'student/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'n.myCourses', path: 'student/dashboard', icon: BookOpen, group: 'navg.learning' },
  { key: 'n.assignments', path: 'student/assignments', icon: ClipboardList, group: 'navg.learning' },
  { key: 'n.grades', path: 'student/grades', icon: Table2, group: 'navg.learning' },
  { key: 'n.calendar', path: 'student/calendar', icon: CalendarDays, group: 'navg.learning' },
  { key: 'n.live', path: 'student/live', icon: Radio, group: 'navg.learning' },
  { key: 'n.paths', path: 'student/paths', icon: Route, group: 'navg.learning' },
  // v2.173 (EQ): laboratório de prática — editor de código, terminal Alpine e ferramentas
  // v2.175 (ES): rota por área (student/lab) — o laboratório vive DENTRO da shell do estudante
  { key: 'n.lab', path: 'student/lab', icon: FlaskConical, group: 'navg.learning' },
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

export const INSTRUCTOR_NAV: AreaNavItem[] = [
  { key: 'n.dashboard', path: 'instructor/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'n.coursesMgmt', path: 'instructor/courses', icon: BookOpen, group: 'navg.teaching' },
  { key: 'n.lessons', path: 'instructor/lessons', icon: ListVideo, group: 'navg.teaching' },
  { key: 'n.assessments', path: 'instructor/assessments', icon: ClipboardCheck, group: 'navg.teaching' },
  { key: 'n.reports', path: 'instructor/reports', icon: Table2, group: 'navg.teaching' },
  { key: 'n.live', path: 'instructor/live', icon: Radio, group: 'navg.teaching' },
  // v2.175 (ES): o laboratório também na área do formador (pedidos do produto — prática e demo)
  { key: 'n.lab', path: 'instructor/lab', icon: FlaskConical, group: 'navg.teaching' },
  { key: 'mt.nav', path: 'instructor/materials', icon: Package, group: 'navg.teaching' },
  { key: 'n.students', path: 'instructor/students', icon: Users, group: 'navg.students' },
  { key: 'gb.title', path: 'instructor/gradebook', icon: ClipboardList, group: 'navg.students' },
  { key: 'be.title', path: 'instructor/bulk-enroll', icon: UserPlus, group: 'navg.students' },
  { key: 'n.earnings', path: 'instructor/earnings', icon: Wallet, group: 'navg.finance' },
  { key: 'wd.nav', path: 'instructor/withdrawals', icon: Banknote, group: 'navg.finance' },
  { key: 'n.reviews', path: 'instructor/reviews', icon: Star, group: 'navg.community' },
  { key: 'n.achievements', path: 'instructor/achievements', icon: Medal, group: 'navg.community' },
  { key: 'n.messages', path: 'instructor/messages', icon: MessageSquare, group: 'navg.community' },
  { key: 'n.groups', path: 'instructor/groups', icon: UsersRound, group: 'navg.community' },
  { key: 'n.notifications', path: 'instructor/notifications', icon: Bell, group: 'navg.community' },
  { key: 'ky.nav', path: 'instructor/verification', icon: BadgeCheck, group: 'navg.account' },
  { key: 'ins.nav', path: 'instructor/institution', icon: Building2, group: 'navg.account' },
  { key: 'n.profile', path: 'instructor/profile', icon: Users, group: 'navg.account' },
  // v2.82.0: página de configurações nas áreas autenticadas (pedido do produto)
  { key: 'n.settings', path: 'instructor/settings', icon: Settings, group: 'navg.account' },
]

export const ADMIN_NAV: AreaNavItem[] = [
  { key: 'n.dashboard', path: 'admin/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'n.analytics', path: 'admin/analytics', icon: BarChart3, group: 'navg.main' },
  { key: 'n.wizard', path: 'wizard', icon: Globe, group: 'navg.main' },
  { key: 'n.users', path: 'admin/users', icon: Users, group: 'navg.users' },
  // v2.119: matrículas (tabela course_students) — o admin revoga matrículas e
  // todo o progresso do aluno (dúvidas, anotações, testes, certificado)
  { key: 'n.students', path: 'instructor/students', icon: GraduationCap, group: 'navg.users' },
  { key: 'n.instructorsMgmt', path: 'admin/instructors', icon: Briefcase, group: 'navg.users' },
  { key: 'be.title', path: 'admin/bulk-enroll', icon: UserPlus, group: 'navg.users' },
  { key: 'ad.team', path: 'admin/team', icon: Users, group: 'navg.users' },
  { key: 'n.coursesMgmt', path: 'admin/courses', icon: BookOpen, group: 'navg.content' },
  { key: 'n.lessons', path: 'admin/lessons', icon: PlayCircle, group: 'navg.content' },
  { key: 'n.quizzes', path: 'admin/quizzes', icon: HelpCircle, group: 'navg.content' },
  { key: 'n.paths', path: 'admin/paths', icon: Route, group: 'navg.content' },
  { key: 'mt.navAdmin', path: 'admin/materials', icon: Package, group: 'navg.content' },
  { key: 'n.categories', path: 'admin/categories', icon: Tag, group: 'navg.content' },
  { key: 'n.reports', path: 'admin/reports', icon: FileBarChart2, group: 'navg.content' },
  { key: 'n.certificates', path: 'admin/certificates', icon: Award, group: 'navg.certification' },
  { key: 'ad.gamification', path: 'admin/gamification', icon: Trophy, group: 'navg.certification' },
  { key: 'ad.achievements', path: 'admin/achievements', icon: Medal, group: 'navg.certification' },
  { key: 'n.merit', path: 'admin/merit', icon: GraduationCap, group: 'navg.certification' },
  { key: 'n.posts', path: 'admin/posts', icon: FileText, group: 'navg.community' },
  { key: 'n.comments', path: 'admin/comments', icon: MessageCircle, group: 'navg.community' },
  { key: 'n.reviews', path: 'instructor/reviews', icon: Star, group: 'navg.community' },
  { key: 'qaMod.title', path: 'admin/qa', icon: MessageCircleQuestion, group: 'navg.community' },
  { key: 'n.testimonials', path: 'admin/testimonials', icon: MessageSquareQuote, group: 'navg.community' },
  { key: 'ad.chatbotLog', path: 'admin/chatbot', icon: Bot, group: 'navg.community' },
  { key: 'n.knowledge', path: 'admin/knowledge', icon: BrainCircuit, group: 'navg.community' },
  { key: 'n.payments', path: 'admin/payments', icon: Wallet, group: 'navg.finance' },
  { key: 'cm.nav', path: 'admin/commissions', icon: Percent, group: 'navg.finance' },
  { key: 'wd.navAdmin', path: 'admin/withdrawals', icon: Banknote, group: 'navg.finance' },
  { key: 'n.coupons', path: 'admin/coupons', icon: Coins, group: 'navg.finance' },
  { key: 'ad.donationsMgmt', path: 'admin/donations', icon: Heart, group: 'navg.finance' },
  { key: 'n.shop', path: 'admin/shop', icon: ShoppingBag, group: 'navg.partners' },
  { key: 'n.ads', path: 'admin/ads', icon: Megaphone, group: 'navg.partners' },
  { key: 'n.partners', path: 'admin/partners', icon: Handshake, group: 'navg.partners' },
  { key: 'col.title', path: 'admin/collaboration', icon: Images, group: 'navg.partners' },
  { key: 'n.tickets', path: 'admin/tickets', icon: LifeBuoy, group: 'navg.support' },
  { key: 'em.title', path: 'admin/email', icon: Mail, group: 'navg.support' },
  { key: 'n.messages', path: 'admin/messages', icon: MessageSquare, group: 'navg.support' },
  { key: 'n.notifications', path: 'admin/notifications', icon: Bell, group: 'navg.support' },
  { key: 'ky.navAdmin', path: 'admin/verifications', icon: BadgeCheck, group: 'navg.support' },
  { key: 'ins.navAdmin', path: 'admin/institutions', icon: Building2, group: 'navg.support' },
  { key: 'n.logs', path: 'admin/logs', icon: ScrollText, group: 'navg.system' },
  { key: 'er.nav', path: 'admin/errors', icon: Bug, group: 'navg.system' },
  { key: 'n.database', path: 'admin/database', icon: Database, group: 'navg.system' },
  { key: 'n.settings', path: 'admin/settings', icon: Settings, group: 'navg.system' },
  { key: 'n.profile', path: 'admin/profile', icon: User, group: 'navg.system' },
]

export const ORGANISATION_NAV: AreaNavItem[] = [
  { key: 'n.dashboard', path: 'organisation/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'org.navMembers', path: 'organisation/members', icon: Users, group: 'navg.members' },
  { key: 'org.navCourses', path: 'organisation/courses', icon: BookOpen, group: 'navg.teaching' },
  { key: 'org.navLessons', path: 'organisation/lessons', icon: ListVideo, group: 'navg.teaching' },
  { key: 'org.navComm', path: 'organisation/communication', icon: Megaphone, group: 'navg.community' },
  { key: 'org.navAudits', path: 'organisation/audits', icon: ScrollText, group: 'navg.system' },
  { key: 'org.navEarnings', path: 'organisation/earnings', icon: Wallet, group: 'navg.finance' },
  { key: 'org.navSettings', path: 'organisation/settings', icon: Settings, group: 'navg.account' },
  { key: 'n.profile', path: 'organisation/profile', icon: BadgeCheck, group: 'navg.account' },
]

export const PARTNER_NAV: AreaNavItem[] = [
  { key: 'n.dashboard', path: 'partner/dashboard', icon: LayoutDashboard, group: 'navg.main' },
  { key: 'pt.navAds', path: 'partner/ads', icon: Megaphone, group: 'navg.campaigns' },
  { key: 'pt.navBlog', path: 'partner/blog', icon: Newspaper, group: 'navg.campaigns' },
  { key: 'n.profile', path: 'partner/profile', icon: BadgeCheck, group: 'navg.account' },
  // v2.82.0: página de configurações nas áreas autenticadas (pedido do produto)
  { key: 'n.settings', path: 'partner/settings', icon: Settings, group: 'navg.account' },
]
