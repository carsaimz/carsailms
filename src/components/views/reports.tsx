// Carsai LMS — v2.18: Relatórios (PDF via impressão do browser — ⌘P / Ctrl+P)
// Reutiliza a view de analíticas + listas reais; @media print esconde navegação.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { FileBarChart2, Printer, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fmtMoney, fmtDate } from '@/lib/client'
import { Empty, Loading } from '@/components/lms/shared'
// v3.1: entrada do cabeçalho com Reveal3D — o CORPO do relatório (print-area)
// fica ESTÁTICO: dados que o utilizador LÊ não se movem por estilo, e nada de
// animação pode interferir com a impressão (regra find-animation-opportunities)
import { Reveal3D } from '@/components/motion'
import type { Payment, Certificate, Profile } from '@/lib/types'

interface AnalyticsData {
  total_users: number
  new_users_30: number
  total_enrollments: number
  enrollments_30: number
  completed_courses: number
  total_revenue: number
  revenue_currency: string
  certificates: number
  active_streaks: number
  published_courses: number
  total_courses: number
  quiz_attempts: number
  quiz_avg_score: number
  donations_total: number
  revenue_by_month: { month: string; amount: number }[]
  top_courses: { title: string; students: number }[]
  pay_methods: { method: string; count: number }[]
}

