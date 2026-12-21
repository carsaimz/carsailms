// Carsai LMS — v2.18: Loja (tags, molduras de avatar, VIP) — comprada com pontos
// v2.29: abas por tipo com itens únicos + filtros (pesquisa, categoria, raridade,
// animados, possuídos, compráveis) e ordenação. ShopAdmin ganhou categoria.
// ShopPage (/student/shop): saldo, catálogo em abas, comprar, equipar/desequipar
// ShopAdmin (/admin/shop): CRUD de itens + atribuição manual a utilizadores
// v3 redesign: Sistema «SELO & ARCO» — saldo em painel com selo, artigos em
// cartões de papel com janela em arco, filtros em painel. Lógica intocada.
'use client'
import React, { useCallback, useEffect, useState } from 'react'
import { ShoppingBag, Coins, Crown, Tag, Frame, Check, Plus, Trash2, Pencil, Sparkles, Loader2, Search, Wand2, ArrowUpDown, Gem, Image as ImageIcon, Gift } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { UserAvatar, TagChip, Loading } from '@/components/lms/shared'
// v3 redesign: entrada do cabeçalho com Reveal3D
import { Reveal3D } from '@/components/motion'
import { cn } from '@/lib/utils'
import type { ShopItem, ShopKind, ShopRarity, MyCosmetics } from '@/lib/types'
import { askConfirm } from '@/components/lms/confirm'

const RARITY_STYLES: Record<ShopRarity, string> = {
  common: 'bg-stone-500/15 text-stone-600 dark:text-stone-300',
  rare: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
  epic: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
  legendary: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
}

const RARITY_ORDER: Record<ShopRarity, number> = { common: 0, rare: 1, epic: 2, legendary: 3 }

// v2.53 — V-3: pacotes de cosméticos (2–3 itens por preço único com desconto)
type ShopBundle = { id: string; name: string; description: string; icon: string; price_points: number; items_total: number; savings: number; items: { id: string; name: string; icon: string; kind: string; rarity: string }[] }
type ShopBundleRow = { id: string; name: string; description: string | null; icon: string | null; price_points: number; is_active: boolean; item_ids: string[] }
const EMPTY_BUNDLE = { name: '', description: '', icon: '📦', price_points: 0, is_active: true, item_ids: [] as string[] }

// ─── Estado vazio da casa: selo em contorno sobre papel ──────
function SealEmpty({ icon: Icon = ShoppingBag, title, action }: { icon?: React.ComponentType<{ className?: string }>; title: string; action?: React.ReactNode }) {
  return (
    <div className="arch-card carsai-texture-bg flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="seal-outline h-16 w-16"><Icon className="h-7 w-7" /></span>
      <p className="max-w-sm text-sm text-muted-foreground">{title}</p>
      {action}
    </div>
  )
}

