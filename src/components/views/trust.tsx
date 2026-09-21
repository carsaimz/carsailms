// Carsai LMS — v2.31: Verificação KYC · Instituições · Comissões
//  · InstructorVerification (/instructor/verification): submeter BI/certificado/diploma
//  · VerificationsAdmin (/admin/verifications): rever submissões → profiles.verified
//  · InstructorInstitution (/instructor/institution): criar/entrar/gerir instituição
//  · InstitutionsAdmin (/admin/institutions): verificar/suspender instituições
//  · CommissionsAdmin (/admin/commissions): ledger de repartição de receitas
// v2.32: WithdrawalsAdmin (/admin/withdrawals): aprovar/processar saques dos formadores
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  BadgeCheck, Building2, Check, Download, Eye, Landmark, Loader2, Percent, Plus,
  ShieldAlert, Wallet, X, LogOut, UserPlus, Banknote, Clock, CheckCircle2,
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
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fileToBase64 } from '@/lib/client'
import { B64Image, Empty, Loading, VerifiedBadge } from '@/components/lms/shared'
import { downloadBase64 } from '@/components/views/materials'
import type { KycSubmission, Institution, InstitutionMember, EarningEntry, Profile, Withdrawal } from '@/lib/types'

const KYC_STATUS: Record<string, { cls: string; key: string }> = {
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'ky.stPending' },
  approved: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'ky.stApproved' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'ky.stRejected' },
}

