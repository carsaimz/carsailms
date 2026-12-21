// Carsai LMS — materiais: mercado do estudante, gestão do formador, admin
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtMoney } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Field, Input, Select, Textarea, useConfirm } from '@/ui/pieces'
import { Download, Package } from 'lucide-react'

interface Material {
  id: string
  title: string
  description?: string | null
  kind?: string
  price?: number
  currency?: string
  course_title?: string | null
  owned?: boolean
  file_name?: string | null
  url?: string | null
}

function downloadMaterial(m: Material) {
  if (m.url) { window.open(m.url, '_blank'); return }
  window.open(`/api/file/material/${m.id}`, '_blank')
}

export function StudentMaterials() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [rows, setRows] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const load = () => {
    api.view<Material[]>('materials_market').then((r) => setRows((r.data as Material[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const buy = async (m: Material) => {
    if (!profile) return
    setBusy(m.id)
    try {
      await api.data({ op: 'insert', table: 'material_purchases', payload: { material_id: m.id, user_id: profile.id, price: m.price || 0 } })
      toast.success(t('mt.bought') || 'Material adquirido')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy('') }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('mt.nav')}</span><h1 className="t-h1">{t('mt.title') || 'Materiais'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('mt.none') || 'Sem materiais publicados'} icon={<Package size={26} />} /> : (
        <div className="grid grid-3">
          {rows.map((m) => (
            <div key={m.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="row-between">
                <b style={{ fontFamily: 'var(--serif)' }}>{m.title}</b>
                {m.owned ? <Chip tone="olive">{t('shop.owned') || 'Tens'}</Chip> : <Chip>{m.kind || 'pdf'}</Chip>}
              </div>
              {m.description && <p className="t-small">{m.description.slice(0, 140)}</p>}
              {m.course_title && <div className="t-tiny">{m.course_title}</div>}
              <div className="row-between" style={{ marginTop: 'auto' }}>
                <b className="price">{m.price ? fmtMoney(m.price, m.currency || 'MZN') : (t('mt.free') || 'Grátis')}</b>
                {m.owned
                  ? <Btn v="out" sm onClick={() => downloadMaterial(m)} icon={<Download size={13} />}>{t('mt.download') || 'Descarregar'}</Btn>
                  : <Btn v="coral" sm loading={busy === m.id} onClick={() => void buy(m)}>{t('shop.buy')}</Btn>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export function InstructorMaterials() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<Material> | null>(null)
  const load = () => {
    api.view<Material[]>('my_materials').then((r) => setRows((r.data as Material[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.title?.trim()) { toast.error(t('c.required')); return }
    try {
      const payload = { title: edit.title, description: edit.description || null, kind: edit.kind || 'pdf', price: Number(edit.price || 0) }
      if (edit.id) await api.data({ op: 'update', table: 'materials', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'materials', payload })
      toast.success(t('c.saved'))
      setEdit(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('mt.nav')}</span><h1 className="t-h1">{t('mt.instructor') || 'Materiais'}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})}>{t('c.new')}</Btn>
      </div>
      {rows.length === 0 ? <Empty title={t('mt.noneMine') || 'Ainda sem materiais'} body={t('mt.hint') || 'Publica guias, modelos ou exercícios para os teus estudantes.'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('mt.title') || 'Título'}</th><th>Tipo</th><th style={{ textAlign: 'right' }}>{t('pa.amount')}</th><th></th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td className="strong">{m.title}</td>
                <td><Chip>{m.kind || 'pdf'}</Chip></td>
                <td className="num" style={{ textAlign: 'right' }}>{m.price ? fmtMoney(m.price) : '—'}</td>
                <td><Btn v="out" sm onClick={() => setEdit(m)}>{t('c.edit')}</Btn></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      {edit && (
        <Panel title={edit.id ? (t('c.edit')) : (t('c.new'))} style={{ marginTop: 20 }}>
          <Field label={t('mt.title')} className="mb-2"><Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <Field label={t('ct.message') || 'Descrição'} className="mb-2"><Textarea value={edit.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={t('mt.kind') || 'Tipo'}>
              <Select value={edit.kind || 'pdf'} onChange={(e) => setEdit({ ...edit, kind: e.target.value })}>
                <option value="pdf">PDF</option><option value="template">Template</option><option value="exercise">Exercícios</option><option value="link">Link</option>
              </Select>
            </Field>
            <Field label={t('pa.amount')}><Input type="number" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) || 0 })} /></Field>
          </div>
          <div className="row mt-3" style={{ gap: 8 }}>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
          </div>
        </Panel>
      )}
    </>
  )
}

export function MaterialsAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Material[]>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<Material[]>('materials_admin').then((r) => setRows((r.data as Material[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const remove = async (m: Material) => {
    if (!await confirm({ title: t('mt.deleteQ') || `Apagar «${m.title}»?`, danger: true })) return
    try {
      await api.data({ op: 'delete', table: 'materials', filters: [{ op: 'eq', col: 'id', val: m.id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('mt.navAdmin')}</span><h1 className="t-h1">{t('mt.admin') || 'Todos os materiais'}</h1></div></div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>{t('mt.title')}</th><th>{t('mt.kind') || 'Tipo'}</th><th style={{ textAlign: 'right' }}>{t('pa.amount')}</th><th></th></tr></thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id}>
              <td className="strong">{m.title}</td>
              <td><Chip>{m.kind || 'pdf'}</Chip></td>
              <td className="num" style={{ textAlign: 'right' }}>{m.price ? fmtMoney(m.price) : '—'}</td>
              <td><Btn v="danger" sm onClick={() => void remove(m)}>{t('c.delete')}</Btn></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {rows.length === 0 && <Empty title={t('mt.none')} />}
    </>
  )
}

void Package
