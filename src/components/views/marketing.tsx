// Carsai LMS — v2.18: Gestão de anúncios/propaganda (admin)
// Tipos: HTML, JS, texto, imagem, vídeo — tudo guardado na BD (binários em base64).
// Placements: home (topo/meio/fundo), cursos, blog, dashboards do estudante/formador.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { Megaphone, Plus, Trash2, Pencil, Loader2, Eye } from 'lucide-react'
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
import type { Ad, AdFormat } from '@/lib/types'
import { askConfirm } from '@/components/lms/confirm'

export const AD_PLACEMENTS = [
  { key: 'home_top', label: 'Home — topo' },
  { key: 'home_mid', label: 'Home — meio' },
  { key: 'home_bottom', label: 'Home — fundo' },
  { key: 'courses_top', label: 'Cursos — topo' },
  { key: 'courses_between', label: 'Cursos — entre cursos' },
  { key: 'blog_top', label: 'Blog — topo' },
  { key: 'blog_between_posts', label: 'Blog — entre posts' },
  { key: 'blog_in_post', label: 'Blog — dentro do post' },
  { key: 'student_dashboard', label: 'Painel do estudante' },
  { key: 'instructor_dashboard', label: 'Painel do formador' },
] as const

// v2.60: formatos de exibição (estilo AdSense)
const AD_FORMATS: { key: AdFormat; keyI18n: string }[] = [
  { key: 'banner', keyI18n: 'ads.formatBanner' },
  { key: 'interstitial', keyI18n: 'ads.formatInterstitial' },
  { key: 'native', keyI18n: 'ads.formatNative' },
]

const EMPTY_AD = { name: '', placement: 'home_top', kind: 'html' as Ad['kind'], format: 'banner' as AdFormat, content: '', link_url: '', is_active: true, priority: 0, starts_at: '', ends_at: '' }

/** conteúdo em HTML (Quill) ou texto simples legado? */
function looksHtml(s: string): boolean {
  return /<(p|div|span|br|h[1-6]|ul|ol|li|strong|em|b|i|u|a|img|blockquote|section)[\s>/]/i.test(s)
}

/** Pré-visualização do conteúdo do anúncio */
function AdPreview({ kind, content }: { kind: Ad['kind']; content: string }) {
  if (!content) return <p className="text-xs text-muted-foreground text-center py-6">—</p>
  if (kind === 'image') {
    const src = content.startsWith('data:') ? content : `data:image/png;base64,${content}`
    return <img src={src} alt="preview" className="max-h-40 mx-auto rounded-lg" />
  }
  if (kind === 'video') {
    const src = content.startsWith('data:') ? content : `data:video/mp4;base64,${content}`
    return <video src={src} controls className="max-h-40 mx-auto rounded-lg" />
  }
  // v2.30: texto vem do Quill (HTML rico); texto simples legado continua a funcionar
  if (kind === 'text') {
    if (!looksHtml(content)) return <p className="text-sm whitespace-pre-wrap">{content}</p>
    const clean = content.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/ on\w+="[^"]*"/gi, '')
    return <div className="rich-content text-sm max-h-40 overflow-y-auto" dangerouslySetInnerHTML={{ __html: clean }} />
  }
  const clean = kind === 'html' ? content.replace(/<script[\s\S]*?<\/script>/gi, '') : content
  return <div className="text-xs font-mono max-h-40 overflow-y-auto whitespace-pre-wrap">{clean.slice(0, 600)}</div>
}

export function AdsAdmin() {
  const { t } = useI18n()
  const [ads, setAds] = useState<Ad[] | null>(null)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<typeof EMPTY_AD>(EMPTY_AD)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.data<Ad>({ op: 'select', table: 'ads', order: { col: 'priority', ascending: false } })
      .then((r) => setAds((r.data as unknown as Ad[]) || []))
      .catch(() => setAds([]))
  }, [])
  useEffect(() => { load() }, [load])

  const save = async () => {
    if (!form.name.trim() || !form.content.trim()) return toast.error(t('c.error'))
    setBusy(true)
    try {
      const payload = {
        name: form.name.trim(), placement: form.placement, kind: form.kind, format: form.format || 'banner', content: form.content,
        link_url: form.link_url.trim() || null, is_active: form.is_active, priority: Number(form.priority) || 0,
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        ends_at: form.ends_at ? new Date(form.ends_at).toISOString() : null,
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

  const placementLabel = (p: string) => AD_PLACEMENTS.find((x) => x.key === p)?.label || p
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
                  <Button size="icon" variant="ghost" onClick={() => { setEditId(ad.id); setForm({ ...ad, link_url: ad.link_url || '', starts_at: ad.starts_at ? ad.starts_at.slice(0, 16) : '', ends_at: ad.ends_at ? ad.ends_at.slice(0, 16) : '' } as typeof EMPTY_AD); setOpen(true) }} aria-label={t('c.edit')}>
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
                    {AD_PLACEMENTS.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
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
            <div className="rounded-xl bg-secondary/40 p-4">
              <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{t('ads.preview')}</p>
              <AdPreview kind={form.kind} content={form.content} />
            </div>
            <Button onClick={save} disabled={busy} className="w-full">{busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null} {t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
