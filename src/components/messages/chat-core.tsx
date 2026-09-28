'use client'
/**
 * v2.58 — Lote M: chat estilo WhatsApp partilhado pelas TRÊS áreas.
 * Cada área tem a sua própria página (StudentMessages / InstructorMessages /
 * AdminMessages) que renderiza este núcleo com o sabor da área:
 *  - student    → contactos: formadores dos cursos inscritos + amigos (validado no servidor)
 *  - instructor → contactos: alunos dos seus cursos + amigos
 *  - admin      → contactos: todos + separador de MODERAÇÃO (apagar conversas/mensagens)
 * Grupos: reutiliza study_groups/group_members/group_messages (Social) — sem
 * schema novo; criar grupo respeita as regras formador/VIP/admin do Social.
 * Deep-links mantidos: ?c=<conversa> (DM) e ?g=<grupo>.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, LogOut, Plus, Search, Send, Shield, Trash2, UserPlus, Users, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtDate } from '@/lib/client'
import { Loading, UserAvatar, type AvatarFrame } from '@/components/lms/shared'
import { MentionText } from '@/components/views/social'
import type { Profile } from '@/lib/types'

type Conv = Record<string, unknown> & { other_name?: string; other_id?: string; other_avatar?: string; other_role?: string; other_frame?: AvatarFrame | null; last_message?: string; last_at?: string; unread?: number }
type Msg = Record<string, unknown> & { sender_id?: string; sender_name?: string; sender_avatar?: string; sender_frame?: AvatarFrame | null; body?: string; created_at?: string; read_at?: string }
type Hit = { id?: string; conversation_id?: string; body?: string; created_at?: string; sender_id?: string; sender_name?: string; other_id?: string; other_name?: string; other_avatar?: string; other_frame?: AvatarFrame | null }
type Grp = Record<string, unknown> & { id?: string; name?: string; description?: string; members_count?: number; owner_name?: string; my_role?: string; last_message?: { body?: string; created_at?: string; user_id?: string } | null }
type GMsg = Record<string, unknown> & { user_id?: string; user_name?: string; avatar_base64?: string; frame?: AvatarFrame | null; body?: string; created_at?: string }
type GDetail = {
  id: string; name: string; description: string; owner_id: string; my_role: string | null
  members: { id: string; group_role: string; full_name: string; avatar_base64: string | null; role: string; frame: AvatarFrame | null }[]
}
type ModConv = Record<string, unknown> & { p1_name?: string; p2_name?: string; p1_role?: string; p2_role?: string; msg_count?: number; last_message?: string; last_at?: string; updated_at?: string }
type Contact = Profile & { frame?: AvatarFrame | null }

const hhmm = (iso?: string) => {
  try { return new Date(String(iso)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } catch { return '' }
}
const dayKey = (iso?: string) => String(iso || '').slice(0, 10)

/** Etiqueta de dia estilo WhatsApp: Hoje / Ontem / data */
function DayChip({ iso }: { iso?: string }) {
  const { t } = useI18n()
  if (!iso) return null
  const d = dayKey(iso)
  const today = dayKey(new Date().toISOString())
  const yest = dayKey(new Date(Date.now() - 86400000).toISOString())
  const label = d === today ? t('msg.today') : d === yest ? t('msg.yesterday') : fmtDate(iso)
  return (
    <div className="flex justify-center py-1">
      <span className="rounded-full bg-secondary px-3 py-0.5 text-[10px] font-medium text-secondary-foreground/80">{label}</span>
    </div>
  )
}

