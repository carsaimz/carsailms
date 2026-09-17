// Carsai LMS — Ferramentas de estudo (público): Pomodoro, Flashcards, Notas e Verificação de Certificados
// Notas e flashcards ficam no dispositivo (localStorage); a verificação lê o banco real.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import {
  Timer, Layers, StickyNote, BadgeCheck, Play, Pause, RotateCcw, Plus, Trash2,
  Shuffle, FlipHorizontal2, ChevronLeft, ChevronRight, Search, CheckCircle2, XCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { SectionTitle, Empty } from '@/components/lms/shared'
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
        <div className={cn('inline-flex flex-col items-center gap-2 rounded-3xl px-10 py-8 border-2 transition-colors',
          phase === 'work' ? 'border-primary/30 bg-primary/5' : 'border-emerald-500/30 bg-emerald-500/5')}>
          <span className={cn('text-xs font-bold uppercase tracking-widest', phase === 'work' ? 'text-primary' : 'text-emerald-600')}>
            {phase === 'work' ? t('tl.focus') : t('tl.break')}
          </span>
          <span className="text-6xl font-bold tabular-nums" data-testid="pomodoro-time">{mm}:{ss}</span>
          <span className="text-xs text-muted-foreground">{t('tl.cycles')}: <b data-testid="pomodoro-cycles">{cycles}</b></span>
        </div>
      </div>
      <div className="flex justify-center gap-2">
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
      setCards(saved)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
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
            className="w-full min-h-40 rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-card to-secondary/40 p-6 text-center transition-all hover:border-primary/40">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">{flipped ? t('tl.back') : t('tl.front')}</p>
            <p className="text-lg font-medium" data-testid="flash-text">{flipped ? current.back : current.front}</p>
            <p className="text-[11px] text-muted-foreground mt-4 flex items-center justify-center gap-1"><FlipHorizontal2 className="w-3 h-3" /> {t('tl.tapFlip')}</p>
          </button>
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" disabled={idx === 0} onClick={() => { setIdx(Math.max(0, idx - 1)); setFlipped(false) }}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-xs text-muted-foreground">{Math.min(idx + 1, order.length)} / {order.length}</span>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" onClick={shuffle}><Shuffle className="w-4 h-4" /></Button>
              <Button variant="outline" size="sm" disabled={idx >= order.length - 1} onClick={() => { setIdx(Math.min(order.length - 1, idx + 1)); setFlipped(false) }}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-1.5">
            {cards.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-1.5 text-sm">
                <span className="truncate max-w-[80%]">{c.front}</span>
                <button onClick={() => remove(c.id)} className="text-rose-600 hover:text-rose-700" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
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
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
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
            <Card key={n.id} className="py-0">
              <CardContent className="p-3.5">
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{n.body}</p>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-[11px] text-muted-foreground">{fmtDate(n.updated)}</span>
                  <button onClick={() => remove(n.id)} className="text-rose-600 hover:text-rose-700" aria-label={t('c.delete')}><Trash2 className="w-4 h-4" /></button>
                </div>
              </CardContent>
            </Card>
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      {error && <p className="text-sm text-rose-600 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p>}
      {result && (
        <Card className={cn('py-0 border-2', result.found ? 'border-emerald-500/40' : 'border-rose-500/40')} data-testid="verify-result">
          <CardContent className="p-5">
            {result.found ? (
              <div className="space-y-2.5">
                <p className="flex items-center gap-2 font-semibold text-emerald-600"><CheckCircle2 className="w-5 h-5" />{t('tl.validCert')}</p>
                <div className="grid gap-2 text-sm sm:grid-cols-3">
                  <div><span className="block text-[11px] text-muted-foreground">{t('r.student') || t('c.name')}</span><b>{result.student}</b></div>
                  <div><span className="block text-[11px] text-muted-foreground">{t('tl.course')}</span><b>{result.course}</b></div>
                  <div><span className="block text-[11px] text-muted-foreground">{t('tl.issued')}</span><b>{fmtDate(result.issued_at)}</b></div>
                </div>
                <Badge variant="secondary" className="font-mono">{result.serial}</Badge>
              </div>
            ) : (
              <p className="flex items-center gap-2 font-semibold text-rose-600"><XCircle className="w-5 h-5" />{t('tl.invalidCert')}</p>
            )}
          </CardContent>
        </Card>
      )}
      <p className="text-[11px] text-muted-foreground">{t('tl.verifyNote')}</p>
    </div>
  )
}

// ─── Página ──────────────────────────────────────────────────────
export function ToolsPage() {
  const { t } = useI18n()
  const { route } = useApp()
  return (
    <div className="max-w-3xl mx-auto px-4 py-10" data-testid="tools-page">
      <SectionTitle icon={BadgeCheck} title={t('tl.title')} />
      <p className="text-sm text-muted-foreground -mt-4 mb-6">{t('tl.sub')}</p>
      <Tabs defaultValue={route.params.verify ? 'verify' : 'pomodoro'}>
        <TabsList className="grid w-full grid-cols-4 mb-6">
          <TabsTrigger value="pomodoro" className="gap-1.5 text-xs sm:text-sm"><Timer className="w-4 h-4" /><span className="hidden sm:inline">{t('tl.pomodoro')}</span></TabsTrigger>
          <TabsTrigger value="flashcards" className="gap-1.5 text-xs sm:text-sm"><Layers className="w-4 h-4" /><span className="hidden sm:inline">{t('tl.flash')}</span></TabsTrigger>
          <TabsTrigger value="notes" className="gap-1.5 text-xs sm:text-sm"><StickyNote className="w-4 h-4" /><span className="hidden sm:inline">{t('tl.notes')}</span></TabsTrigger>
          <TabsTrigger value="verify" className="gap-1.5 text-xs sm:text-sm"><BadgeCheck className="w-4 h-4" /><span className="hidden sm:inline">{t('tl.verify')}</span></TabsTrigger>
        </TabsList>
        <TabsContent value="pomodoro"><Card className="py-0"><CardContent className="p-5 sm:p-6"><PomodoroTool /></CardContent></Card></TabsContent>
        <TabsContent value="flashcards"><Card className="py-0"><CardContent className="p-5 sm:p-6"><FlashcardsTool /></CardContent></Card></TabsContent>
        <TabsContent value="notes"><Card className="py-0"><CardContent className="p-5 sm:p-6"><NotesTool /></CardContent></Card></TabsContent>
        <TabsContent value="verify"><Card className="py-0"><CardContent className="p-5 sm:p-6"><VerifyTool /></CardContent></Card></TabsContent>
      </Tabs>
    </div>
  )
}
