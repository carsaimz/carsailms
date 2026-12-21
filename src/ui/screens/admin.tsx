// Carsai LMS — área de administração (todas as páginas de gestão).
// Base: vistas /api/views existentes + operações /api/data; nada de lógica nova
// no servidor. Componentes partilhados: AdminHead, DataTable, CrudEditor.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate, fmtDateTime, fmtMoney, selectRows, insertRow, updateRows, deleteRows } from '@/ui/data'
import type { CourseLite } from '@/ui/course-bits'
import {
  Btn, Chip, Empty, Loading, Panel, Stat, Field, Input, Textarea, Select, SearchBox,
  Tabs, useConfirm, Modal, cx, Avatar, Pager, Meter,
} from '@/ui/pieces'
import { Users, BookOpen, Wallet, Award, ScrollText, Plus, Mail, Send, Bug, Check, X, Megaphone } from 'lucide-react'

/* ─── ajuda comum ─── */
function AdminHead({ k, title, actions }: { k: string; title?: string; actions?: React.ReactNode }) {
  return (
    <div className="page-head">
      <div><span className="t-meta">{k}</span><h1 className="t-h1">{title}</h1></div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  )
}

interface Col { key: string; label: string; render?: (row: Record<string, unknown>) => React.ReactNode; num?: boolean; w?: string }