export function MessagesChat({ area, testid }: { area: 'student' | 'instructor' | 'admin'; testid?: string }) {
  const { t } = useI18n()
  const { profile, route } = useApp()
  const isAdmin = profile?.role === 'admin'
  void area
  const [tab, setTab] = useState<'chats' | 'groups' | 'moderation'>('chats')

  // ── Conversas (DM) ──────────────────────────────────────────
  const [convs, setConvs] = useState<Conv[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [text, setText] = useState('')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [newOpen, setNewOpen] = useState(false)
  const dmScrollRef = useRef<HTMLDivElement>(null)
  // v2.59 (N-1): pesquisa + não lidas
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[] | null>(null)

  // ── Grupos (Social) ─────────────────────────────────────────
  const [groups, setGroups] = useState<Grp[] | null>(null)
  const [selG, setSelG] = useState<string | null>(null)
  const [gmsgs, setGmsgs] = useState<GMsg[]>([])
  const [gtext, setGtext] = useState('')
  const [gdetail, setGdetail] = useState<GDetail | null>(null)
  const [membersOpen, setMembersOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [candQ, setCandQ] = useState('')
  const [candidates, setCandidates] = useState<Contact[]>([])
  const [grpOpen, setGrpOpen] = useState(false)
  const [grpForm, setGrpForm] = useState({ name: '', description: '' })
  const gScrollRef = useRef<HTMLDivElement>(null)

  // ── Moderação (só admin) ────────────────────────────────────
  const [modConvs, setModConvs] = useState<ModConv[] | null>(null)
  const [selMod, setSelMod] = useState<string | null>(null)
  const [modMsgs, setModMsgs] = useState<Msg[]>([])
  const modScrollRef = useRef<HTMLDivElement>(null)

  const loadConvs = useCallback(() => {
    if (!profile) return
    api.view<Conv[]>('conversations_full').then((r) => setConvs(r.data || [])).catch(() => setConvs([]))
  }, [profile])
  // v2.59 (N-1): marcar as mensagens RECEBIDAS como lidas (servidor valida participação)
  const markRead = useCallback((convId: string) => {
    api.data({ op: 'update', table: 'messages', payload: { read_at: new Date().toISOString() }, filters: [{ op: 'eq', col: 'conversation_id', val: convId }] }).catch(() => {})
  }, [])
  const zeroUnread = useCallback((convId: string) => {
    setConvs((cs) => (cs || []).map((c) => (String(c.id) === convId ? { ...c, unread: 0 } : c)))
  }, [])
  const openConv = useCallback((id: string) => {
    setSel(id); zeroUnread(id); markRead(id)
  }, [zeroUnread, markRead])
  const loadMsgs = useCallback(() => {
    if (!sel) return
    api.view<Msg[]>('messages_full', { conversation_id: sel }).then((r) => {
      setMsgs(r.data || [])
      // chegou mensagem nova enquanto a conversa está aberta → lida de imediato
      const un = (r.data || []).some((m) => m.sender_id !== profile?.id && !m.read_at)
      if (un) { markRead(sel); zeroUnread(sel) }
    }).catch(() => setMsgs([]))
  }, [sel, profile, markRead, zeroUnread])
  const loadGroups = useCallback(() => {
    if (!profile) return
    api.view<Grp[]>('my_groups').then((r) => setGroups(r.data || [])).catch(() => setGroups([]))
  }, [profile])
  const loadGmsgs = useCallback(() => {
    if (!selG) return
    api.view<GMsg[]>('group_messages', { group_id: selG }).then((r) => setGmsgs(r.data || [])).catch(() => setGmsgs([]))
  }, [selG])
  const loadGdetail = useCallback(() => {
    // sem setState síncrono — ao fechar o grupo, gdetail fica obsoleto mas
    // só é lido dentro da folha de membros (que recarrega ao abrir)
    if (!selG) return
    api.view<GDetail>('group_detail', { group_id: selG }).then((r) => setGdetail(r.data || null)).catch(() => setGdetail(null))
  }, [selG])
  const loadMod = useCallback(() => {
    if (!isAdmin) return
    api.view<ModConv[]>('conversations_admin').then((r) => setModConvs(r.data || [])).catch(() => setModConvs([]))
  }, [isAdmin])
  const loadModMsgs = useCallback(() => {
    if (!selMod) return
    api.view<Msg[]>('messages_full', { conversation_id: selMod }).then((r) => setModMsgs(r.data || [])).catch(() => setModMsgs([]))
  }, [selMod])

  useEffect(() => { loadConvs() }, [loadConvs])
  useEffect(() => { loadGroups() }, [loadGroups])
  useEffect(() => { loadMod() }, [loadMod])
  useEffect(() => { loadMsgs() }, [loadMsgs])
  useEffect(() => { loadGmsgs() }, [loadGmsgs])
  useEffect(() => { loadGdetail() }, [loadGdetail])

  // polling estilo WhatsApp (DM 4 s · grupos 5 s · moderação 6 s)
  useEffect(() => {
    const iv = setInterval(loadMsgs, 4000)
    return () => clearInterval(iv)
  }, [loadMsgs])
  useEffect(() => {
    const iv = setInterval(loadGmsgs, 5000)
    return () => clearInterval(iv)
  }, [loadGmsgs])
  useEffect(() => {
    if (!selMod) return
    const iv = setInterval(loadModMsgs, 6000)
    return () => clearInterval(iv)
  }, [selMod, loadModMsgs])

  // v2.59 (N-1): pesquisa nas conversas/mensagens (servidor, com debounce)
  useEffect(() => {
    const s = q.trim()
    const iv = setTimeout(() => {
      if (s.length < 2) { setHits(null); return }
      api.view<Hit[]>('chat_search', { q: s }).then((r) => setHits(r.data || [])).catch(() => setHits([]))
    }, s.length < 2 ? 0 : 300)
    return () => clearTimeout(iv)
  }, [q])

  // deep-links: ?c=<conversa> (notificações de menção/amizade) e ?g=<grupo>
  const wantC = String(route.params.c || '')
  const wantG = String(route.params.g || '')
  const [lastLink, setLastLink] = useState('')
  const link = wantC ? `c:${wantC}` : wantG ? `g:${wantG}` : ''
  if (link && link !== lastLink && profile) {
    setLastLink(link)
    if (wantC) { setTab('chats'); openConv(wantC) }
    else { setTab('groups'); setSelG(wantG) }
  }

  // auto-scroll dos três painéis
  useEffect(() => {
    if (dmScrollRef.current) dmScrollRef.current.scrollTop = dmScrollRef.current.scrollHeight
  }, [msgs])
  useEffect(() => {
    if (gScrollRef.current) gScrollRef.current.scrollTop = gScrollRef.current.scrollHeight
  }, [gmsgs])
  useEffect(() => {
    if (modScrollRef.current) modScrollRef.current.scrollTop = modScrollRef.current.scrollHeight
  }, [modMsgs])

  // ── acções: DM ──────────────────────────────────────────────
  const openNew = async () => {
    try {
      const r = await api.view<Contact[]>('chat_contacts')
      setContacts(((r.data as unknown as Contact[]) || []).filter((p) => p.id !== profile?.id))
      setNewOpen(true)
    } catch { setNewOpen(true) }
  }
  const startConv = async (otherId: string) => {
    if (!profile) return
    try {
      const res = await api.data<{ id: string }>({
        op: 'insert', table: 'conversations',
        payload: { participant1: profile.id, participant2: otherId, updated_at: new Date().toISOString() },
      })
      setNewOpen(false)
      setTab('chats')
      setSel(res.data?.id || null)
      loadConvs()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const send = async () => {
    if (!text.trim() || !sel || !profile) return
    try {
      await api.data({ op: 'insert', table: 'messages', payload: { conversation_id: sel, sender_id: profile.id, body: text } })
      setText('')
      loadMsgs(); loadConvs()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // ── acções: grupos ──────────────────────────────────────────
  const createGroup = async () => {
    if (!grpForm.name.trim()) return
    try {
      const r = await api.social<{ id: string }>('group.create', { name: grpForm.name, description: grpForm.description })
      toast.success(t('msg.groupCreated'))
      setGrpOpen(false)
      setGrpForm({ name: '', description: '' })
      loadGroups()
      if (r.data?.id) { setTab('groups'); setSelG(r.data.id) }
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      toast.error(m.includes('vip_required') ? t('gr.vipNeeded') : t('c.error'))
    }
  }
  const sendGroup = async () => {
    if (!gtext.trim() || !selG) return
    try {
      await api.social('group.message', { group_id: selG, body: gtext })
      setGtext('')
      loadGmsgs(); loadGroups()
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      toast.error(m.includes('forbidden') ? t('gr.notMember') : t('c.error'))
    }
  }
  const canManageGroup = Boolean(gdetail && (gdetail.my_role === 'owner' || gdetail.my_role === 'admin' || isAdmin))
  const loadCandidates = useCallback(() => {
    if (!selG) return
    api.view<Contact[]>('group_candidates', { group_id: selG, q: candQ }).then((r) => setCandidates(((r.data as unknown as Contact[]) || []).filter((p) => p.id !== profile?.id))).catch(() => setCandidates([]))
  }, [selG, candQ, profile])
  useEffect(() => {
    if (!addOpen) return
    const iv = setTimeout(loadCandidates, 250)
    return () => clearTimeout(iv)
  }, [addOpen, loadCandidates])
  const addMember = async (userId: string) => {
    if (!selG) return
    try {
      await api.social('group.add_member', { group_id: selG, user_id: userId })
      toast.success(t('gr.added'))
      loadCandidates(); loadGdetail(); loadGroups()
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      toast.error(m.includes('not_student') ? t('gr.errNotStudent') : m.includes('friends_only') ? t('gr.errFriendsOnly') : m.includes('already_member') ? t('gr.alreadyMember') : t('c.error'))
    }
  }
  const removeMember = async (userId: string) => {
    if (!selG) return
    try {
      await api.social('group.remove_member', { group_id: selG, user_id: userId })
      toast.success(t('c.deleted'))
      loadGdetail(); loadGroups()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const leaveGroup = async () => {
    if (!selG) return
    try {
      await api.social('group.leave', { group_id: selG })
      toast.success(t('gr.leave'))
      setMembersOpen(false); setSelG(null); setGdetail(null)
      loadGroups()
    } catch (e) {
      const m = e instanceof Error ? e.message : ''
      toast.error(m.includes('owner_cannot_leave') ? t('gr.ownerNoLeave') : t('c.error'))
    }
  }

  // ── acções: moderação (admin) ───────────────────────────────
  const deleteModMsg = async (id: string) => {
    try {
      await api.data({ op: 'delete', table: 'messages', filters: [{ op: 'eq', col: 'id', val: id }] })
      toast.success(t('c.deleted'))
      if (selMod) loadModMsgs()
      loadMod()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const deleteModConv = async (id: string) => {
    try {
      await api.data({ op: 'delete', table: 'conversations', filters: [{ op: 'eq', col: 'id', val: id }] })
      toast.success(t('c.deleted'))
      setSelMod(null); setModMsgs([])
      loadMod()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  if (!profile) return <div className="max-w-5xl mx-auto" data-testid={testid}><p className="text-sm text-muted-foreground py-10 text-center">{t('c.noData')}</p></div>

  const selConvRow = (convs || []).find((x) => String(x.id) === sel)
  const selGrpRow = (groups || []).find((x) => String(x.id) === selG)
  const q0 = q.trim().toLowerCase()
  const convList = !convs ? null : q0.length ? convs.filter((c) => String(c.other_name || '').toLowerCase().includes(q0) || String(c.last_message || '').toLowerCase().includes(q0)) : convs
  // com pesquisa activa na conversa aberta: mostrar apenas as mensagens correspondentes
  const shownMsgs = q0.length >= 2 ? msgs.filter((m) => String(m.body || '').toLowerCase().includes(q0)) : msgs

  return (
    <div className="max-w-5xl mx-auto" data-testid={testid}>
      <div className="flex items-center justify-between mb-3 gap-2">
        <h1 className="text-2xl font-bold">{t('n.messages')}</h1>
        {tab === 'chats' && (
          <Button size="sm" onClick={openNew} data-testid="new-conv"><Plus className="w-4 h-4 mr-1.5" /> {profile.role === 'instructor' ? t('chat.newConvInstructor') : profile.role === 'admin' ? t('chat.newConv') : t('st.chatWithInstructor')}</Button>
        )}
        {tab === 'groups' && (
          <Button size="sm" onClick={() => setGrpOpen(true)} data-testid="new-group"><Plus className="w-4 h-4 mr-1.5" /> {t('msg.newGroup')}</Button>
        )}
        {tab === 'moderation' && <Badge variant="outline" className="gap-1"><Shield className="w-3.5 h-3.5" /> {t('chat.readOnly')}</Badge>}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mb-3">
        <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <TabsTrigger value="chats">{t('msg.tabChats')}</TabsTrigger>
          <TabsTrigger value="groups">{t('msg.tabGroups')}</TabsTrigger>
          {isAdmin && <TabsTrigger value="moderation">{t('msg.tabModeration')}</TabsTrigger>}
        </TabsList>
      </Tabs>

      {/* ─── CONVERSAS (DM) ─── */}
      {tab === 'chats' && (
        <div className="grid md:grid-cols-3 border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r flex flex-col ${sel ? 'max-md:hidden' : ''}`}>
            {/* v2.59 (N-1): pesquisa de conversas e mensagens */}
            <div className="p-2 border-b">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('msg.searchPh')} className="h-8 pl-8 pr-7 text-xs" data-testid="chat-search" />
                {q && <button onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={t('c.clear')}><X className="w-3.5 h-3.5" /></button>}
              </div>
            </div>
            {/* resultados da pesquisa no servidor (mensagens nas minhas conversas) */}
            {hits && hits.length > 0 && (
              <div className="border-b max-h-52 overflow-y-auto">
                <p className="text-[10px] font-semibold text-muted-foreground px-4 pt-2">{t('msg.searchResults')}</p>
                {hits.map((h) => (
                  <button key={String(h.id)} onClick={() => openConv(String(h.conversation_id))} className="w-full text-left px-4 py-2 hover:bg-secondary/60">
                    <div className="flex items-center gap-2">
                      <UserAvatar src={String(h.other_avatar || '') || undefined} name={String(h.other_name || 'U')} rounded="rounded-full" className="w-6 h-6 text-[10px]" frame={h.other_frame || null} />
                      <p className="text-xs font-medium truncate flex-1">{h.other_name}</p>
                      <span className="text-[9px] text-muted-foreground">{hhmm(String(h.created_at || ''))}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate">{String(h.sender_id) === profile.id ? `${t('gr.you')}: ` : ''}{h.body}</p>
                  </button>
                ))}
              </div>
            )}
            {hits && hits.length === 0 && q0.length >= 2 && <p className="text-[11px] text-muted-foreground px-4 py-2 border-b">{t('msg.searchNone')}</p>}
            <div className="flex-1 overflow-y-auto">
            {!convs ? <Loading /> : (convList || []).length === 0 ? (
              <p className="text-xs text-muted-foreground p-4 text-center">{convs.length === 0 ? t('msg.emptyChats') : t('msg.searchNone')}</p>
            ) : (convList || []).map((c) => (
              <button key={String(c.id)} onClick={() => openConv(String(c.id))}
                className={`w-full text-left px-4 py-3 border-b hover:bg-secondary/60 ${sel === c.id ? 'bg-orange-500/10' : ''}`}>
                <div className="flex items-center gap-2.5">
                  <UserAvatar src={String(c.other_avatar || '') || undefined} name={String(c.other_name || 'U')} rounded="rounded-full" className="w-10 h-10 text-sm" frame={c.other_frame || null} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">{c.other_name}</p>
                      <span className="text-[10px] text-muted-foreground shrink-0">{hhmm(String(c.last_at || ''))}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground truncate">{c.last_message || '—'}</p>
                      {Number(c.unread || 0) > 0 && <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center" data-testid="chat-unread">{c.unread}</span>}
                    </div>
                  </div>
                </div>
              </button>
            ))}
            </div>
          </div>
          <div className="md:col-span-2 flex flex-col">
            {sel ? (
              <>
                <div className="border-b px-3 py-2 flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSel(null)} aria-label={t('c.back')}><ArrowLeft className="w-4 h-4" /></Button>
                  <UserAvatar src={String(selConvRow?.other_avatar || '') || undefined} name={String(selConvRow?.other_name || 'U')} rounded="rounded-full" className="w-8 h-8 text-xs" frame={(selConvRow?.other_frame as AvatarFrame) || null} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{selConvRow?.other_name || '—'}</p>
                    {selConvRow?.other_role && <p className="text-[10px] text-muted-foreground">{t(`r.${String(selConvRow.other_role)}`)}</p>}
                  </div>
                  {q0.length >= 2 && <Badge variant="outline" className="ml-auto text-[10px] shrink-0">{shownMsgs.length} {t('msg.filterOn')}</Badge>}
                </div>
                <div ref={dmScrollRef} className="flex-1 overflow-y-auto p-4 space-y-1 bg-muted/20">
                  {shownMsgs.map((m, i) => {
                    const mine = m.sender_id === profile.id
                    const newDay = i === 0 || dayKey(String(shownMsgs[i - 1].created_at)) !== dayKey(String(m.created_at))
                    return (
                      <React.Fragment key={String(m.id)}>
                        {newDay && <DayChip iso={m.created_at} />}
                        <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'bg-orange-600 text-white rounded-br-md' : 'bg-secondary rounded-bl-md'}`}>
                            {!mine && <p className="text-[10px] font-semibold opacity-70 mb-0.5">{String(m.sender_name || '')}</p>}
                            <MentionText body={String(m.body)} className={mine ? '[&_span]:text-amber-200 [&_span]:font-semibold' : ''} />
                            <span className={`block text-right text-[9px] mt-0.5 ${mine ? 'text-white/70' : 'text-muted-foreground'}`}>{hhmm(String(m.created_at))}</span>
                          </div>
                        </div>
                      </React.Fragment>
                    )
                  })}
                </div>
                <div className="border-t p-3 flex gap-2">
                  <Input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder={`${t('c.send')}…`} data-testid="message-input" />
                  <Button size="icon" onClick={send} data-testid="message-send" aria-label={t('c.send')}><Send className="w-4 h-4" /></Button>
                </div>
              </>
            ) : (
              <div className="flex-1 hidden md:flex items-center justify-center text-muted-foreground text-sm">{t('msg.selectChat')}</div>
            )}
          </div>
        </div>
      )}

      {/* ─── GRUPOS ─── */}
      {tab === 'groups' && (
        <div className="grid md:grid-cols-3 border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r overflow-y-auto ${selG ? 'max-md:hidden' : ''}`}>
            {!groups ? <Loading /> : groups.length === 0 ? (
              <p className="text-xs text-muted-foreground p-4 text-center">{t('msg.emptyGroups')}</p>
            ) : groups.map((g) => (
              <button key={String(g.id)} onClick={() => setSelG(String(g.id))}
                className={`w-full text-left px-4 py-3 border-b hover:bg-secondary/60 ${selG === g.id ? 'bg-orange-500/10' : ''}`}>
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-white flex items-center justify-center"><Users className="w-5 h-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium truncate">{g.name}</p>
                      <span className="text-[10px] text-muted-foreground shrink-0">{hhmm(String(g.last_message?.created_at || ''))}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {g.last_message ? `${String(g.last_message.user_id) === profile.id ? `${t('gr.you')}: ` : ''}${String(g.last_message.body)}` : `${g.members_count ?? 0} ${t('gr.membersCount')}`}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="md:col-span-2 flex flex-col">
            {selG ? (
              <>
                <div className="border-b px-3 py-2 flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelG(null)} aria-label={t('c.back')}><ArrowLeft className="w-4 h-4" /></Button>
                  <span className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-white flex items-center justify-center"><Users className="w-4 h-4" /></span>
                  <button className="min-w-0 text-left flex-1" onClick={() => { setMembersOpen(true); loadGdetail() }} data-testid="group-members-open">
                    <p className="text-sm font-medium truncate">{selGrpRow?.name || gdetail?.name || '—'}</p>
                    <p className="text-[10px] text-muted-foreground">{(selGrpRow?.members_count ?? 0)} {t('gr.membersCount')} · {t('msg.viewMembers')}</p>
                  </button>
                </div>
                <div ref={gScrollRef} className="flex-1 overflow-y-auto p-4 space-y-1 bg-muted/20">
                  {gmsgs.map((m, i) => {
                    const mine = m.user_id === profile.id
                    const newDay = i === 0 || dayKey(String(gmsgs[i - 1].created_at)) !== dayKey(String(m.created_at))
                    return (
                      <React.Fragment key={String(m.id)}>
                        {newDay && <DayChip iso={m.created_at} />}
                        <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'bg-orange-600 text-white rounded-br-md' : 'bg-secondary rounded-bl-md'}`}>
                            {!mine && (
                              <p className="text-[10px] font-semibold mb-0.5 text-orange-600 dark:text-orange-400">{String(m.user_name || '')}</p>
                            )}
                            <MentionText body={String(m.body)} className={mine ? '[&_span]:text-amber-200 [&_span]:font-semibold' : ''} />
                            <span className={`block text-right text-[9px] mt-0.5 ${mine ? 'text-white/70' : 'text-muted-foreground'}`}>{hhmm(String(m.created_at))}</span>
                          </div>
                        </div>
                      </React.Fragment>
                    )
                  })}
                </div>
                <div className="border-t p-3 flex gap-2">
                  <Input value={gtext} onChange={(e) => setGtext(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendGroup()} placeholder={`${t('c.send')}…`} data-testid="group-message-input" />
                  <Button size="icon" onClick={sendGroup} aria-label={t('c.send')}><Send className="w-4 h-4" /></Button>
                </div>
              </>
            ) : (
              <div className="flex-1 hidden md:flex items-center justify-center text-muted-foreground text-sm">{t('msg.selectGroup')}</div>
            )}
          </div>
        </div>
      )}

      {/* ─── MODERAÇÃO (admin) ─── */}
      {tab === 'moderation' && isAdmin && (
        <div className="grid md:grid-cols-3 border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r overflow-y-auto ${selMod ? 'max-md:hidden' : ''}`}>
            {!modConvs ? <Loading /> : modConvs.length === 0 ? (
              <p className="text-xs text-muted-foreground p-4 text-center">{t('msg.emptyChats')}</p>
            ) : modConvs.map((c) => (
              <button key={String(c.id)} onClick={() => setSelMod(String(c.id))}
                className={`w-full text-left px-4 py-3 border-b hover:bg-secondary/60 ${selMod === c.id ? 'bg-rose-500/10' : ''}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">{String(c.p1_name)} ↔ {String(c.p2_name)}</p>
                  <Badge variant="outline" className="shrink-0">{String(c.msg_count)}</Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate mt-0.5">{String(c.last_message || '—')}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{fmtDate(String(c.last_at || c.updated_at))}</p>
              </button>
            ))}
          </div>
          <div className="md:col-span-2 flex flex-col">
            {selMod ? (
              <>
                <div className="border-b px-3 py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSelMod(null)} aria-label={t('c.back')}><ArrowLeft className="w-4 h-4" /></Button>
                    <p className="text-sm font-medium truncate">
                      {(() => { const c = (modConvs || []).find((x) => String(x.id) === selMod); return c ? `${String(c.p1_name)} (${t(`r.${String(c.p1_role)}`)}) ↔ ${String(c.p2_name)} (${t(`r.${String(c.p2_role)}`)})` : '' })()}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="text-rose-600 shrink-0" onClick={() => deleteModConv(selMod)} aria-label={t('chat.deleteConv')} data-testid="admin-conv-delete">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div ref={modScrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 bg-muted/20">
                  {modMsgs.map((m) => (
                    <div key={String(m.id)} className="group flex items-start gap-2">
                      <UserAvatar src={(m.sender_avatar as string) || undefined} name={String(m.sender_name || 'U')} className="w-7 h-7 text-xs" frame={(m.sender_frame as AvatarFrame) || null} />
                      <div className="max-w-[70%] rounded-2xl px-3.5 py-2 text-sm bg-secondary">
                        <p className="text-[10px] font-semibold opacity-60 mb-0.5">{String(m.sender_name)} · {fmtDate(String(m.created_at))}</p>
                        <MentionText body={String(m.body)} />
                      </div>
                      <Button variant="ghost" size="icon" className="w-7 h-7 text-rose-600 opacity-0 group-hover:opacity-100" onClick={() => deleteModMsg(String(m.id))} aria-label={t('chat.deleteMsg')}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 hidden md:flex items-center justify-center text-muted-foreground text-sm px-6 text-center">{t('chat.moderationHint')}</div>
            )}
          </div>
        </div>
      )}

      {/* ─── Diálogo: nova conversa ─── */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {profile?.role === 'instructor' ? t('chat.newConvInstructor') : profile?.role === 'admin' ? t('chat.newConv') : t('st.chatWithInstructor')}
            </DialogTitle>
          </DialogHeader>
          {contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {profile?.role === 'instructor' ? t('chat.emptyContactsInstructor') : profile?.role === 'admin' ? t('chat.emptyContactsAdmin') : t('chat.emptyContactsStudent')}
            </p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {contacts.map((i) => (
                <button key={i.id} onClick={() => startConv(i.id)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-secondary text-left">
                  <UserAvatar src={i.avatar_base64 || undefined} name={i.full_name || 'U'} rounded="rounded-full" className="w-9 h-9 text-sm" frame={i.frame || null} />
                  <div><p className="text-sm font-medium">{i.full_name}</p><p className="text-xs text-muted-foreground">{t(`r.${i.role}`)}</p></div>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ─── Diálogo: novo grupo ─── */}
      <Dialog open={grpOpen} onOpenChange={setGrpOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>{t('msg.newGroup')}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium mb-1.5">{t('msg.groupName')} *</p>
              <Input value={grpForm.name} onChange={(e) => setGrpForm({ ...grpForm, name: e.target.value })} maxLength={80} placeholder={t('gr.namePh')} data-testid="group-name" />
            </div>
            <div>
              <p className="text-xs font-medium mb-1.5">{t('msg.groupDesc')}</p>
              <Textarea rows={2} value={grpForm.description} onChange={(e) => setGrpForm({ ...grpForm, description: e.target.value })} maxLength={500} placeholder={t('gr.descPh')} />
            </div>
            <Button className="w-full" onClick={createGroup} data-testid="group-create">{t('c.create')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ─── Folha: membros do grupo ─── */}
      <Dialog open={membersOpen} onOpenChange={(v) => { setMembersOpen(v); if (!v) setAddOpen(false) }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="truncate">{gdetail?.name || selGrpRow?.name}</DialogTitle>
          </DialogHeader>
          {!gdetail ? <Loading /> : (
            <div className="space-y-3">
              {gdetail.description && <p className="text-xs text-muted-foreground">{gdetail.description}</p>}
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-muted-foreground">{t('gr.members')} ({gdetail.members.length})</p>
                {canManageGroup && (
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setAddOpen(!addOpen); setCandQ('') }} data-testid="group-add-toggle">
                    <UserPlus className="w-3.5 h-3.5 mr-1" /> {t('gr.addMembers')}
                  </Button>
                )}
              </div>
              {addOpen && canManageGroup && (
                <div className="space-y-2 border rounded-xl p-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input value={candQ} onChange={(e) => setCandQ(e.target.value)} className="h-8 pl-8 text-xs" placeholder={t('c.search')} />
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {candidates.length === 0 ? <p className="text-xs text-muted-foreground text-center py-2">{t('gr.noCandidates')}</p> : candidates.map((p) => (
                      <button key={p.id} onClick={() => addMember(p.id)} className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-secondary text-left">
                        <UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} rounded="rounded-full" className="w-7 h-7 text-xs" frame={p.frame || null} />
                        <div className="min-w-0 flex-1"><p className="text-xs font-medium truncate">{p.full_name}</p><p className="text-[10px] text-muted-foreground">{t(`r.${p.role}`)}</p></div>
                        <Plus className="w-4 h-4 text-orange-600" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="max-h-56 overflow-y-auto space-y-1">
                {gdetail.members.map((m) => {
                  const isOwner = m.id === gdetail.owner_id
                  return (
                    <div key={m.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-secondary/50">
                      <UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || 'U'} rounded="rounded-full" className="w-8 h-8 text-xs" frame={m.frame || null} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {m.full_name || 'U'}
                          {m.id === profile.id && <span className="text-xs text-muted-foreground"> ({t('gr.you')})</span>}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{isOwner ? t('gr.owner') : t(`r.${m.role}`)}</p>
                      </div>
                      {canManageGroup && !isOwner && m.id !== profile.id && (
                        <Button variant="ghost" size="icon" className="w-7 h-7 text-rose-600" onClick={() => removeMember(m.id)} aria-label={t('gr.remove')}>
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  )
                })}
              </div>
              {gdetail.my_role !== 'owner' && (
                <Button variant="outline" className="w-full text-rose-600 hover:text-rose-700" onClick={leaveGroup} data-testid="group-leave">
                  <LogOut className="w-4 h-4 mr-1.5" /> {t('gr.leave')}
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
