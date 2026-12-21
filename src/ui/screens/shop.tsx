// Carsai LMS — loja de cosméticos (aluno) + administração da loja
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtMoney } from '@/ui/data'
import { Btn, Chip, Fio, Empty, Loading, Panel, Field, Input, Select, Stat, Tabs, cx } from '@/ui/pieces'
import { ShoppingBag, Package, Sparkles } from 'lucide-react'

interface ShopItem {
  id: string
  name: string
  kind: 'tag' | 'frame' | 'bundle'
  price: number
  currency?: string
  style?: string
  active?: boolean
  owned?: boolean
}

export function ShopPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [items, setItems] = useState<ShopItem[]>([])
  const [bundles, setBundles] = useState<ShopItem[]>([])
  const [points, setPoints] = useState<number>(0)
  const [tab, setTab] = useState<'tag' | 'frame' | 'bundle'>('tag')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const load = () => {
    api.view<ShopItem[]>('shop_stock').then((r) => setItems((r.data as ShopItem[]) || [])).catch(() => setItems([]))
    api.view<ShopItem[]>('shop_bundles').then((r) => setBundles((r.data as ShopItem[]) || [])).catch(() => setBundles([]))
    api.view<{ points: number }>('my_gamification').then((r) => setPoints(Number(r.data?.points || 0))).catch(() => {})
    setLoading(false)
  }
  useEffect(() => { load() }, [])
  const buy = async (it: ShopItem) => {
    if (!profile) return
    setBusy(it.id)
    try {
      if (it.kind === 'bundle') await api.shopBundle(it.id)
      else await api.shop('purchase', it.id, true)
      toast.success(t('shop.bought') || 'Comprado e equipado')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy('') }
  }
  const equip = async (it: ShopItem, on: boolean) => {
    setBusy(it.id)
    try {
      await api.shop('equip', it.id, on)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy('') }
  }
  if (loading) return <Loading />
  const byKind = (k: string) => items.filter((i) => i.kind === k)
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.shop')}</span><h1 className="t-h1">{t('shop.title') || 'Loja'}</h1></div>
        <Chip tone="amber"><Sparkles size={12} />{points} pts</Chip>
      </div>
      <Tabs on={tab} onChange={(id) => setTab(id as 'frame' | 'tag' | 'bundle')} tabs={[
        { id: 'tag', label: t('shop.tags') || 'Etiquetas' },
        { id: 'frame', label: t('shop.frames') || 'Molduras' },
        { id: 'bundle', label: t('shop.bundles') || 'Pacotes' },
      ]} />
      <div className="mt-4 grid grid-3">
        {(tab === 'bundle' ? bundles : byKind(tab)).map((it) => (
          <div key={it.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="row-between">
              <b style={{ fontFamily: 'var(--serif)' }}>{it.name}</b>
              {it.owned ? <Chip tone="olive">{t('shop.owned') || 'Tens'}</Chip> : null}
            </div>
            {/* pré-visualização do cosmético */}
            <div style={{ border: '1px dashed var(--line-strong)', borderRadius: 3, padding: 14, textAlign: 'center' }}>
              {it.kind === 'tag'
                ? <span className="chip" style={it.style ? { background: it.style } : undefined}>{it.name}</span>
                : it.kind === 'frame'
                  ? <span className="avatar" style={{ border: `3px solid ${it.style || 'var(--coral)'}`, width: 44, height: 44 }}>✦</span>
                  : <span className="chip chip-amber"><Sparkles size={11} />{it.name}</span>}
            </div>
            <div className="row-between" style={{ marginTop: 'auto' }}>
              <b className="price">{fmtMoney(it.price, it.currency || 'MZN')}</b>
              {it.owned
                ? <Btn v="out" sm loading={busy === it.id} onClick={() => void equip(it, !it.active)}>{it.active ? (t('shop.unequip') || 'Guardar') : (t('shop.equip') || 'Equipar')}</Btn>
                : <Btn v="coral" sm loading={busy === it.id} onClick={() => void buy(it)}>{t('shop.buy') || 'Comprar'}</Btn>}
            </div>
          </div>
        ))}
        {(tab === 'bundle' ? bundles : byKind(tab)).length === 0 && <Empty title={t('shop.emptyKind') || 'Nada nesta categoria por agora'} icon={<ShoppingBag size={26} />} />}
      </div>
    </>
  )
}

export function ShopAdmin() {
  const { t } = useI18n()
  const [items, setItems] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<ShopItem> | null>(null)
  const load = () => {
    api.data<ShopItem[]>({ op: 'select', table: 'shop_items', order: { col: 'created_at', ascending: false } })
      .then((r) => setItems((r.data as ShopItem[]) || [])).catch(() => setItems([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.name?.trim()) { toast.error(t('c.required') || 'Nome obrigatório'); return }
    try {
      const payload = { name: edit.name, kind: edit.kind || 'tag', price: Number(edit.price || 0), currency: 'MZN', style: edit.style || null }
      if (edit.id) await api.data({ op: 'update', table: 'shop_items', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'shop_items', payload })
      toast.success(t('c.saved'))
      setEdit(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.shop')}</span><h1 className="t-h1">{t('shop.admin') || 'Loja'}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})}>{t('c.new') || 'Novo artigo'}</Btn>
      </div>
      <div className="tbl-wrap"><table className="tbl">
        <thead><tr><th>{t('shop.item') || 'Artigo'}</th><th>{t('shop.kind') || 'Tipo'}</th><th style={{ textAlign: 'right' }}>{t('pa.amount')}</th><th style={{ textAlign: 'right' }}></th></tr></thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td className="strong">{i.name}</td>
              <td><Chip>{i.kind}</Chip></td>
              <td className="num" style={{ textAlign: 'right' }}>{fmtMoney(i.price, i.currency || 'MZN')}</td>
              <td style={{ textAlign: 'right' }}><Btn v="out" sm onClick={() => setEdit(i)}>{t('c.edit')}</Btn></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {edit && (
        <Panel title={edit.id ? (t('c.edit')) : (t('c.new'))} style={{ marginTop: 20 }}>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={t('shop.name') || 'Nome'}><Input value={edit.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label={t('shop.kind')}>
              <Select value={edit.kind || 'tag'} onChange={(e) => setEdit({ ...edit, kind: e.target.value as ShopItem['kind'] })}>
                <option value="tag">tag</option><option value="frame">frame</option><option value="bundle">bundle</option>
              </Select>
            </Field>
            <Field label={t('pa.amount') || 'Preço (MZN)'}><Input type="number" value={edit.price ?? 0} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) || 0 })} /></Field>
            <Field label={t('shop.style') || 'Estilo (cor/hex)'} hint={t('shop.styleHint') || 'Ex.: #F06A4E'}><Input value={edit.style || ''} onChange={(e) => setEdit({ ...edit, style: e.target.value })} /></Field>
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

void Package
void cx
void Fio
void Stat
