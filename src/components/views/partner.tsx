// Carsai LMS — v2.34: ÁREA DO PARCEIRO (/partner/*)
// Autoridade administrativa própria: anúncios (planos pago/grátis com
// limites), blog (rascunhos → o admin publica), estatísticas e perfil.
// Planos: free (1 anúncio) · basic (5) · premium (15) — o admin associa a
// conta e escolhe o plano em Admin → Parceiros.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  Handshake, LayoutDashboard, Megaphone, Newspaper, BadgeCheck, Plus, Pencil, Trash2,
  Loader2, Eye, EyeOff, ExternalLink, MousePointerClick, BarChart3, Trophy, AlertTriangle,
  Receipt, Printer, FlaskConical,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fmtMoney, fmtDate, fmtNum } from '@/lib/client'
import { Empty, Loading, B64Image } from '@/components/lms/shared'
import { QuillEditor } from '@/components/lms/quill-editor'
import { askConfirm } from '@/components/lms/confirm'
// v2.60: rótulos dos locais partilhados com o editor do admin
import { AD_PLACEMENTS } from '@/components/views/marketing'
// v2.61 (Lote P-3): pré-visualização em contexto real antes de submeter
import { AdPreview } from '@/components/lms/ad-slot'

// ─── tipos locais ────────────────────────────────────────────────
interface PartnerAd {
  id: string; name: string; placement: string; kind: string; content: string
  format?: string | null
  link_url?: string | null; is_active: boolean; status: string
  priority?: number | null; starts_at?: string | null; ends_at?: string | null
  impressions: number; clicks: number
  // v2.62 (Q-3): meta de impressões da campanha (null = sem meta)
  impressions_goal?: number | null
  // v2.63 (R-3): criativo B do teste A/B
  variants?: { content: string; link_url?: string | null }[] | null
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
  approved: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'pt.stApproved' },
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'pt.stPending' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'pt.stRejected' },
}

