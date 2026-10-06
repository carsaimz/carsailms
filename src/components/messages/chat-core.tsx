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
import { ArrowLeft, FileText, LogOut, Paperclip, Plus, Search, Send, Shield, Trash2, UserPlus, Users, X } from 'lucide-react'
import { toast } from 'sonner'
// v2.94.0: descarregar anexos também na app nativa (cordova-plugin-file)
import { downloadAttachment } from '@/lib/download-file'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtDate } from '@/lib/client'
import { Loading, UserAvatar, ProfileLink, type AvatarFrame } from '@/components/lms/shared'
import { MentionText } from '@/components/views/social'
import type { Profile } from '@/lib/types'

type Conv = Record<string, unknown> & { other_name?: string; other_id?: string; other_avatar?: string; other_username?: string | null; other_role?: string; other_frame?: AvatarFrame | null; last_message?: string; last_at?: string; unread?: number }
type Msg = Record<string, unknown> & { sender_id?: string; sender_name?: string; sender_avatar?: string; sender_username?: string | null; sender_frame?: AvatarFrame | null; body?: string; created_at?: string; read_at?: string; reply_to?: string | null; attachment_url?: string | null; attachment_name?: string | null; attachment_size?: number | null }
type Hit = { id?: string; conversation_id?: string; body?: string; created_at?: string; sender_id?: string; sender_name?: string; other_id?: string; other_name?: string; other_avatar?: string; other_username?: string | null; other_frame?: AvatarFrame | null }
type Grp = Record<string, unknown> & { id?: string; name?: string; description?: string; members_count?: number; owner_name?: string; my_role?: string; last_message?: { body?: string; created_at?: string; user_id?: string } | null }
type GMsg = Record<string, unknown> & { user_id?: string; user_name?: string; avatar_base64?: string; frame?: AvatarFrame | null; body?: string; created_at?: string; reply_to?: string | null; attachment_url?: string | null; attachment_name?: string | null; attachment_size?: number | null }
type GDetail = {
  id: string; name: string; description: string; owner_id: string; my_role: string | null
  members: { id: string; group_role: string; full_name: string; username?: string | null; avatar_base64: string | null; role: string; frame: AvatarFrame | null }[]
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

// ── v2.60 (Lote O): anexos + citação — utilitários partilhados por DM e grupos ──
type PendingAttach = { url: string; name: string; type: string; size: number; isImage: boolean }
type BubbleRow = Record<string, unknown> & {
  body?: string; created_at?: string; reply_to?: string | null
  attachment_url?: string | null; attachment_name?: string | null; attachment_size?: number | null
  sender_name?: string; user_name?: string
}

const ATTACH_ACCEPT = 'image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv'
const ATTACH_MAX_CHARS = 1_900_000

/** corpo truncado a 90 caracteres para prévias/citações */
const snippet90 = (s: unknown) => {
  const v = String(s || '').replace(/\s+/g, ' ').trim()
  return v.length > 90 ? `${v.slice(0, 89)}…` : v
}

const fmtSize = (bytes: unknown) => {
  const n = Number(bytes || 0)
  if (!Number.isFinite(n) || n <= 0) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

/** Ficheiro → data-URL; imagens são reduzidas via canvas (max edge 1280, JPEG 0.75).
 *  Devolve null se a leitura falhar ou o data-URL passar o tecto (~1,9 M caracteres). */
async function fileToAttach(file: File): Promise<PendingAttach | null> {
  let url = ''
  try {
    url = await new Promise<string>((res, rej) => {
      const fr = new FileReader()
      fr.onload = () => res(String(fr.result || ''))
      fr.onerror = () => rej(new Error('read'))
      fr.readAsDataURL(file)
    })
    if (file.type.startsWith('image/') && !file.type.includes('gif')) {
      const img = await new Promise<HTMLImageElement | null>((res) => {
        const im = new Image()
        im.onload = () => res(im)
        im.onerror = () => res(null)
        im.src = url
      })
      const w = img?.naturalWidth || 0
      const h = img?.naturalHeight || 0
      const scale = w > 0 && h > 0 ? Math.min(1, 1280 / Math.max(w, h)) : 1
      if (img && (scale < 1 || url.length > 600_000)) {
        const cv = document.createElement('canvas')
        cv.width = Math.max(1, Math.round(w * scale))
        cv.height = Math.max(1, Math.round(h * scale))
        const ctx = cv.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0, cv.width, cv.height)
          const out = cv.toDataURL('image/jpeg', 0.75)
          if (out.startsWith('data:image')) url = out
        }
      }
    }
  } catch { return null }
  if (!url.startsWith('data:')) return null
  if (url.length > ATTACH_MAX_CHARS) return null
  const comma = url.indexOf(',')
  const bytes = comma >= 0 ? Math.round((url.length - comma - 1) * 0.75) : file.size
  const isImage = url.startsWith('data:image')
  return { url, name: file.name.slice(0, 200), type: file.type || (isImage ? 'image/jpeg' : 'application/octet-stream'), size: bytes, isImage }
}

