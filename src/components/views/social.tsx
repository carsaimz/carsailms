// Carsai LMS — v2.39: Social — perfis públicos (@username), amizades e grupos
// de estudo com auditoria. Lote O:
//   • FriendsPage       — pedidos de amizade, lista de amigos, conversa directa
//   • PublicProfilePage — perfil público por @username (/u/<username>) com
//                         cursos inscritos visíveis a amigos
//   • GroupsPage        — grupos: formador adiciona os seus estudantes,
//                         estudante VIP só amigos; chat com @menções + auditoria
'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Users, UserPlus, MessageSquare, Send, Trash2, Crown, ShieldCheck, BadgeCheck,
  Lock, User as UserIcon, Check, X, Search, Plus, Settings2, History, ArrowLeft, UserMinus,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { UserAvatar, ProfileLink, Loading, Empty, BadgeIcon, type AvatarFrame } from '@/components/lms/shared'
// v3.1: entrada do cabeçalho com Reveal3D (respeita reduced-motion e modo leve)
import { Reveal3D } from '@/components/motion'
import type { ProfileCover } from '@/lib/types'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { cn } from '@/lib/utils'

// ─── helpers ─────────────────────────────────────────────────

interface SocialPerson {
  id: string
  full_name: string
  username?: string | null
  avatar_base64?: string | null
  bio?: string
  role?: string
  vip?: boolean
  frame?: AvatarFrame | null
}

/** Renderiza texto com @menções a destacadas (laranja) */
export function MentionText({ body, className }: { body: string; className?: string }) {
  const parts = String(body || '').split(/(@[a-zA-Z0-9_-]{3,24})/g)
  return (
    <span className={className}>
      {parts.map((p, i) =>
        /^@[a-zA-Z0-9_-]{3,24}$/.test(p)
          ? <span key={i} className="text-orange-600 font-semibold">{p}</span>
          : <React.Fragment key={i}>{p}</React.Fragment>,
      )}
    </span>
  )
}

function fmtWhen(s: string | null | undefined): string {
  if (!s) return ''
  try {
    const d = new Date(s)
    return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' }) + ' ' +
      d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  } catch { return '' }
}

/** Cria (ou reutiliza) a conversa directa com outro utilizador e devolve o id */
async function openDirectConversation(meId: string, otherId: string): Promise<string | null> {
  // 1. já existe? (conversations_full devolve other_id)
  try {
    const r = await api.view<{ id: string; other_id?: string }[]>('conversations_full')
    const found = (r.data || []).find((c) => c.other_id === otherId)
    if (found) return found.id
  } catch { /* segue para criar */ }
  // 2. criar nova
  try {
    const res = await api.data<{ id: string }>({
      op: 'insert', table: 'conversations',
      payload: { participant1: meId, participant2: otherId, updated_at: new Date().toISOString() },
    })
    return res.data?.id || null
  } catch (e) {
    toast.error(e instanceof Error ? e.message : 'Erro')
    return null
  }
}

// ─── Amizades ────────────────────────────────────────────────

interface FriendRow extends SocialPerson { fid: string }
interface RequestRow extends SocialPerson { fid: string; created_at?: string }

