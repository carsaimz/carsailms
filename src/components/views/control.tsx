// Carsai LMS — v3.2 «SELO & ARCO»: Controlo avançado — Analíticas + Gestão de base de dados (admin)
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import {
  Users, UserPlus, GraduationCap, Award, Flame, BookOpen, Wallet,
  MessageCircle, Heart, BarChart3, Database, RefreshCw, Search, Download, Trash2,
  ChevronLeft, ChevronRight, X, Table2, Lock, Pencil, Plus, Save, Terminal, Play, Wrench,
  Copy, Check, Eraser, Settings2, ChevronDown, KeyRound, Minus, AlertTriangle,
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
} from 'recharts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fmtDateTime, fmtMoney } from '@/lib/client'
import { toCSV, downloadCSV } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Loading, Empty, StatCard } from '@/components/lms/shared'
import { ChartGuard } from '@/components/lms/chart-guard'

// ─── Tipos ───────────────────────────────────────────────────────
interface AnalyticsData {
  total_users: number; new_users_30: number; total_enrollments: number; enrollments_30: number
  completed_courses: number; total_revenue: number; revenue_currency: string
  certificates: number; active_streaks: number; published_courses: number; total_courses: number
  quiz_attempts: number; quiz_avg_score: number; chat_messages_7d: number; donations_total: number
  series: { date: string; users: number; enrollments: number; lessons: number }[]
  series_window?: '30d' | 'all'
  revenue_by_month: { month: string; amount: number }[]
  revenue_window?: '6m' | '12m'
  users_by_role: { name: string; value: number }[]
  top_courses: { title: string; students: number }[]
  pay_methods: { method: string; count: number }[]
}

interface DbTable { name: string; count: number; readonly: boolean; pk: string }
interface BrowseData {
  rows: Record<string, unknown>[]; count: number; columns: string[]
  page: number; page_size: number; scanned?: number
}

// «SELO & ARCO»: família quente da casa (vermelhão · ouro · floresta · tinta azul · âmbar · argila)
const PIE_COLORS = ['#b8432a', '#c99a45', '#45775a', '#4b6285', '#d9a13f', '#8a5a3b']
const C_USERS = '#b8432a' // vermelhão
const C_ENR = '#c99a45' // ouro
const C_LESS = '#45775a' // floresta
const C_REV = '#b8432a'
const BASE64_HINT = '_base64'

// v2.123: SQL de criação do RPC exec_sql — cópia EXACTA do bloco do
// supabase/schema.sql (mantém em sincronia se o schema mudar). Serve de
// BOOTSTRAP quando a ligação postgres falha (host directo só-IPv6): basta
// colar no SQL Editor do painel do Supabase.
const EXEC_SQL_SNIPPET = `create or replace function public.exec_sql(query text, max_rows int default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  q text := btrim(coalesce(query, ''));
  cur refcursor;
  rec record;
  rows jsonb := '[]'::jsonb;
  n int := 0;
  lim int := greatest(coalesce(max_rows, 500), 1);
  first_word text;
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
begin
  -- v2.186: guard tolerante — service_role via GUC do PostgREST; pg directo/
  -- pooler/Management API via session_user (postgres). anon continua bloqueado.
  if coalesce(jwt_role, '') not in ('service_role', 'postgres')
     and coalesce(session_user, '') not in ('service_role', 'postgres') then
    raise exception 'exec_sql: apenas o serviço pode executar SQL (usa a chave de serviço)';
  end if;
  if q = '' then
    raise exception 'exec_sql: consulta vazia';
  end if;
  first_word := q;
  loop
    first_word := ltrim(first_word);
    exit when first_word = '';
    if left(first_word, 2) = '--' then
      if strpos(first_word, chr(10)) = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, chr(10)) + 1); end if;
    elsif left(first_word, 2) = '/*' then
      if strpos(first_word, '*/') = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, '*/') + 2); end if;
    else
      exit;
    end if;
  end loop;
  first_word := lower(split_part(coalesce(first_word, ' '), ' ', 1));
  if first_word in ('select', 'with', 'table', 'values', 'show') then
    open cur for execute q;
    loop
      fetch cur into rec;
      exit when not found;
      rows := rows || to_jsonb(rec);
      n := n + 1;
      exit when n >= lim;
    end loop;
    close cur;
    return jsonb_build_object('kind', 'select', 'rows', rows, 'count', n, 'truncated', (n >= lim));
  else
    execute q;
    return jsonb_build_object('kind', 'exec', 'ok', true);
  end if;
exception
  when others then
    begin
      if cur%isopen then close cur; end if;
    exception when others then null;
    end;
    raise;
end;
$$;

revoke all on function public.exec_sql(text, integer) from public;
revoke all on function public.exec_sql(text, integer) from anon;
revoke all on function public.exec_sql(text, integer) from authenticated;
grant execute on function public.exec_sql(text, integer) to service_role;`
const copyExecSql = async (): Promise<boolean> => {
  try { await navigator.clipboard.writeText(EXEC_SQL_SNIPPET); return true } catch { return false }
}

// v2.87.1: nota discreta mostrada pelo ChartGuard quando um gráfico falha no dispositivo
function ChartFallback({ msg, hint }: { msg: string; hint?: string }) {
  return (
    <div className="h-64 flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed text-center px-4">
      <span className="seal-outline w-12 h-12"><BarChart3 className="w-5 h-5" /></span>
      <p className="text-sm text-muted-foreground">{msg}</p>
      {hint ? <p className="text-xs text-muted-foreground/80 max-w-sm break-words">{hint}</p> : null}
    </div>
  )
}

// v2.88: nota centrada no espaço do gráfico quando o período não tem registos —
// o gráfico «vazio» (linha plana a zero / sem barras) parecia partido; agora explica-se
function ChartEmptyNote({ lines }: { lines: string[] }) {
  return (
    <div className="h-64 flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed text-center px-4">
      <span className="seal-outline w-12 h-12"><BarChart3 className="w-5 h-5" /></span>
      <p className="text-sm text-muted-foreground">{lines[0]}</p>
      {lines[1] ? <p className="text-xs text-muted-foreground/80 break-words">{lines[1]}</p> : null}
    </div>
  )
}

// v2.16: tipo de campo para o editor de linhas
export type FieldKind = 'bool' | 'num' | 'json' | 'b64' | 'text'
function kindOf(col: string, v: unknown): FieldKind {
  if (col.endsWith(BASE64_HINT)) return 'b64'
  if (typeof v === 'boolean') return 'bool'
  if (typeof v === 'number') return 'num'
  if (v !== null && v !== undefined && typeof v === 'object') return 'json'
  if (v === undefined && (col.startsWith('is_') || col.startsWith('has_') || col === 'anonymous' || col === 'auto_award')) return 'bool'
  return 'text'
}

