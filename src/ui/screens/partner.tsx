// Carsai Academy — área do parceiro (afiliados e promoção)
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate, fmtMoney } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Stat, Field, Input, Select, Textarea, Check } from '@/ui/pieces'
import { Megaphone, Newspaper, Handshake, Plus } from 'lucide-react'

export function PartnerDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [d, setD] = useState<{ clicks?: number; signups?: number; earnings?: number; code?: string; name?: string; status?: string } | null>(null)
  useEffect(() => {
    api.view<typeof d>('partner_overview').then((r) => setD(r.data as typeof d)).catch(() => setD(null))
  }, [])
  if (!d) return <Loading />
  const link = typeof window !== 'undefined' && d.code ? `${window.location.origin}/auth?tab=register&ref=${d.code}` : ''
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.dashboard')}</span><h1 className="t-h1">{t('ptd.title') || 'Programa de parceiros'}</h1></div>
        <Chip tone="olive"><Handshake size={12} />{String(d.status || 'activo')}</Chip>
      </div>
      <div className="stat-row mb-6">
        <Stat n={d.clicks ?? 0} label={t('ptd.clicks') || 'Cliques'} />
        <Stat n={d.signups ?? 0} label={t('ptd.signups') || 'Inscrições'} tone="olive" />
        <Stat n={d.earnings != null ? fmtMoney(Number(d.earnings)) : '—'} label={t('n.earnings')} tone="lav" />
      </div>
      <Panel title={t('rf.link')}>
        <div className="row" style={{ gap: 8 }}>
          <input className="input grow" readOnly value={link} onFocus={(e) => e.target.select()} />
          <Btn v="ink" onClick={() => { void navigator.clipboard?.writeText(link); toast.success(t('rf.copied')) }}>{t('c.copy')}</Btn>
        </div>
        <p className="t-tiny mt-2">{t('ptd.hint') || 'Partilha o link — ganhas comissão sobre as matrículas que trouxeres.'}</p>
      </Panel>
      <div className="grid grid-2 mt-6">
        <button className="card card-hov card-pad row" style={{ gap: 12, textAlign: 'left' }} onClick={() => navigate('partner/ads')}>
          <Megaphone size={16} className="coral" /><b>{t('pt.navAds')}</b>
        </button>
        <button className="card card-hov card-pad row" style={{ gap: 12, textAlign: 'left' }} onClick={() => navigate('partner/blog')}>
          <Newspaper size={16} className="coral" /><b>{t('pt.navBlog')}</b>
        </button>
      </div>
    </>
  )
}

export function PartnerAds() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<{ id: string; name: string; html: string; placement: string }> | null>(null)
  const load = () => {
    api.data({ op: 'select', table: 'ads', order: { col: 'created_at', ascending: false } })
      .then((r) => setRows((r.data as Array<Record<string, unknown>>) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.name?.trim()) { toast.error(t('c.required')); return }
    try {
      const payload = { name: edit.name, html: edit.html || '', placement: edit.placement || 'home' }
      if (edit.id) await api.data({ op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'ads', payload })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('pt.navAds')}</span><h1 className="t-h1">{t('ads.title')}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('c.new')}</Btn>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>{t('ads.name')}</th><th>{t('ads.placement')}</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r.id)}>
              <td className="strong">{String(r.name || '—')}</td>
              <td><Chip>{String(r.placement || 'home')}</Chip></td>
              <td><Btn v="out" sm onClick={() => setEdit({ id: String(r.id), name: String(r.name || ''), html: String(r.html || ''), placement: String(r.placement || 'home') })}>{t('c.edit')}</Btn></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {rows.length === 0 && <Empty title={t('ads.none')} />}
      {edit && (
        <Panel title={edit.id ? (t('c.edit')) : (t('c.new'))} style={{ marginTop: 20 }}>
          <Field label={t('ads.name')} className="mb-2"><Input value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label={t('ads.placement')} className="mb-2">
            <Select value={edit.placement || 'home'} onChange={(e) => setEdit({ ...edit, placement: e.target.value })}>
              <option value="home">home</option><option value="courses">courses</option>
            </Select>
          </Field>
          <Field label={t('ads.html')}><Textarea value={edit.html || ''} onChange={(e) => setEdit({ ...edit, html: e.target.value })} style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }} /></Field>
          <div className="row mt-3" style={{ gap: 8 }}>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
          </div>
        </Panel>
      )}
    </>
  )
}

