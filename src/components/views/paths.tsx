// Carsai LMS — v2.17: Trilhas de aprendizagem (learning paths)
// Público: /paths (catálogo) e /path?id=… (detalhe com passos ordenados)
// Estudante: /student/paths (as minhas trilhas com progresso)
// Admin: /admin/paths (CRUD + ordenar cursos da trilha)
// v2.35: certificado de trilha — pedido com taxa (path_cert_fee) na página "As minhas trilhas"
// v3 redesign: Sistema «SELO & ARCO» — janela em arco nos cartões, selo-carimbo
// nos destaques, tabelas ruled, cabeçalhos editoriais. Lógica intocada.
'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Route, BookOpen, Clock, Users, ArrowRight, ArrowLeft, Plus, Trash2,
  ChevronUp, ChevronDown, Star, CheckCircle2, Circle, GraduationCap, Lock, Award, Hourglass, Download, Printer,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney, fmtDate, fileToBase64 } from '@/lib/client'
import { siteOrigin } from '@/lib/app-shell' // v2.160 (DU): QR/links de verificação nunca localhost
// v2.128.1: qrcode carregado SOB DEMANDA (import dinâmico nos pontos de uso) —
// fora do bundle inicial do navegador (polyfill buffer incluído).
import { B64Image, Loading, RichEditor, RichContent, fmtMin } from '@/components/lms/shared'
// v3.1: entrada do cabeçalho com Reveal3D (lista funcional de trilhas fica estática)
import { Reveal3D } from '@/components/motion'
import { CertificateDialog } from '@/components/views/student'
import { askConfirm } from '@/components/lms/confirm'
// v2.100: baixar PDF do certificado DIRECTAMENTE (serial como nome) + documento
// com identidade completa (assinaturas, carimbo, marca d'água, sem URL)
import { fetchCertForPdf, buildCertPdfFromData, downloadCertPdfSmart } from '@/lib/cert-download'
import { CertSignatures, CertCategoryBackground, CertSeal, CertFrameOverlay, type CertSignatory } from '@/components/lms/cert-signatures'
// v2.101: baixar PEDIR IDIOMA + pré-visualização/impressão do PDF real (partilhados)
import { DocLangDialog, useDocLang } from '@/components/lms/doc-lang-dialog'
import { toDocLang } from '@/lib/doc-labels'
import { canEmbedPdf, printPdfIframe } from '@/components/views/student'

// ─── Tipos ───────────────────────────────────────────────────
export interface PathCourse {
  id: string; title: string; slug?: string | null
  price?: number | null; discount_price?: number | null; is_free?: boolean
  currency?: string; level?: string; thumbnail_base64?: string | null
  duration?: number | null; instructor_name?: string
  lesson_min?: number | null
  enrolled?: boolean; completed?: boolean; locked?: boolean
}
export interface LearningPath {
  id: string; title: string; slug?: string | null
  short_description?: string | null; description?: string | null
  thumbnail_base64?: string | null; level: string
  status: string; is_featured?: boolean; sequential?: boolean
  n_courses?: number; total_duration?: number; total_lesson_min?: number | null; students?: number
  from_price?: number; all_free?: boolean
  next_course?: { id: string; title: string } | null
  completed?: number; progress?: number
  path_cert_serial?: string | null; path_cert_issued_at?: string | null
  courses?: PathCourse[]
}

// v2.48: etiqueta de duração — minutos REAIS das aulas (fmtMin); sem aulas
// medidas, cai para a carga horária declarada (horas). Antes o mesmo número era
// lido como minutos aqui e como horas na página do curso — um curso de 8 h
// aparecia como "8 min" na trilha (bug reportado pelo requisito).
function durLabel(lessonMin?: number | null, declaredHours?: number | null): string {
  if (Number(lessonMin || 0) > 0) return fmtMin(lessonMin)
  const h = Number(declaredHours || 0)
  return h > 0 ? `${h}h` : '—'
}

// ─── Estado vazio da casa: selo em contorno sobre papel ──────
function SealEmpty({ icon: Icon = Route, title, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; action?: React.ReactNode }) {
  return (
    <div className="arch-card carsai-texture-bg flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="seal-outline h-16 w-16"><Icon className="h-7 w-7" /></span>
      <p className="max-w-sm text-sm text-muted-foreground">{title}</p>
      {action}
    </div>
  )
}