// ─── Formador: verificação (KYC) ─────────────────────────────
export function InstructorVerification() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [subs, setSubs] = useState<KycSubmission[] | null>(null)
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  const [docType, setDocType] = useState('certificado')
  const [instName, setInstName] = useState('')
  const [note, setNote] = useState('')
  const [doc, setDoc] = useState<string | null>(null)
  const [docName, setDocName] = useState<string | null>(null)
  const verified = Boolean((profile as (Profile & { verified?: boolean }) | null)?.verified)

  const load = useCallback(() => {
    api.view<KycSubmission[]>('my_kyc').then((r) => setSubs(r.data || [])).catch(() => setSubs([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!subs) return <Loading />

  const submit = async () => {
    if (!doc) return toast.error(t('ky.needDoc'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'kyc_submissions',
        payload: { doc_type: docType, institution_name: instName.trim() || null, note: note.trim() || null, doc_base64: doc, doc_name: docName, status: 'pending' },
      })
      toast.success(t('ky.sent'))
      setDlg(false); setDoc(null); setDocName(null); setNote('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="instructor-verification">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><BadgeCheck className="w-6 h-6 text-sky-500" /> {t('ky.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('ky.subtitle')}</p>
      </div>

      {/* estado actual */}
      <Card className={`py-0 ${verified ? 'border-sky-500/30 bg-sky-500/5' : 'border-amber-500/30 bg-amber-500/5'}`}>
        <CardContent className="p-5 flex flex-wrap items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-background border">
            {verified ? <BadgeCheck className="w-7 h-7 text-sky-500" /> : <ShieldAlert className="w-7 h-7 text-amber-500" />}
          </div>
          <div className="flex-1 min-w-48">
            <p className="font-semibold">{verified ? t('ky.verifiedTitle') : t('ky.unverifiedTitle')}</p>
            <p className="text-sm text-muted-foreground">{verified ? t('ky.verifiedDesc') : t('ky.unverifiedDesc')}</p>
          </div>
          {!verified && <Button onClick={() => setDlg(true)} data-testid="kyc-submit"><BadgeCheck className="w-4 h-4 mr-1.5" /> {t('ky.submit')}</Button>}
        </CardContent>
      </Card>

      {/* limitações */}
      <Card className="py-0"><CardContent className="p-5">
        <h3 className="font-semibold mb-2">{t('ky.limitations')}</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li>· {t('ky.limit1')}</li>
          <li>· {t('ky.limit2')}</li>
          <li>· {t('ky.limit3')}</li>
        </ul>
      </CardContent></Card>

      {/* histórico */}
      <section>
        <h3 className="font-semibold mb-3">{t('ky.history')}</h3>
        {subs.length === 0 ? <Empty icon={BadgeCheck} title={t('ky.noSubmissions')} /> : (
          <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-secondary/30 text-left">
                <th className="px-4 py-2.5 font-medium">{t('ky.docType')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
                <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
                <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
              </tr></thead>
              <tbody>
                {subs.map((s) => {
                  const st = KYC_STATUS[s.status]
                  return (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="px-4 py-2.5 font-medium">{t(`ky.doc_${s.doc_type}`)}{s.doc_name && <span className="block text-[11px] text-muted-foreground">{s.doc_name}</span>}</td>
                      <td className="px-4 py-2.5">
                        {st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : s.status}
                        {s.review_note && <span className="block text-[11px] text-muted-foreground">{s.review_note}</span>}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">{fmtDate(s.created_at)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <Button size="sm" variant="ghost" className="h-8" onClick={async () => {
                          try { const r = await api.file('kyc', s.id); downloadBase64(r.file_base64, r.file_name) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
                        }}><Download className="w-3.5 h-3.5" /></Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </CardContent></Card>
        )}
      </section>

      {/* diálogo de submissão */}
      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-md" data-testid="kyc-dialog">
          <DialogHeader><DialogTitle>{t('ky.formTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>{t('ky.docType')} *</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bi">{t('ky.doc_bi')}</SelectItem>
                  <SelectItem value="certificado">{t('ky.doc_certificado')}</SelectItem>
                  <SelectItem value="licenciatura">{t('ky.doc_licenciatura')}</SelectItem>
                  <SelectItem value="mestrado">{t('ky.doc_mestrado')}</SelectItem>
                  <SelectItem value="doutoramento">{t('ky.doc_doutoramento')}</SelectItem>
                  <SelectItem value="profissional">{t('ky.doc_profissional')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{t('ky.instName')}</Label>
              <Input value={instName} onChange={(e) => setInstName(e.target.value)} placeholder={t('ky.instNamePh')} className="mt-1" /></div>
            <div><Label>{t('ky.fFile')} *</Label>
              <Input type="file" accept="image/*,application/pdf" onChange={async (e) => {
                const f = e.target.files?.[0]
                if (!f) return
                if (f.size > 4 * 1024 * 1024) return toast.error(t('mt.fileTooBig'))
                const b64 = await fileToBase64(f)
                setDoc(b64); setDocName(f.name)
              }} className="mt-1" />
              {doc && <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1"><Check className="w-3 h-3" /> {docName}</p>}
              <p className="text-[11px] text-muted-foreground mt-1">{t('ky.fileHint')}</p>
            </div>
            <div><Label>{t('ky.note')}</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1" placeholder={t('ky.notePh')} /></div>
            <Button className="w-full" onClick={() => void submit()} disabled={busy} data-testid="kyc-submit-send">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <BadgeCheck className="w-4 h-4 mr-1.5" />} {t('ky.send')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Admin: fila de verificação ──────────────────────────────
export function VerificationsAdmin() {
  const { t } = useI18n()
  const [subs, setSubs] = useState<KycSubmission[] | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.view<KycSubmission[]>('kyc_admin').then((r) => setSubs(r.data || [])).catch(() => setSubs([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!subs) return <Loading />
  const pending = subs.filter((s) => s.status === 'pending')

  const review = async (s: KycSubmission, status: 'approved' | 'rejected') => {
    setBusyId(s.id)
    try {
      const review_note = status === 'rejected' ? (prompt(t('ky.rejectNotePh')) || '') : ''
      await api.data({ op: 'update', table: 'kyc_submissions', filters: [{ op: 'eq', col: 'id', val: s.id }], payload: { status, review_note: review_note || null } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-verifications">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><BadgeCheck className="w-6 h-6 text-sky-500" /> {t('ky.adminTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('ky.adminSubtitle')}</p>
      </div>

      {subs.length === 0 ? <Empty icon={BadgeCheck} title={t('ky.noSubmissions')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-36">{t('ky.submittedBy')}</th>
              <th className="px-4 py-2.5 font-medium">{t('ky.docType')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.date')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
            </tr></thead>
            <tbody>
              {subs.map((s) => {
                const st = KYC_STATUS[s.status]
                return (
                  <tr key={s.id} className={`border-b last:border-0 ${s.status === 'pending' ? 'bg-amber-500/5' : ''}`}>
                    <td className="px-4 py-2.5 font-medium">{s.full_name}<span className="block text-[11px] text-muted-foreground">{s.user_email}</span></td>
                    <td className="px-4 py-2.5">{t(`ky.doc_${s.doc_type}`)}{s.institution_name && <span className="block text-[11px] text-muted-foreground">{s.institution_name}</span>}</td>
                    <td className="px-4 py-2.5">{st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : s.status}
                      {s.review_note && <span className="block text-[11px] text-muted-foreground">{s.review_note}</span>}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{fmtDate(s.created_at)}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="ghost" className="h-8" onClick={async () => {
                          try { const r = await api.file('kyc', s.id); downloadBase64(r.file_base64, r.file_name) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
                        }}><Eye className="w-3.5 h-3.5" /></Button>
                        {s.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-emerald-600" disabled={busyId === s.id} onClick={() => void review(s, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                            <Button size="sm" variant="outline" className="h-8 text-rose-500" disabled={busyId === s.id} onClick={() => void review(s, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent></Card>
      )}
      {pending.length === 0 && subs.length > 0 && <p className="text-xs text-muted-foreground text-center">{t('ky.allReviewed')}</p>}
    </div>
  )
}

// ─── Formador: instituição ───────────────────────────────────
export function InstructorInstitution() {
  const { t } = useI18n()
  const [data, setData] = useState<{
    institution: Institution & { members_count?: number }
    me: InstitutionMember
    isOwner: boolean
    members: InstitutionMember[]
    requests: InstitutionMember[]
  } | null>(null)
  const [pubs, setPubs] = useState<Institution[] | null>(null)
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', website: '', contact_email: '' })

  const load = useCallback(() => {
    api.view<typeof data>('my_institution').then((r) => setData(r.data || null)).catch(() => setData(null))
    api.view<Institution[]>('institutions_public').then((r) => setPubs(r.data || [])).catch(() => setPubs([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!pubs) return <Loading />

  const create = async () => {
    if (!form.name.trim()) return toast.error(t('ins.needName'))
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'institutions', payload: { ...form, verified: false, status: 'active' } })
      // tornar-se membro activo (dono)
      toast.success(t('ins.created'))
      setDlg(false)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const join = async (inst: Institution) => {
    try {
      await api.data({ op: 'insert', table: 'institution_members', payload: { institution_id: inst.id, member_role: 'instructor' } })
      toast.success(t('ins.requestSent'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const reviewRequest = async (m: InstitutionMember, status: 'active' | 'rejected') => {
    try {
      await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { status, joined_at: status === 'active' ? new Date().toISOString() : null } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const removeMember = async (m: InstitutionMember) => {
    if (!confirm(t('ins.confirmRemove').replace('{name}', m.user_name || ''))) return
    try {
      await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { status: 'left' } })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const leave = async (m: InstitutionMember) => {
    if (!confirm(t('ins.confirmLeave'))) return
    try {
      await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { status: 'left' } })
      toast.success(t('ins.left'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // sem instituição → criar ou pedir entrada numa existente
  if (!data) {
    const joinable = pubs.filter((i) => !(i as Institution & { my_membership?: InstitutionMember | null }).my_membership)
    return (
      <div className="max-w-4xl mx-auto space-y-6" data-testid="instructor-institution">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Building2 className="w-6 h-6 text-violet-500" /> {t('ins.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('ins.subtitle')}</p>
        </div>

        <Card className="py-0 border-violet-500/30 bg-violet-500/5"><CardContent className="p-5 flex flex-wrap items-center gap-4">
          <Landmark className="w-8 h-8 text-violet-500" />
          <div className="flex-1 min-w-48">
            <p className="font-semibold">{t('ins.benefitsTitle')}</p>
            <p className="text-sm text-muted-foreground">{t('ins.benefitsDesc')}</p>
          </div>
          <Button onClick={() => { setForm({ name: '', description: '', website: '', contact_email: '' }); setDlg(true) }} data-testid="institution-create">
            <Plus className="w-4 h-4 mr-1.5" /> {t('ins.create')}
          </Button>
        </CardContent></Card>

        <section>
          <h3 className="font-semibold mb-3">{t('ins.joinList')}</h3>
          {joinable.length === 0 ? <Empty icon={Building2} title={t('ins.noneYet')} /> : (
            <div className="grid sm:grid-cols-2 gap-3">
              {joinable.map((i) => {
                const my = (i as Institution & { my_membership?: InstitutionMember | null }).my_membership
                return (
                  <Card key={i.id} className="py-0"><CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center shrink-0 overflow-hidden">
                      {i.logo_base64 ? <B64Image src={i.logo_base64} alt={i.name} className="w-full h-full object-cover" seed={i.id} /> : <Building2 className="w-5 h-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate flex items-center gap-1.5">{i.name} {i.verified && <BadgeCheck className="w-4 h-4 text-sky-500 shrink-0" />}</p>
                      <p className="text-[11px] text-muted-foreground">{t('ins.membersCount').replace('{n}', String(i.members_count || 0))}</p>
                    </div>
                    {my?.status === 'pending'
                      ? <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">{t('ins.pendingReq')}</Badge>
                      : <Button size="sm" variant="outline" onClick={() => void join(i)}><UserPlus className="w-3.5 h-3.5 mr-1" /> {t('ins.join')}</Button>}
                  </CardContent></Card>
                )
              })}
            </div>
          )}
        </section>

        <Dialog open={dlg} onOpenChange={setDlg}>
          <DialogContent className="max-w-md" data-testid="institution-dialog">
            <DialogHeader><DialogTitle>{t('ins.createTitle')}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>{t('ins.name')} *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" data-testid="institution-name" /></div>
              <div><Label>{t('ins.desc')}</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" /></div>
              <div><Label>{t('ins.website')}</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
              <div><Label>{t('ins.email')}</Label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="mt-1" dir="ltr" /></div>
              <p className="text-xs text-muted-foreground">{t('ins.createHint')}</p>
              <Button className="w-full" onClick={() => void create()} disabled={busy}>
                {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Building2 className="w-4 h-4 mr-1.5" />} {t('ins.create')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  const { institution, me, isOwner, members, requests } = data

  return (
    <div className="max-w-4xl mx-auto space-y-6" data-testid="instructor-institution">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            {institution.name}
            {institution.verified && <BadgeCheck className="w-5 h-5 text-sky-500" />}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {me.status === 'pending' ? t('ins.pendingReq') : me.member_role === 'owner' ? t('ins.owner') : t('ins.member')} · {t('ins.commissionNote')}
          </p>
        </div>
        {me.member_role !== 'owner' && (
          <Button variant="outline" size="sm" className="text-rose-500" onClick={() => void leave(me)}><LogOut className="w-4 h-4 mr-1.5" /> {t('ins.leave')}</Button>
        )}
      </div>

      {me.status === 'pending' && (
        <Card className="py-0 border-amber-500/30 bg-amber-500/5"><CardContent className="p-4">
          <p className="text-sm text-amber-700 dark:text-amber-400">{t('ins.waitingApproval')}</p>
        </CardContent></Card>
      )}

      {institution.description && (
        <Card className="py-0"><CardContent className="p-5">
          <p className="text-sm">{institution.description}</p>
          {institution.website && <p className="text-xs text-muted-foreground mt-2" dir="ltr">{institution.website}</p>}
        </CardContent></Card>
      )}

      {/* pedidos de entrada (dono) */}
      {isOwner && requests.length > 0 && (
        <Card className="py-0 border-amber-500/30"><CardContent className="p-5">
          <h3 className="font-semibold mb-3">{t('ins.requests')} ({requests.length})</h3>
          <div className="space-y-2">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-2 border rounded-lg p-2.5">
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-medium">{r.user_name} <VerifiedBadge verified={r.user_verified} /></p>
                  <p className="text-[11px] text-muted-foreground">{r.user_email}</p>
                </div>
                <Button size="sm" variant="outline" className="text-emerald-600" onClick={() => void reviewRequest(r, 'active')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                <Button size="sm" variant="outline" className="text-rose-500" onClick={() => void reviewRequest(r, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
              </div>
            ))}
          </div>
        </CardContent></Card>
      )}

      {/* membros */}
      <Card className="py-0"><CardContent className="p-5">
        <h3 className="font-semibold mb-3">{t('ins.members')} ({members.length})</h3>
        <div className="space-y-2">
          {members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-2 border rounded-lg p-2.5">
              <div className="flex-1 min-w-40">
                <p className="text-sm font-medium flex items-center gap-1.5">
                  {m.user_name} {m.user_verified && <BadgeCheck className="w-3.5 h-3.5 text-sky-500" />}
                  {m.member_role === 'owner' && <Badge variant="secondary" className="text-[10px]">{t('ins.owner')}</Badge>}
                </p>
                <p className="text-[11px] text-muted-foreground">{m.user_email}</p>
              </div>
              {isOwner && m.member_role !== 'owner' && (
                <Button size="icon" variant="ghost" className="w-8 h-8 text-rose-500" onClick={() => void removeMember(m)}><X className="w-3.5 h-3.5" /></Button>
              )}
            </div>
          ))}
        </div>
      </CardContent></Card>
    </div>
  )
}

// ─── Admin: instituições ─────────────────────────────────────
export function InstitutionsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Institution[] | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.view<Institution[]>('institutions_public').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!rows) return <Loading />
  const all = rows as (Institution & { my_membership?: InstitutionMember | null })[]

  const setVerified = async (i: Institution, verified: boolean) => {
    setBusyId(i.id)
    try {
      await api.data({ op: 'update', table: 'institutions', filters: [{ op: 'eq', col: 'id', val: i.id }], payload: { verified } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }
  const setStatus = async (i: Institution, status: 'active' | 'suspended') => {
    setBusyId(i.id)
    try {
      await api.data({ op: 'update', table: 'institutions', filters: [{ op: 'eq', col: 'id', val: i.id }], payload: { status } })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="admin-institutions">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Building2 className="w-6 h-6 text-violet-500" /> {t('ins.adminTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('ins.adminSubtitle')}</p>
      </div>

      {all.length === 0 ? <Empty icon={Building2} title={t('ins.noneYet')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-40">{t('ins.name')}</th>
              <th className="px-4 py-2.5 font-medium">{t('ins.members')}</th>
              <th className="px-4 py-2.5 font-medium">{t('ins.verified')}</th>
              <th className="px-4 py-2.5 font-medium">{t('mt.status')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
            </tr></thead>
            <tbody>
              {all.map((i) => (
                <tr key={i.id} className="border-b last:border-0">
                  <td className="px-4 py-2.5 font-medium">{i.name}{i.website && <span className="block text-[11px] text-muted-foreground" dir="ltr">{i.website}</span>}</td>
                  <td className="px-4 py-2.5">{i.members_count || 0}</td>
                  <td className="px-4 py-2.5">{i.verified
                    ? <Badge className="bg-sky-500/10 text-sky-600 dark:text-sky-400"><BadgeCheck className="w-3 h-3 mr-1" />{t('ins.verified')}</Badge>
                    : <Badge variant="secondary">{t('ins.unverified')}</Badge>}</td>
                  <td className="px-4 py-2.5">{i.status === 'active'
                    ? <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t('ins.active')}</Badge>
                    : <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400">{t('ins.suspended')}</Badge>}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="sm" variant="outline" className="h-8" disabled={busyId === i.id} onClick={() => void setVerified(i, !i.verified)}>
                        {i.verified ? <><X className="w-3.5 h-3.5 mr-1 text-rose-500" />{t('ins.unverify')}</> : <><BadgeCheck className="w-3.5 h-3.5 mr-1 text-sky-500" />{t('ins.verify')}</>}
                      </Button>
                      <Button size="sm" variant="outline" className="h-8" disabled={busyId === i.id} onClick={() => void setStatus(i, i.status === 'active' ? 'suspended' : 'active')}>
                        {i.status === 'active' ? t('ins.suspend') : t('ins.activate')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Admin: comissões (ledger) ───────────────────────────────
export function CommissionsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<EarningEntry[] | null>(null)

  useEffect(() => {
    api.view<EarningEntry[]>('earnings_full').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])

  if (!rows) return <Loading />
  const sum = (k: 'platform_amount' | 'institution_amount' | 'instructor_amount') => rows.reduce((s, r) => s + Number(r[k] || 0), 0)
  const hasInstitution = rows.some((r) => r.institution_id)

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="admin-commissions">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Percent className="w-6 h-6 text-emerald-500" /> {t('cm.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('cm.subtitle')}</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Landmark className="w-8 h-8 text-emerald-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('platform_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.platform')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Building2 className="w-8 h-8 text-violet-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('institution_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.institution')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Wallet className="w-8 h-8 text-amber-500" /><div><p className="text-lg font-bold">{fmtMoney(sum('instructor_amount'))}</p><p className="text-xs text-muted-foreground">{t('cm.instructor')}</p></div></CardContent></Card>
      </div>

      {rows.length === 0 ? <Empty icon={Percent} title={t('cm.noEntries')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-36">{t('cm.item')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.kind')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.instructor')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.gross')}</th>
              <th className="px-4 py-2.5 font-medium">{t('cm.split')}</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b last:border-0">
                  <td className="px-4 py-2.5 font-medium">{r.course_title || r.material_title || '—'}</td>
                  <td className="px-4 py-2.5">{r.kind === 'course' ? t('cm.kindCourse') : t('cm.kindMaterial')}</td>
                  <td className="px-4 py-2.5">{r.instructor_name}
                    {r.institution_name && <span className="block text-[11px] text-muted-foreground">{r.institution_name}</span>}
                    {r.verified_at_split ? <VerifiedBadge verified /> : <VerifiedBadge unverified />}
                  </td>
                  <td className="px-4 py-2.5">{fmtMoney(r.gross_amount, r.currency)}</td>
                  <td className="px-4 py-2.5 text-[11px] leading-relaxed">
                    <span className="text-emerald-600">{t('cm.platform')} {r.platform_pct}% · {fmtMoney(r.platform_amount, r.currency)}</span>
                    {Number(r.institution_pct) > 0 && <span className="block text-violet-500">{t('cm.institution')} {r.institution_pct}% · {fmtMoney(r.institution_amount, r.currency)}</span>}
                    <span className="block text-amber-600">{t('cm.instructor')} {r.instructor_pct}% · {fmtMoney(r.instructor_amount, r.currency)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
      {hasInstitution && <p className="text-xs text-muted-foreground">{t('cm.institutionNote')}</p>}
    </div>
  )
}

// ─── Admin: saques (v2.32) ───────────────────────────────────
// O formador pede o levantamento do LÍQUIDO; o administrador aprova,
// recusa (o valor volta ao saldo) ou marca como pago com referência.
const WD_ST: Record<string, { cls: string; key: string }> = {
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'wd.stPending' },
  approved: { cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-400', key: 'wd.stApproved' },
  paid: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'wd.stPaid' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'wd.stRejected' },
}

export function WithdrawalsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Withdrawal[] | null>(null)
  const [tab, setTab] = useState<'all' | 'pending' | 'approved' | 'paid' | 'rejected'>('pending')
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.view<Withdrawal[]>('withdrawals_admin').then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  useEffect(() => { load() }, [load])

  const review = async (w: Withdrawal, status: 'approved' | 'rejected' | 'paid') => {
    let admin_note: string | null = null
    let reference: string | null = null
    if (status === 'rejected') { admin_note = prompt(t('wd.rejectNotePh')) || null; if (admin_note === null && !confirm(t('wd.confirmNoNote'))) return }
    if (status === 'paid') { reference = prompt(t('wd.paidRefPh')) || null; if (reference === null && !confirm(t('wd.confirmNoNote'))) return }
    setBusyId(w.id)
    try {
      await api.data({
        op: 'update', table: 'withdrawals',
        filters: [{ op: 'eq', col: 'id', val: w.id }],
        payload: { status, admin_note, reference },
      })
      toast.success(t('wd.reviewed'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  if (!rows) return <Loading />
  const list = tab === 'all' ? rows : rows.filter((w) => w.status === tab)
  const pending = rows.filter((w) => w.status === 'pending')
  const pendingSum = pending.reduce((s, w) => s + Number(w.amount || 0), 0)
  const paidSum = rows.filter((w) => w.status === 'paid').reduce((s, w) => s + Number(w.amount || 0), 0)
  const TABS: { k: typeof tab; label: string; n: number }[] = [
    { k: 'pending', label: t('wd.stPending'), n: pending.length },
    { k: 'approved', label: t('wd.stApproved'), n: rows.filter((w) => w.status === 'approved').length },
    { k: 'paid', label: t('wd.stPaid'), n: rows.filter((w) => w.status === 'paid').length },
    { k: 'rejected', label: t('wd.stRejected'), n: rows.filter((w) => w.status === 'rejected').length },
    { k: 'all', label: t('wd.allTab'), n: rows.length },
  ]

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="admin-withdrawals">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Banknote className="w-6 h-6 text-emerald-500" /> {t('wd.adminTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('wd.adminSubtitle')}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Clock className="w-8 h-8 text-amber-500" /><div><p className="text-lg font-bold">{fmtMoney(pendingSum)}</p><p className="text-xs text-muted-foreground">{t('wd.pendingCount')} ({pending.length})</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><CheckCircle2 className="w-8 h-8 text-emerald-500" /><div><p className="text-lg font-bold">{fmtMoney(paidSum)}</p><p className="text-xs text-muted-foreground">{t('wd.totalPaid')}</p></div></CardContent></Card>
        <Card className="py-0"><CardContent className="p-4 flex items-center gap-3"><Banknote className="w-8 h-8 text-violet-500" /><div><p className="text-lg font-bold">{rows.length}</p><p className="text-xs text-muted-foreground">{t('wd.allTab')}</p></div></CardContent></Card>
      </div>

      {/* filtro por estado */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((x) => (
          <Button key={x.k} size="sm" variant={tab === x.k ? 'default' : 'outline'} className="h-8" onClick={() => setTab(x.k)}>
            {x.label} ({x.n})
          </Button>
        ))}
      </div>

      {list.length === 0 ? <Empty icon={Banknote} title={t('wd.noRequests')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/30 text-left">
              <th className="px-4 py-2.5 font-medium min-w-32">{t('c.date')}</th>
              <th className="px-4 py-2.5 font-medium min-w-36">{t('wd.user')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{t('c.amount')}</th>
              <th className="px-4 py-2.5 font-medium min-w-44">{t('wd.method')}</th>
              <th className="px-4 py-2.5 font-medium">{t('c.status')}</th>
              <th className="px-4 py-2.5 font-medium text-right">{t('mt.actions')}</th>
            </tr></thead>
            <tbody>
              {list.map((w) => {
                const st = WD_ST[w.status] || WD_ST.pending
                return (
                  <tr key={w.id} className="border-b last:border-0 align-top" data-testid="wd-admin-row">
                    <td className="px-4 py-2.5 text-xs">{fmtDate(w.created_at)}</td>
                    <td className="px-4 py-2.5"><p className="font-medium">{w.user_name}</p><p className="text-[11px] text-muted-foreground" dir="ltr">{w.user_email}</p></td>
                    <td className="px-4 py-2.5 text-right font-semibold">{fmtMoney(w.amount, w.currency)}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="secondary" className="mr-1.5 h-5 px-1.5 text-[10px]">{w.method_mode === 'auto' ? t('wd.modeAuto') : t('wd.modeManual')}</Badge>
                      <span className="text-xs">{w.method_details}</span>
                      {w.note && <span className="block text-[11px] text-muted-foreground mt-0.5 italic">“{w.note}”</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge variant="secondary" className={st.cls}>{t(st.key)}</Badge>
                      {w.reference && <span className="block text-[11px] text-muted-foreground mt-0.5" dir="ltr">ref: {w.reference}</span>}
                      {w.admin_note && <span className="block text-[11px] text-muted-foreground mt-0.5">{w.admin_note}</span>}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex flex-wrap gap-1 justify-end">
                        {w.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-emerald-600" disabled={busyId === w.id} onClick={() => void review(w, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                            <Button size="sm" variant="outline" className="h-8 text-rose-500" disabled={busyId === w.id} onClick={() => void review(w, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                        {w.status === 'approved' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 text-emerald-600" disabled={busyId === w.id} onClick={() => void review(w, 'paid')}><Banknote className="w-3.5 h-3.5 mr-1" />{t('wd.markPaid')}</Button>
                            <Button size="sm" variant="outline" className="h-8 text-rose-500" disabled={busyId === w.id} onClick={() => void review(w, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                        {w.status === 'paid' && <span className="text-[11px] text-muted-foreground">{fmtDate(w.paid_at || w.created_at)}</span>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent></Card>
      )}
      <p className="text-xs text-muted-foreground">{t('wd.adminNote')}</p>
    </div>
  )
}
