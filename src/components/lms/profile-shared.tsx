// Carsai LMS — v2.30: blocos partilhados das páginas de perfil POR ÁREA
// (pedido: "A página de perfil é igual em todas as áreas — deveriam ser
// diferentes, com funcionalidades diferentes"). Este ficheiro concentra:
//   • useProfileCore()      — dados comuns (identidade, pontos, cosméticos, colecções, edição)
//   • ProfileIdentityCard   — cartão de identidade (avatar com moldura, tag, VIP, ranking, capa)
//   • MyCosmeticsSection    — cosméticos comprados com equipar/desequipar
//   • CollectionsSection    — certificados + medalhas
//   • ProfileEditCard       — edição de nome/telefone/bio/avatar + capa do perfil (v2.40)
// Cada área (student.tsx / instructor.tsx / admin.tsx) compõe a SUA página
// com as secções e estatísticas específicas do papel.
'use client'
import React, { useEffect, useState } from 'react'
import { Award, Bell, BellOff, CalendarClock, Check, Copy, Crown, Download, Image as ImageIcon, Loader2, Pencil, RefreshCcw, ShoppingBag, Trash2, Trophy, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { apiUrl, authHeaders } from '@/lib/app-shell'
import { askConfirm } from '@/components/lms/confirm'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useI18n } from '@/lib/i18n'
import { api, fileToBase64, rawFileToBase64, fmtDate, type ProfileLite } from '@/lib/client'
import { useApp } from '@/store/app'
import { Empty, TagChip, UserAvatar, VerifiedBadge, BadgeIcon } from '@/components/lms/shared'
import type { MyCosmetics, ShopItem, Certificate, PathCertificate } from '@/lib/types'

export interface ProfileBadgeRow { code: string; name: string; icon: string; awarded_at: string }

/** Estado + acções comuns a TODAS as páginas de perfil. */
export interface ProfileCore {
  profile: ProfileLite
  form: { full_name: string; phone: string; bio: string; username: string }
  setForm: React.Dispatch<React.SetStateAction<{ full_name: string; phone: string; bio: string; username: string }>>
  avatar: string | null
  setAvatar: (a: string | null) => void
  busy: boolean
  save: () => Promise<void>
  points: number | null
  rank: number | null
  badges: ProfileBadgeRow[]
  mine: MyCosmetics | null
  setMine: (m: MyCosmetics | null) => void
  certs: (Certificate & { course_title?: string })[] | null
  pathCerts: (PathCertificate & { path_title?: string })[] | null
  equipCosmetic: (item: ShopItem, on: boolean) => Promise<void>
  equipping: string | null
}

