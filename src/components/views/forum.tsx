'use client'
// Carsai LMS — v2.91: Fórum da comunidade (público)
// Lista de tópicos por categoria + detalhe com respostas. Leitura livre
// (convidados incluídos); publicar/responder exige sessão; moderar é do
// admin (fixar, bloquear, ocultar, apagar) e o autor pode apagar o próprio
// conteúdo. Denúncia («Denunciar») oculta o tópico/resposta com
// mod_source='user_report' — o admin reverte na moderação.
// O ReportDialog é REUTILIZADO pelo Q&A das aulas (denúncia de dúvidas).
import React, { useEffect, useMemo, useState } from 'react'
import {
  MessagesSquare, Pin, Lock, EyeOff, Eye, Trash2, Flag, Send, ArrowLeft,
  MessageCircle, Search, Plus, Loader2, Megaphone,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import ExternalAdSlot from '@/components/lms/external-ad-slot' // v2.135: anúncios de rede externa em pontos específicos
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtDate } from '@/lib/client'
import { Empty, Loading, UserAvatar, ProfileLink } from '@/components/lms/shared'
// v3.1: entrada do cabeçalho com Reveal3D (respeita reduced-motion e modo leve)
import { Reveal3D } from '@/components/motion'
import { askConfirm } from '@/components/lms/confirm'
import { RichTextEditor, RichTextView } from '@/components/lms/rich-text'
import { htmlToText, isRichEmpty } from '@/lib/rich-text'
import { cn } from '@/lib/utils'
import { FORUM_CATEGORIES } from '@/lib/types'

// ─── Tipos ───────────────────────────────────────────────────────
export interface ForumThread {
  id: string; category: string; title: string; body: string
  pinned: boolean; locked: boolean; hidden: boolean
  mod_source?: string | null; mod_reason?: string | null
  replies_count: number; last_activity_at?: string; created_at?: string
  author_id: string; author_name: string; author_role: string; author_avatar?: string | null; author_username?: string | null
  is_mine?: boolean
}
export interface ForumReply {
  id: string; body: string; hidden: boolean
  mod_source?: string | null; mod_reason?: string | null
  created_at?: string; author_id: string
  author_name: string; author_role: string; author_avatar?: string | null; author_username?: string | null
  is_mine?: boolean
}

const snippet = (s: string, n = 150) => {
  const flat = String(s || '').replace(/\s+/g, ' ').trim()
  return flat.length > n ? `${flat.slice(0, n)}…` : flat
}

function RoleBadge({ role }: { role: string }) {
  const { t } = useI18n()
  if (role === 'admin') return <Badge variant="outline" className="bg-rose-600/10 text-rose-700 border-rose-600/30 text-[10px] px-1.5 py-0">{t('r.admin')}</Badge>
  if (role === 'instructor') return <Badge variant="outline" className="bg-violet-500/10 text-violet-700 border-violet-500/30 text-[10px] px-1.5 py-0">{t('r.instructor')}</Badge>
  return <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{t('r.student')}</Badge>
}

// ─── Diálogo de denúncia (fórum + Q&A das aulas) ─────────────────
const REPORT_REASONS = ['spam', 'offensive', 'other'] as const

function ReportForm({ onDone, onClose }: { onDone: (reason: string) => Promise<void> | void; onClose: () => void }) {
  const { t } = useI18n()
  // estado inicial FRESH a cada abertura (o formulário só monta com o diálogo aberto
  // — sem effect de reset, que o eslint react-hooks proíbe)
  const [reason, setReason] = useState<string>('spam')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const send = async () => {
    setBusy(true)
    try {
      const label = reason === 'other' && note.trim() ? note.trim().slice(0, 200) : t(`forum.report.${reason}`)
      await onDone(label)
      toast.success(t('forum.reportSent'))
      onClose()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Erro')
    } finally { setBusy(false) }
  }
  return (
    <>
      <div className="space-y-2" role="radiogroup" aria-label={t('forum.reportTitle')}>
        {REPORT_REASONS.map((r) => (
          <label key={r} className={cn('flex items-center gap-2 rounded-xl border px-3 py-2 text-sm cursor-pointer transition-colors', reason === r ? 'border-[color:var(--primary)]/50 bg-[color:var(--primary)]/5' : 'border-border')}>
            <input type="radio" name="report-reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[color:var(--primary)]" data-testid={`report-reason-${r}`} />
            {t(`forum.report.${r}`)}
          </label>
        ))}
      </div>
      {reason === 'other' && (
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('forum.reportOtherPh')} className="min-h-[64px] text-sm" maxLength={200} data-testid="report-note" />
      )}
      <Button className="w-full rounded-full" onClick={() => void send()} disabled={busy || (reason === 'other' && !note.trim())} data-testid="report-send">
        {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Flag className="w-4 h-4 mr-1.5" />} {t('forum.reportSend')}
      </Button>
    </>
  )
}

