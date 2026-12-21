// Carsai LMS — área do formador: painel, cursos, editor, aulas, avaliações,
// estudantes, livro de notas, relatórios, ganhos, saques, avaliações, mensagens.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDate, fmtDateTime, fmtMoney } from '@/ui/data'
import {
  Btn, Chip, Empty, Loading, Panel, Meter, Stat, Field, Input, Textarea, Select, SearchBox,
  Tabs, useConfirm, Modal, cx, Avatar,
} from '@/ui/pieces'
import { CourseCard, type CourseLite } from '@/ui/course-bits'
import { BookOpen, Wallet, Users, Star, Radio, Plus, ArrowRight } from 'lucide-react'

/* ═══════════════ Painel ═══════════════ */
export function InstructorDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [d, setD] = useState<{ students?: number; courses?: number; earnings?: number; rating?: number; recent_enrollments?: Array<{ id: string; course_title?: string; student_name?: string; at?: string }>; courses_list?: CourseLite[] } | null>(null)
  useEffect(() => {
    api.view<typeof d>('instructor_dashboard').then((r) => setD(r.data as typeof d)).catch(() => setD(null))
  }, [])
  if (!d) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.dashboard')}</span><h1 className="t-h1">{t('id.title') || 'Sala dos formadores'}</h1></div>
        <Btn v="coral" onClick={() => navigate('instructor/course-editor')} icon={<Plus size={14} />}>{t('id.newCourse') || 'Novo curso'}</Btn>
      </div>
      <div className="stat-row mb-6">
        <Stat n={d.students ?? 0} label={t('id.students') || 'Estudantes'} />
        <Stat n={d.courses ?? 0} label={t('id.courses') || 'Cursos'} tone="olive" />
        <Stat n={d.earnings != null ? fmtMoney(Number(d.earnings)) : '—'} label={t('id.earnings') || 'Ganhos'} tone="lav" />
        <Stat n={d.rating ? Number(d.rating).toFixed(1) : '—'} label={t('id.rating') || 'Avaliação'} tone="amber" />
      </div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div>
          <Fio2 title={t('id.myCourses') || 'Os meus cursos'} side={<Btn v="ghost" sm onClick={() => navigate('instructor/courses')}>{t('c.seeAll')} →</Btn>} />
          {(d.courses_list || []).length === 0
            ? <Empty title={t('id.noCourses') || 'Ainda sem cursos'} body={t('id.noCoursesHint') || 'Cria o primeiro curso e abre a tua sala.'} action={<Btn v="coral" onClick={() => navigate('instructor/course-editor')}>{t('id.newCourse')}</Btn>} />
            : <div className="grid grid-2">{(d.courses_list || []).slice(0, 4).map((c) => <CourseCard key={c.id} course={c} />)}</div>}
        </div>
        <Panel title={t('id.recent') || 'Matrículas recentes'}>
          {(d.recent_enrollments || []).length === 0 ? <p className="t-small">—</p> : (
            (d.recent_enrollments || []).map((e) => (
              <div key={e.id} className="list-row" style={{ padding: '10px 0' }}>
                <Avatar name={e.student_name || '?'} size={28} />
                <div className="grow"><b style={{ fontSize: '0.86rem' }}>{e.student_name}</b><div className="t-tiny">{e.course_title}</div></div>
                <span className="t-tiny">{fmtDate(e.at)}</span>
              </div>
            ))
          )}
        </Panel>
      </div>
    </>
  )
}

function Fio2({ title, side }: { title: string; side?: React.ReactNode }) {
  return <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h2 className="fio-title">{title}</h2>{side && <div className="fio-side row">{side}</div>}</div>
}