export function FriendsPage() {
  const { t } = useI18n()
  const { profile, navigate, route } = useApp()
  const [friends, setFriends] = useState<FriendRow[] | null>(null)
  const [reqs, setReqs] = useState<{ in: RequestRow[]; out: RequestRow[] } | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [q, setQ] = useState('')
  const [results, setResults] = useState<SocialPerson[]>([])
  const [searching, setSearching] = useState(false)

  const load = useCallback(() => {
    api.view<FriendRow[]>('my_friends').then((r) => setFriends(r.data || [])).catch(() => setFriends([]))
    api.view<{ in: RequestRow[]; out: RequestRow[] }>('friend_requests').then((r) => setReqs(r.data || { in: [], out: [] })).catch(() => setReqs({ in: [], out: [] }))
  }, [])
  useEffect(() => { load() }, [load, route.params])

  const search = useCallback(() => {
    if (q.trim().length < 2) { setResults([]); return }
    setSearching(true)
    api.view<SocialPerson[]>('users_lookup', { q }).then((r) => setResults(r.data || [])).catch(() => setResults([])).finally(() => setSearching(false))
  }, [q])
  useEffect(() => { const iv = setTimeout(search, 300); return () => clearTimeout(iv) }, [search])

  const sendRequest = async (p: SocialPerson) => {
    try {
      const r = await api.social<{ status: string }>('friend.request', { user_id: p.id })
      toast.success(t('fr.sent'))
      setResults((rs) => rs.map((x) => x.id === p.id ? { ...x } : x))
      void r
      load()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg.includes('not_found') ? t('c.noData') : t('c.error'))
    }
  }

  const respond = async (fid: string, accept: boolean) => {
    try {
      await api.social('friend.respond', { id: fid, accept })
      toast.success(accept ? t('fr.accepted') : t('fr.declined'))
      load()
    } catch { toast.error(t('c.error')) }
  }

  const removeFriend = async (fid: string) => {
    try {
      await api.social('friend.remove', { id: fid })
      toast.success(t('fr.removed'))
      load()
    } catch { toast.error(t('c.error')) }
  }

  const startDM = async (otherId: string) => {
    if (!profile) return
    const convId = await openDirectConversation(profile.id, otherId)
    if (convId) navigate(`student/messages`, { c: convId })
  }

  if (!profile) return <Empty title="Sessão necessária" />
  const pendingIn = reqs?.in || []

  return (
    <div className="max-w-4xl mx-auto space-y-5" data-testid="student-friends">
      {/* v3.1: entrada do cabeçalho (lista de pedidos amiga fica estática) */}
      <Reveal3D preset="rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="w-6 h-6 text-orange-600" /> {t('fr.title')}</h1>
        <Button size="sm" onClick={() => setAddOpen(true)} data-testid="friend-add"><UserPlus className="w-4 h-4 mr-1.5" /> {t('fr.addFriend')}</Button>
      </div>
      </Reveal3D>

      {/* pedidos recebidos */}
      {pendingIn.length > 0 && (
        <Card className="py-0 border-orange-500/30 carsai-card-glow carsai-pattern-bg">
          <CardContent className="p-4 space-y-2.5">
            <p className="text-sm font-semibold">{t('fr.requestsIn')} ({pendingIn.length})</p>
            {pendingIn.map((r) => (
              <div key={r.fid} className="flex items-center gap-3">
                <ProfileLink userId={r.id} username={r.username || null}><UserAvatar src={r.avatar_base64 || undefined} name={r.full_name || 'U'} className="w-9 h-9 text-sm" frame={r.frame || null} /></ProfileLink>
                <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`u/${r.username || r.id}`)}>
                  <p className="text-sm font-medium truncate">{r.full_name}</p>
                  <p className="text-xs text-muted-foreground">{r.username ? `@${r.username}` : ''}</p>
                </button>
                <Button size="icon" variant="outline" className="h-8 w-8 text-emerald-600 border-emerald-500/40" onClick={() => respond(r.fid, true)} aria-label={t('fr.accept')} data-testid={`fr-accept-${r.fid}`}><Check className="w-4 h-4" /></Button>
                <Button size="icon" variant="outline" className="h-8 w-8 text-rose-600 border-rose-500/40" onClick={() => respond(r.fid, false)} aria-label={t('fr.decline')}><X className="w-4 h-4" /></Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* amigos */}
      {!friends ? <Loading /> : friends.length === 0 ? (
        <Empty icon={Users} title={t('fr.empty')} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {friends.map((f) => (
            <Card key={f.fid} className="py-0 carsai-card-glow">
              <CardContent className="p-4 flex items-center gap-3">
                <ProfileLink userId={f.id} username={f.username || null}><UserAvatar src={f.avatar_base64 || undefined} name={f.full_name || 'U'} className="w-10 h-10 text-sm" frame={f.frame || null} /></ProfileLink>
                <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`u/${f.username || f.id}`)} data-testid={`friend-${f.fid}`}>
                  <p className="text-sm font-medium truncate flex items-center gap-1">
                    {f.full_name}
                    {f.vip && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    {f.role === 'instructor' && <BadgeCheck className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{f.username ? `@${f.username}` : '\u00A0'}</p>
                </button>
                <Button size="icon" variant="outline" className="h-8 w-8 shrink-0" onClick={() => startDM(f.id)} aria-label={t('fr.message')} title={t('fr.message')}><MessageSquare className="w-4 h-4" /></Button>
                <Button size="icon" variant="outline" className="h-8 w-8 shrink-0 text-rose-600 border-rose-500/30" onClick={() => removeFriend(f.fid)} aria-label={t('fr.remove')} title={t('fr.remove')}><UserMinus className="w-4 h-4" /></Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* pedidos enviados (espera) */}
      {reqs && reqs.out.length > 0 && (
        <div>
          <p className="text-sm font-semibold mb-2 text-muted-foreground">{t('fr.requestsOut')} ({reqs.out.length})</p>
          <div className="flex flex-wrap gap-2">
            {reqs.out.map((r) => (
              <Badge key={r.fid} variant="secondary" className="gap-1.5 py-1 px-2.5">
                {r.full_name}
                <span className="text-[10px] text-muted-foreground">{t('fr.pending')}</span>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* diálogo: adicionar por @username ou nome */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><UserPlus className="w-5 h-5 text-orange-600" /> {t('fr.addFriend')}</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">{t('fr.addHint')}</p>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('fr.searchPh')} data-testid="friend-search" className="pl-9" autoFocus />
          </div>
          <div className="max-h-72 overflow-y-auto space-y-1.5">
            {searching && <p className="text-xs text-muted-foreground text-center py-3">{t('c.loading') || '…'}</p>}
            {!searching && q.trim().length >= 2 && results.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-3">{t('fr.noUsers')}</p>
            )}
            {results.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border p-2.5">
                <ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate"><ProfileLink userId={p.id} username={p.username || null}>{p.full_name}</ProfileLink></p>
                  <p className="text-xs text-muted-foreground truncate">{p.username ? `@${p.username}` : ''}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => sendRequest(p)} data-testid={`fr-invite-${p.id}`}>{t('fr.invite')}</Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Perfil público /u/<username> ────────────────────────────

interface PublicProfileData {
  id: string
  full_name: string
  username: string | null
  bio: string
  avatar_base64: string | null
  frame?: AvatarFrame | null
  cover?: ProfileCover | null
  role: string
  verified: boolean
  vip: boolean
  created_at: string
  badges: { name: string; icon?: string }[]
  friends_count: number
  friend_state: 'self' | 'friends' | 'pending_in' | 'pending_out' | 'none'
  courses_visible: boolean
  courses: { course_id: string; slug: string | null; title: string; thumbnail_base64: string | null; progress: number; is_completed: boolean }[] | null
}

export function PublicProfilePage({ username }: { username: string }) {
  const { t } = useI18n()
  const { profile, navigate } = useApp()
  const [data, setData] = useState<PublicProfileData | null>(null)
  const [missing, setMissing] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.view<PublicProfileData>('public_profile', { u: username })
      .then((r) => setData(r.data || null))
      .catch(() => setMissing(true))
  }, [username])
  useEffect(() => { load() }, [load])

  const addFriend = async () => {
    if (!data) return
    setBusy(true)
    try {
      await api.social('friend.request', { user_id: data.id })
      toast.success(t('fr.sent'))
      load()
    } catch { toast.error(t('c.error')) } finally { setBusy(false) }
  }

  const messageFriend = async () => {
    if (!data || !profile) return
    setBusy(true)
    try {
      const convId = await openDirectConversation(profile.id, data.id)
      if (convId) navigate('student/messages', { c: convId })
    } finally { setBusy(false) }
  }

  if (missing) return <div className="max-w-2xl mx-auto py-16"><Empty icon={UserIcon} title={t('u.notFound')} /></div>
  if (!data) return <Loading />

  const state = data.friend_state
  return (
    // v2.40: px-4 + min-w-0 — o perfil público não tinha espaçamento lateral no telemóvel
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5 min-w-0" data-testid="public-profile">
      <Card className="py-0 overflow-hidden carsai-card-glow">
        {/* v2.40: capa (banner) do perfil — upload próprio (VIP/verificado) ou capa da loja;
            sem capa, mantém o gradiente suave de sempre */}
        {data.cover ? (
          <div className="h-28 sm:h-36" style={data.cover.media_url
            ? { backgroundImage: `url(${data.cover.media_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: `linear-gradient(135deg, ${data.cover.color_from}, ${data.cover.color_to})` }}
            data-testid="public-profile-cover" />
        ) : (
          <div className="h-20 bg-gradient-to-r from-orange-500/20 via-rose-500/10 to-transparent" />
        )}
        <CardContent className="p-5 -mt-10">
          <div className="flex flex-wrap items-end gap-4">
            <UserAvatar src={data.avatar_base64 || undefined} name={data.full_name || 'U'} className="w-20 h-20 text-2xl ring-4 ring-background" frame={data.frame || null} />
            {/* v2.89: min-w-[10rem] — com flex-1 (basis 0) a coluna de texto ficava só com
                o SOBRANTE depois do avatar+botões na MESMA linha (o flex-wrap empacota por
                base size) → 13px = nome em vertical, uma letra por linha no telemóvel */}
            <div className="flex-1 pb-1 min-w-[10rem]">
              <h1 className="text-xl font-bold flex items-center gap-2 flex-wrap">
                <span className="break-words">{data.full_name}</span>
                {data.vip && <Crown className="w-5 h-5 text-amber-500" />}
                {data.verified && <BadgeCheck className="w-5 h-5 text-sky-500" />}
              </h1>
              <p className="text-sm text-muted-foreground">{data.username ? `@${data.username}` : ''} · {t(`r.${data.role}`)}</p>
            </div>
            <div className="flex gap-2 pb-1 flex-wrap">
              {state === 'self' && <Button variant="outline" size="sm" onClick={() => navigate('student/profile')}><Settings2 className="w-4 h-4 mr-1.5" />{t('n.profile')}</Button>}
              {state === 'none' && <Button size="sm" onClick={addFriend} disabled={busy} data-testid="pp-add"><UserPlus className="w-4 h-4 mr-1.5" />{t('fr.addFriend')}</Button>}
              {state === 'pending_out' && <Button size="sm" variant="outline" disabled>{t('fr.pending')}</Button>}
              {state === 'pending_in' && <Button size="sm" onClick={() => navigate('student/friends')}>{t('fr.respond')}</Button>}
              {state === 'friends' && (
                <Button size="sm" onClick={messageFriend} disabled={busy} data-testid="pp-message"><MessageSquare className="w-4 h-4 mr-1.5" />{t('fr.message')}</Button>
              )}
            </div>
          </div>
          {data.bio && <p className="text-sm mt-3 whitespace-pre-wrap break-words">{data.bio}</p>}
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {data.friends_count} {t('fr.friendsCount')}</span>
            <span>{t('u.since')} {fmtWhen(data.created_at)}</span>
          </div>
          {data.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {/* v2.42.1: ícone real da medalha (antes só o nome — ou texto cru "star") */}
              {data.badges.map((b, i) => <Badge key={i} variant="secondary" className="gap-1"><BadgeIcon icon={b.icon} className="w-3 h-3 text-amber-500" />{b.name}</Badge>)}
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="font-semibold mb-3 flex items-center gap-2"><Lock className="w-4 h-4 text-muted-foreground" /> {t('u.courses')}</h2>
        {!data.courses_visible ? (
          <p className="text-sm text-muted-foreground border rounded-xl p-4 bg-secondary/30">{t('u.coursesPrivate')}</p>
        ) : (data.courses || []).length === 0 ? (
          <p className="text-sm text-muted-foreground border rounded-xl p-4 bg-secondary/30">{t('u.noCourses')}</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {(data.courses || []).map((c) => (
              <Card key={c.course_id} className="py-0 cursor-pointer hover:shadow-md transition-shadow carsai-card-lift" onClick={() => c.slug && navigate(`course/${c.slug}`)}>
                <CardContent className="p-4">
                  <p className="text-sm font-medium line-clamp-2 break-words">{c.title}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full" style={{ width: `${Math.min(100, Math.max(0, Number(c.progress) || 0))}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">{Math.round(Number(c.progress) || 0)}%{c.is_completed ? ' · ✓' : ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Grupos de estudo ────────────────────────────────────────

interface GroupRow {
  id: string; name: string; description: string; course_id: string | null
  owner_id: string; owner_name: string; my_role: string; members_count: number
  last_message: { body: string; created_at: string; user_id: string } | null
  created_at: string
}
interface GroupDetail {
  id: string; name: string; description: string; course_id: string | null
  owner_id: string; created_at: string; my_role: string | null
  members: { id: string; group_role: string; full_name: string; username: string | null; avatar_base64: string | null; role: string; frame?: AvatarFrame | null }[]
}
interface GroupMsg { id: string; body: string; user_id: string; created_at: string; user_name: string; username: string | null; avatar_base64: string | null; frame?: AvatarFrame | null }
interface AuditRow { id: string; action: string; details: string; created_at: string; actor_name: string; actor_username: string | null; target_name: string }

const ACT_KEY: Record<string, string> = {
  'group.create': 'gr.actCreate', 'group.update': 'gr.actUpdate',
  'member.add': 'gr.actAdd', 'member.remove': 'gr.actRemove', 'member.leave': 'gr.actLeave',
  'message.delete': 'gr.actMsgDel',
}

export function GroupsPage() {
  const { t } = useI18n()
  const { profile, navigate, route } = useApp()
  const [groups, setGroups] = useState<GroupRow[] | null>(null)
  const [sel, setSel] = useState<string | null>(null)
  const [detail, setDetail] = useState<GroupDetail | null>(null)
  const [msgs, setMsgs] = useState<GroupMsg[]>([])
  const [tab, setTab] = useState<'chat' | 'members' | 'audit'>('chat')
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [addOpen, setAddOpen] = useState(false)
  const [candQ, setCandQ] = useState('')
  const [candidates, setCandidates] = useState<SocialPerson[]>([])
  const [auditRows, setAuditRows] = useState<AuditRow[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  const isOwnerOrAdmin = detail && (detail.my_role === 'owner' || detail.my_role === 'admin')
  const canCreate = !!profile && (profile.role === 'admin' || profile.role === 'instructor' ||
    (profile.vip_until && new Date(profile.vip_until).getTime() > Date.now()))

  const loadGroups = useCallback(() => {
    api.view<GroupRow[]>('my_groups').then((r) => setGroups(r.data || [])).catch(() => setGroups([]))
  }, [])
  useEffect(() => { loadGroups() }, [loadGroups])

  // ?g=<id> — abrir grupo directamente (ligação das notificações)
  useEffect(() => {
    const g = String(route.params.g || '')
    if (g) setSel(g)
  }, [route.params.g])

  const loadDetail = useCallback(() => {
    if (!sel) { setDetail(null); return }
    api.view<GroupDetail>('group_detail', { group_id: sel })
      .then((r) => setDetail(r.data || null))
      .catch(() => setDetail(null))
  }, [sel])
  useEffect(() => { loadDetail() }, [loadDetail])

  const loadMsgs = useCallback(() => {
    if (!sel || tab !== 'chat') return
    api.view<GroupMsg[]>('group_messages', { group_id: sel }).then((r) => setMsgs(r.data || [])).catch(() => setMsgs([]))
  }, [sel, tab])
  useEffect(() => { loadMsgs() }, [loadMsgs])
  useEffect(() => {
    if (!sel || tab !== 'chat') return
    const iv = setInterval(loadMsgs, 5000)
    return () => clearInterval(iv)
  }, [sel, tab, loadMsgs])

  const loadAudit = useCallback(() => {
    if (!sel || tab !== 'audit') return
    api.view<AuditRow[]>('group_audit', { group_id: sel }).then((r) => setAuditRows(r.data || [])).catch(() => setAuditRows([]))
  }, [sel, tab])
  useEffect(() => { loadAudit() }, [loadAudit])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [msgs, tab])

  const loadCandidates = useCallback(() => {
    if (!sel) return
    api.view<SocialPerson[]>('group_candidates', { group_id: sel, q: candQ }).then((r) => setCandidates(r.data || [])).catch(() => setCandidates([]))
  }, [sel, candQ])
  useEffect(() => {
    if (!addOpen) return
    const iv = setTimeout(loadCandidates, 250)
    return () => clearTimeout(iv)
  }, [addOpen, loadCandidates])

  const create = async () => {
    if (!form.name.trim()) return
    try {
      const r = await api.social<{ id: string }>('group.create', { name: form.name, description: form.description })
      toast.success(t('gr.created'))
      setCreateOpen(false)
      setForm({ name: '', description: '' })
      loadGroups()
      if (r.data?.id) setSel(r.data.id)
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg.includes('vip_required')) toast.error(t('gr.vipNeeded'))
      else toast.error(t('c.error'))
    }
  }

  const send = async () => {
    if (!text.trim() || !sel || sending) return
    setSending(true)
    try {
      await api.social('group.message', { group_id: sel, body: text })
      setText('')
      loadMsgs()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      if (msg.includes('forbidden')) toast.error(t('gr.notMember'))
      else toast.error(t('c.error'))
    } finally { setSending(false) }
  }

  const addMember = async (userId: string) => {
    if (!sel) return
    try {
      await api.social('group.add_member', { group_id: sel, user_id: userId })
      toast.success(t('gr.added'))
      loadCandidates(); loadDetail()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg.includes('not_student') ? t('gr.errNotStudent') : msg.includes('friends_only') ? t('gr.errFriendsOnly') : msg.includes('already_member') ? t('gr.alreadyMember') : t('c.error'))
    }
  }

  const removeMember = async (userId: string) => {
    if (!sel) return
    try {
      await api.social('group.remove_member', { group_id: sel, user_id: userId })
      loadDetail()
    } catch { toast.error(t('c.error')) }
  }

  const leave = async () => {
    if (!sel) return
    try {
      await api.social('group.leave', { group_id: sel })
      setSel(null); setDetail(null); loadGroups()
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg.includes('owner_cannot_leave') ? t('gr.ownerNoLeave') : t('c.error'))
    }
  }

  const deleteGroup = async () => {
    if (!sel || !detail) return
    try {
      await api.social('group.delete', { group_id: sel })
      setSel(null); setDetail(null); loadGroups()
      toast.success(t('gr.deleted'))
    } catch { toast.error(t('c.error')) }
  }

  const delMessage = async (mid: string) => {
    try {
      await api.social('group.delete_message', { message_id: mid })
      loadMsgs()
    } catch { toast.error(t('c.error')) }
  }

  if (!profile) return <Empty title="Sessão necessária" />

  return (
    <div className="max-w-5xl mx-auto" data-testid="groups-page">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="w-6 h-6 text-orange-600" /> {t('gr.title')}</h1>
        <Button size="sm" onClick={() => setCreateOpen(true)} data-testid="group-create" title={canCreate ? '' : t('gr.vipNeeded')}>
          <Plus className="w-4 h-4 mr-1.5" /> {t('gr.create')}
        </Button>
      </div>
      {!canCreate && <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1.5"><Crown className="w-3.5 h-3.5 text-amber-500" /> {t('gr.vipHint')}</p>}

      {sel && detail ? (
        <div className="border rounded-2xl overflow-hidden bg-card" style={{ height: 'calc(100vh - 15rem)', minHeight: 460 }}>
          {/* cabeçalho do grupo */}
          <div className="flex items-center gap-3 px-4 py-3 border-b bg-secondary/30 flex-wrap">
            <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => { setSel(null); setDetail(null) }} aria-label={t('c.back')}><ArrowLeft className="w-4 h-4" /></Button>
            <div className="min-w-0 flex-1">
              <p className="font-semibold truncate break-words">{detail.name}</p>
              <p className="text-xs text-muted-foreground truncate">{detail.members.length} {t('gr.membersCount')} · {t('gr.owner')}: {detail.owner_id === profile.id ? t('gr.you') : detail.members.find((m) => m.group_role === 'owner')?.full_name || '—'}</p>
            </div>
            <div className="flex gap-1 shrink-0">
              {(['chat', 'members', ...(isOwnerOrAdmin ? ['audit' as const] : [])] as const).map((k) => (
                <Button key={k} size="sm" variant={tab === k ? 'default' : 'ghost'} className="h-8 px-2.5"
                  onClick={() => setTab(k)} data-testid={`group-tab-${k}`}>
                  {k === 'chat' ? <MessageSquare className="w-4 h-4" /> : k === 'members' ? <Users className="w-4 h-4" /> : <History className="w-4 h-4" />}
                  <span className="max-md:hidden ml-1.5 text-xs">{t(k === 'chat' ? 'gr.chat' : k === 'members' ? 'gr.members' : 'gr.audit')}</span>
                </Button>
              ))}
            </div>
          </div>

          {tab === 'chat' && (
            <>
              <div ref={scrollRef} className="h-[calc(100%-7.5rem)] overflow-y-auto p-4 space-y-3 bg-muted/20">
                {msgs.length === 0 && <p className="text-xs text-muted-foreground text-center pt-8">{t('gr.noMessages')}</p>}
                {msgs.map((m) => {
                  const mine = m.user_id === profile.id
                  return (
                    <div key={m.id} className={cn('flex items-start gap-2.5', mine && 'flex-row-reverse')}>
                      <ProfileLink userId={m.user_id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.user_name || 'U'} className="w-8 h-8 text-xs shrink-0" frame={m.frame || null} /></ProfileLink>
                      <div className={cn('max-w-[75%] rounded-2xl px-3.5 py-2 text-sm', mine ? 'bg-orange-600 text-white rounded-br-sm' : 'bg-secondary rounded-bl-sm')}>
                        {!mine && (
                          <p className="text-[10px] font-semibold opacity-60 mb-0.5">
                            {m.user_name}{m.username ? <span className="opacity-70"> · @{m.username}</span> : null}
                          </p>
                        )}
                        <MentionText body={m.body} />
                        <span className={cn('block text-[10px] mt-0.5 opacity-60')}>{fmtWhen(m.created_at)}</span>
                      </div>
                      {(mine || isOwnerOrAdmin) && (
                        <button onClick={() => delMessage(m.id)} className="self-center text-muted-foreground/50 hover:text-rose-600" aria-label={t('nf.delete')} title={t('nf.delete')}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
              <div className="border-t p-3">
                <p className="text-[10px] text-muted-foreground mb-1.5">{t('gr.mentionHint')}</p>
                <div className="flex gap-2">
                  <Input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()} placeholder={t('gr.placeholder')} data-testid="group-input" />
                  <Button size="icon" onClick={send} disabled={sending} data-testid="group-send" aria-label={t('c.send')}><Send className="w-4 h-4" /></Button>
                </div>
              </div>
            </>
          )}

          {tab === 'members' && (
            <div className="h-[calc(100%-3.5rem)] overflow-y-auto p-4 space-y-2">
              {isOwnerOrAdmin && (
                <Button size="sm" variant="outline" onClick={() => { setAddOpen(true); setCandQ('') }} data-testid="group-add-member"><UserPlus className="w-4 h-4 mr-1.5" />{t('gr.addMembers')}</Button>
              )}
              {detail.members.map((m) => (
                <div key={m.id} className="flex items-center gap-3 rounded-xl border p-2.5 flex-wrap">
                  <ProfileLink userId={m.id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || 'U'} className="w-9 h-9 text-sm" frame={m.frame || null} /></ProfileLink>
                  <button className="min-w-0 flex-1 text-left" onClick={() => m.username && navigate(`u/${m.username}`)}>
                    <p className="text-sm font-medium truncate">
                      {m.full_name}
                      {m.group_role === 'owner' && <Crown className="w-3.5 h-3.5 text-amber-500 inline ml-1.5 -mt-0.5" />}
                      {m.group_role === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-sky-500 inline ml-1.5 -mt-0.5" />}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{m.username ? `@${m.username}` : ''}</p>
                  </button>
                  {m.group_role !== 'owner' && detail.my_role === 'owner' && m.id !== profile.id && (
                    <Button size="icon" variant="outline" className="h-8 w-8 text-rose-600 border-rose-500/30" onClick={() => removeMember(m.id)} aria-label={t('gr.remove')}><UserMinus className="w-4 h-4" /></Button>
                  )}
                  {m.id === profile.id && detail.my_role !== 'owner' && (
                    <Button size="sm" variant="outline" className="text-rose-600 border-rose-500/30" onClick={leave}>{t('gr.leave')}</Button>
                  )}
                </div>
              ))}
              {isOwnerOrAdmin && detail.my_role === 'owner' && (
                <Button size="sm" variant="destructive" className="mt-3" onClick={deleteGroup}><Trash2 className="w-4 h-4 mr-1.5" />{t('gr.delete')}</Button>
              )}
            </div>
          )}

          {tab === 'audit' && (
            <div className="h-[calc(100%-3.5rem)] overflow-y-auto p-4 space-y-2" data-testid="group-audit">
              {auditRows.length === 0 && <p className="text-xs text-muted-foreground text-center pt-8">{t('gr.noAudit')}</p>}
              {auditRows.map((a) => (
                <div key={a.id} className="rounded-xl border p-3 text-sm">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="font-medium">
                      <span className="text-orange-600">{a.actor_name}{a.actor_username ? ` (@${a.actor_username})` : ''}</span>
                      {' '}{t(ACT_KEY[a.action] || 'gr.actUpdate')}
                      {a.target_name && <span className="font-normal"> · {a.target_name}</span>}
                    </p>
                    <span className="text-xs text-muted-foreground">{fmtWhen(a.created_at)}</span>
                  </div>
                  {a.details && <p className="text-xs text-muted-foreground mt-1 break-words">{a.details}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* ── lista de grupos ── */
        !groups ? <Loading /> : groups.length === 0 ? (
          <Empty icon={Users} title={t('gr.empty')} action={
            canCreate ? <Button onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4 mr-1.5" />{t('gr.create')}</Button> : undefined
          } />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {groups.map((g) => (
              <Card key={g.id} className="py-0 cursor-pointer hover:shadow-md transition-shadow carsai-card-lift" onClick={() => setSel(g.id)} data-testid={`group-${g.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-sm break-words">{g.name}</p>
                    {g.my_role === 'owner' && <Crown className="w-4 h-4 text-amber-500 shrink-0" />}
                  </div>
                  {g.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2 break-words">{g.description}</p>}
                  {g.last_message && (
                    <p className="text-xs text-muted-foreground mt-2 truncate">
                      <span className="font-medium">{g.last_message.user_id === profile.id ? t('gr.you') : ''}</span> {g.last_message.body}
                    </p>
                  )}
                  <p className="text-[11px] text-muted-foreground mt-2 flex items-center gap-1.5">
                    <Users className="w-3 h-3" /> {g.members_count} · {t('gr.owner')}: {g.owner_id === profile.id ? t('gr.you') : g.owner_name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      )}

      {/* diálogo: criar grupo */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t('gr.create')}</DialogTitle></DialogHeader>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('gr.namePh')} maxLength={80} data-testid="group-name" autoFocus />
          <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder={t('gr.descPh')} maxLength={500} />
          <Button onClick={create} disabled={!form.name.trim()} className="w-full" data-testid="group-create-save">{t('c.create')}</Button>
        </DialogContent>
      </Dialog>

      {/* diálogo: adicionar membros (regras: formador→estudantes/amigos; VIP→amigos) */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{t('gr.addMembers')}</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground">{t('gr.candidatesHint')}</p>
          <Input value={candQ} onChange={(e) => setCandQ(e.target.value)} placeholder={t('fr.searchPh')} />
          <div className="max-h-72 overflow-y-auto space-y-1.5" data-testid="group-candidates">
            {candidates.length === 0 && <p className="text-xs text-muted-foreground text-center py-3">{t('gr.noCandidates')}</p>}
            {candidates.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border p-2.5">
                <ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate"><ProfileLink userId={p.id} username={p.username || null}>{p.full_name}</ProfileLink></p>
                  <p className="text-xs text-muted-foreground truncate">{p.username ? `@${p.username}` : ''}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => addMember(p.id)}>{t('gr.add')}</Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