export function ReportDialog({ open, onOpenChange, onSend }: {
  open: boolean
  onOpenChange: (v: boolean) => void
  onSend: (reason: string) => Promise<void> | void
}) {
  const { t } = useI18n()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm rounded-2xl" data-testid="report-dialog">
        <DialogHeader><DialogTitle className="flex items-center gap-2 text-base"><Flag className="w-4 h-4 text-destructive" /> {t('forum.reportTitle')}</DialogTitle></DialogHeader>
        {open && <ReportForm onDone={onSend} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

// ─── Página: lista de tópicos (/forum) ───────────────────────────
export function ForumPage() {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const isAdmin = profile?.role === 'admin'
  const [rows, setRows] = useState<ForumThread[] | null>(null)
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [showHidden, setShowHidden] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [ntTitle, setNtTitle] = useState('')
  const [ntCat, setNtCat] = useState('general')
  const [ntBody, setNtBody] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    api.view<ForumThread[]>('forum_threads_list', {
      ...(cat ? { category: cat } : {}),
      ...(q.trim() ? { q: q.trim() } : {}),
      ...(showHidden && isAdmin ? { status: 'hidden' } : {}),
    }).then((r) => setRows(r.data || [])).catch(() => setRows([]))
  }
  useEffect(() => { load() }, [cat, showHidden])
  useEffect(() => {
    const id = setTimeout(() => { if (q !== '') load() }, 350)
    return () => clearTimeout(id)
  }, [q])

  const create = async () => {
    if (ntTitle.trim().length < 3 || isRichEmpty(ntBody)) return
    if (ntBody.length > 20000) { toast.error(t('forum.bodyTooLong')); return }
    setBusy(true)
    try {
      const res = await api.data<{ id?: string }>({ op: 'insert', table: 'forum_threads', payload: { title: ntTitle.trim(), category: ntCat, body: ntBody.trim() } })
      setNewOpen(false); setNtTitle(''); setNtBody(''); setNtCat('general')
      toast.success(t('forum.createdToast'))
      if (res?.data?.id) navigate(`forum/${res.data.id}`)
      else load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') } finally { setBusy(false) }
  }

  const mod = async (th: ForumThread, patch: Partial<ForumThread>) => {
    try {
      await api.data({ op: 'update', table: 'forum_threads', filters: [{ op: 'eq', col: 'id', val: th.id }], payload: patch as Record<string, unknown> })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') }
  }
  const removeThread = async (th: ForumThread) => {
    if (!(await askConfirm({ message: t('forum.delConfirm') }))) return
    try {
      await api.data({ op: 'delete', table: 'forum_threads', filters: [{ op: 'eq', col: 'id', val: th.id }] })
      toast.success(t('forum.deletedToast'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') }
  }
  // Ações de gestão do tópico — coluna direita no desktop, linha inferior no
  // móvel (evita espremer o título em ecrãs estreitos). mob=true → testid -m
  const threadActions = (th: ForumThread, mob = false) => (
    <>
      {isAdmin && (
        <>
          <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.pin')} onClick={() => void mod(th, { pinned: !th.pinned })} data-testid={`forum-pin-${th.id}${mob ? '-m' : ''}`}>
            <Pin className={cn('w-3.5 h-3.5', th.pinned && 'text-amber-600')} />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.lock')} onClick={() => void mod(th, { locked: !th.locked })} data-testid={`forum-lock-${th.id}${mob ? '-m' : ''}`}>
            <Lock className={cn('w-3.5 h-3.5', th.locked && 'text-foreground')} />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" title={th.hidden ? t('forum.unhide') : t('forum.hide')} onClick={() => void mod(th, { hidden: !th.hidden })} data-testid={`forum-hide-${th.id}${mob ? '-m' : ''}`}>
            {th.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-rose-600" />}
          </Button>
        </>
      )}
      {(isAdmin || th.is_mine) && (
        <Button size="icon" variant="ghost" className="h-8 w-8" title={t('c.delete')} onClick={() => void removeThread(th)} data-testid={`forum-del-${th.id}${mob ? '-m' : ''}`}>
          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
        </Button>
      )}
    </>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-5 px-3 py-2 sm:px-6" data-testid="forum-page">
      {/* v2.135: rede externa — topo do fórum (nunca a premium/admin) */}
      <ExternalAdSlot placement="forum_top" />
      {/* v3.1: entrada do cabeçalho (busca/filtros ficam ESTÁTICOS — controlo
          funcional não espera por animação, regra do find-animation-opportunities) */}
      <Reveal3D preset="rise">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-2xl">
          <p className="eyebrow">Carsai LMS · Comunidade</p>
          <h1 className="carsai-h2 mt-2 flex items-center gap-3">
            <span className="seal w-10 h-10 shrink-0"><MessagesSquare className="w-5 h-5" /></span>
            {t('forum.title')}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">{t('forum.desc')}</p>
        </div>
        <Button onClick={() => (profile ? setNewOpen(true) : navigate('auth', { tab: 'login', redirect: 'forum' }))} className="w-full sm:w-auto rounded-full" data-testid="forum-new-btn">
          <Plus className="w-4 h-4 mr-1.5" /> {t('forum.new')}
        </Button>
      </div>
      </Reveal3D>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[12rem]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('forum.searchPh')} className="pl-9" data-testid="forum-search" />
        </div>
        {isAdmin && (
          <Button variant={showHidden ? 'default' : 'outline'} size="sm" onClick={() => setShowHidden((v) => !v)} data-testid="forum-hidden-toggle">
            <EyeOff className="w-4 h-4 mr-1.5" /> {t('forum.showHidden')}
          </Button>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:mx-0 sm:px-0" role="tablist" aria-label={t('forum.categories')}>
        <button onClick={() => setCat('')} className={cn('rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0', !cat ? 'bg-primary text-[color:var(--primary-foreground)] border-primary' : 'hover:bg-secondary')} data-testid="forum-cat-all">
          {t('forum.all')}
        </button>
        {FORUM_CATEGORIES.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn('rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0', cat === c ? 'bg-primary text-[color:var(--primary-foreground)] border-primary' : 'hover:bg-secondary')} data-testid={`forum-cat-${c}`}>
            {t(`forum.cat.${c}`)}
          </button>
        ))}
      </div>

      {rows === null && <Loading />}
      {rows !== null && rows.length === 0 && (
        <Empty icon={MessagesSquare} title={showHidden ? t('forum.noHidden') : t('forum.empty')} />
      )}

      <div className="space-y-2.5">
        {rows?.map((th) => (
          <div key={th.id} className={cn('carsai-surface overflow-hidden', th.hidden && 'border-destructive/40 bg-destructive/5')} data-testid="forum-card">
            <div className="p-3 sm:p-4">
              <div className="flex items-start gap-3">
                <ProfileLink userId={th.author_id} username={th.author_username}><UserAvatar src={th.author_avatar} name={th.author_name} className="w-9 h-9 text-xs shrink-0" /></ProfileLink>
                <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`forum/${th.id}`)} data-testid={`forum-card-title-${th.id}`}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {th.pinned && <Pin className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-label={t('forum.pinned')} />}
                    {th.locked && <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-label={t('forum.locked')} />}
                    {th.hidden && <EyeOff className="w-3.5 h-3.5 text-rose-600 shrink-0" aria-label={t('forum.hidden')} />}
                    <span className="font-semibold text-sm truncate">{th.title}</span>
                    <Badge variant="secondary" className="text-[10px] rounded-full shrink-0">{t(`forum.cat.${th.category}`)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{snippet(htmlToText(th.body))}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-muted-foreground">
                    <ProfileLink userId={th.author_id} username={th.author_username} className="font-medium text-foreground/80">{th.author_name}</ProfileLink>
                    <RoleBadge role={th.author_role} />
                    <span>· {fmtDate(th.created_at)}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {th.replies_count}</span>
                  </div>
                  {th.hidden && th.mod_reason && <p className="text-[11px] text-destructive mt-1.5">{th.mod_reason}</p>}
                </button>
                <div className="hidden sm:flex items-center gap-0.5 shrink-0">{threadActions(th)}</div>
              </div>
              {(isAdmin || th.is_mine) && (
                <div className="flex sm:hidden items-center justify-end gap-0.5 mt-2 border-t pt-1.5">{threadActions(th, true)}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-lg max-h-[85dvh] overflow-y-auto rounded-2xl" data-testid="forum-new-dialog">
          <DialogHeader><DialogTitle className="flex items-center gap-2 text-base"><Megaphone className="w-4 h-4 text-primary" /> {t('forum.new')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>{t('forum.titlePh')}</Label>
              <Input value={ntTitle} onChange={(e) => setNtTitle(e.target.value)} maxLength={200} className="mt-1.5" data-testid="forum-new-title" />
            </div>
            <div>
              <Label>{t('forum.categories')}</Label>
              <Select value={ntCat} onValueChange={setNtCat}>
                <SelectTrigger className="mt-1.5" data-testid="forum-new-cat"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FORUM_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{t(`forum.cat.${c}`)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t('forum.bodyPh')}</Label>
              <div className="mt-1.5">
                <RichTextEditor value={ntBody} onChange={setNtBody} placeholder={t('forum.bodyPh')} testid="forum-new-body" />
              </div>
            </div>
            <Button className="w-full rounded-full" onClick={() => void create()} disabled={busy || ntTitle.trim().length < 3 || isRichEmpty(ntBody)} data-testid="forum-new-send">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Send className="w-4 h-4 mr-1.5" />} {t('forum.newSend')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Página: detalhe do tópico (/forum/<id>) ─────────────────────
export function ForumThreadPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const isAdmin = profile?.role === 'admin'
  const [data, setData] = useState<{ thread: ForumThread; replies: ForumReply[] } | null>(null)
  const [missing, setMissing] = useState(false)
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [replyBusy, setReplyBusy] = useState(false)
  const [reportTarget, setReportTarget] = useState<'thread' | ForumReply | null>(null)

  const load = () => {
    api.view<{ thread: ForumThread; replies: ForumReply[] }>('forum_thread_detail', { id })
      .then((r) => { if (r.data) setData(r.data); else setMissing(true) })
      .catch(() => setMissing(true))
  }
  useEffect(() => { load() }, [id])

  const reply = async () => {
    if (!body.trim() || !data) return
    setReplyBusy(true)
    try {
      await api.data({ op: 'insert', table: 'forum_replies', payload: { thread_id: data.thread.id, body: body.trim() } })
      setBody('')
      toast.success(t('forum.replySent'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') } finally { setReplyBusy(false) }
  }

  const mod = async (patch: Partial<ForumThread>) => {
    if (!data) return
    setBusy(true)
    try {
      await api.data({ op: 'update', table: 'forum_threads', filters: [{ op: 'eq', col: 'id', val: data.thread.id }], payload: patch as Record<string, unknown> })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') } finally { setBusy(false) }
  }
  const removeThread = async () => {
    if (!data) return
    if (!(await askConfirm({ message: t('forum.delConfirm') }))) return
    try {
      await api.data({ op: 'delete', table: 'forum_threads', filters: [{ op: 'eq', col: 'id', val: data.thread.id }] })
      toast.success(t('forum.deletedToast'))
      navigate('forum')
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') }
  }
  const removeReply = async (r: ForumReply) => {
    if (!(await askConfirm({ message: t('forum.delConfirm') }))) return
    try {
      await api.data({ op: 'delete', table: 'forum_replies', filters: [{ op: 'eq', col: 'id', val: r.id }] })
      toast.success(t('forum.deletedToast'))
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') }
  }
  const modReply = async (r: ForumReply, patch: Record<string, unknown>) => {
    try {
      await api.data({ op: 'update', table: 'forum_replies', filters: [{ op: 'eq', col: 'id', val: r.id }], payload: patch })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Erro') }
  }
  const sendReport = async (reason: string) => {
    if (!reportTarget || !data) return
    const isThread = reportTarget === 'thread'
    await api.data({
      op: 'forum_report', table: 'forum_threads',
      payload: { id: isThread ? data.thread.id : (reportTarget as ForumReply).id, reason },
    })
    load()
  }
  // Ações por resposta — coluna direita no desktop, linha inferior no móvel
  const replyActions = (r: ForumReply) => (
    <>
      {!r.is_mine && profile && (
        <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.report')} onClick={() => setReportTarget(r)}><Flag className="w-3.5 h-3.5 text-rose-600" /></Button>
      )}
      {isAdmin && (
        <Button size="icon" variant="ghost" className="h-8 w-8" title={r.hidden ? t('forum.unhide') : t('forum.hide')} onClick={() => void modReply(r, { hidden: !r.hidden })}>
          {r.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-rose-600" />}
        </Button>
      )}
      {(isAdmin || r.is_mine) && (
        <Button size="icon" variant="ghost" className="h-8 w-8" title={t('c.delete')} onClick={() => void removeReply(r)}><Trash2 className="w-3.5 h-3.5 text-rose-600" /></Button>
      )}
    </>
  )

  if (missing) return (
    <div className="max-w-3xl mx-auto px-3 py-16 sm:px-6" data-testid="forum-missing">
      <Empty icon={MessagesSquare} title={t('forum.notFound')} />
      <div className="text-center mt-4"><Button variant="outline" className="rounded-full" onClick={() => navigate('forum')}><ArrowLeft className="w-4 h-4 mr-1.5" /> {t('forum.back')}</Button></div>
    </div>
  )
  if (!data) return <Loading />
  const th = data.thread
  const locked = th.locked && !isAdmin

  return (
    <div className="max-w-3xl mx-auto space-y-4 px-3 py-2 sm:px-6" data-testid="forum-thread-page">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate('forum')} data-testid="forum-back" className="-ml-2"><ArrowLeft className="w-4 h-4 sm:mr-1.5" /> <span className="hidden sm:inline">{t('forum.back')}</span></Button>
        <div className="flex items-center gap-0.5">
          <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.report')} onClick={() => setReportTarget('thread')} data-testid="forum-report-btn"><Flag className="w-4 h-4 text-rose-600" /></Button>
          {isAdmin && (
            <>
              <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.pin')} disabled={busy} onClick={() => void mod({ pinned: !th.pinned })}><Pin className={cn('w-4 h-4', th.pinned && 'text-amber-600')} /></Button>
              <Button size="icon" variant="ghost" className="h-8 w-8" title={t('forum.lock')} disabled={busy} onClick={() => void mod({ locked: !th.locked })}><Lock className={cn('w-4 h-4', th.locked && 'text-foreground')} /></Button>
              <Button size="icon" variant="ghost" className="h-8 w-8" title={th.hidden ? t('forum.unhide') : t('forum.hide')} disabled={busy} onClick={() => void mod({ hidden: !th.hidden })} data-testid="forum-thread-hide">{th.hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-rose-600" />}</Button>
            </>
          )}
          {(isAdmin || th.is_mine) && (
            <Button size="icon" variant="ghost" className="h-8 w-8" title={t('c.delete')} onClick={() => void removeThread()}><Trash2 className="w-4 h-4 text-rose-600" /></Button>
          )}
        </div>
      </div>

      <div className="paper-card overflow-hidden" data-testid="forum-thread-header">
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="secondary" className="text-[10px] rounded-full">{t(`forum.cat.${th.category}`)}</Badge>
            {th.pinned && <Badge variant="outline" className="bg-[color:var(--gold)]/10 text-[color:var(--gold)] border-[color:var(--gold)]/30 text-[10px] rounded-full"><Pin className="w-3 h-3 mr-1" />{t('forum.pinned')}</Badge>}
            {th.locked && <Badge variant="outline" className="text-[10px] rounded-full"><Lock className="w-3 h-3 mr-1" />{t('forum.locked')}</Badge>}
            {th.hidden && <Badge variant="outline" className="bg-destructive/15 text-destructive border-destructive/30 text-[10px] rounded-full"><EyeOff className="w-3 h-3 mr-1" />{t('forum.hidden')}</Badge>}
          </div>
          <h1 className="text-lg sm:text-xl font-bold break-words">{th.title}</h1>
          <RichTextView html={th.body} className="text-sm text-foreground/90" />
          {th.hidden && th.mod_reason && <p className="text-[11px] text-destructive">{th.mod_reason}</p>}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t text-xs text-muted-foreground">
            <ProfileLink userId={th.author_id} username={th.author_username}><UserAvatar src={th.author_avatar} name={th.author_name} className="w-6 h-6 text-[10px]" /></ProfileLink>
            <ProfileLink userId={th.author_id} username={th.author_username} className="font-medium text-foreground/80">{th.author_name}</ProfileLink>
            <RoleBadge role={th.author_role} />
            <span>· {fmtDate(th.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <h2 className="eyebrow"><MessageCircle className="w-3.5 h-3.5" /> {t('forum.replies')} ({data.replies.length})</h2>
        {data.replies.length === 0 && <Empty icon={MessageCircle} title={t('forum.noReplies')} />}
        {data.replies.map((r) => (
          <div key={r.id} className={cn('carsai-surface', r.hidden && 'border-destructive/40 bg-destructive/5')} data-testid="forum-reply">
            <div className="p-3 sm:p-4">
              <div className="flex items-start gap-2.5">
                <ProfileLink userId={r.author_id} username={r.author_username}><UserAvatar src={r.author_avatar} name={r.author_name} className="w-7 h-7 text-xs shrink-0" /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground flex flex-wrap items-center gap-1.5">
                    <ProfileLink userId={r.author_id} username={r.author_username} className="font-medium text-foreground/80">{r.author_name}</ProfileLink>
                    <RoleBadge role={r.author_role} />
                    <span>· {fmtDate(r.created_at)}</span>
                    {r.hidden && <Badge variant="outline" className="bg-destructive/15 text-destructive border-destructive/30 text-[10px] px-1.5 py-0 rounded-full"><EyeOff className="w-3 h-3 mr-1" />{t('forum.hidden')}</Badge>}
                  </p>
                  <p className="text-sm mt-1 whitespace-pre-wrap break-words">{r.body}</p>
                  {r.hidden && r.mod_reason && <p className="text-[11px] text-destructive mt-1">{r.mod_reason}</p>}
                </div>
                <div className="hidden sm:flex items-center gap-0.5 shrink-0">
                  {replyActions(r)}
                </div>
              </div>
              {((profile && !r.is_mine) || isAdmin || r.is_mine) && (
                <div className="flex sm:hidden items-center justify-end gap-0.5 mt-1.5 border-t pt-1.5">{replyActions(r)}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="paper-card" data-testid="forum-reply-box">
        <div className="p-4">
          {locked ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2"><Lock className="w-4 h-4" /> {t('forum.lockedNotice')}</p>
          ) : profile ? (
            <div className="space-y-2">
              <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={t('forum.replyPh')} className="min-h-[80px] text-sm" maxLength={4000} data-testid="forum-reply-input" />
              <div className="flex justify-end">
                <Button size="sm" className="w-full sm:w-auto rounded-full" onClick={() => void reply()} disabled={replyBusy || !body.trim()} data-testid="forum-reply-send">
                  {replyBusy ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Send className="w-3.5 h-3.5 mr-1.5" />} {t('forum.reply')}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('forum.needSession')}{' '}
              <button className="carsai-underline text-primary font-medium" onClick={() => navigate('auth', { tab: 'login', redirect: `forum/${id}` })}>{t('c.login')}</button>
            </p>
          )}
        </div>
      </div>

      <ReportDialog open={reportTarget !== null} onOpenChange={(v) => { if (!v) setReportTarget(null) }} onSend={sendReport} />
    </div>
  )
}
