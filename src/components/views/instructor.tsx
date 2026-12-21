// Carsai LMS — Área do instrutor
'use client'
import React, { useEffect, useState, useCallback, Fragment } from 'react'
import {
  LayoutDashboard, BookOpen, Users, Wallet, Star, Plus, ArrowLeft, Save, Trash2,
  Pencil, PlayCircle, FileText, HelpCircle, Upload, GripVertical, Eye, EyeOff, ExternalLink, Database, Sparkles,
  MessageSquare, Bell, ClipboardList, ClipboardCheck, Video, CalendarClock, UserPlus,
  Radio, Copy, Megaphone, ListVideo, ShoppingBag, Package, BadgeCheck, Building2, Percent,
  Banknote, Smartphone, Landmark, Clock, CheckCircle2, Loader2, UsersRound, Medal,
  MessageCircleQuestion, Table2, TrendingUp, GraduationCap, Download, Send, Wand2, ThumbsUp, Printer,
  Presentation, Settings, AlertTriangle, Lock, Repeat, Trophy, UserX, Check,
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
import { MessagesChat } from '@/components/messages/chat-core'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fmtDateTime, fileToBase64, rawFileToBase64, youtubeEmbed } from '@/lib/client'
import { B64Image, RichEditor, RichContent, Loading } from '@/components/lms/shared'
import { Reveal3D } from '@/components/motion'
// v2.144 (AY): carteirinha digital do membro — o formador também tem a sua
import { MemberCardTeaser } from '@/components/lms/my-card'
import { useProfileCore, ProfileIdentityCard, MyCosmeticsSection, CollectionsSection, ProfileEditCard } from '@/components/lms/profile-shared'
import { AdSlot } from '@/components/lms/ad-slot'
import { JitsiDialog, jitsiRoomFor } from '@/components/lms/jitsi'
import { AreaShell } from '@/components/views/student'
import type { Course, Lesson, Category, Profile, Enrollment, Review, Quiz, QuizKind, QuizQuestion, Assignment, AssignmentSubmission, WithdrawOverview, PayoutMethod, RubricCriterion } from '@/lib/types'
import { askConfirm } from '@/components/lms/confirm'
import { toCSV, downloadCSV } from '@/lib/csv'
// v2.116.3 (roadmap): escolha MANUAL do motivo do certificado por curso
import { MOTIF_ICON } from '@/components/lms/cert-signatures'
import { CERT_MOTIFS } from '@/lib/cert-motifs'
// v2.169 (EM): tipos de curso — padrão (aulas fixas) vs. ao vivo (agendado)
import { courseTypeOf } from '@/lib/live-course'
import { CertMotifPreview } from '@/components/lms/cert-preview'

// ─── SELO & ARCO — blocos locais de apresentação (zero lógica de negócio) ────

/** Cartão de estatística editorial: superfície de papel + selo de ícone + numeral serif. */
function DashStat({ icon: Icon, label, value, tone = 'primary' }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  tone?: 'primary' | 'green' | 'amber' | 'red' | 'violet'
}) {
  const tones: Record<string, string> = {
    primary: 'seal',
    green: 'grid place-items-center rounded-full bg-emerald-600 text-white',
    amber: 'grid place-items-center rounded-full bg-amber-500 text-white',
    red: 'grid place-items-center rounded-full bg-rose-600 text-white',
    violet: 'grid place-items-center rounded-full bg-violet-600 text-white',
  }
  return (
    <div className="carsai-surface carsai-surface-hover">
      <div className="p-4 sm:p-5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3 min-w-0">
          <p className="carsai-label">{label}</p>
          <span className={`w-9 h-9 shrink-0 ${tones[tone]}`}><Icon className="w-4 h-4" /></span>
        </div>
        <p className="stat-num text-3xl leading-none break-words">{value}</p>
      </div>
    </div>
  )
}

/** Estado vazio da casa: selo vazado + título serif + texto. */
function SealEmpty({ icon: Icon, title, text, action }: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  text?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 text-center py-14 px-6">
      <span className="seal-outline w-14 h-14"><Icon className="w-6 h-6" /></span>
      <p className="font-display font-bold text-lg">{title}</p>
      {text ? <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">{text}</p> : null}
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  )
}

/** Cabeçalho editorial: sobretítulo + título serif + ações à direita. */
function PageHead({ eyebrow, title, sub, actions }: { eyebrow: string; title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2 min-w-0">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="carsai-h2">{title}</h1>
        {sub ? <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">{sub}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

/** Célula de cabeçalho de tabela em sobretítulo (overline). */
function TH({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <th className={`px-4 py-3 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground ${className}`}>{children}</th>
}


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

// ─── v2.28: partilhados entre o editor de curso e as novas páginas Aulas/Avaliações/Ao vivo ──
export interface LessonDlg extends Partial<Lesson> { scheduled_input?: string; due_input?: string; opens_input?: string; rubric?: RubricCriterion[] | null }
export type SubtitleRow = { lang: string; label: string; src: string }

/** v2.36: limpa a rubrica antes de gravar — só critérios com nome e max > 0 (máx. 10). */
export function sanitizeRubric(r: RubricCriterion[] | null | undefined): RubricCriterion[] | null {
  const clean = (r || [])
    .map((c) => ({ id: c.id || crypto.randomUUID(), label: String(c.label || '').trim().slice(0, 80), max: Math.max(1, Math.min(1000, Math.round(Number(c.max) || 0))) }))
    .filter((c) => c.label)
    .slice(0, 10)
  return clean.length ? clean : null
}

/** Converte o valor do <input datetime-local> mantendo o valor já gravado quando
 *  o campo não foi tocado (antes, regravar sem tocar apagava a data — corrigido na v2.28). */
function dtFromInput(input: string | undefined, existing?: string | null): string | null {
  if (input !== undefined && input !== '') return fromLocalInput(input)
  if (input !== undefined) return null // campo limpo explicitamente
  return existing || null
}

/** v2.28: grava aula (insert/update) e sincroniza a linha assignments quando o tipo é
 *  "trabalho". Usada pelo editor de curso, pela página Aulas e pela página Ao vivo. */
export async function persistLesson(courseId: string, dlg: LessonDlg, subs: SubtitleRow[], lessonCount: number, courseType?: 'standard' | 'live'): Promise<string | undefined> {
  // v2.169 (EM): o TIPO DO CURSO manda — curso «live» força lesson_type live
  // (cada aula é uma sessão agendada); curso «standard» nunca grava aulas ao
  // vivo (se aparecerem, caem para vídeo — o servidor também recusa).
  const ctype: 'standard' | 'live' = courseType === 'live' ? 'live' : 'standard'
  const effectiveType: Lesson['lesson_type'] = ctype === 'live'
    ? 'live'
    : (dlg.lesson_type === 'live' ? 'video' : (dlg.lesson_type || 'video'))
  const payload = {
    course_id: courseId,
    title: dlg.title,
    description: dlg.description || '',
    lesson_type: effectiveType,
    content: dlg.content || '',
    video_url: dlg.video_url || '',
    pdf_base64: dlg.pdf_base64 || null,
    quiz_id: dlg.quiz_id || null,
    duration: Number(dlg.duration) || 15,
    is_free: !!dlg.is_free,
    // v2.40: prévia ÚNICA do curso — flag própria, separada de is_free
    is_preview: !!dlg.is_preview,
    sort_order: Number(dlg.sort_order) || lessonCount + 1,
    status: 1,
    // legendas VTT do player (URL ou base64)
    subtitles: subs.length ? subs : null,
    // aula ao vivo — só existe em cursos do tipo «live» (v2.169 EM)
    scheduled_at: effectiveType === 'live' ? dtFromInput(dlg.scheduled_input, dlg.scheduled_at) : null,
    live_url: effectiveType === 'live' ? (dlg.live_url || null) : null,
    // v2.56 (Y-1): módulo do curso — etiqueta de agrupamento (texto livre)
    module_name: (dlg.module_name || '').toString().trim().slice(0, 120) || null,
  }
  let lessonId = dlg.id
  if (dlg.id) {
    await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: dlg.id }, { op: 'eq', col: 'course_id', val: courseId }], payload })
  } else {
    const r = await api.data<Lesson>({ op: 'insert', table: 'lessons', payload })
    lessonId = (r.data as unknown as Lesson)?.id || undefined
  }
  // v2.40: uma aula PRÉVIA por curso (is_preview) — ao marcar esta, desmarcar as outras.
  // Aulas gratuitas (is_free) deixaram de ser prévias automáticas (pedido do utilizador).
  if (dlg.is_preview) {
    try {
      const others = await api.data<{ id: string }>({ op: 'select', table: 'lessons', filters: [{ op: 'eq', col: 'course_id', val: courseId }, { op: 'eq', col: 'is_preview', val: true }], limit: 100 })
      const stale = (((others.data as unknown as { id: string }[]) || [])).filter((l) => l.id !== lessonId).map((l) => l.id)
      for (const id of stale) {
        await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: id }, { op: 'eq', col: 'course_id', val: courseId }], payload: { is_preview: false } })
      }
    } catch { /* melhor esforço — não bloqueia a gravação */ }
  }
  // aula do tipo trabalho — sincroniza a linha assignments (fonte de prazo/instruções/rubrica)
  if (lessonId && dlg.lesson_type === 'assignment') {
    const due = dtFromInput(dlg.due_input, null)
    // v2.117 (roadmap): DURAÇÃO — «abre em» (null = disponível logo); depois do
    // prazo o trabalho fica inativo (bloqueado no cliente e no servidor)
    const opens = dtFromInput(dlg.opens_input, null)
    const asgPayload = { course_id: courseId, lesson_id: lessonId, title: dlg.title, description: dlg.content || dlg.description || '', due_date: due, opens_at: opens, rubric: sanitizeRubric(dlg.rubric) }
    const existing = await api.data<Assignment>({ op: 'select', table: 'assignments', filters: [{ op: 'eq', col: 'lesson_id', val: lessonId }], limit: 1 })
    const row = (existing.data as unknown as Assignment[] | undefined)?.[0]
    if (row) await api.data({ op: 'update', table: 'assignments', filters: [{ op: 'eq', col: 'id', val: row.id }, { op: 'eq', col: 'course_id', val: courseId }], payload: asgPayload })
    else await api.data({ op: 'insert', table: 'assignments', payload: asgPayload })
  }
  return lessonId
}

/** v2.28: dialog de aula (todos os tipos) partilhado pelo editor e pela página Aulas.
 *  v2.169 (EM): sabe o TIPO do curso — «live» trava o tipo da aula em «ao vivo»
 *  (só sessões agendadas); «standard» esconde a opção live (aulas fixas). */
