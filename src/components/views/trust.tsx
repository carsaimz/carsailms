// Carsai LMS — v3.2 «SELO & ARCO»: Verificação KYC · Instituições · Comissões
//  · InstructorVerification (/instructor/verification): submeter BI/certificado/diploma
//  · VerificationsAdmin (/admin/verifications): rever submissões → profiles.verified
//  · InstructorInstitution (/instructor/institution): criar/entrar/gerir instituição
//  · InstitutionsAdmin (/admin/institutions): verificar/suspender instituições
//  · CommissionsAdmin (/admin/commissions): ledger de repartição de receitas
// v2.32: WithdrawalsAdmin (/admin/withdrawals): aprovar/processar saques dos formadores
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import {
  BadgeCheck, Building2, Check, Download, Eye, FileText, GraduationCap, IdCard, Landmark, Loader2, Percent, Plus,
  ShieldAlert, Wallet, X, LogOut, UserPlus, Banknote, Clock, CheckCircle2, RotateCcw,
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
import { api, fmtMoney, fmtDate, fileToBase64 } from '@/lib/client'
import { B64Image, Empty, Loading, VerifiedBadge } from '@/components/lms/shared'
import { Reveal3D } from '@/components/motion'
import { downloadBase64 } from '@/components/views/materials'
import type { KycSubmission, Institution, InstitutionMember, EarningEntry, Profile, Withdrawal } from '@/lib/types'
import { askConfirm, askPrompt } from '@/components/lms/confirm'

const KYC_STATUS: Record<string, { cls: string; key: string }> = {
  pending: { cls: 'rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25', key: 'ky.stPending' },
  approved: { cls: 'rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25', key: 'ky.stApproved' },
  rejected: { cls: 'rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25', key: 'ky.stRejected' },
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

/** Tabela «ruled» — thead em cápsula editorial */
function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return <th className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground whitespace-nowrap ${right ? 'text-right' : 'text-left'}`}>{children}</th>
}

// ─── Formador: verificação (KYC COMPLETO — v2.34) ────────────
// Documento de identidade (BI/Passaporte/Carta de condução) frente + verso,
// certificado/diploma + instituição, CV e foto tipo passe, nacionalidade.
// Tudo é convertido em base64 e o admin revê inline, sem zip.
export const KYC_FILE_FIELDS = [
  { key: 'id_front', flag: 'has_id_front', labelKey: 'ky.idFront' },
  { key: 'id_back', flag: 'has_id_back', labelKey: 'ky.idBack' },
  { key: 'cert', flag: 'has_cert', labelKey: 'ky.docCert' },
  { key: 'cv', flag: 'has_cv', labelKey: 'ky.cv' },
  { key: 'photo', flag: 'has_photo', labelKey: 'ky.photo' },
  { key: 'doc', flag: 'has_doc', labelKey: 'ky.docLegacy' },
] as const

const ID_TYPES: { v: string; key: string }[] = [
  { v: 'bi', key: 'ky.idBi' },
  { v: 'passaporte', key: 'ky.idPassport' },
  { v: 'carta_conducao', key: 'ky.idDriving' },
  { v: 'outro', key: 'ky.idOther' },
]

/** Limite por ficheiro (base64 ~4 MB) */
const KYC_FILE_MAX = 4 * 1024 * 1024

async function kycPick(e: React.ChangeEvent<HTMLInputElement>): Promise<{ b64: string; name: string } | null> {
  const f = e.target.files?.[0]
  e.target.value = '' // permite voltar a escolher o mesmo ficheiro
  if (!f) return null
  if (f.size > KYC_FILE_MAX) throw new Error('FILE_TOO_BIG')
  return { b64: await fileToBase64(f), name: f.name }
}

export function InstructorVerification() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [subs, setSubs] = useState<KycSubmission[] | null>(null)
  const [dlg, setDlg] = useState(false)
  const [busy, setBusy] = useState(false)
  // identidade
  const [idType, setIdType] = useState('bi')
  const [idNumber, setIdNumber] = useState('')
  const [nationality, setNationality] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [profession, setProfession] = useState('')
  // ficheiros (base64)
  const [idFront, setIdFront] = useState<{ b64: string; name: string } | null>(null)
  const [idBack, setIdBack] = useState<{ b64: string; name: string } | null>(null)
  const [cert, setCert] = useState<{ b64: string; name: string } | null>(null)
  const [cv, setCv] = useState<{ b64: string; name: string } | null>(null)
  const [photo, setPhoto] = useState<{ b64: string; name: string } | null>(null)
  // resto
  const [docType, setDocType] = useState('certificado')
  const [instName, setInstName] = useState('')
  const [note, setNote] = useState('')
  const verified = Boolean((profile as (Profile & { verified?: boolean }) | null)?.verified)

  const load = useCallback(() => {
    api.view<KycSubmission[]>('my_kyc').then((r) => setSubs(r.data || [])).catch(() => setSubs([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!subs) return <Loading />

  const reset = () => {
    setIdType('bi'); setIdNumber(''); setNationality(''); setBirthDate(''); setProfession('')
    setIdFront(null); setIdBack(null); setCert(null); setCv(null); setPhoto(null)
    setDocType('certificado'); setInstName(''); setNote('')
  }

  const submit = async () => {
    if (!idFront) return toast.error(t('ky.needIdFront'))
    if (!photo) return toast.error(t('ky.needPhoto'))
    if (!idNumber.trim()) return toast.error(t('ky.needIdNumber'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'kyc_submissions',
        payload: {
          doc_type: docType, institution_name: instName.trim() || null, note: note.trim() || null,
          id_type: idType, id_number: idNumber.trim() || null,
          nationality: nationality.trim() || null, birth_date: birthDate || null, profession: profession.trim() || null,
          id_front_base64: idFront.b64, id_front_name: idFront.name,
          id_back_base64: idBack?.b64 || null, id_back_name: idBack?.name || null,
          cert_base64: cert?.b64 || null, cert_name: cert?.name || null,
          cv_base64: cv?.b64 || null, cv_name: cv?.name || null,
          photo_base64: photo.b64, photo_name: photo.name,
          status: 'pending',
        },
      })
      toast.success(t('ky.sent'))
      setDlg(false); reset()
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  /** linha de upload reutilizável do formulário */
  const FileRow = ({ label, hint, file, onPick, onClear, testid }: {
    label: string; hint?: string
    file: { b64: string; name: string } | null
    onPick: (f: { b64: string; name: string } | null) => void
    onClear: () => void
    testid: string
  }) => (
    <div>
      <Label>{label}</Label>
      <Input type="file" accept="image/*,application/pdf" className="mt-1"
        onChange={async (e) => { try { onPick(await kycPick(e)) } catch { toast.error(t('mt.fileTooBig')) } }} data-testid={testid} />
      {file
        ? <p className="text-[11px] text-emerald-600 mt-1 flex items-center gap-1.5"><Check className="w-3 h-3 shrink-0" /><span className="truncate">{file.name}</span>
            <button type="button" className="text-rose-500 ml-1 shrink-0" onClick={onClear} aria-label={t('c.delete')}><X className="w-3 h-3" /></button></p>
        : hint ? <p className="text-[11px] text-muted-foreground mt-1">{hint}</p> : null}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-verification">
      <AreaHead icon={BadgeCheck} title={t('ky.title')} sub={t('ky.subtitle')} />

      {/* estado actual */}
      <div className={`rounded-2xl border p-5 flex flex-wrap items-center gap-4 ${verified ? 'border-sky-500/30 bg-sky-500/5' : 'border-amber-500/30 bg-amber-500/5'}`}>
        {verified
          ? <span className="seal w-12 h-12 shrink-0"><BadgeCheck className="w-6 h-6" /></span>
          : <span className="seal-outline w-12 h-12 shrink-0"><ShieldAlert className="w-6 h-6" /></span>}
        <div className="flex-1 min-w-48">
          <p className="font-semibold">{verified ? t('ky.verifiedTitle') : t('ky.unverifiedTitle')}</p>
          <p className="text-sm text-muted-foreground">{verified ? t('ky.verifiedDesc') : t('ky.unverifiedDesc')}</p>
        </div>
        {!verified && <Button onClick={() => setDlg(true)} className="rounded-full" data-testid="kyc-submit"><BadgeCheck className="w-4 h-4 mr-1.5" /> {t('ky.submit')}</Button>}
      </div>

      {/* limitações */}
      <section className="carsai-surface rounded-2xl p-5">
        <h3 className="font-semibold mb-2">{t('ky.limitations')}</h3>
        <ul className="text-sm text-muted-foreground space-y-1.5">
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary/50 mt-[0.5rem] shrink-0" aria-hidden />{t('ky.limit1')}</li>
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary/50 mt-[0.5rem] shrink-0" aria-hidden />{t('ky.limit2')}</li>
          <li className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary/50 mt-[0.5rem] shrink-0" aria-hidden />{t('ky.limit3')}</li>
        </ul>
      </section>

      {/* histórico */}
      <section>
        <h3 className="font-semibold mb-3">{t('ky.history')}</h3>
        {subs.length === 0 ? <Empty icon={BadgeCheck} title={t('ky.noSubmissions')} /> : (
          <div className="carsai-surface overflow-x-auto rounded-2xl">
            <table className="w-full text-sm">
              <thead><tr className="border-b bg-secondary/40 text-left">
                <Th>{t('ky.identity')}</Th>
                <Th>{t('mt.status')}</Th>
                <Th>{t('ky.documents')}</Th>
                <Th>{t('mt.date')}</Th>
                <Th right>{t('mt.actions')}</Th>
              </tr></thead>
              <tbody>
                {subs.map((s) => {
                  const st = KYC_STATUS[s.status]
                  return (
                    <tr key={s.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-2.5 font-medium">
                        {t((ID_TYPES.find((x) => x.v === s.id_type) || ID_TYPES[0]).key)}
                        {s.id_number && <span className="block text-[11px] text-muted-foreground font-mono" dir="ltr">{s.id_number}</span>}
                        {s.nationality && <span className="block text-[11px] text-muted-foreground">{s.nationality}</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        {st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : s.status}
                        {s.review_note && <span className="block text-[11px] text-muted-foreground">{s.review_note}</span>}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {KYC_FILE_FIELDS.filter((f) => s[f.flag]).map((f) => (
                            <Badge key={f.key} variant="secondary" className="rounded-full text-[10px]">{t(f.labelKey)}</Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground tnum">{fmtDate(s.created_at)}</td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex flex-wrap gap-1 justify-end">
                          {KYC_FILE_FIELDS.filter((f) => s[f.flag]).map((f) => (
                            <Button key={f.key} size="sm" variant="ghost" className="h-8 text-[11px] px-2 rounded-full" title={t(f.labelKey)}
                              onClick={async () => {
                                try { const r = await api.file('kyc', s.id, f.key); downloadBase64(r.file_base64, r.file_name) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
                              }}><Download className="w-3.5 h-3.5" /></Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* diálogo de submissão — KYC completo */}
      <Dialog open={dlg} onOpenChange={setDlg}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl" data-testid="kyc-dialog">
          <DialogHeader><DialogTitle>{t('ky.formTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-5">
            {/* 1. identidade */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-primary"><IdCard className="w-4 h-4" /> {t('ky.secIdentity')}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{t('ky.idType')} *</Label>
                  <Select value={idType} onValueChange={setIdType}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ID_TYPES.map((x) => <SelectItem key={x.v} value={x.v}>{t(x.key)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>{t('ky.idNumber')} *</Label>
                  <Input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className="mt-1" dir="ltr" placeholder="000000000000B" data-testid="kyc-id-number" /></div>
                <div><Label>{t('ky.nationality')}</Label>
                  <Input value={nationality} onChange={(e) => setNationality(e.target.value)} className="mt-1" placeholder="Moçambicana" /></div>
                <div><Label>{t('ky.birthDate')}</Label>
                  <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className="mt-1" /></div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <FileRow label={`${t('ky.idFront')} *`} file={idFront} onPick={setIdFront} onClear={() => setIdFront(null)} testid="kyc-id-front" hint={t('ky.fileHint')} />
                <FileRow label={t('ky.idBack')} file={idBack} onPick={setIdBack} onClear={() => setIdBack(null)} testid="kyc-id-back" />
              </div>
            </section>

            <hr />

            {/* 2. foto tipo passe */}
            <section>
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-[color:var(--gold)] mb-3"><IdCard className="w-4 h-4" /> {t('ky.secPhoto')}</h3>
              <FileRow label={`${t('ky.photo')} *`} file={photo} onPick={setPhoto} onClear={() => setPhoto(null)} testid="kyc-photo" hint={t('ky.photoHint')} />
            </section>

            <hr />

            {/* 3. habilitações */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-[color:var(--forest)]"><GraduationCap className="w-4 h-4" /> {t('ky.secAcademic')}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{t('ky.highestQual')}</Label>
                  <Select value={docType} onValueChange={setDocType}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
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
              </div>
              <FileRow label={t('ky.docCert')} file={cert} onPick={setCert} onClear={() => setCert(null)} testid="kyc-cert" />
            </section>

            <hr />

            {/* 4. currículo */}
            <section>
              <h3 className="text-sm font-bold flex items-center gap-1.5 text-primary mb-3"><FileText className="w-4 h-4" /> {t('ky.secCv')}</h3>
              <FileRow label={t('ky.cv')} file={cv} onPick={setCv} onClear={() => setCv(null)} testid="kyc-cv" hint={t('ky.cvHint')} />
            </section>

            <div><Label>{t('ky.note')}</Label>
              <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="mt-1" placeholder={t('ky.notePh')} /></div>

            <p className="text-[11px] text-muted-foreground">{t('ky.privacyNote')}</p>
            <Button className="w-full rounded-full" onClick={() => void submit()} disabled={busy} data-testid="kyc-submit-send">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <BadgeCheck className="w-4 h-4 mr-1.5" />} {t('ky.send')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Admin: fila de verificação (revisão com TODOS os documentos inline) ──
type KycField = 'doc' | 'id_front' | 'id_back' | 'cert' | 'cv' | 'photo'

/** Visualizador inline de um documento KYC (imagem ou PDF) — sem descarregamento forçado. */
function KycDocViewer({ id, field, labelKey }: { id: string; field: KycField; labelKey: string }) {
  const { t } = useI18n()
  const [data, setData] = useState<{ b64: string; name: string } | null>(null)
  const [err, setErr] = useState('')
  const open = async () => {
    setErr(''); setData(null)
    try {
      const r = await api.file('kyc', id, field)
      setData({ b64: r.file_base64, name: r.file_name || 'documento' })
    } catch (e) { setErr(e instanceof Error ? e.message : t('c.error')) }
  }
  // carga no efeito — setState só após await (sem renderizações em cascata)
  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await api.file('kyc', id, field)
        if (!alive) return
        setData({ b64: r.file_base64, name: r.file_name || 'documento' })
      } catch (e) {
        if (!alive) return
        setData(null)
        setErr(e instanceof Error ? e.message : t('c.error'))
      }
    })()
    return () => { alive = false }
  }, [id, field])

  const isPdf = (data?.name || '').toLowerCase().endsWith('.pdf') || (data?.b64 || '').startsWith('data:application/pdf')
  const src = data?.b64?.startsWith('data:') ? data.b64 : data ? `data:application/octet-stream;base64,${data.b64}` : ''

  return (
    <div className="rounded-2xl border overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 bg-secondary/40">
        <span className="carsai-label">{t(labelKey)}</span>
        <div className="flex gap-1 flex-wrap">
          <Button size="sm" variant="ghost" className="h-7 px-2 rounded-full" onClick={() => void open()} title={t('c.loading')}><RotateCcw className="w-3 h-3" /></Button>
          {data && <Button size="sm" variant="ghost" className="h-7 px-2 rounded-full" onClick={() => downloadBase64(data.b64, data.name)} title={t('mt.download')}><Download className="w-3 h-3" /></Button>}
        </div>
      </div>
      <div className="p-2 bg-muted/30 flex items-center justify-center min-h-40 max-h-96">
        {err ? <p className="text-xs text-rose-600 px-2 py-4">{err}</p>
          : !data ? <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          : isPdf ? (
            <iframe src={src} title={t(labelKey)} className="w-full h-80 rounded-xl bg-white" data-testid={`kyc-view-${field}`} />
          ) : (
            <img src={src} alt={t(labelKey)} className="max-h-80 max-w-full w-auto rounded-xl object-contain" data-testid={`kyc-view-${field}`} />
          )}
      </div>
      {data && <p className="px-3 py-1.5 text-[10px] text-muted-foreground truncate" dir="ltr">{data.name}</p>}
    </div>
  )
}

export function VerificationsAdmin() {
  const { t } = useI18n()
  const [subs, setSubs] = useState<KycSubmission[] | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [review, setReview] = useState<KycSubmission | null>(null)

  const load = useCallback(() => {
    api.view<KycSubmission[]>('kyc_admin').then((r) => setSubs(r.data || [])).catch(() => setSubs([]))
  }, [])
  useEffect(() => { load() }, [load])

  if (!subs) return <Loading />
  const pending = subs.filter((s) => s.status === 'pending')

  const doReview = async (s: KycSubmission, status: 'approved' | 'rejected') => {
    setBusyId(s.id)
    try {
      const review_note = status === 'rejected' ? (prompt(t('ky.rejectNotePh')) || '') : ''
      await api.data({ op: 'update', table: 'kyc_submissions', filters: [{ op: 'eq', col: 'id', val: s.id }], payload: { status, review_note: review_note || null } })
      toast.success(t('c.saved')); setReview(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="admin-verifications">
      <AreaHead icon={BadgeCheck} title={t('ky.adminTitle')} sub={t('ky.adminSubtitle')} />

      {subs.length === 0 ? <Empty icon={BadgeCheck} title={t('ky.noSubmissions')} /> : (
        <div className="carsai-surface overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/40 text-left">
              <Th>{t('ky.submittedBy')}</Th>
              <Th>{t('ky.identity')}</Th>
              <Th>{t('ky.documents')}</Th>
              <Th>{t('mt.status')}</Th>
              <Th right>{t('mt.actions')}</Th>
            </tr></thead>
            <tbody>
              {subs.map((s) => {
                const st = KYC_STATUS[s.status]
                const docs = KYC_FILE_FIELDS.filter((f) => s[f.flag])
                return (
                  <tr key={s.id} className={`border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors ${s.status === 'pending' ? 'bg-amber-500/5' : ''}`}>
                    <td className="px-4 py-2.5 font-medium">{s.full_name}<span className="block text-[11px] text-muted-foreground">{s.user_email}</span></td>
                    <td className="px-4 py-2.5">
                      {t((ID_TYPES.find((x) => x.v === s.id_type) || ID_TYPES[0]).key)}
                      {s.id_number && <span className="block text-[11px] text-muted-foreground font-mono" dir="ltr">{s.id_number}</span>}
                      {s.nationality && <span className="block text-[11px] text-muted-foreground">{s.nationality}</span>}
                      {s.profession && <span className="block text-[11px] text-muted-foreground">{s.profession}</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {docs.map((f) => <Badge key={f.key} variant="secondary" className="rounded-full text-[10px]">{t(f.labelKey)}</Badge>)}
                      </div>
                    </td>
                    <td className="px-4 py-2.5">{st ? <Badge className={`text-[10px] ${st.cls}`}>{t(st.key)}</Badge> : s.status}
                      {s.review_note && <span className="block text-[11px] text-muted-foreground">{s.review_note}</span>}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="inline-flex gap-1">
                        <Button size="sm" variant="outline" className="h-8 rounded-full" onClick={() => setReview(s)} data-testid={`kyc-review-${s.id}`}>
                          <Eye className="w-3.5 h-3.5 mr-1" />{t('ky.reviewDocs')}
                        </Button>
                        {s.status === 'pending' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-emerald-700" disabled={busyId === s.id} onClick={() => void doReview(s, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-rose-600" disabled={busyId === s.id} onClick={() => void doReview(s, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {pending.length === 0 && subs.length > 0 && <p className="text-xs text-muted-foreground text-center">{t('ky.allReviewed')}</p>}

      {/* diálogo de revisão — TODOS os documentos renderizados inline (base64, sem zip) */}
      <Dialog open={!!review} onOpenChange={(o) => !o && setReview(null)}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl" data-testid="kyc-review-dialog">
          <DialogHeader>
            <DialogTitle>{review?.full_name}</DialogTitle>
          </DialogHeader>
          {review && (
            <div className="space-y-4">
              <div className="grid gap-2 text-sm sm:grid-cols-2 rounded-2xl border p-3">
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.idType')}</span><b>{t((ID_TYPES.find((x) => x.v === review.id_type) || ID_TYPES[0]).key)}</b></div>
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.idNumber')}</span><b className="font-mono" dir="ltr">{review.id_number || '—'}</b></div>
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.nationality')}</span><b>{review.nationality || '—'}</b></div>
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.birthDate')}</span><b>{review.birth_date ? fmtDate(review.birth_date) : '—'}</b></div>
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.profession')}</span><b>{review.profession || '—'}</b></div>
                <div><span className="block text-[11px] text-muted-foreground">{t('ky.instName')}</span><b>{review.institution_name || '—'}</b></div>
                {review.note && <div className="sm:col-span-2"><span className="block text-[11px] text-muted-foreground">{t('ky.note')}</span><span className="whitespace-pre-wrap">{review.note}</span></div>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {KYC_FILE_FIELDS.filter((f) => review[f.flag]).map((f) => (
                  <KycDocViewer key={f.key} id={review.id} field={f.key} labelKey={f.labelKey} />
                ))}
              </div>
              {review.status === 'pending' && (
                <div className="flex gap-2 justify-end flex-wrap">
                  <Button variant="outline" className="rounded-full text-emerald-700" disabled={busyId === review.id} onClick={() => void doReview(review, 'approved')}><Check className="w-4 h-4 mr-1.5" />{t('c.approve')}</Button>
                  <Button variant="outline" className="rounded-full text-rose-600" disabled={busyId === review.id} onClick={() => void doReview(review, 'rejected')}><X className="w-4 h-4 mr-1.5" />{t('c.reject')}</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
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
      const r = await api.data<{ id: string }>({
        op: 'insert', table: 'institutions', payload: { ...form, verified: false, status: 'active' },
      })
      // v2.34 FIX: tornar-se membro activo (regra) — antes o criador não tinha
      // linha em institution_members e a própria instituição não lhe aparecia
      const instId = (r.data as { id?: string } | null)?.id
      if (instId) {
        await api.data({
          op: 'insert', table: 'institution_members',
          payload: { institution_id: instId, member_role: 'owner' },
        }).catch(() => {})
      }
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
    if (!(await askConfirm({ message: t('ins.confirmRemove').replace('{name}', m.user_name || '') }))) return
    try {
      await api.data({ op: 'update', table: 'institution_members', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { status: 'left' } })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const leave = async (m: InstitutionMember) => {
    if (!(await askConfirm({ message: t('ins.confirmLeave') }))) return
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
      <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-institution">
        <AreaHead icon={Building2} title={t('ins.title')} sub={t('ins.subtitle')} />

        {/* cartão em ARCO — a porta de entrada da instituição */}
        <Reveal3D preset="rise" once>
          <section className="arch-card p-5 flex flex-wrap items-center gap-4">
            <span className="seal w-12 h-12 shrink-0"><Landmark className="w-6 h-6" /></span>
            <div className="flex-1 min-w-48">
              <p className="font-semibold">{t('ins.benefitsTitle')}</p>
              <p className="text-sm text-muted-foreground">{t('ins.benefitsDesc')}</p>
            </div>
            <Button onClick={() => { setForm({ name: '', description: '', website: '', contact_email: '' }); setDlg(true) }} className="rounded-full" data-testid="institution-create">
              <Plus className="w-4 h-4 mr-1.5" /> {t('ins.create')}
            </Button>
          </section>
        </Reveal3D>

        <section>
          <h3 className="font-semibold mb-3">{t('ins.joinList')}</h3>
          {joinable.length === 0 ? <Empty icon={Building2} title={t('ins.noneYet')} /> : (
            <div className="grid sm:grid-cols-2 gap-3">
              {joinable.map((i) => {
                const my = (i as Institution & { my_membership?: InstitutionMember | null }).my_membership
                return (
                  <div key={i.id} className="carsai-surface carsai-surface-hover rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center shrink-0 overflow-hidden">
                      {i.logo_base64 ? <B64Image src={i.logo_base64} alt={i.name} className="w-full h-full object-cover" seed={i.id} /> : <Building2 className="w-5 h-5 text-muted-foreground" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate flex items-center gap-1.5">{i.name} {i.verified && <BadgeCheck className="w-4 h-4 text-sky-600 shrink-0" />}</p>
                      <p className="text-[11px] text-muted-foreground tnum">{t('ins.membersCount').replace('{n}', String(i.members_count || 0))}</p>
                    </div>
                    {my?.status === 'pending'
                      ? <Badge className="rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 shrink-0 border border-amber-500/25">{t('ins.pendingReq')}</Badge>
                      : <Button size="sm" variant="outline" className="rounded-full shrink-0" onClick={() => void join(i)}><UserPlus className="w-3.5 h-3.5 mr-1" /> {t('ins.join')}</Button>}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <Dialog open={dlg} onOpenChange={setDlg}>
          <DialogContent className="max-w-md rounded-2xl" data-testid="institution-dialog">
            <DialogHeader><DialogTitle>{t('ins.createTitle')}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div><Label>{t('ins.name')} *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" data-testid="institution-name" /></div>
              <div><Label>{t('ins.desc')}</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" /></div>
              <div><Label>{t('ins.website')}</Label><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="mt-1" dir="ltr" placeholder="https://" /></div>
              <div><Label>{t('ins.email')}</Label><Input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="mt-1" dir="ltr" /></div>
              <p className="text-xs text-muted-foreground">{t('ins.createHint')}</p>
              <Button className="w-full rounded-full" onClick={() => void create()} disabled={busy}>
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
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-institution">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">Carsai</p>
          <h1 className="text-2xl font-bold mt-2 flex items-center gap-2.5 flex-wrap">
            <span className="seal-outline w-9 h-9 shrink-0"><Building2 className="w-4 h-4" /></span>
            <span className="min-w-0">{institution.name}</span>
            {institution.verified && <BadgeCheck className="w-5 h-5 text-sky-600" />}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {me.status === 'pending' ? t('ins.pendingReq') : me.member_role === 'owner' ? t('ins.owner') : t('ins.member')} · {t('ins.commissionNote')}
          </p>
        </div>
        {me.member_role !== 'owner' && (
          <Button variant="outline" size="sm" className="rounded-full text-rose-600" onClick={() => void leave(me)}><LogOut className="w-4 h-4 mr-1.5" /> {t('ins.leave')}</Button>
        )}
      </div>

      {me.status === 'pending' && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-sm text-amber-700 dark:text-amber-400">{t('ins.waitingApproval')}</p>
        </div>
      )}

      {institution.description && (
        <section className="carsai-surface rounded-2xl p-5">
          <p className="text-sm">{institution.description}</p>
          {institution.website && <p className="text-xs text-muted-foreground mt-2" dir="ltr">{institution.website}</p>}
        </section>
      )}

      {/* pedidos de entrada (regra) */}
      {isOwner && requests.length > 0 && (
        <section className="carsai-surface rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-semibold flex items-center gap-2"><UserPlus className="w-4 h-4 text-primary" /> {t('ins.requests')}</h3>
            <span className="carsai-pill">{requests.length}</span>
          </div>
          <div className="space-y-2">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-2.5">
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-medium">{r.user_name} <VerifiedBadge verified={r.user_verified} /></p>
                  <p className="text-[11px] text-muted-foreground">{r.user_email}</p>
                </div>
                <Button size="sm" variant="outline" className="rounded-full text-emerald-700" onClick={() => void reviewRequest(r, 'active')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                <Button size="sm" variant="outline" className="rounded-full text-rose-600" onClick={() => void reviewRequest(r, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* membros */}
      <section className="carsai-surface rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-semibold">{t('ins.members')} ({members.length})</h3>
        </div>
        <div className="space-y-2">
          {members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-2 rounded-xl border p-2.5">
              <div className="flex-1 min-w-40">
                <p className="text-sm font-medium flex items-center gap-1.5">
                  {m.user_name} {m.user_verified && <BadgeCheck className="w-3.5 h-3.5 text-sky-600" />}
                  {m.member_role === 'owner' && <Badge variant="secondary" className="rounded-full text-[10px]">{t('ins.owner')}</Badge>}
                </p>
                <p className="text-[11px] text-muted-foreground">{m.user_email}</p>
              </div>
              {isOwner && m.member_role !== 'owner' && (
                <Button size="icon" variant="ghost" className="w-8 h-8 rounded-full text-rose-600" onClick={() => void removeMember(m)}><X className="w-3.5 h-3.5" /></Button>
              )}
            </div>
          ))}
        </div>
      </section>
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
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="admin-institutions">
      <AreaHead icon={Building2} title={t('ins.adminTitle')} sub={t('ins.adminSubtitle')} />

      {all.length === 0 ? <Empty icon={Building2} title={t('ins.noneYet')} /> : (
        <div className="carsai-surface overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/40 text-left">
              <Th>{t('ins.name')}</Th>
              <Th>{t('ins.members')}</Th>
              <Th>{t('ins.verified')}</Th>
              <Th>{t('mt.status')}</Th>
              <Th right>{t('mt.actions')}</Th>
            </tr></thead>
            <tbody>
              {all.map((i) => (
                <tr key={i.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-2.5 font-medium">{i.name}{i.website && <span className="block text-[11px] text-muted-foreground" dir="ltr">{i.website}</span>}</td>
                  <td className="px-4 py-2.5 tnum">{i.members_count || 0}</td>
                  <td className="px-4 py-2.5">{i.verified
                    ? <Badge className="rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400"><BadgeCheck className="w-3 h-3 mr-1" />{t('ins.verified')}</Badge>
                    : <Badge variant="secondary" className="rounded-full">{t('ins.unverified')}</Badge>}</td>
                  <td className="px-4 py-2.5">{i.status === 'active'
                    ? <Badge className="rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t('ins.active')}</Badge>
                    : <Badge className="rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">{t('ins.suspended')}</Badge>}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="sm" variant="outline" className="h-8 rounded-full" disabled={busyId === i.id} onClick={() => void setVerified(i, !i.verified)}>
                        {i.verified ? <><X className="w-3.5 h-3.5 mr-1 text-rose-500" />{t('ins.unverify')}</> : <><BadgeCheck className="w-3.5 h-3.5 mr-1 text-sky-500" />{t('ins.verify')}</>}
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 rounded-full" disabled={busyId === i.id} onClick={() => void setStatus(i, i.status === 'active' ? 'suspended' : 'active')}>
                        {i.status === 'active' ? t('ins.suspend') : t('ins.activate')}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="admin-commissions">
      <AreaHead icon={Percent} title={t('cm.title')} sub={t('cm.subtitle')} />

      <Reveal3D preset="rise" once>
        <div className="grid grid-cols-3 gap-4">
          <Kpi icon={Landmark} value={fmtMoney(sum('platform_amount'))} label={t('cm.platform')} />
          <Kpi icon={Building2} value={fmtMoney(sum('institution_amount'))} label={t('cm.institution')} />
          <Kpi icon={Wallet} value={fmtMoney(sum('instructor_amount'))} label={t('cm.instructor')} />
        </div>
      </Reveal3D>

      {rows.length === 0 ? <Empty icon={Percent} title={t('cm.noEntries')} /> : (
        <div className="carsai-surface overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/40 text-left">
              <Th>{t('cm.item')}</Th>
              <Th>{t('cm.kind')}</Th>
              <Th>{t('cm.instructor')}</Th>
              <Th>{t('cm.gross')}</Th>
              <Th>{t('cm.split')}</Th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-2.5 font-medium">{r.course_title || r.material_title || '—'}</td>
                  <td className="px-4 py-2.5">{r.kind === 'course' ? t('cm.kindCourse') : t('cm.kindMaterial')}</td>
                  <td className="px-4 py-2.5">{r.instructor_name}
                    {r.institution_name && <span className="block text-[11px] text-muted-foreground">{r.institution_name}</span>}
                    {r.verified_at_split ? <VerifiedBadge verified /> : <VerifiedBadge unverified />}
                  </td>
                  <td className="px-4 py-2.5 tnum">{fmtMoney(r.gross_amount, r.currency)}</td>
                  <td className="px-4 py-2.5 text-[11px] leading-relaxed tnum">
                    <span className="text-[color:var(--forest)]">{t('cm.platform')} {r.platform_pct}% · {fmtMoney(r.platform_amount, r.currency)}</span>
                    {Number(r.institution_pct) > 0 && <span className="block text-primary">{t('cm.institution')} {r.institution_pct}% · {fmtMoney(r.institution_amount, r.currency)}</span>}
                    <span className="block text-[color:var(--gold)]">{t('cm.instructor')} {r.instructor_pct}% · {fmtMoney(r.instructor_amount, r.currency)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {hasInstitution && <p className="text-xs text-muted-foreground">{t('cm.institutionNote')}</p>}
    </div>
  )
}

// ─── Admin: saques (v2.32) ───────────────────────────────────
// O formador pede o levantamento do LÍQUIDO; o administrador aprova,
// recusa (o valor volta ao saldo) ou marca como pago com referência.
const WD_ST: Record<string, { cls: string; key: string }> = {
  pending: { cls: 'rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25', key: 'wd.stPending' },
  approved: { cls: 'rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25', key: 'wd.stApproved' },
  paid: { cls: 'rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25', key: 'wd.stPaid' },
  rejected: { cls: 'rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25', key: 'wd.stRejected' },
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
    if (status === 'rejected') {
      // v2.42: prompt nativo → modal askPrompt (null = cancelar; vazio = sem nota)
      const note = await askPrompt({ message: t('wd.rejectNotePh') })
      admin_note = note || null
      if (admin_note === null && !(await askConfirm({ message: t('wd.confirmNoNote') }))) return
    }
    if (status === 'paid') {
      const ref = await askPrompt({ message: t('wd.paidRefPh') })
      reference = ref || null
      if (reference === null && !(await askConfirm({ message: t('wd.confirmNoNote') }))) return
    }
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
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="admin-withdrawals">
      <AreaHead icon={Banknote} title={t('wd.adminTitle')} sub={t('wd.adminSubtitle')} />

      <Reveal3D preset="rise" once>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Kpi icon={Clock} value={fmtMoney(pendingSum)} label={`${t('wd.pendingCount')} (${pending.length})`} />
          <Kpi icon={CheckCircle2} value={fmtMoney(paidSum)} label={t('wd.totalPaid')} />
          <Kpi icon={Banknote} value={rows.length} label={t('wd.allTab')} />
        </div>
      </Reveal3D>

      {/* filtro por estado */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((x) => (
          <Button key={x.k} size="sm" variant={tab === x.k ? 'default' : 'outline'} className="h-8 rounded-full" onClick={() => setTab(x.k)}>
            {x.label} ({x.n})
          </Button>
        ))}
      </div>

      {list.length === 0 ? <Empty icon={Banknote} title={t('wd.noRequests')} /> : (
        <div className="carsai-surface overflow-x-auto rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-secondary/40 text-left">
              <Th>{t('c.date')}</Th>
              <Th>{t('wd.user')}</Th>
              <Th right>{t('c.amount')}</Th>
              <Th>{t('wd.method')}</Th>
              <Th>{t('c.status')}</Th>
              <Th right>{t('mt.actions')}</Th>
            </tr></thead>
            <tbody>
              {list.map((w) => {
                const st = WD_ST[w.status] || WD_ST.pending
                return (
                  <tr key={w.id} className="border-b border-border/60 last:border-0 hover:bg-secondary/30 transition-colors align-top" data-testid="wd-admin-row">
                    <td className="px-4 py-2.5 text-xs tnum">{fmtDate(w.created_at)}</td>
                    <td className="px-4 py-2.5"><p className="font-medium">{w.user_name}</p><p className="text-[11px] text-muted-foreground" dir="ltr">{w.user_email}</p></td>
                    <td className="px-4 py-2.5 text-right font-semibold tnum">{fmtMoney(w.amount, w.currency)}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="secondary" className="rounded-full mr-1.5 h-5 px-1.5 text-[10px]">{w.method_mode === 'auto' ? t('wd.modeAuto') : t('wd.modeManual')}</Badge>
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
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-emerald-700" disabled={busyId === w.id} onClick={() => void review(w, 'approved')}><Check className="w-3.5 h-3.5 mr-1" />{t('c.approve')}</Button>
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-rose-600" disabled={busyId === w.id} onClick={() => void review(w, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                        {w.status === 'approved' && (
                          <>
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-emerald-700" disabled={busyId === w.id} onClick={() => void review(w, 'paid')}><Banknote className="w-3.5 h-3.5 mr-1" />{t('wd.markPaid')}</Button>
                            <Button size="sm" variant="outline" className="h-8 rounded-full text-rose-600" disabled={busyId === w.id} onClick={() => void review(w, 'rejected')}><X className="w-3.5 h-3.5 mr-1" />{t('c.reject')}</Button>
                          </>
                        )}
                        {w.status === 'paid' && <span className="text-[11px] text-muted-foreground tnum">{fmtDate(w.paid_at || w.created_at)}</span>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{t('wd.adminNote')}</p>
    </div>
  )
}
