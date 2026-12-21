// Carsai LMS — Área administrativa
'use client'
import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import {
  LayoutDashboard, Users, BookOpen, Wallet, LifeBuoy, FileText, MessageSquare,
  Star, Tag, Award, Bell, ScrollText, Settings, Plus, Trash2, Pencil, Check, X, IdCard,
  Eye, Send, Search, Bot, Globe, Smartphone, Landmark, Upload, Coins, MessageCircle, PencilLine,
  MessageSquareQuote, Handshake, Heart, Quote, Download, Mail, Trophy, Medal, Sparkles, Flame,
  BarChart3, Database, TicketPercent, BrainCircuit, Loader2, PlugZap, Save, HelpCircle, PlayCircle, Route, ShoppingBag, Megaphone, FileBarChart2, UserPlus, Copy, GraduationCap, Crown, ShieldCheck, CheckCircle2,
  Package, Percent, BadgeCheck, Building2, Banknote, User, Bug, KeyRound, Images, Briefcase, ImagePlus, EyeOff, MessageCircleQuestion, QrCode, PackageOpen, CalendarClock, ChevronRight, Flag, CircleDollarSign, Code2, Braces, Hourglass,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Wrench } from 'lucide-react'
import { toast } from 'sonner'
// v3.0 «SELO & ARCO»: movimento com parcimónia (entrada das secções do painel)
import { Reveal3D } from '@/components/motion'
import { firebaseEnvStatus } from '@/lib/firebase'
import { useI18n } from '@/lib/i18n'
import { MessagesChat } from '@/components/messages/chat-core'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fmtDateTime, fileToBase64 } from '@/lib/client'
import { apiUrl, authHeaders, siteOrigin } from '@/lib/app-shell' // v2.55: pré-visualização do digest; v2.160: siteOrigin
import { toCSV, downloadCSV } from '@/lib/csv'
import { Loading, Empty, StatCard, RichEditor, RichContent, UserAvatar, TagChip, BADGE_ICONS, BadgeIcon, BADGE_SHAPES, badgeShapeStyle, type AvatarFrame } from '@/components/lms/shared'
import { useProfileCore, ProfileIdentityCard, MyCosmeticsSection, CollectionsSection, ProfileEditCard } from '@/components/lms/profile-shared'
import { AreaShell, NotificationsPage } from '@/components/views/student'
import { QuizBuilder, InstructorProfile } from '@/components/views/instructor'
import type { Profile, Course, Category, Payment, Coupon, Post, Ticket, Review, Certificate, ActivityLog, Comment, Lesson, Quiz, QuizQuestion, QuizKind, ShopItem, ShopKind, MyCosmetics, Enrollment } from '@/lib/types'
import { askConfirm } from '@/components/lms/confirm'
// v2.116.3 (roadmap): escolha MANUAL do motivo do certificado por curso
import { MOTIF_ICON } from '@/components/lms/cert-signatures'
import { CERT_MOTIFS } from '@/lib/cert-motifs'
import { PROVIDER_KINDS, providerKindInfo } from '@/lib/ai-catalog' // v2.166 (EJ): catálogo de provedores do chatbot
// v2.169 (EM): tipos de curso — chip + seletor na edição
import { courseTypeOf } from '@/lib/live-course'
// v2.143 (AW/AX): desenhos de certificado + modelos de crachá (listas sem dependências)
import { CERT_DESIGNS, certDesignOf, type CertDesign } from '@/lib/cert-designs'
import { IDCARD_DESIGNS, idcardDesignOf, type IdcardDesign } from '@/lib/idcard-designs'
import { CertDesignThumb, IdcardDesignThumb } from '@/components/lms/design-previews'
// v2.144 (BA): pré-visualização «em grande» dos desenhos
import { CertDesignPreviewDialog, IdcardDesignPreviewDialog } from '@/components/lms/design-preview-dialog'
import { CertMotifPreview } from '@/components/lms/cert-preview'
// v2.145 (BE): diálogo dos crachás de membros (página de membros do admin)
// v2.147 (BJ): + helpers partilhados — descarga POR UTILIZADOR na tabela
import { MemberIdCardsDialog, memberCardCtx, downloadBadgePdfOne, type BadgeMember, type BadgeInstitution } from '@/components/lms/id-cards'
// v2.149 (BO): logótipo da MARCA nos crachás (upload do admin → /logo.png)
import { useBrandLogo } from '@/components/lms/brand-logo'

// v2.145 (BB): itens AGRUPADOS por categoria — com ~48 páginas, a sidebar do
// admin passa a ter secções: Principal, Utilizadores, Cursos & conteúdos,
// Comunidade, Certificados & gamificação, Financeiro, Parcerias & loja,
// Suporte & comunicação, Sistema
// v2.158 (DB): ADMIN_NAV mudou para src/components/views/nav-config.tsx — o
// app-root importa-a daí para NÃO puxar este módulo (5.7k linhas) para o bundle
// inicial; com a constante fora, as vistas do admin viram um chunk lazy.