/* ═══════════════ Cursos ═══════════════ */
export function InstructorCourses() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<CourseLite[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<CourseLite[]>('instructor_courses').then((r) => setRows((r.data as CourseLite[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.coursesMgmt')}</span><h1 className="t-h1">{t('ic.title') || 'Os meus cursos'}</h1></div>
        <Btn v="coral" onClick={() => navigate('instructor/course-editor')} icon={<Plus size={14} />}>{t('id.newCourse')}</Btn>
      </div>
      {rows.length === 0 ? <Empty title={t('id.noCourses')} action={<Btn v="coral" onClick={() => navigate('instructor/course-editor')}>{t('id.newCourse')}</Btn>} icon={<BookOpen size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('ic.course') || 'Curso'}</th><th>{t('c.level')}</th><th style={{ textAlign: 'right' }}>{t('c.students')}</th><th style={{ textAlign: 'right' }}></th></tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="strong">{c.title}</td>
                <td><Chip>{c.level || '—'}</Chip></td>
                <td className="num" style={{ textAlign: 'right' }}>{c.total_students ?? 0}</td>
                <td style={{ textAlign: 'right' }}><Btn v="out" sm onClick={() => navigate('instructor/course-editor', { id: c.id })}>{t('c.edit')}</Btn></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

/* ═══════════════ Editor de curso ═══════════════ */
export function CourseEditorPage({ courseId }: { courseId?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [cats, setCats] = useState<Array<{ id: string; name: string }>>([])
  const [form, setForm] = useState({
    title: '', slug: '', short_description: '', description: '', price: 0, discount_price: null as number | null,
    currency: 'MZN', level: 'beginner', category_id: '', is_free: false, is_featured: false, status: 'draft', language: 'pt',
  })
  const [busy, setBusy] = useState(false)
  const [isNew, setIsNew] = useState(!courseId)
  useEffect(() => {
    api.data<{ id: string; name: string }[]>({ op: 'select', table: 'categories', order: { col: 'name', ascending: true } })
      .then((r) => setCats((r.data as { id: string; name: string }[]) || [])).catch(() => {})
    if (courseId) {
      api.data<Record<string, unknown>[]>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'id', val: courseId }], single: true })
        .then((r) => {
          const c = (r.data as unknown as Record<string, unknown>) || null
          if (c) setForm({ ...form, ...(c as typeof form), price: Number(c.price || 0) })
        }).catch(() => {})
    }
  }, [courseId]) // eslint-disable-line react-hooks/exhaustive-deps
  const save = async () => {
    if (!form.title.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      const payload = { ...form, slug: form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
      if (courseId && !isNew) await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: courseId }], payload })
      else {
        const r = await api.data<{ id: string }[]>({ op: 'insert', table: 'courses', payload })
        const id = r.data?.[0]?.id
        if (id) { setIsNew(false); toast.success(t('c.saved')); navigate('instructor/course-editor', { id }, { replace: true }) }
      }
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.coursesMgmt')}</span><h1 className="t-h1">{isNew ? (t('ic.new') || 'Novo curso') : (form.title || t('ic.editing') || 'A editar')}</h1></div>
        {!isNew && <Btn v="out" onClick={() => courseId && navigate('instructor/lessons', { course: courseId })}>{t('ic.lessons') || 'Aulas'} →</Btn>}
      </div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1.5fr) minmax(0,1fr)', alignItems: 'start' }}>
        <Panel title={t('ic.details') || 'Detalhes'}>
          <Field label={t('ic.title')} className="mb-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={t('ic.titlePh') || 'Ex.: Contabilidade prática para pequenas empresas'} /></Field>
          <Field label={t('ic.short') || 'Descrição curta'} className="mb-2"><Textarea value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} style={{ minHeight: 60 }} /></Field>
          <Field label={t('ic.full') || 'Descrição completa'} className="mb-2"><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ minHeight: 140 }} /></Field>
        </Panel>
        <div className="stack" style={{ gap: 20 }}>
          <Panel title={t('ic.settings') || 'Definições'}>
            <Field label={t('ic.category')} className="mb-2">
              <Select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">—</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label={t('c.level')} className="mb-2">
              <Select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="beginner">{t('c.levelBeginner')}</option><option value="intermediate">{t('c.levelIntermediate')}</option><option value="advanced">{t('c.levelAdvanced')}</option>
              </Select>
            </Field>
            <Field label={t('ic.status') || 'Estado'} className="mb-2">
              <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">{t('ic.draft') || 'Rascunho'}</option><option value="published">{t('ic.published') || 'Publicado'}</option><option value="archived">{t('ic.archived') || 'Arquivado'}</option>
              </Select>
            </Field>
            <Field label={`${t('pa.amount')} (${form.currency})`} className="mb-2"><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })} /></Field>
          </Panel>
          <Btn v="ink" block lg loading={busy} onClick={() => void save()}>{t('c.save')}</Btn>
        </div>
      </div>
    </>
  )
}