// ─── Cartão de trilha (reutilizado no catálogo e no painel) ──
export function PathCard({ path, onOpen }: { path: LearningPath; onOpen: (id: string) => void }) {
  const { t } = useI18n()
  const currency = path.courses?.[0]?.currency || 'MZN'
  return (
    <article
      className="carsai-surface carsai-surface-hover carsai-card-lift group flex cursor-pointer flex-col pt-2"
      onClick={() => onOpen(path.slug || path.id)} data-testid="path-card">
      {/* janela em arco — a assinatura da casa */}
      <div className="arch-frame relative mx-3 aspect-[16/9] bg-secondary">
        {path.thumbnail_base64
          ? <B64Image src={path.thumbnail_base64} alt={path.title} seed={path.id} className="h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]" />
          : (
            <div className="carsai-texture-bg flex h-full w-full items-center justify-center bg-secondary">
              <Route className="h-10 w-10 text-primary/50" />
            </div>
          )}
        {path.is_featured ? (
          <span className="seal absolute left-3 top-3 h-8 w-8 shadow-none"><Star className="h-4 w-4" /></span>
        ) : null}
        <span className="carsai-pill carsai-pill--dark absolute bottom-3 left-3 tnum">{path.n_courses || 0} {t('lp.courses')}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5 pt-4">
        <h3 className="font-display line-clamp-1 text-lg font-bold tracking-tight transition-colors [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary">{path.title}</h3>
        {path.short_description ? <p className="line-clamp-2 text-sm text-muted-foreground">{path.short_description}</p> : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-primary/70" /> <span className="tnum">{durLabel(path.total_lesson_min, path.total_duration)}</span></span>
          <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5 text-primary/70" /> <span className="tnum">{path.students || 0}</span> {t('lp.students')}</span>
          <span className="carsai-pill text-[10px]">{t(`lv.${path.level || 'beginner'}`)}</span>
        </div>
        <p className="stat-num mt-auto border-t border-border pt-3 text-lg text-primary">
          {path.all_free ? t('lp.free') : `${t('lp.from')} ${fmtMoney(Number(path.from_price || 0), currency)}`}
        </p>
      </div>
    </article>
  )
}

// ─── Página pública: catálogo de trilhas (/paths) ────────────
export function PathsPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [paths, setPaths] = useState<LearningPath[] | null>(null)

  useEffect(() => {
    api.view<LearningPath[]>('paths_public').then((r) => setPaths(r.data || [])).catch(() => setPaths([]))
  }, [])

  return (
    <div className="carsai-page-in mx-auto max-w-7xl px-4 py-12" data-testid="paths-page">
      {/* v3.1: entrada do cabeçalho + grelha (página de catálogo — visits raras,
          stagger NÃO por cartão: a grelha inteira é UM entrance) */}
      <Reveal3D preset="rise">
      <header>
        <p className="eyebrow tnum">{paths ? `${paths.length}` : ''}</p>
        <h1 className="carsai-h2 mt-2">{t('lp.title')}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{t('lp.subtitle')}</p>
      </header>
      </Reveal3D>

      {!paths ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="arch-frame aspect-[16/10]" />)}
        </div>
      ) : paths.length === 0 ? (
        <div className="mt-10">
          <SealEmpty icon={Route} title={t('lp.empty')} action={<p className="max-w-xs text-xs text-muted-foreground">{t('lp.emptyHint')}</p>} />
        </div>
      ) : (
        <Reveal3D preset="rise">
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="paths-grid">
          {paths.map((p) => <PathCard key={p.id} path={p} onOpen={(id) => navigate(`path/${id}`)} />)}
        </div>
        </Reveal3D>
      )}
    </div>
  )
}

