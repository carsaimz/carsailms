// Carsai LMS — v2.18: Gestão de anúncios/propaganda (admin)
// Tipos: HTML, JS, texto, imagem, vídeo — tudo guardado na BD (binários em base64).
// Placements: home (topo/meio/fundo), cursos, blog, dashboards do estudante/formador.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { Megaphone, Plus, Trash2, Pencil, Loader2, Eye, EyeOff, Flag, Globe, Download, Crown, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { toCSV, downloadCSV } from '@/lib/csv'
import { useI18n } from '@/lib/i18n'
import { api, fileToBase64 } from '@/lib/client'
import { Empty, Loading } from '@/components/lms/shared'
import { QuillEditor } from '@/components/lms/quill-editor'
// v2.61 (Lote P-3): pré-visualização em contexto real partilhada com o parceiro
// v2.65 (T-3): simulação de segmentação partilhada com o editor do parceiro
import { AdPreview, matchesSim, SIM_LANGS } from '@/components/lms/ad-slot'
// v2.67 (V-3): significância A/B também no admin (mesma fórmula do parceiro)
import { abSignificance } from '@/components/views/partner'
import type { Ad, AdFormat } from '@/lib/types'
import { askConfirm } from '@/components/lms/confirm'

// v2.61: rótulos dos locais via i18n (antes hardcoded em PT — chaves em falta)
export const AD_PLACEMENTS = [
  { key: 'home_top', keyI18n: 'ads.placeHomeTop' },
  { key: 'home_mid', keyI18n: 'ads.placeHomeMid' },
  { key: 'home_bottom', keyI18n: 'ads.placeHomeBottom' },
  { key: 'courses_top', keyI18n: 'ads.placeCoursesTop' },
  { key: 'courses_between', keyI18n: 'ads.placeCoursesBetween' },
  { key: 'blog_top', keyI18n: 'ads.placeBlogTop' },
  { key: 'blog_between_posts', keyI18n: 'ads.placeBlogBetween' },
  { key: 'blog_in_post', keyI18n: 'ads.placeBlogInPost' },
  { key: 'student_dashboard', keyI18n: 'ads.placeStudentDash' },
  { key: 'instructor_dashboard', keyI18n: 'ads.placeInstructorDash' },
] as const

// v2.60: formatos de exibição (estilo AdSense)
const AD_FORMATS: { key: AdFormat; keyI18n: string }[] = [
  { key: 'banner', keyI18n: 'ads.formatBanner' },
  { key: 'interstitial', keyI18n: 'ads.formatInterstitial' },
  { key: 'native', keyI18n: 'ads.formatNative' },
]

const EMPTY_AD = { name: '', placement: 'home_top', kind: 'html' as Ad['kind'], format: 'banner' as AdFormat, content: '', link_url: '', is_active: true, priority: 0, starts_at: '', ends_at: '', impressions_goal: '', frequency_cap: '0', close_after: '10', target_langs: '', target_countries: '', device: '', cats: '', abw: '1', vlist: [] as { content: string; link: string; weight: string }[] }

// v2.64 (S-4): letra da variante — 0 = A, 1 = B, … 19 = T
const vLabel = (k: string | number) => { const i = Number(k) || 0; return i >= 0 && i < 26 ? String.fromCharCode(65 + i) : String(i + 1) }

// v2.61 (Lote P-5): motivo de denúncia → chave i18n
const REASON_KEYS: Record<string, string> = {
  inappropriate: 'ads.reportInappropriate',
  misleading: 'ads.reportMisleading',
  spam: 'ads.reportSpam',
  other: 'ads.reportOther',
}

/** conteúdo em HTML (Quill) ou texto simples legado? */
function looksHtml(s: string): boolean {
  return /<(p|div|span|br|h[1-6]|ul|ol|li|strong|em|b|i|u|a|img|blockquote|section)[\s>/]/i.test(s)
}