function DataTable({ rows, cols, empty, onRowClick }: {
  rows: Array<Record<string, unknown>>
  cols: Col[]
  empty?: React.ReactNode
  onRowClick?: (row: Record<string, unknown>) => void
}) {
  return rows.length === 0 ? (empty || <Empty title="—" />) : (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr>{cols.map((c) => <th key={c.key} style={{ textAlign: c.num ? 'right' : 'left', width: c.w }}>{c.label}</th>)}</tr></thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={String(r.id || i)} style={onRowClick ? { cursor: 'pointer' } : undefined} onClick={() => onRowClick?.(r)}>
            {cols.map((c) => (
              <td key={c.key} className={c.num ? 'num' : undefined} style={{ textAlign: c.num ? 'right' : undefined }}>
                {c.render ? c.render(r) : <span className={c.key === cols[0].key ? 'strong' : undefined}>{String(r[c.key] ?? '—')}</span>}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table></div>
  )
}

/* ═══════════════ Painel ═══════════════ */
export function AdminDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [d, setD] = useState<{
    users?: number; students?: number; instructors?: number; courses?: number; certificates?: number
    pending_payments?: number; open_tickets?: number; revenue?: number
  } | null>(null)
  useEffect(() => {
    api.view<typeof d>('admin_dashboard').then((r) => setD(r.data as typeof d)).catch(() => setD(null))
  }, [])
  if (!d) return <Loading />
  const quick: Array<{ label: string; k: string; go: string; icon: React.ReactNode }> = [
    { label: t('n.users'), k: 'ad.qUsers', go: 'admin/users', icon: <Users size={16} /> },
    { label: t('n.coursesMgmt'), k: 'ad.qCourses', go: 'admin/courses', icon: <BookOpen size={16} /> },
    { label: t('n.payments'), k: 'ad.qPayments', go: 'admin/payments', icon: <Wallet size={16} /> },
    { label: t('n.certificates'), k: 'ad.qCerts', go: 'admin/certificates', icon: <Award size={16} /> },
    { label: t('n.logs'), k: 'ad.qLogs', go: 'admin/logs', icon: <ScrollText size={16} /> },
    { label: t('er.nav'), k: 'ad.qErrors', go: 'admin/errors', icon: <Bug size={16} /> },
  ]
  return (
    <>
      <AdminHead k={t('n.dashboard')} title={t('ad.title') || 'Administração'} />
      <div className="stat-row mb-6">
        <Stat n={d.users ?? 0} label={t('ad.users') || 'Contas'} hint={`${d.students ?? 0} ${t('ad.studentsShort') || 'estudantes'} · ${d.instructors ?? 0} ${t('ad.instructorsShort') || 'formadores'}`} />
        <Stat n={d.courses ?? 0} label={t('h.mCourses')} tone="olive" />
        <Stat n={d.certificates ?? 0} label={t('h.mCerts')} tone="lav" />
        <Stat n={d.revenue != null ? fmtMoney(Number(d.revenue)) : '—'} label={t('ad.revenue') || 'Receita'} tone="amber" hint={d.pending_payments ? `${d.pending_payments} ${t('ad.pendingShort') || 'pendentes'}` : undefined} />
      </div>
      <Fio3 title={t('ad.quick') || 'Atalhos'} />
      <div className="grid grid-3">
        {quick.map((q) => (
          <button key={q.go} className="card card-hov card-pad row" style={{ gap: 12, textAlign: 'left' }} onClick={() => navigate(q.go)}>
            <span style={{ color: 'var(--coral-ink)' }}>{q.icon}</span>
            <b style={{ fontSize: '0.92rem' }}>{q.label}</b>
          </button>
        ))}
      </div>
      {(d.open_tickets ?? 0) > 0 && (
        <div className="mt-6"><div className="callout"><b>{d.open_tickets} {t('ad.openTickets') || 'pedidos de suporte abertos'}</b> — <button className="btn-link" onClick={() => navigate('admin/tickets')}>{t('ad.openTicketsGo') || 'tratar agora'}</button></div></div>
      )}
    </>
  )
}

function Fio3({ title }: { title: string }) {
  return <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h2 className="fio-title">{title}</h2></div>
}

/* ═══════════════ Utilizadores ═══════════════ */
export function UsersAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [pwdFor, setPwdFor] = useState<{ id: string; email?: string } | null>(null)
  const [pwd, setPwd] = useState('')
  const load = () => {
    api.view<typeof rows>('users_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const view = rows.filter((r) => !q.trim() || `${r.full_name} ${r.email} ${r.role}`.toLowerCase().includes(q.toLowerCase()))
  const setRole = async (id: string, role: string) => {
    try {
      await updateRows('profiles', [{ op: 'eq', col: 'id', val: id }], { role })
      toast.success(t('c.saved'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const remove = async (id: string, email: string) => {
    if (!await confirm({ title: t('au.deleteQ') || `Apagar a conta de ${email}?`, body: t('au.deleteHint') || 'Esta acção remove o acesso e os dados pessoais.', danger: true })) return
    try {
      await deleteRows('profiles', [{ op: 'eq', col: 'id', val: id }])
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const resetPwd = async () => {
    if (!pwdFor) return
    try {
      await api.auth('admin_set_password', { user_id: pwdFor.id, password: pwd })
      toast.success(t('au.pwdChanged'))
      setPwdFor(null)
      setPwd('')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.users')} title={t('au.title') || 'Utilizadores'} />
      <div style={{ maxWidth: 340, marginBottom: 16 }}><SearchBox value={q} onChange={setQ} placeholder={t('au.search') || 'Nome, e-mail ou função…'} /></div>
      <DataTable
        rows={view.slice(0, 100)}
        empty={<Empty title={t('au.none') || 'Sem contas'} />}
        cols={[
          { key: 'full_name', label: t('c.name'), render: (r) => <span className="row" style={{ gap: 8 }}><Avatar name={String(r.full_name || r.email || '?')} size={26} /><b>{String(r.full_name || r.email || '—')}</b></span> },
          { key: 'email', label: 'E-mail' },
          { key: 'role', label: t('au.role') || 'Função', render: (r) => (
            <Select value={String(r.role || 'student')} onChange={(e) => void setRole(String(r.id), e.target.value)} style={{ minWidth: 120, padding: '4px 26px 4px 8px' }}>
              <option value="student">student</option><option value="instructor">instructor</option><option value="admin">admin</option>
            </Select>
          ) },
          { key: 'created_at', label: t('au.since') || 'Desde', render: (r) => fmtDate(String(r.created_at || '')) },
          { key: 'act', label: '', render: (r) => (
            <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
              <Btn v="out" sm onClick={(e) => { e.stopPropagation(); setPwdFor({ id: String(r.id), email: String(r.email) }) }}>{t('au.pwd') || 'Senha'}</Btn>
              <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void remove(String(r.id), String(r.email || '')) }}>{t('c.delete')}</Btn>
            </span>
          ) },
        ]}
      />
      <Modal open={!!pwdFor} onClose={() => setPwdFor(null)} title={t('au.setPwd') || 'Definir palavra-passe'} foot={<><Btn v="ghost" onClick={() => setPwdFor(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void resetPwd()}>{t('c.save')}</Btn></>}>
        <p className="t-small">{pwdFor?.email}</p>
        <Field label={t('c.password')}><Input type="text" value={pwd} onChange={(e) => setPwd(e.target.value)} placeholder="mínimo 8 caracteres" /></Field>
      </Modal>
    </>
  )
}

/* ═══════════════ Formadores ═══════════════ */
export function InstructorsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('admin_instructors').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.instructorsMgmt')} title={t('ai.title') || 'Formadores'} />
      <DataTable rows={rows} empty={<Empty title={t('ai.none') || 'Sem formadores'} />}
        cols={[
          { key: 'full_name', label: t('c.name') },
          { key: 'email', label: 'E-mail' },
          { key: 'courses', label: t('h.mCourses'), num: true },
          { key: 'students', label: t('c.students'), num: true },
          { key: 'rating', label: t('id.rating'), num: true, render: (r) => Number(r.rating || 0).toFixed(1) },
        ]} />
    </>
  )
}

/* ═══════════════ Equipa ═══════════════ */
export function TeamAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; name: string; role?: string; photo_base64?: string }>>([])
  const [edit, setEdit] = useState<Partial<{ id: string; name: string; role: string }> | null>(null)
  const load = () => {
    selectRows('team_members', { order: { col: 'sort', ascending: true } }).then((r) => setRows(r.rows as typeof rows)).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.name?.trim()) { toast.error(t('c.required')); return }
    try {
      if (edit.id) await updateRows('team_members', [{ op: 'eq', col: 'id', val: edit.id }], { name: edit.name, role: edit.role })
      else await insertRow('team_members', { name: edit.name, role: edit.role })
      setEdit(null); load(); toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <>
      <AdminHead k={t('ad.team')} title={t('team.adminTitle') || 'Equipa'} actions={<Btn v="coral" onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('team.new')}</Btn>} />
      {rows.length === 0 ? <Empty title={t('team.empty')} /> : (
        <div className="grid grid-4">
          {rows.map((m) => (
            <div key={m.id} className="card card-pad" style={{ textAlign: 'center' }}>
              <Avatar name={m.name} src={m.photo_base64} size={52} tone="coral" />
              <div style={{ fontWeight: 700, marginTop: 10 }}>{m.name}</div>
              <div className="t-tiny">{m.role}</div>
              <Btn v="out" sm style={{ marginTop: 8 }} onClick={() => setEdit(m)}>{t('team.edit')}</Btn>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t('team.edit')} foot={<><Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn></>}>
        <Field label={t('c.name')} className="mb-2"><Input value={edit?.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
        <Field label={t('team.roleTitle') || 'Função'}><Input value={edit?.role || ''} onChange={(e) => setEdit({ ...edit, role: e.target.value })} /></Field>
      </Modal>
    </>
  )
}

/* ═══════════════ Cursos ═══════════════ */
export function CoursesAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('courses_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const view = rows.filter((r) => !q.trim() || String(r.title || '').toLowerCase().includes(q.toLowerCase()))
  const setStatus = async (id: string, status: string) => {
    try { await updateRows('courses', [{ op: 'eq', col: 'id', val: id }], { status }); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const remove = async (id: string, title: string) => {
    if (!await confirm({ title: t('ac.deleteQ') || `Apagar «${title}»?`, danger: true })) return
    try { await deleteRows('courses', [{ op: 'eq', col: 'id', val: id }]); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.coursesMgmt')} title={t('ac.title') || 'Cursos'} />
      <div style={{ maxWidth: 340, marginBottom: 16 }}><SearchBox value={q} onChange={setQ} /></div>
      <DataTable
        rows={view.slice(0, 100)}
        empty={<Empty title={t('ac.none') || 'Sem cursos'} icon={<BookOpen size={26} />} />}
        cols={[
          { key: 'title', label: t('ic.title') },
          { key: 'instructor_name', label: t('ac.instructor') || 'Formador' },
          { key: 'status', label: t('pa.status'), render: (r) => (
            <Select value={String(r.status || 'draft')} onChange={(e) => void setStatus(String(r.id), e.target.value)} style={{ minWidth: 120, padding: '4px 26px 4px 8px' }}>
              <option value="draft">{t('ic.draft')}</option><option value="published">{t('ic.published')}</option><option value="archived">{t('ic.archived')}</option>
            </Select>
          ) },
          { key: 'price', label: t('pa.amount'), num: true, render: (r) => fmtMoney(Number(r.price || 0), String(r.currency || 'MZN')) },
          { key: 'act', label: '', render: (r) => <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void remove(String(r.id), String(r.title)) }}>{t('c.delete')}</Btn> },
        ]} />
    </>
  )
}

/* ═══════════════ Aulas / Testes ═══════════════ */
export function LessonsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('lessons', { order: { col: 'created_at', ascending: false }, limit: 300 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.lessons')} title={t('al.title') || 'Aulas (todas)'} />
      <DataTable rows={rows.slice(0, 150)} empty={<Empty title={t('al.none') || 'Sem aulas'} />}
        cols={[
          { key: 'title', label: t('il.titleF') },
          { key: 'lesson_type', label: t('il.type'), render: (r) => <Chip>{String(r.lesson_type || 'video')}</Chip> },
          { key: 'course_id', label: t('gr.course') },
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDate(String(r.created_at || '')) },
        ]} />
    </>
  )
}

export function QuizzesAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('quizzes', { order: { col: 'created_at', ascending: false }, limit: 200 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.quizzes')} title={t('qz.plural')} />
      <DataTable rows={rows.slice(0, 150)} empty={<Empty title={t('qz.none')} />}
        cols={[
          { key: 'title', label: t('qz.title') },
          { key: 'passing_score', label: t('qz.passing'), num: true, render: (r) => `${Number(r.passing_score ?? 70)}%` },
          { key: 'course_id', label: t('gr.course') },
        ]} />
    </>
  )
}

/* ═══════════════ Categorias ═══════════════ */
export function CategoriesAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; name: string }>>([])
  const [name, setName] = useState('')
  const load = () => {
    selectRows('categories', { order: { col: 'name', ascending: true } }).then((r) => setRows(r.rows as typeof rows)).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [])
  const add = async () => {
    if (!name.trim()) return
    try { await insertRow('categories', { name: name.trim() }); setName(''); load(); toast.success(t('c.saved')) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const remove = async (id: string) => {
    try { await deleteRows('categories', [{ op: 'eq', col: 'id', val: id }]); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <>
      <AdminHead k={t('n.categories')} title={t('cat.title') || 'Categorias'} />
      <Panel>
        <div className="row" style={{ gap: 8 }}>
          <Input className="grow" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('cat.newPh') || 'Nova categoria…'} onKeyDown={(e) => { if (e.key === 'Enter') void add() }} />
          <Btn v="ink" onClick={() => void add()}>{t('c.add') || 'Adicionar'}</Btn>
        </div>
        <div className="stack mt-4" style={{ gap: 0 }}>
          {rows.map((c) => (
            <div key={c.id} className="list-row">
              <span className="cat-block" style={{ background: 'var(--coral)' }} />
              <b className="grow">{c.name}</b>
              <Btn v="ghost" sm onClick={() => void remove(c.id)}>{t('c.delete')}</Btn>
            </div>
          ))}
        </div>
      </Panel>
    </>
  )
}

/* ═══════════════ Pagamentos ═══════════════ */
export function PaymentsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('payments_full').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const act = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.paymentsApprove({ payment_id: id, action })
      toast.success(action === 'approve' ? (t('pa.approved') || 'Aprovado') : (t('pa.rejected') || 'Rejeitado'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.payments')} title={t('ap.title') || 'Pagamentos'} />
      <DataTable
        rows={rows.slice(0, 120)}
        empty={<Empty title={t('pa.none')} icon={<Wallet size={26} />} />}
        cols={[
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDateTime(String(r.created_at || '')) },
          { key: 'user_name', label: t('gr.student') },
          { key: 'course_title', label: t('gr.course') },
          { key: 'method', label: t('pa.method') },
          { key: 'amount', label: t('pa.amount'), num: true, render: (r) => fmtMoney(Number(r.amount || 0), String(r.currency || 'MZN')) },
          { key: 'status', label: t('pa.status'), render: (r) => <Chip tone={r.status === 'approved' || r.status === 'paid' ? 'olive' : r.status === 'pending' ? 'amber' : 'coral'}>{String(r.status || '—')}</Chip> },
          { key: 'act', label: '', render: (r) => String(r.status) === 'pending' ? (
            <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
              <Btn v="out" sm onClick={(e) => { e.stopPropagation(); void act(String(r.id), 'approve') }} icon={<Check size={12} />} aria-label="aprovar">{''}</Btn>
              <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void act(String(r.id), 'reject') }} icon={<X size={12} />} aria-label="rejeitar">{''}</Btn>
            </span>
          ) : null },
        ]} />
    </>
  )
}

/* ═══════════════ Cupons ═══════════════ */
export function CouponsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [edit, setEdit] = useState<Partial<{ id: string; code: string; percent: number; active: boolean }> | null>(null)
  const load = () => {
    api.view<typeof rows>('coupons_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.code?.trim()) { toast.error(t('c.required')); return }
    try {
      const payload = { code: edit.code.toUpperCase(), discount_percent: Number(edit.percent || 0), active: edit.active ?? true }
      if (edit.id) await updateRows('coupons', [{ op: 'eq', col: 'id', val: edit.id }], payload)
      else await insertRow('coupons', payload)
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <>
      <AdminHead k={t('n.coupons')} title={t('cp.title') || 'Cupons'} actions={<Btn v="coral" onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('c.new')}</Btn>} />
      <DataTable rows={rows} empty={<Empty title={t('cp.none') || 'Sem cupons'} />}
        cols={[
          { key: 'code', label: t('cp.code'), render: (r) => <b>{String(r.code)}</b> },
          { key: 'discount_percent', label: t('cp.discount'), num: true, render: (r) => `${Number(r.discount_percent || 0)}%` },
          { key: 'active', label: t('pa.status'), render: (r) => <Chip tone={r.active ? 'olive' : undefined}>{r.active ? 'activo' : 'inactivo'}</Chip> },
          { key: 'act', label: '', render: (r) => <Btn v="out" sm onClick={(e) => { e.stopPropagation(); setEdit({ id: String(r.id), code: String(r.code), percent: Number(r.discount_percent || 0), active: !!r.active }) }}>{t('c.edit')}</Btn> },
        ]} />
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t('cp.title')} foot={<><Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn></>}>
        <Field label={t('cp.code')} className="mb-2"><Input value={edit?.code || ''} onChange={(e) => setEdit({ ...edit, code: e.target.value.toUpperCase() })} /></Field>
        <Field label={t('cp.discount')}><Input type="number" min={1} max={100} value={edit?.percent ?? 10} onChange={(e) => setEdit({ ...edit, percent: Number(e.target.value) || 0 })} /></Field>
      </Modal>
    </>
  )
}

/* ═══════════════ Certificados ═══════════════ */
export function CertificatesAdmin() {
  const { t } = useI18n()
  const [tab, setTab] = useState('issued')
  return (
    <>
      <AdminHead k={t('n.certificates')} title={t('cert.adminTitle') || 'Certificados'} />
      <Tabs on={tab} onChange={setTab} tabs={[
        { id: 'issued', label: t('cert.issued') || 'Emitidos' },
        { id: 'eligible', label: t('cert.eligible') || 'Elegíveis' },
      ]} />
      <div className="mt-4">{tab === 'issued' ? <IssuedCerts /> : <EligibleCerts />}</div>
    </>
  )
}
function IssuedCerts() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('certificates_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <DataTable rows={rows.slice(0, 100)} empty={<Empty title={t('cert.none')} icon={<Award size={26} />} />}
      cols={[
        { key: 'serial', label: t('verify.serial'), render: (r) => <b>{String(r.serial || '—')}</b> },
        { key: 'student_name', label: t('verify.student') },
        { key: 'course_title', label: t('gr.course') },
        { key: 'issued_at', label: t('verify.issued'), render: (r) => fmtDate(String(r.issued_at || '')) },
      ]} />
  )
}
function EligibleCerts() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('certificates_eligible').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const issue = async (r: Record<string, unknown>) => {
    try {
      await api.certIssue({ user_id: String(r.user_id || r.student_id), course_id: String(r.course_id) })
      toast.success(t('cert.issuedOk') || 'Certificado emitido')
      api.view<typeof rows>('certificates_eligible').then((x) => setRows((x.data as typeof rows) || [])).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <DataTable rows={rows.slice(0, 100)} empty={<Empty title={t('cert.noEligible') || 'Nenhum estudante elegível'} />}
      cols={[
        { key: 'student_name', label: t('verify.student') },
        { key: 'course_title', label: t('gr.course') },
        { key: 'avg', label: t('igb.avg'), num: true, render: (r) => `${Number(r.avg ?? r.final_grade ?? 0).toFixed(0)}%` },
        { key: 'act', label: '', render: (r) => <Btn v="coral" sm onClick={(e) => { e.stopPropagation(); void issue(r) }}>{t('cert.issue') || 'Emitir'}</Btn> },
      ]} />
  )
}

/* ═══════════════ Comunidade: posts, comentários, Q&A, testemunhos ═══════════════ */
export function PostsAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('posts_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const toggle = async (r: Record<string, unknown>) => {
    try {
      const next = r.published ? false : true
      await updateRows('posts', [{ op: 'eq', col: 'id', val: String(r.id) }], { published: next })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const remove = async (id: string, title: string) => {
    if (!await confirm({ title: t('apost.deleteQ') || `Apagar «${title}»?`, danger: true })) return
    try { await deleteRows('posts', [{ op: 'eq', col: 'id', val: id }]); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.posts')} title={t('apost.title') || 'Publicações'} />
      <DataTable rows={rows.slice(0, 100)} empty={<Empty title={t('apost.none') || 'Sem publicações'} />}
        cols={[
          { key: 'title', label: t('apost.title') },
          { key: 'author_name', label: t('apost.author') || 'Autor' },
          { key: 'published', label: t('pa.status'), render: (r) => <Chip tone={r.published ? 'olive' : 'amber'}>{r.published ? 'publicado' : 'rascunho'}</Chip> },
          { key: 'act', label: '', render: (r) => (
            <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
              <Btn v="out" sm onClick={(e) => { e.stopPropagation(); void toggle(r) }}>{r.published ? (t('apost.unpublish') || 'Despublicar') : (t('apost.publish') || 'Publicar')}</Btn>
              <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void remove(String(r.id), String(r.title || '')) }}>{t('c.delete')}</Btn>
            </span>
          ) },
        ]} />
    </>
  )
}

export function CommentsAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('comments_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const remove = async (id: string) => {
    if (!await confirm({ title: t('acm.deleteQ') || 'Apagar o comentário?', danger: true })) return
    try { await deleteRows('comments', [{ op: 'eq', col: 'id', val: id }]); setRows(rows.filter((r) => r.id !== id)) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.comments')} title={t('acm.title') || 'Comentários'} />
      <DataTable rows={rows.slice(0, 120)} empty={<Empty title={t('acm.none') || 'Sem comentários'} />}
        cols={[
          { key: 'user_name', label: t('au.name') || 'Autor' },
          { key: 'body', label: t('ct.message'), render: (r) => String(r.body || '').slice(0, 120) },
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDate(String(r.created_at || '')) },
          { key: 'act', label: '', render: (r) => <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void remove(String(r.id)) }}>{t('c.delete')}</Btn> },
        ]} />
    </>
  )
}

export function QAModerationPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const [answerFor, setAnswerFor] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  useEffect(() => {
    api.view<typeof rows>('qa_moderation').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const send = async () => {
    if (!answerFor || !answer.trim()) return
    try {
      await updateRows('lesson_qa', [{ op: 'eq', col: 'id', val: answerFor }], { answer: answer.trim(), answered_by: 'admin' })
      toast.success(t('c.saved'))
      setAnswerFor(null); setAnswer('')
      api.view<typeof rows>('qa_moderation').then((x) => setRows((x.data as typeof rows) || [])).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('qaMod.title')} title={t('qaMod.title2') || 'Moderação Q&A'} />
      <DataTable rows={rows.slice(0, 120)} empty={<Empty title={t('qaMod.none') || 'Sem dúvidas por moderar'} />}
        cols={[
          { key: 'question', label: t('qaMod.question') || 'Pergunta', render: (r) => String(r.question || '').slice(0, 100) },
          { key: 'user_name', label: t('au.name') },
          { key: 'answer', label: t('qa.answer'), render: (r) => r.answer ? String(r.answer).slice(0, 80) : <Chip tone="amber">{t('qaMod.pending') || 'pendente'}</Chip> },
          { key: 'act', label: '', render: (r) => <Btn v="out" sm onClick={(e) => { e.stopPropagation(); setAnswerFor(String(r.id)) }}>{t('qaMod.answer') || 'Responder'}</Btn> },
        ]} />
      <Modal open={!!answerFor} onClose={() => setAnswerFor(null)} title={t('qaMod.answer')} foot={<><Btn v="ghost" onClick={() => setAnswerFor(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void send()}>{t('c.send')}</Btn></>}>
        <Field label={t('qa.answer')}><Textarea value={answer} onChange={(e) => setAnswer(e.target.value)} autoFocus /></Field>
      </Modal>
    </>
  )
}

export function TestimonialsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    selectRows('testimonials', { order: { col: 'created_at', ascending: false }, limit: 100 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const approve = async (r: Record<string, unknown>) => {
    try { await updateRows('testimonials', [{ op: 'eq', col: 'id', val: String(r.id) }], { approved: !r.approved }); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.testimonials')} title={t('ad.testimonials') || 'Depoimentos'} />
      <DataTable rows={rows} empty={<Empty title={t('ts.empty')} />}
        cols={[
          { key: 'name', label: t('au.name') },
          { key: 'quote', label: t('ts.title'), render: (r) => String(r.quote || r.content || '').slice(0, 120) },
          { key: 'approved', label: t('pa.status'), render: (r) => <Chip tone={r.approved ? 'olive' : 'amber'}>{r.approved ? 'aprovado' : 'pendente'}</Chip> },
          { key: 'act', label: '', render: (r) => <Btn v="out" sm onClick={(e) => { e.stopPropagation(); void approve(r) }}>{r.approved ? (t('apost.unpublish') || 'Despublicar') : (t('at.approve') || 'Aprovar')}</Btn> },
        ]} />
    </>
  )
}

/* ═══════════════ Chatbot ═══════════════ */
export function ChatbotAdmin() {
  const { t } = useI18n()
  const [tab, setTab] = useState('logs')
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const [test, setTest] = useState('')
  const [testing, setTesting] = useState(false)
  const load = () => {
    api.view<typeof rows>('chat_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const runTest = async () => {
    setTesting(true)
    try {
      const r = await api.chatTest()
      toast.success(`${t('cb.ok') || 'Motor a responder'} — ${String((r as { provider?: string }).provider || '—')}`)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setTesting(false) }
  }
  return (
    <>
      <AdminHead k={t('ad.chatbotLog')} title={t('cb.title') || 'Assistente'} actions={<Btn v="coral" loading={testing} onClick={() => void runTest()}>{t('cb.test') || 'Testar motor'}</Btn>} />
      <Tabs on={tab} onChange={setTab} tabs={[{ id: 'logs', label: t('cb.logs') || 'Registo' }]} />
      <div className="mt-4">
        <DataTable rows={rows.slice(0, 100)} empty={<Empty title={t('cb.none') || 'Sem conversas registadas'} />}
          cols={[
            { key: 'question', label: t('cb.q') || 'Pergunta', render: (r) => String(r.question || r.message || '').slice(0, 100) },
            { key: 'reply', label: t('cb.a') || 'Resposta', render: (r) => String(r.reply || r.answer || '').slice(0, 100) },
            { key: 'created_at', label: t('pa.date'), render: (r) => fmtDateTime(String(r.created_at || '')) },
          ]} />
      </div>
    </>
  )
}

/* ═══════════════ Gamificação / Conquistas / Mérito ═══════════════ */
export function GamificationAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('gamification_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('ad.gamification')} title={t('gb.title2')} />
      <DataTable rows={rows.slice(0, 100)} empty={<Empty title={t('gb.noData') || 'Sem pontos registados'} />}
        cols={[
          { key: 'user_name', label: t('au.name') },
          { key: 'points', label: t('gb.points'), num: true },
          { key: 'streak', label: t('gb.streak'), num: true },
          { key: 'completed', label: t('st.completedCount'), num: true },
        ]} />
    </>
  )
}

export function AchievementsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; name: string; description?: string; icon?: string }>>([])
  const [edit, setEdit] = useState<Partial<{ id: string; name: string; description: string }> | null>(null)
  const load = () => {
    selectRows('badges', { order: { col: 'created_at', ascending: false } }).then((r) => setRows(r.rows as typeof rows)).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.name?.trim()) { toast.error(t('c.required')); return }
    try {
      if (edit.id) await updateRows('badges', [{ op: 'eq', col: 'id', val: edit.id }], { name: edit.name, description: edit.description })
      else await insertRow('badges', { name: edit.name, description: edit.description })
      setEdit(null); load(); toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <>
      <AdminHead k={t('ad.achievements')} title={t('ach.title')} actions={<Btn v="coral" onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('c.new')}</Btn>} />
      {rows.length === 0 ? <Empty title={t('ach.noneAdmin') || 'Sem distintivos'} /> : (
        <div className="grid grid-3">
          {rows.map((b) => (
            <div key={b.id} className="card card-pad row-between" style={{ gap: 10 }}>
              <div><b style={{ fontSize: '0.92rem' }}>{b.name}</b>{b.description && <div className="t-tiny">{b.description}</div>}</div>
              <Btn v="out" sm onClick={() => setEdit(b)}>{t('c.edit')}</Btn>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t('ach.title')} foot={<><Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn></>}>
        <Field label={t('ach.name') || 'Nome'} className="mb-2"><Input value={edit?.name || ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
        <Field label={t('ach.desc') || 'Condição'}><Input value={edit?.description || ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field>
      </Modal>
    </>
  )
}

export function MeritAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('merit_rules', {}).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.merit')} title={t('merit.title') || 'Bolsas por mérito'} />
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('merit.sub') || 'Regras automáticas que reduzem ou zeram o preço para estudantes com desempenho consistente.'}</p>
      <DataTable rows={rows} empty={<Empty title={t('merit.none') || 'Sem regras configuradas'} />}
        cols={[
          { key: 'name', label: t('merit.rule') || 'Regra' },
          { key: 'kind', label: t('merit.kind') || 'Tipo' },
          { key: 'percent', label: '%', num: true, render: (r) => Number(r.percent || 0) },
        ]} />
    </>
  )
}

/* ═══════════════ Doações / Parceiros / Colaboração ═══════════════ */
export function DonationsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('donations', { order: { col: 'created_at', ascending: false }, limit: 100 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const setStatus = async (id: string, status: string) => {
    try { await updateRows('donations', [{ op: 'eq', col: 'id', val: id }], { status }); setRows(rows.map((r) => (r.id === id ? { ...r, status } : r))) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('ad.donationsMgmt')} title={t('dn.title')} />
      <DataTable rows={rows} empty={<Empty title={t('dn.none') || 'Sem doações'} />}
        cols={[
          { key: 'donor_name', label: t('dn.donor') || 'Doador', render: (r) => String(r.donor_name || r.user_name || '—') },
          { key: 'amount', label: t('pa.amount'), num: true, render: (r) => fmtMoney(Number(r.amount || 0), String(r.currency || 'MZN')) },
          { key: 'status', label: t('pa.status'), render: (r) => (
            <Select value={String(r.status || 'pending')} onChange={(e) => void setStatus(String(r.id), e.target.value)} style={{ minWidth: 120, padding: '4px 26px 4px 8px' }}>
              <option value="pending">pending</option><option value="confirmed">confirmed</option>
            </Select>
          ) },
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDate(String(r.created_at || '')) },
        ]} />
    </>
  )
}

export function PartnersAdmin() {
  const { t } = useI18n()
  const [tab, setTab] = useState('apps')
  return (
    <>
      <AdminHead k={t('n.partners')} title={t('apart.title') || 'Parceiros'} />
      <Tabs on={tab} onChange={setTab} tabs={[
        { id: 'apps', label: t('apart.apps') || 'Candidaturas' },
        { id: 'list', label: t('apart.list') || 'Parceiros activos' },
      ]} />
      <div className="mt-4">{tab === 'apps' ? <PartnerApps /> : <PartnerList />}</div>
    </>
  )
}
function PartnerApps() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('partner_applications', { order: { col: 'created_at', ascending: false }, limit: 100 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const act = async (r: Record<string, unknown>, status: string) => {
    try { await updateRows('partner_applications', [{ op: 'eq', col: 'id', val: String(r.id) }], { status }); setRows(rows.map((x) => (x.id === r.id ? { ...x, status } : x))) } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <DataTable rows={rows} empty={<Empty title={t('apart.noApps') || 'Sem candidaturas'} />}
      cols={[
        { key: 'name', label: t('c.name') },
        { key: 'email', label: 'E-mail' },
        { key: 'area', label: t('bi.area') },
        { key: 'status', label: t('pa.status'), render: (r) => <Chip tone={r.status === 'approved' ? 'olive' : r.status === 'pending' ? 'amber' : 'coral'}>{String(r.status || '—')}</Chip> },
        { key: 'act', label: '', render: (r) => String(r.status) === 'pending' ? (
          <span className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
            <Btn v="out" sm onClick={(e) => { e.stopPropagation(); void act(r, 'approved') }}>{t('apart.approve') || 'Aprovar'}</Btn>
            <Btn v="danger" sm onClick={(e) => { e.stopPropagation(); void act(r, 'rejected') }}>{t('apart.reject') || 'Recusar'}</Btn>
          </span>
        ) : null },
      ]} />
  )
}
function PartnerList() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('partners', { order: { col: 'created_at', ascending: false } }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <DataTable rows={rows} empty={<Empty title={t('pt.empty')} />}
      cols={[
        { key: 'name', label: t('c.name') },
        { key: 'site', label: 'Site' },
        { key: 'created_at', label: t('pa.date'), render: (r) => fmtDate(String(r.created_at || '')) },
      ]} />
  )
}

export function BrandLogosAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    selectRows('brand_logos', { order: { col: 'created_at', ascending: false } }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('col.title')} title={t('col.title2') || 'Colaborações'} />
      <p className="t-body mb-4">{t('col.sub') || 'Logos de parceiros e instituições mostrados em páginas públicas.'}</p>
      <DataTable rows={rows} empty={<Empty title={t('col.none') || 'Sem logos'} icon={<Megaphone size={26} />} />}
        cols={[
          { key: 'name', label: t('c.name') },
          { key: 'url', label: 'Link' },
        ]} />
    </>
  )
}

/* ═══════════════ Suporte: tickets / e-mail / notificações / mensagens ═══════════════ */
export function TicketsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [active, setActive] = useState<string | null>(null)
  const [replies, setReplies] = useState<Array<{ id: string; body: string; staff?: boolean; created_at?: string }>>([])
  const [reply, setReply] = useState('')
  const [loading, setLoading] = useState(true)
  const load = () => {
    api.view<typeof rows>('tickets_full').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    if (!active) { setReplies([]); return }
    api.view<{ replies: typeof replies }>('ticket_detail', { ticket_id: active }).then((r) => setReplies(((r.data as { replies?: typeof replies })?.replies) || [])).catch(() => setReplies([]))
  }, [active])
  const send = async () => {
    if (!active || !reply.trim()) return
    try {
      await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: active, body: reply, staff: true } })
      await updateRows('tickets', [{ op: 'eq', col: 'id', val: active }], { status: 'answered' })
      setReply('')
      api.view<{ replies: typeof replies }>('ticket_detail', { ticket_id: active }).then((r) => setReplies(((r.data as { replies?: typeof replies })?.replies) || [])).catch(() => {})
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.tickets')} title={t('tk.admin') || 'Pedidos de suporte'} />
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'start' }}>
        <DataTable
          rows={rows.slice(0, 60)}
          empty={<Empty title={t('tk.none') || 'Sem pedidos'} icon={<Mail size={26} />} />}
          onRowClick={(r) => setActive(String(r.id))}
          cols={[
            { key: 'subject', label: t('ct.subject'), render: (r) => <b>{String(r.subject || '—')}</b> },
            { key: 'status', label: t('pa.status'), render: (r) => <Chip tone={r.status === 'closed' ? 'olive' : r.status === 'answered' ? 'lav' : 'amber'}>{String(r.status || '—')}</Chip> },
            { key: 'created_at', label: t('pa.date'), render: (r) => fmtDate(String(r.created_at || '')) },
          ]} />
        <Panel title={active ? (t('tk.thread')) : (t('tk.pick') || 'Escolhe um pedido')}>
          {active ? (
            <>
              <div className="stack" style={{ gap: 10, maxHeight: 380, overflowY: 'auto' }}>
                {replies.map((r) => (
                  <div key={r.id} className="card card-pad" style={{ padding: 12, borderLeft: r.staff ? '3px solid var(--coral)' : undefined }}>
                    <div className="row-between"><b className="t-tiny">{r.staff ? (t('tk.team')) : '—'}</b><span className="t-tiny">{fmtDateTime(r.created_at)}</span></div>
                    <p className="t-body mt-1" style={{ fontSize: '0.9rem' }}>{r.body}</p>
                  </div>
                ))}
                {replies.length === 0 && <p className="t-small">—</p>}
              </div>
              <div className="row mt-3" style={{ gap: 8 }}>
                <Input className="grow" value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('tk.replyPh') || 'Resposta…'} onKeyDown={(e) => { if (e.key === 'Enter') void send() }} />
                <Btn v="ink" onClick={() => void send()}>{t('c.send')}</Btn>
              </div>
            </>
          ) : <p className="t-small">—</p>}
        </Panel>
      </div>
    </>
  )
}