/** cabeçalho editorial «SELO & ARCO» */
function AreaHead({ icon: Icon, title, sub, actions }: {
  icon: React.ComponentType<{ className?: string }>
  title: React.ReactNode
  sub?: string
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="eyebrow">Carsai</p>
        <h1 className="text-2xl font-bold mt-2 flex items-center gap-2.5 flex-wrap">
          <span className="seal-outline w-9 h-9 shrink-0"><Icon className="w-4 h-4" /></span>
          <span className="min-w-0">{title}</span>
        </h1>
        {sub && <p className="text-sm text-muted-foreground mt-1">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

// ─── Página de Analíticas ────────────────────────────────────
// ─── v2.111: SELECTOR DE TIPO DE GRÁFICO (regra: «mudar entre tipos: linha,
// pizza, barras») — SVG inline (os nomes LineChart/AreaChart/PieChart já
// pertencem ao recharts neste ficheiro) + persistência por gráfico.
type ChartKind = 'area' | 'line' | 'bar' | 'pie'

const KindAreaIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M4 16l4-6 4 3 5-8v11z" fill="currentColor" fillOpacity="0.15" /><path d="M4 16l4-6 4 3 5-8" />
  </svg>
)
const KindLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M4 16l4-6 4 3 5-8" />
  </svg>
)
const KindBarIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
    <path d="M3 20h18" /><path d="M7 20v-8M12 20V6M17 20v-5" />
  </svg>
)
const KindPieIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    <circle cx="12" cy="12" r="9" /><path d="M12 3v9l6.5 6.2" />
  </svg>
)

const KIND_ICONS: Record<ChartKind, React.ComponentType<{ className?: string }>> = {
  area: KindAreaIcon, line: KindLineIcon, bar: KindBarIcon, pie: KindPieIcon,
}

