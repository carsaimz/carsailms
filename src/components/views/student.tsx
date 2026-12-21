// Carsai LMS — Área do estudante
'use client'
import React, { useEffect, useState, useCallback, useRef, useMemo, Fragment } from 'react'
import {
  LayoutDashboard, BookOpen, CreditCard, Award, MessageSquare, LifeBuoy, User,
  PlayCircle, FileText, HelpCircle, CheckCircle2, Circle, ArrowLeft, ArrowRight,
  Upload, Download, Printer, Send, Plus, GraduationCap, TrendingUp, Trophy, Eye, Star, Gauge, TicketPercent,
  Users, Gift, Zap, Loader2, Captions, ClipboardList, Video, CalendarClock, Radio, Trash2, Crown,
  ShieldCheck, Landmark, Clock, Lock, LockOpen, Heart, RotateCcw, RotateCw, PictureInPicture2, Maximize,
  MessageCircleQuestion, Notebook, Search, CalendarDays, Table2, Lightbulb, ThumbsUp, ThumbsDown, Flame,
  Target, Pencil, WifiOff, Flag, Repeat, ScrollText, Share2, Linkedin,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
// v2.128.1: qrcode carregado SOB DEMANDA (import dinâmico nos pontos de uso) —
// fora do bundle inicial do navegador (era ele que puxava o polyfill
// next/dist/compiled/buffer para o [app-client]).
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
// v3.1 «SELO & ARCO»: motion com parcimónia (reveal ao entrar em vista)
import { Reveal3D } from '@/components/motion'
// v2.169 (EM): tipos de curso — a sequência/progresso muda em cursos «live»
import { courseTypeOf, progressLessons } from '@/lib/live-course'
import { api, fmtMoney, fmtDate, fmtDateTime, fileToBase64, youtubeEmbed, toUsd, fmtUsd } from '@/lib/client'
import { apiUrl, authHeaders, isAndroidApp, siteOrigin } from '@/lib/app-shell'
// v2.91: PDFs offline (IndexedDB) — completa a leitura offline (v2.72 texto)
import { listOfflinePdfs, saveOfflinePdf, removeOfflinePdf } from '@/lib/offline-pdf'
// v2.144 (AZ): histórico escolar em PDF — descarga autenticada
import { downloadTranscriptPdf } from '@/lib/transcript-download'
import { B64Image, RichContent, RichIsolated, RichEditor, Loading, Empty, StatCard, gradientFor, UserAvatar, ProfileLink, fmtMin, type AvatarFrame } from '@/components/lms/shared'
// v2.144 (AY): carteirinha digital do membro no painel do estudante
import { MemberCardTeaser } from '@/components/lms/my-card'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot' // v2.135: anúncios de rede externa em pontos específicos
import { MentionText } from '@/components/views/social'
// v2.91: denúncia de dúvidas do Q&A (ReportDialog partilhado com o fórum)
import { ReportDialog } from '@/components/views/forum'
import { MessagesChat } from '@/components/messages/chat-core'
import { JitsiDialog, jitsiRoomFor } from '@/components/lms/jitsi'
// v2.100: certificado com identidade completa (assinaturas, carimbo, marca d'água)
// e baixar PDF DIRECTO (serial como nome) — já não abre a página de impressão
import { downloadAttachment } from '@/lib/download-file'
import { fetchCertForPdf, buildCertPdfFromData, downloadCertPdfSmart } from '@/lib/cert-download'
import { CertSignatures, CertCategoryBackground, CertSeal, CertFrameOverlay, type CertSignatory } from '@/components/lms/cert-signatures'
// v2.101: baixar PEDIR IDIOMA (diálogo partilhado) + rótulos traduzidos
import { DocLangDialog, useDocLang } from '@/components/lms/doc-lang-dialog'
import { toDocLang } from '@/lib/doc-labels'
import type { Course, Lesson, Enrollment, Payment, Certificate, Quiz, QuizQuestion, QuizAttempt, Ticket, TicketReply, Profile, Assignment, AssignmentSubmission } from '@/lib/types'

// v2.101: o navegador consegue MOSTRAR PDF embutido? (desktop sim; WebView do
// APK devolve pdfViewerEnabled=false → fallback para o cartão HTML)
export function canEmbedPdf(): boolean {
  // v2.125: na app ANDROID a WebView não tem leitor de PDF — o <iframe> ficava
  // em branco (o certificado aparecia «vazio», sem nome nem curso); o cartão
  // HTML passa a ser o preview garantido.
  if (isAndroidApp()) return false
  if (typeof navigator === 'undefined') return false
  return (navigator as unknown as { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false
}

/** v2.101: imprime o PRÓPRIO PDF (iframe) — posições idênticas às da descarga. */
export function printPdfIframe(frame: HTMLIFrameElement | null): void {
  const w = frame?.contentWindow
  if (w) {
    try { w.focus(); w.print(); return } catch { /* cai para o print global */ }
  }
  window.print()
}

// v2.11: AreaShell movido para src/components/layout/area-shell.tsx (header+sidebar próprios por área)
export { AreaShell } from '@/components/layout/area-shell'

// ─── «SELO & ARCO»: primitivas locais de apresentação (só forma) ──

/** Estado vazio com a assinatura da casa: SELO em contorno + título + texto muted. */
function SealEmpty({ icon: Icon = BookOpen, title, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; action?: React.ReactNode }) {
  return (
    <div className="carsai-surface rounded-2xl px-6 py-12 flex flex-col items-center text-center gap-3">
      <span className="seal-outline w-14 h-14"><Icon className="w-6 h-6" /></span>
      <p className="font-display text-lg font-bold">{title}</p>
      {action}
    </div>
  )
}

/** Azulejo de estatística do painel — papel com número-herói serif (stat-num). */
function DashStat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: React.ReactNode }) {
  return (
    <div className="carsai-surface carsai-surface-hover rounded-2xl p-4 flex flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground"><Icon className="w-3.5 h-3.5 text-primary" /> {label}</span>
      <p className="stat-num text-2xl leading-none">{value}</p>
    </div>
  )
}

// ─── Dashboard do estudante ──────────────────────────────────
export function StudentDashboard() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [data, setData] = useState<{
    enrolled: number; completed: number; certificates: number; pending_payments: number; avg_progress: number
    courses: (Enrollment & { course_title?: string; thumbnail_base64?: string | null; level?: string; total_lessons?: number; completed_lessons?: number })[]
  } | null>(null)
  const [points, setPoints] = useState<number | null>(null)
  // v2.24: prazos próximos (trabalhos + aulas ao vivo) para as sugestões
  const [deadlines, setDeadlines] = useState<{ kind: string; title: string; course_title: string; course_id: string; lesson_id: string; at: string }[]>([])
  // v2.26: favoritos (wishlist)
  const [favs, setFavs] = useState<{ id: string; course_id: string; course: { id: string; title: string; slug?: string; price: number; discount_price: number | null; currency: string; is_free: boolean; short_description?: string | null } | null }[]>([])
  // v2.50 — Backlog: recomendação "próximo curso" (trilha → categoria → destaque)
  const [rec, setRec] = useState<{ id: string; title: string; short_description?: string | null; thumbnail_base64?: string | null; is_free: boolean; price: number; discount_price: number | null; level: string; lesson_min: number; source: string; path_title: string | null } | null | undefined>(undefined)
  // v2.52 — U-4: mapa de calor de estudo (últimos 35 dias)
  const [heat, setHeat] = useState<{ days: { date: string; count: number }[]; active_days: number; total: number } | null>(null)
  // v2.53 — V-2: meta semanal de estudo (objectivo + aulas concluídas esta semana)
  const [week, setWeek] = useState<{ target: number; done: number } | null>(null)
  const [goalInput, setGoalInput] = useState('')
  const [editingGoal, setEditingGoal] = useState(false)

  useEffect(() => {
    if (!profile) return
    api.view<typeof data>('student_dashboard').then((r) => setData(r.data)).catch(() => setData(null))
    // v2.8: pontos de gamificação (silencioso se o banco não estiver migrado)
    api.view<{ points: number }>('my_gamification').then((r) => setPoints(r.data?.points ?? 0)).catch(() => setPoints(null))
    // v2.24: prazos nos próximos 7 dias (silencioso)
    api.view<typeof deadlines>('student_deadlines').then((r) => setDeadlines(r.data || [])).catch(() => setDeadlines([]))
    // v2.26: favoritos (silencioso)
    api.view<typeof favs>('wishlist_mine').then((r) => setFavs(r.data || [])).catch(() => setFavs([]))
    // v2.50 — Backlog: recomendação do próximo curso (silencioso)
    api.view<NonNullable<typeof rec>>('next_course_rec').then((r) => setRec(r.data || null)).catch(() => setRec(null))
    // v2.52 — U-4: mapa de calor de estudo (silencioso)
    api.view<NonNullable<typeof heat>>('study_heatmap').then((r) => setHeat(r.data || null)).catch(() => setHeat(null))
    // v2.53 — V-2: meta semanal de estudo (silencioso)
    api.view<{ target: number; done: number; week_start: string }>('study_week').then((r) => setWeek({ target: Number(r.data?.target || 0), done: Number(r.data?.done || 0) })).catch(() => setWeek(null))
  }, [profile])

  if (!profile) return <SealEmpty title="Sessão necessária" />
  if (!data) return <Loading />

  const active = data.courses.find((c) => !c.is_completed)
  // v2.47: progresso GLOBAL do estudo — aulas concluídas / aulas totais de TODAS as inscrições
  const doneLessons = data.courses.reduce((s, c) => s + (c.completed_lessons || 0), 0)
  const totalLessons = data.courses.reduce((s, c) => s + (c.total_lessons || 0), 0)
  const globalPct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0
  // v2.14: próxima meta de pontos (medalhas automáticas em 100/500/1000/2500)
  const nextMilestone = [100, 500, 1000, 2500].find((n) => (points ?? 0) < n)

  // v2.53 — V-2: guardar a meta semanal (upsert na linha própria)
  const saveGoal = async () => {
    const v = Math.round(Number(goalInput))
    if (!Number.isFinite(v) || v < 1 || v > 70) { toast.error(t('wg.invalid')); return }
    try {
      await api.data({ op: 'upsert', table: 'study_goals', payload: { user_id: profile.id, weekly_target: v } })
      setWeek({ target: v, done: week?.done || 0 })
      setEditingGoal(false)
      toast.success(t('wg.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="max-w-6xl mx-auto carsai-page-in space-y-6" data-testid="student-dashboard">
      {/* cabeçalho editorial: sobretítulo + título serif */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{t('st.welcome')}, <span className="text-foreground">{profile.full_name.split(' ')[0]}</span></p>
          <h1 className="carsai-h2 mt-2">{t('st.dash')}</h1>
        </div>
      </header>
      {/* v2.47 (lote R): o cartão "Continuar" passou para o TOPO do painel —
          era a 3.ª secção (depois do anúncio e dos favoritos) e o botão de
          continuar ficava fora do campo de visão no celular */}
      {/* v3.0.0 fusão: textura capulana do redesign sobre o cartão original —
          só forma, cores continuam a ler as variáveis do tema */}
      {/* «continuar a aprender» — cartão destaque em ARCO (topo de portal) */}
      {active && (
        <div className="arch-card overflow-hidden carsai-pattern-bg carsai-card-lift" data-testid="continue-hero">
          <div className="relative z-10">
            <div className="aspect-video overflow-hidden bg-secondary">
              <B64Image src={active.thumbnail_base64} alt={active.course_title || ''} seed={active.course_id} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 sm:p-6 space-y-3">
              <p className="eyebrow">{t('st.continueWhere')}</p>
              <h3 className="font-display text-xl font-bold leading-snug">{active.course_title}</h3>
              <div className="flex items-center gap-3">
                <Progress value={active.progress} className="flex-1" />
                <span className="stat-num text-lg">{active.progress}%</span>
              </div>
              <Button className="mt-1 rounded-full" onClick={() => navigate('student/learn', { course: active.course_id })}>
                <PlayCircle className="w-4 h-4 mr-2" /> {t('co.continueLearning')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* v2.18: anúncio do painel do estudante (quando existir) */}
      <AdSlot placement="student_dashboard" />

      {/* v2.50 — Backlog: recomendação "próximo curso" (só quando não há curso a meio) */}
      {/* v3.0.0 fusão: mesma textura capulana no cartão «próximo curso» */}
      {/* recomendação «próximo curso» — mesma anatomia ARCO */}
      {!active && rec && (
        <div className="arch-card overflow-hidden carsai-pattern-bg carsai-card-lift" data-testid="next-course-rec">
          <div className="relative z-10">
            <div className="aspect-video overflow-hidden bg-secondary">
              <B64Image src={rec.thumbnail_base64} alt={rec.title} seed={rec.id} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 sm:p-6 space-y-2.5">
              <p className="eyebrow">
                <Lightbulb className="w-3.5 h-3.5" />
                {rec.source === 'path' ? t('rec.fromPath').replace('{path}', rec.path_title || '') : rec.source === 'category' ? t('rec.fromCategory') : t('rec.forYou')}
              </p>
              <h3 className="font-display text-xl font-bold leading-snug">{rec.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">{rec.short_description}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary" className="text-[10px]">{t(`lv.${rec.level}`, rec.level)}</Badge>
                {rec.lesson_min > 0 && <span className="tnum">{fmtMin(rec.lesson_min)}</span>}
                <span className="font-semibold text-primary">{rec.is_free ? t('co.free') : fmtMoney(Number(rec.discount_price ?? (rec.price || 0)), 'MZN')}</span>
              </div>
              <Button variant="outline" className="mt-1 rounded-full" onClick={() => navigate('course', { id: rec.id })} data-testid="rec-open">
                {t('rec.open')} <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* v2.47 (lote R): progresso GLOBAL — % de aulas concluídas em todos os cursos */}
      {/* progresso GLOBAL — faixa contínua em TINTA (texto creme explícito) */}
      {totalLessons > 0 && (
        <div className="carsai-strip px-5 sm:px-6 py-4 space-y-2" data-testid="global-progress">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('st.globalProgress')}</p>
            <span className="stat-num text-2xl text-[color:var(--ink-text)]">{globalPct}%</span>
          </div>
          <Progress value={globalPct} className="h-2" />
          <p className="text-xs text-[color:var(--ink-muted)]">{t('st.globalProgressHint').replace('{done}', String(doneLessons)).replace('{total}', String(totalLessons))}</p>
        </div>
      )}

      {/* v2.52 — U-4: mapa de calor de estudo (dias activos nos últimos 35 dias, estilo GitHub) */}
      {heat && heat.total > 0 && (
        <div className="carsai-surface rounded-2xl p-5 space-y-3" data-testid="study-heatmap">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="eyebrow"><Flame className="w-3.5 h-3.5 text-primary" /> {t('hm.title')}</p>
            <span className="text-xs text-muted-foreground">{t('hm.hint').replace('{n}', String(heat.active_days))}</span>
          </div>
          <div className="grid grid-flow-col grid-rows-7 gap-[3px] w-max" data-testid="heatmap-grid">
            {heat.days.map((d) => (
              <span
                key={d.date}
                title={`${d.date}: ${d.count}`}
                className={`w-3 h-3 rounded-[3px] ${d.count === 0 ? 'bg-secondary' : d.count < 2 ? 'bg-primary/25' : d.count < 4 ? 'bg-primary/55' : 'bg-primary'}`}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground flex items-center gap-1.5">
            {t('hm.less')}
            <span className="w-2.5 h-2.5 rounded-[2px] bg-secondary inline-block" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-primary/25 inline-block" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-primary/55 inline-block" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-primary inline-block" />
            {t('hm.more')}
          </p>
        </div>
      )}

      {/* v2.53 — V-2: meta semanal de estudo (objectivo definido pelo estudante,
          progresso da semana ao lado do mapa de calor) */}
      <div className="carsai-surface rounded-2xl p-5 space-y-3" data-testid="weekly-goal">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="eyebrow"><Target className="w-3.5 h-3.5 text-primary" /> {t('wg.title')}</p>
          {week && week.target > 0 && !editingGoal && (
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => { setGoalInput(String(week.target)); setEditingGoal(true) }}>
              <Pencil className="w-3 h-3 mr-1" /> {t('c.edit')}
            </Button>
          )}
        </div>
        {editingGoal || !week || !week.target ? (
          <div className="flex items-center gap-2 flex-wrap">
            <Input type="number" min={1} max={70} inputMode="numeric" value={goalInput} onChange={(e) => setGoalInput(e.target.value)} placeholder="3" className="w-24 h-8 text-sm" data-testid="weekly-goal-input" />
            <span className="text-xs text-muted-foreground">{t('wg.perWeek')}</span>
            <Button size="sm" className="h-8 ml-auto" onClick={saveGoal} data-testid="weekly-goal-save">{t('wg.save')}</Button>
            {editingGoal && <Button size="sm" variant="ghost" className="h-8" onClick={() => setEditingGoal(false)}>{t('c.cancel')}</Button>}
          </div>
        ) : (
          <div className="space-y-2">
            {(() => {
              const pct = Math.min(100, Math.round((week.done / week.target) * 100))
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="stat-num text-xl text-primary">{pct}%</span>
                    <span className="text-xs text-muted-foreground">{t('wg.progress').replace('{done}', String(week.done)).replace('{target}', String(week.target))}</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                  {week.done >= week.target && <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5"><Trophy className="w-3.5 h-3.5" /> {t('wg.reached')}</p>}
                </>
              )
            })()}
          </div>
        )}
      </div>

      {/* grelha de stats — papel com número-herói serif */}
      <Reveal3D preset="rise" once className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <DashStat icon={BookOpen} label={t('st.enrolled')} value={data.enrolled} />
        <DashStat icon={CheckCircle2} label={t('st.completed')} value={data.completed} />
        <DashStat icon={Trophy} label={t('st.certs')} value={data.certificates} />
        <DashStat icon={TrendingUp} label={t('st.avgProgress')} value={`${data.avg_progress}%`} />
        {points !== null && <DashStat icon={Star} label={t('gm.myPoints')} value={points} />}
      </Reveal3D>

      {/* v2.144 (AY): carteirinha digital do membro */}
      <MemberCardTeaser />

      {/* v2.26: favoritos (wishlist) */}
      {favs.length > 0 && (
        <section data-testid="student-favorites">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Heart className="w-5 h-5 text-primary fill-primary" /> {t('st.favorites')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favs.map((f) => f.course ? (
              <div key={f.id} className="carsai-surface carsai-surface-hover rounded-2xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm line-clamp-2 flex-1 min-w-0">{f.course.title}</p>
                  <button
                    aria-label={t('co.unfaved')}
                    className="shrink-0 p-1 rounded-full hover:bg-secondary"
                    onClick={async () => {
                      try {
                        await api.data({ op: 'delete', table: 'course_wishlist', filters: [{ op: 'eq', col: 'id', val: f.id }] })
                        setFavs((fs) => fs.filter((x) => x.id !== f.id))
                      } catch { /* silencioso */ }
                    }}
                  >
                    <Heart className="w-4 h-4 fill-primary text-primary" />
                  </button>
                </div>
                <p className="text-sm font-semibold text-primary mt-1.5 tnum" dir="ltr">
                  {f.course.is_free ? t('co.free') : fmtMoney(Number(f.course.discount_price ?? (f.course.price || 0)), f.course.currency || 'MZN')}
                </p>
                <Button size="sm" variant="outline" className="mt-2.5 w-full rounded-full" onClick={() => navigate('course', { id: f.course_id })}>
                  {t('co.viewCourse')} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            ) : null)}
          </div>
        </section>
      )}

      {/* v2.14: sugestões proactivas com base nos dados reais da conta
          (v2.47: o cartão "continuar" saiu daqui — virou herói no topo) */}
      {((points !== null && nextMilestone) || data.courses.length === 0 || deadlines.length > 0) && (
        <section>
          <h2 className="text-xl font-bold mb-4">{t('st.sugTitle')}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="student-suggestions">
            {points !== null && nextMilestone && (
              <button onClick={() => navigate('student/leaderboard')}
                className="carsai-surface carsai-surface-hover rounded-2xl p-4 text-left">
                <p className="eyebrow"><Star className="w-4 h-4 text-[color:var(--gold)]" /> {t('st.sugPoints')}</p>
                <p className="font-display font-bold mt-2">{points} → {nextMilestone} pts</p>
                <p className="text-xs text-muted-foreground mt-1.5">{t('st.sugMilestone')} <b className="text-foreground">{nextMilestone - points}</b> {t('st.sugMilestoneLeft')}</p>
              </button>
            )}
            {data.courses.length === 0 && (
              <button onClick={() => navigate('courses')}
                className="carsai-surface carsai-surface-hover rounded-2xl p-4 text-left">
                <p className="eyebrow"><BookOpen className="w-4 h-4 text-primary" /> {t('st.sugExplore')}</p>
                <p className="text-xs text-muted-foreground mt-2">{t('st.sugExploreSub')}</p>
              </button>
            )}
            {deadlines.map((d, idx) => (
              <button key={`${d.kind}-${d.lesson_id}-${idx}`} onClick={() => navigate('student/learn', { course: d.course_id })}
                className="carsai-surface carsai-surface-hover rounded-2xl p-4 text-left">
                <p className="eyebrow">
                  {d.kind === 'live' ? <><Radio className="w-4 h-4" /> {t('st.sugLive')}</> : <><CalendarClock className="w-4 h-4" /> {t('st.sugDue')}</>}
                </p>
                <p className="font-medium mt-2 line-clamp-1">{d.title}</p>
                <p className="text-xs text-muted-foreground mt-1.5">{fmtDateTime(d.at)} · {d.course_title}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-xl font-bold mb-4">{t('n.myCourses')}</h2>
        {/* v3.0.0 fusão: elevação de cartão do redesign (carsai-card-lift)
            substitui o hover cinza — a sombra/borda pintam-se da primária
            do tema, sem cores novas (política v3.0.0) */}
        {data.courses.length === 0 ? (
          <SealEmpty icon={BookOpen} title={t('c.noData')}
            action={<Button className="rounded-full" onClick={() => navigate('courses')}>{t('co.browseTitle')}</Button>} />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.courses.map((e) => (
              <article key={e.id} className="carsai-surface carsai-card-lift rounded-2xl overflow-hidden cursor-pointer" onClick={() => navigate('student/learn', { course: e.course_id })}>
                <div className="aspect-video overflow-hidden bg-secondary">
                  <B64Image src={e.thumbnail_base64} alt={e.course_title || ''} seed={e.course_id} className="w-full h-full object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold line-clamp-1">{e.course_title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <Progress value={e.progress} className="flex-1 h-2" />
                    <span className="text-xs font-semibold tnum">{e.progress}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 tnum">{e.completed_lessons || 0}/{e.total_lessons || 0} {t('co.lessonsCount')} · {t(`lv.${e.level || 'beginner'}`)}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// ─── Sala de aula (player) ───────────────────────────────────
// v2.36: gravar PDF no dispositivo (app Android/Cordova) — cordova-plugin-file
interface FsWriter { onwriteend: (() => void) | null; onerror: ((e: unknown) => void) | null; write: (b: Blob) => void }
interface FsEntry { createWriter: (cb: (w: FsWriter) => void, err?: (e: unknown) => void) => void }
interface FsDir { getFile: (name: string, opts: { create: boolean }, ok: (e: FsEntry) => void, err?: (e: unknown) => void) => void }
interface CordovaWithFs { cordova?: { file?: { dataDirectory?: string; externalDataDirectory?: string } }; resolveLocalFileSystemURL?: (path: string, ok: (dir: FsDir) => void, err?: (e: unknown) => void) => void }
function isNativeApp(): boolean {
  return typeof window !== 'undefined' && !!(window as unknown as { cordova?: unknown }).cordova
}
function cordovaFsReady(): boolean {
  if (!isNativeApp()) return false
  const w = window as unknown as CordovaWithFs
  return typeof w.resolveLocalFileSystemURL === 'function' && !!(w.cordova?.file?.externalDataDirectory || w.cordova?.file?.dataDirectory)
}
/** Grava o PDF (data-URL) no armazenamento da app — fica disponível offline. */
async function savePdfToDevice(name: string, dataUrl: string): Promise<void> {
  const w = window as unknown as CordovaWithFs
  const dirPath = w.cordova?.file?.externalDataDirectory || w.cordova?.file?.dataDirectory || ''
  const resolve = w.resolveLocalFileSystemURL
  if (!resolve || !dirPath) throw new Error('cordova-plugin-file indisponível')
  const blob = await (await fetch(dataUrl)).blob()
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60) || 'aula.pdf'
  await new Promise<void>((res, rej) => {
    resolve(dirPath, (dir) => {
      dir.getFile(safeName, { create: true }, (fe) => {
        fe.createWriter((wr) => {
          wr.onwriteend = () => res()
          wr.onerror = (e) => rej(e)
          wr.write(blob)
        }, rej)
      }, rej)
    }, rej)
  })
}

// v2.72 (Z): leitura offline — aulas de TEXTO guardadas no dispositivo
// (localStorage; o PDF já tem gravação nativa na app via cordova-plugin-file)
export type OfflineLesson = { id: string; course: string; title: string; html: string; savedAt: number }
const OFFLINE_LESSONS_KEY = 'carsai-offline-lessons'
export function readOfflineLessons(): OfflineLesson[] {
  try {
    const v = JSON.parse(localStorage.getItem(OFFLINE_LESSONS_KEY) || '[]')
    return Array.isArray(v) ? v : []
  } catch { return [] }
}
export function writeOfflineLessons(list: OfflineLesson[]): boolean {
  try { localStorage.setItem(OFFLINE_LESSONS_KEY, JSON.stringify(list)); return true } catch { return false }
}

export function LearnPage({ courseId, initialLessonId }: { courseId?: string; initialLessonId?: string }) {
  const { t } = useI18n()
  const { navigate, profile, settings } = useApp()
  const [data, setData] = useState<{ course: Course; lessons: Lesson[]; completed: string[]; enrollment: Enrollment | null } | null>(null)
  const [currentId, setCurrentId] = useState<string | null>(initialLessonId || null)
  const [quiz, setQuiz] = useState<{ quiz: Quiz; questions: QuizQuestion[] } | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean } | null>(null)
  // v2.21: trabalho da aula + a minha entrega (formulário)
  const [asg, setAsg] = useState<{ assignment: Assignment; submission: AssignmentSubmission | null } | null>(null)
  const [asgBody, setAsgBody] = useState('')
  const [asgFile, setAsgFile] = useState<string | null>(null)
  const [asgBusy, setAsgBusy] = useState(false)
  // v2.21: aula ao vivo — relógio para estado/countdown (actualiza a cada 30s)
  const [nowTs, setNowTs] = useState<number>(() => Date.now())
  // v2.29: sala Jitsi embutida desta aula
  const [embed, setEmbed] = useState<{ room: string; title: string } | null>(null)
  // v2.117 (roadmap): AVALIAÇÕES DO CURSO — testes periódicos, finais e exercícios
  // fora das aulas aparecem agora numa secção própria do player (antes só havia
  // teste no tipo de aula «quiz»; testes soltos «não apareciam em lugar nenhum»)
  const [courseQuizzes, setCourseQuizzes] = useState<Quiz[] | null>(null)
  const [quizBest, setQuizBest] = useState<Record<string, { score: number; at: string }>>({})
  const [courseQuizOpen, setCourseQuizOpen] = useState<string | null>(null)
  const pid = profile?.id || ''
  useEffect(() => {
    if (!courseId) { setCourseQuizzes([]); setQuizBest({}); return }
    let alive = true
    api.data<Quiz>({ op: 'select', table: 'quizzes', filters: [{ op: 'eq', col: 'course_id', val: courseId }], limit: 500 })
      .then((r) => {
        if (!alive) return
        const qs = (r.data as unknown as Quiz[]) || []
        setCourseQuizzes(qs)
        const ids = qs.map((q) => q.id)
        if (!pid || ids.length === 0) { setQuizBest({}); return }
        // melhores resultados por teste (para o estado ✓/nota na secção)
        api.data<QuizAttempt>({ op: 'select', table: 'quiz_attempts', filters: [{ op: 'in', col: 'quiz_id', val: ids }, { op: 'eq', col: 'user_id', val: pid }], limit: 2000 })
          .then((r2) => {
            if (!alive) return
            const best: Record<string, { score: number; at: string }> = {}
            for (const a of ((r2.data as unknown as QuizAttempt[]) || [])) {
              const cur = best[a.quiz_id]
              if (!cur || Number(a.score) > Number(cur.score)) best[a.quiz_id] = { score: Number(a.score), at: a.created_at }
            }
            setQuizBest(best)
          }).catch(() => { if (alive) setQuizBest({}) })
      })
      .catch(() => { if (alive) setCourseQuizzes([]) })
    return () => { alive = false }
  }, [courseId, pid])
  // v2.33: certificado — taxa (250 MT por omissão), estado de emissão e diálogo de pedido
  const certFee = Math.max(0, Number(settings.cert_fee ?? 250) || 0)
  const [hasCert, setHasCert] = useState(false)
  const [certOpen, setCertOpen] = useState(false)
  // v2.130: regra dos testes — curso com testes exige TODOS feitos + média > 80%
  // (8 valores em 10; as pontuações dos testes são percentagens 0–100)
  const certTestRule = useMemo(() => {
    const quizzes = courseQuizzes || []
    const hasTests = quizzes.length > 0
    const missing = quizzes.filter((q) => !quizBest[q.id]).length
    const vals = quizzes.map((q) => quizBest[q.id]?.score).filter((v): v is number => typeof v === 'number')
    const avg = vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : 0
    return { hasTests, met: !hasTests || (missing === 0 && avg > 80), avg, missing, total: quizzes.length }
  }, [courseQuizzes, quizBest])
  // v2.36: guardar PDF offline (app nativa) — estado por aula
  const [pdfSave, setPdfSave] = useState<'idle' | 'saving' | 'saved' | 'err'>('idle')
  useEffect(() => {
    const iv = setInterval(() => setNowTs(Date.now()), 30000)
    return () => clearInterval(iv)
  }, [])

  useEffect(() => {
    if (!profile || !courseId) return
    api.view<NonNullable<typeof data>>('course_learn', { course_id: courseId }).then((r) => {
      setData(r.data)
      // v2.43: "Continuar" abre a PRIMEIRA aula NÃO concluída (onde parou) —
      // antes ia sempre à 1.ª aula mesmo com metade do curso feita
      // v2.161 (DV): aulas ao vivo FORA da sequência — a continuação ignora lives
      const doneSet = new Set(r.data?.completed || [])
      const seq = (r.data?.lessons || []).filter((l) => l.lesson_type !== 'live')
      const first = seq.find((l) => !doneSet.has(l.id)) || seq[0]
      if (first) setCurrentId((prev) => prev || first.id)
    }).catch((e) => {
      if ((e as Error).message.includes('inscrito')) navigate('course', { id: courseId })
    })
  }, [profile, courseId])

  const lesson = data?.lessons.find((l) => l.id === currentId)
  // v2.72 (Z): leitura offline — aula de texto guardada/removida no dispositivo
  const [offSaved, setOffSaved] = useState(false)
  useEffect(() => {
    setOffSaved(!!lesson && readOfflineLessons().some((l) => l.id === lesson.id))
  }, [lesson])
  // v2.91: PDF offline — o PDF da aula guardado no IndexedDB (leitura sem rede)
  // (setState só dentro de promessas — fora do corpo síncrono do effect)
  const [pdfOffSaved, setPdfOffSaved] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.resolve().then(() => {
      if (!alive) return
      if (lesson?.lesson_type === 'pdf' && lesson.pdf_base64) {
        listOfflinePdfs().then((l) => { if (alive) setPdfOffSaved(l.some((p) => p.id === lesson.id)) }).catch(() => { if (alive) setPdfOffSaved(false) })
      } else setPdfOffSaved(false)
    })
    return () => { alive = false }
  }, [lesson])
  const toggleOfflinePdf = async () => {
    if (!lesson?.pdf_base64) return
    if (pdfOffSaved) {
      await removeOfflinePdf(lesson.id)
      setPdfOffSaved(false)
      toast(t('off.removed'))
      return
    }
    const ok = await saveOfflinePdf({
      id: lesson.id, course: data?.course.title || '', title: lesson.title,
      pdf: lesson.pdf_base64, size: Math.floor((lesson.pdf_base64.length * 3) / 4), savedAt: Date.now(),
    })
    if (!ok) { toast.error(t('off.pdfTooBig')); return }
    setPdfOffSaved(true)
    toast.success(t('off.savedToast'))
  }
  const toggleOffline = () => {
    if (!lesson) return
    const list = readOfflineLessons()
    const idx = list.findIndex((l) => l.id === lesson.id)
    if (idx >= 0) {
      list.splice(idx, 1)
      if (!writeOfflineLessons(list)) { toast(t('off.tooBig')); return }
      setOffSaved(false)
      toast(t('off.removed'))
      return
    }
    if (!lesson.content || lesson.content.length > 1500000) { toast(t('off.tooBig')); return }
    const entry: OfflineLesson = { id: lesson.id, course: data?.course.title || '', title: lesson.title, html: lesson.content, savedAt: Date.now() }
    if (!writeOfflineLessons([entry, ...list].slice(0, 20))) { toast(t('off.tooBig')); return }
    setOffSaved(true)
    toast(t('off.savedToast'))
  }
  // v2.59 (N-2): heartbeat de tempo REAL de visualização — a cada 30 s (com o
  // separador VISÍVEL) soma 30 s ao time_spent da aula; dá aos formadores tempo
  // médio e abandono reais por aula nos relatórios
  const hbLessonId = lesson?.id
  useEffect(() => {
    if (!hbLessonId || !courseId || !profile) return
    const tick = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return
      api.data({ op: 'update', table: 'lesson_progress', payload: { lesson_id: hbLessonId, course_id: courseId, user_id: profile.id, time_spent: 30 }, filters: [] }).catch(() => {})
    }
    const iv = setInterval(tick, 30000)
    return () => clearInterval(iv)
  }, [hbLessonId, courseId, profile])
  // v2.36: estado do PDF offline segue a aula actual (guardado em localStorage)
  useEffect(() => {
    if (!lesson) return
    try { setPdfSave(localStorage.getItem(`carsai_pdf_offline_${lesson.id}`) === '1' ? 'saved' : 'idle') } catch { setPdfSave('idle') }
  }, [lesson?.id])
  const savePdfOffline = async () => {
    if (!lesson?.pdf_base64) return
    setPdfSave('saving')
    try {
      await savePdfToDevice(`aula-${lesson.id.slice(0, 8)}.pdf`, lesson.pdf_base64)
      try { localStorage.setItem(`carsai_pdf_offline_${lesson.id}`, '1') } catch { /* ignore */ }
      setPdfSave('saved')
    } catch { setPdfSave('err') }
  }

  // v2.33: curso concluído a 100% → verifica se o certificado já foi emitido
  const enrollPct = data?.enrollment ? Math.round(data.enrollment.progress || 0) : 0
  const enrollDone = !!data?.enrollment && (enrollPct >= 100 || !!data.enrollment.is_completed)
  useEffect(() => {
    if (!profile || !enrollDone || !data?.course?.id) return
    api.view<(Certificate & { course_title?: string; final_grade?: number | null })[]>('my_certificates', {})
      .then((r) => setHasCert(!!(r.data || []).find((c) => c.course_id === data.course.id)))
      .catch(() => setHasCert(false))
  }, [profile, enrollDone, data?.course?.id])

  // v2.130: emissão automática no curso SEM taxa quando a regra dos testes fica
  // cumprida DEPOIS da conclusão das aulas (terminou aulas → fez testes depois);
  // o servidor revalida tudo (progresso 100% + regra dos testes)
  const certAutoTried = useRef(false)
  useEffect(() => {
    if (!profile || !courseId || certFee > 0 || hasCert) return
    if (!enrollDone || !certTestRule.met || certAutoTried.current) return
    certAutoTried.current = true
    api.data({ op: 'insert', table: 'certificates', payload: { user_id: profile.id, course_id: courseId } })
      .then(() => { setHasCert(true); toast.success(t('co.certIncluded')) })
      .catch(() => { certAutoTried.current = false })
  }, [profile, courseId, certFee, hasCert, enrollDone, certTestRule.met, t])

  // v2.10: controlo de velocidade do vídeo (YouTube IFrame API via postMessage)
  const ytFrameRef = useRef<HTMLIFrameElement | null>(null)
  // v2.11: velocidade associada à lição — reinicia ao mudar de lição (sem setState em efeito)
  const [rateState, setRateState] = useState<{ id: string | undefined; rate: number }>({ id: undefined, rate: 1 })
  const rate = rateState.id === lesson?.id ? rateState.rate : 1
  const setSpeed = (r: number) => {
    setRateState({ id: lesson?.id, rate: r })
    const win = ytFrameRef.current?.contentWindow
    if (!win) return
    try { win.postMessage(JSON.stringify({ event: 'command', func: 'setPlaybackRate', args: [r] }), '*') } catch { /* ignore */ }
  }
  const isYoutubeVideo = !!lesson?.video_url && /youtube\.com|youtu\.be/.test(lesson.video_url)
  const embedUrl = lesson?.video_url
    ? (() => { const u = youtubeEmbed(lesson.video_url); return /youtube\.com\/embed|youtu\.be/.test(u) ? `${u}${u.includes('?') ? '&' : '?'}enablejsapi=1` : u })()
    : ''
  // v2.18: vídeo directo (mp4/webm/base64) → <video> com legendas VTT; YouTube mantém iframe (legendas do próprio vídeo)
  const isDirectVideo = !!lesson?.video_url && !isYoutubeVideo && /\.(mp4|webm|ogg|mov)(\?|$)/i.test(lesson.video_url)
  const subs = (lesson?.subtitles || []) as { lang: string; label: string; src: string }[]

  // v2.49: player melhorado para vídeo directo — ±10 s, velocidade, mini-janela (PiP) e ecrã inteiro
  // (fecha o item P2 "player de vídeo melhorado": marca de água ✓, velocidade ✓, legendas ✓ e agora os controlos)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  // v2.167 (EK): RETOMAR onde parou — a posição fica em localStorage por aula;
  // ao reabrir (≥15 s e não perto do fim) o vídeo salta para lá e um aviso
  // discreto confirma. Aos 95% (conclusão) o registo limpa-se sozinho.
  const resumeKey = lesson?.id ? `carsai:resume:${lesson.id}` : null
  const [resumedFrom, setResumedFrom] = useState(0)
  const resumeSavedRef = useRef(0)
  useEffect(() => { setResumedFrom(0); resumeSavedRef.current = 0 }, [lesson?.id])
  const seekBy = (s: number) => {
    const v = videoRef.current
    if (!v) return
    const max = Number.isFinite(v.duration) ? v.duration : Number.MAX_SAFE_INTEGER
    v.currentTime = Math.min(Math.max(0, v.currentTime + s), max)
  }
  const setDirectRate = (r: number) => {
    setRateState({ id: lesson?.id, rate: r })
    if (videoRef.current) { try { videoRef.current.playbackRate = r } catch { /* ignore */ } }
  }
  const togglePip = async () => {
    const v = videoRef.current
    if (!v || !document.pictureInPictureEnabled) return
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture()
      else await v.requestPictureInPicture()
    } catch { /* bloqueado pelo navegador */ }
  }
  const toggleFullscreen = () => {
    const v = videoRef.current
    if (!v) return
    try {
      if (document.fullscreenElement) void document.exitFullscreen()
      else void v.requestFullscreen()
    } catch { /* bloqueado pelo navegador */ }
  }

  // v2.25: auto-conclusão de vídeo — YouTube (infoDelivery via postMessage) e <video> (timeupdate)
  const videoDoneRef = useRef(false)
  useEffect(() => { videoDoneRef.current = false }, [lesson?.id])

  useEffect(() => {
    if (!lesson || lesson.lesson_type !== 'video' || !lesson.video_url || isDirectVideo) return
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== 'https://www.youtube.com' && e.origin !== 'https://www.youtube-nocookie.com') return
      let d: { event?: string; info?: { currentTime?: number; duration?: number } }
      try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data } catch { return }
      const cur = d?.info?.currentTime, dur = d?.info?.duration
      if (d?.event === 'infoDelivery' && typeof cur === 'number' && typeof dur === 'number' && dur > 0) {
        if (cur / dur >= 0.95 && !videoDoneRef.current) {
          videoDoneRef.current = true
          void markComplete()
        }
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [lesson?.id, lesson?.lesson_type, isDirectVideo])

  // v2.25: deep link para aula bloqueada → cai na primeira aula acessível
  // v2.161 (DV): a sequência/locked ignora aulas ao vivo — navegar DIRECTO para
  // uma live (da página «Ao vivo») nunca é expulso para a primeira aula aberta
  useEffect(() => {
    if (!data) return
    const seq = data.lessons.filter((l) => l.lesson_type !== 'live')
    const done = new Set(data.completed)
    let blocked = false
    const lockedIds = new Set<string>()
    for (const l of seq) {
      if (blocked) lockedIds.add(l.id)
      if (!done.has(l.id)) blocked = true
    }
    if (currentId && lockedIds.has(currentId)) {
      const firstOpen = seq.find((l) => !lockedIds.has(l.id))
      if (firstOpen) setCurrentId(firstOpen.id)
    }
  }, [data, currentId])

  // ─── v2.117: janela do TRABALHO (duração) — antes de abrir / aberto / encerrado
  // (calculada cedo: submitAssignment e o painel usam o mesmo estado)
  const asgOpens = asg?.assignment.opens_at ? new Date(asg.assignment.opens_at).getTime() : null
  const asgDue = asg?.assignment.due_date ? new Date(asg.assignment.due_date).getTime() : null
  const asgState: 'before' | 'open' | 'closed' = !asg ? 'open' : (asgOpens && nowTs < asgOpens) ? 'before' : (asgDue && nowTs > asgDue && !asg.submission) ? 'closed' : 'open'

  const loadQuiz = async (quizId: string) => {
    const r = await api.view<{ quiz: Quiz; questions: QuizQuestion[] }>('quiz_with_questions', { quiz_id: quizId }).catch(() => null)
    if (!r) return
    setQuiz({ quiz: r.data.quiz, questions: r.data.questions })
    setAnswers({})
    setQuizResult(null)
  }
  useEffect(() => {
    // v2.117: ao trocar de aula fecha o teste do curso (o botão da aula também fecha)
    setCourseQuizOpen(null)
    if (lesson?.lesson_type === 'quiz' && lesson.quiz_id) {
      Promise.resolve().then(() => loadQuiz(lesson.quiz_id as string))
    } else {
      Promise.resolve().then(() => setQuiz(null))
    }
    // v2.21: trabalho — carrega trabalho + entrega própria da aula
    if (lesson?.lesson_type === 'assignment' && profile) {
      Promise.resolve().then(async () => {
        const r = await api.view<{ assignment: Assignment; submission: AssignmentSubmission | null }>('assignment_for_lesson', { lesson_id: lesson.id }).catch(() => null)
        setAsg(r?.data || null)
        setAsgBody('')
        setAsgFile(null)
      })
    } else {
      Promise.resolve().then(() => setAsg(null))
    }
  }, [lesson?.id])

  const markComplete = async () => {
    if (!profile || !data || !lesson) return
    try {
      await api.data({
        op: 'upsert', table: 'lesson_progress',
        // v2.76: conflito por (lesson_id,user_id) — a linha JÁ EXISTE (o heartbeat cria-a
        // ao abrir a aula); sem alvo de conflito o upsert tentava INSERT e violava o
        // índice único → "duplicate key … lesson_progress_lesson_id_user_id_key"
        conflict: 'lesson_id,user_id',
        payload: { lesson_id: lesson.id, user_id: profile.id, course_id: data.course.id, is_completed: true, completed_at: new Date().toISOString() },
      })
      // v2.43: o progresso da inscrição é recalculado NO SERVIDOR (a rota
      // /api/data nega updates de enrollments a não-admins — era a origem do
      // erro "Sem permissão" que aparecia ao marcar como concluída). Aqui só
      // calculamos a percentagem LOCAL para os avisos de conclusão/certificado.
      // v2.161 (DV): aulas ao vivo FORA do progresso em cursos padrão.
      // v2.169 (EM): em cursos do TIPO «live» TODAS as aulas são sessões
      // agendadas e contam para o progresso/certificado (regra do produto).
      const seq = progressLessons(data.course, data.lessons)
      const done = new Set([...data.completed, lesson.id])
      const doneSeq = seq.filter((l) => done.has(l.id)).length
      const pct = Math.round((doneSeq / Math.max(1, seq.length)) * 100)
      if (pct >= 100) {
        // v2.33: certificado — grátis (cert_fee = 0) emite logo no SERVIDOR;
        // com taxa, mostra o cartão de pedido (o cliente NÃO pode inserir —
        // a política RLS antiga bloqueava o INSERT e o certificado nunca nascia)
        // v2.130: com testes, a emissão só acontece se a regra estiver cumprida
        // (todos os testes feitos + média > 80%) — senão o cartão abaixo explica
        if (certFee <= 0 && certTestRule.met) {
          try {
            await api.data({ op: 'insert', table: 'certificates', payload: { user_id: profile.id, course_id: data.course.id } })
            setHasCert(true)
            toast.success(t('co.certIncluded') + ' — ' + t('st.completed') + ' 100%!')
          } catch { /* pode já existir */ }
        } else {
          toast.success(t('st.completed') + ' 100%!' + (certTestRule.met ? ' ' + t('cert.completedHint') : ''))
        }
      } else toast.success(t('st.completedLesson'))
      const r = await api.view<NonNullable<typeof data>>('course_learn', { course_id: courseId })
      setData(r.data)
      // v2.47 (lote R): auto-avanço — após concluir a aula, salta directamente para
      // a seguinte (se existir e estiver desbloqueada). Antes o estudante ficava na
      // aula concluída e tinha de procurar o botão "Próxima" — parecia que "nada mudou".
      // v2.161 (DV): o avanço segue a sequência SEM lives (cursos padrão)
      // v2.169 (EM): em cursos «live» a sequência é a própria agenda (por data)
      const seq2 = progressLessons(r.data.course, r.data.lessons)
      const i2 = seq2.findIndex((l) => l.id === lesson.id)
      const nxt = i2 >= 0 ? seq2[i2 + 1] : undefined
      if (nxt) {
        const done2 = new Set(r.data.completed)
        let blocked2 = false
        for (const l of seq2) {
          if (l.id === nxt.id) break
          if (!done2.has(l.id)) { blocked2 = true; break }
        }
        if (!blocked2) {
          setCurrentId(nxt.id)
          try { window.scrollTo({ top: 0, behavior: 'smooth' }) } catch { /* sem scroll */ }
        }
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const submitQuiz = async () => {
    if (!quiz || !profile || !data) return
    let points = 0, total = 0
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
    const passed = score >= quiz.quiz.passing_score
    setQuizResult({ score, passed })
    try {
      await api.data({
        op: 'insert', table: 'quiz_attempts',
        payload: { quiz_id: quiz.quiz.id, lesson_id: lesson?.id, user_id: profile.id, answers: answerList, score, status: 'graded' },
      })
      // v2.117: testa o MELHOR resultado na secção de avaliações do curso
      setQuizBest((b) => ({ ...b, [quiz.quiz.id]: { score: Math.max(Number(b[quiz.quiz.id]?.score ?? 0), score), at: new Date().toISOString() } }))
      // teste do curso (periódico/final) NÃO marca aula como concluída
      if (passed && lesson && !courseQuizOpen) await markComplete()
    } catch (e) { console.error(e) }
  }

  // v2.21: entregar / reentregar o trabalho desta aula
  const submitAssignment = async () => {
    if (!asg || !profile || (!asgBody.trim() && !asgFile)) { if (asg) toast.error(t('asg.needContent')); return }
    // v2.117: fora da janela (ainda não aberto / prazo terminado) — bloqueia no cliente
    if (asgState !== 'open') { toast.error(asgState === 'before' ? t('asg.notOpen') : t('asg.closed')); return }
    setAsgBusy(true)
    try {
      const payload: Record<string, unknown> = { assignment_id: asg.assignment.id, body: asgBody || null, file_base64: asgFile }
      if (asg.submission) {
        await api.data({ op: 'update', table: 'assignment_submissions', filters: [{ op: 'eq', col: 'id', val: asg.submission.id }], payload })
      } else {
        await api.data({ op: 'insert', table: 'assignment_submissions', payload })
      }
      toast.success(t('asg.submittedOk'))
      const r = await api.view<{ assignment: Assignment; submission: AssignmentSubmission | null }>('assignment_for_lesson', { lesson_id: lesson?.id })
      setAsg(r.data)
      setAsgBody('')
      setAsgFile(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAsgBusy(false) }
  }

  if (!profile) return <SealEmpty title="Sessão necessária" />
  if (!data) return <Loading />
  if (!lesson) return <SealEmpty icon={BookOpen} title={t('c.noData')} />

  const doneSet = new Set(data.completed)
  // v2.161 (DV): em cursos PADRÃO as aulas ao vivo ficam FORA da lista e da
  // sequência — o currículo, a progressão, o drip e os portões de testes contam
  // só aulas normais; as lives vivem na página própria (student/live).
  // v2.169 (EM): em cursos do TIPO «live» a sequência É a agenda — todas as
  // aulas são sessões agendadas, ordenadas pela data (cada uma abre pelo seu
  // horário; sem travas sequenciais nem drip, que não fazem sentido aqui).
  const isLiveCourse = courseTypeOf(data.course) === 'live'
  const seqLessons = progressLessons(data.course, data.lessons)
  const liveCount = isLiveCourse ? 0 : data.lessons.length - seqLessons.length
  const idx = seqLessons.findIndex((l) => l.id === currentId)
  const isDone = doneSet.has(lesson.id)

  // v2.25: progressão sequencial — uma aula só fica acessível quando todas as
  // anteriores estão concluídas (o servidor também valida no lesson_progress).
  // v2.169 (EM): em cursos «live» NÃO há travas sequenciais — as sessões são
  // portadas pelo próprio horário (agendada/a decorrer/terminada).
  const locked = new Set<string>()
  if (!isLiveCourse) {
    let blocked = false
    for (const l of seqLessons) {
      if (blocked) locked.add(l.id)
      if (!doneSet.has(l.id)) blocked = true
    }
  }
  const canGoNext = idx >= 0 && idx < seqLessons.length - 1 && !locked.has(seqLessons[idx + 1].id)

  // v2.140 (AO): DRIP CONTENT — cursos com drip_days > 0 libertam a aula de
  // índice N só N × drip_days DIAS depois da inscrição (a 1.ª abre logo).
  // O servidor também recusa concluir uma aula ainda fechada; aqui o ecrã
  // bloqueia a lista, o player e o botão «marcar concluída» com a data de abertura.
  const dripAt = new Map<string, number>()
  if (!isLiveCourse) {
    const dripDays = Number(data.course.drip_days || 0)
    const enAt = data.enrollment?.created_at ? new Date(data.enrollment.created_at).getTime() : NaN
    if (dripDays > 0 && Number.isFinite(enAt)) {
      seqLessons.forEach((l, i) => { if (i > 0) dripAt.set(l.id, enAt + i * dripDays * 86400000) })
      for (const [lid, at] of [...dripAt]) if (nowTs >= at) dripAt.delete(lid)
      for (const lid of dripAt.keys()) locked.add(lid)
    }
  }
  const dripLockedHere = dripAt.has(lesson.id)
  const dripHereDate = dripLockedHere ? fmtDate(new Date(dripAt.get(lesson.id) as number).toISOString()) : ''

  // v2.21: estado da aula ao vivo (agendada / a decorrer / terminada)
  const sched = lesson.scheduled_at ? new Date(lesson.scheduled_at).getTime() : null
  const liveWindowMs = Math.max(15, Number(lesson.duration) || 60) * 60000
  const liveState = sched == null ? 'unscheduled' : nowTs < sched ? 'upcoming' : nowTs <= sched + liveWindowMs ? 'ongoing' : 'ended'
  const pad2 = (n: number) => String(n).padStart(2, '0')
  const calDates = sched ? `${new Date(sched).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${new Date(sched + liveWindowMs).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}` : ''
  const calUrl = sched ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${data.course.title} — ${lesson.title}`)}&dates=${calDates}&details=${encodeURIComponent(lesson.live_url || '')}` : ''

  // ─── v2.117 (roadmap): AVALIAÇÕES DO CURSO ───
  // A secção do player mostra periódicos, finais e exercícios SEM aula (os
  // exercícios ligados a uma aula continuam a ser o quiz dessa aula). Bloqueios:
  // periódico espera pela aula after_lesson_id; final espera o curso a 100%.
  const courseExtras = (courseQuizzes || []).filter((q) => !(
    (q.kind || 'exercise') === 'exercise' && q.lesson_id && data.lessons.some((l) => l.id === q.lesson_id)))
  // v2.161 (DV): o portão do teste final conta aulas CONCLUÍDAS da sequência (sem lives)
  const doneSeqCount = seqLessons.filter((l) => doneSet.has(l.id)).length
  const quizGate = (q: Quiz): 'ok' | 'lesson' | 'all' => {
    if (q.kind === 'periodic' && q.after_lesson_id && !doneSet.has(q.after_lesson_id)) return 'lesson'
    if (q.kind === 'final' && seqLessons.length > 0 && doneSeqCount < seqLessons.length) return 'all'
    return 'ok'
  }
  const openCourseQuiz = (q: Quiz) => {
    setCourseQuizOpen(q.id)
    void loadQuiz(q.id)
    try { window.scrollTo({ top: 0, behavior: 'smooth' }) } catch { /* sem scroll */ }
  }
  const quizBody = (
    <>
      {quiz && !quizResult && (
        <div className="space-y-5" data-testid="quiz">
          <div>
            <Badge className="bg-primary/10 text-primary border-primary/30"><HelpCircle className="w-3 h-3 mr-1" />{t('n.quizzes')}</Badge>
            <h2 className="text-lg font-bold mt-2">{quiz.quiz.title}</h2>
            <p className="text-xs text-muted-foreground mt-1">{t('st.minRequired')}: {quiz.quiz.passing_score}%{quiz.quiz.time_limit ? ` · ${quiz.quiz.time_limit} min` : ''}</p>
          </div>
          {quiz.questions.map((q, qi) => (
            <div key={q.id} className="border rounded-xl p-4">
              <p className="font-medium text-sm">{qi + 1}. {q.question_text} <span className="text-muted-foreground">({q.points} {t('in.points').toLowerCase()})</span></p>
              <div className="mt-3 space-y-2">
                {q.question_type === 'multiple_choice' ? (
                  (q.options || []).map((o) => (
                    <label key={o.id} className="flex items-center gap-2.5 px-3 py-2 rounded-lg border hover:bg-secondary/60 cursor-pointer text-sm">
                      <input type="radio" name={`q_${q.id}`} checked={answers[q.id] === o.id} onChange={() => setAnswers({ ...answers, [q.id]: o.id })} />
                      {o.text}
                    </label>
                  ))
                ) : (
                  <Input value={answers[q.id] || ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} placeholder={t('in.correctAnswer')} />
                )}
              </div>
            </div>
          ))}
          <Button className="w-full" onClick={submitQuiz} data-testid="quiz-submit">{t('st.submitQuiz')}</Button>
        </div>
      )}
      {quiz && quizResult && (
        <div className="text-center py-10" data-testid="quiz-result">
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center ${quizResult.passed ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
            <Trophy className="w-9 h-9" />
          </div>
          <h3 className="text-xl font-bold mt-4">{quizResult.passed ? t('st.passed') : t('st.failed')}</h3>
          <p className="text-muted-foreground mt-1">{t('st.yourScore')}: <span className="font-bold text-foreground">{quizResult.score}%</span> · {t('st.minRequired')}: {quiz.quiz.passing_score}%</p>
          <Button className="mt-5" onClick={() => loadQuiz(quiz.quiz.id)} variant="outline">{t('st.retry')}</Button>
        </div>
      )}
      {!quiz && <Loading />}
    </>
  )
  const courseQuizPane = (
    <div className="p-6" data-testid="course-quiz-pane">
      <button className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 mb-3" onClick={() => { setCourseQuizOpen(null); setQuiz(null) }} data-testid="course-quiz-back">
        <ArrowLeft className="w-3.5 h-3.5" /> {t('c.back')}
      </button>
      {quiz && (
        <div className="mb-4">
          <Badge className="bg-rose-500/10 text-rose-600 border-rose-500/30">
            {quiz.quiz.kind === 'periodic' ? <Repeat className="w-3 h-3 mr-1" /> : quiz.quiz.kind === 'final' ? <GraduationCap className="w-3 h-3 mr-1" /> : <HelpCircle className="w-3 h-3 mr-1" />}
            {t(quiz.quiz.kind === 'periodic' ? 'qz.kindPeriodic' : quiz.quiz.kind === 'final' ? 'qz.kindFinal' : 'qz.kindExercise')}
          </Badge>
        </div>
      )}
      {quizBody}
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto carsai-page-in">
      {/* topo editorial */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="min-w-0">
          <button className="carsai-underline text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5" onClick={() => navigate('student/dashboard')}>
            <ArrowLeft className="w-4 h-4" /> {t('n.myCourses')}
          </button>
          <h1 className="text-2xl font-bold mt-1.5 flex items-center gap-2 flex-wrap">
            {data.course.title}
            {/* v2.169 (EM): o tipo fica à vista no classroom */}
            {isLiveCourse && <Badge className="bg-violet-600 text-white text-[10px] gap-1"><Radio className="w-3 h-3" />{t('cty.liveBadge')}</Badge>}
          </h1>
          {isLiveCourse && <p className="text-[11px] text-muted-foreground mt-1">{t('cty.learnNote')}</p>}
          <div className="flex items-center gap-3 mt-2 max-w-md">
            <Progress value={Math.round((doneSeqCount / Math.max(1, seqLessons.length)) * 100)} className="flex-1 h-2" />
            <span className="text-xs font-bold tnum text-primary">{Math.round((doneSeqCount / Math.max(1, seqLessons.length)) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* v2.33: certificado — curso concluído a 100% */}
      {enrollDone && hasCert && (
        <div className="mb-5 carsai-surface rounded-2xl border border-emerald-500/40 bg-emerald-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-3" data-testid="cert-issued">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2"><Award className="w-4 h-4" /> {t('cert.issued')}</p>
          <Button size="sm" variant="outline" onClick={() => navigate('student/profile')}>{t('cert.viewProfile')}</Button>
        </div>
      )}
      {enrollDone && !hasCert && (certFee > 0 || !certTestRule.met) && (
        <div className="mb-5 carsai-surface rounded-2xl border border-amber-500/40 bg-amber-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-3" data-testid="cert-cta">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0"><Award className="w-5 h-5" /></div>
            <div className="min-w-0">
              <p className="font-semibold text-sm">{t('cert.available')}{certFee > 0 ? ` — ${fmtMoney(certFee, 'MZN')}` : ''}</p>
              <p className="text-xs text-muted-foreground">{t('cert.feeHint')}</p>
              {certTestRule.hasTests && !certTestRule.met && (
                <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mt-1" data-testid="cert-tests-required">
                  {t('cert.testsReq')} · {certTestRule.missing > 0
                    ? `${t('cert.testsMissing')}: ${certTestRule.missing}/${certTestRule.total}`
                    : `${t('cert.testsAvg')}: ${certTestRule.avg}% (min. 80%)`}
                </p>
              )}
            </div>
          </div>
          {certFee > 0 && (
            <Button size="sm" disabled={!certTestRule.met} onClick={() => setCertOpen(true)} data-testid="cert-open">{t('cert.get')} <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-4 gap-6">
        {/* player */}
        <div className="lg:col-span-3 space-y-5">
          <Card className="py-0 overflow-hidden carsai-panel" data-testid={courseQuizOpen ? 'quiz-player' : 'lesson-player'}>
            <CardContent className="p-0">
              {/* v2.117: teste do curso aberto → o card mostra SÓ o runner do teste */}
              {/* v2.140 (AO): aula ainda fechada pela liberação programada — o card mostra só o aviso com a data de abertura */}
              {courseQuizOpen ? courseQuizPane : dripLockedHere ? (
                <div className="p-8 text-center space-y-3" data-testid="drip-locked">
                  <span className="seal-outline w-14 h-14 mx-auto"><Lock className="w-6 h-6" /></span>
                  <p className="font-semibold text-lg">{t('st.dripLocked')}</p>
                  <p className="text-sm text-muted-foreground">{t('st.dripOpensOn').replace('{d}', dripHereDate)}</p>
                  <p className="text-xs text-muted-foreground">{t('st.dripDesc')}</p>
                </div>
              ) : (<>
              {lesson.lesson_type === 'video' && lesson.video_url && !isDirectVideo && (
                <div className="relative aspect-video bg-black">
                  <iframe ref={ytFrameRef} src={embedUrl} title={lesson.title} className="w-full h-full" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                  {/* v2.10: marca de água discreta com o e-mail do aluno (dissuade partilha de ecrã) */}
                  <div className="absolute inset-0 pointer-events-none flex items-end justify-end p-2 sm:p-3">
                    <span className="text-[10px] sm:text-xs text-white/45 bg-black/40 rounded px-2 py-0.5 select-none" data-testid="watermark">{profile?.email}</span>
                  </div>
                </div>
              )}
              {/* v2.18: vídeo directo com legendas (VTT) · v2.49: + controlos ±10 s / velocidade / PiP / ecrã inteiro */}
              {lesson.lesson_type === 'video' && lesson.video_url && isDirectVideo && (
                <div>
                  <video ref={videoRef} src={lesson.video_url} controls playsInline className="w-full aspect-video bg-black" data-testid="direct-video"
                    onLoadedMetadata={(e) => {
                      try { e.currentTarget.playbackRate = rate } catch { /* ignore */ }
                      // v2.167 (EK): retomar do último ponto guardado
                      try {
                        const saved = Number(localStorage.getItem(resumeKey || '') || 0)
                        const v = e.currentTarget
                        if (saved >= 15 && v.duration > 0 && saved < v.duration - 5) {
                          v.currentTime = saved
                          resumeSavedRef.current = saved
                          setResumedFrom(saved)
                        }
                      } catch { /* storage indisponível */ }
                    }}
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget
                      if (v.duration > 0 && v.currentTime / v.duration >= 0.95 && !videoDoneRef.current) {
                        videoDoneRef.current = true
                        try { localStorage.removeItem(resumeKey || '') } catch { /* ignore */ }
                        void markComplete()
                      }
                      // v2.167 (EK): guarda a posição (throttle ~5 s, best-effort)
                      try {
                        const last = resumeSavedRef.current
                        if (Math.floor(v.currentTime) - Math.floor(last) >= 5 && v.duration > 0 && v.currentTime / v.duration < 0.95) {
                          resumeSavedRef.current = v.currentTime
                          localStorage.setItem(resumeKey || '', String(Math.floor(v.currentTime)))
                        }
                      } catch { /* ignore */ }
                    }}>
                    {subs.map((s) => <track key={s.lang} kind="subtitles" src={s.src} srcLang={s.lang} label={s.label} />)}
                  </video>
                  {resumedFrom > 0 && (
                    <p className="text-[11px] text-muted-foreground px-4 py-1.5 border-b" data-testid="video-resume-note">
                      {t('st.resumedAt').replace('{t}', `${Math.floor(resumedFrom / 60)}:${String(Math.floor(resumedFrom % 60)).padStart(2, '0')}`)}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b text-xs" data-testid="direct-video-controls">
                    <button onClick={() => seekBy(-10)} title={t('st.skipBack')} aria-label={t('st.skipBack')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted hover:bg-secondary transition-colors">
                      <RotateCcw className="w-3.5 h-3.5" /> 10
                    </button>
                    <button onClick={() => seekBy(10)} title={t('st.skipFwd')} aria-label={t('st.skipFwd')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-muted hover:bg-secondary transition-colors">
                      10 <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <span className="inline-flex items-center gap-1 text-muted-foreground mx-1"><Gauge className="w-3.5 h-3.5" /> {t('st.speed')}</span>
                    {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                      <button key={r} onClick={() => setDirectRate(r)}
                        className={`px-2 py-0.5 rounded-md font-medium transition-colors ${rate === r ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-secondary'}`}>
                        {r}×
                      </button>
                    ))}
                    <button onClick={() => void togglePip()} title={t('st.pip')} aria-label={t('st.pip')}
                      className="ml-auto inline-flex items-center px-2 py-1 rounded-md bg-muted hover:bg-secondary transition-colors">
                      <PictureInPicture2 className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={toggleFullscreen} title={t('st.fullscreen')} aria-label={t('st.fullscreen')}
                      className="inline-flex items-center px-2 py-1 rounded-md bg-muted hover:bg-secondary transition-colors">
                      <Maximize className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {subs.length > 0 && (
                    <p className="flex items-center gap-1.5 px-4 py-2 text-xs text-muted-foreground border-b">
                      <Captions className="w-3.5 h-3.5" /> {t('st.captionsAvailable')}: {subs.map((s) => s.label).join(' · ')}
                    </p>
                  )}
                </div>
              )}
              {lesson.lesson_type === 'video' && lesson.video_url && isYoutubeVideo && (
                <div className="flex items-center gap-1.5 px-4 py-2 border-b text-xs" data-testid="speed-control">
                  <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground mr-1">{t('st.speed')}</span>
                  {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                    <button key={r} onClick={() => setSpeed(r)}
                      className={`px-2 py-0.5 rounded-md font-medium transition-colors ${rate === r ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-secondary'}`}>
                      {r}×
                    </button>
                  ))}
                </div>
              )}
              {lesson.lesson_type === 'video' && !lesson.video_url && (
                <div className="aspect-video flex items-center justify-center bg-[color:var(--ink)] text-[color:var(--ink-muted)] text-sm">Vídeo em preparação…</div>
              )}
              {lesson.lesson_type === 'pdf' && (
                <>
                  {lesson.pdf_base64 && (
                    <div className="flex flex-wrap items-center gap-2" data-testid="pdf-actions">
                      {/* web: descarregar; app nativa (Cordova): guardar no dispositivo para uso offline */}
                      {!isNativeApp() ? (
                        <>
                          <a href={lesson.pdf_base64} download={`aula-${lesson.id.slice(0, 8)}.pdf`}
                            className="inline-flex items-center gap-1.5 text-sm border rounded-lg px-3 py-1.5 hover:bg-secondary/60 transition-colors">
                            <Download className="w-4 h-4" /> {t('pdf.download')}
                          </a>
                          {/* v2.91: guardar no dispositivo (IndexedDB) para ler na página de Leitura offline */}
                          <Button size="sm" variant={pdfOffSaved ? 'secondary' : 'outline'} onClick={() => void toggleOfflinePdf()} data-testid="pdf-save-web">
                            {pdfOffSaved ? <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" /> : <WifiOff className="w-4 h-4 mr-1.5" />}
                            {pdfOffSaved ? t('off.saved') : t('off.save')}
                          </Button>
                        </>
                      ) : cordovaFsReady() ? (
                        <Button size="sm" variant={pdfSave === 'saved' ? 'secondary' : 'outline'} disabled={pdfSave === 'saving' || pdfSave === 'saved'} onClick={() => void savePdfOffline()} data-testid="pdf-save-offline">
                          {pdfSave === 'saving' ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : pdfSave === 'saved' ? <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" /> : <Download className="w-4 h-4 mr-1.5" />}
                          {pdfSave === 'saved' ? t('pdf.saved') : pdfSave === 'saving' ? t('pdf.saving') : t('pdf.saveOffline')}
                        </Button>
                      ) : null}
                      {pdfSave === 'err' && <span className="text-xs text-rose-600">{t('pdf.saveErr')}</span>}
                      {pdfSave === 'saved' && <span className="text-xs text-muted-foreground">{t('pdf.savedHint')}</span>}
                    </div>
                  )}
                  {lesson.pdf_base64
                    ? <iframe src={lesson.pdf_base64} title={lesson.title} className="w-full min-h-[32rem]" />
                    : <div className="aspect-video flex flex-col items-center justify-center gap-3 bg-secondary/40"><FileText className="w-10 h-10 text-muted-foreground" /><p className="text-sm text-muted-foreground">Material PDF em preparação</p></div>}
                </>
              )}
              {/* v2.112: p-4 no telemóvel — aula texto/HTML com margem própria
                  em ecrãs pequenos (regra: «não têm responsividade») */}
              {(lesson.lesson_type === 'text') && (
                <div className="p-4 sm:p-6">
                  {/* v2.72 (Z): guardar a aula para leitura offline */}
                  <div className="flex justify-end mb-3">
                    <Button size="sm" variant={offSaved ? 'secondary' : 'outline'} onClick={toggleOffline} data-testid="lesson-save-offline">
                      {offSaved ? <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" /> : <WifiOff className="w-4 h-4 mr-1.5" />}
                      {offSaved ? t('off.saved') : t('off.save')}
                    </Button>
                  </div>
                  {/* v2.139 (AL): aula texto/HTML num IFRAME ISOLADO — HTML
                      malformado (tabelas/divs não fechados, <style> que vaza,
                      larguras fixas) fica preso no iframe e nunca mais parte
                      a página (o RichContent inline deixava escapar). */}
                  <RichIsolated html={lesson.content} title={lesson.title} />
                </div>
              )}
              {lesson.lesson_type === 'quiz' && (
                <div className="p-6">{quizBody}</div>
              )}
              {/* v2.21: trabalho prático — instruções, prazo, entrega e nota */}
              {lesson.lesson_type === 'assignment' && (
                <div className="p-6 space-y-4" data-testid="assignment-panel">
                  <div>
                    <Badge className="bg-primary/10 text-primary border-primary/30"><ClipboardList className="w-3 h-3 mr-1" />{t('lty.assignment')}</Badge>
                    <h2 className="text-lg font-bold mt-2">{asg?.assignment.title || lesson.title}</h2>
                    {/* v2.117: duração do trabalho — abre em (quando definido) */}
                    {asg?.assignment.opens_at && (
                      <p className="text-xs mt-1 flex items-center gap-1.5 text-muted-foreground"><CalendarClock className="w-3.5 h-3.5" /> {t('asg.opens')}: {fmtDateTime(asg.assignment.opens_at)}</p>
                    )}
                    {asg?.assignment.due_date && (
                      <p className={`text-xs mt-1 flex items-center gap-1.5 ${nowTs > new Date(asg.assignment.due_date).getTime() ? 'text-rose-600' : 'text-muted-foreground'}`}>
                        <CalendarClock className="w-3.5 h-3.5" /> {t('asg.due')}: {fmtDateTime(asg.assignment.due_date)}
                        {nowTs > new Date(asg.assignment.due_date).getTime() && !asg.submission && ` · ${t('asg.late')}`}
                      </p>
                    )}
                  </div>
                  {/* v2.117 (roadmap): estado da JANELA — antes de abrir / encerrado */}
                  {asg && asgState === 'before' && (
                    <div className="border rounded-xl p-4 bg-sky-500/5 text-sm text-sky-700 dark:text-sky-400" data-testid="assignment-not-open">
                      <p className="font-semibold flex items-center gap-2"><Clock className="w-4 h-4" /> {t('asg.notOpen')}</p>
                      {asg.assignment.opens_at && <p className="text-xs mt-1 text-muted-foreground">{t('asg.opensOn').replace('{d}', fmtDateTime(asg.assignment.opens_at))}</p>}
                    </div>
                  )}
                  {asg && asgState === 'closed' && (
                    <div className="border rounded-xl p-4 bg-rose-500/5 text-sm text-rose-700 dark:text-rose-400" data-testid="assignment-closed">
                      <p className="font-semibold flex items-center gap-2"><CalendarClock className="w-4 h-4" /> {t('asg.closed')}</p>
                      {asg.assignment.due_date && <p className="text-xs mt-1 text-muted-foreground">{t('asg.closedOn').replace('{d}', fmtDateTime(asg.assignment.due_date))}</p>}
                    </div>
                  )}
                  {(asg?.assignment.description || lesson.description) && (
                    <RichContent html={asg?.assignment.description || lesson.description || ''} className="text-sm bg-secondary/40 rounded-lg p-4" />
                  )}
                  {/* estado da minha entrega */}
                  {asg?.submission?.status === 'graded' && (
                    <div className="border rounded-xl p-4 bg-emerald-500/5 space-y-2" data-testid="graded-box">
                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('asg.graded')} — {t('asg.grade')}: <span className="font-bold">{Number(asg.submission.grade)}%</span></p>
                      {/* v2.36: decomposição da nota por critérios da rubrica */}
                      {!!asg.submission.rubric_scores?.length && (
                        <div className="border rounded-lg p-3 space-y-1.5 bg-background/60" data-testid="rubric-breakdown">
                          <p className="text-xs font-semibold text-muted-foreground">{t('asg.rubricBreakdown')}</p>
                          {asg.submission.rubric_scores.map((r) => (
                            <div key={r.id} className="flex items-center gap-2 text-sm">
                              <span className="flex-1 min-w-0 truncate">{r.label}</span>
                              <span className="text-xs text-muted-foreground tabular-nums" dir="ltr">{r.score}/{r.max}</span>
                              <div className="w-20 hidden sm:block"><Progress value={r.max > 0 ? Math.min(100, (r.score / r.max) * 100) : 0} className="h-1.5" /></div>
                            </div>
                          ))}
                        </div>
                      )}
                      {asg.submission.feedback && <div><p className="text-xs font-medium text-muted-foreground mb-1">{t('asg.feedback')}:</p><RichContent html={asg.submission.feedback} className="text-sm" /></div>}
                    </div>
                  )}
                  {asg?.submission && asg.submission.status !== 'graded' && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> {t('asg.submittedOn')}: {fmtDateTime(asg.submission.updated_at || asg.submission.created_at)} · {t('asg.awaitingGrade')}</p>
                  )}
                  {/* formulário de entrega (bloqueado depois da correcção e FORA da janela) */}
                  {asg && asgState === 'open' && asg.submission?.status !== 'graded' ? (
                    <div className="space-y-3 border rounded-xl p-4">
                      <Label>{asg.submission ? t('asg.resubmit') : t('asg.submitWork')}</Label>
                      <RichEditor value={asgBody} onChange={setAsgBody} variant="standard" />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-2 border rounded-xl px-3 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
                          {asgFile ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Upload className="w-4 h-4" />}<span className="truncate">{asgFile ? t('asg.fileReady') : t('asg.attachFile')}</span>
                          <input type="file" accept="application/pdf,image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setAsgFile(await fileToBase64(f)) }} />
                        </label>
                        {asgFile && <Button type="button" variant="ghost" size="sm" className="text-rose-600 h-8" onClick={() => setAsgFile(null)}><Trash2 className="w-3.5 h-3.5 mr-1" />{t('c.delete')}</Button>}
                        <Button className="ml-auto" onClick={submitAssignment} disabled={asgBusy} data-testid="submit-assignment">
                          {asgBusy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />} {t('asg.sendSubmission')}
                        </Button>
                      </div>
                    </div>
                  ) : asg && asg.submission?.status === 'graded' ? (
                    <p className="text-xs text-muted-foreground">{t('asg.gradedLocked')}</p>
                  ) : !asg ? <Loading /> : null}
                </div>
              )}
              {/* v2.21: aula ao vivo — estado, contagem e botão de entrada */}
              {lesson.lesson_type === 'live' && (
                <div className="p-6 space-y-4" data-testid="live-panel">
                  <div>
                    <Badge className={liveState === 'ongoing' ? 'bg-rose-500/10 text-rose-600 border-rose-500/30' : 'bg-primary/10 text-primary border-primary/30'}>
                      <Radio className="w-3 h-3 mr-1" />{t('lty.live')}
                    </Badge>
                    <h2 className="text-lg font-bold mt-2">{lesson.title}</h2>
                    {sched != null && <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5"><CalendarClock className="w-3.5 h-3.5" /> {t('live.scheduledAt')}: {fmtDateTime(lesson.scheduled_at)}</p>}
                  </div>
                  {liveState === 'upcoming' && sched != null && (() => {
                    const ms = sched - nowTs
                    const mins = Math.floor(ms / 60000), days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60)
                    const when = days > 0 ? `${days}d ${hours}h ${pad2(mins % 60)}m` : hours > 0 ? `${hours}h ${pad2(mins % 60)}m` : `${mins}m`
                    return (
                      <div className="border rounded-xl p-5 text-center bg-secondary/30">
                        <p className="text-sm text-muted-foreground">{t('live.startsIn')}</p>
                        <p className="stat-num text-3xl mt-1" dir="ltr">{when}</p>
                        {calUrl && <a href={calUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline mt-3"><CalendarClock className="w-3.5 h-3.5" /> {t('live.calendar')}</a>}
                      </div>
                    )
                  })()}
                  {liveState === 'ongoing' && (
                    <div className="border rounded-xl p-5 text-center bg-rose-500/5 space-y-3">
                      <p className="text-sm font-semibold text-rose-600 flex items-center justify-center gap-2"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse inline-block" /> {t('live.inProgress')}</p>
                      {lesson.live_url && !jitsiRoomFor(lesson.id, lesson.live_url) && (
                        <Button onClick={() => window.open(lesson.live_url as string, '_blank', 'noopener')} data-testid="join-live">{t('live.join')}</Button>
                      )}
                      {/* v2.29: sala Jitsi embutida (link meet.jit.si ou sala automática da aula) */}
                      {jitsiRoomFor(lesson.id, lesson.live_url) && (
                        <Button onClick={() => setEmbed({ room: jitsiRoomFor(lesson.id, lesson.live_url) as string, title: lesson.title })} data-testid="join-live-embed">
                          <Video className="w-4 h-4 mr-1.5" /> {t('live.embedJoin')}
                        </Button>
                      )}
                    </div>
                  )}
                  {liveState === 'ended' && <p className="text-sm text-muted-foreground text-center py-4">{t('live.ended')}</p>}
                  {liveState === 'unscheduled' && <p className="text-sm text-muted-foreground text-center py-4">{t('live.unscheduled')}</p>}
                  {lesson.live_url && liveState === 'upcoming' && <p className="text-xs text-muted-foreground text-center">{t('live.hintEarly')}</p>}
                </div>
              )}
              </>)}
            </CardContent>
          </Card>

          {/* v2.117: os blocos abaixo são da AULA — escondidos enquanto um teste do curso está aberto */}
          {!courseQuizOpen && (<>
          {/* v2.52 — U-3: avaliação rápida da aula (gosto/não gosto) */}
          <LessonRating courseId={courseId || ''} lessonId={lesson.id} />

          {/* v2.50 — S-1 + S-2: dúvidas da aula (comunidade) + caderno privado */}
          <div className="grid md:grid-cols-2 gap-5" data-testid="lesson-qa-notes">
            <LessonQAPanel courseId={courseId || ''} lessonId={lesson.id} />
            <LessonNotebook
              courseId={courseId || ''}
              lessonId={lesson.id}
              lessons={data.lessons.map((l) => ({ id: l.id, title: l.title }))}
              onJump={(lid) => setCurrentId(lid)}
            />
          </div>

          {lesson.description && lesson.lesson_type !== 'text' && lesson.lesson_type !== 'assignment' && (
            <RichContent html={lesson.description} className="text-sm text-muted-foreground" />
          )}

          {/* v2.135: rede externa — fundo do conteúdo da aula (nunca a premium/admin) */}
          <ExternalAdSlot placement="lesson_bottom" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" disabled={idx <= 0} onClick={() => { setCurrentId(seqLessons[idx - 1].id); setCourseQuizOpen(null) }}>
              <ArrowLeft className="w-4 h-4 mr-2" /> {t('st.prevLesson')}
            </Button>
            <div className="flex gap-2 items-center flex-wrap">
              {isDone ? (
                // v2.47 (lote R): estado CLARO — a aula já está concluída (antes o
                // botão simplesmente desaparecia e não se percebia o estado)
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1.5" data-testid="lesson-done-chip">
                  <CheckCircle2 className="w-4 h-4" /> {t('st.lessonDone')}
                </span>
              ) : lesson.lesson_type !== 'quiz' && !dripLockedHere && (
                <Button variant="outline" onClick={markComplete} data-testid="mark-complete">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> {t('st.markComplete')}
                </Button>
              )}
              {idx >= 0 && idx < seqLessons.length - 1 && (
                <Button onClick={() => { setCurrentId(seqLessons[idx + 1].id); setCourseQuizOpen(null) }} data-testid="next-lesson"
                  disabled={!canGoNext} title={canGoNext ? undefined : t('lk.completeFirst')}>
                  {canGoNext
                    ? <>{t('st.nextLesson')} <ArrowRight className="w-4 h-4 ml-2" /></>
                    : <><Lock className="w-4 h-4 mr-2" /> {t('lk.locked')}</>}
                </Button>
              )}
            </div>
          </div>
          {!isDone && lesson.lesson_type === 'video' && lesson.video_url && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5" data-testid="auto-complete-hint">
              <Clock className="w-3.5 h-3.5" /> {t('lk.autoComplete')}
            </p>
          )}
          </>)}
        </div>

        {/* lista de aulas */}
        <div className="lg:col-span-1">
          <Card className="py-0 lg:sticky lg:top-24 carsai-surface">
            <CardContent className="p-3">
              <p className="eyebrow px-2 py-1.5">{t('co.curriculum')}</p>
              <div className="space-y-1 max-h-[60vh] overflow-y-auto">
                {seqLessons.map((l, i) => {
                  const isLocked = locked.has(l.id)
                  // v2.56 (Y-1): cabeçalho de módulo quando o módulo muda (só visual)
                  const mod = (l.module_name || '').trim()
                  const prevMod = i > 0 ? (seqLessons[i - 1].module_name || '').trim() : ''
                  const showModule = !!mod && mod !== prevMod
                  return (
                    <Fragment key={l.id}>
                      {showModule && (() => {
                        // v2.59 (N-3): progresso por módulo — concluídas / total do módulo
                        const grp = seqLessons.filter((x) => (x.module_name || '').trim() === mod)
                        const doneN = grp.filter((x) => doneSet.has(x.id)).length
                        return (
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-primary/90 px-2.5 pt-2 pb-0.5 flex items-center gap-1.5">
                            <BookOpen className="w-3 h-3 shrink-0" /> <span className="truncate">{mod}</span>
                            <span className="ml-auto shrink-0 text-[9px] font-medium text-muted-foreground" data-testid="module-progress">{doneN}/{grp.length}</span>
                          </p>
                        )
                      })()}
                    <button onClick={() => { if (!isLocked) { setCurrentId(l.id); setCourseQuizOpen(null) } }} disabled={isLocked}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-colors ${
                        l.id === currentId ? 'bg-primary/10 text-primary font-medium' : isLocked ? 'opacity-55 cursor-not-allowed' : 'hover:bg-secondary'}`}
                      title={isLocked ? (dripAt.has(l.id) ? t('st.dripOpensOn').replace('{d}', fmtDate(new Date(dripAt.get(l.id) as number).toISOString())) : t('lk.completeFirst')) : undefined}>
                      {isLocked
                        ? <Lock className="w-4 h-4 text-muted-foreground/60 shrink-0" />
                        : doneSet.has(l.id) ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />}
                      <span className="flex-1 line-clamp-2">{l.title}</span>
                      <span className="text-muted-foreground/60 text-xs shrink-0">
                        {l.lesson_type === 'video' ? <PlayCircle className="w-3.5 h-3.5" /> : l.lesson_type === 'pdf' ? <FileText className="w-3.5 h-3.5" /> : l.lesson_type === 'quiz' ? <HelpCircle className="w-3.5 h-3.5" /> : l.lesson_type === 'assignment' ? <ClipboardList className="w-3.5 h-3.5" /> : l.lesson_type === 'live' ? <Video className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                      </span>
                      <span className="sr-only">{i}</span>
                    </button>
                    </Fragment>
                  )
                })}
              </div>
              {/* v2.117 (roadmap): AVALIAÇÕES DO CURSO — periódicos, finais e
                  exercícios fora das aulas. Antes os testes soltos do formador
                  «não apareciam em lugar nenhum» — agora aparecem aqui. */}
              {courseExtras.length > 0 && (
                <div className="mt-3 pt-3 border-t space-y-1" data-testid="course-assessments">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-primary/90 px-2.5 pb-1 flex items-center gap-1.5">
                    <GraduationCap className="w-3 h-3 shrink-0" /> <span className="truncate">{t('qz.sectionTitle')}</span>
                  </p>
                  {courseExtras.map((q) => {
                    const gate = quizGate(q)
                    const isLocked = gate !== 'ok'
                    const best = quizBest[q.id]
                    const gateHint = gate === 'lesson'
                      ? t('qz.lockedByLesson').replace('{t}', data.lessons.find((l) => l.id === q.after_lesson_id)?.title || '…')
                      : gate === 'all'
                        ? t('qz.lockedByCourse').replace('{d}', String(doneSeqCount)).replace('{n}', String(seqLessons.length))
                        : ''
                    return (
                      <button key={q.id} onClick={() => { if (!isLocked) { openCourseQuiz(q); setCourseQuizOpen(q.id) } }} disabled={isLocked}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-colors ${
                          courseQuizOpen === q.id ? 'bg-primary/10 text-primary font-medium' : isLocked ? 'opacity-55 cursor-not-allowed' : 'hover:bg-secondary'}`}
                        title={isLocked ? gateHint : undefined} data-testid={`course-quiz-${q.id}`}>
                        {isLocked
                          ? <Lock className="w-4 h-4 text-muted-foreground/60 shrink-0" />
                          : best ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <HelpCircle className="w-4 h-4 text-muted-foreground/40 shrink-0" />}
                        <span className="flex-1 min-w-0">
                          <span className="block line-clamp-2">{q.title}</span>
                          <span className="block text-[10px] text-muted-foreground">
                            {t(q.kind === 'final' ? 'qz.kindFinal' : q.kind === 'periodic' ? 'qz.kindPeriodic' : 'qz.kindExercise')}
                            {best ? ` · ${t('st.yourScore')}: ${Math.round(Number(best.score))}%` : ''}
                          </span>
                        </span>
                        {q.kind === 'final'
                          ? <GraduationCap className="w-3.5 h-3.5 text-rose-500/70 shrink-0" />
                          : q.kind === 'periodic' ? <Repeat className="w-3.5 h-3.5 text-sky-500/70 shrink-0" /> : <HelpCircle className="w-3.5 h-3.5 text-primary/70 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
              )}
              {/* v2.161 (DV): AULAS AO VIVO — fora da lista de aulas, acesso
                  INDEPENDENTE. O atalho leva à página «Ao vivo» (agenda com
                  contagem decrescente, Google Calendar e sala Jitsi); o N mostra
                  quantas lives o curso tem agendadas. Botão EMPILHADO (regra). */}
              {liveCount > 0 && (
                <div className="mt-3 pt-3 border-t space-y-1" data-testid="course-live">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-rose-600/90 px-2.5 pb-1 flex items-center gap-1.5">
                    <Video className="w-3 h-3 shrink-0" /> <span className="truncate">{t('n.live')}</span>
                  </p>
                  <button onClick={() => navigate('student/live')}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-sm transition-colors hover:bg-secondary"
                    data-testid="course-live-open">
                    <Radio className="w-4 h-4 text-rose-500 shrink-0" />
                    <span className="flex-1 min-w-0">{t('live.openLive')}</span>
                    <span className="text-muted-foreground/60 text-xs shrink-0" data-testid="course-live-count">{liveCount}</span>
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* v2.29: sala Jitsi embutida desta aula */}
      <JitsiDialog open={!!embed} onClose={() => setEmbed(null)} room={embed?.room || null} displayName={profile?.full_name || null} title={embed?.title} />

      {/* v2.33: pedido de certificado (taxa) */}
      <CertificateDialog open={certOpen} onClose={() => setCertOpen(false)} courseId={courseId || ''} fee={certFee} title={data.course.title} />
    </div>
  )
}

// ─── v2.33: pedido de certificado — taxa 250 MT (auto + manual) ──
// ─── v2.35: também certificado de TRILHA (pathId) — title recebe o nome da trilha ──
export function CertificateDialog({ open, onClose, courseId, fee, title, pathId }: {
  open: boolean; onClose: () => void; courseId?: string; fee: number; title?: string; pathId?: string
}) {
  const { t } = useI18n()
  const { settings, profile } = useApp()
  const [done, setDone] = useState<'pending' | null>(null)
  const [method, setMethod] = useState('')
  const [reference, setReference] = useState('')
  const [proof, setProof] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [autoBusy, setAutoBusy] = useState<string | null>(null)
  // v2.50 — S-6: cupão de trilha — desconto validado no servidor (mostrado aqui como informação)
  const [coupon, setCoupon] = useState('')
  const [couponPct, setCouponPct] = useState<number | null>(null)
  const [couponMsg, setCouponMsg] = useState<string | null>(null)
  const [couponBusy, setCouponBusy] = useState(false)

  const methods = (settings.payment_methods as { name: string; details: string; currency?: string }[]) || []
  const usdRate = Math.max(0.01, Number(settings.usd_mzn_rate) || 64)
  const autoMethods = [
    { id: 'stripe', name: 'Stripe', on: settings.pm_stripe_enabled === true },
    { id: 'paypal', name: 'PayPal', on: settings.pm_paypal_enabled === true },
    { id: 'mpesa', name: 'M-Pesa', on: settings.pm_mpesa_enabled === true },
    { id: 'emola', name: 'e-Mola', on: settings.pm_emola_enabled === true },
  ].filter((m) => m.on)
  const selMethod = methods.find((m) => m.name === method)

  // reset ao reabrir
  useEffect(() => {
    if (open) { setDone(null); setMethod(''); setReference(''); setProof(null); setCoupon(''); setCouponPct(null); setCouponMsg(null) }
  }, [open])

  // v2.50 — S-6: aplica o cupão (validação server-side; preço final é sempre do servidor)
  const applyCoupon = async () => {
    const code = coupon.trim().toUpperCase()
    if (!code || (!pathId && !courseId)) return
    setCouponBusy(true)
    setCouponMsg(null)
    try {
      const r = await api.couponCheck(code, pathId ? undefined : courseId, pathId)
      if (r.valid) { setCouponPct(r.discount_percent || 0); setCouponMsg(t('cert.couponOk').replace('{pct}', String(r.discount_percent || 0))) }
      else { setCouponPct(null); setCouponMsg(r.reason || t('cert.couponBad')) }
    } catch { setCouponPct(null); setCouponMsg(t('cert.couponBad')) } finally { setCouponBusy(false) }
  }
  const finalFee = couponPct != null ? Math.max(0, Math.round(fee * (100 - couponPct) / 100)) : fee

  const payAuto = async (provider: string) => {
    if (!profile) return
    setAutoBusy(provider)
    try {
      const r = await api.paymentsCheckout({ provider, kind: 'certificate', ...(pathId ? { path_id: pathId } : { course_id: courseId }), phone: '', ...(pathId && couponPct != null && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
      if (r.redirect_url) { window.location.href = r.redirect_url; return }
      if ((r as { free?: boolean }).free) { toast.success(t('cert.couponFree')); setDone('pending'); return }
      if (r.instruction) { toast.success(r.instruction); setDone('pending') }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAutoBusy(null) }
  }

  const submitManual = async () => {
    if (!profile || !method || !proof) return toast.error(t('c.error'))
    setBusy(true)
    try {
      // o preço é definido no SERVIDOR (pay_kind certificate → cert_fee / path_cert_fee)
      if (pathId) {
        await api.data({ op: 'insert', table: 'payments', payload: { pay_kind: 'certificate', path_id: pathId, method, reference, proof_base64: proof, ...(couponPct != null && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}) } })
      } else {
        await api.data({ op: 'insert', table: 'payments', payload: { pay_kind: 'certificate', course_id: courseId, method, reference, proof_base64: proof } })
      }
      toast.success(t('cert.sent'))
      setDone('pending')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose() }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto" data-testid="cert-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Award className="w-5 h-5 text-amber-500" /> {t('cert.dialogTitle')}</DialogTitle>
        </DialogHeader>
        {done === 'pending' ? (
          <div className="py-6 text-center space-y-3">
            <Clock className="w-10 h-10 text-amber-500 mx-auto" />
            <p className="font-semibold">{t('pay.pending')}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{t('cert.pendingInfo')}</p>
            <Button variant="outline" onClick={onClose}>{t('c.close')}</Button>
          </div>
        ) : (
          <div className="space-y-4">
            {title && <p className="text-sm text-muted-foreground -mt-1 truncate">{title}</p>}
            <div className="carsai-panel-ink rounded-2xl p-4 text-center space-y-0.5">
              <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('cert.feeLabel')}</p>
              <p className="stat-num text-3xl text-[color:var(--ink-text)]" dir="ltr" data-testid="cert-fee">{fmtMoney(finalFee, 'MZN')}</p>
              {couponPct != null && couponPct > 0 && (
                <p className="text-xs text-[color:var(--ink-muted)] line-through" dir="ltr">{fmtMoney(fee, 'MZN')}</p>
              )}
              {autoMethods.some((m) => m.id === 'stripe' || m.id === 'paypal') && (
                <p className="text-xs text-[color:var(--ink-muted)] mt-1" dir="ltr">≈ {fmtUsd(toUsd(finalFee, usdRate))} USD ({usdRate} MT/USD)</p>
              )}
            </div>
            {/* v2.50 — S-6: cupão de trilha (desconto no certificado da trilha) */}
            {pathId && (
              <div className="space-y-1.5" data-testid="cert-coupon">
                <div className="flex gap-2">
                  <Input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder={t('cert.couponPlaceholder')} className="font-mono" dir="ltr" data-testid="cert-coupon-input" />
                  <Button variant="outline" onClick={applyCoupon} disabled={couponBusy || !coupon.trim()} data-testid="cert-coupon-apply">
                    {couponBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('cert.couponApply')}
                  </Button>
                </div>
                {couponMsg && <p className={`text-xs ${couponPct != null ? 'text-emerald-600' : 'text-rose-600'}`}>{couponMsg}</p>}
              </div>
            )}
            {autoMethods.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('pay.autoTitle')}</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {autoMethods.map((m) => (
                    <Button key={m.id} variant="outline" size="sm" className="rounded-full" disabled={!!autoBusy} onClick={() => void payAuto(m.id)} data-testid={`cert-auto-${m.id}`}>
                      {autoBusy === m.id ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5 mr-1.5" />} {m.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            {methods.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('pay.manualTitle')}</p>
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger className="w-full"><SelectValue placeholder={t('st.selectMethod')} /></SelectTrigger>
                  <SelectContent>{methods.map((m) => <SelectItem key={m.name} value={m.name}>{m.name}</SelectItem>)}</SelectContent>
                </Select>
                {selMethod?.details && (
                  <p className="text-xs bg-primary/10 text-primary rounded-xl px-3 py-2 break-words flex items-start gap-1.5"><Lightbulb className="w-3.5 h-3.5 shrink-0 mt-px" /> {selMethod.details}</p>
                )}
                {selMethod?.currency === 'USD' && (
                  <p className="text-xs bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg px-3 py-2">
                    {t('ck.usdManual').replace('{usd}', fmtUsd(toUsd(fee, usdRate))).replace('{rate}', String(usdRate))}
                  </p>
                )}
                <Input value={reference} onChange={(e) => setReference(e.target.value)} placeholder={`${t('st.reference')} (${t('c.optional')})`} />
                <label className="flex items-center gap-2 border rounded-xl px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
                  {proof ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <Upload className="w-4 h-4 shrink-0" />}
                  <span className="truncate">{proof ? t('asg.fileReady') : t('st.proofHint')}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                    onChange={async (e) => { const f = e.target.files?.[0]; if (f) setProof(await fileToBase64(f, 800)) }} />
                </label>
                <Button className="w-full rounded-full" onClick={submitManual} disabled={busy || !method || !proof} data-testid="cert-submit">
                  {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />} {t('ck.sendPending')}
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

// ─── Checkout de matrícula (v2.25) ───────────────────────────
// Fluxo pedido: inscrever → checkout → escolher método.
// Automático: vai directo ao provedor e volta como aprovado ou cancelado.
// Manual: fica pendente até enviar o comprovativo (aprovação no admin).
type CheckoutCourse = Course & {
  instructor_name?: string; enrolled?: boolean; total_lessons?: number
}

export function CheckoutPage({ courseId }: { courseId?: string }) {
  const { t } = useI18n()
  const { profile, settings, navigate } = useApp()
  const [course, setCourse] = useState<CheckoutCourse | null>(null)
  const [loading, setLoading] = useState(!!courseId)
  const [enrolling, setEnrolling] = useState(false)
  // método: 'auto' | 'manual'
  const [tab, setTab] = useState<'auto' | 'manual'>('auto')
  const [phone, setPhone] = useState('')
  const [method, setMethod] = useState('')
  const [reference, setReference] = useState('')
  const [proof, setProof] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [autoBusy, setAutoBusy] = useState<string | null>(null)
  const [coupon, setCoupon] = useState('')
  const [couponInfo, setCouponInfo] = useState<{ valid: boolean; discount_percent?: number; final_amount?: number; currency?: string; reason?: string } | null>(null)
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  // v2.23: VIP/bolsa podem dar inscrição directa; v2.26: quota Premium também
  const [isVip, setIsVip] = useState(false)
  const [vipSource, setVipSource] = useState<string | null>(null)
  const [quotaLeft, setQuotaLeft] = useState(0)
  // v2.107: inscrições do utilizador — limite de inscrições directas VIP
  const [enr, setEnr] = useState<string[]>([])
  const [merit, setMerit] = useState<{ eligible: boolean; kind?: 'percent' | 'free' | null; percent?: number; rule_name?: string | null } | null>(null)
  const [done, setDone] = useState<'pending' | null>(null)

  const methods = (settings.payment_methods as { name: string; details: string; currency?: string }[]) || []
  // v2.33: taxa de conversão MZN→USD (1 USD = X MT) — mostrada ao utilizador;
  // a conversão COBRADA pelos provedores em USD é feita sempre no servidor
  const usdRate = Math.max(0.01, Number(settings.usd_mzn_rate) || 64)
  const methodCurrency = (name: string): string => methods.find((m) => m.name === name)?.currency || 'MZN'
  const autoMethods = [
    { id: 'stripe', name: 'Stripe', desc: t('pay.stripeDesc'), on: settings.pm_stripe_enabled === true },
    { id: 'paypal', name: 'PayPal', desc: t('pay.paypalDesc'), on: settings.pm_paypal_enabled === true },
    { id: 'mpesa', name: 'M-Pesa', desc: t('pay.mpesaDesc'), on: settings.pm_mpesa_enabled === true },
    { id: 'emola', name: 'e-Mola', desc: t('pay.emolaDesc'), on: settings.pm_emola_enabled === true },
  ].filter((m) => m.on)

  useEffect(() => {
    if (!profile || !courseId) { setLoading(false); return }
    api.view<CheckoutCourse>('course_detail', { id: courseId })
      .then((r) => { setCourse(r.data); setLoading(false) })
      .catch(() => { setCourse(null); setLoading(false) })
  }, [profile, courseId])

  useEffect(() => {
    if (!profile || !courseId || course?.enrolled) return
    api.view<{ vip_until: string | null; vip_source: string | null }>('my_cosmetics', {})
      .then((r) => {
        const v = r.data?.vip_until
        setIsVip(!!v && new Date(v).getTime() > Date.now())
        setVipSource(r.data?.vip_source || null)
      })
      .catch(() => { setIsVip(false); setVipSource(null) })
    api.view<{ course_quota: number; courses_used: number } | null>('prem_my_grant', {})
      .then((r) => setQuotaLeft(r.data ? Math.max(0, (r.data.course_quota || 0) - (r.data.courses_used || 0)) : 0))
      .catch(() => setQuotaLeft(0))
    // v2.107: inscrições do utilizador — para o limite VIP de inscrições directas
    api.data<{ course_id: string }>({ op: 'select', table: 'enrollments', filters: [{ op: 'eq', col: 'student_id', val: profile.id }] })
      .then((r) => setEnr([...new Set(((r.data || []) as unknown as { course_id: string }[]).map((e) => e.course_id).filter(Boolean))]))
      .catch(() => setEnr([]))
    if (course && !course.is_free) {
      api.meritCheck(courseId).then((r) => setMerit(r)).catch(() => setMerit(null))
    }
  }, [profile, courseId, course?.enrolled, course?.is_free])

  const meritFree = !!merit?.eligible && merit.kind === 'free'
  // v2.26: VIP da loja mantém acesso total; VIP de assinatura usa a quota do grant
  // v2.107: LIMITE VIP — inscrições directas já usadas. Aqui no checkout
  // (sem lista de pagamentos carregada) usa-se uma contagem CONSERVADORA:
  // 1.ª inscrição directa disponível; o guard do servidor valida a regra final
  // (cursos pagos sem pagamento aprovado). Regra: «é 1 curso, mas fiz 3».
  // v2.108 (regra: «deve depender de limite de acordo com benefício de VIP»):
  // o limite é lido do benefício configurado (prem_quota_courses — o MESMO
  // campo que o admin define nos benefícios Premium; omissão = 1)
  const vipQuota = Math.max(1, Math.round(Number(settings.prem_quota_courses ?? 1)) || 1)
  const shopVip = isVip && vipSource !== 'premium'
  const hasQuota = quotaLeft > 0
  const vipLeft = Math.max(0, vipQuota - enr.filter((cid) => cid !== courseId).length)
  const vipConsumed = vipLeft <= 0
  const freeAccess = !!course && (course.is_free || meritFree || (shopVip && !vipConsumed) || hasQuota)
  const meritPct = merit?.eligible && merit.kind === 'percent' ? Number(merit.percent || 0) : 0
  const basePrice = Number(course ? (course.discount_price ?? course.price ?? 0) : 0)
  const finalPrice = meritFree || (shopVip && !vipConsumed) || hasQuota ? 0 : Math.max(0, Math.round(basePrice * (100 - meritPct)) / 100)
  // v2.33: total a pagar + equivalente em USD (métodos que cobram em USD)
  const payableTotal = couponInfo?.valid ? (couponInfo.final_amount ?? finalPrice) : finalPrice
  // v2.46: cupão aplicado leva o total a ZERO → checkout vira confirmação de inscrição
  const couponZero = !!couponInfo?.valid && payableTotal <= 0
  const showUsd = tab === 'manual'
    ? !!method && methodCurrency(method) === 'USD'
    : autoMethods.some((m) => m.id === 'stripe' || m.id === 'paypal')

  // v2.46: confirmação de inscrição a preço ZERO — curso gratuito ou cupão 100%
  // vão pelo servidor (inscrição validada; cupão cria pagamento 0 MT + FACTURA 0);
  // VIP da loja / quota Premium / bolsa mantêm o insert directo (o guard de dados
  // valida o benefício e consome a quota no servidor)
  // v2.107: guard de cliente — com o limite VIP esgotado, bloqueia e avisa
  const confirmZero = async () => {
    if (!profile || !courseId) return
    if (!course?.is_free && !meritFree && shopVip && vipConsumed) {
      toast.error(t('st.vipLimitReached'))
      return
    }
    setEnrolling(true)
    try {
      const useCoupon = couponInfo?.valid && !!coupon.trim() && payableTotal <= 0
      if (course?.is_free || useCoupon) {
        const r = await api.paymentsZeroEnroll({ course_id: courseId, ...(useCoupon ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
        if (!r.ok) throw new Error(t('c.error'))
      } else {
        await api.data({ op: 'insert', table: 'enrollments', payload: { course_id: courseId, student_id: profile.id, status: 'active', progress: 0 } })
      }
      toast.success(t('st.enrollFree'))
      setCourse((c) => (c ? { ...c, enrolled: true } : c))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setEnrolling(false) }
  }

  const checkCoupon = async () => {
    if (!coupon.trim() || !courseId) return
    setCheckingCoupon(true)
    try {
      const r = await api.couponCheck(coupon.trim().toUpperCase(), courseId)
      setCouponInfo(r)
      if (r.valid) toast.success(t('st.couponApplied'))
      else toast.error(r.reason || t('st.couponInvalid'))
    } catch { toast.error(t('st.couponInvalid')); setCouponInfo(null) } finally { setCheckingCoupon(false) }
  }

  // checkout automático — cria o pagamento pendente e segue para o provedor;
  // o retorno (?confirm=…) é tratado em student/payments (aprovado/cancelado)
  const payAuto = async (provider: string) => {
    if (!profile || !courseId) return
    setAutoBusy(provider)
    try {
      // v2.46: cupão vai ao SERVIDOR — o montante cobrado já vem com desconto
      const r = await api.paymentsCheckout({ provider, kind: 'course', course_id: courseId, phone: phone.trim(), ...(couponInfo?.valid && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
      // v2.46: servidor detectou preço zero (cupão 100% / gratuito) → confirma a inscrição
      if ((r as { free?: boolean }).free) {
        setAutoBusy(null)
        await confirmZero()
        return
      }
      if (r.redirect_url) {
        window.location.href = r.redirect_url // Stripe/PayPal: redirect → volta aprovado/cancelado
        return
      }
      if (r.instruction) {
        toast.success(r.instruction) // M-Pesa/e-Mola: push no telefone
        setDone('pending')
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAutoBusy(null) }
  }

  // manual — fica pendente até o admin aprovar o comprovativo
  const submitManual = async () => {
    if (!profile || !courseId || !method || !proof) return toast.error(t('c.error'))
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'payments',
        payload: {
          user_id: profile.id, course_id: courseId, method, reference, proof_base64: proof,
          amount: payableTotal, currency: course?.currency || 'MZN', status: 'pending',
          ...(couponInfo?.valid && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}),
        },
      })
      toast.success(t('st.enrollSent'))
      setDone('pending')
      setProof(null); setReference(''); setCoupon(''); setCouponInfo(null)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (loading) return <Loading />
  if (!course) return <SealEmpty title={t('co.notFound')} action={<Button className="rounded-full" onClick={() => navigate('courses')}>{t('c.back')}</Button>} />

  // já inscrito → estado de sucesso
  if (course.enrolled) {
    return (
      <div className="max-w-lg mx-auto py-14 text-center" data-testid="checkout-enrolled">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold mt-5">{t('ck.enrolled')}</h1>
        <p className="text-muted-foreground mt-2">{course.title}</p>
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <Button onClick={() => navigate('student/learn', { course: course.id })} data-testid="checkout-go-learn">
            {t('co.continueLearning')} <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <Button variant="outline" onClick={() => navigate(`course/${course.slug || course.id}`)}>{t('ck.backToCourse')}</Button>
        </div>
      </div>
    )
  }

  // v2.46: preço ZERO (curso gratuito, VIP da loja, quota, bolsa 100% ou cupão
  // que chega a 0) → checkout sem métodos: só a mensagem e a confirmação
  if (freeAccess || couponZero) {
    return (
      <div className="max-w-lg mx-auto py-14 text-center" data-testid="checkout-free">
        <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
          <GraduationCap className="w-10 h-10" />
        </div>
        {/* v2.107: o estado «incluído» respeita o limite VIP */}
        <h1 className="text-2xl font-bold mt-5">{(shopVip && !vipConsumed) && !course.is_free ? t('co.vipIncluded') : hasQuota && !course.is_free ? t('co.quotaCovered') : meritFree ? t('co.meritFree') : t('co.enrollFree')}</h1>
        <p className="text-muted-foreground mt-2">{course.title}</p>
        {couponZero && (
          <div className="mt-5 mx-auto max-w-xs rounded-xl border bg-emerald-500/5 px-4 py-3 text-sm" data-testid="checkout-zero-summary">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">{t('st.coupon')} <span className="font-mono font-semibold text-foreground">{coupon.trim().toUpperCase()}</span></span>
              <span className="text-emerald-600 font-semibold">−{couponInfo?.discount_percent}%</span>
            </div>
            <div className="flex justify-between gap-3 mt-1.5 pt-1.5 border-t font-bold">
              <span>{t('ck.total')}</span><span data-testid="checkout-total-zero">{fmtMoney(0, course.currency)}</span>
            </div>
          </div>
        )}
        <p className="text-sm text-muted-foreground mt-4 max-w-sm mx-auto leading-relaxed">{couponZero ? t('ck.couponFree') : t('ck.freeInfo')}</p>
        <Button className="mt-6" onClick={confirmZero} disabled={enrolling} data-testid="checkout-enroll-free">
          {enrolling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          {t('co.enrollFree')} <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    )
  }

  // pendente (manual enviado ou push C2B à espera de confirmação)
  if (done === 'pending') {
    return (
      <div className="max-w-lg mx-auto py-14 text-center" data-testid="checkout-pending">
        <div className="w-20 h-20 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto">
          <Clock className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold mt-5">{t('pay.pending')}</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t('ck.pendingInfo')}</p>
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <Button onClick={() => navigate('student/payments')} data-testid="checkout-view-payments">{t('st.myPayments')}</Button>
          <Button variant="outline" onClick={() => navigate('student/dashboard')}>{t('n.dashboard')}</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-6" data-testid="checkout">
      <div>
        <button className="carsai-underline text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5" onClick={() => navigate(`course/${course.slug || course.id}`)}>
          <ArrowLeft className="w-4 h-4" /> {t('ck.backToCourse')}
        </button>
        <h1 className="carsai-h2 mt-1.5">{t('ck.title')}</h1>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* resumo do pedido */}
        <Card className="py-0 lg:col-span-2 h-fit carsai-panel"><CardContent className="p-5">
          <h2 className="eyebrow mb-4">{t('ck.summary')}</h2>
          <div className="flex gap-3">
            <B64Image src={course.thumbnail_base64} alt={course.title} seed={course.id} className="w-24 h-16 rounded-lg object-cover shrink-0" />
            <div className="min-w-0">
              <p className="font-medium text-sm leading-snug line-clamp-2">{course.title}</p>
              <p className="text-xs text-muted-foreground mt-1 truncate">{course.instructor_name}</p>
            </div>
          </div>
          <div className="carsai-panel-ink rounded-2xl mt-4 p-4 space-y-2 text-sm">
            <div className="flex justify-between gap-2"><span className="text-[color:var(--ink-muted)]">{t('ck.subtotal')}</span><span className="line-through text-[color:var(--ink-muted)]">{fmtMoney(basePrice, course.currency)}</span></div>
            {meritPct > 0 && <div className="flex justify-between gap-2 text-emerald-400"><span>{t('co.meritApplied').replace('{name}', merit?.rule_name || '')}</span><span>−{meritPct}%</span></div>}
            {couponInfo?.valid && <div className="flex justify-between gap-2 text-emerald-400"><span>{t('st.coupon')} {coupon.trim().toUpperCase()}</span><span>−{couponInfo.discount_percent}%</span></div>}
            <div className="flex justify-between gap-2 font-bold text-base"><span className="text-[color:var(--ink-text)]">{t('ck.total')}</span><span className="stat-num text-[color:var(--ink-text)]" data-testid="checkout-total">{fmtMoney(payableTotal, course.currency)}</span></div>
            {showUsd && (
              <div className="flex justify-between gap-2 text-[color:var(--ink-muted)]" data-testid="checkout-usd">
                <span>{t('ck.usdEquiv')}</span>
                <span dir="ltr" className="font-semibold text-[color:var(--ink-text)]">{fmtUsd(toUsd(payableTotal, usdRate))} <span className="text-xs font-normal">({usdRate} MT/USD)</span></span>
              </div>
            )}
          </div>
          <div className="border-t mt-4 pt-4">
            <Label>{t('st.coupon')} <span className="text-muted-foreground">({t('c.optional')})</span></Label>
            <div className="flex gap-2 mt-1.5">
              <Input value={coupon} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setCouponInfo(null) }} placeholder="CARSAI10" className="uppercase font-mono" maxLength={40} />
              <Button variant="outline" onClick={checkCoupon} disabled={!coupon.trim() || checkingCoupon} type="button">
                <TicketPercent className="w-4 h-4 mr-1.5" /> {t('st.couponApply')}
              </Button>
            </div>
          </div>
        </CardContent></Card>

        {/* métodos de pagamento */}
        <Card className="py-0 lg:col-span-3 carsai-panel"><CardContent className="p-5">
          <h2 className="eyebrow mb-1">{t('ck.method')}</h2>
          <p className="text-xs text-muted-foreground mb-4 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> {t('ck.secure')}</p>

          <div className="grid grid-cols-2 gap-2 mb-5">
            <button onClick={() => setTab('auto')} disabled={autoMethods.length === 0}
              className={cn('rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:opacity-40', tab === 'auto' ? 'border-primary bg-primary/10 text-primary font-semibold' : 'hover:bg-secondary')}>
              <span className="flex items-center gap-2"><Zap className="w-4 h-4" /> {t('pay.autoTitle')}</span>
              <span className="block text-[11px] text-muted-foreground mt-0.5">{t('ck.autoDesc')}</span>
            </button>
            <button onClick={() => setTab('manual')} disabled={methods.length === 0}
              className={cn('rounded-xl border px-4 py-3 text-left text-sm transition-colors disabled:opacity-40', tab === 'manual' ? 'border-primary bg-primary/10 text-primary font-semibold' : 'hover:bg-secondary')}>
              <span className="flex items-center gap-2"><Landmark className="w-4 h-4" /> {t('ck.manualTitle')}</span>
              <span className="block text-[11px] text-muted-foreground mt-0.5">{t('ck.manualDesc')}</span>
            </button>
          </div>

          {tab === 'auto' && autoMethods.length > 0 && (
            <div className="space-y-3" data-testid="checkout-auto">
              {autoMethods.some((m) => m.id === 'stripe' || m.id === 'paypal') && (
                <p className="text-xs text-muted-foreground bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg px-3 py-2" data-testid="checkout-usd-auto">
                  {t('ck.usdAuto').replace('{usd}', fmtUsd(toUsd(payableTotal, usdRate))).replace('{rate}', String(usdRate))}
                </p>
              )}
              <div className="grid sm:grid-cols-2 gap-2">
                {autoMethods.map((m) => (
                  <Button key={m.id} variant="outline" className="justify-start rounded-full"
                    disabled={autoBusy !== null || ((m.id === 'mpesa' || m.id === 'emola') && !phone.trim())}
                    onClick={() => void payAuto(m.id)} data-testid={`checkout-auto-${m.id}`}>
                    {autoBusy === m.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                    {m.name}
                    <span className="hidden sm:inline text-xs text-muted-foreground ml-2 truncate">{m.desc}</span>
                  </Button>
                ))}
              </div>
              {autoMethods.some((m) => m.id === 'mpesa' || m.id === 'emola') && (
                <div>
                  <Label>{t('pay.phone')} <span className="text-muted-foreground">({t('pay.phoneHint')})</span></Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5" placeholder="84 123 4567" inputMode="tel" />
                </div>
              )}
              <p className="text-xs text-muted-foreground">{t('ck.autoReturn')}</p>
            </div>
          )}

          {tab === 'auto' && autoMethods.length === 0 && (
            <p className="text-sm text-muted-foreground">{t('ck.noAuto')}</p>
          )}

          {tab === 'manual' && methods.length > 0 && (
            <div className="space-y-4" data-testid="checkout-manual">
              <div>
                <Label>{t('st.selectMethod')}</Label>
                <Select value={method} onValueChange={setMethod}>
                  <SelectTrigger className="mt-1.5"><SelectValue placeholder={t('st.selectMethod')} /></SelectTrigger>
                  <SelectContent>
                    {methods.map((m) => <SelectItem key={m.name} value={m.name}>{m.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {method && methods.find((m) => m.name === method)?.details && (
                <p className="text-sm bg-primary/10 text-primary rounded-xl px-3 py-2 break-words flex items-start gap-1.5">
                  <Lightbulb className="w-4 h-4 shrink-0 mt-px" /> {methods.find((m) => m.name === method)?.details}
                </p>
              )}
              {method && methodCurrency(method) === 'USD' && (
                <p className="text-xs bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg px-3 py-2" data-testid="checkout-manual-usd">
                  {t('ck.usdManual').replace('{usd}', fmtUsd(toUsd(payableTotal, usdRate))).replace('{rate}', String(usdRate))}
                </p>
              )}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>{t('st.reference')} <span className="text-muted-foreground">({t('c.optional')})</span></Label>
                  <Input value={reference} onChange={(e) => setReference(e.target.value)} className="mt-1.5" placeholder="MP1234.5678.A90123" />
                </div>
                <div>
                  <Label>{t('st.uploadProof')}</Label>
                  <label className="mt-1.5 flex items-center gap-2 border rounded-xl px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
                    {proof ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" /> : <Upload className="w-4 h-4 shrink-0" />}
                    <span className="truncate">{proof ? t('asg.fileReady') : t('st.proofHint')}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                      onChange={async (e) => { const f = e.target.files?.[0]; if (f) setProof(await fileToBase64(f, 800)) }} />
                  </label>
                </div>
              </div>
              <Button className="w-full rounded-full" onClick={submitManual} disabled={busy || !method || !proof} data-testid="checkout-manual-submit">
                {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                {t('ck.sendPending')}
              </Button>
              <p className="text-xs text-muted-foreground">{t('ck.pendingInfo')}</p>
            </div>
          )}

          {tab === 'manual' && methods.length === 0 && (
            <p className="text-sm text-muted-foreground">{t('ck.noManual')}</p>
          )}
        </CardContent></Card>
      </div>
    </div>
  )
}

// ─── Pagamentos ──────────────────────────────────────────────
export function PaymentsPage({ courseId }: { courseId?: string }) {
  const { t } = useI18n()
  const { profile, settings, route, navigate, refreshSession, loadSession } = useApp()
  const [pays, setPays] = useState<(Payment & { course_title?: string })[] | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [sel, setSel] = useState(courseId || '')
  const [method, setMethod] = useState('')
  const [reference, setReference] = useState('')
  const [proof, setProof] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  // v2.18: pagamento automático (push C2B) — telefone para M-Pesa/e-Mola
  const [phone, setPhone] = useState('')
  const [autoBusy, setAutoBusy] = useState<string | null>(null)
  // v2.12: cupom aplicável ao pagamento
  const [coupon, setCoupon] = useState('')
  // v2.22: map payment_id → invoice id
  const [invoiceMap, setInvoiceMap] = useState<Record<string, string>>({})
  const [couponInfo, setCouponInfo] = useState<{ valid: boolean; discount_percent?: number; final_amount?: number; currency?: string; reason?: string } | null>(null)
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  // v2.23: assinatura Premium activa + bolsa por mérito do curso seleccionado
  const [isVip, setIsVip] = useState(false)
  const [vipSource, setVipSource] = useState<string | null>(null)
  const [quotaLeft, setQuotaLeft] = useState(0)
  // v2.107: cursos em que o utilizador está inscrito — para contar as
  // inscrições directas VIP já usadas (limite configurado: 1 curso para VIP sem grant)
  const [enr, setEnr] = useState<string[]>([])
  const [meritInfo, setMeritInfo] = useState<{ eligible: boolean; kind?: 'percent' | 'free' | null; percent?: number; rule_name?: string | null } | null>(null)
  const [enrolling, setEnrolling] = useState(false)
  const methods = (settings.payment_methods as { name: string; details: string; currency?: string }[]) || []
  // v2.26: VIP da loja mantém acesso total; VIP de assinatura usa quota do grant
  const shopVip = isVip && vipSource !== 'premium'
  const hasQuota = quotaLeft > 0
  // v2.107: LIMITE VIP real — inscrições directas já usadas = cursos pagos em que
  // o utilizador está inscrito SEM pagamento aprovado. VIP sem grant (loja/admin/
  // legado) tem o limite do BENEFÍCIO (regra: «é 1 curso, mas fiz 3»); o cartão
  // «Premium activo» passa a reflectir o limite e desaparece quando ele é
  // atingido. v2.108: o limite é prem_quota_courses (se no benefício é 2,
  // passa a ser 2 inscrições — pedido do produto).
  const vipQuota = Math.max(1, Math.round(Number(settings.prem_quota_courses ?? 1)) || 1)
  const paidIds = new Set((pays || []).filter((p) => p.status === 'approved' && p.course_id).map((p) => p.course_id as string))
  const vipUsed = enr.filter((cid) => {
    const c = (courses || []).find((x) => x.id === cid)
    return !!c && !c.is_free && Number(c.discount_price ?? c.price ?? 0) > 0 && !paidIds.has(cid)
  }).length
  const vipLeft = Math.max(0, vipQuota - vipUsed)
  // v2.33: conversão MZN→USD mostrada para métodos/provedores que cobram em USD
  const usdRate = Math.max(0.01, Number(settings.usd_mzn_rate) || 64)
  const methodCurrency = (name: string): string => methods.find((m) => m.name === name)?.currency || 'MZN'

  // v2.18: provedores automáticos activos (segredos nunca chegam ao cliente — só flags)
  const autoMethods = [
    { id: 'stripe', name: 'Stripe', desc: t('pay.stripeDesc'), on: settings.pm_stripe_enabled === true },
    { id: 'paypal', name: 'PayPal', desc: t('pay.paypalDesc'), on: settings.pm_paypal_enabled === true },
    { id: 'mpesa', name: 'M-Pesa', desc: t('pay.mpesaDesc'), on: settings.pm_mpesa_enabled === true },
    { id: 'emola', name: 'e-Mola', desc: t('pay.emolaDesc'), on: settings.pm_emola_enabled === true },
  ].filter((m) => m.on)

  const load = useCallback(() => {
    if (!profile) return
    api.data<Payment & { course_title?: string }>({ op: 'select', table: 'payments', filters: [{ op: 'eq', col: 'user_id', val: profile.id }], order: { col: 'created_at', ascending: false } })
      .then(async (r) => {
        const rows = (r.data as unknown as (Payment & { course_title?: string })[]) || []
        const cs = await api.data<Course>({ op: 'select', table: 'courses' })
        const list = (cs.data as unknown as Course[]) || []
        setCourses(list)
        setPays(rows.map((p) => ({ ...p, course_title: list.find((c) => c.id === p.course_id)?.title || '' })))
      }).catch(() => setPays([]))
    // v2.107: inscrições do utilizador — para o limite de inscrições directas VIP
    api.data<{ course_id: string }>({ op: 'select', table: 'enrollments', filters: [{ op: 'eq', col: 'student_id', val: profile.id }] })
      .then((r) => setEnr([...new Set(((r.data || []) as unknown as { course_id: string }[]).map((e) => e.course_id).filter(Boolean))]))
      .catch(() => setEnr([]))
    // v2.22: facturas do utilizador (para abrir a factura dos pagamentos aprovados)
    api.data<{ id: string; payment_id: string | null }[]>({ op: 'select', table: 'invoices', filters: [{ op: 'eq', col: 'user_id', val: profile.id }] })
      .then((r) => setInvoiceMap(Object.fromEntries(((r.data || []) as { id: string; payment_id: string | null }[]).filter((i) => i.payment_id).map((i) => [i.payment_id as string, i.id]))))
      .catch(() => setInvoiceMap({}))
  }, [profile])
  useEffect(() => { load() }, [load])

  // v2.23/2.26: estado VIP + quota + elegibilidade de bolsa para o curso seleccionado
  // v2.107: extraído para refreshVip — chamado no arranque E depois de cada
  // inscrição directa (o cartão «Premium activo» desaparece quando a quota acaba:
  // Regra: «cada curso que escolho vem Premium activo… é 1 curso, mas fiz 3»)
  const refreshVip = useCallback(() => {
    if (!profile) return
    api.view<{ vip_until: string | null; vip_source: string | null }>('my_cosmetics', {})
      .then((r) => {
        const v = r.data?.vip_until
        setIsVip(!!v && new Date(v).getTime() > Date.now())
        setVipSource(r.data?.vip_source || null)
      })
      .catch(() => { setIsVip(false); setVipSource(null) })
    api.view<{ course_quota: number; courses_used: number } | null>('prem_my_grant', {})
      .then((r) => setQuotaLeft(r.data ? Math.max(0, (r.data.course_quota || 0) - (r.data.courses_used || 0)) : 0))
      .catch(() => setQuotaLeft(0))
  }, [profile])
  useEffect(() => { refreshVip() }, [refreshVip])
  useEffect(() => {
    if (!profile || !sel) { setMeritInfo(null); return }
    const cr = courses.find((c) => c.id === sel)
    if (!cr || cr.is_free) { setMeritInfo(null); return }
    api.meritCheck(sel).then((r) => setMeritInfo(r)).catch(() => setMeritInfo(null))
  }, [profile, sel, courses])

  // v2.23: inscrição directa (Premium activo ou bolsa 100%)
  // v2.107: LIMITE VIP aplicado no cliente — VIP sem grant (loja/admin/legado)
  // só tem 1 inscrição directa (o servidor v2.107 passa a recusar a 2.ª também);
  // o estado de quota é recarregado depois de cada inscrição — o cartão
  // «Premium activo» já NÃO aparece em todos os cursos para sempre
  const enrollIncluded = async () => {
    if (!profile || !sel) return
    if (shopVip ? vipLeft <= 0 : !hasQuota) {
      toast.error(t('st.vipLimitReached'))
      return
    }
    setEnrolling(true)
    try {
      await api.data({ op: 'insert', table: 'enrollments', payload: { course_id: sel, student_id: profile.id, status: 'active', progress: 0 } })
      toast.success(t('st.enrollFree'))
      setSel('')
      refreshVip()
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setEnrolling(false) }
  }

  // v2.46: cupão 100% — inscrição gratuita pelo servidor (pagamento 0 MT + factura 0)
  const enrollZeroCoupon = async () => {
    if (!profile || !sel) return
    setEnrolling(true)
    try {
      const r = await api.paymentsZeroEnroll({ course_id: sel, ...(coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
      if (!r.ok) throw new Error(t('c.error'))
      toast.success(t('st.enrollFree'))
      setCoupon(''); setCouponInfo(null); setSel('')
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setEnrolling(false) }
  }

  // v2.18: retorno do checkout automático (?confirm=<id>&provider=…&session_id/token=…)
  // valida junto do provedor e aprova (server-side) — depois limpa a URL e recarrega
  const confirmKey = `${route.params.confirm || ''}|${route.params.provider || ''}`
  const [confirmed, setConfirmed] = useState('')
  useEffect(() => {
    const ref = route.params.confirm
    const provider = route.params.provider
    if (!ref || !provider || confirmed === confirmKey) return
    setConfirmed(confirmKey)
    api.paymentsConfirm({
      provider, ref, kind: (route.params.kind as 'course' | 'donation') || 'course',
      ...(route.params.session_id ? { session_id: route.params.session_id } : {}),
      ...(route.params.token ? { token: route.params.token } : {}),
    }).then(async (r) => {
      if (r.ok) {
        toast.success(t('pay.autoApproved'))
        await Promise.all([loadSession(), refreshSession()])
        load()
      } else if (r.pending) toast.message(t('pay.pending'))
      else toast.error(r.error || t('c.error'))
    }).catch(() => toast.error(t('pay.pending')))
    // limpa os parâmetros da URL (mantém /student/payments)
    navigate('student/payments', {}, { replace: true })
  }, [confirmKey, confirmed, route.params, navigate, load, t, loadSession, refreshSession])

  const submit = async () => {
    if (!profile || !sel || !method || !proof) return toast.error(t('c.error'))
    const course = courses.find((c) => c.id === sel)
    // v2.46: o montante pendente reflecte o cupão (antes ia o preço cheio)
    const baseAmount = Number(course?.discount_price ?? course?.price ?? 0)
    const finalAmount = couponInfo?.valid ? (couponInfo.final_amount ?? baseAmount) : baseAmount
    setBusy(true)
    try {
      await api.data({
        op: 'insert', table: 'payments',
        payload: {
          user_id: profile.id, course_id: sel, method, reference, proof_base64: proof,
          amount: finalAmount, currency: course?.currency || 'MZN', status: 'pending',
          ...(couponInfo?.valid && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}),
        },
      })
      toast.success(t('st.enrollSent'))
      setProof(null); setReference(''); setCoupon(''); setCouponInfo(null)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // v2.18: checkout automático — cria a linha pendente e segue para o provedor
  const payAuto = async (provider: string) => {
    if (!profile || !sel) return
    setAutoBusy(provider)
    try {
      // v2.46: cupão vai ao SERVIDOR — montante cobrado já vem com desconto
      const r = await api.paymentsCheckout({ provider, kind: 'course', course_id: sel, phone: phone.trim(), ...(couponInfo?.valid && coupon.trim() ? { coupon_code: coupon.trim().toUpperCase() } : {}) })
      // v2.46: preço zero detectado no servidor (cupão 100% / gratuito) → confirma
      if ((r as { free?: boolean }).free) {
        setAutoBusy(null)
        await enrollZeroCoupon()
        return
      }
      if (r.redirect_url) {
        window.location.href = r.redirect_url // stripe/paypal: redirect
        return
      }
      if (r.instruction) toast.success(r.instruction) // mpesa/emola: push no telefone
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setAutoBusy(null) }
  }

  if (!profile) return <SealEmpty title="Sessão necessária" />

  const selCourse = courses.find((c) => c.id === sel)

  const checkCoupon = async () => {
    if (!coupon.trim() || !sel) return
    setCheckingCoupon(true)
    try {
      const r = await api.couponCheck(coupon.trim().toUpperCase(), sel)
      setCouponInfo(r)
      if (r.valid) toast.success(t('st.couponApplied'))
      else toast.error(r.reason || t('st.couponInvalid'))
    } catch { toast.error(t('st.couponInvalid')); setCouponInfo(null) } finally { setCheckingCoupon(false) }
  }

  return (
    <div className="max-w-5xl mx-auto carsai-page-in space-y-6" data-testid="student-payments">
      <div>
        <h1 className="carsai-h2">{t('st.myPayments')}</h1>
      </div>

      {/* novo pagamento */}
      <Card className="py-0 carsai-panel"><CardContent className="p-6">
        <h2 className="eyebrow mb-4">{t('st.payFor')}</h2>
        {/* v2.107: [&>*]:min-w-0 — células da grelha podem ENCOLHER (por omissão
            min-width:auto estica a coluna com títulos longos e o conteúdo SAI do
            cartão); SelectTrigger ganha w-full (a base é w-fit → esticava) */}
        <div className="grid sm:grid-cols-2 gap-4 [&>*]:min-w-0">
          <div>
            <Label>{t('n.courses')}</Label>
            <Select value={sel} onValueChange={(v) => { setSel(v); setCouponInfo(null) }}>
              <SelectTrigger className="mt-1.5 w-full"><SelectValue placeholder={t('n.courses')} /></SelectTrigger>
              <SelectContent>
                {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title} — {c.is_free ? t('co.free') : fmtMoney(c.discount_price || c.price, c.currency)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>{t('st.selectMethod')}</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="mt-1.5 w-full"><SelectValue placeholder={t('st.selectMethod')} /></SelectTrigger>
              <SelectContent>
                {methods.map((m) => <SelectItem key={m.name} value={m.name}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        {method && methods.find((m) => m.name === method)?.details && (
          <p className="text-sm bg-primary/10 text-primary rounded-xl px-3 py-2 mt-3 break-words flex items-start gap-1.5">
            <Lightbulb className="w-4 h-4 shrink-0 mt-px" /> {methods.find((m) => m.name === method)?.details}
          </p>
        )}
        {/* v2.33: método que cobra em USD — mostra o equivalente do curso escolhido */}
        {method && methodCurrency(method) === 'USD' && selCourse && (
          <p className="text-xs bg-blue-500/10 text-blue-700 dark:text-blue-400 rounded-lg px-3 py-2 mt-3" data-testid="payments-manual-usd">
            {t('ck.usdManual').replace('{usd}', fmtUsd(toUsd(Number(selCourse.discount_price || selCourse.price || 0), usdRate))).replace('{rate}', String(usdRate))}
          </p>
        )}

        {/* v2.23/2.26: VIP da loja ou quota Premium activa — inscrição directa
            v2.107: o cartão respeita o LIMITE — só aparece quando AINDA há
            inscrições directas (VIP sem grant = 1; quota = quotaLeft) */}
        {((shopVip && vipLeft > 0) || hasQuota) && sel && (
          <div className="mt-4 carsai-surface rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="premium-included-card">
            <div className="min-w-0">
              <p className="text-sm font-semibold flex items-center gap-1.5"><Crown className="w-4 h-4 text-amber-500" /> {shopVip ? t('st.premiumIncluded') : t('st.quotaIncluded')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{shopVip ? String(t('st.premiumIncludedHint')).replace('{n}', String(vipLeft)) : String(t('st.quotaIncludedHint')).replace('{n}', String(quotaLeft))}</p>
            </div>
            <Button size="sm" className="shrink-0" onClick={enrollIncluded} disabled={enrolling}>{enrolling ? t('c.loading') : t('st.enrollDirect')}</Button>
          </div>
        )}
        {/* v2.46: cupão 100% — inscrição gratuita com factura a 0 */}
        {couponInfo?.valid && (couponInfo.final_amount ?? 0) <= 0 && sel && (
          <div className="mt-4 carsai-surface rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex flex-wrap items-center justify-between gap-3" data-testid="coupon-free-card">
            <div>
              <p className="text-sm font-semibold flex items-center gap-1.5"><TicketPercent className="w-4 h-4 text-emerald-600" /> {t('ck.couponFreeTitle')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('ck.couponFree')}</p>
            </div>
            <Button size="sm" onClick={enrollZeroCoupon} disabled={enrolling}>{enrolling ? t('c.loading') : t('st.enrollDirect')}</Button>
          </div>
        )}
        {/* v2.23: bolsa por mérito aplicada automaticamente pelo servidor */}
        {meritInfo?.eligible && !isVip && (
          <div className="mt-4 carsai-surface rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center gap-2" data-testid="merit-applied-card">
            <GraduationCap className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              {meritInfo.kind === 'free'
                ? t('st.meritFreeCard')
                : `${t('st.meritAppliedCard').replace('{name}', meritInfo.rule_name || '')} (−${meritInfo.percent}%)`}
            </p>
          </div>
        )}

        {/* v2.18: métodos automáticos (confirmação instantânea via provedor) */}
        {autoMethods.length > 0 && (
          <div className="mt-5 rounded-2xl border bg-secondary/30 p-4 space-y-3" data-testid="auto-methods">
            <div>
              <p className="eyebrow"><Zap className="w-3.5 h-3.5 text-primary" /> {t('pay.autoTitle')}</p>
              <p className="text-xs text-muted-foreground">{t('pay.autoHint')}</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-2 [&>*]:min-w-0 [&>*]:w-full">
              {autoMethods.map((m) => (
                <Button key={m.id} variant="outline" className="justify-start min-w-0 rounded-full"
                  disabled={!sel || autoBusy !== null || ((m.id === 'mpesa' || m.id === 'emola') && !phone.trim())}
                  onClick={() => void payAuto(m.id)} data-testid={`auto-pay-${m.id}`}>
                  {autoBusy === m.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CreditCard className="w-4 h-4 mr-2" />}
                  <span className="truncate">{m.name}</span>
                  <span className="hidden sm:inline text-xs text-muted-foreground ml-2 truncate">{m.desc}</span>
                </Button>
              ))}
            </div>
            {(autoMethods.some((m) => m.id === 'mpesa' || m.id === 'emola')) && (
              <div>
                <Label>{t('pay.phone')} <span className="text-muted-foreground">({t('pay.phoneHint')})</span></Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5" placeholder="84 123 4567" inputMode="tel" />
              </div>
            )}
            {autoBusy && <p className="text-xs text-muted-foreground">{t('pay.waitingProvider')}</p>}
          </div>
        )}
        {/* v2.12: cupom de desconto */}
        <div className="grid sm:grid-cols-2 gap-4 mt-4 [&>*]:min-w-0">
          <div>
            <Label>{t('st.coupon')} <span className="text-muted-foreground">({t('c.optional')})</span></Label>
            {/* v2.107: flex-wrap + min-w-0/flex-1 no input — o botão nunca empurra
                o input para fora do cartão em ecrãs estreitos */}
            <div className="flex flex-wrap gap-2 mt-1.5">
              <Input value={coupon} onChange={(e) => { setCoupon(e.target.value.toUpperCase()); setCouponInfo(null) }} placeholder="CARSAI10"
                className="uppercase font-mono min-w-0 flex-1" maxLength={40} disabled={!sel} />
              <Button variant="outline" className="shrink-0" onClick={checkCoupon} disabled={!coupon.trim() || !sel || checkingCoupon} type="button">
                <TicketPercent className="w-4 h-4 mr-1.5" /> {t('st.couponApply')}
              </Button>
            </div>
          </div>
          <div className="flex items-end">
            {couponInfo?.valid ? (
              <div className="w-full text-sm bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded-lg px-3 py-2">
                <p className="font-semibold">-{couponInfo.discount_percent}% · {t('st.finalAmount')}: <span className="font-bold">{fmtMoney(couponInfo.final_amount ?? 0, couponInfo.currency)}</span></p>
              </div>
            ) : (
              <p className="text-xs text-muted-foreground px-3">{t('st.couponHint')}</p>
            )}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          <div>
            <Label>{t('st.reference')} <span className="text-muted-foreground">({t('c.optional')})</span></Label>
            <Input value={reference} onChange={(e) => setReference(e.target.value)} className="mt-1.5" placeholder="MP1234.5678.A90123" />
          </div>
          <div>
            <Label>{t('st.uploadProof')}</Label>
            <label className="mt-1.5 flex items-center gap-2 border rounded-xl px-3 py-2.5 cursor-pointer hover:bg-secondary/50 text-sm">
              {proof ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Upload className="w-4 h-4" />}
              <span className="truncate">{proof ? t('asg.fileReady') : t('st.proofHint')}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                onChange={async (e) => { const f = e.target.files?.[0]; if (f) setProof(await fileToBase64(f, 800)) }} />
            </label>
          </div>
        </div>
        <Button className="mt-4 rounded-full" onClick={submit} disabled={busy || !sel || !method || !proof} data-testid="payment-submit">
          <Send className="w-4 h-4 mr-2" /> {t('st.sendPayment')}
        </Button>
      </CardContent></Card>

      {/* histórico */}
      <div>
        <h2 className="font-semibold text-lg mb-3">{t('c.history') || 'Histórico'}</h2>
        {!pays ? <Loading /> : pays.length === 0 ? <SealEmpty icon={CreditCard} title={t('st.noPayments')} /> : (
          <div className="carsai-surface rounded-2xl divide-y overflow-hidden">
            {pays.map((p) => (
              <div key={p.id} className="p-4 flex flex-wrap items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0"><CreditCard className="w-5 h-5" /></span>
                <div className="flex-1 min-w-40">
                  <p className="font-medium text-sm">{p.course_title || '—'}</p>
                  <p className="text-xs text-muted-foreground">{p.method} · {p.reference || '—'} · {fmtDate(p.created_at)}</p>
                </div>
                <span className="stat-num">{fmtMoney(p.amount, p.currency)}</span>
                <Badge variant={p.status === 'approved' ? 'default' : p.status === 'pending' ? 'secondary' : 'destructive'}
                  className={p.status === 'approved' ? 'bg-emerald-600' : ''}>
                  {t(`s.${p.status}`)}
                </Badge>
                {p.status === 'approved' && invoiceMap[p.id] && (
                  <Button size="sm" variant="outline" className="rounded-full" onClick={() => navigate('invoice', { id: invoiceMap[p.id] })} data-testid="invoice-open">
                    <FileText className="w-3.5 h-3.5 mr-1.5" />{t('inv.open')}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Certificados ────────────────────────────────────────────

// ─── v2.156 (CI): AS MINHAS NOTAS — boletim do estudante ──
// O gradebook é do formador; o estudante não tinha UM sítio com os seus
// resultados. Esta página lista o MELHOR resultado por teste (quiz_attempts
// 'graded'), agrupado por curso, com tipo de teste, mínimo para passar,
// n.º de tentativas e data do último envio. Route: student/grades.
type MyGradeRow = {
  quiz_id: string; quiz_title: string; kind: string; passing_score: number
  course_id: string; course_title: string; best: number; tries: number; last_at: string
}

export function MyGradesPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<MyGradeRow[] | null>(null)

  useEffect(() => {
    api.view<MyGradeRow[]>('my_grades', {}).then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [])

  const kindLabel = (k: string) => (k === 'final' ? t('qz.kindFinal') : k === 'periodic' ? t('qz.kindPeriodic') : t('qz.kindExercise'))
  const kindTone = (k: string) => (k === 'final'
    ? 'bg-violet-500/10 text-violet-600 border-violet-500/20'
    : k === 'periodic'
      ? 'bg-sky-500/10 text-sky-600 border-sky-500/20'
      : 'bg-stone-500/10 text-stone-600 border-stone-500/20')

  // agrupar por curso (a vista já ordena por curso → data desc)
  const byCourse = useMemo(() => {
    const m = new Map<string, MyGradeRow[]>()
    for (const r of rows || []) {
      const arr = m.get(r.course_title) || []
      arr.push(r)
      m.set(r.course_title, arr)
    }
    return Array.from(m.entries())
  }, [rows])

  if (!rows) return <Loading />

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-6" data-testid="student-grades">
      <div>
        <h1 className="carsai-h2">{t('mg.title')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('mg.sub')}</p>
      </div>
      {rows.length === 0 ? (
        <SealEmpty title={t('mg.empty')} />
      ) : (
        byCourse.map(([courseTitle, list]) => (
          <div key={courseTitle} className="carsai-surface rounded-2xl overflow-hidden">
            <div className="bg-secondary/40 px-4 py-2.5 flex items-center justify-between gap-2">
              <p className="font-semibold text-sm truncate">{courseTitle}</p>
              <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => navigate('student/learn', { course: list[0].course_id })}>
                {t('co.continueLearning')} <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
            <div className="divide-y">
              {list.map((r) => {
                const pass = r.passing_score > 0 && r.best >= r.passing_score
                return (
                  <div key={r.quiz_id} className="flex flex-wrap items-center gap-2 px-4 py-3" data-testid="grade-row">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{r.quiz_title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {r.tries > 1 ? t('mg.tries').replace('{n}', String(r.tries)) : t('mg.oneTry')} · {t('mg.last')}: {fmtDate(r.last_at)}
                      </p>
                    </div>
                    <Badge variant="outline" className={`text-[10px] shrink-0 ${kindTone(r.kind)}`}>{kindLabel(r.kind)}</Badge>
                    <span className={`stat-num text-sm w-14 text-end ${pass ? 'text-emerald-600' : r.passing_score > 0 ? 'text-amber-600' : 'text-foreground'}`} data-testid="grade-best">
                      {String(Math.round(r.best)).replace('.', ',')}%
                    </span>
                    {r.passing_score > 0 ? (
                      <span className={`text-[10px] w-16 text-end shrink-0 ${pass ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {pass ? t('mg.passed') : t('mg.min').replace('{n}', String(r.passing_score))}
                      </span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export function CertificatesPage() {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const [certs, setCerts] = useState<(Certificate & { course_title?: string })[] | null>(null)
  const [qrMap, setQrMap] = useState<Record<string, string>>({})
  // v2.100: baixar PDF directo por cartão (evita duplos cliques)
  const [pdfBusySerial, setPdfBusySerial] = useState<string | null>(null)
  // v2.144 (AZ): histórico escolar — busy do download
  const [trBusy, setTrBusy] = useState(false)
  // v2.101: pedir o IDIOMA do documento antes de gerar o PDF
  const dlg = useDocLang()

  // v2.154 (BY): PARTILHAR o certificado — WhatsApp é o canal n.º 1 em
  // Moçambique e no PALOP, por isso: Web Share nativo quando existe (o menu do
  // telefone oferece WhatsApp); na Web, copia o link E abre o WhatsApp já com
  // o texto pronto (wa.me). Cancelamentos ficam silenciosos (como na carteirinha).
  const shareCert = async (c: Certificate & { course_title?: string }) => {
    // v2.160 (DU): siteOrigin — na app era «https://localhost/verify/…»
    const url = `${siteOrigin()}/verify/${encodeURIComponent(c.serial)}`
    const text = t('st.shareCertText').replace('{course}', c.course_title || '').replace('{url}', url)
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Carsai LMS', text, url })
      } else {
        await navigator.clipboard.writeText(url)
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
        toast.success(t('st.shareCopied'))
      }
    } catch { /* cancelado pelo utilizador — silencioso */ }
  }

  useEffect(() => {
    if (!profile) return
    api.view<(Certificate & { course_title?: string; final_grade?: number | null })[]>('my_certificates').then((r) => setCerts(r.data)).catch(() => setCerts([]))
  }, [profile])

  // gera QR code (URL de verificação) por certificado
  useEffect(() => {
    if (!certs?.length) return
    let alive = true
    ;(async () => {
      const QRCode = (await import('qrcode')).default
      const map: Record<string, string> = {}
      for (const c of certs) {
        try {
          // v2.26: QR aponta para a página pública de verificação
          // v2.50 — S-5: deep-link limpo /verify/<serial> (funciona em qualquer leitor de QR)
          // v2.160 (DU): siteOrigin — o QR gerado na app apontava para localhost
          map[c.serial] = await QRCode.toDataURL(`${siteOrigin()}/verify/${encodeURIComponent(c.serial)}`, { margin: 1, width: 220 })
        } catch { /* ignore */ }
      }
      if (alive) setQrMap(map)
    })()
    return () => { alive = false }
  }, [certs])

  if (!profile) return <SealEmpty title="Sessão necessária" />
  if (!certs) return <Loading />

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-6" data-testid="student-certificates">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="carsai-h2">{t('st.myCertificates')}</h1>
        {/* v2.144 (AZ): histórico escolar — TODAS as inscrições com notas e certificados */}
        <Button size="sm" variant="outline" data-testid="transcript-dl"
          disabled={trBusy}
          onClick={async () => {
            const lang = await dlg.ask()
            if (!lang) return
            setTrBusy(true)
            try {
              await downloadTranscriptPdf(lang)
              toast.success(t('st.transcriptOk'))
            } catch (e) {
              toast.error(e instanceof Error ? e.message : t('c.error'))
            } finally { setTrBusy(false) }
          }}>
          {trBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <ScrollText className="w-4 h-4 mr-1.5" />}
          {t('st.transcript')}
        </Button>
      </div>
      {certs.length === 0 ? <SealEmpty icon={Award} title={t('st.noCerts')} /> : (
        <div className="grid sm:grid-cols-2 gap-4">
          {certs.map((c) => (
            <Card key={c.id} className="py-0 overflow-hidden carsai-card-lift">
              {/* cabeçalho em TINTA com SELO + arcos decorativos (sem degradês) */}
              <div className="carsai-panel-ink rounded-none p-6 relative overflow-hidden">
                <div className="carsai-swoosh w-44 h-44 -right-12 -top-20" aria-hidden />
                <div className="carsai-swoosh carsai-swoosh-2 w-64 h-64 -right-16 -top-24" aria-hidden />
                <div className="relative">
                  <span className="seal w-11 h-11 mb-3"><Award className="w-5 h-5" /></span>
                  <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">Certificado</p>
                  <h3 className="font-display text-lg font-bold leading-snug text-[color:var(--ink-text)]">{c.course_title}</h3>
                  <p className="text-sm mt-2 text-[color:var(--ink-muted)]">{profile.full_name}</p>
                </div>
              </div>
              <CardContent className="p-4 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">{t('st.certSerial')}: <span className="font-mono">{c.serial}</span></p>
                  <p className="text-xs text-muted-foreground">{t('st.issuedAt')}: {fmtDate(c.issued_at)}</p>
                  {/* v2.136 (AA): nota final ponderada gravada na emissão (quando o curso tem testes) */}
                  {typeof (c as { final_grade?: number | null }).final_grade === 'number' && (c as { final_grade?: number | null }).final_grade! > 0 && (
                    <p className="text-xs mt-1 inline-flex items-center gap-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 px-2 py-0.5 font-semibold" data-testid="cert-grade">
                      {t('verify.finalGrade')}: {String((c as { final_grade?: number | null }).final_grade).replace('.', ',')}%
                    </p>
                  )}
                </div>
                {qrMap[c.serial] && (
                  <div className="flex items-center gap-3 rounded-xl border bg-secondary/30 p-3">
                    <img src={qrMap[c.serial]} alt={`QR ${c.serial}`} className="w-20 h-20 rounded-lg bg-white p-1" />
                    <div className="text-[11px] text-muted-foreground leading-snug">
                      <p className="font-semibold text-foreground">{t('st.qrTitle')}</p>
                      <p className="mt-0.5">{t('st.qrHint')}</p>
                    </div>
                  </div>
                )}
                {/* v2.64 (S-5): PDF dedicado — v2.100: baixar PDF DIRECTO (serial
                    como nome de ficheiro) sem passar pela página de impressão */}
                <Button variant="outline" size="sm" className="w-full" disabled={pdfBusySerial === c.serial}
                  onClick={async () => {
                    // v2.101: regra — «ao clicar em baixar, deve pedir idioma»
                    const lang = await dlg.ask()
                    if (!lang) return
                    setPdfBusySerial(c.serial)
                    try {
                      const cert = await fetchCertForPdf(c.serial, 'course')
                      // v2.125: na app o PDF vem da rota /api/certificates/pdf
                      // (attachment HTTPS → DownloadManager); no site gera local
                      const { how } = await downloadCertPdfSmart(cert, lang)
                      toast.success(how === 'web' ? t('pc.certDownloaded') : t('pc.certAppDl'))
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : t('c.error'))
                    } finally {
                      setPdfBusySerial(null)
                    }
                  }}
                  data-testid="student-cert-pdf">
                  <Download className="w-4 h-4 mr-2" /> {t('st.downloadCert')}
                </Button>
                {/* v2.154 (BY): partilhar — ABAIXO do descarregar (regra: empilhados) */}
                <Button variant="outline" size="sm" className="w-full"
                  onClick={() => void shareCert(c)} data-testid="student-cert-share">
                  <Share2 className="w-4 h-4 mr-2" /> {t('st.shareCert')}
                </Button>
                {/* v2.156 (CG): adicionar ao LinkedIn — abre o formulário de certificação
                    do perfil já preenchido (nome do curso + link público de verificação) */}
                <Button variant="outline" size="sm" className="w-full"
                  onClick={() => {
                    // v2.160 (DU): siteOrigin — o link de verificação no LinkedIn não pode ser localhost na app
                    const qs = new URLSearchParams({ startTask: 'CERTIFICATION_NAME', certName: c.course_title || 'Carsai LMS', certUrl: `${siteOrigin()}/verify/${c.serial}`, orgName: 'Carsai LMS', issueYear: String(new Date(c.issued_at).getFullYear()), issueMonth: String(new Date(c.issued_at).getMonth() + 1) })
                    window.open(`https://www.linkedin.com/profile/add?${qs.toString()}`, '_blank', 'noopener')
                  }} data-testid="student-cert-linkedin">
                  <Linkedin className="w-4 h-4 mr-2" /> {t('st.linkedinCert')}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {/* v2.101: diálogo do IDIOMA do documento (partilhado por todos os cartões) */}
      <DocLangDialog resolve={dlg.resolve} onClose={dlg.close} />
    </div>
  )
}

// ─── v2.64 — S-5: certificado de CURSO em PDF (/certificate/course/<serial>) ──
// Vista imprimível dedicada (A4 paisagem) com QR verificável. Rota pública
// (igual a /verify/<serial>): quem tiver o serial consegue verificar/imprimir.
// v2.100 (regra): o botão de baixar NÃO abre a impressão — gera o PDF no
// navegador e descarrega DIRECTAMENTE (serial como nome do ficheiro); o
// documento tem NOME+LOGO (nada de URL — o QR autentica), assinaturas de
// formador e direção em fonte manuscrita, carimbo e marca d'água.
export function CourseCertificatePrintPage({ serial }: { serial: string }) {
  const { t, lang } = useI18n()
  const { profile } = useApp()
  // v2.104 (regra): IMPRIMIR fica para admin/instrutor — estudante SÓ baixa/guarda
  const canPrint = profile?.role !== 'student'
  // v2.66 (U-5): o certificado imprimível mostra carga horária e nota final
  // quando o opt-in do formador (courses.show_grades_on_verify) está activo
  // v2.100: + formador e direção (assinaturas) · v2.104: + categoria (ícone do fundo)
  const [cert, setCert] = useState<{ serial: string; issued_at: string; student: string; course: string; category?: string | null; certificate_motif?: string | null; workload?: number | null; final_grade?: number | null; instructor?: string | null; signatory?: CertSignatory | null } | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [qr, setQr] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)
  // v2.101: PRÉ-VISUALIZAÇÃO = o PRÓPRIO PDF (regra: «a página não devia mostrar
  // o mesmo certificado renderizado em PDF?»). iframe com o ficheiro REAL que a
  // descarga devolve — zero diferenças; impressão sai do mesmo PDF (o carimbo
  // fica onde está no ficheiro, nunca «um pouco longe»).
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const frameRef = useRef<HTMLIFrameElement | null>(null)
  const dlg = useDocLang()
  const docLang = toDocLang(lang)

  useEffect(() => {
    document.documentElement.classList.add('print-cert')
    return () => document.documentElement.classList.remove('print-cert')
  }, [])

  useEffect(() => {
    let alive = true
    api.view<{ serial: string; issued_at: string; student: string; course: string; kind: string; category?: string | null; certificate_motif?: string | null; workload?: number | null; final_grade?: number | null; instructor?: string | null; signatory?: CertSignatory | null } | null>('verify_certificate', { serial }).then((r) => {
      if (!alive) return
      if (r.data && r.data.kind === 'course') setCert(r.data)
      else setNotFound(true)
    }).catch(() => alive && setNotFound(true))
    return () => { alive = false }
  }, [serial])

  useEffect(() => {
    if (!cert) return
    // v2.160 (DU): siteOrigin — o QR imprimível nunca pode codificar localhost
    import('qrcode').then((m) => m.default.toDataURL(`${siteOrigin()}/verify/${encodeURIComponent(cert.serial)}`, { margin: 1, width: 320 }))
      .then((d) => setQr(d)).catch(() => { /* ignore */ })
  }, [cert])

  // v2.101: gera o PDF de pré-visualização (mesmo gerador da descarga) —
  // se o ambiente não mostrar PDFs (WebView do APK) mantemos o cartão HTML
  useEffect(() => {
    if (!cert || !canEmbedPdf()) return
    let alive = true
    ;(async () => {
      try {
        // v2.160 (DU): siteOrigin — o QR da pré-visualização segue a produção
        const url = await buildCertPdfFromData({
          serial: cert.serial, issued_at: cert.issued_at, student: cert.student, course: cert.course,
          kind: 'course', category: cert.category ?? null, certificate_motif: cert.certificate_motif ?? null, workload: cert.workload ?? null, final_grade: cert.final_grade ?? null,
          instructor: cert.instructor ?? null, signatory: cert.signatory ?? null,
        }, siteOrigin(), '', docLang)
        if (alive) setPdfUrl(url)
      } catch { /* sem preview — o cartão HTML continua */ }
    })()
    return () => { alive = false }
  }, [cert, docLang])

  if (notFound) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-3" data-testid="course-cert-print-notfound">
        <span className="seal-outline w-14 h-14 mx-auto"><Award className="w-6 h-6" /></span>
        <h1 className="text-xl font-bold">{t('pc.printNotFound')}</h1>
        <p className="text-sm text-muted-foreground font-mono" dir="ltr">{serial}</p>
      </div>
    )
  }
  if (!cert) return <Loading />
  const issued = fmtDate(cert.issued_at)
  // v2.100: baixar PDF REAL (não o diálogo de impressão) — serial como nome
  // v2.101: pede o IDIOMA antes (regra: «retornar certificado traduzido») e
  // actualiza a pré-visualização para o idioma escolhido (paridade total)
  const downloadPdf = async () => {
    if (!cert || pdfBusy) return
    const chosen = await dlg.ask()
    if (!chosen) return
    setPdfBusy(true)
    try {
      // v2.125: download no caminho certo por plataforma (na app → rota HTTPS
      // com attachment; no site → geração local que também alimenta o preview)
      const payload = {
        serial: cert.serial, issued_at: cert.issued_at, student: cert.student, course: cert.course,
        kind: 'course' as const, category: cert.category ?? null, certificate_motif: cert.certificate_motif ?? null, workload: cert.workload ?? null, final_grade: cert.final_grade ?? null,
        instructor: cert.instructor ?? null, signatory: cert.signatory ?? null,
      }
      const { how, url } = await downloadCertPdfSmart(payload, chosen)
      if (canEmbedPdf() && url) setPdfUrl(url)
      toast.success(how === 'web' ? t('pc.certDownloaded') : t('pc.certAppDl'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally {
      setPdfBusy(false)
    }
  }
  // v2.101: imprimir = imprimir o PDF em si (posições fiéis; o carimbo deixa de
  // «ficar um pouco longe» — é o MESMO ficheiro descarregado)
  const printDoc = () => {
    if (canEmbedPdf() && pdfUrl) { printPdfIframe(frameRef.current); return }
    window.print()
  }
  return (
    <div className="max-w-4xl mx-auto space-y-4 py-6" data-testid="course-cert-print">
      <div className="flex flex-wrap items-start justify-between gap-2 no-print">
        <Button variant="outline" size="sm" onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('c.back')}
        </Button>
        {/* regra de produto: botões com texto > 1 palavra EMPILHADOS (1 acima do outro) */}
        <div className="flex flex-col items-end gap-2">
          <Button onClick={downloadPdf} disabled={pdfBusy} data-testid="course-cert-pdf-btn">
            <Download className="w-4 h-4 mr-1.5" /> {t('pc.downloadPdf')}
          </Button>
          {/* v2.104 (regra): imprimir SÓ para admin/instrutor — estudante baixa e guarda */}
          {canPrint && (
            <Button variant="outline" onClick={printDoc} data-testid="course-cert-print-btn">
              <Printer className="w-4 h-4 mr-1.5" /> {t('inv.print')}
            </Button>
          )}
        </div>
      </div>

      {/* v2.101: PRÉ-VISUALIZAÇÃO = PDF REAL (iframe). Fallback: cartão HTML */}
      {canEmbedPdf() && pdfUrl ? (
        <div className="rounded-2xl border-4 border-orange-500/70 bg-white shadow-xl overflow-hidden" data-testid="course-cert-pdf-preview">
          <iframe ref={frameRef} title="Carsai LMS — Certificado" src={pdfUrl} className="block w-full aspect-[842/595]" />
        </div>
      ) : (
      <div className="cert-print relative rounded-2xl border-2 border-orange-600/80 bg-white text-[#431407] shadow-xl overflow-hidden">
        {/* v2.131: MOLDURA MODERNA (paridade com o PDF) — anel laranja arredondado
            + filete dourado + quartos-de-disco nos cantos superiores */}
        <CertFrameOverlay />
        {/* v2.101: LOGO em cima, NOME da plataforma ABAIXO + SELO — mesmo
            desenho do PDF moderno (paridade com a versão descarregada) */}
        <div className="relative px-8 pt-12 pb-3 text-center">
          {/* v2.103: SELO MINÚSCULO no canto superior direito (paridade com o PDF)
              v2.122: deslocado para dentro — não colide com a roseta do canto */}
          <CertSeal className="w-10 h-10 absolute top-4 right-[92px]" />
          <img src="/brand/logo-print.jpg" alt="Carsai LMS" className="h-14 w-auto mx-auto mb-1.5" />
          <p className="text-base font-black tracking-[0.25em] text-[#431407]">CARSAI LMS</p>
          {/* v2.131: BARRA DE GRADIENTE laranja→dourado (paridade com o PDF) */}
          <div className="h-[3px] w-36 mx-auto mt-1.5 rounded-full bg-gradient-to-r from-orange-500 to-[#C9962E]" />
        </div>
        <div className="relative">
          {/* v2.127: fundo do cartão — logo de volta + mapa de lado (paridade com o PDF) */}
          <CertCategoryBackground />
          <div className="relative px-8 py-6 text-center space-y-4">
          {/* v2.131: subtítulo numa PILL arredondada (paridade com o PDF) */}
          <p className="inline-block rounded-full bg-orange-50 px-4 py-1 text-[11px] uppercase tracking-[0.3em] text-[#431407] font-semibold">{t('pc.printSubtitleCourse')}</p>
          {/* v2.102: frase contínua — «Certifica-se de que [Nome] concluiu com sucesso o curso [Curso]» */}
          <p className="text-sm">{t('pc.printCertifies')}</p>
          <p className="text-3xl font-black border-b-2 border-orange-500/50 inline-block px-8 pb-1">{cert.student}</p>
          <p className="text-sm">{t('pc.printCompletedCourse')}</p>
          {/* v2.101: curso em caixa ARREDONDADA destacada (como no PDF v2.131) */}
          <div className="max-w-xl mx-auto bg-orange-50 border-l-4 border-orange-500 rounded-xl px-5 py-2.5">
            <p className="text-base sm:text-lg font-bold leading-snug">{cert.course}</p>
          </div>
          {/* v2.66 (U-5): carga horária + nota final (só com o opt-in activo)
              v2.131: em CHIPS arredondados dourados (paridade com o PDF) */}
          {(cert.workload && cert.workload > 0) || cert.final_grade != null ? (
            <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
              {cert.workload && cert.workload > 0 && (
                <p className="rounded-full bg-[#EDD9A3]/60 px-3.5 py-1"><span className="text-[10px] uppercase tracking-widest text-[#78350f]/70 mr-1.5">{t('verify.workload')}</span><span className="font-semibold">{cert.workload}h</span></p>
              )}
              {cert.final_grade != null && (
                <p className="rounded-full bg-[#EDD9A3]/60 px-3.5 py-1"><span className="text-[10px] uppercase tracking-widest text-[#78350f]/70 mr-1.5">{t('verify.finalGrade')}</span><span className="font-semibold">{String(cert.final_grade).replace('.', ',')}%</span></p>
              )}
            </div>
          ) : null}
          {/* v2.104: fórmula de encerramento formal (paridade com o PDF) */}
          <p className="text-xs italic text-[#78350f]/60">{t('pc.printClosing')}</p>
          <div className="flex flex-wrap items-end justify-center gap-8 pt-1">
            <div className="text-left">
              <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">{t('pc.printIssued')}</p>
              <p className="font-semibold">{issued}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70 mt-2">{t('pc.printSerial')}</p>
              <p className="font-mono text-sm" dir="ltr">{cert.serial}</p>
            </div>
            {/* v2.103: selo saiu da banda — está no canto superior direito do cartão
                v2.126: dica do QR passa para BAIXO do código (rodapé das duas
                pontas removido — pedido do produto, paridade com o PDF) */}
            {qr && (
              <div className="flex flex-col items-center gap-1">
                <img src={qr} alt={`QR ${cert.serial}`} className="w-24 h-24 rounded-lg bg-white border border-orange-200 p-1" />
                <p className="text-[9px] leading-snug text-[#78350f]/60 max-w-[9rem] text-center">{t('pc.printVerifyQr')}</p>
              </div>
            )}
          </div>
          {/* v2.103: SECÇÃO DE ASSINATURAS fixa por baixo — Formador > Carsai Mozambique > Carsai LMS */}
          <CertSignatures instructor={cert.instructor} signatory={cert.signatory} />
          </div>
        </div>
      </div>
      )}
      {/* v2.101: diálogo do idioma do documento */}
      <DocLangDialog resolve={dlg.resolve} onClose={dlg.close} />
    </div>
  )
}

// ─── Mensagens (chat interno) ────────────────────────────────
// ─── Mensagens (v2.58: núcleo partilhado com sabor de estudante) ──
export function StudentMessages() {
  return <MessagesChat area="student" testid="student-messages" />
}


// ─── Suporte (tickets) ───────────────────────────────────────
export function SupportPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [tickets, setTickets] = useState<(Ticket & { user_name?: string })[] | null>(null)
  const [detail, setDetail] = useState<(Ticket & { replies?: TicketReply[]; user_name?: string }) | null>(null)
  const [form, setForm] = useState({ subject: '', category: 'Geral', priority: 'medium', body: '' })
  const [reply, setReply] = useState('')
  const [openNew, setOpenNew] = useState(false)

  const load = useCallback(() => {
    if (!profile) return
    api.view<(Ticket & { user_name?: string })[]>('tickets_full').then((r) => setTickets(r.data)).catch(() => setTickets([]))
  }, [profile])
  useEffect(() => { load() }, [load])

  const openTicket = async (id: string) => {
    const r = await api.view<Ticket & { replies?: TicketReply[] }>('ticket_detail', { id })
    setDetail(r.data)
  }

  const create = async () => {
    if (!profile || !form.subject) return
    try {
      await api.data({ op: 'insert', table: 'tickets', payload: { user_id: profile.id, subject: form.subject, category: form.category, priority: form.priority, status: 'open' } })
      if (form.body) {
        const r = await api.view<Ticket[]>('tickets_full')
        const last = (r.data || []).find((x) => x.subject === form.subject)
        if (last) await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: last.id, user_id: profile.id, body: form.body, is_admin: false } })
      }
      toast.success(t('c.saved'))
      setForm({ subject: '', category: 'Geral', priority: 'medium', body: '' })
      setOpenNew(false)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const sendReply = async () => {
    if (!profile || !detail || !reply.trim()) return
    try {
      await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: detail.id, user_id: profile.id, body: reply, is_admin: false } })
      setReply('')
      openTicket(detail.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!profile) return <SealEmpty title="Sessão necessária" />

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-5" data-testid="student-support">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="carsai-h2">{t('n.support')}</h1>
        <Button className="rounded-full" onClick={() => setOpenNew(true)} data-testid="new-ticket"><Plus className="w-4 h-4 mr-1.5" /> {t('st.newTicket')}</Button>
      </div>

      {!tickets ? <Loading /> : tickets.length === 0 ? <SealEmpty icon={LifeBuoy} title={t('st.noTickets')} /> : (
        <div className="carsai-surface rounded-2xl divide-y overflow-hidden">
          {tickets.map((tk) => (
            <button key={tk.id} className="w-full text-left p-4 flex flex-wrap items-center gap-3 hover:bg-secondary/50 transition-colors cursor-pointer" onClick={() => openTicket(tk.id)}>
              <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0"><LifeBuoy className="w-4.5 h-4.5" /></span>
              <div className="flex-1 min-w-40">
                <p className="font-medium text-sm">{tk.subject}</p>
                <p className="text-xs text-muted-foreground">{tk.category} · {fmtDate(tk.created_at)}</p>
              </div>
              <Badge variant="outline" className={tk.priority === 'high' ? 'text-rose-600 border-rose-300' : ''}>{t(`st.${tk.priority}`)}</Badge>
              <Badge variant={tk.status === 'open' ? 'secondary' : tk.status === 'answered' ? 'default' : 'outline'} className={tk.status === 'answered' ? 'bg-emerald-600' : ''}>{t(`s.${tk.status}`)}</Badge>
            </button>
          ))}
        </div>
      )}

      {/* novo ticket */}
      <Dialog open={openNew} onOpenChange={setOpenNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('st.newTicket')}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>{t('st.ticketSubject')}</Label>
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1.5" data-testid="ticket-subject" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>{t('st.category')}</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['Geral', 'Técnico', 'Comercial', 'Certificados', 'Pagamentos'].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select></div>
              <div><Label>{t('st.priority')}</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{t('st.low')}</SelectItem>
                    <SelectItem value="medium">{t('st.medium')}</SelectItem>
                    <SelectItem value="high">{t('st.high')}</SelectItem>
                  </SelectContent>
                </Select></div>
            </div>
            <div><Label>{t('ct.message')}</Label>
              <Textarea rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="mt-1.5" /></div>
            <Button className="w-full" onClick={create}>{t('c.send')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* detalhe */}
      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{detail?.subject}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            {(detail?.replies || []).map((r) => (
              <div key={r.id} className={`rounded-2xl px-4 py-3 text-sm ${r.is_admin ? 'bg-primary/10' : 'bg-secondary'}`}>
                <p className="text-xs font-semibold mb-1 flex items-center gap-1.5">{r.is_admin ? <><ShieldCheck className="w-3.5 h-3.5 text-primary" /> Suporte</> : (detail as { user_name?: string }).user_name} · {fmtDate(r.created_at)}</p>
                {r.body}
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder={t('st.reply')} />
              <Button onClick={sendReply}><Send className="w-4 h-4" /></Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.19: Notificações — página partilhada (estudante, formador e caixa de entrada admin) ───
// v2.29: clicar abre um modal com os detalhes completos + botão do link anexado
// v2.103 (regra: «faça varredura sempre completa»): qualquer tipo sem tradução
// mostra «Mensagem»-estilo (capitalizado) em vez da chave crua nf.type.x
const nfBadge = (t: (k: string, f?: string) => string, ty: string) =>
  t(`nf.type.${ty}`, ty.charAt(0).toUpperCase() + ty.slice(1))

export function NotificationsPage({ testid = 'notifications', showTitle = true }: { testid?: string; showTitle?: boolean }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [notifs, setNotifs] = useState<(Record<string, unknown>)[] | null>(null)
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null)
  const [onlyUnread, setOnlyUnread] = useState(false)

  const load = useCallback(() => {
    api.view<(Record<string, unknown>)[]>('notifications_for_me').then((r) => setNotifs(r.data || [])).catch(() => setNotifs([]))
  }, [])
  useEffect(() => { load() }, [load])

  const markAll = async () => {
    try {
      await fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'mark_all_read' }) })
      load()
    } catch { /* silencioso */ }
  }

  const markRead = (id: unknown) => {
    fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'mark_read', id }) }).catch(() => {})
  }

  // v2.38: apagar uma notificação própria / apagar todas as já lidas
  const del = (id: unknown) => {
    setNotifs((ns) => (ns || []).filter((x) => x.id !== id))
    fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', id }) }).catch(() => {})
  }
  const delRead = () => {
    setNotifs((ns) => (ns || []).filter((x) => !x.read_at && x.user_id))
    fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete_read' }) }).catch(() => {})
  }

  /** v2.29: abrir o modal de detalhes (marca como lida sem navegar) */
  const open = (n: Record<string, unknown>) => {
    if (!n.read_at && n.user_id) {
      markRead(n.id)
      setNotifs((ns) => (ns || []).map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)))
    }
    setDetail(n)
  }

  /** v2.29: botão do link anexado — externo abre em nova janela, interno navega */
  const openLink = () => {
    const link = String(detail?.link || '')
    setDetail(null)
    if (!link) return
    if (/^https?:\/\//i.test(link)) window.open(link, '_blank', 'noopener')
    else navigate(link.replace(/^\//, ''))
  }

  const unread = (notifs || []).filter((n) => !n.read_at && n.user_id).length
  // v2.30: cores por tipo (loja, convites e gamificação tinham só o estilo neutro)
  const typeStyle = (ty: string) => ty === 'success' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
    : ty === 'error' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20'
    : ty === 'warning' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
    : ty === 'shop' ? 'bg-violet-500/10 text-violet-600 border-violet-500/20'
    : ty === 'gamification' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
    : ty === 'referral' ? 'bg-sky-500/10 text-sky-600 border-sky-500/20'
    : ty === 'friend_request' || ty === 'friend_accepted' ? 'bg-sky-500/10 text-sky-600 border-sky-500/20'
    : ty === 'group' ? 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
    : 'bg-secondary text-secondary-foreground'
  // v2.73: filtro «só não lidas»
  const shown = onlyUnread ? (notifs || []).filter((n) => !n.read_at && n.user_id) : (notifs || [])

  return (
    <div className="max-w-3xl mx-auto carsai-page-in space-y-4" data-testid={testid}>
      {/* v2.76.2: no telemóvel os botões empilham na vertical (um por linha, largura total); a partir de sm voltam à linha */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {showTitle && <h1 className="text-2xl font-bold">{t('n.notifications')}</h1>}
        {!showTitle && <h2 className="text-lg font-semibold">{t('n.notifications')}</h2>}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          {/* v2.73: alternar «só não lidas» */}
          {notifs && notifs.length > 0 && (
            <Button variant={onlyUnread ? 'default' : 'outline'} size="sm" onClick={() => setOnlyUnread((v) => !v)} data-testid={`${testid}-only-unread`}>
              <Eye className="w-4 h-4 mr-1.5" /> <span className="hidden sm:inline">{t('nf.onlyUnread')}</span>
            </Button>
          )}
          {/* v2.38: apagar todas as notificações já lidas */}
          {notifs && notifs.some((n) => n.read_at && n.user_id) && (
            <Button variant="ghost" size="sm" onClick={delRead} data-testid={`${testid}-delete-read`}>
              <Trash2 className="w-4 h-4 mr-1.5" /> {t('nf.deleteRead')}
            </Button>
          )}
          {unread > 0 && (
            <Button variant="outline" size="sm" onClick={markAll} data-testid={`${testid}-mark-all`}>
              <CheckCircle2 className="w-4 h-4 mr-1.5" /> {t('nf.markAllRead')} ({unread})
            </Button>
          )}
        </div>
      </div>
      {!notifs ? <Loading /> : notifs.length === 0 ? <SealEmpty icon={LifeBuoy} title={t('nf.emptyInbox')} />
        : shown.length === 0 ? <SealEmpty icon={CheckCircle2} title={t('nf.emptyUnread')} />
        : (
        <div className="carsai-surface rounded-2xl divide-y overflow-hidden">
        {shown.map((n) => {
        const isUnread = !n.read_at && !!n.user_id
        const link = String(n.link || '')
        return (
          <div key={String(n.id)} className={`p-4 transition-colors cursor-pointer hover:bg-secondary/40 ${isUnread ? 'bg-primary/[0.045]' : ''}`} onClick={() => open(n)}>
              <div className="flex items-start gap-3">
                <Badge variant="outline" className={`shrink-0 ${typeStyle(String(n.type || 'info'))}`}>{nfBadge(t, String(n.type || 'info'))}</Badge>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm flex items-center gap-2">
                    {isUnread && <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden />}
                    {String(n.title)}
                  </p>
                  {n.message ? <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{String(n.message)}</p> : null}
                  <p className="text-xs text-muted-foreground mt-1">{fmtDate(String(n.created_at))}</p>
                </div>
                {/* v2.38: marcar como lida + apagar — sem abrir o modal */}
                <div className="flex items-center gap-0.5 shrink-0 mt-0.5" onClick={(e) => e.stopPropagation()}>
                  {isUnread && (
                    <button aria-label={t('nf.markOneRead')} title={t('nf.markOneRead')} data-testid={`${testid}-mark-one`}
                      className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-emerald-600 transition-colors"
                      onClick={() => { markRead(n.id); setNotifs((ns) => (ns || []).map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x))) }}>
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  )}
                  <button aria-label={t('nf.delete')} title={t('nf.delete')} data-testid={`${testid}-delete-one`}
                    className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-rose-600 transition-colors"
                    onClick={() => del(n.id)}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
              </div>
          </div>
        )
      })}
        </div>
      )}

      {/* v2.29: modal de detalhes da notificação */}
      <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null) }}>
        <DialogContent className="max-w-lg" data-testid="notification-detail">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 pr-6">
              {detail && <Badge variant="outline" className={`shrink-0 ${typeStyle(String(detail.type || 'info'))}`}>{nfBadge(t, String(detail.type || 'info'))}</Badge>}
              <span className="line-clamp-2 text-base">{detail ? String(detail.title) : ''}</span>
            </DialogTitle>
          </DialogHeader>
          {detail && (
            <div className="space-y-4">
              {detail.message
                ? <p className="text-sm leading-relaxed whitespace-pre-wrap rounded-xl bg-secondary/40 p-4">{String(detail.message)}</p>
                : <p className="text-sm text-muted-foreground">{t('nf.noMessage')}</p>}
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {t('nf.receivedAt')}: {fmtDateTime(String(detail.created_at))}
              </p>
              {/* v2.76.2: empilhados no telemóvel (largura total), lado a lado a partir de sm */}
              <div className="flex flex-col sm:flex-row gap-2">
                {!!detail.link && (
                  <Button onClick={openLink} data-testid="notification-open-link">
                    <ArrowRight className="w-4 h-4 mr-1.5" /> {t('nf.openLink')}
                  </Button>
                )}
                <Button variant="outline" onClick={() => setDetail(null)}>{t('c.close')}</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// compat: nome histórico usado no router
export function StudentNotifications() {
  return <NotificationsPage testid="student-notifications" />
}

// ─── v2.14: Programa de referências ──────────────────────────
export function ReferralsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [data, setData] = useState<{ code: string; link: string; invited: number; points: number } | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!profile) return
    let alive = true
    fetch('/api/referral')
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error((j as { error?: string }).error || 'Erro'); return j })
      .then((j) => { if (alive) setData(j as { code: string; link: string; invited: number; points: number }) })
      .catch(() => { if (alive) setData({ code: '', link: '', invited: 0, points: 0 }) })
    return () => { alive = false }
  }, [profile])

  if (!profile) return <SealEmpty title="Sessão necessária" />

  const copy = async () => {
    if (!data?.link) return
    try {
      await navigator.clipboard.writeText(data.link)
      setCopied(true)
      toast.success(t('rf.copied'))
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard indisponível */ }
  }

  return (
    <div className="max-w-3xl mx-auto carsai-page-in space-y-6" data-testid="referrals-page">
      <div>
        <h1 className="carsai-h2">{t('rf.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('rf.sub')}</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={Users} label={t('rf.invited')} value={data ? data.invited : '—'} tone="primary" />
        <StatCard icon={Star} label={t('rf.earned')} value={data ? data.points : '—'} tone="amber" />
      </div>

      <Card className="py-0 carsai-panel"><CardContent className="p-5 space-y-4">
        <div>
          <Label>{t('rf.link')}</Label>
          <div className="flex gap-2 mt-1.5">
            <Input readOnly value={data?.link || ''} placeholder={data ? '' : '…'} data-testid="ref-link" className="font-mono text-xs" />
            <Button onClick={copy} disabled={!data?.link} data-testid="ref-copy">
              {copied ? <CheckCircle2 className="w-4 h-4 mr-1.5" /> : <Gift className="w-4 h-4 mr-1.5" />}
              {t('rf.copy')}
            </Button>
          </div>
          {data && !data.link && <p className="text-xs text-muted-foreground mt-2">{t('rf.pending')}</p>}
        </div>
        <div className="rounded-2xl bg-secondary/50 p-4 space-y-2.5 text-sm">
          <p className="eyebrow"><Gift className="w-3.5 h-3.5 text-primary" /> {t('rf.how')}</p>
          <p className="text-muted-foreground flex gap-2"><span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-primary shrink-0" />{t('rf.how1')}</p>
          <p className="text-muted-foreground flex gap-2"><span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-primary shrink-0" />{t('rf.how2')}</p>
          <p className="text-muted-foreground flex gap-2"><span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-primary shrink-0" />{t('rf.how3')}</p>
        </div>
      </CardContent></Card>
    </div>
  )
}

// ─── v2.21: Trabalhos (entregas pendentes/corrigidas nos cursos inscritos) ──
export function StudentAssignments() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<(Assignment & { course_title?: string; my_status?: string; my_grade?: number | null; my_submitted_at?: string | null })[] | null>(null)

  useEffect(() => {
    api.view<typeof rows>('my_assignments').then((r) => setRows(r.data)).catch(() => setRows([]))
  }, [])

  const open = (a: Assignment & { course_id?: string }) => navigate('student/learn', { course: String(a.course_id || ''), l: String(a.lesson_id || '') })

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-6" data-testid="student-assignments">
      <div>
        <h1 className="carsai-h2">{t('asg.pageTitle')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('asg.pageSub')}</p>
      </div>

      {!rows ? <Loading /> : rows.length === 0 ? (
        <SealEmpty icon={ClipboardList} title={t('asg.empty')} />
      ) : (
        <div className="carsai-surface rounded-2xl divide-y overflow-hidden">
          {rows.map((a) => {
            const late = a.due_date && Date.now() > new Date(a.due_date).getTime() && a.my_status === 'none'
            // v2.117: janela do trabalho — ainda não aberto / encerrado (prazo)
            const notOpen = !!a.opens_at && Date.now() < new Date(a.opens_at).getTime()
            const closedNow = !!a.due_date && Date.now() > new Date(a.due_date).getTime()
            return (
              <button key={a.id} onClick={() => open(a)} className="w-full text-left px-4 py-3.5 hover:bg-secondary/50 transition-colors flex flex-wrap items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0"><ClipboardList className="w-4.5 h-4.5" /></span>
                <div className="flex-1 min-w-48">
                  <p className="font-medium text-sm truncate">{a.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.course_title}{a.opens_at ? ` · ${t('asg.opens')}: ${fmtDateTime(a.opens_at)}` : ''}{a.due_date ? ` · ${t('asg.due')}: ${fmtDateTime(a.due_date)}` : ''}</p>
                </div>
                {a.my_status === 'graded' ? (
                  <Badge className="bg-emerald-600 text-[10px]">{t('asg.graded')} · {Number(a.my_grade)}%</Badge>
                ) : a.my_status === 'submitted' ? (
                  <Badge variant="secondary" className="text-[10px]">{t('asg.awaitingGrade')}</Badge>
                ) : notOpen ? (
                  <Badge className="bg-sky-600 text-[10px]">{t('asg.notOpen')}</Badge>
                ) : closedNow ? (
                  <Badge variant="destructive" className="text-[10px]">{t('asg.closed')}</Badge>
                ) : late ? (
                  <Badge variant="destructive" className="text-[10px]">{t('asg.lateBadge')}</Badge>
                ) : (
                  <Badge className="bg-primary text-[10px]">{t('asg.todo')}</Badge>
                )}
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}


// ─── v2.25: Ao vivo — aulas ao vivo dos cursos inscritos ───
type StudentLiveRow = { id: string; course_id: string; course_title: string; title: string; scheduled_at: string | null; live_url: string | null; duration: number; state: string }

export function StudentLive() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [rows, setRows] = useState<StudentLiveRow[] | null>(null)
  const [nowTs, setNowTs] = useState(() => Date.now())
  // v2.29: sala Jitsi embutida — { room, title } da aula aberta
  const [embed, setEmbed] = useState<{ room: string; title: string } | null>(null)

  useEffect(() => {
    api.view<StudentLiveRow[]>('student_live').then((r) => setRows(r.data)).catch(() => setRows([]))
    const iv = setInterval(() => setNowTs(Date.now()), 30_000)
    return () => clearInterval(iv)
  }, [])

  if (!rows) return <Loading />
  const pad2 = (n: number) => String(n).padStart(2, '0')
  const liveWindow = (r: StudentLiveRow) => Math.max(15, r.duration || 60) * 60000
  const ongoing = rows.filter((r) => { const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0; return at > 0 && nowTs >= at && nowTs <= at + liveWindow(r) })
  const upcoming = rows.filter((r) => { const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0; return at > nowTs })

  const goLesson = (r: StudentLiveRow) => navigate('student/learn', { course: r.course_id, l: r.id })

  const card = (r: StudentLiveRow, isOngoing: boolean) => {
    const at = r.scheduled_at ? new Date(r.scheduled_at).getTime() : 0
    const calDates = at ? `${new Date(at).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}/${new Date(at + liveWindow(r)).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}` : ''
    const calUrl = at ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`${r.course_title} — ${r.title}`)}&dates=${calDates}&details=${encodeURIComponent(r.live_url || '')}` : ''
    let countdown = ''
    if (!isOngoing && at) {
      const ms = at - nowTs
      const mins = Math.floor(ms / 60000), days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60)
      countdown = days > 0 ? `${days}d ${hours}h ${pad2(mins % 60)}m` : hours > 0 ? `${hours}h ${pad2(mins % 60)}m` : `${mins}m`
    }
    return (
      <Card key={r.id} className={`py-0 carsai-surface ${isOngoing ? 'border-rose-500/40 bg-rose-500/5' : ''}`}>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className={isOngoing ? 'bg-rose-500/10 text-rose-600 border-rose-500/30' : 'bg-primary/10 text-primary border-primary/30'}>
              <Radio className="w-3 h-3 mr-1" />{t('lty.live')}
            </Badge>
            <div className="flex-1 min-w-40">
              <p className="font-semibold">{r.title}</p>
              <p className="text-xs text-muted-foreground truncate">{r.course_title} · {fmtDateTime(r.scheduled_at)}</p>
            </div>
          </div>
          {isOngoing ? (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-rose-600 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse inline-block" /> {t('live.inProgress')}</p>
              <div className="flex flex-wrap gap-2">
                {r.live_url && !jitsiRoomFor(r.id, r.live_url) && <Button size="sm" onClick={() => window.open(r.live_url as string, '_blank', 'noopener')} data-testid={`join-live-${r.id}`}>{t('live.join')}</Button>}
                {/* v2.29: sala Jitsi embutida (link meet.jit.si ou sala automática da aula) */}
                {jitsiRoomFor(r.id, r.live_url) && (
                  <Button size="sm" onClick={() => setEmbed({ room: jitsiRoomFor(r.id, r.live_url) as string, title: r.title })} data-testid={`join-live-embed-${r.id}`}>
                    <Video className="w-4 h-4 mr-1.5" /> {t('live.embedJoin')}
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => goLesson(r)}>{t('live.goRoom')}</Button>
              </div>
              {!r.live_url && <p className="text-xs text-muted-foreground">{t('live.embedAutoStudent')}</p>}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-muted-foreground">{t('live.startsIn')}</p>
                <p className="stat-num text-xl" dir="ltr">{countdown}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <Button size="sm" variant="outline" onClick={() => goLesson(r)}>{t('live.goRoom')}</Button>
                {calUrl && <a href={calUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline"><CalendarClock className="w-3.5 h-3.5" /> {t('live.calendar')}</a>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-6" data-testid="student-live">
      <div>
        <h1 className="carsai-h2 flex items-center gap-2"><Radio className="w-6 h-6 text-rose-500" /> {t('n.live')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('live.studentHint')}</p>
      </div>
      {rows.length === 0 ? (
        <SealEmpty icon={Radio} title={t('live.emptyStudent')}
          action={<Button className="rounded-full" onClick={() => navigate('courses')}>{t('live.browseCourses')}</Button>} />
      ) : (
        <>
          {ongoing.length > 0 && (
            <div className="space-y-3">
              <h2 className="eyebrow">{t('live.inProgress')}</h2>
              {ongoing.map((r) => card(r, true))}
            </div>
          )}
          <div className="space-y-3">
            <h2 className="eyebrow">{t('live.upcomingTitle')} <span className="tnum">({upcoming.length})</span></h2>
            {upcoming.length === 0 && <p className="text-sm text-muted-foreground">{t('live.noneUpcoming')}</p>}
            {upcoming.map((r) => card(r, false))}
          </div>
        </>
      )}

      {/* v2.29: sala Jitsi embutida */}
      <JitsiDialog open={!!embed} onClose={() => setEmbed(null)} room={embed?.room || null} displayName={profile?.full_name || null} title={embed?.title} />
    </div>
  )
}

// ─── v2.52 — U-3: avaliação rápida por aula (gosto/não gosto no player) ───
// Um voto por (aula, estudante): clicar no mesmo voto REMOVE-o; clicar
// no outro TROCA-o. O agregado aparece nos relatórios do formador.
type RatingSummary = { up: number; down: number; mine: number | null }

export function LessonRating({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const { t } = useI18n()
  const { profile } = useApp()
  const [sum, setSum] = useState<RatingSummary | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback((lid: string) => {
    if (!profile || !lid) return
    api.view<RatingSummary>('lesson_ratings_summary', { lesson_id: lid }).then((r) => setSum(r.data || { up: 0, down: 0, mine: null })).catch(() => setSum(null))
  }, [profile])

  useEffect(() => { setSum(null); load(lessonId) }, [lessonId, load])

  const vote = async (value: 1 | -1) => {
    if (busy || !profile) return
    setBusy(true)
    try {
      if (sum?.mine === value) {
        // 2.º clique no mesmo voto → remove o voto
        await api.data({ op: 'delete', table: 'lesson_ratings', filters: [{ op: 'eq', col: 'lesson_id', val: lessonId }, { op: 'eq', col: 'user_id', val: profile.id }] })
      } else if (sum?.mine != null) {
        await api.data({ op: 'update', table: 'lesson_ratings', filters: [{ op: 'eq', col: 'lesson_id', val: lessonId }, { op: 'eq', col: 'user_id', val: profile.id }], payload: { value } })
      } else {
        await api.data({ op: 'insert', table: 'lesson_ratings', payload: { lesson_id: lessonId, course_id: courseId, value } })
      }
      load(lessonId)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!profile) return null
  return (
    <div className="carsai-surface rounded-2xl p-3.5 flex items-center justify-between gap-3 flex-wrap" data-testid="lesson-rating">
      <p className="text-sm text-muted-foreground">{t('lr.title')}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant={sum?.mine === 1 ? 'default' : 'outline'}
          size="sm"
          onClick={() => vote(1)}
          disabled={busy || sum === null}
          aria-pressed={sum?.mine === 1}
          data-testid="rate-up"
        >
          <ThumbsUp className={`w-4 h-4 mr-1.5 ${sum?.mine === 1 ? '' : 'text-emerald-600'}`} /> {sum?.up ?? 0}
        </Button>
        <Button
          variant={sum?.mine === -1 ? 'default' : 'outline'}
          size="sm"
          onClick={() => vote(-1)}
          disabled={busy || sum === null}
          aria-pressed={sum?.mine === -1}
          data-testid="rate-down"
        >
          <ThumbsDown className={`w-4 h-4 mr-1.5 ${sum?.mine === -1 ? '' : 'text-rose-600'}`} /> {sum?.down ?? 0}
        </Button>
        {sum?.mine != null && <span className="text-xs text-muted-foreground" data-testid="rate-thanks">{t('lr.thanks')}</span>}
      </div>
    </div>
  )
}

// ─── v2.50 — S-1: Dúvidas & respostas da aula (Q&A) ──────────
type QARow = {
  id: string; lesson_id: string; course_id: string; lesson_title?: string
  question: string; answer: string | null; answered_at: string | null; created_at: string
  user_id: string; user_name: string; user_avatar: string | null; user_username: string | null; answered_by_name: string | null
}

export function LessonQAPanel({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const { t } = useI18n()
  const { profile } = useApp()
  const [rows, setRows] = useState<QARow[] | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  // v2.91: denúncia de dúvida — oculta com mod_source='user_report' (admin reverte)
  const [reportTarget, setReportTarget] = useState<QARow | null>(null)
  // v2.156 (CF): pesquisa dentro das dúvidas da aula — filtra pergunta, resposta
  // e autor sem recarregar (o painel já traz a lista completa da aula)
  const [qaQuery, setQaQuery] = useState('')

  const load = useCallback((lid: string) => {
    if (!profile || !lid) return
    api.view<QARow[]>('lesson_qa_list', { lesson_id: lid }).then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }, [profile])

  useEffect(() => { setRows(null); setText(''); setQaQuery(''); load(lessonId) }, [lessonId, load])

  // v2.156 (CF): lista filtrada — pesquisa sem acentos (mesma técnica do FAQ),
  // cobre pergunta, resposta e nome de quem perguntou
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const visibleRows = rows && qaQuery.trim()
    ? rows.filter((r) => norm(`${r.question} ${r.answer || ''} ${r.user_name || ''}`).includes(norm(qaQuery.trim())))
    : rows

  const ask = async () => {
    const q = text.trim()
    if (!q || busy) return
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'lesson_qa', payload: { lesson_id: lessonId, course_id: courseId, question: q } })
      setText('')
      toast.success(t('qa.sent'))
      load(lessonId)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const remove = async (id: string) => {
    try {
      await api.data({ op: 'delete', table: 'lesson_qa', filters: [{ op: 'eq', col: 'id', val: id }] })
      load(lessonId)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <Card className="py-0 carsai-surface" data-testid="lesson-qa">
      <CardContent className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-sm flex items-center gap-2"><MessageCircleQuestion className="w-4 h-4 text-primary" /> {t('qa.title')}</h3>
          {rows && <Badge variant="secondary" className="text-[11px]" data-testid="qa-count">{qaQuery.trim() && visibleRows ? `${visibleRows.length}/${rows.length}` : rows.length}</Badge>}
        </div>
        {/* v2.156 (CF): pesquisa nas dúvidas da aula — só aparece quando há dúvidas */}
        {rows && rows.length > 3 ? (
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground/70" />
            <Input value={qaQuery} onChange={(e) => setQaQuery(e.target.value)} placeholder={t('qa.search')} className="h-8 text-xs ps-8" data-testid="qa-search" />
          </div>
        ) : null}
        {profile ? (
          <div className="space-y-2">
            <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t('qa.placeholder')} className="min-h-[64px] text-sm" data-testid="qa-input" />
            <div className="flex justify-end">
              <Button size="sm" onClick={ask} disabled={busy || !text.trim()} data-testid="qa-ask">
                {busy ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Send className="w-3.5 h-3.5 mr-1.5" />} {t('qa.ask')}
              </Button>
            </div>
          </div>
        ) : <p className="text-xs text-muted-foreground">{t('qa.needSession')}</p>}
        <div className="space-y-2.5 max-h-80 overflow-y-auto">
          {rows === null && <Loading />}
          {rows?.length === 0 && <p className="text-xs text-muted-foreground py-2" data-testid="qa-empty">{t('qa.empty')}</p>}
          {rows && rows.length > 0 && visibleRows?.length === 0 && <p className="text-xs text-muted-foreground py-2" data-testid="qa-no-match">{t('qa.noMatch')}</p>}
          {visibleRows?.map((r) => (
            <div key={r.id} className={`rounded-xl border p-3 space-y-2 ${r.answer ? 'bg-secondary/30' : 'border-amber-500/40 bg-amber-500/5'}`}>
              <div className="flex items-start gap-2.5">
                <ProfileLink userId={r.user_id} username={r.user_username}><UserAvatar src={r.user_avatar || undefined} name={r.user_name || 'U'} className="w-7 h-7 text-xs" /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium truncate"><ProfileLink userId={r.user_id} username={r.user_username}>{r.user_name || 'Estudante'}</ProfileLink> <span className="text-muted-foreground font-normal">· {fmtDate(r.created_at)}</span></p>
                  <p className="text-sm mt-0.5 break-words">{r.question}</p>
                </div>
                {profile && r.user_id !== profile?.id && (
                  <button onClick={() => setReportTarget(r)} className="text-muted-foreground/60 hover:text-rose-600 shrink-0" title={t('qa.report')} aria-label={t('qa.report')} data-testid={`qa-report-${r.id}`}>
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                )}
                {r.user_id === profile?.id && !r.answer && (
                  <button onClick={() => remove(r.id)} className="text-muted-foreground/60 hover:text-rose-600 shrink-0" title={t('qa.delete')} aria-label={t('qa.delete')}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {r.answer ? (
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 p-2.5" data-testid="qa-answer">
                  <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {t('qa.answered')}{r.answered_by_name ? ` — ${r.answered_by_name}` : ''}</p>
                  <p className="text-sm mt-1 break-words">{r.answer}</p>
                </div>
              ) : (
                <p className="text-[11px] font-medium text-amber-600 flex items-center gap-1"><Clock className="w-3 h-3" /> {t('qa.waiting')}</p>
              )}
            </div>
          ))}
        </div>
      </CardContent>
      {/* v2.91: denúncia de dúvida (reutiliza o diálogo do fórum) */}
      <ReportDialog
        open={reportTarget !== null}
        onOpenChange={(v) => { if (!v) setReportTarget(null) }}
        onSend={async (reason) => {
          if (!reportTarget) return
          await api.data({ op: 'qa_report', table: 'lesson_qa', payload: { id: reportTarget.id, reason } })
          load(lessonId)
        }}
      />
    </Card>
  )
}

// ─── v2.50 — S-2: Caderno do estudante (notas privadas por aula) ──
type NoteRow = { id: string; lesson_id: string; course_id: string; content: string; updated_at: string }

export function LessonNotebook({ courseId, lessonId, lessons, onJump }: {
  courseId: string; lessonId: string
  lessons: { id: string; title: string }[]
  onJump: (lessonId: string) => void
}) {
  const { t } = useI18n()
  const { profile } = useApp()
  // v2.50: conteúdo por aula derivado do banco + rascunho local (sem effect de
  // sincronização — evita renders em cascata e clobber durante a gravação)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'err'>('idle')
  const [all, setAll] = useState<NoteRow[]>([])
  const [query, setQuery] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const loadAll = useCallback((cid: string) => {
    if (!profile || !cid) return
    api.data<NoteRow[]>({ op: 'select', table: 'lesson_notes', filters: [{ op: 'eq', col: 'course_id', val: cid }], order: { col: 'updated_at', ascending: false }, limit: 200 })
      .then((r) => setAll(r.data || [])).catch(() => setAll([]))
  }, [profile])

  useEffect(() => { loadAll(courseId) }, [courseId, loadAll])

  const existing = all.find((n) => n.lesson_id === lessonId) || null
  const note = drafts[lessonId] ?? existing?.content ?? ''

  const save = async (content: string) => {
    if (!profile) return
    setState('saving')
    try {
      if (existing?.id) {
        await api.data({ op: 'update', table: 'lesson_notes', filters: [{ op: 'eq', col: 'id', val: existing.id }], payload: { content, updated_at: new Date().toISOString() } })
      } else {
        await api.data({ op: 'insert', table: 'lesson_notes', payload: { lesson_id: lessonId, course_id: courseId, content } })
      }
      setState('saved')
      loadAll(courseId)
    } catch { setState('err') }
  }

  // v2.50: gravação automática (debounce 1,2 s) + botão Guardar
  const onChange = (v: string) => {
    setDrafts((d) => ({ ...d, [lessonId]: v }))
    setState('idle')
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => void save(v), 1200)
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const hits = query.trim().length >= 2
    ? all.filter((n) => n.content.toLowerCase().includes(query.trim().toLowerCase()) && n.lesson_id !== lessonId)
    : []

  // v2.54 — W-3: exportação do caderno do curso em Markdown/CSV
  const exportNotes = (fmt: 'md' | 'csv') => {
    if (!all.length) { toast.error(t('notes.empty')); return }
    const titleOf = (id: string) => lessons.find((l) => l.id === id)?.title || id
    let blob: Blob
    if (fmt === 'md') {
      const md = `# ${t('notes.title')}\n\n` + all.map((n) => `## ${titleOf(n.lesson_id)}\n\n${n.content}\n`).join('\n')
      blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    } else {
      const esc = (s: string) => `"${String(s).replace(/"/g, '""')}"`
      const csv = '\uFEFF' + ['aula,data,nota', ...all.map((n) => [esc(titleOf(n.lesson_id)), esc(new Date(n.updated_at).toLocaleString()), esc(n.content)].join(','))].join('\r\n')
      blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carsai-notas.${fmt}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="py-0 carsai-surface" data-testid="lesson-notebook">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="font-semibold text-sm flex items-center gap-2"><Notebook className="w-4 h-4 text-sky-500" /> {t('notes.title')}</h3>
          <div className="flex items-center gap-1.5 flex-wrap">
            {all.length > 0 && (
              <>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => exportNotes('md')} data-testid="notes-export-md">MD</Button>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-[11px]" onClick={() => exportNotes('csv')} data-testid="notes-export-csv">CSV</Button>
              </>
            )}
            <span className={`text-[11px] ${state === 'err' ? 'text-rose-600' : 'text-muted-foreground'}`} data-testid="notes-state">
              {state === 'saving' ? t('notes.saving') : state === 'saved' ? <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 className="w-3 h-3" />{t('notes.saved')}</span> : ''}
            </span>
          </div>
        </div>
        {profile ? (
          <>
            <Textarea value={note} onChange={(e) => onChange(e.target.value)} placeholder={t('notes.placeholder')} className="min-h-[96px] text-sm" data-testid="notes-input" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-muted-foreground">{t('notes.privateHint')}</p>
              <Button size="sm" variant="outline" onClick={() => { if (timer.current) clearTimeout(timer.current); void save(note) }} data-testid="notes-save">{t('notes.save')}</Button>
            </div>
            <div className="space-y-2 border-t pt-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('notes.searchPlaceholder')} className="pl-8 h-9 text-sm" data-testid="notes-search" />
              </div>
              {hits.map((h) => (
                <button key={h.id} onClick={() => { setQuery(''); onJump(h.lesson_id) }} className="w-full text-left rounded-lg border p-2 hover:bg-secondary/60" data-testid="notes-hit">
                  <p className="text-xs font-medium truncate">{lessons.find((l) => l.id === h.lesson_id)?.title || t('notes.lesson')}</p>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{h.content}</p>
                </button>
              ))}
              {hits.length === 0 && query.trim().length >= 2 && <p className="text-[11px] text-muted-foreground">{t('notes.empty')}</p>}
            </div>
          </>
        ) : <p className="text-xs text-muted-foreground">{t('notes.needSession')}</p>}
      </CardContent>
    </Card>
  )
}

// ─── v2.50 — S-3: Calendário do estudante (vista mensal) ─────
type CalItem = { kind: string; title: string; course_title: string; course_id: string; lesson_id: string | null; at: string }

export function StudentCalendarPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [items, setItems] = useState<CalItem[] | null>(null)
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() } })
  const [selected, setSelected] = useState<string | null>(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
  // v2.52 — U-1: exportação do calendário em .ics (abre em Google/Apple/Outlook)
  const [icsBusy, setIcsBusy] = useState(false)
  // v2.54 — W-1: copiar o URL de subscrição WebCal (Google/Apple sincronizam sozinhos)
  const [wcBusy, setWcBusy] = useState(false)

  useEffect(() => {
    const now = new Date()
    const from = new Date(now.getFullYear(), now.getMonth() - 2, 1).toISOString()
    const to = new Date(now.getFullYear(), now.getMonth() + 8, 1).toISOString()
    api.view<CalItem[]>('student_calendar', { from, to }).then((r) => setItems(r.data || [])).catch(() => setItems([]))
  }, [])

  const exportIcs = async () => {
    if (icsBusy) return
    setIcsBusy(true)
    try {
      const r = await fetch(apiUrl('/api/ics'), { headers: authHeaders() })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const blob = await r.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'carsai-calendario.ics'
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t('cal.exportIcsOk'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally { setIcsBusy(false) }
  }

  // v2.54 — W-1: URL de subscrição WebCal com token pessoal (o servidor gera o
  // token à 1.ª vez; o URL cola no Google/Apple Calendar e actualiza sozinho)
  const copyWebcal = async () => {
    if (wcBusy) return
    setWcBusy(true)
    try {
      const r = await fetch(apiUrl('/api/ics?info=1'), { headers: authHeaders() })
      const j = await r.json()
      if (!r.ok || !j.url) throw new Error(j.error || `HTTP ${r.status}`)
      await navigator.clipboard.writeText(String(j.url))
      toast.success(t('cal.webcalOk'))
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally { setWcBusy(false) }
  }

  const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const byDay = new Map<string, CalItem[]>()
  for (const it of items || []) {
    const k = dayKey(new Date(it.at))
    byDay.set(k, [...(byDay.get(k) || []), it])
  }

  const first = new Date(cursor.y, cursor.m, 1)
  const startOffset = (first.getDay() + 6) % 7 // semana começa na 2.ª feira
  const cells: (Date | null)[] = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate()
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(cursor.y, cursor.m, d))
  while (cells.length % 7 !== 0) cells.push(null)

  const todayKey = dayKey(new Date())
  const monthLabel = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const weekDays = [t('cal.d1'), t('cal.d2'), t('cal.d3'), t('cal.d4'), t('cal.d5'), t('cal.d6'), t('cal.d0')]
  const shift = (delta: number) => {
    const nm = cursor.m + delta
    setCursor({ y: cursor.y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 })
  }
  const openItem = (it: CalItem) => {
    if (it.lesson_id) navigate('student/learn', { course: it.course_id, l: it.lesson_id })
    else navigate('student/assignments', { course: it.course_id })
  }
  const selectedItems = selected ? (byDay.get(selected) || []) : []

  return (
    <div className="max-w-4xl mx-auto carsai-page-in space-y-5" data-testid="student-calendar">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="carsai-h2">{t('cal.title')}</h1>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={exportIcs} disabled={icsBusy} data-testid="cal-export-ics">
            {icsBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Download className="w-4 h-4 mr-1.5" />}
            {t('cal.exportIcs')}
          </Button>
          <Button variant="outline" size="sm" onClick={copyWebcal} disabled={wcBusy} data-testid="cal-webcal">
            {wcBusy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Download className="w-4 h-4 mr-1.5" />}
            {t('cal.webcal')}
          </Button>
        </div>
      </div>
      <Card className="py-0 carsai-surface">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <Button variant="outline" size="sm" onClick={() => shift(-1)} aria-label={t('cal.prev')} data-testid="cal-prev"><ArrowLeft className="w-4 h-4" /></Button>
            <p className="font-semibold capitalize" data-testid="cal-month">{monthLabel}</p>
            <Button variant="outline" size="sm" onClick={() => shift(1)} aria-label={t('cal.next')} data-testid="cal-next"><ArrowRight className="w-4 h-4" /></Button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted-foreground mb-1">
            {weekDays.map((d, i) => <span key={i}>{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <span key={`e${i}`} />
              const k = dayKey(d)
              const list = byDay.get(k) || []
              const asg = list.filter((x) => x.kind === 'assignment').length
              const live = list.length - asg
              return (
                <button
                  key={k}
                  onClick={() => setSelected(k)}
                  className={`aspect-square rounded-lg border text-xs relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    k === selected ? 'border-primary bg-primary/10 font-bold' : k === todayKey ? 'border-foreground/40 bg-secondary font-semibold' : 'hover:bg-secondary'
                  }`}
                  data-testid={`cal-day-${k}`}
                >
                  <span className={list.length ? 'text-foreground' : 'text-muted-foreground'}>{d.getDate()}</span>
                  {(asg > 0 || live > 0) && (
                    <span className="flex items-center gap-0.5">
                      {asg > 0 && <span className="w-1.5 h-1.5 rounded-full bg-primary" title={t('cal.hasAssignment')} />}
                      {live > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title={t('cal.hasLive')} />}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-4 mt-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary" /> {t('lty.assignment')}</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> {t('lty.live')}</span>
          </div>
        </CardContent>
      </Card>
      <Card className="py-0 carsai-surface" data-testid="cal-day-list">
        <CardContent className="p-4">
          <p className="font-semibold text-sm mb-2">
            {selected ? new Date(`${selected}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : t('cal.pickDay')}
          </p>
          {selectedItems.length === 0 ? <p className="text-xs text-muted-foreground py-2">{t('cal.noItems')}</p> : (
            <div className="space-y-2">
              {selectedItems.map((it, i) => (
                <button key={i} onClick={() => openItem(it)} className="w-full text-left rounded-xl border p-3 hover:bg-secondary/60 flex items-start gap-3" data-testid="cal-item">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${it.kind === 'assignment' ? 'bg-primary/10 text-primary' : 'bg-rose-500/10 text-rose-600'}`}>
                    {it.kind === 'assignment' ? <ClipboardList className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-sm font-medium block truncate">{it.title}</span>
                    <span className="text-xs text-muted-foreground block truncate">{it.course_title} · {new Date(it.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
