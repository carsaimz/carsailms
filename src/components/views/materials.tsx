// Carsai LMS — v2.31: Marketplace de materiais (livros, manuais, slides, exercícios)
// Preço em Meticais (MZN) — pagamento manual (M-Pesa/e-Mola/transferência) com
// comprovativo, aprovado pelo admin; descarrego desbloqueado após aprovação.
//  · StudentMaterials  (/student/materials): catálogo + comprar + os meus materiais
//  · InstructorMaterials (/instructor/materials): submeter/gerir materiais + vendas
//  · MaterialsAdmin    (/admin/materials): aprovar materiais e compras
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  BookOpen, FileText, Presentation, PencilRuler, Package, Plus, Pencil, Loader2, Download,
  Search, Check, X, Clock, Wallet, Users, Eye,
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
import { api, fmtMoney, fmtDate, fileToBase64, rawFileToBase64 } from '@/lib/client'
import { B64Image, Empty, Loading, VerifiedBadge } from '@/components/lms/shared'
import type { Material, MaterialPurchase, MaterialType, Profile } from '@/lib/types'
import { askConfirm, askPrompt } from '@/components/lms/confirm'

const MAX_FILE_MB = 8

/** Dispara o descarrego de um base64 (data: URL ou puro) */
export function downloadBase64(b64: string, filename: string) {
  const clean = b64.includes(',') ? b64.slice(b64.indexOf(',') + 1) : b64
  const bin = atob(clean)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const url = URL.createObjectURL(new Blob([bytes]))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export const MATERIAL_TYPE_ICONS: Record<MaterialType, React.ComponentType<{ className?: string }>> = {
  book: BookOpen, manual: Package, slides: Presentation, exercises: PencilRuler, other: FileText,
}

export const MATERIAL_STATUS_BADGE: Record<string, { cls: string; key: string }> = {
  draft: { cls: 'bg-stone-500/10 text-stone-600 dark:text-stone-300', key: 'mt.stDraft' },
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'mt.stPending' },
  published: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'mt.stPublished' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'mt.stRejected' },
}

