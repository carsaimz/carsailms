// Carsai LMS — v2.34: Ferramentas de estudo (público) com CATÁLOGO
// Cada ferramenta tem nome, descrição e ícone — clicar abre a ferramenta.
//  · Pomodoro, Flashcards, Notas e Verificação de certificados (v2.4)
//  · v2.34: Conversor MZN↔USD (taxa da plataforma), Calculadora de notas
//    (média ponderada + nota necessária no exame) e Checklist de estudos
// Notas, flashcards e checklist ficam no dispositivo (localStorage).
'use client'
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import {
  Timer, Layers, StickyNote, BadgeCheck, Play, Pause, RotateCcw, Plus, Trash2,
  Shuffle, FlipHorizontal2, ChevronLeft, ChevronRight, Search, CheckCircle2, XCircle,
  ArrowLeftRight, GraduationCap, ListChecks, Wrench, Check,
  KeyRound, Type, Ruler, Copy, RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FlaskConical, ArrowRight } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { Empty } from '@/components/lms/shared'
import { fmtDate } from '@/lib/client'
import { cn } from '@/lib/utils'

// ─── Pomodoro ────────────────────────────────────────────────────
function PomodoroTool() {
  const { t } = useI18n()
  const [work, setWork] = useState(25)
  const [brk, setBrk] = useState(5)
  const [left, setLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const [phase, setPhase] = useState<'work' | 'break'>('work')
  const [cycles, setCycles] = useState(0)
  const iv = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      iv.current = setInterval(() => {
        setLeft((s) => {
          if (s > 1) return s - 1
          // fim da fase
          if (phase === 'work') { setPhase('break'); setCycles((c) => c + 1); return Math.max(60, brk * 60) }
          setPhase('work'); return work * 60
        })
      }, 1000)
    }
    return () => { if (iv.current) clearInterval(iv.current) }
  }, [running, phase, work, brk])

  const reset = () => { setRunning(false); setPhase('work'); setLeft(work * 60) }
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="space-y-4" data-testid="tool-pomodoro">
      <div className="text-center py-6">
        <div className={cn('inline-flex flex-col items-center gap-2 rounded-2xl px-10 py-8 border-2 transition-colors carsai-breathe',
          phase === 'work' ? 'border-[color:var(--primary)]/30 bg-[color:var(--primary)]/5' : 'border-emerald-500/30 bg-emerald-500/5')}>
          <span className={cn('text-xs font-bold uppercase tracking-widest', phase === 'work' ? 'text-primary' : 'text-emerald-600')}>
            {phase === 'work' ? t('tl.focus') : t('tl.break')}
          </span>
          <span className="stat-num text-6xl" data-testid="pomodoro-time">{mm}:{ss}</span>
          <span className="text-xs text-muted-foreground">{t('tl.cycles')}: <b className="tnum" data-testid="pomodoro-cycles">{cycles}</b></span>
        </div>
      </div>
      <div className="flex justify-center gap-2 flex-wrap">
        <Button onClick={() => setRunning(!running)} data-testid="pomodoro-toggle">
          {running ? <><Pause className="w-4 h-4 mr-1.5" />{t('tl.pause')}</> : <><Play className="w-4 h-4 mr-1.5" />{t('tl.start')}</>}
        </Button>
        <Button variant="outline" onClick={reset}><RotateCcw className="w-4 h-4 mr-1.5" />{t('tl.reset')}</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        <div><Label className="text-xs">{t('tl.focusMin')}</Label>
          <Input type="number" min={5} max={90} value={work} onChange={(e) => { const v = Math.max(1, Math.min(90, Number(e.target.value) || 25)); setWork(v); if (!running && phase === 'work') setLeft(v * 60) }} className="mt-1" /></div>
        <div><Label className="text-xs">{t('tl.breakMin')}</Label>
          <Input type="number" min={1} max={30} value={brk} onChange={(e) => { const v = Math.max(1, Math.min(30, Number(e.target.value) || 5)); setBrk(v); if (!running && phase === 'break') setLeft(v * 60) }} className="mt-1" /></div>
      </div>
    </div>
  )
}

// ─── Flashcards ──────────────────────────────────────────────────
interface Flashcard { id: string; front: string; back: string; created: string }