export function EmailAdmin() {
  const { t } = useI18n()
  const [form, setForm] = useState({ subject: '', body: '', to: 'all' })
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (!form.subject.trim() || !form.body.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await fetch('/api/email/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      toast.success(t('em.sent') || 'Enviado')
      setForm({ subject: '', body: '', to: 'all' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <AdminHead k={t('em.title')} title={t('em.title')} />
      <Panel style={{ maxWidth: 640 }}>
        <Field label={t('em.to') || 'Destinatários'} className="mb-2">
          <Select value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>
            <option value="all">{t('em.all') || 'Todos'}</option>
            <option value="students">{t('em.students') || 'Estudantes'}</option>
            <option value="instructors">{t('em.instructors') || 'Formadores'}</option>
          </Select>
        </Field>
        <Field label={t('ct.subject')} className="mb-2"><Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
        <Field label={t('ct.message')} className="mb-2"><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} style={{ minHeight: 140 }} /></Field>
        <Btn v="coral" loading={busy} onClick={() => void send()} icon={<Send size={14} />}>{t('em.send') || 'Enviar'}</Btn>
      </Panel>
    </>
  )
}

export function NotificationsAdmin() {
  const { t } = useI18n()
  const [form, setForm] = useState({ title: '', body: '', link: '' })
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (!form.title.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await api.notifications('broadcast', form)
      toast.success(t('nf.sent') || 'Notificação enviada')
      setForm({ title: '', body: '', link: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <AdminHead k={t('n.notifications')} title={t('nf.broadcast') || 'Enviar notificação'} />
      <Panel style={{ maxWidth: 560 }}>
        <Field label={t('nf.titleF') || 'Título'} className="mb-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
        <Field label={t('ct.message')} className="mb-2"><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
        <Field label={t('nf.link') || 'Link interno (opcional)'} className="mb-2"><Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="/courses" /></Field>
        <Btn v="coral" loading={busy} onClick={() => void send()} icon={<Send size={14} />}>{t('nf.send') || 'Enviar'}</Btn>
      </Panel>
    </>
  )
}

export function AdminMessages() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [convs, setConvs] = useState<Array<Record<string, unknown>>>([])
  const [active, setActive] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Array<{ id: string; body: string; sender_id: string; created_at: string }>>([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof convs>('conversations_full').then((r) => setConvs((r.data as typeof convs) || [])).catch(() => setConvs([])).finally(() => setLoading(false))
  }, [])
  useEffect(() => {
    if (!active) { setMsgs([]); return }
    api.data<typeof msgs>({ op: 'select', table: 'messages', filters: [{ op: 'eq', col: 'conversation_id', val: active }], order: { col: 'created_at', ascending: true }, limit: 200 })
      .then((r) => setMsgs(((r.data as unknown as typeof msgs) || []))).catch(() => setMsgs([]))
  }, [active])
  const send = async () => {
    const body = draft.trim()
    if (!body || !active) return
    setDraft('')
    try {
      await api.data({ op: 'insert', table: 'messages', payload: { conversation_id: active, sender_id: profile!.id, body } })
      const r = await api.data<typeof msgs>({ op: 'select', table: 'messages', filters: [{ op: 'eq', col: 'conversation_id', val: active }], order: { col: 'created_at', ascending: true }, limit: 200 })
      setMsgs(((r.data as unknown as typeof msgs) || []))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <div className="msg-split" style={{ display: 'grid', gridTemplateColumns: '300px minmax(0,1fr)', border: '1px solid var(--line)', borderRadius: 'var(--r2)', overflow: 'hidden', minHeight: '60vh', background: 'var(--paper-raised)' }}>
      <div style={{ borderRight: '1px solid var(--line)', overflowY: 'auto', maxHeight: '68vh' }}>
        {convs.length === 0 && <div className="t-small" style={{ padding: 16 }}>—</div>}
        {convs.map((c) => (
          <button key={String(c.id)} className={cx('area-item', active === c.id && 'on')} style={{ width: '100%' }} onClick={() => setActive(String(c.id))}>
            <span className="avatar" style={{ width: 28, height: 28, fontSize: 12 }}>{String(c.other_name || '?').slice(0, 1).toUpperCase()}</span>
            <span className="grow nowrap" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{String(c.other_name || '—')}</span>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {!active ? <div className="empty"><p className="t-small">{t('msg.pick')}</p></div> : (
          <>
            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '52vh' }}>
              {msgs.map((m) => (
                <div key={m.id} style={{ alignSelf: m.sender_id === profile?.id ? 'flex-end' : 'flex-start', maxWidth: '80%', padding: '8px 12px', borderRadius: 4, fontSize: '0.88rem', background: m.sender_id === profile?.id ? 'var(--ink)' : 'var(--paper-sunken)', color: m.sender_id === profile?.id ? 'var(--on-ink)' : 'var(--ink-soft)' }}>
                  {m.body}<div className="t-tiny" style={{ marginTop: 2 }}>{fmtDateTime(m.created_at)}</div>
                </div>
              ))}
            </div>
            <div className="row" style={{ padding: 12, borderTop: '1px solid var(--line)', gap: 8 }}>
              <input className="input grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('msg.ph')} onKeyDown={(e) => { if (e.key === 'Enter') void send() }} />
              <Btn v="coral" sm onClick={() => void send()}>{t('c.send')}</Btn>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

/* ═══════════════ Registo de matrículas em lote ═══════════════ */
export function BulkEnrollPage() {
  const { t } = useI18n()
  const [courses, setCourses] = useState<CourseLite[]>([])
  const [sel, setSel] = useState('')
  const [emails, setEmails] = useState('')
  const [invite, setInvite] = useState(true)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api.view<CourseLite[]>('courses_admin').then((r) => setCourses((r.data as CourseLite[]) || [])).catch(() => setCourses([]))
  }, [])
  const run = async () => {
    if (!sel || !emails.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      const r = await api.enrollBulk(sel, emails, invite)
      toast.success(`${t('be.done') || 'Matrículas processadas'}: ${(r as { added?: number }).added ?? 0}`)
      setEmails('')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <AdminHead k={t('be.title')} title={t('be.title')} />
      <Panel style={{ maxWidth: 640 }}>
        <Field label={t('gr.course')} className="mb-2">
          <Select value={sel} onChange={(e) => setSel(e.target.value)}>
            <option value="">—</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
        </Field>
        <Field label={t('be.emails') || 'E-mails (um por linha)'} className="mb-2">
          <Textarea value={emails} onChange={(e) => setEmails(e.target.value)} placeholder={'nome@exemplo.com\noutro@exemplo.com'} style={{ minHeight: 140 }} />
        </Field>
        <label className="check mb-2">
          <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} />
          <span>{t('be.sendInvite') || 'Enviar convite por e-mail'}</span>
        </label>
        <Btn v="coral" loading={busy} onClick={() => void run()}>{t('be.enroll') || 'Matricular'}</Btn>
      </Panel>
    </>
  )
}

/* ═══════════════ Registo / Erros ═══════════════ */
export function LogsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('logs_admin').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('n.logs')} title={t('lg.title') || 'Registo de actividades'} />
      <DataTable rows={rows.slice(0, 150)} empty={<Empty title={t('lg.none') || 'Sem actividades'} icon={<ScrollText size={26} />} />}
        cols={[
          { key: 'action', label: t('lg.action') || 'Acção' },
          { key: 'user_name', label: t('au.name') },
          { key: 'detail', label: t('lg.detail') || 'Detalhe', render: (r) => String(r.detail || '').slice(0, 90) },
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDateTime(String(r.created_at || '')) },
        ]} />
    </>
  )
}

export function ErrorsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    selectRows('error_reports', { order: { col: 'created_at', ascending: false }, limit: 150 }).then((r) => setRows(r.rows as Array<Record<string, unknown>>)).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const clear = async () => {
    try { await api.adminDb('clear_logs'); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <AdminHead k={t('er.nav')} title={t('er.title') || 'Relatórios de erro'} actions={<Btn v="danger" sm onClick={() => void clear()}>{t('er.clear') || 'Limpar'}</Btn>} />
      <DataTable rows={rows} empty={<Empty title={t('er.none') || 'Sem erros reportados'} icon={<Bug size={26} />} />}
        cols={[
          { key: 'message', label: 'Erro', render: (r) => String(r.message || '').slice(0, 120) },
          { key: 'path', label: 'Rota' },
          { key: 'created_at', label: t('pa.date'), render: (r) => fmtDateTime(String(r.created_at || '')) },
        ]} />
    </>
  )
}

/* ═══════════════ Configurações + Perfil ═══════════════ */
export function SettingsAdmin() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [form, setForm] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const s = settings || {}
    setForm({
      school_name: String(s.school_name || ''),
      school_claim: String(s.school_claim || ''),
      banner_text: String(s.banner_text || ''),
      banner_link: String(s.banner_link || ''),
      cert_fee: String(s.cert_fee ?? ''),
      commission_percent: String(s.commission_percent ?? ''),
      usd_mzn_rate: String(s.usd_mzn_rate ?? ''),
      maintenance_message: String(s.maintenance_message || ''),
    })
  }, [settings])
  const save = async () => {
    setBusy(true)
    try {
      await api.saveSettings({
        school_name: form.school_name, school_claim: form.school_claim,
        banner_text: form.banner_text, banner_link: form.banner_link,
        cert_fee: Number(form.cert_fee || 0), commission_percent: Number(form.commission_percent || 0),
        usd_mzn_rate: Number(form.usd_mzn_rate || 0), maintenance_message: form.maintenance_message,
      })
      toast.success(t('c.saved'))
      await useApp.getState().loadSettings()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <AdminHead k={t('n.settings')} title={t('as.title') || 'Configurações da plataforma'} />
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
        <Panel title={t('as.brand') || 'Marca'}>
          <Field label={t('wz.schoolName')} className="mb-2"><Input value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} /></Field>
          <Field label={t('wz.claim')} className="mb-2"><Textarea value={form.school_claim} onChange={(e) => setForm({ ...form, school_claim: e.target.value })} /></Field>
          <Field label={t('as.banner') || 'Faixa de aviso'} className="mb-2"><Input value={form.banner_text} onChange={(e) => setForm({ ...form, banner_text: e.target.value })} /></Field>
          <Field label={t('as.bannerLink') || 'Link da faixa'}><Input value={form.banner_link} onChange={(e) => setForm({ ...form, banner_link: e.target.value })} /></Field>
        </Panel>
        <Panel title={t('as.finance') || 'Financeiro'}>
          <Field label={t('as.certFee') || 'Taxa de certificado (MZN)'} className="mb-2"><Input type="number" value={form.cert_fee} onChange={(e) => setForm({ ...form, cert_fee: e.target.value })} /></Field>
          <Field label={t('as.commission') || 'Comissão da plataforma (%)'} className="mb-2"><Input type="number" value={form.commission_percent} onChange={(e) => setForm({ ...form, commission_percent: e.target.value })} /></Field>
          <Field label={t('as.fx') || 'Taxa USD→MZN'} className="mb-2"><Input type="number" value={form.usd_mzn_rate} onChange={(e) => setForm({ ...form, usd_mzn_rate: e.target.value })} /></Field>
          <Field label={t('as.maintMsg') || 'Mensagem de manutenção'}><Textarea value={form.maintenance_message} onChange={(e) => setForm({ ...form, maintenance_message: e.target.value })} /></Field>
        </Panel>
      </div>
      <div className="mt-4"><Btn v="ink" loading={busy} onClick={() => void save()}>{t('c.save')}</Btn></div>
    </>
  )
}

