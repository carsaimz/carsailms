#!/usr/bin/env python3
# v2.28 — instructor.tsx (base v2.27): componentes partilhados + saveLesson/openGrading limpos
P = 'src/components/views/instructor.tsx'
src = open(P).read()
orig = len(src)

# 1) inserir bloco partilhado depois de fromLocalInput
anchor = """export function fromLocalInput(s: string): string | null {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d.toISOString()
}
"""
assert anchor in src, 'fromLocalInput anchor'
assert 'export interface LessonDlg' not in src, 'shared block already present'

SHARED = anchor + """
// ─── v2.28: partilhados entre o editor de curso e as novas páginas Aulas/Avaliações/Ao vivo ──
export interface LessonDlg extends Partial<Lesson> { scheduled_input?: string; due_input?: string }
export type SubtitleRow = { lang: string; label: string; src: string }

/** Converte o valor do <input datetime-local> mantendo o valor já gravado quando
 *  o campo não foi tocado (antes, regravar sem tocar apagava a data — corrigido na v2.28). */
function dtFromInput(input: string | undefined, existing?: string | null): string | null {
  if (input !== undefined && input !== '') return fromLocalInput(input)
  if (input !== undefined) return null // campo limpo explicitamente
  return existing || null
}

/** v2.28: grava aula (insert/update) e sincroniza a linha assignments quando o tipo é
 *  "trabalho". Usada pelo editor de curso, pela página Aulas e pela página Ao vivo. */
export async function persistLesson(courseId: string, dlg: LessonDlg, subs: SubtitleRow[], lessonCount: number): Promise<string | undefined> {
  const payload = {
    course_id: courseId,
    title: dlg.title,
    description: dlg.description || '',
    lesson_type: dlg.lesson_type || 'video',
    content: dlg.content || '',
    video_url: dlg.video_url || '',
    pdf_base64: dlg.pdf_base64 || null,
    quiz_id: dlg.quiz_id || null,
    duration: Number(dlg.duration) || 15,
    is_free: !!dlg.is_free,
    sort_order: Number(dlg.sort_order) || lessonCount + 1,
    status: 1,
    // legendas VTT do player (URL ou base64)
    subtitles: subs.length ? subs : null,
    // aula ao vivo
    scheduled_at: dlg.lesson_type === 'live' ? dtFromInput(dlg.scheduled_input, dlg.scheduled_at) : null,
    live_url: dlg.lesson_type === 'live' ? (dlg.live_url || null) : null,
  }
  let lessonId = dlg.id
  if (dlg.id) {
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: dlg.id }, { op: 'eq', col: 'course_id', val: courseId }], payload })
  } else {
    const r = await api.data<Lesson>({ op: 'insert', table: 'lessons', payload })
    lessonId = (r.data as unknown as Lesson)?.id || undefined
  }
  // aula do tipo trabalho — sincroniza a linha assignments (fonte de prazo/instruções)
  if (lessonId && dlg.lesson_type === 'assignment') {
    const due = dtFromInput(dlg.due_input, null)
    const asgPayload = { course_id: courseId, lesson_id: lessonId, title: dlg.title, description: dlg.content || dlg.description || '', due_date: due }
    const existing = await api.data<Assignment>({ op: 'select', table: 'assignments', filters: [{ op: 'eq', col: 'lesson_id', val: lessonId }], limit: 1 })
    const row = (existing.data as unknown as Assignment[] | undefined)?.[0]
    if (row) await api.data({ op: 'update', table: 'assignments', filters: [{ op: 'eq', col: 'id', val: row.id }, { op: 'eq', col: 'course_id', val: courseId }], payload: asgPayload })
    else await api.data({ op: 'insert', table: 'assignments', payload: asgPayload })
  }
  return lessonId
}

/** v2.28: dialog de aula (todos os tipos) partilhado pelo editor e pela página Aulas. */
export function LessonDialogShared({ state, setState, quizzes, subsList, setSubsList, dueFallback, onSave, t }: {
  state: LessonDlg | null
  setState: (s: LessonDlg | null) => void
  quizzes: Quiz[]
  subsList: SubtitleRow[]
  setSubsList: (l: SubtitleRow[]) => void
  dueFallback?: string | null
  onSave: () => void
  t: (k: string, f?: string) => string
}) {
  return (
    <Dialog open={!!state} onOpenChange={(o) => !o && setState(null)}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>{state?.id ? t('c.edit') : t('in.addLesson')}</DialogTitle></DialogHeader>
        {state && (
          <div className="space-y-4">
            <div><Label>{t('in.lessonTitle')} *</Label>
              <Input value={state.title || ''} onChange={(e) => setState({ ...state, title: e.target.value })} className="mt-1.5" data-testid="lesson-title" /></div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div><Label>{t('in.lessonType')}</Label>
                <Select value={state.lesson_type || 'video'} onValueChange={(v) => setState({ ...state, lesson_type: v as Lesson['lesson_type'] })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="text">Texto</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                    <SelectItem value="assignment">{t('lty.assignment')}</SelectItem>
                    <SelectItem value="live">{t('lty.live')}</SelectItem>
                  </SelectContent>
                </Select></div>
              <div><Label>{t('co.duration')} (min)</Label>
                <Input type="number" value={state.duration ?? 15} onChange={(e) => setState({ ...state, duration: Number(e.target.value) })} className="mt-1.5" /></div>
              <div><Label>{t('in.sortOrder')}</Label>
                <Input type="number" value={state.sort_order ?? 1} onChange={(e) => setState({ ...state, sort_order: Number(e.target.value) })} className="mt-1.5" /></div>
            </div>
            {state.lesson_type === 'video' && (
              <div><Label>{t('in.videoUrl')}</Label>
                <Input value={state.video_url || ''} onChange={(e) => setState({ ...state, video_url: e.target.value })} className="mt-1.5" placeholder="https://youtube.com/watch?v=… ou https://…/aula.mp4" data-testid="lesson-video-url" /></div>
            )}
            {/* legendas VTT (só para vídeo directo mp4/webm; YouTube usa as do próprio vídeo) */}
            {state.lesson_type === 'video' && (
              <div>
                <Label>{t('in.subtitles')} <span className="text-muted-foreground">({t('in.subtitlesHint')})</span></Label>
                <div className="mt-1.5 space-y-2">
                  {subsList.map((s, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <Input value={s.lang} onChange={(e) => setSubsList(subsList.map((x, xi) => xi === i ? { ...x, lang: e.target.value.toLowerCase().slice(0, 5) } : x))} className="w-20" placeholder="pt" aria-label="lang" />
                      <Input value={s.label} onChange={(e) => setSubsList(subsList.map((x, xi) => xi === i ? { ...x, label: e.target.value } : x))} className="w-28" placeholder="Português" aria-label="label" />
                      <Input value={s.src.startsWith('data:') ? '✓ ficheiro VTT' : s.src} disabled={s.src.startsWith('data:')}
                        onChange={(e) => setSubsList(subsList.map((x, xi) => xi === i ? { ...x, src: e.target.value } : x))} className="flex-1 font-mono text-xs" placeholder="URL .vtt ou ficheiro" aria-label="src" />
                      <Button type="button" size="icon" variant="ghost" className="text-rose-600" onClick={() => setSubsList(subsList.filter((_, xi) => xi !== i))}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setSubsList([...subsList, { lang: 'pt', label: 'Português', src: '' }])}>
                      <Plus className="w-4 h-4 mr-1.5" /> {t('in.addSubtitle')}
                    </Button>
                    <label className="flex items-center gap-1.5 border rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-secondary/60 text-xs">
                      <Upload className="w-3.5 h-3.5" /> {t('in.uploadVtt')}
                      <input type="file" accept=".vtt,text/vtt" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0]; if (!f) return
                        const b64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(f) })
                        const lang = (f.name.split('.')[0] || 'pt').slice(0, 5).toLowerCase()
                        setSubsList([...subsList.filter((x) => x.lang !== lang), { lang, label: f.name.replace(/\\.vtt$/i, ''), src: b64 }])
                      }} />
                    </label>
                  </div>
                </div>
              </div>
            )}
            {state.lesson_type === 'text' && (
              <div><Label>{t('in.textContent')}</Label>
                <div className="mt-1.5"><RichEditor value={state.content || ''} onChange={(v) => setState({ ...state, content: v })} variant="standard" /></div></div>
            )}
            {/* aula do tipo trabalho — instruções + prazo */}
            {state.lesson_type === 'assignment' && (
              <>
                <div><Label>{t('asg.instructions')}</Label>
                  <div className="mt-1.5"><RichEditor value={state.content || ''} onChange={(v) => setState({ ...state, content: v })} variant="standard" /></div>
                  <p className="text-xs text-muted-foreground mt-1">{t('asg.instructionsHint')}</p></div>
                <div><Label>{t('asg.dueDate')}</Label>
                  <Input type="datetime-local" dir="ltr" value={state.due_input ?? toLocalInput(dueFallback)}
                    onChange={(e) => setState({ ...state, due_input: e.target.value })} className="mt-1.5" />
                  <p className="text-xs text-muted-foreground mt-1">{t('asg.dueOptional')}</p></div>
              </>
            )}
            {/* aula ao vivo — quando começa e onde entra */}
            {state.lesson_type === 'live' && (
              <>
                <div><Label>{t('live.scheduledAt')}</Label>
                  <Input type="datetime-local" dir="ltr" value={state.scheduled_input ?? toLocalInput(state.scheduled_at)}
                    onChange={(e) => setState({ ...state, scheduled_input: e.target.value })} className="mt-1.5" /></div>
                <div><Label>{t('live.url')}</Label>
                  <Input value={state.live_url || ''} onChange={(e) => setState({ ...state, live_url: e.target.value })} className="mt-1.5" placeholder="https://meet.google.com/… · https://zoom.us/j/… · https://meet.jit.si/…" dir="ltr" />
                  <p className="text-xs text-muted-foreground mt-1">{t('live.urlHint')}</p></div>
              </>
            )}
            {state.lesson_type === 'pdf' && (
              <div><Label>{t('in.pdfFile')}</Label>
                <label className="mt-1.5 flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
                  <Upload className="w-4 h-4" /><span className="truncate">{state.pdf_base64 ? '✓ PDF carregado' : 'PDF (máx. 10MB)'}</span>
                  <input type="file" accept="application/pdf" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setState({ ...state, pdf_base64: await fileToBase64(f) }) }} />
                </label></div>
            )}
            {state.lesson_type === 'quiz' && (
              <div><Label>{t('in.attachQuiz')}</Label>
                <Select value={state.quiz_id || ''} onValueChange={(v) => setState({ ...state, quiz_id: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder="—" /></SelectTrigger>
                  <SelectContent>{quizzes.map((q) => <SelectItem key={q.id} value={q.id}>{q.title}</SelectItem>)}</SelectContent>
                </Select></div>
            )}
            <label className="flex items-center gap-2 text-sm"><Switch checked={!!state.is_free} onCheckedChange={(v) => setState({ ...state, is_free: v })} /> {t('co.free')} (preview)</label>
            <Button className="w-full" onClick={onSave} data-testid="lesson-save"><Save className="w-4 h-4 mr-2" /> {t('in.saveLesson')}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** v2.28: dialog de correcção de entregas partilhado (editor + página Avaliações). */
export function GradingDialogShared({ state, setState, t, onSaved }: {
  state: null | { assignment: Assignment; submissions: AssignmentSubmission[] }
  setState: (s: null | { assignment: Assignment; submissions: AssignmentSubmission[] }) => void
  t: (k: string, f?: string) => string
  onSaved?: () => void
}) {
  const [sel, setSel] = useState<AssignmentSubmission | null>(null)
  const [form, setForm] = useState<{ grade: string; feedback: string }>({ grade: '', feedback: '' })
  const close = () => { setState(null); setSel(null) }
  const save = async () => {
    if (!sel) return
    const g = form.grade === '' ? null : Math.max(0, Math.min(100, Number(form.grade)))
    if (g !== null && isNaN(g)) { toast.error(t('c.error')); return }
    try {
      await api.data({ op: 'update', table: 'assignment_submissions', filters: [{ op: 'eq', col: 'id', val: sel.id }], payload: { grade: g, feedback: form.feedback || null } })
      if (sel.user_id) {
        await api.data({ op: 'insert', table: 'notifications', payload: {
          user_id: sel.user_id,
          title: t('asg.notifTitle'),
          message: `${state?.assignment.title || ''} — ${g !== null ? t('asg.notifGraded').replace('{g}', String(g)) : t('asg.notifFeedbackOnly')}`,
          link: 'student/assignments', type: 'assignment',
        } }).catch(() => {})
      }
      toast.success(t('asg.gradeSaved'))
      const r = await api.view<{ assignment: Assignment; submissions: AssignmentSubmission[] }>('assignment_submissions_list', { assignment_id: sel.assignment_id })
      setState(r.data)
      setSel(null)
      onSaved?.()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  return (
    <Dialog open={!!state} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-orange-600" /> {state?.assignment.title}</DialogTitle></DialogHeader>
        {state && (
          <div className="space-y-3">
            {state.assignment.due_date && <p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" /> {t('asg.due')}: {fmtDateTime(state.assignment.due_date)}</p>}
            {state.submissions.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">{t('asg.noSubmissions')}</p>}
            {state.submissions.map((s) => (
              <div key={s.id} className="border rounded-xl">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 text-left" onClick={() => { setSel(sel?.id === s.id ? null : s); setForm({ grade: s.grade != null ? String(s.grade) : '', feedback: s.feedback || '' }) }} data-testid="submission-row">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase shrink-0">{(s.user_name || 'A').charAt(0)}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{s.user_name}</p><p className="text-xs text-muted-foreground">{fmtDateTime(s.updated_at || s.created_at)}</p></div>
                  {s.status === 'graded' ? <Badge className="bg-emerald-600 text-[10px]">{t('asg.graded')} · {Number(s.grade)}%</Badge> : <Badge variant="secondary" className="text-[10px]">{t('asg.pendingReview')}</Badge>}
                </button>
                {sel?.id === s.id && (
                  <div className="px-3 pb-3 space-y-3 border-t pt-3">
                    {s.body && <RichContent html={s.body} className="text-sm bg-secondary/40 rounded-lg p-3" />}
                    {s.file_base64 && (
                      <a href={s.file_base64} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:underline">
                        <FileText className="w-3.5 h-3.5" /> {t('asg.openAttachment')}
                      </a>
                    )}
                    <div className="grid sm:grid-cols-[7rem_1fr] gap-3">
                      <div><Label>{t('asg.grade')} (0-100)</Label>
                        <Input type="number" min={0} max={100} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="mt-1.5" data-testid="grade-input" /></div>
                      <div><Label>{t('asg.feedback')}</Label>
                        <Textarea value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} className="mt-1.5" rows={3} data-testid="feedback-input" /></div>
                    </div>
                    <Button size="sm" onClick={save} data-testid="save-grade"><Save className="w-4 h-4 mr-1.5" /> {t('asg.saveGrade')}</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
"""
src = src.replace(anchor, SHARED, 1)

