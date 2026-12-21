// Carsai LMS — confiança: verificações KYC, instituições, comissões e saques
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate, fmtMoney } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Stat, Field, Input, Select, Textarea, useConfirm, Tabs } from '@/ui/pieces'
import { BadgeCheck, Building2, Wallet, Percent } from 'lucide-react'

/* ─── verificação do formador (KYC) ─── */
export function InstructorVerification() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [st, setSt] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ doc_type: 'bi', doc_number: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const load = () => {
    api.view<Record<string, unknown>>('my_kyc').then((r) => setSt(r.data as Record<string, unknown>)).catch(() => setSt(null)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const submit = async () => {
    if (!profile) return
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'kyc_submissions', payload: { user_id: profile.id, ...form, status: 'pending' } })
      toast.success(t('ky.sent') || 'Submissão enviada')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  const status = String(st?.status || 'none')
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('ky.nav')}</span><h1 className="t-h1">{t('ky.title') || 'Verificação'}</h1></div></div>
      {status !== 'none' && (
        <div className="callout c-olive mb-4" style={{ borderLeftColor: status === 'approved' ? 'var(--olive)' : 'var(--amber)' }}>
          <span><BadgeCheck size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />{t('ky.status') || 'Estado'}: <b>{status === 'approved' ? (t('ky.approved') || 'verificado') : status === 'pending' ? (t('ky.pending') || 'em análise') : (t('ky.rejected') || 'não aprovado')}</b></span>
        </div>
      )}
      {status === 'none' || status === 'rejected' ? (
        <Panel title={t('ky.submit') || 'Submeter documentos'} style={{ maxWidth: 560 }}>
          <Field label={t('ky.docType') || 'Documento'} className="mb-2">
            <Select value={form.doc_type} onChange={(e) => setForm({ ...form, doc_type: e.target.value })}>
              <option value="bi">Bilhete de identidade</option><option value="passport">Passaporte</option><option value="dir">Carta de condução</option>
            </Select>
          </Field>
          <Field label={t('ky.docNum') || 'Número do documento'} className="mb-2"><Input value={form.doc_number} onChange={(e) => setForm({ ...form, doc_number: e.target.value })} /></Field>
          <Field label={t('ct.message') || 'Notas'}><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <div className="mt-3"><Btn v="coral" loading={busy} onClick={() => void submit()}>{t('ky.send') || 'Enviar para análise'}</Btn></div>
        </Panel>
      ) : <Empty title={t('ky.waiting') || 'Documento em análise'} body={t('ky.waitHint') || 'A equipa verifica manualmente — normalmente em 1-2 dias úteis.'} icon={<BadgeCheck size={26} />} />}
    </>
  )
}

/* ─── instituição do formador ─── */
export function InstructorInstitution() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [inst, setInst] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '' })
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api.view<Record<string, unknown>>('my_institution').then((r) => setInst(r.data as Record<string, unknown>)).catch(() => setInst(null)).finally(() => setLoading(false))
  }, [])
  const create = async () => {
    if (!form.name.trim() || !profile) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'institutions', payload: { name: form.name, description: form.description, owner_id: profile.id, status: 'pending' } })
      toast.success(t('ins.created') || 'Instituição submetida')
      api.view<Record<string, unknown>>('my_institution').then((r) => setInst(r.data as Record<string, unknown>)).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('ins.nav')}</span><h1 className="t-h1">{t('ins.title2') || 'Instituição'}</h1></div></div>
      {inst ? (
        <div className="card card-pad" style={{ maxWidth: 560 }}>
          <div className="row" style={{ gap: 10 }}><Building2 size={18} className="coral" /><b style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem' }}>{String(inst.name)}</b></div>
          {inst.description ? <p className="t-body mt-2">{String(inst.description)}</p> : null}
          <div className="mt-2"><Chip tone={inst.status === 'approved' ? 'olive' : 'amber'}>{String(inst.status || '—')}</Chip></div>
        </div>
      ) : (
        <Panel title={t('ins.create') || 'Criar instituição'} style={{ maxWidth: 560 }}>
          <p className="t-small mb-3">{t('ins.createHint') || 'Forma uma equipa de formadores sob uma marca própria.'}</p>
          <Field label={t('ins.name') || 'Nome'} className="mb-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label={t('ct.message')}><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="mt-3"><Btn v="coral" loading={busy} onClick={() => void create()}>{t('ins.submit') || 'Submeter'}</Btn></div>
        </Panel>
      )}
    </>
  )
}

