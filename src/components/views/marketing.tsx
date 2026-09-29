// Carsai LMS — v2.18: Gestão de anúncios/propaganda (admin)
// Tipos: HTML, JS, texto, imagem, vídeo — tudo guardado na BD (binários em base64).
// Placements: home (topo/meio/fundo), cursos, blog, dashboards do estudante/formador.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { Megaphone, Plus, Trash2, Pencil, Loader2, Eye, EyeOff, Flag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { api, fileToBase64 } from '@/lib/client'
import { Empty, Loading } from '@/components/lms/shared'
import { QuillEditor } from '@/components/lms/quill-editor'
// v2.61 (Lote P-3): pré-visualização em contexto real partilhada com o parceiro
import { AdPreview } from '@/components/lms/ad-slot'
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

const EMPTY_AD = { name: '', placement: 'home_top', kind: 'html' as Ad['kind'], format: 'banner' as AdFormat, content: '', link_url: '', is_active: true, priority: 0, starts_at: '', ends_at: '', impressions_goal: '', vcontent: '', vlink: '' }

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
  // v2.61 (Lote P-5): denúncias de anúncios para moderação
  // v2.63 (R-4): filtros por estado/motivo + paginação com contador
  const [reports, setReports] = useState<Record<string, unknown>[] | null>(null)
  const [repStatus, setRepStatus] = useState('')
  const [repReason, setRepReason] = useState('')
  const [repPage, setRepPage] = useState(0)
  const [repTotal, setRepTotal] = useState(0)
  const REP_PAGE_SIZE = 20

  const load = useCallback(() => {
    api.data<Ad>({ op: 'select', table: 'ads', order: { col: 'priority', ascending: false } })
      .then((r) => setAds((r.data as unknown as Ad[]) || []))
      .catch(() => setAds([]))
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
        // v2.63 (R-3): variante B do teste A/B (vazio = só criativo A)
        variants: form.vcontent.trim() ? [{ content: form.vcontent, link_url: form.vlink.trim() || null }] : [],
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
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-ads">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Megaphone className="w-6 h-6 text-orange-500" /> {t('ads.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('ads.subtitle')}</p>
        </div>
        <Button onClick={() => { setEditId(null); setForm(EMPTY_AD); setOpen(true) }} data-testid="ads-create">
          <Plus className="w-4 h-4 mr-1.5" /> {t('c.create')}
        </Button>
      </div>

      {!ads ? <Loading /> : ads.length === 0 ? <Empty icon={Megaphone} title={t('ads.empty')} /> : (
        <div className="space-y-3">
          {/* v2.61 (Lote P-5): denúncias recebidas — moderação do admin
              v2.62 (Q-1): acções directas (desactivar/apagar/ignorar) +
              notificação automática ao parceiro; resolvidas ficam com selo */}
          {reports && (reports.length > 0 || repTotal > 0) && (
            <Card className="py-0 border-rose-500/30 bg-rose-500/5" data-testid="admin-ad-reports">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center gap-2 justify-between">
                  <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Flag className="w-4 h-4 text-rose-500" /> {t('ads.reportsAdmin')}
                    <Badge variant="destructive" className="text-[10px]">{repTotal}</Badge>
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
              </CardContent>
            </Card>
          )}
          {ads.map((ad) => (
            <Card key={ad.id} className="py-0">
              <CardContent className="p-4 flex flex-wrap items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0"><Megaphone className="w-5 h-5" /></div>
                <div className="flex-1 min-w-48">
                  <p className="font-medium text-sm truncate">{ad.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{placementLabel(ad.placement)} · {t(formatLabel(ad.format))} · {t(`ads.kind_${ad.kind}`)} · prioridade {ad.priority}</p>
                </div>
                <Badge variant={ad.is_active ? 'default' : 'secondary'} className={ad.is_active ? 'bg-emerald-600' : ''}>{ad.is_active ? t('c.active') : t('c.inactive')}</Badge>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" onClick={() => { const vb = (ad.variants || [])[0]; setEditId(ad.id); setForm({ ...ad, link_url: ad.link_url || '', starts_at: ad.starts_at ? ad.starts_at.slice(0, 16) : '', ends_at: ad.ends_at ? ad.ends_at.slice(0, 16) : '', impressions_goal: (ad as { impressions_goal?: number | null }).impressions_goal ? String((ad as { impressions_goal?: number | null }).impressions_goal) : '', vcontent: vb?.content || '', vlink: vb?.link_url || '' } as typeof EMPTY_AD); setOpen(true) }} aria-label={t('c.edit')}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => void remove(ad.id)} aria-label={t('c.delete')}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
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
              <div className="flex items-center justify-between">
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
            {/* v2.62 (Q-3): meta de impressões da campanha — ao atingir, deixa de ser servido */}
            <div>
              <Label>{t('ads.goal')}</Label>
              <Input type="number" min={1} value={form.impressions_goal} onChange={(e) => setForm({ ...form, impressions_goal: e.target.value })} className="mt-1.5" placeholder={t('ads.goalHint')} data-testid="admin-ad-goal" />
              <p className="text-[10px] text-muted-foreground mt-1">{t('ads.goalHint')}</p>
            </div>
            {/* v2.63 (R-3): teste A/B — criativo B alternativo (rotação 50/50) */}
            <div className="rounded-xl border border-dashed p-3 space-y-2" data-testid="admin-ad-ab">
              <p className="text-xs font-semibold">{t('ads.abTitle')}</p>
              <p className="text-[10px] text-muted-foreground">{t('ads.abHint')}</p>
              <div>
                <Label className="text-[11px]">{t('ads.abVariantB')}</Label>
                <Textarea rows={3} value={form.vcontent} onChange={(e) => setForm({ ...form, vcontent: e.target.value })} className="mt-1.5 font-mono text-xs"
                  placeholder={form.kind === 'js' ? '// código JavaScript…' : form.kind === 'text' || form.kind === 'html' ? '<p>criativo B…</p>' : 'data:image/png;base64,…'} />
              </div>
              <div><Label className="text-[11px]">{t('ads.abLinkB')}</Label><Input value={form.vlink} onChange={(e) => setForm({ ...form, vlink: e.target.value })} className="mt-1.5" placeholder="https://…" /></div>
            </div>
            <div className="rounded-xl bg-secondary/40 p-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t('ads.preview')}</p>
              <AdPreview kind={form.kind} content={form.content} format={form.format || 'banner'} link_url={form.link_url || null} />
              {form.vcontent.trim() && (
                <div className="mt-3">
                  <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mb-1 uppercase tracking-wide">{t('ads.abVariantB')}</p>
                  <AdPreview kind={form.kind} content={form.vcontent} format={form.format || 'banner'} link_url={form.vlink || null} />
                </div>
              )}
            </div>
            <Button onClick={save} disabled={busy} className="w-full">{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} {t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
