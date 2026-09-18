// Carsai LMS — v2.11: Controlo avançado — Analíticas + Gestão de base de dados (admin)
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import {
  Users, UserPlus, GraduationCap, Award, Flame, BookOpen, Wallet,
  MessageCircle, Heart, BarChart3, Database, RefreshCw, Search, Download, Trash2,
  ChevronLeft, ChevronRight, X, Table2, Lock,
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, PieChart, Pie, Cell,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fmtDateTime, fmtMoney } from '@/lib/client'
import { toCSV, downloadCSV } from '@/lib/csv'
import { Loading, Empty, StatCard } from '@/components/lms/shared'

// ─── Tipos ───────────────────────────────────────────────────
interface AnalyticsData {
  total_users: number; new_users_30: number; total_enrollments: number; enrollments_30: number
  completed_courses: number; total_revenue: number; revenue_currency: string
  certificates: number; active_streaks: number; published_courses: number; total_courses: number
  quiz_attempts: number; quiz_avg_score: number; chat_messages_7d: number; donations_total: number
  series: { date: string; users: number; enrollments: number; lessons: number }[]
  revenue_by_month: { month: string; amount: number }[]
  users_by_role: { name: string; value: number }[]
  top_courses: { title: string; students: number }[]
  pay_methods: { method: string; count: number }[]
}

interface DbTable { name: string; count: number; readonly: boolean; pk: string }
interface BrowseData {
  rows: Record<string, unknown>[]; count: number; columns: string[]
  page: number; page_size: number
}

const PIE_COLORS = ['#f97316', '#8b5cf6', '#e11d48', '#10b981', '#f59e0b', '#3b82f6']
const BASE64_HINT = '_base64'

