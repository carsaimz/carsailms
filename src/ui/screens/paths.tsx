// Carsai LMS — trilhas de aprendizagem (público, aluno e administração)
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDate } from '@/ui/data'
import { Btn, Chip, Fio, Empty, Loading, Panel, Meter, Seal, Field, Input, Textarea, Select, cx, useConfirm } from '@/ui/pieces'
import { CourseCard, type CourseLite } from '@/ui/course-bits'
import { Award, Route as RouteIc, Check } from 'lucide-react'

interface PathRow {
  id: string
  title: string
  slug?: string
  summary?: string | null
  description?: string | null
  level?: string | null
  courses_count?: number
  total_courses?: number
  items?: Array<{ course_id: string; position: number; course?: CourseLite }>
}

function PathCard({ p }: { p: PathRow }) {
  const { navigate } = useApp()
  const { t } = useI18n()
  return (
    <a href={urlFor(`path/${p.slug || p.id}`)} onClick={(e) => { e.preventDefault(); navigate(`path/${p.slug || p.id}`) }}
      className="card card-hov card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="row-between">
        <span className="chip chip-lav"><RouteIc size={11} />{p.courses_count ?? p.total_courses ?? 0} {t('c.courses') || 'cursos'}</span>
        {p.level && <span className="t-tiny">{p.level}</span>}
      </div>
      <h3 className="t-h3">{p.title}</h3>
      {p.summary && <p className="t-small" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.summary}</p>}
      <span className="btn-link" style={{ marginTop: 'auto', fontSize: '0.85rem' }}>{t('c.open') || 'Abrir trilha'} →</span>
    </a>
  )
}

export function PathsPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<PathRow[] | null>(null)
  useEffect(() => {
    api.view<PathRow[]>('paths_public').then((r) => setRows((r.data as PathRow[]) || [])).catch(() => setRows([]))
  }, [])
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.paths') || 'Trilhas'} />
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('lp.sub') || 'Sequências de cursos pensadas para levar de um ponto A a um trabalho real — passo a passo.'}</p>
      {!rows ? <Loading /> : rows.length === 0 ? <Empty title={t('lp.empty') || 'Ainda sem trilhas publicadas'} /> : (
        <div className="grid grid-3">{rows.map((p) => <PathCard key={p.id} p={p} />)}</div>
      )}
    </div>
  )
}

export function PathDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [p, setP] = useState<(PathRow & { enrolled?: boolean; progress?: number; done_count?: number }) | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setP(null); setNotFound(false)
    api.view<typeof p>('path_detail', { id }).then((r) => setP(r.data as typeof p)).catch(() => setNotFound(true))
  }, [id])
  const enroll = async () => {
    if (!profile) { navigate('auth', { tab: 'login', redirect: `path/${id}` }); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'learning_path_enrollments', payload: { path_id: id, user_id: profile.id, status: 'active', progress: 0 } })
      toast.success(t('lp.enrolled') || 'Inscrição feita')
      const r = await api.view<typeof p>('path_detail', { id })
      setP(r.data as typeof p)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (notFound) return <div className="wrap band"><Empty title={t('lp.notFound') || 'Trilha não encontrada'} action={<Btn v="out" onClick={() => navigate('paths')}>{t('n.paths')}</Btn>} /></div>
  if (!p) return <Loading />
  const items = p.items || []
  const done = p.done_count || 0
  const pct = items.length ? Math.round(done / items.length * 100) : 0
  return (
    <div className="wrap band">
      <div className="split" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 12 }}>
            <Chip tone="lav"><RouteIc size={11} />{items.length} {t('c.courses') || 'cursos'}</Chip>
            {p.level && <Chip>{p.level}</Chip>}
          </div>
          <h1 className="t-h1">{p.title}</h1>
          <p className="t-lead mt-3" style={{ maxWidth: 520 }}>{p.summary}</p>
          {p.description && <div className="t-body mt-3" style={{ maxWidth: 560 }} dangerouslySetInnerHTML={{ __html: p.description }} />}
        </div>
        <div className="card card-pad">
          {p.enrolled ? (
            <>
              <div className="row" style={{ gap: 12 }}>
                <Seal pct={pct} small olive={pct >= 100} />
                <div>
                  <div className="t-meta">{t('lp.yourProgress') || 'O teu progresso'}</div>
                  <div className="t-small">{done}/{items.length} {t('c.courses') || 'cursos'}</div>
                </div>
              </div>
              <div style={{ margin: '14px 0' }}><Meter pct={pct} /></div>
            </>
          ) : (
            <p className="t-small mb-2">{t('lp.joinHint') || 'Inscreve-te para acompanhar o progresso por curso.'}</p>
          )}
          <Btn v={p.enrolled ? 'ink' : 'coral'} block loading={busy} onClick={() => (p.enrolled ? navigate('student/paths') : void enroll())}>
            {p.enrolled ? (t('lp.continue') || 'Continuar trilha') : (t('lp.join') || 'Inscrever-me na trilha')}
          </Btn>
        </div>
      </div>
      <section className="mt-8">
        <Fio idx="01" title={t('lp.steps') || 'Passos da trilha'} />
        <div className="grid grid-3">
          {items.map((it, i) => (
            <div key={it.course_id} style={{ position: 'relative' }}>
              {it.course ? <CourseCard course={it.course} /> : null}
              <span style={{ position: 'absolute', top: 10, left: 10, background: 'var(--ink)', color: 'var(--on-ink)', fontSize: '0.72rem', fontWeight: 800, padding: '2px 8px', borderRadius: 999 }}>{i + 1}</span>
            </div>
          ))}
        </div>
        {items.length === 0 && <Empty title={t('lp.noSteps') || 'Trilha sem cursos ainda'} />}
      </section>
    </div>
  )
}