// ─── Estudante: catálogo + compras ───────────────────────────
export function StudentMaterials() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [mats, setMats] = useState<Material[] | null>(null)
  const [mine, setMine] = useState<MaterialPurchase[] | null>(null)
  const [q, setQ] = useState('')
  const [typeF, setTypeF] = useState('all')
  const [buyFor, setBuyFor] = useState<Material | null>(null)
  const [method, setMethod] = useState('M-Pesa')
  const [reference, setReference] = useState('')
  const [proof, setProof] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.view<Material[]>('materials_market').then((r) => setMats(r.data || [])).catch(() => setMats([]))
    api.view<MaterialPurchase[]>('my_material_purchases').then((r) => setMine(r.data || [])).catch(() => setMine([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!mats || !mine) return <Loading />
  const filtered = mats.filter((m) => {
    if (typeF !== 'all' && m.material_type !== typeF) return false
    if (q.trim() && !`${m.title} ${m.description || ''} ${m.seller_name || ''}`.toLowerCase().includes(q.trim().toLowerCase())) return false
    return true
  })
  const approvedIds = new Set(mine.filter((p) => p.status === 'approved').map((p) => p.material_id))
  const pendingIds = new Set(mine.filter((p) => p.status === 'pending').map((p) => p.material_id))

  const doDownload = async (matId: string, fallbackName: string) => {
    try {
      const r = await api.file('material', matId)
      downloadBase64(r.file_base64, r.file_name || fallbackName)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const submitPurchase = async () => {
    if (!buyFor) return
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'material_purchases',
        payload: { material_id: buyFor.id, method, reference: reference.trim() || null, proof_base64: proof },
      })
      toast.success(t('mt.sent'))
      setBuyFor(null); setReference(''); setProof(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="carsai-page-in max-w-6xl mx-auto space-y-6" data-testid="student-materials">
      <div className="max-w-2xl">
        <p className="eyebrow">Carsai LMS · Materiais</p>
        <h1 className="carsai-h2 mt-2">{t('mt.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1.5">{t('mt.subtitle')}</p>
      </div>

      {/* filtros */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('shop.search')} className="pl-8" data-testid="materials-search" />
        </div>
        <Select value={typeF} onValueChange={setTypeF}>
          <SelectTrigger className="w-44" data-testid="materials-type"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('mt.allTypes')}</SelectItem>
            <SelectItem value="book">{t('mt.typeBook')}</SelectItem>
            <SelectItem value="manual">{t('mt.typeManual')}</SelectItem>
            <SelectItem value="slides">{t('mt.typeSlides')}</SelectItem>
            <SelectItem value="exercises">{t('mt.typeExercises')}</SelectItem>
            <SelectItem value="other">{t('mt.typeOther')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* catálogo */}
      <section>
        <h2 className="eyebrow mb-3">{t('mt.browse')}</h2>
        {filtered.length === 0 ? <Empty icon={BookOpen} title={t('mt.noMaterials')} /> : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((m) => {
              const Icon = MATERIAL_TYPE_ICONS[m.material_type] || FileText
              const st = MATERIAL_STATUS_BADGE[m.status]
              return (
                <div key={m.id} className="carsai-surface carsai-card-lift flex flex-col" data-testid={`material-${m.id}`}>
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-start gap-3">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-secondary/40 shrink-0 flex items-center justify-center">
                        {m.cover_base64
                          ? <B64Image src={m.cover_base64} alt={m.title} className="w-full h-full object-cover" seed={m.id} />
                          : <Icon className="w-7 h-7 text-muted-foreground" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-snug line-clamp-2">{m.title}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                          <Icon className="w-3 h-3 inline" /> {t(`mt.type_${m.material_type}`)}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                          {m.seller_name} <VerifiedBadge verified={m.seller_verified} />
                        </p>
                      </div>
                    </div>
                    {m.description && <p className="text-xs text-muted-foreground line-clamp-2 mt-2">{m.description}</p>}
                    <div className="mt-auto pt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="stat-num text-primary">{m.price > 0 ? fmtMoney(m.price, m.currency || 'MZN') : t('mt.free')}</p>
                        {m.institution_name && <Badge variant="secondary" className="text-[10px] rounded-full max-w-40 truncate">{m.institution_name}</Badge>}
                      </div>
                      {approvedIds.has(m.id) ? (
                        <Button size="sm" className="w-full rounded-full" onClick={() => void doDownload(m.id, `${m.title}.pdf`)}>
                          <Download className="w-4 h-4 mr-1.5" /> {t('mt.download')}
                        </Button>
                      ) : pendingIds.has(m.id) ? (
                        <Button variant="outline" size="sm" className="w-full rounded-full" disabled>
                          <Clock className="w-4 h-4 mr-1.5 text-[color:var(--gold)]" /> {t('mt.awaitingApproval')}
                        </Button>
                      ) : m.price > 0 ? (
                        <Button size="sm" variant="secondary" className="w-full rounded-full" onClick={() => { setProof(null); setReference(''); setBuyFor(m) }} data-testid={`buy-${m.id}`}>
                          <Wallet className="w-4 h-4 mr-1.5" /> {t('mt.buy')}
                        </Button>
                      ) : (
                        <Button size="sm" className="w-full rounded-full" onClick={() => void doDownload(m.id, `${m.title}.pdf`)}>
                          <Download className="w-4 h-4 mr-1.5" /> {t('mt.free')}
                        </Button>
                      )}
                      {m.my_purchase_status === 'rejected' && <p className="text-[11px] text-destructive">{t('mt.purchaseRejected')}</p>}
                      {st && m.status !== 'published' && <Badge className={`text-[10px] rounded-full ${st.cls}`}>{t(st.key)}</Badge>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* as minhas compras */}
      <section>
        <h2 className="eyebrow mb-3">{t('mt.myPurchases')}</h2>
        {mine.length === 0 ? <Empty icon={Wallet} title={t('mt.noPurchases')} /> : (
          <div className="carsai-panel overflow-x-auto"><div className="p-0">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-secondary/30 text-left">
                <th className="px-4 py-2.5 font-medium">{t('mt.fTitle')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.price')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
              </tr></thead>
              <tbody>
                {mine.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium">{p.material_title}</td>
                    <td className="px-4 py-2.5">{fmtMoney(p.amount, p.currency)}</td>
                    <td className="px-4 py-2.5">
                      {p.status === 'approved' ? <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t('mt.stApproved')}</Badge>
                        : p.status === 'pending' ? <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400">{t('mt.stPending')}</Badge>
                        : <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400">{t('mt.stRejected')}</Badge>}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{fmtDate(p.created_at)}</td>
                    <td className="px-4 py-2.5 text-right">
                      {p.status === 'approved' && (
                        <Button size="sm" variant="outline" onClick={() => void doDownload(p.material_id, `${p.material_title}.pdf`)}>
                          <Download className="w-3.5 h-3.5 mr-1" /> {t('mt.download')}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )}
      </section>

      {/* diálogo de compra */}
      <Dialog open={!!buyFor} onOpenChange={(v) => !v && setBuyFor(null)}>
        <DialogContent className="max-w-md rounded-2xl" data-testid="material-buy-dialog">
          <DialogHeader><DialogTitle>{t('mt.buy')} — {buyFor?.title}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <p className="text-sm">{t('mt.price')}: <b>{buyFor ? fmtMoney(buyFor.price, buyFor.currency || 'MZN') : ''}</b></p>
            <div><Label>{t('mt.method')}</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="M-Pesa">M-Pesa</SelectItem>
                  <SelectItem value="e-Mola">e-Mola</SelectItem>
                  <SelectItem value="Transferência">{t('mt.transfer')}</SelectItem>
                  <SelectItem value="Outro">{t('mt.other')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('mt.reference')}</Label>
              <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={t('mt.referencePh')} className="mt-1" dir="ltr" /></div>
            <div><Label>{t('mt.proof')}</Label>
              <Input type="file" accept="image/*,application/pdf" onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                if (f.size > 4 * 1024 * 1024) return toast.error(t('mt.fileTooBig'))
                setProof(await fileToBase64(f))
              }} className="mt-1" />
              {proof && <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1"><Check className="w-3 h-3" /> {t('mt.proofOk')}</p>}
            </div>
            <p className="text-xs text-muted-foreground">{t('mt.buyHint')}</p>
            <Button className="w-full rounded-full" onClick={() => void submitPurchase()} disabled={busy} data-testid="material-buy-submit">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Wallet className="w-4 h-4 mr-1.5" />} {t('mt.sendPurchase')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Formador: submeter/gerir materiais ──────────────────────
interface MatForm { title: string; description: string; material_type: MaterialType; price: number; cover: string | null; file: string | null; file_name: string | null; status: string }

export function InstructorMaterials() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [rows, setRows] = useState<(Material & { purchases_pending?: number; purchases_approved?: number; revenue?: number })[] | null>(null)
  const [dlg, setDlg] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState<MatForm>({ title: '', description: '', material_type: 'book', price: 0, cover: null, file: null, file_name: null, status: 'pending' })
  const verified = Boolean((profile as (Profile & { verified?: boolean }) | null)?.verified)

  const load = useCallback(() => {
    api.view<Material[]>('my_materials').then((r) => setRows((r.data || []) as (Material & { purchases_pending?: number })[])).catch(() => setRows([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!rows) return <Loading />
  const totalRev = rows.reduce((s, m) => s + Number(m.revenue || 0), 0)
  const totalSales = rows.reduce((s, m) => s + Number(m.purchases_approved || 0), 0)

  const openNew = () => { setEditId(null); setForm({ title: '', description: '', material_type: 'book', price: 0, cover: null, file: null, file_name: null, status: 'pending' }); setDlg(true) }
  const openEdit = (m: Material) => {
    setEditId(m.id)
    setForm({ title: m.title, description: m.description || '', material_type: m.material_type, price: Number(m.price), cover: m.cover_base64 || null, file: null, file_name: m.file_name || null, status: m.status })
    setDlg(true)
  }

  const save = async () => {
    if (!form.title.trim()) return toast.error(t('mt.needTitle'))
    setBusy(true)
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(), description: form.description.trim() || null,
        material_type: form.material_type, price: verified ? Math.max(0, Number(form.price) || 0) : 0,
        currency: 'MZN', cover_base64: form.cover, status: editId ? form.status : 'pending',
      }
      if (form.file) { payload.file_base64 = form.file; payload.file_name = form.file_name }
      if (editId) {
        await api.data({ op: 'update', table: 'materials', filters: [{ op: 'eq', col: 'id', val: editId }], payload })
      } else {
        await api.data({ op: 'insert', table: 'materials', payload })
      }
      toast.success(t('mt.saved'))
      setDlg(false); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const del = async (m: Material) => {
    if (!(await askConfirm({ message: t('mt.confirmDelete').replace('{name}', m.title) }))) return
    try { await api.data({ op: 'delete', table: 'materials', filters: [{ op: 'eq', col: 'id', val: m.id }] }); toast.success(t('c.deleted')); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="carsai-page-in max-w-6xl mx-auto space-y-6" data-testid="instructor-materials">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow">Carsai LMS · Vitrine</p>
          <h1 className="carsai-h2 mt-2">{t('mt.mine')}</h1>
          <p className="text-sm text-muted-foreground mt-1.5">{t('mt.mineSubtitle')}</p>
        </div>
        <Button onClick={openNew} className="rounded-full" data-testid="material-new"><Plus className="w-4 h-4 mr-1.5" /> {t('mt.submit')}</Button>
      </div>

      {!verified && (
        <div className="carsai-surface border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10 p-4">
          <p className="text-sm text-[color:var(--gold)]">{t('mt.unverifiedNote')}</p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="carsai-surface p-4 flex items-center gap-3"><span className="seal-outline w-10 h-10 shrink-0"><Package className="w-5 h-5" /></span><div><p className="stat-num text-xl">{rows.length}</p><p className="text-xs text-muted-foreground">{t('mt.count')}</p></div></div>
        <div className="carsai-surface p-4 flex items-center gap-3"><span className="seal-outline w-10 h-10 shrink-0"><Users className="w-5 h-5" /></span><div><p className="stat-num text-xl">{totalSales}</p><p className="text-xs text-muted-foreground">{t('mt.sales')}</p></div></div>
        <div className="carsai-surface p-4 flex items-center gap-3"><span className="seal-outline w-10 h-10 shrink-0"><Wallet className="w-5 h-5" /></span><div><p className="stat-num text-xl">{fmtMoney(totalRev)}</p><p className="text-xs text-muted-foreground">{t('mt.revenue')}</p></div></div>
      </div>

      {rows.length === 0 ? <Empty icon={Package} title={t('mt.emptyMine')} /> : (
        <div className="carsai-panel overflow-x-auto"><div className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-40">{t('mt.fTitle')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.type')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.price')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.sales')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
            </tr></thead>
            <tbody>
              {rows.map((m) => {
                const Icon = MATERIAL_TYPE_ICONS[m.material_type] || FileText
                const st = MATERIAL_STATUS_BADGE[m.status]
                return (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium">{m.title}{m.file_name && <span className="block text-[11px] text-muted-foreground">{m.file_name}</span>}</td>
                    <td className="px-4 py-2.5"><Icon className="w-4 h-4 inline mr-1" />{t(`mt.type_${m.material_type}`)}</td>
                    <td className="px-4 py-2.5">{m.price > 0 ? fmtMoney(m.price, m.currency) : t('mt.free')}</td>
                    <td className="px-4 py-2.5">{st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : m.status}
                      {m.review_note && <span className="block text-[11px] text-muted-foreground">{m.review_note}</span>}</td>
                    <td className="px-4 py-2.5">{m.purchases_approved || 0} · <span className="text-emerald-600">{fmtMoney(m.revenue || 0)}</span>{m.purchases_pending ? <span className="block text-[11px] text-amber-500">{m.purchases_pending} {t('mt.pendingShort')}</span> : null}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-1">
                        <Button size="icon" variant="ghost" className="w-8 h-8" onClick={() => openEdit(m)} aria-label="edit"><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="w-8 h-8 text-rose-500" onClick={() => void del(m)} aria-label="delete"><X className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div></div>
      )}

      {/* diálogo submeter/editar */}
      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl" data-testid="material-dialog">
          <DialogHeader><DialogTitle>{editId ? t('mt.editTitle') : t('mt.formTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>{t('mt.fTitle')} *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1" data-testid="material-title" /></div>
            <div><Label>{t('mt.fDesc')}</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" /></div>
            <div className="grid grid-cols-2 gap-2.5">
              <div><Label>{t('mt.fType')}</Label>
                <Select value={form.material_type} onValueChange={(v) => setForm({ ...form, material_type: v as MaterialType })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="book">{t('mt.typeBook')}</SelectItem>
                    <SelectItem value="manual">{t('mt.typeManual')}</SelectItem>
                    <SelectItem value="slides">{t('mt.typeSlides')}</SelectItem>
                    <SelectItem value="exercises">{t('mt.typeExercises')}</SelectItem>
                    <SelectItem value="other">{t('mt.typeOther')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>{t('mt.fPrice')} (MT)</Label>
                <Input type="number" min={0} value={String(form.price)} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="mt-1" dir="ltr" disabled={!verified} />
                {!verified && <p className="text-[11px] text-muted-foreground mt-1">{t('mt.freeOnlyUnverified')}</p>}
              </div>
            </div>
            <div><Label>{t('mt.fCover')}</Label>
              <Input type="file" accept="image/*" onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                if (f.size > 2 * 1024 * 1024) return toast.error(t('mt.fileTooBig'))
                setForm({ ...form, cover: await fileToBase64(f) })
              }} className="mt-1" /></div>
            <div><Label>{t('mt.fFile')}</Label>
              <Input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.epub" onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                if (f.size > MAX_FILE_MB * 1024 * 1024) return toast.error(t('mt.fileTooBig'))
                const b64 = await rawFileToBase64(f)
                setForm({ ...form, file: b64, file_name: f.name })
              }} className="mt-1" />
              {form.file && <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1"><Check className="w-3 h-3" /> {form.file_name}</p>}
              {!form.file && form.file_name && <p className="text-[11px] text-muted-foreground mt-1"><Eye className="w-3 h-3 inline mr-1" />{form.file_name}</p>}
              <p className="text-[11px] text-muted-foreground mt-1">{t('mt.fileHint').replace('{mb}', String(MAX_FILE_MB))}</p>
            </div>
            <Button className="w-full rounded-full" onClick={() => void save()} disabled={busy} data-testid="material-save">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Check className="w-4 h-4 mr-1.5" />} {t('mt.publish')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Admin: aprovar materiais e compras ──────────────────────
export function MaterialsAdmin() {
  const { t } = useI18n()
  const [data, setData] = useState<{ materials: Material[]; purchases: MaterialPurchase[] } | null>(null)
  const [tab, setTab] = useState<'materials' | 'purchases'>('materials')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.view<{ materials: Material[]; purchases: MaterialPurchase[] }>('materials_admin').then((r) => setData(r.data)).catch(() => setData({ materials: [], purchases: [] }))
  }, [])
  useEffect(() => { load() }, [load])

  if (!data) return <Loading />
  const pendingMats = data.materials.filter((m) => m.status === 'pending').length
  const pendingBuys = data.purchases.filter((p) => p.status === 'pending').length

  const reviewMat = async (m: Material, status: 'published' | 'rejected', note = '') => {
    setBusyId(m.id)
    try {
      await api.data({ op: 'update', table: 'materials', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { status, review_note: note || null, reviewed_at: new Date().toISOString() } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  const reviewBuy = async (p: MaterialPurchase, status: 'approved' | 'rejected') => {
    setBusyId(p.id)
    try {
      await api.data({ op: 'update', table: 'material_purchases', filters: [{ op: 'eq', col: 'id', val: p.id }], payload: { status, reviewed_at: new Date().toISOString() } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  const viewDoc = async (kind: 'material' | 'kyc', id: string, name: string) => {
    try {
      const r = await api.file(kind, id)
      const clean = r.file_base64.includes(',') ? r.file_base64.slice(r.file_base64.indexOf(',') + 1) : r.file_base64
      const url = `data:application/octet-stream;base64,${clean}`
      const a = document.createElement('a')
      a.href = url; a.download = r.file_name || name
      document.body.appendChild(a); a.click(); a.remove()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="carsai-page-in max-w-6xl mx-auto space-y-6" data-testid="admin-materials">
      <div className="max-w-2xl">
        <p className="eyebrow">Carsai LMS · Moderação</p>
        <h1 className="carsai-h2 mt-2">{t('mt.adminTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1.5">{t('mt.adminSubtitle')}</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <Button variant={tab === 'materials' ? 'default' : 'outline'} size="sm" className="rounded-full" onClick={() => setTab('materials')}>
          <Package className="w-4 h-4 mr-1.5" /> {t('mt.materials')} {pendingMats > 0 && <Badge className="ml-1.5 bg-[color:var(--gold)]/15 text-[color:var(--gold)] border-0 rounded-full">{pendingMats}</Badge>}
        </Button>
        <Button variant={tab === 'purchases' ? 'default' : 'outline'} size="sm" className="rounded-full" onClick={() => setTab('purchases')}>
          <Wallet className="w-4 h-4 mr-1.5" /> {t('mt.purchases')} {pendingBuys > 0 && <Badge className="ml-1.5 bg-[color:var(--gold)]/15 text-[color:var(--gold)] border-0 rounded-full">{pendingBuys}</Badge>}
        </Button>
      </div>

      {tab === 'materials' && (
        data.materials.length === 0 ? <Empty icon={Package} title={t('mt.noMaterials')} /> : (
          <div className="carsai-panel overflow-x-auto"><div className="p-0">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-secondary/30 text-left">
                <th className="px-4 py-2.5 font-medium min-w-40">{t('mt.fTitle')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.seller')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.price')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
              </tr></thead>
              <tbody>
                {data.materials.map((m) => {
                  const st = MATERIAL_STATUS_BADGE[m.status]
                  return (
                    <tr key={m.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5 font-medium">{m.title}</td>
                      <td className="px-4 py-2.5">{m.seller_name} <VerifiedBadge verified={m.seller_verified} /></td>
                      <td className="px-4 py-2.5">{m.price > 0 ? fmtMoney(m.price, m.currency) : t('mt.free')}</td>
                      <td className="px-4 py-2.5">{st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : m.status}</td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex flex-wrap gap-1 justify-end">
                          {m.file_name && <Button size="sm" variant="ghost" className="h-8" onClick={() => void viewDoc('material', m.id, m.title)}><Eye className="w-3.5 h-3.5" /></Button>}
                          {m.status !== 'published' && <Button size="sm" variant="outline" className="h-8 text-emerald-600" disabled={busyId === m.id} onClick={() => void reviewMat(m, 'published')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>}
                          {m.status !== 'rejected' && m.status !== 'draft' && <Button size="sm" variant="outline" className="h-8 text-rose-500" disabled={busyId === m.id} onClick={async () => { const note = await askPrompt({ message: t('mt.rejectNotePh') }); if (note === null) return; void reviewMat(m, 'rejected', note) }}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div></div>
        )
      )}

      {tab === 'purchases' && (
        data.purchases.length === 0 ? <Empty icon={Wallet} title={t('mt.noPurchases')} /> : (
          <div className="carsai-panel overflow-x-auto"><div className="p-0">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-secondary/30 text-left">
                <th className="px-4 py-2.5 font-medium min-w-32">{t('mt.material')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.buyer')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.price')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.method')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
              </tr></thead>
              <tbody>
                {data.purchases.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium">{p.material_title}</td>
                    <td className="px-4 py-2.5">{p.buyer_name}<span className="block text-[11px] text-muted-foreground">{p.buyer_email}</span></td>
                    <td className="px-4 py-2.5">{fmtMoney(p.amount, p.currency)}</td>
                    <td className="px-4 py-2.5">{p.method}{p.reference && <span className="block text-[11px] text-muted-foreground">{p.reference}</span>}</td>
                    <td className="px-4 py-2.5">
                      {p.status === 'approved' ? <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t('mt.stApproved')}</Badge>
                        : p.status === 'pending' ? <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400">{t('mt.stPending')}</Badge>
                        : <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400">{t('mt.stRejected')}</Badge>}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-1">
                        {p.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-emerald-600" disabled={busyId === p.id} onClick={() => void reviewBuy(p, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                            <Button size="sm" variant="outline" className="h-8 text-rose-500" disabled={busyId === p.id} onClick={() => void reviewBuy(p, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div></div>
        )
      )}
    </div>
  )
}
