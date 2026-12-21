// Carsai LMS — v3.2 «SELO & ARCO»: ÁREA DO PARCEIRO (/partner/*)
// Autoridade administrativa própria: anúncios (planos pago/grátis com
// limites), blog (rascunhos → o admin publica), estatísticas e perfil.
// Planos: free (1 anúncio) · basic (5) · premium (15) — o admin associa a
// conta e escolhe o plano em Admin → Parceiros.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  Handshake, Megaphone, Newspaper, Plus, Pencil, Trash2,
  Loader2, Eye, EyeOff, ExternalLink, MousePointerClick, BarChart3, Trophy, AlertTriangle,
  Receipt, Printer, FlaskConical, CalendarDays,
  Globe, Download, Crown, Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fmtNum } from '@/lib/client'
import { Empty, Loading, B64Image } from '@/components/lms/shared'
import { Reveal3D } from '@/components/motion'
import { QuillEditor } from '@/components/lms/quill-editor'
import { askConfirm } from '@/components/lms/confirm'
import { toCSV, downloadCSV } from '@/lib/csv'

// v2.64 (S-4): letra da variante — 0 = A, 1 = B, … 19 = T
const vLabel = (k: string | number) => { const i = Number(k) || 0; return i >= 0 && i < 26 ? String.fromCharCode(65 + i) : String(i + 1) }

// v2.66 (U-1): significância A/B — teste z bicaudal da diferença de CTR entre
// cada variante e o criativo A; só se pronuncia com impressões suficientes
// (mín. 100 por variante) para evitar conclusões sobre ruído.
const AB_MIN_IMP = 100
// v2.67 (V-3): também usada pelo admin (AdsAdmin → marketing.tsx)
export function abSignificance(nA: number, cA: number, nB: number, cB: number): 'sig' | 'ns' | 'na' {
  if (nA < AB_MIN_IMP || nB < AB_MIN_IMP) return 'na'
  const pA = cA / nA, pB = cB / nB
  const p = (cA + cB) / (nA + nB)
  const se = Math.sqrt(p * (1 - p) * (1 / nA + 1 / nB))
  if (se <= 0) return 'na'
  const z = Math.abs(pB - pA) / se
  // p-valor bicaudal: 2·(1−Φ(|z|)), Φ via aproximação de erf (Abramowitz–Stegun 7.1.26)
  const x = z / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  const pValue = 2 * (1 - (erf + 1) / 2)
  return pValue < 0.05 ? 'sig' : 'ns'
}
// v2.60: rótulos dos locais partilhados com o editor do admin
import { AD_PLACEMENTS } from '@/components/views/marketing'
// v2.61 (Lote P-3): pré-visualização em contexto real antes de submeter
// v2.65 (T-3): simulação de segmentação partilhada com o editor do admin
import { AdPreview, matchesSim, SIM_LANGS } from '@/components/lms/ad-slot'

// ─── tipos locais ────────────────────────────────────────────────
interface PartnerAd {
  id: string; name: string; placement: string; kind: string; content: string
  format?: string | null
  link_url?: string | null; is_active: boolean; status: string
  priority?: number | null; starts_at?: string | null; ends_at?: string | null
  impressions: number; clicks: number
  // v2.62 (Q-3): meta de impressões da campanha (null = sem meta)
  impressions_goal?: number | null
  // v2.63 (R-3): criativos alternativos do teste A/B
  // v2.64 (S-4): cada variante tem peso de rotação (sem peso = 1)
  variants?: { content: string; link_url?: string | null; weight?: number | null }[] | null
  // v2.64 (Lote S): segmentação idioma/país + cap da intersticial + A/B multi
  target_langs?: string | null
  target_countries?: string | null
  // v2.65 (T-1): segmentação por dispositivo ('' = todos | native | web)
  target_device?: string | null
  // v2.66 (U-3): segmentação por categoria (nomes separados por vírgula)
  target_categories?: string | null
  frequency_cap?: number | null
  close_after?: number | null
  ab_weight?: number | null
  winner_variant?: number | null
  created_at: string
}
interface PartnerPost { id: string; title: string; excerpt?: string; content?: string; status: string; created_at: string }
interface PartnerOverview {
  partner: { id: string; name: string; kind: string; website?: string; description?: string; logo_base64?: string | null; plan: string }
  plan_limit: number
  stats: {
    ads_total: number; ads_active: number; ads_pending: number
    impressions: number; clicks: number; posts_total: number; posts_published: number
  }
  ads: PartnerAd[]
  posts: PartnerPost[]
}

// v2.60: capacidades por plano — formatos e locais que cada plano inclui
// (free: banner · basic: + nativo · premium: + intersticial; locais crescem
// de blog/cursos para home e dashboards). O admin aplica isto na moderação
// e o editor do parceiro desactiva o que está fora do plano.
const FORMATS = ['banner', 'native', 'interstitial']
const PLAN_CAPS: Record<string, { formats: string[]; placements: string[] }> = {
  free: {
    formats: ['banner'],
    placements: ['blog_top', 'blog_between_posts', 'courses_between'],
  },
  basic: {
    formats: ['banner', 'native'],
    placements: ['blog_top', 'blog_between_posts', 'courses_between', 'blog_in_post', 'courses_top', 'home_top'],
  },
  premium: {
    formats: ['banner', 'native', 'interstitial'],
    placements: ['blog_top', 'blog_between_posts', 'courses_between', 'blog_in_post', 'courses_top', 'home_top', 'home_mid', 'home_bottom', 'student_dashboard', 'instructor_dashboard'],
  },
}
const AD_KINDS = ['html', 'text', 'image', 'video', 'js']

// v2.63 (R-2): CPM de REFERÊNCIA para o recibo simulado — nada é cobrado;
// valor estimado = impressões / 1000 × CPM (meticais)
const INVOICE_CPM = 50

const AD_ST: Record<string, { cls: string; key: string }> = {
  approved: { cls: 'rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25', key: 'pt.stApproved' },
  pending: { cls: 'rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25', key: 'pt.stPending' },
  rejected: { cls: 'rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25', key: 'pt.stRejected' },
}

// ─── «SELO & ARCO»: anatomias locais ─────────────────────────────
/** KPI em papel com número-serif e selo vermelho */
function Kpi({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: React.ReactNode; label: string }) {
  return (
    <div className="carsai-surface carsai-surface-hover rounded-2xl p-4 flex items-center gap-3">
      <span className="seal w-10 h-10 shrink-0"><Icon className="w-5 h-5" /></span>
      <div className="min-w-0">
        <p className="stat-num text-xl leading-none">{value}</p>
        <p className="carsai-label mt-1.5">{label}</p>
      </div>
    </div>
  )
}

/** Cabeçalho editorial: eyebrow + título serif com selo + ações */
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

/** Sem conta de parceiro associada */
function PartnerEmpty() {
  const { t } = useI18n()
  return (
    <div className="max-w-2xl mx-auto py-16 text-center space-y-4 carsai-rise" data-testid="partner-empty">
      <span className="seal-outline w-20 h-20 mx-auto"><Handshake className="w-8 h-8" /></span>
      <h1 className="text-2xl font-bold">{t('pt.noArea')}</h1>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">{t('pt.noAreaHint')}</p>
    </div>
  )
}

function usePartnerOverview() {
  const [data, setData] = useState<PartnerOverview | null | false>(null)
  const load = useCallback(() => {
    api.view<PartnerOverview | null>('partner_overview').then((r) => setData(r.data || false)).catch(() => setData(false))
  }, [])
  useEffect(() => { load() }, [load])
  return { data, reload: load }
}

// ─── Dashboard ───────────────────────────────────────────────────
export function PartnerDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const { data } = usePartnerOverview()
  if (data === null) return <Loading />
  if (!data) return <PartnerEmpty />
  const { partner, stats, plan_limit } = data
  const planKey = partner.plan === 'premium' ? 'pt.planPremium' : partner.plan === 'basic' ? 'pt.planBasic' : 'pt.planFree'
  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="partner-dashboard">
      {/* herói em tinta — a porta do parceiro */}
      <div className="carsai-panel-ink rounded-2xl p-5 sm:p-6 relative overflow-hidden">
        <div className="carsai-swoosh w-44 h-44 -right-12 -top-20" aria-hidden />
        <div className="carsai-swoosh carsai-swoosh-2 w-64 h-64 -right-20 -top-28" aria-hidden />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            {partner.logo_base64
              ? <B64Image src={partner.logo_base64} alt={partner.name} className="w-full h-full object-cover" seed={partner.id} />
              : <Handshake className="w-7 h-7 text-[color:var(--ink-text)]" />}
          </div>
          <div className="flex-1 min-w-40">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('n.partnerArea')}</p>
            <h1 className="text-2xl font-bold text-[color:var(--ink-text)] flex items-center gap-2 flex-wrap">{partner.name}</h1>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="carsai-pill carsai-pill--dark">{t(planKey)}</span>
            {/* v2.69 — X-5: playbook do parceiro em PDF */}
            <Button variant="default" size="sm" className="rounded-full" onClick={() => navigate('partner/playbook')} data-testid="partner-playbook">
              <Receipt className="w-4 h-4 mr-1.5" /> {t('pt.playbook')}
            </Button>
          </div>
        </div>
      </div>

      <Reveal3D preset="rise" once>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Kpi icon={Megaphone} value={`${stats.ads_active}/${plan_limit}`} label={t('pt.statActiveAds')} />
          <Kpi icon={BarChart3} value={fmtNum(stats.impressions)} label={t('pt.statImpressions')} />
          <Kpi icon={MousePointerClick} value={fmtNum(stats.clicks)} label={t('pt.statClicks')} />
          <Kpi icon={Newspaper} value={stats.posts_published} label={t('pt.statPosts')} />
        </div>
      </Reveal3D>

      {/* os três planos — cartão em ARCO, assinatura da casa */}
      <section className="arch-card p-5">
        <h3 className="font-semibold mb-3">{t('pt.plansTitle')}</h3>
        <div className="grid gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl border p-3"><p className="font-semibold">{t('pt.planFree')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planFreeDesc')}</p></div>
          <div className="rounded-xl border p-3"><p className="font-semibold">{t('pt.planBasic')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planBasicDesc')}</p></div>
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-3"><p className="font-semibold text-primary">{t('pt.planPremium')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planPremiumDesc')}</p></div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">{t('pt.upgradeHint')}</p>
      </section>
    </div>
  )
}

