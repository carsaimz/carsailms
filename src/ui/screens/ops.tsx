// Carsai Academy — anúncios (admin), relatórios (admin) e base de conhecimento RAG
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { fmtDate, fmtMoney } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Field, Input, Select, Textarea, Stat } from '@/ui/pieces'
import { Megaphone, BrainCircuit, FileBarChart2 } from 'lucide-react'

export function AdsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<{ id: string; name: string; html: string; placement: string; active: boolean }> | null>(null)
  const load = () => {
    api.data({ op: 'select', table: 'ads', order: { col: 'created_at', ascending: false } })
      .then((r) => setRows((r.data as Array<Record<string, unknown>>) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.name?.trim()) { toast.error(t('c.required')); return }
    try {
      const payload = { name: edit.name, html: edit.html || '', placement: edit.placement || 'home', active: edit.active ?? true }
      if (edit.id) await api.data({ op: 'update', table: 'ads', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'ads', payload })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.ads')}</span><h1 className="t-h1">{t('ads.title') || 'Anúncios'}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})} icon={<Megaphone size={14} />}>{t('c.new')}</Btn>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>{t('ads.name') || 'Nome'}</th><th>{t('ads.placement') || 'Local'}</th><th>{t('pa.status')}</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r.id)}>
              <td className="strong">{String(r.name || '—')}</td>
              <td><Chip>{String(r.placement || 'home')}</Chip></td>
              <td><Chip tone={r.active ? 'olive' : undefined}>{r.active ? 'activo' : 'pausado'}</Chip></td>
              <td><Btn v="out" sm onClick={() => setEdit({ id: String(r.id), name: String(r.name || ''), html: String(r.html || ''), placement: String(r.placement || 'home'), active: !!r.active })}>{t('c.edit')}</Btn></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {rows.length === 0 && <Empty title={t('ads.none') || 'Sem anúncios'} icon={<Megaphone size={26} />} />}
      {edit && (
        <Panel title={edit.id ? (t('c.edit')) : (t('c.new'))} style={{ marginTop: 20 }}>
          <Field label={t('ads.name')} className="mb-2"><Input value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label={t('ads.placement')} className="mb-2">
            <Select value={edit.placement || 'home'} onChange={(e) => setEdit({ ...edit, placement: e.target.value })}>
              <option value="home">home</option><option value="courses">courses</option><option value="footer">footer</option>
            </Select>
          </Field>
          <Field label={t('ads.html') || 'HTML'} className="mb-2"><Textarea value={edit.html || ''} onChange={(e) => setEdit({ ...edit, html: e.target.value })} style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }} /></Field>
          <div className="row" style={{ gap: 8 }}>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
          </div>
        </Panel>
      )}
    </>
  )
}

export function ReportsAdmin() {
  const { t } = useI18n()
  const [d, setD] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<Record<string, unknown>>('analytics').then((r) => setD(r.data as Record<string, unknown>)).catch(() => setD(null)).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  const num = (k: string) => Number(d?.[k] ?? 0)
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.reports')}</span><h1 className="t-h1">{t('rp.title') || 'Relatórios'}</h1></div></div>
      <div className="stat-row mb-6">
        <Stat n={num('users') || '—'} label={t('ad.users')} />
        <Stat n={num('courses') || '—'} label={t('h.mCourses')} tone="olive" />
        <Stat n={num('enrollments') || '—'} label={t('an.enrollments') || 'Matrículas'} tone="lav" />
        <Stat n={num('certificates') || '—'} label={t('h.mCerts')} tone="amber" />
      </div>
      <Panel title={t('rp.detail') || 'Indicadores'}>
        {d ? (
          <div className="stack" style={{ gap: 8 }}>
            {Object.entries(d).filter(([, v]) => typeof v === 'number').map(([k, v]) => (
              <div key={k} className="row-between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 6 }}>
                <span className="t-meta">{k.replace(/_/g, ' ')}</span>
                <b className="t-num">{Number(v).toLocaleString('pt-PT')}</b>
              </div>
            ))}
          </div>
        ) : <p className="t-small">—</p>}
      </Panel>
      <p className="t-tiny mt-4"><FileBarChart2 size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('rp.hint') || 'Dados agregados pela vista de analítica.'}</p>
    </>
  )
}

export function KnowledgeAdmin() {
  const { t } = useI18n()
  const [st, setSt] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const load = () => {
    api.knowledge.status<Record<string, unknown>>().then((r) => setSt(r as Record<string, unknown>)).catch(() => setSt(null)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const index = async () => {
    setBusy(true)
    try {
      const r = await api.knowledge.index()
      toast.success(`${t('kn.indexed') || 'Indexado'}: ${r.indexed}`)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.knowledge')}</span><h1 className="t-h1">{t('kn.title') || 'Base de conhecimento'}</h1></div>
        <Btn v="coral" loading={busy} onClick={() => void index()} icon={<BrainCircuit size={14} />}>{t('kn.reindex') || 'Indexar agora'}</Btn>
      </div>
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('kn.sub') || 'O assistente responde com base no conteúdo indexado dos cursos (RAG).'}</p>
      <Panel style={{ maxWidth: 560 }}>
        <div className="stack" style={{ gap: 10 }}>
          <div className="row-between"><span className="t-meta">{t('kn.docs') || 'Documentos'}</span><b>{String(st?.indexed ?? '—')}</b></div>
          <div className="row-between"><span className="t-meta">{t('kn.embeddings') || 'Embeddings'}</span><b>{st?.embeddings_used ? 'on' : 'off'}</b></div>
        </div>
      </Panel>
    </>
  )
}

void fmtDate
void fmtMoney
void Stat