export function MyPathsPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<Array<{ id: string; path_id: string; progress?: number; status?: string; path?: PathRow }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('paths_student').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.paths')}</span><h1 className="t-h1">{t('lp.myPaths') || 'As minhas trilhas'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('lp.none') || 'Ainda sem trilhas'} action={<Btn v="coral" onClick={() => navigate('paths')}>{t('lp.explore') || 'Ver trilhas'}</Btn>} /> : (
        <div className="stack" style={{ gap: 12 }}>
          {rows.map((e) => (
            <div key={e.id} className="card card-pad row-between" style={{ gap: 16 }}>
              <div className="grow">
                <div style={{ fontWeight: 700, fontFamily: 'var(--serif)' }}>{e.path?.title || '—'}</div>
                <div style={{ marginTop: 8 }}><Meter pct={e.progress || 0} /></div>
              </div>
              <Btn v="out" sm onClick={() => navigate(`path/${e.path?.slug || e.path_id}`)}>{t('c.open') || 'Abrir'}</Btn>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ─── administração de trilhas (admin) ─── */
export function PathsAdmin() {
  const { t } = useI18n()
  const confirm = useConfirm()
  const [rows, setRows] = useState<PathRow[]>([])
  const [loading, setLoading] = useState(true)
  const [edit, setEdit] = useState<Partial<PathRow> | null>(null)
  const load = () => {
    api.view<PathRow[]>('paths_public').then((r) => setRows((r.data as PathRow[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async () => {
    if (!edit?.title?.trim()) { toast.error(t('lp.needTitle') || 'Título obrigatório'); return }
    try {
      if (edit.id) await api.data({ op: 'update', table: 'learning_paths', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload: { title: edit.title, summary: edit.summary || null, level: edit.level || null } })
      else await api.data({ op: 'insert', table: 'learning_paths', payload: { title: edit.title, summary: edit.summary || null, level: edit.level || null } })
      toast.success(t('c.saved') || 'Guardado')
      setEdit(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const remove = async (r: PathRow) => {
    if (!await confirm({ title: t('lp.deleteQ') || `Apagar «${r.title}»?`, danger: true })) return
    try {
      await api.data({ op: 'delete', table: 'learning_paths', filters: [{ op: 'eq', col: 'id', val: r.id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.paths')}</span><h1 className="t-h1">{t('lp.admin') || 'Trilhas'}</h1></div>
        <Btn v="coral" onClick={() => setEdit({})}>{t('c.new') || 'Nova trilha'}</Btn>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {rows.map((r) => (
          <div key={r.id} className="card card-pad row-between" style={{ gap: 14 }}>
            <div className="grow">
              <b>{r.title}</b>
              <div className="t-tiny">{r.courses_count ?? r.total_courses ?? 0} {t('c.courses') || 'cursos'}</div>
            </div>
            <Btn v="out" sm onClick={() => setEdit(r)}>{t('c.edit') || 'Editar'}</Btn>
            <Btn v="danger" sm onClick={() => void remove(r)}>{t('c.delete') || 'Apagar'}</Btn>
          </div>
        ))}
      </div>
      {edit && (
        <Panel title={edit.id ? (t('c.edit') || 'Editar') : (t('c.new') || 'Nova trilha')} style={{ marginTop: 20 }}>
          <Field label={t('lp.title') || 'Título'} className="mb-2"><Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <Field label={t('lp.summary') || 'Resumo'} className="mb-2"><Textarea value={edit.summary || ''} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} /></Field>
          <Field label={t('c.level') || 'Nível'} className="mb-2">
            <Select value={edit.level || ''} onChange={(e) => setEdit({ ...edit, level: e.target.value })}>
              <option value="">—</option><option value="beginner">Iniciante</option><option value="intermediate">Intermédio</option><option value="advanced">Avançado</option>
            </Select>
          </Field>
          <div className="row" style={{ gap: 8 }}>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
          </div>
        </Panel>
      )}
    </>
  )
}

export function PathCertificatePrintPage({ serial }: { serial: string }) {
  const { t } = useI18n()
  const [cert, setCert] = useState<{ serial?: string; student_name?: string; path_title?: string; issued_at?: string } | null>(null)
  useEffect(() => {
    api.view<typeof cert>('verify_certificate', { serial }).then((r) => setCert(r.data as typeof cert)).catch(() => setCert(null))
  }, [serial])
  if (!cert) return <Loading />
  return (
    <div className="wrap band" style={{ display: 'block' }}>
      <div className="no-print mb-3"><Btn v="out" sm onClick={() => window.print()}>{t('c.print') || 'Imprimir'}</Btn></div>
      <div className="panel" style={{ padding: 'clamp(32px,6vw,64px)', textAlign: 'center', borderTop: '4px solid var(--coral)' }}>
        <div className="t-meta">{t('cert.pathTitle') || 'Certificado de trilha'} · Carsai LMS</div>
        <h1 className="t-h1 mt-4">{cert.student_name}</h1>
        <p className="t-lead mt-3">{t('cert.completedPath') || 'concluiu a trilha'}</p>
        <h2 className="t-h2 mt-3">{cert.path_title}</h2>
        <div className="row mt-8" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <span className="t-small">{fmtDate(cert.issued_at)}</span>
          <span className="t-small">{cert.serial}</span>
        </div>
      </div>
    </div>
  )
}

void Award
void Check
void cx
