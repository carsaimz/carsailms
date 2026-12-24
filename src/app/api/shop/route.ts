// Carsai Academy — v2.18: Loja (pontos) — compra de tags, molduras, capas e VIP
// POST { action: 'purchase', item_id } — compra com pontos (dedução no ledger)
// POST { action: 'equip', item_id, on: true|false } — equipar/desequipar tag, moldura ou capa
// v2.53 (V-3): POST { action: 'purchase_bundle', bundle_id } — pacote com desconto
// (só debita os itens que o utilizador ainda NÃO possui; preço único do pacote)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import type { Profile } from '@/lib/types'

export const dynamic = 'force-dynamic'

interface ShopItem {
  id: string
  kind: 'tag' | 'frame' | 'vip' | 'cover'
  name: string
  price_points: number
  duration_days: number | null
  vip_only: boolean
  is_active: boolean
  // v2.51 — B-2: edições limitadas e sazonais
  stock_total: number | null
  limited_until: string | null
}

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'shop', 30, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  const profile = su?.profile
  if (!profile) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const action = String(body.action || '')

  // ── v2.53 (V-3): compra de pacote (tratada ANTES da leitura de shop_items —
  // o bundle_id não é um item; o fluxo original fica intocado) ─────────────
  if (action === 'purchase_bundle') {
    const bundleId = String(body.bundle_id || '')
    if (!bundleId) return NextResponse.json({ error: 'bundle_id em falta' }, { status: 400 })
    const client = db()
    const b = await client.from('shop_bundles').select('*').eq('id', bundleId).eq('is_active', true).maybeSingle()
    const bundle = b.data as unknown as { id: string; name: string; icon: string; item_ids: string[]; price_points: number } | null
    if (!bundle) return NextResponse.json({ error: 'Pacote não encontrado' }, { status: 404 })
    const ids = Array.isArray(bundle.item_ids) ? bundle.item_ids.map(String) : []
    if (!ids.length) return NextResponse.json({ error: 'Pacote vazio' }, { status: 400 })
    const { data: itemRows } = await client.from('shop_items').select('id, kind, name, price_points, is_active').in('id', ids)
    const items = ((itemRows || []) as unknown as { id: string; kind: string; name: string; price_points: number; is_active: boolean }[])
      .filter((i) => i.is_active && i.kind !== 'vip')
    const owned = await client.from('shop_purchases').select('item_id').eq('user_id', profile.id)
    const ownedIds = new Set(((owned.data || []) as { item_id: string }[]).map((r) => String(r.item_id)))
    const fresh = items.filter((i) => !ownedIds.has(String(i.id)))
    if (!fresh.length) return NextResponse.json({ error: 'Já tens todos os itens deste pacote' }, { status: 409 })
    const price = Math.max(0, Number(bundle.price_points || 0))
    const bal = await client.from('user_points').select('points').eq('user_id', profile.id).maybeSingle()
    const points = Number((bal.data as unknown as { points: number } | null)?.points || 0)
    if (points < price) return NextResponse.json({ error: `Pontos insuficientes (${points}/${price})` }, { status: 402 })

    const ref = crypto.randomUUID()
    const inserted: string[] = []
    for (const it of fresh) {
      const pid = crypto.randomUUID()
      const ins = await client.from('shop_purchases').insert({ id: pid, user_id: profile.id, item_id: it.id, price_paid: 0 } as never)
      if (ins.error) {
        // rollback: apaga o que já foi inserido nesta compra
        if (inserted.length) await client.from('shop_purchases').delete().in('id', inserted)
        return NextResponse.json({ error: 'Falha ao registar compra' }, { status: 500 })
      }
      inserted.push(pid)
    }
    const ded = await client.rpc('add_points', { p_user: profile.id, p_action: 'shop', p_ref: ref, p_points: -price })
    if (ded.error) {
      if (inserted.length) await client.from('shop_purchases').delete().in('id', inserted)
      return NextResponse.json({ error: 'Falha ao debitar pontos — tenta novamente' }, { status: 500 })
    }
    for (const it of fresh) {
      try { await client.from('user_cosmetics').insert({ user_id: profile.id, item_id: it.id, equipped: false } as never) } catch { /* já possui — ignorado (unique user_id+item_id) */ }
    }
    try {
      await client.from('notifications').insert({
        user_id: profile.id, title: `📦 ${bundle.name}`,
        message: `Pacote comprado por ${price} pontos — itens: ${fresh.map((i) => i.name).join(', ')}. Vai ao perfil para equipar.`,
        link: '/student/shop', type: 'shop',
      } as never)
    } catch { /* notificação nunca bloqueia a compra */ }
    return NextResponse.json({ ok: true, bundle: true, granted: fresh.length })
  }

  const itemId = String(body.item_id || '')
  if (!itemId) return NextResponse.json({ error: 'item_id em falta' }, { status: 400 })

  const client = db()
  const it = await client.from('shop_items').select('*').eq('id', itemId).maybeSingle()
  const item = it.data as unknown as ShopItem | null
  if (!item || !item.is_active) return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 })

  const isVip = item.kind === 'vip' || (profile.vip_until ? new Date(profile.vip_until) > new Date() : false)
  if (item.vip_only && !isVip) {
    return NextResponse.json({ error: 'Item exclusivo para membros VIP' }, { status: 403 })
  }

  if (action === 'purchase') {
    // v2.51 — B-2: coleção sazonal expirou? (fica visível no catálogo mas não comprável)
    if (item.limited_until && new Date(item.limited_until).getTime() < Date.now()) {
      return NextResponse.json({ error: 'Edição sazonal terminou', code: 'season_over' }, { status: 410 })
    }
    // v2.51 — B-2: esgotado? (stock_total null = ilimitado)
    if (item.stock_total != null && item.stock_total > 0) {
      const { count } = await client.from('shop_purchases').select('id', { count: 'exact', head: true }).eq('item_id', item.id)
      if ((count ?? 0) >= item.stock_total) {
        return NextResponse.json({ error: 'Edição esgotada', code: 'sold_out' }, { status: 409 })
      }
    }

    const price = Math.max(0, Number(item.price_points || 0))

    // já possui? tags/molduras são únicas por utilizador
    if (item.kind !== 'vip') {
      const own = await client.from('shop_purchases').select('id').eq('user_id', profile.id).eq('item_id', item.id).maybeSingle()
      if (own.data) return NextResponse.json({ error: 'Já tens este item' }, { status: 409 })
    }

    // saldo suficiente?
    const bal = await client.from('user_points').select('points').eq('user_id', profile.id).maybeSingle()
    const points = Number((bal.data as unknown as { points: number } | null)?.points || 0)
    if (points < price) return NextResponse.json({ error: `Pontos insuficientes (${points}/${price})` }, { status: 402 })

    const purchaseId = crypto.randomUUID()
    // v2.42: deduz no ledger (idempotente por purchaseId) e VERIFICA o resultado —
    // antes o erro do RPC era engolido (ex.: constraint do ledger sem 'shop') e a
    // compra prosseguia SEM descontar pontos (itens saíam de graça)
    const ded = await client.rpc('add_points', { p_user: profile.id, p_action: 'shop', p_ref: purchaseId, p_points: -price })
    if (ded.error) {
      return NextResponse.json({ error: 'Falha ao debitar pontos — tenta novamente' }, { status: 500 })
    }

    const ins = await client.from('shop_purchases').insert({ id: purchaseId, user_id: profile.id, item_id: item.id, price_paid: price } as never)
    if (ins.error) {
      // rollback da dedução
      await client.rpc('add_points', { p_user: profile.id, p_action: 'shop_grant', p_ref: purchaseId, p_points: price })
      return NextResponse.json({ error: 'Falha ao registar compra' }, { status: 500 })
    }

    if (item.kind === 'vip') {
      const cur = profile.vip_until ? new Date(profile.vip_until) : new Date()
      const base = cur > new Date() ? cur : new Date()
      const days = Math.max(1, Number(item.duration_days || 30))
      const until = new Date(base.getTime() + days * 86_400_000)
      // v2.26: VIP da loja mantém acesso total aos cursos pagos (vip_source='shop')
      await client.from('profiles').update({ vip_until: until.toISOString(), vip_source: 'shop' } as never).eq('id', profile.id)
    } else {
      await client.from('user_cosmetics').insert({ user_id: profile.id, item_id: item.id, equipped: false } as never)
    }

    try {
      await client.from('notifications').insert({
        user_id: profile.id, title: `🛍️ ${item.name}`,
        message: `Compra concluída na loja por ${price} pontos. ${item.kind === 'vip' ? 'VIP activo!' : 'Vai ao perfil para equipar.'}`,
        link: '/student/shop', type: 'shop',
      } as never)
    } catch { /* notificação nunca bloqueia a compra */ }

    return NextResponse.json({ ok: true, kind: item.kind, vip_until: item.kind === 'vip' ? new Date(Date.now() + Math.max(1, Number(item.duration_days || 30)) * 86_400_000).toISOString() : undefined })
  }

  if (action === 'equip') {
    if (item.kind === 'vip') return NextResponse.json({ error: 'VIP não se equipa' }, { status: 400 })
    const on = body.on !== false
    // posse?
    const own = await client.from('user_cosmetics').select('id').eq('user_id', profile.id).eq('item_id', item.id).maybeSingle()
    if (!own.data) return NextResponse.json({ error: 'Não possessuis este item' }, { status: 403 })
    const col = item.kind === 'tag' ? 'equipped_tag_id' : item.kind === 'cover' ? 'equipped_cover_id' : 'equipped_frame_id'
    if (on) {
      // v2.40: desequipar apenas itens do MESMO tipo — antes limpava o `equipped`
      // de tag/moldura/capa entre si e as molduras/capas desapareciam dos avatares
      const sameKind = await client.from('shop_items').select('id').eq('kind', item.kind)
      const ids = ((sameKind.data || []) as { id: string }[]).map((r) => r.id)
      if (ids.length > 0) {
        await client.from('user_cosmetics').update({ equipped: false } as never).eq('user_id', profile.id).in('item_id', ids).eq('equipped', true)
      }
      await client.from('user_cosmetics').update({ equipped: true } as never).eq('user_id', profile.id).eq('item_id', item.id)
      await client.from('profiles').update({ [col]: item.id } as never).eq('id', profile.id)
    } else {
      await client.from('user_cosmetics').update({ equipped: false } as never).eq('user_id', profile.id).eq('item_id', item.id)
      await client.from('profiles').update({ [col]: null } as never).eq('id', profile.id)
    }
    return NextResponse.json({ ok: true, equipped: on, kind: item.kind })
  }

  return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
}