/* ─── saques do formador ─── */
export function InstructorWithdrawals() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [form, setForm] = useState({ amount: '', method: 'mpesa', details: '' })
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('wd_overview').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const request = async () => {
    if (!profile || !form.amount) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'withdrawals', payload: { user_id: profile.id, amount: Number(form.amount), currency: 'MZN', method: form.method, details: form.details, status: 'pending' } })
      toast.success(t('wd.requested') || 'Pedido registado')
      setForm({ amount: '', method: 'mpesa', details: '' })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const balance = Number(rows.find((r) => r.available != null)?.available || 0)
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('wd.nav')}</span><h1 className="t-h1">{t('wd.title') || 'Saques'}</h1></div></div>
      <div className="stat-row mb-6">
        <Stat n={fmtMoney(balance)} label={t('wd.available') || 'Disponível'} />
      </div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
        <Panel title={t('wd.request') || 'Novo pedido'}>
          <Field label={t('pa.amount')} className="mb-2"><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label={t('pa.method')} className="mb-2">
            <Select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option value="mpesa">M-Pesa</option><option value="emola">e-Mola</option><option value="bank">Transferência</option>
            </Select>
          </Field>
          <Field label={t('wd.details') || 'Contacto/conta'} className="mb-2"><Input value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} placeholder="+258 …" /></Field>
          <Btn v="coral" loading={busy} onClick={() => void request()}>{t('wd.ask') || 'Pedir saque'}</Btn>
        </Panel>
        <Panel title={t('wd.history') || 'Histórico'} tight>
          {rows.filter((r) => r.amount).length === 0 ? <p className="t-small" style={{ padding: 8 }}>—</p> : rows.filter((r) => r.amount).map((r, i) => (
            <div key={i} className="list-row">
              <b className="t-num">{fmtMoney(Number(r.amount))}</b>
              <Chip tone={r.status === 'paid' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip>
              <span className="t-tiny grow" style={{ textAlign: 'right' }}>{fmtDate(String(r.created_at || ''))}</span>
            </div>
          ))}
        </Panel>
      </div>
    </>
  )
}