function FlashcardsTool() {
  const { t } = useI18n()
  const [cards, setCards] = useState<Flashcard[]>([])
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [order, setOrder] = useState<number[]>([])
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('carsai_flashcards') || '[]') as Flashcard[]
      setCards(saved)
      setOrder(saved.map((_, i) => i))
    } catch { /* ignore */ }
  }, [])

  const persist = (next: Flashcard[]) => {
    setCards(next)
    setOrder(next.map((_, i) => i))
    setIdx(0); setFlipped(false)
    localStorage.setItem('carsai_flashcards', JSON.stringify(next))
  }

  const add = () => {
    if (!front.trim() || !back.trim()) return
    persist([...cards, { id: crypto.randomUUID(), front: front.trim(), back: back.trim(), created: new Date().toISOString() }])
    setFront(''); setBack('')
  }
  const remove = (id: string) => persist(cards.filter((c) => c.id !== id))
  const shuffle = () => {
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [next[i], next[j]] = [next[j], next[i]] }
    setOrder(next); setIdx(0); setFlipped(false)
  }

  const current = order.length ? cards[order[Math.min(idx, order.length - 1)]] : null

  return (
    <div className="space-y-4" data-testid="tool-flashcards">
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div><Label className="text-xs">{t('tl.front')}</Label>
          <Input value={front} onChange={(e) => setFront(e.target.value)} className="mt-1" data-testid="flash-front" /></div>
        <div><Label className="text-xs">{t('tl.back')}</Label>
          <Input value={back} onChange={(e) => setBack(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} className="mt-1" data-testid="flash-back" /></div>
        <div className="flex items-end"><Button onClick={add} className="w-full sm:w-auto"><Plus className="w-4 h-4 mr-1" />{t('tl.addCard')}</Button></div>
      </div>

      {current ? (
        <div className="space-y-3">
          <button onClick={() => setFlipped(!flipped)} data-testid="flash-card"
            className="w-full min-h-40 rounded-2xl border-2 border-[color:var(--primary)]/20 bg-secondary/40 p-6 text-center transition-all hover:border-[color:var(--primary)]/40">
            <p className="eyebrow text-[10px] mb-2">{flipped ? t('tl.back') : t('tl.front')}</p>
            <p className="text-lg font-medium" data-testid="flash-text">{flipped ? current.back : current.front}</p>
            <p className="text-[11px] text-muted-foreground mt-4 flex items-center justify-center gap-1"><FlipHorizontal2 className="w-3 h-3" /> {t('tl.tapFlip')}</p>
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" size="sm" disabled={idx === 0} onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false) }}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-xs text-muted-foreground">{Math.min(idx + 1, order.length)} / {order.length}</span>
            <div className="flex gap-1.5 flex-wrap">
              <Button variant="outline" size="sm" onClick={shuffle}><Shuffle className="w-4 h-4" /></Button>
              <Button variant="outline" size="sm" disabled={idx >= order.length - 1} onClick={() => { setIdx(Math.min(order.length - 1, idx + 1)); setFlipped(false) }}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            {cards.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-1.5 text-sm">
                <span className="truncate max-w-[80%]">{c.front}</span>
                <button onClick={() => remove(c.id)} className="text-destructive hover:text-destructive/80" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <Empty icon={Layers} title={t('tl.noCards')} />
      )}
    </div>
  )
}

// ─── Notas rápidas ───────────────────────────────────────────────
interface Note { id: string; body: string; updated: string }

function NotesTool() {
  const { t } = useI18n()
  const [notes, setNotes] = useState<Note[]>([])
  const [draft, setDraft] = useState('')

  useEffect(() => {
    try { setNotes(JSON.parse(localStorage.getItem('carsai_notes') || '[]') as Note[]) } catch { /* ignore */ }
  }, [])

  const persist = (next: Note[]) => { setNotes(next); localStorage.setItem('carsai_notes', JSON.stringify(next)) }
  const add = () => {
    if (!draft.trim()) return
    persist([{ id: crypto.randomUUID(), body: draft.trim(), updated: new Date().toISOString() }, ...notes])
    setDraft('')
  }
  const remove = (id: string) => persist(notes.filter((n) => n.id !== id))

  return (
    <div className="space-y-4" data-testid="tool-notes">
      <div className="space-y-2">
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('tl.notePlaceholder')} rows={3} data-testid="note-input" />
        <Button onClick={add} size="sm"><Plus className="w-4 h-4 mr-1.5" />{t('tl.addNote')}</Button>
      </div>
      {notes.length ? (
        <div className="space-y-2">
          {notes.map((n) => (
            <div key={n.id} className="carsai-surface">
              <div className="p-3.5">
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{n.body}</p>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-[11px] text-muted-foreground">{fmtDate(n.updated)}</span>
                  <button onClick={() => remove(n.id)} className="text-destructive hover:text-destructive/80" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty icon={StickyNote} title={t('tl.noNotes')} />
      )}
    </div>
  )
}

// ─── Verificação de certificado (banco real) ─────────────────────
interface VerifyResult { found: boolean; serial?: string; student?: string; course?: string; issued_at?: string }

function VerifyTool() {
  const { t } = useI18n()
  const { route } = useApp()
  const initial = route.params.verify || ''
  const [serial, setSerial] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<VerifyResult | null>(null)
  const [error, setError] = useState('')

  const verify = async () => {
    if (!serial.trim()) return
    setBusy(true); setError(''); setResult(null)
    try {
      const r = await fetch(`/api/verify?serial=${encodeURIComponent(serial.trim())}`)
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status)
      setResult(j as VerifyResult)
    } catch (e) { setError(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  // QR / deep-link: verifica automaticamente quando vem ?verify=SERIAL
  useEffect(() => {
    if (initial) verify()
  }, [initial])

  return (
    <div className="space-y-4" data-testid="tool-verify">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div><Label className="text-xs">{t('tl.certCode')}</Label>
          <Input value={serial} onChange={(e) => setSerial(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && verify()}
            placeholder="CS-XXXX-XXXX" className="mt-1 font-mono" data-testid="verify-input" /></div>
        <div className="flex items-end"><Button onClick={verify} disabled={busy || !serial.trim()} data-testid="verify-btn">
          <Search className="w-4 h-4 mr-1.5" />{busy ? t('c.loading') : t('tl.verify')}</Button></div>
      </div>
      {error && <p className="text-sm text-destructive bg-destructive/10 rounded-xl px-3 py-2">{error}</p>}
      {result && (
        <div className={cn('carsai-surface border-2', result.found ? 'border-emerald-500/40' : 'border-destructive/40')} data-testid="verify-result">
          <div className="p-5">
            {result.found ? (
              <div className="space-y-2.5">
                <p className="flex items-center gap-2 font-semibold text-emerald-600"><CheckCircle2 className="w-5 h-5" />{t('tl.validCert')}</p>
                <div className="grid gap-2 text-sm sm:grid-cols-3">
                  <div><span className="block text-[11px] text-muted-foreground">{t('r.student') || t('c.name')}</span><b>{result.student}</b></div>
                  <div><span className="block text-[11px] text-muted-foreground">{t('tl.course')}</span><b>{result.course}</b></div>
                  <div><span className="block text-[11px] text-muted-foreground">{t('tl.issued')}</span><b>{fmtDate(result.issued_at)}</b></div>
                </div>
                <Badge variant="secondary" className="font-mono rounded-full">{result.serial}</Badge>
              </div>
            ) : (
              <p className="flex items-center gap-2 font-semibold text-destructive"><XCircle className="w-5 h-5" />{t('tl.invalidCert')}</p>
            )}
          </div>
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">{t('tl.verifyNote')}</p>
    </div>
  )
}

// ─── v2.34: Conversor MZN↔USD (taxa da plataforma) ──────────────
function CurrencyTool() {
  const { t } = useI18n()
  const { settings } = useApp()
  const rate = Number(settings?.usd_mzn_rate) > 0 ? Number(settings.usd_mzn_rate) : 64
  const [amount, setAmount] = useState('1000')
  const [dir, setDir] = useState<'mzn2usd' | 'usd2mzn'>('mzn2usd')

  const n = Number(String(amount).replace(',', '.')) || 0
  const out = dir === 'mzn2usd' ? n / rate : n * rate
  const fmt = (v: number, cur: string) => `${v.toLocaleString('pt-PT', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} ${cur}`

  return (
    <div className="space-y-4" data-testid="tool-currency">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <div><Label className="text-xs">{t('tl.curAmount')}</Label>
          <Input type="number" min={0} step="any" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1" data-testid="currency-amount" /></div>
        <div className="flex items-end"><Button variant={dir === 'mzn2usd' ? 'default' : 'outline'} size="sm" className="h-10" onClick={() => setDir('mzn2usd')}>MZN → USD</Button></div>
        <div className="flex items-end"><Button variant={dir === 'usd2mzn' ? 'default' : 'outline'} size="sm" className="h-10" onClick={() => setDir('usd2mzn')}>USD → MZN</Button></div>
      </div>
      <div className="carsai-surface border-[color:var(--primary)]/30 bg-[color:var(--primary)]/5"><div className="p-5 text-center">
        <p className="eyebrow">{t('tl.curResult')}</p>
        <p className="stat-num text-3xl mt-2" data-testid="currency-result">{dir === 'mzn2usd' ? fmt(out, 'USD') : fmt(out, 'MZN')}</p>
        <p className="text-xs text-muted-foreground mt-2">1 USD = {rate.toLocaleString('pt-PT', { maximumFractionDigits: 4 })} MZN · {t('tl.curRateNote')}</p>
      </div></div>
      <p className="text-[11px] text-muted-foreground">{t('tl.curHint')}</p>
    </div>
  )
}

// ─── v2.34: Calculadora de notas (média ponderada) ───────────────
interface GradeRow { id: string; name: string; weight: number; grade: number }

function GradeTool() {
  const { t } = useI18n()
  const [rows, setRows] = useState<GradeRow[]>([
    { id: 'a', name: '', weight: 30, grade: 0 },
    { id: 'b', name: '', weight: 20, grade: 0 },
  ])
  const [target, setTarget] = useState(10)

  const totalWeight = rows.reduce((s, r) => s + (Number(r.weight) || 0), 0)
  const done = rows.filter((r) => Number(r.grade) > 0)
  const doneWeight = done.reduce((s, r) => s + (Number(r.weight) || 0), 0)
  const weighted = done.reduce((s, r) => s + (Number(r.grade) || 0) * (Number(r.weight) || 0), 0)
  const avg = doneWeight > 0 ? weighted / doneWeight : 0
  const restWeight = Math.max(0, totalWeight - doneWeight)
  // nota necessária nos itens restantes para atingir a média alvo (0-20)
  const needed = restWeight > 0 ? (target * (totalWeight / 100) - weighted) / (restWeight / 100) : null
  const pass = avg >= target

  const upd = (id: string, patch: Partial<GradeRow>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)))

  return (
    <div className="space-y-4" data-testid="tool-grades">
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={r.id} className="grid grid-cols-[1fr_5rem_5rem_auto] gap-2 items-end">
            <div>{i === 0 && <Label className="text-xs">{t('tl.gradeName')}</Label>}
              <Input value={r.name} onChange={(e) => upd(r.id, { name: e.target.value })} placeholder={t('tl.gradeNamePh')} className={i ? '' : 'mt-1'} /></div>
            <div>{i === 0 && <Label className="text-xs">{t('tl.gradeWeight')} %</Label>}
              <Input type="number" min={0} max={100} value={r.weight} onChange={(e) => upd(r.id, { weight: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })} className={i ? '' : 'mt-1'} /></div>
            <div>{i === 0 && <Label className="text-xs">{t('tl.gradeValue')} (0–20)</Label>}
              <Input type="number" min={0} max={20} step="0.5" value={r.grade || ''} onChange={(e) => upd(r.id, { grade: Math.max(0, Math.min(20, Number(e.target.value) || 0)) })} className={i ? '' : 'mt-1'} /></div>
            <Button size="icon" variant="ghost" className="w-9 h-9 text-destructive" aria-label={t('c.delete')} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}><Trash2 className="w-4 h-4" /></Button>
          </div>
        ))}
        <Button size="sm" variant="outline" className="rounded-full" onClick={() => setRows((rs) => [...rs, { id: crypto.randomUUID(), name: '', weight: 0, grade: 0 }])}>
          <Plus className="w-4 h-4 mr-1" />{t('tl.gradeAdd')}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="carsai-surface"><div className="p-4 text-center">
          <p className="text-xs text-muted-foreground">{t('tl.gradeDone')}</p>
          <p className="stat-num text-2xl">{avg.toFixed(1)}</p>
          <p className="text-[11px] text-muted-foreground tnum">{doneWeight}% · {totalWeight}%</p>
        </div></div>
        <div className="carsai-surface"><div className="p-4 text-center">
          <p className="text-xs text-muted-foreground">{t('tl.gradeTarget')}</p>
          <Input type="number" min={0} max={20} step="0.5" value={target} onChange={(e) => setTarget(Math.max(0, Math.min(20, Number(e.target.value) || 10)))} className="mt-1 text-center font-bold" /></div></div>
        <div className={cn('carsai-surface', pass ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10')}><div className="p-4 text-center">
          <p className="text-xs text-muted-foreground">{t('tl.gradeNeeded')}</p>
          <p className="stat-num text-2xl" data-testid="grade-needed">{needed === null ? '—' : (Math.max(0, Math.min(20, needed))).toFixed(1)}</p>
          <p className="text-[11px] text-muted-foreground tnum">{restWeight}%</p>
        </div></div>
      </div>
      {needed !== null && needed > 20 && <p className="text-xs text-destructive bg-destructive/10 rounded-xl px-3 py-2">{t('tl.gradeImpossible')}</p>}
      {needed !== null && needed <= 0 && <p className="text-xs text-emerald-600 bg-emerald-500/10 rounded-xl px-3 py-2">{t('tl.gradeAlready')}</p>}
      <p className="text-[11px] text-muted-foreground">{t('tl.gradeNote')}</p>
    </div>
  )
}

// ─── v2.34: Checklist de estudos (planeador com prazos) ─────────
interface Task { id: string; body: string; due: string; done: boolean }

function ChecklistTool() {
  const { t } = useI18n()
  const [tasks, setTasks] = useState<Task[]>([])
  const [draft, setDraft] = useState('')
  const [due, setDue] = useState('')

  useEffect(() => {
    try { setTasks(JSON.parse(localStorage.getItem('carsai_checklist') || '[]') as Task[]) } catch { /* ignore */ }
  }, [])

  const persist = (next: Task[]) => { setTasks(next); localStorage.setItem('carsai_checklist', JSON.stringify(next)) }
  const add = () => {
    if (!draft.trim()) return
    persist([{ id: crypto.randomUUID(), body: draft.trim(), due: due || '', done: false }, ...tasks])
    setDraft(''); setDue('')
  }
  const toggle = (id: string) => persist(tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)))
  const remove = (id: string) => persist(tasks.filter((x) => x.id !== id))

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    const done = tasks.filter((x) => x.done).length
    const overdue = tasks.filter((x) => !x.done && x.due && x.due < today).length
    return { done, total: tasks.length, overdue, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 }
  }, [tasks])

  return (
    <div className="space-y-4" data-testid="tool-checklist">
      <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <div><Input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder={t('tl.checkTaskPh')} data-testid="check-input" /></div>
        <Input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="sm:w-40" aria-label={t('tl.checkDue')} />
        <Button onClick={add}><Plus className="w-4 h-4 mr-1" />{t('tl.checkAdd')}</Button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="carsai-surface"><div className="p-3 text-center"><p className="stat-num text-xl">{stats.total - stats.done}</p><p className="text-[11px] text-muted-foreground">{t('tl.checkPending')}</p></div></div>
        <div className="carsai-surface"><div className="p-3 text-center"><p className="stat-num text-xl text-emerald-600">{stats.done}</p><p className="text-[11px] text-muted-foreground">{t('tl.checkDone')}</p></div></div>
        <div className="carsai-surface"><div className="p-3 text-center"><p className={cn('stat-num text-xl', stats.overdue ? 'text-destructive' : '')}>{stats.overdue}</p><p className="text-[11px] text-muted-foreground">{t('tl.checkOverdue')}</p></div></div>
      </div>
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground"><span>{t('tl.checkProgress')}</span><span>{stats.pct}%</span></div>
        <Progress value={stats.pct} data-testid="check-progress" />
      </div>

      {tasks.length ? (
        <div className="space-y-1.5">
          {tasks.map((x) => {
            const overdue = !x.done && x.due && x.due < new Date().toISOString().slice(0, 10)
            return (
              <div key={x.id} className={cn('flex items-center gap-2.5 rounded-xl border px-3 py-2', x.done && 'opacity-55')}>
                <button onClick={() => toggle(x.id)} aria-label={t('tl.checkDone')}
                  className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
                    x.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-muted-foreground/40 hover:border-emerald-500')}>
                  {x.done && <Check className="w-3.5 h-3.5" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm truncate', x.done && 'line-through')}>{x.body}</p>
                  {x.due && <p className={cn('text-[11px]', overdue ? 'text-destructive font-medium' : 'text-muted-foreground')}>{t('tl.checkDue')}: {fmtDate(x.due)}</p>}
                </div>
                <button onClick={() => remove(x.id)} className="text-destructive hover:text-destructive/80" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
              </div>
            )
          })}
        </div>
      ) : (
        <Empty icon={ListChecks} title={t('tl.checkNoTasks')} />
      )}
    </div>
  )
}

// ─── v2.111: Gerador de palavras-passe ──────────────────────────
function PasswordTool() {
  const { t } = useI18n()
  const [len, setLen] = useState(16)
  const [upper, setUpper] = useState(true)
  const [digits, setDigits] = useState(true)
  const [symbols, setSymbols] = useState(true)
  // geração PURA (crypto.getRandomValues; sem vogais ambíguas/0-O/1-l)
  const gen = useCallback(() => {
    let pool = 'abcdefghijkmnopqrstuvwxyz'
    if (upper) pool += 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    if (digits) pool += '23456789'
    if (symbols) pool += '!@#$%&*?-_=+'
    const arr = new Uint32Array(Math.max(6, len))
    crypto.getRandomValues(arr)
    return Array.from(arr, (n) => pool[n % pool.length]).join('')
  }, [len, upper, digits, symbols])
  // v2.112: 1.ª palavra-passe nasce no 1.º render via LAZY INIT do useState
  // (sem setState durante render, sem ref — regra react-hooks v6)
  const [pw, setPw] = useState<string>(() => gen())
  const [copied, setCopied] = useState(false)
  const sets = 1 + (upper ? 1 : 0) + (digits ? 1 : 0) + (symbols ? 1 : 0)
  const strength = len >= 16 && sets >= 3 ? 'strong' : len >= 10 && sets >= 2 ? 'medium' : 'weak'
  const copy = async () => {
    try { await navigator.clipboard.writeText(pw); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* ignore */ }
  }
  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-secondary/30 p-4 flex items-center gap-3 flex-wrap">
        <p className="font-mono text-sm sm:text-base break-all flex-1 min-w-0" data-testid="pw-output">{pw}</p>
        <div className="flex gap-1.5 shrink-0">
          <Button size="icon" variant="outline" onClick={copy} aria-label={t('tl.pwCopy')} data-testid="pw-copy">
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
          </Button>
          {/* v2.123: o botão gerava uma senha nova e DEITAVA FORA (gen só devolve —
              falta o setPw) — «o gerador de senha não funciona, não muda nada» */}
          <Button size="icon" variant="outline" onClick={() => setPw(gen())} aria-label={t('tl.pwRegen')} data-testid="pw-regen">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between text-sm">
          <Label>{t('tl.pwLength')}</Label>
          <span className="font-semibold tabular-nums" data-testid="pw-length">{len}</span>
        </div>
        <Slider className="mt-2" min={6} max={40} step={1} value={[len]} onValueChange={(v) => setLen(v[0] ?? len)} data-testid="pw-slider" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {([['tl.pwUpper', upper, setUpper], ['tl.pwDigits', digits, setDigits], ['tl.pwSymbols', symbols, setSymbols]] as const).map(([key, val, set]) => (
          <label key={key} className="flex items-center gap-2 text-sm rounded-xl border p-3 cursor-pointer hover:bg-secondary/40 transition-colors">
            <input type="checkbox" checked={val} onChange={(e) => set(e.target.checked)} className="accent-[color:var(--primary)]" />
            {t(key)}
          </label>
        ))}
      </div>
      <p className="text-sm text-center">
        <span className="text-muted-foreground">{t('tl.pwStrength')}: </span>
        <span className={'font-semibold ' + (strength === 'strong' ? 'text-emerald-600' : strength === 'medium' ? 'text-[color:var(--gold)]' : 'text-destructive')} data-testid="pw-strength">
          {t(strength === 'strong' ? 'tl.pwStrong' : strength === 'medium' ? 'tl.pwMedium' : 'tl.pwWeak')}
        </span>
      </p>
    </div>
  )
}