export function LessonDialogShared({ state, setState, quizzes, subsList, setSubsList, dueFallback, opensFallback, onSave, t, courseType }: {
  state: LessonDlg | null
  setState: (s: LessonDlg | null) => void
  quizzes: Quiz[]
  subsList: SubtitleRow[]
  setSubsList: (l: SubtitleRow[]) => void
  dueFallback?: string | null
  /** v2.117: opens_at guardado do trabalho (para pré-preencher «abre em») */
  opensFallback?: string | null
  onSave: () => void
  t: (k: string, f?: string) => string
  /** v2.169 (EM): tipo do curso — 'standard' por omissão (compatibilidade) */
  courseType?: 'standard' | 'live'
}) {
  return (
    <Dialog open={!!state} onOpenChange={(o) => !o && setState(null)}>
      <DialogContent className="max-w-2xl rounded-2xl">
        <DialogHeader><DialogTitle>{state?.id ? t('c.edit') : t('in.addLesson')}</DialogTitle></DialogHeader>
        {state && (
          <div className="space-y-4">
            <div><Label>{t('in.lessonTitle')} *</Label>
              <Input value={state.title || ''} onChange={(e) => setState({ ...state, title: e.target.value })} className="mt-1.5" data-testid="lesson-title" /></div>
            {/* v2.108 (regra: «o formador não pode adicionar descrição da aula — não vejo campo»):
                descrição SEMPRE visível para todos os tipos — resumo curto que o aluno
                vê no player por baixo do título (o conteúdo completo continua nos
                campos próprios: texto rico/trabalho/vídeo/PDF) */}
            <div><Label>{t('in.lessonDesc')}</Label>
              <Textarea value={state.description || ''} onChange={(e) => setState({ ...state, description: e.target.value })} rows={2} className="mt-1.5" placeholder={t('in.lessonDescPh')} maxLength={500} data-testid="lesson-description" /></div>
            <div className="grid sm:grid-cols-3 gap-3">
              {courseType === 'live' ? (
                /* v2.169 (EM): curso «live» — o tipo da aula é FIXO em «ao vivo» */
                <div><Label>{t('in.lessonType')}</Label>
                  <div className="mt-1.5 border rounded-xl px-3 py-2.5 text-sm bg-secondary/40 flex items-center gap-2">
                    <Video className="w-4 h-4 text-primary shrink-0" /> {t('lty.live')}
                    <span className="text-[11px] text-muted-foreground">· {t('cty.lockedLive')}</span>
                  </div></div>
              ) : (
                <div><Label>{t('in.lessonType')}</Label>
                <Select value={state.lesson_type || 'video'} onValueChange={(v) => setState({ ...state, lesson_type: v as Lesson['lesson_type'] })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="text">Texto</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                    <SelectItem value="assignment">{t('lty.assignment')}</SelectItem>
                    {/* v2.169 (EM): aulas ao vivo só no TIPO DE CURSO «live» —
                        cursos padrão têm aulas fixas (a opção saiu do seletor) */}
                  </SelectContent>
                </Select></div>
              )}
              <div><Label>{t('co.duration')} (min)</Label>
                <Input type="number" value={state.duration ?? 15} onChange={(e) => setState({ ...state, duration: Number(e.target.value) })} className="mt-1.5" /></div>
              <div><Label>{t('in.sortOrder')}</Label>
                <Input type="number" value={state.sort_order ?? 1} onChange={(e) => setState({ ...state, sort_order: Number(e.target.value) })} className="mt-1.5" /></div>
            </div>
            {/* v2.56 (Y-1): módulo — etiqueta livre que agrupa aulas no editor, no player e na sílaba */}
            <div><Label>{t('in.module')}</Label>
              <Input value={state.module_name || ''} onChange={(e) => setState({ ...state, module_name: e.target.value })} className="mt-1.5" placeholder={t('in.modulePh')} maxLength={120} data-testid="lesson-module" />
              <p className="text-xs text-muted-foreground mt-1">{t('in.moduleHint')}</p></div>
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
                      <Input value={s.src.startsWith('data:') ? 'Ficheiro VTT pronto' : s.src} disabled={s.src.startsWith('data:')}
                        onChange={(e) => setSubsList(subsList.map((x, xi) => xi === i ? { ...x, src: e.target.value } : x))} className="flex-1 font-mono text-xs" placeholder="URL .vtt ou ficheiro" aria-label="src" />
                      <Button type="button" size="icon" variant="ghost" className="text-rose-600" onClick={() => setSubsList(subsList.filter((_, xi) => xi !== i))}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setSubsList([...subsList, { lang: 'pt', label: 'Português', src: '' }])}>
                      <Plus className="w-4 h-4 mr-1.5" /> {t('in.addSubtitle')}
                    </Button>
                    <label className="flex items-center gap-1.5 border rounded-full px-3 py-1.5 cursor-pointer hover:bg-secondary/60 text-xs">
                      <Upload className="w-3.5 h-3.5" /> {t('in.uploadVtt')}
                      <input type="file" accept=".vtt,text/vtt" className="hidden" onChange={async (e) => {
                        const f = e.target.files?.[0]; if (!f) return
                        const b64 = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.onerror = rej; r.readAsDataURL(f) })
                        const lang = (f.name.split('.')[0] || 'pt').slice(0, 5).toLowerCase()
                        setSubsList([...subsList.filter((x) => x.lang !== lang), { lang, label: f.name.replace(/\.vtt$/i, ''), src: b64 }])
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
            {/* aula do tipo trabalho — instruções + prazo + rubrica (v2.36) */}
            {state.lesson_type === 'assignment' && (
              <>
                <div><Label>{t('asg.instructions')}</Label>
                  <div className="mt-1.5"><RichEditor value={state.content || ''} onChange={(v) => setState({ ...state, content: v })} variant="standard" /></div>
                  <p className="text-xs text-muted-foreground mt-1">{t('asg.instructionsHint')}</p></div>
                <div><Label>{t('asg.dueDate')}</Label>
                  <Input type="datetime-local" dir="ltr" value={state.due_input ?? toLocalInput(dueFallback)}
                    onChange={(e) => setState({ ...state, due_input: e.target.value })} className="mt-1.5" />
                  <p className="text-xs text-muted-foreground mt-1">{t('asg.dueOptional')}</p></div>
                {/* v2.117 (roadmap): duração — quando o trabalho fica disponível */}
                <div><Label>{t('asg.opensDate')}</Label>
                  <Input type="datetime-local" dir="ltr" value={state.opens_input ?? toLocalInput(opensFallback)}
                    onChange={(e) => setState({ ...state, opens_input: e.target.value })} className="mt-1.5" />
                  <p className="text-xs text-muted-foreground mt-1">{t('asg.opensHint')}</p></div>
                <RubricEditor rubric={state.rubric || null} onChange={(r) => setState({ ...state, rubric: r })} t={t} />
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
                <label className="mt-1.5 flex items-center gap-2 border rounded-xl px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
                  <Upload className="w-4 h-4" /><span className="truncate">{state.pdf_base64 ? 'PDF carregado' : 'PDF (máx. 10MB)'}</span>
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
            {/* v2.40: dois interruptores distintos — PRÉVIA (única por curso, aberta a
                visitantes) e GRATUITA (sem limite, é só uma marca informativa) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <label className="flex items-center gap-2 text-sm"><Switch checked={!!state.is_preview} onCheckedChange={(v) => setState({ ...state, is_preview: v })} /> {t('co.previewSwitch')}</label>
              <label className="flex items-center gap-2 text-sm"><Switch checked={!!state.is_free} onCheckedChange={(v) => setState({ ...state, is_free: v })} /> {t('co.freeSwitch')}</label>
            </div>
            <Button className="w-full" onClick={onSave} data-testid="lesson-save"><Save className="w-4 h-4 mr-2" /> {t('in.saveLesson')}</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** v2.36: editor de rubrica — critérios com pontos máximos (opcional; máx. 10). */
export function RubricEditor({ rubric, onChange, t }: {
  rubric: RubricCriterion[] | null
  onChange: (r: RubricCriterion[] | null) => void
  t: (k: string, f?: string) => string
}) {
  const rows = rubric || []
  const total = rows.reduce((s, c) => s + (Number(c.max) || 0), 0)
  return (
    <div className="rounded-2xl border p-4 space-y-2 bg-secondary/30" data-testid="rubric-editor">
      <p className="text-sm font-medium flex items-center gap-1.5"><ClipboardCheck className="w-4 h-4 text-primary" /> {t('asg.rubric')}</p>
      <p className="text-xs text-muted-foreground">{t('asg.rubricHint')}</p>
      {rows.map((c, i) => (
        <div key={c.id || i} className="flex gap-2 items-center">
          <Input value={c.label} onChange={(e) => onChange(rows.map((x, xi) => xi === i ? { ...x, label: e.target.value } : x))}
            placeholder={t('asg.rubricLabel')} className="flex-1" aria-label="criterio" />
          <Input type="number" min={1} max={1000} dir="ltr" value={c.max} onChange={(e) => onChange(rows.map((x, xi) => xi === i ? { ...x, max: Number(e.target.value) } : x))}
            className="w-24" aria-label="max" />
          <Button type="button" size="icon" variant="ghost" className="text-rose-600 shrink-0" onClick={() => onChange(rows.length === 1 ? null : rows.filter((_, xi) => xi !== i))}><Trash2 className="w-4 h-4" /></Button>
        </div>
      ))}
      <div className="flex items-center gap-3">
        <Button type="button" variant="outline" size="sm" disabled={rows.length >= 10}
          onClick={() => onChange([...rows, { id: crypto.randomUUID(), label: '', max: 10 }])}>
          <Plus className="w-4 h-4 mr-1.5" /> {t('asg.rubricAdd')}
        </Button>
        {total > 0 && <span className="text-xs text-muted-foreground" dir="ltr">{t('asg.rubricTotalPts').replace('{n}', String(total))}</span>}
      </div>
    </div>
  )
}

/** v2.28: dialog de correcção de entregas partilhado (editor + página Avaliações).
 *  v2.36: quando o trabalho tem rubrica, a nota é calculada pelos pontos de cada critério. */
export function GradingDialogShared({ state, setState, t, onSaved }: {
  state: null | { assignment: Assignment; submissions: AssignmentSubmission[] }
  setState: (s: null | { assignment: Assignment; submissions: AssignmentSubmission[] }) => void
  t: (k: string, f?: string) => string
  onSaved?: () => void
}) {
  const [sel, setSel] = useState<AssignmentSubmission | null>(null)
  const [form, setForm] = useState<{ grade: string; feedback: string; scores: Record<string, string> }>({ grade: '', feedback: '', scores: {} })
  const rubric = state?.assignment.rubric || []
  const close = () => { setState(null); setSel(null) }
  // total de pontos da rubrica + soma atribuída + nota calculada (0-100)
  const totalMax = rubric.reduce((s, c) => s + (Number(c.max) || 0), 0)
  const sumScores = rubric.reduce((s, c) => s + Math.max(0, Math.min(Number(c.max) || 0, Number(form.scores[c.id]) || 0)), 0)
  const computedGrade = totalMax > 0 ? Math.round((sumScores / totalMax) * 100) : null
  const save = async () => {
    if (!sel) return
    let g: number | null
    const payload: Record<string, unknown> = { feedback: form.feedback || null }
    if (rubric.length && totalMax > 0) {
      // v2.36: nota calculada pela rubrica + snapshot dos pontos por critério
      g = computedGrade
      payload.rubric_scores = rubric.map((c) => ({ id: c.id, label: c.label, max: Number(c.max) || 0, score: Math.max(0, Math.min(Number(c.max) || 0, Number(form.scores[c.id]) || 0)) }))
    } else {
      g = form.grade === '' ? null : Math.max(0, Math.min(100, Number(form.grade)))
      if (g !== null && isNaN(g)) { toast.error(t('c.error')); return }
      payload.rubric_scores = null
    }
    payload.grade = g
    try {
      await api.data({ op: 'update', table: 'assignment_submissions', filters: [{ op: 'eq', col: 'id', val: sel.id }], payload })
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
      <DialogContent className="max-w-2xl rounded-2xl">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-primary" /> {state?.assignment.title}</DialogTitle></DialogHeader>
        {state && (
          <div className="space-y-3">
            {state.assignment.due_date && <p className="text-xs text-muted-foreground flex items-center gap-1"><CalendarClock className="w-3.5 h-3.5" /> {t('asg.due')}: {fmtDateTime(state.assignment.due_date)}</p>}
            {state.submissions.length === 0 && <p className="text-sm text-muted-foreground py-6 text-center">{t('asg.noSubmissions')}</p>}
            {state.submissions.map((s) => (
              <div key={s.id} className="border rounded-2xl carsai-surface">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 text-left" onClick={() => {
                  setSel(sel?.id === s.id ? null : s)
                  const sc: Record<string, string> = {}
                  for (const c of rubric) {
                    const hit = (s.rubric_scores || []).find((x) => x.id === c.id)
                    sc[c.id] = hit ? String(hit.score) : ''
                  }
                  setForm({ grade: s.grade != null ? String(s.grade) : '', feedback: s.feedback || '', scores: sc })
                }} data-testid="submission-row">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center font-bold text-xs uppercase shrink-0">{(s.user_name || 'A').charAt(0)}</div>
                  <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{s.user_name}</p><p className="text-xs text-muted-foreground">{fmtDateTime(s.updated_at || s.created_at)}</p></div>
                  {s.status === 'graded' ? <Badge className="bg-emerald-600 text-[10px] rounded-full">{t('asg.graded')} · {Number(s.grade)}%</Badge> : <Badge variant="secondary" className="text-[10px] rounded-full">{t('asg.pendingReview')}</Badge>}
                </button>
                {sel?.id === s.id && (
                  <div className="px-3 pb-3 space-y-3 border-t pt-3">
                    {s.body && <RichContent html={s.body} className="text-sm bg-secondary/40 rounded-lg p-3" />}
                    {s.file_base64 && (
                      <a href={s.file_base64} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline">
                        <FileText className="w-3.5 h-3.5" /> {t('asg.openAttachment')}
                      </a>
                    )}
                    {rubric.length > 0 && totalMax > 0 ? (
                      <div className="space-y-2 border rounded-2xl p-3 bg-secondary/30" data-testid="rubric-grading">
                        <p className="text-sm font-medium">{t('asg.rubricScored')}</p>
                        {rubric.map((c) => (
                          <div key={c.id} className="flex items-center gap-2">
                            <span className="text-sm flex-1 min-w-0 truncate">{c.label}</span>
                            <span className="text-xs text-muted-foreground" dir="ltr">/ {c.max}</span>
                            <Input type="number" min={0} max={c.max} dir="ltr" value={form.scores[c.id] ?? ''}
                              onChange={(e) => setForm({ ...form, scores: { ...form.scores, [c.id]: e.target.value } })}
                              className="w-20" aria-label={c.label} data-testid={`rubric-score-${c.id}`} />
                          </div>
                        ))}
                        <p className="text-xs text-muted-foreground" dir="ltr">
                          {t('asg.rubricSum').replace('{s}', String(sumScores)).replace('{m}', String(totalMax))}
                          {' · '}
                          <span className="font-bold text-foreground">{t('asg.grade')}: {computedGrade}%</span>
                        </p>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-[7rem_1fr] gap-3">
                        <div><Label>{t('asg.grade')} (0-100)</Label>
                          <Input type="number" min={0} max={100} value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} className="mt-1.5" data-testid="grade-input" /></div>
                      </div>
                    )}
                    <div><Label>{t('asg.feedback')}</Label>
                      <Textarea value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} className="mt-1.5" rows={3} data-testid="feedback-input" /></div>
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

// v2.145 (BB): itens AGRUPADOS por categoria — Principal, Docência, Alunos,
// Financeiro, Comunidade, Conta
// v2.158 (DB): INSTRUCTOR_NAV mudou para src/components/views/nav-config.tsx — o app-root
// importa-a daí para NÃO puxar este módulo para o bundle inicial.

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
  // v2.69 — X-3: cartão de dica da documentação no 1.º acesso (dispensável)
  const [docsTip, setDocsTip] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => {
      try { if (!localStorage.getItem('docs_tip_instructor')) setDocsTip(true) } catch { /* sem storage */ }
    }, 0)
    return () => clearTimeout(id)
  }, [])
  const hideDocsTip = (forever: boolean) => {
    setDocsTip(false)
    try { if (forever) localStorage.setItem('docs_tip_instructor', '1') } catch { /* sem storage */ }
  }
  const openDocsTip = () => {
    // âncora para o tutorial "criar o seu primeiro curso" (secção 5 do guia do formador)
    try { sessionStorage.setItem('docs_anchor', 'docs-sec-instructor-5') } catch { /* sem storage */ }
    navigate('docs', { tab: 'instructor' })
  }

  useEffect(() => {
    api.view<typeof data>('instructor_dashboard').then((r) => setData(r.data)).catch(() => setData(null))
  }, [])

  if (!data) return <Loading />
  const maxBar = Math.max(1, ...(data.students_by_course || []).map((c) => c.students))

  return (
    <div className="max-w-6xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-dashboard">
      <Reveal3D preset="rise">
        <PageHead
          eyebrow={t('n.instructorArea')}
          title={t('in.dash')}
          actions={
            <Button className="rounded-full" onClick={() => navigate('instructor/course-editor', { id: 'new' })}>
              <Plus className="w-4 h-4 mr-1.5" /> {t('in.newCourse')}
            </Button>
          }
        />
      </Reveal3D>
      {/* v2.69 — X-3: dica contextual — novo formador vê o tutorial do 1.º curso */}
      {docsTip && data.total_courses === 0 && (
        <div className="carsai-surface rounded-2xl p-4 flex flex-wrap items-center gap-3" data-testid="instructor-docs-tip">
          <span className="seal-outline w-9 h-9 shrink-0">
            <Presentation className="w-4.5 h-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{t('ins.docsTipT')}</p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{t('ins.docsTipB')}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" variant="ghost" className="rounded-full" onClick={() => hideDocsTip(true)} data-testid="instructor-docs-tip-hide">{t('ins.docsTipHide')}</Button>
            <Button size="sm" className="rounded-full" onClick={openDocsTip} data-testid="instructor-docs-tip-go">{t('ins.docsTipGo')}</Button>
          </div>
        </div>
      )}
      {/* v2.18: anúncio do painel do formador (quando existir) */}
      <AdSlot placement="instructor_dashboard" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashStat icon={BookOpen} label={t('ad.totalCourses')} value={data.total_courses} />
        <DashStat icon={Users} label={t('in.totalStudents')} value={data.total_students} tone="violet" />
        <DashStat icon={Wallet} label={t('in.totalEarnings')} value={fmtMoney(data.total_earnings)} tone="green" />
        <DashStat icon={Star} label={t('in.avgRating')} value={data.avg_rating || '—'} tone="amber" />
      </div>

      {/* v2.144 (AY): carteirinha digital do membro */}
      <MemberCardTeaser testid="instructor-my-card" />

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="carsai-surface p-6">
          <p className="eyebrow mb-4">{t('co.popular')}</p>
          <div className="space-y-3">
            {(data.students_by_course || []).map((c, i) => (
              <div key={i}>
                <div className="flex justify-between gap-3 text-sm mb-1 min-w-0"><span className="truncate min-w-0 flex-1 font-medium">{c.title}</span><span className="tnum font-semibold shrink-0">{c.students}</span></div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(c.students / maxBar) * 100}%` }} />
                </div>
              </div>
            ))}
            {(data.students_by_course || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </section>

        <section className="carsai-surface p-6">
          <p className="eyebrow mb-4">{t('in.recentEnroll')}</p>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {(data.recent || []).map((e, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase shrink-0">{(e.student_name || 'A').charAt(0)}</span>
                <div className="flex-1 min-w-0"><p className="font-medium truncate">{e.student_name}</p><p className="text-xs text-muted-foreground truncate">{e.course_title}</p></div>
                <span className="text-xs text-muted-foreground tnum">{fmtDate(e.created_at)}</span>
              </div>
            ))}
            {(data.recent || []).length === 0 && <p className="text-sm text-muted-foreground">{t('c.noData')}</p>}
          </div>
        </section>
      </div>
    </div>
  )
}

// ─── v2.60 (O-1): passos do diálogo de duplicação (ordem real de execução) ──
const DUP_STEPS = ['co.dupStepCourse', 'co.dupStepModules', 'co.dupStepLessons', 'co.dupStepQuizzes']
// ─── Lista de cursos ─────────────────────────────────────────
export function InstructorCourses() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [dupBusy, setDupBusy] = useState('')
  // v2.60 (O-1): diálogo de progresso da duplicação — passos reais + contagens.
  // Progresso honesto: barra determinada quando o total é conhecido, indeterminada
  // (pulse) enquanto não; no fim, resumo com o nº de aulas copiadas.
  // v2.61 (Lote P-4): counts.enroll = matrículas copiadas (opt-in no checkbox)
  const [dupDlg, setDupDlg] = useState<null | { title: string; step: number; done: number; total: number; counts: { lessons: number; quizzes: number; modules: number; enroll?: number } | null }>(null)
  const [dupCopyEnroll, setDupCopyEnroll] = useState(false)
  // v2.90 (Lote AI-2): importação de PROGRAMA com IA — PDF/DOCX/TXT/MD ou texto
  // colado → a IA estrutura módulos/aulas no rascunho do curso novo
  const [impDlg, setImpDlg] = useState<null | { phase: 'pick' | 'working'; fileName: string; fileB64: string; mime: string; paste: string; error: string }>(null)
  const impBusy = impDlg?.phase === 'working'
  const dupDoneStep = dupDlg?.step === DUP_STEPS.length
  useEffect(() => {
    if (!dupDoneStep) return
    const id = setTimeout(() => setDupDlg(null), 2600)
    return () => clearTimeout(id)
  }, [dupDoneStep])

  const load = useCallback(() => {
    api.view<ICourse[]>('instructor_courses').then((r) => setCourses(r.data)).catch(() => setCourses([]))
  }, [])
  useEffect(() => { load() }, [load])

  const del = async (c: ICourse) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try {
      await api.data({ op: 'delete', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }] })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.57 — Z-1: duplicar curso num clique — reutiliza a mecânica do backup JSON
  // (Y-4) SEM passar por ficheiro: copia meta, aulas (módulos, legendas, prévia,
  // PDFs embutidos), quizzes com perguntas e trabalhos com prazo/rubrica para um
  // curso novo EM RASCUNHO (revisto antes de publicar). Respeita a prévia única.
  const duplicate = async (c: ICourse) => {
    if (!profile || dupBusy) return
    setDupBusy(c.id)
    try {
      const [full, ls, qs, asgs] = await Promise.all([
        api.data<Course>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'id', val: c.id }], single: true }),
        api.data<Lesson>({ op: 'select', table: 'lessons', filters: [{ op: 'eq', col: 'course_id', val: c.id }], limit: 500 }),
        api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: c.id }], limit: 200 }),
        api.data<Assignment>({ op: 'select', table: 'assignments', filters: [{ op: 'eq', col: 'course_id', val: c.id }], limit: 500 }),
      ])
      const src = (full.data as unknown as Course | null) || (c as unknown as Course)
      const lessonsSrc = ((ls.data as unknown as (Lesson & { subtitles?: SubtitleRow[] | null })[]) || [])
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      if (!lessonsSrc.length) throw new Error(t('in.dupEmpty'))
      const quizzesSrc = (qs.data as unknown as Quiz[]) || []
      const questionsSrc = quizzesSrc.length
        ? (((await api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'in', col: 'quiz_id', val: quizzesSrc.map((q) => q.id) }], limit: 1000 })).data as unknown as QuizQuestion[]) || [])
        : []
      const asgSrc = (asgs.data as unknown as Assignment[]) || []
      // 1) curso novo em rascunho — título com sufixo localizado, slug fresco
      const title = `${src.title || c.title} (${t('in.copyTag')})`.slice(0, 200)
      const nr = await api.data<Course>({ op: 'insert', table: 'courses', payload: {
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6),
        short_description: src.short_description || '', description: src.description || '',
        category_id: src.category_id || null, price: Number(src.price) || 0,
        discount_price: src.discount_price ? Number(src.discount_price) : null,
        currency: src.currency || 'MZN', level: src.level || 'beginner',
        language: src.language || null, duration: src.duration ? Number(src.duration) : null,
        is_free: !!src.is_free, is_featured: false, thumbnail_base64: src.thumbnail_base64 || null,
        show_grades_on_verify: !!src.show_grades_on_verify,
        status: 'draft', instructor_id: profile.id,
        // v2.169 (EM): o clone mantém o TIPO (padrão/ao vivo) da origem
        course_type: courseTypeOf(src),
      } })
      const courseNew = (nr.data as unknown as Course)?.id
      if (!courseNew) throw new Error(t('c.error'))
      // 2) módulos — lista distinta pela ordem das aulas (passo rápido, contagem real)
      const modulesList: string[] = []
      for (const l of lessonsSrc) { const m = (l.module_name || '').trim(); if (m && !modulesList.includes(m)) modulesList.push(m) }
      setDupDlg((d) => (d ? { ...d, step: 1, counts: { lessons: lessonsSrc.length, quizzes: quizzesSrc.length, modules: modulesList.length } } : d))
      // 3) aulas por ordem — persistLesson trata módulos, legendas, prévia única e
      // trabalhos. O quiz_id fica para o passo 4 (os quizzes ainda não existem no
      // curso novo — a ligação é feita no fim pelo mapa título → novo id).
      const newLessonBySrc = new Map<string, string>()
      setDupDlg((d) => (d ? { ...d, step: 2, done: 0, total: lessonsSrc.length } : d))
      for (const [i, l] of lessonsSrc.entries()) {
        const asg = asgSrc.find((a) => a.lesson_id === l.id)
        const newLid = await persistLesson(courseNew, {
          ...l,
          id: undefined,
          quiz_id: null,
          sort_order: i + 1,
          scheduled_input: undefined,
          due_input: asg?.due_date || undefined,
          rubric: asg?.rubric || null,
        } as LessonDlg, Array.isArray(l.subtitles) ? l.subtitles : [], i + 1, courseTypeOf(src))
        if (newLid && l.id) newLessonBySrc.set(l.id, newLid)
        setDupDlg((d) => (d ? { ...d, done: i + 1 } : d))
      }
      // 4) quizzes + perguntas + ligação às aulas copiadas
      const quizIdByTitle = new Map<string, string>()
      setDupDlg((d) => (d ? { ...d, step: 3, done: 0, total: quizzesSrc.length } : d))
      for (const [i, q] of quizzesSrc.entries()) {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: { course_id: courseNew, title: q.title, passing_score: q.passing_score || 70, time_limit: q.time_limit ?? null } })
        const qid = (r.data as unknown as Quiz)?.id
        if (qid) {
          quizIdByTitle.set(q.title, qid)
          for (const [j, x] of questionsSrc.filter((x) => x.quiz_id === q.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).entries()) {
            await api.data({ op: 'insert', table: 'quiz_questions', payload: { quiz_id: qid, question_type: x.question_type, question_text: x.question_text, options: x.options || null, correct_answer: x.correct_answer || '', points: x.points || 10, sort_order: j + 1 } })
          }
        }
        setDupDlg((d) => (d ? { ...d, done: i + 1 } : d))
      }
      for (const l of lessonsSrc) {
        if (!l.quiz_id || !newLessonBySrc.has(l.id)) continue
        const qid = quizIdByTitle.get((quizzesSrc.find((q) => q.id === l.quiz_id) || { title: '' }).title)
        if (qid) await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: newLessonBySrc.get(l.id) as string }], payload: { quiz_id: qid } })
      }
      // 5) v2.61 (Lote P-4): copiar matrículas (opt-in) — mesmos alunos no clone,
      // progresso a zero; o servidor valida dono de ambos e ignora existentes
      let enrollCount: number | null = null
      if (dupCopyEnroll) {
        const er = await api.data<{ count: number; total: number }>({ op: 'copy_enrollments' as unknown as 'select', table: 'enrollments', payload: { from_course: c.id, to_course: courseNew } })
        const ed = (er.data as unknown as { count: number; total: number }) || { count: 0, total: 0 }
        enrollCount = ed.count
        setDupDlg((d) => (d ? { ...d, counts: { ...(d.counts || { lessons: lessonsSrc.length, quizzes: quizzesSrc.length, modules: modulesList.length }), enroll: ed.count } } : d))
      }
      setDupDlg((d) => (d ? { ...d, step: DUP_STEPS.length } : d))
      toast.success(enrollCount !== null ? `${t('in.dupOk')} — ${t('co.enrollCopied').replace('{n}', String(enrollCount))}` : t('in.dupOk'))
      load()
    } catch (e) { setDupDlg(null); toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setDupBusy('') }
  }

  if (!courses) return <Loading />

  // v2.90: fluxo completo — 1) curso rascunho (título provisório) → 2) IA gera
  // módulos/aulas no servidor → 3) abre o editor do curso criado. Se a IA falhar
  // SEM ter escrito aulas, o rascunho vazio é apagado (sem lixo).
  const runImport = async () => {
    if (!profile || !impDlg) return
    const hasFile = Boolean(impDlg.fileB64)
    const paste = impDlg.paste.trim()
    if (!hasFile && paste.length < 80) {
      setImpDlg({ ...impDlg, error: t('in.aiImportShort') })
      return
    }
    setImpDlg({ ...impDlg, phase: 'working', error: '' })
    let courseNew = ''
    try {
      const title = t('in.aiImportDraftTitle').slice(0, 200)
      const nr = await api.data<Course>({ op: 'insert', table: 'courses', payload: {
        title,
        slug: 'import-' + Math.random().toString(36).slice(2, 8),
        short_description: '', description: '', category_id: null,
        price: 0, discount_price: null, currency: 'MZN', level: 'beginner',
        language: null, duration: null, is_free: true, is_featured: false,
        thumbnail_base64: null, show_grades_on_verify: false,
        status: 'draft', instructor_id: profile.id,
      } })
      courseNew = (nr.data as unknown as Course)?.id || ''
      if (!courseNew) throw new Error(t('c.error'))
      const r = await fetch('/api/syllabus-import', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: courseNew,
          filename: impDlg.fileName, mime: impDlg.mime,
          data_b64: impDlg.fileB64, text: paste,
        }),
      })
      const j = await r.json() as { ok?: boolean; error?: string; created?: number; modules?: number }
      if (!r.ok || j.error || !j.ok) throw new Error(j.error || t('c.error'))
      toast.success(t('in.aiImportDone').replace('{m}', String(j.modules ?? 0)).replace('{l}', String(j.created ?? 0)))
      setImpDlg(null)
      load()
      navigate('instructor/course-editor', { id: courseNew })
    } catch (e) {
      // rascunho vazio (IA falhou / texto rejeitado) → limpa, para não acumular lixo
      if (courseNew) { api.data({ op: 'delete', table: 'courses', filters: [{ op: 'eq', col: 'id', val: courseNew }] }).catch(() => {}) }
      setImpDlg((d) => (d ? { ...d, phase: 'pick', error: e instanceof Error ? e.message : t('c.error') } : null))
      toast.error(e instanceof Error ? e.message : t('c.error'))
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-courses">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('in.myCourses')}
        actions={
          <>
            <Button variant="outline" className="rounded-full" onClick={() => setImpDlg({ phase: 'pick', fileName: '', fileB64: '', mime: '', paste: '', error: '' })} data-testid="ai-import-open">
              <Sparkles className="w-4 h-4 mr-1.5" /> {t('in.aiImport')}
            </Button>
            <Button className="rounded-full" onClick={() => navigate('instructor/course-editor', { id: 'new' })}>
              <Plus className="w-4 h-4 mr-1.5" /> {t('in.newCourse')}
            </Button>
          </>
        }
      />
      {courses.length === 0 ? (
        <SealEmpty icon={BookOpen} title={t('in.noCourses')}
          action={<Button className="rounded-full" onClick={() => navigate('instructor/course-editor', { id: 'new' })}>{t('in.newCourse')}</Button>} />
      ) : (
        <div className="space-y-3">
          {/* v3.0.0 fusão: superfície editorial — hover levanta o cartão e acende o selo */}
          {courses.map((c) => (
            <Card key={c.id} className="py-0 carsai-surface carsai-card-lift"><CardContent className="p-4 flex flex-wrap items-center gap-4">
              <div className="w-16 h-20 arch-frame overflow-hidden shrink-0 bg-secondary">
                <B64Image src={c.thumbnail_base64} alt={c.title} seed={c.id} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-48">
                <p className="font-semibold flex items-center gap-2 flex-wrap">
                  {c.title}
                  {/* v2.169 (EM): o tipo fica visível na lista do formador */}
                  {courseTypeOf(c) === 'live' && <Badge className="bg-violet-600 text-white text-[10px] gap-1 rounded-full"><Radio className="w-3 h-3" />{t('cty.liveBadge')}</Badge>}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{c.category_name} · <span className="tnum">{c.total_lessons || 0}</span> {t('co.lessonsCount')} · <span className="tnum">{c.total_students || 0}</span> {t('co.students')} · <Star className="inline h-3.5 w-3.5 text-[color:var(--gold)]" aria-hidden /> {c.rating || '—'}</p>
              </div>
              <Badge variant={c.status === 'published' ? 'default' : c.status === 'pending' ? 'secondary' : c.status === 'rejected' ? 'destructive' : 'outline'}
                className={`rounded-full ${c.status === 'published' ? 'bg-emerald-600' : ''}`}>
                {t(`s.${c.status}`)}
              </Badge>
              <span className="font-bold text-primary tnum">{c.is_free ? t('co.free') : fmtMoney(c.discount_price || c.price, c.currency)}</span>
              <div className="flex gap-1.5">
                <Button size="icon" variant="ghost" onClick={() => navigate(`course/${c.slug || c.id}`)} aria-label={t('c.view')}><Eye className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => navigate('instructor/course-editor', { id: c.id })} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                <Button size="icon" variant="ghost" disabled={dupBusy === c.id} onClick={() => void duplicate(c)} aria-label={t('in.duplicate')} data-testid="in-duplicate">
                  {dupBusy === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Copy className="w-4 h-4" />}
                </Button>
                <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(c)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent></Card>
          ))}
        </div>
      )}
      {/* v2.60 (O-1): progresso da duplicação — passos animados + resumo final */}
      <Dialog open={!!dupDlg} onOpenChange={(o) => { if (!o && dupDoneStep) setDupDlg(null) }}>
        <DialogContent className="max-w-md rounded-2xl" data-testid="in-dup-dialog">
          <DialogHeader><DialogTitle>{t('co.dupTitle')}</DialogTitle></DialogHeader>
          {dupDlg && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground truncate">{dupDlg.title}</p>
              <ol className="space-y-2">
                {DUP_STEPS.map((k, i) => {
                  const st = dupDlg.step > i ? 'done' : dupDlg.step === i ? 'active' : 'pending'
                  const note = st === 'done' && dupDlg.counts ? (i === 1 ? dupDlg.counts.modules : i === 2 ? dupDlg.counts.lessons : i === 3 ? dupDlg.counts.quizzes : 0) : 0
                  return (
                    <li key={k} className="flex items-center gap-2 text-sm" data-testid={`in-dup-step-${i}`}>
                      {st === 'done' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        : st === 'active' ? <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                        : <span className="w-4 h-4 rounded-full border border-muted-foreground/30 shrink-0" />}
                      <span className={st === 'pending' ? 'text-muted-foreground' : ''}>{t(k)}</span>
                      {note > 0 && <Badge variant="outline" className="ml-auto text-[10px] rounded-full tnum">{note}</Badge>}
                    </li>
                  )
                })}
              </ol>
              {dupDoneStep ? (
                <p className="text-sm font-medium text-emerald-600" data-testid="in-dup-done">
                  {t('co.dupDone')} · {dupDlg.counts?.lessons ?? 0} {t('co.lessonsCount')}
                  {typeof dupDlg.counts?.enroll === 'number' && ` · ${dupDlg.counts.enroll} ${t('co.enrollShort')}`}
                </p>
              ) : dupDlg.total > 0 ? (
                <Progress value={Math.round((dupDlg.done / dupDlg.total) * 100)} data-testid="in-dup-progress" />
              ) : (
                <Progress value={0} className="animate-pulse" data-testid="in-dup-progress" />
              )}
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none" data-testid="in-dup-enroll">
                <input type="checkbox" checked={dupCopyEnroll} onChange={(e) => setDupCopyEnroll(e.target.checked)} className="accent-orange-600" />
                {t('co.copyEnrollments')}
              </label>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* v2.90 (Lote AI-2): importar programa com IA — ficheiro ou texto colado */}
      <Dialog open={!!impDlg} onOpenChange={(o) => { if (!o && !impBusy) setImpDlg(null) }}>
        <DialogContent className="max-w-lg rounded-2xl" data-testid="in-ai-import">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base"><Sparkles className="w-4 h-4 text-primary" /> {t('in.aiImport')}</DialogTitle>
          </DialogHeader>
          {impDlg && (
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">{t('in.aiImportSub')}</p>
              {impDlg.phase === 'pick' ? (
                <>
                  <label className="block rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer hover:border-primary/50 transition-colors bg-secondary/30" data-testid="in-ai-import-file">
                    <input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,text/plain" className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0]
                        if (!f || !impDlg) return
                        try {
                          const b64 = await rawFileToBase64(f)
                          setImpDlg({ ...impDlg, fileName: f.name, mime: f.type || '', fileB64: b64, error: '' })
                        } catch { setImpDlg({ ...impDlg, error: t('c.error') }) }
                      }} />
                    <Upload className="w-5 h-5 mx-auto text-muted-foreground" />
                    <p className="text-sm mt-1.5 font-medium">{impDlg.fileName || t('in.aiImportFile')}</p>
                    <p className="text-[11px] text-muted-foreground">PDF · DOCX · TXT · MD (máx. 8 MB)</p>
                  </label>
                  <Textarea value={impDlg.paste} onChange={(e) => setImpDlg({ ...impDlg, paste: e.target.value, error: '' })}
                    placeholder={t('in.aiImportPaste')} className="min-h-[110px] text-sm" data-testid="in-ai-import-paste" />
                  {impDlg.error && <p className="text-xs text-rose-600" data-testid="in-ai-import-error">{impDlg.error}</p>}
                  <Button className="w-full" disabled={impBusy || (!impDlg.fileB64 && impDlg.paste.trim().length < 80)}
                    onClick={() => void runImport()} data-testid="in-ai-import-run">
                    <Sparkles className="w-4 h-4 mr-1.5" /> {t('in.aiImportRun')}
                  </Button>
                </>
              ) : (
                <div className="py-6 text-center space-y-2" data-testid="in-ai-import-working">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                  <p className="text-sm text-muted-foreground">{t('in.aiImportWorking')}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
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
    // v2.169 (EM): o tipo FIXA-SE quando o curso ganha aulas (ver typeLocked)
    course_type: 'standard',
  })
  const [cats, setCats] = useState<Category[]>([])
  const [lessons, setLessons] = useState<(Lesson & { quiz_title?: string | null })[]>([])
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [thumb, setThumb] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [savedId, setSavedId] = useState<string | null>(isNew ? null : courseId)
  const [lessonDialog, setLessonDialog] = useState<LessonDlg | null>(null)
  // v2.18: legendas VTT da lição — [{lang,label,src}]
  const [subsList, setSubsList] = useState<{ lang: string; label: string; src: string }[]>([])
  const [quizDialog, setQuizDialog] = useState<null | { id?: string; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[]; kind?: QuizKind; lesson_id?: string | null; after_lesson_id?: string | null }>(null)
  // v2.21: entregas de trabalhos por aula (contadores) + dialog de correcção
  const [asgRows, setAsgRows] = useState<{ id: string; lesson_id: string | null; due_date: string | null; opens_at: string | null; submissions_count: number; pending_count: number }[]>([])
  const [gradeDlg, setGradeDlg] = useState<null | { assignment: Assignment; submissions: AssignmentSubmission[] }>(null)
  // v2.13: geração de descrições por IA
  const [aiGen, setAiGen] = useState<null | { kind: 'short' | 'full'; topic: string }>(null)
  const [aiBusy, setAiBusy] = useState(false)
  // v2.59 (N-3): arrastar aula para dentro/fora de um módulo
  const [dragLesson, setDragLesson] = useState<string | null>(null)
  const moveLessonModule = async (lessonId: string | null, mod: string | null) => {
    if (!lessonId || !savedId) return
    setDragLesson(null)
    try {
      await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: lessonId }, { op: 'eq', col: 'course_id', val: savedId }], payload: { module_name: mod } })
      setLessons((ls) => ls.map((x) => (x.id === lessonId ? { ...x, module_name: mod } : x)))
      toast.success(t('in.moduleMoved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  // v2.60 (O-2): reordenar MÓDULOS inteiros — largar o cabeçalho A sobre o B;
  // todas as aulas vão em conjunto (ordem relativa preservada; aulas sem módulo
  // ficam sempre no fim). O servidor recalcula sort_order em sequência.
  const [dragMod, setDragMod] = useState<string | null>(null)
  const reorderModules = async (src: string, dst: string) => {
    setDragMod(null)
    if (!savedId || src === dst) return
    const mods: string[] = []
    for (const l of lessons) { const m = (l.module_name || '').trim(); if (m && !mods.includes(m)) mods.push(m) }
    const from = mods.indexOf(src)
    const to = mods.indexOf(dst)
    if (from < 0 || to < 0) return
    mods.splice(from, 1)
    mods.splice(to, 0, src)
    const idxOf = new Map(mods.map((m, i) => [m, i]))
    const rankOf = (m: string | null | undefined) => { const k = (m || '').trim(); return k && idxOf.has(k) ? (idxOf.get(k) as number) : Number.MAX_SAFE_INTEGER }
    setLessons((ls) => [...ls].sort((a, b) => rankOf(a.module_name) - rankOf(b.module_name)))
    try {
      await api.data({ op: 'reorder_modules' as unknown as 'update', table: 'lessons', payload: { course_id: savedId, modules: mods } })
      toast.success(t('in.moduleMoved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { loadLessons() }
  }

  useEffect(() => {
    api.data<Category[]>({ op: 'select', table: 'categories' }).then((r) => setCats(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isNew && courseId) {
      api.data<Course>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'id', val: courseId }], single: true })
        .then((r) => { const c = r.data as unknown as Course; if (c) { setMeta(c); setThumb(c.thumbnail_base64 || null); setSavedId(c.id) } })
        .catch(() => {})
      api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: courseId }] })
        .then((r) => setQuizzes((r.data as unknown as Quiz[]) || [])).catch(() => {})
    }
  }, [courseId])
  // v2.61: loadLessons passa a correr no efeito logo após a sua declaração
  // (eslint: cannot access variable before it is declared)

  const loadLessons = () => {
    if (!courseId || courseId === 'new') return
    api.view<(Lesson & { quiz_title?: string | null })[]>('course_lessons_admin', { course_id: courseId }).then((r) => setLessons(r.data)).catch(() => setLessons([]))
  }
  useEffect(() => { if (!isNew && courseId) loadLessons() }, [courseId])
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

  // v2.54 — W-2: importação de sílabas SEM IA — cola o plano do curso (uma
  // aula por linha); a limpeza local tira numeração/marcadores e o esboço é
  // revisto antes de criar as aulas por ordem.
  // v2.56 — Y-1 (fecha o X-4): cabeçalhos de módulo ("Módulo 1", "Unit 2",
  // "Capítulo 3: Bancos de dados"…) passam a AGRUPAR as aulas seguintes em
  // vez de serem ignorados. Cabeçalho com título próprio ("Módulo 3: X")
  // dá o nome ao módulo; cabeçalho só numerado usa a própria linha.
  const [syllOpen, setSyllOpen] = useState(false)
  const [syllText, setSyllText] = useState('')
  const [syllBusy, setSyllBusy] = useState(false)
  const syllLines = syllText.split(/\r?\n/).map((l) => l.replace(/^\s*(?:\d+(?:\.\d+)*[.)]\s*|[-–•*]\s+)/, '').trim())
  const MODULE_LINE_RE = /^\s*(?:m[oó]dulos?|modules?|unidad[ea]s?|units?|temas?|cap[ií]tulos?|chapters?|se[cç][aã]o|se[cç][õo]es|sections?|parts?|partes?)\s*(?:n?[oº]\.?\s*)?[:.\-–—]?\s*[\dIVXLCDM]+\s*(?:[:.\-–—]\s*(.+))?$/i
  // esboço: pares {title, module} — module vem do último cabeçalho visto
  const syllPlan: { title: string; module: string | null }[] = []
  {
    let cur: string | null = null
    for (const l of syllLines) {
      if (!l || l.length <= 1) continue
      const m = MODULE_LINE_RE.exec(l)
      if (m) { cur = (m[1] && m[1].trim() ? m[1].trim() : l.replace(/[:.\-–—]+\s*$/, '')).slice(0, 120); continue }
      syllPlan.push({ title: l, module: cur })
    }
  }
  const syllModules = new Set(syllPlan.map((p) => p.module).filter(Boolean)).size
  const createFromSyllabus = async () => {
    if (!savedId || !syllPlan.length || syllBusy) return
    setSyllBusy(true)
    try {
      for (let i = 0; i < syllPlan.length; i++) {
        await persistLesson(savedId, { lesson_type: 'text', title: syllPlan[i].title, module_name: syllPlan[i].module, sort_order: lessons.length + i + 1, is_free: false }, [], lessons.length + i + 1)
      }
      toast.success(syllModules > 0
        ? t('in.syllabusGrouped').replace('{n}', String(syllPlan.length)).replace('{m}', String(syllModules))
        : t('in.syllabusOk').replace('{n}', String(syllPlan.length)))
      setSyllOpen(false)
      setSyllText('')
      loadLessons()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setSyllBusy(false) }
  }

  const saveMeta = async (silent = false) => {
    if (!profile) return
    if (!meta.title) { toast.error(t('in.courseTitle') + '?'); return }
    setBusy(true)
    try {
      const payload = {
        title: meta.title,
        // v2.77: slug EDITÁVEL — usa o campo do formulário; vazio = gerado do título (+ sufixo nos novos);
        // o servidor normaliza e garante unicidade (sufixo -2, -3) excluindo o próprio id
        slug: meta.slug || (meta.title as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6),
        short_description: meta.short_description || '',
        description: meta.description || '',
        category_id: meta.category_id || null,
        price: Number(meta.price) || 0,
        discount_price: meta.discount_price ? Number(meta.discount_price) : null,
        currency: meta.currency || 'MZN',
        level: meta.level || 'beginner',
        duration: meta.duration ? Number(meta.duration) : null,
        is_free: !!meta.is_free,
        is_featured: !!meta.is_featured,
        show_grades_on_verify: !!meta.show_grades_on_verify,
        // v2.116.3: motivo do certificado ESCOLHIDO ('' = automático)
        certificate_motif: meta.certificate_motif || '',
        // v2.140 (AO): drip content — dias entre aulas (0 = desligado)
        drip_days: Math.max(0, Math.min(365, Number(meta.drip_days) || 0)),
        // v2.169 (EM): tipo de curso — padrão (aulas fixas) | live (só agendadas)
        course_type: courseTypeOf(meta),
        thumbnail_base64: thumb,
        status: meta.status || 'draft',
        instructor_id: profile.id,
      }
      let rowId = savedId
      if (rowId) {
        await api.data({ op: 'update', table: 'courses', filters: [{ op: 'eq', col: 'id', val: rowId }], payload })
      } else {
        const r = await api.data<Course>({ op: 'insert', table: 'courses', payload })
        rowId = (r.data as unknown as Course)?.id || null
        setSavedId(rowId)
      }
      // v2.77: sincroniza o slug FINAL (o servidor pode ter sufixado -2/-3 se colidisse) —
      // sem isto, a gravação seguinte partiria de um slug desactualizado
      if (rowId) {
        api.data<Course>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'id', val: rowId }], single: true })
          .then((r) => { const c = r.data as unknown as Course; if (c?.slug) setMeta((m) => (m.slug === c.slug ? m : { ...m, slug: c.slug })) })
          .catch(() => {})
      }
      // v2.133: curso publicado → edição mantém-no publicado e avisa admins + estudantes
      if (!silent) toast.success(meta.status === 'pending' ? t('in.submitted') : meta.status === 'published' ? t('in.courseUpdated') : t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // v2.28: gravação movida para persistLesson (partilhada com as páginas Aulas/Ao vivo)
  const saveLesson = async () => {
    if (!lessonDialog || !lessonDialog.title || !savedId) return
    // v2.169 (EM): sessão ao vivo SEM data é recusada — o agendamento é a essência
    if (courseTypeOf(meta) === 'live' && !dtFromInput(lessonDialog.scheduled_input, lessonDialog.scheduled_at)) {
      toast.error(t('cty.needDate')); return
    }
    try {
      await persistLesson(savedId, lessonDialog, subsList, lessons.length, courseTypeOf(meta))
      toast.success(t('c.saved'))
      setLessonDialog(null)
      loadLessons()
      loadAsg()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const delLesson = async (id: string) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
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
      const qPayload = { course_id: savedId, title: quizDialog.title, passing_score: Number(quizDialog.passing_score) || 70, time_limit: quizDialog.time_limit ? Number(quizDialog.time_limit) : null, kind: quizDialog.kind || 'exercise' }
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

  // v2.56 — Y-4: backup do curso em JSON — descarrega aulas (com módulos,
  // legendas e conteúdo) + quizzes com perguntas + trabalhos com rubricas
  // num único ficheiro. PDFs embutidos ficam de fora (peso); o resto é
  // importável noutro curso — duplicar cursos e partilhar entre formadores.
  const exportBackup = async () => {
    if (!savedId || !meta.title) return
    setBusy(true)
    try {
      const [qs, asgs] = await Promise.all([
        api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'in', col: 'quiz_id', val: quizzes.map((q) => q.id) }], limit: 1000 }),
        api.data<Assignment>({ op: 'select', table: 'assignments', filters: [{ op: 'eq', col: 'course_id', val: savedId }], limit: 500 }),
      ])
      const questions = (qs.data as unknown as (QuizQuestion & { sort_order?: number })[]) || []
      const assignments = (asgs.data as unknown as Assignment[]) || []
      const lessonTitleOf = (id?: string | null) => lessons.find((l) => l.id === id)?.title || ''
      const payload = {
        carsai_backup: 1,
        version: '2.59.0',
        exported_at: new Date().toISOString(),
        course: { title: meta.title, level: meta.level || null, duration: meta.duration || null },
        lessons: lessons.map((l) => ({
          title: l.title, description: l.description || '', lesson_type: l.lesson_type,
          content: l.content || '', video_url: l.video_url || '', duration: l.duration || 15,
          is_free: !!l.is_free, is_preview: !!l.is_preview, sort_order: l.sort_order,
          module_name: l.module_name || null, subtitles: l.subtitles || null,
          scheduled_at: l.scheduled_at || null, live_url: l.live_url || null,
          quiz_title: l.quiz_id ? (quizzes.find((q) => q.id === l.quiz_id)?.title || null) : null,
        })),
        quizzes: quizzes.map((q) => ({
          title: q.title, passing_score: q.passing_score, time_limit: q.time_limit ?? null,
          // v2.117: o tipo do teste viaja no backup (exercício/periódico/final)
          kind: q.kind || 'exercise',
          questions: questions.filter((x) => x.quiz_id === q.id).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map((x) => ({
            question_type: x.question_type, question_text: x.question_text, options: x.options || null,
            correct_answer: x.correct_answer || '', points: x.points || 10,
          })),
        })),
        assignments: assignments.map((a) => ({
          lesson_title: lessonTitleOf(a.lesson_id), title: a.title, description: a.description || '',
          due_date: a.due_date || null, opens_at: a.opens_at || null, rubric: a.rubric || null,
        })),
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `carsai-curso-${String(meta.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('in.backupOk'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // v2.56 — Y-4: importar backup — recria quizzes → aulas (com módulos e
  // ligações aos quizzes) → trabalhos com prazo/rubrica, no curso ACTUAL.
  const importBackup = async (file: File) => {
    if (!savedId || syllBusy) return
    // v2.169 (EM): backups com aulas fixas não entram num curso «live» —
    // a importação cria aulas vídeo/texto/quiz, formato proibido aqui
    if (courseTypeOf(meta) === 'live') { toast.error(t('cty.importBlocked')); return }
    setSyllBusy(true)
    try {
      const j = JSON.parse(await file.text()) as {
        carsai_backup?: number
        lessons?: { title: string; description?: string; lesson_type?: string; content?: string; video_url?: string; duration?: number; is_free?: boolean; is_preview?: boolean; sort_order?: number; module_name?: string | null; subtitles?: { lang: string; label: string; src: string }[] | null; scheduled_at?: string | null; live_url?: string | null; quiz_title?: string | null }[]
        quizzes?: { title: string; passing_score?: number; time_limit?: number | null; kind?: string; questions?: { question_type: string; question_text: string; options: string[] | null; correct_answer: string; points: number }[] }[]
        assignments?: { lesson_title: string; title?: string; description?: string; due_date?: string | null; opens_at?: string | null; rubric?: RubricCriterion[] | null }[]
      }
      if (!j || j.carsai_backup !== 1 || !Array.isArray(j.lessons) || !j.lessons.length) throw new Error(t('in.importBad'))
      // 1) quizzes primeiro — mapear título → novo id (para ligar às aulas)
      const quizIdByTitle = new Map<string, string>()
      for (const q of (j.quizzes || [])) {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: { course_id: savedId, title: String(q.title || 'Quiz').slice(0, 200), passing_score: Number(q.passing_score) || 70, time_limit: q.time_limit ? Number(q.time_limit) : null, kind: (q as { kind?: string }).kind === 'periodic' || (q as { kind?: string }).kind === 'final' ? (q as { kind: string }).kind : 'exercise' } })
        const qid = (r.data as unknown as Quiz)?.id
        if (!qid) continue
        quizIdByTitle.set(String(q.title), qid)
        for (const [i, x] of (q.questions || []).entries()) {
          await api.data({ op: 'insert', table: 'quiz_questions', payload: { quiz_id: qid, question_type: x.question_type === 'short_answer' ? 'short_answer' : 'multiple_choice', question_text: x.question_text, options: x.question_type === 'short_answer' ? null : (x.options || []), correct_answer: x.correct_answer || '', points: Number(x.points) || 10, sort_order: i + 1 } })
        }
      }
      // 2) aulas por ordem (com módulos) — título → id para os trabalhos;
      //    trabalhos já nascem com prazo/rubrica (persistLesson sincroniza)
      const asgByTitle = new Map((j.assignments || []).map((a) => [String(a.lesson_title), a]))
      const n = lessons.length
      for (const [i, l] of j.lessons.entries()) {
        const asg = asgByTitle.get(String(l.title))
        await persistLesson(savedId, {
          lesson_type: (['video', 'text', 'pdf', 'quiz', 'assignment', 'live'].includes(String(l.lesson_type)) ? l.lesson_type : 'text') as Lesson['lesson_type'],
          title: String(l.title || `Aula ${i + 1}`).slice(0, 200),
          description: l.description || '', content: l.content || '', video_url: l.video_url || '',
          duration: Number(l.duration) || 15, is_free: !!l.is_free, is_preview: !!l.is_preview,
          sort_order: n + i + 1, module_name: l.module_name || null,
          subtitles: Array.isArray(l.subtitles) ? l.subtitles : [],
          scheduled_input: l.scheduled_at || undefined, due_input: asg?.due_date || undefined,
          opens_input: asg?.opens_at || undefined,
          rubric: asg?.rubric || null,
          quiz_id: l.quiz_title ? quizIdByTitle.get(String(l.quiz_title)) || null : null,
        }, Array.isArray(l.subtitles) ? l.subtitles : [], n + i + 1)
      }
      toast.success(t('in.importOk').replace('{n}', String(j.lessons.length)))
      loadLessons()
      api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: savedId }] })
        .then((r) => setQuizzes((r.data as unknown as Quiz[]) || []))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('in.importBad')) } finally { setSyllBusy(false) }
  }

  const lessonIcon = (l: Lesson) => l.lesson_type === 'video' ? <PlayCircle className="w-4 h-4" /> : l.lesson_type === 'pdf' ? <FileText className="w-4 h-4" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-4 h-4" /> : l.lesson_type === 'assignment' ? <ClipboardList className="w-4 h-4" /> : l.lesson_type === 'live' ? <Video className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />

  // v2.169 (EM): tipo efectivo do curso + trava — depois de existirem aulas, o
  // tipo FIXA-SE (cursos padrão e ao vivo têm formatos de aula incompatíveis)
  const ctype = courseTypeOf(meta)
  const typeLocked = !isNew && lessons.length > 0
  // agenda recorrente de sessões (só cursos «live»)
  const [agendaOpen, setAgendaOpen] = useState(false)
  const [agenda, setAgenda] = useState<{ start: string; time: string; duration: number; count: number; days: number[] } | null>(null)
  const generateAgenda = async () => {
    if (!savedId || !agenda) return
    if (!agenda.days.length) { toast.error(t('cty.agendaNeedDays')); return }
    setSyllBusy(true)
    try {
      const [y, m, d] = agenda.start.split('-').map(Number)
      const [hh, mm] = agenda.time.split(':').map(Number)
      const cur = new Date(y || 2026, (m || 1) - 1, d || 1, hh || 18, mm || 0)
      const made: { title: string; local: string }[] = []
      let guard = 0
      while (made.length < Math.max(1, Math.min(60, agenda.count)) && guard < 400) {
        if (agenda.days.includes(cur.getDay())) {
          const local = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}T${agenda.time}`
          made.push({ title: `${t('cty.session')} ${made.length + 1}`, local })
        }
        cur.setDate(cur.getDate() + 1)
        guard++
      }
      for (const [i, s] of made.entries()) {
        await persistLesson(savedId, { lesson_type: 'live', title: s.title, sort_order: lessons.length + i + 1, is_free: false, duration: agenda.duration, scheduled_input: s.local } as LessonDlg, [], lessons.length + i + 1, 'live')
      }
      toast.success(t('cty.agendaDone').replace('{n}', String(made.length)))
      setAgendaOpen(false)
      setAgenda(null)
      loadLessons()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setSyllBusy(false) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-7 carsai-page-in" data-testid="course-editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2">
          <button className="carsai-underline text-sm text-muted-foreground hover:text-foreground flex items-center gap-1" onClick={() => navigate('instructor/courses')}>
            <ArrowLeft className="w-4 h-4" /> {t('in.myCourses')}
          </button>
          <p className="eyebrow">{t('n.instructorArea')}</p>
          <h1 className="carsai-h2">{isNew ? t('in.newCourse') : t('c.edit')}</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" className="rounded-full" onClick={() => saveMeta()} disabled={busy}><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
          {!isNew && (
            <Button className="rounded-full" onClick={() => { setMeta({ ...meta, status: meta.status === 'published' ? 'published' : 'pending' }); setTimeout(() => saveMeta(true), 50) }} disabled={busy}>
              {meta.status === 'published' ? <><ExternalLink className="w-4 h-4 mr-2" /> {t('s.published')}</> : t('c.submit')}
            </Button>
          )}
        </div>
      </div>

      {meta.status === 'published' && <p className="text-xs bg-emerald-500/10 text-emerald-600 rounded-full px-3.5 py-1.5 w-fit"> {t('s.published')}{t('s.published')} — {t('co.goToCourse')}</p>}

      {/* v2.169 (EM): TIPO DE CURSO — a separação pedida: cursos normais têm aulas
          FIXAS (sem ao vivo); o tipo «ao vivo» só tem aulas AGENDADAS. Explicação
          sempre à vista; a escolha FIXA quando o curso já tem aulas. */}
      <Card className="py-0 carsai-surface"><CardContent className="p-5 space-y-3" data-testid="course-type-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="carsai-label">{t('cty.title')}</p>
          {typeLocked && <Badge variant="outline" className="text-[11px] gap-1 rounded-full"><Lock className="w-3 h-3" />{t('cty.locked')}</Badge>}
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <button type="button" data-testid="course-type-standard"
            onClick={() => { if (!typeLocked) setMeta({ ...meta, course_type: 'standard' }) }}
            disabled={typeLocked}
            className={`text-left rounded-2xl border p-4 transition-colors ${ctype === 'standard' ? 'border-primary/70 bg-primary/5' : 'hover:bg-secondary/50'} ${typeLocked && ctype !== 'standard' ? 'opacity-60 cursor-not-allowed' : ''}`}>
            <span className="flex items-center gap-2 font-semibold text-sm"><BookOpen className="w-4 h-4 text-primary" />{t('cty.standard')}</span>
            <span className="text-xs text-muted-foreground block mt-1 leading-relaxed">{t('cty.standardDesc')}</span>
          </button>
          <button type="button" data-testid="course-type-live"
            onClick={() => { if (!typeLocked) setMeta({ ...meta, course_type: 'live' }) }}
            disabled={typeLocked}
            className={`text-left rounded-xl border p-4 transition-colors ${ctype === 'live' ? 'border-violet-500/70 bg-violet-500/5' : 'hover:bg-secondary/50'} ${typeLocked && ctype !== 'live' ? 'opacity-60 cursor-not-allowed' : ''}`}>
            <span className="flex items-center gap-2 font-semibold text-sm"><Radio className="w-4 h-4 text-violet-600" />{t('cty.live')}</span>
            <span className="text-xs text-muted-foreground block mt-1 leading-relaxed">{t('cty.liveDesc')}</span>
          </button>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{typeLocked ? t('cty.lockedHint') : ctype === 'live' ? t('cty.liveNote') : t('cty.standardNote')}</p>
      </CardContent></Card>

      {/* Meta */}
      <Card className="py-0 carsai-surface"><CardContent className="p-6 space-y-4">
        <div><Label>{t('in.courseTitle')} *</Label>
          <Input value={meta.title || ''} onChange={(e) => setMeta({ ...meta, title: e.target.value })} className="mt-1.5" data-testid="course-title" /></div>
        {/* v2.77: slug editável — endereço público /c/[slug] (pedido do produto) */}
        <div><Label>{t('sl.label')}</Label>
          <Input value={meta.slug || ''} onChange={(e) => setMeta({ ...meta, slug: e.target.value })} className="mt-1.5" placeholder={t('sl.ph')} data-testid="course-slug" />
          <p className="text-xs text-muted-foreground mt-1.5">{t('sl.hint')}{meta.slug ? ` — /c/${meta.slug}` : ''}</p></div>
        <div><Label>{t('in.shortDesc')}</Label>
          <div className="mt-1.5 flex gap-2">
            <Input value={meta.short_description || ''} onChange={(e) => setMeta({ ...meta, short_description: e.target.value })} />
            <Button type="button" variant="outline" size="icon" className="shrink-0 rounded-full" onClick={() => setAiGen({ kind: 'short', topic: meta.title || '' })} disabled={!meta.title} aria-label={t('cg.button')} title={t('cg.button')} data-testid="course-ai-short">
              <Sparkles className="w-4 h-4 text-primary" />
            </Button>
          </div></div>
        <div><div className="flex flex-wrap items-center justify-between gap-2">
          <Label>{t('in.fullDesc')}</Label>
          <Button type="button" variant="ghost" size="sm" className="h-7 text-xs rounded-full text-primary hover:text-primary" onClick={() => setAiGen({ kind: 'full', topic: meta.title || '' })} disabled={!meta.title} data-testid="course-ai-full">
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
          {/* v2.49: o formador também declara a carga horária (horas) — antes só o admin */}
          <div><Label>{t('co.workloadHours')}</Label>
            <Input type="number" min={0} value={meta.duration ?? ''} onChange={(e) => setMeta({ ...meta, duration: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" placeholder="8" data-testid="course-workload" /></div>
          {/* v2.140 (AO): liberação programada (drip) — SÓ cursos padrão; no tipo
              «live» quem liberta as aulas é a PRÓPRIA DATA da sessão */}
          {ctype === 'standard' && (
          <div data-testid="course-drip"><Label>{t('co.drip')}</Label>
            <Input type="number" min={0} max={365} value={meta.drip_days ?? 0} onChange={(e) => setMeta({ ...meta, drip_days: Math.max(0, Math.min(365, Number(e.target.value) || 0)) })} className="mt-1.5" placeholder="0" data-testid="course-drip-input" />
            <p className="text-[11px] text-muted-foreground mt-1">{t('co.dripHint')}</p></div>
          )}
        </div>
        {/* v2.116.3 (roadmap): ESCOLHA MANUAL do motivo do certificado — o mesmo
            mapeamento do PDF (certMotifFor); '' mantém a escolha automática */}
        <div data-testid="course-cert-motif">
          <Label>{t('cert.motif')}</Label>
          <Select value={meta.certificate_motif || ''} onValueChange={(v) => setMeta({ ...meta, certificate_motif: v })}>
            <SelectTrigger className="mt-1.5 max-w-md" data-testid="course-cert-motif-select"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value=""><span className="flex items-center gap-2"><Wand2 className="w-4 h-4 text-muted-foreground" />{t('cert.motifAuto')}</span></SelectItem>
              {CERT_MOTIFS.map((m) => { const I = MOTIF_ICON[m]; return (
                <SelectItem key={m} value={m}><span className="flex items-center gap-2"><I className="w-4 h-4 text-primary" />{t(`cert.motif.${m}`)}</span></SelectItem>
              )})}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1.5">{t('cert.motifHelp')}</p>
          {/* v2.136 (AB): pré-visualização ao vivo — vê-se o motivo antes de imprimir */}
          <CertMotifPreview motif={meta.certificate_motif} title={meta.title} />
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm"><Switch checked={!!meta.is_free} onCheckedChange={(v) => setMeta({ ...meta, is_free: v })} /> {t('co.free')}</label>
          <label className="flex items-center gap-2 text-sm"><Switch checked={!!meta.is_featured} onCheckedChange={(v) => setMeta({ ...meta, is_featured: v })} /> {t('in.featured')}</label>
          {/* v2.65 (T-5): opt-in do formador — verificação pública mostra carga horária + nota final */}
          <label className="flex items-center gap-2 text-sm" title={t('co.showGradesHint')}><Switch checked={!!meta.show_grades_on_verify} onCheckedChange={(v) => setMeta({ ...meta, show_grades_on_verify: v })} data-testid="course-show-grades" /> {t('co.showGradesOnVerify')}</label>
        </div>
        <div><Label>{t('in.courseThumb')}</Label>
          <label className="mt-1.5 flex items-center gap-2 border rounded-xl px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm w-full sm:w-96">
            <Upload className="w-4 h-4" /><span className="truncate">{thumb ? 'Imagem carregada' : 'PNG, JPG (máx. 2MB)'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setThumb(await fileToBase64(f, 900)) }} />
          </label>
          {thumb && <img src={thumb} alt="thumb" className="mt-2 w-40 rounded-xl arch-frame" />}
        </div>
      </CardContent></Card>

      {/* Aulas */}
      {!isNew && (
        <Card className="py-0 carsai-surface"><CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg">{t('in.lessons')} <span className="tnum text-muted-foreground">({lessons.length})</span></h3>
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => setQuizDialog({ title: '', passing_score: 70, time_limit: null, questions: [] })}>
                <HelpCircle className="w-4 h-4 mr-1.5" /> {t('in.newQuiz')}
              </Button>
              {ctype === 'standard' && (
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => setSyllOpen(true)} data-testid="in-syllabus-open">{t('in.syllabusBtn')}</Button>
              )}
              {/* v2.169 (EM): agenda recorrente — só cursos «live» (gera sessões
                  agendadas em dias da semana escolhidos) */}
              {ctype === 'live' && (
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => { const t0 = new Date(Date.now() + 86400000); setAgenda({ start: `${t0.getFullYear()}-${String(t0.getMonth() + 1).padStart(2, '0')}-${String(t0.getDate()).padStart(2, '0')}`, time: '18:00', duration: 60, count: 8, days: [1, 3] }); setAgendaOpen(true) }} data-testid="in-agenda-open">
                  <CalendarClock className="w-4 h-4 mr-1.5" /> {t('cty.agendaBtn')}
                </Button>
              )}
              {/* v2.56 — Y-4: backup do curso em JSON (exportar sempre; importar só padrão) */}
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => void exportBackup()} data-testid="in-backup-export">
                <Download className="w-4 h-4 mr-1.5" /> {t('in.backupBtn')}
              </Button>
              {ctype === 'standard' && (
              <label className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-input bg-background px-3 h-8 text-xs font-medium cursor-pointer hover:bg-secondary/60" data-testid="in-backup-import-label">
                <Upload className="w-4 h-4" /> {t('in.importBackupBtn')}
                <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void importBackup(f); e.currentTarget.value = '' }} />
              </label>
              )}
              <Button size="sm" className="rounded-full" onClick={() => { setSubsList([]); setLessonDialog({ lesson_type: ctype === 'live' ? 'live' : 'video', sort_order: lessons.length + 1, is_free: false }) }} data-testid={ctype === 'live' ? 'in-add-session' : 'in-add-lesson'}>
                <Plus className="w-4 h-4 mr-1.5" /> {ctype === 'live' ? t('cty.addSession') : t('in.addLesson')}
              </Button>
            </div>
            {/* v2.54 — W-2: diálogo de importação de sílaba (esboço antes de criar) */}
            <Dialog open={syllOpen} onOpenChange={setSyllOpen}>
              <DialogContent className="max-w-lg rounded-2xl" data-testid="in-syllabus">
                <DialogHeader><DialogTitle>{t('in.syllabus')}</DialogTitle></DialogHeader>
                <p className="text-xs text-muted-foreground">{t('in.syllabusHint')}</p>
                <Textarea value={syllText} onChange={(e) => setSyllText(e.target.value)} placeholder={t('in.syllabusPh')} className="min-h-[180px] font-mono text-sm" data-testid="in-syllabus-text" />
                {syllText.trim() && (
                  <>
                    <p className="text-xs font-medium text-emerald-600" data-testid="in-syllabus-count">
                      {syllModules > 0
                        ? t('in.syllabusGrouped').replace('{n}', String(syllPlan.length)).replace('{m}', String(syllModules))
                        : t('in.syllabusParsed').replace('{n}', String(syllPlan.length))}
                    </p>
                    {syllModules > 0 && (
                      <p className="text-xs text-muted-foreground" data-testid="in-syllabus-modules">
                        {t('in.syllabusModules2')}
                      </p>
                    )}
                  </>
                )}
                <div className="flex justify-end">
                  <Button size="sm" onClick={createFromSyllabus} disabled={syllBusy || !syllPlan.length || !savedId} data-testid="in-syllabus-create">
                    {syllBusy ? '…' : t('in.syllabusCreate').replace('{n}', String(syllPlan.length))}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          {lessons.length === 0 ? <p className="text-sm text-muted-foreground py-6 text-center">{t('c.noData')}</p> : (
            <div className="space-y-2">
              {/* v2.59 (N-3): zona de destino "sem módulo" — largar aqui para remover do módulo */}
              {lessons.some((x) => (x.module_name || '').trim()) && (
                <div
                  onDragOver={(e) => { if (dragLesson) e.preventDefault() }}
                  onDrop={() => moveLessonModule(dragLesson, null)}
                  className={`rounded-xl border border-dashed px-3 py-1.5 text-center text-[11px] text-muted-foreground transition-colors ${dragLesson ? 'border-primary/60 bg-primary/5 text-primary' : ''}`}
                  data-testid="module-none-zone"
                >
                  {t('in.noModule')}
                </div>
              )}
              {lessons.map((l, i) => {
                // v2.56 (Y-1): cabeçalho de módulo — surge quando o módulo muda
                // (ordem = sort_order; agrupamento é APENAS visual, não reordena)
                const mod = (l.module_name || '').trim()
                const prev = i > 0 ? (lessons[i - 1].module_name || '').trim() : ''
                const showHeader = !!mod && mod !== prev
                return (
                  <Fragment key={l.id}>
                    {showHeader && (() => {
                      // v2.59 (N-3): duração somada do módulo + destino de drop
                      const grp = lessons.filter((x) => (x.module_name || '').trim() === mod)
                      const modDur = grp.reduce((s, x) => s + (Number(x.duration) || 0), 0)
                      return (
                        <div
                          className={`flex items-center gap-2 pt-2.5 first:pt-0 cursor-grab active:cursor-grabbing ${dragMod === mod ? 'opacity-50' : ''}`}
                          data-testid={`module-h-${i}`}
                          draggable={!dragLesson}
                          onDragStart={(e) => { if (dragLesson) return; e.dataTransfer.effectAllowed = 'move'; setDragMod(mod) }}
                          onDragEnd={() => setDragMod(null)}
                          onDragOver={(e) => { if (dragLesson) e.preventDefault(); else if (dragMod && dragMod !== mod) e.preventDefault() }}
                          onDrop={() => { if (dragLesson) moveLessonModule(dragLesson, mod); else if (dragMod && dragMod !== mod) void reorderModules(dragMod, mod) }}
                        >
                          <GripVertical className="w-3.5 h-3.5 text-primary/60 shrink-0" />
                          <BookOpen className="w-3.5 h-3.5 text-primary/80 shrink-0" />
                          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary truncate">{mod}</span>
                          <div className="flex-1 border-t border-primary/20" />
                          <span className="text-[10px] text-muted-foreground shrink-0 tnum">{grp.length} · {modDur} min</span>
                        </div>
                      )
                    })()}
                    <div
                      className={`flex items-center gap-3 border rounded-xl px-3 py-2.5 bg-card transition-colors ${dragLesson === l.id ? 'border-primary/60 bg-primary/5' : 'hover:border-primary/30'}`}
                      draggable
                      onDragStart={() => setDragLesson(l.id)}
                      onDragEnd={() => setDragLesson(null)}
                    >
                  <div className="flex flex-col gap-0.5">
                    <button onClick={() => move(i, -1)} className="text-muted-foreground hover:text-foreground rotate-180" aria-label="mover cima"><GripVertical className="w-3.5 h-3.5" /></button>
                    <button onClick={() => move(i, 1)} className="text-muted-foreground hover:text-foreground" aria-label="mover baixo"><GripVertical className="w-3.5 h-3.5" /></button>
                  </div>
                  <span className="text-primary">{lessonIcon(l)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{l.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t(`lty.${l.lesson_type}`, l.lesson_type)} · <span className="tnum">{l.duration || 0}</span> min
                      {l.quiz_title ? ` · ${l.quiz_title}` : ''}
                      {l.lesson_type === 'live' && l.scheduled_at ? ` · ${fmtDateTime(l.scheduled_at)}` : ''}
                    </p>
                  </div>
                  {/* v2.40: badge PRÉVIA (única) + badge Gratuita independentes */}
                  {l.is_preview && <Badge variant="outline" className="text-[10px] rounded-full bg-primary/10 text-primary border-primary/30">{t('ls.freePreview')}</Badge>}
                  {l.is_free && <Badge variant="outline" className="text-[10px] rounded-full">{t('co.free')}</Badge>}
                  {l.lesson_type === 'assignment' && (() => {
                    const row = asgRows.find((a) => a.lesson_id === l.id)
                    return row ? (
                      <Button size="sm" variant="outline" className="h-7 text-xs rounded-full" onClick={() => openGrading(l.id)} data-testid="grading-btn">
                        <ClipboardCheck className="w-3.5 h-3.5 mr-1" /> {t('asg.submissionsBtn').replace('{n}', String(row.submissions_count))}{row.pending_count > 0 && <span className="ml-1 rounded-full bg-primary text-primary-foreground px-1.5 text-[10px] tnum">{row.pending_count}</span>}
                      </Button>
                    ) : null
                  })()}
                  <Button size="icon" variant="ghost" onClick={() => { setSubsList((l.subtitles as { lang: string; label: string; src: string }[] | null) || []); setLessonDialog(l) }} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => delLesson(l.id)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          )}
          {/* v2.60 (O-2): dica — arrastar cabeçalhos reordena módulos inteiros */}
          {lessons.length > 0 && lessons.some((x) => (x.module_name || '').trim()) && (
            <p className="text-[11px] text-muted-foreground -mt-1" data-testid="in-modules-hint">{t('co.reorderModulesHint')}</p>
          )}

          {/* lista de quizzes */}
          {quizzes.length > 0 && (
            <div className="mt-5 pt-4 border-t space-y-2">
              <p className="carsai-label">{t('n.quizzes')}</p>
              {quizzes.map((q) => (
                <button key={q.id} onClick={() => setQuizDialog({ id: q.id, title: q.title, passing_score: q.passing_score ?? null, time_limit: q.time_limit ?? null, questions: [], kind: q.kind || 'exercise', lesson_id: q.lesson_id || null, after_lesson_id: q.after_lesson_id || null })}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-full bg-secondary/50 hover:bg-secondary text-sm transition-colors">
                  <span className="font-medium truncate">{q.title}</span>
                  <span className="text-xs text-muted-foreground tnum">{t('st.minRequired')}: {q.passing_score}%</span>
                </button>
              ))}
            </div>
          )}
        </CardContent></Card>
      )}
      {!isNew && !savedId && <Loading />}

      {/* v2.25: dialog de aula partilhado — v2.169: sabe o TIPO do curso */}
      <LessonDialogShared
        state={lessonDialog}
        setState={setLessonDialog}
        quizzes={quizzes}
        subsList={subsList}
        setSubsList={setSubsList}
        dueFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).due_date}
        opensFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).opens_at}
        onSave={saveLesson}
        t={t}
        courseType={ctype}
      />

      {/* v2.169 (EM): agenda recorrente — gera sessões «ao vivo» em dias da semana
          escolhidos, à mesma hora (a lista de aulas mostra cada uma com a data) */}
      <Dialog open={agendaOpen} onOpenChange={setAgendaOpen}>
        <DialogContent className="max-w-md rounded-2xl" data-testid="in-agenda">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><CalendarClock className="w-4 h-4 text-violet-600" /> {t('cty.agendaTitle')}</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">{t('cty.agendaHint')}</p>
          <div className="space-y-3">
            <div><Label>{t('cty.agendaStart')}</Label>
              <Input type="date" dir="ltr" value={agenda?.start || ''} onChange={(e) => setAgenda((a) => ({ start: e.target.value, time: a?.time || '18:00', duration: a?.duration || 60, count: a?.count || 8, days: a?.days || [1, 3] }))} className="mt-1.5" /></div>
            <div className="grid grid-cols-3 gap-2">
              <div><Label>{t('cty.agendaTime')}</Label><Input type="time" dir="ltr" value={agenda?.time || '18:00'} onChange={(e) => setAgenda((a) => (a ? { ...a, time: e.target.value || '18:00' } : a))} className="mt-1.5" /></div>
              <div><Label>{t('co.duration')}</Label><Input type="number" min={15} max={480} value={agenda?.duration ?? 60} onChange={(e) => setAgenda((a) => (a ? { ...a, duration: Math.max(15, Math.min(480, Number(e.target.value) || 60)) } : a))} className="mt-1.5" /></div>
              <div><Label>{t('cty.agendaCount')}</Label><Input type="number" min={1} max={60} value={agenda?.count ?? 8} onChange={(e) => setAgenda((a) => (a ? { ...a, count: Math.max(1, Math.min(60, Number(e.target.value) || 8)) } : a))} className="mt-1.5" /></div>
            </div>
            <div><Label>{t('cty.agendaDays')}</Label>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((dw) => (
                  <button type="button" key={dw} data-testid={`in-agenda-dow-${dw}`}
                    onClick={() => setAgenda((a) => (a ? { ...a, days: a.days.includes(dw) ? a.days.filter((x) => x !== dw) : [...a.days, dw] } : a))}
                    className={`px-3 py-1.5 rounded-full border text-xs transition-colors ${agenda?.days?.includes(dw) ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary/60'}`}>
                    {t(`cty.dow${dw}`)}
                  </button>
                ))}
              </div></div>
            <Button className="w-full" onClick={generateAgenda} disabled={syllBusy || !agenda?.start} data-testid="in-agenda-generate">
              <CalendarClock className="w-4 h-4 mr-2" /> {t('cty.agendaGenerate')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* dialog quiz */}
      <QuizBuilder state={quizDialog} setState={setQuizDialog} onSave={saveQuiz} t={t} />

      {/* v2.25: dialog de correcção partilhado */}
      <GradingDialogShared state={gradeDlg} setState={setGradeDlg} t={t} onSaved={loadAsg} />

      {/* dialog IA — gerar descrições (v2.13) */}
      <Dialog open={!!aiGen} onOpenChange={(o) => !o && setAiGen(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> {t('cg.title')}</DialogTitle></DialogHeader>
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
// v2.118: `courses` — selector de CURSO no builder. O formador escolhe entre os
// SEUS cursos (o teste «é dele» e fica no curso escolhido — outros formadores
// nunca o veem); o admin recebe TODOS os cursos (atribui a avaliação a
// qualquer curso/instrutor). Sem prop, o editor de curso mantém o comportamento.
export function QuizBuilder({ state, setState, onSave, lessons, courses, t }: {
  state: null | { id?: string; course_id?: string | null; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[]; kind?: QuizKind; lesson_id?: string | null; after_lesson_id?: string | null }
  setState: (s: null | { id?: string; course_id?: string | null; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[]; kind?: QuizKind; lesson_id?: string | null; after_lesson_id?: string | null }) => void
  onSave: () => void
  // v2.117: quando a lista de aulas vem (Avaliações), o formador escolhe o TIPO
  // de teste (exercício da aula / periódico / final) e a aula — no editor de
  // curso fica como sempre (exercício; a ligação faz-se no diálogo da aula)
  lessons?: Lesson[]
  // v2.118: cursos disponíveis para atribuir o teste (próprios no formador;
  // todos no admin)
  courses?: { id: string; title: string }[]
  t: (k: string, f?: string) => string
}) {
  const { profile } = useApp()
  const myId = String(profile?.id || '')
  const amAdmin = profile?.role === 'admin'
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
      // v2.61: setLoading fora do corpo síncrono do efeito (eslint react-hooks)
      let alive = true
      Promise.resolve().then(() => { if (alive) setLoading(true) })
      api.data<QuizQuestion>({ op: 'select', table: 'quiz_questions', filters: [{ op: 'eq', col: 'quiz_id', val: state.id }], order: { col: 'sort_order' } })
        .then((r) => { if (alive) setState({ ...state, questions: (r.data as unknown as QuizQuestion[]) || [] }) })
        .finally(() => { if (alive) setLoading(false) })
      return () => { alive = false }
    }
  }, [state?.id])

  const loadBank = () => {
    setBankQs(null)
    api.data<BankQuestion & { id: string }>({ op: 'select', table: 'question_bank', order: { col: 'created_at', ascending: false }, limit: 200 })
      .then((r) => setBankQs((r.data as unknown as (BankQuestion & { id: string })[]) || []))
      .catch(() => setBankQs([]))
  }

  const openBank = () => { setBankOpen(true); setBankSel(new Set()); loadBank() }

  // v2.156 (CK): folha imprimível — janela dedicada com perguntas numeradas,
  // opções A-D quando existem, espaço de resposta para resposta curta e a CHAVE
  // de correcção numa secção própria no fim. state.questions é a fonte (o que
  // se vê é o que sai no papel).
  const printSheet = () => {
    if (!state || !state.questions.length) return
    const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch] as string))
    const course = courses?.find((c) => c.id === state.course_id)?.title || ''
    const kind = state.kind === 'final' ? t('qz.kindFinal') : state.kind === 'periodic' ? t('qz.kindPeriodic') : t('qz.kindExercise')
    const body = state.questions.map((q, i) => {
      const opts = (q.question_type === 'multiple_choice' && Array.isArray(q.options) && q.options.length)
        ? `<ol type="A" class="opts">${q.options.map((o) => `<li>${esc(o?.text)}</li>`).join('')}</ol>`
        : '<div class="answer-lines"><span></span><span></span><span></span></div>'
      return `<section class="q"><p class="qt" dir="auto">${i + 1}. ${esc(q.question_text)} <span class="pts">(${Number(q.points || 10)} pt)</span></p>${opts}</section>`
    }).join('')
    const key = state.questions.map((q, i) => {
      const isMc = q.question_type === 'multiple_choice' && Array.isArray(q.options) && q.options.length
      const ans = isMc ? String(q.correct_answer || '').toUpperCase() : esc(q.correct_answer)
      return `<li><b>${i + 1}.</b> ${ans || '—'}</li>`
    }).join('')
    const html = `<!doctype html><html lang="${document.documentElement.lang || 'pt'}"><head><meta charset="utf-8"><title>${esc(state.title)} — Carsai LMS</title><style>
      * { box-sizing: border-box; } body { font: 13px/1.5 Georgia, 'Times New Roman', serif; color: #111; max-width: 720px; margin: 24px auto; padding: 0 16px; }
      header { border-bottom: 2px solid #111; padding-bottom: 10px; margin-bottom: 18px; display: flex; flex-wrap: wrap; gap: 4px 18px; justify-content: space-between; align-items: baseline; }
      h1 { font-size: 19px; margin: 0; } .meta { color: #444; font-size: 12px; }
      .fields { display: flex; gap: 18px; margin: 0 0 18px; font-size: 12px; color: #333; } .fields span { flex: 1; border-bottom: 1px solid #999; padding-bottom: 14px; }
      .q { margin: 0 0 14px; break-inside: avoid; } .qt { margin: 0 0 6px; font-weight: bold; } .pts { font-weight: normal; color: #555; font-size: 11px; }
      .opts { margin: 4px 0 0 22px; padding: 0; } .opts li { margin: 2px 0; }
      .answer-lines { margin: 6px 0 0 22px; } .answer-lines span { display: block; border-bottom: 1px dotted #999; height: 18px; }
      h2 { font-size: 15px; border-top: 1px solid #111; padding-top: 12px; margin: 24px 0 8px; break-before: page; }
      ol.key { columns: 3; font-size: 12px; margin-left: 22px; }
      @media print { body { margin: 10mm auto; } }
    </style></head><body>
      <header><h1 dir="auto">${esc(state.title)}</h1><div class="meta">${esc(course)} · ${kind} · ${t('in.passingScore')}: ${Number(state.passing_score || 0)}%${state.time_limit ? ` · ${t('in.timeLimit')}: ${Number(state.time_limit)} min` : ''}</div></header>
      <div class="fields"><span>${t('qz.sheetName')}</span><span>${t('qz.sheetClass')}</span><span>${t('qz.sheetDate')}</span></div>
      ${body}
      <h2>${t('qz.sheetKey')}</h2>
      <ol class="key">${key}</ol>
      <script>window.onload = function () { window.print() }</script>
    </body></html>`
    const w = window.open('', '_blank', 'width=860,height=940')
    if (!w) { return }
    w.document.write(html)
    w.document.close()
  }


  // v2.12: gera perguntas com IA e acrescenta às existentes
  const openAI = () => { setAiTopic(state?.title || ''); setAiOpen(true) }
  const generateWithAI = async () => {
    if (!state || !aiTopic.trim()) return
    setAiBusy(true)
    try {
      const r = await api.quizGen({ topic: aiTopic.trim(), difficulty: aiDiff, kind: aiKind, count: aiCount, course_id: state.course_id || undefined })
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

  // v2.118: o banco é PARTILHADO entre formadores (reutilizável) — só o autor
  // (ou admin) apaga a própria pergunta
  const deleteBankQ = async (id: string) => {
    const row = (bankQs || []).find((b) => b.id === id)
    if (!amAdmin && row && myId && String((row as unknown as { owner_id?: string }).owner_id || '') !== myId) { toast.error(t('qb.notYours')); return }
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
      <DialogContent className="max-w-2xl rounded-2xl" data-testid="quiz-builder">
        <DialogHeader><DialogTitle>{t('in.quizBuilder')}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          {/* v2.118: atribuição do teste a um curso — o formador escolhe entre os
              SEUS cursos (outros formadores nunca veem o teste); o admin atribui
              a qualquer curso (logo, ao formador dele). Trocar de curso limpa a
              aula ligada (as aulas pertencem ao curso anterior). */}
          {courses && courses.length > 0 && (
            <div>
              <Label>{t('qz.course')} *</Label>
              {/* Radix Select só abre com SelectTrigger — sem ele não há controlo
                  clicável e o campo fica invisível (só label/dica apareciam) */}
              <Select value={state.course_id || ''} onValueChange={(v) => setState({ ...state, course_id: v, lesson_id: null, after_lesson_id: null })}>
                <SelectTrigger className="mt-1.5" data-testid="quiz-course-select"><SelectValue placeholder={t('qz.courseNeeded')} /></SelectTrigger>
                <SelectContent>
                  {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">{t('qz.courseHint')}</p>
            </div>
          )}
          <div><Label>{t('in.quizTitle')} *</Label>
            <Input value={state.title} onChange={(e) => setState({ ...state, title: e.target.value })} className="mt-1.5" /></div>
          {/* v2.117: tipo de teste + aula associada (só em Avaliações, onde há lessons) */}
          {lessons && lessons.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>{t('qz.kind')}</Label>
                <Select value={state.kind || 'exercise'} onValueChange={(v) => setState({ ...state, kind: v as QuizKind, lesson_id: v === 'exercise' ? (state.lesson_id ?? null) : null, after_lesson_id: v === 'periodic' ? (state.after_lesson_id ?? null) : null })}>
                  <SelectTrigger className="mt-1.5" data-testid="quiz-kind-select"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exercise">{t('qz.kindExercise')}</SelectItem>
                    <SelectItem value="periodic">{t('qz.kindPeriodic')}</SelectItem>
                    <SelectItem value="final">{t('qz.kindFinal')}</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">{t('qz.kindHint')}</p>
              </div>
              {(state.kind || 'exercise') === 'exercise' ? (
                <div>
                  <Label>{t('qz.lesson')}</Label>
                  <Select value={state.lesson_id || ''} onValueChange={(v) => setState({ ...state, lesson_id: v || null })}>
                    <SelectTrigger className="mt-1.5" data-testid="quiz-lesson-select"><SelectValue placeholder={t('qz.lessonPick')} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t('qz.lessonNone')}</SelectItem>
                      {lessons.map((l) => <SelectItem key={l.id} value={l.id}>{l.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">{t('qz.lessonHint')}</p>
                </div>
              ) : state.kind === 'periodic' ? (
                <div>
                  <Label>{t('qz.afterLesson')}</Label>
                  <Select value={state.after_lesson_id || ''} onValueChange={(v) => setState({ ...state, after_lesson_id: v || null })}>
                    <SelectTrigger className="mt-1.5" data-testid="quiz-after-lesson-select"><SelectValue placeholder={t('qz.afterLessonAny')} /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">{t('qz.afterLessonAny')}</SelectItem>
                      {lessons.map((l) => <SelectItem key={l.id} value={l.id}>{l.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">{t('qz.afterLessonHint')}</p>
                </div>
              ) : (
                <div>
                  <Label>{t('qz.kindFinal')}</Label>
                  <p className="text-xs text-muted-foreground mt-2">{t('qz.finalHint')}</p>
                </div>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div><Label>{t('in.passingScore')}</Label>
              <Input type="number" value={state.passing_score} onChange={(e) => setState({ ...state, passing_score: Number(e.target.value) })} className="mt-1.5" /></div>
            <div><Label>{t('in.timeLimit')}</Label>
              <Input type="number" value={state.time_limit ?? ''} onChange={(e) => setState({ ...state, time_limit: e.target.value ? Number(e.target.value) : null })} className="mt-1.5" /></div>
          </div>

          <div className="space-y-3">
            {state.questions.map((q, i) => (
              <div key={i} className="rounded-2xl border bg-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="outline" className="rounded-full">{t(q.question_type === 'multiple_choice' ? 'in.multipleChoice' : 'in.shortAnswer')}</Badge>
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

          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" className="flex-1 rounded-full" onClick={() => addQ('multiple_choice')}>+ {t('in.multipleChoice')}</Button>
            <Button variant="outline" className="flex-1 rounded-full" onClick={() => addQ('short_answer')}>+ {t('in.shortAnswer')}</Button>
          </div>
          <Button variant="secondary" className="w-full rounded-full" onClick={openBank} data-testid="quiz-bank-open">
            <Database className="w-4 h-4 mr-2" /> {t('qb.import')}
          </Button>
          <Button variant="outline" className="w-full rounded-full border-primary/50 text-primary hover:bg-primary/10" onClick={openAI} data-testid="quiz-ai-open">
            <Sparkles className="w-4 h-4 mr-2" /> {t('qb.aiGenerate')}
          </Button>
          <Button className="w-full rounded-full" onClick={onSave}><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
          {/* v2.156 (CK): FOLHA IMPRIMÍVEL do teste — perguntas com opções A-D e a
              chave de correcção em secção própria no fim. Serve salas offline
              (imprimir e responder no papel) e arquivo do formador; imprime o
              estado ACTUAL do editor (nem precisa de gravar antes). */}
          <Button variant="outline" className="w-full rounded-full" onClick={printSheet} disabled={!state.questions.length} data-testid="quiz-print">
            <Printer className="w-4 h-4 mr-2" /> {t('qz.printSheet')}
          </Button>
        </div>
      </DialogContent>

      {/* v2.9: dialog do banco de perguntas */}
      <Dialog open={bankOpen} onOpenChange={setBankOpen}>
        <DialogContent className="max-w-xl rounded-2xl" data-testid="quiz-bank">
          <DialogHeader><DialogTitle>{t('qb.title')}</DialogTitle></DialogHeader>
          {/* v2.118: o banco é comum a todos os formadores (reutilização); apagar só as próprias */}
          <p className="text-xs text-muted-foreground -mt-2">{t('qb.sharedHint')}</p>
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
                  <label key={b.id} className="flex items-start gap-2.5 border rounded-2xl p-3 cursor-pointer hover:bg-secondary/50 transition-colors">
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
                    {/* v2.118: banco partilhado — só o autor (ou admin) vê o botão de apagar */}
                    {(amAdmin || !myId || String((b as unknown as { owner_id?: string }).owner_id || '') === myId) && (
                      <button onClick={(e) => { e.preventDefault(); deleteBankQ(b.id) }} className="text-rose-600 hover:bg-rose-500/10 rounded p-1 shrink-0" aria-label={t('c.delete')}>
                        {busyQ === `del-${b.id}` ? <span className="text-xs">…</span> : <Trash2 className="w-4 h-4" />}
                      </button>
                    )}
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
        <DialogContent className="max-w-md rounded-2xl" data-testid="quiz-ai-dialog">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary" /> {t('qb.aiTitle')}</DialogTitle></DialogHeader>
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
            {state?.course_id && <p className="text-xs text-primary" data-testid="quiz-ai-ctx">{t('qb.aiCtx')}</p>}
            <Button className="w-full rounded-full" onClick={generateWithAI} disabled={aiBusy || !aiTopic.trim()} data-testid="quiz-ai-generate">
              <Sparkles className="w-4 h-4 mr-2" /> {aiBusy ? t('c.loading') : t('qb.aiGenerate')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  )
}

// ─── Alunos ──────────────────────────────────────────────────
// v2.119: REVOGAR matrícula — admin vê TODAS as matrículas aqui e pode revogar
// qualquer uma (formador: só as dos próprios cursos — o servidor valida).
// Revogar apaga a matrícula E todo o progresso do aluno no curso (dúvidas e
// anotações incluídas — pedido do produto).
export function InstructorStudents() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [data, setData] = useState<(Enrollment & { student_name?: string; student_email?: string; course_title?: string })[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  // v2.154 (BX): alunos em risco — painel acima da tabela, com mensagem directa
  type RiskRow = {
    student_id: string; student_name: string; student_email: string
    course_id: string; course_title: string; progress: number
    completed_lessons: number; total_lessons: number
    enrolled_at: string; last_activity: string | null
    days_inactive: number; risk: 'never_started' | 'stalled' | 'slow'
  }
  const [risk, setRisk] = useState<RiskRow[] | null>(null)
  const [nudging, setNudging] = useState<string | null>(null)
  const load = useCallback(() => {
    api.view<(Enrollment & { student_name?: string; student_email?: string; course_title?: string })[]>('course_students').then((r) => setData(r.data)).catch(() => setData([]))
    api.view<RiskRow[]>('instructor_at_risk').then((r) => setRisk(r.data || [])).catch(() => setRisk([]))
  }, [])
  useEffect(() => { load() }, [load])
  // v2.154 (BX): abrir uma conversa com o aluno (a mensagem escreve-a o formador —
  // não enviamos texto nenhum sem consentimento) — deep-link instructor/messages?c=
  const nudge = async (r: RiskRow) => {
    if (!profile || nudging) return
    setNudging(`${r.student_id}|${r.course_id}`)
    try {
      const res = await api.data<{ id: string }>({ op: 'insert', table: 'conversations', payload: { participant1: profile.id, participant2: r.student_id, updated_at: new Date().toISOString() } })
      const id = res.data?.id
      if (id) navigate('instructor/messages', { c: id })
      else toast.error(t('c.error'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
    finally { setNudging(null) }
  }
  // v2.154 (BZ): exportação CSV da tabela (mesmo formato do ecrã)
  const exportCsv = () => {
    if (!data?.length) return
    downloadCSV(`alunos-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(
      data.map((e) => ({
        name: e.student_name || '', email: e.student_email || '', course: e.course_title || '',
        progress: `${e.progress}%`, status: e.is_completed ? t('s.completed') || 'OK' : t('s.active'), enrolled: fmtDate(e.created_at),
      })),
      [
        { key: 'name', label: t('c.name') }, { key: 'email', label: 'Email' }, { key: 'course', label: t('n.courses') },
        { key: 'progress', label: t('st.myProgress') }, { key: 'status', label: t('c.status') }, { key: 'enrolled', label: t('in.enrolledAt') },
      ],
    ))
    toast.success(t('in.exportCsvOk').replace('{n}', String(data.length)))
  }
  // v2.119: revoga a matrícula (curso + aluno) — o servidor apaga em cascata
  // TODO o progresso (aulas, dúvidas, anotações, testes, trabalhos, certificado)
  const revoke = async (e: Enrollment & { student_name?: string; course_title?: string }) => {
    const name = e.student_name || e.student_id
    const ok = await askConfirm({
      title: t('rv.title'),
      message: `${t('rv.desc').replace('{name}', name).replace('{course}', e.course_title || '')}\n\n${t('rv.items')}`,
      danger: true, confirmText: t('rv.confirm'),
    })
    if (!ok) return
    setBusy(e.id)
    try {
      const r = await api.data<Record<string, number>>({ op: 'revoke_enrollment', table: 'enrollments', payload: { course_id: e.course_id, student_id: e.student_id } })
      const total = Object.values(r.data || {}).reduce((s, n) => s + Number(n || 0), 0)
      toast.success(t('rv.done').replace('{n}', String(total)))
      load()
    } catch (err) {
      toast.error((err instanceof Error && err.message ? err.message : t('rv.fail')))
    } finally { setBusy(null) }
  }
  if (!data) return <Loading />
  return (
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-students">
      <header className="space-y-3">
        <p className="eyebrow">{t('n.instructorArea')}</p>
        <h1 className="carsai-h2">{t('in.studentsTable')} <span className="tnum text-muted-foreground">({data.length})</span></h1>
        {/* v2.154 (BZ): exportação CSV — botão ABAIXO do título (regra: empilhados) */}
        <Button size="sm" variant="outline" className="rounded-full" disabled={!data.length}
          onClick={exportCsv} data-testid="students-csv">
          <Download className="w-4 h-4 mr-1.5" /> {t('in.exportCsv')}
        </Button>
      </header>
      {/* v2.154 (BX): ALUNOS EM RISCO — só sinais reais (nunca começou ≥14 dias /
          parou ≥21 dias / devagar ≥7 dias com <25%); uma mensagem directa abre a
          conversa — o texto fica sempre ao critério do formador */}
      {risk && risk.length > 0 && (
        <Card className="py-0 border-amber-500/40 carsai-surface" data-testid="at-risk-panel">
          <CardContent className="p-4 space-y-3">
            <div>
              <h2 className="font-display text-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                {t('in.atTitle')} <span className="tnum text-muted-foreground">({risk.length})</span>
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">{t('in.atDesc')}</p>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {risk.map((r) => {
                const key = `${r.student_id}|${r.course_id}`
                const label = r.risk === 'never_started' ? t('in.atNever') : r.risk === 'stalled' ? t('in.atStalled') : t('in.atSlow')
                return (
                  <div key={key} className="rounded-2xl border bg-card p-3 flex flex-wrap items-center gap-3" data-testid={`at-risk-row-${r.risk}`}>
                    <div className="min-w-0 flex-1 basis-48">
                      <p className="text-sm font-medium truncate">{r.student_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{r.course_title} · <span className="tnum">{r.completed_lessons}/{r.total_lessons}</span> {t('co.lessonsCount')}</p>
                    </div>
                    <div className="w-28 shrink-0">
                      <Progress value={r.progress} />
                      <p className="text-[11px] text-muted-foreground mt-1 tnum">{r.progress}% · {t('in.atDays').replace('{n}', String(r.days_inactive))}</p>
                    </div>
                    <Badge variant="outline" className={`rounded-full shrink-0 ${r.risk === 'never_started' ? 'border-rose-500/50 text-rose-600' : r.risk === 'stalled' ? 'border-amber-500/50 text-amber-600' : 'border-sky-500/50 text-sky-600'}`}>
                      {label}
                    </Badge>
                    <Button size="sm" variant="outline" className="h-8 shrink-0 rounded-full" disabled={nudging === key}
                      onClick={() => void nudge(r)} data-testid="at-risk-nudge">
                      {nudging === key ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <MessageSquare className="w-3.5 h-3.5" />}
                      {t('in.atMessage')}
                    </Button>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
      {data.length === 0 ? <SealEmpty icon={Users} title={t('c.noData')} /> : (
        <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
          <div className="px-4 pt-4"><p className="eyebrow">{t('n.enrollments')}</p></div>
          <table className="w-full text-sm min-w-[640px]">
            <thead><tr className="border-b text-left">
              <TH className="pl-4">{t('c.name')}</TH>
              <TH>{t('n.courses')}</TH>
              <TH>{t('st.myProgress')}</TH>
              <TH>{t('c.status')}</TH>
              <TH>{t('n.enrollments')}</TH>
              <TH className="text-end pr-4">{t('c.actions')}</TH>
            </tr></thead>
            <tbody className="divide-y">
              {data.map((e) => (
                <tr key={e.id} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3 max-w-[180px]"><p className="font-medium truncate">{e.student_name}</p><p className="text-xs text-muted-foreground truncate">{e.student_email}</p></td>
                  <td className="px-4 py-3 max-w-[180px]"><span className="line-clamp-2">{e.course_title}</span></td>
                  <td className="px-4 py-3 w-40"><Progress value={e.progress} /><span className="text-xs text-muted-foreground tnum">{e.progress}%</span></td>
                  <td className="px-4 py-3"><Badge variant={e.is_completed ? 'default' : 'secondary'} className={`rounded-full ${e.is_completed ? 'bg-emerald-600' : ''}`}>{e.is_completed ? <Check className="h-3.5 w-3.5" /> : t('s.active')}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tnum">{fmtDate(e.created_at)}</td>
                  <td className="px-4 py-3 text-end">
                    <Button
                      size="sm" variant="outline"
                      className="h-8 text-rose-600 hover:bg-rose-500/10 shrink-0 rounded-full"
                      disabled={busy === e.id}
                      title={t('rv.action')}
                      onClick={() => void revoke(e)}
                    >
                      {busy === e.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserX className="w-3.5 h-3.5" />}
                      <span className="hidden lg:inline">{t('rv.action')}</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Boletim de notas (v2.140 AO) ────────────────────────────
// Matriz alunos × testes do curso: melhor resultado por teste (com cor
// aprova/reprova pelo passing_score), progresso, tempo de estudo (heartbeat
// v2.59) e certificado emitido. Exporta CSV no mesmo formato do ecrã.
type GradebookData = {
  course: { id: string; title: string; drip_days: number }
  quizzes: { id: string; title: string; kind: string; passing: number }[]
  students: { id: string; name: string; email: string; progress: number; completed: boolean; time_spent: number; attempts: number; best: Record<string, number>; certificate: string }[]
}

export function InstructorGradebook() {
  const { t } = useI18n()
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [courseId, setCourseId] = useState('')
  const [data, setData] = useState<GradebookData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.view<ICourse[]>('instructor_courses').then((r) => setCourses(r.data)).catch(() => setCourses([]))
  }, [])

  const loadGb = useCallback((cid: string) => {
    if (!cid) { setData(null); return }
    setLoading(true)
    api.view<GradebookData>('instructor_gradebook', { course_id: cid })
      .then((r) => setData(r.data || null))
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => { loadGb(courseId) }, [courseId, loadGb])

  const fmtTime = (sec: number) => {
    const m = Math.round(sec / 60)
    if (m < 1) return '—'
    if (m < 60) return `${m} min`
    return `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim()
  }

  const exportCsv = () => {
    if (!data) return
    const rows = data.students.map((st) => {
      const flat: Record<string, unknown> = {
        name: st.name, email: st.email, progress: st.progress,
        time_min: Math.round(st.time_spent / 60), attempts: st.attempts, certificate: st.certificate,
      }
      for (const q of data.quizzes) flat[q.id] = st.best[q.id] ?? ''
      return flat
    })
    downloadCSV(`carsai-boletim-${data.course.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30)}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(rows, [
      { key: 'name', label: t('c.name') }, { key: 'email', label: t('c.email') },
      { key: 'progress', label: t('st.myProgress') + ' (%)' }, { key: 'time_min', label: t('gb.time') + ' (min)' },
      ...data.quizzes.map((q) => ({ key: q.id, label: `${q.title} (%)` })),
      { key: 'attempts', label: t('gb.attempts') }, { key: 'certificate', label: t('n.certificates') },
    ]))
  }

  if (!courses) return <Loading />
  return (
    <div className="max-w-6xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-gradebook">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('gb.title')}
        actions={data && data.students.length > 0 && (
          <Button variant="outline" size="sm" className="rounded-full" onClick={exportCsv} data-testid="gradebook-csv">
            <Download className="w-4 h-4 mr-1.5" />{t('ad.exportCsv')}
          </Button>
        )}
      />
      <div className="max-w-md">
        <Label>{t('gb.course')}</Label>
        <Select value={courseId} onValueChange={setCourseId}>
          <SelectTrigger className="mt-1.5" data-testid="gradebook-course">
            <SelectValue placeholder={t('gb.pickCourse')} />
          </SelectTrigger>
          <SelectContent>
            {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {!courseId ? (
        <SealEmpty icon={ClipboardList} title={t('gb.pickCourse')} />
      ) : loading ? (
        <Loading />
      ) : !data ? (
        <SealEmpty icon={ClipboardList} title={t('c.noData')} />
      ) : data.students.length === 0 ? (
        <SealEmpty icon={Users} title={t('c.noData')} />
      ) : data.quizzes.length === 0 ? (
        <div className="space-y-4">
          <SealEmpty icon={HelpCircle} title={t('gb.noQuizzes')} />
          <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
            <div className="px-4 pt-4"><p className="eyebrow">{t('n.students')}</p></div>
            <table className="w-full text-sm min-w-[560px]">
              <thead><tr className="border-b text-left">
                <TH className="pl-4">{t('c.name')}</TH>
                <TH>{t('st.myProgress')}</TH>
                <TH>{t('gb.time')}</TH>
                <TH>{t('n.certificates')}</TH>
              </tr></thead>
              <tbody className="divide-y">
                {data.students.map((st) => (
                  <tr key={st.id} className="hover:bg-secondary/40 transition-colors">
                    <td className="px-4 py-3 max-w-[200px]"><p className="font-medium truncate">{st.name}</p><p className="text-xs text-muted-foreground truncate">{st.email}</p></td>
                    <td className="px-4 py-3 w-36"><Progress value={st.progress} /><span className="text-xs text-muted-foreground tnum">{st.progress}%</span></td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tnum">{fmtTime(st.time_spent)}</td>
                    <td className="px-4 py-3">{st.certificate ? <Badge className="bg-emerald-600 rounded-full"><Check className="h-3.5 w-3.5" /></Badge> : <span className="text-muted-foreground">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent></Card>
        </div>
      ) : (
        <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
          <div className="px-4 pt-4"><p className="eyebrow">{t('n.students')} · {t('n.quizzes')}</p></div>
          <table className="w-full text-sm min-w-[720px]" data-testid="gradebook-table">
            <thead><tr className="border-b text-left">
              <TH className="pl-4 sticky left-0 bg-card min-w-[180px]">{t('c.name')}</TH>
              {data.quizzes.map((q) => (
                <th key={q.id} className="px-3 py-3 font-medium text-center min-w-[110px]" title={q.title}>
                  <span className="block truncate max-w-[110px] mx-auto">{q.title}</span>
                  <span className="block text-[10px] font-normal text-muted-foreground">{q.kind === 'final' ? t('qz.kindFinal') : q.kind === 'periodic' ? t('qz.kindPeriodic') : t('qz.kindExercise')}</span>
                </th>
              ))}
              <TH>{t('st.myProgress')}</TH>
              <TH className="whitespace-nowrap">{t('gb.time')}</TH>
              <TH className="text-center">{t('n.certificates')}</TH>
            </tr></thead>
            <tbody className="divide-y">
              {data.students.map((st) => (
                <tr key={st.id} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3 sticky left-0 bg-card max-w-[200px]"><p className="font-medium truncate">{st.name}</p><p className="text-xs text-muted-foreground truncate">{st.email}</p></td>
                  {data.quizzes.map((q) => {
                    const sc = st.best[q.id]
                    const pass = typeof sc === 'number' && sc >= q.passing
                    return (
                      <td key={q.id} className="px-3 py-3 text-center">
                        {typeof sc === 'number' ? (
                          <Badge variant="outline" className={`rounded-full tnum ${pass ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/40' : 'bg-amber-500/10 text-amber-600 border-amber-500/40'}`} data-testid={`gb-score-${q.id}`}>
                            {sc}%
                          </Badge>
                        ) : <span className="text-muted-foreground/50">—</span>}
                      </td>
                    )
                  })}
                  <td className="px-4 py-3 w-32"><Progress value={st.progress} /><span className="text-xs text-muted-foreground tnum">{st.progress}%</span></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap tnum">{fmtTime(st.time_spent)}</td>
                  <td className="px-4 py-3 text-center">{st.certificate ? <Badge className="bg-emerald-600 rounded-full"><Check className="h-3.5 w-3.5" /></Badge> : <span className="text-muted-foreground">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
      {data && data.quizzes.length > 0 && data.students.length > 0 && (
        <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />{t('gb.passed')}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />{t('gb.belowPass')}</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40 inline-block" />{t('gb.noAttempt')}</span>
        </p>
      )}
    </div>
  )
}

// ─── Ganhos ──────────────────────────────────────────────────
// v2.32: o formador só VÊ o LÍQUIDO — a comissão da plataforma (20/25% ·
// 10%+10% instituição) já foi retirada antes do crédito no ledger.
export function InstructorEarnings() {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const [pays, setPays] = useState<(Record<string, unknown>)[] | null>(null)
  // v2.31: comissões — ledger com a repartição real (cursos + materiais)
  const [ledger, setLedger] = useState<(Record<string, unknown>)[] | null>(null)
  // v2.32: saldo para saque (líquido − reservas)
  const [wd, setWd] = useState<WithdrawOverview | null>(null)
  const verified = Boolean((profile as (Profile & { verified?: boolean }) | null)?.verified)
  const myId = String(profile?.id || '')

  useEffect(() => {
    api.view<Record<string, unknown>[]>('payments_full').then((r) => {
      setPays((r.data || []).filter((p) => p.status === 'approved'))
    }).catch(() => setPays([]))
    api.view<Record<string, unknown>[]>('earnings_full').then((r) => setLedger((r.data || []) as Record<string, unknown>[])).catch(() => setLedger([]))
    api.view<WithdrawOverview>('wd_overview').then((r) => setWd(r.data || null)).catch(() => setWd(null))
  }, [profile])

  if (!pays || !ledger || !wd) return <Loading />
  // só as linhas em que EU sou o formador (linhas de membros da instituição
  // que eu gerencio aparecem em Admin → Comissões, não no meu ganho pessoal)
  const myRows = ledger.filter((l) => String(l.instructor_id) === myId)
  const myNet = myRows.reduce((s, l) => s + Number(l.instructor_amount || 0), 0)
  // líquido por pagamento ( lookup no ledger pelo payment_id)
  const netByPayment = new Map<string, number>()
  for (const l of myRows) if (l.payment_id) netByPayment.set(String(l.payment_id), Number(l.instructor_amount || 0))
  const s = wd.summary
  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-earnings">
      <PageHead eyebrow={t('n.instructorArea')} title={t('n.earnings')} />
      {/* v2.32: herói = saldo disponível para saque (líquido) — banda de tinta */}
      <div className="carsai-panel-ink p-5 flex flex-wrap items-center gap-4">
        <span className="w-12 h-12 rounded-full grid place-items-center bg-[oklch(1_0_0/10%)] shrink-0"><Wallet className="w-6 h-6 text-[color:var(--gold)]" /></span>
        <div className="flex-1 min-w-40">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('wd.available')}</p>
          <p className="stat-num text-3xl mt-1 text-[color:var(--ink-text)]" data-testid="wd-available">{fmtMoney(s.available)}</p>
          {s.institution_total > 0 && <p className="text-[11px] text-[color:var(--ink-muted)] mt-1 tnum">{t('wd.instCommission')}: {fmtMoney(s.institution_total)}</p>}
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 rounded-full" onClick={() => navigate('instructor/withdrawals')} data-testid="go-withdrawals"><Banknote className="w-4 h-4 mr-1.5" /> {t('wd.cta')}</Button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <DashStat icon={Wallet} label={t('wd.netTotal')} value={fmtMoney(myNet)} tone="violet" />
        <DashStat icon={BookOpen} label={t('n.enrollments')} value={pays.length} />
        <DashStat icon={Clock} label={t('wd.pendingSum')} value={fmtMoney(s.reserved)} tone="amber" />
        <DashStat icon={CheckCircle2} label={t('wd.paidSum')} value={fmtMoney(s.paid_total)} tone="green" />
      </div>
      {/* v2.31: regra de comissões pessoal (20/25% independente · 10%+10% instituição) */}
      <Card className="py-0 border-primary/20 bg-primary/5 carsai-surface"><CardContent className="p-4">
        <p className="text-sm font-semibold flex items-center gap-1.5"><Percent className="w-4 h-4 text-primary" /> {t('wd.rulesTitle')}</p>
        <p className="text-xs text-muted-foreground mt-1">{t('wd.rulesBody')}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{verified ? t('cm.rulesVerified') : t('cm.rulesUnverified')}</p>
      </CardContent></Card>
      {/* v2.32: tabela de inscrições mostra o LÍQUIDO em destaque (bruto só como referência ténue) */}
      <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
        <div className="px-4 pt-4"><p className="eyebrow">{t('n.earnings')}</p></div>
        <table className="w-full text-sm">
          <thead><tr className="border-b text-left">
            <TH className="pl-4">{t('c.date')}</TH>
            <TH>{t('r.student')}</TH>
            <TH>{t('n.courses')}</TH>
            <TH>{t('st.method')}</TH>
            <TH className="text-right pr-4">{t('wd.netCol')}</TH>
          </tr></thead>
          <tbody className="divide-y">
            {pays.map((p, i) => {
              const net = netByPayment.get(String(p.id))
              const gross = Number(p.amount || 0)
              return (
                <tr key={i} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3 text-xs tnum">{fmtDate(String(p.created_at))}</td>
                  <td className="px-4 py-3">{String(p.user_name || '—')}</td>
                  <td className="px-4 py-3">{String(p.course_title || '—')}</td>
                  <td className="px-4 py-3">{String(p.method || '—')}</td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-semibold text-emerald-600 tnum">{fmtMoney(net ?? gross, String(p.currency || 'MZN'))}</span>
                    {net != null && net !== gross && <span className="ml-1.5 text-[11px] text-muted-foreground line-through tnum">{fmtMoney(gross, String(p.currency || 'MZN'))}</span>}
                  </td>
                </tr>
              )
            })}
            {pays.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">{t('c.noData')}</td></tr>}
          </tbody>
        </table>
      </CardContent></Card>
      {/* v2.31: últimas repartições (ledger) — líquido em destaque */}
      {myRows.length > 0 && (
        <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
          <div className="px-4 py-3 border-b bg-secondary/40 text-sm font-medium">{t('cm.recentSplits')}</div>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left">
              <TH className="pl-4">{t('c.date')}</TH>
              <TH>{t('cm.item')}</TH>
              <TH className="text-right pr-4">{t('wd.netCol')}</TH>
            </tr></thead>
            <tbody className="divide-y">
              {myRows.slice(0, 15).map((l) => (
                <tr key={String(l.id)} className="hover:bg-secondary/40 transition-colors">
                  <td className="px-4 py-3 text-xs tnum">{fmtDate(String(l.created_at))}</td>
                  <td className="px-4 py-3">{String(l.course_title || l.material_title || '—')}</td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-600 tnum">{fmtMoney(Number(l.instructor_amount), String(l.currency || 'MZN'))} <span className="text-[10px] font-normal text-muted-foreground">({Number(l.instructor_pct)}%)</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent></Card>
      )}
    </div>
  )
}

// ─── Saques (v2.32) ──────────────────────────────────────────
// O formador regista métodos de pagamento (auto = carteiras móveis ·
// manual = banco/outro), pede o levantamento do LÍQUIDO disponível e
// acompanha o histórico — cada pedido é aprovado pelo administrador.
const WD_STATUS: Record<string, { cls: string; key: string }> = {
  pending: { cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400', key: 'wd.stPending' },
  approved: { cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-400', key: 'wd.stApproved' },
  paid: { cls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', key: 'wd.stPaid' },
  rejected: { cls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400', key: 'wd.stRejected' },
}

export function InstructorWithdrawals() {
  const { t } = useI18n()
  const [ov, setOv] = useState<WithdrawOverview | null>(null)
  const [busy, setBusy] = useState(false)
  const [dlgMethod, setDlgMethod] = useState(false)
  const [dlgReq, setDlgReq] = useState(false)
  // formulário de método
  const [mKind, setMKind] = useState('mpesa')
  const [mLabel, setMLabel] = useState('')
  const [mHolder, setMHolder] = useState('')
  const [mAccount, setMAccount] = useState('')
  // formulário de pedido
  const [rAmount, setRAmount] = useState('')
  const [rMethod, setRMethod] = useState('')
  const [rNote, setRNote] = useState('')

  const load = useCallback(() => {
    api.view<WithdrawOverview>('wd_overview').then((r) => setOv(r.data || null)).catch(() => setOv(null))
  }, [])
  useEffect(() => { load() }, [load])

  if (!ov) return <Loading />
  const s = ov.summary
  const kindLabel = (k: string) => t(`wd.kind_${k}`)

  const saveMethod = async () => {
    if (!mHolder.trim() || !mAccount.trim()) return toast.error(t('wd.needMethodData'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'payout_methods',
        payload: { kind: mKind, label: mLabel.trim() || null, holder_name: mHolder.trim(), account: mAccount.trim(), is_default: ov.methods.length === 0 },
      })
      toast.success(t('c.saved'))
      setDlgMethod(false); setMLabel(''); setMHolder(''); setMAccount('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const removeMethod = async (m: PayoutMethod) => {
    if (!(await askConfirm({ message: t('wd.confirmDelMethod').replace('{name}', m.label || kindLabel(m.kind)) }))) return
    setBusy(true)
    try {
      await api.data({ op: 'delete', table: 'payout_methods', filters: [{ op: 'eq', col: 'id', val: m.id }] })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const makeDefault = async (m: PayoutMethod) => {
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'payout_methods', filters: [{ op: 'eq', col: 'id', val: m.id }], payload: { is_default: true } })
      for (const o of ov.methods) {
        if (o.id !== m.id && o.is_default) {
          await api.data({ op: 'update', table: 'payout_methods', filters: [{ op: 'eq', col: 'id', val: o.id }], payload: { is_default: false } })
        }
      }
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const requestWd = async () => {
    const amount = Number(rAmount)
    if (!amount || amount <= 0) return toast.error(t('wd.needAmount'))
    if (!rMethod) return toast.error(t('wd.needMethodPick'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'withdrawals',
        payload: { amount, method_id: rMethod, note: rNote.trim() || null },
      })
      toast.success(t('wd.sent'))
      setDlgReq(false); setRAmount(''); setRNote(''); setRMethod('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-withdrawals">
      <PageHead eyebrow={t('n.instructorArea')} title={t('wd.title')} sub={t('wd.subtitle')} />

      <div className="grid grid-cols-3 gap-4">
        <DashStat icon={Wallet} label={t('wd.available')} value={fmtMoney(s.available)} tone="green" />
        <DashStat icon={Clock} label={t('wd.pendingSum')} value={fmtMoney(s.reserved)} tone="amber" />
        <DashStat icon={CheckCircle2} label={t('wd.paidSum')} value={fmtMoney(s.paid_total)} tone="violet" />
      </div>

      <Card className="py-0 border-primary/20 bg-primary/5 carsai-surface"><CardContent className="p-4">
        <p className="text-sm font-semibold flex items-center gap-1.5"><Percent className="w-4 h-4 text-primary" /> {t('wd.rulesTitle')}</p>
        <p className="text-xs text-muted-foreground mt-1">{t('wd.rulesBody')}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{t('wd.minHint').replace('{min}', String(s.min_amount)).replace('{avail}', fmtMoney(s.available))}</p>
      </CardContent></Card>

      {/* métodos de pagamento */}
      <Card className="py-0 carsai-surface"><CardContent className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg">{t('wd.methods')}</h3>
            <p className="text-xs text-muted-foreground">{t('wd.methodsHint')}</p>
          </div>
          <Button size="sm" className="rounded-full" onClick={() => setDlgMethod(true)} data-testid="wd-add-method"><Plus className="w-4 h-4 mr-1" /> {t('wd.addMethod')}</Button>
        </div>
        {ov.methods.length === 0 ? (
          <p className="text-sm text-muted-foreground mt-4">{t('wd.noMethods')}</p>
        ) : (
          <div className="mt-4 space-y-2">
            {ov.methods.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border px-3 py-2.5 hover:border-primary/30 transition-colors" data-testid="wd-method">
                <span className="w-9 h-9 rounded-full bg-primary/10 text-primary grid place-items-center shrink-0">
                  {m.mode === 'auto' ? <Smartphone className="w-4.5 h-4.5" /> : <Landmark className="w-4.5 h-4.5" />}
                </span>
                <div className="flex-1 min-w-40">
                  <p className="text-sm font-medium leading-tight">
                    {m.label || kindLabel(m.kind)}
                    <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px] rounded-full">{m.mode === 'auto' ? t('wd.modeAuto') : t('wd.modeManual')}</Badge>
                    {m.is_default && <Badge className="ml-1 h-5 px-1.5 text-[10px] rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{t('wd.isDefault')}</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground tnum" dir="ltr">{kindLabel(m.kind)} · {m.holder_name} · {m.account}</p>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {!m.is_default && <Button size="sm" variant="outline" className="h-8 rounded-full" disabled={busy} onClick={() => void makeDefault(m)}>{t('wd.setDefault')}</Button>}
                  <Button size="sm" variant="outline" className="h-8 text-rose-500 rounded-full" disabled={busy} onClick={() => void removeMethod(m)}><Trash2 className="w-3.5 h-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent></Card>

      {/* CTA pedir saque */}
      <Button size="lg" className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700" disabled={s.available < s.min_amount || ov.methods.length === 0} onClick={() => { setRMethod(ov.methods.find((m) => m.is_default)?.id || ov.methods[0]?.id || ''); setDlgReq(true) }} data-testid="wd-request">
        <Banknote className="w-5 h-5 mr-2" /> {t('wd.request')} — {fmtMoney(s.available)}
      </Button>

      {/* histórico */}
      <Card className="py-0 overflow-x-auto carsai-surface"><CardContent className="p-0">
        <div className="px-4 py-3 border-b bg-secondary/40 text-sm font-medium">{t('wd.history')}</div>
        {ov.withdrawals.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{t('wd.noWithdrawals')}</p>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left">
              <TH className="pl-4">{t('c.date')}</TH>
              <TH className="text-right">{t('c.amount')}</TH>
              <TH>{t('wd.method')}</TH>
              <TH>{t('c.status')}</TH>
              <TH>{t('wd.reference')}</TH>
            </tr></thead>
            <tbody className="divide-y">
              {ov.withdrawals.map((w) => {
                const st = WD_STATUS[w.status] || WD_STATUS.pending
                return (
                  <tr key={w.id} className="hover:bg-secondary/40 transition-colors" data-testid="wd-row">
                    <td className="px-4 py-3 text-xs tnum">{fmtDate(w.created_at)}</td>
                    <td className="px-4 py-3 text-right font-semibold tnum">{fmtMoney(w.amount, w.currency)}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="mr-1.5 h-5 px-1.5 text-[10px] rounded-full">{w.method_mode === 'auto' ? t('wd.modeAuto') : t('wd.modeManual')}</Badge>
                      <span className="text-xs">{w.method_details}</span>
                    </td>
                    <td className="px-4 py-3"><Badge variant="secondary" className={`rounded-full ${st.cls}`}>{t(st.key)}</Badge>
                      {w.admin_note && <span className="block text-[11px] text-muted-foreground mt-0.5">{w.admin_note}</span>}
                    </td>
                    <td className="px-4 py-3 text-xs tnum" dir="ltr">{w.reference || w.note || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </CardContent></Card>

      {/* diálogo: adicionar método */}
      <Dialog open={dlgMethod} onOpenChange={setDlgMethod}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{t('wd.addMethod')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>{t('wd.kind')}</Label>
              <Select value={mKind} onValueChange={setMKind}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mpesa">{t('wd.kind_mpesa')} ({t('wd.modeAuto')})</SelectItem>
                  <SelectItem value="emola">{t('wd.kind_emola')} ({t('wd.modeAuto')})</SelectItem>
                  <SelectItem value="mkesh">{t('wd.kind_mkesh')} ({t('wd.modeAuto')})</SelectItem>
                  <SelectItem value="bank">{t('wd.kind_bank')} ({t('wd.modeManual')})</SelectItem>
                  <SelectItem value="other">{t('wd.kind_other')} ({t('wd.modeManual')})</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>{t('wd.labelOpt')}</Label><Input value={mLabel} onChange={(e) => setMLabel(e.target.value)} placeholder={t('wd.labelPh')} /></div>
            <div className="space-y-1.5"><Label>{t('wd.holder')}</Label><Input value={mHolder} onChange={(e) => setMHolder(e.target.value)} placeholder={t('wd.holderPh')} /></div>
            <div className="space-y-1.5"><Label>{t('wd.account')}</Label><Input value={mAccount} onChange={(e) => setMAccount(e.target.value)} placeholder={t('wd.accountPh')} dir="ltr" /></div>
            <Button className="w-full" disabled={busy} onClick={() => void saveMethod()}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* diálogo: pedir saque */}
      <Dialog open={dlgReq} onOpenChange={setDlgReq}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{t('wd.request')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="rounded-xl bg-secondary/50 px-3 py-2 text-xs text-muted-foreground">{t('wd.minHint').replace('{min}', String(s.min_amount)).replace('{avail}', fmtMoney(s.available))}</div>
            <div className="space-y-1.5"><Label>{t('wd.amount')}</Label>
              <Input type="number" min={s.min_amount} max={s.available} step="0.01" value={rAmount} onChange={(e) => setRAmount(e.target.value)} placeholder={String(s.min_amount)} dir="ltr" />
            </div>
            <div className="space-y-1.5"><Label>{t('wd.payMethod')}</Label>
              <Select value={rMethod} onValueChange={setRMethod}>
                <SelectTrigger><SelectValue placeholder={t('wd.payMethod')} /></SelectTrigger>
                <SelectContent>
                  {ov.methods.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.label || kindLabel(m.kind)} — {m.holder_name} ({m.mode === 'auto' ? t('wd.modeAuto') : t('wd.modeManual')})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>{t('wd.noteOpt')}</Label><Input value={rNote} onChange={(e) => setRNote(e.target.value)} placeholder={t('wd.notePh')} /></div>
            <Button className="w-full rounded-full bg-emerald-600 hover:bg-emerald-700" disabled={busy} onClick={() => void requestWd()} data-testid="wd-send">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('wd.sendReq')}</Button>
          </div>
        </DialogContent>
      </Dialog>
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
    <div className="max-w-4xl mx-auto space-y-6 carsai-page-in" data-testid="instructor-reviews">
      <PageHead eyebrow={t('n.instructorArea')} title={t('n.reviews')} />
      {reviews.length === 0 ? <SealEmpty icon={Star} title={t('co.noReviews')} /> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r.id} className="py-0 carsai-surface carsai-card-lift"><CardContent className="p-4">
              <div className="flex items-center gap-2">
                <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}</div>
                <p className="text-sm font-medium">{r.user_name}</p>
                <span className="text-xs text-muted-foreground">· {r.course_title}</span>
                <span className="ml-auto text-xs text-muted-foreground tnum">{fmtDate(r.created_at)}</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{r.comment}</p>
            </CardContent></Card>
          ))}
        </div>
      )}
    </div>
  )
}


// ─── v2.25: Aulas — gestão de aulas por curso (atalho directo na navegação) ───
type AsgRow = { id: string; lesson_id: string | null; due_date: string | null; opens_at: string | null; submissions_count: number; pending_count: number }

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
    // v2.169 (EM): sessão ao vivo SEM data é recusada (agendamento é a essência)
    const curCourse = (courses || []).find((c) => c.id === courseId)
    if (courseTypeOf(curCourse) === 'live' && !dtFromInput(lessonDialog.scheduled_input, lessonDialog.scheduled_at)) {
      toast.error(t('cty.needDate')); return
    }
    try {
      await persistLesson(courseId, lessonDialog, subsList, lessons.length, courseTypeOf(curCourse))
      toast.success(t('c.saved'))
      setLessonDialog(null)
      loadAll()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const delLesson = async (id: string) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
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

  const openNew = () => {
    setSubsList([])
    // v2.169 (EM): em curso «live» a nova aula já nasce «ao vivo» (sessão agendada)
    const curCourse = (courses || []).find((c) => c.id === courseId)
    setLessonDialog({ lesson_type: courseTypeOf(curCourse) === 'live' ? 'live' : 'video', sort_order: lessons.length + 1, is_free: false })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-lessons">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('n.lessons')}
        sub={t('ls.hint')}
        actions={
          <>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger className="w-full sm:w-64" data-testid="lessons-course-select"><SelectValue placeholder={t('ls.chooseCourse')} /></SelectTrigger>
              <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{courseTypeOf(c) === 'live' ? `${c.title} · ${t('cty.liveBadge')}` : c.title}</SelectItem>)}</SelectContent>
            </Select>
            <Button size="sm" className="rounded-full" disabled={!courseId} onClick={openNew} data-testid="lessons-add">
              <Plus className="w-4 h-4 mr-1.5" /> {t('in.addLesson')}
            </Button>
          </>
        }
      />

      {courses.length === 0 ? (
        <SealEmpty icon={BookOpen} title={t('in.noCourses')}
          action={<Button className="rounded-full" onClick={() => navigate('instructor/course-editor', { id: 'new' })}>{t('in.newCourse')}</Button>} />
      ) : !courseId ? null : lessons.length === 0 ? (
        <SealEmpty icon={ListVideo} title={t('ls.empty')} action={<Button className="rounded-full" onClick={openNew}>{t('in.addLesson')}</Button>} />
      ) : (
        <div className="space-y-2">
          {lessons.map((l, i) => (
            <div key={l.id} className="flex items-center gap-3 border rounded-xl px-3 py-2.5 flex-wrap bg-card hover:border-primary/30 transition-colors">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => move(i, -1)} className="text-muted-foreground hover:text-foreground rotate-180" aria-label="mover cima"><GripVertical className="w-3.5 h-3.5" /></button>
                <button onClick={() => move(i, 1)} className="text-muted-foreground hover:text-foreground" aria-label="mover baixo"><GripVertical className="w-3.5 h-3.5" /></button>
              </div>
              <span className="text-primary">{lessonIcon(l)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{l.title}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`lty.${l.lesson_type}`, l.lesson_type)} · <span className="tnum">{l.duration || 0}</span> min
                  {l.quiz_title ? ` · ${l.quiz_title}` : ''}
                  {l.lesson_type === 'live' && l.scheduled_at ? ` · ${fmtDateTime(l.scheduled_at)}` : ''}
                </p>
              </div>
              {/* v2.40: badge PRÉVIA (única) + badge Gratuita independentes */}
              {l.is_preview && <Badge variant="outline" className="text-[10px] rounded-full bg-primary/10 text-primary border-primary/30">{t('ls.freePreview')}</Badge>}
              {l.is_free && <Badge variant="outline" className="text-[10px] rounded-full">{t('co.free')}</Badge>}
              {l.lesson_type === 'assignment' && (() => {
                const row = asgRows.find((a) => a.lesson_id === l.id)
                return row ? (
                  <Button size="sm" variant="outline" className="h-7 text-xs rounded-full" onClick={() => navigate('instructor/assessments')}>
                    <ClipboardCheck className="w-3.5 h-3.5 mr-1" /> {t('asg.submissionsBtn').replace('{n}', String(row.submissions_count))}{row.pending_count > 0 && <span className="ml-1 rounded-full bg-primary text-primary-foreground px-1.5 text-[10px] tnum">{row.pending_count}</span>}
                  </Button>
                ) : null
              })()}
              <Button size="icon" variant="ghost" onClick={() => { setSubsList((l.subtitles as unknown as SubtitleRow[] | null) || []); setLessonDialog(l) }} aria-label={t('c.edit')}><Pencil className="w-4 h-4" /></Button>
              <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => delLesson(l.id)} aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
        </div>
      )}

      {/* v2.50 — S-1: dúvidas dos alunos neste curso (responder aqui) */}
      {courseId && <InstructorQACard courseId={courseId} />}

      <LessonDialogShared state={lessonDialog} setState={setLessonDialog} quizzes={quizzes} subsList={subsList} setSubsList={setSubsList}
        dueFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).due_date}
        opensFallback={(asgRows.find((a) => a.lesson_id === lessonDialog?.id) || {}).opens_at} onSave={saveLesson} t={t}
        courseType={courseTypeOf((courses || []).find((c) => c.id === courseId))} />
    </div>
  )
}

// ─── v2.25: Avaliações — quizzes e trabalhos do formador num só lugar ───
type QuizRow = Quiz & { course_title?: string; question_count?: number }
type AsgFullRow = { id: string; course_id: string; course_title: string; lesson_id: string | null; title: string; due_date: string | null; opens_at: string | null; lesson_title: string; submissions_count: number; pending_count: number }

export function InstructorAssessments() {
  const { t } = useI18n()
  const [tab, setTab] = useState<'quizzes' | 'assignments'>('quizzes')
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [quizzes, setQuizzes] = useState<QuizRow[] | null>(null)
  const [asgs, setAsgs] = useState<AsgFullRow[] | null>(null)
  // v2.117: aulas dos meus cursos — para associar o teste a uma aula
  // (exercício) ou definir «disponível após a aula» (periódico)
  const [lessonsAll, setLessonsAll] = useState<Lesson[]>([])
  // v2.118: orig_course_id — curso onde a linha estava ANTES do builder (ao
  // mover o teste para outro curso, o update tem de filtrar pela linha antiga,
  // senão WHERE course_id=novo não encontra nada e o update silencia-se)
  const [builder, setBuilder] = useState<null | { id?: string; course_id: string | null; orig_course_id?: string | null; title: string; passing_score: number; time_limit: number | null; questions: QuizQuestion[]; kind: QuizKind; lesson_id: string | null; after_lesson_id: string | null }>(null)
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
        // v2.117: aulas dos meus cursos (para o tipo do teste + «após a aula»)
        api.data<Lesson>({ op: 'select', table: 'lessons', filters: [{ op: 'in', col: 'course_id', val: ids }], order: { col: 'sort_order' }, limit: 2000 }),
      ]).then(([qz, ag, ls]) => {
        setLessonsAll((ls.data as unknown as Lesson[]) || [])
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
    if (q) setBuilder({ id: q.id, course_id: q.course_id, orig_course_id: q.course_id, title: q.title, passing_score: q.passing_score ?? 70, time_limit: q.time_limit ?? null, questions: [], kind: q.kind || 'exercise', lesson_id: q.lesson_id || null, after_lesson_id: q.after_lesson_id || null })
    else setBuilder({ course_id: courses[0].id, title: '', passing_score: 70, time_limit: null, questions: [], kind: 'exercise', lesson_id: null, after_lesson_id: null })
  }

  const saveBuilder = async () => {
    // v2.118: o teste EXIGE curso atribuído (é o que o torna privado do formador
    // e o que o mostra ao estudante certo) — sem selector válido não grava
    if (!builder || !builder.title || !builder.course_id) { toast.error(t(builder && !builder.title ? 'ad.quizNeedsTitle' : 'qz.courseNeeded')); return }
    setBusy(true)
    try {
      let quizId = builder.id
      // v2.117: tipo do teste — exercício liga-se a uma aula (fica como quiz DA
      // aula); periódico pode ficar bloqueado até concluírem certa aula; final
      // só abre com o curso completo. Periodic/final ficam SEM aula (lesson_id
      // null) — aparecem na secção «Avaliações do curso» do player.
      const kind = builder.kind || 'exercise'
      const qPayload = { course_id: builder.course_id, title: builder.title, passing_score: Number(builder.passing_score) || 70, time_limit: builder.time_limit ? Number(builder.time_limit) : null, kind, lesson_id: kind === 'exercise' ? (builder.lesson_id || null) : null, after_lesson_id: kind === 'periodic' ? (builder.after_lesson_id || null) : null }
      // v2.118: ao MOVER o teste de curso, o filtro de update usa o curso ORIGINAL
      // da linha (o builder.course_id já pode ser o novo destino)
      if (quizId) await api.data({ op: 'update', table: 'quizzes', filters: [{ op: 'eq', col: 'id', val: quizId }, { op: 'eq', col: 'course_id', val: builder.orig_course_id || builder.course_id }], payload: qPayload })
      else {
        const r = await api.data<Quiz>({ op: 'insert', table: 'quizzes', payload: qPayload })
        quizId = (r.data as unknown as Quiz)?.id || undefined
      }
      if (!quizId) throw new Error('quiz id')
      // v2.117: sincroniza a ligação à aula — desliga o teste de qualquer aula
      // anterior e, no exercício, transforma a aula escolhida em aula de quiz
      await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'quiz_id', val: quizId }], payload: { quiz_id: null } })
      if (kind === 'exercise' && qPayload.lesson_id) {
        await api.data({ op: 'update', table: 'lessons', filters: [{ op: 'eq', col: 'id', val: qPayload.lesson_id }], payload: { quiz_id: quizId, lesson_type: 'quiz' } })
      }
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
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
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
    <div className="max-w-5xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-assessments">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('n.assessments')}
        sub={t('av.hint')}
        actions={tab === 'quizzes' && (
          <Button size="sm" className="rounded-full" onClick={() => openBuilder()} data-testid="assessments-new-quiz">
            <Plus className="w-4 h-4 mr-1.5" /> {t('in.newQuiz')}
          </Button>
        )}
      />

      {/* separadores */}
      <div className="flex gap-2 border-b pb-px">
        <button onClick={() => setTab('quizzes')} data-testid="tab-quizzes"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 -mb-px flex items-center gap-1.5 transition-colors ${tab === 'quizzes' ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <HelpCircle className="w-4 h-4" /> {t('n.quizzes')} <span className="tnum">({quizzes.length})</span>
        </button>
        <button onClick={() => setTab('assignments')} data-testid="tab-assignments"
          className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 -mb-px flex items-center gap-1.5 transition-colors ${tab === 'assignments' ? 'border-primary text-primary bg-primary/5' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
          <ClipboardList className="w-4 h-4" /> {t('asg.pageTitle')} <span className="tnum">({asgs.length})</span>
        </button>
      </div>

      {tab === 'quizzes' && (
        quizzes.length === 0 ? <SealEmpty icon={HelpCircle} title={t('av.noQuizzes')} action={<Button className="rounded-full" onClick={() => openBuilder()}>{t('in.newQuiz')}</Button>} /> : (
          <div className="space-y-3">
            {quizzes.map((x) => (
              <Card key={x.id} className="py-0 carsai-surface carsai-card-lift"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="seal-outline w-10 h-10 shrink-0"><HelpCircle className="w-4.5 h-4.5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{x.title}</p>
                  <p className="text-xs text-muted-foreground">{x.course_title} · {x.question_count || 0} {t('ad.questionCount')} · {t('st.minRequired')}: {x.passing_score}%{x.time_limit ? ` · ${x.time_limit} min` : ''}</p>
                  {/* v2.117: tipo do teste + a aula onde aparece (ou aviso de fora das aulas) */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    <Badge variant="outline" className={`text-[10px] px-2 rounded-full ${x.kind === 'final' ? 'border-rose-500/40 text-rose-600' : x.kind === 'periodic' ? 'border-sky-500/40 text-sky-600' : 'border-primary/40 text-primary'}`} data-testid={`av-quiz-kind-${x.id}`}>
                      {t(x.kind === 'final' ? 'qz.kindFinal' : x.kind === 'periodic' ? 'qz.kindPeriodic' : 'qz.kindExercise')}
                    </Badge>
                    {x.kind === 'exercise' && x.lesson_id && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><BookOpen className="w-3 h-3" /> {lessonsAll.find((l) => l.id === x.lesson_id)?.title || t('qz.lessonMissing')}</span>
                    )}
                    {x.kind === 'periodic' && x.after_lesson_id && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Lock className="w-3 h-3" /> {t('qz.afterLessonShort')}: {lessonsAll.find((l) => l.id === x.after_lesson_id)?.title || t('qz.lessonMissing')}</span>
                    )}
                    {x.kind === 'exercise' && !x.lesson_id && (
                      <span className="text-[10px] text-amber-600 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {t('qz.noLesson')}</span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => openBuilder(x)} data-testid={`av-quiz-edit-${x.id}`}><Pencil className="w-3.5 h-3.5 mr-1.5" /> {t('c.edit')}</Button>
                  <Button size="icon" variant="ghost" className="text-rose-600" onClick={() => del(x)} aria-label={t('c.delete')} disabled={busy}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent></Card>
            ))}
          </div>
        )
      )}

      {tab === 'assignments' && (
        asgs.length === 0 ? <SealEmpty icon={ClipboardList} title={t('av.noAssignments')} /> : (
          <div className="space-y-3">
            {asgs.map((a) => (
              <Card key={a.id} className="py-0 carsai-surface carsai-card-lift"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="seal-outline w-10 h-10 shrink-0"><ClipboardList className="w-4.5 h-4.5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.course_title}{a.lesson_title ? ` · ${a.lesson_title}` : ''}</p>
                </div>
                {/* v2.117: duração do trabalho — abre em + prazo (encerra) */}
                <span className="text-xs flex items-center gap-1 text-muted-foreground tnum"><CalendarClock className="w-3.5 h-3.5" />{a.opens_at ? ` ${t('asg.opens')}: ${fmtDateTime(a.opens_at)} →` : ''}{a.due_date ? ` ${t('asg.due')}: ${fmtDateTime(a.due_date)}` : !a.opens_at ? ` ${t('asg.noWindow')}` : ''}</span>
                {a.due_date && Date.now() > new Date(a.due_date).getTime() && <Badge variant="destructive" className="text-[10px] rounded-full">{t('asg.closed')}</Badge>}
                <Button size="sm" variant={a.pending_count > 0 ? 'default' : 'outline'} className={`rounded-full ${a.pending_count > 0 ? 'bg-primary hover:bg-primary/90' : ''}`} onClick={() => openGrading(a.id)} data-testid={`av-grade-${a.id}`}>
                  <ClipboardCheck className="w-3.5 h-3.5 mr-1.5" /> {t('asg.submissionsBtn').replace('{n}', String(a.submissions_count))}
                  {a.pending_count > 0 && <span className="ml-1.5 rounded-full bg-white/25 px-1.5 text-[10px] tnum">{a.pending_count}</span>}
                </Button>
              </CardContent></Card>
            ))}
          </div>
        )
      )}

      {builder && (
        <QuizBuilder
          state={builder}
          setState={(s) => setBuilder((prev) => (s ? { ...(prev || { course_id: courses[0]?.id || '', title: '', passing_score: 70, time_limit: null, questions: [], kind: 'exercise' as QuizKind, lesson_id: null, after_lesson_id: null }), ...s } : null))}
          courses={(courses || []).map((c) => ({ id: c.id, title: c.title }))}
          lessons={lessonsAll.filter((l) => l.course_id === (builder?.course_id || ''))}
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
  const { profile } = useApp()
  const [courses, setCourses] = useState<ICourse[] | null>(null)
  const [rows, setRows] = useState<LiveRow[] | null>(null)
  const [dlg, setDlg] = useState<null | { id?: string; course_id: string; title: string; when: string; url: string }>(null)
  const [busy, setBusy] = useState(false)
  // v2.29: sala Jitsi embutida aberta por este formador
  const [embed, setEmbed] = useState<{ room: string; title: string } | null>(null)

  const load = useCallback(() => {
    Promise.all([api.view<ICourse[]>('instructor_courses'), api.view<LiveRow[]>('instructor_live')])
      .then(([c, l]) => { setCourses(c.data || []); setRows(l.data || []) })
      .catch(() => { setCourses([]); setRows([]) })
  }, [])
  useEffect(() => { load() }, [load])

  const now = Date.now()
  const upcoming = (rows || []).filter((r) => r.scheduled_at && new Date(r.scheduled_at).getTime() + Math.max(15, r.duration) * 60000 >= now)
  const past = (rows || []).filter((r) => !r.scheduled_at || new Date(r.scheduled_at).getTime() + Math.max(15, r.duration) * 60000 < now)

  // v2.169 (EM): NOVAS sessões só em cursos do TIPO «live» — cursos padrão têm
  // aulas fixas e não aceitam aulas ao vivo (o servidor também recusa). Sessões
  // antigas (de antes da separação) continuam na lista e editáveis.
  const liveCourses = (courses || []).filter((c) => courseTypeOf(c) === 'live')
  const pickerCourses = (dlg?.id && dlg.course_id && !liveCourses.some((c) => c.id === dlg.course_id))
    ? [...liveCourses, ...((courses || []).filter((c) => c.id === dlg.course_id))]
    : liveCourses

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
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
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
    <div className="max-w-5xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-live">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('n.live')}
        sub={t('live.pageHint')}
        actions={
          <Button size="sm" className="rounded-full" onClick={openNew} data-testid="live-new">
            <Plus className="w-4 h-4 mr-1.5" /> {t('live.schedule')}
          </Button>
        }
      />

      {rows.length === 0 ? (
        <SealEmpty icon={Radio} title={t('live.none')} action={<Button className="rounded-full" onClick={openNew}>{t('live.schedule')}</Button>} />
      ) : (
        <>
          <div className="space-y-3">
            <p className="carsai-label">{t('live.upcomingTitle')} <span className="tnum">({upcoming.length})</span></p>
            {upcoming.length === 0 && <p className="text-sm text-muted-foreground">{t('live.none')}</p>}
            {upcoming.map((r) => (
              <Card key={r.id} className="py-0 carsai-surface carsai-card-lift"><CardContent className="p-4 flex flex-wrap items-center gap-4">
                <span className="seal w-10 h-10 shrink-0"><Radio className="w-4.5 h-4.5" /></span>
                <div className="flex-1 min-w-52">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{r.course_title} · {r.students} {t('co.students')}</p>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 tnum"><CalendarClock className="w-3.5 h-3.5" /> {r.scheduled_at ? fmtDateTime(r.scheduled_at) : t('live.unscheduled')}</div>
                <div className="flex gap-1.5 flex-wrap">
                  {/* v2.29: abrir a sala Jitsi embutida desta aula (link meet.jit.si ou sala automática) */}
                  {jitsiRoomFor(r.id, r.live_url) && (
                    <Button size="sm" className="rounded-full" onClick={() => setEmbed({ room: jitsiRoomFor(r.id, r.live_url) as string, title: r.title })} data-testid={`live-room-${r.id}`}>
                      <Video className="w-4 h-4 mr-1.5" /> {t('live.openRoom')}
                    </Button>
                  )}
                  {r.live_url && !jitsiRoomFor(r.id, r.live_url) && (
                    <Button size="icon" variant="ghost" onClick={() => window.open(r.live_url as string, '_blank', 'noopener')} aria-label={t('live.join')} title={t('live.join')}><ExternalLink className="w-4 h-4" /></Button>
                  )}
                  {r.live_url && (
                    <Button size="icon" variant="ghost" onClick={() => copyLink(r.live_url as string)} aria-label={t('live.copyLink')} title={t('live.copyLink')}><Copy className="w-4 h-4" /></Button>
                  )}
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => notify(r)} data-testid={`live-notify-${r.id}`}>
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
              <p className="carsai-label">{t('live.pastTitle')} <span className="tnum">({past.length})</span></p>
              {past.slice(0, 12).map((r) => (
                <Card key={r.id} className="py-0 opacity-75 carsai-surface"><CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-secondary text-muted-foreground grid place-items-center shrink-0"><Radio className="w-4 h-4" /></span>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium truncate">{r.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{r.course_title}</p>
                  </div>
                  <span className="text-xs text-muted-foreground tnum">{r.scheduled_at ? fmtDateTime(r.scheduled_at) : '—'}</span>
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
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Radio className="w-4 h-4 text-primary" /> {dlg?.id ? t('c.edit') : t('live.schedule')}</DialogTitle></DialogHeader>
          {dlg && (
            <div className="space-y-4">
              <div><Label>{t('ls.course')} *</Label>
                <Select value={dlg.course_id} onValueChange={(v) => setDlg({ ...dlg, course_id: v })} disabled={!dlg.id && pickerCourses.length === 0}>
                  <SelectTrigger className="mt-1.5" data-testid="live-course"><SelectValue placeholder={t('ls.chooseCourse')} /></SelectTrigger>
                  {/* v2.169 (EM): só cursos «live» aceitam novas sessões ao vivo */}
                  <SelectContent>{pickerCourses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
                </Select>
                {!dlg.id && pickerCourses.length === 0 && <p className="text-xs text-amber-600 mt-1.5">{t('cty.liveNeedCourse')}</p>}
              </div>
              <div><Label>{t('in.lessonTitle')} *</Label>
                <Input value={dlg.title} onChange={(e) => setDlg({ ...dlg, title: e.target.value })} className="mt-1.5" data-testid="live-title" /></div>
              <div><Label>{t('live.scheduledAt')}</Label>
                <Input type="datetime-local" dir="ltr" value={dlg.when} onChange={(e) => setDlg({ ...dlg, when: e.target.value })} className="mt-1.5" data-testid="live-when" /></div>
              <div><Label>{t('live.url')}</Label>
                <Input value={dlg.url} onChange={(e) => setDlg({ ...dlg, url: e.target.value })} className="mt-1.5" placeholder="https://meet.google.com/… · https://zoom.us/j/… · https://meet.jit.si/…" dir="ltr" data-testid="live-url" />
                <p className="text-xs text-muted-foreground mt-1">{t('live.urlHint')}</p>
                {/* v2.29: sem link externo os alunos entram numa sala Jitsi embutida automática */}
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1.5"><Video className="w-3.5 h-3.5" /> {t('live.embedAutoHint')}</p></div>
              <Button className="w-full rounded-full" onClick={save} disabled={busy} data-testid="live-save"><Save className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* v2.29: sala Jitsi embutida (o formador entra como primeiro participante) */}
      <JitsiDialog open={!!embed} onClose={() => setEmbed(null)} room={embed?.room || null} displayName={profile?.full_name || null} title={embed?.title} />
    </div>
  )
}

// ─── v2.30: Perfil do formador (diferente do estudante/admin) ──
// Pedido: "As páginas deveriam ser diferentes, com funcionalidades
// diferentes, dependendo de cada área." Estatísticas de docência,
// os meus cursos, inscrições recentes + blocos comuns do perfil.
export function InstructorProfile() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const core = useProfileCore()
  const [stats, setStats] = useState<{
    total_courses: number; total_students: number; total_earnings: number; avg_rating: number
    recent: { id: string; student_name?: string; course_title?: string; created_at: string; progress?: number }[]
  } | null>(null)
  const [courses, setCourses] = useState<ICourse[] | null>(null)

  useEffect(() => {
    api.view<typeof stats>('instructor_dashboard').then((r) => setStats((r.data as typeof stats) ?? null)).catch(() => setStats(null))
    api.view<ICourse[]>('instructor_courses').then((r) => setCourses(r.data || [])).catch(() => setCourses([]))
  }, [])

  if (!core) return <Loading />

  return (
    <div className="max-w-4xl mx-auto space-y-7 carsai-page-in" data-testid="profile-page">
      <PageHead eyebrow={t('n.instructorArea')} title={t('n.profile')} />

      <ProfileIdentityCard core={core} stats={<>
        <DashStat icon={BookOpen} label={t('n.courses')} value={stats?.total_courses ?? '—'} tone="primary" />
        <DashStat icon={Users} label={t('n.students')} value={stats?.total_students ?? '—'} />
        <DashStat icon={Wallet} label={t('in.totalEarnings')} value={stats ? fmtMoney(stats.total_earnings) : '—'} tone="green" />
        <DashStat icon={Star} label={t('pf.avgRating')} value={stats?.avg_rating != null ? stats.avg_rating : '—'} tone="amber" />
        <DashStat icon={ShoppingBag} label={t('pf.cosmetics')} value={core.mine?.items?.length ?? 0} tone="amber" />
      </>} />

      {/* docência — os meus cursos com alunos/avaliação/aulas */}
      <section data-testid="profile-teaching">
        <h2 className="font-display text-xl mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5 text-primary" /> {t('pf.teaching')}</h2>
        {courses === null ? <Loading /> : courses.length === 0 ? (
          <SealEmpty icon={BookOpen} title={t('in.noCourses')} action={<Button className="rounded-full" onClick={() => navigate('instructor/courses')}><Plus className="w-4 h-4 mr-1.5" /> {t('in.newCourse')}</Button>} />
        ) : (
          <div className="space-y-2.5">
            {courses.slice(0, 6).map((c) => (
              <Card key={c.id} className="py-0 carsai-surface carsai-card-lift">
                <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium line-clamp-1">{c.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 tnum">
                      {c.total_students ?? 0} {t('n.students').toLowerCase()} · {(c.total_lessons ?? 0)} {t('n.lessons').toLowerCase()} · <Star className="inline h-3.5 w-3.5 text-[color:var(--gold)]" aria-hidden /> {c.rating ?? 0}
                    </p>
                  </div>
                  <Badge variant={c.status === 'published' ? 'default' : 'secondary'} className={`rounded-full shrink-0 ${c.status === 'published' ? 'bg-emerald-600' : ''}`}>{t(`s.${c.status || 'draft'}`)}</Badge>
                  <Button size="sm" variant="outline" className="rounded-full shrink-0" onClick={() => navigate('instructor/courses')}>{t('ad.manageCourses')}</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* inscrições recentes nos meus cursos */}
      <section data-testid="profile-recent-enroll">
        <h2 className="font-display text-xl mb-3 flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> {t('pf.recentEnroll')}</h2>
        {!stats?.recent?.length ? <SealEmpty icon={Users} title={t('c.noData')} /> : (
          <div className="space-y-2.5">
            {stats.recent.slice(0, 5).map((e) => (
              <Card key={e.id} className="py-0 carsai-surface">
                <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                  <span className="w-9 h-9 rounded-full bg-primary/10 text-primary grid place-items-center font-bold text-xs uppercase shrink-0">{(e.student_name || 'A').charAt(0)}</span>
                  <div className="flex-1 min-w-40">
                    <p className="text-sm font-medium truncate">{e.student_name || '—'}</p>
                    <p className="text-xs text-muted-foreground truncate">{e.course_title || '—'}</p>
                  </div>
                  <span className="text-xs text-muted-foreground shrink-0 tnum">{fmtDate(e.created_at)}</span>
                  <Button size="sm" variant="outline" className="rounded-full shrink-0" onClick={() => navigate('instructor/students')}>{t('n.students')}</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <MyCosmeticsSection core={core} />
      <CollectionsSection certs={core.certs} pathCerts={core.pathCerts} badges={core.badges} />
      <ProfileEditCard core={core} shopHref="student/shop" />
    </div>
  )
}

// ─── v2.50 — S-1: dúvidas dos alunos (Q&A) — cartão no gestor de aulas ──
type QACourseRow = {
  id: string; lesson_id: string; lesson_title?: string; question: string
  answer: string | null; answered_at: string | null; created_at: string
  user_name: string; user_avatar: string | null
  // v2.90: moderação IA (presentes com include_hidden=1)
  hidden?: boolean; mod_source?: string | null; mod_reason?: string | null
}

export function InstructorQACard({ courseId }: { courseId: string }) {
  const { t } = useI18n()
  const [rows, setRows] = useState<QACourseRow[] | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  // v2.51 — B-5: sugestão de resposta do CarsaiBot (RAG + IA)
  const [suggestId, setSuggestId] = useState<string | null>(null)
  // v2.90: ver também as ocultas/sinalizadas pela IA (dono do curso)
  const [showFlagged, setShowFlagged] = useState(false)

  const load = useCallback((cid: string, flagged: boolean) => {
    if (!cid) return
    api.view<QACourseRow[]>('lesson_qa_list', flagged ? { course_id: cid, include_hidden: '1' } : { course_id: cid })
      .then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])
  useEffect(() => { load(courseId, showFlagged) }, [courseId, showFlagged, load])

  const suggest = async (row: QACourseRow) => {
    setSuggestId(row.id)
    try {
      const r = await fetch('/api/qa-suggest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ qa_id: row.id }) })
      const j = await r.json() as { error?: string; suggestion?: string; source?: string }
      if (!r.ok || j.error) throw new Error(j.error || t('c.error'))
      setDrafts((d) => ({ ...d, [row.id]: j.suggestion || '' }))
      toast.success(j.source === 'material' ? t('qa.suggestFromMaterial') : t('qa.suggestOk'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setSuggestId(null) }
  }

  const answer = async (row: QACourseRow) => {
    const text = (drafts[row.id] ?? row.answer ?? '').trim()
    if (!text) return
    setBusyId(row.id)
    try {
      await api.data({ op: 'update', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: { answer: text } })
      toast.success(t('qa.answeredToast'))
      load(courseId, showFlagged)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  // v2.90: reverter o ocultamento (IA ou manual) — o requisito do curso pode mostrar de novo
  const unhide = async (row: QACourseRow) => {
    setBusyId(row.id)
    try {
      await api.data({ op: 'update', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: row.id }], payload: { hidden: false } })
      toast.success(t('qaMod.shownToast'))
      load(courseId, showFlagged)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  const unanswered = (rows || []).filter((r) => !r.answer && !r.hidden).length
  const flagged = (rows || []).filter((r) => r.hidden && r.mod_source === 'ai').length

  return (
    <Card className="py-0 carsai-surface" data-testid="instructor-qa">
      <CardContent className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base flex items-center gap-2"><MessageCircleQuestion className="w-4 h-4 text-primary" /> {t('qa.instructorTitle')}</h2>
          <div className="flex items-center gap-2">
            {flagged > 0 && <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[11px] rounded-full" data-testid="qa-ai-flagged-badge">{t('qa.aiBadge').replace('{n}', String(flagged))}</Badge>}
            {unanswered > 0 && <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/30 text-[11px] rounded-full" data-testid="qa-unanswered">{t('qa.unansweredBadge').replace('{n}', String(unanswered))}</Badge>}
            <Button size="sm" variant={showFlagged ? 'default' : 'ghost'} className="h-7 text-[11px] rounded-full" onClick={() => setShowFlagged((v) => !v)} data-testid="qa-toggle-flagged">
              {showFlagged ? <EyeOff className="w-3 h-3 mr-1" /> : <Eye className="w-3 h-3 mr-1" />} {showFlagged ? t('qa.aiHideFlagged') : t('qa.aiShowFlagged')}
            </Button>
          </div>
        </div>
        {rows === null ? <Loading /> : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground py-1">{t('qa.instructorEmpty')}</p>
        ) : (
          <div className="space-y-3 max-h-[26rem] overflow-y-auto pr-1">
            {rows.map((r) => (
              <div key={r.id} className={`rounded-2xl border p-3 space-y-2 ${r.hidden ? 'border-rose-500/40 bg-rose-500/5' : r.answer ? 'bg-secondary/30' : 'border-amber-500/40 bg-amber-500/5'}`}>
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-primary/10 text-primary grid place-items-center text-xs font-bold shrink-0">{(r.user_name || 'E').slice(0, 1).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground truncate">{r.user_name || 'Estudante'} · {r.lesson_title || '—'} · {fmtDate(r.created_at)}</p>
                    <p className={`text-sm mt-0.5 break-words ${r.hidden ? 'line-through decoration-rose-400/60' : ''}`}>{r.question}</p>
                    {r.hidden && r.mod_source === 'ai' && (
                      <p className="text-[11px] mt-1 text-amber-600 flex items-center gap-1" data-testid={`qa-ai-flag-${r.id}`}><Wand2 className="w-3 h-3" /> {t('qa.aiFlag')}{r.mod_reason ? ` — ${r.mod_reason}` : ''}</p>
                    )}
                    {r.hidden && <Button size="sm" variant="outline" className="h-6 text-[11px] mt-1.5" disabled={busyId === r.id} onClick={() => void unhide(r)} data-testid={`qa-unhide-${r.id}`}><Eye className="w-3 h-3 mr-1" /> {t('qa.aiUnhide')}</Button>}
                  </div>
                </div>
                <Textarea
                  value={drafts[r.id] ?? r.answer ?? ''}
                  onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                  placeholder={t('qa.answerPlaceholder')}
                  className="min-h-[56px] text-sm"
                  data-testid={`qa-reply-${r.id}`}
                />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  {r.answer
                    ? <p className="text-[11px] text-emerald-600 flex items-center gap-1 tnum"><CheckCircle2 className="w-3 h-3" /> {t('qa.answered')} · {r.answered_at ? fmtDate(r.answered_at) : ''}</p>
                    : (
                      <Button size="sm" variant="ghost" className="h-7 text-[11px] rounded-full text-primary" disabled={suggestId === r.id}
                        onClick={() => void suggest(r)} data-testid={`qa-suggest-${r.id}`} title={t('qa.suggestTitle')}>
                        {suggestId === r.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Wand2 className="w-3 h-3 mr-1" />} {t('qa.suggest')}
                      </Button>
                    )}
                  <Button size="sm" variant={r.answer ? 'outline' : 'default'} className="rounded-full" disabled={busyId === r.id || !(drafts[r.id] ?? r.answer ?? '').trim()} onClick={() => answer(r)} data-testid={`qa-send-${r.id}`}>
                    {busyId === r.id ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Send className="w-3.5 h-3.5 mr-1.5" />} {t('qa.reply')}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ─── v2.50 — S-4: Relatórios do formador (retenção, quizzes, aulas + CSV) ──
type RepCourse = { course_id: string; title: string; status: string; enrollments: number; completed: number; completion_rate: number; avg_progress: number; avg_rating: number | null; reviews_count: number; ratings_count: number; satisfaction: number | null }
type RepQuiz = { quiz_id: string; title: string; course_title: string; attempts: number; avg_score: number | null; pass_rate: number | null }
type RepLesson = { lesson_id: string; title: string; course_title: string; started: number; completions: number; time_total_min: number; time_avg_min: number | null; abandon: number | null; ratings_up: number; ratings_down: number; satisfaction: number | null }
type RepData = { summary: { courses: number; students: number; enrollments: number; completed: number }; perCourse: RepCourse[]; perQuiz: RepQuiz[]; perLesson: RepLesson[] }

/** v2.50: exportação CSV no cliente (com BOM p/ Excel e ; como separador PT) */
function downloadCsv(filename: string, headers: string[], rows: (string | number | null)[][]) {
  const esc = (v: string | number | null) => {
    const s = String(v ?? '')
    return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = '\uFEFF' + [headers.map(esc).join(';'), ...rows.map((r) => r.map(esc).join(';'))].join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function InstructorReports() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [data, setData] = useState<RepData | null>(null)
  const [err, setErr] = useState(false)
  // v2.69 — X-1: curso com CSV em curso (feedback de carregamento por linha)
  const [csvCourse, setCsvCourse] = useState<string | null>(null)

  useEffect(() => {
    api.view<RepData>('instructor_reports').then((r) => setData(r.data || null)).catch(() => setErr(true))
  }, [])

  if (err) return <SealEmpty icon={Table2} title={t('rp.error')} />
  if (!data) return <Loading />

  return (
    <div className="max-w-5xl mx-auto space-y-7 carsai-page-in" data-testid="instructor-reports">
      <PageHead
        eyebrow={t('n.instructorArea')}
        title={t('rp.title')}
        sub={t('rp.hint')}
        actions={
          /* v2.53 — V-4: versão imprimível (PDF via Imprimir do navegador) */
          <Button variant="outline" className="rounded-full" onClick={() => navigate('reports/print')} data-testid="reports-print">
            <Printer className="w-4 h-4 mr-1.5" /> {t('rp.print')}
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <DashStat icon={BookOpen} label={t('rp.courses')} value={String(data.summary.courses)} />
        <DashStat icon={Users} label={t('rp.students')} value={String(data.summary.students)} />
        <DashStat icon={GraduationCap} label={t('rp.enrollments')} value={String(data.summary.enrollments)} />
        <DashStat icon={CheckCircle2} label={t('rp.completed')} value={String(data.summary.completed)} />
      </div>

      {/* retenção por curso */}
      <Card className="py-0 carsai-surface">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> {t('rp.retention')}</h2>
            <Button size="sm" variant="outline" className="rounded-full" onClick={() => downloadCsv('carsai-cursos.csv',
              [t('rp.thCourse'), t('rp.thStatus'), t('rp.thEnrollments'), t('rp.thCompleted'), t('rp.thRate'), t('rp.thProgress'), t('rp.thRating'), t('rp.thSatisfaction')],
              data.perCourse.map((c) => [c.title, c.status, c.enrollments, c.completed, `${c.completion_rate}%`, `${c.avg_progress}%`, c.avg_rating ?? '', c.satisfaction != null ? `${c.satisfaction}%` : '']))}
              data-testid="csv-courses">
              <Download className="w-3.5 h-3.5 mr-1.5" /> CSV
            </Button>
          </div>
          {data.perCourse.length === 0 ? <p className="text-xs text-muted-foreground py-2">{t('rp.noCourses')}</p> : (
            <div className="space-y-2">
              {data.perCourse.map((c) => (
                <div key={c.course_id} className="rounded-2xl border p-3 flex flex-wrap items-center gap-3 hover:border-primary/30 transition-colors" data-testid="rp-course-row">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {t('rp.thEnrollments')}: {c.enrollments} · {t('rp.thCompleted')}: {c.completed} · <Star className="inline h-3.5 w-3.5 text-[color:var(--gold)]" aria-hidden /> {c.avg_rating ?? '—'} ({c.reviews_count})
                      {c.satisfaction != null && <span className="inline-flex items-center gap-0.5 text-emerald-600" title={t('rp.thSatisfaction')}> · <ThumbsUp className="w-3 h-3" /> {c.satisfaction}%</span>}
                    </p>
                  </div>
                  <div className="w-40">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1"><span>{t('rp.thRate')}</span><span className="tnum">{c.completion_rate}%</span></div>
                    <Progress value={c.completion_rate} className="h-1.5" />
                  </div>
                  <div className="w-40">
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1"><span>{t('rp.thProgress')}</span><span className="tnum">{c.avg_progress}%</span></div>
                    <Progress value={c.avg_progress} className="h-1.5" />
                  </div>
                  {/* v2.69 — X-1: exportação de matrículas/progresso deste curso */}
                  <Button
                    size="sm" variant="ghost" className="rounded-full" disabled={csvCourse === c.course_id}
                    data-testid={`rp-course-csv-${c.course_id}`}
                    title={t('rp.csvCourse')}
                    onClick={async () => {
                      setCsvCourse(c.course_id)
                      try {
                        const r = await api.view<{ student: string; email: string; enrolled_at: string; progress: number; completed: boolean; completed_at: string; quiz_attempts: number; best_score: number | null; certificate: string }[]>('instructor_course_students', { course_id: c.course_id })
                        downloadCsv(`carsai-${(c.title || 'curso').toLowerCase().replace(/[^a-z0-9]+/gi, '-').slice(0, 40)}-alunos.csv`,
                          [t('rp.csvStudent'), t('rp.csvEmail'), t('rp.csvEnrolled'), t('rp.thProgress'), t('rp.csvCompleted'), t('rp.csvCompletedAt'), t('rp.csvQuizzes'), t('rp.csvBest'), t('rp.csvCert')],
                          (r.data || []).map((s) => [s.student, s.email, s.enrolled_at, `${s.progress}%`, s.completed ? t('c.yes') : t('c.no'), s.completed_at, s.quiz_attempts, s.best_score ?? '', s.certificate]))
                      } catch { toast.error(t('rp.error')) } finally { setCsvCourse(null) }
                    }}
                  >
                    {csvCourse === c.course_id ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-1.5" />} CSV
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* médias por quiz */}
        <Card className="py-0 carsai-surface">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base flex items-center gap-2"><HelpCircle className="w-4 h-4 text-primary" /> {t('rp.quizzes')}</h2>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => downloadCsv('carsai-quizzes.csv',
                [t('rp.thQuiz'), t('rp.thCourse'), t('rp.thAttempts'), t('rp.thAvgScore'), t('rp.thPassRate')],
                data.perQuiz.map((q) => [q.title, q.course_title, q.attempts, q.avg_score ?? '', q.pass_rate != null ? `${q.pass_rate}%` : '']))}
                data-testid="csv-quizzes">
                <Download className="w-3.5 h-3.5 mr-1.5" /> CSV
              </Button>
            </div>
            {data.perQuiz.length === 0 ? <p className="text-xs text-muted-foreground py-2">{t('rp.noQuizzes')}</p> : (
              <div className="space-y-2">
                {data.perQuiz.map((q) => (
                  <div key={q.quiz_id} className="rounded-2xl border p-3 flex items-center gap-3 hover:border-primary/30 transition-colors">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{q.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{q.course_title}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold tnum">{q.avg_score != null ? `${q.avg_score}%` : '—'}</p>
                      <p className="text-[11px] text-muted-foreground">{t('rp.thAvgScore')} · {t('rp.thAttempts')}: {q.attempts}</p>
                    </div>
                    <div className="text-right shrink-0 w-14">
                      <p className="text-sm font-semibold tnum">{q.pass_rate != null ? `${q.pass_rate}%` : '—'}</p>
                      <p className="text-[11px] text-muted-foreground">{t('rp.thPassRate')}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* aulas mais assistidas */}
        <Card className="py-0 carsai-surface">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base flex items-center gap-2"><Eye className="w-4 h-4 text-primary" /> {t('rp.lessons')}</h2>
              <Button size="sm" variant="outline" className="rounded-full" onClick={() => downloadCsv('carsai-aulas.csv',
                [t('rp.thLesson'), t('rp.thCourse'), t('rp.started'), t('rp.thCompletions'), t('rp.abandon'), t('rp.timeAvg'), t('rp.thSatisfaction')],
                data.perLesson.map((l) => [l.title, l.course_title, l.started, l.completions, l.abandon != null ? `${l.abandon}%` : '', l.time_avg_min != null ? `${l.time_avg_min} min` : '', l.satisfaction != null ? `${l.satisfaction}%` : '']))}
                data-testid="csv-lessons">
                <Download className="w-3.5 h-3.5 mr-1.5" /> CSV
              </Button>
            </div>
            {data.perLesson.length === 0 ? <p className="text-xs text-muted-foreground py-2">{t('rp.noLessons')}</p> : (
              <div className="space-y-2">
                {data.perLesson.map((l, i) => (
                  <div key={l.lesson_id} className="rounded-2xl border p-3 flex items-center gap-3 hover:border-primary/30 transition-colors">
                    <span className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tnum ${i < 3 ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{l.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{l.course_title}</p>
                    </div>
                    {l.satisfaction != null && (
                      <span className="text-xs font-semibold text-emerald-600 tnum shrink-0 inline-flex items-center gap-1" title={t('rp.thSatisfaction')} data-testid="rp-lesson-satisfaction">
                        <ThumbsUp className="w-3 h-3" /> {l.satisfaction}%
                      </span>
                    )}
                    {/* v2.59 (N-2): tempo real + abandono por aula */}
                    <span className="text-right shrink-0">
                      <span className="text-sm font-semibold tnum block" data-testid="rp-lesson-count">{l.completions}</span>
                      <span className="text-[10px] text-muted-foreground tnum block" data-testid="rp-lesson-time">
                        {t('rp.started')}: {l.started}
                        {l.abandon != null ? ` · ${t('rp.abandon')}: ${l.abandon}%` : ''}
                        {l.time_avg_min != null && l.time_avg_min > 0 ? ` · ${t('rp.timeAvg')}: ${l.time_avg_min} min` : ''}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// ─── v2.53 — V-4: relatórios do formador em PDF (página imprimível) ──
// Mesma vista dos relatórios, sem o cromo da app: o botão "Imprimir"
// abre o diálogo do navegador → Guardar como PDF. O @media print
// (globals.css v2.18) esconde cabeçalho/aside/nav e os botões .no-print.
export function InstructorReportsPrint() {
  const { t } = useI18n()
  const [data, setData] = useState<RepData | null>(null)
  const [err, setErr] = useState(false)

  useEffect(() => {
    api.view<RepData>('instructor_reports').then((r) => setData(r.data || null)).catch(() => setErr(true))
  }, [])

  if (err) return <SealEmpty icon={Table2} title={t('rp.error')} />
  if (!data) return <Loading />

  const box = (label: string, value: string | number) => (
    <div className="rounded-xl border border-black/15 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-black/60">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  )
  const table = (headers: string[], rows: (string | number)[][]) => (
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr>{headers.map((h, i) => <th key={i} className="border border-black/20 bg-black/[0.04] px-2 py-1.5 text-left font-semibold">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, ri) => (
          <tr key={ri}>{r.map((c, ci) => <td key={ci} className="border border-black/15 px-2 py-1.5">{c}</td>)}</tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-4 py-6 carsai-page-in" data-testid="instructor-reports-print">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('c.back')}
        </Button>
        <Button className="rounded-full" onClick={() => window.print()} data-testid="reports-print-btn">
          <Printer className="w-4 h-4 mr-1.5" /> {t('rp.printNow')}
        </Button>
      </div>

      <div className="print-area rounded-2xl border bg-white text-black shadow-sm overflow-hidden">
        <div className="bg-[color:var(--ink)] text-[color:var(--ink-text)] px-6 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-black tracking-wide font-display">CARSAI LMS</p>
            <p className="text-[11px] tracking-[0.14em] text-[color:var(--ink-muted)]">carsailms.vercel.app</p>
          </div>
          <p className="text-sm font-semibold text-right">{t('rp.title')}</p>
        </div>

        <div className="px-6 py-5 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print-break">
            {box(t('rp.courses'), data.summary.courses)}
            {box(t('rp.students'), data.summary.students)}
            {box(t('rp.enrollments'), data.summary.enrollments)}
            {box(t('rp.completed'), data.summary.completed)}
          </div>

          <div className="space-y-2 print-break">
            <h2 className="text-sm font-bold">{t('rp.retention')}</h2>
            {data.perCourse.length === 0 ? <p className="text-xs text-black/60">{t('rp.noCourses')}</p> : table(
              [t('rp.thCourse'), t('rp.thStatus'), t('rp.thEnrollments'), t('rp.thCompleted'), t('rp.thRate'), t('rp.thProgress'), t('rp.thRating'), t('rp.thSatisfaction')],
              data.perCourse.map((c) => [c.title, c.status, c.enrollments, c.completed, `${c.completion_rate}%`, `${c.avg_progress}%`, c.avg_rating ?? '—', c.satisfaction != null ? `${c.satisfaction}%` : '—']),
            )}
          </div>

          <div className="space-y-2 print-break">
            <h2 className="text-sm font-bold">{t('rp.quizzes')}</h2>
            {data.perQuiz.length === 0 ? <p className="text-xs text-black/60">{t('rp.noQuizzes')}</p> : table(
              [t('rp.thQuiz'), t('rp.thCourse'), t('rp.thAttempts'), t('rp.thAvgScore'), t('rp.thPassRate')],
              data.perQuiz.map((qz) => [qz.title, qz.course_title, qz.attempts, qz.avg_score != null ? `${qz.avg_score}%` : '—', qz.pass_rate != null ? `${qz.pass_rate}%` : '—']),
            )}
          </div>

          <div className="space-y-2 print-break">
            <h2 className="text-sm font-bold">{t('rp.lessons')}</h2>
            {data.perLesson.length === 0 ? <p className="text-xs text-black/60">{t('rp.noLessons')}</p> : table(
              [t('rp.thLesson'), t('rp.thCourse'), t('rp.thCompletions'), t('rp.thSatisfaction')],
              data.perLesson.map((l) => [l.title, l.course_title, l.completions, l.satisfaction != null ? `${l.satisfaction}%` : '—']),
            )}
          </div>
        </div>

        <div className="border-t border-black/15 px-6 py-3 text-[10px] text-black/60 flex items-center justify-between gap-3">
          <span className="font-semibold">Carsai Mozambique · CarsaiDev</span>
          <span>{t('rp.printGenerated')} {new Date().toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

// ─── Mensagens (v2.58: núcleo partilhado com sabor de formador) ──
export function InstructorMessages() {
  return <MessagesChat area="instructor" testid="instructor-messages" />
}
