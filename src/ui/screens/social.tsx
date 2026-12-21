// Carsai LMS — social: amigos, grupos e perfil público
'use client'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDateTime } from '@/ui/data'
import { Btn, Chip, Empty, Loading, Panel, Field, Input, Avatar, Tabs, cx } from '@/ui/pieces'
import { UserPlus, Users, Check, X, MessageSquare } from 'lucide-react'

/* ─── amigos ─── */
export function FriendsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [friends, setFriends] = useState<Array<{ id: string; username?: string; name: string; avatar?: string | null; points?: number }>>([])
  const [requests, setRequests] = useState<Array<{ id: string; name: string; username?: string; avatar?: string | null }>>([])
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<Array<{ id: string; username?: string; name: string }>>([])
  const [loading, setLoading] = useState(true)
  const load = () => {
    Promise.all([
      api.view<typeof friends>('my_friends'),
      api.view<typeof requests>('friend_requests'),
    ]).then(([a, b]) => { setFriends((a.data as typeof friends) || []); setRequests((b.data as typeof requests) || []) })
      .catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const find = async () => {
    if (search.trim().length < 2) { setFound([]); return }
    try {
      const r = await api.view<typeof found>('users_lookup', { q: search.trim() })
      setFound(((r.data as unknown as typeof found) || []).filter((u) => u.id !== profile?.id))
    } catch { setFound([]) }
  }
  const invite = async (id: string) => {
    try {
      await api.social('friend_request', { user_id: id })
      toast.success(t('fr.sent') || 'Pedido enviado')
      setFound(found.filter((u) => u.id !== id))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const accept = async (id: string) => {
    try { await api.social('friend_accept', { request_id: id }); load() } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const decline = async (id: string) => {
    try { await api.social('friend_decline', { request_id: id }); load() } catch { /* ignore */ }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.friends')}</span><h1 className="t-h1">{t('fr.title') || 'Amigos'}</h1></div></div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', alignItems: 'start' }}>
        <div className="stack" style={{ gap: 20 }}>
          {requests.length > 0 && (
            <Panel title={t('fr.requests') || 'Pedidos'}>
              {requests.map((r) => (
                <div key={r.id} className="list-row">
                  <Avatar name={r.name} src={r.avatar} tone="lav" />
                  <div className="grow"><b style={{ fontSize: '0.9rem' }}>{r.name}</b></div>
                  <Btn v="out" sm onClick={() => void accept(r.id)} icon={<Check size={13} />} aria-label="aceitar">{''}</Btn>
                  <Btn v="danger" sm onClick={() => void decline(r.id)} icon={<X size={13} />} aria-label="recusar">{''}</Btn>
                </div>
              ))}
            </Panel>
          )}
          <Panel title={t('fr.list') || 'Os meus amigos'}>
            {friends.length === 0 ? <Empty title={t('fr.none') || 'Ainda sem amigos'} body={t('fr.hint') || 'Procura pelo nome e envia um pedido.'} icon={<Users size={26} />} /> : (
              friends.map((f) => (
                <a key={f.id} className="list-row" href={urlFor(`u/${f.username || f.id}`)}
                  onClick={(e) => { e.preventDefault(); window.location.assign(urlFor(`u/${f.username || f.id}`)) }}>
                  <Avatar name={f.name} src={f.avatar} />
                  <div className="grow"><b style={{ fontSize: '0.9rem' }}>{f.name}</b></div>
                  {typeof f.points === 'number' && <span className="t-tiny">{f.points} pts</span>}
                </a>
              ))
            )}
          </Panel>
        </div>
        <Panel title={t('fr.find') || 'Encontrar estudantes'}>
          <div className="row" style={{ gap: 8 }}>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('fr.searchPh') || 'Nome ou @utilizador'} onKeyDown={(e) => { if (e.key === 'Enter') void find() }} />
            <Btn v="ink" sm onClick={() => void find()} icon={<UserPlus size={13} />} aria-label="procurar">{''}</Btn>
          </div>
          <div className="stack mt-3" style={{ gap: 6 }}>
            {found.map((u) => (
              <div key={u.id} className="list-row">
                <Avatar name={u.name} tone="coral" size={28} />
                <div className="grow"><b style={{ fontSize: '0.88rem' }}>{u.name}</b></div>
                <Btn v="out" sm onClick={() => void invite(u.id)}>{t('fr.invite') || 'Convidar'}</Btn>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  )
}

/* ─── grupos ─── */
export function GroupsPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [mine, setMine] = useState<Array<{ id: string; name: string; members_count?: number; role?: string }>>([])
  const [all, setAll] = useState<Array<{ id: string; name: string; description?: string; members_count?: number; member?: boolean }>>([])
  const [loading, setLoading] = useState(true)
  const [openId, setOpenId] = useState<string | null>(null)
  const [msgs, setMsgs] = useState<Array<{ id: string; body: string; user_name?: string; created_at?: string; user_id?: string }>>([])
  const [draft, setDraft] = useState('')
  const load = () => {
    Promise.all([api.view<typeof mine>('my_groups'), api.view<typeof all>('groups_public')])
      .then(([a, b]) => { setMine((a.data as typeof mine) || []); setAll((b.data as unknown as typeof all) || []) })
      .catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  useEffect(() => {
    if (!openId) { setMsgs([]); return }
    api.view<typeof msgs>('group_messages', { group_id: openId }).then((r) => setMsgs((r.data as typeof msgs) || [])).catch(() => setMsgs([]))
  }, [openId])
  const join = async (g: { id: string; member?: boolean; name?: string }) => {
    try {
      await api.social(g.member ? 'group_leave' : 'group_join', { group_id: g.id })
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  const send = async () => {
    const body = draft.trim()
    if (!body || !openId || !profile) return
    setDraft('')
    try {
      await api.social('group_message', { group_id: openId, body })
      const r = await api.view<typeof msgs>('group_messages', { group_id: openId })
      setMsgs((r.data as typeof msgs) || [])
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }
  if (loading) return <Loading />
  return (
    <>
      <div className="page-head"><div><span className="t-meta">{t('n.groups')}</span><h1 className="t-h1">{t('grp.title') || 'Grupos'}</h1></div></div>
      <div className="grid m-stack" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', alignItems: 'start' }}>
        <Panel title={t('grp.discover') || 'Descobrir'}>
          {all.length === 0 ? <Empty title={t('grp.none') || 'Sem grupos públicos'} icon={<Users size={26} />} /> : all.map((g) => (
            <div key={g.id} className="list-row">
              <div className="grow">
                <b style={{ fontSize: '0.92rem' }}>{g.name}</b>
                {g.description && <div className="t-tiny">{g.description}</div>}
                <div className="t-tiny">{g.members_count ?? 0} {t('grp.members') || 'membros'}</div>
              </div>
              {g.member
                ? <Btn v="out" sm onClick={() => setOpenId(g.id)}>{t('grp.open') || 'Abrir'}</Btn>
                : <Btn v="coral" sm onClick={() => void join(g)}>{t('grp.join') || 'Entrar'}</Btn>}
            </div>
          ))}
        </Panel>
        <Panel title={t('grp.chat') || 'Conversa do grupo'}>
          {openId ? (
            <>
              <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, padding: 4 }}>
                {msgs.map((m) => (
                  <div key={m.id} style={{ alignSelf: m.user_id === profile?.id ? 'flex-end' : 'flex-start', maxWidth: '80%', background: m.user_id === profile?.id ? 'var(--ink)' : 'var(--paper-sunken)', color: m.user_id === profile?.id ? 'var(--on-ink)' : 'var(--ink-soft)', padding: '8px 12px', borderRadius: 4, fontSize: '0.88rem' }}>
                    {m.user_id !== profile?.id && <b className="t-tiny" style={{ display: 'block' }}>{m.user_name}</b>}
                    {m.body}
                  </div>
                ))}
                {msgs.length === 0 && <p className="t-small">—</p>}
              </div>
              <div className="row mt-3" style={{ gap: 8 }}>
                <input className="input grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('msg.ph')} onKeyDown={(e) => { if (e.key === 'Enter') void send() }} />
                <Btn v="coral" sm onClick={() => void send()}>{t('c.send')}</Btn>
              </div>
            </>
          ) : <p className="t-small">{t('grp.pick') || 'Entra num grupo para conversar.'}</p>}
        </Panel>
      </div>
    </>
  )
}

/* ─── perfil público ─── */
export function PublicProfilePage({ username }: { username: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [p, setP] = useState<{ id?: string; full_name?: string; username?: string; title?: string | null; bio?: string | null; avatar?: string | null; points?: number; completed?: number; badges?: string[] } | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api.view<typeof p>('public_profile', { username }).then((r) => setP(r.data as typeof p)).catch(() => setP(null)).finally(() => setLoading(false))
  }, [username])
  if (loading) return <Loading />
  if (!p) return <div className="area-content"><Empty title={t('pf.notFound') || 'Perfil não encontrado'} action={<Btn v="out" onClick={() => navigate('home')}>{t('c.back')}</Btn>} /></div>
  return (
    <div className="area-content" style={{ margin: '0 auto' }}>
      <div className="card card-pad" style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="row" style={{ gap: 16 }}>
          <Avatar name={p.full_name} src={p.avatar} size={56} tone="lav" />
          <div>
            <h1 className="t-h2">{p.full_name}</h1>
            {p.title && <div className="t-small">{p.title}</div>}
            <div className="t-tiny">@{p.username || username}</div>
          </div>
        </div>
        {p.bio && <p className="t-body mt-3">{p.bio}</p>}
        <div className="row mt-3" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Chip>{p.points ?? 0} pts</Chip>
          <Chip tone="olive">{p.completed ?? 0} {t('st.completedCount') || 'concluídos'}</Chip>
          {(p.badges || []).slice(0, 4).map((b) => <Chip key={b} tone="amber">{b}</Chip>)}
        </div>
      </div>
    </div>
  )
}

void Tabs
void Field
void MessageSquare
void cx