/** Pré-visualização do item (tag / moldura / capa / VIP) */
function ItemPreview({ item }: { item: ShopItem }) {
  if (item.kind === 'frame') {
    // v2.26: pré-visualização com forma/animação/GIF reais
    return (
      <div className="flex items-center justify-center py-4">
        <UserAvatar
          name="C"
          className="w-14 h-14 text-lg"
          frame={{ color_from: item.color_from, color_to: item.color_to, shape: item.shape, animation: item.animation, media_url: item.media_url }}
        />
      </div>
    )
  }
  if (item.kind === 'cover') {
    // v2.40: pré-visualização da capa — miniatura do banner (imagem ou gradiente
    // FUNCIONAL: as cores mostradas são as do produto, não decoração)
    return (
      <div className="py-2">
        <div className="h-16 rounded-xl overflow-hidden border bg-secondary relative">
          {item.media_url
            ? <img src={item.media_url} alt={item.name} className="w-full h-full object-cover" />
            : <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${item.color_from}, ${item.color_to})` }} />}
        </div>
      </div>
    )
  }
  if (item.kind === 'tag') {
    return (
      <div className="flex items-center justify-center py-5">
        <TagChip
          tag={{ name: item.name, icon: item.icon, color_from: item.color_from, color_to: item.color_to, shape: item.shape, animation: item.animation, media_url: item.media_url, text_color: item.text_color }}
          className="text-xs px-3 py-1"
        />
      </div>
    )
  }
  return (
    <div className="flex items-center justify-center py-4">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-[color:var(--gold)]">
        <Crown className="h-7 w-7 text-[color:var(--ink)]" />
      </span>
    </div>
  )
}

export function ShopPage() {
  const { t } = useI18n()
  const { profile, cosmetics, loadCosmetics } = useApp()
  const [items, setItems] = useState<ShopItem[] | null>(null)
  const [points, setPoints] = useState<number | null>(null)
  const [mine, setMine] = useState<MyCosmetics | null>(cosmetics)
  const [busyId, setBusyId] = useState<string | null>(null)
  // v2.53 — V-3: pacotes da loja
  const [bundles, setBundles] = useState<ShopBundle[] | null>(null)
  const [busyBundle, setBusyBundle] = useState<string | null>(null)
  // v2.29: abas + filtros (cada aba mostra só o seu tipo — sem duplicações)
  const [tab, setTab] = useState<ShopKind>('tag')
  const [q, setQ] = useState('')
  const [rarity, setRarity] = useState('all')
  const [category, setCategory] = useState('all')
  // v2.51 — B-2: filtro por coleção (edições limitadas/sazonais)
  const [collection, setCollection] = useState('all')
  const [sort, setSort] = useState('price_asc')
  const [animOnly, setAnimOnly] = useState(false)
  const [ownedOnly, setOwnedOnly] = useState(false)
  const [affordable, setAffordable] = useState(false)
  // v2.31: mais filtros — forma, GIF, intervalo de preço, novidades
  const [shapeF, setShapeF] = useState('all')
  const [gifOnly, setGifOnly] = useState(false)
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')

  const load = useCallback(async () => {
    try {
      const [it, pt, mc, st] = await Promise.all([
        api.data<ShopItem>({ op: 'select', table: 'shop_items', filters: [{ op: 'eq', col: 'is_active', val: true }], order: { col: 'price_points', ascending: true } }),
        api.data<{ points: number }>({ op: 'select', table: 'user_points', filters: [{ op: 'eq', col: 'user_id', val: profile?.id || '' }], single: true }),
        api.view<MyCosmetics>('my_cosmetics'),
        api.view<{ item_id: string; sold: number }[]>('shop_stock'),
      ])
      const soldMap = new Map((st.data || []).map((s) => [String(s.item_id), Number(s.sold)]))
      setItems((((it.data as unknown as ShopItem[]) || []).map((i) => ({ ...i, sold_count: soldMap.get(String(i.id)) || 0 }))))
      setPoints(Number((pt.data as unknown as { points: number } | null)?.points || 0))
      setMine(mc.data || null)
    } catch { setItems([]) }
    // v2.53 — V-3: pacotes (fetch separado — falha silenciosa se a BD ainda
    // não tiver o schema v2.53, para NÃO partir a loja)
    try {
      const bd = await api.view<ShopBundle[]>('shop_bundles')
      setBundles(bd.data || [])
    } catch { setBundles([]) }
  }, [profile?.id])

  useEffect(() => { if (profile) void load() }, [profile, load])

  const buy = async (item: ShopItem) => {
    if (!(await askConfirm({ message: t('shop.confirmBuy').replace('{name}', item.name).replace('{price}', String(item.price_points)) }))) return
    setBusyId(item.id)
    try {
      await api.shop('purchase', item.id)
      toast.success(t('shop.bought'))
      await load()
      await loadCosmetics()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  const equip = async (item: ShopItem, on: boolean) => {
    setBusyId(item.id)
    try {
      await api.shop('equip', item.id, on)
      toast.success(on ? t('shop.equipped') : t('shop.unequipped'))
      await load()
      await loadCosmetics()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyId(null) }
  }

  // v2.53 — V-3: comprar um pacote (o servidor só cobra os itens em falta)
  const buyBundle = async (b: ShopBundle) => {
    if (!(await askConfirm({ message: t('shop.bundleConfirm').replace('{name}', b.name).replace('{price}', String(b.price_points)) }))) return
    setBusyBundle(b.id)
    try {
      const r = await api.shopBundle(b.id)
      toast.success(t('shop.bundleBought').replace('{n}', String(r.granted ?? 0)))
      await load()
      await loadCosmetics()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusyBundle(null) }
  }

  if (!profile) return <SealEmpty title="Sessão necessária" />
  const ownedIds = new Set((mine?.items || []).map((i) => i.id))
  const isVip = mine?.vip_until ? new Date(mine.vip_until) > new Date() : false

  const sections: { kind: ShopKind; icon: React.ComponentType<{ className?: string }> }[] = [
    { kind: 'tag', icon: Tag },
    { kind: 'frame', icon: Frame },
    { kind: 'cover', icon: ImageIcon },
    { kind: 'vip', icon: Crown },
  ]

  // ── v2.29: filtros por aba (tipo → categoria → raridade → pesquisa → toggles → ordenação)
  // v2.31: + forma, GIF, intervalo de preço, novidades
  const isGif = (i: ShopItem) => !!i.media_url && /gif/i.test(i.media_url)
  const itemsOf = (kind: ShopKind) => items?.filter((i) => i.kind === kind) || []
  const applyFilters = (kind: ShopKind) => {
    let list = itemsOf(kind)
    const cats = [...new Set(list.map((i) => i.category).filter(Boolean) as string[])]
    const shapes = [...new Set(list.map((i) => i.shape).filter(Boolean) as string[])]
    const colls = [...new Set(list.map((i) => i.collection).filter(Boolean) as string[])]
    if (category !== 'all' && cats.includes(category)) list = list.filter((i) => i.category === category)
    if (collection !== 'all' && colls.includes(collection)) list = list.filter((i) => i.collection === collection)
    if (rarity !== 'all') list = list.filter((i) => i.rarity === rarity)
    if (shapeF !== 'all' && shapes.includes(shapeF)) list = list.filter((i) => i.shape === shapeF)
    if (q.trim()) {
      const needle = q.trim().toLowerCase()
      list = list.filter((i) => `${i.name} ${i.description || ''}`.toLowerCase().includes(needle))
    }
    if (animOnly) list = list.filter((i) => (i.animation && i.animation !== 'none') || !!i.media_url)
    if (gifOnly) list = list.filter(isGif)
    const min = Number(priceMin), max = Number(priceMax)
    if (priceMin.trim() && !isNaN(min)) list = list.filter((i) => i.price_points >= min)
    if (priceMax.trim() && !isNaN(max)) list = list.filter((i) => i.price_points <= max)
    if (ownedOnly) list = list.filter((i) => ownedIds.has(i.id))
    if (affordable) list = list.filter((i) => (points ?? 0) >= i.price_points)
    list = [...list].sort((a, b) => {
      if (sort === 'price_desc') return b.price_points - a.price_points
      if (sort === 'rarity') return (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0) || a.price_points - b.price_points
      if (sort === 'newest') return String(b.created_at || '').localeCompare(String(a.created_at || ''))
      return a.price_points - b.price_points
    })
    return { list, cats, shapes, colls }
  }

  const grid = (list: ShopItem[]) => {
    if (list.length === 0) return <SealEmpty icon={Search} title={t('shop.noResults')} />
    return (
      <>
        <p className="text-xs text-muted-foreground mb-2 tnum">{t('shop.count').replace('{n}', String(list.length))}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((item) => {
            const owned = ownedIds.has(item.id)
            const equipped = item.kind === 'tag' ? mine?.equipped_tag_id === item.id : item.kind === 'frame' ? mine?.equipped_frame_id === item.id : item.kind === 'cover' ? mine?.equipped_cover_id === item.id : false
            // v2.51 — B-2: inventário (stock) + janela sazonal
            const seasonOver = !!(item.limited_until && new Date(item.limited_until).getTime() < Date.now())
            const soldOut = item.stock_total != null && (item.stock_total <= 0 || (item.sold_count ?? 0) >= item.stock_total)
            const left = item.stock_total != null ? Math.max(0, item.stock_total - (item.sold_count ?? 0)) : null
            const locked = seasonOver || (soldOut && !owned)
            return (
              <article key={item.id} className="carsai-surface carsai-surface-hover flex flex-col pt-2" data-testid={`shop-item-${item.id}`}>
                <div className="flex items-start justify-between gap-2 px-4 pt-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.icon} {item.name}</p>
                    {item.description && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.description}</p>}
                  </div>
                  <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase', RARITY_STYLES[item.rarity] || RARITY_STYLES.common)}>
                    {t(`shop.rarity_${item.rarity}`)}
                  </span>
                </div>
                {/* janela em arco — a assinatura da casa */}
                <div className="arch-frame carsai-texture-bg relative mx-3 mt-3 bg-secondary/50">
                  <ItemPreview item={item} />
                </div>
                <div className="mt-auto space-y-2 p-4 pt-3">
                  {/* v2.51 — B-2: coleção + restantes/esgotado/sazonal */}
                  {(item.collection || item.stock_total != null || item.limited_until) && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {item.collection && <Badge variant="outline" className="rounded-full border-primary/40 text-[9px] px-1.5 text-primary">{t('shop.collection')}: {item.collection}</Badge>}
                      {item.limited_until && !seasonOver && <Badge variant="outline" className="rounded-full border-sky-500/40 text-[9px] px-1.5 text-sky-600">{t('shop.limitedUntil')} {new Date(item.limited_until).toLocaleDateString()}</Badge>}
                      {item.stock_total != null && !soldOut && <Badge variant="outline" className="rounded-full border-rose-500/40 text-[9px] px-1.5 text-rose-600 tnum">{left} {t('shop.left')}</Badge>}
                      {soldOut && <Badge className="rounded-full border-0 bg-stone-500 text-white text-[9px] px-1.5">{t('shop.soldOut')}</Badge>}
                      {seasonOver && <Badge className="rounded-full border-0 bg-stone-500 text-white text-[9px] px-1.5">{t('shop.seasonOver')}</Badge>}
                    </div>
                  )}
                  {item.category && <p className="text-center text-[11px] text-muted-foreground"><Gem className="-mt-0.5 mr-1 inline h-3 w-3" />{item.category}</p>}
                  <p className="stat-num text-center text-base text-amber-600 dark:text-amber-400">{item.price_points} pts{item.kind === 'vip' && item.duration_days ? ` · ${item.duration_days}d` : ''}</p>
                  {owned || item.kind === 'vip' && isVip && ownedIds.has(item.id) ? (
                    item.kind === 'vip' ? (
                      <Button variant="outline" size="sm" className="w-full rounded-full" disabled>
                        <Check className="mr-1.5 h-4 w-4 text-emerald-600" /> {t('shop.owned')}
                      </Button>
                    ) : equipped ? (
                      <Button variant="outline" size="sm" className="w-full rounded-full" onClick={() => void equip(item, false)} disabled={busyId === item.id}>
                        {busyId === item.id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Check className="mr-1.5 h-4 w-4 text-emerald-600" />} {t('shop.equipped')}
                      </Button>
                    ) : (
                      <Button size="sm" className="w-full rounded-full" onClick={() => void equip(item, true)} disabled={busyId === item.id}>
                        {busyId === item.id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null} {t('shop.equip')}
                      </Button>
                    )
                  ) : (
                    <Button size="sm" className="w-full rounded-full" onClick={() => void buy(item)} disabled={busyId === item.id || (points ?? 0) < item.price_points || locked} data-testid={`shop-buy-${item.id}`}>
                      {busyId === item.id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />}
                      {locked ? t('shop.soldOut') : (points ?? 0) < item.price_points ? t('shop.notEnough') : t('shop.buy')}
                    </Button>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </>
    )
  }

  return (
    <div className="carsai-page-in mx-auto max-w-5xl space-y-6" data-testid="student-shop">
      <Reveal3D preset="rise">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow tnum">{items ? `${items.length}` : ''}</p>
          <h1 className="carsai-h2 mt-1.5 flex items-center gap-2 text-2xl"><ShoppingBag className="h-6 w-6 text-primary" /> {t('shop.title')}</h1>
          <p className="mt-1 text-muted-foreground">{t('shop.subtitle')}</p>
        </div>
        {/* saldo — selo-carimbo + numeral serif */}
        <div className="carsai-panel flex items-center gap-3 px-5 py-3">
          <span className="seal h-10 w-10 shrink-0"><Coins className="h-5 w-5" /></span>
          <div>
            <p className="text-xs text-muted-foreground">{t('shop.balance')}</p>
            <p className="stat-num text-xl leading-none">{points ?? '—'}</p>
          </div>
          {isVip && <Badge className="border-0 bg-[color:var(--gold)] text-[color:var(--ink)]">VIP ✓</Badge>}
        </div>
      </div>
      </Reveal3D>

      {!items ? <Loading /> : items.length === 0 ? <SealEmpty icon={ShoppingBag} title={t('shop.empty')} /> : (
        <>
          {/* v2.29: filtros — cada aba aplica os seus (categoria/raridade/pesquisa/toggles/ordenação) */}
          <div className="paper-card space-y-3 rounded-2xl p-4" data-testid="shop-filters">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('shop.search')} className="pl-9" data-testid="shop-search" />
              </div>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger data-testid="shop-filter-category"><SelectValue placeholder={t('shop.filterCategory')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('shop.all')}</SelectItem>
                  {applyFilters(tab).cats.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              {/* v2.51 — B-2: filtro por coleção */}
              <Select value={collection} onValueChange={setCollection}>
                <SelectTrigger data-testid="shop-filter-collection"><SelectValue placeholder={t('shop.collection')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('shop.all')}</SelectItem>
                  {applyFilters(tab).colls.map((ch) => <SelectItem key={ch} value={ch}>{ch}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={rarity} onValueChange={setRarity}>
                <SelectTrigger data-testid="shop-filter-rarity"><SelectValue placeholder={t('shop.rarity')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('shop.all')}</SelectItem>
                  {(['common', 'rare', 'epic', 'legendary'] as ShopRarity[]).map((r) => <SelectItem key={r} value={r}>{t(`shop.rarity_${r}`)}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger data-testid="shop-sort"><SelectValue placeholder={t('shop.sortBy')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="price_asc">{t('shop.sortPriceAsc')}</SelectItem>
                  <SelectItem value="price_desc">{t('shop.sortPriceDesc')}</SelectItem>
                  <SelectItem value="rarity">{t('shop.sortRarity')}</SelectItem>
                  <SelectItem value="newest">{t('shop.sortNewest')}</SelectItem>
                </SelectContent>
              </Select>
              {/* v2.31: forma (tags/molduras) + intervalo de preço */}
              <Select value={shapeF} onValueChange={setShapeF} disabled={tab === 'vip'}>
                <SelectTrigger data-testid="shop-filter-shape"><SelectValue placeholder={t('shop.shape')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('shop.all')}</SelectItem>
                  {applyFilters(tab).shapes.map((s) => <SelectItem key={s} value={s}>{t(`shop.shape_${s}`)}</SelectItem>)}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1" dir="ltr">
                <Input value={priceMin} onChange={(e) => setPriceMin(e.target.value.replace(/[^0-9]/g, ''))} placeholder={t('shop.priceMin')} className="h-9 w-20 text-xs" inputMode="numeric" />
                <span className="text-xs text-muted-foreground">–</span>
                <Input value={priceMax} onChange={(e) => setPriceMax(e.target.value.replace(/[^0-9]/g, ''))} placeholder={t('shop.priceMax')} className="h-9 w-20 text-xs" inputMode="numeric" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <Switch checked={animOnly} onCheckedChange={setAnimOnly} /> <Wand2 className="h-3.5 w-3.5 text-violet-500" /> {t('shop.animatedOnly')}
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <Switch checked={ownedOnly} onCheckedChange={setOwnedOnly} /> <Check className="h-3.5 w-3.5 text-emerald-600" /> {t('shop.ownedOnly')}
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <Switch checked={affordable} onCheckedChange={setAffordable} /> <Coins className="h-3.5 w-3.5 text-amber-500" /> {t('shop.affordableOnly')}
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <Switch checked={gifOnly} onCheckedChange={setGifOnly} /> <Sparkles className="h-3.5 w-3.5 text-fuchsia-500" /> {t('shop.gifOnly')}
              </label>
              {/* limpar filtros (v2.31) */}
              {(q || category !== 'all' || rarity !== 'all' || shapeF !== 'all' || priceMin || priceMax || animOnly || gifOnly || ownedOnly || affordable) && (
                <button
                  onClick={() => { setQ(''); setCategory('all'); setRarity('all'); setShapeF('all'); setPriceMin(''); setPriceMax(''); setAnimOnly(false); setGifOnly(false); setOwnedOnly(false); setAffordable(false) }}
                  className="carsai-underline ml-auto text-xs text-muted-foreground hover:text-foreground"
                >
                  {t('shop.clearFilters')}
                </button>
              )}
              <ArrowUpDown className="ml-auto hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            </div>
          </div>

          {/* abas por tipo — itens únicos em cada uma */}
          <Tabs value={tab} onValueChange={(v) => { setTab(v as ShopKind); setCategory('all') }}>
            <TabsList className="mb-4">
              {sections.map(({ kind, icon: Icon }) => {
                const n = itemsOf(kind).length
                if (n === 0) return null
                return (
                  <TabsTrigger key={kind} value={kind} data-testid={`shop-tab-${kind}`}>
                    <Icon className="mr-1.5 h-4 w-4" /> {t(`shop.kind_${kind}`)} ({n})
                  </TabsTrigger>
                )
              })}
            </TabsList>
            {sections.map(({ kind }) => (
              <TabsContent key={kind} value={kind}>
                {grid(applyFilters(kind).list)}
              </TabsContent>
            ))}
          </Tabs>

          {/* v2.53 — V-3: pacotes com desconto (aparecem abaixo das abas) */}
          {(bundles?.length ?? 0) > 0 && (
            <div className="space-y-3" data-testid="shop-bundles">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><Gift className="h-4 w-4 text-fuchsia-500" /> {t('shop.bundles')}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {bundles!.map((b) => {
                  const allOwned = b.items.length > 0 && b.items.every((i) => ownedIds.has(i.id))
                  return (
                    <div key={b.id} className="carsai-surface carsai-surface-hover space-y-2 p-4" data-testid={`shop-bundle-${b.id}`}>
                      <p className="truncate font-semibold">{b.icon} {b.name}</p>
                      {b.description && <p className="line-clamp-2 text-xs text-muted-foreground">{b.description}</p>}
                      <div className="flex flex-wrap gap-1.5 py-1">
                        {b.items.map((i) => (
                          <Badge key={i.id} variant="outline" className={cn('gap-1 rounded-full text-[10px]', ownedIds.has(i.id) && 'opacity-50 line-through')}>
                            <span>{i.icon}</span> {i.name}
                          </Badge>
                        ))}
                      </div>
                      <p className="stat-num text-center text-base text-amber-600 dark:text-amber-400">
                        {b.price_points} pts
                        {b.savings > 0 && <span className="ml-2 text-[11px] font-semibold text-emerald-600">{t('shop.bundleSave').replace('{n}', String(b.savings))}</span>}
                      </p>
                      {allOwned ? (
                        <Button variant="outline" size="sm" className="w-full rounded-full" disabled>
                          <Check className="mr-1.5 h-4 w-4 text-emerald-600" /> {t('shop.bundleAllOwned')}
                        </Button>
                      ) : (
                        <Button size="sm" className="w-full rounded-full" onClick={() => void buyBundle(b)} disabled={busyBundle === b.id || (points ?? 0) < b.price_points} data-testid={`shop-bundle-buy-${b.id}`}>
                          {busyBundle === b.id ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Gift className="mr-1.5 h-4 w-4" />}
                          {(points ?? 0) < b.price_points ? t('shop.notEnough') : t('shop.bundleBuy')}
                        </Button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ─── Admin: CRUD de itens + atribuição manual ────────────────
const EMPTY_FORM = { kind: 'tag' as ShopKind, name: '', description: '', icon: '✨', color_from: '#f97316', color_to: '#e11d48', rarity: 'common' as ShopRarity, price_points: 100, duration_days: 30, vip_only: false, is_active: true, shape: 'pill', animation: 'none', media_url: null as string | null, text_color: null as string | null, category: '' as string, stock_total: '' as string | number, limited_until: '', collection: '' }

const SHAPES_TAG = ['pill', 'rounded', 'square', 'hexagon', 'shield']
const SHAPES_FRAME = ['ring', 'square', 'hexagon']
const ANIMATIONS = ['none', 'shine', 'pulse', 'rainbow', 'bounce', 'float', 'glow']

export function ShopAdmin() {
  const { t } = useI18n()
  const [items, setItems] = useState<ShopItem[] | null>(null)
  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM)
  const [busy, setBusy] = useState(false)
  // atribuição manual
  const [grantOpen, setGrantOpen] = useState(false)
  const [grantItem, setGrantItem] = useState<ShopItem | null>(null)
  const [userQuery, setUserQuery] = useState('')
  const [userResults, setUserResults] = useState<{ id: string; full_name: string; email: string }[]>([])
  // v2.53 — V-3: gestão de pacotes
  const [bundles, setBundles] = useState<ShopBundleRow[] | null>(null)
  const [bOpen, setBOpen] = useState(false)
  const [bEditId, setBEditId] = useState<string | null>(null)
  const [bForm, setBForm] = useState<typeof EMPTY_BUNDLE>(EMPTY_BUNDLE)

  const load = useCallback(() => {
    api.data<ShopItem>({ op: 'select', table: 'shop_items', order: { col: 'price_points', ascending: true } })
      .then((r) => setItems((r.data as unknown as ShopItem[]) || []))
      .catch(() => setItems([]))
    // v2.53 — V-3: pacotes (fetch separado — falha silenciosa p/ BD antiga)
    api.data<ShopBundleRow>({ op: 'select', table: 'shop_bundles', order: { col: 'created_at', ascending: false } })
      .then((r) => setBundles((r.data as unknown as ShopBundleRow[]) || []))
      .catch(() => setBundles([]))
  }, [])
  useEffect(() => { load() }, [load])

  const searchUsers = async (q: string) => {
    setUserQuery(q)
    if (q.trim().length < 2) return setUserResults([])
    try {
      const r = await api.data<{ id: string; full_name: string; email: string }>({ op: 'select', table: 'profiles', filters: [{ op: 'or', col: '', val: `full_name.ilike.%${q}%,email.ilike.%${q}%` }], limit: 8 })
      setUserResults((r.data as unknown as { id: string; full_name: string; email: string }[]) || [])
    } catch { setUserResults([]) }
  }

  const save = async () => {
    if (!form.name.trim()) return toast.error(t('c.error'))
    setBusy(true)
    try {
      const shape = form.kind === 'frame' && form.shape === 'pill' ? 'ring' : form.shape
      const payload = { ...form, shape, name: form.name.trim(), description: form.description.trim() || null, price_points: Number(form.price_points) || 0, duration_days: form.kind === 'vip' ? Number(form.duration_days) || 30 : null, media_url: form.media_url || null, text_color: form.kind === 'tag' ? (form.text_color || null) : null, category: form.category?.trim() || null, stock_total: form.stock_total === '' || form.stock_total == null ? null : Math.max(0, Number(form.stock_total)), limited_until: form.limited_until ? new Date(form.limited_until).toISOString() : null, collection: form.collection?.trim() || null }
      if (editId) await api.data({ op: 'update', table: 'shop_items', filters: [{ op: 'eq', col: 'id', val: editId }], payload })
      else await api.data({ op: 'insert', table: 'shop_items', payload })
      toast.success(t('c.saved'))
      setOpen(false); setEditId(null); setForm(EMPTY_FORM)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  /** v2.26: carrega GIF/imagem para media_url (base64) */
  const onMedia = (file: File | null) => {
    if (!file) return
    if (file.size > 600 * 1024) return toast.error(t('shop.mediaTooBig'))
    const fr = new FileReader()
    fr.onload = () => setForm((f) => ({ ...f, media_url: String(fr.result || '') || null }))
    fr.readAsDataURL(file)
  }

  const remove = async (id: string) => {
    if (!(await askConfirm({ message: t('shop.confirmDelete') }))) return
    try { await api.data({ op: 'delete', table: 'shop_items', filters: [{ op: 'eq', col: 'id', val: id }] }); toast.success(t('c.deleted')); load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  // v2.53 — V-3: criar/actualizar pacote (item_ids = jsonb array)
  const saveBundle = async () => {
    if (!bForm.name.trim() || !bForm.item_ids.length) { toast.error(t('c.error')); return }
    setBusy(true)
    try {
      const payload = { name: bForm.name.trim(), description: bForm.description.trim() || null, icon: bForm.icon || '📦', price_points: Math.max(0, Math.round(Number(bForm.price_points) || 0)), is_active: bForm.is_active, item_ids: bForm.item_ids }
      if (bEditId) await api.data({ op: 'update', table: 'shop_bundles', filters: [{ op: 'eq', col: 'id', val: bEditId }], payload })
      else await api.data({ op: 'insert', table: 'shop_bundles', payload })
      toast.success(t('c.saved'))
      setBOpen(false); setBEditId(null); setBForm(EMPTY_BUNDLE)
      load()
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const removeBundle = async (id: string) => {
    if (!(await askConfirm({ message: t('shop.confirmDelete') }))) return
    try { await api.data({ op: 'delete', table: 'shop_bundles', filters: [{ op: 'eq', col: 'id', val: id }] }); toast.success(t('c.deleted')); load() }
    catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  const grant = async (userId: string) => {
    if (!grantItem) return
    try {
      if (grantItem.kind === 'vip') {
        // VIP manual: cria compra + extensão directa via perfil (30 dias por defeito)
        const days = Number(grantItem.duration_days || 30)
        await api.data({ op: 'insert', table: 'shop_purchases', payload: { user_id: userId, item_id: grantItem.id, price_paid: 0 } })
        const pr = await api.data<{ vip_until?: string }>({ op: 'select', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: userId }], single: true })
        const cur = (pr.data as unknown as { vip_until?: string } | null)?.vip_until
        const base = cur && new Date(cur) > new Date() ? new Date(cur) : new Date()
        await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: userId }], payload: { vip_until: new Date(base.getTime() + days * 86_400_000).toISOString(), vip_source: 'shop' } })
      } else {
        await api.data({ op: 'insert', table: 'shop_purchases', payload: { user_id: userId, item_id: grantItem.id, price_paid: 0 } })
        await api.data({ op: 'upsert', table: 'user_cosmetics', payload: { user_id: userId, item_id: grantItem.id, equipped: false } })
      }
      toast.success(t('shop.granted'))
      setGrantOpen(false); setGrantItem(null); setUserResults([]); setUserQuery('')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) }
  }

  return (
    <div className="carsai-page-in mx-auto max-w-5xl space-y-6" data-testid="admin-shop">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow tnum">{items ? `${items.length}` : ''}</p>
          <h1 className="carsai-h2 mt-1.5 flex items-center gap-2 text-2xl"><ShoppingBag className="h-6 w-6 text-primary" /> {t('shop.adminTitle')}</h1>
          <p className="mt-1 text-muted-foreground">{t('shop.adminSubtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => { setGrantItem(items?.[0] || null); setGrantOpen(true) }} data-testid="shop-grant">
            <Sparkles className="mr-1.5 h-4 w-4" /> {t('shop.grant')}
          </Button>
          <Button className="rounded-full" onClick={() => { setEditId(null); setForm(EMPTY_FORM); setOpen(true) }} data-testid="shop-create">
            <Plus className="mr-1.5 h-4 w-4" /> {t('c.create')}
          </Button>
        </div>
      </div>

      {!items ? <Loading /> : items.length === 0 ? <SealEmpty icon={ShoppingBag} title={t('shop.empty')} /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="carsai-surface carsai-surface-hover p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{item.icon} {item.name}</p>
                  <p className="text-xs text-muted-foreground tnum">{t(`shop.kind_${item.kind}`)} · {item.price_points} pts{item.category ? ` · ${item.category}` : ''}</p>
                </div>
                <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase', RARITY_STYLES[item.rarity] || RARITY_STYLES.common)}>
                  {t(`shop.rarity_${item.rarity}`)}
                </span>
              </div>
              <ItemPreview item={item} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant={item.is_active ? 'default' : 'secondary'} className={item.is_active ? 'rounded-full bg-emerald-700' : 'rounded-full'}>
                  {item.is_active ? t('c.active') : t('c.inactive')}
                </Badge>
                <div className="flex items-center gap-1.5">
                  {item.animation && item.animation !== 'none' && <Badge variant="outline" className="rounded-full text-[9px] px-1.5">{t(`shop.anim_${item.animation}`)}</Badge>}
                  {item.media_url && <Badge variant="outline" className="rounded-full text-[9px] px-1.5">GIF</Badge>}
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="rounded-full" onClick={() => { setEditId(item.id); setForm({ ...item, description: item.description || '', duration_days: item.duration_days || 30, shape: item.shape || (item.kind === 'frame' ? 'ring' : 'pill'), animation: item.animation || 'none', media_url: item.media_url || null, text_color: item.text_color || null, category: item.category || '', stock_total: item.stock_total ?? '', limited_until: item.limited_until ? String(item.limited_until).slice(0, 10) : '', collection: item.collection || '' } as typeof EMPTY_FORM); setOpen(true) }} aria-label={t('c.edit')}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="rounded-full text-rose-600" onClick={() => void remove(item.id)} aria-label={t('c.delete')}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* v2.53 — V-3: pacotes de cosméticos com desconto */}
      <div className="paper-card space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold tnum"><Gift className="h-4 w-4 text-fuchsia-500" /> {t('shop.bundles')} ({bundles?.length ?? 0})</h2>
          <Button size="sm" variant="outline" className="rounded-full" onClick={() => { setBEditId(null); setBForm(EMPTY_BUNDLE); setBOpen(true) }} data-testid="shop-bundle-create">
            <Plus className="mr-1.5 h-3.5 w-3.5" /> {t('shop.bundleNew')}
          </Button>
        </div>
        {(bundles?.length ?? 0) === 0 ? (
          <p className="text-xs text-muted-foreground">{t('shop.bundleNone')}</p>
        ) : (
          <div className="space-y-2">
            {bundles!.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-2 rounded-2xl border px-3 py-2" data-testid={`shop-bundle-row-${b.id}`}>
                <p className="truncate text-sm font-medium tnum">
                  {b.icon || '📦'} {b.name} · {b.price_points} pts · {Array.isArray(b.item_ids) ? b.item_ids.length : 0} itens
                  {!b.is_active && <Badge variant="secondary" className="ml-2 rounded-full text-[9px]">{t('c.inactive')}</Badge>}
                </p>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" className="rounded-full" onClick={() => { setBEditId(b.id); setBForm({ name: b.name, description: b.description || '', icon: b.icon || '📦', price_points: Number(b.price_points) || 0, is_active: !!b.is_active, item_ids: Array.isArray(b.item_ids) ? b.item_ids.map(String) : [] }); setBOpen(true) }} aria-label={t('c.edit')}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="rounded-full text-rose-600" onClick={() => void removeBundle(b.id)} aria-label={t('c.delete')}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* diálogo criar/editar */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-display">{editId ? t('shop.editItem') : t('shop.newItem')}</DialogTitle></DialogHeader>
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>{t('shop.kind')}</Label>
                <Select value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v as ShopKind })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tag">{t('shop.kind_tag')}</SelectItem>
                    <SelectItem value="frame">{t('shop.kind_frame')}</SelectItem>
                    <SelectItem value="cover">{t('shop.kind_cover')}</SelectItem>
                    <SelectItem value="vip">{t('shop.kind_vip')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{t('shop.rarity')}</Label>
                <Select value={form.rarity} onValueChange={(v) => setForm({ ...form, rarity: v as ShopRarity })}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="common">{t('shop.rarity_common')}</SelectItem>
                    <SelectItem value="rare">{t('shop.rarity_rare')}</SelectItem>
                    <SelectItem value="epic">{t('shop.rarity_epic')}</SelectItem>
                    <SelectItem value="legendary">{t('shop.rarity_legendary')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-[1fr_80px] gap-3">
              <div><Label>{t('shop.name')}</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('shop.icon')}</Label><Input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className="mt-1.5 text-center" maxLength={4} /></div>
            </div>
            <div><Label>{t('shop.description')}</Label><Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1.5" /></div>
            {/* v2.29: categoria (ex.: "Natal", "Gaming", "Estações") — alimenta os filtros da loja */}
            <div><Label>{t('shop.category')}</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1.5" placeholder={t('shop.categoryPh')} maxLength={30} /></div>
            {/* v2.51 — B-2: edição limitada/sazonal — inventário, prazo e coleção */}
            <div className="grid grid-cols-3 gap-3">
              <div><Label>{t('shop.stock')}</Label><Input type="number" min="0" value={form.stock_total} onChange={(e) => setForm({ ...form, stock_total: e.target.value === '' ? '' : Number(e.target.value) })} className="mt-1.5" placeholder="∞" data-testid="shop-stock" /></div>
              <div><Label>{t('shop.limitedUntil')}</Label><Input type="date" value={form.limited_until} onChange={(e) => setForm({ ...form, limited_until: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('shop.collection')}</Label><Input value={form.collection} onChange={(e) => setForm({ ...form, collection: e.target.value })} className="mt-1.5" placeholder={t('shop.collectionPh')} maxLength={30} /></div>
            </div>
            <p className="text-[11px] text-muted-foreground">{t('shop.stockHint')}</p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label>{t('shop.colorFrom')}</Label>
                <input type="color" value={form.color_from} onChange={(e) => setForm({ ...form, color_from: e.target.value })} className="mt-1.5 h-9 w-full cursor-pointer rounded-lg border bg-transparent" />
              </div>
              <div>
                <Label>{t('shop.colorTo')}</Label>
                <input type="color" value={form.color_to} onChange={(e) => setForm({ ...form, color_to: e.target.value })} className="mt-1.5 h-9 w-full cursor-pointer rounded-lg border bg-transparent" />
              </div>
              <div><Label>{t('shop.price')}</Label><Input type="number" min="0" value={form.price_points} onChange={(e) => setForm({ ...form, price_points: Number(e.target.value) })} className="mt-1.5" /></div>
            </div>
            {form.kind === 'vip' && (
              <div><Label>{t('shop.duration')}</Label><Input type="number" min="1" value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) })} className="mt-1.5" /></div>
            )}
            {(form.kind === 'tag' || form.kind === 'frame') && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{t('shop.shape')}</Label>
                  <Select value={form.kind === 'frame' && form.shape === 'pill' ? 'ring' : form.shape} onValueChange={(v) => setForm({ ...form, shape: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(form.kind === 'tag' ? SHAPES_TAG : SHAPES_FRAME).map((s) => (
                        <SelectItem key={s} value={s}>{t(`shop.shape_${s}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>{t('shop.animation')}</Label>
                  <Select value={form.animation} onValueChange={(v) => setForm({ ...form, animation: v })}>
                    <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ANIMATIONS.map((a) => (
                        <SelectItem key={a} value={a}>{t(`shop.anim_${a}`)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            {form.kind !== 'vip' && (
              <div className="grid grid-cols-[1fr_auto] items-end gap-3">
                <div>
                  <Label>{t('shop.media')}</Label>
                  <Input type="file" accept="image/gif,image/png,image/jpeg,image/webp" onChange={(e) => onMedia(e.target.files?.[0] || null)} className="mt-1.5 text-xs" data-testid="shop-media-input" />
                  {form.media_url ? (
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600">
                      <Check className="h-3 w-3" /> {t('shop.mediaLoaded')}
                      <button type="button" className="carsai-underline ml-1 text-rose-600" onClick={() => setForm({ ...form, media_url: null })}>{t('c.remove')}</button>
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-muted-foreground">GIF até 600 KB</p>
                  )}
                </div>
                {form.kind === 'tag' && (
                  <div>
                    <Label>{t('shop.textColor')}</Label>
                    <input type="color" value={form.text_color || '#ffffff'} onChange={(e) => setForm({ ...form, text_color: e.target.value })} className="mt-1.5 h-9 w-16 cursor-pointer rounded-lg border bg-transparent" />
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 text-sm"><Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} /> {t('shop.active')}</label>
              <label className="flex items-center gap-2 text-sm"><Switch checked={form.vip_only} onCheckedChange={(v) => setForm({ ...form, vip_only: v })} /> {t('shop.vipOnly')}</label>
            </div>
            <div className="carsai-texture-bg flex items-center justify-center rounded-2xl bg-secondary/40 py-2">
              <ItemPreview item={{ ...form, id: 'preview' } as ShopItem} />
            </div>
            <Button onClick={save} disabled={busy} className="w-full rounded-full">{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} {t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* diálogo atribuir a utilizador */}
      <Dialog open={grantOpen} onOpenChange={setGrantOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="font-display">{t('shop.grant')}</DialogTitle></DialogHeader>
          <div className="space-y-3.5">
            <div>
              <Label>{t('shop.item')}</Label>
              <Select value={grantItem?.id || ''} onValueChange={(v) => setGrantItem(items?.find((i) => i.id === v) || null)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(items || []).map((i) => <SelectItem key={i.id} value={i.id}>{i.icon} {i.name} ({t(`shop.kind_${i.kind}`)})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{t('shop.findUser')}</Label>
              <Input value={userQuery} onChange={(e) => void searchUsers(e.target.value)} placeholder={t('shop.findUserPh')} className="mt-1.5" />
              <div className="mt-2 space-y-1">
                {userResults.map((u) => (
                  <button key={u.id} onClick={() => void grant(u.id)}
                    className="flex w-full items-center gap-2.5 rounded-2xl border px-3 py-2 text-left text-sm transition-colors hover:bg-secondary">
                    <UserAvatar name={u.full_name} className="h-8 w-8 text-xs" />
                    <span className="min-w-0"><span className="block truncate font-medium">{u.full_name}</span><span className="block truncate text-xs text-muted-foreground">{u.email}</span></span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* diálogo pacote (v2.53 — V-3) */}
      <Dialog open={bOpen} onOpenChange={setBOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle className="font-display">{bEditId ? t('shop.bundleEdit') : t('shop.bundleNew')}</DialogTitle></DialogHeader>
          <div className="space-y-3.5">
            <div className="grid grid-cols-[1fr_80px] gap-3">
              <div><Label>{t('shop.name')}</Label><Input value={bForm.name} onChange={(e) => setBForm({ ...bForm, name: e.target.value })} className="mt-1.5" /></div>
              <div><Label>{t('shop.icon')}</Label><Input value={bForm.icon} onChange={(e) => setBForm({ ...bForm, icon: e.target.value })} className="mt-1.5 text-center" maxLength={4} /></div>
            </div>
            <div><Label>{t('shop.description')}</Label><Textarea rows={2} value={bForm.description} onChange={(e) => setBForm({ ...bForm, description: e.target.value })} className="mt-1.5" /></div>
            <div><Label>{t('shop.price')}</Label><Input type="number" min="0" value={bForm.price_points} onChange={(e) => setBForm({ ...bForm, price_points: Number(e.target.value) })} className="mt-1.5" /></div>
            <div>
              <Label>{t('shop.bundleItems')} ({bForm.item_ids.length})</Label>
              <div className="mt-1.5 max-h-48 space-y-1 overflow-y-auto rounded-2xl border p-2">
                {(items || []).filter((i) => i.kind !== 'vip').map((i) => (
                  <label key={i.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm transition-colors hover:bg-secondary">
                    <input
                      type="checkbox"
                      checked={bForm.item_ids.includes(i.id)}
                      onChange={(e) => setBForm((f) => ({ ...f, item_ids: e.target.checked ? [...f.item_ids, i.id] : f.item_ids.filter((x) => x !== i.id) }))}
                      className="accent-orange-600"
                    />
                    <span className="truncate tnum">{i.icon} {i.name} · {i.price_points} pts</span>
                  </label>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground tnum">
                {t('shop.bundleHint').replace('{n}', String(bForm.item_ids.reduce((s, id) => s + (Number((items || []).find((i) => i.id === id)?.price_points) || 0), 0)))}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm"><Switch checked={bForm.is_active} onCheckedChange={(v) => setBForm({ ...bForm, is_active: v })} /> {t('shop.active')}</label>
            <Button onClick={saveBundle} disabled={busy} className="w-full rounded-full">{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} {t('c.save')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