export function PartnerBlog() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<{ id: string; title: string; excerpt: string; html: string }> | null>(null)
  const load = () => {
    api.data({ op: 'select', table: 'posts', order: { col: 'created_at', ascending: false }, limit: 50 })
      .then((r) => setRows((r.data as Array<Record<string, unknown>>) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.title?.trim()) { toast.error(t('c.required')); return }
    try {
      const payload = { title: edit.title, excerpt: edit.excerpt || '', html: edit.html || '', published: false }
      if (edit.id) await api.data({ op: 'update', table: 'posts', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'posts', payload })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('pt.navBlog')}</span><h1 className="t-h1">{t('apost.title')}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('c.new')}</Btn>
      </div>
      <div className="stack" style={{ gap: 8 }}>
        {rows.map((r) => (
          <div key={String(r.id)} className="card card-pad row-between" style={{ padding: 14 }}>
            <div><b style={{ fontSize: '0.92rem' }}>{String(r.title || '—')}</b><div className="t-tiny">{fmtDate(String(r.created_at || ''))}</div></div>
            <Btn v="out" sm onClick={() => setEdit({ id: String(r.id), title: String(r.title || ''), excerpt: String(r.excerpt || ''), html: String(r.html || '') })}>{t('c.edit')}</Btn>
          </div>
        ))}
        {rows.length === 0 && <Empty title={t('apost.none')} icon={<Newspaper size={26} />} />}
      </div>
      {edit && (
        <Panel title={edit.id ? (t('c.edit')) : (t('c.new'))} style={{ marginTop: 20 }}>
          <Field label={t('fm.title')} className="mb-2"><Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <Field label={t('ic.short')} className="mb-2"><Textarea value={edit.excerpt || ''} onChange={(e) => setEdit({ ...edit, excerpt: e.target.value })} /></Field>
          <Field label={t('il.content')}><Textarea value={edit.html || ''} onChange={(e) => setEdit({ ...edit, html: e.target.value })} style={{ minHeight: 140 }} /></Field>
          <div className="row mt-3" style={{ gap: 8 }}>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
          </div>
        </Panel>
      )}
    </>
  )
}

/* playbook imprimível do parceiro */
export function PartnerPlaybook() {
  const { t } = useI18n()
  const steps = [t('pb.s1') || 'Escolhe 3 cursos para promover esta semana.', t('pb.s2') || 'Partilha o teu link com um contexto claro (grupo, WhatsApp, bio).', t('pb.s3') || 'Regista os cliques e os inscritos no teu painel.', t('pb.s4') || 'Reinveste: promove os cursos com melhor conversão.']
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <div className="no-print mb-3"><Btn v="out" sm onClick={() => window.print()}>{t('c.print')}</Btn></div>
      <div className="panel" style={{ padding: 'clamp(28px,5vw,48px)', borderTop: '4px solid var(--coral)' }}>
        <div className="t-meta">{t('pb.title') || 'Playbook do parceiro'} · Carsai Academy</div>
        <h1 className="t-h1 mt-3">{t('pb.headline') || 'Promover com método'}</h1>
        <ol className="stack mt-6" style={{ gap: 14, listStyle: 'decimal', paddingLeft: 22 }}>
          {steps.map((s, i) => <li key={i} className="t-body">{s}</li>)}
        </ol>
        <p className="t-tiny mt-8">{fmtDate(new Date().toISOString())}</p>
      </div>
    </div>
  )
}

void Check
void Loading