/* ═══════════════ Aulas ═══════════════ */
export function InstructorLessons() {
  const { t } = useI18n()
  const { navigate, route } = useApp()
  const [courses, setCourses] = useState<CourseLite[]>([])
  const [sel, setSel] = useState<string>(route.params.course || '')
  const [rows, setRows] = useState<Array<{ id: string; title: string; lesson_type?: string; section?: string | null; position?: number; scheduled_at?: string | null }>>([])
  const [edit, setEdit] = useState<Partial<{ id: string; title: string; lesson_type: string; section: string; content: string; video_url: string; scheduled_at: string }> | null>(null)
  const [loading, setLoading] = useState(true)
  const load = (cid: string) => {
    if (!cid) return
    api.view<typeof rows>('course_lessons_admin', { course_id: cid }).then((r) => setRows(((r.data as unknown as typeof rows) || []))).catch(() => setRows([]))
  }
  useEffect(() => {
    api.view<CourseLite[]>('instructor_courses').then((r) => {
      const cs = (r.data as CourseLite[]) || []
      setCourses(cs)
      if (!sel && cs[0]) setSel(cs[0].id)
      else setLoading(false)
    }).catch(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sel) { load(sel); setLoading(false) } }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps
  const save = async () => {
    if (!edit?.title?.trim() || !sel) { toast.error(t('c.required')); return }
    try {
      const payload = { title: edit.title, lesson_type: edit.lesson_type || 'video', section: edit.section || null, content: edit.content || null, video_url: edit.video_url || null, scheduled_at: edit.scheduled_at || null, course_id: sel }
      if (edit.id) await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload })
      else await api.data({ op: 'insert', table: 'lessons', payload })
      toast.success(t('c.saved'))
      setEdit(null)
      load(sel)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.lessons')}</span><h1 className="t-h1">{t('il.title') || 'Aulas'}</h1></div>
        <div className="page-actions">
          <Select value={sel} onChange={(e) => setSel(e.target.value)} style={{ width: 240 }}>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </Select>
          <Btn v="coral" disabled={!sel} onClick={() => setEdit({})} icon={<Plus size={14} />}>{t('il.new') || 'Nova aula'}</Btn>
        </div>
      </div>
      {rows.length === 0 ? <Empty title={t('il.none') || 'Curso sem aulas'} action={<Btn v="coral" onClick={() => setEdit({})}>{t('il.new')}</Btn>} /> : (
        <div className="stack" style={{ gap: 8 }}>
          {rows.map((l, i) => (
            <div key={l.id} className="card card-pad row-between" style={{ gap: 14, padding: 14 }}>
              <span className="lesson-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="grow">
                <b style={{ fontSize: '0.92rem' }}>{l.title}</b>
                <div className="t-tiny">{l.section || '—'} · {l.lesson_type}{l.scheduled_at ? ` · ${fmtDateTime(l.scheduled_at)}` : ''}</div>
              </div>
              <Btn v="out" sm onClick={() => setEdit({ ...l, lesson_type: l.lesson_type || 'video', section: l.section || '', content: '', video_url: '', scheduled_at: l.scheduled_at || '' })}>{t('c.edit')}</Btn>
            </div>
          ))}
        </div>
      )}
      {edit && (
        <Modal open onClose={() => setEdit(null)} title={edit.id ? (t('c.edit')) : (t('il.new'))} lg>
          <Field label={t('il.titleF') || 'Título da aula'} className="mb-2"><Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
          <div className="grid grid-2" style={{ gap: 12 }}>
            <Field label={t('il.type') || 'Tipo'}>
              <Select value={edit.lesson_type} onChange={(e) => setEdit({ ...edit, lesson_type: e.target.value })}>
                <option value="video">Vídeo</option><option value="text">Texto</option><option value="pdf">PDF</option><option value="quiz">Teste</option><option value="assignment">Trabalho</option><option value="live">Ao vivo</option>
              </Select>
            </Field>
            <Field label={t('il.sectionF') || 'Secção'}><Input value={edit.section || ''} onChange={(e) => setEdit({ ...edit, section: e.target.value })} /></Field>
          </div>
          {edit.lesson_type === 'live'
            ? <Field label={t('il.when') || 'Data e hora'} className="mb-2"><Input type="datetime-local" value={(edit.scheduled_at || '').slice(0, 16)} onChange={(e) => setEdit({ ...edit, scheduled_at: e.target.value })} /></Field>
            : <Field label={t('il.video') || 'URL do vídeo'} className="mb-2"><Input value={edit.video_url || ''} onChange={(e) => setEdit({ ...edit, video_url: e.target.value })} placeholder="https://youtube.com/…" /></Field>}
          <Field label={t('il.content') || 'Conteúdo (texto)'}><Textarea value={edit.content || ''} onChange={(e) => setEdit({ ...edit, content: e.target.value })} style={{ minHeight: 110 }} /></Field>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <Btn v="ghost" onClick={() => setEdit(null)}>{t('c.cancel')}</Btn>
            <Btn v="ink" onClick={() => void save()}>{t('c.save')}</Btn>
          </div>
        </Modal>
      )}
    </>
  )
}

