#!/usr/bin/env python3
# v2.25 — instructor.tsx: novas páginas Aulas/Avaliações/Ao vivo + nav + icons
P = 'src/components/views/instructor.tsx'
src = open(P).read()
orig = len(src)

# 1) imports de ícones novos
old_icons = "  MessageSquare, Bell, ClipboardList, ClipboardCheck, Video, CalendarClock, UserPlus,\n} from 'lucide-react'"
new_icons = "  MessageSquare, Bell, ClipboardList, ClipboardCheck, Video, CalendarClock, UserPlus,\n  Radio, Copy, Megaphone, ListVideo,\n} from 'lucide-react'"
assert old_icons in src, 'icons anchor'
src = src.replace(old_icons, new_icons, 1)

# 2) INSTRUCTOR_NAV com as novas entradas
old_nav = """  { key: 'n.coursesMgmt', path: 'instructor/courses', icon: BookOpen },
  { key: 'n.students', path: 'instructor/students', icon: Users },"""
new_nav = """  { key: 'n.coursesMgmt', path: 'instructor/courses', icon: BookOpen },
  { key: 'n.lessons', path: 'instructor/lessons', icon: ListVideo },
  { key: 'n.assessments', path: 'instructor/assessments', icon: ClipboardCheck },
  { key: 'n.live', path: 'instructor/live', icon: Radio },
  { key: 'n.students', path: 'instructor/students', icon: Users },"""
assert old_nav in src, 'nav anchor'
src = src.replace(old_nav, new_nav, 1)

