// Carsai LMS — Área do instrutor
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import {
  LayoutDashboard, BookOpen, Users, Wallet, Star, Plus, ArrowLeft, Save, Trash2,
  Pencil, PlayCircle, FileText, HelpCircle, Upload, GripVertical, Eye, ExternalLink, Database, Sparkles,
  MessageSquare, Bell, ClipboardList, ClipboardCheck, Video, CalendarClock, UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fmtDateTime, fileToBase64, youtubeEmbed } from '@/lib/client'
import { B64Image, RichEditor, RichContent, Loading, Empty, StatCard } from '@/components/lms/shared'
import { AdSlot } from '@/components/lms/ad-slot'
import { AreaShell } from '@/components/views/student'
import type { Course, Lesson, Category, Profile, Enrollment, Review, Quiz, QuizQuestion, Assignment, AssignmentSubmission } from '@/lib/types'

/** v2.21: conversão ISO ↔ formato de <input type="datetime-local"> */
export function toLocalInput(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export function fromLocalInput(s: string): string | null {
  if (!s) return null
  const d = new Date(s)
  return isNaN(d.getTime()) ? null : d.toISOString()
}

/** v2.9: pergunta guardada no banco reutilizável do formador. */
interface BankQuestion {
  id?: string
  question_type: 'multiple_choice' | 'short_answer'
  question_text: string
  options: unknown
  correct_answer: string
  points: number
  difficulty: 'easy' | 'medium' | 'hard'
  tags?: string | null
}

export const INSTRUCTOR_NAV = [
  { key: 'n.dashboard', path: 'instructor/dashboard', icon: LayoutDashboard },
  { key: 'n.coursesMgmt', path: 'instructor/courses', icon: BookOpen },
  { key: 'n.students', path: 'instructor/students', icon: Users },
  { key: 'be.title', path: 'instructor/bulk-enroll', icon: UserPlus },
  { key: 'n.earnings', path: 'instructor/earnings', icon: Wallet },
  { key: 'n.reviews', path: 'instructor/reviews', icon: Star },
  { key: 'n.messages', path: 'instructor/messages', icon: MessageSquare },
  { key: 'n.notifications', path: 'instructor/notifications', icon: Bell },
  { key: 'n.profile', path: 'profile', icon: Users },
]

type ICourse = Course & { category_name?: string; total_lessons?: number; total_students?: number; rating?: number }

// ─── Dashboard ───────────────────────────────────────────────
export function InstructorDashboard() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [data, setData] = useState<{
    total_courses: number; total_students: number; total_earnings: number; avg_rating: number
    enrollments_by_month: { month: string; count: number }[]
    students_by_course: { title: string; students: number }[]
    recent: (Enrollment & { student_name?: string; course_title?: string })[]
  } | null>(null)

  useEffect(() => {
    api.view<typeof data>('instructor_dashboard').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  if (!data) return <Loading />
  const maxBar = Math.max(1, ...(data.students_by_course || []).map((c) => c.students))

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="instructor-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('in.dash')}</h1>
        <Button onClick={() => navigate('instructor/course-editor', { id: 'new' })}>
          <Plus className="w-4 h-4 mr-1.5" /> {t('in.newCourse')}
        </Button>
      </div>
      {/* v2.18: anúncio do painel do formador (quando existir) */}
      <AdSlot placement="instructor_dashboard" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} label={t('ad.totalCourses')} value={data.total_courses} />
        <StatCard icon={Users} label={t('in.totalStudents')} value={data.total_students} tone="violet" />
        <StatCard icon={Wallet} label={t('in.totalEarnings')} value={fmtMoney(data.total_earnings)} tone="green" />
        <StatCard icon={Star} label={t('in.avgRating')} value={data.avg_rating || '—'} tone="amber" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="py-0"><CardContent className="p-6">
          <h3 className="font-semibold mb-4">{t('co.popular')}</h3>
          <div className="space-y-3">
            {(data.students_by_course || []).map((c, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1"><span className="truncate max-w-[75%]">{c.title}</span><span className="font-semibold">{c.students}</span></div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 to-rose-500 rounded-full" style={{ width: `${(c.students / maxBar) * 100}%` }} />
                </div>
              </div>
            ))}
            {(data.students_by_course || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </CardContent></Card>

        <Card className="py-0"><CardContent className="p-6">
          <h3 className="font-semibold mb-4">{t('in.recentEnroll')}</h3>
          <div className="space-y-2.5 max-h-64 overflow-y-auto">
            {(data.recent || []).map((e, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase">{(e.student_name || 'A').charAt(0)}</div>
                <div className="flex-1 min-w-0"><p className="font-medium truncate">{e.student_name}</p><p className="text-xs text-muted-foreground truncate">{e.course_title}</p></div>
                <span className="text-xs text-muted-foreground">{fmtDate(e.created_at)}</span>
              </div>
            ))}
            {(data.recent || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </CardContent></Card>
      </div>
    </div>
  )
}

// ─── Lista de cursos ─────────────────────────────────────────
export function InstructorCourses() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [courses, setCourses] = useState<ICourse[] | null>(null)

  const load = useCallback(() => {
    api.view<ICourse[]>('instructor_courses').then((r) => setCourses(r.data)).catch(() => setCourses([]))
  }, [])
  useEffect(() => { load() }, [load])

  const del = async (c: ICourse) => {
    if (!confirm(t('c.confirmDelete'))) return
    try {
      await api.data({ op: 'delete', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }] })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!courses) return <Loading />

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="instructor-courses">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t('in.myCourses')}</h1>
        <Button onClick={() => navigate('instructor/course-editor', { id: 'new' })}>
          <Plus className="w-4 h-4 mr-1.5" /> {t('in.newCourse')}
        </Button>
      </div>
      {courses.length === 0 ? (
        <Empty icon={BookOpen} title={t('in.noCourses')}
          action={<Button onClick={() => navigate('instructor/course-editor', { id: 'new' })}>{t('in.newCourse')}</Button>} />
      ) : (
        <div className="space-y-3">
          {courses.map((c) => (
            <Card key={c.id} className="py-0"><CardContent className="p-4 flex flex-wrap items-center gap-4">
              <div className="w-20 h-14 rounded-lg overflow-hidden shrink-0">
                <B64Image src={c.thumbnail_base64} alt={c.title} seed={c.id} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-48">
                <p className="font-semibold">{c.title}</p>
                <p className="text-xs text-muted-foreground">{c.category_name} · {c.total_lessons || 0} {t('co.lessonsCount')} · {c.total_students || 0} {t('co.students')} · ★ {c.rating || '—'}</p>
              </div>
              <Badge variant={c.status === 'published' ? 'default' : c.status === 'pending' ? 'secondary' : c.status === 'rejected' ? 'destructive' : 'outline'}
                className={c.status === 'published' ? 'bg-emerald-600' : ''}>
                {t(`s.${c.status}`)}
              </Badge>
              <span className="font-bold text-primary">{c.is_free ? t('co.free') : fmtMoney(c.discount_price || c.price, c.currency)}</span>
              <div className="flex gap-1.5">
                <Button size="icon" variant="ghost" onClick={() => navigate('course', { id: c.id })} aria-label={t('c.view')}><Eye className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => navigate('instructor/course-editor', { id: c.id })} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></Card>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Editor de curso + aulas + quiz ─────────────────────────
export function CourseEditorPage({ courseId }: { courseId?: string }) {
  const { t, lang } = useI18n()
  const { navigate, profile } = useApp()
  const isNew = courseId === 'new' || !courseId
  const [meta, setMeta] = useState<Partial<Course>>({
    title: '', short_description: '', description: '', price: 0, discount_price: null,
    level: 'beginner', is_free: false, is_featured: false, status: 'draft', currency: 'MZN',
  })
  const [cats, setCats] = useState<Category[]>([])
  const [lessons, setLessons] = useState<(Lesson & { quiz_title?: string | null })[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [thumb, setThumb] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(isNew ? null : courseId)
  const [lessonDialog, setLessonDialog] = useState<null | Partial<Lesson>>(null)
  // v2.18: legendas VTT da lição — [{lang,label,src}]
  const [subsList, setSubsList] = useState<{ lang: string; label: string; src: string }[]>([])
  const [quizDialog, setQuizDialog] = useState<null | { id?: string; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[] }>(null)
  // v2.21: entregas de trabalhos por aula (contadores) + dialog de correcção
  const [asgRows, setAsgRows] = useState<{ id: string; lesson_id: string | null; due_date: string | null; submissions_count: number; pending_count: number }[]>([])
  const [gradeDlg, setGradeDlg] = useState<null | { assignment: Assignment; submissions: AssignmentSubmission[] }>(null)
  const [gradeSel, setGradeSel] = useState<AssignmentSubmission | null>(null)
  const [gradeForm, setGradeForm] = useState<{ grade: string; feedback: string }>({ grade: '', feedback: '' })
  // v2.13: geração de descrições por IA
  const [aiGen, setAiGen] = useState<null | { kind: 'short' | 'full'; topic: string }>(null)
  const [aiBusy, setAiBusy] = useState(false)

  useEffect(() => {
    api.data<Category[]>({ op: 'select', table: 'categories' }).then((r) => setCats(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isNew && courseId) {
      api.data<Course>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'id', val: courseId }], single: true })
        .then((r) => { const c = r.data as unknown as Course; if (c) { setMeta(c); setThumb(c.thumbnail_base64 || null); setSavedId(c.id) } })
        .catch(() => {})
      loadLessons()
      api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: courseId }] })
        .then((r) => setQuizzes((r.data as unknown as Quiz[]) || [])).catch(() => {})
    }
     
  }, [courseId])

  const loadLessons = () => {
    if (!courseId || courseId === 'new') return
    api.view<(Lesson & { quiz_title?: string | null })[]>('course_lessons_admin', { course_id: courseId }).then((r) => setLessons(r.data)).catch(() => setLessons([]))
  }
  // v2.21: contadores de entregas por trabalho do curso
  const loadAsg = () => {
    if (!courseId || courseId === 'new') return
    api.view<typeof asgRows>('assignments_for_course', { course_id: courseId }).then((r) => setAsgRows(r.data || [])).catch(() => setAsgRows([]))
  }
  useEffect(() => { if (courseId) loadAsg() }, [courseId, loadAsg])

  // v2.21: abrir dialog de correcção (formador dono / admin — validado na API)
  const openGrading = async (lessonId: string) => {
    try {
      const r = await api.view<{ assignment: Assignment; submissions: AssignmentSubmission[] }>('assignment_submissions_list', { assignment_id: (asgRows.find((a) => a.lesson_id === lessonId) || {}).id || '' })
      setGradeDlg(r.data)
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

  // v2.13: gerar descrição (curta/completa) com IA
  const generateWithAI = async () => {
    if (!aiGen || !aiGen.topic.trim()) return
    setAiBusy(true)
    try {
      const { text } = await api.contentGen({ kind: aiGen.kind, topic: aiGen.topic.trim(), lang })
      if (aiGen.kind === 'short') setMeta((m) => ({ ...m, short_description: text }))
      else setMeta((m) => ({ ...m, description: text }))
      setAiGen(null)
      toast.success(t('cg.done'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('cg.fail'))
    } finally { setAiBusy(false) }
  }

  const saveMeta = async (silent = false) => {
    if (!profile) return
    if (!meta.title) { toast.error(t('in.courseTitle') + '?'); return }
    setBusy(true)
    try {
      const payload = {
        title: meta.title,
        slug: (meta.title as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6),
        short_description: meta.short_description || '',
        description: meta.description || '',
        category_id: meta.category_id || null,
        price: Number(meta.price) || 0,
        discount_price: meta.discount_price ? Number(meta.discount_price) : null,
        currency: meta.currency || 'MZN',
        level: meta.level || 'beginner',
        is_free: !!meta.is_free,
        is_featured: !!meta.is_featured,
        thumbnail_base64: thumb,
        status: meta.status || 'draft',
        instructor_id: profile.id,
      }
      if (savedId) {
        await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: savedId }], payload })
      } else {
        const r = await api.data<Course>({ op: 'insert', table: 'courses', payload })
        setSavedId((r.data as unknown as Course)?.id || null)
      }
      if (!silent) toast.success(meta.status === 'pending' ? t('in.submitted') : t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const saveLesson = async () => {
    if (!lessonDialog || !lessonDialog.title || !savedId) return
    try {
      const payload = {
        course_id: savedId,
        title: lessonDialog.title,
        description: lessonDialog.description || '',
        lesson_type: lessonDialog.lesson_type || 'video',
        content: lessonDialog.content || '',
        video_url: lessonDialog.video_url || '',
        pdf_base64: lessonDialog.pdf_base64 || null,
        quiz_id: lessonDialog.quiz_id || null,
        duration: Number(lessonDialog.duration) || 15,
        is_free: !!lessonDialog.is_free,
        sort_order: Number(lessonDialog.sort_order) || lessons.length + 1,
        status: 1,
        // v2.18: legendas VTT do player (URL ou base64)
        subtitles: subsList.length ? subsList : null,
        // v2.21: aula ao vivo
        scheduled_at: lessonDialog.lesson_type === 'live' ? fromLocalInput((lessonDialog as Partial<Lesson> & { scheduled_input?: string }).scheduled_input || '') : null,
        live_url: lessonDialog.lesson_type === 'live' ? (lessonDialog.live_url || null) : null,
      }
      let lessonId = lessonDialog.id
      if (lessonDialog.id) {
        await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: lessonDialog.id }], payload })
      } else {
        const r = await api.data<Lesson>({ op: 'insert', table: 'lessons', payload })
        lessonId = (r.data as unknown as Lesson)?.id || undefined
      }
      // v2.21: aula do tipo trabalho — sincroniza a linha assignments (fonte de prazo/instruções)
      if (lessonId && lessonDialog.lesson_type === 'assignment') {
        const due = fromLocalInput((lessonDialog as Partial<Lesson> & { due_input?: string }).due_input || '')
        const asgPayload = { course_id: savedId, lesson_id: lessonId, title: lessonDialog.title, description: lessonDialog.content || lessonDialog.description || '', due_date: due }
        const existing = await api.data<Assignment>({ op: 'select', table: 'assignments', filters: [{ op: 'eq', col: 'lesson_id', val: lessonId }], limit: 1 })
        const row = (existing.data as unknown as Assignment[] | undefined)?.[0]
        if (row) await api.data({ op: 'update', table: 'assignments', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: asgPayload })
        else await api.data({ op: 'insert', table: 'assignments', payload: asgPayload })
      }
      toast.success(t('c.saved'))
      setLessonDialog(null)
      loadLessons()
      loadAsg()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const delLesson = async (id: string) => {
    if (!confirm(t('c.confirmDelete'))) return
    await api.data({ op: 'delete', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: id }] })
    loadLessons()
  }

  const move = async (idx: number, dir: -1 | 1) => {
    const a = lessons[idx]
    const b = lessons[idx + dir]
    if (!a || !b) return
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: a.id }], payload: { sort_order: b.sort_order } })
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: b.id }], payload: { sort_order: a.sort_order } })
    loadLessons()
  }

  const saveQuiz = async () => {
    if (!quizDialog || !savedId || !quizDialog.title) return
    try {
      let quizId = quizDialog.id
      const qPayload = { course_id: savedId, title: quizDialog.title, passing_score: Number(quizDialog.passing_score) || 70, time_limit: quizDialog.time_limit ? Number(quizDialog.time_limit) : null }
      if (quizId) {
        await api.data({ op: 'update', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quizId }], payload: qPayload })
      } else {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: qPayload })
        quizId = (r.data as unknown as Quiz)?.id || undefined
      }
      if (!quizId) throw new Error('quiz id')
      // sincronizar perguntas
      const existing = await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }] })
      const existingIds = new Set(((existing.data as unknown as QuizQuestion[]) || []).map((q) => q.id))
      for (const [i, q] of (quizDialog.questions || []).entries()) {
        const qp = {
          quiz_id: quizId, question_type: q.question_type, question_text: q.question_text,
          options: q.question_type === 'multiple_choice' ? q.options : null,
          correct_answer: q.correct_answer || '', points: Number(q.points) || 10, sort_order: i + 1,
        }
        if (q.id && existingIds.has(q.id)) {
          await api.data({ op: 'update', table: 'quiz_questions', filters: [{ op: 'eq', col: 'id', val: q.id }], payload: qp })
          existingIds.delete(q.id)
        } else {
          await api.data({ op: 'insert', table: 'quiz_questions', payload: qp })
        }
      }
      for (const oldId of existingIds) {
        await api.data({ op: 'delete', table: 'quiz_questions', filters: [{ op: 'eq', col: 'id', val: oldId }] })
      }
      toast.success(t('c.saved'))
      setQuizDialog(null)
      api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: savedId }] })
        .then((r) => setQuizzes((r.data as unknown as Quiz[]) || []))
      loadLessons()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const lessonIcon = (l: Lesson) => l.lesson_type === 'video' ? <PlayCircle className="w-4 h-4" /> : l.lesson_type === 'pdf' ? <FileText className="w-4 h-4" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-4 h-4" /> : l.lesson_type === 'assignment' ? <ClipboardList className="w-4 h-4" /> : l.lesson_type === 'live' ? <Video className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />

  return (
    <div className="max-w-5xl mx-auto space-y-6" data-testid="course-editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1" onClick={() => navigate('instructor/courses')}>
            <ArrowLeft className="w-4 h-4" /> {t('in.myCourses')}
          </button>
          <h1 className="text-2xl font-bold mt-1">{isNew ? t('in.newCourse') : t('c.edit')}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => saveMeta()} disabled={busy}><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
          {!isNew && (
            <Button onClick={() => { setMeta({ ...meta, status: meta.status === 'published' ? 'published' : 'pending' }); setTimeout(() => saveMeta(true), 50) }} disabled={busy}>
              {meta.status === 'published' ? <><ExternalLink className="w-4 h-4 mr-2" /> {t('s.published')}</> : t('c.submit')}
            </Button>
          )}
        </div>
      </div>

      {meta.status === 'published' && <p className="text-xs bg-emerald-500/10 text-emerald-600 rounded-lg px-3 py-2">✓ {t('s.published')} — {t('co.goToCourse')}</p>}

      {/* Meta */}
      <Card className="py-0"><CardContent className="p-6 space-y-4">
        <div><Label>{t('in.courseTitle')} *</Label>
          <Input value={meta.title || ''} onChange={(e) => setMeta({ ...meta, title: e.target.value })} className="mt-1.5" data-testid="course-title" /></div>
        <div><Label>{t('in.shortDesc')}</Label>
          <div className="mt-1.5 flex gap-2">
            <Input value={meta.short_description || ''} onChange={(e) => setMeta({ ...meta, short_description: e.target.value })} />
            <Button type="button" variant="outline" size="icon" className="shrink-0" onClick={() => setAiGen({ kind: 'short', topic: meta.title || '' })} disabled={!meta.title} aria-label={t('cg.button')} title={t('cg.button')} data-testid="course-ai-short">
              <Sparkles className="w-4 h-4 text-orange-500" />
            </Button>
          </div></div>
        <div><div className="flex items-center justify-between">
          <Label>{t('in.fullDesc')}</Label>
          <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-orange-600 hover:text-orange-700" onClick={() => setAiGen({ kind: 'full', topic: meta.title || '' })} disabled={!meta.title} data-testid="course-ai-full">
            <Sparkles className="w-3.5 h-3.5 mr-1" /> {t('cg.button')}
          </Button>
        </div>
          <div className="mt-1.5"><RichEditor value={meta.description || ''} onChange={(v) => setMeta({ ...meta, description: v })} variant="standard" /></div></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div><Label>{t('co.category')}</Label>
            <Select value={meta.category_id || ''} onValueChange={(v) => setMeta({ ...meta, category_id: v })}>
              <SelectTrigger className="mt-1.5"><SelectValue placeholder={t('co.category')} /></SelectTrigger>
              <SelectContent>{cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select></div>
          <div><Label>{t('in.courseLevel')}</Label>
            <Select value={meta.level || 'beginner'} onValueChange={(v) => setMeta({ ...meta, level: v as Course['level'] })}>
              <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">{t('lv.beginner')}</SelectItem>
                <SelectItem value="intermediate">{t('lv.intermediate')}</SelectItem>
                <SelectItem value="advanced">{t('lv.advanced')}</SelectItem>
              </SelectContent>
            </Select></div>
          <div><Label>{t('in.coursePrice')}</Label>
            <Input type="number" value={meta.price ?? 0} onChange={(e) => setMeta({ ...meta, price: Number(e.target.value) })} className="mt-1.5" disabled={meta.is_free} /></div>
          <div><Label>{t('in.discountPrice')}</Label>
            <Input type="number" value={meta.discount_price ?? ''} onChange={(e) => setMeta({ ...meta, discount_price: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" disabled={meta.is_free} /></div>
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm"><Switch checked={!!meta.is_free} onCheckedChange={(v) => setMeta({ ...meta, is_free: v })} /> {t('co.free')}</label>
          <label className="flex items-center gap-2 text-sm"><Switch checked={!!meta.is_featured} onCheckedChange={(v) => setMeta({ ...meta, is_featured: v })} /> {t('in.featured')}</label>
        </div>
        <div><Label>{t('in.courseThumb')}</Label>
          <label className="mt-1.5 flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm w-full sm:w-96">
            <Upload className="w-4 h-4" /><span className="truncate">{thumb ? '✓ imagem carregada' : 'PNG, JPG (máx. 2MB)'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setThumb(await fileToBase64(f, 900)) }} />
          </label>
          {thumb && <img src={thumb} alt="thumb" className="mt-2 w-40 rounded-lg" />}
        </div>
      </CardContent></Card>

      {/* Aulas */}
      {!isNew && (
        <Card className="py-0"><CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('in.lessons')} ({lessons.length})</h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setQuizDialog({ title: '', passing_score: 70, time_limit: null, questions: [] })}>
                <HelpCircle className="w-4 h-4 mr-1.5" /> {t('in.newQuiz')}
              </Button>
              <Button size="sm" onClick={() => { setSubsList([]); setLessonDialog({ lesson_type: 'video', sort_order: lessons.length + 1, is_free: false }) }}>
                <Plus className="w-4 h-4 mr-1.5" /> {t('in.addLesson')}
              </Button>
            </div>
          </div>
          {lessons.length === 0 ? <p className="text-sm text-muted-foreground py-6 text-center">{t('c.noData')}</p> : (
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
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => openGrading(l.id)} data-testid="grading-btn">
                        <ClipboardCheck className="w-3.5 h-3.5 mr-1" /> {t('asg.submissionsBtn').replace('{n}', String(row.submissions_count))}{row.pending_count > 0 && <span className="ml-1 rounded-full bg-orange-500 text-white px-1.5 text-[10px]">{row.pending_count}</span>}
                      </Button>
                    ) : null
                  })()}
                  <Button size="icon" variant="ghost" onClick={() => { setSubsList((l.subtitles as { lang: string; label: string; src: string }[] | null) || []); setLessonDialog(l) }} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => delLesson(l.id)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                </div>
              ))}
            </div>
          )}

          {/* lista de quizzes */}
          {quizzes.length > 0 && (
            <div className="mt-5 pt-4 border-t space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase">{t('n.quizzes')}</p>
              {quizzes.map((q) => (
                <button key={q.id} onClick={() => setQuizDialog({ id: q.id, title: q.title, passing_score: q.passing_score ?? null, time_limit: q.time_limit ?? null, questions: [] })}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-sm">
                  <span>📋 {q.title}</span>
                  <span className="text-xs text-muted-foreground">{t('st.minRequired')}: {q.passing_score}%</span>
                </button>
              ))}
            </div>
          )}
        </CardContent></Card>
      )}
      {!isNew && !savedId && <Loading />}

      {/* dialog aula */}
      <Dialog open={!!lessonDialog} onOpenChange={(o) => !o && setLessonDialog(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{lessonDialog?.id ? t('c.edit') : t('in.addLesson')}</DialogTitle></DialogHeader>
          {lessonDialog && (
            <div className="space-y-4">
              <div><Label>{t('in.lessonTitle')} *</Label>
                <Input value={lessonDialog.title || ''} onChange={(e) => setLessonDialog({ ...lessonDialog, title: e.target.value })} className="mt-1.5" data-testid="lesson-title" /></div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div><Label>{t('in.lessonType')}</Label>
                  <Select value={lessonDialog.lesson_type || 'video'} onValueChange={(v) => setLessonDialog({ ...lessonDialog, lesson_type: v as Lesson['lesson_type'] })}>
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
                  <Input type="number" value={lessonDialog.duration ?? 15} onChange={(e) => setLessonDialog({ ...lessonDialog, duration: Number(e.target.value) })} className="mt-1.5" /></div>
                <div><Label>{t('in.sortOrder')}</Label>
                  <Input type="number" value={lessonDialog.sort_order ?? lessons.length + 1} onChange={(e) => setLessonDialog({ ...lessonDialog, sort_order: Number(e.target.value) })} className="mt-1.5" /></div>
              </div>
              {lessonDialog.lesson_type === 'video' && (
                <div><Label>{t('in.videoUrl')}</Label>
                  <Input value={lessonDialog.video_url || ''} onChange={(e) => setLessonDialog({ ...lessonDialog, video_url: e.target.value })} className="mt-1.5" placeholder="https://youtube.com/watch?v=… ou https://…/aula.mp4" data-testid="lesson-video-url" /></div>
              )}
              {/* v2.18: legendas VTT (só para vídeo directo mp4/webm; YouTube usa as do próprio vídeo) */}
              {lessonDialog.lesson_type === 'video' && (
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
                          setSubsList((l) => [...l.filter((x) => x.lang !== lang), { lang, label: f.name.replace(/\.vtt$/i, ''), src: b64 }])
                        }} />
                      </label>
                    </div>
                  </div>
                </div>
              )}
              {lessonDialog.lesson_type === 'text' && (
                <div><Label>{t('in.textContent')}</Label>
                  <div className="mt-1.5"><RichEditor value={lessonDialog.content || ''} onChange={(v) => setLessonDialog({ ...lessonDialog, content: v })} variant="standard" /></div></div>
              )}
              {/* v2.21: aula do tipo trabalho — instruções + prazo */}
              {lessonDialog.lesson_type === 'assignment' && (
                <>
                  <div><Label>{t('asg.instructions')}</Label>
                    <div className="mt-1.5"><RichEditor value={lessonDialog.content || ''} onChange={(v) => setLessonDialog({ ...lessonDialog, content: v })} variant="standard" /></div>
                    <p className="text-xs text-muted-foreground mt-1">{t('asg.instructionsHint')}</p></div>
                  <div><Label>{t('asg.dueDate')}</Label>
                    <Input type="datetime-local" dir="ltr" value={(lessonDialog as Partial<Lesson> & { due_input?: string }).due_input || toLocalInput((asgRows.find((a) => a.lesson_id === lessonDialog.id) || {}).due_date)}
                      onChange={(e) => setLessonDialog({ ...lessonDialog, ...( { due_input: e.target.value } as Partial<Lesson>) })} className="mt-1.5" />
                    <p className="text-xs text-muted-foreground mt-1">{t('asg.dueOptional')}</p></div>
                </>
              )}
              {/* v2.21: aula ao vivo — quando começa e onde entra */}
              {lessonDialog.lesson_type === 'live' && (
                <>
                  <div><Label>{t('live.scheduledAt')}</Label>
                    <Input type="datetime-local" dir="ltr" value={(lessonDialog as Partial<Lesson> & { scheduled_input?: string }).scheduled_input || toLocalInput(lessonDialog.scheduled_at)}
                      onChange={(e) => setLessonDialog({ ...lessonDialog, ...( { scheduled_input: e.target.value } as Partial<Lesson>) })} className="mt-1.5" /></div>
                  <div><Label>{t('live.url')}</Label>
                    <Input value={lessonDialog.live_url || ''} onChange={(e) => setLessonDialog({ ...lessonDialog, live_url: e.target.value })} className="mt-1.5" placeholder="https://meet.google.com/… · https://zoom.us/j/… · https://meet.jit.si/…" dir="ltr" />
                    <p className="text-xs text-muted-foreground mt-1">{t('live.urlHint')}</p></div>
                </>
              )}
              {lessonDialog.lesson_type === 'pdf' && (
                <div><Label>{t('in.pdfFile')}</Label>
                  <label className="mt-1.5 flex items-center gap-2 border rounded-lg px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
                    <Upload className="w-4 h-4" /><span className="truncate">{lessonDialog.pdf_base64 ? '✓ PDF carregado' : 'PDF (máx. 10MB)'}</span>
                    <input type="file" accept="application/pdf" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setLessonDialog({ ...lessonDialog, pdf_base64: await fileToBase64(f) }) }} />
                  </label></div>
              )}
              {lessonDialog.lesson_type === 'quiz' && (
                <div><Label>{t('in.attachQuiz')}</Label>
                  <Select value={lessonDialog.quiz_id || ''} onValueChange={(v) => setLessonDialog({ ...lessonDialog, quiz_id: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue placeholder="—" /></SelectTrigger>
                    <SelectContent>{quizzes.map((q) => <SelectItem key={q.id} value={q.id}>{q.title}</SelectItem>)}</SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">{t('in.newQuiz')} → botão acima.</p></div>
              )}
              <label className="flex items-center gap-2 text-sm"><Switch checked={!!lessonDialog.is_free} onCheckedChange={(v) => setLessonDialog({ ...lessonDialog, is_free: v })} /> {t('co.free')} (preview)</label>
              <Button className="w-full" onClick={saveLesson} data-testid="lesson-save"><Save className="w-4 h-4 mr-2" /> {t('in.saveLesson')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* dialog quiz */}
      <QuizBuilder state={quizDialog} setState={setQuizDialog} onSave={saveQuiz} t={t} />

      {/* v2.21: dialog de correcção de entregas */}
      <Dialog open={!!gradeDlg} onOpenChange={(o) => { if (!o) { setGradeDlg(null); setGradeSel(null) } }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-orange-600" /> {gradeDlg?.assignment.title}</DialogTitle></DialogHeader>
          {gradeDlg && (
            <div className="space-y-3">
              {gradeDlg.assignment.due_date && <p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" /> {t('asg.due')}: {fmtDateTime(gradeDlg.assignment.due_date)}</p>}
              {gradeDlg.submissions.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">{t('asg.noSubmissions')}</p>}
              {gradeDlg.submissions.map((s) => (
                <div key={s.id} className="border rounded-xl">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 text-left" onClick={() => { setGradeSel(gradeSel?.id === s.id ? null : s); setGradeForm({ grade: s.grade != null ? String(s.grade) : '', feedback: s.feedback || '' }) }} data-testid="submission-row">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase shrink-0">{(s.user_name || 'A').charAt(0)}</div>
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{s.user_name}</p><p className="text-xs text-muted-foreground">{fmtDateTime(s.updated_at || s.created_at)}</p></div>
                    {s.status === 'graded' ? <Badge className="bg-emerald-600 text-[10px]">{t('asg.graded')} · {Number(s.grade)}%</Badge> : <Badge variant="secondary" className="text-[10px]">{t('asg.pendingReview')}</Badge>}
                  </button>
                  {gradeSel?.id === s.id && (
                    <div className="px-3 pb-3 space-y-3 border-t pt-3">
                      {s.body && <RichContent html={s.body} className="text-sm bg-secondary/40 rounded-lg p-3" />}
                      {s.file_base64 && (
                        <a href={s.file_base64} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-orange-600 hover:underline">
                          <FileText className="w-3.5 h-3.5" /> {t('asg.openAttachment')}
                        </a>
                      )}
                      <div className="grid sm:grid-cols-[7rem_1fr] gap-3">
                        <div><Label>{t('asg.grade')} (0-100)</Label>
                          <Input type="number" min={0} max={100} value={gradeForm.grade} onChange={(e) => setGradeForm({ ...gradeForm, grade: e.target.value })} className="mt-1.5" data-testid="grade-input" /></div>
                        <div><Label>{t('asg.feedback')}</Label>
                          <Textarea value={gradeForm.feedback} onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })} className="mt-1.5" rows={3} data-testid="feedback-input" /></div>
                      </div>
                      <Button size="sm" onClick={saveGrade} data-testid="save-grade"><Save className="w-4 h-4 mr-1.5" /> {t('asg.saveGrade')}</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* dialog IA — gerar descrições (v2.13) */}
      <Dialog open={!!aiGen} onOpenChange={(o) => !o && setAiGen(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-500" /> {t('cg.title')}</DialogTitle></DialogHeader>
          {aiGen && (
            <div className="space-y-3">
              <div>
                <Label>{t('cg.topic')} *</Label>
                <Input value={aiGen.topic} onChange={(e) => setAiGen({ ...aiGen, topic: e.target.value })} maxLength={500} placeholder={t('cg.topicPh')} className="mt-1.5" data-testid="course-ai-topic" />
              </div>
              <p className="text-xs text-muted-foreground">{t('cg.hint')}</p>
              <Button className="w-full" onClick={generateWithAI} disabled={aiBusy || !aiGen.topic.trim()} data-testid="course-ai-generate">
                <Sparkles className="w-4 h-4 mr-2" /> {aiBusy ? t('c.loading') : t('cg.generate')}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// v2.16: exportado também para o admin (QuizzesAdmin gere TODAS as avaliações)
export function QuizBuilder({ state, setState, onSave, t }: {
  state: null | { id?: string; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[] }
  setState: (s: null | { id?: string; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[] }) => void
  onSave: () => void
  t: (k: string, f?: string) => string
}) {
  const [loading, setLoading] = useState(false)
  // v2.9: banco de perguntas reutilizável
  const [bankOpen, setBankOpen] = useState(false)
  const [bankQs, setBankQs] = useState<(BankQuestion & { id: string })[] | null>(null)
  const [bankSearch, setBankSearch] = useState('')
  const [bankDiff, setBankDiff] = useState('all')
  const [bankSel, setBankSel] = useState<Set<string>>(new Set())
  const [busyQ, setBusyQ] = useState('')
  // v2.12: geração assistida por IA
  const [aiOpen, setAiOpen] = useState(false)
  const [aiTopic, setAiTopic] = useState('')
  const [aiDiff, setAiDiff] = useState('medium')
  const [aiKind, setAiKind] = useState('mixed')
  const [aiCount, setAiCount] = useState(5)
  const [aiBusy, setAiBusy] = useState(false)

  useEffect(() => {
    if (state?.id && state.questions.length === 0 && !loading) {
      setLoading(true)
      api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: state.id }], order: { col: 'sort_order' } })
        .then((r) => setState({ ...state, questions: (r.data as unknown as QuizQuestion[]) || [] }))
        .finally(() => setLoading(false))
    }
     
  }, [state?.id])

  const loadBank = () => {
    setBankQs(null)
    api.data<BankQuestion & { id: string }>({ op: 'select', table: 'question_bank', order: { col: 'created_at', ascending: false }, limit: 200 })
      .then((r) => setBankQs((r.data as unknown as (BankQuestion & { id: string })[]) || []))
      .catch(() => setBankQs([]))
  }

  const openBank = () => { setBankOpen(true); setBankSel(new Set()); loadBank() }

  // v2.12: gera perguntas com IA e acrescenta às existentes
  const openAI = () => { setAiTopic(state?.title || ''); setAiOpen(true) }
  const generateWithAI = async () => {
    if (!state || !aiTopic.trim()) return
    setAiBusy(true)
    try {
      const r = await api.quizGen({ topic: aiTopic.trim(), difficulty: aiDiff, kind: aiKind, count: aiCount })
      const newQs: QuizQuestion[] = (r.questions || []).map((q, i) => ({
        id: '', quiz_id: state.id || '', question_type: q.question_type, question_text: q.question_text,
        options: q.question_type === 'multiple_choice' ? (q.options as QuizQuestion['options']) : null,
        correct_answer: q.correct_answer || '', points: q.points || 10, sort_order: 0,
      }))
      setState({ ...state, questions: [...state.questions, ...newQs.map((q, i) => ({ ...q, sort_order: state.questions.length + i + 1 }))] })
      toast.success(`${t('qb.aiDone')} (${newQs.length})`)
      setAiOpen(false)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('qb.aiFail')) } finally { setAiBusy(false) }
  }

  const saveToBank = async (q: QuizQuestion, i: number) => {
    if (!q.question_text.trim()) { toast.error(t('qb.needText')); return }
    setBusyQ(`save-${i}`)
    try {
      await api.data({ op: 'insert', table: 'question_bank', payload: {
        question_type: q.question_type, question_text: q.question_text,
        options: q.question_type === 'multiple_choice' ? q.options : null,
        correct_answer: q.correct_answer || '', points: Number(q.points) || 10,
      } })
      toast.success(t('qb.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyQ('') }
  }

  const addFromBank = () => {
    if (!state || !bankQs) return
    const chosen = bankQs.filter((b) => bankSel.has(b.id))
    const newQs: QuizQuestion[] = chosen.map((b) => ({
      id: '', quiz_id: state.id || '', question_type: b.question_type, question_text: b.question_text,
      options: b.question_type === 'multiple_choice' ? (b.options as QuizQuestion['options']) : null,
      correct_answer: b.correct_answer || '', points: b.points || 10, sort_order: 0,
    }))
    setState({ ...state, questions: [...state.questions, ...newQs.map((q, i) => ({ ...q, sort_order: state.questions.length + i + 1 }))] })
    toast.success(t('qb.added', String(newQs.length)))
    setBankOpen(false)
  }

  const deleteBankQ = async (id: string) => {
    setBusyQ(`del-${id}`)
    try {
      await api.data({ op: 'delete', table: 'question_bank', filters: [{ op: 'eq', col: 'id', val: id }] })
      setBankQs((prev) => (prev || []).filter((b) => b.id !== id))
      setBankSel((prev) => { const n = new Set(prev); n.delete(id); return n })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyQ('') }
  }

  const bankFiltered = (bankQs || []).filter((b) =>
    (bankDiff === 'all' || b.difficulty === bankDiff) &&
    (!bankSearch || b.question_text.toLowerCase().includes(bankSearch.toLowerCase())))

  if (!state) return null
  const updQ = (i: number, patch: Partial<QuizQuestion>) => {
    const qs = [...state.questions]; qs[i] = { ...qs[i], ...patch }; setState({ ...state, questions: qs })
  }
  const addQ = (type: QuizQuestion['question_type']) => {
    setState({
      ...state,
      questions: [...state.questions, {
        id: '', quiz_id: state.id || '', question_type: type, question_text: '',
        options: type === 'multiple_choice' ? [{ id: 'a', text: '' }, { id: 'b', text: '' }] : null,
        correct_answer: '', points: 10, sort_order: state.questions.length + 1,
      }],
    })
  }

  return (
    <Dialog open onOpenChange={(o) => !o && setState(null)}>
      <DialogContent className="max-w-2xl" data-testid="quiz-builder">
        <DialogHeader><DialogTitle>{t('in.quizBuilder')}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label>{t('in.quizTitle')} *</Label>
            <Input value={state.title} onChange={(e) => setState({ ...state, title: e.target.value })} className="mt-1.5" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>{t('in.passingScore')}</Label>
              <Input type="number" value={state.passing_score} onChange={(e) => setState({ ...state, passing_score: Number(e.target.value) })} className="mt-1.5" /></div>
            <div><Label>{t('in.timeLimit')}</Label>
              <Input type="number" value={state.time_limit ?? ''} onChange={(e) => setState({ ...state, time_limit: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" /></div>
          </div>

          <div className="space-y-3">
            {state.questions.map((q, i) => (
              <div key={i} className="border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{t(q.question_type === 'multiple_choice' ? 'in.multipleChoice' : 'in.shortAnswer')}</Badge>
                  <button onClick={() => setState({ ...state, questions: state.questions.filter((_, x) => x !== i) })}
                    className="text-rose-600 hover:bg-rose-500/10 rounded p-1" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
                </div>
                <Input value={q.question_text} onChange={(e) => updQ(i, { question_text: e.target.value })} placeholder={t('in.questionText')} />
                {q.question_type === 'multiple_choice' ? (
                  <>
                    {(q.options || []).map((o, oi) => (
                      <div key={o.id} className="flex items-center gap-2">
                        <input type="radio" checked={q.correct_answer === o.id} onChange={() => updQ(i, { correct_answer: o.id })} aria-label={`correcta ${o.id}`} />
                        <Input value={o.text} onChange={(e) => {
                          const opts = [...(q.options || [])]; opts[oi] = { ...o, text: e.target.value }; updQ(i, { options: opts })
                        }} placeholder={`${t('in.option')} ${o.id.toUpperCase()}`} className="h-9" />
                      </div>
                    ))}
                    <Button size="sm" variant="ghost" onClick={() => updQ(i, { options: [...(q.options || []), { id: String.fromCharCode(97 + (q.options || []).length), text: '' }] })}>
                      + {t('in.option')}
                    </Button>
                  </>
                ) : (
                  <Input value={q.correct_answer} onChange={(e) => updQ(i, { correct_answer: e.target.value })} placeholder={t('in.correctAnswer')} className="h-9" />
                )}
                <div className="flex items-center gap-2">
                  <Label className="text-xs">{t('in.points')}</Label>
                  <Input type="number" value={q.points} onChange={(e) => updQ(i, { points: Number(e.target.value) })} className="h-9 w-24" />
                  <Button type="button" size="sm" variant="ghost" className="ml-auto text-xs" disabled={busyQ === `save-${i}`}
                    onClick={() => saveToBank(q, i)} title={t('qb.saveToBank')}>
                    <Database className="w-3.5 h-3.5 mr-1" /> {t('qb.saveToBank')}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => addQ('multiple_choice')}>+ {t('in.multipleChoice')}</Button>
            <Button variant="outline" className="flex-1" onClick={() => addQ('short_answer')}>+ {t('in.shortAnswer')}</Button>
          </div>
          <Button variant="secondary" className="w-full" onClick={openBank} data-testid="quiz-bank-open">
            <Database className="w-4 h-4 mr-2" /> {t('qb.import')}
          </Button>
          <Button variant="outline" className="w-full border-orange-500/50 text-orange-600 hover:bg-orange-500/10" onClick={openAI} data-testid="quiz-ai-open">
            <Sparkles className="w-4 h-4 mr-2" /> {t('qb.aiGenerate')}
          </Button>
          <Button className="w-full" onClick={onSave}><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
        </div>
      </DialogContent>

      {/* v2.9: dialog do banco de perguntas */}
      <Dialog open={bankOpen} onOpenChange={setBankOpen}>
        <DialogContent className="max-w-xl" data-testid="quiz-bank">
          <DialogHeader><DialogTitle>{t('qb.title')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Input value={bankSearch} onChange={(e) => setBankSearch(e.target.value)} placeholder={t('qb.search')} className="flex-1" />
              <Select value={bankDiff} onValueChange={setBankDiff}>
                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('qb.allLevels')}</SelectItem>
                  <SelectItem value="easy">{t('qb.easy')}</SelectItem>
                  <SelectItem value="medium">{t('qb.medium')}</SelectItem>
                  <SelectItem value="hard">{t('qb.hard')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {!bankQs ? <Loading /> : bankFiltered.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">{t('qb.empty')}</p>
            ) : (
              <div className="space-y-2">
                {bankFiltered.map((b) => (
                  <label key={b.id} className="flex items-start gap-2.5 border rounded-xl p-3 cursor-pointer hover:bg-secondary/50">
                    <input type="checkbox" className="mt-1" checked={bankSel.has(b.id)} onChange={(e) => {
                      const n = new Set(bankSel); if (e.target.checked) n.add(b.id); else n.delete(b.id); setBankSel(n)
                    }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{b.question_text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t(b.question_type === 'multiple_choice' ? 'in.multipleChoice' : 'in.shortAnswer')} · {t(b.difficulty === 'easy' ? 'qb.easy' : b.difficulty === 'hard' ? 'qb.hard' : 'qb.medium')}
                        {b.question_type === 'multiple_choice' && Array.isArray(b.options) ? ` · ${(b.options as { text?: string }[]).map((o) => o?.text).filter(Boolean).join(' / ')}` : ''}
                      </p>
                    </div>
                    <button onClick={(e) => { e.preventDefault(); deleteBankQ(b.id) }} className="text-rose-600 hover:bg-rose-500/10 rounded p-1 shrink-0" aria-label={t('c.delete')}>
                      {busyQ === `del-${b.id}` ? <span className="text-xs">…</span> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </label>
                ))}
              </div>
            )}
            <Button className="w-full" onClick={addFromBank} disabled={!bankSel.size} data-testid="quiz-bank-add">
              {t('qb.addSelected')} ({bankSel.size})
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* v2.12: diálogo de geração por IA */}
      <Dialog open={aiOpen} onOpenChange={setAiOpen}>
        <DialogContent className="max-w-md" data-testid="quiz-ai-dialog">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-orange-500" /> {t('qb.aiTitle')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>{t('qb.aiTopic')} *</Label>
              <Input value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} className="mt-1.5" placeholder={t('qb.aiTopicPh')} maxLength={500} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('qb.aiType')}</Label>
                <Select value={aiKind} onValueChange={setAiKind}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mixed">{t('qb.aiMixed')}</SelectItem>
                    <SelectItem value="multiple_choice">{t('in.multipleChoice')}</SelectItem>
                    <SelectItem value="short_answer">{t('in.shortAnswer')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('qb.aiDifficulty')}</Label>
                <Select value={aiDiff} onValueChange={setAiDiff}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">{t('qb.easy')}</SelectItem>
                    <SelectItem value="medium">{t('qb.medium')}</SelectItem>
                    <SelectItem value="hard">{t('qb.hard')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>{t('qb.aiCount')}</Label>
              <Input type="number" min={1} max={10} value={aiCount} onChange={(e) => setAiCount(Math.min(10, Math.max(1, Number(e.target.value) || 5)))} className="mt-1.5 w-24" />
            </div>
            <p className="text-xs text-muted-foreground">{t('qb.aiHint')}</p>
            <Button className="w-full" onClick={generateWithAI} disabled={aiBusy || !aiTopic.trim()} data-testid="quiz-ai-generate">
              <Sparkles className="w-4 h-4 mr-2" /> {aiBusy ? t('c.loading') : t('qb.aiGenerate')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}

// ─── Alunos ──────────────────────────────────────────────────
export function InstructorStudents() {
  const { t } = useI18n()
  const [data, setData] = useState<(Enrollment & { student_name?: string; student_email?: string; course_title?: string })[] | null>(null)
  useEffect(() => {
    api.view<(Enrollment & { student_name?: string; student_email?: string; course_title?: string })[]>('course_students').then((r) => setData(r.data)).catch(() => setData([]))
  }, [])
  if (!data) return <Loading />
  return (
    <div className="max-w-6xl mx-auto space-y-5" data-testid="instructor-students">
      <h1 className="text-2xl font-bold">{t('in.studentsTable')} ({data.length})</h1>
      {data.length === 0 ? <Empty icon={Users} title={t('c.noData')} /> : (
        <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-muted/50 text-left">
              <th className="px-4 py-3 font-medium">{t('c.name')}</th>
              <th className="px-4 py-3 font-medium">{t('n.courses')}</th>
              <th className="px-4 py-3 font-medium">{t('st.myProgress')}</th>
              <th className="px-4 py-3 font-medium">{t('c.status')}</th>
              <th className="px-4 py-3 font-medium">{t('n.enrollments')}</th>
            </tr></thead>
            <tbody>
              {data.map((e) => (
                <tr key={e.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-4 py-3"><p className="font-medium">{e.student_name}</p><p className="text-xs text-muted-foreground">{e.student_email}</p></td>
                  <td className="px-4 py-3">{e.course_title}</td>
                  <td className="px-4 py-3 w-40"><Progress value={e.progress} /><span className="text-xs text-muted-foreground">{e.progress}%</span></td>
                  <td className="px-4 py-3"><Badge variant={e.is_completed ? 'default' : 'secondary'} className={e.is_completed ? 'bg-emerald-600' : ''}>{e.is_completed ? '✓' : t('s.active')}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{fmtDate(e.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Ganhos ──────────────────────────────────────────────────
export function InstructorEarnings() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [pays, setPays] = useState<(Record<string, unknown>)[] | null>(null)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    api.view<Record<string, unknown>[]>('payments_full').then((r) => {
      const approved = (r.data || []).filter((p) => p.status === 'approved')
      setPays(approved)
      setTotal(approved.reduce((s, p) => s + Number(p.amount || 0), 0))
    }).catch(() => setPays([]))
  }, [profile])

  if (!pays) return <Loading />
  return (
    <div className="max-w-5xl mx-auto space-y-5" data-testid="instructor-earnings">
      <h1 className="text-2xl font-bold">{t('n.earnings')}</h1>
      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={Wallet} label={t('in.totalEarnings')} value={fmtMoney(total)} tone="green" />
        <StatCard icon={BookOpen} label={t('n.enrollments')} value={pays.length} />
      </div>
      <p className="text-xs text-muted-foreground">{t('in.earningsNote')}</p>
      <Card className="py-0 overflow-x-auto"><CardContent className="p-0">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50 text-left">
            <th className="px-4 py-3 font-medium">{t('c.date')}</th>
            <th className="px-4 py-3 font-medium">{t('r.student')}</th>
            <th className="px-4 py-3 font-medium">{t('n.courses')}</th>
            <th className="px-4 py-3 font-medium">{t('st.method')}</th>
            <th className="px-4 py-3 font-medium text-right">{t('c.amount')}</th>
          </tr></thead>
          <tbody>
            {pays.map((p, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="px-4 py-3 text-xs">{fmtDate(String(p.created_at))}</td>
                <td className="px-4 py-3">{String(p.user_name || '—')}</td>
                <td className="px-4 py-3">{String(p.course_title || '—')}</td>
                <td className="px-4 py-3">{String(p.method || '—')}</td>
                <td className="px-4 py-3 text-right font-semibold">{fmtMoney(Number(p.amount), String(p.currency || 'MZN'))}</td>
              </tr>
            ))}
            {pays.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">{t('c.noData')}</td></tr>}
          </tbody>
        </table>
      </CardContent></Card>
    </div>
  )
}

// ─── Avaliações recebidas ────────────────────────────────────
export function InstructorReviews() {
  const { t } = useI18n()
  const [reviews, setReviews] = useState<(Review & { user_name?: string; course_title?: string })[] | null>(null)
  useEffect(() => {
    api.view<(Review & { user_name?: string; course_title?: string })[]>('reviews_full').then((r) => setReviews(r.data)).catch(() => setReviews([]))
  }, [])
  if (!reviews) return <Loading />
  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="instructor-reviews">
      <h1 className="text-2xl font-bold">{t('n.reviews')}</h1>
      {reviews.length === 0 ? <Empty icon={Star} title={t('co.noReviews')} /> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r.id} className="py-0"><CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}</div>
                <p className="text-sm font-medium">{r.user_name}</p>
                <span className="text-xs text-muted-foreground">· {r.course_title}</span>
                <span className="ml-auto text-xs text-muted-foreground">{fmtDate(r.created_at)}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{r.comment}</p>
            </CardContent></Card>
          ))}
        </div>
      )}
    </div>
  )
}