/* ═══════════════ Avaliações (testes + trabalhos) ═══════════════ */
export function InstructorAssessments() {
  const { t } = useI18n()
  const [tab, setTab] = useState('quizzes')
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.assessments')}</span><h1 className="t-h1">{t('ia.title') || 'Avaliações'}</h1></div></div>
      <Tabs on={tab} onChange={setTab} tabs={[
        { id: 'quizzes', label: t('qz.plural') || 'Testes' },
        { id: 'subs', label: t('ia.submissions') || 'Entregas' },
      ]} />
      <div className="mt-4">{tab === 'quizzes' ? <QuizzesAdmin /> : <SubmissionsAdmin />}</div>
    </>
  )
}

function QuizzesAdmin() {
  const { t } = useI18n()
  const { route } = useApp()
  const [rows, setRows] = useState<Array<{ id: string; title: string; course_title?: string; questions_count?: number; passing_score?: number }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.data<typeof rows>({ op: 'select', table: 'quizzes', order: { col: 'created_at', ascending: false }, limit: 100 })
      .then((r) => setRows((r.data as unknown as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [route.params.course]) // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <Loading />
  if (rows.length === 0) return <Empty title={t('qz.none') || 'Sem testes criados'} body={t('qz.hint') || 'Cria testes nas aulas do tipo «Teste».'} />
  return (
    <div className="tbl-wrap"><table className="tbl">
      <thead><tr><th>{t('qz.title') || 'Teste'}</th><th>{t('gr.course')}</th><th style={{ textAlign: 'right' }}>{t('qz.questions') || 'Perguntas'}</th><th style={{ textAlign: 'right' }}>{t('qz.passing') || 'Aprovação'}</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}><td className="strong">{r.title}</td><td>{r.course_title || '—'}</td><td className="num" style={{ textAlign: 'right' }}>{r.questions_count ?? '—'}</td><td className="num" style={{ textAlign: 'right' }}>{r.passing_score ?? 70}%</td></tr>
        ))}
      </tbody>
    </table></div>
  )
}