// ─── Página pública: detalhe da trilha (/path?id=…) ──────────
export function PathDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [paths, setPaths] = useState<LearningPath[] | null>(null)
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  // v2.22: progresso do estudante nesta trilha (bloqueios por pré-requisitos)
  const [myEntry, setMyEntry] = useState<LearningPath | null>(null)

  const load = useCallback(() => {
    api.view<LearningPath[]>('paths_public').then((r) => setPaths(r.data || [])).catch(() => setPaths([]))
    if (profile) {
      api.view<LearningPath[]>('paths_student').then((r) => {
        setEnrolledIds(new Set((r.data || []).map((p) => p.id)))
        // v2.45: aceita slug OU id na URL (o cartão navega com path.slug || path.id)
        setMyEntry((r.data || []).find((p) => p.id === id || (p.slug && p.slug === id)) || null)
      }).catch(() => { /* público sem sessão */ })
    }
  }, [profile, id])
  useEffect(() => { load() }, [load])

  const enroll = async () => {
    if (!profile) { navigate('auth', { tab: 'register', redirect: 'path' }); return }
    setBusy(true)
    try {
      // v2.45: resolve o id REAL da trilha (a URL pode ter chegado com slug)
      const target = paths?.find((p) => p.id === id || (p.slug && p.slug === id))
      await api.data({ op: 'insert', table: 'learning_path_enrollments', payload: { path_id: target?.id || id } })
      toast.success(t('lp.enrolledToast'))
      load()
      navigate('student/paths')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  if (!paths) return <div className="mx-auto max-w-7xl px-4 py-12"><Loading /></div>
  // v2.45: aceita slug OU id — antes procurava só por id e TODA a trilha com slug
  // (ex.: 'nova-trilha' gerado do título) caía no "trilha não encontrada"
  const path = paths.find((p) => p.id === id || (p.slug && p.slug === id))
  if (!path) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <SealEmpty icon={Route} title={t('lp.notFound')} action={
          <Button variant="outline" className="rounded-full" onClick={() => navigate('paths')}><ArrowLeft className="mr-2 h-4 w-4" />{t('lp.explore')}</Button>
        } />
      </div>
    )
  }
  const currency = path.courses?.[0]?.currency || 'MZN'
  const isEnrolled = enrolledIds.has(path.id)

  return (
    <div className="carsai-page-in mx-auto max-w-5xl px-4 py-10" data-testid="path-detail">
      <Button variant="ghost" size="sm" className="-ml-2 mb-5 rounded-full" onClick={() => navigate('paths')}>
        <ArrowLeft className="mr-1.5 h-4 w-4" /> {t('lp.explore')}
      </Button>

      {/* Cabeçalho da trilha */}
      <div className="grid items-start gap-6 md:grid-cols-[280px_1fr]">
        <div className="arch-frame aspect-[16/10] bg-secondary">
          {path.thumbnail_base64
            ? <B64Image src={path.thumbnail_base64} alt={path.title} className="h-full w-full object-cover" seed={path.id} />
            : (
              <div className="carsai-texture-bg flex h-full w-full items-center justify-center bg-secondary">
                <Route className="h-12 w-12 text-primary/50" />
              </div>
            )}
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="carsai-pill">{t(`lv.${path.level || 'beginner'}`)}</span>
            <span className="seal px-3 py-1 text-[11px] tnum">{path.n_courses || 0} {t('lp.courses')}</span>
            {path.is_featured ? <span className="seal-outline h-8 w-8"><Star className="h-3.5 w-3.5" /></span> : null}
          </div>
          <h1 className="carsai-h2">{path.title}</h1>
          {path.short_description ? <p className="text-muted-foreground">{path.short_description}</p> : null}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-primary/70" /> {t('co.duration')}: <span className="tnum">{durLabel(path.total_lesson_min, path.total_duration)}</span></span>
            {Number(path.total_duration || 0) > 0 && (
              <span className="inline-flex items-center gap-1.5"><Hourglass className="h-4 w-4 text-primary/70" /> {t('co.workload')}: <span className="tnum">{path.total_duration}h</span></span>
            )}
            <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-primary/70" /> <span className="tnum">{path.students || 0}</span> {t('lp.students')}</span>
            <span className="stat-num text-base text-primary">
              {path.all_free ? t('lp.free') : `${t('lp.from')} ${fmtMoney(Number(path.from_price || 0), currency)}`}
            </span>
          </div>
          {/* CTA de inscrição — qualquer utilizador com sessão se inscreve (antes
              só role==='student' via o botão e as restantes áreas ficavam sem
              qualquer acção — parecia "não há botão no celular"); público faz login */}
          <div className="flex flex-wrap gap-2 pt-1">
            {profile ? (
              isEnrolled ? (
                <Button variant="outline" className="rounded-full" onClick={() => navigate('student/paths')} data-testid="path-open-mine">
                  <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" /> {t('lp.enrolled')}
                </Button>
              ) : (
                <Button className="rounded-full" onClick={enroll} disabled={busy} data-testid="path-enroll">
                  <Route className="mr-2 h-4 w-4" /> {t('lp.enroll')}
                </Button>
              )
            ) : (
              <Button className="rounded-full" onClick={() => navigate('auth', { tab: 'register', redirect: 'path' })}>
                <GraduationCap className="mr-2 h-4 w-4" /> {t('lp.needLogin')}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Passos da trilha */}
      <h2 className="carsai-h2 mt-10 mb-4 flex flex-wrap items-center gap-2 text-xl">
        {t('lp.steps')}
        {path.sequential && (
          <Badge variant="outline" className="gap-1 rounded-full font-normal" data-testid="path-sequential-badge">
            <Lock className="h-3 w-3" /> {t('lp.sequentialBadge')}
          </Badge>
        )}
      </h2>
      <div className="space-y-3" data-testid="path-steps">
        {(path.courses || []).map((c, i) => {
          // v2.22: bloqueio por pré-requisitos (só para estudantes com progresso real)
          const myCourse = myEntry?.courses?.find((mc) => mc.id === c.id)
          const locked = !!path.sequential && !!myEntry && !!(myCourse?.locked)
          return (
          <div key={c.id} className={`carsai-surface p-3 ${locked ? 'opacity-70' : ''}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold tnum ${locked ? 'bg-secondary text-muted-foreground' : 'bg-[color:var(--ink)] text-[color:var(--ink-text)]'}`}>{i + 1}</span>
              <div className="hidden h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-secondary sm:block">
                {c.thumbnail_base64
                  ? <B64Image src={c.thumbnail_base64} alt={c.title} className="h-full w-full object-cover" seed={c.id} />
                  : <div className="flex h-full w-full items-center justify-center"><BookOpen className="h-4 w-4 text-muted-foreground" /></div>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                  {locked && <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                  {c.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {locked ? t('lp.lockHint') : `${c.instructor_name ? `${c.instructor_name} · ` : ''}${durLabel(c.lesson_min, c.duration)}${!c.is_free && c.price ? ` · ${fmtMoney(Number(c.discount_price ?? c.price), c.currency || 'MZN')}` : c.is_free ? ` · ${t('lp.free')}` : ''}`}
                </p>
              </div>
              {locked ? (
                <Button size="sm" variant="outline" className="shrink-0 rounded-full" disabled title={t('lp.lockHint')} data-testid="path-step-locked">
                  <Lock className="mr-1 h-3.5 w-3.5" /> {t('lp.locked')}
                </Button>
              ) : (
                <Button size="sm" variant="outline" className="shrink-0 rounded-full" onClick={() => navigate(`course/${c.slug || c.id}`)}>
                  {t('lp.viewCourse')} <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
          )
        })}
      </div>

      {/* Descrição completa */}
      {path.description ? (
        <div className="mt-10">
          <h2 className="carsai-h2 mb-3 text-xl">{t('lp.about')}</h2>
          <RichContent html={path.description} className="text-sm leading-relaxed text-muted-foreground" />
        </div>
      ) : null}
    </div>
  )
}

// ─── Estudante: as minhas trilhas (/student/paths) ───────────
export function MyPathsPage() {
  const { t } = useI18n()
  const { navigate, settings } = useApp()
  const [paths, setPaths] = useState<LearningPath[] | null>(null)
  // v2.35: certificado de trilha (taxa path_cert_fee — 0 = grátis)
  const pathFee = Number(settings.path_cert_fee ?? 250)
  const [certFor, setCertFor] = useState<LearningPath | null>(null)
  const [certBusyId, setCertBusyId] = useState<string | null>(null)
  // v2.50 — S-5: QR por certificado de trilha (deep-link /verify/<serial>)
  const [qrMap, setQrMap] = useState<Record<string, string>>({})
  // v2.100: baixar PDF directo (evita duplos cliques por trilha)
  const [pdfBusySerial, setPdfBusySerial] = useState<string | null>(null)
  // v2.101: pedir o IDIOMA do documento antes de gerar o PDF
  const dlg = useDocLang()

  useEffect(() => {
    api.view<LearningPath[]>('paths_student').then((r) => setPaths(r.data || [])).catch(() => setPaths([]))
  }, [])

  // v2.50 — S-5: gera o QR de cada certificado de trilha emitido
  useEffect(() => {
    const withSerial = (paths || []).filter((p) => p.path_cert_serial)
    if (!withSerial.length) return
    let alive = true
    ;(async () => {
      const QRCode = (await import('qrcode')).default
      const map: Record<string, string> = {}
      for (const p of withSerial) {
        try {
          // v2.160 (DU): siteOrigin — o QR gerado na app apontava para localhost
          map[p.path_cert_serial!] = await QRCode.toDataURL(`${siteOrigin()}/verify/${encodeURIComponent(p.path_cert_serial!)}`, { margin: 1, width: 220 })
        } catch { /* ignore */ }
      }
      if (alive) setQrMap(map)
    })()
    return () => { alive = false }
  }, [paths])

  // v2.35: emissão GRÁTIS (path_cert_fee = 0) — o servidor valida e emite
  const claimFreeCert = async (p: LearningPath) => {
    setCertBusyId(p.id)
    try {
      await api.data({ op: 'insert', table: 'path_certificates', payload: { path_id: p.id } })
      toast.success(t('pc.freeOk'))
      const r = await api.view<LearningPath[]>('paths_student')
      setPaths(r.data || [])
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setCertBusyId(null) }
  }

  return (
    <div className="carsai-page-in mx-auto max-w-5xl space-y-5" data-testid="student-paths">
      {/* v2.101: diálogo do idioma do documento (partilhado pelos cartões) */}
      <DocLangDialog resolve={dlg.resolve} onClose={dlg.close} />
      {/* v3.1: entrada única do cabeçalho */}
      <Reveal3D preset="rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow tnum">{paths ? `${paths.length}` : ''}</p>
          <h1 className="carsai-h2 mt-1.5 text-2xl">{t('lp.myPaths')}</h1>
        </div>
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate('paths')} data-testid="explore-paths">
          <Route className="mr-1.5 h-4 w-4" /> {t('lp.explore')}
        </Button>
      </div>
      </Reveal3D>

      {!paths ? <Loading /> : paths.length === 0 ? (
        <SealEmpty icon={Route} title={t('lp.myEmpty')} action={
          <>
            <p className="max-w-xs text-xs text-muted-foreground">{t('lp.myEmptyHint')}</p>
            <Button size="sm" className="rounded-full" onClick={() => navigate('paths')}>{t('lp.explore')}</Button>
          </>
        } />
      ) : (
        <div className="space-y-4">
          {paths.map((p) => {
            const done = (p.progress || 0) >= 100 && (p.n_courses || 0) > 0
            const issued = !!p.path_cert_serial
            return (
            <div key={p.id} className="carsai-surface space-y-3 p-4" data-testid="my-path-card">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-bold tracking-tight">{p.title}</h3>
                  <p className="tnum mt-0.5 text-xs text-muted-foreground">
                    {p.completed || 0}/{p.n_courses || 0} {t('lp.completed')} · {t('lp.progress')} {p.progress || 0}%
                  </p>
                </div>
                {(p.progress || 0) >= 100 ? (
                  <Badge className="rounded-full border-0 bg-emerald-700 text-white">{t('lp.done')}</Badge>
                ) : p.next_course ? (
                  <Button size="sm" className="rounded-full" onClick={() => navigate('student/learn', { course: p.next_course!.id })} data-testid="path-continue">
                    {t('lp.continue')} <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                ) : null}
              </div>
              <Progress value={p.progress || 0} className="h-2" />
              <div className="flex flex-wrap gap-1.5">
                {(p.courses || []).map((c, i) => {
                  const locked = !!(c as PathCourse & { locked?: boolean }).locked
                  return (
                  <button key={c.id}
                    onClick={() => !locked && navigate('student/learn', { course: c.id })}
                    disabled={locked}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-colors ${locked ? 'border-border text-muted-foreground/60 cursor-not-allowed' : c.completed ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : c.enrolled ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-secondary'}`}
                    title={locked ? t('lp.lockHint') : c.title}>
                    {locked ? <Lock className="h-3.5 w-3.5" /> : c.completed ? <CheckCircle2 className="h-3.5 w-3.5" /> : c.enrolled ? <Circle className="h-3.5 w-3.5" /> : <span className="font-semibold tnum">{i + 1}</span>}
                    <span className="max-w-[180px] truncate">{c.title}</span>
                  </button>
                  )
                })}
              </div>
              {/* v2.35: certificado da trilha — disponível quando TODOS os cursos estão concluídos */}
              {done && (
                issued ? (
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-3" data-testid="path-cert-issued">
                    <span className="seal h-9 w-9 shrink-0"><Award className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t('pc.issued')}</p>
                      <p className="font-mono text-xs text-muted-foreground" dir="ltr">{p.path_cert_serial}</p>
                    </div>
                    {/* v2.50 — S-5: QR aponta para /verify/<serial> */}
                    {qrMap[p.path_cert_serial!] && (
                      <img src={qrMap[p.path_cert_serial!]} alt={`QR ${p.path_cert_serial}`} className="h-16 w-16 shrink-0 rounded-lg bg-white p-1" />
                    )}
                    {/* v2.51 — T-3: PDF da trilha · v2.100: baixar PDF DIRECTO (serial no nome) */}
                    <Button size="sm" variant="outline" className="shrink-0 rounded-full" disabled={pdfBusySerial === p.path_cert_serial}
                      onClick={async () => {
                        // v2.101: regra — «ao clicar em baixar, deve pedir idioma»
                        const lang = await dlg.ask()
                        if (!lang) return
                        const serial = p.path_cert_serial!
                        setPdfBusySerial(serial)
                        try {
                          const cert = await fetchCertForPdf(serial, 'path')
                          // v2.125: na app o PDF vem da rota /api/certificates/pdf
                          const { how } = await downloadCertPdfSmart(cert, lang)
                          toast.success(how === 'web' ? t('pc.certDownloaded') : t('pc.certAppDl'))
                        } catch (e) {
                          toast.error(e instanceof Error ? e.message : t('c.error'))
                        } finally {
                          setPdfBusySerial(null)
                        }
                      }} data-testid="path-cert-pdf">
                      <Download className="mr-1 h-3.5 w-3.5" /> PDF
                    </Button>
                    <Button size="sm" variant="outline" className="shrink-0 rounded-full" onClick={() => navigate('verify', { serial: p.path_cert_serial! })}>{t('verify.btn')}</Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[color:var(--gold)]/50 bg-[color:var(--gold)]/10 p-3" data-testid="path-cert-available">
                    <span className="seal-outline h-9 w-9 shrink-0"><Award className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">{t('pc.available')}</p>
                      <p className="text-xs text-muted-foreground">
                        {pathFee > 0
                          ? `${t('pc.feeLabel')} ${fmtMoney(pathFee, 'MZN')}`
                          : t('pc.freeLabel')}
                      </p>
                    </div>
                    {pathFee > 0 ? (
                      <Button size="sm" className="shrink-0 rounded-full" onClick={() => setCertFor(p)} data-testid="path-cert-request">
                        <Award className="mr-1.5 h-4 w-4" /> {t('pc.request')}
                      </Button>
                    ) : (
                      <Button size="sm" className="shrink-0 rounded-full" disabled={certBusyId === p.id} onClick={() => void claimFreeCert(p)} data-testid="path-cert-claim">
                        {certBusyId === p.id ? <Circle className="mr-1.5 h-4 w-4 animate-spin" /> : <Award className="mr-1.5 h-4 w-4" />} {t('pc.request')}
                      </Button>
                    )}
                  </div>
                )
              )}
            </div>
            )
          })}
        </div>
      )}

      {/* v2.35: pedido do certificado de trilha (taxa — auto + manual) */}
      <CertificateDialog open={!!certFor} onClose={() => setCertFor(null)} pathId={certFor?.id || ''} title={certFor?.title} fee={pathFee} />
    </div>
  )
}

// ─── Admin: gestão de trilhas (/admin/paths) ─────────────────
interface AdminPath extends LearningPath { created_at?: string }

export function PathsAdmin() {
  const { t } = useI18n()
  const [paths, setPaths] = useState<AdminPath[] | null>(null)
  const [edit, setEdit] = useState<AdminPath | null>(null)
  const [items, setItems] = useState<PathCourse[]>([])
  const [courses, setCourses] = useState<{ id: string; title: string; status: string }[]>([])
  const [addId, setAddId] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    Promise.all([
      api.data<AdminPath[]>({ op: 'select', table: 'learning_paths', order: { col: 'created_at', ascending: false } }),
      api.data<{ path_id: string }[]>({ op: 'select', table: 'learning_path_items' }),
      api.data<{ path_id: string }[]>({ op: 'select', table: 'learning_path_enrollments' }),
      api.data<{ id: string; title: string; status: string }[]>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'status', val: 'published' }], order: { col: 'title', ascending: true }, limit: 300 }),
    ])
      .then(([ps, its, lpe, cs]) => {
        setCourses(cs.data || [])
        setPaths((ps.data || []).map((p) => ({
          ...p,
          n_courses: (its.data || []).filter((i) => i.path_id === p.id).length,
          students: (lpe.data || []).filter((e) => e.path_id === p.id).length,
        })))
      })
      .catch(() => setPaths([]))
  }, [])
  useEffect(() => { load() }, [load])

  const loadItems = useCallback(async (pathId: string) => {
    try {
      const r = await api.data<{ id: string; path_id: string; course_id: string; position: number }[]>({ op: 'select', table: 'learning_path_items', filters: [{ op: 'eq', col: 'path_id', val: pathId }], order: { col: 'position', ascending: true } })
      const list = r.data || []
      const cs = courses.length ? courses : (await api.data<{ id: string; title: string }[]>({ op: 'select', table: 'courses', limit: 300 })).data || []
      setItems(list.map((i) => ({ id: i.course_id, title: cs.find((c) => c.id === i.course_id)?.title || i.course_id, _itemId: i.id, _position: i.position } as PathCourse & { _itemId: string; _position: number })))
    } catch { setItems([]) }
  }, [courses])
  useEffect(() => { if (edit) loadItems(edit.id) }, [edit, loadItems])

  const newPath = async () => {
    setBusy(true)
    try {
      const r = await api.data<AdminPath>({ op: 'insert', table: 'learning_paths', payload: { title: t('lp.untitled'), status: 'draft' } })
      setEdit(r.data)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const savePath = async () => {
    if (!edit) return
    if (!edit.title?.trim()) { toast.error(t('lp.needTitle')); return }
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'learning_paths', filters: [{ op: 'eq', col: 'id', val: edit.id }], payload: {
        title: edit.title, short_description: edit.short_description || '', description: edit.description || '',
        thumbnail_base64: edit.thumbnail_base64 || '', level: edit.level || 'beginner',
        status: edit.status || 'draft', is_featured: !!edit.is_featured, sequential: !!edit.sequential,
      } })
      toast.success(t('c.saved')); setEdit(null); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const removePath = async (p: AdminPath) => {
    if (!(await askConfirm({ message: t('c.confirmDelete') }))) return
    try {
      await api.data({ op: 'delete', table: 'learning_paths', filters: [{ op: 'eq', col: 'id', val: p.id }] })
      toast.success(t('c.saved')); load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // itens: adicionar / remover / mover
  const itemOf = (c: PathCourse) => (c as PathCourse & { _itemId: string })._itemId
  const addItem = async () => {
    if (!edit || !addId) return
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'learning_path_items', payload: { path_id: edit.id, course_id: addId, position: items.length } })
      setAddId(''); await loadItems(edit.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const removeItem = async (c: PathCourse) => {
    if (!edit) return
    setBusy(true)
    try {
      await api.data({ op: 'delete', table: 'learning_path_items', filters: [{ op: 'eq', col: 'id', val: itemOf(c) }] })
      await loadItems(edit.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  const moveItem = async (idx: number, dir: -1 | 1) => {
    if (!edit) return
    const other = items[idx + dir]
    if (!other) return
    const cur = items[idx]
    const curPos = (cur as PathCourse & { _position: number })._position
    const otherPos = (other as PathCourse & { _position: number })._position
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'learning_path_items', filters: [{ op: 'eq', col: 'id', val: itemOf(cur) }], payload: { position: otherPos } })
      await api.data({ op: 'update', table: 'learning_path_items', filters: [{ op: 'eq', col: 'id', val: itemOf(other) }], payload: { position: curPos } })
      await loadItems(edit.id)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (!paths) return <Loading />

  return (
    <div className="carsai-page-in mx-auto max-w-6xl space-y-5" data-testid="admin-paths">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow tnum">{paths.length}</p>
          <h1 className="carsai-h2 mt-1.5 text-2xl">{t('lp.adminTitle')} ({paths.length})</h1>
          <p className="mt-1 text-xs text-muted-foreground">{t('lp.adminHint')}</p>
        </div>
        <Button size="sm" className="rounded-full" onClick={newPath} disabled={busy} data-testid="path-new"><Plus className="mr-1.5 h-4 w-4" /> {t('lp.newPath')}</Button>
      </div>

      {/* tabela ruled */}
      <div className="paper-card overflow-x-auto rounded-2xl">
        <table className="w-full text-sm" data-testid="paths-table">
          <thead><tr className="border-b bg-secondary/40 text-left">
            <th className="eyebrow px-4 py-3 text-[10px]">{t('lp.titleCol')}</th>
            <th className="eyebrow px-4 py-3 text-[10px]">{t('c.level')}</th>
            <th className="eyebrow px-4 py-3 text-[10px]">{t('lp.courses')}</th>
            <th className="eyebrow px-4 py-3 text-[10px]">{t('lp.students')}</th>
            <th className="eyebrow px-4 py-3 text-[10px]">{t('c.status')}</th>
            <th className="eyebrow px-4 py-3 text-[10px]">{t('c.actions')}</th>
          </tr></thead>
          <tbody>
            {paths.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">{t('lp.emptyHint')}</td></tr>
            ) : paths.map((p) => (
              <tr key={p.id} className="border-b transition-colors last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium">{p.title}{p.is_featured ? ' ★' : ''}</td>
                <td className="px-4 py-3">{t(`lv.${p.level || 'beginner'}`)}</td>
                <td className="px-4 py-3 tnum">{p.n_courses ?? '—'}</td>
                <td className="px-4 py-3 tnum">{p.students ?? '—'}</td>
                <td className="px-4 py-3"><Badge variant={p.status === 'published' ? 'default' : 'secondary'} className={p.status === 'published' ? 'rounded-full bg-emerald-700' : 'rounded-full'}>{t(`s.${p.status || 'draft'}`)}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1">
                    <Button size="sm" variant="outline" className="rounded-full" onClick={() => setEdit({ ...p })}>{t('c.edit')}</Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full text-red-600" onClick={() => removePath(p)} aria-label={t('c.delete')}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* dialog editar trilha */}
      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="font-display">{t('lp.editPath')}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-3">
              <div><Label>{t('lp.pathTitle')}</Label>
                <Input value={edit.title || ''} onChange={(e) => setEdit({ ...edit, title: e.target.value })} className="mt-1.5" data-testid="path-title" /></div>
              <div><Label>{t('lp.pathShort')}</Label>
                <Textarea rows={2} value={edit.short_description || ''} onChange={(e) => setEdit({ ...edit, short_description: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('lp.pathDesc')}</Label>
                <div className="mt-1.5"><RichEditor value={edit.description || ''} onChange={(v) => setEdit({ ...edit, description: v })} variant="full" /></div></div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div><Label>{t('lp.pathLevel')}</Label>
                  <Select value={edit.level || 'beginner'} onValueChange={(v) => setEdit({ ...edit, level: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">{t('lv.beginner')}</SelectItem>
                      <SelectItem value="intermediate">{t('lv.intermediate')}</SelectItem>
                      <SelectItem value="advanced">{t('lv.advanced')}</SelectItem>
                    </SelectContent>
                  </Select></div>
                <div><Label>{t('lp.pathStatus')}</Label>
                  <Select value={edit.status || 'draft'} onValueChange={(v) => setEdit({ ...edit, status: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">{t('s.draft')}</SelectItem>
                      <SelectItem value="published">{t('s.published')}</SelectItem>
                    </SelectContent>
                  </Select></div>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <label className="flex items-center gap-2 text-sm"><Switch checked={!!edit.is_featured} onCheckedChange={(v) => setEdit({ ...edit, is_featured: v })} /> {t('lp.pathFeatured')}</label>
                <label className="flex items-center gap-2 text-sm" title={t('lp.sequentialHint')}><Switch checked={!!edit.sequential} onCheckedChange={(v) => setEdit({ ...edit, sequential: v })} data-testid="path-sequential" /> {t('lp.sequential')}</label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (!f) return
                    try { setEdit({ ...edit, thumbnail_base64: await fileToBase64(f, 900) }) } catch { toast.error(t('c.error')) }
                  }} />
                  <span className="cursor-pointer rounded-full border px-3 py-1.5 text-xs transition-colors hover:bg-secondary">{t('lp.thumbnail')}</span>
                </label>
                {edit.thumbnail_base64 ? <div className="h-10 w-16 overflow-hidden rounded-lg bg-secondary"><B64Image src={edit.thumbnail_base64} alt="capa" className="h-full w-full object-cover" seed={edit.id} /></div> : null}
              </div>

              {/* cursos da trilha */}
              <div className="rounded-2xl border border-border p-3 space-y-2.5">
                <p className="text-sm font-semibold tnum">{t('lp.items')} ({items.length})</p>
                <div className="max-h-52 space-y-1.5 overflow-y-auto">
                  {items.length === 0 ? <p className="py-2 text-xs text-muted-foreground">{t('lp.noItems')}</p> : items.map((c, i) => (
                    <div key={itemOf(c)} className="flex items-center gap-2 text-sm">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold tnum">{i + 1}</span>
                      <span className="flex-1 truncate">{c.title}</span>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" disabled={i === 0 || busy} onClick={() => moveItem(i, -1)} aria-label={t('lp.moveUp')}><ChevronUp className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full" disabled={i === items.length - 1 || busy} onClick={() => moveItem(i, 1)} aria-label={t('lp.moveDown')}><ChevronDown className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full text-red-600" disabled={busy} onClick={() => removeItem(c)} aria-label={t('c.delete')}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 pt-1">
                  <Select value={addId} onValueChange={setAddId}>
                    <SelectTrigger className="flex-1"><SelectValue placeholder={t('lp.addCourse')} /></SelectTrigger>
                    <SelectContent>
                      {courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm" className="rounded-full" onClick={addItem} disabled={!addId || busy}><Plus className="mr-1 h-4 w-4" /> {t('c.add')}</Button>
                </div>
              </div>

              <Button className="w-full rounded-full" onClick={savePath} disabled={busy} data-testid="path-save">{t('c.save')}</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── v2.51 — T-3: certificado de TRILHA em PDF (/certificate/path/<serial>) ──
// Vista imprimível dedicada (A4 paisagem). Rota pública (igual a /verify/<serial>):
// quem tiver o serial consegue verificar/imprimir.
// v2.100 (regra): baixar PDF DIRECTO (serial como nome), NOME+LOGO no topo
// (sem URL), assinaturas em fonte manuscrita, carimbo e marca d'água.
interface VerifiedCert {
  serial: string; issued_at: string; student: string
  course: string; kind: 'course' | 'path'
  category?: string | null
  instructor?: string | null; signatory?: CertSignatory | null
}
export function PathCertificatePrintPage({ serial }: { serial: string }) {
  const { t, lang } = useI18n()
  const { profile } = useApp()
  // v2.104 (regra): IMPRIMIR fica para admin/instrutor — estudante SÓ baixa/guarda
  const canPrint = profile?.role !== 'student'
  const [cert, setCert] = useState<VerifiedCert | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [qr, setQr] = useState('')
  const [pdfBusy, setPdfBusy] = useState(false)
  // v2.101: pré-visualização = o PRÓPRIO PDF + pedir idioma ao baixar (como no curso)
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
    api.view<VerifiedCert | null>('verify_certificate', { serial }).then((r) => {
      if (!alive) return
      if (r.data && r.data.kind === 'path') setCert(r.data)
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

  // v2.101: gera a pré-visualização com o MESMO gerador da descarga
  // (ANTES dos retornos antecipados — regras dos hooks)
  useEffect(() => {
    if (!cert || !canEmbedPdf()) return
    let alive = true
    ;(async () => {
      try {
        // v2.160 (DU): siteOrigin — o QR da pré-visualização segue a produção
        const url = await buildCertPdfFromData({
          serial: cert.serial, issued_at: cert.issued_at, student: cert.student, course: cert.course,
          kind: 'path', category: cert.category ?? null, instructor: null, signatory: cert.signatory ?? null,
        }, siteOrigin(), '', docLang)
        if (alive) setPdfUrl(url)
      } catch { /* sem preview — o cartão HTML continua */ }
    })()
    return () => { alive = false }
  }, [cert, docLang])

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl space-y-3 py-16 text-center" data-testid="path-cert-print-notfound">
        <span className="seal-outline mx-auto h-16 w-16"><Award className="h-7 w-7" /></span>
        <h1 className="font-display text-xl font-bold">{t('pc.printNotFound')}</h1>
        <p className="font-mono text-sm text-muted-foreground" dir="ltr">{serial}</p>
      </div>
    )
  }
  if (!cert) return <Loading />
  const issued = fmtDate(cert.issued_at)
  // v2.100: baixar PDF REAL (serial como nome do ficheiro) · v2.101: pede o IDIOMA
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
        kind: 'path' as const, category: cert.category ?? null, instructor: null, signatory: cert.signatory ?? null,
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
  // v2.101: imprimir = o MESMO PDF da descarga (posições fiéis)
  const printDoc = () => {
    if (canEmbedPdf() && pdfUrl) { printPdfIframe(frameRef.current); return }
    window.print()
  }
  return (
    <div className="mx-auto max-w-4xl space-y-4 py-6" data-testid="path-cert-print">
      <div className="no-print flex flex-wrap items-start justify-between gap-2">
        <Button variant="outline" size="sm" className="rounded-full" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-1.5 h-4 w-4" /> {t('c.back')}
        </Button>
        {/* regra de produto: botões com texto > 1 palavra EMPILHADOS (1 acima do outro) */}
        <div className="flex flex-col items-end gap-2">
          <Button className="rounded-full" onClick={downloadPdf} disabled={pdfBusy} data-testid="path-cert-pdf-btn">
            <Download className="mr-1.5 h-4 w-4" /> {t('pc.downloadPdf')}
          </Button>
          {/* v2.104 (regra): imprimir SÓ para admin/instrutor — estudante baixa e guarda */}
          {canPrint && (
            <Button variant="outline" className="rounded-full" onClick={printDoc} data-testid="path-cert-print-btn">
              <Printer className="mr-1.5 h-4 w-4" /> {t('inv.print')}
            </Button>
          )}
        </div>
      </div>

      {/* v2.101: PRÉ-VISUALIZAÇÃO = PDF REAL (iframe). Fallback: cartão HTML.
          O cartão imprimível mantém a paridade com o PDF (NÃO faz parte do
          sistema de ecrã «SELO & ARCO» — é um documento de impressão). */}
      {canEmbedPdf() && pdfUrl ? (
        <div className="overflow-hidden rounded-2xl border-4 border-primary/70 bg-white shadow-xl" data-testid="path-cert-pdf-preview">
          <iframe ref={frameRef} title="Carsai LMS — Certificado" src={pdfUrl} className="block aspect-[842/595] w-full" />
        </div>
      ) : (
      <div className="cert-print relative overflow-hidden rounded-2xl border-2 border-orange-600/80 bg-white text-[#431407] shadow-xl">
        {/* v2.131: MOLDURA MODERNA (paridade com o PDF) — anel laranja arredondado
            + filete dourado + quartos-de-disco nos cantos superiores */}
        <CertFrameOverlay />
        {/* v2.101: LOGO em cima, NOME ABAIXO (paridade com o PDF moderno) */}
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
          <div className="relative px-8 py-7 text-center space-y-4">
          {/* v2.131: subtítulo numa PILL arredondada (paridade com o PDF) */}
          <p className="inline-block rounded-full bg-orange-50 px-4 py-1 text-[11px] uppercase tracking-[0.3em] text-[#431407] font-semibold">{t('pc.printSubtitle')}</p>
          {/* v2.102: frase contínua — «Certifica-se de que [Nome] concluiu com sucesso a trilha [Trilha]» */}
          <p className="text-sm">{t('pc.printCertifies')}</p>
          <p className="text-3xl font-black border-b-2 border-orange-500/50 inline-block px-8 pb-1">{cert.student}</p>
          <p className="text-sm">{t('pc.printCompletedPath')}</p>
          <div className="max-w-xl mx-auto bg-orange-50 border-l-4 border-orange-500 rounded-xl px-5 py-2.5">
            <p className="text-base sm:text-lg font-bold leading-snug">{cert.course}</p>
          </div>
          {/* v2.104: fórmula de encerramento formal (paridade com o PDF) */}
          <p className="text-xs italic text-[#78350f]/60">{t('pc.printClosing')}</p>
          <div className="flex flex-wrap items-end justify-center gap-8 pt-2">
            <div className="text-left">
              <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70">{t('pc.printIssued')}</p>
              <p className="font-semibold">{issued}</p>
              <p className="text-[10px] uppercase tracking-widest text-[#78350f]/70 mt-2">{t('pc.printSerial')}</p>
              <p className="font-mono text-sm" dir="ltr">{cert.serial}</p>
            </div>
            {/* v2.103: selo saiu da banda — está no canto superior direito do cartão
                v2.126: dica do QR passa para BAIXO do código (rodapé removido) */}
            {qr && (
              <div className="flex flex-col items-center gap-1">
                <img src={qr} alt={`QR ${cert.serial}`} className="w-24 h-24 rounded-lg bg-white border border-orange-200 p-1" />
                <p className="text-[9px] leading-snug text-[#78350f]/60 max-w-[9rem] text-center">{t('pc.printVerifyQr')}</p>
              </div>
            )}
          </div>
          {/* v2.103: SECÇÃO DE ASSINATURAS fixa por baixo — Formador > Carsai Mozambique > Carsai LMS */}
          <CertSignatures instructor={null} signatory={cert.signatory} />
          </div>
        </div>
      </div>
      )}
      {/* v2.101: diálogo do idioma do documento */}
      <DocLangDialog resolve={dlg.resolve} onClose={dlg.close} />
    </div>
  )
}
