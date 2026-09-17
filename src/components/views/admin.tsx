// Carsai LMS — Área administrativa
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import {
  LayoutDashboard, Users, BookOpen, Wallet, LifeBuoy, FileText, MessageSquare,
  Star, Tag, Award, Bell, ScrollText, Settings, Plus, Trash2, Pencil, Check, X,
  Eye, Send, Search, Bot, Globe, Smartphone, Landmark, Upload, Coins, MessageCircle, PencilLine,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fmtDateTime, fileToBase64 } from '@/lib/client'
import { Loading, Empty, StatCard, RichEditor, RichContent } from '@/components/lms/shared'
import { AreaShell } from '@/components/views/student'
import type { Profile, Course, Category, Payment, Coupon, Post, Ticket, Review, Certificate, ActivityLog, Comment } from '@/lib/types'

export const ADMIN_NAV = [
  { key: 'n.dashboard', path: 'admin/dashboard', icon: LayoutDashboard },
  { key: 'n.users', path: 'admin/users', icon: Users },
  { key: 'n.coursesMgmt', path: 'admin/courses', icon: BookOpen },
  { key: 'n.categories', path: 'admin/categories', icon: Tag },
  { key: 'n.payments', path: 'admin/payments', icon: Wallet },
  { key: 'n.coupons', path: 'admin/coupons', icon: Coins },
  { key: 'n.certificates', path: 'admin/certificates', icon: Award },
  { key: 'n.reviews', path: 'instructor/reviews', icon: Star },
  { key: 'n.posts', path: 'admin/posts', icon: FileText },
  { key: 'n.comments', path: 'admin/comments', icon: MessageCircle },
  { key: 'n.notifications', path: 'admin/notifications', icon: Bell },
  { key: 'n.tickets', path: 'admin/tickets', icon: LifeBuoy },
  { key: 'n.messages', path: 'student/messages', icon: MessageSquare },
  { key: 'n.logs', path: 'admin/logs', icon: ScrollText },
  { key: 'n.settings', path: 'admin/settings', icon: Settings },
  { key: 'n.wizard', path: 'wizard', icon: Globe },
]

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

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="admin-dashboard">
      <h1 className="text-2xl font-bold">{t('ad.dash')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label={t('ad.totalUsers')} value={data.total_users} sub={`${data.total_students} ${t('r.student')}s · ${data.total_instructors} ${t('r.instructor')}s`} />
        <StatCard icon={BookOpen} label={t('ad.totalCourses')} value={data.total_courses} sub={`${data.published_courses} ${t('s.published').toLowerCase()}`} tone="violet" />
        <StatCard icon={Wallet} label={t('ad.totalRevenue')} value={fmtMoney(data.total_revenue)} tone="green" />
        <StatCard icon={LifeBuoy} label={t('ad.openTickets')} value={data.open_tickets} tone="amber" />
      </div>

      {data.pending_payments > 0 && (
        <Card className="py-0 border-amber-500/40 bg-amber-500/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Wallet className="w-5 h-5 text-amber-600" />
            <p className="text-sm flex-1">{data.pending_payments} {t('ad.pendingPayments').toLowerCase()}</p>
            <Button size="sm" variant="outline" onClick={() => navigate('admin/payments')}>{t('c.view')}</Button>
          </CardContent>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="py-0"><CardContent className="p-6">
          <h3 className="font-semibold mb-4">{t('ad.totalRevenue')}</h3>
          <div className="flex items-end gap-2 h-40">
            {(data.revenue_by_month || []).map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-muted-foreground">{(m.amount / 1000).toFixed(0)}k</span>
                <div className="w-full bg-gradient-to-t from-orange-600 to-orange-400 rounded-t-lg transition-all" style={{ height: `${(m.amount / maxRev) * 100}%` }} />
                <span className="text-[10px] text-muted-foreground">{m.month.slice(5)}</span>
              </div>
            ))}
            {(data.revenue_by_month || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </CardContent></Card>

        <Card className="py-0"><CardContent className="p-6">
          <h3 className="font-semibold mb-4">{t('n.enrollments')}</h3>
          <div className="flex items-end gap-2 h-40">
            {(data.enrollments_by_month || []).map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-muted-foreground">{m.count}</span>
                <div className="w-full bg-gradient-to-t from-rose-600 to-rose-400 rounded-t-lg" style={{ height: `${(m.count / maxEnr) * 100}%` }} />
                <span className="text-[10px] text-muted-foreground">{m.month.slice(5)}</span>
              </div>
            ))}
            {(data.enrollments_by_month || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </CardContent></Card>
      </div>

      <Card className="py-0"><CardContent className="p-6">
        <h3 className="font-semibold mb-4">{t('co.popular')}</h3>
        <div className="space-y-3">
          {(data.top_courses || []).map((c, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm mb-1"><span className="truncate max-w-[80%]">{c.title}</span><span className="font-semibold">{c.students}</span></div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-orange-500 to-rose-500" style={{ width: `${(c.students / maxTop) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </CardContent></Card>
    </div>
  )
}

// ─── Utilizadores ────────────────────────────────────────────
export function UsersAdmin() {
  const { t } = useI18n()
  const [users, setUsers] = useState<(Profile & { enrollments?: number; courses?: number })[] | null>(null)
  const [q, setQ] = useState('')

  const load = useCallback(() => {
    api.view<(Profile & { enrollments?: number; courses?: number })[]>('users_admin').then((r) => setUsers(r.data)).catch(() => setUsers([]))
  }, [])
  useEffect(() => { load() }, [load])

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

  if (!users) return <Loading />
  const filtered = users.filter((u) => (q ? u.full_name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()) : true))

  return (
    <div className="max-w-6xl mx-auto space-y-5" data-testid="admin-users">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('ad.manageUsers')} ({users.length})</h1>
        <div className="relative w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('c.search')} className="pl-9" /></div>
      </div>
      <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
        <table className="w-full text-sm" data-testid="users-table">
          <thead><tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3 font-medium">{t('c.name')}</th>
            <th className="px-4 py-3 font-medium">{t('c.role')}</th>
            <th className="px-4 py-3 font-medium">{t('n.enrollments')}</th>
            <th className="px-4 py-3 font-medium">{t('c.status')}</th>
            <th className="px-4 py-3 font-medium">{t('c.date')}</th>
            <th className="px-4 py-3 font-medium">{t('c.actions')}</th>
          </tr></thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-4 py-3"><p className="font-medium">{u.full_name}</p><p className="text-xs text-muted-foreground">{u.email}</p></td>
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
                <td className="px-4 py-3">{u.role === 'student' ? (u.enrollments || 0) : u.role === 'instructor' ? (u.courses || 0) : '—'}</td>
                <td className="px-4 py-3"><Badge variant={u.status === 'active' ? 'default' : 'destructive'} className={u.status === 'active' ? 'bg-emerald-600' : ''}>{t(`s.${u.status || 'active'}`)}</Badge></td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{fmtDate(u.created_at)}</td>
                <td className="px-4 py-3">
                  <Button size="sm" variant="outline" onClick={() => toggleStatus(u)}>
                    {u.status === 'active' ? t('ad.suspend') : t('ad.activate')}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent></Card>
    </div>
  )
}

// ─── Cursos ──────────────────────────────────────────────────
export function CoursesAdmin() {
  const { t } = useI18n()
  const [courses, setCourses] = useState<(Course & { instructor_name?: string; category_name?: string; total_students?: number; total_lessons?: number })[] | null>(null)

  const load = useCallback(() => {
    api.view<(Course & { instructor_name?: string; category_name?: string; total_students?: number; total_lessons?: number })[]>('courses_admin').then((r) => setCourses(r.data)).catch(() => setCourses([]))
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (c: Course, status: string) => {
    try {
      await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }], payload: { status } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Course) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!courses) return <Loading />
  return (
    <div className="max-w-6xl mx-auto space-y-5" data-testid="admin-courses">
      <h1 className="text-2xl font-bold">{t('ad.manageCourses')} ({courses.length})</h1>
      <div className="space-y-3">
        {courses.map((c) => (
          <Card key={c.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-52">
              <p className="font-semibold">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.instructor_name} · {c.category_name || '—'} · {c.total_lessons || 0} {t('co.lessonsCount')} · {c.total_students || 0} {t('co.students')}</p>
            </div>
            <span className="font-bold text-primary text-sm">{c.is_free ? t('co.free') : fmtMoney(c.discount_price || c.price, c.currency)}</span>
            <Badge variant={c.status === 'published' ? 'default' : c.status === 'pending' ? 'secondary' : c.status === 'rejected' ? 'destructive' : 'outline'}
              className={c.status === 'published' ? 'bg-emerald-600' : ''}>{t(`s.${c.status}`)}</Badge>
            <div className="flex gap-1.5">
              {c.status !== 'published' && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setStatus(c, 'published')}><Check className="w-3.5 h-3.5 mr-1" />{t('ad.approve')}</Button>}
              {c.status === 'pending' && <Button size="sm" variant="destructive" onClick={() => setStatus(c, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('ad.reject')}</Button>}
              {c.status === 'published' && <Button size="sm" variant="outline" onClick={() => setStatus(c, 'draft')}>{t('s.draft')}</Button>}
              <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          </CardContent></Card>
        ))}
      </div>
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

  const save = async () => {
    if (!form.name) return
    const payload = { name: form.name, slug: (form.name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-'), icon: form.icon || 'BookOpen', status: 1 }
    try {
      if (editing) await api.data({ op: 'update', table: 'categories', filters: [{ op: 'eq', col: 'id', val: editing }], payload })
      else await api.data({ op: 'insert', table: 'categories', payload })
      toast.success(t('c.saved'))
      setForm({ name: '', icon: 'BookOpen' }); setEditing(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Category) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'categories', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!cats) return <Loading />
  return (
    <div className="max-w-3xl mx-auto space-y-5" data-testid="admin-categories">
      <h1 className="text-2xl font-bold">{t('n.categories')}</h1>
      <Card className="py-0"><CardContent className="p-4 flex gap-2">
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('ad.catName')} data-testid="category-name" />
        <Button onClick={save}>{editing ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}</Button>
      </CardContent></Card>
      <div className="grid sm:grid-cols-2 gap-3">
        {cats.map((c) => (
          <Card key={c.id} className="py-0"><CardContent className="p-4 flex items-center gap-3">
            <Tag className="w-4 h-4 text-orange-600" />
            <div className="flex-1"><p className="font-medium text-sm">{c.name}</p><p className="text-xs text-muted-foreground">{c.description}</p></div>
            <Button size="icon" variant="ghost" onClick={() => { setEditing(c.id); setForm(c) }}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
          </CardContent></Card>
        ))}
      </div>
    </div>
  )
}

// ─── Pagamentos ──────────────────────────────────────────────
export function PaymentsAdmin() {
  const { t } = useI18n()
  const [pays, setPays] = useState<(Payment & { user_name?: string; course_title?: string })[] | null>(null)
  const [proof, setProof] = useState<string | null>(null)
  const [filter, setFilter] = useState('all')

  const load = useCallback(() => {
    api.view<(Payment & { user_name?: string; course_title?: string })[]>('payments_full').then((r) => setPays(r.data)).catch(() => setPays([]))
  }, [])
  useEffect(() => { load() }, [load])

  const setStatus = async (p: Payment, status: string) => {
    try {
      await api.data({ op: 'update', table: 'payments', filters: [{ op: 'eq', col: 'id', val: p.id }], payload: { status } })
      if (status === 'approved') {
        // criar/atualizar inscrição
        try {
          await api.data({ op: 'insert', table: 'enrollments', payload: { course_id: p.course_id, student_id: p.user_id, status: 'active', progress: 0 } })
        } catch { /* inscrição pode já existir */ }
      }
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!pays) return <Loading />
  const filtered = filter === 'all' ? pays : pays.filter((p) => p.status === filter)

  return (
    <div className="max-w-6xl mx-auto space-y-5" data-testid="admin-payments">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('n.payments')}</h1>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('c.all')}</SelectItem>
            <SelectItem value="pending">{t('s.pending')}</SelectItem>
            <SelectItem value="approved">{t('s.approved')}</SelectItem>
            <SelectItem value="rejected">{t('s.rejected')}</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {filtered.length === 0 ? <Empty icon={Wallet} title={t('st.noPayments')} /> : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <Card key={p.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-52">
                <p className="font-medium text-sm">{p.course_title || '—'}</p>
                <p className="text-xs text-muted-foreground">{p.user_name} · {p.method} · {p.reference || '—'} · {fmtDateTime(p.created_at)}</p>
              </div>
              <span className="font-bold">{fmtMoney(p.amount, p.currency)}</span>
              <Badge variant={p.status === 'approved' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'} className={p.status === 'approved' ? 'bg-emerald-600' : ''}>{t(`s.${p.status}`)}</Badge>
              {p.proof_base64 && <Button size="icon" variant="ghost" onClick={() => setProof(p.proof_base64 || null)} aria-label={t('ad.viewProof')}><Eye className="w-4 h-4" /></Button>}
              {p.status === 'pending' && (
                <div className="flex gap-1.5">
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setStatus(p, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('ad.approve')}</Button>
                  <Button size="sm" variant="destructive" onClick={() => setStatus(p, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('ad.reject')}</Button>
                </div>
              )}
            </CardContent></Card>
          ))}
        </div>
      )}
      <Dialog open={!!proof} onOpenChange={() => setProof(null)}>
        <DialogContent className="max-w-lg"><DialogHeader><DialogTitle>{t('ad.viewProof')}</DialogTitle></DialogHeader>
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
  const [form, setForm] = useState<Partial<Coupon>>({ code: '', discount_percent: 10, max_uses: 100 })

  const load = useCallback(() => {
    api.data<Coupon[]>({ op: 'select', table: 'coupons', order: { col: 'created_at', ascending: false } }).then((r) => setCoupons(r.data || [])).catch(() => setCoupons([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!form.code) return
    try {
      await api.data({ op: 'insert', table: 'coupons', payload: { code: form.code.toUpperCase(), discount_percent: Number(form.discount_percent) || 0, max_uses: Number(form.max_uses) || 100, uses: 0, status: 1 } })
      toast.success(t('c.saved')); setForm({ code: '', discount_percent: 10, max_uses: 100 }); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (c: Coupon) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'coupons', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }

  if (!coupons) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="admin-coupons">
      <h1 className="text-2xl font-bold">{t('ad.manageCoupons')}</h1>
      <Card className="py-0"><CardContent className="p-4 grid grid-cols-1 sm:grid-cols-4 gap-2">
        <Input value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder={t('ad.couponCode')} className="uppercase" />
        <Input type="number" value={form.discount_percent ?? ''} onChange={(e) => setForm({ ...form, discount_percent: Number(e.target.value) })} placeholder={t('ad.discount')} />
        <Input type="number" value={form.max_uses ?? ''} onChange={(e) => setForm({ ...form, max_uses: Number(e.target.value) })} placeholder={t('ad.maxUses')} />
        <Button onClick={save}><Plus className="w-4 h-4 mr-1.5" /> {t('ad.newCoupon')}</Button>
      </CardContent></Card>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {coupons.map((c) => (
          <Card key={c.id} className="py-0"><CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="font-mono font-bold text-lg">{c.code}</p>
              <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </div>
            <p className="text-sm text-muted-foreground">-{c.discount_percent}% · {c.uses}/{c.max_uses} · {c.status ? t('s.active') : t('s.suspended')}</p>
            <div className="h-1.5 bg-secondary rounded-full mt-2 overflow-hidden"><div className="h-full bg-orange-500" style={{ width: `${Math.min(100, (c.uses / Math.max(1, c.max_uses)) * 100)}%` }} /></div>
          </CardContent></Card>
        ))}
      </div>
    </div>
  )
}

// ─── Certificados (admin) ────────────────────────────────────
export function CertificatesAdmin() {
  const { t } = useI18n()
  const [certs, setCerts] = useState<(Certificate & { student_name?: string; course_title?: string })[] | null>(null)
  useEffect(() => {
    api.view<(Certificate & { student_name?: string; course_title?: string })[]>('certificates_admin').then((r) => setCerts(r.data)).catch(() => setCerts([]))
  }, [])
  if (!certs) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="admin-certificates">
      <h1 className="text-2xl font-bold">{t('n.certificates')} ({certs.length})</h1>
      {certs.length === 0 ? <Empty icon={Award} title={t('c.noData')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50 text-left">
              <th className="px-4 py-3 font-medium">{t('r.student')}</th>
              <th className="px-4 py-3 font-medium">{t('n.courses')}</th>
              <th className="px-4 py-3 font-medium">{t('st.certSerial')}</th>
              <th className="px-4 py-3 font-medium">{t('st.issuedAt')}</th>
            </tr></thead>
            <tbody>
              {certs.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{c.student_name}</td>
                  <td className="px-4 py-3">{c.course_title}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.serial}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{fmtDate(c.issued_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Blog admin ──────────────────────────────────────────────
export function PostsAdmin() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [posts, setPosts] = useState<(Post & { author_name?: string; comments_count?: number })[] | null>(null)
  const [dialog, setDialog] = useState<null | Partial<Post>>(null)

  const load = useCallback(() => {
    api.view<(Post & { author_name?: string; comments_count?: number })[]>('posts_admin').then((r) => setPosts(r.data)).catch(() => setPosts([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!dialog || !dialog.title) return
    try {
      const payload = {
        title: dialog.title,
        slug: (dialog.title as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '-' + Math.random().toString(36).slice(2, 5),
        excerpt: dialog.excerpt || '', content: dialog.content || '', status: dialog.status || 'draft',
      }
      if (dialog.id) await api.data({ op: 'update', table: 'posts', filters: [{ op: 'eq', col: 'id', val: dialog.id }], payload })
      else await api.data({ op: 'insert', table: 'posts', payload })
      toast.success(t('c.saved')); setDialog(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const del = async (p: Post) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'posts', filters: [{ op: 'eq', col: 'id', val: p.id }] })
    load()
  }

  if (!posts) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="admin-posts">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('n.posts')}</h1>
        <Button onClick={() => setDialog({ status: 'draft' })}><Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}</Button>
      </div>
      <div className="space-y-3">
        {posts.map((p) => (
          <Card key={p.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-48"><p className="font-medium">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.author_name} · {fmtDate(p.created_at)} · {p.comments_count || 0} {t('bl.comments').toLowerCase()}</p></div>
            <Badge variant={p.status === 'published' ? 'default' : 'outline'} className={p.status === 'published' ? 'bg-emerald-600' : ''}>{t(p.status === 'published' ? 's.published' : 's.draft')}</Badge>
            <Button size="icon" variant="ghost" onClick={() => setDialog(p)}><Pencil className="w-4 h-4" /></Button>
            <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(p)}><Trash2 className="w-4 h-4" /></Button>
          </CardContent></Card>
        ))}
      </div>
      <Dialog open={!!dialog} onOpenChange={(o) => !o && setDialog(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{dialog?.id ? t('c.edit') : t('c.create')}</DialogTitle></DialogHeader>
          {dialog && (
            <div className="space-y-4">
              <div><Label>{t('bl.title')} *</Label><Input value={dialog.title || ''} onChange={(e) => setDialog({ ...dialog, title: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('in.shortDesc')}</Label><Input value={dialog.excerpt || ''} onChange={(e) => setDialog({ ...dialog, excerpt: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('ct.message')}</Label><div className="mt-1.5"><RichEditor value={dialog.content || ''} onChange={(v) => setDialog({ ...dialog, content: v })} /></div></div>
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
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'comments', filters: [{ op: 'eq', col: 'id', val: c.id }] })
    load()
  }
  if (!comments) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="admin-comments">
      <h1 className="text-2xl font-bold">{t('n.comments')} ({comments.length})</h1>
      {comments.length === 0 ? <Empty title={t('c.noData')} /> : (
        <div className="space-y-3">
          {comments.map((c) => (
            <Card key={c.id} className="py-0"><CardContent className="p-4 flex items-start gap-3">
              <div className="flex-1">
                <p className="text-sm"><span className="font-medium">{c.user_name}</span> <span className="text-muted-foreground">· {c.post_title} · {fmtDate(c.created_at)}</span></p>
                <p className="text-sm text-muted-foreground mt-1">{c.body}</p>
              </div>
              <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)}><Trash2 className="w-4 h-4" /></Button>
            </CardContent></Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Notificações / broadcast ────────────────────────────────
export function NotificationsAdmin() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [form, setForm] = useState({ title: '', message: '', target: 'all', userId: '' })
  const [users, setUsers] = useState<Profile[]>([])

  useEffect(() => {
    api.view<Profile[]>('users_admin').then((r) => setUsers(r.data || [])).catch(() => {})
  }, [])

  const send = async () => {
    if (!form.title) return toast.error(t('c.error'))
    try {
      const payload = form.target === 'all'
        ? { user_id: null, title: form.title, message: form.message, type: 'info' }
        : { user_id: form.userId, title: form.title, message: form.message, type: 'info' }
      await api.data({ op: 'insert', table: 'notifications', payload })
      toast.success(t('c.saved'))
      setForm({ title: '', message: '', target: 'all', userId: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5" data-testid="admin-notifications">
      <h1 className="text-2xl font-bold">{t('ad.broadcast')}</h1>
      <Card className="py-0"><CardContent className="p-6 space-y-4">
        <div><Label>{t('ad.notifTitle')} *</Label>
          <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1.5" data-testid="notif-title" /></div>
        <div><Label>{t('ad.notifMsg')}</Label>
          <Textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5" data-testid="notif-message" /></div>
        <div><Label>{form.target === 'all' ? t('ad.sendToAll') : t('ad.sendToUser')}</Label>
          <Select value={form.target} onValueChange={(v) => setForm({ ...form, target: v })}>
            <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('ad.sendToAll')}</SelectItem>
              <SelectItem value="user">{t('ad.sendToUser')}</SelectItem>
            </SelectContent>
          </Select></div>
        {form.target === 'user' && (
          <Select value={form.userId} onValueChange={(v) => setForm({ ...form, userId: v })}>
            <SelectTrigger><SelectValue placeholder={t('ad.user')} /></SelectTrigger>
            <SelectContent>
              {users.filter((u) => u.id !== profile?.id).map((u) => <SelectItem key={u.id} value={u.id}>{u.full_name} ({u.email})</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <Button className="w-full" onClick={send} data-testid="notif-send"><Send className="w-4 h-4 mr-2" /> {t('c.send')}</Button>
      </CardContent></Card>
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
    <div className="max-w-4xl mx-auto space-y-5" data-testid="admin-tickets">
      <h1 className="text-2xl font-bold">{t('n.tickets')} ({tickets.filter((x) => x.status !== 'closed').length} {t('s.open').toLowerCase()})</h1>
      <div className="space-y-3">
        {tickets.map((tk) => (
          <Card key={tk.id} className="py-0 cursor-pointer hover:shadow-md transition-shadow" onClick={() => openTicket(tk.id)}>
            <CardContent className="p-4 flex flex-wrap items-center gap-3">
              <LifeBuoy className="w-5 h-5 text-orange-600" />
              <div className="flex-1 min-w-48"><p className="font-medium text-sm">{tk.subject}</p>
                <p className="text-xs text-muted-foreground">{tk.user_name} · {tk.category} · {fmtDate(tk.created_at)}</p></div>
              <Badge variant="outline" className={tk.priority === 'high' ? 'text-rose-600 border-rose-300' : ''}>{t(`st.${tk.priority}`)}</Badge>
              <Badge variant={tk.status === 'open' ? 'secondary' : tk.status === 'answered' ? 'default' : 'outline'} className={tk.status === 'answered' ? 'bg-emerald-600' : ''}>{t(`s.${tk.status}`)}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{detail?.subject}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {(detail?.replies || []).map((r, i) => (
              <div key={i} className={`rounded-xl px-4 py-3 text-sm ${r.is_admin ? 'bg-orange-500/10' : 'bg-secondary'}`}>
                <p className="text-xs font-semibold mb-1">{r.is_admin ? '🔑 Suporte' : String(detail?.user_name || '')} · {fmtDate(String(r.created_at))}</p>
                {String(r.body)}
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('st.reply')} data-testid="ticket-reply-input" />
              <Button onClick={sendReply}><Send className="w-4 h-4" /></Button>
            </div>
            <Button variant="outline" className="w-full" onClick={() => detail && closeTicket(detail)}>{t('s.closed')}</Button>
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
  useEffect(() => {
    api.view<ActivityLog[]>('logs_admin').then((r) => setLogs(r.data)).catch(() => setLogs([]))
  }, [])
  if (!logs) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="admin-logs">
      <h1 className="text-2xl font-bold">{t('ad.logs')}</h1>
      <Card className="py-0"><CardContent className="p-0 max-h-[70vh] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-background"><tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3 font-medium">{t('c.date')}</th>
            <th className="px-4 py-3 font-medium">{t('ad.user')}</th>
            <th className="px-4 py-3 font-medium">{t('ad.action')}</th>
            <th className="px-4 py-3 font-medium">{t('ad.details')}</th>
          </tr></thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b last:border-0">
                <td className="px-4 py-2.5 text-xs text-muted-foreground whitespace-nowrap">{fmtDateTime(l.created_at)}</td>
                <td className="px-4 py-2.5">{l.user_name || '—'}</td>
                <td className="px-4 py-2.5"><Badge variant="outline" className="font-mono text-[10px]">{l.action}</Badge></td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">{l.details}</td>
              </tr>
            ))}
            {logs.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-muted-foreground">{t('c.noData')}</td></tr>}
          </tbody>
        </table>
      </CardContent></Card>
    </div>
  )
}

// ─── Configurações ───────────────────────────────────────────
export function SettingsAdmin() {
  const { t } = useI18n()
  const { settings, loadSettings } = useApp()
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [busy, setBusy] = useState(false)
  const [logo, setLogo] = useState<string | null>(null)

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
  const methods = (form.payment_methods as { name: string; details: string; icon?: string }[]) || []

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10" data-testid="admin-settings">
      <h1 className="text-2xl font-bold">{t('ad.generalSettings')}</h1>

      <Tabs defaultValue="general">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="general">{t('n.overview')}</TabsTrigger>
          <TabsTrigger value="payments">{t('ad.paymentMethods')}</TabsTrigger>
          <TabsTrigger value="chatbot"><Bot className="w-3.5 h-3.5 mr-1" />{t('ad.chatbot')}</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card className="py-0"><CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              {logo ? <img src={logo} alt="logo" className="w-14 h-14 rounded-xl object-cover" />
                : <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-white font-bold text-xl">C</div>}
              <label className="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
                <Upload className="w-4 h-4" /> Logo
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) upd('logo_base64', await fileToBase64(f, 300)) }} />
              </label>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>{t('ad.siteName')}</Label><Input value={String(form.site_name || '')} onChange={(e) => upd('site_name', e.target.value)} className="mt-1.5" /></div>
              <div><Label>{t('ad.tagline')}</Label><Input value={String(form.site_tagline || '')} onChange={(e) => upd('site_tagline', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div><Label>Description</Label><Textarea rows={2} value={String(form.site_description || '')} onChange={(e) => upd('site_description', e.target.value)} /></div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>Email</Label><Input value={String(form.contact_email || '')} onChange={(e) => upd('contact_email', e.target.value)} className="mt-1.5" /></div>
              <div><Label>{t('c.phone')}</Label><Input value={String(form.contact_phone || '')} onChange={(e) => upd('contact_phone', e.target.value)} className="mt-1.5" /></div>
              <div><Label>WhatsApp</Label><Input value={String(form.whatsapp || '')} onChange={(e) => upd('whatsapp', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div><Label>Facebook</Label><Input value={String(form.facebook || '')} onChange={(e) => upd('facebook', e.target.value)} className="mt-1.5" /></div>
              <div><Label>Instagram</Label><Input value={String(form.instagram || '')} onChange={(e) => upd('instagram', e.target.value)} className="mt-1.5" /></div>
              <div><Label>YouTube</Label><Input value={String(form.youtube || '')} onChange={(e) => upd('youtube', e.target.value)} className="mt-1.5" /></div>
            </div>
            <div><Label>{t('n.terms')}</Label><div className="mt-1.5"><RichEditor value={String(form.terms_content || '')} onChange={(v) => upd('terms_content', v)} minHeight={120} /></div></div>
            <div><Label>{t('n.privacy')}</Label><div className="mt-1.5"><RichEditor value={String(form.privacy_content || '')} onChange={(v) => upd('privacy_content', v)} minHeight={120} /></div></div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card className="py-0"><CardContent className="p-6 space-y-4">
            {methods.map((m, i) => (
              <div key={i} className="grid sm:grid-cols-[auto_1fr_1fr_auto] gap-2 items-center">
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
                <Input value={m.details} onChange={(e) => { const arr = [...methods]; arr[i] = { ...m, details: e.target.value }; upd('payment_methods', arr) }} placeholder="Número / detalhes" />
                <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => upd('payment_methods', methods.filter((_, x) => x !== i))}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            <Button variant="outline" onClick={() => upd('payment_methods', [...methods, { name: '', details: '', icon: 'Smartphone' }])}>
              <Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}
            </Button>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="chatbot" className="mt-4">
          <Card className="py-0"><CardContent className="p-6 space-y-4" data-testid="chatbot-settings">
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.chatbot_enabled !== false} onCheckedChange={(v) => upd('chatbot_enabled', v)} /> {t('ad.chatbotOn')}</label>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>{t('ad.provider')}</Label>
                <Select value={String(form.chatbot_provider || 'zai')} onValueChange={(v) => upd('chatbot_provider', v)}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="zai">Z.ai (GLM) — integrado</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                    <SelectItem value="groq">Groq</SelectItem>
                    <SelectItem value="openrouter">OpenRouter</SelectItem>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                    <SelectItem value="custom">Custom (OpenAI-compatível)</SelectItem>
                  </SelectContent>
                </Select></div>
              <div><Label>{t('ad.model')}</Label>
                <Input value={String(form.chatbot_model || '')} onChange={(e) => upd('chatbot_model', e.target.value)} className="mt-1.5" placeholder="gpt-4o-mini / llama-3.3-70b / gemini-2.0-flash" /></div>
            </div>
            <p className="text-xs text-muted-foreground -mt-1">{t('ad.providerHint')}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label>{t('ad.apiKey')}</Label>
                <Input type="password" value={String(form.chatbot_api_key || '')} onChange={(e) => upd('chatbot_api_key', e.target.value)} className="mt-1.5" placeholder="sk-…" /></div>
              <div><Label>{t('ad.baseUrl')}</Label>
                <Input value={String(form.chatbot_base_url || '')} onChange={(e) => upd('chatbot_base_url', e.target.value)} className="mt-1.5" placeholder="https://meu-proxy.com/v1" /></div>
            </div>
            <div><Label>{t('ad.sysPrompt')}</Label>
              <Textarea rows={3} value={String(form.chatbot_system_prompt || '')} onChange={(e) => upd('chatbot_system_prompt', e.target.value)} className="mt-1.5" /></div>
            <div><Label>{t('ad.sources')}</Label>
              <Textarea rows={4} value={String(form.chatbot_sources || '')} onChange={(e) => upd('chatbot_sources', e.target.value)} className="mt-1.5" placeholder={t('ad.sourcesHint')} data-testid="chatbot-sources" />
              <p className="text-xs text-muted-foreground mt-1">{t('ad.sourcesHint')}</p></div>
            <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SaveIcon() {
  return <Check className="w-4 h-4 mr-2" />
}

// ─── Perfil partilhado ───────────────────────────────────────
export function ProfilePage() {
  const { t } = useI18n()
  const { profile, loadSession } = useApp()
  const [form, setForm] = useState({ full_name: '', phone: '', bio: '' })
  const [avatar, setAvatar] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({ full_name: profile.full_name || '', phone: (profile as Profile).phone || '', bio: (profile as Profile).bio || '' })
      setAvatar(profile.avatar_base64 || null)
    }
  }, [profile])

  if (!profile) return <Loading />
  const save = async () => {
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: profile.id }], payload: { ...form, avatar_base64: avatar } })
      await loadSession()
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6" data-testid="profile-page">
      <h1 className="text-2xl font-bold">{t('n.profile')}</h1>
      <Card className="py-0"><CardContent className="p-6 space-y-4">
        <div className="flex items-center gap-4">
          {avatar ? <img src={avatar} alt="avatar" className="w-16 h-16 rounded-2xl object-cover" />
            : <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 text-white font-bold text-2xl flex items-center justify-center uppercase">{profile.full_name?.charAt(0)}</div>}
          <label className="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
            <Upload className="w-4 h-4" /> Avatar
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAvatar(await fileToBase64(f, 300)) }} />
          </label>
        </div>
        <div><Label>{t('c.name')}</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1.5" /></div>
        <div><Label>{t('c.email')}</Label><Input value={profile.email} disabled className="mt-1.5 opacity-60" /></div>
        <div><Label>{t('c.phone')}</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1.5" /></div>
        <div><Label>Bio</Label><Textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="mt-1.5" /></div>
        <Button onClick={save} disabled={busy} className="w-full"><SaveIcon /> {t('c.save')}</Button>
      </CardContent></Card>
    </div>
  )
}
