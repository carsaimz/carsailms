// Carsai LMS — sala de aprendizagem
// Palco à esquerda (aula actual), percurso à direita (lista com degraus
// concluídos). Notas pessoais, perguntas e testes vivem sob o palco.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { Btn, Empty, Loading, Meter, Panel, Tabs, Textarea, cx, Seal, Chip } from '@/ui/pieces'
import { fmtDateTime } from '@/ui/data'
import { ArrowRight, ArrowLeft, Check, MessageCircleQuestion, StickyNote, ListChecks, CalendarClock, Star, Trash2 } from 'lucide-react'

interface LearnLesson {
  id: string
  title: string
  lesson_type?: string
  content?: string | null
  video_url?: string | null
  file_base64?: string | null
  scheduled_at?: string | null
  duration?: number | null
  section?: string | null
  quiz_id?: string | null
}
interface LearnData {
  course: { id: string; title: string; slug?: string; course_type?: string | null; certificate_motif?: string | null }
  lessons: LearnLesson[]
  completed: string[]
  enrollment?: { id: string; progress?: number; is_completed?: boolean; created_at?: string } | null
}
interface QuizQ { id: string; question_text: string; question_type: 'multiple_choice' | 'short_answer'; options: { id: string; text: string }[] | null; correct_answer: string; points: number }
interface QuizData { quiz: { id: string; title?: string; passing_score?: number }; questions: QuizQ[] }

/** vídeo YouTube/Vimeo/ficheiro → embed normalizado */
function embedUrl(raw: string): string {
  try {
    const u = new URL(raw)
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v')
      if (v) return `https://www.youtube.com/embed/${v}`
      if (u.pathname.startsWith('/embed/')) return raw
    }
    if (u.hostname === 'youtu.be') return `https://www.youtube.com/embed${u.pathname}`
    if (u.hostname.includes('vimeo.com')) return `https://player.vimeo.com/video${u.pathname}`
    return raw
  } catch { return raw }
}

function videoEmbed(l: LearnLesson): React.ReactNode | null {
  const raw = (l.video_url || '').trim()
  if (!raw) return null
  const isEmbeddable = /youtube|vimeo|player\./.test(raw)
  if (isEmbeddable) return <iframe src={embedUrl(raw)} title={l.title} allowFullScreen allow="accelerometer; encrypted-media; picture-in-picture" />
  return (
    <div style={{ width: '100%', padding: 24, color: 'var(--on-ink-mute)', textAlign: 'center' }}>
      <p className="t-small">{l.title}</p>
      <video src={raw} controls style={{ width: '100%', marginTop: 16, borderRadius: 4, background: '#000' }} />
    </div>
  )
}