export function ProfilePage() {
  const { t } = useI18n()
  const { profile, refreshSession } = useApp()
  const [form, setForm] = useState({ full_name: '', email: '', bio: '', title: '', username: '' })
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (profile) setForm({
      full_name: profile.full_name || '', email: profile.email || '',
      bio: String((profile.preferences as Record<string, unknown>)?.bio || profile.bio || ''),
      title: String((profile as unknown as Record<string, unknown>)?.title || ''), username: String(profile.username || ''),
    })
  }, [profile])
  const save = async () => {
    if (!profile) return
    setBusy(true)
    try {
      await updateRows('profiles', [{ op: 'eq', col: 'id', val: profile.id }], {
        full_name: form.full_name, bio: form.bio, title: form.title, username: form.username || undefined,
      })
      await refreshSession()
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <AdminHead k={t('n.profile')} title={t('pf.title2') || 'O meu perfil'} />
      <Panel style={{ maxWidth: 560 }}>
        <div className="row" style={{ gap: 14, marginBottom: 16 }}>
          <Avatar name={form.full_name} size={52} tone="lav" />
          <div>
            <b>{profile?.role}</b>
            <div className="t-tiny">{profile?.email}</div>
          </div>
        </div>
        <Field label={t('c.name')} className="mb-2"><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></Field>
        <Field label={t('pf.titleF') || 'Título profissional'} className="mb-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('pf.titlePh') || 'Ex.: Engenheira de dados'} /></Field>
        <Field label={t('pf.bio') || 'Bio'} className="mb-2"><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
        <Btn v="ink" loading={busy} onClick={() => void save()}>{t('c.save')}</Btn>
      </Panel>
    </>
  )
}