// ─── Página de Analíticas ────────────────────────────────────
export function AnalyticsPage() {
  const { t } = useI18n()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    api.view<AnalyticsData>('analytics').then((r) => setData(r.data)).catch(() => setErr(true))
  }, [])

  if (err) return <Empty icon={BarChart3} title={t('an.noData')} />
  if (!data) return <Loading />

  const cur = data.revenue_currency || 'MZN'
  const roles = data.users_by_role.map((r) => ({ name: t(`r.${r.name}`), value: r.value }))
  const maxTop = Math.max(1, ...(data.top_courses || []).map((c) => c.students))

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="admin-analytics">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">{t('an.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('an.subtitle')}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { setData(null); setErr(false); api.view<AnalyticsData>('analytics').then((r) => setData(r.data)).catch(() => setErr(true)) }}>
          <RefreshCw className="w-4 h-4 mr-1.5" /> {t('db.refresh')}
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users} label={t('an.totalUsers')} value={data.total_users} tone="primary" />
        <StatCard icon={UserPlus} label={t('an.newUsers30')} value={data.new_users_30} tone="green" />
        <StatCard icon={GraduationCap} label={t('an.enrollments')} value={data.total_enrollments} sub={`+${data.enrollments_30} · 30d`} tone="violet" />
        <StatCard icon={Wallet} label={t('an.totalRevenue')} value={fmtMoney(data.total_revenue, cur)} tone="amber" />
        <StatCard icon={Award} label={t('an.certificates')} value={data.certificates} tone="red" />
        <StatCard icon={Flame} label={t('an.activeStreaks')} value={data.active_streaks} tone="amber" />
      </div>

      {/* Atividade 30 dias */}
      <Card className="py-0">
        <CardContent className="p-5">
          <h3 className="font-semibold mb-4">{t('an.activity')}</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f97316" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gEnr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gLess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="users" name={t('an.usersSeries')} stroke="#f97316" fill="url(#gUsers)" strokeWidth={2} />
                <Area type="monotone" dataKey="enrollments" name={t('an.enrollSeries')} stroke="#8b5cf6" fill="url(#gEnr)" strokeWidth={2} />
                <Area type="monotone" dataKey="lessons" name={t('an.lessonsSeries')} stroke="#10b981" fill="url(#gLess)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Receita por mês */}
        <Card className="py-0">
          <CardContent className="p-5">
            <h3 className="font-semibold mb-4">{t('an.revenueByMonth')}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />
                  <Bar dataKey="amount" name={t('an.totalRevenue')} fill="#e11d48" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Utilizadores por perfil */}
        <Card className="py-0">
          <CardContent className="p-5">
            <h3 className="font-semibold mb-4">{t('an.usersByRole')}</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={roles} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0}>
                    {roles.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top cursos */}
        <Card className="py-0">
          <CardContent className="p-5 space-y-3">
            <h3 className="font-semibold">{t('an.topCourses')}</h3>
            {(data.top_courses || []).length === 0 && <p className="text-sm text-muted-foreground">{t('an.noData')}</p>}
            {(data.top_courses || []).map((c, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{c.title}</span>
                  <span className="text-muted-foreground shrink-0">{c.students}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-rose-500" style={{ width: `${Math.max(4, (c.students / maxTop) * 100)}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Pagamentos por método + mais métricas */}
        <div className="space-y-6">
          <Card className="py-0">
            <CardContent className="p-5 space-y-2.5">
              <h3 className="font-semibold">{t('an.payMethods')}</h3>
              {(data.pay_methods || []).length === 0 && <p className="text-sm text-muted-foreground">{t('an.noData')}</p>}
              {(data.pay_methods || []).map((m, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    {m.method}
                  </span>
                  <Badge variant="secondary">{m.count}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-4">
            <StatCard icon={BookOpen} label={t('an.publishedCourses')} value={`${data.published_courses}/${data.total_courses}`} tone="primary" />
            <StatCard icon={GraduationCap} label={t('an.completedCourses')} value={data.completed_courses} tone="green" />
            <StatCard icon={Award} label={t('an.quizAvg')} value={`${data.quiz_avg_score}%`} sub={`${data.quiz_attempts} ${t('an.quizAttempts')}`} tone="violet" />
            <StatCard icon={Heart} label={t('an.donations')} value={fmtMoney(data.donations_total, cur)} tone="red" />
          </div>
        </div>
      </div>

      {/* Uso do CarsaiBot */}
      <StatCard icon={MessageCircle} label={t('an.chat7d')} value={data.chat_messages_7d} sub={t('an.chatSub')} tone="primary" />
    </div>
  )
}

// ─── Gestão de base de dados ─────────────────────────────────
function fmtCell(col: string, v: unknown): string {
  if (v === null || v === undefined) return '—'
  if (col.endsWith(BASE64_HINT)) return typeof v === 'string' && v.length > 8 ? `[${Math.round(v.length / 1024)} KB]` : '—'
  if (col.endsWith('_at') || col === 'last_study_date') {
    const d = new Date(String(v))
    if (!isNaN(d.getTime())) return fmtDateTime(d.toISOString())
  }
  if (typeof v === 'object') {
    const s = JSON.stringify(v)
    return s.length > 80 ? s.slice(0, 80) + '…' : s
  }
  const s = String(v)
  return s.length > 90 ? s.slice(0, 90) + '…' : s
}

export function DatabaseAdmin() {
  const { t } = useI18n()
  const [tables, setTables] = useState<DbTable[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [browse, setBrowse] = useState<BrowseData | null>(null)
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [busy, setBusy] = useState(false)
  const [delRow, setDelRow] = useState<Record<string, unknown> | null>(null)

  const loadTables = useCallback(() => {
    api.adminDb<DbTable[]>('tables').then((r) => setTables(r.data)).catch(() => setTables([]))
  }, [])

  useEffect(() => { loadTables() }, [loadTables])

  const loadBrowse = useCallback((table: string, p: number, s: string) => {
    setBusy(true)
    api.adminDb<BrowseData>('browse', { table, page: p, search: s })
      .then((r) => setBrowse(r.data))
      .catch((e) => { toast.error(e.message); setBrowse(null) })
      .finally(() => setBusy(false))
  }, [])

  const selectTable = (name: string) => {
    setSel(name); setPage(0); setSearch(''); setApplied(''); setBrowse(null)
    loadBrowse(name, 0, '')
  }

  const doDelete = () => {
    if (!sel || !delRow) return
    const tbl = tables?.find((x) => x.name === sel)
    const id = String(delRow[tbl?.pk || 'id'] || '')
    api.adminDb('delete', { table: sel, id })
      .then(() => { toast.success(t('db.deleted')); setDelRow(null); loadBrowse(sel, page, applied) })
      .catch((e) => toast.error(e.message))
  }

  const doExport = () => {
    if (!sel) return
    api.adminDb<BrowseData>('export', { table: sel })
      .then((r) => {
        const cols = r.data.columns.map((c) => ({ key: c, label: c }))
        const clean = r.data.rows.map((row) => {
          const o: Record<string, unknown> = {}
          for (const c of r.data.columns) o[c] = c.endsWith(BASE64_HINT) ? '[binário]' : row[c]
          return o
        })
        downloadCSV(`carsai-${sel}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(clean, cols))
        toast.success(t('db.exported'))
      })
      .catch((e) => toast.error(e.message))
  }

  const totalPages = browse ? Math.max(1, Math.ceil(browse.count / browse.page_size)) : 1

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="admin-database">
      <div>
        <h1 className="text-2xl font-bold">{t('db.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('db.subtitle')}</p>
      </div>

      {/* lista de tabelas */}
      {!tables && <Loading />}
      {tables && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {tables.map((tb) => (
            <button key={tb.name} onClick={() => selectTable(tb.name)}
              className={`text-left p-3.5 rounded-xl border transition-colors ${sel === tb.name ? 'border-rose-600/50 bg-rose-600/5' : 'bg-card hover:bg-secondary/60'}`}>
              <div className="flex items-center gap-2 min-w-0">
                {tb.readonly ? <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" /> : <Table2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />}
                <span className="text-sm font-medium truncate">{tb.name}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {tb.count < 0 ? '—' : `${tb.count} ${t('db.rows')}`}
                {tb.readonly ? ` · ${t('db.readonly')}` : ''}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* browser da tabela seleccionada */}
      {sel && (
        <Card className="py-0">
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-semibold flex items-center gap-2">
                <Database className="w-4 h-4 text-rose-600" /> {sel}
                {browse && <Badge variant="secondary">{browse.count} {t('db.rows')}</Badge>}
              </h3>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-8 h-9 w-48 sm:w-60" placeholder={t('db.searchPlaceholder')} value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { const s = search; setApplied(s); setPage(0); loadBrowse(sel, 0, s) } }} />
                </div>
                <Button size="sm" onClick={() => { setApplied(search); setPage(0); loadBrowse(sel, 0, search) }}>{t('c.search')}</Button>
                {applied && (
                  <Button size="sm" variant="ghost" onClick={() => { setSearch(''); setApplied(''); setPage(0); loadBrowse(sel, 0, '') }}>
                    <X className="w-4 h-4" /> {applied}
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={doExport}><Download className="w-4 h-4 mr-1" /> {t('db.export')}</Button>
                <Button size="sm" variant="outline" onClick={() => loadBrowse(sel, page, applied)}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {busy && <Loading />}
            {!busy && browse && browse.rows.length === 0 && <Empty icon={Table2} title={t('db.empty')} />}
            {!busy && browse && browse.rows.length > 0 && (
              <>
                <div className="overflow-x-auto border rounded-xl">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-secondary/60">
                        <th className="px-3 py-2 text-left font-semibold">#</th>
                        {browse.columns.map((c) => <th key={c} className="px-3 py-2 text-left font-semibold whitespace-nowrap">{c}</th>)}
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {browse.rows.map((row, i) => {
                        const pk = tables?.find((x) => x.name === sel)?.pk || 'id'
                        return (
                          <tr key={i} className="border-t hover:bg-secondary/40">
                            <td className="px-3 py-2 text-muted-foreground">{page * browse.page_size + i + 1}</td>
                            {browse.columns.map((c) => (
                              <td key={c} className="px-3 py-2 max-w-56 truncate" title={c.endsWith(BASE64_HINT) ? '' : String(row[c] ?? '')}>
                                {fmtCell(c, row[c])}
                              </td>
                            ))}
                            <td className="px-3 py-2">
                              {!tables?.find((x) => x.name === sel)?.readonly && (
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-rose-600" onClick={() => setDelRow(row)} aria-label={t('db.deleteRow')}>
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between gap-3 flex-wrap text-sm">
                  <span className="text-muted-foreground">{t('db.page')} {browse.page + 1} {t('db.of')} {totalPages}</span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={page === 0}
                      onClick={() => { const p = page - 1; setPage(p); loadBrowse(sel, p, applied) }}>
                      <ChevronLeft className="w-4 h-4 mr-1" /> {t('db.prev')}
                    </Button>
                    <Button size="sm" variant="outline" disabled={page + 1 >= totalPages}
                      onClick={() => { const p = page + 1; setPage(p); loadBrowse(sel, p, applied) }}>
                      {t('db.next')} <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {!sel && tables && tables.length > 0 && <p className="text-sm text-muted-foreground">{t('db.selectTable')}</p>}

      {/* confirmação de eliminação */}
      <Dialog open={!!delRow} onOpenChange={(o) => !o && setDelRow(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('db.deleteRow')}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t('db.confirmDelete')}</p>
          <div className="flex justify-end gap-2 mt-2">
            <Button variant="outline" onClick={() => setDelRow(null)}>{t('c.cancel')}</Button>
            <Button variant="destructive" onClick={doDelete}><Trash2 className="w-4 h-4 mr-1.5" /> {t('c.delete')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