export function LearnPage({ courseId, initialLessonId }: { courseId?: string; initialLessonId?: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [data, setData] = useState<LearnData | null>(null)
  const [currentId, setCurrentId] = useState<string>(initialLessonId || '')
  const [tab, setTab] = useState<'notes' | 'qa' | 'activity'>('notes')
  // notas
  const [notes, setNotes] = useState<Array<{ id: string; lesson_id?: string; content: string; updated_at: string }>>([])
  const [noteDraft, setNoteDraft] = useState('')
  const [noteBusy, setNoteBusy] = useState(false)
  // Q&A
  const [qa, setQa] = useState<Array<{ id: string; question: string; answer?: string | null; user_name?: string; created_at?: string; user_id?: string }>>([])
  const [qaDraft, setQaDraft] = useState('')
  const [qaBusy, setQaBusy] = useState(false)
  // teste
  const [quiz, setQuiz] = useState<QuizData | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const loadAll = async (id: string) => {
    try {
      const r = await api.view<LearnData>('course_learn', { course_id: id })
      const d = r.data as LearnData
      setData(d)
      const first = d.lessons?.[0]
      if (!currentId && first) setCurrentId(first.id)
    } catch {
      toast.error(t('c.error') || 'Erro')
      navigate('student/dashboard')
    }
  }

  useEffect(() => { if (courseId) void loadAll(courseId) }, [courseId]) // eslint-disable-line react-hooks/exhaustive-deps

  const lesson = useMemo(() => data?.lessons?.find((l) => l.id === currentId) || data?.lessons?.[0] || null, [data, currentId])
  const doneSet = useMemo(() => new Set(data?.completed || []), [data])
  const seq = useMemo(() => (data?.lessons || []).filter((l) => data?.course.course_type === 'live' || l.lesson_type !== 'live'), [data])
  const pct = useMemo(() => {
    if (!data || seq.length === 0) return 0
    return Math.round(seq.filter((l) => doneSet.has(l.id)).length / seq.length * 100)
  }, [data, seq, doneSet])

  // notas + Q&A da aula aberta
  useEffect(() => {
    if (!courseId || !profile) return
    api.data<{ id: string; lesson_id?: string; content: string; updated_at: string }[]>({ op: 'select', table: 'lesson_notes', filters: [{ op: 'eq', col: 'course_id', val: courseId }, { op: 'eq', col: 'user_id', val: profile.id }], order: { col: 'updated_at', ascending: false }, limit: 200 })
      .then((r) => setNotes(((r.data as unknown as typeof notes) || []))).catch(() => {})
    if (lesson) {
      api.view<typeof qa>('lesson_qa_list', { lesson_id: lesson.id }).then((r) => setQa((r.data as typeof qa) || [])).catch(() => setQa([]))
      // heartbeat: abre a linha de progresso (para time_spent e retomar)
      api.data({
        op: 'upsert', table: 'lesson_progress', conflict: 'lesson_id,user_id',
        payload: { lesson_id: lesson.id, user_id: profile.id, course_id: courseId, is_completed: doneSet.has(lesson.id) },
      }).catch(() => {})
    }
  }, [courseId, profile, lesson]) // eslint-disable-line react-hooks/exhaustive-deps

  // teste da aula
  useEffect(() => {
    setQuiz(null); setAnswers({}); setQuizResult(null)
    if (lesson?.quiz_id) {
      api.view<QuizData>('quiz_with_questions', { quiz_id: lesson.quiz_id }).then((r) => setQuiz(r.data as QuizData)).catch(() => setQuiz(null))
    }
  }, [lesson])

  const saveNote = async () => {
    const content = noteDraft.trim()
    if (!content || !profile || !lesson) return
    setNoteBusy(true)
    try {
      const existing = notes.find((n) => n.lesson_id === lesson.id)
      if (existing) {
        await api.data({ op: 'update', table: 'lesson_notes', filters: [{ op: 'eq', col: 'id', val: existing.id }], payload: { content, updated_at: new Date().toISOString() } })
        setNotes(notes.map((n) => (n.id === existing.id ? { ...n, content, updated_at: new Date().toISOString() } : n)))
      } else {
        const r = await api.data<{ id: string }[]>({ op: 'insert', table: 'lesson_notes', payload: { lesson_id: lesson.id, course_id: courseId, user_id: profile.id, content } })
        const row = (r.data as { id: string }[])?.[0]
        setNotes([{ id: row?.id || '', lesson_id: lesson.id, content, updated_at: new Date().toISOString() }, ...notes])
      }
      setNoteDraft('')
      toast.success(t('ln.saved') || 'Nota guardada')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setNoteBusy(false) }
  }

  const sendQa = async () => {
    const q = qaDraft.trim()
    if (!q || !lesson || !profile) return
    setQaBusy(true)
    try {
      await api.data({ op: 'insert', table: 'lesson_qa', payload: { lesson_id: lesson.id, course_id: courseId, user_id: profile.id, question: q } })
      setQaDraft('')
      const r = await api.view<typeof qa>('lesson_qa_list', { lesson_id: lesson.id })
      setQa((r.data as typeof qa) || [])
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setQaBusy(false) }
  }

  const markComplete = async () => {
    if (!profile || !data || !lesson) return
    setBusy(true)
    try {
      await api.data({
        op: 'upsert', table: 'lesson_progress', conflict: 'lesson_id,user_id',
        payload: { lesson_id: lesson.id, user_id: profile.id, course_id: data.course.id, is_completed: true, completed_at: new Date().toISOString() },
      })
      const nextPct = Math.round(seq.filter((l) => doneSet.has(l.id) || l.id === lesson.id).length / Math.max(1, seq.length) * 100)
      if (nextPct >= 100) {
        toast.success(`${t('st.completed') || 'Curso concluído'} 100%`)
        navigate('student/certificates')
        return
      }
      toast.success(t('st.completedLesson') || 'Aula concluída')
      await loadAll(courseId!)
      // auto-avanço
      const i = seq.findIndex((l) => l.id === lesson.id)
      const nxt = seq[i + 1]
      if (nxt) setCurrentId(nxt.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const submitQuiz = async () => {
    if (!quiz || !profile || !lesson) return
    let points = 0
    let total = 0
    const answerList: { question_id: string; answer_text: string; is_correct?: boolean }[] = []
    for (const q of quiz.questions) {
      const given = (answers[q.id] || '').trim()
      const correct = q.question_type === 'multiple_choice'
        ? given === q.correct_answer
        : given.toLowerCase().replace(/\s+/g, ' ').includes(q.correct_answer.toLowerCase()) || q.correct_answer.toLowerCase().includes(given.toLowerCase())
      if (correct) points += q.points
      total += q.points
      answerList.push({ question_id: q.id, answer_text: given, is_correct: correct })
    }
    const score = total ? Math.round((points / total) * 100) : 0
    const passed = score >= Number(quiz.quiz.passing_score ?? 70)
    setQuizResult({ score, passed })
    try {
      await api.data({
        op: 'insert', table: 'quiz_attempts',
        payload: { quiz_id: quiz.quiz.id, lesson_id: lesson.id, user_id: profile.id, answers: answerList, score, status: 'graded' },
      })
      if (passed) await markComplete()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!data) return <Loading />
  const isLiveCourse = data.course.course_type === 'live'
  const idx = data.lessons.findIndex((l) => l.id === lesson?.id)

  return (
    <div className="learn-root">
      {/* ─── palco ─── */}
      <div>
        <div className="learn-player">
          {lesson?.lesson_type === 'live' && lesson.scheduled_at ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--on-ink-mute)' }}>
              <CalendarClock size={28} style={{ margin: '0 auto 12px' }} />
              <p style={{ color: 'var(--on-ink)', fontWeight: 700 }}>{lesson.title}</p>
              <p className="t-small mt-1">{fmtDateTime(lesson.scheduled_at)}</p>
            </div>
          ) : lesson?.lesson_type === 'quiz' || quiz ? (
            <div style={{ width: '100%', maxWidth: 720, padding: '24px 20px', color: 'var(--on-ink)' }}>
              <div className="row" style={{ gap: 8, marginBottom: 16 }}><ListChecks size={16} /><b>{t('c.quiz') || 'Teste'}</b></div>
              {quiz ? (
                <div className="stack" style={{ gap: 16 }}>
                  {quiz.questions.map((q, qi) => (
                    <div key={q.id} style={{ background: 'var(--surface-ink-2)', borderRadius: 4, padding: 14 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 10 }}>{qi + 1}. {q.question_text}</div>
                      {q.question_type === 'multiple_choice' && q.options ? (
                        <div className="stack" style={{ gap: 6 }}>
                          {q.options.map((o) => (
                            <button key={o.id} onClick={() => setAnswers({ ...answers, [q.id]: o.id })}
                              className="row"
                              style={{
                                justifyContent: 'flex-start', width: '100%', textAlign: 'left', padding: '8px 10px', borderRadius: 3, fontSize: '0.86rem',
                                border: `1px solid ${answers[q.id] === o.id ? 'var(--coral)' : '#3B362E'}`,
                                background: answers[q.id] === o.id ? 'rgba(240,106,78,0.14)' : 'transparent', color: 'var(--on-ink)',
                              }}>
                              {o.text}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <input
                          value={answers[q.id] || ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                          placeholder={t('qz.shortAnswer') || 'Resposta…'}
                          style={{ width: '100%', padding: '8px 10px', borderRadius: 3, border: '1px solid #3B362E', background: 'transparent', color: 'var(--on-ink)', fontSize: '0.86rem' }}
                        />
                      )}
                    </div>
                  ))}
                  {quizResult ? (
                    <div className="callout" style={{ borderLeftColor: quizResult.passed ? 'var(--olive)' : 'var(--coral)', background: quizResult.passed ? 'var(--olive-tint)' : 'var(--coral-tint)', color: 'var(--ink)' }}>
                      {quizResult.passed ? '✓' : '×'} {t('qz.score') || 'Pontuação'}: {quizResult.score}% {quizResult.passed ? `— ${t('qz.passed') || 'aprovado'}` : `— ${t('qz.retryHint') || 'abaixo de'} ${quiz.quiz.passing_score ?? 70}%`}
                    </div>
                  ) : (
                    <Btn v="coral" loading={busy} onClick={() => void submitQuiz()}>{t('qz.submit') || 'Entregar teste'}</Btn>
                  )}
                </div>
              ) : <Loading label={t('qz.loading') || 'A preparar teste…'} />}
            </div>
          ) : lesson?.file_base64 ? (
            <iframe src={lesson.file_base64} title={lesson.title} style={{ height: '100%' }} />
          ) : (
            videoEmbed(lesson || ({} as LearnLesson)) || (
              <div style={{ padding: 24, maxWidth: 680, color: 'var(--on-ink)' }}>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: '1.3rem', marginBottom: 14 }}>{lesson?.title}</h2>
                <div style={{ color: '#D8D0C2', lineHeight: 1.7, fontSize: '0.95rem' }} dangerouslySetInnerHTML={{ __html: lesson?.content || '' }} />
              </div>
            )
          )}
        </div>

        {/* barra da aula */}
        <div className="row-between" style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', gap: 12, flexWrap: 'wrap' }}>
          <div className="row" style={{ gap: 10 }}>
            <BtnIconBack />
            <div>
              <div className="t-meta">{String(idx + 1).padStart(2, '0')} / {data.lessons.length}</div>
              <b style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem' }}>{lesson?.title}</b>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            {lesson && !doneSet.has(lesson.id) && lesson.lesson_type !== 'live' && (
              <Btn v="ink" loading={busy} onClick={() => void markComplete()} icon={<Check size={15} />}>{t('st.markDone') || 'Concluir'}</Btn>
            )}
            {lesson && doneSet.has(lesson.id) && <Chip tone="olive">✓ {t('st.done') || 'Concluída'}</Chip>}
          </div>
        </div>

        {/* notas / perguntas */}
        <div style={{ padding: '20px 20px 48px' }}>
          <Tabs on={tab} onChange={(id) => setTab(id as 'notes' | 'qa' | 'activity')} tabs={[
            { id: 'notes', label: <span className="row" style={{ gap: 6 }}><StickyNote size={13} />{t('ln.title') || 'Notas'}</span> },
            { id: 'qa', label: <span className="row" style={{ gap: 6 }}><MessageCircleQuestion size={13} />{t('qa.title') || 'Perguntas'} ({qa.length})</span> },
          ]} />
          {tab === 'notes' && (
            <div style={{ marginTop: 16 }}>
              <Textarea value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} placeholder={t('ln.ph') || 'Escreve a tua nota para esta aula…'} style={{ minHeight: 80 }} />
              <div className="row mt-2" style={{ gap: 8 }}>
                <Btn v="ink" sm loading={noteBusy} onClick={() => void saveNote()}>{t('c.save') || 'Guardar'}</Btn>
                {notes.length > 0 && <span className="t-tiny">{notes.length} {t('ln.savedCount') || 'notas neste curso'}</span>}
              </div>
              <div className="stack mt-4" style={{ gap: 10 }}>
                {notes.filter((n) => !lesson || n.lesson_id === lesson.id || !n.lesson_id).slice(0, 10).map((n) => (
                  <div key={n.id} className="card card-pad" style={{ padding: 14 }}>
                    <div className="row-between"><span className="t-tiny">{fmtDateTime(n.updated_at)}</span></div>
                    <p className="t-body" style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{n.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          {tab === 'qa' && (
            <div style={{ marginTop: 16 }}>
              <div className="row" style={{ gap: 8 }}>
                <input className="input grow" value={qaDraft} onChange={(e) => setQaDraft(e.target.value)} placeholder={t('qa.ph') || 'Pergunta sobre esta aula…'} onKeyDown={(e) => { if (e.key === 'Enter') void sendQa() }} />
                <Btn v="coral" sm loading={qaBusy} onClick={() => void sendQa()}>{t('qa.ask') || 'Perguntar'}</Btn>
              </div>
              <div className="stack mt-4" style={{ gap: 12 }}>
                {qa.map((row) => (
                  <div key={row.id} className="card card-pad" style={{ padding: 14 }}>
                    <div className="row-between">
                      <b style={{ fontSize: '0.9rem' }}>{row.user_name || '—'}</b>
                      <span className="t-tiny">{fmtDateTime(row.created_at)}</span>
                    </div>
                    <p className="t-body" style={{ fontSize: '0.92rem', marginTop: 6 }}>{row.question}</p>
                    {row.answer && (
                      <div className="callout c-olive mt-2" style={{ padding: 12 }}>
                        <b className="t-tiny" style={{ color: 'var(--olive-deep)' }}>{t('qa.answer') || 'Resposta'}:</b> {row.answer}
                      </div>
                    )}
                    {row.user_id === profile?.id && !row.answer && (
                      <button className="btn-link mt-2" style={{ fontSize: '0.78rem' }} onClick={async () => {
                        await api.data({ op: 'delete', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: row.id }] }).catch(() => {})
                        setQa(qa.filter((x) => x.id !== row.id))
                      }}><Trash2 size={12} style={{ display: 'inline', marginRight: 4 }} />{t('c.delete') || 'Apagar'}</button>
                    )}
                  </div>
                ))}
                {qa.length === 0 && <p className="t-small">{t('qa.empty') || 'Ainda sem perguntas nesta aula.'}</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── percurso lateral ─── */}
      <aside className="learn-side">
        <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--line)' }}>
          <div className="row-between" style={{ marginBottom: 10 }}>
            <b style={{ fontFamily: 'var(--serif)', fontSize: '1.02rem' }}>{data.course.title}</b>
            <Seal pct={pct} small olive={pct >= 100} />
          </div>
          <Meter pct={pct} />
          <div className="t-tiny mt-1">{seq.filter((l) => doneSet.has(l.id)).length}/{seq.length} {t('st.doneCount') || 'aulas concluídas'}</div>
          <div className="row mt-2" style={{ gap: 8 }}>
            <Btn v="out" sm onClick={() => navigate('student/dashboard')} icon={<ArrowLeft size={13} />}>{t('st.backDash') || 'Painel'}</Btn>
            <Btn v="out" sm onClick={() => navigate(`course/${data.course.slug || data.course.id}`)}>{t('co.about') || 'Sobre'}</Btn>
          </div>
        </div>
        <nav aria-label={t('co.curriculum') || 'Programa'}>
          {(isLiveCourse
            ? [...data.lessons].sort((a, b) => (a.scheduled_at || '').localeCompare(b.scheduled_at || ''))
            : data.lessons
          ).map((l, i) => {
            const done = doneSet.has(l.id)
            const on = l.id === lesson?.id
            return (
              <button key={l.id} className={cx('lesson-item', on && 'on')} onClick={() => { setCurrentId(l.id); window.scrollTo({ top: 0 }) }}>
                <span className="lesson-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="grow" style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 600, fontSize: '0.84rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.title}</span>
                  {isLiveCourse && l.scheduled_at && <span className="t-tiny">{fmtDateTime(l.scheduled_at)}</span>}
                </span>
                <span className={cx('lesson-tick', done && 'done')}>{done && <Check size={11} />}</span>
              </button>
            )
          })}
        </nav>
      </aside>
    </div>
  )
}

function BtnIconBack() {
  const { navigate } = useApp()
  return (
    <button className="btn btn-ghost btn-icon" aria-label="voltar" onClick={() => window.history.back()}>
      <ArrowRight size={15} style={{ transform: 'rotate(180deg)' }} />
    </button>
  )
}

void Star