/** Balão de mensagem com anexo (miniatura/chip) + citação — usado em DM e grupos */
function MsgBubble({ m, mine, isGroup, byId, whoOf, onReply }: {
  m: BubbleRow
  mine: boolean
  isGroup: boolean
  byId: Map<string, BubbleRow>
  whoOf: (x: BubbleRow) => string
  onReply: (x: BubbleRow) => void
}) {
  const { t } = useI18n()
  const id = String(m.id)
  const attUrl = typeof m.attachment_url === 'string' ? m.attachment_url : ''
  const attName = String(m.attachment_name || '')
  const isImage = attUrl.startsWith('data:image')
  const ref = m.reply_to ? byId.get(String(m.reply_to)) : undefined
  // v2.94.0: o WebView da app ignora o atributo download para data-URLs —
  // grava nativamente (cordova-plugin-file) e avisa; no browser usa a âncora.
  const onDownload = async (e: React.MouseEvent) => {
    e.preventDefault()
    try {
      const how = await downloadAttachment(attName || (isImage ? 'imagem' : 'ficheiro'), attUrl)
      if (how === 'device') toast.success(t('msgs.savedDevice'))
    } catch { toast.error(t('c.error')) }
  }
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div id={`msg-${id}`} className={`group max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${mine ? 'bg-orange-600 text-white rounded-br-md' : 'bg-secondary rounded-bl-md'}`}>
        {!mine && whoOf(m) && (
          <p className={`text-[10px] font-semibold mb-0.5 ${isGroup ? 'text-orange-600 dark:text-orange-400' : 'opacity-70'}`}>{whoOf(m)}</p>
        )}
        {m.reply_to && (
          <button
            onClick={() => {
              const el = document.getElementById(`msg-${String(m.reply_to)}`)
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                el.classList.add('ring-2', 'ring-amber-400')
                window.setTimeout(() => el.classList.remove('ring-2', 'ring-amber-400'), 1200)
              }
            }}
            className={`block w-full text-left mb-1 border-l-2 pl-2 py-0.5 rounded-r-md ${mine ? 'border-amber-300 bg-white/10' : 'border-orange-500 bg-background/60'}`}
            data-testid="msg-quoted-ref"
          >
            <span className="block text-[10px] font-semibold opacity-80 truncate">{ref ? (whoOf(ref) || t('msgs.attachmentPreview', 'Anexo')) : t('msgs.quotedGone', 'Mensagem original apagada')}</span>
            {ref && <span className="block text-[11px] opacity-80 truncate">{snippet90(ref.body) || (ref.attachment_name ? `📎 ${String(ref.attachment_name)}` : t('msgs.attachmentPreview', 'Anexo'))}</span>}
          </button>
        )}
        {attUrl && (isImage ? (
          <a href={attUrl} download={attName || undefined} target="_blank" rel="noreferrer" onClick={onDownload} className="block mb-1">
            <img src={attUrl} alt={attName || t('msgs.imageMessage', 'Imagem')} className="max-h-56 rounded-lg cursor-zoom-in" data-testid="msg-attachment-image" />
          </a>
        ) : (
          <a href={attUrl} download={attName || 'ficheiro'} onClick={onDownload} className={`mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 ${mine ? 'bg-white/10' : 'bg-background/70'}`} data-testid="msg-attachment-file">
            <FileText className="w-4 h-4 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-medium truncate">{attName || t('msgs.fileMessage', 'Ficheiro')}</span>
              <span className="block text-[10px] opacity-70">{fmtSize(m.attachment_size)}</span>
            </span>
            <span className="text-[10px] underline opacity-80 shrink-0">{t('msgs.download', 'Descarregar')}</span>
          </a>
        ))}
        {String(m.body || '') !== '' && <MentionText body={String(m.body)} className={mine ? '[&_span]:text-amber-200 [&_span]:font-semibold' : ''} />}
        <span className={`flex items-center justify-end gap-2 text-[9px] mt-0.5 ${mine ? 'text-white/70' : 'text-muted-foreground'}`}>
          <button onClick={() => onReply(m)} data-testid="msg-reply" aria-label={t('msgs.reply', 'Responder')}
            className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 underline underline-offset-2">
            {t('msgs.reply', 'Responder')}
          </button>
          {hhmm(String(m.created_at))}
        </span>
      </div>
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
  // v2.60 (Lote O): anexo pendente + citação (DM)
  const [dmAttach, setDmAttach] = useState<PendingAttach | null>(null)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const dmFileRef = useRef<HTMLInputElement>(null)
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
  // v2.60 (Lote O): anexo pendente + citação (grupos)
  const [gAttach, setGAttach] = useState<PendingAttach | null>(null)
  const [gReplyTo, setGReplyTo] = useState<string | null>(null)
  const gFileRef = useRef<HTMLInputElement>(null)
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
    setReplyTo(null); setDmAttach(null)
  }, [zeroUnread, markRead])
  // v2.60: abrir grupo limpa citação/anexo pendentes
  const selectGroup = useCallback((id: string) => {
    setSelG(id); setGReplyTo(null); setGAttach(null)
  }, [])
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
    else { setTab('groups'); selectGroup(wantG) }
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
    const bodyText = text.trim()
    if ((!bodyText && !dmAttach) || !sel || !profile) return
    try {
      await api.data({
        op: 'insert', table: 'messages',
        payload: {
          conversation_id: sel, sender_id: profile.id, body: bodyText,
          ...(dmAttach ? { attachment_url: dmAttach.url, attachment_name: dmAttach.name, attachment_type: dmAttach.type, attachment_size: dmAttach.size } : {}),
          ...(replyTo ? { reply_to: replyTo } : {}),
        },
      })
      setText(''); setDmAttach(null); setReplyTo(null)
      loadMsgs(); loadConvs()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  // v2.60: escolher ficheiro → data-URL (imagens reduzidas via canvas); > tecto → erro
  const pickFile = async (file: File | undefined | null, setIt: (a: PendingAttach | null) => void) => {
    if (!file) return
    const a = await fileToAttach(file)
    if (!a) { toast.error(t('msgs.attachTooBig', 'Ficheiro demasiado grande (máx. ~1,5 MB)')); return }
    setIt(a)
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
    const bodyText = gtext.trim()
    if ((!bodyText && !gAttach) || !selG) return
    try {
      await api.social('group.message', {
        group_id: selG, body: bodyText,
        ...(gAttach ? { attachment_url: gAttach.url, attachment_name: gAttach.name, attachment_type: gAttach.type, attachment_size: gAttach.size } : {}),
        ...(gReplyTo ? { reply_to: gReplyTo } : {}),
      })
      setGtext(''); setGAttach(null); setGReplyTo(null)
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
  // v2.60: mapas por id para resolver citações nos balões
  const dmById = new Map<string, BubbleRow>(msgs.map((x) => [String(x.id), x] as [string, BubbleRow]))
  const gById = new Map<string, BubbleRow>(gmsgs.map((x) => [String(x.id), x] as [string, BubbleRow]))
  const q0 = q.trim().toLowerCase()
  const convList = !convs ? null : q0.length ? convs.filter((c) => String(c.other_name || '').toLowerCase().includes(q0) || String(c.last_message || '').toLowerCase().includes(q0)) : convs
  // com pesquisa activa na conversa aberta: mostrar apenas as mensagens correspondentes
  const shownMsgs = q0.length >= 2 ? msgs.filter((m) => String(m.body || '').toLowerCase().includes(q0)) : msgs

  return (
    <div className="max-w-5xl mx-auto" data-testid={testid}>
      <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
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
        <div className="grid md:grid-cols-3 grid-rows-[minmax(0,1fr)] auto-rows-min border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r flex flex-col min-h-0 ${sel ? 'max-md:hidden' : ''}`}>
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
                      <ProfileLink userId={String(h.other_id || '') || undefined} username={h.other_username || null}><UserAvatar src={String(h.other_avatar || '') || undefined} name={String(h.other_name || 'U')} rounded="rounded-full" className="w-6 h-6 text-[10px]" frame={h.other_frame || null} /></ProfileLink>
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
                  <ProfileLink userId={String(c.other_id || '') || undefined} username={c.other_username || null}><UserAvatar src={String(c.other_avatar || '') || undefined} name={String(c.other_name || 'U')} rounded="rounded-full" className="w-10 h-10 text-sm" frame={c.other_frame || null} /></ProfileLink>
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
          <div className="md:col-span-2 flex flex-col min-h-0">
            {sel ? (
              <>
                <div className="border-b px-3 py-2 flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSel(null)} aria-label={t('c.back')}><ArrowLeft className="w-4 h-4" /></Button>
                  <ProfileLink userId={String(selConvRow?.other_id || '') || undefined} username={selConvRow?.other_username || null}><UserAvatar src={String(selConvRow?.other_avatar || '') || undefined} name={String(selConvRow?.other_name || 'U')} rounded="rounded-full" className="w-8 h-8 text-xs" frame={(selConvRow?.other_frame as AvatarFrame) || null} /></ProfileLink>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate"><ProfileLink userId={String(selConvRow?.other_id || '') || undefined} username={selConvRow?.other_username || null}>{selConvRow?.other_name || '—'}</ProfileLink></p>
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
                        <MsgBubble m={m} mine={mine} isGroup={false} byId={dmById}
                          whoOf={(x) => String(x.sender_name || '')}
                          onReply={(x) => setReplyTo(String(x.id))} />
                      </React.Fragment>
                    )
                  })}
                </div>
                <div className="border-t p-3 space-y-2 shrink-0">
                  {replyTo && (() => {
                    const rm = dmById.get(replyTo)
                    return (
                      <div className="flex items-center gap-2 border-l-2 border-orange-500 bg-muted/40 rounded-r-md pl-2 pr-1 py-1" data-testid="msg-quoted">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold text-orange-600 dark:text-orange-400">
                            {t('msgs.replyingTo', 'A responder a')} {rm ? (String(rm.sender_name || '') || t('gr.you')) : t('msgs.quotedGone', 'Mensagem original apagada')}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {rm ? (snippet90(rm.body) || (rm.attachment_name ? `📎 ${String(rm.attachment_name)}` : t('msgs.attachmentPreview', 'Anexo'))) : '—'}
                          </p>
                        </div>
                        <button onClick={() => setReplyTo(null)} aria-label={t('c.clear')} className="text-muted-foreground shrink-0"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    )
                  })()}
                  {dmAttach && (
                    <div className="flex items-center gap-2 border rounded-lg px-2 py-1.5 bg-muted/40" data-testid="msg-attach-chip">
                      {dmAttach.isImage
                        ? <img src={dmAttach.url} alt={dmAttach.name} className="w-9 h-9 rounded object-cover" />
                        : <span className="w-9 h-9 rounded bg-secondary flex items-center justify-center shrink-0"><FileText className="w-4 h-4" /></span>}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{dmAttach.name}</p>
                        <p className="text-[10px] text-muted-foreground">{t('msgs.attachmentPreview', 'Anexo')} · {fmtSize(dmAttach.size)}</p>
                      </div>
                      <button onClick={() => setDmAttach(null)} data-testid="msg-remove-attach" aria-label={t('msgs.removeAttach', 'Remover anexo')} className="text-muted-foreground shrink-0"><X className="w-4 h-4" /></button>
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <input ref={dmFileRef} type="file" accept={ATTACH_ACCEPT} className="hidden" data-testid="msg-attach-input"
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void pickFile(f, setDmAttach) }} />
                    <Button size="icon" variant="ghost" onClick={() => dmFileRef.current?.click()} data-testid="msg-attach" aria-label={t('msgs.attach', 'Anexar ficheiro')}><Paperclip className="w-4 h-4" /></Button>
                    <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={`${t('c.send')}…`} rows={2} data-testid="message-input" className="flex-1 min-h-[46px] max-h-40 resize-none" aria-label={t('c.send')} />
                    <Button size="icon" onClick={send} data-testid="message-send" aria-label={t('c.send')}><Send className="w-4 h-4" /></Button>
                  </div>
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
        <div className="grid md:grid-cols-3 grid-rows-[minmax(0,1fr)] auto-rows-min border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r overflow-y-auto min-h-0 ${selG ? 'max-md:hidden' : ''}`}>
            {!groups ? <Loading /> : groups.length === 0 ? (
              <p className="text-xs text-muted-foreground p-4 text-center">{t('msg.emptyGroups')}</p>
            ) : groups.map((g) => (
              <button key={String(g.id)} onClick={() => selectGroup(String(g.id))}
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
          <div className="md:col-span-2 flex flex-col min-h-0">
            {selG ? (
              <>
                <div className="border-b px-3 py-2 flex items-center gap-2 shrink-0">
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
                        <MsgBubble m={m} mine={mine} isGroup byId={gById}
                          whoOf={(x) => String(x.user_name || '')}
                          onReply={(x) => setGReplyTo(String(x.id))} />
                      </React.Fragment>
                    )
                  })}
                </div>
                <div className="border-t p-3 space-y-2 shrink-0">
                  {gReplyTo && (() => {
                    const rm = gById.get(gReplyTo)
                    return (
                      <div className="flex items-center gap-2 border-l-2 border-orange-500 bg-muted/40 rounded-r-md pl-2 pr-1 py-1" data-testid="group-quoted">
                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-semibold text-orange-600 dark:text-orange-400">
                            {t('msgs.replyingTo', 'A responder a')} {rm ? (String(rm.user_name || '') || t('gr.you')) : t('msgs.quotedGone', 'Mensagem original apagada')}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {rm ? (snippet90(rm.body) || (rm.attachment_name ? `📎 ${String(rm.attachment_name)}` : t('msgs.attachmentPreview', 'Anexo'))) : '—'}
                          </p>
                        </div>
                        <button onClick={() => setGReplyTo(null)} aria-label={t('c.clear')} className="text-muted-foreground shrink-0"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    )
                  })()}
                  {gAttach && (
                    <div className="flex items-center gap-2 border rounded-lg px-2 py-1.5 bg-muted/40" data-testid="group-attach-chip">
                      {gAttach.isImage
                        ? <img src={gAttach.url} alt={gAttach.name} className="w-9 h-9 rounded object-cover" />
                        : <span className="w-9 h-9 rounded bg-secondary flex items-center justify-center shrink-0"><FileText className="w-4 h-4" /></span>}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium truncate">{gAttach.name}</p>
                        <p className="text-[10px] text-muted-foreground">{t('msgs.attachmentPreview', 'Anexo')} · {fmtSize(gAttach.size)}</p>
                      </div>
                      <button onClick={() => setGAttach(null)} data-testid="group-remove-attach" aria-label={t('msgs.removeAttach', 'Remover anexo')} className="text-muted-foreground shrink-0"><X className="w-4 h-4" /></button>
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <input ref={gFileRef} type="file" accept={ATTACH_ACCEPT} className="hidden" data-testid="group-attach-input"
                      onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void pickFile(f, setGAttach) }} />
                    <Button size="icon" variant="ghost" onClick={() => gFileRef.current?.click()} data-testid="group-attach" aria-label={t('msgs.attach', 'Anexar ficheiro')}><Paperclip className="w-4 h-4" /></Button>
                    <Textarea value={gtext} onChange={(e) => setGtext(e.target.value)} placeholder={`${t('c.send')}…`} rows={2} data-testid="group-message-input" className="flex-1 min-h-[46px] max-h-40 resize-none" aria-label={t('c.send')} />
                    <Button size="icon" onClick={sendGroup} aria-label={t('c.send')}><Send className="w-4 h-4" /></Button>
                  </div>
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
        <div className="grid md:grid-cols-3 grid-rows-[minmax(0,1fr)] auto-rows-min border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 19rem)', minHeight: 420 }}>
          <div className={`border-r overflow-y-auto min-h-0 ${selMod ? 'max-md:hidden' : ''}`}>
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
          <div className="md:col-span-2 flex flex-col min-h-0">
            {selMod ? (
              <>
                <div className="border-b px-3 py-2 flex items-center justify-between gap-2 shrink-0">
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
                      <ProfileLink userId={String(m.sender_id || '') || undefined} username={(m.sender_username as string | null) || null}><UserAvatar src={(m.sender_avatar as string) || undefined} name={String(m.sender_name || 'U')} className="w-7 h-7 text-xs" frame={(m.sender_frame as AvatarFrame) || null} /></ProfileLink>
                      <div id={`msg-${String(m.id)}`} className="max-w-[70%] rounded-2xl px-3.5 py-2 text-sm bg-secondary">
                        <p className="text-[10px] font-semibold opacity-60 mb-0.5"><ProfileLink userId={String(m.sender_id || '') || undefined} username={(m.sender_username as string | null) || null}>{String(m.sender_name)}</ProfileLink> · {fmtDate(String(m.created_at))}</p>
                        {/* v2.60: anexo em leitura (moderação continua read-only) */}
                        {typeof m.attachment_url === 'string' && m.attachment_url && (
                          String(m.attachment_url).startsWith('data:image') ? (
                            <img src={String(m.attachment_url)} alt={String(m.attachment_name || '')} className="max-h-40 rounded-lg mb-1" />
                          ) : (
                            <span className="mb-1 flex items-center gap-1.5 text-xs opacity-80"><FileText className="w-3.5 h-3.5 shrink-0" /> {String(m.attachment_name || t('msgs.fileMessage', 'Ficheiro'))}</span>
                          )
                        )}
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
                  <ProfileLink userId={i.id} username={i.username || null}><UserAvatar src={i.avatar_base64 || undefined} name={i.full_name || 'U'} rounded="rounded-full" className="w-9 h-9 text-sm" frame={i.frame || null} /></ProfileLink>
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
                        <ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} rounded="rounded-full" className="w-7 h-7 text-xs" frame={p.frame || null} /></ProfileLink>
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
                      <ProfileLink userId={m.id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || 'U'} rounded="rounded-full" className="w-8 h-8 text-xs" frame={m.frame || null} /></ProfileLink>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          <ProfileLink userId={m.id} username={m.username || null}>{m.full_name || 'U'}</ProfileLink>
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
