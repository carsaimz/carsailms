// Carsai LMS — área da instituição (equipa de formadores sob uma marca)
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { fmtDate, fmtMoney } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Stat, Field, Input, Textarea, Select, Avatar, Tabs, cx } from '@/ui/pieces'
import { Users, Building2, Megaphone, ScrollText, Wallet } from 'lucide-react'

export function OrganisationDashboard() {
  const { t } = useI18n()
  const [d, setD] = useState<{ members?: number; courses?: number; earnings?: number; name?: string; status?: string } | null>(null)
  useEffect(() => {
    api.view<typeof d>('org_overview').then((r) => setD(r.data as typeof d)).catch(() => setD(null))
  }, [])
  if (!d) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.dashboard')}</span><h1 className="t-h1">{String(d.name || 'Instituição')}</h1></div>
        <Chip tone={d.status === 'approved' ? 'olive' : 'amber'}>{String(d.status || '—')}</Chip>
      </div>
      <div className="stat-row mb-6">
        <Stat n={d.members ?? 0} label={t('org.members') || 'Membros'} />
        <Stat n={d.courses ?? 0} label={t('h.mCourses')} tone="olive" />
        <Stat n={d.earnings != null ? fmtMoney(Number(d.earnings)) : '—'} label={t('n.earnings')} tone="lav" />
      </div>
      <Empty title={t('org.welcome') || 'Bem-vindo à tua instituição'} body={t('org.welcomeHint') || 'Adiciona membros, publica cursos e acompanha os ganhos da equipa.'} icon={<Building2 size={26} />} />
    </>
  )
}

export function OrganisationMembers() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const load = () => {
    api.view<typeof rows>('org_people').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  const [loading, setLoading] = useState(true)
  useEffect(() => { load() }, [])
  const add = async () => {
    if (!email.trim()) return
    setBusy(true)
    try {
      await fetch('/api/org-accounts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'invite', email }) })
      toast.success(t('org.invited') || 'Convite enviado')
      setEmail('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navMembers')}</span><h1 className="t-h1">{t('org.members')}</h1></div></div>
      <Panel style={{ maxWidth: 520 }}>
        <div className="row" style={{ gap: 8 }}>
          <Input className="grow" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="formador@exemplo.com" />
          <Btn v="coral" loading={busy} onClick={() => void add()} icon={<Users size={14} />}>{t('org.invite') || 'Convidar'}</Btn>
        </div>
      </Panel>
      <div className="stack mt-4" style={{ gap: 8 }}>
        {rows.map((m, i) => (
          <div key={String(m.id || i)} className="card card-pad row-between" style={{ padding: 14 }}>
            <div className="row" style={{ gap: 10 }}>
              <Avatar name={String(m.name || '?')} size={28} tone="lav" />
              <div><b style={{ fontSize: '0.9rem' }}>{String(m.name || '—')}</b><div className="t-tiny">{String(m.role || 'member')}</div></div>
            </div>
            <Chip>{String(m.status || '—')}</Chip>
          </div>
        ))}
        {rows.length === 0 && <p className="t-small">—</p>}
      </div>
    </>
  )
}

export function OrganisationCourses() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('org_courses').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navCourses')}</span><h1 className="t-h1">{t('h.mCourses')}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('org.noCourses') || 'A instituição ainda não publica cursos'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('ic.title')}</th><th>{t('ac.instructor')}</th><th style={{ textAlign: 'right' }}>{t('c.students')}</th><th>{t('pa.status')}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="strong">{String(r.title || '—')}</td>
                <td>{String(r.instructor_name || '—')}</td>
                <td className="num" style={{ textAlign: 'right' }}>{String(r.students ?? 0)}</td>
                <td><Chip tone={r.status === 'published' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function OrganisationLessons() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('org_lessons').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navLessons')}</span><h1 className="t-h1">{t('al.title')}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('al.none')} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('il.titleF')}</th><th>{t('il.type')}</th><th>{t('gr.course')}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="strong">{String(r.title || '—')}</td>
                <td><Chip>{String(r.lesson_type || 'video')}</Chip></td>
                <td>{String(r.course_title || '—')}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function OrganisationCommunication() {
  const { t } = useI18n()
  const [form, setForm] = useState({ title: '', body: '' })
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (!form.title.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await api.notifications('broadcast', { ...form, link: '' })
      toast.success(t('nf.sent'))
      setForm({ title: '', body: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navComm')}</span><h1 className="t-h1">{t('org.comm') || 'Comunicar aos membros'}</h1></div></div>
      <Panel style={{ maxWidth: 560 }}>
        <Field label={t('nf.titleF')} className="mb-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label={t('ct.message')} className="mb-2"><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
        <Btn v="coral" loading={busy} onClick={() => void send()} icon={<Megaphone size={14} />}>{t('nf.send')}</Btn>
      </Panel>
    </>
  )
}

export function OrganisationAudits() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('org_activity').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navAudits')}</span><h1 className="t-h1">{t('org.audits') || 'Actividade'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('org.noActivity') || 'Sem actividade registada'} icon={<ScrollText size={26} />} /> : (
        <div className="stack" style={{ gap: 6 }}>
          {rows.map((r, i) => (
            <div key={i} className="list-row">
              <b style={{ fontSize: '0.88rem' }}>{String(r.action || '—')}</b>
              <span className="t-small grow">{String(r.detail || '')}</span>
              <span className="t-tiny nowrap">{fmtDate(String(r.created_at || ''))}</span>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export function OrganisationEarnings() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('org_earnings').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  const total = rows.reduce((s, r) => s + Number(r.amount || 0), 0)
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navEarnings')}</span><h1 className="t-h1">{t('ie.title')}</h1></div></div>
      <div className="stat-row mb-6"><Stat n={fmtMoney(total)} label={t('ie.total') || 'Total'} /></div>
      {rows.length === 0 ? <Empty title={t('ie.empty')} icon={<Wallet size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('pa.date')}</th><th>{t('gr.course')}</th><th style={{ textAlign: 'right' }}>{t('pa.amount')}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{fmtDate(String(r.created_at || ''))}</td>
                <td className="strong">{String(r.course_title || '—')}</td>
                <td className="num" style={{ textAlign: 'right' }}>{fmtMoney(Number(r.amount || 0), String(r.currency || 'MZN'))}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function OrganisationSettings() {
  const { t } = useI18n()
  const [inst, setInst] = useState<Record<string, unknown> | null>(null)
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api.view<Record<string, unknown>>('my_institution').then((r) => {
      const d = r.data as Record<string, unknown>
      setInst(d)
      if (d) { setName(String(d.name || '')); setDesc(String(d.description || '')) }
    }).catch(() => setInst(null))
  }, [])
  const save = async () => {
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'institutions', filters: [{ op: 'eq', col: 'id', val: String(inst?.id) }], payload: { name, description: desc } })
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('org.navSettings')}</span><h1 className="t-h1">{t('org.settings') || 'Definições da instituição'}</h1></div></div>
      <Panel style={{ maxWidth: 560 }}>
        <Field label={t('ins.name')} className="mb-2"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t('ct.message')} className="mb-2"><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} /></Field>
        <Btn v="ink" loading={busy} onClick={() => void save()}>{t('c.save')}</Btn>
      </Panel>
    </>
  )
}

void Tabs
void Select
void cx