/** Sem conta de parceiro associada */
function PartnerEmpty() {
  const { t } = useI18n()
  return (
    <div className="max-w-2xl mx-auto py-16 text-center space-y-4" data-testid="partner-empty">
      <Handshake className="w-14 h-14 mx-auto text-muted-foreground/40" />
      <h1 className="text-xl font-bold">{t('pt.noArea')}</h1>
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
  const { data } = usePartnerOverview()
  if (data === null) return <Loading />
  if (!data) return <PartnerEmpty />
  const { partner, stats, plan_limit } = data
  const planKey = partner.plan === 'premium' ? 'pt.planPremium' : partner.plan === 'basic' ? 'pt.planBasic' : 'pt.planFree'
  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="partner-dashboard">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-secondary/60 flex items-center justify-center overflow-hidden shrink-0">
          {partner.logo_base64
            ? <B64Image src={partner.logo_base64} alt={partner.name} className="w-full h-full object-cover" seed={partner.id} />
            : <Handshake className="w-6 h-6 text-emerald-500" />}
        </div>
        <div className="flex-1 min-w-40">
          <h1 className="text-2xl font-bold flex items-center gap-2">{partner.name}</h1>
          <p className="text-sm text-muted-foreground">{t('n.partnerArea')}</p>
        </div>
        <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t(planKey)}</Badge>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Megaphone className="w-7 h-7 text-sky-500" /><div><p className="text-lg font-bold">{stats.ads_active}/{plan_limit}</p><p className="text-[11px] text-muted-foreground">{t('pt.statActiveAds')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><BarChart3 className="w-7 h-7 text-violet-500" /><div><p className="text-lg font-bold">{fmtNum(stats.impressions)}</p><p className="text-[11px] text-muted-foreground">{t('pt.statImpressions')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><MousePointerClick className="w-7 h-7 text-amber-500" /><div><p className="text-lg font-bold">{fmtNum(stats.clicks)}</p><p className="text-[11px] text-muted-foreground">{t('pt.statClicks')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Newspaper className="w-7 h-7 text-rose-500" /><div><p className="text-lg font-bold">{stats.posts_published}</p><p className="text-[11px] text-muted-foreground">{t('pt.statPosts')}</p></div></CardContent></Card>
      </div>

      <Card className="py-0 border-emerald-500/30 bg-emerald-500/5"><CardContent className="p-5">
        <h3 className="font-semibold mb-2">{t('pt.plansTitle')}</h3>
        <div className="grid gap-2 text-sm sm:grid-cols-3">
          <div className="rounded-xl border p-3"><p className="font-semibold">{t('pt.planFree')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planFreeDesc')}</p></div>
          <div className="rounded-xl border p-3"><p className="font-semibold">{t('pt.planBasic')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planBasicDesc')}</p></div>
          <div className="rounded-xl border p-3"><p className="font-semibold">{t('pt.planPremium')}</p><p className="text-xs text-muted-foreground mt-1">{t('pt.planPremiumDesc')}</p></div>
        </div>
        <p className="text-xs text-muted-foreground mt-3">{t('pt.upgradeHint')}</p>
      </CardContent></Card>
    </div>
  )
}

// ─── Anúncios do parceiro ────────────────────────────────────────
export function PartnerAds() {
  const { t } = useI18n()
  const { data, reload } = usePartnerOverview()
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  // v2.61 (Lote P-2): peso de rotação + período da campanha no editor
  // v2.63 (R-3): variante B do teste A/B (vcontent/vlink)
  const [editing, setEditing] = useState<{ id?: string; name: string; placement: string; format: string; kind: string; content: string; link_url: string; priority: number; starts_at: string; ends_at: string; impressions_goal: string; vcontent: string; vlink: string } | null>(null)
  // v2.61 (Lote P-1): estatísticas diárias + CTR
  // v2.62 (Q-4): ranking por anúncio + período filtrável
  type PerAdRow = { id: string; name: string; impressions: number; clicks: number; ctr: number; impressions_goal: number | null; is_active: boolean; status: string; ends_at: string | null; variants?: { variant: string; impressions: number; clicks: number; ctr: number }[] }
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

  const loadStats = useCallback((period: string) => {
    api.data<{ series: { day: string; impressions: number; clicks: number }[]; totals: { impressions: number; clicks: number; ctr: number }; ads: number; perAd?: PerAdRow[] }>({ op: 'ad_stats' as unknown as 'select', table: 'ads', payload: { period: Number(period) || 0 } })
      .then((r) => setStats((r.data as unknown as typeof stats) || null))
      .catch(() => setStats(null))
  }, [])
  useEffect(() => { loadStats(rankPeriod) }, [loadStats, rankPeriod])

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
          // v2.63 (R-3): variante B do teste A/B (vazio = só criativo A)
          variants: editing.vcontent.trim() ? [{ content: editing.vcontent, link_url: editing.vlink.trim() || null }] : [],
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
    <div className="max-w-5xl mx-auto space-y-6" data-testid="partner-ads">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Megaphone className="w-6 h-6 text-sky-500" /> {t('pt.adsTitle')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('pt.adsSub')}</p>
        </div>
        <Button onClick={() => { setEditing({ name: '', placement: 'blog_top', format: 'banner', kind: 'html', content: '', link_url: '', priority: 5, starts_at: '', ends_at: '', impressions_goal: '', vcontent: '', vlink: '' }); setDlg(true) }} disabled={atLimit} data-testid="partner-ad-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('pt.newAd')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('pt.limitInfo').replace('{active}', String(activeCount)).replace('{limit}', String(data.plan_limit))}</p>
      {atLimit && <p className="text-xs text-amber-600 bg-amber-500/10 rounded-lg px-3 py-2">{t('pt.atLimit')}</p>}

      {/* v2.62 (Q-3): alerta de fim de campanha — meta atingida ou período expirado */}
      {(() => {
        const now = Date.now()
        const ended = data.ads.filter((a) => (a.impressions_goal ? Number(a.impressions) >= Number(a.impressions_goal) : false) || (a.ends_at ? new Date(a.ends_at).getTime() < now : false))
        if (!ended.length) return null
        return (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-700 dark:text-amber-400" data-testid="partner-campaign-alert">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('ads.campaignEndedAlert').replace('{count}', String(ended.length)).replace('{names}', ended.slice(0, 3).map((a) => a.name).join(', '))}</span>
          </div>
        )
      })()}

      {/* v2.61 (Lote P-1): estatísticas — série diária + CTR */}
      <Card className="py-0 border-violet-500/30" data-testid="partner-ad-stats"><CardContent className="p-4">
        <h3 className="font-semibold text-sm flex items-center gap-2 flex-wrap">
          <BarChart3 className="w-4 h-4 text-violet-500" /> {t('ads.statsTitle')}
          {stats && <Badge variant="secondary" className="text-[10px]">{t('ads.statsCtr')} {String(stats.totals.ctr).replace('.', ',')}%</Badge>}
        </h3>
        {stats ? (
          <>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="rounded-lg bg-secondary/50 p-2 text-center"><p className="text-base font-bold">{fmtNum(stats.totals.impressions)}</p><p className="text-[10px] text-muted-foreground">{t('pt.impressions')}</p></div>
              <div className="rounded-lg bg-secondary/50 p-2 text-center"><p className="text-base font-bold">{fmtNum(stats.totals.clicks)}</p><p className="text-[10px] text-muted-foreground">{t('pt.clicks')}</p></div>
              <div className="rounded-lg bg-secondary/50 p-2 text-center"><p className="text-base font-bold">{stats.ads}</p><p className="text-[10px] text-muted-foreground">{t('pt.statActiveAds')}</p></div>
            </div>
            {stats.series.some((s) => s.impressions > 0 || s.clicks > 0) ? (
              <div className="mt-4" data-testid="partner-stats-chart">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-2">{t('ads.stats14')}</p>
                <div className="flex items-end gap-1 h-24">
                  {stats.series.map((s) => {
                    const max = Math.max(...stats.series.map((x) => Math.max(x.impressions, 1)))
                    const hi = Math.max(4, Math.round((s.impressions / max) * 100))
                    const hc = s.clicks > 0 ? Math.max(8, Math.round((s.clicks / max) * 100)) : 0
                    return (
                      <div key={s.day} className="flex-1 h-full flex flex-col justify-end items-center gap-0.5" title={`${fmtDay(s.day)}: ${s.impressions} ${t('pt.impressions')} · ${s.clicks} ${t('pt.clicks')}`}>
                        <div className="w-full max-w-6 rounded-t bg-amber-500/80" style={{ height: `${hc}%` }} />
                        <div className="w-full max-w-6 rounded-t bg-violet-500/70" style={{ height: `${hi}%` }} />
                      </div>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex gap-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-violet-500/70" /> {t('ads.legendImp')}</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500/80" /> {t('ads.legendClicks')}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{fmtDay(stats.series[0]?.day || '')} → {fmtDay(stats.series[stats.series.length - 1]?.day || '')}</span>
                </div>
              </div>
            ) : <p className="text-xs text-muted-foreground mt-3">{t('ads.statsEmpty')}</p>}
          </>
        ) : <p className="text-xs text-muted-foreground mt-2">{t('c.loading')}</p>}
      </CardContent></Card>

      {/* v2.62 (Q-4): ranking de anúncios — por impressões/cliques/CTR, período filtrável */}
      {stats?.perAd && stats.perAd.length > 0 && (
        <Card className="py-0 border-amber-500/30" data-testid="partner-ad-ranking"><CardContent className="p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Trophy className="w-4 h-4 text-amber-500" /> {t('ads.rankTitle')}</h3>
            <Select value={rankPeriod} onValueChange={(v) => setRankPeriod(v)}>
              <SelectTrigger className="h-8 w-36 text-xs" data-testid="partner-rank-period"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="7">{t('ads.rank7')}</SelectItem>
                <SelectItem value="30">{t('ads.rank30')}</SelectItem>
                <SelectItem value="0">{t('ads.rankAll')}</SelectItem>
              </SelectContent>
            </Select>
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
                      <td className="py-1.5 pr-2 font-bold text-muted-foreground">{i + 1}</td>
                      <td className="py-1.5 pr-2 max-w-48 truncate font-medium" title={r.name}>{r.name}</td>
                      <td className="py-1.5 pr-2 text-right tabular-nums">{fmtNum(r.impressions)}</td>
                      <td className="py-1.5 pr-2 text-right tabular-nums">{fmtNum(r.clicks)}</td>
                      <td className="py-1.5 text-right tabular-nums">{String(r.ctr).replace('.', ',')}%</td>
                    </tr>
                    {/* v2.63 (R-3): comparação A/B por anúncio (CTR por variante) */}
                    {(r.variants || []).length > 0 && (r.variants || []).map((v) => (
                      <tr key={`${r.id}-${v.variant}`} className="border-b last:border-0 bg-secondary/30 text-muted-foreground" data-testid="partner-rank-variant">
                        <td className="py-1 pr-2" />
                        <td className="py-1 pr-2 text-[11px]">
                          <Badge variant="secondary" className="mr-1 text-[9px]">{v.variant === '0' ? 'A' : 'B'}</Badge>
                          {t('ads.abVariantRow')}
                        </td>
                        <td className="py-1 pr-2 text-right tabular-nums text-[11px]">{fmtNum(v.impressions)}</td>
                        <td className="py-1 pr-2 text-right tabular-nums text-[11px]">{fmtNum(v.clicks)}</td>
                        <td className="py-1 text-right tabular-nums text-[11px]">{String(v.ctr).replace('.', ',')}%</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent></Card>
      )}

      {/* v2.63 (R-1): preferência de relatório — diário/semanal/desligado */}
      <Card className="py-0 border-emerald-500/30" data-testid="partner-report-pref"><CardContent className="p-4 flex flex-wrap items-center gap-3 justify-between">
        <div className="min-w-0">
          <h3 className="font-semibold text-sm">{t('ads.repPrefTitle')}</h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">{t('ads.repPrefHint')}</p>
        </div>
        <Select value={repFreq} onValueChange={saveFreq}>
          <SelectTrigger className="h-8 w-40 text-xs" data-testid="partner-report-freq"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">{t('ads.repFreqDaily')}</SelectItem>
            <SelectItem value="weekly">{t('ads.repFreqWeekly')}</SelectItem>
            <SelectItem value="off">{t('ads.repFreqOff')}</SelectItem>
          </SelectContent>
        </Select>
      </CardContent></Card>

      {/* v2.63 (R-2): recibo/factura SIMULADA da campanha — imprimível (PDF via
          "Guardar como PDF" do sistema); nada é cobrado, valores estimados */}
      {stats && (
        <Card className="py-0" data-testid="partner-invoice"><CardContent className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Receipt className="w-4 h-4 text-sky-500" /> {t('ads.invoiceTitle')}</h3>
            <Button size="sm" variant="outline" onClick={() => window.print()} data-testid="partner-invoice-print">
              <Printer className="w-3.5 h-3.5 mr-1.5" /> {t('ads.invoicePrint')}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">{t('ads.invoiceHint').replace('{period}', rankPeriod === '7' ? t('ads.rank7') : rankPeriod === '30' ? t('ads.rank30') : t('ads.rankAll'))}</p>
          {/* área de impressão: só ela aparece no PDF (@media print em ad-invoice.css) */}
          <div id="ad-invoice-print" className="mt-3 rounded-xl border p-4 text-xs space-y-2">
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
                    <td className="py-1 pr-2 text-right tabular-nums">{fmtNum(r.impressions)}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{fmtNum(r.clicks)}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{String(r.ctr).replace('.', ',')}%</td>
                    <td className="py-1 text-right tabular-nums">{fmtMoney(Math.round((r.impressions / 1000) * INVOICE_CPM), 'MZN')}</td>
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
                    <td className="py-1 pr-2 text-right tabular-nums">{fmtNum(stats.totals.impressions)}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{fmtNum(stats.totals.clicks)}</td>
                    <td className="py-1 pr-2 text-right tabular-nums">{String(stats.totals.ctr).replace('.', ',')}%</td>
                    <td className="py-1 text-right tabular-nums">{fmtMoney(Math.round((stats.totals.impressions / 1000) * INVOICE_CPM), 'MZN')}</td>
                  </tr>
                </tbody>
              )}
            </table>
            <p className="text-[10px] text-muted-foreground border-t pt-2">{t('ads.invoiceFootnote').replace('{cpm}', fmtMoney(INVOICE_CPM, 'MZN'))}</p>
          </div>
        </CardContent></Card>
      )}

      {/* v2.60: o teu plano inclui — formatos e locais disponíveis no plano actual */}
      <Card className="py-0 border-sky-500/30 bg-sky-500/5" data-testid="partner-plan-caps"><CardContent className="p-4">
        <h3 className="font-semibold text-sm flex items-center gap-2 flex-wrap">
          {t('pt.planCapabilities')}
          <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400">{t(planKey)}</Badge>
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t('pt.adFormats')}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {caps.formats.map((f) => <Badge key={f} variant="secondary">{formatLabel(f)}</Badge>)}
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{t('pt.adPlacements')}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {caps.placements.map((p) => <Badge key={p} variant="secondary">{placementLabel(p)}</Badge>)}
            </div>
          </div>
        </div>
      </CardContent></Card>

      {data.ads.length === 0 ? <Empty icon={Megaphone} title={t('pt.noAds')} /> : (
        <div className="space-y-2">
          {data.ads.map((a) => {
            const st = AD_ST[a.status] || AD_ST.pending
            return (
              <Card key={a.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-48">
                  <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                    {a.name}
                    <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge>
                    {a.is_active
                      ? <Badge className="bg-emerald-500/10 text-emerald-600 text-[10px]"><Eye className="w-3 h-3 mr-0.5" />{t('s.active')}</Badge>
                      : <Badge variant="secondary" className="text-[10px]"><EyeOff className="w-3 h-3 mr-0.5" />{t('s.inactive')}</Badge>}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {placementLabel(a.placement)} · {formatLabel(a.format)} · {a.kind} · {fmtDate(a.created_at)}
                    {typeof a.priority === 'number' ? ` · ${t('ads.priority')} ${a.priority}` : ''}
                    {a.starts_at || a.ends_at ? ` · ${a.starts_at ? fmtDate(a.starts_at) : '…'} → ${a.ends_at ? fmtDate(a.ends_at) : '…'}` : ''}
                    {a.impressions_goal ? ` · ${t('ads.goal')}: ${fmtNum(a.impressions)}/${fmtNum(a.impressions_goal)}` : ''}
                  </p>
                  {/* v2.62 (Q-3): estado da campanha — meta atingida / período terminado */}
                  {((a.impressions_goal ? Number(a.impressions) >= Number(a.impressions_goal) : false) || (a.ends_at ? new Date(a.ends_at).getTime() < Date.now() : false)) && (
                    <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="w-3 h-3" /> {a.impressions_goal && Number(a.impressions) >= Number(a.impressions_goal) ? t('ads.goalReached') : t('ads.campaignEnded')}
                    </p>
                  )}
                </div>
                <div className="text-right text-[11px] text-muted-foreground">
                  <p>{fmtNum(a.impressions)} {t('pt.impressions')}</p>
                  <p>{fmtNum(a.clicks)} {t('pt.clicks')}</p>
                </div>
                <div className="flex gap-1">
                  {(a.status === 'approved') && (
                    <Button size="icon" variant="ghost" className="w-8 h-8" title={a.is_active ? t('s.inactive') : t('s.active')} onClick={() => void toggleOwn(a)}>
                      {a.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => { const vb = (a.variants || [])[0]; setEditing({ id: a.id, name: a.name, placement: a.placement, format: a.format || 'banner', kind: a.kind, content: a.content, link_url: a.link_url || '', priority: Number(a.priority) || 0, starts_at: a.starts_at ? String(a.starts_at).slice(0, 16) : '', ends_at: a.ends_at ? String(a.ends_at).slice(0, 16) : '', impressions_goal: a.impressions_goal ? String(a.impressions_goal) : '', vcontent: vb?.content || '', vlink: vb?.link_url || '' }); setDlg(true) }}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="w-8 h-8 text-rose-500" onClick={() => void del(a)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent></Card>
            )
          })}
        </div>
      )}

      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="partner-ad-dialog">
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
              {/* v2.62 (Q-3): meta de impressões da campanha (opt-in) — ao atingir,
                  o anúncio deixa de ser servido e o parceiro recebe alerta */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>{t('ads.goal')}</Label>
                  <Input type="number" min={1} value={editing.impressions_goal} onChange={(e) => setEditing({ ...editing, impressions_goal: e.target.value })} className="mt-1" placeholder={t('ads.goalHint')} data-testid="partner-ad-goal" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.goalHint')}</p>
                </div>
                <div className="self-end pb-1 text-[11px] text-muted-foreground">{t('ads.budgetNote')}</div>
              </div>
              {/* v2.63 (R-3): teste A/B — criativo B alternativo, rotação 50/50 */}
              <div className="rounded-xl border border-dashed p-3 space-y-2" data-testid="partner-ad-ab">
                <p className="text-xs font-semibold flex items-center gap-1.5"><FlaskConical className="w-3.5 h-3.5 text-amber-500" /> {t('ads.abTitle')}</p>
                <p className="text-[10px] text-muted-foreground">{t('ads.abHint')}</p>
                <div>
                  <Label className="text-[11px]">{t('ads.abVariantB')}</Label>
                  {editing.kind === 'text' || editing.kind === 'html'
                    ? <div className="mt-1"><QuillEditor value={editing.vcontent} onChange={(v) => setEditing({ ...editing, vcontent: v })} variant="full" /></div>
                    : <Textarea value={editing.vcontent} onChange={(e) => setEditing({ ...editing, vcontent: e.target.value })} rows={3} className="mt-1 font-mono" placeholder={editing.kind === 'image' || editing.kind === 'video' ? 'data:image/png;base64,…' : ''} />}
                </div>
                <div><Label className="text-[11px]">{t('ads.abLinkB')}</Label><Input value={editing.vlink} onChange={(e) => setEditing({ ...editing, vlink: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
              </div>
              {/* v2.61 (Lote P-3): pré-visualização em contexto real antes de submeter */}
              <div className="rounded-xl bg-secondary/40 p-4" data-testid="partner-ad-preview">
                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t('ads.preview')}</p>
                <AdPreview kind={editing.kind as 'html'} content={editing.content} format={(editing.format || 'banner') as 'banner'} link_url={editing.link_url || null} name={editing.name} />
                {editing.vcontent.trim() && (
                  <div className="mt-3">
                    <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mb-1 uppercase tracking-wide">{t('ads.abVariantB')}</p>
                    <AdPreview kind={editing.kind as 'html'} content={editing.vcontent} format={(editing.format || 'banner') as 'banner'} link_url={editing.vlink || null} name={editing.name} />
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground mt-2">{t('ads.previewHint')}</p>
              </div>
              <p className="text-[11px] text-muted-foreground">{t('pt.moderationNote')}</p>
              <Button className="w-full" onClick={() => void save()} disabled={busy}>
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
    <div className="max-w-5xl mx-auto space-y-6" data-testid="partner-blog">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Newspaper className="w-6 h-6 text-rose-500" /> {t('pt.blogTitle')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('pt.blogSub')}</p>
        </div>
        <Button onClick={() => { setEditing({ title: '', excerpt: '', content: '' }); setDlg(true) }} data-testid="partner-post-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('pt.newPost')}
        </Button>
      </div>

      {data.posts.length === 0 ? <Empty icon={Newspaper} title={t('pt.noPosts')} /> : (
        <div className="space-y-2">
          {data.posts.map((p) => (
            <Card key={p.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-48">
                <p className="font-medium text-sm flex items-center gap-2 flex-wrap">
                  {p.title}
                  {p.status === 'published'
                    ? <Badge className="bg-emerald-500/10 text-emerald-600 text-[10px]">{t('pt.postPublished')}</Badge>
                    : <Badge className="bg-amber-500/10 text-amber-600 text-[10px]">{t('pt.postDraft')}</Badge>}
                </p>
                {p.excerpt && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{p.excerpt}</p>}
                <p className="text-[11px] text-muted-foreground mt-0.5">{fmtDate(p.created_at)}</p>
              </div>
              <div className="flex gap-1">
                {p.status === 'published' && (
                  <Button size="icon" variant="ghost" className="w-8 h-8" title={t('pt.viewPost')} onClick={() => window.open(`/post?id=${p.id}`, '_blank')}>
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                )}
                <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => { setEditing({ id: p.id, title: p.title, excerpt: p.excerpt || '', content: p.content || '' }); setDlg(true) }}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="w-8 h-8 text-rose-500" onClick={() => void del(p)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></Card>
          ))}
        </div>
      )}

      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="partner-post-dialog">
          <DialogHeader><DialogTitle>{editing?.id ? t('pt.editPost') : t('pt.newPost')}</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-3">
              <div><Label>{t('pt.postTitle')} *</Label><Input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="mt-1" /></div>
              <div><Label>{t('pt.postExcerpt')}</Label><Input value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className="mt-1" /></div>
              <div><Label>{t('pt.content')} *</Label>
                <div className="mt-1"><QuillEditor value={editing.content} onChange={(v) => setEditing({ ...editing, content: v })} variant="full" /></div>
              </div>
              <p className="text-[11px] text-muted-foreground">{t('pt.moderationNotePost')}</p>
              <Button className="w-full" onClick={() => void save()} disabled={busy}>
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Newspaper className="w-4 h-4 mr-1.5" />} {t('c.save')}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── NAV da área ─────────────────────────────────────────────────
export const PARTNER_NAV = [
  { key: 'n.dashboard', path: 'partner/dashboard', icon: LayoutDashboard },
  { key: 'pt.navAds', path: 'partner/ads', icon: Megaphone },
  { key: 'pt.navBlog', path: 'partner/blog', icon: Newspaper },
  { key: 'n.profile', path: 'partner/profile', icon: BadgeCheck },
]