/* ─── administração: verificações / instituições / saques / comissões ─── */
function AdminSimpleList({ view, title, k, cols }: {
  view: string; title: string; k: string
  cols: Array<{ key: string; label: string; render?: (r: Record<string, unknown>) => React.ReactNode }>
}) {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>(view).then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [view])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{k}</span><h1 className="t-h1">{title}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('c.empty') || 'Sem registos'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr>{cols.map((c) => <th key={c.key}>{c.label}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={String(r.id || i)}>
                {cols.map((c) => <td key={c.key} className={c.key === cols[0].key ? 'strong' : undefined}>{c.render ? c.render(r) : String(r[c.key] ?? '—')}</td>)}
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function VerificationsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('kyc_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const act = async (r: Record<string, unknown>, status: string) => {
    try {
      await api.data({ op: 'update', table: 'kyc_submissions', filters: [{ op: 'eq', col: 'id', val: String(r.id) }], payload: { status } })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('ky.navAdmin')}</span><h1 className="t-h1">{t('ky.adminTitle') || 'Verificações'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('ky.nonePending') || 'Sem submissões'} icon={<BadgeCheck size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('au.name')}</th><th>{t('ky.docType')}</th><th>{t('pa.status')}</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td className="strong">{String(r.user_name || r.user_id || '—')}</td>
                <td>{String(r.doc_type || '—')} {r.doc_number ? `· ${String(r.doc_number)}` : ''}</td>
                <td><Chip tone={r.status === 'approved' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip></td>
                <td>
                  {String(r.status) === 'pending' ? (
                    <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                      <Btn v="out" sm onClick={() => void act(r, 'approved')}>{t('apart.approve')}</Btn>
                      <Btn v="danger" sm onClick={() => void act(r, 'rejected')}>{t('apart.reject')}</Btn>
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function InstitutionsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRowsSafe('institutions').then((r) => setRows(r as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const act = async (r: Record<string, unknown>, status: string) => {
    try { await api.data({ op: 'update', table: 'institutions', filters: [{ op: 'eq', col: 'id', val: String(r.id) }], payload: { status } }); setRows(rows.map((x) => (x.id === r.id ? { ...x, status } : x))) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('ins.navAdmin')}</span><h1 className="t-h1">{t('ins.adminTitle') || 'Instituições'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('ins.none') || 'Sem instituições'} icon={<Building2 size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('ins.name')}</th><th>{t('pa.status')}</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                <td className="strong">{String(r.name || '—')}</td>
                <td><Chip tone={r.status === 'approved' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip></td>
                <td>{String(r.status) === 'pending' ? (
                  <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                    <Btn v="out" sm onClick={() => void act(r, 'approved')}>{t('apart.approve')}</Btn>
                    <Btn v="danger" sm onClick={() => void act(r, 'rejected')}>{t('apart.reject')}</Btn>
                  </span>
                ) : null}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

async function selectRowsSafe(table: string): Promise<unknown> {
  const r = await api.data({ op: 'select', table, limit: 100 })
  return r.data
}

export function WithdrawalsAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('withdrawals_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const act = async (r: Record<string, unknown>, status: string) => {
    if (status === 'paid' && !await confirm({ title: t('wd.confirmPay') || 'Marcar como pago?' })) return
    try { await api.data({ op: 'update', table: 'withdrawals', filters: [{ op: 'eq', col: 'id', val: String(r.id) }], payload: { status } }); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('wd.navAdmin')}</span><h1 className="t-h1">{t('wd.adminTitle') || 'Saques'}</h1></div></div>
      {rows.filter((r) => r.amount).length === 0 ? <Empty title={t('wd.none') || 'Sem pedidos'} icon={<Wallet size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('au.name')}</th><th>{t('pa.amount')}</th><th>{t('pa.method')}</th><th>{t('pa.status')}</th><th></th></tr></thead>
          <tbody>
            {rows.filter((r) => r.amount).map((r) => (
              <tr key={String(r.id)}>
                <td className="strong">{String(r.user_name || '—')}</td>
                <td className="num">{fmtMoney(Number(r.amount), String(r.currency || 'MZN'))}</td>
                <td>{String(r.method || '—')}</td>
                <td><Chip tone={r.status === 'paid' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip></td>
                <td>{String(r.status) === 'pending' ? (
                  <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                    <Btn v="out" sm onClick={() => void act(r, 'paid')}>{t('wd.markPaid') || 'Marcar pago'}</Btn>
                    <Btn v="danger" sm onClick={() => void act(r, 'rejected')}>{t('apart.reject')}</Btn>
                  </span>
                ) : null}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function CommissionsAdmin() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [pct, setPct] = useState('')
  useEffect(() => { setPct(String((settings?.commission_percent as number) ?? '')) }, [settings])
  const save = async () => {
    try {
      await api.saveSettings({ commission_percent: Number(pct || 0) })
      await useApp.getState().loadSettings()
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('cm.nav')}</span><h1 className="t-h1">{t('cm.title') || 'Comissões'}</h1></div></div>
      <Panel style={{ maxWidth: 460 }}>
        <p className="t-small mb-3">{t('cm.sub') || 'Percentagem da plataforma sobre cada matrícula paga.'}</p>
        <Field label={t('as.commission')} className="mb-2"><Input type="number" min={0} max={50} value={pct} onChange={(e) => setPct(e.target.value)} /></Field>
        <Btn v="ink" onClick={() => void save()} icon={<Percent size={14} />}>{t('c.save')}</Btn>
      </Panel>
    </>
  )
}

void Tabs
void Stat
void fmtDate