export function ReportsAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [payments, setPayments] = useState<(Payment & { user_name?: string; course_title?: string })[]>([])
  const [users, setUsers] = useState<Profile[]>([])
  const [certs, setCerts] = useState<(Certificate & { student_name?: string; course_title?: string })[]>([])
  const [loading, setLoading] = useState(true)
  const [generated, setGenerated] = useState<string>('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [an, pays, profs, cs] = await Promise.all([
        api.view<AnalyticsData>('analytics'),
        api.data<Payment & { user_name?: string; course_title?: string }>({ op: 'select', table: 'payments', order: { col: 'created_at', ascending: false }, limit: 200 }),
        api.data<Profile>({ op: 'select', table: 'profiles', order: { col: 'created_at', ascending: false }, limit: 200 }),
        api.view<Certificate & { student_name?: string; course_title?: string }>('certificates_admin'),
      ])
      setData(an.data || null)
      setPayments((pays.data as unknown as (Payment & { user_name?: string; course_title?: string })[]) || [])
      setUsers((profs.data as unknown as Profile[]) || [])
      setCerts((cs.data as unknown as (Certificate & { student_name?: string; course_title?: string })[]) || [])
      setGenerated(new Date().toLocaleString('pt-PT'))
    } catch { toast.error(t('c.error')) } finally { setLoading(false) }
  }, [t])

  useEffect(() => { void load() }, [load])

  if (loading) return <Loading />
  if (!data) return <Empty icon={FileBarChart2} title={t('rep.noData')} />

  const print = () => window.print()
  const cur = data.revenue_currency || 'MZN'

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="admin-reports">
      {/* v3.1: entrada única do cabeçalho (fora da área de impressão) */}
      <Reveal3D preset="rise">
      <div className="flex items-center justify-between gap-3 flex-wrap no-print">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><FileBarChart2 className="w-6 h-6 text-orange-500" /> {t('rep.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('rep.subtitle')}</p>
        </div>
        <Button onClick={print} data-testid="reports-print">
          {<Printer className="w-4 h-4 mr-1.5" />} {t('rep.printPdf')}
        </Button>
      </div>
      </Reveal3D>

      <div className="print-area space-y-6">
        {/* cabeçalho do relatório (só visível na impressão, com marca) */}
        <div className="hidden print:block text-center mb-4">
          <h1 className="text-xl font-bold">Carsai LMS — {t('rep.title')}</h1>
          <p className="text-xs">{generated}</p>
        </div>

        <p className="text-xs text-muted-foreground no-print">{t('rep.generated')}: {generated}</p>

        {/* KPIs */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.kpis')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            {[
              [t('rep.users'), data.total_users],
              [t('rep.newUsers30'), data.new_users_30],
              [t('rep.enrollments'), data.total_enrollments],
              [t('rep.completed'), data.completed_courses],
              [t('rep.revenue'), fmtMoney(data.total_revenue, cur)],
              [t('rep.certificates'), data.certificates],
              [t('rep.quizAvg'), `${data.quiz_avg_score}%`],
              [t('rep.donations'), fmtMoney(data.donations_total, cur)],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-bold mt-0.5">{value}</p>
              </div>
            ))}
          </div>
        </CardContent></Card>

        {/* receita por mês */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.revenueByMonth')}</h2>
          <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1.5">{t('rep.month')}</th><th className="py-1.5">{t('rep.revenue')}</th></tr></thead>
            <tbody>
              {data.revenue_by_month.map((m) => (
                <tr key={m.month} className="border-b last:border-0"><td className="py-1.5">{m.month}</td><td className="py-1.5 font-medium">{fmtMoney(m.amount, cur)}</td></tr>
              ))}
            </tbody>
          </table>
          </div>
        </CardContent></Card>

        {/* top cursos */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.topCourses')}</h2>
          {data.top_courses.length === 0 ? <p className="text-sm text-muted-foreground">—</p> : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1.5">{t('n.courses')}</th><th className="py-1.5">{t('rep.students')}</th></tr></thead>
              <tbody>
                {data.top_courses.map((c) => (
                  <tr key={c.title} className="border-b last:border-0"><td className="py-1.5 truncate max-w-xs">{c.title}</td><td className="py-1.5">{c.students}</td></tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </CardContent></Card>

        {/* pagamentos recentes */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.recentPayments')}</h2>
          {payments.length === 0 ? <p className="text-sm text-muted-foreground">—</p> : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1.5">{t('rep.date')}</th><th className="py-1.5">{t('n.users')}</th><th className="py-1.5">{t('n.courses')}</th><th className="py-1.5">{t('c.value')}</th><th className="py-1.5">{t('c.status')}</th></tr></thead>
              <tbody>
                {payments.slice(0, 30).map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-1.5">{fmtDate(p.created_at)}</td>
                    <td className="py-1.5 truncate max-w-[10rem]">{p.user_name || '—'}</td>
                    <td className="py-1.5 truncate max-w-[12rem]">{p.course_title || '—'}</td>
                    <td className="py-1.5">{fmtMoney(p.amount, p.currency)}</td>
                    <td className="py-1.5">{t(`s.${p.status}`)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </CardContent></Card>

        {/* utilizadores recentes */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.recentUsers')}</h2>
          {users.length === 0 ? <p className="text-sm text-muted-foreground">—</p> : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1.5">{t('rep.name')}</th><th className="py-1.5">{t('c.email')}</th><th className="py-1.5">{t('ad.role')}</th><th className="py-1.5">{t('rep.date')}</th></tr></thead>
              <tbody>
                {users.slice(0, 30).map((u) => (
                  <tr key={u.id} className="border-b last:border-0">
                    <td className="py-1.5 truncate max-w-[10rem]">{u.full_name}</td>
                    <td className="py-1.5 truncate max-w-[14rem]">{u.email}</td>
                    <td className="py-1.5">{t(`ad.role_${u.role}`)}</td>
                    <td className="py-1.5">{fmtDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </CardContent></Card>

        {/* certificados */}
        <Card className="py-0 print-break carsai-card-glow"><CardContent className="p-5">
          <h2 className="font-semibold mb-3">{t('rep.certificatesList')}</h2>
          {certs.length === 0 ? <p className="text-sm text-muted-foreground">—</p> : (
            <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-left text-xs text-muted-foreground"><th className="py-1.5">{t('rep.serial')}</th><th className="py-1.5">{t('rep.student')}</th><th className="py-1.5">{t('n.courses')}</th><th className="py-1.5">{t('rep.date')}</th></tr></thead>
              <tbody>
                {certs.slice(0, 30).map((c) => (
                  <tr key={c.id} className="border-b last:border-0">
                    <td className="py-1.5 font-mono text-xs">{c.serial}</td>
                    <td className="py-1.5 truncate max-w-[10rem]">{c.student_name || '—'}</td>
                    <td className="py-1.5 truncate max-w-[12rem]">{c.course_title || '—'}</td>
                    <td className="py-1.5">{fmtDate(c.issued_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </CardContent></Card>
      </div>

      <p className="text-xs text-muted-foreground no-print flex items-center gap-1.5">
        <Loader2 className="w-3 h-3 hidden" /> {t('rep.printHint')}
      </p>
    </div>
  )
}