export function AdsAdmin() {
  const { t } = useI18n()
  const [ads, setAds] = useState<Ad[] | null>(null)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<typeof EMPTY_AD>(EMPTY_AD)
  const [busy, setBusy] = useState(false)
  // v2.65 (T-3): pré-visualização segmentada — simula o que um visitante vê
  const [segLang, setSegLang] = useState('*')
  const [segCountry, setSegCountry] = useState('')
  const [segDevice, setSegDevice] = useState('*')
  // v2.66 (U-3): categoria da simulação ('*' = salta) + lista de categorias para chips
  const [segCat, setSegCat] = useState('*')
  // v2.66 (U-4): pré-visualização na app nativa — moldura de telemóvel Android
  const [prevDevice, setPrevDevice] = useState<'web' | 'native'>('web')
  const [catList, setCatList] = useState<string[]>([])
  // v2.61 (Lote P-5): denúncias de anúncios para moderação
  // v2.63 (R-4): filtros por estado/motivo + paginação com contador
  const [reports, setReports] = useState<Record<string, unknown>[] | null>(null)
  const [repStatus, setRepStatus] = useState('')
  const [repReason, setRepReason] = useState('')
  const [repPage, setRepPage] = useState(0)
  const [repTotal, setRepTotal] = useState(0)
  const REP_PAGE_SIZE = 20
  // v2.67 (V-3): estatísticas por anúncio (variantes A/B) para os selos de
  // significância na vista do admin — a mesma fonte que o ranking do parceiro
  type AdminPerAd = { id: string; winner_variant?: number | null; target_categories?: string | null; variants?: { variant: string; impressions: number; clicks: number; ctr: number }[] }
  const [perAd, setPerAd] = useState<AdminPerAd[]>([])

  const load = useCallback(() => {
    api.data<Ad>({ op: 'select', table: 'ads', order: { col: 'priority', ascending: false } })
      .then((r) => setAds((r.data as unknown as Ad[]) || []))
      .catch(() => setAds([]))
    api.data<AdminPerAd>({ op: 'ad_stats' as unknown as 'select', table: 'ads' })
      .then((r) => setPerAd((((r.data as unknown as { perAd?: AdminPerAd[] }) || {}).perAd) || []))
      .catch(() => setPerAd([]))
  }, [])
  const loadReports = useCallback((status: string, reason: string, page: number, append: boolean) => {
    api.data<{ rows: Record<string, unknown>[]; total: number; page: number; page_size: number }>({
      op: 'ad_reports_list' as unknown as 'select', table: 'ads',
      payload: { status, reason, page, page_size: REP_PAGE_SIZE },
    })
      .then((r) => {
        const d = r.data
        setReports((prev) => append ? [...(prev || []), ...(d?.rows || [])] : (d?.rows || []))
        setRepTotal(Number(d?.total || 0))
      })
      .catch(() => { if (!append) setReports([]) })
  }, [])
  useEffect(() => { load() }, [load])
  useEffect(() => { loadReports(repStatus, repReason, 0, false) }, [loadReports, repStatus, repReason])
  // v2.66 (U-3): categorias existentes para os chips do editor (com o diálogo aberto)
  useEffect(() => {
    if (!open) return
    api.data<{ name: string }[]>({ op: 'select', table: 'categories', limit: 30 })
      .then((r) => setCatList((((r.data as unknown as { name: string }[]) || []).map((c) => c.name).filter(Boolean))))
      .catch(() => {})
  }, [open])

  // v2.64 (S-3): exportação CSV da LISTA de anúncios (admin vê tudo) —
  // uma linha por anúncio com impressões, cliques, CTR, meta e estado
  const exportAdsCsv = () => {
    if (!ads?.length) return
    const rows = ads.map((a) => ({
      name: a.name, placement: a.placement, format: a.format || 'banner', kind: a.kind,
      active: a.is_active ? 'sim' : 'não', status: String((a as { status?: string }).status || ''),
      impressions: a.impressions, clicks: a.clicks,
      ctr: Number(a.impressions) > 0 ? Math.round((Number(a.clicks) / Number(a.impressions)) * 1000) / 10 : 0,
      goal: (a as { impressions_goal?: number | null }).impressions_goal || '',
      variants: (a.variants || []).length,
      winner: (a as { winner_variant?: number | null }).winner_variant ?? '',
      cats: (a as { target_categories?: string | null }).target_categories || '',
      langs: (a as { target_langs?: string | null }).target_langs || '',
      countries: (a as { target_countries?: string | null }).target_countries || '',
    }))
    downloadCSV(`carsai-ads-admin-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows, [
      { key: 'name', label: t('ads.name') }, { key: 'placement', label: t('ads.placement') },
      { key: 'format', label: t('ads.format') }, { key: 'kind', label: t('ads.kind') },
      { key: 'active', label: t('c.active') }, { key: 'status', label: 'status' },
      { key: 'impressions', label: t('ads.colImp') }, { key: 'clicks', label: t('ads.colClicks') },
      { key: 'ctr', label: t('ads.colCtr') }, { key: 'goal', label: t('ads.goal') },
      { key: 'variants', label: t('ads.abVariantRow') }, { key: 'winner', label: t('ads.winnerIs') },
      { key: 'langs', label: t('ads.targetLangs') }, { key: 'countries', label: t('ads.targetCountries') },
      { key: 'cats', label: t('ads.targetCats') },
    ]))
  }

  const save = async () => {
    if (!form.name.trim() || !form.content.trim()) return toast.error(t('c.error'))
    setBusy(true)
    try {
      const payload = {
        name: form.name.trim(), placement: form.placement, kind: form.kind, format: form.format || 'banner', content: form.content,
        link_url: form.link_url.trim() || null, is_active: form.is_active, priority: Number(form.priority) || 0,
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
        // v2.62 (Q-3): meta de impressões (vazio = sem meta)
        impressions_goal: form.impressions_goal ? (Math.max(1, Math.round(Number(form.impressions_goal) || 0)) || null) : null,
        // v2.64 (S-2): limite diário da intersticial (0 = sem limite)
        frequency_cap: Math.max(0, Math.round(Number(form.frequency_cap) || 0)),
        // v2.68 (W-1): segundos até o botão de fechar da intersticial aparecer
        close_after: Math.max(0, Math.min(60, Math.round(Number(form.close_after) || 0))),
        // v2.64 (S-1): segmentação por idioma/país (vazio = todos)
        target_langs: form.target_langs.trim(),
        target_countries: form.target_countries.trim().toUpperCase(),
        // v2.65 (T-1): segmentação por dispositivo ('' = todos)
        target_device: form.device === 'native' || form.device === 'web' ? form.device : '',
        // v2.66 (U-3): segmentação por categoria (vazio = todas as páginas)
        target_categories: form.cats.trim(),
        // v2.64 (S-4): A/B MULTI — peso do A + variantes B…E com peso
        ab_weight: Math.max(1, Math.round(Number(form.abw) || 1)),
        variants: form.vlist.filter((v) => v.content.trim()).map((v) => ({
          content: v.content, link_url: v.link.trim() || null,
          weight: Math.max(1, Math.round(Number(v.weight) || 1)),
        })),
      }
      if (editId) await api.data({ op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: editId }], payload })
      else await api.data({ op: 'insert', table: 'ads', payload })
      toast.success(t('c.saved'))
      setOpen(false); setEditId(null); setForm(EMPTY_AD)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const remove = async (id: string) => {
    if (!(await askConfirm({ message: t('ads.confirmDelete') }))) return
    try { await api.data({ op: 'delete', table: 'ads', filters: [{ op: 'eq', col: 'id', val: id }] }); toast.success(t('c.deleted')); load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const uploadMedia = async (file: File) => {
    if (file.size > 4 * 1024 * 1024) return toast.error(t('ads.tooBig'))
    const b64 = file.type.startsWith('image/') ? await fileToBase64(file, 1200) : await new Promise<string>((res, rej) => {
      const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(file)
    })
    setForm((f) => ({ ...f, kind: file.type.startsWith('image/') ? 'image' : 'video', content: b64 }))
  }

  // v2.62 (Lote Q-1): acção de moderação sobre denúncia — desactivar/apagar/
  // ignorar o anúncio; o servidor audita e notifica o parceiro autor
  const reportAction = async (reportId: string, action: 'deactivate' | 'delete' | 'dismiss') => {
    const msg = action === 'delete' ? t('ads.reportConfirmDelete') : action === 'deactivate' ? t('ads.reportConfirmDeactivate') : t('ads.reportConfirmDismiss')
    if (!(await askConfirm({ message: msg }))) return
    try {
      await api.data({ op: 'ad_report_action' as unknown as 'select', table: 'ads', payload: { report_id: reportId, action } })
      toast.success(t('ads.reportResolved'))
      loadReports(repStatus, repReason, 0, false)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const placementLabel = (p: string) => {
    const item = AD_PLACEMENTS.find((x) => x.key === p)
    return item ? t(item.keyI18n) : p
  }
  // v2.60: rótulo do formato (antigos sem format → banner)
  const formatLabel = (f?: string | null) => AD_FORMATS.find((x) => x.key === (f || 'banner'))?.keyI18n || 'ads.formatBanner'

  return (
    <div className="carsai-page-in max-w-5xl mx-auto space-y-6" data-testid="admin-ads">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow">Carsai LMS · Rede externa</p>
          <h1 className="carsai-h2 mt-2 flex items-center gap-3">
            <span className="seal w-10 h-10 shrink-0"><Megaphone className="w-5 h-5" /></span>
            {t('ads.title')}
          </h1>
          <p className="text-muted-foreground mt-2">{t('ads.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* v2.64 (S-3): exportar a lista de anúncios em CSV */}
          <Button variant="outline" className="rounded-full" onClick={exportAdsCsv} disabled={!ads?.length} data-testid="admin-ads-csv">
            <Download className="w-4 h-4 mr-1.5" /> {t('ads.exportCsv')}
          </Button>
          <Button className="rounded-full" onClick={() => { setEditId(null); setForm(EMPTY_AD); setOpen(true) }} data-testid="ads-create">
            <Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}
          </Button>
        </div>
      </div>

      {!ads ? <Loading /> : ads.length === 0 ? <Empty icon={Megaphone} title={t('ads.empty')} /> : (
        <div className="space-y-3">
          {/* v2.61 (Lote P-5): denúncias recebidas — moderação do admin
              v2.62 (Q-1): acções directas (desactivar/apagar/ignorar) +
              notificação automática ao parceiro; resolvidas ficam com selo
              v2.84: secção SEMPRE visível — antes só aparecia quando já
              existiam denúncias, e o requisito «não via página de denúncias» */}
          {(reports) && (
            <div className="paper-card border-destructive/30 bg-destructive/5 p-4" data-testid="admin-ad-reports">
              <div className="flex flex-wrap items-center gap-2 justify-between">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Flag className="w-4 h-4 text-destructive" /> {t('ads.reportsAdmin')}
                  <Badge variant="destructive" className="text-[10px] rounded-full">{repTotal}</Badge>
                </h3>
                  {/* v2.63 (R-4): filtros por estado e motivo */}
                  <div className="flex flex-wrap gap-2">
                    <Select value={repStatus || 'all'} onValueChange={(v) => setRepStatus(v === 'all' ? '' : v)}>
                      <SelectTrigger className="h-8 w-36 text-xs" data-testid="admin-reports-status"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('ads.reportFilterAll')}</SelectItem>
                        <SelectItem value="open">{t('ads.reportFilterOpen')}</SelectItem>
                        <SelectItem value="resolved">{t('ads.reportFilterResolved')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={repReason || 'all'} onValueChange={(v) => setRepReason(v === 'all' ? '' : v)}>
                      <SelectTrigger className="h-8 w-40 text-xs" data-testid="admin-reports-reason"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('ads.reportReasonAll')}</SelectItem>
                        <SelectItem value="inappropriate">{t('ads.reportInappropriate')}</SelectItem>
                        <SelectItem value="misleading">{t('ads.reportMisleading')}</SelectItem>
                        <SelectItem value="spam">{t('ads.reportSpam')}</SelectItem>
                        <SelectItem value="other">{t('ads.reportOther')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <ul className="mt-2 space-y-2">
                  {reports.map((r, i) => {
                    const resolved = String(r.status || 'open') !== 'open'
                    return (
                      <li key={String(r.id || i)} className="text-xs rounded-lg border border-rose-500/20 bg-background/60 px-2.5 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{String(r.ad_name || '—')}</span>
                          <Badge variant="outline" className="text-[10px]">{t(REASON_KEYS[String(r.reason)] || 'ads.reportOther')}</Badge>
                          {r.note ? <span className="text-muted-foreground truncate max-w-60">{String(r.note)}</span> : null}
                          {resolved && <Badge variant="secondary" className="text-[10px]">{t(String(r.action) === 'deactivate' ? 'ads.actDeactivated' : String(r.action) === 'delete' ? 'ads.actDeleted' : 'ads.actDismissed')}</Badge>}
                          <span className="text-muted-foreground ml-auto">{new Date(String(r.created_at)).toLocaleDateString()}</span>
                        </div>
                        {!resolved && (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            <Button size="sm" variant="outline" className="h-7 text-[11px] text-amber-600 border-amber-500/40" disabled={r.ad_is_active === false} onClick={() => void reportAction(String(r.id), 'deactivate')} data-testid="ad-report-deactivate">
                              <EyeOff className="w-3 h-3 mr-1" /> {t('ads.reportDeactivate')}
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 text-[11px] text-rose-600 border-rose-500/40" onClick={() => void reportAction(String(r.id), 'delete')} data-testid="ad-report-delete">
                              <Trash2 className="w-3 h-3 mr-1" /> {t('ads.reportDelete')}
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 text-[11px]" onClick={() => void reportAction(String(r.id), 'dismiss')} data-testid="ad-report-dismiss">
                              {t('ads.reportDismiss')}
                            </Button>
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
                {reports.length === 0 && <p className="text-xs text-muted-foreground mt-2">{t('ads.reportNone')}</p>}
                {reports.length < repTotal && (
                  <div className="flex justify-center mt-2">
                    <Button size="sm" variant="outline" className="h-7 text-[11px]" onClick={() => { const np = repPage + 1; setRepPage(np); loadReports(repStatus, repReason, np, true) }} data-testid="admin-reports-more">
                      {t('ads.reportMore').replace('{n}', String(Math.min(REP_PAGE_SIZE, repTotal - reports.length)))}
                    </Button>
                  </div>
                )}
                <p className="text-[10px] text-muted-foreground mt-2">{t('ads.reportNotifyHint')}</p>
            </div>
          )}
          {ads.map((ad) => {
            // v2.67 (V-3): estatísticas A/B do anúncio para os selos no admin
            const st = perAd.find((x) => x.id === ad.id)
            return (
            <div key={ad.id} className="carsai-surface">
              <div className="p-4 flex flex-wrap items-center gap-3">
                <span className="seal-outline w-10 h-10 shrink-0"><Megaphone className="w-5 h-5" /></span>
                <div className="flex-1 min-w-48">
                  <p className="font-medium text-sm truncate">{ad.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{placementLabel(ad.placement)} · {t(formatLabel(ad.format))} · {t(`ads.kind_${ad.kind}`)} · prioridade {ad.priority}</p>
                  {(ad as { target_categories?: string | null }).target_categories ? (
                    <p className="text-[10px] text-muted-foreground truncate" data-testid="admin-ad-cats">{t('ads.targetCats')}: {(ad as { target_categories?: string | null }).target_categories}</p>
                  ) : null}
                  {/* v2.67 (V-3): A/B com selos de significância na vista do admin */}
                  {st?.variants && st.variants.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-1" data-testid="admin-ad-ab">
                      {st.variants.slice(0, 8).map((v) => {
                        const vi = Number(v.variant)
                        const isWin = st.winner_variant !== null && st.winner_variant !== undefined && st.winner_variant === vi
                        const vA = vi === 0 ? null : st.variants?.find((x) => Number(x.variant) === 0)
                        const sig = vi === 0 ? 'na' as const : abSignificance(vA?.impressions || 0, vA?.clicks || 0, v.impressions, v.clicks)
                        return (
                          <span key={v.variant} className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-secondary/60 rounded-full px-2 py-0.5" data-testid={`admin-ad-ab-${vi}`}>
                            <Badge variant="secondary" className="text-[9px] px-1 py-0">{vLabel(v.variant)}</Badge>
                            {String(v.ctr).replace('.', ',')}%
                            {isWin && <Crown className="w-2.5 h-2.5 text-amber-500" />}
                            {sig !== 'na' && (
                              <span className={`w-1.5 h-1.5 rounded-full ${sig === 'sig' ? 'bg-emerald-500' : 'bg-muted-foreground/40'}`} title={sig === 'sig' ? t('ads.abSig') : t('ads.abSigNs')} />
                            )}
                          </span>
                        )
                      })}
                    </div>
                  )}
                </div>
                <Badge variant={ad.is_active ? 'default' : 'secondary'} className={ad.is_active ? 'bg-emerald-600' : 'rounded-full'}>{ad.is_active ? t('c.active') : t('c.inactive')}</Badge>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(ad.id); setForm({ ...ad, link_url: ad.link_url || '', starts_at: ad.starts_at ? ad.starts_at.slice(0, 16) : '', ends_at: ad.ends_at ? ad.ends_at.slice(0, 16) : '', impressions_goal: (ad as { impressions_goal?: number | null }).impressions_goal ? String((ad as { impressions_goal?: number | null }).impressions_goal) : '', frequency_cap: String((ad as { frequency_cap?: number | null }).frequency_cap ?? 0), close_after: String((ad as { close_after?: number | null }).close_after ?? 10), target_langs: (ad as { target_langs?: string | null }).target_langs || '', target_countries: (ad as { target_countries?: string | null }).target_countries || '', device: (ad as { target_device?: string | null }).target_device || '', cats: (ad as { target_categories?: string | null }).target_categories || '', abw: String((ad as { ab_weight?: number | null }).ab_weight ?? 1), vlist: (ad.variants || []).map((v) => ({ content: v?.content || '', link: v?.link_url || '', weight: String(v?.weight ?? 1) })) } as typeof EMPTY_AD); setOpen(true) }} aria-label={t('c.edit')}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => void remove(ad.id)} aria-label={t('c.delete')}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
            )
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl rounded-2xl">
          <DialogHeader><DialogTitle>{editId ? t('ads.edit') : t('ads.create')}</DialogTitle></DialogHeader>
          <div className="space-y-3.5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div><Label>{t('ads.name')}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" /></div>
              <div>
                <Label>{t('ads.placement')}</Label>
                <Select value={form.placement} onValueChange={(v) => setForm({ ...form, placement: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {AD_PLACEMENTS.map((p) => <SelectItem key={p.key} value={p.key}>{t(p.keyI18n)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('ads.kind')}</Label>
                <Select value={form.kind} onValueChange={(v) => {
                  const kind = v as Ad['kind']
                  setForm((f) => ({
                    ...f,
                    kind,
                    // v2.30: ao trocar de/para texto rico, não arrastar base64 de mídia
                    content: (kind === 'text' || kind === 'html') && /^data:/.test(f.content) ? '' : f.content,
                  }))
                }}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="html">HTML</SelectItem>
                    <SelectItem value="js">JavaScript</SelectItem>
                    <SelectItem value="text">{t('ads.kind_text')}</SelectItem>
                    <SelectItem value="image">{t('ads.kind_image')}</SelectItem>
                    <SelectItem value="video">{t('ads.kind_video')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('pt.format')}</Label>
                <Select value={form.format || 'banner'} onValueChange={(v) => setForm({ ...form, format: v as AdFormat })}>
                  <SelectTrigger className="mt-1.5" data-testid="admin-ad-format"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {AD_FORMATS.map((f) => <SelectItem key={f.key} value={f.key}>{t(f.keyI18n)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Label>{t('ads.content')}</Label>
                {(form.kind === 'image' || form.kind === 'video') && (
                  <label className="flex items-center gap-1.5 text-xs border rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-secondary/60">
                    <Plus className="w-3.5 h-3.5" /> {t('ads.upload')}
                    <input type="file" accept={form.kind === 'image' ? 'image/*' : 'video/mp4,video/webm'} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadMedia(f) }} />
                  </label>
                )}
              </div>
              {/* v2.30 (pedido): texto e HTML passam a usar o editor QuillJS */}
              {(form.kind === 'text' || form.kind === 'html') ? (
                <QuillEditor
                  value={form.content}
                  onChange={(html) => setForm((f) => ({ ...f, content: html }))}
                  minHeight={150}
                  variant="full"
                  placeholder={form.kind === 'text' ? t('ads.textPh') : '<a href="…">banner</a>, <b>negrito</b>, imagens…'}
                />
              ) : (
                <Textarea rows={5} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="mt-1.5 font-mono text-xs"
                  placeholder={form.kind === 'js' ? '// código JavaScript…' : '<a href="…">banner</a> ou base64'} />
              )}
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div><Label>{t('ads.linkUrl')}</Label><Input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} className="mt-1.5" placeholder="https://…" /></div>
              <div><Label>{t('ads.priority')}</Label><Input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })} className="mt-1.5" /></div>
              <label className="flex items-end pb-1.5 gap-2 text-sm"><Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} /> {t('shop.active')}</label>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div><Label>{t('ads.starts')}</Label><Input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('ads.ends')}</Label><Input type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className="mt-1.5" /></div>
            </div>
            {/* v2.62 (Q-3) + v2.64 (S-2): meta + limite diário da intersticial */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <Label>{t('ads.goal')}</Label>
                <Input type="number" min={1} value={form.impressions_goal} onChange={(e) => setForm({ ...form, impressions_goal: e.target.value })} className="mt-1.5" placeholder={t('ads.goalHint')} data-testid="admin-ad-goal" />
                <p className="text-[10px] text-muted-foreground mt-1">{t('ads.goalHint')}</p>
              </div>
              <div>
                <Label>{t('ads.freqCap')}</Label>
                <Input type="number" min={0} value={form.frequency_cap} onChange={(e) => setForm({ ...form, frequency_cap: e.target.value })} className="mt-1.5" data-testid="admin-ad-freqcap" />
                <p className="text-[10px] text-muted-foreground mt-1">{t('ads.freqCapHint')}</p>
              </div>
              {/* v2.68 (W-1): duração até o fecho da intersticial (5–15 s recomendado) */}
              <div>
                <Label>{t('ads.closeAfter')}</Label>
                <Input type="number" min={0} max={60} value={form.close_after} onChange={(e) => setForm({ ...form, close_after: e.target.value })} className="mt-1.5" data-testid="admin-ad-closeafter" />
                <p className="text-[10px] text-muted-foreground mt-1">{t('ads.closeAfterHint')}</p>
              </div>
            </div>
            {/* v2.64 (S-1): segmentação por idioma/país — vazio = servir a todos */}
            <div className="rounded-xl border border-dashed p-3 space-y-2" data-testid="admin-ad-targeting">
              <p className="text-xs font-semibold flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-primary" /> {t('ads.targetTitle')}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-[11px]">{t('ads.targetLangs')}</Label>
                  <Input value={form.target_langs} onChange={(e) => setForm({ ...form, target_langs: e.target.value })} className="mt-1.5" dir="ltr" placeholder="pt, en" data-testid="admin-ad-langs" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetLangsHint')}</p>
                </div>
                <div>
                  <Label className="text-[11px]">{t('ads.targetCountries')}</Label>
                  <Input value={form.target_countries} onChange={(e) => setForm({ ...form, target_countries: e.target.value })} className="mt-1.5" dir="ltr" placeholder="MZ, PT" data-testid="admin-ad-countries" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetCountriesHint')}</p>
                </div>
              </div>
              {/* v2.65 (T-1): segmentação por dispositivo/plataforma */}
              <div>
                <Label className="text-[11px]">{t('ads.targetDevice')}</Label>
                <Select value={form.device || 'all'} onValueChange={(v) => setForm({ ...form, device: v === 'all' ? '' : v })}>
                  <SelectTrigger className="mt-1.5" data-testid="admin-ad-device"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('ads.deviceAll')}</SelectItem>
                    <SelectItem value="native">{t('ads.deviceNative')}</SelectItem>
                    <SelectItem value="web">{t('ads.deviceWeb')}</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetDeviceHint')}</p>
              </div>
              {/* v2.66 (U-3): segmentação por categoria — chips clicáveis das
                  categorias existentes + lista livre separada por vírgulas */}
              <div>
                <Label className="text-[11px]">{t('ads.targetCats')}</Label>
                <Input value={form.cats} onChange={(e) => setForm({ ...form, cats: e.target.value })} className="mt-1.5" dir="ltr" placeholder="Informática, Inglês" data-testid="admin-ad-cats" />
                <p className="text-[10px] text-muted-foreground mt-1">{t('ads.targetCatsHint')}</p>
                {catList.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5" data-testid="admin-ad-cats-chips">
                    {catList.map((c) => {
                      const has = form.cats.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(c.toLowerCase())
                      return (
                        <button key={c} type="button" onClick={() => {
                          const arr = form.cats.split(',').map((s) => s.trim()).filter(Boolean)
                          const next = has ? arr.filter((x) => x.toLowerCase() !== c.toLowerCase()) : [...arr, c]
                          setForm({ ...form, cats: next.join(', ') })
                        }} className={`text-[10px] rounded-full border px-2 py-0.5 transition-colors ${has ? 'bg-[color:var(--primary)]/15 text-[color:var(--primary)] border-[color:var(--primary)]/40' : 'bg-secondary text-muted-foreground hover:bg-secondary/70'}`} data-testid={`admin-ad-cat-${c}`}>
                          {has ? <Check className="w-2.5 h-2.5" /> : <Plus className="w-2.5 h-2.5" />}{c}
                        </button>
                      )
                    })}
                  </div>
                )}
                {/* v2.67 (V-2): múltiplas selecções visuais — checkboxes das categorias */}
                {catList.length > 0 && (
                  <div className="mt-2 rounded-lg border bg-secondary/30 p-2 grid grid-cols-2 gap-x-3 gap-y-1 max-h-32 overflow-y-auto" data-testid="admin-ad-cats-checkboxes">
                    {catList.map((c) => {
                      const has = form.cats.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean).includes(c.toLowerCase())
                      return (
                        <label key={c} className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer hover:text-foreground" data-testid={`admin-ad-catchk-${c}`}>
                          <input
                            type="checkbox"
                            checked={has}
                            onChange={() => {
                              const arr = form.cats.split(',').map((s) => s.trim()).filter(Boolean)
                              const next = has ? arr.filter((x) => x.toLowerCase() !== c.toLowerCase()) : [...arr, c]
                              setForm({ ...form, cats: next.join(', ') })
                            }}
                            className="h-3.5 w-3.5 rounded border-input accent-[color:var(--primary)]"
                          />
                          <span className="truncate">{c}</span>
                        </label>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            {/* v2.63 (R-3) + v2.64 (S-4): teste A/B MULTI — peso do A + variantes */}
            <div className="rounded-xl border border-dashed p-3 space-y-3" data-testid="admin-ad-ab">
              <p className="text-xs font-semibold">{t('ads.abTitle')}</p>
              <p className="text-[10px] text-muted-foreground">{t('ads.abHintMulti')}</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-[11px]">{t('ads.abWeightA')}</Label>
                  <Input type="number" min={1} value={form.abw} onChange={(e) => setForm({ ...form, abw: e.target.value })} className="mt-1.5" data-testid="admin-ad-abweight" />
                  <p className="text-[10px] text-muted-foreground mt-1">{t('ads.abWeightHint')}</p>
                </div>
                <div className="flex items-end pb-1 text-[11px] text-muted-foreground">{t('ads.abWeightsNote')}</div>
              </div>
              {form.vlist.map((v, i) => (
                <div key={i} className="rounded-lg bg-secondary/40 p-2.5 space-y-2" data-testid={`admin-ad-variant-${i}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label className="text-[11px]">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</Label>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Label className="text-[10px] text-muted-foreground">{t('ads.abWeight')}</Label>
                        <Input type="number" min={1} value={v.weight} onChange={(e) => setForm({ ...form, vlist: form.vlist.map((x, j) => j === i ? { ...x, weight: e.target.value } : x) })} className="w-16 h-7 text-xs" />
                      </div>
                      <Button type="button" size="icon" variant="ghost" className="w-7 h-7 text-rose-500" onClick={() => setForm({ ...form, vlist: form.vlist.filter((_, j) => j !== i) })} aria-label={t('ads.abRemove')} data-testid={`admin-ad-variant-del-${i}`}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </div>
                  <Textarea rows={3} value={v.content} onChange={(e) => setForm({ ...form, vlist: form.vlist.map((x, j) => j === i ? { ...x, content: e.target.value } : x) })} className="font-mono text-xs"
                    placeholder={form.kind === 'js' ? '// código JavaScript…' : form.kind === 'text' || form.kind === 'html' ? '<p>criativo…</p>' : 'data:image/png;base64,…'} />
                  <Input value={v.link} onChange={(e) => setForm({ ...form, vlist: form.vlist.map((x, j) => j === i ? { ...x, link: e.target.value } : x) })} placeholder="https://…" />
                </div>
              ))}
              {form.vlist.length < 4 && (
                <Button type="button" size="sm" variant="outline" onClick={() => setForm({ ...form, vlist: [...form.vlist, { content: '', link: '', weight: '1' }] })} data-testid="admin-ad-variant-add">
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> {t('ads.abAdd')}
                </Button>
              )}
            </div>
            <div className="rounded-xl bg-secondary/40 p-4">
              {/* v2.66 (U-4): alternância navegador / app nativa — a app mostra o
                  anúncio numa moldura de telemóvel Android (como no APK) */}
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t('ads.preview')}</p>
                <div className="flex rounded-lg border overflow-hidden text-[10px]" data-testid="admin-ad-prevdevice">
                  <button type="button" onClick={() => setPrevDevice('web')} className={`px-2.5 py-1 transition-colors ${prevDevice === 'web' ? 'bg-primary text-[color:var(--primary-foreground)]' : 'bg-background text-muted-foreground hover:bg-secondary'}`}>{t('ads.prevWeb')}</button>
                  <button type="button" onClick={() => setPrevDevice('native')} className={`px-2.5 py-1 transition-colors ${prevDevice === 'native' ? 'bg-primary text-[color:var(--primary-foreground)]' : 'bg-background text-muted-foreground hover:bg-secondary'}`}>{t('ads.prevNative')}</button>
                </div>
              </div>
              {prevDevice === 'web' ? (
                <>
                  <AdPreview kind={form.kind} content={form.content} format={form.format || 'banner'} link_url={form.link_url || null} />
                  {form.vlist.map((v, i) => v.content.trim() ? (
                    <div className="mt-3" key={i}>
                      <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mb-1 uppercase tracking-wide">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</p>
                      <AdPreview kind={form.kind} content={v.content} format={form.format || 'banner'} link_url={v.link || null} />
                    </div>
                  ) : null)}
                </>
              ) : (
                <div className="mx-auto w-[300px] rounded-[2rem] border-[7px] border-zinc-800 dark:border-zinc-700 bg-background shadow-xl overflow-hidden" data-testid="admin-ad-phone">
                  <div className="flex items-center justify-between px-4 py-1 bg-zinc-900 text-[9px] text-white/70 select-none" aria-hidden>
                    <span>9:41</span>
                    <span className="tracking-tighter">▮▮▮ ⏻</span>
                  </div>
                  <div className="p-2 max-h-[420px] overflow-y-auto">
                    <AdPreview kind={form.kind} content={form.content} format={form.format || 'banner'} link_url={form.link_url || null} />
                    {form.vlist.map((v, i) => v.content.trim() ? (
                      <div className="mt-3" key={i}>
                        <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mb-1 uppercase tracking-wide">{t('ads.abVariantN').replace('{n}', String.fromCharCode(66 + i))}</p>
                        <AdPreview kind={form.kind} content={v.content} format={form.format || 'banner'} link_url={v.link || null} />
                      </div>
                    ) : null)}
                  </div>
                  <div className="mx-auto mb-1.5 mt-1 h-1 w-16 rounded-full bg-muted-foreground/50" aria-hidden />
                </div>
              )}
              <p className="text-[10px] text-muted-foreground mt-2">{prevDevice === 'native' ? t('ads.prevAppHint') : t('ads.previewHint')}</p>
              {/* v2.65 (T-3): pré-visualização SEGMENTADA — simula o que um visitante
                  do idioma/país/dispositivo escolhido veria (espelha o AdSlot) */}
              <div className="mt-3 rounded-lg border bg-background/60 p-3 space-y-2" data-testid="admin-ad-segpreview">
                <p className="text-xs font-semibold">{t('ads.segPrevTitle')}</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <Label className="text-[10px]">{t('ads.segPrevLang')}</Label>
                    <Select value={segLang} onValueChange={setSegLang}>
                      <SelectTrigger className="mt-1 h-8 text-xs" data-testid="admin-seg-lang"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="*">{t('ads.segPrevAny')}</SelectItem>
                        {SIM_LANGS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[10px]">{t('ads.segPrevCountry')}</Label>
                    <Input value={segCountry} onChange={(e) => setSegCountry(e.target.value)} className="mt-1 h-8 text-xs uppercase" maxLength={2} dir="ltr" placeholder="MZ" data-testid="admin-seg-country" />
                  </div>
                  <div>
                    <Label className="text-[10px]">{t('ads.segPrevDevice')}</Label>
                    <Select value={segDevice} onValueChange={setSegDevice}>
                      <SelectTrigger className="mt-1 h-8 text-xs" data-testid="admin-seg-device"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="*">{t('ads.segPrevAny')}</SelectItem>
                        <SelectItem value="native">{t('ads.deviceNative')}</SelectItem>
                        <SelectItem value="web">{t('ads.deviceWeb')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-[10px]">{t('ads.segPrevCat')}</Label>
                    <Input value={segCat === '*' ? '' : segCat} onChange={(e) => setSegCat(e.target.value || '*')} className="mt-1 h-8 text-xs" dir="ltr" placeholder="Informática" data-testid="admin-seg-cat" />
                    <p className="text-[10px] text-muted-foreground mt-1">{t('ads.segPrevCatHint')}</p>
                  </div>
                </div>
                {(() => {
                  const ok = matchesSim({ ...form, target_device: form.device, target_categories: form.cats }, segLang, segCountry, segDevice, segCat)
                  return (
                    <p className={`text-[11px] font-medium flex items-center gap-1.5 ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`} data-testid="admin-seg-verdict">
                      <span className={`w-2 h-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {ok ? t('ads.segPrevSee') : t('ads.segPrevHide')}
                    </p>
                  )
                })()}
              </div>
            </div>
            <Button onClick={save} disabled={busy} className="w-full">{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} {t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