// ─── Dashboard ───────────────────────────────────────────────
export function AdminDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [data, setData] = useState<{
    total_users: number; total_students: number; total_instructors: number; total_courses: number
    published_courses: number; total_enrollments: number; total_revenue: number; pending_payments: number
    open_tickets: number; total_posts: number
    revenue_by_month: { month: string; amount: number }[]
    enrollments_by_month: { month: string; count: number }[]
    top_courses: { title: string; students: number }[]
  } | null>(null)

  useEffect(() => {
    api.view<typeof data>('admin_dashboard').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  if (!data) return <Loading />
  const maxRev = Math.max(1, ...(data.revenue_by_month || []).map((m) => m.amount))
  const maxEnr = Math.max(1, ...(data.enrollments_by_month || []).map((m) => m.count))
  const maxTop = Math.max(1, ...(data.top_courses || []).map((c) => c.students))
  // v2.89: transparência quando os meses não têm registos (igual às analíticas v2.88)
  const revEmpty = (data.revenue_by_month || []).every((m) => !m.amount)
  const enrEmpty = (data.enrollments_by_month || []).every((m) => !m.count)
  // v2.89: rótulo MM/AA (antes só MM — meses de anos diferentes confundiam) e valor
  // compacto (0.4k mostrava «0k»)
  const mLabel = (k: string) => `${k.slice(5, 7)}/${k.slice(2, 4)}`
  const shortMoney = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${Math.round(n)}`)

  return (
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="admin-dashboard">
      {/* v3.0 «SELO & ARCO»: faixa de boas-vindas — banda de tinta com a assinatura
          da casa (eyebrow + título serif + arcos flutuantes + pílulas de números) */}
      <div className="ink-band relative overflow-hidden p-6 sm:p-8">
        <div className="carsai-swoosh w-64 h-44 -right-14 -top-24" aria-hidden />
        <div className="carsai-swoosh carsai-swoosh-2 w-56 h-36 right-40 -bottom-16" aria-hidden />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="eyebrow" style={{ color: 'var(--ink-muted)' }}>{t('n.overview')}</p>
            <h1 className="carsai-h2">{t('ad.dash')}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="carsai-pill carsai-pill--dark tnum">{t('ad.totalUsers')}: <b className="font-display">{data.total_users}</b></span>
            <span className="carsai-pill carsai-pill--dark tnum">{t('ad.totalCourses')}: <b className="font-display">{data.total_courses}</b></span>
            <span className="carsai-pill carsai-pill--dark tnum">{t('ad.totalRevenue')}: <b className="font-display">{fmtMoney(data.total_revenue)}</b></span>
          </div>
        </div>
      </div>

      {/* KPIs — superfícies de papel com números tabulares e selos de ícone */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label={t('ad.totalUsers')} value={data.total_users} sub={`${data.total_students} ${t('r.student')}s · ${data.total_instructors} ${t('r.instructor')}s`} />
        <StatCard icon={BookOpen} label={t('ad.totalCourses')} value={data.total_courses} sub={`${data.published_courses} ${t('s.published').toLowerCase()}`} tone="violet" />
        <StatCard icon={Wallet} label={t('ad.totalRevenue')} value={fmtMoney(data.total_revenue)} tone="green" />
        <StatCard icon={LifeBuoy} label={t('ad.openTickets')} value={data.open_tickets} tone="amber" />
      </div>

      {data.pending_payments > 0 && (
        <Reveal3D preset="rise">
          <div className="carsai-surface border-amber-500/40 bg-amber-500/5">
            <CardContent className="p-4 flex flex-wrap items-center gap-3">
              <span className="seal-outline w-9 h-9 text-amber-600" aria-hidden><Wallet className="w-4 h-4" /></span>
              <p className="text-sm flex-1 min-w-40">{data.pending_payments} {t('ad.pendingPayments').toLowerCase()}</p>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => navigate('admin/payments')}>{t('c.view')}</Button>
            </CardContent>
          </div>
        </Reveal3D>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* v3.0: gráficos em cartão de papel com sobretítulo; barras chapadas (sem degradês) */}
        <Reveal3D preset="rise">
          <div className="carsai-surface carsai-pattern-bg h-full"><CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-3 mb-4">
              <p className="carsai-label">{t('ad.totalRevenue')}</p>
              <span className="carsai-pill tnum">{fmtMoney(data.total_revenue)}</span>
            </div>
            {revEmpty ? (
              <div className="h-40 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-center px-4">
                <p className="text-sm text-muted-foreground">{t('an.noDataPeriod')}</p>
                <p className="text-xs text-muted-foreground/80">{t('ad.totalRevenue')}: {fmtMoney(data.total_revenue)}</p>
              </div>
            ) : (
            <div className="relative flex items-end gap-2 h-40">
              {(data.revenue_by_month || []).map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  <span className="text-[10px] text-muted-foreground tnum">{shortMoney(m.amount)}</span>
                  {/* v2.89: minHeight 3px — valores pequenos mostravam barra invisível (0px) */}
                  <div className="w-full bg-primary rounded-t-md transition-all" style={{ height: `${(m.amount / maxRev) * 100}%`, minHeight: m.amount > 0 ? 3 : 0 }} />
                  {/* v2.128: muitos meses em ecrã estreito sobrepunham «MM/AA» — rótulos alternados (>8 meses) */}
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{(data.revenue_by_month || []).length > 8 && i % 2 === 1 ? '\u00A0' : mLabel(m.month)}</span>
                </div>
              ))}
            </div>
            )}
          </CardContent></div>
        </Reveal3D>

        <Reveal3D preset="rise" delay={70}>
          <div className="carsai-surface carsai-pattern-bg h-full"><CardContent className="p-6 relative">
            <div className="flex items-center justify-between gap-3 mb-4">
              <p className="carsai-label">{t('n.enrollments')}</p>
              <span className="carsai-pill tnum">{data.total_enrollments}</span>
            </div>
            {enrEmpty ? (
              <div className="h-40 flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed text-center px-4">
                <p className="text-sm text-muted-foreground">{t('an.noDataPeriod')}</p>
                <p className="text-xs text-muted-foreground/80">{t('n.enrollments')}: {data.total_enrollments}</p>
              </div>
            ) : (
            <div className="relative flex items-end gap-2 h-40">
              {(data.enrollments_by_month || []).map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 min-w-0">
                  <span className="text-[10px] text-muted-foreground tnum">{m.count}</span>
                  <div className="w-full bg-primary/60 rounded-t-md" style={{ height: `${(m.count / maxEnr) * 100}%`, minHeight: m.count > 0 ? 3 : 0 }} />
                  {/* v2.128: rótulos alternados quando há muitos meses (>8) */}
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">{(data.enrollments_by_month || []).length > 8 && i % 2 === 1 ? '\u00A0' : mLabel(m.month)}</span>
                </div>
              ))}
            </div>
            )}
          </CardContent></div>
        </Reveal3D>
      </div>

      <Reveal3D preset="rise">
        <div className="carsai-surface"><CardContent className="p-6">
          <p className="carsai-label mb-4">{t('co.popular')}</p>
          <div className="space-y-3">
            {(data.top_courses || []).map((c, i) => (
              <div key={i}>
                <div className="flex justify-between gap-3 text-sm mb-1 min-w-0"><span className="truncate min-w-0 flex-1">{c.title}</span><span className="font-semibold shrink-0 stat-num tnum">{c.students}</span></div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(c.students / maxTop) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent></div>
      </Reveal3D>
    </div>
  )
}

// ─── v2.22: Matrícula em lote (contas institucionais) ────────
export function BulkEnrollPage() {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const [courses, setCourses] = useState<Course[] | null>(null)
  const [courseId, setCourseId] = useState('')
  const [emailsText, setEmailsText] = useState('')
  const [sendInvite, setSendInvite] = useState(false)
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState<{ email: string; name: string; status: 'enrolled' | 'created' | 'already' | 'failed'; detail?: string; setup_link?: string; temp_password?: string; emailed?: boolean }[]>([])
  const [summary, setSummary] = useState<{ enrolled: number; created: number; already: number; failed: number; emailed: number } | null>(null)
  const isAdmin = profile?.role === 'admin'

  useEffect(() => {
    if (!profile) return
    api.data<Course[]>({ op: 'select', table: 'courses', order: { col: 'title', ascending: true }, limit: 300 })
      .then((r) => {
        // formador só pode inscrever nos próprios cursos (servidor reforça)
        const list = ((r.data as unknown as Course[]) || []).filter((c) => isAdmin || c.instructor_id === profile.id)
        setCourses(list)
        if (list.length) setCourseId((prev) => prev || list[0].id)
      })
      .catch(() => setCourses([]))
  }, [profile, isAdmin])

  const submit = async () => {
    if (!courseId) { toast.error(t('be.noCourse')); return }
    if (!emailsText.trim()) { toast.error(t('be.needEmails')); return }
    setBusy(true)
    try {
      const r = await api.enrollBulk(courseId, emailsText, sendInvite)
      setResults(r.results)
      setSummary(r.summary)
      toast.success(t('be.done'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(t('c.copied')) } catch { /* clipboard indisponível */ }
  }

  const statusBadge = (s: string) => {
    if (s === 'enrolled') return <Badge className="rounded-full bg-emerald-600 text-white border-0">{t('be.enrolled')}</Badge>
    if (s === 'created') return <Badge className="rounded-full bg-primary text-primary-foreground border-0">{t('be.created')}</Badge>
    if (s === 'already') return <Badge variant="secondary" className="rounded-full">{t('be.already')}</Badge>
    return <Badge variant="destructive" className="rounded-full">{t('be.failed')}</Badge>
  }

  if (!courses) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-bulk-enroll">
      {/* cabeçalho editorial */}
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.enrollments')}</p>
        <h1 className="carsai-h2">{t('be.title')}</h1>
        <p className="text-sm text-muted-foreground max-w-2xl">{t('be.subtitle')}</p>
      </div>

      <div className="carsai-surface"><CardContent className="p-5 space-y-4">
        <div className="space-y-1.5">
          <Label>{t('be.course')}</Label>
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger className="w-full" data-testid="be-course"><SelectValue placeholder={t('be.course')} /></SelectTrigger>
            <SelectContent>
              {(courses || []).map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.title}{c.status !== 'published' ? ' · ' + t('s.draft') : ''}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>{t('be.emails')}</Label>
          <Textarea value={emailsText} onChange={(e) => setEmailsText(e.target.value)} dir="ltr"
            placeholder={'escola1@gmail.com, escola2@gmail.com\nescola3@gmail.com'}
            className="min-h-36 font-mono text-xs" data-testid="be-emails" />
          <p className="text-xs text-muted-foreground">{t('be.emailsHint')}</p>
        </div>
        <div className="flex items-center justify-between rounded-xl border p-3">
          <div>
            <p className="text-sm font-medium">{t('be.invite')}</p>
            <p className="text-xs text-muted-foreground">{t('be.inviteHint')}</p>
          </div>
          <Switch checked={sendInvite} onCheckedChange={setSendInvite} data-testid="be-invite" />
        </div>
        <Button className="rounded-full" onClick={submit} disabled={busy || !courses.length} data-testid="be-submit">
          {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
          {busy ? t('be.sending') : t('be.send')}
        </Button>
      </CardContent></div>

      {summary && (
        <div className="space-y-3" data-testid="be-results">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-emerald-700 dark:text-emerald-400 border-emerald-500/40">{t('be.enrolled')}: {summary.enrolled}</Badge>
            <Badge variant="outline" className="rounded-full text-primary border-primary/40">{t('be.created')}: {summary.created}</Badge>
            <Badge variant="outline" className="rounded-full">{t('be.already')}: {summary.already}</Badge>
            {summary.failed > 0 && <Badge variant="destructive" className="rounded-full">{t('be.failed')}: {summary.failed}</Badge>}
            {summary.emailed > 0 && <Badge variant="outline" className="rounded-full text-sky-700 dark:text-sky-400 border-sky-500/40">{t('be.emailed')}: {summary.emailed}</Badge>}
          </div>
          <div className="carsai-surface overflow-hidden"><CardContent className="p-0">
            {results.map((r, i) => (
              <div key={`${r.email}-${i}`} className="flex flex-wrap items-center gap-2 p-3 border-b border-border/70 last:border-b-0 text-sm" data-testid="be-result-row">
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate" dir="ltr">{r.name || '—'}</p>
                  <p className="text-xs text-muted-foreground truncate" dir="ltr">{r.email}</p>
                  {r.detail && <p className="text-xs text-destructive mt-0.5">{r.detail}</p>}
                  {r.temp_password && (
                    <p className="text-xs mt-0.5" dir="ltr">
                      {t('be.tempPass')}: <code className="font-mono font-semibold">{r.temp_password}</code>
                      <Button size="icon" variant="ghost" className="h-6 w-6 ml-1" onClick={() => copy(`${r.email} · ${r.temp_password || ''}`)} aria-label={t('c.copy')}><Copy className="w-3 h-3" /></Button>
                    </p>
                  )}
                  {r.setup_link && (
                    <Button size="sm" variant="link" className="h-6 p-0 text-xs" onClick={() => copy(r.setup_link || '')}>{t('be.copyLink')}</Button>
                  )}
                </div>
                {statusBadge(r.status)}
              </div>
            ))}
          </CardContent></div>
          <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate(isAdmin ? 'admin/users' : 'instructor/students')}>
            <Users className="w-4 h-4 mr-2" />{isAdmin ? t('n.users') : t('n.students')}
          </Button>
        </div>
      )}
    </div>
  )
}

// ─── Utilizadores ────────────────────────────────────────────
export function UsersAdmin() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [users, setUsers] = useState<(Profile & { enrollments?: number; courses?: number })[] | null>(null)
  const [q, setQ] = useState('')
  // v2.16: edição completa do utilizador
  const [edit, setEdit] = useState<null | { id: string; full_name: string; email: string; phone: string; bio: string; role: string; status: string }>(null)
  // v2.16: ajuste manual de pontos
  const [pts, setPts] = useState<null | { user: Profile; delta: string; current: number | null }>(null)
  // v2.42: atribuir/remover VIP (pedido do produto)
  const [vip, setVip] = useState<null | { user: Profile; days: string }>(null)
  // v2.43: admin redefine a palavra-passe de qualquer utilizador (S-5)
  const [pwd, setPwd] = useState<null | { user: Profile; password: string }>(null)
  // v2.147 (BJ): descarga de crachá POR LINHA — cada utilizador É um membro da
  // plataforma; o botão descarrega o cartão dele (modelo escolhido na
  // plataforma) sem abrir o diálogo
  // v2.150 (BP): a FAIXA DO MODELO e o DIÁLOGO dos crachás passaram para a
  // PÁGINA DA EQUIPA (gestão de membros) — aqui fica só a descarga por conta,
  // que segue o CARGO DA CONTA (estudante, formador, admin)
  const [badgeBusy, setBadgeBusy] = useState<string | null>(null)
  // v2.150 (BP): filtro pelo CARGO DA CONTA — a página de Utilizadores segue
  // as contas (estudante, formador, admin), não os membros do projecto
  const [roleF, setRoleF] = useState<'all' | 'student' | 'instructor' | 'admin'>('all')
  // v2.149 (BO): logótipo da MARCA para os crachás — upload do admin → /logo.png
  const brandLogo = useBrandLogo()
  const [busy, setBusy] = useState(false)
  // v2.153 (BV): IMPORTAÇÃO DE UTILIZADORES POR CSV (padrão Moodle «Upload users»)
  const [imp, setImp] = useState<null | { csv: string; running: boolean; results: { email: string; name: string; role: string; cohort: string | null; status: 'created' | 'exists' | 'failed'; detail?: string; temp_password?: string }[] | null; summary: { created: number; exists: number; failed: number } | null }>(null)

  const load = useCallback(() => {
    api.view<(Profile & { enrollments?: number; courses?: number })[]>('users_admin').then((r) => setUsers(r.data)).catch(() => setUsers([]))
  }, [])
  useEffect(() => { load() }, [load])

  const openEdit = (u: Profile) => setEdit({ id: u.id, full_name: u.full_name || '', email: u.email || '', phone: (u as unknown as Record<string, unknown>).phone as string || '', bio: (u as unknown as Record<string, unknown>).bio as string || '', role: u.role || 'student', status: u.status || 'active' })

  const saveEdit = async () => {
    if (!edit) return
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload: { full_name: edit.full_name, email: edit.email, phone: edit.phone, bio: edit.bio, role: edit.role, status: edit.status } })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const openPoints = async (u: Profile) => {
    setPts({ user: u, delta: '', current: null })
    try {
      const r = await api.data<{ user_id: string; points: number }>({ op: 'select', table: 'user_points', filters: [{ op: 'eq', col: 'user_id', val: u.id }], single: true })
      setPts({ user: u, delta: '', current: (r.data as unknown as { points: number })?.points ?? 0 })
    } catch { /* sem linha = 0 */ }
  }

  const applyPoints = async () => {
    if (!pts) return
    const delta = Number(pts.delta)
    if (!Number.isFinite(delta) || delta === 0) { toast.error(t('ad.pointsInvalid')); return }
    setBusy(true)
    try {
      const r = await api.data<{ points: number }>({ op: 'update', table: 'user_points', filters: [{ op: 'eq', col: 'user_id', val: pts.user.id }], payload: { user_id: pts.user.id, points_delta: delta } })
      const total = (r.data as unknown as { points?: number })?.points
      toast.success(`${t('ad.pointsAdjusted')}${typeof total === 'number' ? ` · ${total}` : ''}`)
      setPts(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const setRole = async (u: Profile, role: string) => {
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: u.id }], payload: { role } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const toggleStatus = async (u: Profile) => {
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: u.id }], payload: { status: u.status === 'active' ? 'suspended' : 'active' } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.42: VIP activo de um utilizador (null = sem VIP)
  const vipUntil = (u: Profile): string | null => {
    const v = (u as unknown as { vip_until?: string | null }).vip_until
    return v && new Date(v) > new Date() ? v : null
  }
  // v2.42: atribui (days) ou remove VIP — vip_source='admin' para distinguir da loja/assinatura
  const applyVip = async (remove: boolean) => {
    if (!vip) return
    setBusy(true)
    try {
      let until: string | null = null
      if (!remove) {
        const days = Math.max(1, Number(vip.days || 30))
        const cur = vipUntil(vip.user)
        const base = cur ? new Date(cur) : new Date()
        until = new Date(base.getTime() + days * 86_400_000).toISOString()
      }
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: vip.user.id }], payload: { vip_until: until, vip_source: remove ? null : 'admin' } })
      toast.success(remove ? t('ad.vipRemoved') : t('ad.vipGranted'))
      setVip(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // v2.43: define nova palavra-passe do utilizador via /api/auth admin_set_password
  const applyPassword = async () => {
    if (!pwd) return
    if (pwd.password.length < 6) { toast.error(t('au.pwdShort')); return }
    setBusy(true)
    try {
      await api.auth('admin_set_password', { user_id: pwd.user.id, password: pwd.password })
      toast.success(t('ad.pwdChanged'))
      setPwd(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!users) return <Loading />
  // v2.150 (BP): filtro por CARGO DA CONTA (todos / estudantes / formadores /
  // admins) — a gestão de MEMBROS do projecto vive na página da Equipa
  const filtered = users
    .filter((u) => (roleF === 'all' ? true : (u.role || 'student') === roleF))
    .filter((u) => (q ? u.full_name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()) : true))
  const roleCount = (r: string) => users.filter((u) => (u.role || 'student') === r).length

  // v2.147 (BJ): crachá de UM membro, directamente da linha da gestão
  // v2.149 (BO): a marca leva o logótipo REAL (upload do admin → /logo.png)
  const platformInst = (): BadgeInstitution => ({
    id: 'platform',
    name: String(settings.site_name || 'Carsai LMS'),
    logo_base64: brandLogo,
    website: 'carsailms.vercel.app',
    contact_email: String(settings.contact_email || ''),
  })
  const downloadBadge = async (u: Profile) => {
    const inst = platformInst()
    const m: BadgeMember = { id: u.id, full_name: u.full_name || u.email, email: u.email || '', member_role: u.role || 'student', cohort: null, avatar_base64: u.avatar_base64 || null, joined_at: u.created_at || null }
    setBadgeBusy(u.id)
    try {
      await downloadBadgePdfOne({ m, c: memberCardCtx(m, inst, t), institution: inst, design: idcardDesignOf(String(settings?.idcard_design ?? '')), t })
      toast.success(t('orgAcc.badgeDownloadOk'))
    } catch { toast.error(t('c.error')) } finally { setBadgeBusy(null) }
  }

  const exportCsv = () => {
    downloadCSV(`carsai-utilizadores-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(users as unknown as Record<string, unknown>[], [
      { key: 'full_name', label: t('c.name') }, { key: 'email', label: t('c.email') },
      { key: 'role', label: t('c.role') }, { key: 'status', label: t('c.status') },
      { key: 'enrollments', label: t('n.enrollments') }, { key: 'created_at', label: t('c.date') },
    ]))
  }

  // v2.153 (BV): IMPORTAÇÃO CSV — modelo para preencher, leitura de ficheiro
  // e chamada ao /api/admin-import-users (uma conta por linha, e-mail com a
  // palavra-passe temporária; linhas repetidas ficam marcadas «já existe»)
  const impTemplate = () => {
    downloadCSV(`carsai-modelo-utilizadores.csv`, toCSV([
      { full_name: 'Ana Macuácua', email: 'ana@exemplo.co.mz', role: 'student', cohort: 'Turma A' },
      { full_name: 'João Sitoe', email: 'joao@exemplo.co.mz', role: 'instructor', cohort: '' },
    ], [
      { key: 'full_name', label: 'full_name' }, { key: 'email', label: 'email' },
      { key: 'role', label: 'role' }, { key: 'cohort', label: 'cohort' },
    ]))
  }
  const impReadFile = async (file: File) => {
    const txt = await file.text()
    setImp({ csv: txt.slice(0, 400_000), running: false, results: null, summary: null })
  }
  const impRun = async () => {
    if (!imp?.csv?.trim()) { toast.error(t('ad.impNoFile')); return }
    setImp({ ...imp, running: true, results: null, summary: null })
    try {
      const res = await fetch(apiUrl('/api/admin-import-users'), { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await authHeaders()) }, body: JSON.stringify({ csv: imp.csv }) })
      const j = await res.json()
      if (!res.ok || !j.ok) throw new Error(j.error || t('c.error'))
      setImp({ ...imp, running: false, results: j.results || [], summary: j.summary || null })
      toast.success(`${j.summary?.created ?? 0} · ${t('ad.impCreated')}`)
      load()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
      setImp((s) => (s ? { ...s, running: false } : s))
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-users">
      {/* cabeçalho editorial */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.users')}</p>
          <h1 className="carsai-h2">{t('ad.manageUsers')} <span className="text-muted-foreground tnum">({users.length})</span></h1>
        </div>
        {/* v2.149 (BN): botões EMPILHADOS — um abaixo do outro, nunca em linha;
            v2.150 (BP): o «Crachás» passou para a página da Equipa (membros) —
            aqui fica a descarga POR CONTA na tabela + Exportar CSV */}
        <div className="flex flex-col items-stretch sm:items-end gap-2">
          <Button variant="outline" size="sm" className="rounded-full w-full sm:w-auto" onClick={exportCsv}><Download className="w-4 h-4 mr-1.5" />{t('ad.exportCsv')}</Button>
          {/* v2.153 (BV): importação em massa — EMPILHADA abaixo de Exportar */}
          <Button variant="outline" size="sm" className="rounded-full w-full sm:w-auto" onClick={() => setImp({ csv: '', running: false, results: null, summary: null })} data-testid="users-import-open"><Upload className="w-4 h-4 mr-1.5" />{t('ad.impTitle')}</Button>
        </div>
      </div>
      <div className="relative max-w-md"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9 rounded-xl" /></div>
      {/* v2.150 (BP): CARGO DA CONTA — chips de filtro (todos/estudantes/
          formadores/admins) com contagem; a coluna Cargo da tabela continua a
          deixar mudar o cargo de cada conta directamente */}
      <div className="flex flex-wrap gap-1.5" data-testid="users-role-filter">
        {([
          ['all', t('c.all'), users.length],
          ['student', t('r.student'), roleCount('student')],
          ['instructor', t('r.instructor'), roleCount('instructor')],
          ['admin', t('r.admin'), roleCount('admin')],
        ] as const).map(([key, label, n]) => (
          <button key={key} type="button" onClick={() => setRoleF(key)}
            className={`rounded-full px-3.5 py-1 text-[11px] font-semibold border transition-all ${roleF === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:bg-secondary'}`}
            data-testid={`users-role-${key}`}>
            {label} ({n})
          </button>
        ))}
      </div>
      {/* v2.150 (BP): a faixa do MODELO e o DIÁLOGO dos crachás vivem na
          PÁGINA DA EQUIPA (gestão de membros, só membros activos); esta página
          segue as CONTAS — pesquisa, filtro por cargo e acções por linha */}
      <div className="carsai-surface overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 pt-4 pb-3 border-b">
          <p className="carsai-label">{t('ad.manageUsers')}</p>
          <span className="carsai-pill tnum">{filtered.length}</span>
        </div>
        <div className="overflow-x-auto">
        <table className="w-full text-sm" data-testid="users-table">
          <thead><tr className="border-b text-left">
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.name')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.role')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('n.enrollments')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.status')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.date')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.actions')}</th>
          </tr></thead>
          <tbody className="divide-y divide-border/70">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-secondary/40 transition-colors">
                <td className="px-4 py-3"><p className="font-medium flex items-center gap-1.5">{vipUntil(u) && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-label="VIP" />}<span className="truncate">{u.full_name}</span></p><p className="text-xs text-muted-foreground">{u.email}</p></td>
                <td className="px-4 py-3">
                  <Select value={u.role} onValueChange={(v) => setRole(u, v)}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">{t('r.admin')}</SelectItem>
                      <SelectItem value="instructor">{t('r.instructor')}</SelectItem>
                      <SelectItem value="student">{t('r.student')}</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
                <td className="px-4 py-3 tnum">{u.role === 'student' ? (u.enrollments || 0) : u.role === 'instructor' ? (u.courses || 0) : '—'}</td>
                <td className="px-4 py-3"><Badge variant={u.status === 'active' ? 'default' : 'destructive'} className={`rounded-full ${u.status === 'active' ? 'bg-emerald-600' : ''}`}>{t(`s.${u.status || 'active'}`)}</Badge></td>
                <td className="px-4 py-3 text-xs text-muted-foreground tnum">{fmtDate(u.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 flex-wrap">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(u)} aria-label={t('c.edit')} title={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                    {u.role === 'student' && (
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => openPoints(u)} aria-label={t('ad.pointsAdjust')} title={t('ad.pointsAdjust')}><Coins className="w-4 h-4" /></Button>
                    )}
                    {/* v2.42: atribuir/remover VIP (todos os roles) */}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-amber-500" onClick={() => setVip({ user: u, days: '30' })} aria-label={t('ad.vipGrant')} title={t('ad.vipGrant')} data-testid={`vip-open-${u.id}`}><Crown className="w-4 h-4" /></Button>
                    {/* v2.43: mudar palavra-passe (e-mail de reset pode não chegar) */}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-sky-600" onClick={() => setPwd({ user: u, password: '' })} aria-label={t('ad.pwdChange')} title={t('ad.pwdChange')} data-testid={`pwd-open-${u.id}`}><KeyRound className="w-4 h-4" /></Button>
                    {/* v2.147 (BJ): crachá DO MEMBRO na própria linha (todos os
                        utilizadores são membros da plataforma) */}
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={() => void downloadBadge(u)} disabled={badgeBusy === u.id} aria-label={t('orgAcc.badgeDownload')} title={t('orgAcc.badgeDownload')} data-testid={`badge-dl-${u.id}`}>
                      {badgeBusy === u.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <IdCard className="w-4 h-4" />}
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => toggleStatus(u)}>
                      {u.status === 'active' ? t('ad.suspend') : t('ad.activate')}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* v2.16: dialog editar utilizador (v2.17: colunas empilham no mobile) */}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{t('ad.editUser')}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3">
              <div><Label>{t('c.name')}</Label>
                <Input value={edit.full_name} onChange={(e) => setEdit({ ...edit, full_name: e.target.value })} className="mt-1.5" data-testid="user-edit-name" /></div>
              <div><Label>{t('c.email')}</Label>
                <Input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} className="mt-1.5" /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>{t('c.phone')}</Label>
                  <Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} className="mt-1.5" /></div>
                <div><Label>{t('c.role')}</Label>
                  <Select value={edit.role} onValueChange={(v) => setEdit({ ...edit, role: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">{t('r.admin')}</SelectItem>
                      <SelectItem value="instructor">{t('r.instructor')}</SelectItem>
                      <SelectItem value="student">{t('r.student')}</SelectItem>
                    </SelectContent>
                  </Select></div>
              </div>
              <div><Label>{t('c.status')}</Label>
                <Select value={edit.status} onValueChange={(v) => setEdit({ ...edit, status: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t('s.active')}</SelectItem>
                    <SelectItem value="suspended">{t('s.suspended')}</SelectItem>
                  </SelectContent>
                </Select></div>
              <div><Label>{t('c.bio')}</Label>
                <Textarea rows={3} value={edit.bio} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} className="mt-1.5" /></div>
              <Button className="w-full" onClick={saveEdit} disabled={busy} data-testid="user-edit-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* v2.153 (BV): IMPORTAÇÃO CSV DE UTILIZADORES — modelo + ficheiro/colar +
          resultado linha a linha (criada / já existe / falhou) */}
      <Dialog open={!!imp} onOpenChange={(o) => !o && setImp(null)}>
        <DialogContent className="max-w-xl rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display flex items-center gap-2"><Upload className="w-4 h-4 text-primary" /> {t('ad.impTitle')}</DialogTitle></DialogHeader>
          {imp && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">{t('ad.impSub')}</p>
              {/* botões EMPILHADOS (regra permanente) */}
              <div className="flex flex-col gap-2">
                <Button variant="outline" className="w-full" onClick={impTemplate}><Download className="w-4 h-4 mr-1.5" />{t('ad.impTemplate')}</Button>
                <label className="w-full">
                  <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void impReadFile(f); e.currentTarget.value = '' }} data-testid="imp-file" />
                  <span className="inline-flex items-center justify-center gap-1.5 w-full h-9 px-4 rounded-full border border-input bg-background text-sm font-medium hover:bg-secondary cursor-pointer">
                    <Upload className="w-4 h-4" /> {t('ad.impPick')}
                  </span>
                </label>
              </div>
              <div>
                <Label>{t('ad.impPaste')}</Label>
                <Textarea rows={4} value={imp.csv} onChange={(e) => setImp({ ...imp, csv: e.target.value, results: null, summary: null })} className="mt-1.5 font-mono text-xs" placeholder="full_name;email;role;cohort" data-testid="imp-csv" />
              </div>
              <Button className="w-full" onClick={impRun} disabled={imp.running || !imp.csv.trim()} data-testid="imp-run">
                {imp.running ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{t('ad.impRunning')}</> : <><Upload className="w-4 h-4 mr-2" />{t('ad.impRun')}</>}
              </Button>
              {imp.summary ? (
                <div className="flex flex-wrap gap-2 text-xs" data-testid="imp-summary">
                  <Badge className="rounded-full bg-emerald-600">{t('ad.impCreated')}: {imp.summary.created}</Badge>
                  <Badge variant="outline" className="rounded-full">{t('ad.impExists')}: {imp.summary.exists}</Badge>
                  <Badge variant="destructive" className="rounded-full">{t('ad.impFailed')}: {imp.summary.failed}</Badge>
                </div>
              ) : null}
              {imp.results && imp.results.length > 0 ? (
                <div className="max-h-56 overflow-y-auto rounded-lg border border-border divide-y divide-border" data-testid="imp-results">
                  {imp.results.map((r, i) => (
                    <div key={`${r.email}-${i}`} className="px-3 py-2 text-xs flex items-start justify-between gap-2">
                      <div className="min-w-0"><p className="font-medium truncate">{r.name}</p><p className="text-muted-foreground truncate">{r.email}{r.detail ? ` — ${r.detail}` : ''}</p></div>
                      <Badge variant={r.status === 'created' ? 'default' : r.status === 'exists' ? 'outline' : 'destructive'} className={`shrink-0 rounded-full ${r.status === 'created' ? 'bg-emerald-600' : ''}`}>
                        {r.status === 'created' ? t('ad.impCreated') : r.status === 'exists' ? t('ad.impExists') : t('ad.impFailed')}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* v2.16: dialog ajustar pontos */}
      <Dialog open={!!pts} onOpenChange={(o) => !o && setPts(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display flex items-center gap-2"><Coins className="w-4 h-4 text-primary" /> {t('ad.pointsAdjust')}</DialogTitle></DialogHeader>
          {pts && (
            <div className="space-y-3">
              <p className="text-sm font-medium">{pts.user.full_name}</p>
              <p className="text-sm text-muted-foreground">{t('ad.pointsCurrent')}: <span className="font-bold text-foreground">{pts.current ?? '…'}</span></p>
              <div><Label>{t('ad.pointsDelta')}</Label>
                <Input type="number" value={pts.delta} onChange={(e) => setPts({ ...pts, delta: e.target.value })} className="mt-1.5" placeholder="50 / -20" data-testid="points-delta" />
                <p className="text-xs text-muted-foreground mt-1">{t('ad.pointsDeltaHint')}</p></div>
              <Button className="w-full" onClick={applyPoints} disabled={busy} data-testid="points-apply">{t('ad.pointsApply')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* v2.42: dialog atribuir/remover VIP */}
      <Dialog open={!!vip} onOpenChange={(o) => !o && setVip(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display flex items-center gap-2"><Crown className="w-4 h-4 text-amber-500" /> {t('ad.vipTitle')}</DialogTitle></DialogHeader>
          {vip && (() => {
            const cur = vipUntil(vip.user)
            return (
              <div className="space-y-3">
                <p className="text-sm font-medium">{vip.user.full_name}</p>
                <p className="text-sm text-muted-foreground">{cur ? t('pf.vipUntil').replace('{date}', fmtDate(cur)) : t('ad.vipNone')}</p>
                <div><Label>{t('ad.vipDuration')}</Label>
                  <Select value={vip.days} onValueChange={(v) => setVip({ ...vip, days: v })}>
                    <SelectTrigger className="mt-1.5" data-testid="vip-days"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['7', '30', '90', '180', '365'].map((d) => <SelectItem key={d} value={d}>{t('ad.vipDays').replace('{d}', d)}</SelectItem>)}
                    </SelectContent>
                  </Select></div>
                <div className="flex gap-2 flex-wrap">
                  <Button className="flex-1" onClick={() => void applyVip(false)} disabled={busy} data-testid="vip-grant">{t('ad.vipGrantBtn')}</Button>
                  {cur && <Button variant="outline" className="flex-1 border-red-200 text-destructive hover:bg-red-50 dark:hover:bg-red-950" onClick={() => void applyVip(true)} disabled={busy} data-testid="vip-remove">{t('ad.vipRemoveBtn')}</Button>}
                </div>
              </div>
            )
          })()}
        </DialogContent>
      </Dialog>

      {/* v2.43: dialog mudar palavra-passe */}
      <Dialog open={!!pwd} onOpenChange={(o) => !o && setPwd(null)}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display flex items-center gap-2"><KeyRound className="w-4 h-4 text-sky-600" /> {t('ad.pwdChange')}</DialogTitle></DialogHeader>
          {pwd && (
            <div className="space-y-3">
              <p className="text-sm font-medium">{pwd.user.full_name}</p>
              <p className="text-xs text-muted-foreground">{pwd.user.email}</p>
              <div><Label>{t('ad.pwdNew')}</Label>
                <Input type="text" value={pwd.password} onChange={(e) => setPwd({ ...pwd, password: e.target.value })} className="mt-1.5" placeholder="••••••••" autoComplete="off" data-testid="pwd-new" />
                <p className="text-xs text-muted-foreground mt-1">{t('au.pwdShort')}</p></div>
              <Button className="w-full" onClick={() => void applyPassword()} disabled={busy} data-testid="pwd-apply">{t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.43: Formadores — página dedicada com estatísticas completas (S-7) ───
interface InstructorStatRow {
  id: string; full_name: string; email: string; username?: string | null
  avatar_base64?: string | null; verified?: boolean | null; status?: string | null
  created_at?: string
  courses_total: number; courses_published: number; lessons_total: number
  students_total: number; students_completed: number; revenue_total: number
  reviews_count: number; rating: number
}

export function InstructorsAdmin() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<InstructorStatRow[] | null>(null)
  const [q, setQ] = useState('')

  const load = useCallback(() => {
    api.view<InstructorStatRow[]>('admin_instructors').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!rows) return <Loading />
  const filtered = q ? rows.filter((r) => `${r.full_name} ${r.email}`.toLowerCase().includes(q.toLowerCase())) : rows
  const totals = {
    instructors: rows.length,
    courses: rows.reduce((s, r) => s + r.courses_published, 0),
    students: rows.reduce((s, r) => s + r.students_total, 0),
    revenue: rows.reduce((s, r) => s + r.revenue_total, 0),
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-instructors">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('r.instructors')}</p>
          <h1 className="carsai-h2">{t('ad.instructorsTitle')}</h1>
          <p className="text-sm text-muted-foreground max-w-2xl">{t('ad.instructorsSubtitle')}</p>
        </div>
        <div className="relative w-44 sm:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9 rounded-xl" /></div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Briefcase} label={t('r.instructors')} value={totals.instructors} tone="primary" />
        <StatCard icon={BookOpen} label={t('ad.instPublished')} value={totals.courses} tone="violet" />
        <StatCard icon={Users} label={t('ad.instStudents')} value={totals.students} tone="amber" />
        <StatCard icon={Coins} label={t('ad.instRevenue')} value={fmtMoney(totals.revenue, 'MZN')} tone="green" />
      </div>

      {filtered.length === 0 ? (
        <Empty icon={Briefcase} title={t('c.noData')} />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <div key={r.id} className="carsai-surface carsai-card-lift" data-testid={`instructor-card-${r.id}`}>
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <UserAvatar src={r.avatar_base64} name={r.full_name} className="w-11 h-11 text-base" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold truncate flex items-center gap-1.5">{r.full_name}{r.verified && <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />}</p>
                    <p className="text-xs text-muted-foreground truncate">{r.email}{r.username ? ` · @${r.username}` : ''}</p>
                  </div>
                  <Badge variant={r.status === 'active' ? 'default' : 'destructive'} className={`rounded-full shrink-0 ${r.status === 'active' ? 'bg-emerald-600' : ''}`}>{t(`s.${r.status || 'active'}`)}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border bg-secondary/30 p-2"><p className="stat-num text-lg leading-none">{r.courses_published}/{r.courses_total}</p><p className="text-[10px] text-muted-foreground mt-1">{t('ad.instCourses')}</p></div>
                  <div className="rounded-xl border bg-secondary/30 p-2"><p className="stat-num text-lg leading-none">{r.lessons_total}</p><p className="text-[10px] text-muted-foreground mt-1">{t('n.lessons')}</p></div>
                  <div className="rounded-xl border bg-secondary/30 p-2"><p className="stat-num text-lg leading-none">{r.rating || '—'}</p><p className="text-[10px] text-muted-foreground mt-1">{t('ad.instRating')} ({r.reviews_count})</p></div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border p-2"><p className="stat-num text-sm leading-none">{r.students_total}</p><p className="text-[10px] text-muted-foreground mt-1">{t('ad.instStudents')}</p></div>
                  <div className="rounded-xl border p-2"><p className="stat-num text-sm leading-none text-emerald-600">{r.students_completed}</p><p className="text-[10px] text-muted-foreground mt-1">{t('ad.instCompleted')}</p></div>
                  <div className="rounded-xl border p-2"><p className="stat-num text-sm leading-none text-primary">{fmtMoney(r.revenue_total, 'MZN')}</p><p className="text-[10px] text-muted-foreground mt-1">{t('ad.instRevenue')}</p></div>
                </div>
                <div className="flex gap-2 justify-end flex-wrap">
                  {r.username && <Button size="sm" variant="outline" className="rounded-full" onClick={() => navigate(`u/${r.username}`)}><Eye className="w-4 h-4 mr-1.5" />{t('ad.instViewPublic')}</Button>}
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => navigate('admin/users')}><Users className="w-4 h-4 mr-1.5" />{t('n.users')}</Button>
                </div>
              </CardContent>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Cursos ──────────────────────────────────────────────────
export function CoursesAdmin() {
  const { t } = useI18n()
  const [courses, setCourses] = useState<(Course & { instructor_name?: string; category_name?: string; total_students?: number; total_lessons?: number })[] | null>(null)
  const [cats, setCats] = useState<Category[]>([])
  const [instructors, setInstructors] = useState<Profile[]>([])
  // v2.16: edição completa do curso
  const [edit, setEdit] = useState<null | Course>(null)
  const [thumb, setThumb] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.view<(Course & { instructor_name?: string; category_name?: string; total_students?: number; total_lessons?: number })[]>('courses_admin').then((r) => setCourses(r.data)).catch(() => setCourses([]))
  }, [])
  useEffect(() => { load() }, [load])
  useEffect(() => {
    api.data<Category[]>({ op: 'select', table: 'categories', order: { col: 'name' } }).then((r) => setCats((r.data as unknown as Category[]) || [])).catch(() => setCats([]))
    api.data<Profile[]>({ op: 'select', table: 'profiles', filters: [{ op: 'eq', col: 'role', val: 'instructor' }], order: { col: 'full_name' } }).then((r) => setInstructors((r.data as unknown as Profile[]) || [])).catch(() => setInstructors([]))
  }, [])

  const openEdit = (c: Course) => { setThumb(null); setEdit({ ...c }) }

  const saveEdit = async () => {
    if (!edit) return
    setBusy(true)
    try {
      const payload: Record<string, unknown> = {
        title: edit.title,
        // v2.77: slug editável (vazio = servidor gera a partir do título; sempre normaliza + unicidade excluindo o próprio id)
        slug: edit.slug || '',
        category_id: edit.category_id || null, instructor_id: edit.instructor_id,
        price: Number(edit.price) || 0, discount_price: Number(edit.discount_price) > 0 ? Number(edit.discount_price) : null,
        currency: edit.currency || 'MZN', level: edit.level || 'beginner', language: edit.language || 'pt',
        duration: edit.duration ? Number(edit.duration) : null,
        is_featured: !!edit.is_featured, is_free: !!edit.is_free, status: edit.status || 'draft',
        show_grades_on_verify: !!edit.show_grades_on_verify,
        // v2.116.3: motivo do certificado ESCOLHIDO ('' = automático)
        certificate_motif: edit.certificate_motif || '',
        // v2.169 (EM): tipo do curso — o servidor valida a troca
        course_type: courseTypeOf(edit),
        // v2.140 (AO): drip content — dias entre aulas (0 = desligado)
        drip_days: Math.max(0, Math.min(365, Number(edit.drip_days) || 0)),
        short_description: edit.short_description || '', description: edit.description || '',
      }
      if (thumb) payload.thumbnail_base64 = thumb
      await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const setStatus = async (c: Course, status: string) => {
    try {
      await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }], payload: { status } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Course) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!courses) return <Loading />
  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-courses">
      {/* cabeçalho editorial */}
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.coursesMgmt')}</p>
        <h1 className="carsai-h2">{t('ad.manageCourses')} <span className="text-muted-foreground tnum">({courses.length})</span></h1>
      </div>
      <div className="space-y-3">
        {courses.map((c) => (
          <div key={c.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-52">
              <p className="font-semibold flex items-center gap-2 flex-wrap">
                {c.title}
                {/* v2.169 (EM): o tipo à vista na gestão de cursos */}
                {courseTypeOf(c) === 'live' && <Badge className="rounded-full bg-violet-600 text-white text-[10px] gap-1"><CalendarClock className="w-3 h-3" />{t('cty.liveBadge')}</Badge>}
              </p>
              <p className="text-xs text-muted-foreground">{c.instructor_name} · {c.category_name || '—'} · {c.total_lessons || 0} {t('co.lessonsCount')} · {c.total_students || 0} {t('co.students')}</p>
            </div>
            <span className="font-semibold text-primary text-sm tnum">{c.is_free ? t('co.free') : fmtMoney(c.discount_price || c.price, c.currency)}</span>
            <Badge variant={c.status === 'published' ? 'default' : c.status === 'pending' ? 'secondary' : c.status === 'rejected' ? 'destructive' : 'outline'}
              className={`rounded-full ${c.status === 'published' ? 'bg-emerald-600' : ''}`}>{t(`s.${c.status}`)}</Badge>
            <div className="flex gap-1.5 flex-wrap">
              {c.status !== 'published' && <Button size="sm" className="rounded-full bg-emerald-600 hover:bg-emerald-700" onClick={() => setStatus(c, 'published')}><Check className="w-3.5 h-3.5 mr-1" />{t('ad.approve')}</Button>}
              {c.status === 'pending' && <Button size="sm" variant="destructive" className="rounded-full" onClick={() => setStatus(c, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('ad.reject')}</Button>}
              {c.status === 'published' && <Button size="sm" variant="outline" className="rounded-full" onClick={() => setStatus(c, 'draft')}>{t('s.draft')}</Button>}
              <Button size="icon" variant="ghost" className="rounded-full" onClick={() => openEdit(c)} aria-label={t('c.edit')} title={t('c.edit')} data-testid={`course-edit-${c.id}`}><Pencil className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </CardContent></div>
        ))}
      </div>

      {/* v2.16: dialog editar curso */}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{t('ad.editCourse')}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-4">
              <div><Label>{t('in.courseTitle')} *</Label>
                <Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} className="mt-1.5" data-testid="course-edit-title" /></div>
              {/* v2.77: slug editável — endereço público /c/[slug] (pedido do produto) */}
              <div><Label>{t('sl.label')}</Label>
                <Input value={edit.slug || ''} onChange={(e) => setEdit({ ...edit, slug: e.target.value })} className="mt-1.5" placeholder={t('sl.ph')} data-testid="course-edit-slug" />
                <p className="text-xs text-muted-foreground mt-1.5">{t('sl.hint')}{edit.slug ? ` — /c/${edit.slug}` : ''}</p></div>
              <div><Label>{t('in.shortDesc')}</Label>
                <Textarea rows={2} value={edit.short_description || ''} onChange={(e) => setEdit({ ...edit, short_description: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('in.fullDesc')}</Label>
                <div className="mt-1.5"><RichEditor value={edit.description || ''} onChange={(v) => setEdit({ ...edit, description: v })} variant="full" /></div></div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>{t('co.category')}</Label>
                  <Select value={edit.category_id || ''} onValueChange={(v) => setEdit({ ...edit, category_id: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="—" /></SelectTrigger>
                    <SelectContent>{cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select></div>
                <div><Label>{t('ad.courseInstructor')}</Label>
                  <Select value={edit.instructor_id || ''} onValueChange={(v) => setEdit({ ...edit, instructor_id: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>{instructors.map((i) => <SelectItem key={i.id} value={i.id}>{i.full_name}</SelectItem>)}</SelectContent>
                  </Select></div>
              </div>
              {/* v2.169 (EM): TIPO DE CURSO — a troca é validada no servidor
                  (exige zero aulas incompatíveis); o aviso explica a regra */}
              <div data-testid="course-edit-type">
                <Label>{t('cty.title')}</Label>
                <Select value={courseTypeOf(edit)} onValueChange={(v) => setEdit({ ...edit, course_type: v as 'standard' | 'live' })}>
                  <SelectTrigger className="mt-1.5 max-w-md" data-testid="course-edit-type-select"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">{t('cty.standard')}</SelectItem>
                    <SelectItem value="live">{t('cty.live')}</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1.5">{t('cty.adminHint')}</p>
              </div>
              {/* v2.116.3 (roadmap): ESCOLHA MANUAL do motivo do certificado — o mesmo
                  mapeamento do PDF (certMotifFor); '' mantém a escolha automática */}
              <div data-testid="course-edit-cert-motif">
                <Label>{t('cert.motif')}</Label>
                <Select value={edit.certificate_motif || ''} onValueChange={(v) => setEdit({ ...edit, certificate_motif: v })}>
                  <SelectTrigger className="mt-1.5 max-w-md" data-testid="course-edit-cert-motif-select"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=""><span className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-muted-foreground" />{t('cert.motifAuto')}</span></SelectItem>
                    {CERT_MOTIFS.map((m) => { const I = MOTIF_ICON[m]; return (
                      <SelectItem key={m} value={m}><span className="flex items-center gap-2"><I className="w-4 h-4 text-primary" />{t(`cert.motif.${m}`)}</span></SelectItem>
                    )})}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1.5">{t('cert.motifHelp')}</p>
                {/* v2.136 (AB): pré-visualização ao vivo — vê-se o motivo antes de imprimir */}
                <CertMotifPreview motif={edit.certificate_motif} title={edit.title} />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div><Label>{t('in.coursePrice')}</Label>
                  <Input type="number" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} className="mt-1.5" disabled={edit.is_free} /></div>
                <div><Label>{t('in.discountPrice')}</Label>
                  <Input type="number" value={edit.discount_price ?? ''} onChange={(e) => setEdit({ ...edit, discount_price: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" disabled={edit.is_free} /></div>
                <div><Label>{t('co.currency')}</Label>
                  <Input value={edit.currency || 'MZN'} onChange={(e) => setEdit({ ...edit, currency: e.target.value })} className="mt-1.5" maxLength={5} /></div>
                <div><Label>{t('co.workloadHours')}</Label>
                  <Input type="number" value={edit.duration ?? ''} onChange={(e) => setEdit({ ...edit, duration: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" /></div>
                {/* v2.140 (AO): liberação programada de aulas (drip) */}
                <div data-testid="admin-course-drip"><Label>{t('co.drip')}</Label>
                  <Input type="number" min={0} max={365} value={edit.drip_days ?? 0} onChange={(e) => setEdit({ ...edit, drip_days: Math.max(0, Math.min(365, Number(e.target.value) || 0)) })} className="mt-1.5" />
                  <p className="text-[11px] text-muted-foreground mt-1">{t('co.dripHint')}</p></div>
              </div>
              {/* v2.65 (T-5): opt-in do formador/admin — verificação pública mostra carga horária + nota final */}
              <label className="flex items-center gap-2 text-sm" title={t('co.showGradesHint')}><Switch checked={!!edit.show_grades_on_verify} onCheckedChange={(v) => setEdit({ ...edit, show_grades_on_verify: v })} data-testid="admin-course-show-grades" /> {t('co.showGradesOnVerify')}</label>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div><Label>{t('in.courseLevel')}</Label>
                  <Select value={edit.level || 'beginner'} onValueChange={(v) => setEdit({ ...edit, level: v as Course['level'] })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">{t('lv.beginner')}</SelectItem>
                      <SelectItem value="intermediate">{t('lv.intermediate')}</SelectItem>
                      <SelectItem value="advanced">{t('lv.advanced')}</SelectItem>
                    </SelectContent>
                  </Select></div>
                <div><Label>{t('in.courseLang')}</Label>
                  <Select value={edit.language || 'pt'} onValueChange={(v) => setEdit({ ...edit, language: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh'].map((lg) => <SelectItem key={lg} value={lg}>{lg.toUpperCase()}</SelectItem>)}
                    </SelectContent>
                  </Select></div>
                <div><Label>{t('c.status')}</Label>
                  <Select value={edit.status || 'draft'} onValueChange={(v) => setEdit({ ...edit, status: v as Course['status'] })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">{t('s.draft')}</SelectItem>
                      <SelectItem value="pending">{t('s.pending')}</SelectItem>
                      <SelectItem value="published">{t('s.published')}</SelectItem>
                      <SelectItem value="rejected">{t('s.rejected')}</SelectItem>
                    </SelectContent>
                  </Select></div>
              </div>
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-sm"><Switch checked={!!edit.is_free} onCheckedChange={(v) => setEdit({ ...edit, is_free: v })} /> {t('co.free')}</label>
                <label className="flex items-center gap-2 text-sm"><Switch checked={!!edit.is_featured} onCheckedChange={(v) => setEdit({ ...edit, is_featured: v })} /> {t('in.featured')}</label>
              </div>
              <div><Label>{t('in.courseThumb')}</Label>
                <label className="mt-1.5 flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm w-full sm:w-96">
                  <Upload className="w-4 h-4" /><span className="truncate">{thumb || edit.thumbnail_base64 ? t('ad.imageLoaded') : 'PNG, JPG (máx. 2MB)'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setThumb(await fileToBase64(f, 900)) }} />
                </label>
                {(thumb || edit.thumbnail_base64) && <img src={thumb || edit.thumbnail_base64 || ''} alt="thumb" className="mt-2 w-40 rounded-lg" />}
              </div>
              <Button className="w-full" onClick={saveEdit} disabled={busy || !edit.title} data-testid="course-edit-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.16: Aulas (TODOS os cursos) ──────────────────────────
type AdminLesson = Lesson & { course_title?: string; quiz_title?: string | null }

export function LessonsAdmin() {
  const { t } = useI18n()
  const [lessons, setLessons] = useState<AdminLesson[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [q, setQ] = useState('')
  const [courseFilter, setCourseFilter] = useState('all')
  const [dialog, setDialog] = useState<null | Partial<Lesson> & { id?: string }>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    Promise.all([
      api.data<Lesson>({ op: 'select', table: 'lessons', order: { col: 'created_at', ascending: false }, limit: 2000 }),
      api.data<Course>({ op: 'select', table: 'courses', order: { col: 'title' } }),
      api.data<Quiz>({ op: 'select', table: 'quizzes', order: { col: 'title' } }),
    ]).then(([l, c, qz]) => {
      const cl = (c.data as unknown as Course[]) || []
      const cq = (qz.data as unknown as Quiz[]) || []
      setCourses(cl)
      setQuizzes(cq)
      setLessons(((l.data as unknown as Lesson[]) || []).map((x) => ({ ...x, course_title: cl.find((cc) => cc.id === x.course_id)?.title || '—', quiz_title: cq.find((qq) => qq.id === x.quiz_id)?.title || null })))
    }).catch(() => setLessons([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!dialog || !dialog.title || !dialog.course_id) { toast.error(t('ad.needCourseAndTitle')); return }
    setBusy(true)
    try {
      const payload = {
        course_id: dialog.course_id, title: dialog.title, lesson_type: dialog.lesson_type || 'video',
        content: dialog.content || '', video_url: dialog.video_url || '', description: dialog.description || '',
        quiz_id: dialog.quiz_id || null, duration: Number(dialog.duration) || 15,
        is_free: !!dialog.is_free, is_preview: !!dialog.is_preview,
        sort_order: Number(dialog.sort_order) || 1, status: dialog.status === 0 ? 0 : 1,
      }
      if (dialog.id) await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: dialog.id }], payload })
      else await api.data({ op: 'insert', table: 'lessons', payload })
      // v2.40: uma aula PRÉVIA por curso (is_preview) — ao marcar esta, desmarcar as outras
      if (dialog.is_preview) {
        try {
          const others = await api.data<{ id: string }>({ op: 'select', table: 'lessons', filters: [{ op: 'eq', col: 'course_id', val: dialog.course_id }, { op: 'eq', col: 'is_preview', val: true }], limit: 100 })
          const stale = (((others.data as unknown as { id: string }[]) || [])).filter((l) => l.id !== dialog.id).map((l) => l.id)
          for (const id of stale) await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: id }], payload: { is_preview: false } })
        } catch { /* melhor esforço */ }
      }
      toast.success(t('c.saved')); setDialog(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const del = async (l: Lesson) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try {
      await api.data({ op: 'delete', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: l.id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!lessons) return <Loading />
  const courseQuizzes = (dialog?.course_id ? quizzes.filter((x) => x.course_id === dialog.course_id) : quizzes)
  const filtered = lessons
    .filter((l) => (courseFilter === 'all' ? true : l.course_id === courseFilter))
    .filter((l) => (!q || l.title.toLowerCase().includes(q.toLowerCase()) || (l.course_title || '').toLowerCase().includes(q.toLowerCase())))
  const lessonIcon = (l: Lesson) => l.lesson_type === 'video' ? <PlayCircle className="w-4 h-4" /> : l.lesson_type === 'pdf' ? <FileText className="w-4 h-4" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />

  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-lessons">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.coursesMgmt')}</p>
          <h1 className="carsai-h2">{t('n.lessons')} <span className="text-muted-foreground tnum">({lessons.length})</span></h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={courseFilter} onValueChange={setCourseFilter}>
            <SelectTrigger className="w-52 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('ad.allCourses')}</SelectItem>
              {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="relative w-52"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9 rounded-xl" /></div>
          <Button size="sm" className="rounded-full" onClick={() => setDialog({ lesson_type: 'video', duration: 15, sort_order: 1, status: 1 })} data-testid="admin-lesson-new">
            <Plus className="w-4 h-4 mr-1.5" /> {t('ad.newLesson')}
          </Button>
        </div>
      </div>
      {filtered.length === 0 ? <Empty icon={BookOpen} title={t('c.noData')} /> : (
        <div className="carsai-surface overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="lessons-table">
            <thead><tr className="border-b text-left">
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('in.lessonTitle')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('co.category')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('in.lessonType')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('co.duration')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.status')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.actions')}</th>
            </tr></thead>
            <tbody className="divide-y divide-border/70">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3"><div className="flex items-center gap-2 text-primary">{lessonIcon(l)}<span className="font-medium text-foreground">{l.title}</span></div>
                    {l.quiz_title && <p className="text-xs text-muted-foreground mt-0.5">{t('n.quizzes')}: {l.quiz_title}</p>}</td>
                  <td className="px-4 py-3 text-xs">{l.course_title}</td>
                  <td className="px-4 py-3 text-xs">{t(`lty.${l.lesson_type}`, l.lesson_type)}</td>
                  <td className="px-4 py-3 text-xs tnum">{l.duration || 0} min{l.is_preview ? ` · ${t('ls.freePreview')}` : ''}{l.is_free ? ` · ${t('co.free')}` : ''}</td>
                  <td className="px-4 py-3"><Badge variant={l.status === 1 ? 'default' : 'outline'} className={`rounded-full ${l.status === 1 ? 'bg-emerald-600' : ''}`}>{l.status === 1 ? t('s.published') : t('s.draft')}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => setDialog({ ...l })} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-destructive" onClick={() => del(l)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* dialog aula */}
      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{dialog?.id ? t('c.edit') : t('ad.newLesson')}</DialogTitle></DialogHeader>
          {dialog && (
            <div className="space-y-4">
              <div><Label>{t('in.lessonTitle')} *</Label>
                <Input value={dialog.title || ''} onChange={(e) => setDialog({ ...dialog, title: e.target.value })} className="mt-1.5" data-testid="admin-lesson-title" /></div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>{t('ad.lessonCourse')} *</Label>
                  <Select value={dialog.course_id || ''} onValueChange={(v) => setDialog({ ...dialog, course_id: v, quiz_id: null })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="—" /></SelectTrigger>
                    <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                  </Select></div>
                <div><Label>{t('in.lessonType')}</Label>
                  <Select value={dialog.lesson_type || 'video'} onValueChange={(v) => setDialog({ ...dialog, lesson_type: v as Lesson['lesson_type'] })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="text">Texto</SelectItem>
                      <SelectItem value="pdf">PDF</SelectItem>
                      <SelectItem value="quiz">Quiz</SelectItem>
                    </SelectContent>
                  </Select></div>
              </div>
              <div className="grid sm:grid-cols-4 gap-3">
                <div><Label>{t('co.duration')} (min)</Label>
                  <Input type="number" value={dialog.duration ?? 15} onChange={(e) => setDialog({ ...dialog, duration: Number(e.target.value) })} className="mt-1.5" /></div>
                <div><Label>{t('in.sortOrder')}</Label>
                  <Input type="number" value={dialog.sort_order ?? 1} onChange={(e) => setDialog({ ...dialog, sort_order: Number(e.target.value) })} className="mt-1.5" /></div>
                <div><Label>{t('c.status')}</Label>
                  <Select value={dialog.status === 0 ? '0' : '1'} onValueChange={(v) => setDialog({ ...dialog, status: Number(v) })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">{t('s.published')}</SelectItem>
                      <SelectItem value="0">{t('s.draft')}</SelectItem>
                    </SelectContent>
                  </Select></div>
                {/* v2.40: PRÉVIA (única) + GRATUITA como interruptores independentes */}
                <div className="flex items-end pb-1 gap-6">
                  <label className="flex items-center gap-2 text-sm"><Switch checked={!!dialog.is_preview} onCheckedChange={(v) => setDialog({ ...dialog, is_preview: v })} /> {t('co.previewSwitch')}</label>
                  <label className="flex items-center gap-2 text-sm"><Switch checked={!!dialog.is_free} onCheckedChange={(v) => setDialog({ ...dialog, is_free: v })} /> {t('co.freeSwitch')}</label>
                </div>
              </div>
              {dialog.lesson_type === 'video' && (
                <div><Label>{t('in.videoUrl')}</Label>
                  <Input value={dialog.video_url || ''} onChange={(e) => setDialog({ ...dialog, video_url: e.target.value })} className="mt-1.5" placeholder="https://youtube.com/watch?v=…" /></div>
              )}
              {dialog.lesson_type === 'text' && (
                <div><Label>{t('in.textContent')}</Label>
                  <div className="mt-1.5"><RichEditor value={dialog.content || ''} onChange={(v) => setDialog({ ...dialog, content: v })} variant="full" /></div></div>
              )}
              {dialog.lesson_type === 'quiz' && (
                <div><Label>{t('in.attachQuiz')}</Label>
                  <Select value={dialog.quiz_id || ''} onValueChange={(v) => setDialog({ ...dialog, quiz_id: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="—" /></SelectTrigger>
                    <SelectContent>{courseQuizzes.map((x) => <SelectItem key={x.id} value={x.id}>{x.title}</SelectItem>)}</SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">{t('ad.manageQuizzesHint')}</p></div>
              )}
              <div><Label>{t('ad.description')}</Label>
                <Textarea rows={2} value={dialog.description || ''} onChange={(e) => setDialog({ ...dialog, description: e.target.value })} className="mt-1.5" /></div>
              <Button className="w-full" onClick={save} disabled={busy} data-testid="admin-lesson-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.16: Avaliações / quizzes (TODOS os cursos) ───────────
export function QuizzesAdmin() {
  const { t } = useI18n()
  const [quizzes, setQuizzes] = useState<(Quiz & { course_title?: string; question_count?: number })[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [q, setQ] = useState('')
  const [builder, setBuilder] = useState<null | { id?: string; course_id: string | null; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[]; kind?: QuizKind; lesson_id?: string | null; after_lesson_id?: string | null }>(null)
  const [busy, setBusy] = useState(false)
  // aulas de todos os cursos — o admin também define o TIPO do teste e a aula ligada
  const [allLessons, setAllLessons] = useState<Lesson[]>([])

  const load = useCallback(() => {
    Promise.all([
      api.data<Quiz>({ op: 'select', table: 'quizzes', order: { col: 'created_at', ascending: false }, limit: 1000 }),
      api.data<Course>({ op: 'select', table: 'courses', order: { col: 'title' } }),
      api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', order: { col: 'sort_order' }, limit: 5000 }),
      api.data<Lesson>({ op: 'select', table: 'lessons', order: { col: 'sort_order' }, limit: 3000 }),
    ]).then(([qz, c, qq, ls]) => {
      const cl = (c.data as unknown as Course[]) || []
      const cqq = (qq.data as unknown as QuizQuestion[]) || []
      setAllLessons((ls.data as unknown as Lesson[]) || [])
      setCourses(cl)
      setQuizzes(((qz.data as unknown as Quiz[]) || []).map((x) => ({ ...x, course_title: cl.find((cc) => cc.id === x.course_id)?.title || '—', question_count: cqq.filter((y) => y.quiz_id === x.id).length })))
    }).catch(() => setQuizzes([]))
  }, [])
  useEffect(() => { load() }, [load])

  const openBuilder = (quiz?: Quiz & { course_title?: string; question_count?: number }) => {
    if (quiz) setBuilder({ id: quiz.id, course_id: quiz.course_id, title: quiz.title, passing_score: quiz.passing_score ?? 70, time_limit: quiz.time_limit ?? null, questions: [], kind: quiz.kind || 'exercise', lesson_id: quiz.lesson_id || null, after_lesson_id: quiz.after_lesson_id || null })
    else {
      if (courses.length === 0) { toast.error(t('ad.needCourse')); return }
      setBuilder({ course_id: courses[0].id, title: '', passing_score: 70, time_limit: null, questions: [], kind: 'exercise', lesson_id: null, after_lesson_id: null })
    }
  }

  const saveBuilder = async () => {
    if (!builder || !builder.title || !builder.course_id) { toast.error(t(!builder?.title ? 'ad.quizNeedsTitle' : 'qz.courseNeeded')); return }
    setBusy(true)
    try {
      let quizId = builder.id
      // tipo do teste — exercício liga-se a uma aula (fica como quiz DA aula);
      // periódico pode ficar bloqueado até concluírem certa aula; final só abre
      // com o curso completo (sem aula) — mesma regra do formador
      const kind = builder.kind || 'exercise'
      const qPayload = { course_id: builder.course_id, title: builder.title, passing_score: Number(builder.passing_score) || 70, time_limit: builder.time_limit ? Number(builder.time_limit) : null, kind, lesson_id: kind === 'exercise' ? (builder.lesson_id || null) : null, after_lesson_id: kind === 'periodic' ? (builder.after_lesson_id || null) : null }
      if (quizId) await api.data({ op: 'update', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quizId }], payload: qPayload })
      else {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: qPayload })
        quizId = (r.data as unknown as Quiz)?.id || undefined
      }
      if (!quizId) throw new Error('quiz id')
      // sincronizar a ligação à aula — desliga o teste de qualquer aula anterior
      // e, no exercício, transforma a aula escolhida em aula de quiz
      await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }], payload: { quiz_id: null } })
      if (kind === 'exercise' && qPayload.lesson_id) {
        await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: qPayload.lesson_id }], payload: { quiz_id: quizId, lesson_type: 'quiz' } })
      }
      const existing = await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }] })
      const oldIds = ((existing.data as unknown as QuizQuestion[]) || []).map((x) => x.id)
      const keep = (builder.questions || []).filter((x) => x.id).map((x) => x.id)
      for (const oldId of oldIds.filter((x) => !keep.includes(x))) {
        await api.data({ op: 'delete', table: 'quiz_questions', filters: [{ op: 'eq', col: 'id', val: oldId }] })
      }
      for (const [i, question] of (builder.questions || []).entries()) {
        const qp = { quiz_id: quizId, question_type: question.question_type, question_text: question.question_text, options: question.question_type === 'multiple_choice' ? question.options : null, correct_answer: question.correct_answer || '', points: Number(question.points) || 10, sort_order: i + 1 }
        if (question.id) await api.data({ op: 'update', table: 'quiz_questions', filters: [{ op: 'eq', col: 'id', val: question.id }], payload: qp })
        else await api.data({ op: 'insert', table: 'quiz_questions', payload: qp })
      }
      toast.success(t('c.saved')); setBuilder(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const del = async (quiz: Quiz) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    setBusy(true)
    try {
      const qs = await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quiz.id }] })
      for (const question of ((qs.data as unknown as QuizQuestion[]) || [])) {
        await api.data({ op: 'delete', table: 'quiz_questions', filters: [{ op: 'eq', col: 'id', val: question.id }] })
      }
      await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'quiz_id', val: quiz.id }], payload: { quiz_id: null } })
      await api.data({ op: 'delete', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quiz.id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!quizzes) return <Loading />
  const filtered = quizzes.filter((x) => (!q || x.title.toLowerCase().includes(q.toLowerCase()) || (x.course_title || '').toLowerCase().includes(q.toLowerCase())))

  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-quizzes">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.coursesMgmt')}</p>
          <h1 className="carsai-h2">{t('n.quizzes')} <span className="text-muted-foreground tnum">({quizzes.length})</span></h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-52"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9 rounded-xl" /></div>
          <Button size="sm" className="rounded-full" onClick={() => openBuilder()} data-testid="admin-quiz-new"><Plus className="w-4 h-4 mr-1.5" /> {t('in.newQuiz')}</Button>
        </div>
      </div>
      {filtered.length === 0 ? <Empty icon={HelpCircle} title={t('c.noData')} /> : (
        <div className="space-y-3">
          {filtered.map((x) => (
            <div key={x.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex flex-wrap items-center gap-4">
              <span className="seal-outline w-10 h-10 shrink-0 text-primary" aria-hidden><HelpCircle className="w-4.5 h-4.5" /></span>
              <div className="flex-1 min-w-52">
                <p className="font-semibold">{x.title}</p>
                <p className="text-xs text-muted-foreground">{x.course_title} · {x.question_count || 0} {t('ad.questionCount')} · {t('st.minRequired')}: {x.passing_score}%{x.time_limit ? ` · ${x.time_limit} min` : ''}</p>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => openBuilder(x)} data-testid={`quiz-edit-${x.id}`}><Pencil className="w-3.5 h-3.5 mr-1.5" /> {t('c.edit')}</Button>
                <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => del(x)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></div>
          ))}
        </div>
      )}

      {/* builder de quiz (reusado do formador) — setState em merge preserva course_id.
          v2.118: o admin recebe TODOS os cursos — atribui a avaliação ao curso
          (e assim ao formador dele); o formador só vê os seus. */}
      {builder && (
        <QuizBuilder
          state={builder}
          setState={(s) => setBuilder((prev) => (s ? { ...(prev || { course_id: '' }), ...s } : null))}
          courses={(courses || []).map((c) => ({ id: c.id, title: c.title }))}
          lessons={allLessons.filter((l) => l.course_id === (builder?.course_id || ''))}
          onSave={saveBuilder}
          t={t}
        />
      )}
    </div>
  )
}

// ─── Categorias ──────────────────────────────────────────────
export function CategoriesAdmin() {
  const { t } = useI18n()
  const [cats, setCats] = useState<Category[] | null>(null)
  const [form, setForm] = useState<Partial<Category>>({ name: '', icon: 'BookOpen' })
  const [editing, setEditing] = useState<string | null>(null)

  const load = useCallback(() => {
    api.data<Category[]>({ op: 'select', table: 'categories', order: { col: 'name' } }).then((r) => setCats(r.data || [])).catch(() => setCats([]))
  }, [])
  useEffect(() => { load() }, [load])

  // v2.153 (BU): a descrição da categoria é EDITÁVEL — o formulário ganha um
  // campo próprio e o payload passa a levá-la (antes só existia na listagem,
  // nunca se podia escrever — pedido literal: «deve dar para adicionar
  // descrição da categoria»)
  const save = async () => {
    if (!form.name) return
    const payload = { name: form.name, slug: (form.name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-'), description: (form.description || '').trim().slice(0, 500) || null, icon: form.icon || 'BookOpen', status: 1 }
    try {
      if (editing) await api.data({ op: 'update', table: 'categories', filters: [{ op: 'eq', col: 'id', val: editing }], payload })
      else await api.data({ op: 'insert', table: 'categories', payload })
      toast.success(t('c.saved'))
      setForm({ name: '', description: '', icon: 'BookOpen' }); setEditing(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Category) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'categories', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!cats) return <Loading />
  return (
    <div className="max-w-3xl mx-auto space-y-5 carsai-page-in" data-testid="admin-categories">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.coursesMgmt')}</p>
        <h1 className="carsai-h2">{t('n.categories')}</h1>
      </div>
      {/* v2.153 (BU): nome + descrição no formulário (textarea abaixo do nome;
          botão de guardar permanece na linha do nome) */}
      <div className="carsai-surface"><CardContent className="p-4 space-y-2.5">
        <div className="flex gap-2">
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('ad.catName')} data-testid="category-name" className="rounded-xl" />
          <Button className="rounded-full" onClick={save}>{editing ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}</Button>
        </div>
        <Textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t('ad.catDesc')} rows={2} maxLength={500} data-testid="category-description" />
        <p className="text-[11px] text-muted-foreground">{t('ad.catDescHint')}</p>
      </CardContent></div>
      <div className="grid sm:grid-cols-2 gap-3">
        {cats.map((c) => (
          <div key={c.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex items-center gap-3">
            <span className="seal-outline w-8 h-8 shrink-0 text-primary" aria-hidden><Tag className="w-3.5 h-3.5" /></span>
            <div className="flex-1 min-w-0"><p className="font-medium text-sm">{c.name}</p><p className="text-xs text-muted-foreground">{c.description}</p></div>
            <Button size="icon" variant="ghost" className="rounded-full shrink-0" onClick={() => { setEditing(c.id); setForm(c) }}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" className="rounded-full text-destructive shrink-0" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
          </CardContent></div>
        ))}
      </div>
    </div>
  )
}

// ─── Pagamentos ──────────────────────────────────────────────
export function PaymentsAdmin() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [pays, setPays] = useState<(Payment & { user_name?: string; course_title?: string })[] | null>(null)
  const [proof, setProof] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')
  // v2.99: facturas/pagamentos DIVIDIDOS POR TIPO (inscrição, certificado, premium)
  const [typeFilter, setTypeFilter] = useState('all')
  const [busyId, setBusyId] = useState<string | null>(null)
  // v2.22: map payment_id → invoice id
  const [invoiceMap, setInvoiceMap] = useState<Record<string, string>>({})

  const load = useCallback(() => {
    api.view<(Payment & { user_name?: string; course_title?: string })[]>('payments_full').then((r) => setPays(r.data)).catch(() => setPays([]))
    api.data<{ id: string; payment_id: string | null }[]>({ op: 'select', table: 'invoices' })
      .then((r) => setInvoiceMap(Object.fromEntries(((r.data || []) as { id: string; payment_id: string | null }[]).filter((i) => i.payment_id).map((i) => [i.payment_id as string, i.id]))))
      .catch(() => setInvoiceMap({}))
  }, [])
  useEffect(() => { load() }, [load])

  // v2.99: tipo do documento — o Regra: «factura é qualquer documento que sai da
  // plataforma» · inscrição (curso), certificado (taxa) e premium (assinatura)
  const typeOf = (p: Payment): 'course' | 'certificate' | 'premium' => {
    const pk = String((p as unknown as { pay_kind?: string | null }).pay_kind || '')
    if (pk === 'certificate') return 'certificate'
    if (pk === 'premium' || (p as unknown as { prem_plan?: string | null }).prem_plan) return 'premium'
    return 'course'
  }
  const TYPE_META: Record<string, { icon: typeof Award; label: string; cls: string }> = {
    course: { icon: GraduationCap, label: t('pay.typeCourse'), cls: 'border-sky-500/40 text-sky-700 dark:text-sky-400' },
    certificate: { icon: Award, label: t('pay.typeCertificate'), cls: 'border-yellow-500/40 text-yellow-700 dark:text-yellow-400' },
    premium: { icon: Crown, label: t('pay.typePremium'), cls: 'border-amber-500/40 text-amber-700 dark:text-amber-400' },
  }

  const setStatus = async (p: Payment, status: string) => {
    setBusyId(p.id)
    try {
      // v2.99: aprovação pelo FLUXO COMPLETO do servidor — um pagamento de
      // certificado aprovado EMITE o certificado imediatamente (pedido do produto);
      // cupões, comissões e factura fiscal também deixam de ser saltados
      const res = await api.paymentsApprove({ payment_id: p.id, action: status === 'approved' ? 'approve' : 'reject' })
      if (!res.ok) throw new Error(res.error || t('c.error'))
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  if (!pays) return <Loading />
  const filtered = filter === 'all' ? pays : pays.filter((p) => p.status === filter)
  const byType = typeFilter === 'all' ? filtered : filtered.filter((p) => typeOf(p) === typeFilter)

  const exportCsv = () => {
    downloadCSV(`carsai-pagamentos-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(pays as unknown as Record<string, unknown>[], [
      { key: 'created_at', label: t('c.date') }, { key: 'user_name', label: t('r.student') },
      { key: 'course_title', label: t('n.courses') }, { key: 'method', label: t('st.method') },
      { key: 'reference', label: t('st.reference') }, { key: 'amount', label: t('c.amount') },
      { key: 'currency', label: 'Moeda' }, { key: 'status', label: t('c.status') },
    ]))
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 carsai-page-in" data-testid="admin-payments">
      {/* cabeçalho editorial */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="carsai-h2"><span className="marker">{t('n.payments')}</span></h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv}><Download className="w-4 h-4 mr-1.5" />{t('ad.exportCsv')}</Button>
          {/* v2.99: filtro por TIPO de documento (inscrição / certificado / premium) */}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-44 rounded-full" data-testid="payments-type-filter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('pay.typeAll')}</SelectItem>
              <SelectItem value="course">{t('pay.typeCourse')}</SelectItem>
              <SelectItem value="certificate">{t('pay.typeCertificate')}</SelectItem>
              <SelectItem value="premium">{t('pay.typePremium')}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-44 rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('c.all')}</SelectItem>
              <SelectItem value="pending">{t('s.pending')}</SelectItem>
              <SelectItem value="approved">{t('s.approved')}</SelectItem>
              <SelectItem value="rejected">{t('s.rejected')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {byType.length === 0 ? <Empty icon={Wallet} title={t('st.noPayments')} /> : (
        <div className="space-y-3">
          {byType.map((p) => (
            <div key={p.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-52">
                <p className="font-medium text-sm flex items-center gap-1.5">
                  {p.course_title || (typeOf(p) === 'premium' ? t('inv.premMonthly') : '—')}
                  {/* v2.99: selo de TIPO do documento (substitui o badge isolado de Premium) */}
                  {(() => { const m = TYPE_META[typeOf(p)]; const Ic = m.icon; return <Badge variant="outline" className={`gap-1 rounded-full ${m.cls}`}><Ic className="w-3 h-3" />{m.label}</Badge> })()}
                </p>
                <p className="text-xs text-muted-foreground">{p.user_name} · {p.method} · {p.reference || '—'} · {fmtDateTime(p.created_at)}</p>
              </div>
              <span className="font-semibold stat-num text-base">{fmtMoney(p.amount, p.currency)}</span>
              <Badge variant={p.status === 'approved' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'} className={`rounded-full ${p.status === 'approved' ? 'bg-emerald-600' : ''}`}>{t(`s.${p.status}`)}</Badge>
              {p.proof_base64 && <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setProof(p.proof_base64 || null)} aria-label={t('ad.viewProof')}><Eye className="w-4 h-4" /></Button>}
              {p.status === 'approved' && invoiceMap[p.id] && (
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => navigate('invoice', { id: invoiceMap[p.id] })} data-testid="invoice-open">
                  <FileText className="w-3.5 h-3.5 mr-1.5" />{t('inv.open')}
                </Button>
              )}
              {p.status === 'pending' && (
                <div className="flex gap-1.5 flex-wrap">
                  <Button size="sm" className="rounded-full bg-emerald-600 hover:bg-emerald-700" disabled={busyId === p.id} onClick={() => setStatus(p, 'approved')}>
                    {busyId === p.id ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Check className="w-3.5 h-3.5 mr-1" />}{t('ad.approve')}
                  </Button>
                  <Button size="sm" variant="destructive" className="rounded-full" disabled={busyId === p.id} onClick={() => setStatus(p, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('ad.reject')}</Button>
                </div>
              )}
            </CardContent></div>
          ))}
        </div>
      )}
      <Dialog open={!!proof} onOpenChange={() => setProof(null)}>
        <DialogContent className="max-w-lg rounded-2xl"><DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{t('ad.viewProof')}</DialogTitle></DialogHeader>
          {proof && <img src={proof} alt="comprovativo" className="rounded-xl w-full" data-testid="payment-proof" />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Cupons ──────────────────────────────────────────────────
export function CouponsAdmin() {
  const { t } = useI18n()
  const [coupons, setCoupons] = useState<Coupon[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  // v2.78.0: cats/paths removidos do formulário — agora só existem 2 tipos de cupão (geral e curso específico)
  const [usage, setUsage] = useState<(Payment & { coupon_code?: string | null; user_name?: string; course_title?: string })[] | null>(null)
  const [form, setForm] = useState<Partial<Coupon>>({ code: '', discount_percent: 10, max_uses: 100 })
  // v2.78.0: 2 tipos de cupão (pedido do produto) — 'general' vale para qualquer compra; 'course' fica preso a 1 curso
  const [kind, setKind] = useState<'general' | 'course'>('general')

  const load = useCallback(() => {
    api.view<{ coupons: Coupon[]; usage: (Payment & { coupon_code?: string | null; user_name?: string; course_title?: string })[] }>('coupons_admin')
      .then((r) => { setCoupons(r.data?.coupons || []); setUsage(r.data?.usage || []) }).catch(() => { setCoupons([]); setUsage([]) })
    api.data<Course[]>({ op: 'select', table: 'courses', order: { col: 'created_at', ascending: false } }).then((r) => setCourses((r.data as unknown as Course[]) || [])).catch(() => setCourses([]))
    // v2.78.0: categorias/trilhas deixam de ser carregadas — os 2 tipos novos (geral/curso) não as usam
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!form.code) return
    // v2.78.0: tipo «curso específico» exige o curso escolhido
    if (kind === 'course' && !form.course_id) { toast.error(t('ad.couponPickCourse')); return }
    try {
      await api.data({ op: 'insert', table: 'coupons', payload: {
        code: form.code.toUpperCase(), discount_percent: Number(form.discount_percent) || 0, max_uses: Number(form.max_uses) || 100, uses: 0, status: 1,
        // v2.78.0: 2 tipos — geral = sem restrições (servidor já valida); curso = course_id (categoria/trilha só continuam em cupões antigos)
        course_id: kind === 'course' ? (form.course_id || null) : null, category_id: null, path_id: null,
      } })
      toast.success(t('c.saved')); setForm({ code: '', discount_percent: 10, max_uses: 100 }); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Coupon) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'coupons', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!coupons) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5 carsai-page-in" data-testid="admin-coupons">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.payments')}</p>
        <h1 className="carsai-h2">{t('ad.manageCoupons')}</h1>
      </div>
      <div className="carsai-surface"><CardContent className="p-4 space-y-2">
        {/* v2.78.0: 2 tipos de cupão (pedido do produto) — Geral (qualquer compra) ou Curso específico; categoria/trilha continuam válidas nos cupões antigos, mas já não se criam aqui */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          <Select value={kind} onValueChange={(v) => setKind(v === 'course' ? 'course' : 'general')}>
            <SelectTrigger data-testid="coupon-type-select"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="general">{t('ad.couponTypeGeneral')}</SelectItem>
              <SelectItem value="course">{t('ad.couponTypeCourse')}</SelectItem>
            </SelectContent>
          </Select>
          <Input value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder={t('ad.couponCode')} className="uppercase" />
          <Input type="number" value={form.discount_percent ?? ''} onChange={(e) => setForm({ ...form, discount_percent: Number(e.target.value) })} placeholder={t('ad.discount')} />
          <Input type="number" value={form.max_uses ?? ''} onChange={(e) => setForm({ ...form, max_uses: Number(e.target.value) })} placeholder={t('ad.maxUses')} />
          <Button className="rounded-full" onClick={save}><Plus className="w-4 h-4 mr-1.5" /> {t('ad.newCoupon')}</Button>
        </div>
        {kind === 'course' && (
          <Select value={form.course_id || ''} onValueChange={(v) => setForm({ ...form, course_id: v || null })}>
            <SelectTrigger data-testid="coupon-course-select"><SelectValue placeholder={t('ad.couponPickCourse')} /></SelectTrigger>
            <SelectContent>
              {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </CardContent></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {coupons.map((c) => (
          <div key={c.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono font-bold text-lg tracking-wide">{c.code}</p>
              <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </div>
            <p className="text-sm text-muted-foreground tnum">-{c.discount_percent}% · {c.uses}/{c.max_uses} · {c.status ? t('s.active') : t('s.suspended')}</p>
            {/* v2.78.0: tipo sempre visível — «Geral» quando o cupão não tem restrição (categoria/trilha só aparecem em cupões antigos) */}
            <p className="carsai-pill mt-2 max-w-full">
              <TicketPercent className="w-3 h-3" /> <span className="truncate">{c.path_title ? `${t('ad.couponPathLabel')}: ${c.path_title}` : c.course_title || c.category_name || t('ad.couponTypeGeneral')}</span>
            </p>
            <div className="h-1.5 bg-secondary rounded-full mt-2 overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${Math.min(100, (c.uses / Math.max(1, c.max_uses)) * 100)}%` }} /></div>
          </CardContent></div>
        ))}
      </div>

      {/* v2.12: relatório de uso */}
      <div className="space-y-3">
        <p className="carsai-label">{t('ad.couponReport')}</p>
        {!usage ? <Loading /> : usage.length === 0 ? <Empty icon={TicketPercent} title={t('ad.couponNoUsage')} /> : (
          <div className="carsai-surface overflow-hidden">
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left">
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.date')}</th>
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('ad.couponCode')}</th>
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('r.student')}</th>
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('n.courses')}</th>
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.amount')}</th>
                <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.status')}</th>
              </tr></thead>
              <tbody className="divide-y divide-border/70">
                {usage.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 whitespace-nowrap tnum">{fmtDate(String(p.created_at))}</td>
                    <td className="px-4 py-3 font-mono font-medium">{p.coupon_code}</td>
                    <td className="px-4 py-3">{p.user_name || '—'}</td>
                    <td className="px-4 py-3">{p.course_title || '—'}</td>
                    <td className="px-4 py-3 tnum">{fmtMoney(Number(p.amount || 0), p.currency || 'MZN')}</td>
                    <td className="px-4 py-3"><Badge variant={p.status === 'approved' ? 'default' : 'outline'} className={`rounded-full ${p.status === 'approved' ? 'bg-emerald-600' : ''}`}>{p.status === 'approved' ? t('s.approved') : p.status === 'rejected' ? t('s.rejected') : t('s.pending')}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Certificados (admin) ────────────────────────────────────
// v2.99: linha da lista de elegíveis para certificado (vista certificates_eligible)
type CertEligRow = {
  user_id: string; course_id: string; student_name: string; email: string
  course_title: string; progress: number; completed_at: string
  pay_status: 'paid' | 'pending' | 'unpaid'
}

export function CertificatesAdmin() {
  const { t, lang } = useI18n()
  const { settings } = useApp()
  const [certs, setCerts] = useState<(Certificate & { student_name?: string; course_title?: string })[] | null>(null)
  // v2.99: emissão MANUAL — o Regra: «mostrar estudantes elegíveis com curso
  // concluído, pago ou não, mas deve dar para emitir sem ser pago»
  const [tab, setTab] = useState<'issued' | 'eligible'>('issued')
  const [elig, setElig] = useState<CertEligRow[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  // v2.145 (BE): escolher o MODELO do certificado AQUI (para lá de Configurações)
  const [designBusy, setDesignBusy] = useState(false)
  // v2.148 (BK): prévia «em grande» de cada desenho — mudou das Configurações
  // para esta página de gestão
  const [certPreview, setCertPreview] = useState<CertDesign | null>(null)
  const activeDesign = certDesignOf(String(settings?.certificate_design ?? ''))

  const loadCerts = useCallback(() => {
    api.view<(Certificate & { student_name?: string; course_title?: string })[]>('certificates_admin').then((r) => setCerts(r.data)).catch(() => setCerts([]))
  }, [])
  const loadElig = useCallback(() => {
    api.view<CertEligRow[]>('certificates_eligible').then((r) => setElig(r.data)).catch(() => setElig([]))
  }, [])
  useEffect(() => { loadCerts() }, [loadCerts])
  useEffect(() => { loadElig() }, [loadElig])

  const issue = async (row: CertEligRow) => {
    const key = `${row.user_id}|${row.course_id}`
    setBusy(key)
    try {
      const res = await api.certIssue({ user_id: row.user_id, course_id: row.course_id })
      if (!res.ok) throw new Error(res.error || t('c.error'))
      toast.success(res.already ? t('cert.already') : `${t('cert.issueOk')} · ${res.serial || ''}`)
      loadCerts(); loadElig()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(null) }
  }

  // v2.145 (BE): gravar o modelo escolhido na plataforma (na hora)
  const pickDesign = async (d: CertDesign) => {
    setDesignBusy(true)
    try {
      await api.data({ op: 'upsert', table: 'site_settings', payload: { key: 'certificate_design', value: d } })
      useApp.setState((st) => ({ settings: { ...st.settings, certificate_design: d } }))
      toast.success(`${t('set.cd_' + d)} — ${t('set.inUse')}`)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setDesignBusy(false) }
  }

  // v2.145 (BE): descarregar o PDF do certificado (mesma rota do aluno —
  // attachment HTTPS; o DownloadListener nativo entrega ao DownloadManager)
  const downloadCertPdf = (serial: string) => {
    const url = apiUrl(`/api/certificates/pdf?serial=${encodeURIComponent(serial)}&kind=course&lang=${lang}`)
    window.open(url, '_blank', 'noopener')
  }

  if (!certs || !elig) return <Loading />
  const exportCsv = () => {
    downloadCSV(`carsai-certificados-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(certs as unknown as Record<string, unknown>[], [
      { key: 'student_name', label: t('r.student') }, { key: 'course_title', label: t('n.courses') },
      { key: 'serial', label: t('st.certSerial') }, { key: 'issued_at', label: t('st.issuedAt') },
    ]))
  }
  const PAY_BADGE: Record<string, { label: string; cls: string }> = {
    paid: { label: t('cert.payPaid'), cls: 'bg-emerald-600 text-white border-0' },
    pending: { label: t('cert.payPending'), cls: 'border-amber-500/40 text-amber-700 dark:text-amber-400' },
    unpaid: { label: t('cert.payUnpaid'), cls: 'text-muted-foreground' },
  }
  return (
    <div className="max-w-5xl mx-auto space-y-5 carsai-page-in" data-testid="admin-certificates">
      {/* cabeçalho editorial */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <h1 className="carsai-h2"><span className="marker">{t('n.certificates')}</span> <span className="text-muted-foreground tnum">({tab === 'issued' ? certs.length : elig.length})</span></h1>
        </div>
        {tab === 'issued' && certs.length > 0 && <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv}><Download className="w-4 h-4 mr-1.5" />{t('ad.exportCsv')}</Button>}
      </div>
      {/* v2.145 (BE): MODELO do certificado — escolha directa na página, com miniaturas */}
      <div className="carsai-surface" data-testid="admin-cert-designs"><CardContent className="p-4">
        <p className="carsai-label">{t('set.certDesignTitle')}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{t('set.certDesignHint')}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mt-3">
          {CERT_DESIGNS.map((d) => {
            const active = d === activeDesign
            return (
              <div key={d} className="relative rounded-xl border p-2 text-center transition-all" data-testid={`admin-cert-design-${d}`}
                style={active ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 2px color-mix(in oklab, var(--primary) 30%, transparent)', background: 'color-mix(in oklab, var(--primary) 5%, transparent)' } : undefined}>
                <button type="button" disabled={designBusy} onClick={() => void pickDesign(d)}
                  className="w-full rounded-xl">
                  <div className="flex justify-center"><CertDesignThumb design={d} /></div>
                  <p className={`text-[10px] font-semibold mt-1 ${active ? 'text-primary' : 'text-muted-foreground'}`}>{t(`set.cd_${d}`)}</p>
                  {active && <p className="text-[9px] text-primary font-medium">{t('set.inUse')}</p>}
                </button>
                {/* v2.148 (BK): ver EM TAMANHO REAL antes de escolher (a prévia acompanhou o selector) */}
                <button type="button" aria-label={t('set.preview')} title={t('set.preview')}
                  className="absolute top-1.5 right-1.5 text-muted-foreground hover:text-primary"
                  onClick={() => setCertPreview(d)} data-testid={`admin-cert-design-preview-${d}`}>
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <CertDesignPreviewDialog design={certPreview} open={certPreview === d} onOpenChange={(o) => { if (!o) setCertPreview(null) }} />
              </div>
            )
          })}
        </div>
      </CardContent></div>
      <Tabs value={tab} onValueChange={(v) => setTab(v as 'issued' | 'eligible')}>
        <TabsList className="grid w-full max-w-md grid-cols-2 rounded-full">
          <TabsTrigger value="issued">{t('cert.issuedTab')} ({certs.length})</TabsTrigger>
          <TabsTrigger value="eligible" data-testid="cert-eligible-tab">{t('cert.eligibleTab')} ({elig.length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === 'issued' && (certs.length === 0 ? <Empty icon={Award} title={t('c.noData')} /> : (
        <div className="carsai-surface overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left">
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('r.student')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('n.courses')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('st.certSerial')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('st.issuedAt')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground text-right">{t('c.actions')}</th>
            </tr></thead>
            <tbody className="divide-y divide-border/70">
              {certs.map((c) => (
                <tr key={c.id} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3 font-medium">{c.student_name}</td>
                  <td className="px-4 py-3">{c.course_title}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.serial}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground tnum">{fmtDate(c.issued_at)}</td>
                  <td className="px-4 py-3 text-right">
                    {/* v2.145 (BE): descarregar o PDF do certificado */}
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => downloadCertPdf(c.serial)} data-testid={`cert-pdf-${c.serial}`}>
                      <Download className="w-3.5 h-3.5 mr-1.5" /> PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      ))}
      {tab === 'eligible' && (elig.length === 0 ? <Empty icon={Award} title={t('cert.noEligible')} /> : (
        <div className="carsai-surface overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="cert-eligible-table">
            <thead><tr className="border-b text-left">
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('r.student')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('n.courses')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('st.issuedAt')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.status')}</th>
              <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground text-right">{t('c.actions')}</th>
            </tr></thead>
            <tbody className="divide-y divide-border/70">
              {elig.map((r) => {
                const key = `${r.user_id}|${r.course_id}`
                const pb = PAY_BADGE[r.pay_status] || PAY_BADGE.unpaid
                return (
                  <tr key={key} className="hover:bg-secondary/40 transition-colors">
                    <td className="px-4 py-3 font-medium">{r.student_name}<p className="text-xs font-normal text-muted-foreground" dir="ltr">{r.email}</p></td>
                    <td className="px-4 py-3">{r.course_title}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground tnum">{r.completed_at || '—'}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className={`rounded-full ${pb.cls}`}>{pb.label}</Badge></td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" className="rounded-full" disabled={busy === key} onClick={() => issue(r)} data-testid={`cert-issue-${r.user_id.slice(0, 6)}`}>
                        {busy === key ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Award className="w-3.5 h-3.5 mr-1.5" />}{t('cert.issue')}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Blog admin ──────────────────────────────────────────────
export function PostsAdmin() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [posts, setPosts] = useState<(Post & { author_name?: string; comments_count?: number })[] | null>(null)
  const [dialog, setDialog] = useState<null | Partial<Post>>(null)
  // v2.43: thumbnail + categoria do post
  const [thumb, setThumb] = useState<string | null>(null)

  const load = useCallback(() => {
    api.view<(Post & { author_name?: string; comments_count?: number })[]>('posts_admin').then((r) => setPosts(r.data)).catch(() => setPosts([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!dialog || !dialog.title) return
    try {
      // v2.43: thumbnail (imagem carregada) + categoria do post
      const payload: Record<string, unknown> = {
        title: dialog.title,
        // v2.77: slug editável — usa o campo do formulário; vazio = gerado do título + sufixo (servidor normaliza + unicidade)
        slug: dialog.slug || (dialog.title as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '-' + Math.random().toString(36).slice(2, 5),
        excerpt: dialog.excerpt || '', content: dialog.content || '', status: dialog.status || 'draft',
        category: (dialog as unknown as { category?: string | null }).category || null,
      }
      if (thumb) payload.thumbnail_base64 = thumb
      if (dialog.id) await api.data({ op: 'update', table: 'posts', filters: [{ op: 'eq', col: 'id', val: dialog.id }], payload })
      else await api.data({ op: 'insert', table: 'posts', payload })
      toast.success(t('c.saved')); setDialog(null); setThumb(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (p: Post) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'posts', filters: [{ op: 'eq', col: 'id', val: p.id }] })
    load()
  }

  if (!posts) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5 carsai-page-in" data-testid="admin-posts">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1.5">
          <h1 className="carsai-h2"><span className="marker">{t('n.posts')}</span></h1>
        </div>
        <Button className="rounded-full" onClick={() => setDialog({ status: 'draft' })}><Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}</Button>
      </div>
      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex flex-wrap items-center gap-3">
            {/* v2.43: miniatura do post (se existir) */}
            {(p as unknown as { thumbnail_base64?: string | null }).thumbnail_base64 ? (
              <img src={(p as unknown as { thumbnail_base64?: string | null }).thumbnail_base64 || ''} alt="" className="w-14 h-10 rounded-lg object-cover shrink-0 border" />
            ) : (
              <span className="w-14 h-10 rounded-lg bg-secondary carsai-pattern-bg flex items-center justify-center shrink-0"><FileText className="w-4 h-4 text-muted-foreground" /></span>
            )}
            <div className="flex-1 min-w-48"><p className="font-medium">{p.title}</p>
              <p className="text-xs text-muted-foreground">{(p as unknown as { category?: string | null }).category ? <Badge variant="outline" className="mr-1.5 rounded-full text-[10px] px-1.5 py-0">{(p as unknown as { category?: string | null }).category}</Badge> : null}{p.author_name} · {fmtDate(p.created_at)} · {p.comments_count || 0} {t('bl.comments').toLowerCase()}</p></div>
            <Badge variant={p.status === 'published' ? 'default' : 'outline'} className={`rounded-full ${p.status === 'published' ? 'bg-emerald-600' : ''}`}>{t(p.status === 'published' ? 's.published' : 's.draft')}</Badge>
            <Button size="icon" variant="ghost" className="rounded-full" onClick={() => { setThumb((p as unknown as { thumbnail_base64?: string | null }).thumbnail_base64 || null); setDialog(p) }}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => del(p)}><Trash2 className="w-4 h-4" /></Button>
          </CardContent></div>
        ))}
      </div>
      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{dialog?.id ? t('c.edit') : t('c.create')}</DialogTitle></DialogHeader>
          {dialog && (
            <div className="space-y-4">
              <div><Label>{t('bl.title')} *</Label><Input value={dialog.title || ''} onChange={(e) => setDialog({ ...dialog, title: e.target.value })} className="mt-1.5" /></div>
              {/* v2.77: slug editável — endereço público /b/[slug] (pedido do produto) */}
              <div><Label>{t('sl.label')}</Label>
                <Input value={dialog.slug || ''} onChange={(e) => setDialog({ ...dialog, slug: e.target.value })} className="mt-1.5" placeholder={t('sl.ph')} data-testid="post-slug" />
                <p className="text-xs text-muted-foreground mt-1.5">{t('sl.hint')}{dialog.slug ? ` — /b/${dialog.slug}` : ''}</p></div>
              {/* v2.43: categoria + thumbnail do post */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>{t('bl.category')}</Label>
                  <Input value={(dialog as unknown as { category?: string | null }).category || ''} onChange={(e) => setDialog({ ...dialog, ...({ category: e.target.value } as Partial<Post>) })} className="mt-1.5" placeholder={t('bl.categoryPh')} list="post-categories" />
                  <datalist id="post-categories">
                    {['Notícias', 'Tutoriais', 'Anúncios', 'Eventos', 'Dicas'].map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
                <div><Label>{t('bl.thumbnail')}</Label>
                  <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                    {thumb ? <img src={thumb} alt="" className="w-16 h-10 rounded-lg object-cover border" /> : <span className="w-16 h-10 rounded-lg bg-secondary flex items-center justify-center"><ImagePlus className="w-4 h-4 text-muted-foreground" /></span>}
                    <label className="flex-1">
                      <span className="sr-only">{t('bl.thumbnail')}</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) fileToBase64(f).then((b64) => setThumb(b64)).catch(() => toast.error(t('c.error')))
                      }} />
                      <Button type="button" variant="outline" size="sm" className="w-full" onClick={(e) => (e.currentTarget.previousElementSibling as HTMLInputElement | null)?.click?.()}>
                        <Upload className="w-4 h-4 mr-1.5" /> {t('c.upload')}
                      </Button>
                    </label>
                    {thumb && <Button type="button" size="icon" variant="ghost" className="text-destructive" onClick={() => setThumb(null)}><Trash2 className="w-4 h-4" /></Button>}
                  </div>
                </div>
              </div>
              <div><Label>{t('in.shortDesc')}</Label><Input value={dialog.excerpt || ''} onChange={(e) => setDialog({ ...dialog, excerpt: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('ct.message')}</Label><div className="mt-1.5"><RichEditor value={dialog.content || ''} onChange={(v) => setDialog({ ...dialog, content: v })} variant="full" /></div></div>
              <div className="flex items-center gap-3">
                <Label>{t('c.status')}</Label>
                <Select value={dialog.status || 'draft'} onValueChange={(v) => setDialog({ ...dialog, status: v as Post['status'] })}>
                  <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="draft">{t('s.draft')}</SelectItem><SelectItem value="published">{t('s.published')}</SelectItem></SelectContent>
                </Select>
              </div>
              <Button className="w-full" onClick={save}>{t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Comentários ─────────────────────────────────────────────
export function CommentsAdmin() {
  const { t } = useI18n()
  const [comments, setComments] = useState<(Comment & { user_name?: string; post_title?: string })[] | null>(null)
  const load = useCallback(() => {
    api.view<(Comment & { user_name?: string; post_title?: string })[]>('comments_admin').then((r) => setComments(r.data)).catch(() => setComments([]))
  }, [])
  useEffect(() => { load() }, [load])
  const del = async (c: Comment) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'comments', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }
  if (!comments) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-comments">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.posts')}</p>
        <h1 className="carsai-h2">{t('n.comments')} <span className="text-muted-foreground tnum">({comments.length})</span></h1>
      </div>
      {comments.length === 0 ? <Empty title={t('c.noData')} /> : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 flex items-start gap-3">
              <div className="flex-1">
                <p className="text-sm"><span className="font-medium">{c.user_name}</span> <span className="text-muted-foreground">· {c.post_title} · {fmtDate(c.created_at)}</span></p>
                <p className="text-sm text-muted-foreground mt-1">{c.body}</p>
              </div>
              <Button size="icon" variant="ghost" className="rounded-full text-destructive shrink-0" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </CardContent></div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── v2.51 — T-2: moderação do Q&A (admin) ───────────────────
// O admin vê TODAS as dúvidas da plataforma, oculta/restaura e apaga
// (individual ou em massa). Dúvidas ocultas desaparecem da aula e do
// gestor do formador (lesson_qa_list filtra hidden server-side).
interface QAModRow {
  id: string; question: string; answer: string | null; hidden: boolean
  // v2.90: moderação IA
  mod_source: string | null; mod_reason: string | null
  created_at: string; answered_at: string | null
  lesson_title: string; course_title: string
  user_id: string; user_name: string; user_email: string
  answered_by_name: string | null
}
export function QAModerationPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<QAModRow[] | null>(null)
  const [stats, setStats] = useState<{ total: number; hidden: number; ai_flagged?: number; user_reported?: number } | null>(null)
  const [status, setStatus] = useState<string>('all')
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const load = useCallback(() => {
    // v2.91: status='all' — a vista devolve TUDO (visíveis + ocultas); antes
    // só vinham as visíveis e os separadores «Sinalizadas pela IA»/«Ocultas»
    // mostravam a contagem mas a LISTA vazia (bug da v2.51/2.90)
    // v2.98: FIX duplo-embrulho — «api.view» já devolve o CORPO { data: [...],
    // stats: {...} }; a v2.91 lia «r.data.data» (= undefined) e a página ficava
    // A CARREGAR para sempre. Ler o corpo com defesa (aceita as duas formas).
    api.view<{ data: QAModRow[]; stats: { total: number; hidden: number; ai_flagged?: number; user_reported?: number } }>('qa_moderation', { status: 'all' })
      .then((res) => {
        const body = res as unknown as { data?: QAModRow[] | { data?: QAModRow[] }; stats?: { total: number; hidden: number; ai_flagged?: number; user_reported?: number } }
        const d = body?.data
        const rows = Array.isArray(d) ? d : Array.isArray((d as { data?: QAModRow[] } | undefined)?.data) ? (d as { data: QAModRow[] }).data : []
        setRows(rows)
        setStats(body?.stats ?? (d as { stats?: typeof body.stats } | undefined)?.stats ?? null)
      })
      .catch(() => { setRows([]); setStats(null) })
  }, [])
  useEffect(() => { load() }, [load])
  const setHidden = async (row: QAModRow, hidden: boolean) => {
    await api.data({ op: 'update', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: { hidden } })
    toast.success(hidden ? t('qaMod.hiddenToast') : t('qaMod.shownToast'))
    load()
  }
  const del = async (row: QAModRow) => {
    if (!(await askConfirm({ message: t('qaMod.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: row.id }] })
    toast.success(t('qaMod.deletedToast'))
    load()
  }
  const delSelected = async () => {
    if (!selected.size) return
    if (!(await askConfirm({ message: t('qaMod.confirmBulk').replace('{n}', String(selected.size)) }))) return
    await api.data({ op: 'delete', table: 'lesson_qa', filters: [{ op: 'in', col: 'id', val: [...selected] }] })
    toast.success(t('qaMod.deletedToast'))
    setSelected(new Set())
    load()
  }
  const toggleSel = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id); else next.add(id)
    setSelected(next)
  }
  if (!rows) return <Loading />
  const tabs = [
    { key: 'all', label: t('qaMod.all') },
    { key: 'unanswered', label: t('qaMod.unanswered') },
    { key: 'answered', label: t('qaMod.answered') },
    { key: 'ai', label: `${t('qaMod.aiFilter')} (${stats?.ai_flagged ?? 0})` },
    { key: 'user', label: `${t('qaMod.userFilter')} (${stats?.user_reported ?? 0})` },
    { key: 'hidden', label: `${t('qaMod.hidden')} (${stats?.hidden ?? 0})` },
  ]
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-qa-moderation">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.lessons')}</p>
          <h1 className="carsai-h2">{t('qaMod.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('qaMod.desc')}</p>
        </div>
        {selected.size > 0 && (
          <Button variant="destructive" size="sm" className="rounded-full" onClick={delSelected} data-testid="qa-bulk-delete">
            <Trash2 className="w-4 h-4 mr-1" /> {t('qaMod.deleteSelected')} ({selected.size})
          </Button>
        )}
      </div>
      {/* pílulas de filtro */}
      <div className="flex flex-wrap gap-1.5">
        {tabs.map((tb) => (
          <button key={tb.key} type="button" onClick={() => setStatus(tb.key)}
            className={`rounded-full px-3.5 py-1 text-[11px] font-semibold border transition-all ${status === tb.key ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
            {tb.label}
          </button>
        ))}
      </div>
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('qaMod.searchPh')} className="pl-9 rounded-xl" />
      </div>
      {rows.length === 0 ? <Empty title={t('qaMod.noData')} /> : (
        <div className="space-y-3">
          {rows.filter((r) => status === 'all' || (status === 'ai' ? (r.hidden && r.mod_source === 'ai') : (status === 'user' ? (r.hidden && r.mod_source === 'user_report') : (status === 'hidden' ? r.hidden : (status === 'unanswered' ? !r.answer && !r.hidden : !!r.answer && !r.hidden))))).map((row) => (
            <div key={row.id} className={`carsai-surface carsai-surface-hover ${row.hidden ? 'opacity-60' : ''}`}>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start gap-3">
                  <Checkbox checked={selected.has(row.id)} onCheckedChange={() => toggleSel(row.id)} className="mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium break-words">{row.question}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {row.user_name} · {row.course_title} › {row.lesson_title} · {fmtDateTime(row.created_at)}
                    </p>
                    {row.answer && (
                      <p className="text-xs mt-2 rounded-xl bg-secondary/60 p-2">
                        <span className="font-medium">{row.answered_by_name || '—'}:</span> {row.answer}
                      </p>
                    )}
                    {row.hidden && row.mod_source === 'ai' && (
                      <Badge className="mt-2 mr-1 rounded-full bg-amber-500/15 text-amber-700 border-amber-500/30" variant="outline" data-testid="qa-ai-flag">
                        <Bot className="w-3 h-3 mr-1" /> {t('qaMod.aiFlag')}
                      </Badge>
                    )}
                    {/* v2.91: denunciada por um utilizador */}
                    {row.hidden && row.mod_source === 'user_report' && (
                      <Badge className="mt-2 mr-1 rounded-full bg-rose-500/15 text-rose-700 border-rose-500/30" variant="outline" data-testid="qa-user-flag">
                        <Flag className="w-3 h-3 mr-1" /> {t('qaMod.userFlag')}
                      </Badge>
                    )}
                    {row.hidden && <Badge className="mt-2 rounded-full bg-rose-600/15 text-rose-700 border-rose-600/30" variant="outline">{t('qaMod.hidden')}</Badge>}
                    {row.hidden && row.mod_reason && <p className="text-[11px] text-muted-foreground mt-1 break-words" data-testid="qa-ai-reason">{row.mod_reason}</p>}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-1 shrink-0">
                    <Button size="icon" variant="ghost" className="rounded-full" title={row.hidden ? t('qaMod.show') : t('qaMod.hide')} onClick={() => setHidden(row, !row.hidden)}>
                      {row.hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </Button>
                    <Button size="icon" variant="ghost" className="rounded-full text-destructive" title={t('qaMod.delete')} onClick={() => del(row)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── v2.38: lista de utilizadores com checkboxes (destinatários personalizados) ───
// Pedido: "a seleção personalizada deve ser de lista com radio ou check para
// seleção de destinatários" — substitui a textarea de e-mails manuais.
export function UserPickList({ users, selected, onChange, heightClass = 'h-56' }: {
  users: Profile[]
  selected: Set<string>
  onChange: (next: Set<string>) => void
  heightClass?: string
}) {
  const { t } = useI18n()
  const [q, setQ] = useState('')
  const filtered = users.filter((u) => !q
    || (u.full_name || '').toLowerCase().includes(q.toLowerCase())
    || (u.email || '').toLowerCase().includes(q.toLowerCase()))
  const allPicked = filtered.length > 0 && filtered.every((u) => selected.has(u.id))
  const toggle = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id); else next.add(id)
    onChange(next)
  }
  const toggleAll = () => {
    const next = new Set(selected)
    for (const u of filtered) { if (allPicked) next.delete(u.id); else next.add(u.id) }
    onChange(next)
  }
  return (
    <div className="carsai-surface overflow-hidden" data-testid="user-pick-list">
      <div className="flex items-center gap-2 p-2 border-b bg-secondary/40">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} className="h-8 pl-8 text-sm rounded-full" placeholder={t('col.searchPh')} />
        </div>
        <Button type="button" size="sm" variant="outline" onClick={toggleAll} className="h-8 shrink-0 rounded-full">
          {allPicked ? t('col.none') : t('col.all')}
        </Button>
      </div>
      <div className={`overflow-y-auto divide-y divide-border/70 ${heightClass}`}>
        {filtered.map((u) => (
          <label key={u.id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-secondary/60 cursor-pointer text-sm">
            <Checkbox checked={selected.has(u.id)} onCheckedChange={() => toggle(u.id)} className="shrink-0" />
            <span className="truncate flex-1">{u.full_name || u.email}</span>
            <span className="text-[11px] text-muted-foreground truncate max-w-44 hidden sm:block" dir="ltr">{u.email}</span>
            <Badge variant="outline" className="rounded-full text-[9px] shrink-0">{t(`r.${u.role === 'instructor' ? 'instructor' : u.role || 'student'}`)}</Badge>
          </label>
        ))}
        {filtered.length === 0 && <p className="text-xs text-muted-foreground p-4 text-center">{t('col.noUsers')}</p>}
      </div>
      <div className="border-t px-3 py-1.5 text-xs text-muted-foreground tnum" data-testid="user-pick-count">
        {String(t('col.selected')).replace('{n}', String(selected.size))}
      </div>
    </div>
  )
}

// ─── v2.19: Notificações (admin) — Recebidas | Enviadas | Enviar (e-mail + push) ──
// v2.103 (regra: «faça varredura sempre completa»): qualquer tipo sem tradução
// mostra «Mensagem»-estilo (capitalizado) em vez da chave crua nf.type.x
const nfBadge = (t: (k: string, f?: string) => string, ty: string) =>
  t(`nf.type.${ty}`, ty.charAt(0).toUpperCase() + ty.slice(1))

export function NotificationsAdmin() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [tab, setTab] = useState('inbox')
  const [form, setForm] = useState({ title: '', message: '', link: '', type: 'info', target: 'all', role: 'student', userId: '', send_email: true, send_push: false })
  const [users, setUsers] = useState<Profile[]>([])
  // v2.38: destinatários personalizados (lista com checkboxes)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [sent, setSent] = useState<(Record<string, unknown>)[] | null>(null)
  // v2.58: ler (detalhes) de uma notificação enviada — a lista só mostra um resumo
  const [detailN, setDetailN] = useState<Record<string, unknown> | null>(null)
  const [busy, setBusy] = useState(false)
  const [cfg, setCfg] = useState<{ smtp: boolean; pushKey: boolean; emailEnabled: boolean }>({ smtp: false, pushKey: false, emailEnabled: true })

  useEffect(() => {
    api.view<Profile[]>('users_admin').then((r) => setUsers(r.data || [])).catch(() => {})
    api.view<(Record<string, unknown>)[]>('notifications_admin_sent').then((r) => setSent(r.data || [])).catch(() => setSent([]))
    // pistas de configuração (SMTP / FCM)
    api.settings().then((r) => {
      const s = (r.settings || {}) as Record<string, unknown>
      setCfg({
        smtp: Boolean(s.smtp_host || s.smtp_user),
        pushKey: Boolean(s.push_fcm_key || s.fcm_service_account || s.push_vapid_public),
        emailEnabled: s.notifications_email_enabled !== 'false',
      })
    }).catch(() => {})
  }, [])

  const loadSent = () => {
    api.view<(Record<string, unknown>)[]>('notifications_admin_sent').then((r) => setSent(r.data || [])).catch(() => {})
  }
  // v2.51 — Lote T-4: correr o cron dos lembretes manualmente (teste do produto)
  const runReminders = async () => {
    setBusy(true)
    try {
      const r = await fetch('/api/cron/calendar-reminders', { method: 'POST' })
      const j = await r.json() as { error?: string; recipients?: number; created?: number; pushed?: number }
      if (j.error) throw new Error(j.error)
      toast.success(t('ad.cronRemindersOk').replace('{r}', String(j.recipients ?? 0)).replace('{c}', String(j.created ?? 0)).replace('{p}', String(j.pushed ?? 0)))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }


  const send = async () => {
    if (!form.title) return toast.error(t('c.error'))
    if (form.target === 'custom' && selected.size === 0) return toast.error(t('nf.pickRecipients'))
    setBusy(true)
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send', title: form.title, message: form.message, link: form.link, type: form.type,
          target: form.target, role: form.role, user_id: form.userId,
          user_ids: form.target === 'custom' ? [...selected] : undefined,
          send_email: form.send_email, send_push: form.send_push,
        }),
      })
      const j = await res.json() as { error?: string; in_app?: number; emails?: { sent: number; failed: number }; push?: { sent: number; failed: number; status: string }; email_status?: string }
      if (!res.ok) throw new Error(j.error || t('c.error'))
      toast.success(`${t('nf.received')}: ${j.in_app ?? 0} · ${t('em.title')}: ${j.emails?.sent ?? 0}${j.emails?.failed ? ` (-${j.emails.failed})` : ''} · Push: ${j.push?.sent ?? 0}${j.push && j.push.status === 'fcm_not_configured' ? ` (${t('nf.pushPending')})` : ''}`)
      setForm({ ...form, title: '', message: '', link: '' })
      loadSent()
      setTab('sent')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  const channel = (n: Record<string, unknown>) => (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <Mail className={`w-3.5 h-3.5 ${n.emailed_at ? 'text-emerald-600' : 'text-muted-foreground/40'}`} aria-label="email" />
      <Smartphone className={`w-3.5 h-3.5 ${n.pushed_at ? 'text-emerald-600' : 'text-muted-foreground/40'}`} aria-label="push" />
    </span>
  )

  return (
    <div className="max-w-3xl mx-auto space-y-5 carsai-page-in" data-testid="admin-notifications">
      <div className="space-y-1.5">
        <h1 className="carsai-h2"><span className="marker">{t('n.notifications')}</span></h1>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid w-full grid-cols-3 rounded-full">
          <TabsTrigger value="inbox">{t('nf.received')}</TabsTrigger>
          <TabsTrigger value="sent">{t('nf.sent')}</TabsTrigger>
          <TabsTrigger value="compose">{t('nf.compose')}</TabsTrigger>
        </TabsList>

        {/* Recebidas */}
        <TabsContent value="inbox" className="mt-4">
          <NotificationsPage testid="admin-notifications-inbox" showTitle={false} />
        </TabsContent>

        {/* Enviadas (auditoria) */}
        <TabsContent value="sent" className="mt-4">
          {!sent ? <Loading /> : sent.length === 0 ? <Empty icon={Bell} title={t('nf.emptySent')} /> : (
            <div className="space-y-2">
              {sent.map((n) => (
                <div key={String(n.id)} className="carsai-surface carsai-card-lift cursor-pointer" onClick={() => setDetailN(n)} data-testid="notif-sent-row"><CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <Badge variant="outline" className="rounded-full shrink-0">{nfBadge(t, String(n.type || 'info'))}</Badge>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium truncate">{String(n.title)}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t('nf.to')}: {n.user_id ? `${String(n.recipient_name)}${n.recipient_email ? ` (${String(n.recipient_email)})` : ''}` : t('ad.sendToAll')}
                    </p>
                  </div>
                  {channel(n)}
                  <span className="text-xs text-muted-foreground">{String(n.creator_name)}</span>
                  <span className="text-xs text-muted-foreground tnum">{fmtDate(String(n.created_at))}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/50 shrink-0" />
                </CardContent></div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Enviar */}
        <TabsContent value="compose" className="mt-4">
          <div className="carsai-surface"><CardContent className="p-6 space-y-4">
            <div><Label>{t('ad.notifTitle')} *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5" data-testid="notif-title" maxLength={160} /></div>
            <div><Label>{t('ad.notifMsg')}</Label>
              <Textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" data-testid="notif-message" maxLength={2000} /></div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>{t('nf.link')}</Label>
                <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="mt-1.5" placeholder="student/dashboard" data-testid="notif-link" /></div>
              <div><Label>{t('nf.type')}</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">{t('nf.type.info')}</SelectItem>
                    <SelectItem value="success">{t('nf.type.success')}</SelectItem>
                    <SelectItem value="warning">{t('nf.type.warning')}</SelectItem>
                  </SelectContent>
                </Select></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>{t('nf.target')}</Label>
                <Select value={form.target} onValueChange={(v) => setForm({ ...form, target: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('ad.sendToAll')}</SelectItem>
                    <SelectItem value="role">{t('nf.byRole')}</SelectItem>
                    <SelectItem value="user">{t('ad.sendToUser')}</SelectItem>
                    {/* v2.38: lista personalizada com checkboxes */}
                    <SelectItem value="custom">{t('nf.customList')}</SelectItem>
                  </SelectContent>
                </Select></div>
              {form.target === 'role' && (
                <div><Label>{t('c.role')}</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">{t('r.student')}</SelectItem>
                      <SelectItem value="instructor">{t('r.instructor')}</SelectItem>
                      <SelectItem value="admin">{t('r.admin')}</SelectItem>
                    </SelectContent>
                  </Select></div>
              )}
              {form.target === 'user' && (
                <div><Label>{t('ad.user')}</Label>
                  <Select value={form.userId} onValueChange={(v) => setForm({ ...form, userId: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder={t('ad.user')} /></SelectTrigger>
                    <SelectContent className="max-h-64">
                      {users.filter((u) => u.id !== profile?.id).map((u) => <SelectItem key={u.id} value={u.id}>{u.full_name} ({u.email})</SelectItem>)}
                    </SelectContent>
                  </Select></div>
              )}
            </div>
            {/* v2.38: destinatários personalizados — lista com checkboxes */}
            {form.target === 'custom' && (
              <UserPickList users={users} selected={selected} onChange={setSelected} />
            )}
            <div className="rounded-xl border p-4 space-y-3">
              <label className="flex items-start gap-3 text-sm cursor-pointer" data-testid="notif-email-switch">
                <Switch checked={form.send_email} onCheckedChange={(v) => setForm({ ...form, send_email: v })} className="mt-0.5" />
                <span>
                  <span className="font-medium flex items-center gap-1.5"><Mail className="w-4 h-4" /> {t('nf.sendEmail')}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    {!cfg.smtp ? t('nf.emailHintNoSmtp') : !cfg.emailEnabled ? t('nf.emailHintDisabled') : t('nf.emailHintOk')}
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm cursor-pointer" data-testid="notif-push-switch">
                <Switch checked={form.send_push} onCheckedChange={(v) => setForm({ ...form, send_push: v })} className="mt-0.5" />
                <span>
                  <span className="font-medium flex items-center gap-1.5"><Smartphone className="w-4 h-4" /> {t('nf.sendPush')}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5">
                    {!cfg.pushKey ? t('nf.pushHint') : t('nf.pushHintOk')}
                  </span>
                </span>
              </label>
            </div>
            <Button variant="outline" onClick={() => void runReminders()} disabled={busy} data-testid="notif-run-reminders" className="w-full rounded-full">
              <Bell className="w-4 h-4 mr-1.5" /> {t('ad.cronReminders')}
            </Button>
            <Button className="w-full rounded-full" onClick={send} disabled={busy} data-testid="notif-send">
              {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />} {t('c.send')}
            </Button>
          </CardContent></div>
        </TabsContent>
      </Tabs>

      {/* v2.58: detalhes da notificação enviada (ler a mensagem completa) */}
      <Dialog open={!!detailN} onOpenChange={(v) => !v && setDetailN(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader className="border-b pb-3">
            <DialogTitle className="font-display flex items-center gap-2 pr-6">
              {detailN && <Badge variant="outline" className="rounded-full shrink-0">{nfBadge(t, String(detailN.type || 'info'))}</Badge>}
              <span className="truncate">{detailN ? String(detailN.title) : ''}</span>
            </DialogTitle>
          </DialogHeader>
          {detailN && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">{t('nf.detMessage')}</p>
                <p className="text-sm whitespace-pre-wrap rounded-xl bg-secondary/60 p-3">{String(detailN.message || t('nf.noMessage'))}</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1">{t('nf.to')}</p>
                  <p className="truncate">{detailN.user_id ? `${String(detailN.recipient_name)}${detailN.recipient_email ? ` (${String(detailN.recipient_email)})` : ''}` : t('ad.sendToAll')}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1">{t('nf.detSentBy')}</p>
                  <p className="truncate">{String(detailN.creator_name || '—')}</p>
                </div>
                {detailN.link ? (
                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-muted-foreground mb-1">{t('nf.link')}</p>
                    <p className="truncate font-mono text-xs">{String(detailN.link)}</p>
                  </div>
                ) : null}
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1.5">{t('nf.detChannels')}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="gap-1.5"><Bell className="w-3.5 h-3.5 text-emerald-600" /> {t('nf.detApp')}</Badge>
                  <Badge variant="outline" className="gap-1.5">
                    <Mail className={`w-3.5 h-3.5 ${detailN.emailed_at ? 'text-emerald-600' : 'text-muted-foreground/40'}`} />
                    {t('c.email')} {detailN.emailed_at ? `· ${fmtDateTime(String(detailN.emailed_at))}` : `· ${t('nf.detNotSent')}`}
                  </Badge>
                  <Badge variant="outline" className="gap-1.5">
                    <Smartphone className={`w-3.5 h-3.5 ${detailN.pushed_at ? 'text-emerald-600' : 'text-muted-foreground/40'}`} />
                    Push {detailN.pushed_at ? `· ${fmtDateTime(String(detailN.pushed_at))}` : `· ${t('nf.detNotSent')}`}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">{t('nf.detSentAt')}: {fmtDateTime(String(detailN.created_at))}</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.19: Mensagens (admin) — moderação e auditoria de conversas ──
export function MessagesAdmin() {
  const { t } = useI18n()
  const [convs, setConvs] = useState<(Record<string, unknown>)[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<(Record<string, unknown>)[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  const load = useCallback(() => {
    api.view<(Record<string, unknown>)[]>('conversations_admin').then((r) => setConvs(r.data || [])).catch(() => setConvs([]))
  }, [])
  useEffect(() => { load() }, [load])

  const openConv = useCallback((id: string) => {
    setSel(id)
    api.view<(Record<string, unknown>)[]>('messages_full', { conversation_id: id }).then((r) => setMsgs(r.data || [])).catch(() => setMsgs([]))
  }, [])
  useEffect(() => {
    if (!sel) return
    const iv = setInterval(() => openConv(sel), 5000)
    return () => clearInterval(iv)
  }, [sel, openConv])
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs])

  const deleteMsg = async (id: string) => {
    try {
      await api.data({ op: 'delete', table: 'messages', filters: [{ op: 'eq', col: 'id', val: id }] })
      toast.success(t('c.deleted'))
      if (sel) openConv(sel)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const deleteConv = async (id: string) => {
    try {
      await api.data({ op: 'delete', table: 'conversations', filters: [{ op: 'eq', col: 'id', val: id }] })
      toast.success(t('c.deleted'))
      setSel(null); setMsgs([])
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="max-w-5xl mx-auto carsai-page-in" data-testid="admin-messages">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.notifications')}</p>
          <h1 className="carsai-h2">{t('chat.moderation')}</h1>
        </div>
        <Badge variant="outline" className="rounded-full">{t('chat.readOnly')}</Badge>
      </div>
      <div className="carsai-surface overflow-hidden grid md:grid-cols-3" style={{ height: 'calc(100vh - 16rem)', minHeight: 420 }}>
        <div className="border-r overflow-y-auto max-md:hidden md:max-h-none max-h-48">
          {!convs ? <Loading /> : convs.length === 0 ? <p className="text-xs text-muted-foreground p-4 text-center">{t('c.noData')}</p> : convs.map((c) => (
            <button key={String(c.id)} onClick={() => openConv(String(c.id))}
              className={`w-full text-left px-4 py-3 border-b hover:bg-secondary/60 ${sel === c.id ? 'bg-primary/10' : ''}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium truncate">{String(c.p1_name)} ↔ {String(c.p2_name)}</p>
                <Badge variant="outline" className="rounded-full shrink-0 tnum">{String(c.msg_count)}</Badge>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{String(c.last_message || '—')}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 tnum">{fmtDate(String(c.last_at || c.updated_at))}</p>
            </button>
          ))}
        </div>
        <div className="md:col-span-2 flex flex-col">
          {sel ? (
            <>
              <div className="border-b px-4 py-2.5 flex items-center justify-between gap-2">
                <p className="text-sm font-medium truncate">
                  {(() => { const c = (convs || []).find((x) => String(x.id) === sel); return c ? `${String(c.p1_name)} (${t(`r.${String(c.p1_role)}`)}) ↔ ${String(c.p2_name)} (${t(`r.${String(c.p2_role)}`)})` : '' })()}
                </p>
                <Button variant="ghost" size="icon" className="rounded-full text-destructive" onClick={() => deleteConv(sel)} aria-label={t('chat.deleteConv')} data-testid="admin-conv-delete">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-secondary/30">
                {msgs.map((m) => (
                  <div key={String(m.id)} className="group flex items-start gap-2">
                    <UserAvatar src={(m.sender_avatar as string) || undefined} name={String(m.sender_name || 'U')} className="w-7 h-7 text-xs" frame={(m.sender_frame as AvatarFrame) || null} />
                    <div className="max-w-[70%] rounded-2xl px-4 py-2.5 text-sm bg-secondary">
                      <p className="text-[10px] font-semibold opacity-60 mb-0.5">{String(m.sender_name)} · {fmtDate(String(m.created_at))}</p>
                      {String(m.body)}
                    </div>
                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 text-destructive w-7 h-7 shrink-0 rounded-full"
                      onClick={() => deleteMsg(String(m.id))} aria-label={t('chat.deleteMsg')} data-testid="admin-msg-delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
                {msgs.length === 0 && <p className="text-xs text-muted-foreground text-center py-8">{t('c.noData')}</p>}
              </div>
            </>
          ) : <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm px-6 text-center">{t('chat.moderationHint')}</div>}
        </div>
      </div>
    </div>
  )
}

// ─── Tickets (admin) ─────────────────────────────────────────
export function TicketsAdmin() {
  const { t } = useI18n()
  const [tickets, setTickets] = useState<(Ticket & { user_name?: string })[] | null>(null)
  const [detail, setDetail] = useState<(Ticket & { replies?: (Record<string, unknown>)[]; user_name?: string }) | null>(null)
  const [reply, setReply] = useState('')

  const load = useCallback(() => {
    api.view<(Ticket & { user_name?: string })[]>('tickets_full').then((r) => setTickets(r.data)).catch(() => setTickets([]))
  }, [])
  useEffect(() => { load() }, [load])

  const openTicket = async (id: string) => {
    const r = await api.view<Ticket & { replies?: Record<string, unknown>[] }>('ticket_detail', { id })
    setDetail(r.data)
  }

  const sendReply = async () => {
    if (!detail || !reply.trim()) return
    try {
      await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: detail.id, body: reply, is_admin: true, user_id: detail.user_id } })
      // corrigir: user_id deve ser o admin
      setReply('')
      openTicket(detail.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const closeTicket = async (tk: Ticket) => {
    await api.data({ op: 'update', table: 'tickets', filters: [{ op: 'eq', col: 'id', val: tk.id }], payload: { status: 'closed' } })
    toast.success(t('c.saved')); setDetail(null); load()
  }

  if (!tickets) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-tickets">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.tickets')}</p>
        <h1 className="carsai-h2">{t('n.tickets')} <span className="text-muted-foreground tnum">({tickets.filter((x) => x.status !== 'closed').length} {t('s.open').toLowerCase()})</span></h1>
      </div>
      <div className="space-y-3">
        {tickets.map((tk) => (
          <div key={tk.id} className="carsai-surface carsai-card-lift cursor-pointer" onClick={() => openTicket(tk.id)}>
            <CardContent className="p-4 flex flex-wrap items-center gap-3">
              <span className="seal-outline w-10 h-10 shrink-0 text-primary" aria-hidden><LifeBuoy className="w-4.5 h-4.5" /></span>
              <div className="flex-1 min-w-48"><p className="font-medium text-sm">{tk.subject}</p>
                <p className="text-xs text-muted-foreground">{tk.user_name} · {tk.category} · {fmtDate(tk.created_at)}</p></div>
              <Badge variant="outline" className={`rounded-full ${tk.priority === 'high' ? 'text-destructive border-rose-300' : ''}`}>{t(`st.${tk.priority}`)}</Badge>
              <Badge variant={tk.status === 'open' ? 'secondary' : tk.status === 'answered' ? 'default' : 'outline'} className={`rounded-full ${tk.status === 'answered' ? 'bg-emerald-600' : ''}`}>{t(`s.${tk.status}`)}</Badge>
            </CardContent>
          </div>
        ))}
      </div>
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{detail?.subject}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {(detail?.replies || []).map((r, i) => (
              <div key={i} className={`rounded-xl px-4 py-3 text-sm ${r.is_admin ? 'bg-primary/10' : 'bg-secondary'}`}>
                <p className="text-xs font-semibold mb-1">{r.is_admin ? 'Suporte' : String(detail?.user_name || '')} · {fmtDate(String(r.created_at))}</p>
                {String(r.body)}
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('st.reply')} data-testid="ticket-reply-input" className="rounded-xl" />
              <Button onClick={sendReply} className="rounded-full"><Send className="w-4 h-4" /></Button>
            </div>
            <Button variant="outline" className="w-full rounded-full" onClick={() => detail && closeTicket(detail)}>{t('s.closed')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Logs ────────────────────────────────────────────────────
export function LogsAdmin() {
  const { t } = useI18n()
  const [logs, setLogs] = useState<ActivityLog[] | null>(null)
  const [visible, setVisible] = useState(50) // v2.10: paginação incremental
  // v2.26: limpar logs (acção dedicada no servidor — não precisa do RPC exec_sql)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearBefore, setClearBefore] = useState('')
  const [busy, setBusy] = useState(false)
  // v2.145 (BC): pesquisa livre + filtro por grupo de acção — a auditoria agora
  // é COMPLETA (todos os CRUDs) e precisa de ferramentas para a percorrer
  const [q, setQ] = useState('')
  const [fam, setFam] = useState('') // família: courses., payments., … ('' = tudo)

  const load = useCallback(() => {
    api.view<ActivityLog[]>('logs_admin').then((r) => setLogs(r.data)).catch(() => setLogs([]))
  }, [])
  useEffect(() => { load() }, [load])

  // v2.145 (BC): famílias de acção presentes nos registos (ex.: courses, payments…)
  const families = useMemo(() => {
    const set = new Set<string>()
    for (const l of logs || []) {
      const dot = l.action.indexOf('.')
      set.add(dot > 0 ? l.action.slice(0, dot) : l.action)
    }
    return [...set].sort()
  }, [logs])

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (logs || []).filter((l) => {
      if (fam && !l.action.startsWith(`${fam}.`)) return false
      if (!term) return true
      return `${l.action} ${l.user_name || ''} ${l.details || ''}`.toLowerCase().includes(term)
    })
  }, [logs, q, fam])

  const exportCsv = () => {
    downloadCSV(`carsai-actividade-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(filtered as unknown as Record<string, unknown>[], [
      { key: 'created_at', label: t('c.date') }, { key: 'user_name', label: t('ad.user') },
      { key: 'action', label: t('ad.action') }, { key: 'details', label: t('ad.details') },
    ]))
  }

  const clearLogs = async () => {
    setBusy(true)
    try {
      const r = await api.adminDb<{ deleted: number }>('clear_logs', { table: 'activity_logs', before: clearBefore || undefined })
      toast.success(String(t('ad.logsCleared')).replace('{n}', String(r.data?.deleted ?? 0)))
      setClearOpen(false); setClearBefore('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!logs) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-logs">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.settings')}</p>
          <h1 className="carsai-h2">{t('ad.logs')} <span className="text-base font-normal text-muted-foreground tnum">({logs.length})</span></h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv} disabled={filtered.length === 0} data-testid="logs-export">
            <Download className="w-4 h-4 mr-1.5" /> {t('ad.exportCsv')}
          </Button>
          <Button variant="outline" className="rounded-full text-destructive border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/30" onClick={() => setClearOpen(true)} data-testid="logs-clear">
            <Trash2 className="w-4 h-4 mr-1.5" /> {t('ad.clearLogs')}
          </Button>
        </div>
      </div>
      {/* v2.145 (BC): pesquisa + famílias de acção (pílulas) */}
      <div className="space-y-2">
        <Input value={q} onChange={(e) => { setQ(e.target.value); setVisible(50) }}
          placeholder={t('ad.logsSearch')} className="max-w-md rounded-xl" data-testid="logs-search" />
        {families.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => { setFam(''); setVisible(50) }}
              className={`px-3 py-1 rounded-full text-xs border transition-colors ${fam === '' ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
              {t('c.all')}
            </button>
            {families.map((f) => (
              <button key={f} onClick={() => { setFam(f); setVisible(50) }}
                className={`px-3 py-1 rounded-full text-xs border font-mono transition-colors ${fam === f ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:bg-secondary'}`}>
                {f}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="carsai-surface overflow-hidden"><CardContent className="p-0 max-h-[70vh] overflow-y-auto">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card"><tr className="border-b text-left">
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.date')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('ad.user')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('ad.action')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('ad.details')}</th>
          </tr></thead>
          <tbody className="divide-y divide-border/70">
            {filtered.slice(0, visible).map((l) => (
              <tr key={l.id} className="hover:bg-secondary/40 transition-colors">
                <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap tnum">{fmtDateTime(l.created_at)}</td>
                <td className="px-4 py-2.5">{l.user_name || '—'}</td>
                <td className="px-4 py-2.5"><Badge variant="outline" className="rounded-full font-mono text-[10px]">{l.action}</Badge></td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">{l.details}</td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">{t('c.noData')}</td></tr>}
          </tbody>
        </table>
        </div>
      </CardContent></div>
      {visible < filtered.length && (
        <div className="text-center">
          <Button variant="outline" className="rounded-full" onClick={() => setVisible((v) => v + 50)}>{t('co.loadMore')} ({filtered.length - visible})</Button>
        </div>
      )}

      {/* v2.26: diálogo de limpeza — tudo ou só o que é anterior a uma data */}
      <Dialog open={clearOpen} onOpenChange={setClearOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{t('ad.clearLogsTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t('ad.clearLogsDesc')}</p>
            <div>
              <Label>{t('ad.clearBefore')}</Label>
              <Input type="date" value={clearBefore} onChange={(e) => setClearBefore(e.target.value)} className="mt-1.5" data-testid="logs-clear-before" />
              <p className="text-[11px] text-muted-foreground mt-1">{t('ad.clearBeforeHint')}</p>
            </div>
            <div className="flex justify-end gap-2 flex-wrap">
              <Button variant="outline" onClick={() => setClearOpen(false)}>{t('c.cancel')}</Button>
              <Button variant="destructive" onClick={() => void clearLogs()} disabled={busy} data-testid="logs-clear-confirm">
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1.5" />} {t('ad.clearLogs')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.35: Relatórios de erro do cliente (monitorização) ────
interface ErrorReportRow {
  id: string
  user_id?: string | null
  path?: string | null
  message: string
  stack?: string | null
  user_agent?: string | null
  status: string
  created_at: string
}

export function ErrorsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<ErrorReportRow[] | null>(null)
  const [filter, setFilter] = useState<'all' | 'new' | 'fixed'>('all')
  const [visible, setVisible] = useState(30)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.data<ErrorReportRow[]>({ op: 'select', table: 'error_reports', order: { col: 'created_at', ascending: false }, limit: 300 })
      .then((r) => setRows(r.data || []))
      .catch(() => setRows([]))
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (id: string, status: 'reviewing' | 'fixed') => {
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'error_reports', filters: [{ op: 'eq', col: 'id', val: id }], payload: { status } })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const removeOne = async (id: string) => {
    setBusy(true)
    try {
      await api.data({ op: 'delete', table: 'error_reports', filters: [{ op: 'eq', col: 'id', val: id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!rows) return <Loading />
  const filtered = rows.filter((r) => filter === 'all' || (filter === 'new' ? r.status !== 'fixed' : r.status === 'fixed'))
  const nNew = rows.filter((r) => r.status !== 'fixed').length

  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-errors">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.settings')}</p>
          <h1 className="carsai-h2">{t('er.title')}</h1>
          <p className="text-xs text-muted-foreground">{t('er.hint')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`rounded-full ${nNew > 0 ? 'bg-rose-600 text-white border-0' : ''}`}>{nNew} {t('er.pending')}</Badge>
          <div className="flex rounded-full border overflow-hidden">
            {(['all', 'new', 'fixed'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>
                {t(`er.f_${f}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="carsai-surface overflow-hidden"><CardContent className="p-0 max-h-[70vh] overflow-y-auto">
        <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card"><tr className="border-b text-left">
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.date')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('er.path')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('er.message')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.status')}</th>
            <th className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('c.actions')}</th>
          </tr></thead>
          <tbody className="divide-y divide-border/70">
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">{t('er.empty')}</td></tr>
            ) : filtered.slice(0, visible).map((r) => (
              <tr key={r.id} className="hover:bg-secondary/40 transition-colors align-top">
                <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap tnum">{fmtDateTime(r.created_at)}</td>
                <td className="px-4 py-2.5 text-xs font-mono max-w-40 truncate" title={r.path || ''}>{r.path || '—'}</td>
                <td className="px-4 py-2.5">
                  <button className="text-left text-xs line-clamp-2 hover:underline" onClick={() => setExpanded(expanded === r.id ? null : r.id)} title={t('er.toggleStack')}>
                    {r.message}
                  </button>
                  {expanded === r.id && (
                    <pre className="mt-2 max-w-md max-h-48 overflow-auto rounded-xl bg-muted/60 p-2 text-[10px] leading-snug whitespace-pre-wrap break-all" dir="ltr">{r.stack || t('er.noStack')}</pre>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <Badge variant={r.status === 'fixed' ? 'secondary' : 'outline'} className={`rounded-full ${r.status === 'fixed' ? '' : 'text-amber-600 border-amber-500/40'}`}>
                    {t(`er.st_${r.status || 'new'}`)}
                  </Badge>
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1">
                    {r.status !== 'fixed' && (
                      <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-emerald-600" disabled={busy} onClick={() => void setStatus(r.id, 'fixed')} aria-label={t('er.markFixed')} title={t('er.markFixed')}>
                        <CheckCircle2 className="w-4 h-4" />
                      </Button>
                    )}
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-destructive" disabled={busy} onClick={() => void removeOne(r.id)} aria-label={t('c.delete')} title={t('c.delete')}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </CardContent></div>
      {visible < filtered.length && (
        <div className="text-center">
          <Button variant="outline" className="rounded-full" onClick={() => setVisible((v) => v + 30)}>{t('co.loadMore')} ({filtered.length - visible})</Button>
        </div>
      )}
    </div>
  )
}

// ─── v2.10: Painel de conversas do CarsaiBot ────────────────
interface ChatLogRow {
  id: string; question: string; reply: string | null; provider: string | null
  page_route: string | null; created_at: string
  user_name: string | null; user_email: string | null
}
interface ChatAdminData {
  total: number; today: number; last7: number; unanswered: number
  conversations: ChatLogRow[]
}

export function ChatbotAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<ChatAdminData | null>(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<ChatLogRow | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.view<ChatAdminData>('chat_admin').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  if (!data) return <Loading />
  const filtered = data.conversations.filter((c) =>
    !q.trim() || `${c.question} ${c.reply || ''} ${c.user_name || ''} ${c.user_email || ''}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="max-w-5xl mx-auto space-y-5 carsai-page-in" data-testid="admin-chatbot">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.settings')}</p>
          <h1 className="carsai-h2">{t('ad.cbTitle')}</h1>
          <p className="text-sm text-muted-foreground">{t('ad.cbSub')}</p>
        </div>
        {/* v2.26: limpar conversas do chatbot (acção dedicada no servidor) */}
        <Button
          variant="outline"
          className="rounded-full text-destructive border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          disabled={busy}
          data-testid="chatbot-clear"
          onClick={async () => {
            if (!(await askConfirm({ message: t('ad.clearChatConfirm') }))) return
            setBusy(true)
            try {
              const r = await api.adminDb<{ deleted: number }>('clear_logs', { table: 'chat_logs' })
              toast.success(String(t('ad.logsCleared')).replace('{n}', String(r.data?.deleted ?? 0)))
              api.view<ChatAdminData>('chat_admin').then((rr) => setData(rr.data)).catch(() => setData(null))
            } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
          }}
        >
          {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1.5" />} {t('ad.clearChat')}
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Bot} label={t('ad.cbTotal')} value={data.total} tone="primary" />
        <StatCard icon={MessageSquare} label={t('ad.cbToday')} value={data.today} tone="amber" />
        <StatCard icon={MessageCircle} label={t('ad.cbWeek')} value={data.last7} tone="violet" />
        <StatCard icon={Eye} label={t('ad.cbUnanswered')} value={data.unanswered} tone="red" />
      </div>

      <div className="flex items-center gap-2">
        <Search className="w-4 h-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('ad.cbSearch')} className="max-w-sm rounded-xl" data-testid="chatbot-search" />
      </div>

      <div className="carsai-surface overflow-hidden divide-y divide-border/70">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-muted-foreground">{t('c.noData')}</p>
        ) : filtered.map((c) => (
          <button key={c.id} className="w-full text-left p-4 hover:bg-secondary/40 transition-colors" onClick={() => setOpen(c)} data-testid="chatbot-row">
            <div className="flex items-center gap-3">
              <div className="seal-outline w-9 h-9 text-primary shrink-0"><Bot className="w-4 h-4" /></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{c.question}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {c.user_name || t('ad.cbGuest')} · {c.provider || '—'}{c.page_route ? ` · /${c.page_route}` : ''}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-muted-foreground tnum">{fmtDateTime(c.created_at)}</p>
                {!c.reply || !String(c.reply).trim() ? <Badge variant="destructive" className="rounded-full text-[10px] mt-1">{t('ad.cbNoReply')}</Badge> : null}
              </div>
            </div>
          </button>
        ))}
      </div>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-2xl rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display flex items-center gap-2"><Bot className="w-5 h-5 text-primary" /> {t('ad.cbConversation')}</DialogTitle></DialogHeader>
          {open && (
            <div className="space-y-4 text-sm">
              <p className="text-xs text-muted-foreground">{open.user_name || t('ad.cbGuest')} {open.user_email ? `(${open.user_email})` : ''} · {fmtDateTime(open.created_at)} · {open.provider || '—'}{open.page_route ? ` · /${open.page_route}` : ''}</p>
              <div>
                <p className="carsai-label mb-1">{t('ad.cbQuestion')}</p>
                <p className="rounded-xl bg-secondary/60 p-3 whitespace-pre-wrap">{open.question}</p>
              </div>
              <div>
                <p className="carsai-label mb-1">{t('ad.cbReply')}</p>
                <div className="rounded-xl border p-3 whitespace-pre-wrap"><RichContent html={open.reply || ''} /></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Configurações ───────────────────────────────────────────
// ─── v2.166 (EJ): MULTI-PROVEDORES do chatbot — lista na BD (site_settings.
// chatbot_providers), um PROVITÁRIO (chatbot_active_provider) e fallback: os
// outros activos com chave preenchida entram pela ordem da lista. Cada provedor
// traz endpoint/modelo por omissão do tipo (editáveis) e um teste próprio.
interface ProvLite { id: string; kind: string; label: string; base_url?: string; api_key?: string; model?: string; enabled?: boolean }
interface ProvTestState { busy?: boolean; ok?: boolean; ms?: number; error?: string; detail?: string }

function ChatbotProvidersEditor({ form, upd }: { form: Record<string, unknown>; upd: (k: string, v: unknown) => void }) {
  const { t } = useI18n()
  const provs = (Array.isArray(form.chatbot_providers) ? form.chatbot_providers : []) as ProvLite[]
  const activeId = String(form.chatbot_active_provider || '')
  const [newKind, setNewKind] = useState('zai')
  const [tests, setTests] = useState<Record<string, ProvTestState>>({})

  const setProvs = (next: ProvLite[]) => upd('chatbot_providers', next)

  const add = () => {
    const info = providerKindInfo(newKind)
    const id = `${newKind}-${Date.now().toString(36)}`
    setProvs([...provs, { id, kind: newKind, label: info.label, base_url: info.baseUrl, api_key: '', model: info.model, enabled: true }])
    // 1.º provedor entra automaticamente como prioritário
    if (!activeId) upd('chatbot_active_provider', id)
  }
  const updEntry = (id: string, patch: Partial<ProvLite>) => setProvs(provs.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const move = (id: string, dir: -1 | 1) => {
    const idx = provs.findIndex((p) => p.id === id)
    const to = idx + dir
    if (idx < 0 || to < 0 || to >= provs.length) return
    const next = [...provs]
    const [it] = next.splice(idx, 1)
    next.splice(to, 0, it)
    setProvs(next)
  }
  const remove = (id: string) => {
    setProvs(provs.filter((p) => p.id !== id))
    if (activeId === id) upd('chatbot_active_provider', '')
  }
  // teste por linha — mesmo erro real que o chat veria (chave/endpoint/modelo)
  const testRow = async (id: string) => {
    setTests((s) => ({ ...s, [id]: { busy: true } }))
    try {
      const r = await api.chatTest(id)
      const a = r.attempts?.[0]
      setTests((s) => ({ ...s, [id]: a ? { ok: a.ok, ms: a.ms, error: a.error, detail: a.detail } : { error: 'sem tentativa' } }))
    } catch (e) {
      setTests((s) => ({ ...s, [id]: { error: e instanceof Error ? e.message.slice(0, 140) : 'erro' } }))
    }
  }

  return (
    <div className="space-y-3" data-testid="chatbot-providers">
      <p className="text-xs text-muted-foreground leading-snug">{t('ad.provFallbackHint')}</p>
      {!provs.length && (
        <div className="rounded-xl border border-dashed px-4 py-5 text-center text-xs text-muted-foreground" data-testid="chatbot-prov-empty">
          {t('ad.provEmpty')}
        </div>
      )}
      {provs.map((p, idx) => {
        const info = providerKindInfo(p.kind)
        const st = tests[p.id] || {}
        return (
          <div key={p.id} className={`rounded-xl border px-4 py-3 space-y-2.5 ${p.id === activeId ? 'border-primary/60 bg-primary/5' : ''}`} data-testid={`chatbot-prov-${p.id}`}>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="min-w-0 flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold truncate max-w-full">{p.label || info.label}</span>
                {p.id === activeId ? <span className="rounded-full bg-primary/15 text-primary text-[10px] font-semibold px-2 py-0.5 shrink-0" data-testid="chatbot-prov-priority-badge">{t('ad.provPriorityBadge')}</span> : null}
              </div>
              <label className="flex items-center gap-1.5 text-xs cursor-pointer shrink-0">
                <Switch checked={p.enabled !== false} onCheckedChange={(v) => updEntry(p.id, { enabled: v })} />
                {t('ad.provEnabled')}
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>{t('ad.provName')}</Label><Input value={String(p.label || '')} onChange={(e) => updEntry(p.id, { label: e.target.value })} className="mt-1" /></div>
              <div><Label>{t('ad.baseUrl')}</Label><Input value={String(p.base_url || '')} onChange={(e) => updEntry(p.id, { base_url: e.target.value })} className="mt-1" placeholder={info.baseUrl || 'https://meu-endpoint.com/v1'} dir="ltr" /></div>
              <div><Label>{t('ad.apiKey')}</Label><Input type="password" value={String(p.api_key || '')} onChange={(e) => updEntry(p.id, { api_key: e.target.value })} className="mt-1" placeholder="sk-… / AIza…" dir="ltr" /></div>
              <div><Label>{t('ad.model')}</Label><Input value={String(p.model || '')} onChange={(e) => updEntry(p.id, { model: e.target.value })} className="mt-1" placeholder={info.model} dir="ltr" /></div>
            </div>
            {/* acções EMPILHADAS (regra: botões nunca em linha) */}
            <div className="space-y-1.5">
              <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => testRow(p.id)} disabled={st.busy} data-testid={`chatbot-prov-test-${p.id}`}>
                {st.busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <PlugZap className="w-4 h-4 mr-1.5" />}
                {st.busy ? t('ad.provTesting') : t('ad.provTest')}
              </Button>
              {p.id !== activeId && (
                <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => upd('chatbot_active_provider', p.id)} data-testid={`chatbot-prov-priority-${p.id}`}>
                  {t('ad.provPriority')}
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => move(p.id, -1)} disabled={idx === 0}>{t('ad.provUp')}</Button>
              <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => move(p.id, 1)} disabled={idx === provs.length - 1}>{t('ad.provDown')}</Button>
              <Button type="button" variant="ghost" size="sm" className="w-full text-destructive hover:text-destructive hover:bg-rose-500/10" onClick={() => remove(p.id)} data-testid={`chatbot-prov-remove-${p.id}`}>{t('ad.provRemove')}</Button>
            </div>
            {st.ok != null && (
              <p className={`text-xs ${st.ok ? 'text-emerald-600' : 'text-destructive'}`} data-testid="chatbot-prov-test-result">
                {st.ok ? <Check className="w-3.5 h-3.5 inline text-emerald-600" /> : <X className="w-3.5 h-3.5 inline text-destructive" />} {st.ms}ms{st.error ? ` · ${st.error}` : ''}{st.ok && st.detail ? ` · ${st.detail}` : ''}
              </p>
            )}
          </div>
        )
      })}
      <div className="rounded-xl border px-4 py-3 space-y-2">
        <Label>{t('ad.provAddKind')}</Label>
        <Select value={newKind} onValueChange={setNewKind}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            {PROVIDER_KINDS.map((k) => <SelectItem key={k.kind} value={k.kind}>{k.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button type="button" size="sm" className="w-full" onClick={add} data-testid="chatbot-prov-add">{t('ad.provAdd')}</Button>
      </div>
    </div>
  )
}

export function SettingsAdmin() {
  const { t } = useI18n()
  const { settings, loadSettings } = useApp()
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState(false)
  const [logo, setLogo] = useState<string | null>(null)
  // v2.15: diagnóstico do chatbot (cadeia de provedores)
  const [ctBusy, setCtBusy] = useState(false)
  const [ctResult, setCtResult] = useState<import('@/lib/client').ChatTestResult | null>(null)
  // v2.148 (BK): os desenhos de certificado/crachá SAÍRAM das configurações —
  // vivem nas páginas de gestão (Certificados e Utilizadores); a prévia
  // «em grande» acompanhou-os (estados locais de cada página)

  const runChatTest = async () => {
    setCtBusy(true)
    try { setCtResult(await api.chatTest()) } catch { setCtResult(null) } finally { setCtBusy(false) }
  }

  useEffect(() => { setForm({ ...settings }) }, [settings])
  useEffect(() => { setLogo((form.logo_base64 as string) || null) }, [form.logo_base64])

  const save = async () => {
    setBusy(true)
    try {
      await api.saveSettings(form)
      await loadSettings()
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const upd = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))
  // v2.135: listas de monetização avançada (integrações nomeadas + pontos específicos)
  const adsIntegrations = (Array.isArray(form.ads_integrations) ? form.ads_integrations : []) as { id: string; name?: string; enabled?: boolean; code?: string }[]
  const adsSlots = (Array.isArray(form.ads_slots) ? form.ads_slots : []) as { id: string; placement?: string; kind?: string; enabled?: boolean; code?: string }[]
  // v2.135: pontos da página onde <ExternalAdSlot placement="…"/> está montado
  const EXTERNAL_PLACEMENTS = ['home_top', 'home_bottom', 'courses_top', 'course_top', 'lesson_bottom', 'forum_top'] as const
  // v2.85: URL do endpoint de interacções do Discord (mostrado na secção do bot)
  // v2.160 (DU): siteOrigin — na app a origem é localhost; o endpoint mostrado
  // tem de ser o de produção (é esse que o bot consome)
  const siteUrl = siteOrigin()
  // v2.35: push Web (VAPID) — gerar par de chaves sem terminal
  const [pushBusy, setPushBusy] = useState(false)
  const [pushStatus, setPushStatus] = useState('')
  const generateVapid = async () => {
    setPushBusy(true); setPushStatus('')
    try {
      const r = await api.push('generate_vapid')
      if (r.public_key) {
        setForm((f) => ({ ...f, push_vapid_public: r.public_key }))
        setPushStatus(t('set.pushGenerated'))
        toast.success(t('set.pushGenerated'))
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setPushBusy(false) }
  }
  const methods = (form.payment_methods as { name: string; details: string; icon?: string; currency?: string }[]) || []
  // v2.111: datetime-local precisa de valor LOCAL (AAAA-MM-DDTHH:MM)
  const toLocalInput = (v: unknown) => {
    if (!v) return ''
    const d = new Date(String(v))
    if (Number.isNaN(d.getTime())) return ''
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10 carsai-page-in" data-testid="admin-settings">
      {/* cabeçalho editorial */}
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.settings')}</p>
        <h1 className="carsai-h2">{t('ad.generalSettings')}</h1>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap h-auto rounded-full p-1">
          <TabsTrigger value="general">{t('n.overview')}</TabsTrigger>
          <TabsTrigger value="payments">{t('ad.paymentMethods')}</TabsTrigger>
          <TabsTrigger value="email"><Mail className="w-3.5 h-3.5 mr-1" />{t('em.title')}</TabsTrigger>
          <TabsTrigger value="chatbot"><Bot className="w-3.5 h-3.5 mr-1" />{t('ad.chatbot')}</TabsTrigger>
          <TabsTrigger value="discord">{t('dis.title')}</TabsTrigger>
          {/* v2.96: Firebase ganhou ABA PRÓPRIA — estava escondido no fundo da aba Discord e o requisito não o encontrava */}
          <TabsTrigger value="firebase"><Flame className="w-3.5 h-3.5 mr-1" />{t('ad.tabFirebase')}</TabsTrigger>
          {/* v2.134: Monetização — redes externas de anúncios (site + app) */}
          <TabsTrigger value="monetize" data-testid="tab-monetize"><CircleDollarSign className="w-3.5 h-3.5 mr-1" />{t('ad.tabMonetize')}</TabsTrigger>
          <TabsTrigger value="security"><ShieldCheck className="w-3.5 h-3.5 mr-1" />{t('mfa.tab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <div className="carsai-surface"><CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              {logo ? <img src={logo} alt="logo" className="w-14 h-14 rounded-xl object-cover" />
                : <div className="w-14 h-14 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-xl">C</div>}
              <label className="flex items-center gap-2 border rounded-full px-4 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
                <Upload className="w-4 h-4" /> Logo
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) upd('logo_base64', await fileToBase64(f, 300)) }} />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>{t('ad.siteName')}</Label><Input value={String(form.site_name || '')} onChange={(e) => upd('site_name', e.target.value)} className="mt-1.5" /></div>
              <div><Label>{t('ad.tagline')}</Label><Input value={String(form.site_tagline || '')} onChange={(e) => upd('site_tagline', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div><Label>{t('ad.siteDescription')}</Label><Textarea rows={2} value={String(form.site_description || '')} onChange={(e) => upd('site_description', e.target.value)} /></div>
            {/* v2.156 (CJ): aviso global — mensagem em todas as páginas com prazo opcional */}
            <div className="rounded-xl border bg-secondary/30 p-3 space-y-3" data-testid="banner-editor">
              <div><Label>{t('ad.bannerMsg')}</Label>
                <Input value={String(form.site_banner_msg || '')} onChange={(e) => upd('site_banner_msg', e.target.value)} className="mt-1.5" placeholder={t('ad.bannerMsgPh')} data-testid="banner-msg" />
              </div>
              <div className="sm:max-w-56"><Label>{t('ad.bannerUntil')}</Label>
                <Input type="date" value={String(form.site_banner_until || '').slice(0, 10)} onChange={(e) => upd('site_banner_until', e.target.value)} className="mt-1.5" data-testid="banner-until" />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>{t('c.email')}</Label><Input value={String(form.contact_email || '')} onChange={(e) => upd('contact_email', e.target.value)} className="mt-1.5" /></div>
              <div><Label>{t('c.phone')}</Label><Input value={String(form.contact_phone || '')} onChange={(e) => upd('contact_phone', e.target.value)} className="mt-1.5" /></div>
              <div><Label>{t('n.address')}</Label><Input value={String(form.address || '')} onChange={(e) => upd('address', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>Facebook</Label><Input value={String(form.facebook || '')} onChange={(e) => upd('facebook', e.target.value)} className="mt-1.5" placeholder="https://facebook.com/…" /></div>
              <div><Label>Instagram</Label><Input value={String(form.instagram || '')} onChange={(e) => upd('instagram', e.target.value)} className="mt-1.5" placeholder="https://instagram.com/…" /></div>
              <div><Label>YouTube</Label><Input value={String(form.youtube || '')} onChange={(e) => upd('youtube', e.target.value)} className="mt-1.5" placeholder="https://youtube.com/@…" /></div>
              <div><Label>GitHub</Label><Input value={String(form.github || '')} onChange={(e) => upd('github', e.target.value)} className="mt-1.5" placeholder="https://github.com/…" /></div>
              <div><Label>LinkedIn</Label><Input value={String(form.linkedin || '')} onChange={(e) => upd('linkedin', e.target.value)} className="mt-1.5" placeholder="https://linkedin.com/…" /></div>
              <div><Label>X (Twitter)</Label><Input value={String(form.twitter || '')} onChange={(e) => upd('twitter', e.target.value)} className="mt-1.5" placeholder="https://x.com/…" /></div>
              <div><Label>TikTok</Label><Input value={String(form.tiktok || '')} onChange={(e) => upd('tiktok', e.target.value)} className="mt-1.5" placeholder="https://tiktok.com/@…" /></div>
              <div><Label>WhatsApp</Label><Input value={String(form.whatsapp || '')} onChange={(e) => upd('whatsapp', e.target.value)} className="mt-1.5" placeholder="+258 84 … ou https://wa.me/…" /></div>
              <div><Label>Telegram</Label><Input value={String(form.telegram || '')} onChange={(e) => upd('telegram', e.target.value)} className="mt-1.5" placeholder="https://t.me/…" /></div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>{t('ad.donationGoal')}</Label><Input type="number" min="0" value={String(form.donation_goal ?? 0)} onChange={(e) => upd('donation_goal', Number(e.target.value) || 0)} className="mt-1.5" /></div>
              <div className="sm:col-span-2"><Label>{t('ad.donationInfo')}</Label><Input value={String(form.donation_info || '')} onChange={(e) => upd('donation_info', e.target.value)} className="mt-1.5" placeholder={t('ad.donationInfoPh')} /></div>
            </div>
            <div><Label>{t('n.terms')}</Label><div className="mt-1.5"><RichEditor value={String(form.terms_content || '')} onChange={(v) => upd('terms_content', v)} minHeight={120} variant="full" /></div></div>
            <div><Label>{t('n.privacy')}</Label><div className="mt-1.5"><RichEditor value={String(form.privacy_content || '')} onChange={(v) => upd('privacy_content', v)} minHeight={120} variant="full" /></div></div>
            {/* v2.44: scripts de terceiros — Google Analytics/Tag, Firebase, etc. sem editar HTML */}
            <div className="rounded-xl border border-dashed p-4 space-y-3 bg-secondary/20">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-sm">{t('ad.analyticsT')}</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.analyticsDesc')}</p>
              <Textarea rows={6} className="font-mono text-xs" data-testid="custom-head-html" value={String(form.custom_head_html || '')} onChange={(e) => upd('custom_head_html', e.target.value)} placeholder={t('ad.analyticsPh')} />
              <p className="text-[11px] text-amber-600 dark:text-amber-400 leading-relaxed">{t('ad.analyticsHint')}</p>
            </div>
            {/* v2.111: MODO MANUTENÇÃO — página com duração configurável (regra) */}
            <div className="rounded-xl border border-dashed p-4 space-y-3 bg-secondary/20" data-testid="maintenance-settings">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm">{t('set.maint')}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t('set.maintDesc')}</p>
                  </div>
                </div>
                <Switch checked={form.maintenance_mode === true} onCheckedChange={(v) => upd('maintenance_mode', v)} data-testid="maintenance-switch" />
              </div>
              {form.maintenance_mode === true && (
                <>
                  <div>
                    <Label className="text-xs">{t('set.maintQuick')}</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {[30, 60, 120, 240, 480, 1440].map((min) => (
                        <Button key={min} type="button" size="sm" variant="outline"
                          onClick={() => upd('maintenance_until', new Date(Date.now() + min * 60000).toISOString())}
                          data-testid={`maintenance-quick-${min}`}>
                          {min < 60 ? `${min} min` : `${min / 60} h`}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">{t('set.maintUntil')}</Label>
                    <Input type="datetime-local" className="mt-1.5" data-testid="maintenance-until"
                      value={toLocalInput(form.maintenance_until)}
                      onChange={(e) => upd('maintenance_until', e.target.value ? new Date(e.target.value).toISOString() : '')} />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {String(form.maintenance_until || '')
                        ? (new Date(String(form.maintenance_until)).getTime() > Date.now()
                          ? t('set.maintEndsAt').replace('{time}', fmtDateTime(form.maintenance_until as string))
                          : t('set.maintExpired'))
                        : t('set.maintNoEnd')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs">{t('set.maintMsg')}</Label>
                    <Textarea rows={2} className="mt-1.5" value={String(form.maintenance_message || '')}
                      onChange={(e) => upd('maintenance_message', e.target.value)} placeholder={t('set.maintMsgPh')} />
                  </div>
                  <Button type="button" size="sm" variant="outline" className="w-full"
                    onClick={() => { upd('maintenance_mode', false); upd('maintenance_until', '') }}
                    data-testid="maintenance-end">{t('set.maintEndNow')}</Button>
                </>
              )}
            </div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></div>
        </TabsContent>

        <TabsContent value="email" className="mt-4">
          <div className="carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4" data-testid="smtp-settings">
            <p className="text-sm text-muted-foreground">{t('em.smtpNote')}</p>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>{t('em.smtpHost')}</Label><Input value={String(form.smtp_host || '')} onChange={(e) => upd('smtp_host', e.target.value)} className="mt-1.5" placeholder="smtp.gmail.com" /></div>
              <div><Label>{t('em.smtpPort')}</Label><Input type="number" value={String(form.smtp_port || '')} onChange={(e) => upd('smtp_port', Number(e.target.value) || '')} className="mt-1.5" placeholder="587" /></div>
              <div className="flex items-end pb-1.5">
                <label className="flex items-center gap-2 text-sm"><Switch checked={form.smtp_secure === true} onCheckedChange={(v) => upd('smtp_secure', v)} /> {t('em.smtpSecure')} (465)</label>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>{t('em.smtpUser')}</Label><Input type="email" value={String(form.smtp_user || '')} onChange={(e) => upd('smtp_user', e.target.value)} className="mt-1.5" placeholder="utilizador@gmail.com" /></div>
              <div><Label>{t('em.smtpPass')}</Label><Input type="password" value={String(form.smtp_password || '')} onChange={(e) => upd('smtp_password', e.target.value)} className="mt-1.5" placeholder="••••••••" /></div>
              <div><Label>{t('em.smtpFromName')}</Label><Input value={String(form.smtp_from_name || '')} onChange={(e) => upd('smtp_from_name', e.target.value)} className="mt-1.5" placeholder="Carsai LMS" /></div>
              <div><Label>{t('em.smtpFromEmail')}</Label><Input type="email" value={String(form.smtp_from_email || '')} onChange={(e) => upd('smtp_from_email', e.target.value)} className="mt-1.5" placeholder="carsaimozambique@gmail.com" /></div>
            </div>
            <div><Label>{t('em.supportEmail')}</Label><Input type="email" value={String(form.support_email || '')} onChange={(e) => upd('support_email', e.target.value)} className="mt-1.5" placeholder="carimosaidempinda@gmail.com" /></div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
            <SmtpTestBox />
          </CardContent></div>

          {/* v2.135: e-mails de INATIVIDADE — cron diário (03:20 UTC); v2.167: cadência 7-em-7-dias */}
          <div className="mt-4 carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4" data-testid="inactivity-settings">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold text-sm flex items-center gap-2"><Hourglass className="w-4 h-4 text-primary shrink-0" /> {t('set.inactT')}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{t('set.inactDesc')}</p>
              </div>
              <Switch checked={form.inactivity_enabled === true} onCheckedChange={(v) => upd('inactivity_enabled', v)} data-testid="inactivity-enabled" />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed" data-testid="inactivity-weekly">{t('set.inactWeekly')}</p>
            <p className="text-[11px] text-muted-foreground">{t('set.inactRun')}</p>
          </CardContent></div>

        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <div className="carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4">
            {/* v2.18: métodos automáticos — Stripe / PayPal / M-Pesa / e-Mola */}
            <div className="rounded-xl border p-4 space-y-3" data-testid="auto-payments">
              <p className="text-sm font-semibold">{t('pay.autoAdminTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('pay.autoAdminHint')}</p>

              {(['stripe', 'paypal', 'mpesa', 'emola'] as const).map((p) => (
                <div key={p} className="rounded-lg border p-3 space-y-2.5">
                  <label className="flex items-center justify-between gap-3 text-sm font-medium">
                    <span>{p === 'stripe' ? 'Stripe' : p === 'paypal' ? 'PayPal' : p === 'mpesa' ? 'M-Pesa (Vodacom)' : 'e-Mola (Movam)'}</span>
                    <Switch checked={form[`pm_${p}_enabled`] === true} onCheckedChange={(v) => upd(`pm_${p}_enabled`, v)} data-testid={`pm-${p}-enabled`} />
                  </label>
                  {p === 'stripe' && (
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div><Label>{t('pay.secretKey')}</Label><Input type="password" value={String(form.pm_stripe_secret_key || '')} onChange={(e) => upd('pm_stripe_secret_key', e.target.value)} className="mt-1" placeholder="sk_live_… / sk_test_…" /></div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div><Label>{t('pay.currency')}</Label><Input value={String(form.pm_stripe_currency || 'USD')} onChange={(e) => upd('pm_stripe_currency', e.target.value.toUpperCase())} className="mt-1" placeholder="USD" /></div>
                        <div><Label>Modo</Label><Select value={String(form.pm_stripe_mode || 'live')} onValueChange={(v) => upd('pm_stripe_mode', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="live">live</SelectItem><SelectItem value="test">test</SelectItem></SelectContent></Select></div>
                      </div>
                    </div>
                  )}
                  {p === 'paypal' && (
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <div><Label>Client ID</Label><Input value={String(form.pm_paypal_client_id || '')} onChange={(e) => upd('pm_paypal_client_id', e.target.value)} className="mt-1" /></div>
                      <div><Label>Secret</Label><Input type="password" value={String(form.pm_paypal_secret || '')} onChange={(e) => upd('pm_paypal_secret', e.target.value)} className="mt-1" /></div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div><Label>{t('pay.currency')}</Label><Input value={String(form.pm_paypal_currency || 'USD')} onChange={(e) => upd('pm_paypal_currency', e.target.value.toUpperCase())} className="mt-1" /></div>
                        <div><Label>Modo</Label><Select value={String(form.pm_paypal_mode || 'sandbox')} onValueChange={(v) => upd('pm_paypal_mode', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sandbox">sandbox</SelectItem><SelectItem value="live">live</SelectItem></SelectContent></Select></div>
                      </div>
                    </div>
                  )}
                  {p === 'mpesa' && (
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div><Label>API Key</Label><Input type="password" value={String(form.pm_mpesa_api_key || '')} onChange={(e) => upd('pm_mpesa_api_key', e.target.value)} className="mt-1" /></div>
                      <div><Label>Public Key</Label><Input type="password" value={String(form.pm_mpesa_public_key || '')} onChange={(e) => upd('pm_mpesa_public_key', e.target.value)} className="mt-1" /></div>
                      <div><Label>Service Provider Code</Label><Input value={String(form.pm_mpesa_spcode || '')} onChange={(e) => upd('pm_mpesa_spcode', e.target.value)} className="mt-1" placeholder="171717" /></div>
                      <div><Label>Ambiente</Label><Select value={String(form.pm_mpesa_env || 'live')} onValueChange={(v) => upd('pm_mpesa_env', v)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="live">live</SelectItem><SelectItem value="sandbox">sandbox</SelectItem></SelectContent></Select></div>
                    </div>
                  )}
                  {p === 'emola' && (
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      <div><Label>Base URL</Label><Input value={String(form.pm_emola_base_url || '')} onChange={(e) => upd('pm_emola_base_url', e.target.value)} className="mt-1" placeholder="https://api.movam.co.mz/emola/api/v1" /></div>
                      <div><Label>API Key</Label><Input type="password" value={String(form.pm_emola_api_key || '')} onChange={(e) => upd('pm_emola_api_key', e.target.value)} className="mt-1" /></div>
                      <div><Label>Wallet da loja</Label><Input value={String(form.pm_emola_wallet || '')} onChange={(e) => upd('pm_emola_wallet', e.target.value)} className="mt-1" placeholder="258…" /></div>
                    </div>
                  )}
                </div>
              ))}

              {/* links de apoio (doações) */}
              <div className="rounded-lg border p-3 space-y-2.5">
                <p className="text-sm font-medium">{t('pay.supportLinksTitle')}</p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div><Label>Buy Me a Coffee</Label><Input value={String(form.pm_buymeacoffee_url || '')} onChange={(e) => upd('pm_buymeacoffee_url', e.target.value)} className="mt-1" placeholder="https://buymeacoffee.com/carsaimz" /></div>
                  <div><Label>Ko-fi</Label><Input value={String(form.pm_kofi_url || '')} onChange={(e) => upd('pm_kofi_url', e.target.value)} className="mt-1" placeholder="https://ko-fi.com/carsaimz" /></div>
                  <div><Label>GitHub Sponsors</Label><Input value={String(form.pm_github_sponsors_url || '')} onChange={(e) => upd('pm_github_sponsors_url', e.target.value)} className="mt-1" placeholder="https://github.com/sponsors/carsaimz" /></div>
                  <div><Label>Patreon</Label><Input value={String(form.pm_patreon_url || '')} onChange={(e) => upd('pm_patreon_url', e.target.value)} className="mt-1" placeholder="https://patreon.com/…" /></div>
                </div>
              </div>

              <div className="rounded-lg bg-secondary/50 px-3 py-2 text-xs font-mono break-all">Webhook: {t('pay.webhookHint')} /api/payments/webhook/&lt;provider&gt;</div>
            </div>

            <div className="border-t pt-4" />
            <p className="text-sm font-semibold">{t('pay.manualTitle')} ({t('pay.manualHint')})</p>
            {methods.map((m, i) => (
              <div key={i} className="grid sm:grid-cols-[auto_1fr_1fr_7rem_auto] gap-2 items-center">
                <Select value={m.icon || 'Smartphone'} onValueChange={(v) => { const arr = [...methods]; arr[i] = { ...m, icon: v }; upd('payment_methods', arr) }}>
                  <SelectTrigger className="w-16"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Smartphone"><Smartphone className="w-4 h-4" /></SelectItem>
                    <SelectItem value="Globe"><Globe className="w-4 h-4" /></SelectItem>
                    <SelectItem value="Landmark"><Landmark className="w-4 h-4" /></SelectItem>
                    <SelectItem value="Wallet"><Wallet className="w-4 h-4" /></SelectItem>
                  </SelectContent>
                </Select>
                <Input value={m.name} onChange={(e) => { const arr = [...methods]; arr[i] = { ...m, name: e.target.value }; upd('payment_methods', arr) }} placeholder="M-Pesa" />
                <Input value={m.details} onChange={(e) => { const arr = [...methods]; arr[i] = { ...m, details: e.target.value }; upd('payment_methods', arr) }} placeholder={t('ad.payDetails')} />
                {/* v2.33: moeda do método — USD mostra o equivalente convertido no checkout */}
                <Select value={m.currency || 'MZN'} onValueChange={(v) => { const arr = [...methods]; arr[i] = { ...m, currency: v }; upd('payment_methods', arr) }}>
                  <SelectTrigger className="w-[7rem]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MZN">MZN</SelectItem>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="ZAR">ZAR</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => upd('payment_methods', methods.filter((_, x) => x !== i))}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            <Button variant="outline" onClick={() => upd('payment_methods', [...methods, { name: '', details: '', icon: 'Smartphone', currency: 'MZN' }])}>
              <Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}
            </Button>

            {/* v2.22: dados de facturação — aparecem nas facturas (INV-AAAA-…) */}
            <div className="border-t pt-4 space-y-3" data-testid="billing-settings">
              <p className="text-sm font-semibold">{t('set.billing')}</p>
              <p className="text-xs text-muted-foreground">{t('set.billingHint')}</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div><Label>{t('set.billOrg')}</Label><Input value={String(form.bill_org_name || '')} onChange={(e) => upd('bill_org_name', e.target.value)} className="mt-1" /></div>
                <div><Label>{t('set.billNif')}</Label><Input value={String(form.bill_nif || '')} onChange={(e) => upd('bill_nif', e.target.value)} className="mt-1" dir="ltr" /></div>
              </div>
              <div><Label>{t('set.billAddr')}</Label><Textarea rows={2} value={String(form.bill_address || '')} onChange={(e) => upd('bill_address', e.target.value)} className="mt-1" /></div>
              <div><Label>{t('set.billNote')}</Label><Textarea rows={2} value={String(form.bill_footer_note || '')} onChange={(e) => upd('bill_footer_note', e.target.value)} className="mt-1" /></div>
              {/* v2.23: IVA — aparece nas facturas quando a taxa > 0 (preço com imposto incluído) */}
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div><Label>{t('set.billTaxName')}</Label><Input value={String(form.bill_tax_name || 'IVA')} onChange={(e) => upd('bill_tax_name', e.target.value)} className="mt-1" /></div>
                <div><Label>{t('set.billTaxRate')}</Label>
                  <Input type="number" min={0} max={25} step={0.5} value={String(form.bill_tax_rate ?? 0)} onChange={(e) => upd('bill_tax_rate', Number(e.target.value))} className="mt-1" dir="ltr" />
                  <p className="text-xs text-muted-foreground mt-1">{t('set.billTaxHint')}</p>
                </div>
              </div>
            </div>

            {/* v2.23: Assinatura Premium — acesso ilimitado por mensalidade */}
            <div className="border-t pt-4 space-y-3" data-testid="premium-settings">
              <p className="text-sm font-semibold flex items-center gap-2"><Crown className="w-4 h-4 text-amber-500" /> {t('set.premium')}</p>
              <p className="text-xs text-muted-foreground">{t('set.premHint')}</p>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={form.prem_enabled === true} onCheckedChange={(v) => upd('prem_enabled', v)} /> {t('set.premEnabled')}
              </label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <div><Label>{t('set.premMonthly')}</Label>
                  <Input type="number" min={0} value={String(form.prem_price_monthly ?? 0)} onChange={(e) => upd('prem_price_monthly', Number(e.target.value))} className="mt-1" dir="ltr" /></div>
                <div><Label>{t('set.premYearly')}</Label>
                  <Input type="number" min={0} value={String(form.prem_price_yearly ?? 0)} onChange={(e) => upd('prem_price_yearly', Number(e.target.value))} className="mt-1" dir="ltr" /></div>
              </div>
              <p className="text-xs text-muted-foreground">{t('set.premPricesHint')}</p>
              {/* v2.26: benefícios — quota de cursos + usos/desconto do cupão gerado (v2.31) */}
              <div className="grid sm:grid-cols-3 gap-2.5">
                <div><Label>{t('set.premQuota')}</Label>
                  <Input type="number" min={1} max={50} value={String(form.prem_quota_courses ?? 1)} onChange={(e) => upd('prem_quota_courses', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-prem-quota" /></div>
                <div><Label>{t('set.premCouponUses')}</Label>
                  <Input type="number" min={1} max={100} value={String(form.prem_coupon_uses ?? 5)} onChange={(e) => upd('prem_coupon_uses', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-prem-coupon-uses" /></div>
                <div><Label>{t('set.premCouponDiscount')}</Label>
                  <Input type="number" min={1} max={100} value={String(form.prem_coupon_discount ?? 50)} onChange={(e) => upd('prem_coupon_discount', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-prem-coupon-discount" /></div>
              </div>
              <p className="text-xs text-muted-foreground">{t('set.premBenefitsHint')}</p>
            </div>

            {/* v2.33: certificado · mínimos de saque · conversão de moeda */}
            <div className="border-t pt-4 space-y-3" data-testid="cert-wd-settings">
              <p className="text-sm font-semibold flex items-center gap-2"><Award className="w-4 h-4 text-amber-500" /> {t('set.certWdTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('set.certWdHint')}</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <div><Label>{t('set.certFee')}</Label>
                  <Input type="number" min={0} value={String(form.cert_fee ?? 250)} onChange={(e) => upd('cert_fee', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-cert-fee" />
                  <p className="text-xs text-muted-foreground mt-1">{t('set.certFeeHint')}</p></div>
                <div><Label>{t('set.pathCertFee')}</Label>
                  <Input type="number" min={0} value={String(form.path_cert_fee ?? 250)} onChange={(e) => upd('path_cert_fee', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-path-cert-fee" />
                  <p className="text-xs text-muted-foreground mt-1">{t('set.pathCertFeeHint')}</p></div>
                <div><Label>{t('set.usdRate')}</Label>
                  <Input type="number" min={0.01} step={0.01} value={String(form.usd_mzn_rate ?? 64)} onChange={(e) => upd('usd_mzn_rate', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-usd-rate" />
                  <p className="text-xs text-muted-foreground mt-1">{t('set.usdRateHint')}</p></div>
                <div><Label>{t('set.wdMinVerified')}</Label>
                  <Input type="number" min={0} value={String(form.wd_min_verified ?? 2500)} onChange={(e) => upd('wd_min_verified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-wd-min-verified" /></div>
                <div><Label>{t('set.wdMinUnverified')}</Label>
                  <Input type="number" min={0} value={String(form.wd_min_unverified ?? 5000)} onChange={(e) => upd('wd_min_unverified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-wd-min-unverified" /></div>
              </div>
            </div>

            {/* v2.148 (BK): DESENHO DO CERTIFICADO mudou de sítio — vive NA
                PÁGINA DE CERTIFICADOS (gestão), junto de quem emite e descarrega;
                o mesmo para os crachás na gestão de utilizadores */}

            {/* v2.97: o bloco de push (VAPID/FCM/conta de serviço) moveu-se para a ABA FIREBASE — era invisível aqui no meio da Visão geral (relato do produto) */}

            {/* v2.34: taxas da plataforma (antes "comissões") */}
            <div className="border-t pt-4 space-y-3" data-testid="fee-settings">
              <p className="text-sm font-semibold flex items-center gap-2"><Percent className="w-4 h-4 text-emerald-500" /> {t('set.feeTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('set.feeHint')}</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div><Label>{t('set.feeCourseVerified')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_course_verified ?? 25)} onChange={(e) => upd('fee_course_verified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-course-verified" /></div>
                <div><Label>{t('set.feeCourseUnverified')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_course_unverified ?? 30)} onChange={(e) => upd('fee_course_unverified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-course-unverified" /></div>
                <div><Label>{t('set.feeMaterials')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_materials ?? 15)} onChange={(e) => upd('fee_materials', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-materials" /></div>
                <div><Label>{t('set.feeInstPlatformVerified')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_inst_platform_verified ?? 15)} onChange={(e) => upd('fee_inst_platform_verified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-inst-verified" /></div>
                <div><Label>{t('set.feeInstPlatformUnverified')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_inst_platform_unverified ?? 20)} onChange={(e) => upd('fee_inst_platform_unverified', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-inst-unverified" /></div>
                <div><Label>{t('set.feeInstitution')}</Label>
                  <Input type="number" min={0} max={100} value={String(form.fee_institution ?? 10)} onChange={(e) => upd('fee_institution', Number(e.target.value))} className="mt-1" dir="ltr" data-testid="set-fee-institution" /></div>
              </div>
            </div>

            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></div>
        </TabsContent>

        <TabsContent value="chatbot" className="mt-4">
          <div className="carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4" data-testid="chatbot-settings">
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.chatbot_enabled !== false} onCheckedChange={(v) => upd('chatbot_enabled', v)} /> {t('ad.chatbotOn')}</label>
            {/* v2.166 (EJ): MULTI-PROVEDORES — lista na BD, prioritário + fallback */}
            <ChatbotProvidersEditor form={form} upd={upd} />
            <p className="text-xs text-muted-foreground -mt-1">{t('ad.providerHint')}</p>
            <div className="rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-xs space-y-1" data-testid="ai-hint">
              <p className="font-semibold">{t('ad.aiHintTitle')}</p>
              <p className="text-muted-foreground leading-snug">{t('ad.aiHint')}</p>
              <a href="https://openrouter.ai/keys" target="_blank" rel="noreferrer" className="inline-block text-primary font-medium hover:underline">openrouter.ai/keys ↗</a>
            </div>
            <div><Label>{t('ad.sysPrompt')}</Label>
              <Textarea rows={3} value={String(form.chatbot_system_prompt || '')} onChange={(e) => upd('chatbot_system_prompt', e.target.value)} className="mt-1.5" /></div>
            <div><Label>{t('ad.sources')}</Label>
              <Textarea rows={4} value={String(form.chatbot_sources || '')} onChange={(e) => upd('chatbot_sources', e.target.value)} className="mt-1.5" placeholder={t('ad.sourcesHint')} data-testid="chatbot-sources" />
              <p className="text-xs text-muted-foreground mt-1">{t('ad.sourcesHint')}</p></div>
            {/* v2.15: diagnóstico — tenta a cadeia de provedores e mostra cada tentativa */}
            <div className="rounded-xl border px-4 py-3.5 space-y-3" data-testid="chatbot-test">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t('ad.chatTest')}</p>
                  <p className="text-xs text-muted-foreground leading-snug">{t('ad.chatTestHint')}</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={runChatTest} disabled={ctBusy} data-testid="chatbot-test-run">
                  {ctBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <PlugZap className="w-4 h-4 mr-1.5" />}
                  {t('ad.chatTestRun')}
                </Button>
              </div>
              {ctResult && (
                <div className="space-y-1.5 text-xs" data-testid="chatbot-test-result">
                  {ctResult.attempts.map((a, i) => (
                    <div key={i} className="flex items-start gap-2">
                      {a.ok ? <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" /> : <X className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />}
                      <span className="min-w-0">
                        <span className="font-medium">{a.target}</span>
                        <span className="text-muted-foreground"> · {a.ms}ms{a.error ? ` · ${a.error}` : ''}{a.detail && a.ok ? ` · ${a.detail}` : ''}</span>
                      </span>
                    </div>
                  ))}
                  <p className={ctResult.working ? 'text-emerald-600 font-medium pt-1' : 'text-destructive font-medium pt-1'}>
                    {ctResult.working ? `${t('ad.chatTestOk')}: ${ctResult.working}` : t('ad.chatTestAllFail')}
                  </p>
                  <p className="text-muted-foreground">{t('ad.chatTestLocal')}</p>
                </div>
              )}
            </div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></div>
        </TabsContent>

        {/* v2.38: integração com Discord — webhook, convite público e eventos · v2.85: bot integrado /lms */}
        <TabsContent value="discord" className="mt-4">
          <div className="carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4" data-testid="discord-settings">
            <p className="text-sm text-muted-foreground">{t('dis.sub')}</p>
            <div><Label>{t('dis.invite')}</Label>
              <Input value={String(form.discord_invite_url || '')} onChange={(e) => upd('discord_invite_url', e.target.value)} className="mt-1.5" placeholder="https://discord.gg/…" dir="ltr" />
              <p className="text-xs text-muted-foreground mt-1">{t('dis.inviteHint')}</p></div>
            <div><Label>{t('dis.webhook')}</Label>
              <Input value={String(form.discord_webhook_url || '')} onChange={(e) => upd('discord_webhook_url', e.target.value)} className="mt-1.5" placeholder="https://discord.com/api/webhooks/…" dir="ltr" />
              <p className="text-xs text-muted-foreground mt-1">{t('dis.webhookHint')}</p></div>
            <div>
              <Label>{t('dis.events')}</Label>
              {/* v2.101 (regra): o Discord é canal PÚBLICO — só anúncios de conteúdo.
                  Mensagens privadas/de grupos e eventos individuais nunca são enviados. */}
              <p className="text-xs text-muted-foreground mt-1">{t('dis.pubOnly')}</p>
              <div className="grid sm:grid-cols-2 gap-2 mt-2">
                {(['courses', 'posts', 'announcements', 'digest', 'paths', 'materials', 'lives'] as const).map((ev) => {
                  const list = String(form.discord_events || 'courses,posts,announcements,digest,paths,materials,lives').split(',').map((s) => s.trim()).filter(Boolean)
                  const on = list.includes(ev)
                  return (
                    <label key={ev} className="flex items-center gap-2 text-sm cursor-pointer rounded-lg border px-3 py-2">
                      <Checkbox checked={on} onCheckedChange={(v) => {
                        const next = v ? [...new Set([...list, ev])] : list.filter((x) => x !== ev)
                        upd('discord_events', next.length ? next.join(',') : '')
                      }} />
                      {t(`dis.ev.${ev}`)}
                    </label>
                  )
                })}
              </div>
            </div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
            <DiscordTestBox webhook={String(form.discord_webhook_url || '')} />
            {/* v2.85: bot integrado — comandos /lms respondem directamente do site */}
            <DiscordBotSection form={form} upd={upd} siteUrl={siteUrl} />
          </CardContent></div>
        </TabsContent>

        {/* v2.96: ABA FIREBASE — colar as chaves (BD site_settings.fb_*) + Guardar, sem redeploy */}
        {/* v2.97: HUB DE PUSH — VAPID (navegador) + conta de serviço FCM v1 (Android) + chave legada */}
        <TabsContent value="firebase" className="mt-4">
          <div className="space-y-4" data-testid="firebase-settings">
            <FirebaseSection form={form} upd={upd} />
            <div className="border-t pt-4 space-y-3" data-testid="push-settings">
              <p className="text-sm font-semibold flex items-center gap-2"><KeyRound className="w-4 h-4 text-primary" /> {t('set.pushTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('set.pushHint')}</p>
              <div><Label>{t('set.pushVapidPublic')}</Label>
                <Input value={String(form.push_vapid_public || '')} onChange={(e) => upd('push_vapid_public', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" placeholder="BEl62iLYg…" data-testid="set-push-vapid-public" />
                <p className="text-xs text-muted-foreground mt-1">{t('set.pushVapidPublicHint')}</p></div>
              <div><Label>{t('set.pushVapidPrivate')}</Label>
                <Input type="password" value={String(form.push_vapid_private || '')} onChange={(e) => upd('push_vapid_private', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" data-testid="set-push-vapid-private" />
                <p className="text-xs text-muted-foreground mt-1">{t('set.pushVapidPrivateHint')}</p></div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outline" size="sm" disabled={pushBusy} onClick={() => void generateVapid()} data-testid="set-push-generate">
                  {pushBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <KeyRound className="w-4 h-4 mr-1.5" />} {t('set.pushGenerate')}
                </Button>
                {pushStatus && <span className="text-xs text-muted-foreground">{pushStatus}</span>}
              </div>
              {/* v2.97: conta de serviço FCM (HTTP v1) — caminho ACTUAL da Google para projectos novos */}
              <div><Label>{t('set.pushSaLabel')}</Label>
                <Textarea rows={5} value={String(form.fcm_service_account || '')} onChange={(e) => upd('fcm_service_account', e.target.value)} className="mt-1 font-mono text-[11px]" dir="ltr" placeholder={`{ "project_id": "carsai-lms", "client_email": "firebase-adminsdk-…@carsai-lms.iam.gserviceaccount.com", "private_key": "-----BEGIN PRIVATE KEY-----\\n…" }`} data-testid="set-push-sa" />
                <p className="text-xs text-muted-foreground mt-1">{t('set.pushSaHint')}</p></div>
              <div><Label>{t('set.pushFcmKey')}</Label>
                <Input type="password" value={String(form.push_fcm_key || '')} onChange={(e) => upd('push_fcm_key', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" data-testid="set-push-fcm" />
                <p className="text-xs text-muted-foreground mt-1">{t('set.pushFcmHint')} {t('set.pushFcmLegacyNote')}</p></div>
            </div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </div>
        </TabsContent>

        {/* v2.134: ABA MONETIZAÇÃO — redes externas de anúncios (site + app Android).
            Regra: anúncios NUNCA aparecem a contas premium (VIP) nem a admin. */}
        <TabsContent value="monetize" className="mt-4">
          <div className="space-y-4" data-testid="monetize-settings">
            <div className="rounded-xl border border-dashed p-4 space-y-3 bg-secondary/20">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CircleDollarSign className="w-4 h-4 text-primary shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm">{t('ad.monetEnabled')}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.monetDesc')}</p>
                  </div>
                </div>
                <Switch checked={form.ads_networks_enabled === true} onCheckedChange={(v) => upd('ads_networks_enabled', v)} data-testid="ads-networks-enabled" />
              </div>
              <p className="text-[11px] text-amber-600 dark:text-amber-400 leading-relaxed">{t('ad.monetVipNote')}</p>
            </div>

            <div>
              <Label>{t('ad.monetHead')}</Label>
              <Textarea rows={6} className="font-mono text-xs mt-1.5" dir="ltr" data-testid="ads-network-head-html"
                value={String(form.ads_network_head_html || '')} onChange={(e) => upd('ads_network_head_html', e.target.value)}
                placeholder={t('ad.monetHeadPh')} />
              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{t('ad.monetHeadHint')}</p>
            </div>

            {/* v2.135: mais campos de integração — tags HTML e script JS dedicados */}
            <div>
              <Label className="flex items-center gap-2"><Code2 className="w-4 h-4 text-primary" /> {t('ad.monetHtml')}</Label>
              <Textarea rows={4} className="font-mono text-xs mt-1.5" dir="ltr" data-testid="ads-html-tags"
                value={String(form.ads_html_tags || '')} onChange={(e) => upd('ads_html_tags', e.target.value)}
                placeholder={'<meta name="monetag" content="…"/>\n<link rel="…” href="…">'} />
              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{t('ad.monetHtmlHint')}</p>
            </div>
            <div>
              <Label className="flex items-center gap-2"><Braces className="w-4 h-4 text-primary" /> {t('ad.monetJs')}</Label>
              <Textarea rows={4} className="font-mono text-xs mt-1.5" dir="ltr" data-testid="ads-js-code"
                value={String(form.ads_js_code || '')} onChange={(e) => upd('ads_js_code', e.target.value)}
                placeholder={'(function(){ /* SDK da rede */ })();'} />
              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{t('ad.monetJsHint')}</p>
            </div>

            {/* v2.135: integrações nomeadas (Unity Ads, AppLovin MAX, LevelPlay…) */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-semibold flex items-center gap-2"><Braces className="w-4 h-4 text-primary" /> {t('ad.monetIntegrT')}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.monetIntegrHint')}</p>
              {adsIntegrations.map((it, idx) => (
                <div key={it.id || idx} className="rounded-xl border p-3 space-y-2 bg-secondary/20">
                  <div className="flex flex-wrap items-center gap-2">
                    <Input value={it.name || ''} onChange={(e) => { const arr = [...adsIntegrations]; arr[idx] = { ...it, name: e.target.value }; upd('ads_integrations', arr) }} className="flex-1 min-w-[10rem]" placeholder={t('ad.monetIntegrNamePh')} data-testid={`ads-integr-name-${idx}`} />
                    <label className="flex items-center gap-1.5 text-xs whitespace-nowrap"><Switch checked={it.enabled !== false} onCheckedChange={(v) => { const arr = [...adsIntegrations]; arr[idx] = { ...it, enabled: v }; upd('ads_integrations', arr) }} /> {t('c.active')}</label>
                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8 shrink-0" onClick={() => upd('ads_integrations', adsIntegrations.filter((_, i) => i !== idx))} data-testid={`ads-integr-del-${idx}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                  <Textarea rows={3} className="font-mono text-xs" dir="ltr" value={it.code || ''} onChange={(e) => { const arr = [...adsIntegrations]; arr[idx] = { ...it, code: e.target.value }; upd('ads_integrations', arr) }} placeholder={t('ad.monetIntegrCode')} data-testid={`ads-integr-code-${idx}`} />
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => upd('ads_integrations', [...adsIntegrations, { id: `int_${Date.now().toString(36)}`, name: '', enabled: true, code: '' }])} data-testid="ads-integr-add"><Plus className="w-4 h-4 mr-1.5" /> {t('ad.monetAddIntegr')}</Button>
            </div>

            {/* v2.135: anúncios em PONTOS ESPECÍFICOS (não «em qualquer lugar») */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-semibold flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /> {t('ad.monetSlotsT')}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.monetSlotsHint')}</p>
              {adsSlots.map((sl, idx) => (
                <div key={sl.id || idx} className="rounded-xl border p-3 space-y-2 bg-secondary/20">
                  <div className="flex flex-wrap items-center gap-2">
                    <Select value={sl.placement || 'home_top'} onValueChange={(v) => { const arr = [...adsSlots]; arr[idx] = { ...sl, placement: v }; upd('ads_slots', arr) }}>
                      <SelectTrigger className="flex-1 min-w-[12rem]" data-testid={`ads-slot-place-${idx}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {EXTERNAL_PLACEMENTS.map((p) => <SelectItem key={p} value={p}>{t(`ad.place${p.replace(/_(\w)/g, (_, c: string) => c.toUpperCase()).replace(/^(\w)/, (c) => c.toUpperCase())}`)}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={String(sl.kind || 'html')} onValueChange={(v) => { const arr = [...adsSlots]; arr[idx] = { ...sl, kind: v }; upd('ads_slots', arr) }}>
                      <SelectTrigger className="w-[10rem]" data-testid={`ads-slot-kind-${idx}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="html">{t('ad.kindHtml')}</SelectItem>
                        <SelectItem value="js">{t('ad.kindJs')}</SelectItem>
                        <SelectItem value="iframe">{t('ad.kindIframe')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <label className="flex items-center gap-1.5 text-xs whitespace-nowrap"><Switch checked={sl.enabled !== false} onCheckedChange={(v) => { const arr = [...adsSlots]; arr[idx] = { ...sl, enabled: v }; upd('ads_slots', arr) }} /> {t('c.active')}</label>
                    <Button variant="ghost" size="icon" className="text-destructive h-8 w-8 shrink-0" onClick={() => upd('ads_slots', adsSlots.filter((_, i) => i !== idx))} data-testid={`ads-slot-del-${idx}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                  <Textarea rows={3} className="font-mono text-xs" dir="ltr" value={sl.code || ''} onChange={(e) => { const arr = [...adsSlots]; arr[idx] = { ...sl, code: e.target.value }; upd('ads_slots', arr) }} placeholder={t('ad.monetSlotCode')} data-testid={`ads-slot-code-${idx}`} />
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={() => upd('ads_slots', [...adsSlots, { id: `slot_${Date.now().toString(36)}`, placement: 'home_top', kind: 'html', enabled: true, code: '' }])} data-testid="ads-slot-add"><Plus className="w-4 h-4 mr-1.5" /> {t('ad.monetAddSlot')}</Button>
            </div>

            <div>
              <Label>{t('ad.monetAdsTxt')}</Label>
              <Textarea rows={4} className="font-mono text-xs mt-1.5" dir="ltr" data-testid="ads-ads-txt"
                value={String(form.ads_ads_txt || '')} onChange={(e) => upd('ads_ads_txt', e.target.value)}
                placeholder={t('ad.monetAdsTxtPh')} />
              <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{t('ad.monetAdsTxtHint')}</p>
            </div>

            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-semibold flex items-center gap-2"><Smartphone className="w-4 h-4 text-primary" /> {t('ad.monetAdmobT')}</p>
              <p className="text-xs text-muted-foreground">{t('ad.monetAdmobHint')}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label>{t('ad.monetAdmobApp')}</Label>
                  <Input value={String(form.ads_admob_app_id || '')} onChange={(e) => upd('ads_admob_app_id', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" placeholder="ca-app-pub-3940256099942544~3347511713" data-testid="ads-admob-app-id" /></div>
                <div><Label>{t('ad.monetAdmobBanner')}</Label>
                  <Input value={String(form.ads_admob_banner_unit_id || '')} onChange={(e) => upd('ads_admob_banner_unit_id', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" placeholder="ca-app-pub-3940256099942544/6300978111" data-testid="ads-admob-banner" /></div>
                <div><Label>{t('ad.monetAdmobInter')}</Label>
                  <Input value={String(form.ads_admob_interstitial_unit_id || '')} onChange={(e) => upd('ads_admob_interstitial_unit_id', e.target.value)} className="mt-1 font-mono text-xs" dir="ltr" placeholder="ca-app-pub-3940256099942544/1033173712" data-testid="ads-admob-inter" /></div>
              </div>
            </div>

            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-4">
          <MfaSection />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SaveIcon() {
  return <Check className="w-4 h-4 mr-2" />
}

// ─── v2.24: Segurança — Autenticação em dois factores (TOTP) ──
// v2.138 (AG): + códigos de recuperação de uso único (XXXX-XXXX) — o servidor
// guarda apenas o hash sha256 em profiles.preferences.mfa_recovery; os códigos
// em claro são mostrados UMA vez e servem para entrar sem o telefone.
function MfaSection() {
  const { t } = useI18n()
  const [enrolled, setEnrolled] = useState<boolean | null>(null)
  const [setup, setSetup] = useState<{ factor_id: string; qr_code: string; secret: string } | null>(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  // v2.138 (AG): códigos de recuperação
  const [recLeft, setRecLeft] = useState<number | null>(null)
  const [recCodes, setRecCodes] = useState<string[] | null>(null)
  const [recOpen, setRecOpen] = useState(false)
  const [recBusy, setRecBusy] = useState(false)

  const loadStatus = useCallback(() => {
    api.auth('mfa_status', {}).then((r) => {
      setEnrolled(!!r.enrolled)
      setRecLeft(typeof r.recovery_left === 'number' ? r.recovery_left : null)
    }).catch(() => setEnrolled(false))
  }, [])

  useEffect(() => { loadStatus() }, [loadStatus])

  const generateRec = async () => {
    setRecBusy(true)
    try {
      const r = await api.auth('mfa_recovery_generate', {})
      if (Array.isArray(r.codes) && r.codes.length) {
        setRecCodes(r.codes)
        setRecLeft(typeof r.left === 'number' ? r.left : r.codes.length)
        setRecOpen(true)
      } else throw new Error(r.error || t('c.error'))
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg === 'MFA_NO_FACTOR') toast.error(t('mfa.badCode'))
      else toast.error(msg || t('c.error'))
    } finally { setRecBusy(false) }
  }

  const copyAllRec = async () => {
    if (!recCodes) return
    try { await navigator.clipboard.writeText(recCodes.join('\n')); toast.success(t('c.copied')) } catch { /* clipboard indisponível */ }
  }

  const startEnroll = async () => {
    setBusy(true)
    try {
      const r = await api.auth('mfa_enroll', {})
      if (r.factor_id && r.qr_code) {
        setSetup({ factor_id: r.factor_id, qr_code: r.qr_code.startsWith('data:') ? r.qr_code : `data:image/svg+xml;base64,${r.qr_code}`, secret: r.secret || '' })
        setCode('')
      } else throw new Error(r.error || t('c.error'))
    } catch (e) {
      // v2.39.3: causas reais traduzidas (MFA_FAILED cego acabou)
      const msg = e instanceof Error ? e.message : ''
      if (msg.startsWith('MFA_DISABLED')) toast.error(t('mfa.notEnabled'))
      else if (msg.startsWith('MFA_UNAVAILABLE') || msg.startsWith('MFA_HTTP_404')) toast.error(t('mfa.unavailable'))
      else if (msg.startsWith('MFA_NETWORK')) toast.error(t('mfa.network'))
      else if (msg.startsWith('MFA_HTTP_401') || msg.startsWith('MFA_HTTP_403')) toast.error(t('mfa.sessionOld'))
      else toast.error(msg || t('c.error'))
    } finally { setBusy(false) }
  }

  const verifyEnroll = async () => {
    if (!setup || code.length !== 6) return
    setBusy(true)
    try {
      await api.auth('mfa_verify', { factor_id: setup.factor_id, code })
      toast.success(t('mfa.enabledOk'))
      setSetup(null); setCode('')
      loadStatus()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg === 'MFA_INVALID_CODE' || /invalid/i.test(msg)) toast.error(t('mfa.badCode'))
      else if (msg.startsWith('MFA_DISABLED')) toast.error(t('mfa.notEnabled'))
      else if (msg.startsWith('MFA_UNAVAILABLE') || msg.startsWith('MFA_HTTP_404')) toast.error(t('mfa.unavailable'))
      else if (msg.startsWith('MFA_NETWORK')) toast.error(t('mfa.network'))
      else toast.error(msg || t('c.error'))
    } finally { setBusy(false) }
  }

  const disable = async () => {
    setBusy(true)
    try {
      await api.auth('mfa_disable', {})
      toast.success(t('mfa.disabledOk'))
      loadStatus()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg.startsWith('MFA_UNAVAILABLE') || msg.startsWith('MFA_HTTP_404')) toast.error(t('mfa.unavailable'))
      else toast.error(msg || t('c.error'))
    } finally { setBusy(false) }
  }

  const qrSrc = setup?.qr_code || ''

  return (
    <>
    <div className="carsai-surface carsai-surface-hover"><CardContent className="p-6 space-y-4" data-testid="mfa-settings">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{t('mfa.title')}</p>
          <p className="text-xs text-muted-foreground mt-1">{t('mfa.sub')}</p>
        </div>
        {enrolled !== null && (
          <Badge className={enrolled ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : 'bg-secondary text-muted-foreground border-transparent'}>
            {enrolled ? t('mfa.statusOn') : t('mfa.statusOff')}
          </Badge>
        )}
      </div>

      {enrolled ? (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{t('mfa.enforcedNote')}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={disable} disabled={busy} data-testid="mfa-disable">
              <ShieldCheck className="w-4 h-4 mr-2" /> {t('mfa.disable')}
            </Button>
            {/* v2.138 (AG): gerar/regenerar códigos de recuperação */}
            <Button variant="outline" onClick={() => void generateRec()} disabled={recBusy} data-testid="mfa-recovery">
              <KeyRound className="w-4 h-4 mr-2" /> {recCodes ? t('mfa.regenerate') : t('mfa.recGen')}
            </Button>
          </div>
          {recLeft !== null && recLeft > 0 && (
            <p className="text-xs text-muted-foreground" data-testid="mfa-recovery-left">{t('mfa.recLeft').replace('{n}', String(recLeft))}</p>
          )}
        </div>
      ) : setup ? (
        <div className="space-y-4" data-testid="mfa-setup">
          <p className="text-sm">{t('mfa.qrHint')}</p>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="rounded-xl bg-white p-3 border" data-testid="mfa-qr">
              {qrSrc ? <img src={qrSrc} alt="QR" className="w-48 h-48" /> : <div className="w-48 h-48" />}
            </div>
            <div className="flex-1 space-y-2 min-w-0">
              <div>
                <Label>{t('mfa.secret')}</Label>
                <p className="mt-1 text-xs font-mono bg-secondary rounded px-2 py-1.5 break-all select-all" dir="ltr">{setup.secret}</p>
              </div>
              <div>
                <Label>{t('mfa.code')}</Label>
                <Input dir="ltr" inputMode="numeric" maxLength={6} value={code}
                  onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && verifyEnroll()}
                  className="mt-1.5 text-center text-xl tracking-[0.4em] font-mono max-w-[200px]" placeholder="000000" data-testid="mfa-code" />
              </div>
              <Button onClick={verifyEnroll} disabled={busy || code.length !== 6} data-testid="mfa-verify">
                {busy ? t('c.loading') : t('mfa.enable')}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{t('mfa.enforcedNote')}</p>
          <Button onClick={startEnroll} disabled={busy} data-testid="mfa-enable">
            <ShieldCheck className="w-4 h-4 mr-2" /> {t('mfa.enable')}
          </Button>
        </div>
      )}
    </CardContent></div>

    {/* v2.138 (AG): diálogo dos códigos de recuperação — mostrados UMA vez */}
    <Dialog open={recOpen} onOpenChange={setRecOpen}>
      <DialogContent className="sm:max-w-md rounded-2xl" data-testid="mfa-recovery-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><KeyRound className="w-4 h-4 text-primary" /> {t('mfa.recT')}</DialogTitle>
        </DialogHeader>
        {recCodes ? (
          <div className="space-y-3">
            <p className="text-sm text-amber-600 bg-amber-500/10 rounded-lg px-3 py-2">{t('mfa.recOnce')}</p>
            <div className="grid grid-cols-2 gap-2" data-testid="mfa-recovery-codes">
              {recCodes.map((c, i) => (
                <span key={i} className="rounded-lg border bg-secondary/60 px-3 py-2 text-center font-mono text-sm tracking-widest" dir="ltr">{c}</span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{t('mfa.recHint')}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => void copyAllRec()} data-testid="mfa-recovery-copy"><Copy className="w-4 h-4 mr-2" /> {t('mfa.recCopyAll')}</Button>
              <Button onClick={() => setRecOpen(false)}>{t('c.close')}</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{t('mfa.recHint')}</p>
            <Button onClick={() => void generateRec()} disabled={recBusy} data-testid="mfa-recovery-gen">
              {recBusy ? t('c.loading') : t('mfa.recGen')}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  )
}

// ─── Email: teste SMTP + envio manual ────────────────────────
function SmtpTestBox() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [to, setTo] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!to && settings.contact_email) setTo(String(settings.contact_email))
  }, [settings.contact_email])

  const test = async () => {
    setBusy(true)
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'test', to }),
      })
      const r = await res.json()
      if (res.ok) toast.success(t('em.testOk'))
      else toast.error(r.error || t('c.error'))
    } catch { toast.error(t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="border-t pt-4 grid sm:grid-cols-[1fr_auto] gap-2 items-end">
      <div><Label>{t('em.testTo')}</Label><Input type="email" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1.5" placeholder="destino@gmail.com" /></div>
      <Button variant="outline" onClick={test} disabled={busy} data-testid="smtp-test"><Send className="w-4 h-4 mr-1.5" /> {t('em.test')}</Button>
    </div>
  )
}

// v2.38: teste do webhook do Discord (mensagem de verificação no canal)
function DiscordTestBox({ webhook }: { webhook: string }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const test = async () => {
    setBusy(true)
    try {
      const res = await fetch('/api/discord', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test', webhook }),
      })
      const r = await res.json() as { ok?: boolean; error?: string }
      if (res.ok && r.ok) toast.success(t('dis.testOk'))
      else toast.error(r.error === 'invalid_url' ? t('dis.invalidUrl') : t('dis.testFail'))
    } catch { toast.error(t('c.error')) } finally { setBusy(false) }
  }
  return (
    <div className="border-t pt-4">
      <Button variant="outline" onClick={test} disabled={busy} data-testid="discord-test"><Send className="w-4 h-4 mr-1.5" /> {t('dis.test')}</Button>
    </div>
  )
}

// v2.85: bot integrado — /lms responde directamente do site (endpoint de interacções).
// O admin cola Application ID + Chave pública + Token (dev portal do Discord),
// guarda, clica «Registar comandos /lms» e cola a URL do endpoint no portal.
// v2.93: Firebase PREPARADO (plug-and-play) - estado REAL das chaves no cliente.
// v2.95: as chaves vivem NA BASE DE DADOS (site_settings.fb_*) — o requisito cola-as
// AQUI (Admin → Definições → Discord/Firebase) e guarda: funciona sem redeploy.
// Guia: docs/FIREBASE-GUIA.md.
function FirebaseSection({ form, upd }: { form: Record<string, unknown>; upd: (k: string, v: unknown) => void }) {
  const { t } = useI18n()
  const env = firebaseEnvStatus()
  // v2.95: configuração NA BASE DE DADOS (site_settings.fb_*) — o requisito pediu
  // «Vapid e outras coisas vamos botar via banco de dados». Colar aqui + guardar
  // = funciona sem redeploy; as env vars continuam como fallback.
  const fields: { k: string; label: string; ph: string; env: keyof ReturnType<typeof firebaseEnvStatus> }[] = [
    { k: 'fb_apikey', label: t('ad.fbFApi'), ph: 'AIzaSy…', env: 'apiKey' },
    { k: 'fb_project_id', label: t('ad.fbFProject'), ph: 'carsai-lms', env: 'projectId' },
    { k: 'fb_sender_id', label: t('ad.fbFSender'), ph: '33259620207', env: 'messagingSenderId' },
    { k: 'fb_app_id', label: t('ad.fbFApp'), ph: '1:33259…:web:…', env: 'appId' },
    { k: 'fb_vapid', label: t('ad.fbFVapid'), ph: 'BB…', env: 'vapidKey' },
    { k: 'fb_storage_bucket', label: t('ad.fbFBucket'), ph: 'carsai-lms.firebasestorage.app', env: 'projectId' },
  ]
  const dbVal = (k: string) => String(form[k] ?? '').trim()
  return (
    <div className="rounded-xl border bg-muted/30 p-4 space-y-3" data-testid="firebase-status">
      <p className="text-sm font-semibold flex items-center gap-1.5"><Flame className="w-4 h-4 text-primary" /> {t('ad.fbTitle')}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.fbDesc')}</p>
      <div className="grid gap-1.5">
        {fields.map((f) => {
          const inDb = !!dbVal(f.k)
          const viaEnv = !inDb && env[f.env]
          return (
            <div key={f.k}>
              <Label className="text-xs">{f.label}</Label>
              <Input value={dbVal(f.k)} onChange={(e) => upd(f.k, e.target.value)} className="mt-1" placeholder={f.ph} dir="ltr" autoComplete="off" />
              <div className="flex items-center gap-1.5 mt-1">
                {inDb ? (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" data-testid={`firebase-db-${f.k}`}>{t('ad.fbViaDb')}</span>
                ) : viaEnv ? (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" data-testid={`firebase-db-${f.k}`}>{t('ad.fbViaEnv')}</span>
                ) : (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-500" data-testid={`firebase-db-${f.k}`}>{t('ad.fbMissing')}</span>
                )}
                <span className="text-[10px] text-muted-foreground truncate" dir="ltr">{f.k}</span>
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-amber-600 dark:text-amber-500 leading-relaxed">{t('ad.fbWebNote')}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{t('ad.fbDbHint')}</p>
      <details className="rounded-lg border bg-background/60 px-3 py-2.5" data-testid="firebase-steps">
        <summary className="text-xs font-semibold cursor-pointer select-none">{t('ad.fbStepsTitle')}</summary>
        <ol className="mt-2 space-y-1.5">
          {(['fbStep1', 'fbStep2', 'fbStep3', 'fbStep4'] as const).map((k, i) => (
            <li key={k} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <span className="w-4 h-4 rounded bg-primary/10 text-primary text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{t(`ad.${k}`)}</span>
            </li>
          ))}
        </ol>
        <p className="text-[11px] text-amber-600 dark:text-amber-500 mt-2 leading-relaxed">{t('ad.fbNote')}</p>
      </details>
    </div>
  )
}

function DiscordBotSection({ form, upd, siteUrl }: { form: Record<string, unknown>; upd: (k: string, v: unknown) => void; siteUrl: string }) {
  const { t } = useI18n()
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const endpoint = `${siteUrl}/api/discord/interactions`
  const register = async () => {
    setBusy(true); setResult('')
    try {
      const res = await fetch('/api/discord/register-commands', { method: 'POST', headers: { 'Content-Type': 'application/json' } })
      const r = await res.json() as { ok?: boolean; error?: string; detail?: string; scope?: string; count?: number }
      if (res.ok && r.ok) {
        setResult(`${t('dis.registerOk')} · ${r.scope === 'guild' ? t('dis.scopeGuild') : t('dis.scopeGlobal')}`)
        toast.success(t('dis.registerOk'))
      } else if (r.error === 'not_configured') {
        setResult(t('dis.registerNeed')); toast.error(t('dis.registerNeed'))
      } else if (r.error === 'invalid_token') {
        setResult(t('dis.badToken')); toast.error(t('dis.badToken'))
      } else if (r.error === 'bot_not_in_guild') {
        setResult(t('dis.botNotInGuild')); toast.error(t('dis.botNotInGuild'))
      } else {
        setResult(`${t('dis.registerFail')}${r.detail ? ` (${r.detail})` : ''}`); toast.error(t('dis.registerFail'))
      }
    } catch { setResult(t('dis.registerFail')); toast.error(t('c.error')) } finally { setBusy(false) }
  }
  const copyEndpoint = async () => {
    try { await navigator.clipboard.writeText(endpoint); toast.success(t('c.copied')) } catch { toast.error(t('c.error')) }
  }
  return (
    <div className="rounded-xl border bg-muted/30 p-4 space-y-3" data-testid="discord-bot">
      <p className="text-sm font-semibold flex items-center gap-1.5"><Bot className="w-4 h-4" /> {t('dis.botIntegratedTitle')}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{t('dis.botIntegratedHint')}</p>
      {/* v2.91: passo a passo — activar o bot (aplicação ainda não verificada) */}
      <details className="rounded-lg border bg-background/60 px-3 py-2.5" data-testid="discord-bot-steps">
        <summary className="text-xs font-semibold cursor-pointer select-none">{t('dis.stepsTitle')}</summary>
        <ol className="mt-2 space-y-1.5">
          {(['step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7'] as const).map((k, i) => (
            <li key={k} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <span className="w-4 h-4 rounded bg-primary/10 text-primary text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
              <span>{t(`dis.${k}`)}</span>
            </li>
          ))}
        </ol>
        <p className="text-[11px] text-amber-600 dark:text-amber-500 mt-2 leading-relaxed">{t('dis.verifiedNote')}</p>
      </details>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label>{t('dis.appId')}</Label>
          <Input value={String(form.discord_app_id || '')} onChange={(e) => upd('discord_app_id', e.target.value)} className="mt-1.5" placeholder="1234567890123456789" dir="ltr" /></div>
        <div><Label>{t('dis.publicKey')}</Label>
          <Input value={String(form.discord_public_key || '')} onChange={(e) => upd('discord_public_key', e.target.value)} className="mt-1.5" placeholder="a1b2c3…" dir="ltr" /></div>
      </div>
      <div><Label>{t('dis.botToken')}</Label>
        <Input type="password" value={String(form.discord_bot_token || '')} onChange={(e) => upd('discord_bot_token', e.target.value)} className="mt-1.5" placeholder="MTA4NzY1…" dir="ltr" autoComplete="off" />
        <p className="text-xs text-muted-foreground mt-1">{t('dis.botTokenHint')}</p></div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label>{t('dis.guildId')}</Label>
          <Input value={String(form.discord_guild_id || '')} onChange={(e) => upd('discord_guild_id', e.target.value)} className="mt-1.5" dir="ltr" />
          <p className="text-xs text-muted-foreground mt-1">{t('dis.guildIdHint')}</p></div>
        <div><Label>{t('dis.adminIds')}</Label>
          <Input value={String(form.discord_admin_ids || '')} onChange={(e) => upd('discord_admin_ids', e.target.value)} className="mt-1.5" dir="ltr" />
          <p className="text-xs text-muted-foreground mt-1">{t('dis.adminIdsHint')}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={register} disabled={busy} data-testid="discord-register"><PlugZap className="w-4 h-4 mr-1.5" /> {t('dis.registerCmds')}</Button>
        <code className="text-[11px] bg-secondary rounded-lg px-2.5 py-1.5 overflow-x-auto flex-1 min-w-[200px]" dir="ltr">{endpoint}</code>
        <Button variant="ghost" size="icon" onClick={copyEndpoint} title={t('c.copy')}><Copy className="w-3.5 h-3.5" /></Button>
      </div>
      {result && <p className="text-xs font-medium">{result}</p>}
      <p className="text-xs text-muted-foreground leading-relaxed">{t('dis.endpointHint')}</p>
      <p className="text-xs text-muted-foreground">/lms ajuda · /lms stats · /lms cursos · /lms top · /lms verificar · /lms anuncio · /lms suporte</p>
    </div>
  )
}

export function EmailAdmin() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [selType, setSelType] = useState<'all' | 'role' | 'list'>('role')
  const [role, setRole] = useState('student')
  // v2.38: destinatários por lista com checkboxes (em vez de textarea manual)
  const [users, setUsers] = useState<Profile[]>([])
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [extra, setExtra] = useState('')
  const [subject, setSubject] = useState('')
  const [html, setHtml] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.view<Profile[]>('users_admin').then((r) => setUsers(r.data || [])).catch(() => setUsers([]))
  }, [])

  const smtpReady = Boolean(settings.smtp_host && settings.smtp_user) || Boolean(settings.smtp_host)

  // v2.51 — Lote T-5: gerar e enviar o digest semanal manualmente (teste do produto)
  // v2.53 — Lote V-1: o mesmo endpoint também envia o digest dos FORMADORES
  const runDigest = async () => {
    setBusy(true)
    try {
      const r = await fetch('/api/cron/weekly-digest', { method: 'POST' })
      const j = await r.json() as { error?: string; status?: string; notified?: number; emailed?: number; instructors_notified?: number; instructors_emailed?: number }
      if (j.error) throw new Error(j.error)
      if (j.status === 'smtp_not_configured') toast.warning(t('ad.digestNoSmtp'))
      else toast.success(t('ad.digestOk').replace('{n}', String(j.notified ?? 0)).replace('{e}', String(j.emailed ?? 0)))
      if ((j.instructors_notified ?? 0) > 0) {
        toast.info(t('ad.digestInstrOk').replace('{n}', String(j.instructors_notified ?? 0)).replace('{e}', String(j.instructors_emailed ?? 0)))
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // ── v2.55 — X-2: pré-visualização do digest de UM utilizador ─────
  // O admin pesquisa o utilizador e vê o resumo (estudante + formador)
  // ANTES de enviar — o endpoint ?preview= não grava nem envia nada.
  const [prevQ, setPrevQ] = useState('')
  const [prevBusy, setPrevBusy] = useState(false)
  const [prevResult, setPrevResult] = useState<{
    user: { id: string; name: string; role: string }
    digest_freq?: string
    student: { title: string; items: string[] } | null
    instructor: { title: string; items: string[] } | null
  } | null>(null)
  const prevMatches = prevQ.trim().length >= 1
    ? users.filter((u) => `${u.full_name || ''} ${u.email || ''}`.toLowerCase().includes(prevQ.trim().toLowerCase())).slice(0, 6)
    : []
  const previewDigest = async (uid: string) => {
    setPrevBusy(true)
    try {
      const r = await fetch(apiUrl(`/api/cron/weekly-digest?preview=${encodeURIComponent(uid)}`), { headers: authHeaders() })
      const j = await r.json() as { error?: string; user?: { id: string; name: string; role: string }; digest_freq?: string; student?: { title: string; items: string[] } | null; instructor?: { title: string; items: string[] } | null }
      if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`)
      setPrevResult({ user: j.user!, digest_freq: j.digest_freq, student: j.student ?? null, instructor: j.instructor ?? null })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setPrevBusy(false) }
  }

  const send = async () => {
    if (!subject.trim() || !html.trim()) { toast.error(t('em.needFields')); return }
    const chosen = users.filter((u) => selected.has(u.id)).map((u) => String(u.email || '')).filter(Boolean)
    const manual = extra.split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean)
    const value = [...new Set([...chosen, ...manual])].join(',')
    if (selType === 'list' && !value) { toast.error(t('nf.pickRecipients')); return }
    setBusy(true)
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'send',
          to: selType === 'list' ? { type: 'list', value } : selType === 'role' ? { type: 'role', value: role } : { type: 'all' },
          subject, html,
        }),
      })
      const r = await res.json()
      if (res.ok) toast.success(`${t('em.sentOk')} — ${r.sent}/${r.total}${r.failed ? ` (${r.failed} ${t('em.failed')})` : ''}`)
      else toast.error(r.error || t('c.error'))
    } catch { toast.error(t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10 carsai-page-in" data-testid="admin-email">
      {/* cabeçalho editorial */}
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.settings')}</p>
        <h1 className="carsai-h2">{t('em.title')}</h1>
        <p className="text-sm text-muted-foreground">{t('em.sub')}</p>
      </div>

      {!smtpReady && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm flex flex-col gap-2">{t('em.notConfigured')}
          <Button variant="outline" onClick={() => void runDigest()} disabled={busy} data-testid="email-run-digest" className="rounded-full w-full sm:w-auto">
            <CalendarClock className="w-4 h-4 mr-1.5" /> {t('ad.digestNow')}
          </Button>
          <span>{t('em.smtpHint')}</span>
        </div>
      )}

      {/* v2.55 — X-2: pré-visualizar o digest de um utilizador antes de enviar */}
      <div className="carsai-surface"><CardContent className="p-6 space-y-3" data-testid="digest-preview">
        <p className="carsai-label">{t('ad.digestPreviewT')}</p>
        <p className="text-xs text-muted-foreground">{t('ad.digestPreviewHint')}</p>
        <Input value={prevQ} onChange={(e) => setPrevQ(e.target.value)} placeholder={t('ad.digestPreviewSearch')} data-testid="digest-preview-search" className="rounded-xl" />
        {prevMatches.length > 0 && (
          <div className="carsai-surface overflow-hidden divide-y divide-border/70">
            {prevMatches.map((u) => (
              <button key={u.id} onClick={() => void previewDigest(u.id)} disabled={prevBusy} className="w-full text-left px-3 py-2 text-sm hover:bg-secondary/60 flex items-center gap-2 disabled:opacity-50" data-testid="digest-preview-user">
                <UserAvatar name={u.full_name || u.email} className="w-6 h-6 text-[10px] shrink-0" />
                <span className="truncate">{u.full_name || u.email}</span>
                <span className="ml-auto text-xs text-muted-foreground shrink-0">{u.role}</span>
              </button>
            ))}
          </div>
        )}
        {prevBusy && <div className="py-2 text-center"><Loader2 className="w-4 h-4 animate-spin inline-block text-muted-foreground" /></div>}
        {prevResult && !prevBusy && (
          <div className="rounded-xl border p-3 space-y-3" data-testid="digest-preview-result">
            <p className="text-xs text-muted-foreground">
              {prevResult.user.name} · {t(prevResult.digest_freq === 'monthly' ? 'pf.digestMonthly' : prevResult.digest_freq === 'off' ? 'pf.digestOff' : 'pf.digestWeekly')}
            </p>
            {prevResult.student && (
              <div>
                <p className="font-medium text-sm">{t('ad.digestStud')}</p>
                <ul className="list-disc pl-5 text-sm space-y-1 mt-1">
                  {prevResult.student.items.map((i, k) => <li key={k}>{i}</li>)}
                </ul>
              </div>
            )}
            {prevResult.instructor && (
              <div>
                <p className="font-medium text-sm">{t('ad.digestInstr')}</p>
                <ul className="list-disc pl-5 text-sm space-y-1 mt-1">
                  {prevResult.instructor.items.map((i, k) => <li key={k}>{i}</li>)}
                </ul>
              </div>
            )}
            {!prevResult.student && !prevResult.instructor && <p className="text-sm text-muted-foreground">{t('ad.digestPreviewNone')}</p>}
            <p className="text-xs text-muted-foreground">{t('ad.digestPreviewFoot')}</p>
          </div>
        )}
      </CardContent></div>

      <div className="carsai-surface"><CardContent className="p-6 space-y-4">
        <p className="carsai-label">{t('em.composeT')}</p>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>{t('em.recipients')}</Label>
            <Select value={selType} onValueChange={(v) => setSelType(v as typeof selType)}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('em.allUsers')}</SelectItem>
                <SelectItem value="role">{t('em.byRole')}</SelectItem>
                <SelectItem value="list">{t('em.customList')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {selType === 'role' && (
            <div>
              <Label>{t('c.role')}</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">{t('r.student')}</SelectItem>
                  <SelectItem value="instructor">{t('r.instructor')}</SelectItem>
                  <SelectItem value="admin">{t('r.admin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        {selType === 'list' && (
          <div className="space-y-2">
            <Label>{t('em.customList')}</Label>
            {/* v2.38: seleção por lista de utilizadores com checkboxes */}
            <UserPickList users={users} selected={selected} onChange={setSelected} heightClass="h-64" />
            <div>
              <Label className="text-xs text-muted-foreground">{t('em.extraEmails')}</Label>
              <Input value={extra} onChange={(e) => setExtra(e.target.value)} className="mt-1" placeholder="externo@gmail.com, outro@empresa.co.mz" dir="ltr" />
            </div>
          </div>
        )}
        <div><Label>{t('em.subject')}</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1.5" /></div>
        <div>
          <Label>{t('em.message')}</Label>
          <div className="mt-1.5"><RichEditor value={html} onChange={setHtml} minHeight={180} variant="full" /></div>
        </div>
        <p className="text-xs text-muted-foreground">{t('em.maxNote')}</p>
        <Button onClick={send} disabled={busy} className="w-full rounded-full" data-testid="email-send">
          <Send className="w-4 h-4 mr-1.5" /> {busy ? t('em.sending') : t('em.send')}
        </Button>
      </CardContent></div>
    </div>
  )
}

// ─── v2.38: Colaboração — logotipos base64 (colaboradores no herói, patrocinadores no rodapé) ───
interface BrandLogoRow {
  id?: string; kind: string; name: string; logo_base64: string | null
  link_url: string; sort_order: number; is_active: boolean
}
export function BrandLogosAdmin() {
  const { t } = useI18n()
  const [kind, setKind] = useState<'collab' | 'sponsor'>('collab')
  const [items, setItems] = useState<(BrandLogoRow & { id: string })[] | null>(null)
  const [edit, setEdit] = useState<BrandLogoRow | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.data<BrandLogoRow & { id: string }>({ op: 'select', table: 'brand_logos', order: { col: 'sort_order', ascending: true }, limit: 200 })
      .then((r) => setItems((r.data as unknown as (BrandLogoRow & { id: string })[]) || []))
      .catch(() => setItems([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!edit || !edit.name.trim()) { toast.error(t('c.error')); return }
    setBusy(true)
    try {
      const payload = { kind: edit.kind, name: edit.name.trim(), logo_base64: edit.logo_base64, link_url: edit.link_url.trim() || null, sort_order: Number(edit.sort_order) || 0, is_active: !!edit.is_active }
      if (edit.id) await api.data({ op: 'update', table: 'brand_logos', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'brand_logos', payload })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const del = async (id: string) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try { await api.data({ op: 'delete', table: 'brand_logos', filters: [{ op: 'eq', col: 'id', val: id }] }); load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const list = (items || []).filter((i) => i.kind === kind)
  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10 carsai-page-in" data-testid="admin-collaboration">
      <div className="space-y-1.5">
        <h1 className="carsai-h2"><span className="marker">{t('col.title')}</span></h1>
        <p className="text-sm text-muted-foreground">{t('col.sub')}</p>
      </div>

      <Tabs value={kind} onValueChange={(v) => setKind(v as 'collab' | 'sponsor')}>
        <TabsList className="grid w-full grid-cols-2 rounded-full">
          <TabsTrigger value="collab">{t('col.collabs')}</TabsTrigger>
          <TabsTrigger value="sponsor">{t('col.sponsors')}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="carsai-pill max-w-full">{kind === 'collab' ? t('col.collabHint') : t('col.sponsorHint')}</div>

      <div className="flex justify-end">
        <Button className="rounded-full" onClick={() => setEdit({ kind, name: '', logo_base64: null, link_url: '', sort_order: (list.length + 1) * 10, is_active: true })} data-testid="brand-logo-add">
          <Plus className="w-4 h-4 mr-1.5" /> {t('col.add')}
        </Button>
      </div>

      {!items ? <Loading /> : list.length === 0 ? <Empty icon={Images} title={t('col.empty')} /> : (
        <div className="space-y-2">
          {list.map((it) => (
            <div key={it.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-3.5 flex flex-wrap items-center gap-3">
              {it.logo_base64
                ? <img src={it.logo_base64} alt={it.name} className="h-10 w-20 object-contain rounded-lg border bg-card shrink-0" />
                : <div className="h-10 w-20 rounded-lg border bg-secondary carsai-pattern-bg flex items-center justify-center text-xs text-muted-foreground shrink-0">{t('col.noLogo')}</div>}
              <div className="flex-1 min-w-40">
                <p className="text-sm font-medium truncate">{it.name}</p>
                {it.link_url && <p className="text-xs text-muted-foreground truncate" dir="ltr">{it.link_url}</p>}
              </div>
              <span className="text-xs text-muted-foreground tnum">#{it.sort_order}</span>
              <Badge variant="outline" className={`rounded-full text-[10px] shrink-0 ${it.is_active ? 'text-emerald-600 border-emerald-500/30' : 'text-muted-foreground'}`}>
                {it.is_active ? t('s.published') : t('s.draft')}
              </Badge>
              <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setEdit({ ...it })} aria-label="edit"><Pencil className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="rounded-full text-destructive" onClick={() => del(it.id)} aria-label="delete"><Trash2 className="w-4 h-4" /></Button>
            </CardContent></div>
          ))}
        </div>
      )}

      {/* diálogo editar/adicionar */}
      <Dialog open={!!edit} onOpenChange={(o) => { if (!o) setEdit(null) }}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader className="border-b pb-3"><DialogTitle className="font-display">{edit?.id ? t('col.edit') : t('col.add')}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3.5">
              <div><Label>{t('col.name')} *</Label>
                <Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="mt-1.5" placeholder={t('col.namePh')} data-testid="brand-logo-name" /></div>
              <div className="flex items-center gap-3">
                {edit.logo_base64
                  ? <img src={edit.logo_base64} alt="logo" className="h-12 w-24 object-contain rounded-lg border bg-card" />
                  : <div className="h-12 w-24 rounded-lg border bg-secondary flex items-center justify-center text-xs text-muted-foreground">—</div>}
                <label className="flex items-center gap-2 border rounded-full px-3.5 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
                  <Upload className="w-4 h-4" /> {t('col.upload')}
                  <input type="file" accept="image/*" className="hidden" data-testid="brand-logo-file"
                    onChange={async (e) => { const f = e.target.files?.[0]; if (f) setEdit({ ...edit, logo_base64: await fileToBase64(f, 300) }) }} />
                </label>
                {edit.logo_base64 && <Button size="sm" variant="ghost" className="rounded-full text-destructive" onClick={() => setEdit({ ...edit, logo_base64: null })}>{t('c.remove')}</Button>}
              </div>
              <p className="text-xs text-muted-foreground">{t('col.uploadHint')}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('col.link')}</Label>
                  <Input value={edit.link_url} onChange={(e) => setEdit({ ...edit, link_url: e.target.value })} className="mt-1.5" placeholder="https://…" dir="ltr" /></div>
                <div><Label>{t('col.order')}</Label>
                  <Input type="number" value={String(edit.sort_order)} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) || 0 })} className="mt-1.5" /></div>
              </div>
              <label className="flex items-center gap-2 text-sm"><Switch checked={edit.is_active} onCheckedChange={(v) => setEdit({ ...edit, is_active: v })} /> {t('col.active')}</label>
              <Button className="w-full" onClick={save} disabled={busy} data-testid="brand-logo-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Perfil partilhado ───────────────────────────────────────
// ─── Perfil POR ÁREA (v2.30) ─────────────────────────────────
// Pedido: "A página de perfil é igual em todas as áreas — deveriam ser
// diferentes, com funcionalidades diferentes, dependendo de cada área."
export function ProfilePage() {
  const { profile } = useApp()
  if (!profile) return <Loading />
  if (profile.role === 'admin') return <AdminProfile />
  if (profile.role === 'instructor') return <InstructorProfile />
  return <StudentProfile />
}

// ESTUDANTE: pontos, cursos inscritos (progresso/concluídos), certificados,
// cosméticos equipáveis e colecções
function StudentProfile() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const core = useProfileCore()
  const [courses, setCourses] = useState<(Enrollment & { course_title?: string; thumbnail_base64?: string | null })[] | null>(null)

  useEffect(() => {
    api.view<{ courses: (Enrollment & { course_title?: string; thumbnail_base64?: string | null })[] }>('student_dashboard')
      .then((r) => setCourses(r.data?.courses || [])).catch(() => setCourses([]))
  }, [])

  if (!core) return <Loading />
  const enrolledCount = courses?.length ?? 0
  const completedCount = courses?.filter((c) => c.is_completed).length ?? 0

  return (
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="profile-page">
      <div className="space-y-1.5">
        <h1 className="carsai-h2"><span className="marker">{t('n.profile')}</span></h1>
      </div>

      <ProfileIdentityCard core={core} stats={<>
        <StatCard icon={Star} label={t('gm.myPoints')} value={core.points ?? '—'} tone="amber" />
        <StatCard icon={BookOpen} label={t('st.enrolled')} value={enrolledCount} tone="primary" />
        <StatCard icon={CheckCircle2} label={t('st.completed')} value={completedCount} tone="green" />
        <StatCard icon={Award} label={t('st.certs')} value={core.certs?.length ?? 0} tone="violet" />
        <StatCard icon={ShoppingBag} label={t('pf.cosmetics')} value={core.mine?.items?.length ?? 0} tone="amber" />
      </>} />

      {/* cursos inscritos — em progresso e concluídos */}
      <section data-testid="profile-courses">
        <p className="carsai-label mb-3">{t('n.myCourses')}</p>
        {courses === null ? <Loading /> : courses.length === 0 ? <Empty icon={BookOpen} title={t('pf.noCourses')} action={<Button onClick={() => navigate('courses')}>{t('live.browseCourses')}</Button>} /> : (
          <div className="space-y-2.5">
            {courses.map((e) => (
              <div key={e.id} className="carsai-surface carsai-surface-hover">
                <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <div className="w-16 h-11 rounded-lg overflow-hidden bg-secondary shrink-0">
                    {e.thumbnail_base64 ? <img src={e.thumbnail_base64} alt={e.course_title || ''} className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium line-clamp-1">{e.course_title || '—'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Progress value={e.progress} className="flex-1 h-1.5" />
                      <span className="text-xs font-semibold tabular-nums">{e.progress}%</span>
                    </div>
                  </div>
                  {e.is_completed
                    ? <Badge className="bg-emerald-600 shrink-0"><CheckCircle2 className="w-3 h-3 mr-1" /> {t('st.completed')}</Badge>
                    : <Badge variant="outline" className="text-primary border-primary/40 shrink-0">{t('pf.inProgress')}</Badge>}
                  <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigate('student/learn', { course: e.course_id })}>
                    {e.is_completed ? t('co.viewCourse') : t('st.sugContinue')} <PlayCircle className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </CardContent>
              </div>
            ))}
          </div>
        )}
      </section>

      <MyCosmeticsSection core={core} shopHref="student/shop" />
      <CollectionsSection certs={core.certs} pathCerts={core.pathCerts} badges={core.badges} empty={!(core.certs?.length) && !(core.pathCerts?.length) && core.badges.length === 0 && completedCount === 0} />
      <ProfileEditCard core={core} shopHref="student/shop" />
    </div>
  )
}

// ADMINISTRADOR: a plataforma em números + atalhos para as ferramentas + segurança
function AdminProfile() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const core = useProfileCore()
  const [data, setData] = useState<{
    total_users: number; published_courses: number; total_enrollments: number
    total_revenue: number; pending_payments: number; open_tickets: number
  } | null>(null)

  useEffect(() => {
    api.view<{ total_users: number; published_courses: number; total_enrollments: number; total_revenue: number; pending_payments: number; open_tickets: number }>('admin_dashboard')
      .then((r) => setData(r.data ?? null)).catch(() => setData(null))
  }, [])

  if (!core) return <Loading />
  const tools = [
    { path: 'admin/users', icon: Users, label: t('n.users') },
    { path: 'admin/courses', icon: BookOpen, label: t('n.coursesMgmt') },
    { path: 'admin/payments', icon: Wallet, label: t('n.payments') },
    { path: 'admin/coupons', icon: Coins, label: t('n.coupons') },
    { path: 'admin/notifications', icon: Bell, label: t('n.notifications') },
    { path: 'admin/chatbot', icon: Bot, label: t('ad.chatbotLog') },
    { path: 'admin/database', icon: Database, label: t('n.database') },
    { path: 'admin/logs', icon: ScrollText, label: t('n.logs') },
    { path: 'admin/settings', icon: Settings, label: t('n.settings') },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="profile-page">
      <div className="space-y-1.5">
        <h1 className="carsai-h2"><span className="marker">{t('n.profile')}</span></h1>
      </div>

      <ProfileIdentityCard core={core} stats={<>
        <StatCard icon={Star} label={t('gm.myPoints')} value={core.points ?? '—'} tone="amber" />
        <StatCard icon={Users} label={t('ad.totalUsers')} value={data?.total_users ?? '—'} />
        <StatCard icon={BookOpen} label={t('ad.totalCourses')} value={data?.published_courses ?? '—'} tone="violet" />
        <StatCard icon={Wallet} label={t('ad.totalRevenue')} value={data ? fmtMoney(data.total_revenue) : '—'} tone="green" />
        <StatCard icon={LifeBuoy} label={t('ad.openTickets')} value={data?.open_tickets ?? '—'} tone="amber" />
      </>} />

      {/* ferramentas de administração — atalhos directos */}
      <section data-testid="profile-admin-tools">
        <p className="carsai-label mb-3">{t('pf.adminTools')}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {tools.map((tl) => (
            <button key={tl.path} onClick={() => navigate(tl.path)} className="carsai-surface carsai-surface-hover flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm font-medium text-start">
              <tl.icon className="w-4 h-4 text-primary shrink-0" /> <span className="truncate">{tl.label}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 carsai-surface"><CardContent className="p-4 flex items-start gap-3">
          <span className="seal-outline w-9 h-9 shrink-0 text-emerald-600" aria-hidden><ShieldCheck className="w-4 h-4" /></span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">{t('pf.security')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('pf.mfaHint')}</p>
            <Button size="sm" variant="outline" className="mt-2 rounded-full" onClick={() => navigate('admin/settings')}>{t('n.settings')}</Button>
          </div>
        </CardContent></div>
      </section>

      <MyCosmeticsSection core={core} shopHref="student/shop" />
      <CollectionsSection certs={core.certs} pathCerts={core.pathCerts} badges={core.badges} />
      <ProfileEditCard core={core} shopHref="student/shop" />
    </div>
  )
}

// ─── Depoimentos (moderação) ─────────────────────────────────
interface TestimonialRow {
  id: string; user_id?: string | null; name: string; role?: string | null
  rating: number; content: string; course_id?: string | null; status: string; created_at?: string
}

export function TestimonialsAdmin() {
  const { t } = useI18n()
  const [items, setItems] = useState<TestimonialRow[] | null>(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(() => {
    api.data<TestimonialRow[]>({ op: 'select', table: 'testimonials', order: { col: 'created_at', ascending: false } })
      .then((r) => setItems(r.data || [])).catch(() => setItems([]))
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (row: TestimonialRow, status: string) => {
    try {
      await api.data({ op: 'update', table: 'testimonials', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: { status } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (row: TestimonialRow) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'testimonials', filters: [{ op: 'eq', col: 'id', val: row.id }] })
    load()
  }

  if (!items) return <Loading />
  const list = filter === 'all' ? items : items.filter((x) => x.status === filter)
  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-testimonials">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.comments')}</p>
        <h1 className="carsai-h2">{t('ad.testimonials')}</h1>
      </div>
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="flex-wrap h-auto rounded-full">
          <TabsTrigger value="all">{t('c.all')} ({items.length})</TabsTrigger>
          <TabsTrigger value="pending">{t('s.pending')} ({items.filter((x) => x.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="approved">{t('s.published').toLowerCase()} ({items.filter((x) => x.status === 'approved').length})</TabsTrigger>
          <TabsTrigger value="rejected">{t('s.rejected')} ({items.filter((x) => x.status === 'rejected').length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length === 0 ? <Empty icon={MessageSquareQuote} title={t('team.empty')} /> : (
        <div className="space-y-3">
          {list.map((row) => (
            <div key={row.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{row.name} <span className="font-normal text-muted-foreground">· {row.role || t('tm.student')}</span></p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i <= row.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1.5">{fmtDate(row.created_at)}</span>
                  </div>
                </div>
                <Badge variant={row.status === 'approved' ? 'default' : row.status === 'rejected' ? 'destructive' : 'secondary'}>
                  {row.status === 'approved' ? t('s.published').toLowerCase() : row.status === 'rejected' ? t('s.rejected') : t('s.pending')}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed">“{row.content}”</p>
              <div className="flex gap-2 pt-1 flex-wrap">
                {row.status !== 'approved' && <Button size="sm" onClick={() => setStatus(row, 'approved')}><Check className="w-4 h-4 mr-1" />{t('ad.approve')}</Button>}
                {row.status !== 'rejected' && <Button size="sm" variant="outline" onClick={() => setStatus(row, 'rejected')}><X className="w-4 h-4 mr-1" />{t('ad.reject')}</Button>}
                <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => del(row)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── v2.68 (W-2): Equipa do projecto (cargos, bio e redes sociais) ────────
// CRUD completo; a secção pública vive na página Sobre (public.tsx).
// v2.150.0 (BP): a Equipa passa a ser A PÁGINA DOS MEMBROS do projecto —
//   · CARGO específico por membro (role_title) e o crachá mostra-o na pílula;
//   · CONTA ASSOCIADA ao membro (team_members.user_id, como os parceiros) —
//     o crachá usa o e-mail da conta quando o membro não tem;
//   · CRACHÁS dos MEMBROS vivem AQUI (faixa de modelos + diálogo + descarga
//     por membro, saíram da página de Utilizadores — que segue o CARGO DA
//     CONTA: estudante, formador, admin). Botões sempre EMPILHADOS.
interface TeamMemberRow {
  id: string; name: string; role_title: string; bio: string
  photo_base64?: string | null; email: string; website: string
  linkedin: string; github: string; x_url: string; instagram: string
  user_id?: string | null
  sort_order: number; is_active: boolean; created_at?: string
}

const EMPTY_MEMBER = { name: '', role_title: '', bio: '', photo_base64: '' as string | '', email: '', website: '', linkedin: '', github: '', x_url: '', instagram: '', user_id: '' as string | null, sort_order: 0, is_active: true }

export function TeamAdmin() {
  const { t } = useI18n()
  const { settings } = useApp()
  const brandLogo = useBrandLogo()
  const [items, setItems] = useState<TeamMemberRow[] | null>(null)
  const [usersLite, setUsersLite] = useState<{ id: string; full_name: string; email: string; role: string }[]>([])
  const [edit, setEdit] = useState<typeof EMPTY_MEMBER & { id?: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [dlg, setDlg] = useState(false)
  // v2.150 (BP): crachás dos MEMBROS — diálogo + descarga por membro + faixa
  // do modelo (movidos da página de Utilizadores, que fica só com contas)
  const [badges, setBadges] = useState(false)
  const [badgeBusy, setBadgeBusy] = useState<string | null>(null)
  const [idDesignBusy, setIdDesignBusy] = useState(false)
  const [idPreview, setIdPreview] = useState<IdcardDesign | null>(null)
  const activeIdDesign = idcardDesignOf(String(settings?.idcard_design ?? ''))

  const load = useCallback(() => {
    api.data<TeamMemberRow[]>({ op: 'select', table: 'team_members', order: { col: 'sort_order', ascending: true }, limit: 100 })
      .then((r) => setItems(r.data || [])).catch(() => setItems([]))
  }, [])
  useEffect(() => { load() }, [load])
  useEffect(() => {
    api.view<{ id: string; full_name: string; email: string; role: string }[]>('users_lite')
      .then((r) => setUsersLite(r.data || [])).catch(() => setUsersLite([]))
  }, [])

  // v2.148 (BK): gravar o modelo de crachá escolhido (na hora — a escolha fica
  // na PÁGINA DE GESTÃO dos membros, agora a Equipa)
  const pickIdcardDesign = async (d: IdcardDesign) => {
    setIdDesignBusy(true)
    try {
      await api.data({ op: 'upsert', table: 'site_settings', payload: { key: 'idcard_design', value: d } })
      useApp.setState((st) => ({ settings: { ...st.settings, idcard_design: d } }))
      toast.success(`${t('set.id_' + d)} — ${t('set.inUse')}`)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setIdDesignBusy(false) }
  }

  const save = async () => {
    if (!edit || !edit.name.trim()) return toast.error(t('c.error'))
    setBusy(true)
    try {
      const payload = {
        name: edit.name.trim(), role_title: edit.role_title.trim(), bio: edit.bio.trim(),
        photo_base64: edit.photo_base64 || null,
        email: edit.email.trim(), website: edit.website.trim(),
        linkedin: edit.linkedin.trim(), github: edit.github.trim(),
        x_url: edit.x_url.trim(), instagram: edit.instagram.trim(),
        user_id: edit.user_id || null,
        sort_order: Math.max(0, Math.round(Number(edit.sort_order) || 0)), is_active: edit.is_active,
      }
      if (edit.id) await api.data({ op: 'update', table: 'team_members', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'team_members', payload })
      toast.success(t('c.saved')); setDlg(false); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const del = async (row: TeamMemberRow) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try { await api.data({ op: 'delete', table: 'team_members', filters: [{ op: 'eq', col: 'id', val: row.id }] }); load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!items) return <Loading />
  const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '?'
  const activeMembers = items.filter((m) => m.is_active)
  const accountEmailOf = (uid: string | null | undefined) => usersLite.find((u) => u.id === uid)?.email || ''
  // v2.150 (BO/BJ): marca da PLATAFORMA (nome + logótipo real do upload) —
  // a mesma que os crachás da página de Utilizadores sempre usaram
  const platformInst = (): BadgeInstitution => ({
    id: 'platform',
    name: String(settings.site_name || 'Carsai LMS'),
    logo_base64: brandLogo,
    website: 'carsailms.vercel.app',
    contact_email: String(settings.contact_email || ''),
  })
  // v2.150 (BP): membro da equipa → dados do crachá. Função «admin» (violeta,
  // «Equipa do projecto») + CARGO específico (role_title) na pílula; e-mail do
  // membro, com recurso ao da conta associada; «Membro desde» = adesão à equipa.
  const teamToBadgeMember = (m: TeamMemberRow): BadgeMember => ({
    id: m.id, full_name: m.name, email: m.email || accountEmailOf(m.user_id),
    member_role: 'admin', cargo: m.role_title || null, cohort: null,
    avatar_base64: m.photo_base64 || null, joined_at: m.created_at || null,
  })
  const downloadBadge = async (m: TeamMemberRow) => {
    const inst = platformInst()
    const bm = teamToBadgeMember(m)
    setBadgeBusy(m.id)
    try {
      await downloadBadgePdfOne({ m: bm, c: memberCardCtx(bm, inst, t), institution: inst, design: idcardDesignOf(String(settings?.idcard_design ?? '')), t })
      toast.success(t('orgAcc.badgeDownloadOk'))
    } catch { toast.error(t('c.error')) } finally { setBadgeBusy(null) }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="admin-team">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.users')}</p>
          <h1 className="carsai-h2">{t('team.adminTitle')}</h1>
          <p className="text-sm text-muted-foreground max-w-2xl">{t('team.adminSub')}</p>
        </div>
        {/* v2.150 (BN): botões EMPILHADOS — um abaixo do outro, nunca em linha */}
        <div className="flex flex-col items-stretch sm:items-end gap-2">
          <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setBadges(true)} disabled={activeMembers.length === 0} data-testid="team-badges-open">
            <IdCard className="w-4 h-4 mr-1.5" /> {t('orgAcc.badges')}
          </Button>
          <Button size="sm" className="w-full sm:w-auto" onClick={() => { setEdit({ ...EMPTY_MEMBER }); setDlg(true) }} data-testid="team-new">
            <Plus className="w-4 h-4 mr-1.5" /> {t('team.new')}
          </Button>
        </div>
      </div>
      {/* v2.150 (BP): MODELO DOS CRACHÁS — escolha directa NA PÁGINA DA EQUIPA
          (movido da página de Utilizadores, que fica só com CONTAS por cargo);
          grava na plataforma na hora + prévia «em grande» por modelo */}
      <div className="carsai-surface carsai-surface-hover" data-testid="team-idcard-designs"><CardContent className="p-4">
        <div className="space-y-2">
          <div>
            <p className="carsai-label"><IdCard className="w-4 h-4 text-primary" /> {t('set.idcardTitle')}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{t('set.idcardHint')}</p>
          </div>
          <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => setBadges(true)} disabled={activeMembers.length === 0} data-testid="team-badges-open-strip">
            <IdCard className="w-4 h-4 mr-1.5" /> {t('orgAcc.badges')}
          </Button>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mt-3">
          {IDCARD_DESIGNS.map((d) => {
            const active = d === activeIdDesign
            return (
              <div key={d} className="relative rounded-xl border p-2 text-center transition-all" data-testid={`team-idcard-design-${d}`}
                style={active ? { borderColor: 'var(--primary)', boxShadow: '0 0 0 2px color-mix(in oklab, var(--primary) 30%, transparent)', background: 'color-mix(in oklab, var(--primary) 5%, transparent)' } : undefined}>
                <button type="button" disabled={idDesignBusy} onClick={() => void pickIdcardDesign(d)} className="w-full">
                  <div className="flex justify-center"><IdcardDesignThumb design={d} /></div>
                  <p className={`text-[10px] font-semibold mt-1 ${active ? 'text-primary' : 'text-muted-foreground'}`}>{t(`set.id_${d}`)}</p>
                  {active && <p className="text-[9px] text-sky-500 font-medium">{t('set.inUse')}</p>}
                </button>
                <button type="button" aria-label={t('set.preview')} title={t('set.preview')}
                  className="absolute top-1.5 right-1.5 text-muted-foreground hover:text-primary"
                  onClick={() => setIdPreview(d)} data-testid={`team-idcard-design-preview-${d}`}>
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <IdcardDesignPreviewDialog design={idPreview} open={idPreview === d} onOpenChange={(o) => { if (!o) setIdPreview(null) }} />
              </div>
            )
          })}
        </div>
      </CardContent></div>
      {items.length === 0 ? <Empty icon={Users} title={t('team.empty')} /> : (
        <div className="space-y-3">
          {items.map((m) => {
            const acct = usersLite.find((u) => u.id === m.user_id)
            return (
              <div key={m.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {m.photo_base64
                    ? <img src={m.photo_base64} alt={m.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                    : <span className="w-12 h-12 rounded-full bg-primary/15 text-primary font-bold text-sm flex items-center justify-center shrink-0">{initials(m.name)}</span>}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm">{m.name} {!m.is_active && <Badge variant="secondary" className="ml-1 text-[10px]">{t('s.inactive')}</Badge>}</p>
                    <p className="text-xs text-primary font-medium">{m.role_title || '—'}</p>
                    {m.bio && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{m.bio}</p>}
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[11px] text-muted-foreground">
                      {m.email && <span>{m.email}</span>}
                      {acct && <span className="truncate max-w-48">↔ {acct.full_name || acct.email}</span>}
                      {m.website && <span className="truncate max-w-40">{m.website}</span>}
                      {m.linkedin && <span>LinkedIn</span>}
                      {m.github && <span>GitHub</span>}
                      {m.x_url && <span>X</span>}
                      {m.instagram && <span>Instagram</span>}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => { setEdit({ id: m.id, name: m.name, role_title: m.role_title, bio: m.bio, photo_base64: m.photo_base64 || '', email: m.email, website: m.website, linkedin: m.linkedin, github: m.github, x_url: m.x_url, instagram: m.instagram, user_id: m.user_id || null, sort_order: m.sort_order, is_active: m.is_active }); setDlg(true) }} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(m)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
                {/* v2.150 (BP): crachá DO MEMBRO na própria ficha — botão de
                    largura total ABAIXO do conteúdo (empilhado, nunca em linha) */}
                <Button variant="outline" size="sm" className="w-full mt-3" disabled={!m.is_active || badgeBusy === m.id}
                  onClick={() => void downloadBadge(m)} data-testid={`team-badge-dl-${m.id}`}>
                  {badgeBusy === m.id ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <IdCard className="w-4 h-4 mr-1.5" />}
                  {t('orgAcc.badgeDownload')} · {m.name.split(' ')[0]}
                </Button>
              </CardContent></div>
            )
          })}
        </div>
      )}
      {/* v2.150 (BP): diálogo dos crachás com a marca da PLATAFORMA — só os
          MEMBROS ACTIVOS da equipa (a página de Utilizadores segue contas);
          persist grava o modelo escolhido na plataforma */}
      <MemberIdCardsDialog open={badges} onOpenChange={setBadges} persist
        institution={platformInst()}
        members={activeMembers.map(teamToBadgeMember)} />
      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader><DialogTitle>{edit?.id ? t('team.edit') : t('team.new')}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3">
              <div>
                <Label>{t('team.name')} *</Label>
                <Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="mt-1.5" data-testid="team-name" />
              </div>
              <div>
                <Label>{t('team.roleTitle')}</Label>
                <Input value={edit.role_title} onChange={(e) => setEdit({ ...edit, role_title: e.target.value })} className="mt-1.5" placeholder={t('team.rolePh')} data-testid="team-role" />
              </div>
              {/* v2.150 (BP): CONTA ASSOCIADA ao membro (como os parceiros) —
                  o crachá usa o e-mail da conta quando o membro não tem e a
                  página Sobre liga ao perfil público da conta */}
              <div>
                <Label>{t('pt.linkedUser')}</Label>
                <Select value={edit.user_id || '__none__'} onValueChange={(v) => setEdit({ ...edit, user_id: v === '__none__' ? null : v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent className="max-h-64">
                    <SelectItem value="__none__">{t('pt.noLinkedUser')}</SelectItem>
                    {(usersLite || []).map((u) => (
                      <SelectItem key={u.id} value={u.id}>{u.full_name} ({u.email}) · {u.role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[11px] text-muted-foreground mt-1">{t('team.accountHint')}</p>
              </div>
              <div>
                <Label>{t('team.bio')}</Label>
                <Textarea rows={3} value={edit.bio} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} className="mt-1.5" data-testid="team-bio" />
              </div>
              <div>
                <Label>{t('team.photo')}</Label>
                <Input type="file" accept="image/*" className="mt-1.5" onChange={(e) => { const f = e.target.files?.[0]; if (f) fileToBase64(f, 512).then((b64) => setEdit({ ...edit, photo_base64: b64 })).catch(() => toast.error(t('c.error'))) }} data-testid="team-photo" />
                {edit.photo_base64 && <img src={edit.photo_base64} alt="" className="w-16 h-16 rounded-full object-cover mt-2" />}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>{t('team.email')}</Label>
                  <Input type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} className="mt-1.5" />
                </div>
                <div>
                  <Label>{t('team.website')}</Label>
                  <Input value={edit.website} onChange={(e) => setEdit({ ...edit, website: e.target.value })} className="mt-1.5" placeholder="https://…" dir="ltr" />
                </div>
                <div>
                  <Label>LinkedIn</Label>
                  <Input value={edit.linkedin} onChange={(e) => setEdit({ ...edit, linkedin: e.target.value })} className="mt-1.5" dir="ltr" placeholder="https://linkedin.com/in/…" />
                </div>
                <div>
                  <Label>GitHub</Label>
                  <Input value={edit.github} onChange={(e) => setEdit({ ...edit, github: e.target.value })} className="mt-1.5" dir="ltr" placeholder="https://github.com/…" />
                </div>
                <div>
                  <Label>X (Twitter)</Label>
                  <Input value={edit.x_url} onChange={(e) => setEdit({ ...edit, x_url: e.target.value })} className="mt-1.5" dir="ltr" placeholder="https://x.com/…" />
                </div>
                <div>
                  <Label>Instagram</Label>
                  <Input value={edit.instagram} onChange={(e) => setEdit({ ...edit, instagram: e.target.value })} className="mt-1.5" dir="ltr" placeholder="https://instagram.com/…" />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div>
                  <Label>{t('team.sort')}</Label>
                  <Input type="number" min={0} value={edit.sort_order} onChange={(e) => setEdit({ ...edit, sort_order: Number(e.target.value) })} className="mt-1.5 w-24" />
                </div>
                <label className="flex items-center gap-2 mt-4 text-sm">
                  <Switch checked={edit.is_active} onCheckedChange={(v) => setEdit({ ...edit, is_active: v })} />
                  {t('team.active')}
                </label>
              </div>
              <Button className="w-full" onClick={save} disabled={busy} data-testid="team-save">{busy ? t('c.saving') : t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Parceiros (CRUD + candidaturas) ─────────────────────────
interface PartnerRow {
  id: string; name: string; kind: 'partner' | 'supporter' | 'funder'
  logo_base64?: string | null; website?: string | null; description?: string | null
  sort_order?: number; status: string; created_at?: string
  // v2.34: conta associada + plano (área /partner/*)
  user_id?: string | null; plan?: string; contact_email?: string | null
}
interface ApplicationRow {
  id: string; org_name: string; contact_name?: string | null; email?: string | null
  phone?: string | null; kind: string; message?: string | null; status: string; created_at?: string
}

export function PartnersAdmin() {
  const { t } = useI18n()
  const [items, setItems] = useState<PartnerRow[] | null>(null)
  const [apps, setApps] = useState<ApplicationRow[] | null>(null)
  const [usersLite, setUsersLite] = useState<{ id: string; full_name: string; email: string; role: string }[]>([])
  const [editing, setEditing] = useState<Partial<PartnerRow> | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.data<PartnerRow[]>({ op: 'select', table: 'partners', order: { col: 'sort_order', ascending: true } })
      .then((r) => setItems(r.data || [])).catch(() => setItems([]))
    api.data<ApplicationRow[]>({ op: 'select', table: 'partner_applications', order: { col: 'created_at', ascending: false } })
      .then((r) => setApps(r.data || [])).catch(() => setApps([]))
    api.view<{ id: string; full_name: string; email: string; role: string }[]>('users_lite')
      .then((r) => setUsersLite(r.data || [])).catch(() => setUsersLite([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!editing?.name) return
    setBusy(true)
    try {
      await api.data({
        op: editing.id ? 'update' : 'insert', table: 'partners',
        filters: editing.id ? [{ op: 'eq', col: 'id', val: editing.id }] : undefined,
        payload: {
          name: editing.name, kind: editing.kind || 'partner',
          logo_base64: editing.logo_base64 || null, website: editing.website || null,
          description: editing.description || null, sort_order: Number(editing.sort_order) || 0,
          status: editing.status || 'active',
          // v2.34: associação da conta + plano
          user_id: editing.user_id || null, plan: editing.plan || 'free',
          contact_email: editing.contact_email || null,
        },
      })
      toast.success(t('c.saved')); setEditing(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const del = async (row: PartnerRow) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'partners', filters: [{ op: 'eq', col: 'id', val: row.id }] })
    load()
  }
  const handleApp = async (app: ApplicationRow, status: 'handled') => {
    await api.data({ op: 'update', table: 'partner_applications', filters: [{ op: 'eq', col: 'id', val: app.id }], payload: { status } })
    load()
  }

  if (!items || !apps) return <Loading />
  const kindLabel = (k: string) => (k === 'partner' ? t('pa.kindPartner') : k === 'supporter' ? t('pa.kindSupporter') : t('pa.kindFunder'))
  const newApps = apps.filter((a) => a.status === 'new')

  return (
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="admin-partners">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.users')}</p>
          <h1 className="carsai-h2">{t('ad.partnersMgmt')}</h1>
        </div>
        <Button className="rounded-full" onClick={() => setEditing({ kind: 'partner', status: 'active' })}><Plus className="w-4 h-4 mr-1.5" />{t('c.create')}</Button>
      </div>

      {/* Candidaturas novas */}
      {newApps.length > 0 && (
        <div className="border-amber-500/40 bg-amber-500/5 carsai-surface carsai-surface-hover"><CardContent className="p-4 space-y-3">
          <p className="font-semibold text-sm flex items-center gap-2"><Quote className="w-4 h-4 text-amber-600" /> {t('ad.newApplications')} ({newApps.length})</p>
          {newApps.map((a) => (
            <div key={a.id} className="rounded-xl border bg-background p-3 space-y-1">
              <p className="text-sm font-semibold">{a.org_name} <span className="font-normal text-muted-foreground">· {kindLabel(a.kind)}</span></p>
              <p className="text-xs text-muted-foreground">{a.contact_name || '—'} · {a.email || '—'} · {a.phone || '—'} · {fmtDate(a.created_at)}</p>
              {a.message && <p className="text-sm">“{a.message}”</p>}
              <Button size="sm" variant="outline" onClick={() => handleApp(a, 'handled')}><Check className="w-3.5 h-3.5 mr-1" />{t('ad.markHandled')}</Button>
            </div>
          ))}
        </CardContent></div>
      )}

      {items.length === 0 ? <Empty icon={Handshake} title={t('pa.empty')} /> : (
        <div className="grid sm:grid-cols-2 gap-3">
          {items.map((p) => (
            <div key={p.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4">
              <div className="flex items-center gap-3">
                {p.logo_base64 ? <img src={p.logo_base64} alt={p.name} className="w-10 h-10 rounded-lg object-contain bg-secondary" /> : <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold">{p.name.charAt(0)}</div>}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{kindLabel(p.kind)} · {p.status === 'active' ? t('s.active') : t('s.suspended')}</p>
                  {p.user_id && <p className="text-[11px] text-emerald-600">· {t('pt.hasAccount')} ({t(p.plan === 'premium' ? 'pt.planPremium' : p.plan === 'basic' ? 'pt.planBasic' : 'pt.planFree')})</p>}
                </div>
                <Button size="icon" variant="ghost" onClick={() => setEditing(p)}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(p)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></div>
          ))}
        </div>
      )}

      {/* Editor */}
      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader><DialogTitle>{editing?.id ? t('c.edit') : t('c.create')}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>{t('ad.name')} *</Label><Input value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1.5" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>{t('ad.kind')}</Label>
                  <Select value={editing.kind || 'partner'} onValueChange={(v) => setEditing({ ...editing, kind: v as PartnerRow['kind'] })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="partner">{t('pa.kindPartner')}</SelectItem>
                      <SelectItem value="supporter">{t('pa.kindSupporter')}</SelectItem>
                      <SelectItem value="funder">{t('pa.kindFunder')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>{t('c.status')}</Label>
                  <Select value={editing.status || 'active'} onValueChange={(v) => setEditing({ ...editing, status: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">{t('s.active')}</SelectItem>
                      <SelectItem value="inactive">{t('s.suspended')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>{t('ad.website')}</Label><Input value={editing.website || ''} onChange={(e) => setEditing({ ...editing, website: e.target.value })} className="mt-1.5" placeholder="https://…" /></div>
              <div><Label>{t('ad.description')}</Label><Textarea rows={3} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('ad.sortOrder')}</Label><Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="mt-1.5" /></div>
              {/* v2.34: conta associada + plano — dá acesso à área /partner/* */}
              <div className="rounded-xl border p-3 space-y-3 bg-secondary/30">
                <p className="text-xs font-semibold text-muted-foreground">{t('pt.adminLinkTitle')}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>{t('pt.plan')}</Label>
                    <Select value={editing.plan || 'free'} onValueChange={(v) => setEditing({ ...editing, plan: v })}>
                      <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">{t('pt.planFree')}</SelectItem>
                        <SelectItem value="basic">{t('pt.planBasic')}</SelectItem>
                        <SelectItem value="premium">{t('pt.planPremium')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>{t('pt.contactEmail')}</Label><Input value={editing.contact_email || ''} onChange={(e) => setEditing({ ...editing, contact_email: e.target.value })} className="mt-1.5" dir="ltr" /></div>
                </div>
                <div><Label>{t('pt.linkedUser')}</Label>
                  <Select value={editing.user_id || '__none__'} onValueChange={(v) => setEditing({ ...editing, user_id: v === '__none__' ? null : v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-64">
                      <SelectItem value="__none__">{t('pt.noLinkedUser')}</SelectItem>
                      {(usersLite || []).map((u) => (
                        <SelectItem key={u.id} value={u.id}>{u.full_name} ({u.email}) · {u.role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-muted-foreground mt-1">{t('pt.linkedUserHint')}</p>
                </div>
              </div>
              <div>
                <Label>{t('ad.logo')}</Label>
                <div className="flex items-center gap-2 mt-1.5">
                  <label className="flex-1 cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setEditing({ ...editing, logo_base64: await fileToBase64(f, 300) }) }} />
                    <span className="flex items-center justify-center gap-2 border border-dashed rounded-xl px-4 py-2.5 text-sm text-muted-foreground hover:bg-secondary">
                      <Upload className="w-4 h-4" /> {editing.logo_base64 ? t('dn.proofOk') : t('ad.logoChoose')}
                    </span>
                  </label>
                  {editing.logo_base64 && <img src={editing.logo_base64} alt="" className="w-10 h-10 rounded-lg object-contain bg-secondary" />}
                </div>
              </div>
              <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Doações (confirmação) ───────────────────────────────────
interface DonationRow {
  id: string; donor_name: string; email?: string | null; amount: number; currency: string
  method?: string | null; reference?: string | null; proof_base64?: string | null
  message?: string | null; anonymous: boolean; status: string; created_at?: string
}

export function DonationsAdmin() {
  const { t } = useI18n()
  const [items, setItems] = useState<DonationRow[] | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')
  // v2.167 (EK): câmbio vs MZN — totais e fichas convertem doações noutra moeda
  const [fxRates, setFxRates] = useState<Record<string, number> | null>(null)
  useEffect(() => {
    fetch(apiUrl('/api/fx')).then((r) => r.json()).then((j: { rates?: Record<string, number> }) => setFxRates(j.rates || null)).catch(() => setFxRates(null))
  }, [])
  const toMzn = (amount: number, cur: string) => (cur === 'MZN' || !fxRates ? amount : amount * (fxRates[cur] || 0))

  const load = useCallback(() => {
    api.data<DonationRow[]>({ op: 'select', table: 'donations', order: { col: 'created_at', ascending: false } })
      .then((r) => setItems(r.data || [])).catch(() => setItems([]))
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (row: DonationRow, status: string) => {
    try {
      await api.data({ op: 'update', table: 'donations', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: { status } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (row: DonationRow) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'donations', filters: [{ op: 'eq', col: 'id', val: row.id }] })
    load()
  }

  if (!items) return <Loading />
  const list = filter === 'all' ? items : items.filter((x) => x.status === filter)
  const totals = {
    // v2.167 (EK): total EM MZN — doações noutra moeda entram convertidas (≈)
    confirmed: items.filter((x) => x.status === 'confirmed').reduce((s, x) => s + toMzn(Number(x.amount || 0), x.currency || 'MZN'), 0),
    pending: items.filter((x) => x.status === 'pending').length,
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5 carsai-page-in" data-testid="admin-donations">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.payments')}</p>
        <h1 className="carsai-h2">{t('ad.donationsMgmt')}</h1>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Heart} label={t('dn.raised')} value={fmtMoney(totals.confirmed)} tone="green" />
        <StatCard icon={Wallet} label={t('s.pending')} value={totals.pending} tone="amber" />
      </div>
      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="rounded-full">
          <TabsTrigger value="all">{t('c.all')} ({items.length})</TabsTrigger>
          <TabsTrigger value="pending">{t('s.pending')} ({items.filter((x) => x.status === 'pending').length})</TabsTrigger>
          <TabsTrigger value="confirmed">{t('s.active')} ({items.filter((x) => x.status === 'confirmed').length})</TabsTrigger>
          <TabsTrigger value="rejected">{t('s.rejected')} ({items.filter((x) => x.status === 'rejected').length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length === 0 ? <Empty icon={Heart} title={t('dn.empty')} /> : (
        <div className="space-y-3">
          {list.map((row) => (
            <div key={row.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">
                    {row.anonymous ? t('dn.anon') : row.donor_name}
                    <span className="font-normal text-muted-foreground"> · {row.method || '—'} {row.reference ? `· ${row.reference}` : ''}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{row.email || '—'} · {fmtDate(row.created_at)}</p>
                  {row.message && <p className="text-sm mt-1 text-muted-foreground">“{row.message}”</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary">{fmtMoney(Number(row.amount), row.currency)}</p>
                  {(row.currency || 'MZN') !== 'MZN' && (
                    <p className="text-[11px] text-muted-foreground">≈ {fmtMoney(toMzn(Number(row.amount), row.currency || 'MZN'), 'MZN')}</p>
                  )}
                  <Badge variant={row.status === 'confirmed' ? 'default' : row.status === 'rejected' ? 'destructive' : 'secondary'} className="mt-1">
                    {row.status === 'confirmed' ? t('s.active') : row.status === 'rejected' ? t('s.rejected') : t('s.pending')}
                  </Badge>
                </div>
              </div>
              <div className="flex gap-2 pt-1 flex-wrap">
                {row.status !== 'confirmed' && <Button size="sm" onClick={() => setStatus(row, 'confirmed')}><Check className="w-4 h-4 mr-1" />{t('ad.dnConfirm')}</Button>}
                {row.status !== 'rejected' && <Button size="sm" variant="outline" onClick={() => setStatus(row, 'rejected')}><X className="w-4 h-4 mr-1" />{t('ad.reject')}</Button>}
                {row.proof_base64 && <Button size="sm" variant="ghost" onClick={() => setPreview(row.proof_base64 || null)}><Eye className="w-4 h-4 mr-1" />{t('ad.viewProof')}</Button>}
                <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => del(row)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></div>
          ))}
        </div>
      )}
      <Dialog open={!!preview} onOpenChange={(v) => !v && setPreview(null)}>
        <DialogContent className="max-w-xl rounded-2xl">
          <DialogHeader><DialogTitle>{t('ad.viewProof')}</DialogTitle></DialogHeader>
          {preview && (preview.startsWith('data:image') ? <img src={preview} alt="" className="rounded-xl w-full" /> : <a href={preview} target="_blank" rel="noreferrer" className="text-primary underline">PDF</a>)}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Gamificação (v2.8) — medalhas, pontos e atribuição manual ──
interface BadgeDef { id: string; code: string; name: string; description: string | null; icon: string; points_required: number; auto_award: boolean; shape?: string | null; created_at?: string }
interface GamAdminData {
  total_awarded: number; users_with_points: number
  active_streaks?: number; best_streak?: number
  badge_defs: BadgeDef[]
  awards: { user_id: string; badge_id: string; awarded_at: string; user_name: string; badge_name: string }[]
  top: { user_id: string; points: number; full_name: string }[]
  recent_ledger: { action: string; points: number; created_at: string; user_name: string }[]
}

const EMPTY_BADGE: BadgeDef = { id: '', code: '', name: '', description: '', icon: 'award', points_required: 0, auto_award: true, shape: 'circle' }

// v2.43: GamificationAdmin ficou SÓ com números/leaderboard — a gestão de
// conquistas (catálogo de medalhas + atribuição manual) passou para a página
// dedicada AchievementsAdmin (pedido do produto).
export function GamificationAdmin() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [data, setData] = useState<GamAdminData | null>(null)

  const load = useCallback(() => {
    api.view<GamAdminData>('gamification_admin').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  useEffect(() => { load() }, [load])

  if (!data) return <Loading />

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-gamification">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.overview')}</p>
          <h1 className="carsai-h2">{t('ad.gamTitle')}</h1>
          <p className="text-sm text-muted-foreground">{t('ad.gamSubtitle')}</p>
        </div>
        <Button variant="outline" onClick={() => navigate('admin/achievements')} data-testid="goto-achievements-admin"><Medal className="w-4 h-4 mr-2" /> {t('ad.achievements')}</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Sparkles} label={t('ad.gamTotalPoints')} value={data.total_awarded} tone="amber" />
        <StatCard icon={Users} label={t('ad.gamUsers')} value={data.users_with_points} tone="primary" />
        <StatCard icon={Medal} label={t('ad.gamBadgeCount')} value={data.badge_defs?.length || 0} tone="violet" />
        <StatCard icon={Flame} label={t('ad.gamStreaks')} value={data.best_streak ? `${data.active_streaks || 0} · ${data.best_streak}` : '0'} tone="red" />
      </div>

      {/* Top 10 + últimas concessões */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="carsai-surface carsai-surface-hover"><CardContent className="p-5 space-y-2">
          <h2 className="font-semibold">{t('ad.gamTop')}</h2>
          {data.top.length === 0 ? <p className="text-sm text-muted-foreground">{t('c.noData')}</p> : data.top.map((u, i) => (
            <div key={u.user_id} className="flex items-center gap-2 text-sm">
              <span className="w-6 text-center stat-num text-muted-foreground tnum">#{i + 1}</span>
              <span className="flex-1 truncate">{u.full_name}</span>
              <span className="font-semibold text-primary">{u.points}</span>
            </div>
          ))}
        </CardContent></div>
        <div className="carsai-surface carsai-surface-hover"><CardContent className="p-5 space-y-2">
          <h2 className="font-semibold">{t('ad.gamRecent')}</h2>
          {data.recent_ledger.length === 0 ? <p className="text-sm text-muted-foreground">{t('c.noData')}</p> : data.recent_ledger.slice(0, 10).map((l, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className="flex-1 truncate">{l.user_name} · {l.action}</span>
              <span className="text-xs text-muted-foreground">{fmtDate(l.created_at)}</span>
              <span className="font-semibold text-green-600">+{l.points}</span>
            </div>
          ))}
        </CardContent></div>
      </div>
    </div>
  )
}

// ─── v2.43: CONQUISTAS — página dedicada (S-9): catálogo completo de medalhas
// com ícone/forma reais, CRUD e atribuição manual (saíram do GamificationAdmin)
export function AchievementsAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<GamAdminData | null>(null)
  const [users, setUsers] = useState<Profile[]>([])
  const [form, setForm] = useState<BadgeDef | null>(null)
  const [manual, setManual] = useState({ userId: '', badgeId: '' })

  const load = useCallback(() => {
    api.view<GamAdminData>('gamification_admin').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  useEffect(() => {
    load()
    api.view<Profile[]>('users_admin').then((r) => setUsers(r.data || [])).catch(() => {})
  }, [load])

  const saveBadge = async () => {
    if (!form || !form.name || !form.code) return toast.error(t('c.error'))
    const payload = { code: form.code.trim().toLowerCase(), name: form.name, description: form.description || null, icon: form.icon || 'award', points_required: Number(form.points_required) || 0, auto_award: !!form.auto_award, shape: form.shape || 'circle' }
    try {
      if (form.id) await api.data({ op: 'update', table: 'badges', filters: [{ op: 'eq', col: 'id', val: form.id }], payload })
      else await api.data({ op: 'insert', table: 'badges', payload })
      toast.success(t('c.saved'))
      setForm(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const delBadge = async (b: BadgeDef) => {
    if (!(await askConfirm({ message: t('c.confirmDelete'), danger: true }))) return
    try {
      await api.data({ op: 'delete', table: 'badges', filters: [{ op: 'eq', col: 'id', val: b.id }] })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const awardManual = async () => {
    if (!manual.userId || !manual.badgeId) return toast.error(t('c.error'))
    try {
      await api.data({ op: 'insert', table: 'user_badges', payload: { user_id: manual.userId, badge_id: manual.badgeId } })
      toast.success(t('c.saved'))
      setManual({ userId: '', badgeId: '' }); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.51 — B-3: fechar o pódio do mês anterior manualmente (mesma lógica do cron)
  // v2.56 — Y-2: o mesmo para o pódio ANUAL (ano anterior, badge própria)
  const [closing, setClosing] = useState(false)
  const closePeriod = async (mode: 'monthly' | 'annual') => {
    setClosing(true)
    try {
      const r = await fetch(`/api/cron/category-champions${mode === 'annual' ? '?mode=annual' : ''}`, { method: 'POST' })
      const j = await r.json() as { error?: string; champions?: number; status?: string; period?: string }
      if (j.error) throw new Error(j.error)
      toast.success(j.status === 'already_closed'
        ? (mode === 'annual' ? t('pod.yearAlreadyClosed') : t('pod.alreadyClosed'))
        : `${mode === 'annual' ? t('pod.yearClosedToast') : t('pod.closedToast')} (${j.champions ?? 0} · ${j.period ?? ''})`)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setClosing(false) }
  }

  if (!data) return <Loading />

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-achievements">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="space-y-1.5">
          <p className="eyebrow">{t('n.overview')}</p>
          <h1 className="carsai-h2">{t('ad.achievements')}</h1>
          <p className="text-sm text-muted-foreground">{t('ac.adminSubtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* v2.51 — B-3: fechar o mês anterior do pódio por categoria (idempotente) */}
          <Button variant="outline" onClick={() => void closePeriod('monthly')} disabled={closing} data-testid="podium-close-month">
            {closing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Crown className="w-4 h-4 mr-2" />} {t('pod.closeMonthBtn')}
          </Button>
          {/* v2.56 — Y-2: fechar o ANO anterior do pódio (idempotente, badge própria) */}
          <Button variant="outline" onClick={() => void closePeriod('annual')} disabled={closing} data-testid="podium-close-year">
            {closing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Crown className="w-4 h-4 mr-2" />} {t('pod.closeYearBtn')}
          </Button>
          <Button onClick={() => setForm({ ...EMPTY_BADGE })}><Plus className="w-4 h-4 mr-2" /> {t('ad.gamNewBadge')}</Button>
        </div>
      </div>

      {/* Atribuição manual */}
      <div className="carsai-surface carsai-surface-hover"><CardContent className="p-5 space-y-3">
        <h2 className="font-semibold">{t('ad.gamAwardManual')}</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <Select value={manual.userId} onValueChange={(v) => setManual({ ...manual, userId: v })}>
            <SelectTrigger><SelectValue placeholder={t('ad.gamSelectUser')} /></SelectTrigger>
            <SelectContent>
              {users.map((u) => <SelectItem key={u.id} value={u.id}>{u.full_name} ({u.email})</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={manual.badgeId} onValueChange={(v) => setManual({ ...manual, badgeId: v })}>
            <SelectTrigger><SelectValue placeholder={t('ad.gamSelectBadge')} /></SelectTrigger>
            <SelectContent>
              {(data.badge_defs || []).map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button onClick={awardManual} disabled={!manual.userId || !manual.badgeId}><Award className="w-4 h-4 mr-2" /> {t('ad.gamAward')}</Button>
        </div>
      </CardContent></div>

      {/* Catálogo de medalhas — com ícone e forma reais */}
      <div className="space-y-3">
        <h2 className="font-semibold text-lg">{t('ad.gamBadgesTitle')} ({(data.badge_defs || []).length})</h2>
        {(data.badge_defs || []).length === 0 ? (
          <Empty icon={Medal} title={t('c.noData')} />
        ) : (
          <div className="carsai-surface overflow-hidden divide-y divide-border/70">
            {data.badge_defs.map((b) => (
              <div key={b.id} className="flex items-center gap-3 p-3 text-sm flex-wrap">
                <div
                  className="w-9 h-9 bg-amber-500 text-white flex items-center justify-center shrink-0"
                  style={badgeShapeStyle((b as { shape?: string | null }).shape || 'circle')}
                >
                  <BadgeIcon icon={b.icon} className="w-[18px] h-[18px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{b.name} <span className="text-xs text-muted-foreground font-normal">({b.code})</span></p>
                  <p className="text-xs text-muted-foreground truncate">{b.description || '—'}{b.points_required > 0 ? ` · ${t('ad.gamFrom')} ${b.points_required} ${t('gm.pts')}` : ''}</p>
                </div>
                {b.auto_award && <Badge variant="secondary">{t('ad.gamAuto')}</Badge>}
                <Button size="sm" variant="ghost" onClick={() => setForm({ ...b, description: b.description || '', shape: (b as { shape?: string | null }).shape || 'circle' })}><Pencil className="w-4 h-4" /></Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => void delBadge(b)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor de medalha — ícones NOVOS (v2.43) + forma */}
      <Dialog open={!!form} onOpenChange={(v) => !v && setForm(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{form?.id ? t('ad.gamEditBadge') : t('ad.gamNewBadge')}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <div><Label>{t('ad.gamCode')} *</Label>
                <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="ex: points_5000" disabled={!!form.id} /></div>
              <div><Label>{t('ad.gamName')} *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div><Label>{t('ad.gamDesc')}</Label>
                <Textarea rows={2} value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>{t('ad.gamIcon')}</Label>
                  <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.keys(BADGE_ICONS).map((ic) => (
                        <SelectItem key={ic} value={ic}><span className="inline-flex items-center gap-1.5"><BadgeIcon icon={ic} className="w-3.5 h-3.5" /> {ic}</span></SelectItem>
                      ))}
                    </SelectContent>
                  </Select></div>
                <div><Label>{t('ac.shape')}</Label>
                  <Select value={form.shape || 'circle'} onValueChange={(v) => setForm({ ...form, shape: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BADGE_SHAPES.map((s) => <SelectItem key={s} value={s}>{t(`ac.shape_${s}`)}</SelectItem>)}
                    </SelectContent>
                  </Select></div>
                <div><Label>{t('ad.gamPointsReq')}</Label>
                  <Input type="number" value={form.points_required} onChange={(e) => setForm({ ...form, points_required: Number(e.target.value) })} /></div>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.auto_award} onCheckedChange={(v) => setForm({ ...form, auto_award: v })} />
                <Label>{t('ad.gamAuto')}</Label>
              </div>
              <Button className="w-full" onClick={saveBadge}><Check className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// v2.23: Bolsas por mérito — descontos/inscrição grátis por pontos, streak e conclusões
// ─────────────────────────────────────────────────────────────
interface MeritRule {
  id: string; name: string; description?: string | null
  kind: 'percent' | 'free'; percent: number
  min_points: number; min_streak: number; min_courses: number
  scope: 'all' | 'course'; course_id?: string | null
  status: number; starts_at?: string | null; ends_at?: string | null
}

export function MeritAdmin() {
  const { t } = useI18n()
  const [rules, setRules] = useState<MeritRule[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState<Partial<MeritRule>>({ name: '', kind: 'percent', percent: 25, min_points: 0, min_streak: 0, min_courses: 0, scope: 'all', status: 1 })
  const [editing, setEditing] = useState<string | null>(null)
  // v2.23: pré-visualização de elegibilidade (admin testa outro utilizador)
  const [testCourse, setTestCourse] = useState('')
  const [testUser, setTestUser] = useState('')
  const [testResult, setTestResult] = useState<{ eligible: boolean; kind?: string | null; percent?: number; rule_name?: string | null; stats?: { points: number; streak: number; completed: number } } | null>(null)
  const [testing, setTesting] = useState(false)

  const load = useCallback(() => {
    api.data<MeritRule[]>({ op: 'select', table: 'merit_rules', order: { col: 'created_at', ascending: false } })
      .then((r) => setRules((r.data as unknown as MeritRule[]) || []))
      .catch(() => setRules([]))
    api.data<Course[]>({ op: 'select', table: 'courses', order: { col: 'created_at', ascending: false } })
      .then((r) => setCourses((r.data as unknown as Course[]) || []))
      .catch(() => setCourses([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!form.name?.trim()) return toast.error(t('c.error'))
    const payload = {
      name: form.name.trim().slice(0, 120),
      description: form.description?.trim().slice(0, 400) || null,
      kind: form.kind || 'percent',
      percent: Number(form.percent) || 0,
      min_points: Number(form.min_points) || 0,
      min_streak: Number(form.min_streak) || 0,
      min_courses: Number(form.min_courses) || 0,
      scope: form.scope || 'all',
      course_id: form.scope === 'course' ? (form.course_id || null) : null,
      status: form.status ?? 1,
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
    }
    try {
      if (editing) {
        await api.data({ op: 'update', table: 'merit_rules', filters: [{ op: 'eq', col: 'id', val: editing }], payload })
        setEditing(null)
      } else {
        await api.data({ op: 'insert', table: 'merit_rules', payload })
      }
      toast.success(t('c.saved'))
      setForm({ name: '', kind: 'percent', percent: 25, min_points: 0, min_streak: 0, min_courses: 0, scope: 'all', status: 1 })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const edit = (r: MeritRule) => {
    setEditing(r.id)
    setForm({ ...r })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const del = async (r: MeritRule) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    await api.data({ op: 'delete', table: 'merit_rules', filters: [{ op: 'eq', col: 'id', val: r.id }] })
    load()
  }

  const toggle = async (r: MeritRule) => {
    await api.data({ op: 'update', table: 'merit_rules', filters: [{ op: 'eq', col: 'id', val: r.id }], payload: { status: r.status ? 0 : 1 } })
    load()
  }

  const runTest = async () => {
    if (!testCourse || !testUser.trim()) return
    setTesting(true)
    setTestResult(null)
    try {
      const r = await api.meritCheck(testCourse, testUser.trim())
      setTestResult(r)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setTesting(false) }
  }

  if (!rules) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="admin-merit">
      <div className="space-y-1.5">
        <p className="eyebrow">{t('n.overview')}</p>
        <h1 className="carsai-h2">{t('merit.title')}</h1>
        <p className="text-sm text-muted-foreground max-w-2xl">{t('merit.subtitle')}</p>
      </div>

      {/* formulário */}
      <div className="carsai-surface carsai-surface-hover"><CardContent className="p-4 space-y-3">
        <p className="carsai-label">{editing ? t('merit.edit') : t('merit.new')}</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>{t('merit.name')}</Label>
            <Input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" data-testid="merit-name" /></div>
          <div><Label>{t('merit.kind')}</Label>
            <Select value={form.kind || 'percent'} onValueChange={(v) => setForm({ ...form, kind: v as 'percent' | 'free' })}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percent">{t('merit.kindPercent')}</SelectItem>
                <SelectItem value="free">{t('merit.kindFree')}</SelectItem>
              </SelectContent>
            </Select></div>
        </div>
        {form.kind === 'percent' && (
          <div className="max-w-xs"><Label>{t('merit.percent')}</Label>
            <Input type="number" min={1} max={100} value={form.percent ?? ''} onChange={(e) => setForm({ ...form, percent: Number(e.target.value) })} className="mt-1" /></div>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1.5">{t('merit.criteria')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div><Label>{t('merit.minPoints')}</Label>
              <Input type="number" min={0} value={form.min_points ?? ''} onChange={(e) => setForm({ ...form, min_points: Number(e.target.value) })} className="mt-1" /></div>
            <div><Label>{t('merit.minStreak')}</Label>
              <Input type="number" min={0} value={form.min_streak ?? ''} onChange={(e) => setForm({ ...form, min_streak: Number(e.target.value) })} className="mt-1" /></div>
            <div><Label>{t('merit.minCourses')}</Label>
              <Input type="number" min={0} value={form.min_courses ?? ''} onChange={(e) => setForm({ ...form, min_courses: Number(e.target.value) })} className="mt-1" /></div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{t('merit.criteriaHint')}</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>{t('merit.scope')}</Label>
            <Select value={form.scope || 'all'} onValueChange={(v) => setForm({ ...form, scope: v as 'all' | 'course' })}>
              <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('merit.scopeAll')}</SelectItem>
                <SelectItem value="course">{t('merit.scopeCourse')}</SelectItem>
              </SelectContent>
            </Select></div>
          {form.scope === 'course' && (
            <div><Label>{t('merit.course')}</Label>
              <Select value={form.course_id || ''} onValueChange={(v) => setForm({ ...form, course_id: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={t('n.courses')} /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select></div>
          )}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div><Label>{t('merit.starts')}</Label>
            <Input type="date" value={form.starts_at ? String(form.starts_at).slice(0, 10) : ''} onChange={(e) => setForm({ ...form, starts_at: e.target.value || null })} className="mt-1" dir="ltr" /></div>
          <div><Label>{t('merit.ends')} <span className="text-muted-foreground">({t('c.optional')})</span></Label>
            <Input type="date" value={form.ends_at ? String(form.ends_at).slice(0, 10) : ''} onChange={(e) => setForm({ ...form, ends_at: e.target.value || null })} className="mt-1" dir="ltr" /></div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button onClick={save} data-testid="merit-save"><Save className="w-4 h-4 mr-1.5" /> {editing ? t('c.save') : t('merit.new')}</Button>
          {editing && <Button variant="outline" onClick={() => { setEditing(null); setForm({ name: '', kind: 'percent', percent: 25, min_points: 0, min_streak: 0, min_courses: 0, scope: 'all', status: 1 }) }}>{t('c.cancel')}</Button>}
        </div>
      </CardContent></div>

      {/* lista */}
      {rules.length === 0 ? (
        <Empty icon={GraduationCap} title={t('merit.empty')} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {rules.map((r) => (
            <div key={r.id} className="carsai-surface carsai-surface-hover"><CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold truncate">{r.name}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {r.kind === 'free' ? t('merit.kindFree') : `−${r.percent}%`}
                    {' · '}{t('merit.minPoints')}: {r.min_points} · {t('merit.minStreak')}: {r.min_streak} · {t('merit.minCourses')}: {r.min_courses}
                  </p>
                  {r.scope === 'course' && <p className="text-xs mt-1 inline-flex items-center gap-1 bg-secondary rounded px-1.5 py-0.5"><BookOpen className="w-3 h-3" /> {courses.find((c) => c.id === r.course_id)?.title || '—'}</p>}
                  {(r.starts_at || r.ends_at) && <p className="text-xs text-muted-foreground mt-1" dir="ltr">{r.starts_at ? fmtDate(String(r.starts_at)) : '…'} → {r.ends_at ? fmtDate(String(r.ends_at)) : '∞'}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => toggle(r)} title={r.status ? t('s.suspended') : t('s.active')}>
                    {r.status ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-muted-foreground" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => edit(r)}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => del(r)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </CardContent></div>
          ))}
        </div>
      )}

      {/* pré-visualização de elegibilidade */}
      <div className="carsai-surface carsai-surface-hover"><CardContent className="p-4 space-y-3">
        <p className="carsai-label">{t('merit.test')}</p>
        <p className="text-xs text-muted-foreground">{t('merit.testHint')}</p>
        <div className="grid sm:grid-cols-2 gap-2">
          <div><Label>{t('merit.testUser')}</Label>
            <Input value={testUser} onChange={(e) => setTestUser(e.target.value)} className="mt-1" placeholder="id do perfil (uuid)" dir="ltr" data-testid="merit-test-user" /></div>
          <div><Label>{t('merit.course')}</Label>
            <Select value={testCourse} onValueChange={setTestCourse}>
              <SelectTrigger className="mt-1"><SelectValue placeholder={t('n.courses')} /></SelectTrigger>
              <SelectContent>
                {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
              </SelectContent>
            </Select></div>
        </div>
        <Button variant="outline" onClick={runTest} disabled={!testCourse || !testUser.trim() || testing}>
          {testing ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Search className="w-4 h-4 mr-1.5" />} {t('merit.test')}
        </Button>
        {testResult && (
          <div className={`rounded-xl px-3 py-2 text-sm ${testResult.eligible ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-secondary/60 text-muted-foreground'}`} data-testid="merit-test-result">
            {testResult.eligible
              ? `${t('merit.eligible')} — ${testResult.kind === 'free' ? t('merit.kindFree') : `−${testResult.percent}%`} (${testResult.rule_name || '—'})`
              : t('merit.notEligible')}
            {testResult.stats && (
              <p className="text-xs mt-1 text-muted-foreground">{t('merit.minPoints')}: {testResult.stats.points} · {t('merit.minStreak')}: {testResult.stats.streak} · {t('merit.minCourses')}: {testResult.stats.completed}</p>
            )}
          </div>
        )}
      </CardContent></div>
    </div>
  )
}

// ─── Mensagens (v2.58: núcleo partilhado + separador de MODERAÇÃO) ──
export function AdminMessages() {
  return <MessagesChat area="admin" testid="admin-messages" />
}