# 3) novas páginas no fim do ficheiro
PAGES = r'''

// ─── v2.25: Aulas — gestão de aulas por curso (atalho directo na navegação) ───
type AsgRow = { id: string; lesson_id: string | null; due_date: string | null; submissions_count: number; pending_count: number }

export function InstructorLessons() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [courseId, setCourseId] = useState('')
  const [lessons, setLessons] = useState<(Lesson & { quiz_title?: string | null })[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [asgRows, setAsgRows] = useState<AsgRow[]>([])
  const [lessonDialog, setLessonDialog] = useState<LessonDlg | null>(null)
  const [subsList, setSubsList] = useState<SubtitleRow[]>([])

  useEffect(() => {
    api.view<ICourse[]>('instructor_courses').then((r) => {
      setCourses(r.data)
      if (r.data && r.data.length > 0) setCourseId((prev) => prev || r.data[0].id)
    }).catch(() => setCourses([]))
  }, [])

  const loadAll = useCallback(() => {
    if (!courseId) return
    api.view<(Lesson & { quiz_title?: string | null })[]>('course_lessons_admin', { course_id: courseId })
      .then((r) => setLessons(r.data)).catch(() => setLessons([]))
    api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: courseId }] })
      .then((r) => setQuizzes((r.data as unknown as Quiz[]) || [])).catch(() => setQuizzes([]))
    api.view<AsgRow[]>('assignments_for_course', { course_id: courseId })
      .then((r) => setAsgRows(r.data || [])).catch(() => setAsgRows([]))
  }, [courseId])
  useEffect(() => { loadAll() }, [loadAll])

  const saveLesson = async () => {
    if (!lessonDialog || !lessonDialog.title || !courseId) return
    try {
      await persistLesson(courseId, lessonDialog, subsList, lessons.length)
      toast.success(t('c.saved'))
      setLessonDialog(null)
      loadAll()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const delLesson = async (id: string) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: id }, { op: 'eq', col: 'course_id', val: courseId }] })
    loadAll()
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const a = lessons[idx]
    const b = lessons[idx + dir]
    if (!a || !b) return
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: a.id }, { op: 'eq', col: 'course_id', val: courseId }], payload: { sort_order: b.sort_order } })
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: b.id }, { op: 'eq', col: 'course_id', val: courseId }], payload: { sort_order: a.sort_order } })
    loadAll()
  }

  if (!courses) return <Loading />

  const lessonIcon = (l: Lesson) => l.lesson_type === 'video' ? <PlayCircle className="w-4 h-4" /> : l.lesson_type === 'pdf' ? <FileText className="w-4 h-4" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-4 h-4" /> : l.lesson_type === 'assignment' ? <ClipboardList className="w-4 h-4" /> : l.lesson_type === 'live' ? <Video className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />

  const openNew = () => { setSubsList([]); setLessonDialog({ lesson_type: 'video', sort_order: lessons.length + 1, is_free: false }) }

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="instructor-lessons">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('n.lessons')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('ls.hint')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger className="w-full sm:w-64" data-testid="lessons-course-select"><SelectValue placeholder={t('ls.chooseCourse')} /></SelectTrigger>
            <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
          </Select>
          <Button size="sm" disabled={!courseId} onClick={openNew} data-testid="lessons-add">
            <Plus className="w-4 h-4 mr-1.5" /> {t('in.addLesson')}
          </Button>
        </div>
      </div>

      {courses.length === 0 ? (
        <Empty icon={BookOpen} title={t('in.noCourses')}
          action={<Button onClick={() => navigate('instructor/course-editor', { id: 'new' })}>{t('in.newCourse')}</Button>} />
      ) : !courseId ? null : lessons.length === 0 ? (
        <Empty icon={ListVideo} title={t('ls.empty')} action={<Button onClick={openNew}>{t('in.addLesson')}</Button>} />
      ) : (
        <div className="space-y-2">
          {lessons.map((l, i) => (
            <div key={l.id} className="flex items-center gap-3 border rounded-xl px-3 py-2.5">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => move(i, -1)} className="text-muted-foreground hover:text-foreground rotate-180" aria-label="mover cima"><GripVertical className="w-3.5 h-3.5" /></button>
                <button onClick={() => move(i, 1)} className="text-muted-foreground hover:text-foreground" aria-label="mover baixo"><GripVertical className="w-3.5 h-3.5" /></button>
              </div>
              <span className="text-orange-600">{lessonIcon(l)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{l.title}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`lty.${l.lesson_type}`, l.lesson_type)} · {l.duration || 0} min
                  {l.quiz_title ? ` · 📋 ${l.quiz_title}` : ''}
                  {l.lesson_type === 'live' && l.scheduled_at ? ` · ${fmtDateTime(l.scheduled_at)}` : ''}
                </p>
              </div>
              {l.is_free && <Badge variant="outline" className="text-[10px]">{t('co.free')}</Badge>}
              {l.lesson_type === 'assignment' && (() => {
                const row = asgRows.find((a) => a.lesson_id === l.id)
                return row ? (
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => navigate('instructor/assessments')}>
                    <ClipboardCheck className="w-3.5 h-3.5 mr-1" /> {t('asg.submissionsBtn').replace('{n}', String(row.submissions_count))}{row.pending_count > 0 && <span className="ml-1 rounded-full bg-orange-500 text-white px-1.5 text-[10px]">{row.pending_count}</span>}
                  </Button>
                ) : null
              })()}
              <Button size="icon" variant="ghost" onClick={() => { setSubsList((l.subtitles as unknown as SubtitleRow[] | null) || []); setLessonDialog(l) }} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => delLesson(l.id)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
        </div>
      )}

      <LessonDialogShared state={lessonDialog} setState={setLessonDialog} quizzes={quizzes} subsList={subsList} setSubsList={setSubsList}
        dueFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).due_date} onSave={saveLesson} t={t} />
    </div>
  )
}

// ─── v2.25: Avaliações — quizzes e trabalhos do formador num só lugar ───
type QuizRow = Quiz & { course_title?: string; question_count?: number }
type AsgFullRow = { id: string; course_id: string; course_title: string; lesson_id: string | null; title: string; due_date: string | null; lesson_title: string; submissions_count: number; pending_count: number }

export function InstructorAssessments() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [tab, setTab] = useState<'quizzes' | 'assignments'>('quizzes')
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [quizzes, setQuizzes] = useState<QuizRow[] | null>(null)
  const [asgs, setAsgs] = useState<AsgFullRow[] | null>(null)
  const [builder, setBuilder] = useState<null | { id?: string; course_id: string; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[] }>(null)
  const [gradeDlg, setGradeDlg] = useState<null | { assignment: Assignment; submissions: AssignmentSubmission[] }>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.view<ICourse[]>('instructor_courses').then((r) => {
      const cl = r.data || []
      setCourses(cl)
      const ids = cl.map((c) => c.id)
      if (ids.length === 0) { setQuizzes([]); setAsgs([]); return }
      Promise.all([
        api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'in', col: 'course_id', val: ids }], order: { col: 'created_at', ascending: false }, limit: 1000 }),
        api.view<AsgFullRow[]>('instructor_assignments'),
      ]).then(([qz, ag]) => {
        const ql = (qz.data as unknown as Quiz[]) || []
        setAsgs(ag.data || [])
        const qids = ql.map((x) => x.id)
        const req = qids.length
          ? api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'in', col: 'quiz_id', val: qids }], limit: 5000 })
          : Promise.resolve({ data: [] })
        req.then((qq) => {
          const qs = ((qq.data as unknown as QuizQuestion[]) || [])
          setQuizzes(ql.map((x) => ({ ...x, course_title: cl.find((cc) => cc.id === x.course_id)?.title || '—', question_count: qs.filter((y) => y.quiz_id === x.id).length })))
        }).catch(() => setQuizzes(ql))
      })
    }).catch(() => { setQuizzes([]); setAsgs([]) })
  }, [])
  useEffect(() => { load() }, [load])

  const openBuilder = (q?: QuizRow) => {
    if (!courses || courses.length === 0) { toast.error(t('ad.needCourse')); return }
    if (q) setBuilder({ id: q.id, course_id: q.course_id, title: q.title, passing_score: q.passing_score ?? 70, time_limit: q.time_limit ?? null, questions: [] })
    else setBuilder({ course_id: courses[0].id, title: '', passing_score: 70, time_limit: null, questions: [] })
  }

  const saveBuilder = async () => {
    if (!builder || !builder.title) { toast.error(t('ad.quizNeedsTitle')); return }
    setBusy(true)
    try {
      let quizId = builder.id
      const qPayload = { course_id: builder.course_id, title: builder.title, passing_score: Number(builder.passing_score) || 70, time_limit: builder.time_limit ? Number(builder.time_limit) : null }
      if (quizId) await api.data({ op: 'update', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quizId }, { op: 'eq', col: 'course_id', val: builder.course_id }], payload: qPayload })
      else {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: qPayload })
        quizId = (r.data as unknown as Quiz)?.id || undefined
      }
      if (!quizId) throw new Error('quiz id')
      const existing = await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }] })
      const oldIds = ((existing.data as unknown as QuizQuestion[]) || []).map((x) => x.id)
      const keep = (builder.questions || []).filter((x) => x.id).map((x) => x.id)
      for (const oldId of oldIds.filter((x) => !keep.includes(x))) {
        await api.data({ op: 'delete', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }, { op: 'eq', col: 'id', val: oldId }] })
      }
      for (const [i, question] of (builder.questions || []).entries()) {
        const qp = { quiz_id: quizId, question_type: question.question_type, question_text: question.question_text, options: question.question_type === 'multiple_choice' ? question.options : null, correct_answer: question.correct_answer || '', points: Number(question.points) || 10, sort_order: i + 1 }
        if (question.id) await api.data({ op: 'update', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }, { op: 'eq', col: 'id', val: question.id }], payload: qp })
        else await api.data({ op: 'insert', table: 'quiz_questions', payload: qp })
      }
      toast.success(t('c.saved')); setBuilder(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const del = async (quiz: QuizRow) => {
    if (!confirm(t('c.confirmDelete'))) return
    setBusy(true)
    try {
      const qs = await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quiz.id }] })
      for (const q of ((qs.data as unknown as QuizQuestion[]) || [])) {
        await api.data({ op: 'delete', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quiz.id }, { op: 'eq', col: 'id', val: q.id }] })
      }
      await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'quiz_id', val: quiz.id }, { op: 'eq', col: 'course_id', val: quiz.course_id }], payload: { quiz_id: null } })
      await api.data({ op: 'delete', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quiz.id }, { op: 'eq', col: 'course_id', val: quiz.course_id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const openGrading = async (assignmentId: string) => {
    try {
      const r = await api.view<{ assignment: Assignment; submissions: AssignmentSubmission[] }>('assignment_submissions_list', { assignment_id: assignmentId })
      setGradeDlg(r.data)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!quizzes || !asgs || !courses) return <Loading />

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="instructor-assessments">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t('n.assessments')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('av.hint')}</p>
        </div>
        {tab === 'quizzes' && (
          <Button size="sm" onClick={() => openBuilder()} data-testid="assessments-new-quiz">
            <Plus className="w-4 h-4 mr-1.5" /> {t('in.newQuiz')}
          </Button>
        )}
      </div>

      {/* separadores */}
      <div className="flex gap-2 border-b pb-px">
        <button onClick={() => setTab('quizzes')} data-testid="tab-quizzes"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 -mb-px flex items-center gap-1.5 ${tab === 'quizzes' ? 'border-orange-500 text-orange-600 bg-orange-500/5' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <HelpCircle className="w-4 h-4" /> {t('n.quizzes')} ({quizzes.length})
        </button>
        <button onClick={() => setTab('assignments')} data-testid="tab-assignments"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 -mb-px flex items-center gap-1.5 ${tab === 'assignments' ? 'border-orange-500 text-orange-600 bg-orange-500/5' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <ClipboardList className="w-4 h-4" /> {t('asg.pageTitle')} ({asgs.length})
        </button>
      </div>

      {tab === 'quizzes' && (
        quizzes.length === 0 ? <Empty icon={HelpCircle} title={t('av.noQuizzes')} action={<Button onClick={() => openBuilder()}>{t('in.newQuiz')}</Button>} /> : (
          <div className="space-y-3">
            {quizzes.map((x) => (
              <Card key={x.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="text-orange-600"><HelpCircle className="w-5 h-5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{x.title}</p>
                  <p className="text-xs text-muted-foreground">{x.course_title} · {x.question_count || 0} {t('ad.questionCount')} · {t('st.minRequired')}: {x.passing_score}%{x.time_limit ? ` · ${x.time_limit} min` : ''}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => openBuilder(x)} data-testid={`av-quiz-edit-${x.id}`}><Pencil className="w-3.5 h-3.5 mr-1.5" /> {t('c.edit')}</Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(x)} aria-label={t('c.delete')} disabled={busy}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent></Card>
            ))}
          </div>
        )
      )}

      {tab === 'assignments' && (
        asgs.length === 0 ? <Empty icon={ClipboardList} title={t('av.noAssignments')} /> : (
          <div className="space-y-3">
            {asgs.map((a) => (
              <Card key={a.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="text-orange-600"><ClipboardList className="w-5 h-5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.course_title}{a.lesson_title ? ` · ${a.lesson_title}` : ''}</p>
                </div>
                {a.due_date && <span className={`text-xs flex items-center gap-1 ${Date.now() > new Date(a.due_date).getTime() ? 'text-rose-600' : 'text-muted-foreground'}`}><CalendarClock className="w-3.5 h-3.5" /> {fmtDateTime(a.due_date)}</span>}
                <Button size="sm" variant={a.pending_count > 0 ? 'default' : 'outline'} className={a.pending_count > 0 ? 'bg-orange-600 hover:bg-orange-700' : ''} onClick={() => openGrading(a.id)} data-testid={`av-grade-${a.id}`}>
                  <ClipboardCheck className="w-3.5 h-3.5 mr-1.5" /> {t('asg.submissionsBtn').replace('{n}', String(a.submissions_count))}
                  {a.pending_count > 0 && <span className="ml-1.5 rounded-full bg-white/25 px-1.5 text-[10px]">{a.pending_count}</span>}
                </Button>
              </CardContent></Card>
            ))}
          </div>
        )
      )}

      {builder && (
        <QuizBuilder
          state={builder}
          setState={(s) => setBuilder((prev) => (s ? { ...(prev || { course_id: courses[0]?.id || '' }), ...s } : null))}
          onSave={saveBuilder}
          t={t}
        />
      )}
      <GradingDialogShared state={gradeDlg} setState={setGradeDlg} t={t} onSaved={load} />
    </div>
  )
}

// ─── v2.25: Ao vivo — agendar e gerir aulas ao vivo (todas as disciplinas) ───
type LiveRow = { id: string; course_id: string; course_title: string; title: string; scheduled_at: string | null; live_url: string | null; duration: number; students: number }

export function InstructorLive() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [rows, setRows] = useState<LiveRow[] | null>(null)
  const [dlg, setDlg] = useState<null | { id?: string; course_id: string; title: string; when: string; url: string }>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    Promise.all([api.view<ICourse[]>('instructor_courses'), api.view<LiveRow[]>('instructor_live')])
      .then(([c, l]) => { setCourses(c.data || []); setRows(l.data || []) })
      .catch(() => { setCourses([]); setRows([]) })
  }, [])
  useEffect(() => { load() }, [load])

  const now = Date.now()
  const upcoming = (rows || []).filter((r) => r.scheduled_at && new Date(r.scheduled_at).getTime() + Math.max(15, r.duration) * 60000 >= now)
  const past = (rows || []).filter((r) => !r.scheduled_at || new Date(r.scheduled_at).getTime() + Math.max(15, r.duration) * 60000 < now)

  const save = async () => {
    if (!dlg || !dlg.title.trim() || !dlg.course_id) { toast.error(t('ls.needTitleCourse')); return }
    setBusy(true)
    try {
      const iso = fromLocalInput(dlg.when)
      if (dlg.id) {
        await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: dlg.id }, { op: 'eq', col: 'course_id', val: dlg.course_id }], payload: { title: dlg.title.trim(), scheduled_at: iso, live_url: dlg.url || null } })
      } else {
        await api.data({ op: 'insert', table: 'lessons', payload: { course_id: dlg.course_id, title: dlg.title.trim(), lesson_type: 'live', duration: 60, is_free: false, sort_order: 999, status: 1, description: '', content: '', video_url: '', scheduled_at: iso, live_url: dlg.url || null } })
      }
      toast.success(t('c.saved'))
      setDlg(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const del = async (r: LiveRow) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: r.id }, { op: 'eq', col: 'course_id', val: r.course_id }] })
    load()
  }

  const copyLink = async (url: string) => {
    try { await navigator.clipboard.writeText(url); toast.success(t('live.copied')) }
    catch { toast.error(t('c.error')) }
  }

  const notify = async (r: LiveRow) => {
    try {
      const enr = await api.data<{ student_id: string }>({ op: 'select', table: 'enrollments', filters: [{ op: 'eq', col: 'course_id', val: r.course_id }], limit: 1000 })
      const students = [...new Set((((enr.data as unknown as { student_id: string }[]) || []).map((x) => x.student_id)))]
      let n = 0
      for (const sid of students) {
        await api.data({ op: 'insert', table: 'notifications', payload: {
          user_id: sid,
          title: t('live.notifTitle'),
          message: `${r.title} — ${r.course_title}${r.scheduled_at ? ' · ' + fmtDateTime(r.scheduled_at) : ''}`,
          link: 'student/live', type: 'live',
        } })
        n++
      }
      toast.success(t('live.notified').replace('{n}', String(n)))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!courses || !rows) return <Loading />

  const openNew = () => {
    if (courses.length === 0) { toast.error(t('ad.needCourse')); return }
    setDlg({ course_id: courses[0].id, title: '', when: '', url: '' })
  }

  const openEdit = (r: LiveRow) => setDlg({ id: r.id, course_id: r.course_id, title: r.title, when: toLocalInput(r.scheduled_at), url: r.live_url || '' })

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="instructor-live">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Radio className="w-6 h-6 text-rose-500" /> {t('n.live')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('live.pageHint')}</p>
        </div>
        <Button size="sm" onClick={openNew} data-testid="live-new">
          <Plus className="w-4 h-4 mr-1.5" /> {t('live.schedule')}
        </Button>
      </div>

      {rows.length === 0 ? (
        <Empty icon={Radio} title={t('live.none')} action={<Button onClick={openNew}>{t('live.schedule')}</Button>} />
      ) : (
        <>
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase">{t('live.upcomingTitle')} ({upcoming.length})</h2>
            {upcoming.length === 0 && <p className="text-sm text-muted-foreground">{t('live.none')}</p>}
            {upcoming.map((r) => (
              <Card key={r.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="text-rose-500"><Radio className="w-5 h-5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.course_title} · {r.students} {t('co.students')}</p>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" /> {r.scheduled_at ? fmtDateTime(r.scheduled_at) : t('live.unscheduled')}</div>
                <div className="flex gap-1.5">
                  {r.live_url && (
                    <Button size="icon" variant="ghost" onClick={() => copyLink(r.live_url as string)} aria-label={t('live.copyLink')} title={t('live.copyLink')}><Copy className="w-4 h-4" /></Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => notify(r)} data-testid={`live-notify-${r.id}`}>
                    <Megaphone className="w-3.5 h-3.5 mr-1.5" /> {t('live.notifyBtn')}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(r)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent></Card>
            ))}
          </div>
          {past.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase">{t('live.pastTitle')} ({past.length})</h2>
              {past.slice(0, 12).map((r) => (
                <Card key={r.id} className="py-0 opacity-75"><CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <span className="text-muted-foreground"><Radio className="w-4 h-4" /></span>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium truncate">{r.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{r.course_title}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{r.scheduled_at ? fmtDateTime(r.scheduled_at) : '—'}</span>
                  <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label={t('c.edit')}><Pencil className="w-3.5 h-3.5" /></Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(r)} aria-label={t('c.delete')}><Trash2 className="w-3.5 h-3.5" /></Button>
                </CardContent></Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* dialog agendar/editar aula ao vivo */}
      <Dialog open={!!dlg} onOpenChange={(o) => !o && setDlg(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Radio className="w-4 h-4 text-rose-500" /> {dlg?.id ? t('c.edit') : t('live.schedule')}</DialogTitle></DialogHeader>
          {dlg && (
            <div className="space-y-4">
              <div><Label>{t('co.category') === '' ? '' : t('ls.course')} *</Label>
                <Select value={dlg.course_id} onValueChange={(v) => setDlg({ ...dlg, course_id: v })}>
                  <SelectTrigger className="mt-1.5" data-testid="live-course"><SelectValue placeholder={t('ls.chooseCourse')} /></SelectTrigger>
                  <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                </Select></div>
              <div><Label>{t('in.lessonTitle')} *</Label>
                <Input value={dlg.title} onChange={(e) => setDlg({ ...dlg, title: e.target.value })} className="mt-1.5" data-testid="live-title" /></div>
              <div><Label>{t('live.scheduledAt')}</Label>
                <Input type="datetime-local" dir="ltr" value={dlg.when} onChange={(e) => setDlg({ ...dlg, when: e.target.value })} className="mt-1.5" data-testid="live-when" /></div>
              <div><Label>{t('live.url')}</Label>
                <Input value={dlg.url} onChange={(e) => setDlg({ ...dlg, url: e.target.value })} className="mt-1.5" placeholder="https://meet.google.com/… · https://zoom.us/j/… · https://meet.jit.si/…" dir="ltr" data-testid="live-url" />
                <p className="text-xs text-muted-foreground mt-1">{t('live.urlHint')}</p></div>
              <Button className="w-full" onClick={save} disabled={busy} data-testid="live-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
'''

src = src.rstrip() + '\n' + PAGES
open(P, 'w').write(src)
print(f'OK: {orig} -> {len(src)} chars')

chk = open(P).read()
for name in ['InstructorLessons', 'InstructorAssessments', 'InstructorLive', 'LessonDialogShared', 'GradingDialogShared', 'async function persistLesson']:
    assert f'export function {name}' in chk, f'{name} em falta'
assert chk.count("key: 'n.live'") == 1
print('Componentes e nav OK')
