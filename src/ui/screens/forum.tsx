// Carsai Academy — fórum da comunidade
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDateTime } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Field, Input, Textarea, Avatar, cx } from '@/ui/pieces'
import { MessageSquare } from 'lucide-react'

interface Thread {
  id: string
  title: string
  category?: string | null
  replies_count?: number
  views?: number
  user_name?: string
  created_at?: string
  pinned?: boolean
}

export function ForumPage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [rows, setRows] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ title: '', category: 'Geral', body: '' })
  const [busy, setBusy] = useState(false)
  const load = () => {
    api.view<Thread[]>('forum_threads_list').then((r) => setRows((r.data as Thread[]) || [])).catch(() => setRows([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const create = async () => {
    if (!profile) { navigate('auth', { tab: 'login', redirect: 'forum' }); return }
    if (!form.title.trim() || !form.body.trim()) { toast.error(t('c.required')); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'forum_threads', payload: { title: form.title, category: form.category, body: form.body } })
      toast.success(t('fm.created') || 'Tópico criado')
      setCreating(false)
      setForm({ title: '', category: 'Geral', body: '' })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (loading) return <Loading />
  return (
    <div className="wrap band">
      <Fio2 title={t('forum.title') || 'Fórum'} />
      <div className="row-between mb-4">
        <p className="t-body" style={{ maxWidth: 520 }}>{t('fm.sub') || 'Pergunta, responde e partilha descobertas com a comunidade.'}</p>
        <Btn v="coral" onClick={() => setCreating((v) => !v)}>{creating ? (t('c.cancel')) : (t('fm.new') || 'Novo tópico')}</Btn>
      </div>
      {creating && (
        <Panel style={{ marginBottom: 20 }}>
          <Field label={t('fm.title') || 'Título'} className="mb-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label={t('fm.category') || 'Categoria'} className="mb-2">
            <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <Field label={t('ct.message')}><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
          <div className="mt-3"><Btn v="ink" loading={busy} onClick={() => void create()}>{t('pd.publish')}</Btn></div>
        </Panel>
      )}
      <div className="stack" style={{ gap: 0 }}>
        {rows.map((r) => (
          <a key={r.id} href={urlFor(`forum/${r.id}`)} onClick={(e) => { e.preventDefault(); navigate(`forum/${r.id}`) }} className="list-row" style={{ cursor: 'pointer', alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="row" style={{ gap: 8 }}>
                {r.pinned && <Chip tone="coral">📌</Chip>}
                <span className="list-title">{r.title}</span>
              </div>
              <div className="t-tiny mt-1">{r.user_name || '—'} · {fmtDateTime(r.created_at)}</div>
            </div>
            <Chip>{r.category || 'Geral'}</Chip>
            <span className="t-small nowrap row" style={{ gap: 4 }}><MessageSquare size={13} />{r.replies_count ?? 0}</span>
          </a>
        ))}
      </div>
      {rows.length === 0 && <Empty title={t('fm.empty') || 'Sem tópicos por agora'} body={t('fm.emptyHint') || 'Abre o primeiro tópico — a comunidade responde.'} />}
    </div>
  )
}

function Fio2({ title }: { title: string }) {
  return <div className="fio"><span style={{ width: 34, height: 3, background: 'var(--coral)' }} /><h2 className="fio-title">{title}</h2></div>
}

export function ForumThreadPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [thread, setThread] = useState<(Thread & { body?: string }) | null>(null)
  const [replies, setReplies] = useState<Array<{ id: string; body: string; user_name?: string; created_at?: string }>>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    api.view<typeof thread>('forum_thread_detail', { thread_id: id }).then((r) => setThread(r.data as typeof thread)).catch(() => setThread(null))
    api.data<typeof replies>({ op: 'select', table: 'forum_replies', filters: [{ op: 'eq', col: 'thread_id', val: id }], order: { col: 'created_at', ascending: true }, limit: 200 })
      .then((r) => setReplies((r.data as unknown as typeof replies) || [])).catch(() => setReplies([]))
  }, [id])
  const send = async () => {
    const body = draft.trim()
    if (!body) return
    if (!profile) { navigate('auth', { tab: 'login', redirect: `forum/${id}` }); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'forum_replies', payload: { thread_id: id, body } })
      setDraft('')
      const r = await api.data<typeof replies>({ op: 'select', table: 'forum_replies', filters: [{ op: 'eq', col: 'thread_id', val: id }], order: { col: 'created_at', ascending: true }, limit: 200 })
      setReplies((r.data as unknown as typeof replies) || [])
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (!thread) return <Loading />
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Btn v="ghost" sm onClick={() => navigate('forum')}>← {t('forum.title')}</Btn>
      <h1 className="t-h1 mt-3">{thread.title}</h1>
      <p className="t-small mt-2">{thread.user_name} · {fmtDateTime(thread.created_at)} · <Chip>{thread.category || 'Geral'}</Chip></p>
      <div className="t-body mt-4" style={{ whiteSpace: 'pre-wrap' }}>{thread.body}</div>
      <hr style={{ margin: '40px 0 24px' }} />
      <h2 className="t-h3">{t('fm.replies') || 'Respostas'} ({replies.length})</h2>
      <div className="stack mt-3" style={{ gap: 12 }}>
        {replies.map((r) => (
          <div key={r.id} className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <Avatar name={r.user_name || '?'} tone="lav" />
            <div>
              <b className="t-tiny">{r.user_name}</b>
              <p className="t-body" style={{ fontSize: '0.92rem' }}>{r.body}</p>
              <span className="t-tiny">{fmtDateTime(r.created_at)}</span>
            </div>
          </div>
        ))}
        {replies.length === 0 && <p className="t-small">—</p>}
      </div>
      <div className="mt-4">
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('fm.replyPh') || 'Responde ao tópico…'} />
        <div className="mt-2"><Btn v="ink" loading={busy} onClick={() => void send()}>{t('fm.reply') || 'Responder'}</Btn></div>
      </div>
    </div>
  )
}

void cx
void Panel
