// Carsai Academy — controlo: analytics da plataforma e administração de base
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { fmtDate, fmtDateTime } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Stat, Select, Input, Field, SearchBox, cx, useConfirm } from '@/ui/pieces'
import { BarChart3, Database, RefreshCw } from 'lucide-react'

export function AnalyticsPage() {
  const { t } = useI18n()
  const [d, setD] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<Record<string, unknown>>('analytics').then((r) => setD(r.data as Record<string, unknown>)).catch(() => setD(null)).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  if (!d) return <Empty title={t('an.empty') || 'Sem dados de analytics'} icon={<BarChart3 size={26} />} />
  const entries = Object.entries(d).filter(([, v]) => typeof v === 'number' || typeof v === 'string')
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.analytics')}</span><h1 className="t-h1">{t('an.title') || 'Analítica'}</h1></div></div>
      <div className="stat-row mb-6">
        {entries.slice(0, 8).map(([k, v], i) => (
          <Stat key={k} n={typeof v === 'number' ? v.toLocaleString('pt-PT') : String(v)} label={k.replace(/_/g, ' ')} tone={i % 4 === 0 ? undefined : i % 4 === 1 ? 'olive' : i % 4 === 2 ? 'lav' : 'amber'} />
        ))}
      </div>
      {entries.length === 0 && <Empty title={t('an.empty')} />}
    </>
  )
}

export function DatabaseAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [tables, setTables] = useState<string[]>([])
  const [sel, setSel] = useState('')
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.adminDb<{ name: string }[]>('tables').then((r) => {
      const list = ((r.data as { name: string }[]) || []).map((x) => x.name)
      setTables(list)
      if (list[0]) setSel(list[0])
    }).catch(() => setTables([])).finally(() => setLoading(false))
  }, [])
  useEffect(() => {
    if (!sel) return
    setRows([])
    api.adminDb<Array<Record<string, unknown>>>('browse', { table: sel, limit: 100 }).then((r) => setRows((r.data as Array<Record<string, unknown>>) || [])).catch(() => setRows([]))
  }, [sel])
  const view = rows.filter((r) => !q.trim() || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()))
  const del = async (id: string) => {
    if (!await confirm(t('db.deleteRow') || 'Apagar esta linha?', undefined, true)) return
    try {
      await api.adminDb('delete', { table: sel, id })
      setRows(rows.filter((r) => String(r.id) !== id))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.database')}</span><h1 className="t-h1">{t('db.title') || 'Base de dados'}</h1></div>
        <div className="page-actions">
          <Select value={sel} onChange={(e) => setSel(e.target.value)} style={{ minWidth: 200 }}>
            {tables.map((tb) => <option key={tb} value={tb}>{tb}</option>)}
          </Select>
        </div>
      </div>
      <div style={{ maxWidth: 340, marginBottom: 14 }}><SearchBox value={q} onChange={setQ} /></div>
      <div className="panel"><div className="panel-head"><b className="panel-title">{sel}</b><Chip>{rows.length} linhas</Chip></div>
        <div className="panel-body-tight" style={{ overflowX: 'auto' }}>
          {view.length === 0 ? <p className="t-small">—</p> : (
            <table className="tbl" style={{ minWidth: 480 }}>
              <thead><tr><th>id</th><th>dados</th><th></th></tr></thead>
              <tbody>
                {view.slice(0, 50).map((r) => (
                  <tr key={String(r.id)}>
                    <td className="num">{String(r.id || '—').slice(0, 12)}</td>
                    <td style={{ maxWidth: 420, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.78rem' }}>{JSON.stringify(r).slice(0, 160)}</td>
                    <td><Btn v="danger" sm onClick={() => void del(String(r.id))}>{t('c.delete')}</Btn></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}

void cx
void Field
void Input
void RefreshCw
void fmtDate
void fmtDateTime
void Database
