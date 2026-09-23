// Carsai LMS — v2.34: ÁREA DO PARCEIRO (/partner/*)
// Autoridade administrativa própria: anúncios (planos pago/grátis com
// limites), blog (rascunhos → o admin publica), estatísticas e perfil.
// Planos: free (1 anúncio) · basic (5) · premium (15) — o admin associa a
// conta e escolhe o plano em Admin → Parceiros.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  Handshake, LayoutDashboard, Megaphone, Newspaper, BadgeCheck, Plus, Pencil, Trash2,
  Loader2, Eye, EyeOff, ExternalLink, MousePointerClick, BarChart3,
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

// ─── tipos locais ────────────────────────────────────────────────
interface PartnerAd {
  id: string; name: string; placement: string; kind: string; content: string
  link_url?: string | null; is_active: boolean; status: string
  impressions: number; clicks: number; created_at: string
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

const PLACEMENTS = ['home_top', 'home_mid', 'home_bottom', 'courses_top', 'blog_top', 'student_dashboard', 'instructor_dashboard']
const AD_KINDS = ['html', 'text', 'image', 'video', 'js']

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
  const [editing, setEditing] = useState<{ id?: string; name: string; placement: string; kind: string; content: string; link_url: string } | null>(null)

  if (data === null) return <Loading />
  if (!data) return <PartnerEmpty />
  const activeCount = data.stats.ads_active
  const atLimit = activeCount >= data.plan_limit

  const save = async () => {
    if (!editing?.name.trim() || !editing.content.trim()) return toast.error(t('pt.needAdFields'))
    setBusy(true)
    try {
      await api.data({
        op: editing.id ? 'update' : 'insert', table: 'ads',
        filters: editing.id ? [{ op: 'eq', col: 'id', val: editing.id }] : undefined,
        payload: {
          name: editing.name.trim(), placement: editing.placement, kind: editing.kind,
          content: editing.content, link_url: editing.link_url.trim() || null,
          priority: 5,
          ...(editing.id ? {} : {}),
        },
      })
      toast.success(t(editing.id ? 'pt.adUpdated' : 'pt.adCreated'))
      setDlg(false); setEditing(null); reload()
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
        <Button onClick={() => { setEditing({ name: '', placement: 'home_top', kind: 'html', content: '', link_url: '' }); setDlg(true) }} disabled={atLimit} data-testid="partner-ad-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('pt.newAd')}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">{t('pt.limitInfo').replace('{active}', String(activeCount)).replace('{limit}', String(data.plan_limit))}</p>
      {atLimit && <p className="text-xs text-amber-600 bg-amber-500/10 rounded-lg px-3 py-2">{t('pt.atLimit')}</p>}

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
                    {a.placement} · {a.kind} · {fmtDate(a.created_at)}
                  </p>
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
                  <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => { setEditing({ id: a.id, name: a.name, placement: a.placement, kind: a.kind, content: a.content, link_url: a.link_url || '' }); setDlg(true) }}><Pencil className="w-4 h-4" /></Button>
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
              <div><Label>{t('pt.adName')} *</Label><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{t('pt.placement')}</Label>
                  <Select value={editing.placement} onValueChange={(v) => setEditing({ ...editing, placement: v })}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PLACEMENTS.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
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
              <div><Label>{t('pt.content')} *</Label>
                {editing.kind === 'text' || editing.kind === 'html'
                  ? <div className="mt-1"><QuillEditor value={editing.content} onChange={(v) => setEditing({ ...editing, content: v })} variant="full" /></div>
                  : <Textarea value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} rows={3} className="mt-1 font-mono" placeholder={editing.kind === 'image' || editing.kind === 'video' ? 'data:image/png;base64,…' : ''} />}
              </div>
              <div><Label>{t('pt.linkUrl')}</Label><Input value={editing.link_url} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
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