function SubmissionsAdmin() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; assignment_title?: string; student_name?: string; submitted_at?: string; grade?: number | null; status?: string }>>([])
  const [loading, setLoading] = useState(true)
  const [gradeFor, setGradeFor] = useState<{ id: string; name?: string } | null>(null)
  const [grade, setGrade] = useState('80')
  useEffect(() => {
    api.view<typeof rows>('assignment_submissions_list').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const saveGrade = async () => {
    if (!gradeFor) return
    try {
      await api.data({ op: 'update', table: 'assignment_submissions', filters: [{ op: 'eq', col: 'id', val: gradeFor.id }], payload: { grade: Number(grade), status: 'graded' } })
      toast.success(t('c.saved'))
      setGradeFor(null)
      api.view<typeof rows>('assignment_submissions_list').then((r) => setRows((r.data as typeof rows) || [])).catch(() => {})
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      {rows.length === 0 ? <Empty title={t('ia.noSubs') || 'Sem entregas'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('asg.title')}</th><th>{t('gr.student') || 'Estudante'}</th><th>{t('ia.when') || 'Entregue'}</th><th style={{ textAlign: 'right' }}>{t('gr.score')}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.assignment_title || '—'}</td>
                <td>{r.student_name || '—'}</td>
                <td>{fmtDate(r.submitted_at)}</td>
                <td style={{ textAlign: 'right' }}>
                  {r.grade != null ? <Chip tone="olive">{r.grade}%</Chip> : <Btn v="out" sm onClick={() => setGradeFor({ id: r.id, name: r.student_name })}>{t('ia.grade') || 'Avaliar'}</Btn>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
      <Modal open={!!gradeFor} onClose={() => setGradeFor(null)} title={t('ia.grade')} foot={<><Btn v="ghost" onClick={() => setGradeFor(null)}>{t('c.cancel')}</Btn><Btn v="ink" onClick={() => void saveGrade()}>{t('c.save')}</Btn></>}>
        <Field label={`${t('gr.score')} (%)`}><Input type="number" min={0} max={100} value={grade} onChange={(e) => setGrade(e.target.value)} autoFocus /></Field>
      </Modal>
    </>
  )
}

/* ═══════════════ Estudantes ═══════════════ */
export function InstructorStudents() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; student_name?: string; course_title?: string; progress?: number; enrolled_at?: string; status?: string }>>([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('instructor_course_students').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const view = (rows || []).filter((r) => !q.trim() || `${r.student_name} ${r.course_title}`.toLowerCase().includes(q.toLowerCase()))
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.students')}</span><h1 className="t-h1">{t('is.title') || 'Estudantes'}</h1></div></div>
      <div style={{ maxWidth: 340, marginBottom: 16 }}><SearchBox value={q} onChange={setQ} placeholder={t('is.search') || 'Procurar estudante…'} /></div>
      {view.length === 0 ? <Empty title={t('is.none') || 'Sem estudantes matriculados'} icon={<Users size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('gr.student')}</th><th>{t('gr.course')}</th><th>{t('st.avgProgress')}</th><th>{t('pa.status')}</th></tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.id}>
                <td className="strong">{r.student_name || '—'}</td>
                <td>{r.course_title || '—'}</td>
                <td style={{ minWidth: 140 }}><Meter pct={r.progress || 0} num={false} /><span className="t-tiny">{r.progress || 0}%</span></td>
                <td><Chip tone={r.status === 'active' ? 'olive' : 'amber'}>{r.status || '—'}</Chip></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

/* ═══════════════ Livro de notas ═══════════════ */
export function InstructorGradebook() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('instructor_gradebook').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('gb.title')}</span><h1 className="t-h1">{t('igb.title') || 'Livro de notas'}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('igb.empty') || 'Sem notas registadas'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('gr.student')}</th><th>{t('gr.course')}</th><th style={{ textAlign: 'right' }}>{t('qz.plural')}</th><th style={{ textAlign: 'right' }}>{t('igb.avg') || 'Média'}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="strong">{String(r.student_name || '—')}</td>
                <td>{String(r.course_title || '—')}</td>
                <td className="num" style={{ textAlign: 'right' }}>{String(r.attempts ?? 0)}</td>
                <td className="num" style={{ textAlign: 'right' }}>{Number(r.avg_score ?? 0).toFixed(0)}%</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

/* ═══════════════ Relatórios ═══════════════ */
export function InstructorReports() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('instructor_reports').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head">
        <div><span className="t-meta">{t('n.reports')}</span><h1 className="t-h1">{t('ir.title') || 'Relatórios'}</h1></div>
        <Btn v="out" sm onClick={() => { window.location.assign('/reports/print') }}>{t('ir.print') || 'Versão imprimível'}</Btn>
      </div>
      {rows.length === 0 ? <Empty title={t('ir.empty') || 'Sem dados por agora'} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('gr.course')}</th><th style={{ textAlign: 'right' }}>{t('c.students')}</th><th style={{ textAlign: 'right' }}>{t('st.avgProgress')}</th><th style={{ textAlign: 'right' }}>{t('id.rating')}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="strong">{String(r.course_title || '—')}</td>
                <td className="num" style={{ textAlign: 'right' }}>{String(r.students ?? 0)}</td>
                <td className="num" style={{ textAlign: 'right' }}>{Number(r.avg_progress ?? 0).toFixed(0)}%</td>
                <td className="num" style={{ textAlign: 'right' }}>{Number(r.rating ?? 0).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

export function InstructorReportsPrint() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  useEffect(() => {
    api.view<typeof rows>('instructor_reports').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([]))
  }, [])
  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: 40 }}>
      <div className="row-between mb-4">
        <b style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem' }}>{t('ir.title')}</b>
        <span className="t-tiny">{fmtDate(new Date().toISOString())}</span>
      </div>
      <table className="tbl">
        <thead><tr><th>{t('gr.course')}</th><th>{t('c.students')}</th><th>{t('st.avgProgress')}</th><th>{t('id.rating')}</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}><td>{String(r.course_title || '—')}</td><td>{String(r.students ?? 0)}</td><td>{Number(r.avg_progress ?? 0).toFixed(0)}%</td><td>{Number(r.rating ?? 0).toFixed(1)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ═══════════════ Ao vivo ═══════════════ */
export function InstructorLive() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; title: string; course_title?: string; scheduled_at?: string; embed_url?: string; status?: string }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('instructor_live').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.live')}</span><h1 className="t-h1">{t('live.title')}</h1></div></div>
      {rows.length === 0 ? <Empty title={t('ilive.none') || 'Sem sessões agendadas'} body={t('ilive.hint') || 'Cria aulas do tipo «Ao vivo» e marca a data/hora.'} icon={<Radio size={26} />} /> : (
        <div className="grid grid-2">
          {rows.map((l) => (
            <div key={l.id} className="card card-pad">
              <div className="row-between mb-2">
                <Chip tone={l.status === 'live' ? 'coral' : 'lav'}>{l.status === 'live' ? (t('live.now')) : (t('live.scheduled'))}</Chip>
                <span className="t-tiny">{l.scheduled_at ? fmtDateTime(l.scheduled_at) : ''}</span>
              </div>
              <b style={{ fontFamily: 'var(--serif)' }}>{l.title}</b>
              <div className="t-tiny mt-1">{l.course_title}</div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ═══════════════ Ganhos ═══════════════ */
export function InstructorEarnings() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('earnings_full').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  const total = (rows || []).filter((r) => r.status === 'approved' || r.status === 'paid').reduce((s, r) => s + Number(r.amount || 0), 0)
  const pending = (rows || []).filter((r) => r.status === 'pending').reduce((s, r) => s + Number(r.amount || 0), 0)
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.earnings')}</span><h1 className="t-h1">{t('ie.title') || 'Ganhos'}</h1></div></div>
      <div className="stat-row mb-6">
        <Stat n={fmtMoney(total)} label={t('ie.available') || 'Disponível'} />
        <Stat n={fmtMoney(pending)} label={t('ie.pending') || 'Pendente'} tone="amber" />
      </div>
      {rows.length === 0 ? <Empty title={t('ie.empty') || 'Sem movimentos'} icon={<Wallet size={26} />} /> : (
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>{t('pa.date')}</th><th>{t('gr.course')}</th><th>{t('ie.kind') || 'Tipo'}</th><th style={{ textAlign: 'right' }}>{t('pa.amount')}</th><th>{t('pa.status')}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{fmtDate(String(r.created_at || ''))}</td>
                <td className="strong">{String(r.course_title || '—')}</td>
                <td>{String(r.kind || 'comissão')}</td>
                <td className="num" style={{ textAlign: 'right' }}>{fmtMoney(Number(r.amount || 0), String(r.currency || 'MZN'))}</td>
                <td><Chip tone={r.status === 'paid' ? 'olive' : 'amber'}>{String(r.status || '—')}</Chip></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  )
}

/* ═══════════════ Avaliações recebidas ═══════════════ */
export function InstructorReviews() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; course_title?: string; rating: number; comment?: string; user_name?: string; created_at?: string }>>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof rows>('reviews_full').then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }, [])
  if (loading) return <Loading />
  const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.reviews')}</span><h1 className="t-h1">{t('irv.title') || 'Avaliações'}</h1></div>
        {rows.length > 0 && <Chip tone="amber"><Star size={11} />{avg.toFixed(1)} · {rows.length}</Chip>}</div>
      {rows.length === 0 ? <Empty title={t('irv.none') || 'Ainda sem avaliações'} icon={<Star size={26} />} /> : (
        <div className="stack" style={{ gap: 12 }}>
          {rows.map((r) => (
            <div key={r.id} className="card card-pad row" style={{ gap: 14, alignItems: 'flex-start' }}>
              <Avatar name={r.user_name || '?'} tone="lav" />
              <div className="grow">
                <div className="row-between">
                  <b style={{ fontSize: '0.9rem' }}>{r.user_name} · {r.course_title}</b>
                  <span style={{ color: 'var(--amber)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                {r.comment && <p className="t-body mt-1" style={{ fontSize: '0.9rem' }}>{r.comment}</p>}
                <span className="t-tiny">{fmtDate(r.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/* ═══════════════ Mensagens ═══════════════ */
export function InstructorMessages() {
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
                  {m.body}<div className="t-tiny" style={{ color: m.sender_id === profile?.id ? 'var(--on-ink-mute)' : 'var(--ink-faint)', marginTop: 2 }}>{fmtDateTime(m.created_at)}</div>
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

/* type map para o router */
export type InstructorScreensMap = {
  InstructorDashboard: typeof InstructorDashboard
  InstructorCourses: typeof InstructorCourses
  CourseEditorPage: typeof CourseEditorPage
  InstructorLessons: typeof InstructorLessons
  InstructorAssessments: typeof InstructorAssessments
  InstructorReports: typeof InstructorReports
  InstructorReportsPrint: typeof InstructorReportsPrint
  InstructorLive: typeof InstructorLive
  InstructorStudents: typeof InstructorStudents
  InstructorGradebook: typeof InstructorGradebook
  InstructorEarnings: typeof InstructorEarnings
  InstructorReviews: typeof InstructorReviews
  InstructorMessages: typeof InstructorMessages
}

void ArrowRight
void useConfirm
void useMemo