// ─── Anúncios do parceiro ────────────────────────────────────────
export function PartnerAds() {
  const { t, lang } = useI18n()
  const { data, reload } = usePartnerOverview()
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  // v2.61 (Lote P-2): peso de rotação + período da campanha no editor
  // v2.64 (S): segmentação + cap da intersticial + A/B MULTI (lista de variantes)
  const [editing, setEditing] = useState<{ id?: string; name: string; placement: string; format: string; kind: string; content: string; link_url: string; priority: number; starts_at: string; ends_at: string; impressions_goal: string; frequency_cap: string; close_after: string; target_langs: string; target_countries: string; device: string; cats: string; abw: string; vlist: { content: string; link: string; weight: string }[] } | null>(null)
  // v2.65 (T-3): pré-visualização segmentada — simula o que um visitante vê
  const [segLang, setSegLang] = useState('*')
  const [segCountry, setSegCountry] = useState('')
  const [segDevice, setSegDevice] = useState('*')
  // v2.66 (U-3): categoria da simulação ('*' = salta) + chips de categorias
  const [segCat, setSegCat] = useState('*')
  const [catList, setCatList] = useState<string[]>([])
  // v2.66 (U-4): pré-visualização na app nativa — moldura de telemóvel Android
  const [prevDevice, setPrevDevice] = useState<'web' | 'native'>('web')
  // v2.65 (T-2): relatório mensal imprimível (série diária + totais + ranking)
  type MonthData = { series: { day: string; impressions: number; clicks: number }[]; totals: { impressions: number; clicks: number; ctr: number }; perAd: { id: string; name: string; impressions: number; clicks: number; ctr: number }[] }
  const [repMonth, setRepMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [repStats, setRepStats] = useState<MonthData | null>(null)
  const [repBusy, setRepBusy] = useState(false)
  // v2.61 (Lote P-1): estatísticas diárias + CTR
  // v2.62 (Q-4): ranking por anúncio + período filtrável
  type PerAdRow = { id: string; name: string; impressions: number; clicks: number; ctr: number; impressions_goal: number | null; is_active: boolean; status: string; ends_at: string | null; winner_variant?: number | null; target_categories?: string | null; variants?: { variant: string; impressions: number; clicks: number; ctr: number }[] }
  const [stats, setStats] = useState<{ series: { day: string; impressions: number; clicks: number }[]; totals: { impressions: number; clicks: number; ctr: number }; ads: number; perAd?: PerAdRow[] } | null>(null)
  const [rankPeriod, setRankPeriod] = useState('0')
  const [rankSort, setRankSort] = useState<'impressions' | 'clicks' | 'ctr'>('impressions')
  // v2.63 (R-1): preferência de relatório do parceiro (diário/semanal/desligado)
  const [repFreq, setRepFreq] = useState('daily')
  useEffect(() => {
    // o servidor força user_id = sessão — não é preciso enviar uid
    api.data<{ ad_report_freq?: string }[]>({ op: 'select', table: 'user_prefs', limit: 1 })
      .then((r) => { if (r.data?.[0]?.ad_report_freq) setRepFreq(r.data[0].ad_report_freq) })
      .catch(() => {})
  }, [])
  const saveFreq = (v: string) => {
    setRepFreq(v)
    api.data({ op: 'upsert', table: 'user_prefs', payload: { ad_report_freq: v } })
      .then(() => toast.success(t('c.saved')))
      .catch((e) => toast.error(e instanceof Error ? e.message : t('c.error')))
  }

  // v2.66 (U-3): categorias existentes para os chips (com o diálogo aberto)
  const dlgOpen = editing !== null
  useEffect(() => {
    if (!dlgOpen) return
    api.data<{ name: string }[]>({ op: 'select', table: 'categories', limit: 30 })
      .then((r) => setCatList((((r.data as unknown as { name: string }[]) || []).map((c) => c.name).filter(Boolean))))
      .catch(() => {})
  }, [dlgOpen])

  // v2.65 (T-2): carrega os baldes diários do mês escolhido (ad_stats.month)
  const loadReport = useCallback((m: string) => {
    setRepBusy(true)
    api.data({ op: 'ad_stats' as unknown as 'select', table: 'ads', payload: { period: 0, month: m } })
      .then((r) => setRepStats(((r.data as unknown as { month?: MonthData | null })?.month) || null))
      .catch(() => setRepStats(null))
      .finally(() => setRepBusy(false))
  }, [])
  useEffect(() => { loadReport(repMonth) }, [loadReport, repMonth])
  // últimos 6 meses (mês corrente primeiro)
  const monthOptions = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i)
    return d.toISOString().slice(0, 7)
  })
  const monthLabel = (m: string) => {
    const [y, mo] = m.split('-').map(Number)
    return new Date(Date.UTC(y, (mo || 1) - 1, 1)).toLocaleDateString(lang || undefined, { month: 'long', year: 'numeric' })
  }
  // v2.98: limpa o alvo de impressão no afterprint — antes o body ficava com
  // data-print-target preso para sempre e o Ctrl+P noutra página saía errado
  const printMonthly = () => {
    const b = document.body as { dataset: Record<string, string> }
    try { b.dataset.printTarget = 'monthly' } catch { /* ignora */ }
    const cleanup = () => { try { delete b.dataset.printTarget } catch { /* ignora */ } window.removeEventListener('afterprint', cleanup) }
    window.addEventListener('afterprint', cleanup)
    window.print()
    setTimeout(cleanup, 60_000)
  }
  // v2.66 (U-2): relatório mensal em CSV — série diária + linha TOTAL
  const exportMonthlyCsv = () => {
    if (!repStats?.series?.length) return
    const rows = [
      ...repStats.series.map((s) => ({
        day: s.day, impressions: s.impressions, clicks: s.clicks,
        ctr: Number(s.impressions) > 0 ? Math.round((s.clicks / s.impressions) * 1000) / 10 : 0,
      })),
      { day: `TOTAL ${repMonth}`, impressions: repStats.totals.impressions, clicks: repStats.totals.clicks, ctr: repStats.totals.ctr },
    ]
    downloadCSV(`carsai-ads-mensal-${repMonth}.csv`, toCSV(rows, [
      { key: 'day', label: t('ads.csvDay') }, { key: 'impressions', label: t('ads.colImp') },
      { key: 'clicks', label: t('ads.colClicks') }, { key: 'ctr', label: t('ads.colCtr') },
    ]))
  }

  const loadStats = useCallback((period: string) => {
    api.data<{ series: { day: string; impressions: number; clicks: number }[]; totals: { impressions: number; clicks: number; ctr: number }; ads: number; perAd?: PerAdRow[] }>({ op: 'ad_stats' as unknown as 'select', table: 'ads', payload: { period: Number(period) || 0 } })
      .then((r) => setStats((r.data as unknown as typeof stats) || null))
      .catch(() => setStats(null))
  }, [])
  useEffect(() => { loadStats(rankPeriod) }, [loadStats, rankPeriod])

  // v2.64 (S-3): exportação CSV — série diária (cartão de estatísticas) e
  // ranking por anúncio (com linhas A/B… por variante)
  const exportStatsCsv = () => {
    if (!stats?.series?.length) return
    downloadCSV(`carsai-ads-diaria-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(
      stats.series.map((s) => ({ ...s, ctr: Number(s.impressions) > 0 ? Math.round((s.clicks / s.impressions) * 1000) / 10 : 0 })),
      [{ key: 'day', label: t('ads.csvDay') }, { key: 'impressions', label: t('ads.colImp') }, { key: 'clicks', label: t('ads.colClicks') }, { key: 'ctr', label: t('ads.colCtr') }],
    ))
  }
  const exportRankCsv = () => {
    if (!stats?.perAd?.length) return
    const rows = stats.perAd.flatMap((r) => [
      { ad: r.name, variant: '-', impressions: r.impressions, clicks: r.clicks, ctr: r.ctr, goal: r.impressions_goal || '' },
      ...(r.variants || []).map((v) => ({
        ad: r.name, variant: vLabel(v.variant), impressions: v.impressions, clicks: v.clicks, ctr: v.ctr, goal: '',
      })),
    ])
    downloadCSV(`carsai-ads-ranking-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows, [
      { key: 'ad', label: t('ads.colAd') }, { key: 'variant', label: t('ads.abVariantRow') },
      { key: 'impressions', label: t('ads.colImp') }, { key: 'clicks', label: t('ads.colClicks') },
      { key: 'ctr', label: t('ads.colCtr') }, { key: 'goal', label: t('ads.goal') },
    ]))
  }

  // v2.64 (S-4): declarar/remover o vencedor do teste A/B (0 = A, 1 = B, …)
  const declareWinner = (adId: string, idx: number | null) => {
    api.data({ op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: adId }], payload: { winner_variant: idx } })
      .then(() => { toast.success(t('c.saved')); loadStats(rankPeriod) })
      .catch((e) => toast.error(e instanceof Error ? e.message : t('c.error')))
  }

  if (data === null) return <Loading />
  if (!data) return <PartnerEmpty />
  const activeCount = data.stats.ads_active
  const atLimit = activeCount >= data.plan_limit

  // v2.60: capacidades do plano — formatos e locais que o parceiro pode usar
  const plan = data.partner.plan || 'free'
  const caps = PLAN_CAPS[plan] || PLAN_CAPS.free
  const planKey = plan === 'premium' ? 'pt.planPremium' : plan === 'basic' ? 'pt.planBasic' : 'pt.planFree'
  const formatLabel = (f?: string | null) => t(f === 'native' ? 'ads.formatNative' : f === 'interstitial' ? 'ads.formatInterstitial' : 'ads.formatBanner')
  // v2.61: rótulos dos locais via i18n (AD_PLACEMENTS deixou de ter label PT)
  const placementLabel = (p: string) => {
    const item = AD_PLACEMENTS.find((x) => x.key === p)
    return item ? t(item.keyI18n) : p
  }
  const fmtDay = (d: string) => d ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : ''

  const save = async () => {
    if (!editing?.name.trim() || !editing.content.trim()) return toast.error(t('pt.needAdFields'))
    setBusy(true)
    try {
      await api.data({
        op: editing.id ? 'update' : 'insert', table: 'ads',
        filters: editing.id ? [{ op: 'eq', col: 'id', val: editing.id }] : undefined,
        payload: {
          name: editing.name.trim(), placement: editing.placement, kind: editing.kind,
          format: editing.format || 'banner',
          content: editing.content, link_url: editing.link_url.trim() || null,
          // v2.61 (Lote P-2): peso de rotação + período da campanha (opt-in)
          priority: Number(editing.priority) || 0,
          starts_at: editing.starts_at ? new Date(editing.starts_at).toISOString() : null,
          ends_at: editing.ends_at ? new Date(editing.ends_at).toISOString() : null,
          // v2.62 (Q-3): meta de impressões (vazio = sem meta) — ao atingir,
          // o anúncio deixa de ser servido automaticamente
          impressions_goal: editing.impressions_goal ? Math.max(1, Math.round(Number(editing.impressions_goal) || 0)) || null : null,
          // v2.64 (S-2): limite diário da intersticial (0 = sem limite)
          frequency_cap: Math.max(0, Math.round(Number(editing.frequency_cap) || 0)),
          // v2.68 (W-1): segundos até o botão de fechar da intersticial aparecer
          close_after: Math.max(0, Math.min(60, Math.round(Number(editing.close_after) || 0))),
          // v2.64 (S-1): segmentação por idioma/país (vazio = todos)
          target_langs: editing.target_langs.trim(),
          target_countries: editing.target_countries.trim().toUpperCase(),
          // v2.65 (T-1): segmentação por dispositivo ('' = todos)
          target_device: editing.device === 'native' || editing.device === 'web' ? editing.device : '',
          // v2.66 (U-3): segmentação por categoria (vazio = todas as páginas)
          target_categories: editing.cats.trim(),
          // v2.64 (S-4): A/B MULTI — peso do A + variantes B…E com peso
          ab_weight: Math.max(1, Math.round(Number(editing.abw) || 1)),
          variants: editing.vlist.filter((v) => v.content.trim()).map((v) => ({
            content: v.content, link_url: v.link.trim() || null,
            weight: Math.max(1, Math.round(Number(v.weight) || 1)),
          })),
        },
      })
      toast.success(t(editing.id ? 'pt.adUpdated' : 'pt.adCreated'))
      setDlg(false); setEditing(null); reload(); loadStats(rankPeriod)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const toggleOwn = (a: PartnerAd) => {
    // activar exige aprovação do admin; desactivar é livre
    if (!a.is_active && a.status !== 'approved') return toast.error(t('pt.waitApproval'))
    return api.data({
      op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: a.id }],
      payload: { is_active: !a.is_active },
    }).then(() => reload()).catch((e) => toast.error(e instanceof Error ? e.message : t('c.error')))
  }

  const del = async (a: PartnerAd) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try {
      await api.data({ op: 'delete', table: 'ads', filters: [{ op: 'eq', col: 'id', val: a.id }] })
      reload()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="partner-ads">
      <AreaHead icon={Megaphone} title={t('pt.adsTitle')} sub={t('pt.adsSub')} actions={
        <Button onClick={() => { setEditing({ name: '', placement: 'blog_top', format: 'banner', kind: 'html', content: '', link_url: '', priority: 5, starts_at: '', ends_at: '', impressions_goal: '', frequency_cap: '0', close_after: '10', target_langs: '', target_countries: '', device: '', cats: '', abw: '1', vlist: [] }); setDlg(true) }} disabled={atLimit} className="rounded-full" data-testid="partner-ad-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('pt.newAd')}
        </Button>
      } />
      <p className="text-xs text-muted-foreground">{t('pt.limitInfo').replace('{active}', String(activeCount)).replace('{limit}', String(data.plan_limit))}</p>
      {atLimit && <p className="text-xs text-amber-700 bg-amber-500/10 rounded-full px-3 py-2 w-fit flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 shrink-0" />{t('pt.atLimit')}</p>}

      {/* v2.62 (Q-3): alerta de fim de campanha — meta atingida ou período expirado */}
      {(() => {
        const now = Date.now()
        const ended = data.ads.filter((a) => (a.impressions_goal ? Number(a.impressions) >= Number(a.impressions_goal) : false) || (a.ends_at ? new Date(a.ends_at).getTime() < now : false))
        if (!ended.length) return null
        return (
          <div className="flex items-start gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400" data-testid="partner-campaign-alert">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('ads.campaignEndedAlert').replace('{count}', String(ended.length)).replace('{names}', ended.slice(0, 3).map((a) => a.name).join(', '))}</span>
          </div>
        )
      })()}

      {/* v2.61 (Lote P-1): estatísticas — série diária + CTR
          v2.64 (S-3): exportação da série diária em CSV */}
      <section className="carsai-surface rounded-2xl p-4" data-testid="partner-ad-stats">
        <h3 className="font-semibold text-sm flex items-center gap-2 flex-wrap">
          <BarChart3 className="w-4 h-4 text-primary" /> {t('ads.statsTitle')}
          {stats && <Badge variant="secondary" className="rounded-full text-[10px]">{t('ads.statsCtr')} {String(stats.totals.ctr).replace('.', ',')}%</Badge>}
          <Button size="sm" variant="ghost" className="h-7 ml-auto text-[11px] rounded-full" onClick={exportStatsCsv} disabled={!stats?.series?.length} data-testid="partner-stats-csv">
            <Download className="w-3.5 h-3.5 mr-1" /> {t('ads.exportCsv')}
          </Button>
        </h3>
        {stats ? (
          <>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{fmtNum(stats.totals.impressions)}</p><p className="carsai-label mt-0.5 text-[9px]">{t('pt.impressions')}</p></div>
              <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{fmtNum(stats.totals.clicks)}</p><p className="carsai-label mt-0.5 text-[9px]">{t('pt.clicks')}</p></div>
              <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{stats.ads}</p><p className="carsai-label mt-0.5 text-[9px]">{t('pt.statActiveAds')}</p></div>
            </div>
            {stats.series.some((s) => s.impressions > 0 || s.clicks > 0) ? (
              <div className="mt-4" data-testid="partner-stats-chart">
                <p className="carsai-label mb-2">{t('ads.stats14')}</p>
                <div className="flex items-end gap-1 h-24">
                  {stats.series.map((s) => {
                    const max = Math.max(...stats.series.map((x) => Math.max(x.impressions, 1)))
                    const hi = Math.max(4, Math.round((s.impressions / max) * 100))
                    const hc = s.clicks > 0 ? Math.max(8, Math.round((s.clicks / max) * 100)) : 0
                    return (
                      <div key={s.day} className="flex-1 h-full flex flex-col justify-end items-center gap-0.5" title={`${fmtDay(s.day)}: ${s.impressions} ${t('pt.impressions')} · ${s.clicks} ${t('pt.clicks')}`}>
                        <div className="w-full max-w-6 rounded-t-full bg-[color:var(--gold)]" style={{ height: `${hc}%` }} />
                        <div className="w-full max-w-6 rounded-t-full bg-primary" style={{ height: `${hi}%` }} />
                      </div>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-primary" /> {t('ads.legendImp')}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[color:var(--gold)]" /> {t('ads.legendClicks')}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground tnum">{fmtDay(stats.series[0]?.day || '')} → {fmtDay(stats.series[stats.series.length - 1]?.day || '')}</span>
                </div>
              </div>
            ) : <p className="text-xs text-muted-foreground mt-3">{t('ads.statsEmpty')}</p>}
          </>
        ) : <p className="text-xs text-muted-foreground mt-2">{t('c.loading')}</p>}
      </section>

      {/* v2.62 (Q-4): ranking de anúncios — por impressões/cliques/CTR, período filtrável */}
      {stats?.perAd && stats.perAd.length > 0 && (
        <section className="carsai-surface rounded-2xl p-4" data-testid="partner-ad-ranking">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Trophy className="w-4 h-4 text-[color:var(--gold)]" /> {t('ads.rankTitle')}</h3>
            <div className="flex items-center gap-2">
              {/* v2.64 (S-3): exportar o ranking (por anúncio + variantes) em CSV */}
              <Button size="sm" variant="ghost" className="h-8 text-[11px] rounded-full" onClick={exportRankCsv} disabled={!stats.perAd?.length} data-testid="partner-rank-csv">
                <Download className="w-3.5 h-3.5 mr-1" /> {t('ads.exportCsv')}
              </Button>
              <Select value={rankPeriod} onValueChange={(v) => setRankPeriod(v)}>
              <SelectTrigger className="h-8 w-36 text-xs rounded-full" data-testid="partner-rank-period"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="7">{t('ads.rank7')}</SelectItem>
                <SelectItem value="30">{t('ads.rank30')}</SelectItem>
                <SelectItem value="0">{t('ads.rankAll')}</SelectItem>
              </SelectContent>
            </Select>
            </div>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-xs" data-testid="partner-rank-table">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b">
                  <th className="py-1.5 pr-2 font-semibold">#</th>
                  <th className="py-1.5 pr-2 font-semibold">{t('ads.colAd')}</th>
                  <th className="py-1.5 pr-2 font-semibold text-right cursor-pointer hover:text-foreground" onClick={() => setRankSort('impressions')}>{t('ads.colImp')}{rankSort === 'impressions' ? ' ↓' : ''}</th>
                  <th className="py-1.5 pr-2 font-semibold text-right cursor-pointer hover:text-foreground" onClick={() => setRankSort('clicks')}>{t('ads.colClicks')}{rankSort === 'clicks' ? ' ↓' : ''}</th>
                  <th className="py-1.5 font-semibold text-right cursor-pointer hover:text-foreground" onClick={() => setRankSort('ctr')}>{t('ads.colCtr')}{rankSort === 'ctr' ? ' ↓' : ''}</th>
                </tr>
              </thead>
              <tbody>
                {[...stats.perAd].sort((x, y) => y[rankSort] - x[rankSort]).map((r, i) => (
                  <React.Fragment key={r.id}>
                    <tr className="border-b last:border-0" data-testid="partner-rank-row">
                      <td className="py-1.5 pr-2 font-bold text-muted-foreground tnum">{i + 1}</td>
                      <td className="py-1.5 pr-2 max-w-48 font-medium" title={r.name}>
                        <span className="block truncate">{r.name}</span>
                        {/* v2.67 (V-2): pré-visualização por categoria — as categorias-alvo de cada anúncio no ranking */}
                        {r.target_categories ? (
                          <span className="block text-[9px] text-muted-foreground truncate" data-testid="partner-rank-cats">{t('ads.targetCats')}: {r.target_categories}</span>
                        ) : null}
                      </td>
                      <td className="py-1.5 pr-2 text-right tnum">{fmtNum(r.impressions)}</td>
                      <td className="py-1.5 pr-2 text-right tnum">{fmtNum(r.clicks)}</td>
                      <td className="py-1.5 text-right tnum">{String(r.ctr).replace('.', ',')}%</td>
                    </tr>
                    {/* v2.63 (R-3): comparação A/B por anúncio (CTR por variante)
                        v2.64 (S-4): letras A/B/C… · vencedor com selo e botões
                        para declarar/remover (o AdSlot passa a servir o vencedor) */}
                    {(r.variants || []).map((v) => {
                      const vi = Number(v.variant)
                      const isWin = r.winner_variant !== null && r.winner_variant !== undefined && r.winner_variant === vi
                      // v2.66 (U-1): significância da diferença de CTR vs criativo A
                      const vA = vi === 0 ? null : (r.variants || []).find((x) => Number(x.variant) === 0)
                      const sig = vi === 0 ? 'na' : abSignificance(vA?.impressions || 0, vA?.clicks || 0, v.impressions, v.clicks)
                      return (
                        <tr key={`${r.id}-${v.variant}`} className="border-b last:border-0 bg-secondary/30 text-muted-foreground" data-testid="partner-rank-variant">
                          <td className="py-1 pr-2" />
                          <td className="py-1 pr-2 text-[11px]">
                            <Badge variant="secondary" className="mr-1 rounded-full text-[9px]">{vLabel(v.variant)}</Badge>
                            {t('ads.abVariantRow')}
                            {isWin && (
                              <Badge className="ml-1.5 rounded-full text-[9px] bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/40" data-testid="partner-rank-winner-badge">
                                <Crown className="w-2.5 h-2.5 mr-0.5" />{t('ads.winnerIs')}
                              </Badge>
                            )}
                            {sig !== 'na' && (
                              <Badge className={`ml-1.5 rounded-full text-[9px] ${sig === 'sig' ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/40' : 'bg-secondary text-muted-foreground'}`} data-testid={`partner-rank-ab-${sig}`}>
                                {sig === 'sig' ? t('ads.abSig') : t('ads.abSigNs')}
                              </Badge>
                            )}
                          </td>
                          <td className="py-1 pr-2 text-right tnum text-[11px]">{fmtNum(v.impressions)}</td>
                          <td className="py-1 pr-2 text-right tnum text-[11px]">{fmtNum(v.clicks)}</td>
                          <td className="py-1 text-right tnum text-[11px]">
                            {String(v.ctr).replace('.', ',')}%
                            {isWin ? (
                              <button type="button" className="ml-1.5 text-[10px] underline text-muted-foreground hover:text-rose-600" onClick={() => declareWinner(r.id, null)} data-testid="partner-rank-winner-clear">{t('ads.winnerClear')}</button>
                            ) : (r.variants || []).length > 1 && (
                              <button type="button" className="ml-1.5 text-[10px] underline text-muted-foreground hover:text-amber-600" onClick={() => declareWinner(r.id, vi)} data-testid="partner-rank-winner">{t('ads.declareWinner')}</button>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* v2.63 (R-1): preferência de relatório — diário/semanal/desligado */}
      <section className="carsai-surface rounded-2xl p-4 flex flex-wrap items-center gap-3 justify-between" data-testid="partner-report-pref">
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{t('ads.repPrefTitle')}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t('ads.repPrefHint')}</p>
        </div>
        <Select value={repFreq} onValueChange={saveFreq}>
          <SelectTrigger className="h-8 w-40 text-xs rounded-full" data-testid="partner-report-freq"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">{t('ads.repFreqDaily')}</SelectItem>
            <SelectItem value="weekly">{t('ads.repFreqWeekly')}</SelectItem>
            <SelectItem value="monthly">{t('ads.repFreqMonthly')}</SelectItem>
            <SelectItem value="off">{t('ads.repFreqOff')}</SelectItem>
          </SelectContent>
        </Select>
      </section>

      {/* v2.65 (T-2): relatório mensal imprimível — resumo do mês escolhido com
          gráfico diário, totais, ranking por anúncio e valor simulado; PDF via
          "Guardar como PDF" (só esta área aparece no @media print) */}
      <section className="carsai-surface rounded-2xl p-4" data-testid="partner-monthly-report">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" /> {t('ads.monthlyTitle')}</h3>
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={repMonth} onValueChange={setRepMonth}>
              <SelectTrigger className="h-8 w-44 text-xs rounded-full" data-testid="partner-monthly-select"><SelectValue /></SelectTrigger>
              <SelectContent>
                {monthOptions.map((m) => <SelectItem key={m} value={m}>{monthLabel(m)}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" className="rounded-full" onClick={printMonthly} data-testid="partner-monthly-print">
              <Printer className="w-3.5 h-3.5 mr-1.5" /> {t('ads.monthlyPrint')}
            </Button>
            {/* v2.66 (U-2): exportar a série diária do mês em CSV */}
            <Button size="sm" variant="outline" className="rounded-full" onClick={exportMonthlyCsv} disabled={repBusy || !repStats?.series?.length} data-testid="partner-monthly-csv">
              <Download className="w-3.5 h-3.5 mr-1.5" /> {t('ads.monthlyCsv')}
            </Button>
          </div>
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">{t('ads.monthlyHint')}</p>
        <div id="ad-monthly-print" className="mt-3 rounded-2xl border p-4 text-xs space-y-3">
          <div className="flex items-center justify-between gap-2 border-b pb-2">
            <div>
              <p className="font-bold text-sm">Carsai LMS</p>
              <p className="text-muted-foreground">{t('ads.monthlySub')}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{data.partner.name}</p>
              <p className="text-muted-foreground">{monthLabel(repMonth)}</p>
            </div>
          </div>
          {repBusy ? (
            <p className="text-center text-muted-foreground py-4"><Loader2 className="w-4 h-4 animate-spin inline-block mr-1.5" />{t('c.loading')}</p>
          ) : !repStats || (repStats.totals.impressions === 0 && repStats.totals.clicks === 0) ? (
            <p className="text-center text-muted-foreground py-4">{t('ads.monthlyEmpty')}</p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{fmtNum(repStats.totals.impressions)}</p><p className="carsai-label mt-0.5 text-[9px]">{t('pt.impressions')}</p></div>
                <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{fmtNum(repStats.totals.clicks)}</p><p className="carsai-label mt-0.5 text-[9px]">{t('pt.clicks')}</p></div>
                <div className="rounded-xl bg-secondary/50 p-2 text-center"><p className="stat-num text-lg">{String(repStats.totals.ctr).replace('.', ',')}%</p><p className="carsai-label mt-0.5 text-[9px]">{t('ads.colCtr')}</p></div>
              </div>
              {/* gráfico diário do mês (impressões + cliques) */}
              <div className="flex items-end gap-0.5 h-20" data-testid="partner-monthly-chart">
                {repStats.series.map((s) => {
                  const max = Math.max(...repStats.series.map((x) => Math.max(x.impressions, 1)))
                  const hi = Math.max(3, Math.round((s.impressions / max) * 100))
                  const hc = s.clicks > 0 ? Math.max(8, Math.round((s.clicks / max) * 100)) : 0
                  return (
                    <div key={s.day} className="flex-1 h-full flex flex-col justify-end items-center gap-0.5" title={`${s.day.slice(8, 10)}: ${s.impressions} · ${s.clicks}`}>
                      <div className="w-full max-w-5 rounded-t-full bg-[color:var(--gold)]" style={{ height: `${hc}%` }} />
                      <div className="w-full max-w-5 rounded-t-full bg-primary" style={{ height: `${hi}%` }} />
                    </div>
                  )
                })}
              </div>
              <table className="w-full">
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b">
                    <th className="py-1 pr-2 font-semibold">{t('ads.colAd')}</th>
                    <th className="py-1 pr-2 font-semibold text-right">{t('ads.colImp')}</th>
                    <th className="py-1 pr-2 font-semibold text-right">{t('ads.colClicks')}</th>
                    <th className="py-1 font-semibold text-right">{t('ads.colCtr')}</th>
                  </tr>
                </thead>
                <tbody>
                  {repStats.perAd.filter((r) => r.impressions > 0 || r.clicks > 0).map((r) => (
                    <tr key={r.id} className="border-b last:border-0">
                      <td className="py-1 pr-2 max-w-40 truncate">{r.name}</td>
                      <td className="py-1 pr-2 text-right tnum">{fmtNum(r.impressions)}</td>
                      <td className="py-1 pr-2 text-right tnum">{fmtNum(r.clicks)}</td>
                      <td className="py-1 text-right tnum">{String(r.ctr).replace('.', ',')}%</td>
                    </tr>
                  ))}
                  {!repStats.perAd.some((r) => r.impressions > 0 || r.clicks > 0) && (
                    <tr><td colSpan={4} className="py-2 text-center text-muted-foreground">{t('ads.monthlyEmpty')}</td></tr>
                  )}
                </tbody>
              </table>
              <p className="text-[10px] text-muted-foreground border-t pt-2">{t('ads.monthlyValue').replace('{value}', fmtMoney(Math.round((repStats.totals.impressions / 1000) * INVOICE_CPM), 'MZN')).replace('{cpm}', fmtMoney(INVOICE_CPM, 'MZN'))}</p>
            </>
          )}
        </div>
      </section>

      {/* v2.63 (R-2): recibo/factura SIMULADA da campanha — imprimível (PDF via
          "Guardar como PDF" do sistema); nada é cobrado, valores estimados */}
      {stats && (
        <section className="carsai-surface rounded-2xl p-4" data-testid="partner-invoice">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Receipt className="w-4 h-4 text-primary" /> {t('ads.invoiceTitle')}</h3>
            <Button size="sm" variant="outline" className="rounded-full" onClick={() => { try { const b = document.body as { dataset: Record<string, string> }; b.dataset.printTarget = 'invoice'; const cleanup = () => { try { delete b.dataset.printTarget } catch { /* ignora */ } window.removeEventListener('afterprint', cleanup) }; window.addEventListener('afterprint', cleanup); window.print(); setTimeout(cleanup, 60_000) } catch { /* ignora */ } }} data-testid="partner-invoice-print">
              <Printer className="w-3.5 h-3.5 mr-1.5" /> {t('ads.invoicePrint')}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">{t('ads.invoiceHint').replace('{period}', rankPeriod === '7' ? t('ads.rank7') : rankPeriod === '30' ? t('ads.rank30') : t('ads.rankAll'))}</p>
          {/* área de impressão: só ela aparece no PDF (@media print em ad-invoice.css) */}
          <div id="ad-invoice-print" className="mt-3 rounded-2xl border p-4 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2 border-b pb-2">
              <div>
                <p className="font-bold text-sm">Carsai LMS</p>
                <p className="text-muted-foreground">{t('ads.invoiceSimulated')}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{data.partner.name}</p>
                <p className="text-muted-foreground">{new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wide text-muted-foreground border-b">
                  <th className="py-1 pr-2 font-semibold">{t('ads.colAd')}</th>
                  <th className="py-1 pr-2 font-semibold text-right">{t('ads.colImp')}</th>
                  <th className="py-1 pr-2 font-semibold text-right">{t('ads.colClicks')}</th>
                  <th className="py-1 pr-2 font-semibold text-right">{t('ads.colCtr')}</th>
                  <th className="py-1 font-semibold text-right">{t('ads.invoiceValue')}</th>
                </tr>
              </thead>
              <tbody>
                {(stats.perAd || []).map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-1 pr-2 max-w-40 truncate">{r.name}</td>
                    <td className="py-1 pr-2 text-right tnum">{fmtNum(r.impressions)}</td>
                    <td className="py-1 pr-2 text-right tnum">{fmtNum(r.clicks)}</td>
                    <td className="py-1 pr-2 text-right tnum">{String(r.ctr).replace('.', ',')}%</td>
                    <td className="py-1 text-right tnum">{fmtMoney(Math.round((r.impressions / 1000) * INVOICE_CPM), 'MZN')}</td>
                  </tr>
                ))}
                {(stats.perAd || []).length === 0 && (
                  <tr><td colSpan={5} className="py-2 text-center text-muted-foreground">{t('ads.invoiceEmpty')}</td></tr>
                )}
              </tbody>
              {(stats.perAd || []).length > 0 && (
                <tbody>
                  <tr className="font-bold">
                    <td className="py-1 pr-2">{t('ads.invoiceTotal')}</td>
                    <td className="py-1 pr-2 text-right tnum">{fmtNum(stats.totals.impressions)}</td>
                    <td className="py-1 pr-2 text-right tnum">{fmtNum(stats.totals.clicks)}</td>
                    <td className="py-1 pr-2 text-right tnum">{String(stats.totals.ctr).replace('.', ',')}%</td>
                    <td className="py-1 text-right tnum">{fmtMoney(Math.round((stats.totals.impressions / 1000) * INVOICE_CPM), 'MZN')}</td>
                  </tr>
                </tbody>
              )}
            </table>
            <p className="text-[10px] text-muted-foreground border-t pt-2">{t('ads.invoiceFootnote').replace('{cpm}', fmtMoney(INVOICE_CPM, 'MZN'))}</p>
          </div>
        </section>
      )}

      {/* v2.60: o teu plano inclui — formatos e locais disponíveis no plano actual */}
      <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4" data-testid="partner-plan-caps">
        <h3 className="font-semibold text-sm flex items-center gap-2 flex-wrap">
          {t('pt.planCapabilities')}
          <Badge className="rounded-full bg-primary/10 text-primary border border-primary/25">{t(planKey)}</Badge>
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <div>
            <p className="carsai-label">{t('pt.adFormats')}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {caps.formats.map((f) => <Badge key={f} variant="secondary" className="rounded-full">{formatLabel(f)}</Badge>)}
            </div>
          </div>
          <div>
            <p className="carsai-label">{t('pt.adPlacements')}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {caps.placements.map((p) => <Badge key={p} variant="secondary" className="rounded-full">{placementLabel(p)}</Badge>)}
            </div>
          </div>
        </div>
      </section>

      {data.ads.length === 0 ? <Empty icon={Megaphone} title={t('pt.noAds')} /> : (
        <div className="space-y-2">
          {data.ads.map((a) => {
            const st = AD_ST[a.status] || AD_ST.pending
            return (
              <div key={a.id} className="carsai-surface carsai-surface-hover rounded-2xl p-4 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-48">
                  <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                    {a.name}
                    <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge>
                    {a.is_active
                      ? <Badge className="rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] border border-emerald-500/25"><Eye className="w-3 h-3 mr-0.5" />{t('s.active')}</Badge>
                      : <Badge variant="secondary" className="rounded-full text-[10px]"><EyeOff className="w-3 h-3 mr-0.5" />{t('s.inactive')}</Badge>}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {placementLabel(a.placement)} · {formatLabel(a.format)} · {a.kind} · {fmtDate(a.created_at)}
                    {typeof a.priority === 'number' ? ` · ${t('ads.priority')} ${a.priority}` : ''}
                    {a.starts_at || a.ends_at ? ` · ${a.starts_at ? fmtDate(a.starts_at) : '…'} → ${a.ends_at ? fmtDate(a.ends_at) : '…'}` : ''}
                    {a.impressions_goal ? ` · ${t('ads.goal')}: ${fmtNum(a.impressions)}/${fmtNum(a.impressions_goal)}` : ''}
                  </p>
                  {/* v2.62 (Q-3): estado da campanha — meta atingida / período terminado */}
                  {((a.impressions_goal ? Number(a.impressions) >= Number(a.impressions_goal) : false) || (a.ends_at ? new Date(a.ends_at).getTime() < Date.now() : false)) && (
                    <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-amber-700 dark:text-amber-400">
                      <AlertTriangle className="w-3 h-3" /> {a.impressions_goal && Number(a.impressions) >= Number(a.impressions_goal) ? t('ads.goalReached') : t('ads.campaignEnded')}
                    </p>
                  )}
                </div>
                <div className="text-right text-[11px] text-muted-foreground tnum">
                  <p>{fmtNum(a.impressions)} {t('pt.impressions')}</p>
                  <p>{fmtNum(a.clicks)} {t('pt.clicks')}</p>
                </div>
                <div className="flex gap-1">
                  {(a.status === 'approved') && (
                    <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full" title={a.is_active ? t('s.inactive') : t('s.active')} onClick={() => void toggleOwn(a)}>
                      {a.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full" onClick={() => { const a2 = a; setEditing({ id: a2.id, name: a2.name, placement: a2.placement, format: a2.format || 'banner', kind: a2.kind, content: a2.content, link_url: a2.link_url || '', priority: Number(a2.priority) || 0, starts_at: a2.starts_at ? String(a2.starts_at).slice(0, 16) : '', ends_at: a2.ends_at ? String(a2.ends_at).slice(0, 16) : '', impressions_goal: a2.impressions_goal ? String(a2.impressions_goal) : '', frequency_cap: String(a2.frequency_cap ?? 0), close_after: String(a2.close_after ?? 10), target_langs: a2.target_langs || '', target_countries: a2.target_countries || '', device: a2.target_device || '', cats: a2.target_categories || '', abw: String(a2.ab_weight ?? 1), vlist: (a2.variants || []).map((v) => ({ content: v?.content || '', link: v?.link_url || '', weight: String(v?.weight ?? 1) })) }); setDlg(true) }}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full text-rose-600" onClick={() => void del(a)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl" data-testid="partner-ad-dialog">
          <DialogHeader><DialogTitle>{editing?.id ? t('pt.editAd') : t('pt.newAd')}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              {/* v2.60: lembrete das capacidades do plano actual */}
              <p className="text-[11px] text-muted-foreground">{t('ads.planFormats')}: {caps.formats.map((f) => formatLabel(f)).join(' · ')} — {t('ads.planPlacements')}: {caps.placements.length}</p>
              <div><Label>{t('pt.adName')} *</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{t('pt.placement')}</Label>
                  <Select value={editing.placement} onValueChange={(v) => setEditing({ ...editing, placement: v })}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {/* v2.60: locais fora do plano ficam desactivados (tooltip explica) */}
                      {AD_PLACEMENTS.map((p) => (
                        <SelectItem key={p.key} value={p.key} disabled={!caps.placements.includes(p.key)}
                          title={caps.placements.includes(p.key) ? undefined : t('ads.planLockedHint')}>
                          {t(p.keyI18n)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>{t('pt.kind')}</Label>
                  <Select value={editing.kind} onValueChange={(v) => setEditing({ ...editing, kind: v })}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {AD_KINDS.map((k) => <SelectItem key={k} value={k}>{k.toUpperCase()}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div><Label>{t('pt.format')}</Label>
                <Select value={editing.format || 'banner'} onValueChange={(v) => setEditing({ ...editing, format: v })}>
                  <SelectTrigger className="mt-1" data-testid="partner-ad-format"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {/* v2.60: formatos fora do plano ficam desactivados (tooltip explica) */}
                    {FORMATS.map((f) => (
                      <SelectItem key={f} value={f} disabled={!caps.formats.includes(f)}
                        title={caps.formats.includes(f) ? undefined : t('ads.planLockedHint')}>
                        {formatLabel(f)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div><Label>{t('pt.content')} *</Label>
                {editing.kind === 'text' || editing.kind === 'html'
                  ? <div className="mt-1"><QuillEditor value={editing.content} onChange={(v) => setEditing({ ...editing, content: v })} variant="full" /></div>
                  : <Textarea value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} rows={3} className="mt-1 font-mono" placeholder={editing.kind === 'image' || editing.kind === 'video' ? 'data:image/png;base64,…' : ''} />}
              </div>
              <div><Label>{t('pt.linkUrl')}</Label><Input value={editing.link_url} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
              {/* v2.61 (Lote P-2): peso de rotação + período da campanha */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label>{t('ads.priority')}</Label>
                  <Input type="number" min={0} max={100} value={editing.priority} onChange={(e) => setEditing({ ...editing, priority: Number(e.target.value) })} className="mt-1" data-testid="partner-ad-priority" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.priorityHint')}</p>
                </div>
                <div><Label>{t('ads.starts')}</Label><Input type="datetime-local" value={editing.starts_at} onChange={(e) => setEditing({ ...editing, starts_at: e.target.value })} className="mt-1" data-testid="partner-ad-starts" /></div>
                <div><Label>{t('ads.ends')}</Label><Input type="datetime-local" value={editing.ends_at} onChange={(e) => setEditing({ ...editing, ends_at: e.target.value })} className="mt-1" data-testid="partner-ad-ends" /></div>
              </div>
              <p className="text-[11px] text-muted-foreground">{t('ads.periodHint')}</p>
              {/* v2.62 (Q-3) + v2.64 (S-2): meta de impressões + limite diário
                  da intersticial (respiro estilo AdSense, 0 = sem limite) */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <Label>{t('ads.goal')}</Label>
                  <Input type="number" min={1} value={editing.impressions_goal} onChange={(e) => setEditing({ ...editing, impressions_goal: e.target.value })} className="mt-1" placeholder={t('ads.goalHint')} data-testid="partner-ad-goal" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.goalHint')}</p>
                </div>
                <div>
                  <Label>{t('ads.freqCap')}</Label>
                  <Input type="number" min={0} value={editing.frequency_cap} onChange={(e) => setEditing({ ...editing, frequency_cap: e.target.value })} className="mt-1" data-testid="partner-ad-freqcap" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.freqCapHint')}</p>
                </div>
                {/* v2.68 (W-1): duração até o fecho da intersticial (5–15 s recomendado) */}
                <div>
                  <Label>{t('ads.closeAfter')}</Label>
                  <Input type="number" min={0} max={60} value={editing.close_after} onChange={(e) => setEditing({ ...editing, close_after: e.target.value })} className="mt-1" data-testid="partner-ad-closeafter" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.closeAfterHint')}</p>
                </div>
                <div className="self-end pb-1 text-[11px] text-muted-foreground">{t('ads.budgetNote')}</div>
              </div>
              {/* v2.64 (S-1): segmentação por idioma/país — vazio = servir a todos */}
              <div className="rounded-2xl border border-dashed p-3 space-y-2" data-testid="partner-ad-targeting">
                <p className="text-xs font-semibold flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-primary" /> {t('ads.targetTitle')}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-[11px]">{t('ads.targetLangs')}</Label>
                    <Input value={editing.target_langs} onChange={(e) => setEditing({ ...editing, target_langs: e.target.value })} className="mt-1" dir="ltr" placeholder="pt, en" data-testid="partner-ad-langs" />
                    <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetLangsHint')}</p>
                  </div>
                  <div>
                    <Label className="text-[11px]">{t('ads.targetCountries')}</Label>
                    <Input value={editing.target_countries} onChange={(e) => setEditing({ ...editing, target_countries: e.target.value })} className="mt-1" dir="ltr" placeholder="MZ, PT" data-testid="partner-ad-countries" />
                    <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetCountriesHint')}</p>
                  </div>
                </div>
                {/* v2.65 (T-1): segmentação por dispositivo/plataforma */}
                <div>
                  <Label className="text-[11px]">{t('ads.targetDevice')}</Label>
                  <Select value={editing.device || 'all'} onValueChange={(v) => setEditing({ ...editing, device: v === 'all' ? '' : v })}>
                    <SelectTrigger className="mt-1" data-testid="partner-ad-device"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('ads.deviceAll')}</SelectItem>
                      <SelectItem value="native">{t('ads.deviceNative')}</SelectItem>
                      <SelectItem value="web">{t('ads.deviceWeb')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetDeviceHint')}</p>
                </div>
                {/* v2.66 (U-3): segmentação por categoria — chips + lista livre */}
                <div>
                  <Label className="text-[11px]">{t('ads.targetCats')}</Label>
                  <Input value={editing.cats} onChange={(e) => setEditing({ ...editing, cats: e.target.value })} className="mt-1" dir="ltr" placeholder="Informática, Inglês" data-testid="partner-ad-cats" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetCatsHint')}</p>
                  {catList.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5" data-testid="partner-ad-cats-chips">
                      {catList.map((c) => {
                        const has = editing.cats.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(c.toLowerCase())
                        return (
                          <button key={c} type="button" onClick={() => {
                            const arr = editing.cats.split(',').map((s) => s.trim()).filter(Boolean)
                            const next = has ? arr.filter((x) => x.toLowerCase() !== c.toLowerCase()) : [...arr, c]
                            setEditing({ ...editing, cats: next.join(', ') })
                          }} className={`text-[10px] rounded-full border px-2 py-0.5 inline-flex items-center gap-1 transition-colors ${has ? 'bg-primary/10 text-primary border-primary/40' : 'bg-secondary text-muted-foreground hover:bg-secondary/70'}`} data-testid={`partner-ad-cat-${c}`}>
                            {has ? <Check className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}{c}
                          </button>
                        )
                      })}
                    </div>
                  )}
                  {/* v2.67 (V-2): múltiplas selecções visuais — checkboxes das categorias */}
                  {catList.length > 0 && (
                    <div className="mt-2 rounded-xl border bg-secondary/30 p-2 grid grid-cols-2 gap-x-3 gap-y-1 max-h-32 overflow-y-auto" data-testid="partner-ad-cats-checkboxes">
                      {catList.map((c) => {
                        const has = editing.cats.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(c.toLowerCase())
                        return (
                          <label key={c} className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer hover:text-foreground" data-testid={`partner-ad-catchk-${c}`}>
                            <input
                              type="checkbox"
                              checked={has}
                              onChange={() => {
                                const arr = editing.cats.split(',').map((s) => s.trim()).filter(Boolean)
                                const next = has ? arr.filter((x) => x.toLowerCase() !== c.toLowerCase()) : [...arr, c]
                                setEditing({ ...editing, cats: next.join(', ') })
                              }}
                              className="h-3.5 w-3.5 rounded accent-primary"
                            />
                            <span className="truncate">{c}</span>
                          </label>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
              {/* v2.63 (R-3) + v2.64 (S-4): teste A/B MULTI — criativo A com peso
                  e até 4 variantes (B…E) com conteúdo, link e peso próprios;
                  a distribuição segue os pesos e o vencedor declara-se no ranking */}
              <div className="rounded-2xl border border-dashed p-3 space-y-3" data-testid="partner-ad-ab">
                <p className="text-xs font-semibold flex items-center gap-1.5"><FlaskConical className="w-3.5 h-3.5 text-[color:var(--gold)]" /> {t('ads.abTitle')}</p>
                <p className="text-[10px] text-muted-foreground">{t('ads.abHintMulti')}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label className="text-[11px]">{t('ads.abWeightA')}</Label>
                    <Input type="number" min={1} value={editing.abw} onChange={(e) => setEditing({ ...editing, abw: e.target.value })} className="mt-1" data-testid="partner-ad-abweight" />
                    <p className="text-[10px] text-muted-foreground mt-1">{t('ads.abWeightHint')}</p>
                  </div>
                  <div className="flex items-end pb-1 text-[11px] text-muted-foreground">{t('ads.abWeightsNote')}</div>
                </div>
                {editing.vlist.map((v, i) => (
                  <div key={i} className="rounded-xl bg-secondary/40 p-2.5 space-y-2" data-testid={`partner-ad-variant-${i}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Label className="text-[11px]">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</Label>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Label className="text-[10px] text-muted-foreground">{t('ads.abWeight')}</Label>
                          <Input type="number" min={1} value={v.weight} onChange={(e) => setEditing({ ...editing, vlist: editing.vlist.map((x, j) => j === i ? { ...x, weight: e.target.value } : x) })} className="w-16 h-7 text-xs" />
                        </div>
                        <Button type="button" size="icon" variant="ghost" className="w-7 h-7 rounded-full text-rose-600" onClick={() => setEditing({ ...editing, vlist: editing.vlist.filter((_, j) => j !== i) })} aria-label={t('ads.abRemove')} data-testid={`partner-ad-variant-del-${i}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </div>
                    {editing.kind === 'text' || editing.kind === 'html'
                      ? <QuillEditor value={v.content} onChange={(val) => setEditing({ ...editing, vlist: editing.vlist.map((x, j) => j === i ? { ...x, content: val } : x) })} variant="full" />
                      : <Textarea value={v.content} onChange={(e) => setEditing({ ...editing, vlist: editing.vlist.map((x, j) => j === i ? { ...x, content: e.target.value } : x) })} rows={3} className="font-mono" placeholder={editing.kind === 'image' || editing.kind === 'video' ? 'data:image/png;base64,…' : ''} />}
                    <Input value={v.link} onChange={(e) => setEditing({ ...editing, vlist: editing.vlist.map((x, j) => j === i ? { ...x, link: e.target.value } : x) })} dir="ltr" placeholder="https://" />
                  </div>
                ))}
                {editing.vlist.length < 4 && (
                  <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={() => setEditing({ ...editing, vlist: [...editing.vlist, { content: '', link: '', weight: '1' }] })} data-testid="partner-ad-variant-add">
                    <Plus className="w-3.5 h-3.5 mr-1.5" /> {t('ads.abAdd')}
                  </Button>
                )}
              </div>
              {/* v2.61 (Lote P-3): pré-visualização em contexto real antes de submeter
                  v2.65 (T-3): pré-visualização SEGMENTADA — simula o que um visitante
                  do idioma/país/dispositivo escolhido veria (espelha o AdSlot) */}
              <div className="rounded-2xl bg-secondary/40 p-4" data-testid="partner-ad-preview">
                {/* v2.66 (U-4): alternância navegador / app nativa (moldura Android) */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="carsai-label">{t('ads.preview')}</p>
                  <div className="flex rounded-full border overflow-hidden text-[10px]" data-testid="partner-ad-prevdevice">
                    <button type="button" onClick={() => setPrevDevice('web')} className={`px-2.5 py-1 transition-colors ${prevDevice === 'web' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-secondary'}`}>{t('ads.prevWeb')}</button>
                    <button type="button" onClick={() => setPrevDevice('native')} className={`px-2.5 py-1 transition-colors ${prevDevice === 'native' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-secondary'}`}>{t('ads.prevNative')}</button>
                  </div>
                </div>
                {prevDevice === 'web' ? (
                  <>
                    <AdPreview kind={editing.kind as 'html'} content={editing.content} format={(editing.format || 'banner') as 'banner'} link_url={editing.link_url || null} name={editing.name} />
                    {editing.vlist.map((v, i) => v.content.trim() ? (
                      <div className="mt-3" key={i}>
                        <p className="carsai-label mb-1 text-[10px]">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</p>
                        <AdPreview kind={editing.kind as 'html'} content={v.content} format={(editing.format || 'banner') as 'banner'} link_url={v.link || null} name={editing.name} />
                      </div>
                    ) : null)}
                  </>
                ) : (
                  <div className="mx-auto w-[300px] rounded-[2rem] border-[7px] border-[color:var(--ink)] bg-background shadow-xl overflow-hidden" data-testid="partner-ad-phone">
                    <div className="flex items-center justify-between px-4 py-1 bg-[color:var(--ink)] text-[9px] text-[color:var(--ink-muted)] select-none" aria-hidden>
                      <span className="tnum">9:41</span>
                      <span className="flex items-center gap-1.5">
                        <span className="flex gap-0.5"><span className="w-2.5 h-1.5 rounded-[1px] bg-current" /><span className="w-2.5 h-1.5 rounded-[1px] bg-current" /><span className="w-2.5 h-1.5 rounded-[1px] bg-current" /></span>
                        <span className="w-2 h-2 rounded-full border border-current" />
                      </span>
                    </div>
                    <div className="p-2 max-h-[420px] overflow-y-auto">
                      <AdPreview kind={editing.kind as 'html'} content={editing.content} format={(editing.format || 'banner') as 'banner'} link_url={editing.link_url || null} name={editing.name} />
                      {editing.vlist.map((v, i) => v.content.trim() ? (
                        <div className="mt-3" key={i}>
                          <p className="carsai-label mb-1 text-[10px]">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</p>
                          <AdPreview kind={editing.kind as 'html'} content={v.content} format={(editing.format || 'banner') as 'banner'} link_url={v.link || null} name={editing.name} />
                        </div>
                      ) : null)}
                    </div>
                    <div className="mx-auto mb-1.5 mt-1 h-1 w-16 rounded-full bg-foreground/30" aria-hidden />
                  </div>
                )}
                <div className="mt-3 rounded-xl border bg-background/60 p-3 space-y-2" data-testid="partner-ad-segpreview">
                  <p className="text-xs font-semibold">{t('ads.segPrevTitle')}</p>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <Label className="text-[10px]">{t('ads.segPrevLang')}</Label>
                      <Select value={segLang} onValueChange={setSegLang}>
                        <SelectTrigger className="mt-1 h-8 text-xs rounded-full" data-testid="partner-seg-lang"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="*">{t('ads.segPrevAny')}</SelectItem>
                          {SIM_LANGS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-[10px]">{t('ads.segPrevCountry')}</Label>
                      <Input value={segCountry} onChange={(e) => setSegCountry(e.target.value)} className="mt-1 h-8 text-xs uppercase rounded-full" maxLength={2} dir="ltr" placeholder="MZ" data-testid="partner-seg-country" />
                    </div>
                    <div>
                      <Label className="text-[10px]">{t('ads.segPrevDevice')}</Label>
                      <Select value={segDevice} onValueChange={setSegDevice}>
                        <SelectTrigger className="mt-1 h-8 text-xs rounded-full" data-testid="partner-seg-device"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="*">{t('ads.segPrevAny')}</SelectItem>
                          <SelectItem value="native">{t('ads.deviceNative')}</SelectItem>
                          <SelectItem value="web">{t('ads.deviceWeb')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-[10px]">{t('ads.segPrevCat')}</Label>
                      <Input value={segCat === '*' ? '' : segCat} onChange={(e) => setSegCat(e.target.value || '*')} className="mt-1 h-8 text-xs rounded-full" dir="ltr" placeholder="Informática" data-testid="partner-seg-cat" />
                      <p className="text-[10px] text-muted-foreground mt-1">{t('ads.segPrevCatHint')}</p>
                    </div>
                  </div>
                  {(() => {
                    const ok = matchesSim({ ...editing, target_device: editing.device, target_categories: editing.cats }, segLang, segCountry, segDevice, segCat)
                    return (
                      <p className={`text-[11px] font-medium flex items-center gap-1.5 ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`} data-testid="partner-seg-verdict">
                        <span className={`w-2 h-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {ok ? t('ads.segPrevSee') : t('ads.segPrevHide')}
                      </p>
                    )
                  })()}
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">{prevDevice === 'native' ? t('ads.prevAppHint') : t('ads.previewHint')}</p>
              </div>
              <p className="text-[11px] text-muted-foreground">{t('pt.moderationNote')}</p>
              <Button className="w-full rounded-full" onClick={() => void save()} disabled={busy}>
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Megaphone className="w-4 h-4 mr-1.5" />} {t('c.save')}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Blog do parceiro ────────────────────────────────────────────
export function PartnerBlog() {
  const { t } = useI18n()
  const { data, reload } = usePartnerOverview()
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<{ id?: string; title: string; excerpt: string; content: string } | null>(null)

  if (data === null) return <Loading />
  if (!data) return <PartnerEmpty />

  const save = async () => {
    if (!editing?.title.trim() || !editing.content.trim()) return toast.error(t('pt.needPostFields'))
    setBusy(true)
    try {
      await api.data({
        op: editing.id ? 'update' : 'insert', table: 'posts',
        filters: editing.id ? [{ op: 'eq', col: 'id', val: editing.id }] : undefined,
        payload: {
          title: editing.title.trim(),
          excerpt: editing.excerpt.trim() || null,
          content: editing.content,
        },
      })
      toast.success(t(editing.id ? 'pt.postUpdated' : 'pt.postCreated'))
      setDlg(false); setEditing(null); reload()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const del = async (p: PartnerPost) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try {
      await api.data({ op: 'delete', table: 'posts', filters: [{ op: 'eq', col: 'id', val: p.id }] })
      reload()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="partner-blog">
      <AreaHead icon={Newspaper} title={t('pt.blogTitle')} sub={t('pt.blogSub')} actions={
        <Button onClick={() => { setEditing({ title: '', excerpt: '', content: '' }); setDlg(true) }} className="rounded-full" data-testid="partner-post-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('pt.newPost')}
        </Button>
      } />

      {data.posts.length === 0 ? <Empty icon={Newspaper} title={t('pt.noPosts')} /> : (
        <div className="space-y-2">
          {data.posts.map((p) => (
            <div key={p.id} className="carsai-surface carsai-surface-hover rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-48">
                <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                  {p.title}
                  {p.status === 'published'
                    ? <Badge className="rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] border border-emerald-500/25">{t('pt.postPublished')}</Badge>
                    : <Badge className="rounded-full bg-amber-500/10 text-amber-700 text-[10px] border border-amber-500/25">{t('pt.postDraft')}</Badge>}
                </p>
                {p.excerpt && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{p.excerpt}</p>}
                <p className="text-[11px] text-muted-foreground mt-0.5 tnum">{fmtDate(p.created_at)}</p>
              </div>
              <div className="flex gap-1">
                {p.status === 'published' && (
                  <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full" title={t('pt.viewPost')} onClick={() => window.open(`/post?id=${p.id}`, '_blank')}>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                )}
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full" onClick={() => { setEditing({ id: p.id, title: p.title, excerpt: p.excerpt || '', content: p.content || '' }); setDlg(true) }}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full text-rose-600" onClick={() => void del(p)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl" data-testid="partner-post-dialog">
          <DialogHeader><DialogTitle>{editing?.id ? t('pt.editPost') : t('pt.newPost')}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>{t('pt.postTitle')} *</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1" /></div>
              <div><Label>{t('pt.postExcerpt')}</Label><Input value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="mt-1" /></div>
              <div><Label>{t('pt.content')} *</Label>
                <div className="mt-1"><QuillEditor value={editing.content} onChange={(v) => setEditing({ ...editing, content: v })} variant="full" /></div>
              </div>
              <p className="text-[11px] text-muted-foreground">{t('pt.moderationNotePost')}</p>
              <Button className="w-full rounded-full" onClick={() => void save()} disabled={busy}>
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Newspaper className="w-4 h-4 mr-1.5" />} {t('c.save')}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.69 — X-5: playbook do parceiro em PDF (página imprimível) ──
// Guia de boas práticas gerado das secções do guia do parceiro em /docs
// (docs.partner.tN/bN ×8 línguas) — "Imprimir / Guardar como PDF" abre o
// diálogo do navegador; o @media print (globals.css) esconde o cromo da app.
export function PartnerPlaybook() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const N = 12
  const body = (text: string) => {
    const lines = (text || '').split('\n').map((s) => s.trim()).filter(Boolean)
    if (lines.length <= 1) return <p className="text-sm leading-relaxed text-foreground/80 mt-1.5">{text}</p>
    return (
      <ol className="mt-1.5 space-y-1.5">
        {lines.map((l, i) => (
          <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-foreground/80">
            <span className="seal-outline w-5 h-5 text-[9px] shrink-0 mt-0.5 tnum">{i + 1}</span>
            <span>{l}</span>
          </li>
        ))}
      </ol>
    )
  }
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 carsai-page-in" data-testid="partner-playbook">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print mb-6">
        <Button variant="ghost" size="sm" className="-ml-2 rounded-full" onClick={() => navigate('partner/dashboard')} data-testid="partner-playbook-back">
          ← {t('n.dashboard')}
        </Button>
        <Button onClick={() => window.print()} className="rounded-full" data-testid="partner-playbook-print">
          <Printer className="w-4 h-4 mr-1.5" /> {t('rp.print')}
        </Button>
      </div>
      <header className="border-b-2 border-foreground/80 pb-5 mb-6">
        <p className="eyebrow">Carsai LMS</p>
        <h1 className="text-3xl font-bold mt-2">{t('pt.playbookT')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('pt.playbookSub')}</p>
        <p className="text-[11px] text-muted-foreground/80 mt-2 tnum">{t('pt.playbookDate').replace('{d}', new Date().toLocaleDateString())}</p>
      </header>
      <div className="space-y-7">
        {Array.from({ length: N }, (_, k) => k + 1).map((i) => (
          <section key={i} data-testid={`partner-playbook-sec-${i}`}>
            <h2 className="text-lg font-semibold flex items-start gap-2.5">
              <span className="seal w-7 h-7 text-xs shrink-0 mt-0.5 tnum">{i}</span>
              <span className="pt-1">{t(`docs.partner.t${i}`)}</span>
            </h2>
            {body(t(`docs.partner.b${i}`))}
          </section>
        ))}
      </div>
      <footer className="border-t border-foreground/20 mt-8 pt-3 text-[11px] text-muted-foreground leading-relaxed">
        {t('pt.playbookFoot')}
      </footer>
    </div>
  )
}

// ─── NAV da área ─────────────────────────────────────────────────
// v2.145 (BB): itens AGRUPADOS por categoria
// v2.158 (DB): PARTNER_NAV mudou para src/components/views/nav-config.tsx — o app-root
// importa-a daí para NÃO puxar este módulo para o bundle inicial.