# 2) estado do lessonDialog passa a LessonDlg
old_state = "  const [lessonDialog, setLessonDialog] = useState<null | Partial<Lesson>>(null)"
new_state = "  const [lessonDialog, setLessonDialog] = useState<LessonDlg | null>(null)"
assert old_state in src, 'lessonDialog state'
src = src.replace(old_state, new_state, 1)

# 3) remover gradeSel/gradeForm (gradeDlg mantém-se)
old_states = """  const [gradeDlg, setGradeDlg] = useState<null | { assignment: Assignment; submissions: AssignmentSubmission[] }>(null)
  const [gradeSel, setGradeSel] = useState<AssignmentSubmission | null>(null)
  const [gradeForm, setGradeForm] = useState<{ grade: string; feedback: string }>({ grade: '', feedback: '' })
"""
new_states = """  const [gradeDlg, setGradeDlg] = useState<null | { assignment: Assignment; submissions: AssignmentSubmission[] }>(null)
"""
assert old_states in src, 'grade states'
src = src.replace(old_states, new_states, 1)

# 4) openGrading sem setGradeSel
old_open = """      setGradeDlg(r.data)
      setGradeSel(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const saveGrade = async () => {
    if (!gradeSel) return
    const g = gradeForm.grade === '' ? null : Math.max(0, Math.min(100, Number(gradeForm.grade)))
    if (g !== null && isNaN(g)) { toast.error(t('c.error')); return }
    try {
      await api.data({ op: 'update', table: 'assignment_submissions', filters: [{ op: 'eq', col: 'id', val: gradeSel.id }], payload: { grade: g, feedback: gradeForm.feedback || null } })
      // notificação in-app para o aluno (staff pode inserir; e-mail/push tratados pelo dispatcher)
      if (gradeSel.user_id) {
        await api.data({ op: 'insert', table: 'notifications', payload: {
          user_id: gradeSel.user_id,
          title: t('asg.notifTitle'),
          message: `${gradeDlg?.assignment.title || ''} — ${g !== null ? t('asg.notifGraded').replace('{g}', String(g)) : t('asg.notifFeedbackOnly')}`,
          link: 'student/assignments', type: 'assignment',
        } }).catch(() => {})
      }
      toast.success(t('asg.gradeSaved'))
      const r = await api.view<{ assignment: Assignment; submissions: AssignmentSubmission[] }>('assignment_submissions_list', { assignment_id: gradeSel.assignment_id })
      setGradeDlg(r.data)
      setGradeSel(null)
      loadAsg()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
"""
new_open = """      setGradeDlg(r.data)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
"""
assert old_open in src, 'saveGrade block'
src = src.replace(old_open, new_open, 1)

# 5) saveLesson → persistLesson
old_save = None
import re as _re
m = _re.search(r"  const saveLesson = async \(\) => \{\n    if \(!lessonDialog \|\| !lessonDialog\.title \|\| !savedId\) return\n    try \{\n      const payload = \{.*?\n      toast\.success\(t\('c\.saved'\)\)\n      setLessonDialog\(null\)\n      loadLessons\(\)\n      loadAsg\(\)\n    \} catch \(e\) \{ toast\.error\(e instanceof Error \? e\.message : t\('c\.error'\)\) \}\n  \}", src, _re.S)
assert m, 'saveLesson block not found'
new_save = """  // v2.28: gravação movida para persistLesson (partilhada com as páginas Aulas/Ao vivo)
  const saveLesson = async () => {
    if (!lessonDialog || !lessonDialog.title || !savedId) return
    try {
      await persistLesson(savedId, lessonDialog, subsList, lessons.length)
      toast.success(t('c.saved'))
      setLessonDialog(null)
      loadLessons()
      loadAsg()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }"""
src = src[:m.start()] + new_save + src[m.end():]

open(P, 'w').write(src)
print(f'OK: {orig} -> {len(src)} chars')