export function useProfileCore(): ProfileCore | null {
  const { profile, loadSession, loadCosmetics } = useApp()
  const { t } = useI18n()
  const [form, setForm] = useState({ full_name: '', phone: '', bio: '', username: '' })
  const [avatar, setAvatar] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [points, setPoints] = useState<number | null>(null)
  const [rank, setRank] = useState<number | null>(null)
  const [badges, setBadges] = useState<ProfileBadgeRow[]>([])
  const [mine, setMine] = useState<MyCosmetics | null>(null)
  const [certs, setCerts] = useState<(Certificate & { course_title?: string })[] | null>(null)
  const [pathCerts, setPathCerts] = useState<(PathCertificate & { path_title?: string })[] | null>(null)
  const [equipping, setEquipping] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setForm({ full_name: profile.full_name || '', phone: profile.phone || '', bio: profile.bio || '', username: profile.username || '' })
    setAvatar(profile.avatar_base64 || null)
    // gamificação: pontos, posição no ranking e medalhas (silencioso)
    api.view<{ points: number; rank: number; badges: ProfileBadgeRow[] | null }>('my_gamification')
      .then((r) => { setPoints(r.data?.points ?? 0); setRank(r.data?.rank ?? null); setBadges(r.data?.badges || []) })
      .catch(() => { setPoints(null); setBadges([]) })
    // cosméticos comprados (todas as áreas podem ter)
    api.view<MyCosmetics>('my_cosmetics').then((r) => setMine(r.data || null)).catch(() => setMine(null))
    // certificados próprios + título dos cursos (colecções)
    api.data<Certificate>({ op: 'select', table: 'certificates', filters: [{ op: 'eq', col: 'user_id', val: profile.id }], order: { col: 'issued_at', ascending: false } })
      .then(async (r) => {
        const list = (r.data as unknown as Certificate[]) || []
        const ids = [...new Set(list.map((c) => c.course_id))]
        if (ids.length > 0) {
          try {
            const cr = await api.data<{ id: string; title: string }>({ op: 'select', table: 'courses', filters: [{ op: 'in', col: 'id', val: ids }] })
            const byId = new Map(((cr.data as unknown as { id: string; title: string }[]) || []).map((c) => [c.id, c.title]))
            setCerts(list.map((c) => ({ ...c, course_title: byId.get(c.course_id) })))
          } catch { setCerts(list) }
        } else setCerts(list)
      })
      .catch(() => setCerts([]))
    // v2.35: certificados de TRILHA próprios + títulos (colecções)
    api.data<PathCertificate>({ op: 'select', table: 'path_certificates', filters: [{ op: 'eq', col: 'user_id', val: profile.id }], order: { col: 'issued_at', ascending: false } })
      .then(async (r) => {
        const list = (r.data as unknown as PathCertificate[]) || []
        const ids = [...new Set(list.map((c) => c.path_id))]
        if (ids.length > 0) {
          try {
            const pr = await api.data<{ id: string; title: string }>({ op: 'select', table: 'learning_paths', filters: [{ op: 'in', col: 'id', val: ids }] })
            const byId = new Map(((pr.data as unknown as { id: string; title: string }[]) || []).map((p) => [p.id, p.title]))
            setPathCerts(list.map((c) => ({ ...c, path_title: byId.get(c.path_id) })))
          } catch { setPathCerts(list) }
        } else setPathCerts(list)
      })
      .catch(() => setPathCerts([]))
  }, [profile])

  const save = async () => {
    if (!profile) return
    setBusy(true)
    try {
      // v2.39: @username — validado no servidor (formato + unicidade)
      const desired = form.username.trim().toLowerCase()
      if (desired && desired !== (profile.username || '').toLowerCase()) {
        await api.social('username.set', { username: desired })
      }
      const { username: _u, ...rest } = form
      void _u
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: profile.id }], payload: { ...rest, avatar_base64: avatar } })
      await loadSession()
      toast.success(t('c.saved'))
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg.includes('taken') ? t('pr.usernameTaken') : msg.includes('invalid') ? t('pr.usernameInvalid') : e instanceof Error ? e.message : t('c.error'))
    } finally { setBusy(false) }
  }

  const equipCosmetic = async (item: ShopItem, on: boolean) => {
    setEquipping(item.id)
    try {
      await api.shop('equip', item.id, on)
      const r = await api.view<MyCosmetics>('my_cosmetics')
      setMine(r.data || null)
      await loadCosmetics()
      toast.success(on ? t('shop.equipped') : t('shop.unequipped'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setEquipping(null) }
  }

  if (!profile) return null
  return { profile, form, setForm, avatar, setAvatar, busy, save, points, rank, badges, mine, setMine, certs, pathCerts, equipCosmetic, equipping }
}

/** Moldura/tag/capa equipadas (para o avatar, para o nome e para o banner). */
export function equippedOf(mine: MyCosmetics | null): { frame: ShopItem | null; tag: ShopItem | null; cover: ShopItem | null; customCover: string | null; isVip: boolean } {
  const frame = mine?.items.find((i) => i.id === mine?.equipped_frame_id) || null
  const tag = mine?.items.find((i) => i.id === mine?.equipped_tag_id) || null
  const cover = mine?.items.find((i) => i.id === mine?.equipped_cover_id) || null
  // v2.40: capa própria (upload) — o servidor só devolve cover_url a VIP/verificados
  const customCover = mine?.cover_url || null
  const isVip = mine?.vip_until ? new Date(mine.vip_until) > new Date() : false
  return { frame, tag, cover, customCover, isVip }
}

/** v2.40: estilo da capa efectiva (upload próprio tem prioridade sobre a da loja) */
export function coverStyle(mine: MyCosmetics | null): React.CSSProperties | null {
  const { cover, customCover } = equippedOf(mine)
  if (customCover) return { backgroundImage: `url(${customCover})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  if (cover) return cover.media_url
    ? { backgroundImage: `url(${cover.media_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: `linear-gradient(135deg, ${cover.color_from}, ${cover.color_to})` }
  return null
}

/** Cartão de identidade comum + slot para as estatísticas da área. */
export function ProfileIdentityCard({ core, stats }: { core: ProfileCore; stats?: React.ReactNode }) {
  const { t } = useI18n()
  const { frame, tag, isVip } = equippedOf(core.mine)
  const cover = coverStyle(core.mine)
  return (
    <Card className="py-0 overflow-hidden"><CardContent className="p-6">
      {/* v2.40: capa (banner) do perfil — loja ou upload próprio (VIP/verificados) */}
      {cover && <div className="-m-6 mb-5 h-24 sm:h-28" style={cover} aria-hidden data-testid="profile-cover" />}
      <div className="flex flex-wrap items-center gap-4">
        <UserAvatar src={core.avatar} name={core.profile.full_name} rounded="rounded-2xl" className="w-16 h-16 text-2xl" frame={frame ? { color_from: frame.color_from, color_to: frame.color_to, shape: frame.shape, animation: frame.animation, media_url: frame.media_url } : null} />
        {/* v2.89: min-w-[10rem] — igual ao perfil público: sem largura mínima, a coluna
            do nome colapsava para o sobrante (13px) e o texto ficava em vertical */}
        <div className="flex-1 min-w-[10rem]">
          <p className="font-bold text-lg flex items-center gap-2 flex-wrap">
            <span className="truncate">{core.profile.full_name}</span>
            {tag && <TagChip tag={{ name: tag.name, icon: tag.icon, color_from: tag.color_from, color_to: tag.color_to, shape: tag.shape, animation: tag.animation, media_url: tag.media_url, text_color: tag.text_color }} />}
            {isVip && <Badge className="bg-gradient-to-r from-amber-400 to-yellow-500 text-black">VIP ✓</Badge>}
            {/* v2.31: selo de verificação KYC (formadores) */}
            {core.profile.role === 'instructor' && <VerifiedBadge verified={core.profile.verified} unverified />}
          </p>
          <p className="text-sm text-muted-foreground truncate">
            {core.profile.username && <button className="text-orange-600 hover:underline font-medium" onClick={() => useApp.getState().navigate(`u/${core.profile.username}`)}>{`@${core.profile.username}`}</button>}
            {' · '}{core.profile.email} · {t(`r.${core.profile.role}`)}
          </p>
          {isVip && core.mine?.vip_until && <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">{t('pf.vipUntil').replace('{date}', fmtDate(core.mine.vip_until))}</p>}
          {core.rank !== null && <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1"><Trophy className="w-3.5 h-3.5 text-amber-500" /> {t('pf.rank')}: #{core.rank}</p>}
        </div>
      </div>
      {stats && <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-5" data-testid="profile-stats">{stats}</div>}
    </CardContent></Card>
  )
}

/** pré-visualização de um cosmético (moldura/tag/capa/VIP). */
export function cosmeticPreview(item: ShopItem): React.ReactNode {
  if (item.kind === 'frame') return <UserAvatar name="C" className="w-12 h-12 text-lg" frame={{ color_from: item.color_from, color_to: item.color_to, shape: item.shape, animation: item.animation, media_url: item.media_url }} />
  if (item.kind === 'tag') return <TagChip tag={{ name: item.name, icon: item.icon, color_from: item.color_from, color_to: item.color_to, shape: item.shape, animation: item.animation, media_url: item.media_url, text_color: item.text_color }} className="text-xs px-3 py-1" />
  if (item.kind === 'cover') {
    // v2.40: miniatura da capa (imagem ou gradiente)
    return (
      <div className="h-14 w-28 rounded-lg overflow-hidden border">
        {item.media_url
          ? <img src={item.media_url} alt={item.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${item.color_from}, ${item.color_to})` }} />}
      </div>
    )
  }
  return <span className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center"><Crown className="w-6 h-6 text-black/70" /></span>
}

/** Secção "Os meus cosméticos" com equipar/desequipar. */
export function MyCosmeticsSection({ core, shopHref }: { core: ProfileCore; shopHref?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const mine = core.mine
  return (
    <section data-testid="profile-cosmetics">
      <h2 className="font-semibold text-lg mb-3 flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-orange-500" /> {t('pf.cosmetics')}</h2>
      {mine && mine.items.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {mine.items.map((item) => {
            const equipped = item.kind === 'tag' ? mine.equipped_tag_id === item.id : item.kind === 'frame' ? mine.equipped_frame_id === item.id : item.kind === 'cover' ? mine.equipped_cover_id === item.id : false
            return (
              <Card key={item.id} className="py-0">
                <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                  {cosmeticPreview(item)}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{item.icon} {item.name}</p>
                    <p className="text-[11px] text-muted-foreground">{t(`shop.kind_${item.kind}`)}{item.category ? ` · ${item.category}` : ''}</p>
                  </div>
                  {item.kind === 'vip' ? (
                    <Badge variant="outline" className="text-amber-600 border-amber-500/40">{t('pf.vipActive')}</Badge>
                  ) : equipped ? (
                    <Button variant="outline" size="sm" className="w-full" onClick={() => void core.equipCosmetic(item, false)} disabled={core.equipping === item.id} data-testid={`profile-unequip-${item.id}`}>
                      {core.equipping === item.id ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Check className="w-4 h-4 mr-1.5 text-emerald-600" />} {t('shop.equipped')}
                    </Button>
                  ) : (
                    <Button size="sm" className="w-full" onClick={() => void core.equipCosmetic(item, true)} disabled={core.equipping === item.id} data-testid={`profile-equip-${item.id}`}>
                      {core.equipping === item.id ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : null} {t('shop.equip')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Empty icon={ShoppingBag} title={t('pf.cosmeticsEmpty')}
          action={shopHref ? <Button onClick={() => navigate(shopHref)}>{t('pf.goShop')}</Button> : undefined} />
      )}
    </section>
  )
}

/** Secção "Colecções" — certificados (cursos + trilhas) + medalhas. */
export function CollectionsSection({ certs, pathCerts, badges, empty, verifyRoute = 'verify' }: {
  certs: (Certificate & { course_title?: string })[] | null
  pathCerts?: (PathCertificate & { path_title?: string })[] | null
  badges: ProfileBadgeRow[]
  empty?: boolean
  verifyRoute?: string
}) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const hasCerts = (certs?.length ?? 0) > 0
  const hasPathCerts = (pathCerts?.length ?? 0) > 0
  const isEmpty = empty ?? (!hasCerts && !hasPathCerts && badges.length === 0)
  return (
    <section data-testid="profile-collections">
      <h2 className="font-semibold text-lg mb-3 flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500" /> {t('pf.collections')}</h2>
      {isEmpty ? <Empty icon={Trophy} title={t('pf.noCollections')} /> : (
        <div className="space-y-4">
          {hasCerts && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{t('n.certificates')} ({certs!.length})</p>
              {certs!.map((c) => (
                <Card key={c.id} className="py-0">
                  <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0"><Award className="w-5 h-5" /></span>
                    <div className="flex-1 min-w-40">
                      <p className="text-sm font-medium line-clamp-1">{c.course_title || '—'}</p>
                      <p className="text-xs text-muted-foreground font-mono">{t('st.certSerial')}: {c.serial} · {fmtDate(c.issued_at)}</p>
                    </div>
                    <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigate(verifyRoute, { serial: c.serial })}>{t('verify.btn')}</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {hasPathCerts && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{t('pf.pathCerts')} ({pathCerts!.length})</p>
              {pathCerts!.map((c) => (
                <Card key={c.id} className="py-0">
                  <CardContent className="p-3.5 flex flex-wrap items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0"><Trophy className="w-5 h-5" /></span>
                    <div className="flex-1 min-w-40">
                      <p className="text-sm font-medium line-clamp-1">{c.path_title || '—'}</p>
                      <p className="text-xs text-muted-foreground font-mono">{t('st.certSerial')}: {c.serial} · {fmtDate(c.issued_at)}</p>
                    </div>
                    {/* v2.51 — T-3: PDF do certificado de trilha */}
                    <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigate(`certificate/path/${encodeURIComponent(c.serial)}`)} data-testid="profile-path-cert-pdf">
                      <Download className="w-3.5 h-3.5 mr-1" /> PDF
                    </Button>
                    <Button size="sm" variant="outline" className="shrink-0" onClick={() => navigate(verifyRoute, { serial: c.serial })}>{t('verify.btn')}</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          {badges.length > 0 && (
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">{t('gm.myBadges')} ({badges.length})</p>
              <div className="flex flex-wrap gap-2">
                {/* v2.42.1: ícone REAL da medalha (o banco guarda o nome Lucide —
                    antes renderizava o texto cru tipo "star Primeiros Passos") */}
                {badges.map((b) => (
                  <span key={b.code} className="inline-flex items-center gap-1.5 rounded-full border bg-secondary/40 px-3 py-1.5 text-xs font-medium">
                    <BadgeIcon icon={b.icon} className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {b.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/** util: chave VAPID base64url → Uint8Array (applicationServerKey). */
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const output = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i)
  return output
}

/** v2.35: cartão de notificações push (Web Push/VAPID) — visível em todas as áreas.
 *  Registra o service worker (/sw.js), subscreve e envia a subscrição ao servidor. */
export function PushCard() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [state, setState] = useState<'checking' | 'unsupported' | 'off' | 'on' | 'busy'>('checking')
  const [vapidMissing, setVapidMissing] = useState(false)

  useEffect(() => {
    const check = async () => {
      try {
        if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window)) {
          setState('unsupported'); return
        }
        const reg = await navigator.serviceWorker.getRegistration('/sw.js')
        const sub = reg ? await reg.pushManager.getSubscription() : null
        setState(sub ? 'on' : 'off')
      } catch { setState('off') }
    }
    void check()
  }, [])

  const enable = async () => {
    setState('busy')
    try {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') { setState('off'); toast.error(t('push.denied')); return }
      const pub = String(settings.push_vapid_public || '')
      if (!pub) { setVapidMissing(true); setState('off'); toast.error(t('push.needVapid')); return }
      const reg = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(pub) })
      }
      const j = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } }
      const platform = /android/i.test(navigator.userAgent) ? 'android' : 'web'
      await api.notifications('register_push', { endpoint: j.endpoint, keys: j.keys, platform })
      setState('on')
      toast.success(t('push.enabled'))
    } catch (e) {
      setState('off')
      toast.error(e instanceof Error ? e.message : t('c.error'))
    }
  }

  const disable = async () => {
    setState('busy')
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js')
      const sub = reg ? await reg.pushManager.getSubscription() : null
      if (sub) await sub.unsubscribe()
      setState('off')
      toast.success(t('push.disabled'))
    } catch { setState('off') }
  }

  const isBusy = state === 'busy'
  return (
    <Card className="py-0" data-testid="profile-push"><CardContent className="p-6 space-y-3">
      <h2 className="font-semibold flex items-center gap-2"><Bell className="w-4 h-4 text-orange-500" /> {t('push.title')}</h2>
      <p className="text-sm text-muted-foreground">{t('push.hint')}</p>
      {state === 'checking' ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> {t('c.loading')}</p>
      ) : state === 'unsupported' ? (
        <p className="text-sm text-muted-foreground flex items-center gap-2"><BellOff className="w-4 h-4" /> {t('push.unsupported')}</p>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {state === 'on' ? (
            <>
              <Badge className="bg-emerald-600 text-white border-0">{t('push.on')}</Badge>
              <Button variant="outline" size="sm" onClick={() => void disable()} disabled={isBusy}>{t('push.disable')}</Button>
            </>
          ) : (
            <>
              <Button size="sm" onClick={() => void enable()} disabled={isBusy} data-testid="push-enable">
                {isBusy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Bell className="w-4 h-4 mr-2" />} {t('push.enable')}
              </Button>
              {vapidMissing && <p className="text-xs text-muted-foreground">{t('push.needVapidHint')}</p>}
            </>
          )}
        </div>
      )}
    </CardContent></Card>
  )
}

/** Cartão "Editar perfil" (comum a todas as áreas) + cartão de push (v2.35). */
export function ProfileEditCard({ core, shopHref }: { core: ProfileCore; shopHref?: string }) {
  const { t } = useI18n()
  const { navigate, loadCosmetics } = useApp()
  const [coverBusy, setCoverBusy] = useState(false)
  // v2.40: capa própria (upload) permitida APENAS a VIP activos, verificados e admin
  const { isVip } = equippedOf(core.mine)
  const canUploadCover = isVip || !!core.profile.verified || core.profile.role === 'admin'

  const uploadCover = async (f: File | null) => {
    if (!f || !core.profile) return
    if (!/^(image\/(png|jpeg|webp|gif))$/.test(f.type)) { toast.error(t('pf.coverInvalid')); return }
    // GIF animado não pode passar pelo canvas (perdia a animação) — limite directo
    const isGif = f.type === 'image/gif'
    if (isGif && f.size > 1_500_000) { toast.error(t('pf.coverTooBig')); return }
    setCoverBusy(true)
    try {
      const data = isGif ? await rawFileToBase64(f) : await fileToBase64(f, 1024)
      if (!isGif && data.length > 2_000_000) { toast.error(t('pf.coverTooBig')); return }
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: core.profile.id }], payload: { cover_url: data } })
      const r = await api.view<MyCosmetics>('my_cosmetics')
      core.setMine(r.data || null)
      await loadCosmetics()
      toast.success(t('c.saved'))
    } catch (e) {
      const msg = e instanceof Error ? e.message : ''
      toast.error(msg.includes('cover_requires_vip') ? t('pf.coverVipOnly') : e instanceof Error ? e.message : t('c.error'))
    } finally { setCoverBusy(false) }
  }

  const removeCover = async () => {
    if (!core.profile) return
    setCoverBusy(true)
    try {
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: core.profile.id }], payload: { cover_url: null } })
      const r = await api.view<MyCosmetics>('my_cosmetics')
      core.setMine(r.data || null)
      await loadCosmetics()
      toast.success(t('c.saved'))
    } catch { toast.error(t('c.error')) } finally { setCoverBusy(false) }
  }

  const currentCover = coverStyle(core.mine)

  return (
    <div className="space-y-5">
    <Card className="py-0"><CardContent className="p-6 space-y-4">
      <h2 className="font-semibold flex items-center gap-2"><Pencil className="w-4 h-4 text-muted-foreground" /> {t('pf.editProfile')}</h2>
      <div className="flex items-center gap-4">
        <UserAvatar src={core.avatar} name={core.form.full_name} rounded="rounded-2xl" className="w-14 h-14 text-xl" />
        <label className="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
          <Upload className="w-4 h-4" /> {t('c.avatar')}
          <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) core.setAvatar(await fileToBase64(f, 300)) }} />
        </label>
      </div>
      {/* v2.40: capa (banner) do perfil — VIP/verificados carregam imagem ou GIF;
          os restantes escolhem/compram capas na loja */}
      <div data-testid="profile-cover-edit">
        <Label className="flex items-center gap-1.5"><ImageIcon className="w-3.5 h-3.5" /> {t('pf.cover')}</Label>
        <div className="mt-2 h-24 rounded-xl border bg-secondary relative overflow-hidden">
          {currentCover
            ? <div className="absolute inset-0" style={currentCover} />
            : <div className="absolute inset-0 flex items-center justify-center text-muted-foreground"><ImageIcon className="w-6 h-6" /></div>}
          {coverBusy && <div className="absolute inset-0 bg-background/60 flex items-center justify-center"><Loader2 className="w-5 h-5 animate-spin" /></div>}
        </div>
        {canUploadCover ? (
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <label className="flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer hover:bg-secondary/50 text-sm">
              <Upload className="w-4 h-4" /> {t('pf.coverUpload')}
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.currentTarget.value = ''; void uploadCover(f || null) }} />
            </label>
            {core.mine?.cover_url && (
              <Button variant="outline" size="sm" onClick={() => void removeCover()} disabled={coverBusy}>
                <Trash2 className="w-4 h-4 mr-1.5" /> {t('pf.coverRemove')}
              </Button>
            )}
            <p className="text-xs text-muted-foreground">{t('pf.coverVipHint')}</p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground mt-2">
            {t('pf.coverHint')}{' '}
            {shopHref && <button className="text-orange-600 hover:underline font-medium" onClick={() => navigate(shopHref)}>{t('pf.goShop')}</button>}
          </p>
        )}
      </div>
      <div><Label>{t('c.name')}</Label><Input value={core.form.full_name} onChange={(e) => core.setForm((f) => ({ ...f, full_name: e.target.value }))} className="mt-1.5" /></div>
      {/* v2.39: @username público — usado em /u/<username>, menções e amizades */}
      <div>
        <Label>{t('pr.username')}</Label>
        <Input value={core.form.username} onChange={(e) => core.setForm((f) => ({ ...f, username: e.target.value.toLowerCase() }))} placeholder={t('pr.usernamePh')} className="mt-1.5" data-testid="profile-username" maxLength={24} />
        <p className="text-xs text-muted-foreground mt-1">{t('pr.usernameHint')}</p>
      </div>
      <div><Label>{t('c.email')}</Label><Input value={core.profile.email} disabled className="mt-1.5 opacity-60" /></div>
      <div><Label>{t('c.phone')}</Label><Input value={core.form.phone} onChange={(e) => core.setForm((f) => ({ ...f, phone: e.target.value }))} className="mt-1.5" /></div>
      <div><Label>{t('c.bio')}</Label><Textarea rows={3} value={core.form.bio} onChange={(e) => core.setForm((f) => ({ ...f, bio: e.target.value }))} className="mt-1.5" /></div>
      <Button onClick={() => void core.save()} disabled={core.busy} className="w-full"><Check className="w-4 h-4 mr-2" /> {t('c.save')}</Button>
    </CardContent></Card>
    {/* v2.35: notificações push (Web Push/VAPID) — comum a todas as áreas */}
    <PushCard />
    {/* v2.54 — W-4: preferência de digest (semanal/mensal/desligado) */}
    <DigestPrefCard />
    {/* v2.55 — X-1/X-5: gestão do token WebCal (copiar/revogar) — TODAS as áreas */}
    <WebCalCard />
    </div>
  )
}

// ─── v2.55 — X-1/X-5: cartão WebCal (todas as áreas) ─────────────
// Copiar o URL de subscrição pessoal e REVOGAR o token (gera outro; o URL
// antigo deixa de funcionar). O feed inclui os cursos em que o utilizador
// está inscrito E os que leciona (X-5). Só o requisito da sessão consegue revogar.
export function WebCalCard() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [busy, setBusy] = useState<'copy' | 'reset' | null>(null)
  if (!profile) return null
  const copyUrl = async () => {
    setBusy('copy')
    try {
      const r = await fetch(apiUrl('/api/ics?info=1'), { headers: authHeaders() })
      const j = await r.json()
      if (!r.ok || !j.url) throw new Error(j.error || `HTTP ${r.status}`)
      await navigator.clipboard.writeText(String(j.url))
      toast.success(t('cal.webcalOk'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(null) }
  }
  const resetToken = async () => {
    const ok = await askConfirm({ title: t('pf.webcalReset'), message: t('pf.webcalResetMsg'), danger: true, confirmText: t('pf.webcalReset') })
    if (!ok) return
    setBusy('reset')
    try {
      const r = await fetch(apiUrl('/api/ics?reset=1'), { headers: authHeaders() })
      const j = await r.json()
      if (!r.ok || !j.url) throw new Error(j.error || `HTTP ${r.status}`)
      try { await navigator.clipboard.writeText(String(j.url)) } catch { /* clipboard pode falhar — o toast explica */ }
      toast.success(t('pf.webcalResetOk'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(null) }
  }
  return (
    <Card className="py-0" data-testid="pf-webcal">
      <CardContent className="p-4 space-y-2">
        <h2 className="font-semibold text-sm flex items-center gap-2"><CalendarClock className="w-4 h-4 text-emerald-500" /> {t('pf.webcalT')}</h2>
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void copyUrl()} data-testid="pf-webcal-copy">
            <Copy className="w-4 h-4 mr-1.5" /> {t('pf.webcalCopy')}
          </Button>
          <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" disabled={!!busy} onClick={() => void resetToken()} data-testid="pf-webcal-reset">
            <RefreshCcw className="w-4 h-4 mr-1.5" /> {t('pf.webcalReset')}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t('pf.webcalHint')}</p>
      </CardContent>
    </Card>
  )
}

// ─── v2.54 — W-4: preferência de digest ──────────────────────────
// Uma linha em user_prefs (user_id PK): o cron semanal entrega a quem escolheu
// 'weekly', a corrida mensal (dia 1, ?mode=monthly) a quem escolheu 'monthly'
// e 'off' nunca recebe. Sem linha, continua semanal — compatível com todas as
// contas antigas. ics_token NUNCA vem daqui (só a BD gera, via /api/ics?info=1).
export function DigestPrefCard() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [freq, setFreq] = useState('weekly')
  const [loaded, setLoaded] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!profile) return
    api.data<{ digest_freq: string }[]>({ op: 'select', table: 'user_prefs', filters: [{ op: 'eq', col: 'user_id', val: profile.id }], limit: 1 })
      .then((r) => { if (r.data?.[0]?.digest_freq) setFreq(r.data[0].digest_freq); setLoaded(true) })
      .catch(() => setLoaded(true))
  }, [profile])
  const saveFreq = async (v: string) => {
    setFreq(v)
    setBusy(true)
    try {
      await api.data({ op: 'upsert', table: 'user_prefs', payload: { digest_freq: v } })
      toast.success(t('c.saved'))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  if (!profile) return null
  const opts = ['weekly', 'monthly', 'off'] as const
  return (
    <Card className="py-0" data-testid="pf-digest">
      <CardContent className="p-4 space-y-2">
        <h2 className="font-semibold text-sm flex items-center gap-2"><Bell className="w-4 h-4 text-orange-500" /> {t('pf.digestPref')}</h2>
        <div className="flex gap-2 flex-wrap">
          {opts.map((o) => (
            <Button key={o} size="sm" variant={freq === o ? 'default' : 'outline'} disabled={!loaded || busy} onClick={() => void saveFreq(o)} data-testid={`pf-digest-${o}`}>
              {t(o === 'weekly' ? 'pf.digestWeekly' : o === 'monthly' ? 'pf.digestMonthly' : 'pf.digestOff')}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{t('pf.digestHint')}</p>
      </CardContent>
    </Card>
  )
}