/* mapa de ecrãs admin (usado pelo router) */
export type AdminScreensMap = {
  AdminDashboard: typeof AdminDashboard
  UsersAdmin: typeof UsersAdmin
  InstructorsAdmin: typeof InstructorsAdmin
  TeamAdmin: typeof TeamAdmin
  CoursesAdmin: typeof CoursesAdmin
  LessonsAdmin: typeof LessonsAdmin
  QuizzesAdmin: typeof QuizzesAdmin
  CategoriesAdmin: typeof CategoriesAdmin
  PaymentsAdmin: typeof PaymentsAdmin
  CouponsAdmin: typeof CouponsAdmin
  CertificatesAdmin: typeof CertificatesAdmin
  GamificationAdmin: typeof GamificationAdmin
  AchievementsAdmin: typeof AchievementsAdmin
  MeritAdmin: typeof MeritAdmin
  PostsAdmin: typeof PostsAdmin
  CommentsAdmin: typeof CommentsAdmin
  QAModerationPage: typeof QAModerationPage
  TestimonialsAdmin: typeof TestimonialsAdmin
  ChatbotAdmin: typeof ChatbotAdmin
  DonationsAdmin: typeof DonationsAdmin
  PartnersAdmin: typeof PartnersAdmin
  BrandLogosAdmin: typeof BrandLogosAdmin
  TicketsAdmin: typeof TicketsAdmin
  EmailAdmin: typeof EmailAdmin
  NotificationsAdmin: typeof NotificationsAdmin
  AdminMessages: typeof AdminMessages
  BulkEnrollPage: typeof BulkEnrollPage
  LogsAdmin: typeof LogsAdmin
  ErrorsAdmin: typeof ErrorsAdmin
  SettingsAdmin: typeof SettingsAdmin
  ProfilePage: typeof ProfilePage
}

void selectRows
void insertRow
void Pager
void Meter
void Tabs
void Stat