function ChartKindPicker({ value, onChange, kinds, testid }: {
  value: ChartKind; onChange: (k: ChartKind) => void; kinds: ChartKind[]; testid?: string
}) {
  const { t } = useI18n()
  return (
    <div className="inline-flex rounded-full border bg-secondary/40 p-1 gap-0.5" data-testid={testid}>
      {kinds.map((k) => {
        const Icon = KIND_ICONS[k]
        return (
          <button key={k} type="button" onClick={() => onChange(k)}
            aria-label={t(`an.chart_${k}`)} title={t(`an.chart_${k}`)}
            className={'w-8 h-8 rounded-full flex items-center justify-center transition-colors ' + (value === k ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground')}
            data-testid={`chart-kind-${k}`}>
            <Icon className="w-4 h-4" />
          </button>
        )
      })}
    </div>
  )
}

export function AnalyticsPage() {
  const { t } = useI18n()
  const [data, setData] = useState<AnalyticsData | null>(null)
  // v2.63: mostra a CAUSA real quando as analíticas falham (antes: só "sem dados")
  const [err, setErr] = useState('')
  // v2.111: tipo de gráfico escolhível (área/linha/barras/pizza)
  const [actKind, setActKind] = useState<ChartKind>('area')
  const [revKind, setRevKind] = useState<ChartKind>('bar')
  const [roleKind, setRoleKind] = useState<ChartKind>('pie')
  const loadAnalytics = () => {
    api.view<AnalyticsData>('analytics')
      .then((r) => { setData(r.data); setErr('') })
      .catch((e) => setErr(e instanceof Error ? e.message : 'error'))
  }
  useEffect(() => { loadAnalytics() }, [])

  if (err) return <Empty icon={BarChart3} title={t('an.noData')} action={<p className="text-xs text-muted-foreground max-w-md break-words">{err}</p>} />
  if (!data) return <Loading />

  const cur = data.revenue_currency || 'MZN'
  const roles = data.users_by_role.map((r) => ({ name: t(`r.${r.name}`), value: r.value }))
  const maxTop = Math.max(1, ...(data.top_courses || []).map((c) => c.students))
  // v2.88: transparência quando o período não tem registos — gráfico «vazio» deixa
  // de parecer partido: mostra uma nota com os totais históricos (dos cartões KPI)
  const seriesLen = (data.series || []).length
  const actEmpty = seriesLen === 0 || (data.series || []).every((d) => !d.users && !d.enrollments && !d.lessons)
  const actAll = data.series_window === 'all' && !actEmpty
  const revEmpty = (data.revenue_by_month || []).every((m) => !m.amount)

  return (
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="admin-analytics">
      <AreaHead icon={BarChart3} title={t('an.title')} sub={t('an.subtitle')} actions={
        <Button variant="outline" size="sm" className="rounded-full" onClick={loadAnalytics}>
          <RefreshCw className="w-4 h-4 mr-1.5" /> {t('db.refresh')}
        </Button>
      } />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Users} label={t('an.totalUsers')} value={data.total_users} tone="primary" />
        <StatCard icon={UserPlus} label={t('an.newUsers30')} value={data.new_users_30} tone="green" />
        <StatCard icon={GraduationCap} label={t('an.enrollments')} value={data.total_enrollments} sub={`+${data.enrollments_30} · 30d`} tone="violet" />
        <StatCard icon={Wallet} label={t('an.totalRevenue')} value={fmtMoney(data.total_revenue, cur)} tone="amber" />
        <StatCard icon={Award} label={t('an.certificates')} value={data.certificates} tone="red" />
        <StatCard icon={Flame} label={t('an.activeStreaks')} value={data.active_streaks} tone="amber" />
      </div>

      {/* Atividade 30 dias — v2.87.1: ChartGuard (gráfico morto ≠ página morta) + sem animação (rAF de WebView lento/aba ao fundo deixava o gráfico invisível) */}
      <section className="carsai-surface rounded-2xl">
        <div className="p-5">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h3 className="font-semibold">{t(actAll ? 'an.activityAll' : 'an.activity')}</h3>
            <ChartKindPicker value={actKind} onChange={setActKind} kinds={['area', 'line', 'bar']} testid="chart-kind-activity" />
          </div>
          <ChartGuard fallback={<ChartFallback msg={t('an.chartsFail')} hint={t('an.chartsFailHint')} />}>
          {actEmpty ? (
            <ChartEmptyNote lines={[t('an.noDataPeriod'), `${t('an.totalUsers')}: ${data.total_users} · ${t('an.enrollments')}: ${data.total_enrollments}`]} />
          ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {actKind === 'area' ? (
                <AreaChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={seriesLen > 15 ? 4 : 0} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                  <Area type="monotone" dataKey="users" name={t('an.usersSeries')} stroke={C_USERS} fill={C_USERS} fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                  <Area type="monotone" dataKey="enrollments" name={t('an.enrollSeries')} stroke={C_ENR} fill={C_ENR} fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                  <Area type="monotone" dataKey="lessons" name={t('an.lessonsSeries')} stroke={C_LESS} fill={C_LESS} fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                </AreaChart>
              ) : actKind === 'line' ? (
                <LineChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={seriesLen > 15 ? 4 : 0} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                  <Line type="monotone" dataKey="users" name={t('an.usersSeries')} stroke={C_USERS} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                  <Line type="monotone" dataKey="enrollments" name={t('an.enrollSeries')} stroke={C_ENR} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                  <Line type="monotone" dataKey="lessons" name={t('an.lessonsSeries')} stroke={C_LESS} strokeWidth={2} isAnimationActive={false} dot={seriesLen <= 12 ? { r: 3 } : false} />
                </LineChart>
              ) : (
                <BarChart data={data.series} margin={{ top: 5, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={seriesLen > 15 ? 4 : 0} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip />
                <Legend />
                  <Bar dataKey="users" name={t('an.usersSeries')} fill={C_USERS} radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="enrollments" name={t('an.enrollSeries')} fill={C_ENR} radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  <Bar dataKey="lessons" name={t('an.lessonsSeries')} fill={C_LESS} radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
          )}
          </ChartGuard>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Receita por mês */}
        <section className="carsai-surface rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
              <h3 className="font-semibold">{t(data.revenue_window === '12m' && !revEmpty ? 'an.revenue12' : 'an.revenueByMonth')}</h3>
              <ChartKindPicker value={revKind} onChange={setRevKind} kinds={['bar', 'line', 'area', 'pie']} testid="chart-kind-revenue" />
            </div>
            <ChartGuard fallback={<ChartFallback msg={t('an.chartsFail')} hint={t('an.chartsFailHint')} />}>
            {revEmpty ? (
              <ChartEmptyNote lines={[t('an.noDataPeriod'), `${t('an.totalRevenue')}: ${fmtMoney(data.total_revenue, cur)}`]} />
            ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {revKind === 'bar' ? (
                  <BarChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />
                    <Bar dataKey="amount" name={t('an.totalRevenue')} fill={C_REV} radius={[6, 6, 0, 0]} isAnimationActive={false} minPointSize={3} />
                  </BarChart>
                ) : revKind === 'line' ? (
                  <LineChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />
                    <Line type="monotone" dataKey="amount" name={t('an.totalRevenue')} stroke={C_REV} strokeWidth={2} isAnimationActive={false} dot={{ r: 3 }} />
                  </LineChart>
                ) : revKind === 'area' ? (
                  <AreaChart data={data.revenue_by_month} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />
                    <Area type="monotone" dataKey="amount" name={t('an.totalRevenue')} stroke={C_REV} fill={C_REV} fillOpacity={0.08} strokeWidth={2} isAnimationActive={false} />
                  </AreaChart>
                ) : (
                  <PieChart>
                    <Pie data={data.revenue_by_month.map((m) => ({ name: m.month, value: m.amount }))} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0} isAnimationActive={false}>
                      {(data.revenue_by_month || []).map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => fmtMoney(Number(v), cur)} />
                    <Legend />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>
            )}
            </ChartGuard>
          </div>
        </section>

        {/* Utilizadores por perfil */}
        <section className="carsai-surface rounded-2xl">
          <div className="p-5">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
              <h3 className="font-semibold">{t('an.usersByRole')}</h3>
              <ChartKindPicker value={roleKind} onChange={setRoleKind} kinds={['pie', 'bar']} testid="chart-kind-roles" />
            </div>
            <ChartGuard fallback={<ChartFallback msg={t('an.chartsFail')} hint={t('an.chartsFailHint')} />}>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                {roleKind === 'pie' ? (
                  <PieChart>
                    <Pie data={roles} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} strokeWidth={0} isAnimationActive={false}>
                      {roles.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                ) : (
                  <BarChart data={roles} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={0} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Bar dataKey="value" name={t('an.usersByRole')} fill={C_USERS} radius={[6, 6, 0, 0]} isAnimationActive={false} minPointSize={3} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
            </ChartGuard>
          </div>
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top cursos */}
        <section className="carsai-surface rounded-2xl">
          <div className="p-5 space-y-3">
            <h3 className="font-semibold">{t('an.topCourses')}</h3>
            {(data.top_courses || []).length === 0 && <p className="text-sm text-muted-foreground">{t('an.noData')}</p>}
            {(data.top_courses || []).map((c, i) => (
              <div key={i} className="space-y-1 min-w-0">
                {/* v2.124.1: min-w-0+flex-1 no título — sem isto o flex item não
                    encolhe abaixo do conteúdo (min-width:auto) e um título
                    comprido empurrava a linha para fora do card no telemóvel */}
                <div className="flex items-center justify-between gap-3 text-sm min-w-0">
                  <span className="truncate font-medium min-w-0 flex-1">{c.title}</span>
                  <span className="text-muted-foreground shrink-0 tnum">{c.students}</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, (c.students / maxTop) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pagamentos por método + mais métricas */}
        <div className="space-y-6">
          <section className="carsai-surface rounded-2xl">
            <div className="p-5 space-y-2.5">
              <h3 className="font-semibold">{t('an.payMethods')}</h3>
              {(data.pay_methods || []).length === 0 && <p className="text-sm text-muted-foreground">{t('an.noData')}</p>}
              {(data.pay_methods || []).map((m, i) => (
                <div key={i} className="flex items-center justify-between gap-3 text-sm min-w-0">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="truncate">{m.method}</span>
                  </span>
                  <Badge variant="secondary" className="rounded-full shrink-0 tnum">{m.count}</Badge>
                </div>
              ))}
            </div>
          </section>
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

// ─── v2.20: Editor SQL — tabela de resultados compacta ─────────────
function SqlTable({ rows }: { rows: Record<string, unknown>[] }) {
  if (!rows.length) return null
  const cols = Object.keys(rows[0]).slice(0, 10)
  return (
    <div className="overflow-auto max-h-72 border-t">
      <table className="w-full text-[11px] font-mono">
        <thead>
          <tr className="bg-secondary/40 sticky top-0">
            {cols.map((c) => <th key={c} className="px-2 py-1.5 text-left font-semibold whitespace-nowrap">{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 50).map((row, i) => (
            <tr key={i} className="border-t">
              {cols.map((c) => (
                <td key={c} className="px-2 py-1 max-w-56 truncate" title={row[c] === null || row[c] === undefined ? '' : String(row[c])}>
                  {row[c] === null || row[c] === undefined
                    ? <span className="text-muted-foreground italic">NULL</span>
                    : typeof row[c] === 'object' ? JSON.stringify(row[c]) : String(row[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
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
  // v2.16: editar + criar registos
  const [editRow, setEditRow] = useState<null | { table: string; id: string; cols: string[]; vals: Record<string, string | boolean>; kinds: Record<string, FieldKind>; dirty: Set<string>; clear: Set<string> }>(null)
  const [newRow, setNewRow] = useState<null | { table: string; cols: string[]; vals: Record<string, string | boolean>; kinds: Record<string, FieldKind> }>(null)
  const [busyRow, setBusyRow] = useState(false)
  // v2.20: editor SQL
  interface SqlResult { index: number; sql: string; kind?: string; rows?: Record<string, unknown>[]; count?: number; truncated?: boolean; ok?: boolean; error?: string }
  const [sqlText, setSqlText] = useState('')
  const [sqlBusy, setSqlBusy] = useState(false)
  const [sqlRes, setSqlRes] = useState<{ results: SqlResult[]; total: number; capped?: boolean; via?: string; auto_fixed?: string } | null>(null)
  // v2.24: backup completo em JSON
  const [bkBusy, setBkBusy] = useState(false)
  // v2.167: selecção de registos + esvaziar tabela + diagnóstico SQL
  const [selIds, setSelIds] = useState<Set<string>>(new Set())
  const [busyMany, setBusyMany] = useState(false)
  const [truncOpen, setTruncOpen] = useState(false)
  const [delSelOpen, setDelSelOpen] = useState(false)
  type SqlDiag = { service_role: boolean; db_url: boolean; mgmt: boolean; access_token?: boolean; exec_sql: 'ok' | 'missing' | 'fixed' | 'unavailable'; fixed_via?: string | null; rpc_error?: string | null; pg_ok?: boolean | null; mgmt_ok?: boolean | null }
  const [sqlDiag, setSqlDiag] = useState<SqlDiag | null>(null)
  // v2.184: ligação manual (fallback) — connection string/PDO, access token e ref
  // do painel. Só entram no pedido quando preenchidas; as variáveis oficiais do
  // deployment (integração Supabase↔Vercel) têm SEMPRE prioridade sobre isto.
  const [advOpen, setAdvOpen] = useState(false)
  const [adv, setAdv] = useState<{ conn: string; tok: string; ref: string }>({ conn: '', tok: '', ref: '' })
  const advPayload = () => ({
    ...(adv.conn.trim() ? { db_url: adv.conn.trim() } : {}),
    ...(adv.tok.trim() ? { access_token: adv.tok.trim() } : {}),
    ...(adv.ref.trim() ? { project_ref: adv.ref.trim() } : {}),
  })
  // v2.26: reparar schema (aplica o schema.sql sem SQL Editor)
  const [repBusy, setRepBusy] = useState(false)
  const [repUrl, setRepUrl] = useState('')
  const [repMsg, setRepMsg] = useState<{ ok: boolean; text: string } | null>(null)
  // v2.123: feedback do botão «Copiar SQL do exec_sql»
  const [execCopied, setExecCopied] = useState(false)
  // v2.63: estado do schema — fonte/versão que o "Reparar schema" vai aplicar
  type SchemaInfo = { bundled_version?: string | null; apply_source?: string; apply_version?: string | null; apply_bytes?: number; repo_status?: number | null; repo_error?: string | null; github_token_set?: boolean }
  const [schemaInfo, setSchemaInfo] = useState<SchemaInfo | null>(null)
  useEffect(() => {
    let alive = true
    api.adminDb<SchemaInfo>('schema_info', {}).then((r) => { if (alive) setSchemaInfo(r.data) }).catch(() => {})
    api.adminDb<SqlDiag>('sql_status', advPayload()).then((r) => { if (alive) setSqlDiag(r.data) }).catch(() => {})
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => { setSqlText(localStorage.getItem('carsai:sql-editor') || '') }, [])

  const runSql = async () => {
    if (!sqlText.trim() || sqlBusy) return
    setSqlBusy(true)
    try {
      const r = await api.adminDb<{ results: SqlResult[]; total: number; capped?: boolean; via?: string; auto_fixed?: string }>('sql', { query: sqlText, ...advPayload() })
      setSqlRes(r.data)
      localStorage.setItem('carsai:sql-editor', sqlText)
      // v2.167: se o exec_sql foi criado agora, o diagnóstico actualiza
      if (r.data?.auto_fixed) {
        toast.success(t('db.sqlAutoFixed'))
        api.adminDb<SqlDiag>('sql_status', advPayload()).then((rr) => setSqlDiag(rr.data)).catch(() => {})
      }
    } catch (e) {
      const msg0 = e instanceof Error ? e.message : 'error'
      const msg = msg0 === 'MFA_REQUIRED' ? t('mfa.enforcedLogin') : msg0
      setSqlRes({ results: [{ index: 0, sql: sqlText.slice(0, 120), error: msg }], total: 1 })
    } finally { setSqlBusy(false) }
  }

  // v2.26: reaplica o supabase/schema.sql — repara o RPC exec_sql em falta e cria
  // tabelas novas sem sair da plataforma (usa SUPABASE_DB_URL/Management API do
  // servidor, ou uma connection string colada pelo admin)
  const runApplySchema = async () => {
    if (repBusy) return
    setRepBusy(true); setRepMsg(null)
    try {
      // v2.59: o servidor devolve relatório por instruções (aplicadas / já existiam / falharam)
      // v2.121: o relatório confirma se o RPC exec_sql ficou criado
      const r = await api.adminDb<{ ok: boolean; via: string; applied?: number; skipped?: number; failed?: number; errors?: string[]; schema_source?: string; schema_version?: string | null; repo_error?: string | null; exec_sql_ok?: boolean | null }>('apply_schema', { ...advPayload(), ...(repUrl.trim() ? { db_url: repUrl.trim() } : {}) })
      const d = r.data || ({} as { ok: boolean; applied?: number; skipped?: number; failed?: number; errors?: string[]; schema_source?: string; schema_version?: string | null; exec_sql_ok?: boolean | null })
      const counts = typeof d.applied === 'number' ? ` (${d.applied ?? 0} novas · ${d.skipped ?? 0} existentes · ${d.failed ?? 0} falhadas${d.exec_sql_ok == null ? '' : d.exec_sql_ok ? ' · exec_sql ok' : ' · exec_sql em falta'})` : ''
      const src = d.schema_source ? ` · ${d.schema_source === 'github' || d.schema_source === 'custom_url' ? t('db.repairFromRepo') : t('db.repairFromBundle')}${d.schema_version ? ` v${d.schema_version}` : ''}` : ''
      setRepMsg({ ok: d.ok !== false, text: `${d.ok !== false ? t('db.repairDone') : t('c.error')}${counts}${src}${d.errors?.length ? ` — ${d.errors[0]}` : ''}` })
      api.adminDb<SchemaInfo>('schema_info', {}).then((rr) => setSchemaInfo(rr.data)).catch(() => {})
      setRepUrl('')
      loadTables()
    } catch (e) {
      const m = e instanceof Error ? e.message : t('c.error')
      // v2.123: host directo do Supabase não responde por IPv4 → orientação do session pooler
      if (m.startsWith('PG_POOLER_NEEDED:')) {
        setRepMsg({ ok: false, text: `${t('db.repairPooler')} (${m.slice('PG_POOLER_NEEDED:'.length)})` })
      } else {
        setRepMsg({ ok: false, text: m === 'NO_DB_SOURCE' ? t('db.repairNeed') : m })
      }
    } finally { setRepBusy(false) }
  }

  // v2.24: backup completo — descarrega todas as tabelas da whitelist em JSON
  const runBackup = async () => {
    if (bkBusy) return
    setBkBusy(true)
    try {
      const r = await api.adminDb<{ generated_at: string; tables: Record<string, { count: number; truncated: boolean; rows: unknown[] }> }>('backup')
      const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `carsai-backup-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '')}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('db.backupDone'))
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg === 'MFA_REQUIRED' ? t('mfa.enforcedLogin') : (msg || t('c.error')))
    } finally { setBkBusy(false) }
  }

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
    setSel(name); setPage(0); setSearch(''); setApplied(''); setBrowse(null); setSelIds(new Set())
    loadBrowse(name, 0, '')
  }

  const doDelete = () => {
    if (!sel || !delRow) return
    const tbl = tables?.find((x) => x.name === sel)
    const id = String(delRow[tbl?.pk || 'id'] || '')
    api.adminDb('delete', { table: sel, id })
      .then(() => { toast.success(t('db.deleted')); setDelRow(null); setSelIds(new Set()); loadBrowse(sel, page, applied) })
      .catch((e) => toast.error(e.message))
  }

  // ── v2.167: selecção de registos + apagar em lote + esvaziar tabela ──
  const rowPk = (row: Record<string, unknown>) => String(row[tables?.find((x) => x.name === sel)?.pk || 'id'] ?? '')
  const toggleSel = (id: string) => {
    if (!id) return
    setSelIds((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n })
  }
  const allPageSelected = !!browse && browse.rows.length > 0 && browse.rows.every((r) => selIds.has(rowPk(r)))
  const toggleAllPage = () => {
    if (!browse) return
    setSelIds((prev) => {
      const n = new Set(prev)
      if (allPageSelected) browse.rows.forEach((r) => n.delete(rowPk(r)))
      else browse.rows.forEach((r) => { const id = rowPk(r); if (id) n.add(id) })
      return n
    })
  }
  const doDeleteSelected = () => {
    if (!sel || !selIds.size) return
    setBusyMany(true)
    api.adminDb<{ ok: boolean; deleted?: number }>('delete_many', { table: sel, ids: [...selIds] })
      .then((r) => { toast.success(t('db.deletedMany').replace('{n}', String(r.data?.deleted ?? selIds.size))); setDelSelOpen(false); setSelIds(new Set()); loadBrowse(sel, page, applied) })
      .catch((e) => toast.error(e.message === 'MFA_REQUIRED' ? t('mfa.enforcedLogin') : e.message))
      .finally(() => setBusyMany(false))
  }
  const doTruncate = () => {
    if (!sel) return
    setBusyMany(true)
    api.adminDb<{ ok: boolean; deleted?: number }>('truncate', { table: sel })
      .then((r) => { toast.success(t('db.truncateOk').replace('{n}', String(r.data?.deleted ?? 0))); setTruncOpen(false); setSelIds(new Set()); loadBrowse(sel, 0, applied); loadTables() })
      .catch((e) => toast.error(e.message === 'MFA_REQUIRED' ? t('mfa.enforcedLogin') : e.message))
      .finally(() => setBusyMany(false))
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

  // ── v2.16: edição/criação de linhas ──
  const pkOf = (table: string) => tables?.find((x) => x.name === table)?.pk || 'id'

  const openEditRow = (row: Record<string, unknown>) => {
    if (!sel || !browse) return
    const vals: Record<string, string | boolean> = {}
    const kinds: Record<string, FieldKind> = {}
    for (const c of browse.columns) {
      const v = row[c]
      kinds[c] = kindOf(c, v)
      vals[c] = kinds[c] === 'bool' ? !!v
        : kinds[c] === 'json' && v != null ? JSON.stringify(v)
        : kinds[c] === 'b64' ? ''
        : v === null || v === undefined ? '' : String(v)
    }
    setEditRow({ table: sel, id: String(row[pkOf(sel)] ?? ''), cols: browse.columns, vals, kinds, dirty: new Set(), clear: new Set() })
  }

  const openNewRow = () => {
    if (!sel || !browse) return
    const vals: Record<string, string | boolean> = {}
    const kinds: Record<string, FieldKind> = {}
    for (const c of browse.columns) {
      kinds[c] = kindOf(c, undefined)
      vals[c] = kinds[c] === 'bool' ? false : ''
    }
    setNewRow({ table: sel, cols: browse.columns, vals, kinds })
  }

  /** converte o estado do formulário em payload; devolve null em erro (com toast) */
  const buildPayload = (
    table: string, cols: string[], vals: Record<string, string | boolean>,
    kinds: Record<string, FieldKind>, dirty: Set<string> | null, clear: Set<string> | null, mode: 'update' | 'insert'
  ): Record<string, unknown> | null => {
    const pk = pkOf(table)
    const payload: Record<string, unknown> = {}
    for (const c of cols) {
      if (c === pk && pk === 'id') continue
      if (mode === 'update' && dirty && !dirty.has(c)) continue
      if (clear && clear.has(c)) { payload[c] = null; continue }
      const raw = vals[c]
      const kind = kinds[c]
      if (kind === 'bool') { payload[c] = !!raw; continue }
      if (mode === 'insert' && (raw === '' || raw === false)) continue // deixar defaults da BD
      if (kind === 'num') { if (raw === '') { payload[c] = null } else if (Number.isFinite(Number(raw))) payload[c] = Number(raw); else { toast.error(`${c}: ${t('db.invalidNumber')}`); return null } continue }
      if (kind === 'json') {
        if (raw === '') { payload[c] = null; continue }
        try { payload[c] = JSON.parse(String(raw)) } catch { toast.error(`${c}: ${t('db.invalidJson')}`); return null }
        continue
      }
      payload[c] = raw === '' ? null : String(raw)
    }
    return Object.keys(payload).length ? payload : null
  }

  const saveEditRow = async () => {
    if (!editRow) return
    const payload = buildPayload(editRow.table, editRow.cols, editRow.vals, editRow.kinds, editRow.dirty, editRow.clear, 'update')
    if (!payload) { toast.error(t('db.noChanges')); return }
    setBusyRow(true)
    try {
      await api.adminDb('update', { table: editRow.table, id: editRow.id, payload })
      toast.success(t('c.saved')); setEditRow(null); loadBrowse(editRow.table, page, applied); loadTables()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyRow(false) }
  }

  const saveNewRow = async () => {
    if (!newRow) return
    const payload = buildPayload(newRow.table, newRow.cols, newRow.vals, newRow.kinds, null, null, 'insert')
    if (!payload) { toast.error(t('db.noChanges')); return }
    setBusyRow(true)
    try {
      await api.adminDb('insert', { table: newRow.table, payload })
      toast.success(t('db.created')); setNewRow(null); loadBrowse(newRow.table, 0, ''); loadTables()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyRow(false) }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="admin-database">
      <AreaHead icon={Database} title={t('db.title')} sub={t('db.subtitle')} />

      {/* v2.26: Reparar schema — aplica o supabase/schema.sql sem SQL Editor
          (resolve o erro “A função exec_sql ainda não existe na base de dados”) */}
      <section className="carsai-surface rounded-2xl p-4 sm:p-5 space-y-3" data-testid="admin-repair-schema">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold leading-tight">{t('db.repairTitle')}</h3>
            <p className="text-xs text-muted-foreground">{t('db.repairDesc')}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
          <Input
            type="password"
            value={repUrl}
            onChange={(e) => setRepUrl(e.target.value)}
            placeholder={t('db.repairDbUrl')}
            className="flex-1 font-mono text-xs"
            autoComplete="off"
            dir="ltr"
          />
          <Button size="sm" onClick={runApplySchema} disabled={repBusy} className="shrink-0 rounded-full" data-testid="db-repair-run">
            {repBusy ? t('db.repairBusy') : t('db.repairBtn')} <Wrench className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">{t('db.repairHint')}</p>
        {/* v2.123: bootstrap SEM ligação postgres — copia o SQL do exec_sql para o SQL Editor do painel */}
        <div className="flex flex-wrap items-center gap-2 -mt-1">
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-[11px] rounded-full"
            data-testid="db-execsql-copy"
            onClick={async () => {
              const ok = await copyExecSql()
              setExecCopied(ok)
              if (ok) setTimeout(() => setExecCopied(false), 2000)
            }}
          >
            {execCopied ? <Check className="w-3 h-3 mr-1 text-emerald-600" /> : <Copy className="w-3 h-3 mr-1" />}
            {t('db.execSqlCopy')}
          </Button>
          <span className="text-[11px] text-muted-foreground">{t('db.execSqlHint')}</span>
        </div>
        {schemaInfo && (
          <p className="text-[11px] flex flex-wrap items-center gap-1.5" data-testid="db-repair-info">
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-mono">
              {schemaInfo.apply_source === 'github' || schemaInfo.apply_source === 'custom_url'
                ? <>{t('db.repairFromRepo')}{schemaInfo.apply_version ? ` · v${schemaInfo.apply_version}` : ''}</>
                : <>{t('db.repairFromBundle')}{schemaInfo.apply_version ? ` · v${schemaInfo.apply_version}` : ''}</>}
            </span>
            {schemaInfo.bundled_version && <span className="text-muted-foreground">{t('db.repairBundleVer')}: v{schemaInfo.bundled_version}</span>}
            {schemaInfo.repo_error && <span className="inline-flex items-center gap-1 text-amber-600" title={schemaInfo.repo_error}><AlertTriangle className="w-3 h-3 shrink-0" />{schemaInfo.repo_error.slice(0, 80)}</span>}
          </p>
        )}
        {repMsg && (
          <p className={`text-xs font-medium ${repMsg.ok ? 'text-emerald-600' : 'text-rose-600'}`} data-testid="db-repair-result">{repMsg.text}</p>
        )}
      </section>

      {/* v2.24: Backup completo — descarrega todas as tabelas em JSON */}
      <section className="carsai-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 justify-between" data-testid="admin-backup">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
            <Database className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold leading-tight">{t('db.backupTitle')}</h3>
            <p className="text-xs text-muted-foreground">{t('db.backupHint')}</p>
          </div>
        </div>
        <Button size="sm" variant="outline" onClick={runBackup} disabled={bkBusy} className="shrink-0 rounded-full" data-testid="db-backup-run">
          {bkBusy ? t('c.loading') : t('db.backupBtn')} <Download className="w-3.5 h-3.5 ml-1" />
        </Button>
      </section>

      {/* v2.20: Editor SQL — executa consultas sem sair da plataforma */}
      <section className="carsai-surface rounded-2xl p-4 sm:p-5 space-y-3" data-testid="admin-sql-editor">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Terminal className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-semibold leading-tight">{t('db.sqlTitle')}</h3>
            <p className="text-xs text-muted-foreground">{t('db.sqlSubtitle')}</p>
          </div>
        </div>
        {sqlDiag && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]" data-testid="db-sql-diag">
            <span className="text-muted-foreground mr-0.5">{t('db.sqlDiag')}</span>
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium', sqlDiag.exec_sql === 'ok' || sqlDiag.exec_sql === 'fixed' ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-600' : 'border-amber-600/30 bg-amber-600/10 text-amber-600')}>
              {t('db.sqlExecFn')}:
              {sqlDiag.exec_sql === 'ok' ? <Check className="w-3 h-3" /> : sqlDiag.exec_sql === 'fixed' ? <Wrench className="w-3 h-3" /> : <X className="w-3 h-3" />}
            </span>
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium', sqlDiag.service_role ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-600' : 'border-border bg-secondary text-muted-foreground')}>
              {t('db.sqlSvcKey')}: {sqlDiag.service_role ? <Check className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            </span>
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium', sqlDiag.pg_ok === true ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-600' : 'border-border bg-secondary text-muted-foreground')}>
              {t('db.sqlPg')}: {sqlDiag.pg_ok === true ? <Check className="w-3 h-3" /> : sqlDiag.pg_ok === false ? <X className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            </span>
            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium', sqlDiag.mgmt_ok === true ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-600' : 'border-border bg-secondary text-muted-foreground')}>
              {t('db.sqlMgmt')}: {sqlDiag.mgmt_ok === true ? <Check className="w-3 h-3" /> : sqlDiag.mgmt_ok === false ? <X className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            </span>
            {sqlDiag.exec_sql === 'missing' && (
              <span className="text-amber-600">{t('db.sqlAutoHint')}</span>
            )}
            {sqlDiag.rpc_error && (
              <span className="text-[10px] text-muted-foreground font-mono truncate max-w-60" title={sqlDiag.rpc_error}>{sqlDiag.rpc_error}</span>
            )}
          </div>
        )}
        {/* v2.184: ligação manual (fallback) — connection string/PDO, access token
            e ref do painel; as variáveis oficiais do deployment têm prioridade */}
        <div className="rounded-xl border bg-secondary/20" data-testid="db-adv-panel">
          <button type="button" className="flex w-full items-center justify-between gap-2 px-3 py-2 text-xs font-medium" onClick={() => setAdvOpen(!advOpen)} data-testid="db-adv-toggle">
            <span className="flex items-center gap-1.5 min-w-0"><Settings2 className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{t('db.manualTitle')}</span></span>
            <ChevronDown className={cn('w-3.5 h-3.5 shrink-0 transition-transform', advOpen && 'rotate-180')} />
          </button>
          {advOpen && (
            <div className="space-y-2 border-t px-3 py-2.5">
              <p className="text-[11px] text-muted-foreground">{t('db.manualHint')}</p>
              <Input dir="ltr" className="font-mono text-xs h-8" placeholder="postgresql://postgres:…@aws-0-…pooler.supabase.com:5432/postgres — ou pgsql:host=…;dbname=…" value={adv.conn} onChange={(e) => setAdv({ ...adv, conn: e.target.value })} data-testid="db-adv-conn" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Input dir="ltr" type="password" className="font-mono text-xs h-8" placeholder="SUPABASE_ACCESS_TOKEN (sbp_…)" value={adv.tok} onChange={(e) => setAdv({ ...adv, tok: e.target.value })} data-testid="db-adv-token" />
                <Input dir="ltr" className="font-mono text-xs h-8" placeholder="SUPABASE_PROJECT_REF" value={adv.ref} onChange={(e) => setAdv({ ...adv, ref: e.target.value })} data-testid="db-adv-ref" />
              </div>
              {(adv.conn.trim() || adv.tok.trim() || adv.ref.trim()) && (
                <p className="text-[10px] text-emerald-600 font-medium">{t('db.manualApplied')}</p>
              )}
            </div>
          )}
        </div>
        <Textarea
          dir="ltr"
          className="font-mono text-xs min-h-28 resize-y bg-secondary/30 rounded-xl"
          placeholder={t('db.sqlPlaceholder')}
          value={sqlText}
          onChange={(e) => setSqlText(e.target.value)}
          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSql() } }}
          data-testid="db-sql-input"
        />
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-[11px] text-muted-foreground">{t('db.sqlHint')}</p>
          <Button size="sm" onClick={runSql} disabled={sqlBusy || !sqlText.trim()} className="rounded-full" data-testid="db-sql-run">
            {sqlBusy ? t('db.sqlRunning') : t('db.sqlRun')} <Play className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
        {sqlRes && (
          <div className="space-y-2" dir="ltr" data-testid="db-sql-results">
            {sqlRes.via && sqlRes.via !== 'none' && (
              <p className="text-[11px] text-muted-foreground">{t('db.sqlVia')}: <span className="font-mono font-semibold">{sqlRes.via}</span>{sqlRes.auto_fixed ? ` · ${t('db.sqlAutoFixed')}` : ''}</p>
            )}
            {sqlRes.results.map((r) => (
              <div key={r.index} className="rounded-xl border overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/60 text-xs flex-wrap">
                  <Badge variant={r.error ? 'destructive' : 'secondary'} className="rounded-full text-[10px] shrink-0">
                    {t('db.sqlStmt')} {r.index + 1}
                  </Badge>
                  {r.error ? (
                    <span className="text-rose-600 font-medium text-[11px]">
                      {r.error === 'SQL_MISSING_FN' ? t('db.sqlMissingFn')
                        : r.error === 'SQL_NO_SERVICE_ROLE' ? t('db.sqlNoServiceRole')
                        : r.error.startsWith('SQL_PG_FAIL:') ? t('db.sqlPgFail')
                        : r.error}
                    </span>
                  ) : r.kind === 'select' ? (
                    <span className="text-muted-foreground tnum">{r.count} {t('db.sqlRows')}{r.truncated ? ` · ${t('db.sqlTruncated')} 500` : ''}</span>
                  ) : (
                    <span className="text-emerald-600 font-medium inline-flex items-center gap-1"><Check className="w-3 h-3" />{t('db.sqlOk')}</span>
                  )}
                  {r.error === 'SQL_MISSING_FN' && (
                    <>
                      <button type="button" className="text-[11px] font-semibold text-amber-600 underline" onClick={() => document.querySelector('[data-testid="admin-repair-schema"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
                        {t('db.repairGo')}
                      </button>
                      <button type="button" className="text-[11px] font-semibold text-amber-600 underline" onClick={() => { copyExecSql().then((ok) => toast.success(ok ? t('db.execSqlCopy') : t('c.error'))) }}>
                        {t('db.execSqlCopy')}
                      </button>
                    </>
                  )}
                  {r.error?.startsWith('SQL_PG_FAIL:') && (
                    <span className="text-[10px] text-muted-foreground font-mono truncate max-w-64" title={r.error}>{r.error.slice('SQL_PG_FAIL:'.length, 90)}</span>
                  )}
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground truncate hidden sm:block max-w-72">{r.sql.replace(/\s+/g, ' ').slice(0, 90)}</span>
                </div>
                {r.kind === 'select' && r.rows && r.rows.length > 0 && <SqlTable rows={r.rows} />}
              </div>
            ))}
            {sqlRes.capped && <p className="text-[11px] text-amber-600">… 100 / {sqlRes.total}</p>}
          </div>
        )}
      </section>

      {/* lista de tabelas */}
      {!tables && <Loading />}
      {tables && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {tables.map((tb) => (
            <button key={tb.name} onClick={() => selectTable(tb.name)}
              className={cn('text-left p-3.5 rounded-2xl border transition-colors carsai-surface-hover', sel === tb.name ? 'border-primary/50 bg-primary/5' : 'bg-card hover:bg-secondary/60')}>
              <div className="flex items-center gap-2 min-w-0">
                {tb.readonly ? <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" /> : <Table2 className="w-3.5 h-3.5 text-primary shrink-0" />}
                <span className="text-sm font-medium truncate">{tb.name}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1 tnum">
                {tb.count < 0 ? '—' : `${tb.count} ${t('db.rows')}`}
                {tb.readonly ? ` · ${t('db.readonly')}` : ''}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* browser da tabela seleccionada */}
      {sel && (
        <section className="carsai-surface rounded-2xl">
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-semibold flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" /> {sel}
                {browse && <Badge variant="secondary" className="rounded-full tnum">{browse.count} {t('db.rows')}</Badge>}
              </h3>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-8 h-9 w-48 sm:w-60 rounded-full" placeholder={t('db.searchPlaceholder')} value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { const s = search; setApplied(s); setPage(0); loadBrowse(sel, 0, s) } }} />
                </div>
                <Button size="sm" className="rounded-full" onClick={() => { setApplied(search); setPage(0); loadBrowse(sel, 0, search) }}>{t('c.search')}</Button>
                {applied && (
                  <Button size="sm" variant="ghost" className="rounded-full" onClick={() => { setSearch(''); setApplied(''); setPage(0); loadBrowse(sel, 0, '') }}>
                    <X className="w-4 h-4" /> {applied}
                  </Button>
                )}
                <Button size="sm" variant="outline" className="rounded-full" onClick={doExport}><Download className="w-4 h-4 mr-1" /> {t('db.export')}</Button>
                {!tables?.find((x) => x.name === sel)?.readonly && sel !== 'site_settings' && (
                  <Button size="sm" variant="outline" className="rounded-full text-amber-600" onClick={() => setTruncOpen(true)} data-testid="db-truncate"><Eraser className="w-4 h-4 mr-1" /> {t('db.truncate')}</Button>
                )}
                {!tables?.find((x) => x.name === sel)?.readonly && (
                  <Button size="sm" variant="outline" className="rounded-full text-emerald-600" onClick={openNewRow} data-testid="db-new-row"><Plus className="w-4 h-4 mr-1" /> {t('db.newRow')}</Button>
                )}
                {selIds.size > 0 && (
                  <>
                    <Button size="sm" variant="destructive" className="rounded-full" onClick={() => setDelSelOpen(true)} data-testid="db-del-selected">
                      <Trash2 className="w-4 h-4 mr-1" /> {t('db.delSelected')} ({selIds.size})
                    </Button>
                    <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setSelIds(new Set())} aria-label={t('db.selClear')} title={t('db.selClear')}><X className="w-4 h-4" /></Button>
                  </>
                )}
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => loadBrowse(sel, page, applied)}>
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {busy && <Loading />}
            {!busy && browse && browse.rows.length === 0 && <Empty icon={Table2} title={t('db.empty')} />}
            {!busy && browse && browse.rows.length > 0 && (
              <>
                <div className="overflow-x-auto rounded-2xl border">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-secondary/60">
                        {!tables?.find((x) => x.name === sel)?.readonly && (
                          <th className="px-3 py-2 text-left">
                            <input type="checkbox" className="accent-primary" checked={allPageSelected} onChange={toggleAllPage}
                              aria-label={t('db.selAll')} title={t('db.selAll')} data-testid="db-select-all" />
                          </th>
                        )}
                        <th className="px-3 py-2 text-left font-semibold">#</th>
                        {browse.columns.map((c) => <th key={c} className="px-3 py-2 text-left font-semibold whitespace-nowrap">{c}</th>)}
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {browse.rows.map((row, i) => {
                        const pk = tables?.find((x) => x.name === sel)?.pk || 'id'
                        const rowId = String(row[pk] ?? '')
                        const isSel = !tables?.find((x) => x.name === sel)?.readonly && !!rowId && selIds.has(rowId)
                        return (
                          <tr key={i} className={cn('border-t hover:bg-secondary/40', isSel && 'bg-primary/5')}>
                            {!tables?.find((x) => x.name === sel)?.readonly && (
                              <td className="px-3 py-2">
                                <input type="checkbox" className="accent-primary" checked={isSel} onChange={() => toggleSel(rowId)} aria-label={t('db.selRow')} data-testid="db-select-row" />
                              </td>
                            )}
                            <td className="px-3 py-2 text-muted-foreground tnum">{page * browse.page_size + i + 1}</td>
                            {browse.columns.map((c) => (
                              <td key={c} className="px-3 py-2 max-w-56 truncate" title={c.endsWith(BASE64_HINT) ? '' : String(row[c] ?? '')}>
                                {fmtCell(c, row[c])}
                              </td>
                            ))}
                            <td className="px-3 py-2">
                              {!tables?.find((x) => x.name === sel)?.readonly && (
                                <div className="flex items-center gap-0.5 flex-wrap">
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 rounded-full" onClick={() => openEditRow(row)} aria-label={t('db.editRow')} title={t('db.editRow')} data-testid="db-edit-row">
                                    <Pencil className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0 rounded-full text-rose-600" onClick={() => setDelRow(row)} aria-label={t('db.deleteRow')}>
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </div>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="flex items-center justify-between gap-3 flex-wrap text-sm">
                  <span className="text-muted-foreground tnum">{t('db.page')} {browse.page + 1} {t('db.of')} {totalPages}</span>
                  {browse.scanned != null && (
                    <span className="text-[11px] text-amber-600 tnum" data-testid="db-scan-note">{t('db.scanNote').replace('{n}', String(browse.scanned))}</span>
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button size="sm" variant="outline" className="rounded-full" disabled={page === 0}
                      onClick={() => { const p = page - 1; setPage(p); loadBrowse(sel, p, applied) }}>
                      <ChevronLeft className="w-4 h-4 mr-1" /> {t('db.prev')}
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full" disabled={page + 1 >= totalPages}
                      onClick={() => { const p = page + 1; setPage(p); loadBrowse(sel, p, applied) }}>
                      {t('db.next')} <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {!sel && tables && tables.length > 0 && <p className="text-sm text-muted-foreground">{t('db.selectTable')}</p>}

      {/* confirmação de eliminação */}
      <Dialog open={!!delRow} onOpenChange={(o) => !o && setDelRow(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>{t('db.deleteRow')}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t('db.confirmDelete')}</p>
          <div className="flex flex-col gap-2 mt-2">
            <Button variant="outline" className="rounded-full" onClick={() => setDelRow(null)}>{t('c.cancel')}</Button>
            <Button variant="destructive" className="rounded-full" onClick={doDelete}><Trash2 className="w-4 h-4 mr-1.5" /> {t('c.delete')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* v2.167: confirmação de apagar SELECCIONADOS — botões empilhados */}
      <Dialog open={delSelOpen} onOpenChange={(o) => !o && !busyMany && setDelSelOpen(false)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{t('db.delSelected')}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{t('db.delSelectedWarn').replace('{n}', String(selIds.size)).replace('{t}', sel || '')}</p>
          <div className="flex flex-col gap-2 mt-2">
            <Button variant="outline" className="rounded-full" onClick={() => setDelSelOpen(false)} disabled={busyMany}>{t('c.cancel')}</Button>
            <Button variant="destructive" className="rounded-full" onClick={doDeleteSelected} disabled={busyMany} data-testid="db-del-selected-run"><Trash2 className="w-4 h-4 mr-1.5" /> {busyMany ? t('c.loading') : t('c.delete')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* v2.167: confirmação de ESVAZIAR a tabela — botões empilhados */}
      <Dialog open={truncOpen} onOpenChange={(o) => !o && !busyMany && setTruncOpen(false)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{t('db.truncateQ')}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{t('db.truncateWarn').replace('{n}', String(browse?.count ?? 0)).replace('{t}', sel || '')}</p>
          <div className="flex flex-col gap-2 mt-2">
            <Button variant="outline" className="rounded-full" onClick={() => setTruncOpen(false)} disabled={busyMany}>{t('c.cancel')}</Button>
            <Button variant="destructive" className="rounded-full" onClick={doTruncate} disabled={busyMany} data-testid="db-truncate-run"><Eraser className="w-4 h-4 mr-1.5" /> {busyMany ? t('c.loading') : t('db.truncate')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* v2.16: dialog editar registo */}
      <Dialog open={!!editRow} onOpenChange={(o) => !o && setEditRow(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader><DialogTitle className="font-mono text-sm">{t('db.editRow')} — {editRow?.table} [{editRow?.id.slice(0, 8)}…]</DialogTitle></DialogHeader>
          {editRow && (
            <div className="space-y-3">
              {editRow.cols.map((c) => {
                const isPk = c === pkOf(editRow.table)
                const kind = editRow.kinds[c]
                const val = editRow.vals[c]
                const isDirty = editRow.dirty.has(c)
                const setField = (v: string | boolean) => {
                  const d = new Set(editRow.dirty); d.add(c)
                  const cl = new Set(editRow.clear); cl.delete(c)
                  setEditRow({ ...editRow, vals: { ...editRow.vals, [c]: v }, dirty: d, clear: cl })
                }
                return (
                  <div key={c}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label className="font-mono text-xs inline-flex items-center gap-1">{c}{isPk && <KeyRound className="w-3 h-3 text-primary" />}</Label>
                      <div className="flex items-center gap-2">
                        {kind === 'b64' && !isPk && (
                          <button className="text-[11px] text-rose-600 hover:underline" onClick={() => {
                            const d = new Set(editRow.dirty); d.add(c)
                            const cl = new Set(editRow.clear); cl.add(c)
                            setEditRow({ ...editRow, vals: { ...editRow.vals, [c]: '' }, dirty: d, clear: cl })
                          }}>{t('db.clearField')}</button>
                        )}
                        {isDirty && kind !== 'b64' && <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" aria-hidden />}
                      </div>
                    </div>
                    {isPk ? (
                      <Input value={String(val)} disabled className="mt-1 font-mono text-xs h-8" />
                    ) : kind === 'bool' ? (
                      <div className="mt-1"><Switch checked={!!val} onCheckedChange={(v) => setField(v)} /></div>
                    ) : kind === 'json' ? (
                      <Textarea rows={4} value={String(val)} placeholder='{ … }' onChange={(e) => setField(e.target.value)} className="mt-1 font-mono text-xs" />
                    ) : kind === 'b64' ? (
                      <Textarea rows={2} value={editRow.clear.has(c) ? '' : String(val)} placeholder={t('db.binaryKeep')} disabled={editRow.clear.has(c)} onChange={(e) => setField(e.target.value)} className="mt-1 font-mono text-xs" />
                    ) : (
                      <Input type={kind === 'num' ? 'number' : 'text'} value={String(val)} onChange={(e) => setField(e.target.value)} className="mt-1 h-8" />
                    )}
                  </div>
                )
              })}
              <Button className="w-full rounded-full" onClick={saveEditRow} disabled={busyRow} data-testid="db-edit-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* v2.16: dialog novo registo */}
      <Dialog open={!!newRow} onOpenChange={(o) => !o && setNewRow(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader><DialogTitle className="font-mono text-sm">{t('db.newRow')} — {newRow?.table}</DialogTitle></DialogHeader>
          {newRow && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">{t('db.newRowHint')}</p>
              {newRow.cols.filter((c) => !(c === pkOf(newRow.table) && pkOf(newRow.table) === 'id')).map((c) => {
                const kind = newRow.kinds[c]
                const val = newRow.vals[c]
                const setField = (v: string | boolean) => setNewRow({ ...newRow, vals: { ...newRow.vals, [c]: v } })
                return (
                  <div key={c}>
                    <Label className="font-mono text-xs">{c}</Label>
                    {kind === 'bool' ? (
                      <div className="mt-1"><Switch checked={!!val} onCheckedChange={(v) => setField(v)} /></div>
                    ) : kind === 'json' ? (
                      <Textarea rows={3} value={String(val)} placeholder='{ … }' onChange={(e) => setField(e.target.value)} className="mt-1 font-mono text-xs" />
                    ) : kind === 'b64' ? (
                      <Textarea rows={2} value={String(val)} placeholder='data:… / base64' onChange={(e) => setField(e.target.value)} className="mt-1 font-mono text-xs" />
                    ) : (
                      <Input type={kind === 'num' ? 'number' : 'text'} value={String(val)} onChange={(e) => setField(e.target.value)} className="mt-1 h-8" />
                    )}
                  </div>
                )
              })}
              <Button className="w-full rounded-full" onClick={saveNewRow} disabled={busyRow} data-testid="db-new-save"><Plus className="w-4 h-4 mr-2" /> {t('c.create')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