// ─── v2.111: Contador de texto ──────────────────────────────────
function WordCountTool() {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const chars = text.length
  const sentences = (text.match(/[.!?…]+(\s|$)/g) || []).length
  const paras = text.split(/\n{2,}/).filter((s) => s.trim()).length
  const mins = words > 0 ? Math.max(1, Math.round(words / 200)) : 0
  const stats = [
    { label: t('tl.wordWords'), v: words, id: 'wc-words' },
    { label: t('tl.wordChars'), v: chars, id: 'wc-chars' },
    { label: t('tl.wordSentences'), v: sentences, id: 'wc-sentences' },
    { label: t('tl.wordParas'), v: paras, id: 'wc-paras' },
  ]
  return (
    <div className="space-y-4">
      <Textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder={t('tl.wordPh')} data-testid="wc-input" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.id} className="carsai-surface p-3 text-center">
            <p className="stat-num text-2xl" data-testid={s.id}>{s.v}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      {words > 0 && <p className="text-sm text-muted-foreground text-center">{t('tl.wordRead').replace('{min}', String(mins))}</p>}
    </div>
  )
}

// ─── v2.111: Conversor de unidades ──────────────────────────────
const UNIT_CATS: Record<string, { labelKey: string; units: Record<string, number> }> = {
  len: { labelKey: 'tl.unitsLen', units: { km: 1000, m: 1, cm: 0.01, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254 } },
  weight: { labelKey: 'tl.unitsWeight', units: { t: 1000, kg: 1, g: 0.001, lb: 0.45359237, oz: 0.0283495231 } },
  vol: { labelKey: 'tl.unitsVol', units: { l: 1, ml: 0.001, m3: 1000, gal: 3.785411784, cup: 0.24 } },
}
function convertTemp(v: number, from: string, to: string): number {
  const c = from === 'C' ? v : from === 'F' ? (v - 32) / 1.8 : v - 273.15
  return to === 'C' ? c : to === 'F' ? c * 1.8 + 32 : c + 273.15
}
function UnitsTool() {
  const { t } = useI18n()
  const [cat, setCat] = useState('len')
  const [val, setVal] = useState('1')
  const [from, setFrom] = useState('km')
  const [to, setTo] = useState('mi')
  const isTemp = cat === 'temp'
  const units = isTemp ? { C: 1, F: 1, K: 1 } : UNIT_CATS[cat].units
  const keys = Object.keys(units)
  const num = Number(val.replace(',', '.')) || 0
  const out = isTemp ? convertTemp(num, from, to) : (num * (units[from] ?? 1)) / (units[to] ?? 1)
  const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 4 })
  const pickCat = (c: string) => {
    setCat(c)
    const k = Object.keys(c === 'temp' ? { C: 1, F: 1, K: 1 } : UNIT_CATS[c].units)
    setFrom(k[0]); setTo(k[1] || k[0])
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {[...Object.keys(UNIT_CATS), 'temp'].map((c) => (
          <button key={c} onClick={() => pickCat(c)}
            className={'px-3 py-1.5 rounded-full text-sm border transition-colors ' + (cat === c ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-secondary')}
            data-testid={`units-cat-${c}`}>
            {t(UNIT_CATS[c]?.labelKey || 'tl.unitsTemp')}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-3 items-end">
        <div>
          <Label>{t('tl.unitsValue')}</Label>
          <Input type="number" className="mt-1.5" value={val} onChange={(e) => setVal(e.target.value)} data-testid="units-value" />
        </div>
        <div>
          <Label>{t('tl.unitsFrom')}</Label>
          <Select value={from} onValueChange={setFrom}>
            <SelectTrigger className="mt-1.5 w-full" data-testid="units-from"><SelectValue /></SelectTrigger>
            <SelectContent>{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t('tl.unitsTo')}</Label>
          <Select value={to} onValueChange={setTo}>
            <SelectTrigger className="mt-1.5 w-full" data-testid="units-to"><SelectValue /></SelectTrigger>
            <SelectContent>{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-center text-xl sm:text-2xl stat-num text-primary break-words" data-testid="units-result">
        {fmt(num)} {from} = {fmt(out)} {to}
      </p>
    </div>
  )
}

// ─── Catálogo de ferramentas ─────────────────────────────────────
type ToolId = 'pomodoro' | 'flashcards' | 'notes' | 'verify' | 'currency' | 'grades' | 'checklist'
  | 'password' | 'wordcount' | 'units'

const CATALOG: { id: ToolId; icon: React.ComponentType<{ className?: string }>; nameKey: string; descKey: string; accent: string }[] = [
  // v3.2: tintas da casa (vermelhão · dourado · verde-floresta) em vez de arco-íris
  { id: 'pomodoro', icon: Timer, nameKey: 'tl.pomodoro', descKey: 'tl.pomodoroDesc', accent: 'text-[color:var(--primary)] bg-[color:var(--primary)]/10' },
  { id: 'flashcards', icon: Layers, nameKey: 'tl.flash', descKey: 'tl.flashDesc', accent: 'text-[color:var(--gold)] bg-[color:var(--gold)]/12' },
  { id: 'notes', icon: StickyNote, nameKey: 'tl.notes', descKey: 'tl.notesDesc', accent: 'text-[color:var(--forest)] bg-[color:var(--forest)]/12' },
  { id: 'verify', icon: BadgeCheck, nameKey: 'tl.verify', descKey: 'tl.verifyDesc', accent: 'text-[color:var(--primary)] bg-[color:var(--primary)]/10' },
  { id: 'currency', icon: ArrowLeftRight, nameKey: 'tl.currency', descKey: 'tl.currencyDesc', accent: 'text-[color:var(--gold)] bg-[color:var(--gold)]/12' },
  { id: 'grades', icon: GraduationCap, nameKey: 'tl.grades', descKey: 'tl.gradesDesc', accent: 'text-[color:var(--forest)] bg-[color:var(--forest)]/12' },
  { id: 'checklist', icon: ListChecks, nameKey: 'tl.checklist', descKey: 'tl.checklistDesc', accent: 'text-[color:var(--primary)] bg-[color:var(--primary)]/10' },
  // v2.111: +3 ferramentas (regra: «adicione mais ferramentas»)
  { id: 'password', icon: KeyRound, nameKey: 'tl.pw', descKey: 'tl.pwDesc', accent: 'text-[color:var(--gold)] bg-[color:var(--gold)]/12' },
  { id: 'wordcount', icon: Type, nameKey: 'tl.word', descKey: 'tl.wordDesc', accent: 'text-[color:var(--forest)] bg-[color:var(--forest)]/12' },
  { id: 'units', icon: Ruler, nameKey: 'tl.units', descKey: 'tl.unitsDesc', accent: 'text-[color:var(--primary)] bg-[color:var(--primary)]/10' },
]

const TOOL_VIEWS: Record<ToolId, React.ComponentType> = {
  pomodoro: PomodoroTool,
  flashcards: FlashcardsTool,
  notes: NotesTool,
  verify: VerifyTool,
  currency: CurrencyTool,
  grades: GradeTool,
  checklist: ChecklistTool,
  password: PasswordTool,
  wordcount: WordCountTool,
  units: UnitsTool,
}

// ─── Página ──────────────────────────────────────────────────────
export function ToolsPage() {
  const { t } = useI18n()
  const { route, navigate } = useApp()
  const [open, setOpen] = useState<ToolId | null>(route.params.verify ? 'verify' : null)

  // v2.121 (regra: «ao clicar na ferramenta, a página dá scroll até footer ao
  // invés de voltar para cima») — abrir/fechar uma ferramenta é só estado local:
  // sem este efeito o ecrã ficava onde o clique aconteceu (fundo da grelha,
  // junto ao rodapé) e era preciso rolar manualmente para cima
  useEffect(() => { window.scrollTo({ top: 0 }) }, [open])

  if (open) {
    const tool = CATALOG.find((x) => x.id === open)
    const View = TOOL_VIEWS[open]
    return (
      <div className="carsai-page-in max-w-3xl mx-auto px-4 py-10" data-testid="tools-page">
        <Button variant="ghost" size="sm" className="-ml-2 mb-3 rounded-full" onClick={() => setOpen(null)} data-testid="tools-back">
          <ChevronLeft className="w-4 h-4 mr-1" /> {t('tl.allTools')}
        </Button>
        {tool && (
          /* v2.111: ÍCONE EM CIMA do título (regra: «ícone deve ficar em cima do título») */
          <div className="flex flex-col items-center text-center gap-2.5 mb-6">
            <span className={cn('carsai-breathe seal w-14 h-14', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </span>
            <div>
              <h1 className="carsai-h2">{t(tool.nameKey)}</h1>
              <p className="text-sm text-muted-foreground max-w-md">{t(tool.descKey)}</p>
            </div>
          </div>
        )}
        <div className="paper-card"><div className="p-5 sm:p-6"><View /></div></div>
      </div>
    )
  }

  return (
    <div className="carsai-page-in max-w-4xl mx-auto px-4 py-10" data-testid="tools-page">
      {/* cabeçalho editorial — ícone em cima, como pede a casa */}
      <div className="flex flex-col items-center text-center gap-2.5 mb-2">
        <span className="carsai-breathe seal-outline w-12 h-12"><Wrench className="w-5.5 h-5.5" /></span>
        <h2 className="carsai-h2">{t('tl.title')}</h2>
      </div>
      <p className="text-sm text-muted-foreground mt-1 mb-6 text-center">{t('tl.sub')}</p>
      {/* v2.173 (EQ): destaque do LABORATÓRIO — bancada completa de prática */}
      <button onClick={() => navigate('lab')} data-testid="tool-card-lab"
        className="group w-full text-left carsai-surface carsai-card-lift p-5 mb-3 sm:flex sm:items-center sm:gap-5">
        <span className="seal w-12 h-12 mb-3 sm:mb-0 shrink-0">
          <FlaskConical className="w-6 h-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold group-hover:text-primary transition-colors">{t('lab.title')} <span className="ml-1 text-[10px] uppercase tracking-widest text-primary font-bold">NOVO</span></p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed line-clamp-2">{t('lab.sub')}</p>
        </div>
        <ArrowRight className="w-5 h-5 text-primary shrink-0 hidden sm:block transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </button>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-testid="tools-catalog">
        {CATALOG.map((tool) => (
          <button key={tool.id} onClick={() => setOpen(tool.id)} data-testid={`tool-card-${tool.id}`}
            className="group text-left carsai-surface carsai-surface-hover carsai-card-lift p-5">
            <span className={cn('w-11 h-11 rounded-full flex items-center justify-center mb-3', tool.accent)}>
              <tool.icon className="w-6 h-6" />
            </span>
            <p className="font-semibold group-hover:text-primary transition-colors min-w-0 break-words">{t(tool.nameKey)}</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t(tool.descKey)}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
