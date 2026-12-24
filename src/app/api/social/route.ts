// Carsai Academy — v2.39: API social — @username, amizades e grupos de estudo
// Regras de negócio (validadas AQUI no servidor, não só na UI):
//   • @username: 3–24 caracteres [a-z0-9_-], único; cada um só muda o seu
//   • amizade: pedido → aceite/recusado; sem auto-amizade; par único nas 2 direcções
//   • grupos:
//       - formador (instructor) cria grupos e adiciona OS SEUS estudantes
//         (inscritos em cursos dele) — e também amigos
//       - estudante/comum só cria grupo se for VIP (vip_until no futuro) e só
//         adiciona AMIGOS aceites
//       - admin pode tudo
//   • auditoria completa em group_audit (criação, edição, entrada/saída,
//     remoção, mensagens apagadas) — visível ao requisito e ao admin
//   • menções @username em mensagens de grupo geram notificações
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

interface SocialUser {
  id: string
  role: string
  full_name: string
  username?: string | null
  vip_until?: string | null
  status?: string
}

async function getSessionUser(): Promise<SocialUser | null> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    if (su?.profile) return su.profile as unknown as SocialUser
  }
  if (!session.u) return null
  const { data } = await db().from('profiles')
    .select('id, role, full_name, username, vip_until, status')
    .eq('id', session.u).maybeSingle()
  return (data as unknown as SocialUser) || null
}

const USERNAME_RE = /^[a-z0-9_-]{3,24}$/

/** Procura @menções no corpo e devolve os usernames únicos */
function parseMentions(body: string): string[] {
  const out = new Set<string>()
  for (const m of String(body || '').matchAll(/@([a-z0-9_-]{3,24})/gi)) {
    out.add(m[1].toLowerCase())
  }
  return [...out]
}

async function notify(userId: string, title: string, message: string, link: string, type: string, createdBy: string) {
  try {
    await db().from('notifications').insert({
      user_id: userId, title, message, link, type, created_by: createdBy, created_at: new Date().toISOString(),
    } as never)
  } catch { /* notificação é best-effort */ }
}

async function audit(groupId: string, actorId: string | null, action: string, targetUserId: string | null, details: string) {
  try {
    await db().from('group_audit').insert({
      group_id: groupId, actor_id: actorId, action, target_user_id: targetUserId, details, created_at: new Date().toISOString(),
    } as never)
  } catch { /* auditoria é best-effort */ }
}

const isVip = (u: SocialUser) => !!u.vip_until && new Date(u.vip_until).getTime() > Date.now()

/** amizade aceite entre a e b? */
async function areFriends(a: string, b: string): Promise<boolean> {
  const { data } = await db().from('friendships')
    .select('status')
    .or(`and(requester_id.eq.${a},addressee_id.eq.${b}),and(requester_id.eq.${b},addressee_id.eq.${a})`)
    .maybeSingle()
  const row = data as unknown as { status?: string } | null
  return !!row && row.status === 'accepted'
}

async function groupIdRole(groupId: string, userId: string): Promise<{ group: Record<string, unknown> | null; role: string | null }> {
  const g = await db().from('study_groups').select('*').eq('id', groupId).maybeSingle()
  const group = g.data as unknown as Record<string, unknown> | null
  if (!group) return { group: null, role: null }
  if (group.owner_id === userId) return { group, role: 'owner' }
  const m = await db().from('group_members').select('role').eq('group_id', groupId).eq('user_id', userId).maybeSingle()
  const row = m.data as unknown as { role?: string } | null
  return { group, role: row?.role || null }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'social', 120, 60_000)
  if (limited) return limited
  try {
    return await handle(req)
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
    }
    throw e
  }
}

async function handle(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  const action = String(body?.action || '')
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  if (user.status === 'suspended') return NextResponse.json({ error: 'Conta suspensa' }, { status: 403 })
  const uid = user.id
  const isAdmin = user.role === 'admin'
  const C = () => db()

  switch (action) {
    // ─── @username ─────────────────────────────────────────────
    case 'username.set': {
      const desired = String(body?.username || '').toLowerCase().trim()
      if (!USERNAME_RE.test(desired)) return NextResponse.json({ error: 'invalid' }, { status: 400 })
      const { data: taken } = await C().from('profiles').select('id').ilike('username', desired).limit(1)
      const takenRow = (taken || []) as unknown as { id: string }[]
      if (takenRow.length && takenRow[0].id !== uid) {
        return NextResponse.json({ error: 'taken' }, { status: 409 })
      }
      const { error } = await C().from('profiles').update({ username: desired }).eq('id', uid)
      if (error) return NextResponse.json({ error: 'taken' }, { status: 409 })
      return NextResponse.json({ data: { username: desired } })
    }

    // ─── Amizades ──────────────────────────────────────────────
    case 'friend.request': {
      let targetId = String(body?.user_id || '')
      if (!targetId && body?.username) {
        const { data } = await C().from('profiles').select('id, status').ilike('username', String(body.username).toLowerCase()).maybeSingle()
        const t = data as unknown as { id: string; status?: string } | null
        if (!t) return NextResponse.json({ error: 'not_found' }, { status: 404 })
        targetId = t.id
      }
      if (!targetId || targetId === uid) return NextResponse.json({ error: 'not_found' }, { status: 400 })
      const tr = await C().from('profiles').select('id, full_name, status').eq('id', targetId).maybeSingle()
      const target = tr.data as unknown as { id: string; full_name: string; status?: string } | null
      if (!target || target.status === 'suspended') return NextResponse.json({ error: 'not_found' }, { status: 404 })
      // par existente (qualquer direcção)?
      const { data: existing } = await C().from('friendships')
        .select('id, status, requester_id')
        .or(`and(requester_id.eq.${uid},addressee_id.eq.${targetId}),and(requester_id.eq.${targetId},addressee_id.eq.${uid})`)
        .maybeSingle()
      const ex = existing as unknown as { id: string; status: string; requester_id: string } | null
      if (ex && ex.status === 'accepted') return NextResponse.json({ data: { status: 'accepted' } })
      if (ex && ex.status === 'pending') {
        // se o outro lado já nos tinha pedido, aceita logo (pedido mútuo)
        if (ex.requester_id === targetId) {
          await C().from('friendships').update({ status: 'accepted', responded_at: new Date().toISOString() }).eq('id', ex.id)
          await notify(targetId, 'Pedido de amizade aceite', `${user.full_name} aceitou o teu pedido de amizade.`, user.username ? `/u/${user.username}` : `/u/${uid}`, 'friend_accepted', uid)
          return NextResponse.json({ data: { status: 'accepted' } })
        }
        return NextResponse.json({ data: { status: 'pending' } })
      }
      if (ex && ex.status === 'declined') {
        const { error } = await C().from('friendships').update({ status: 'pending', requester_id: uid, addressee_id: targetId, created_at: new Date().toISOString(), responded_at: null }).eq('id', ex.id)
        if (error) return NextResponse.json({ error: 'db' }, { status: 500 })
      } else {
        const { error } = await C().from('friendships').insert({ requester_id: uid, addressee_id: targetId, status: 'pending', created_at: new Date().toISOString() } as never)
        if (error) return NextResponse.json({ error: 'db' }, { status: 500 })
      }
      await notify(targetId, 'Novo pedido de amizade', `${user.full_name} quer ser teu amigo.`, user.username ? `/u/${user.username}` : `/u/${uid}`, 'friend_request', uid)
      return NextResponse.json({ data: { status: 'pending' } })
    }

    case 'friend.respond': {
      const fid = String(body?.id || '')
      const accept = !!body?.accept
      const r = await C().from('friendships').select('id, requester_id, addressee_id, status').eq('id', fid).maybeSingle()
      const fr = r.data as unknown as { id: string; requester_id: string; addressee_id: string; status: string } | null
      if (!fr || fr.addressee_id !== uid) return NextResponse.json({ error: 'not_found' }, { status: 404 })
      if (fr.status !== 'pending') return NextResponse.json({ data: { status: fr.status } })
      const { error } = await C().from('friendships')
        .update({ status: accept ? 'accepted' : 'declined', responded_at: new Date().toISOString() })
        .eq('id', fid)
      if (error) return NextResponse.json({ error: 'db' }, { status: 500 })
      if (accept) {
        const { data: me } = await C().from('profiles').select('username').eq('id', uid).maybeSingle()
        const meU = me as unknown as { username?: string } | null
        await notify(fr.requester_id, 'Pedido de amizade aceite', `${user.full_name} aceitou o teu pedido de amizade.`, meU?.username ? `/u/${meU.username}` : `/u/${uid}`, 'friend_accepted', uid)
      }
      return NextResponse.json({ data: { status: accept ? 'accepted' : 'declined' } })
    }

    case 'friend.remove': {
      const fid = String(body?.id || '')
      const r = await C().from('friendships').select('id, requester_id, addressee_id').eq('id', fid).maybeSingle()
      const fr = r.data as unknown as { requester_id: string; addressee_id: string } | null
      if (!fr || (fr.requester_id !== uid && fr.addressee_id !== uid)) return NextResponse.json({ error: 'not_found' }, { status: 404 })
      await C().from('friendships').delete().eq('id', fid)
      return NextResponse.json({ data: { ok: true } })
    }

    // ─── Grupos ────────────────────────────────────────────────
    case 'group.create': {
      const name = String(body?.name || '').trim().slice(0, 80)
      if (!name) return NextResponse.json({ error: 'name_required' }, { status: 400 })
      const canCreate = isAdmin || user.role === 'instructor' || isVip(user)
      if (!canCreate) return NextResponse.json({ error: 'vip_required' }, { status: 403 })
      const { data: g, error } = await C().from('study_groups')
        .insert({
          name,
          description: String(body?.description || '').trim().slice(0, 500) || null,
          course_id: body?.course_id ? String(body.course_id) : null,
          owner_id: uid,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as never)
        .select('id')
        .single()
      if (error || !g) return NextResponse.json({ error: 'db' }, { status: 500 })
      const gid = (g as unknown as { id: string }).id
      await C().from('group_members').insert({ group_id: gid, user_id: uid, role: 'owner', added_by: uid, created_at: new Date().toISOString() } as never)
      await audit(gid, uid, 'group.create', null, name)
      return NextResponse.json({ data: { id: gid } })
    }

    case 'group.update': {
      const gid = String(body?.group_id || '')
      const { group, role } = await groupIdRole(gid, uid)
      if (!group || (role !== 'owner' && !isAdmin)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (typeof body?.name === 'string' && body.name.trim()) patch.name = body.name.trim().slice(0, 80)
      if (typeof body?.description === 'string') patch.description = body.description.trim().slice(0, 500) || null
      await C().from('study_groups').update(patch).eq('id', gid)
      await audit(gid, uid, 'group.update', null, String(patch.name || group.name))
      return NextResponse.json({ data: { ok: true } })
    }

    case 'group.delete': {
      const gid = String(body?.group_id || '')
      const { group, role } = await groupIdRole(gid, uid)
      if (!group || (role !== 'owner' && !isAdmin)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      await C().from('study_groups').delete().eq('id', gid)
      return NextResponse.json({ data: { ok: true } })
    }

    case 'group.add_member': {
      const gid = String(body?.group_id || '')
      const targetId = String(body?.user_id || '')
      const { group, role } = await groupIdRole(gid, uid)
      if (!group || (role !== 'owner' && role !== 'admin' && !isAdmin)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      if (targetId === String(group.owner_id)) return NextResponse.json({ error: 'already_member' }, { status: 409 })
      const tr = await C().from('profiles').select('id, full_name, role, status').eq('id', targetId).maybeSingle()
      const target = tr.data as unknown as { id: string; full_name: string; role?: string; status?: string } | null
      if (!target || target.status === 'suspended') return NextResponse.json({ error: 'not_found' }, { status: 404 })
      // já é membro?
      const ex = await C().from('group_members').select('id').eq('group_id', gid).eq('user_id', targetId).maybeSingle()
      if (ex.data) return NextResponse.json({ error: 'already_member' }, { status: 409 })
      // ── REGRA: quem pode ser adicionado ──
      const ownerId = String(group.owner_id)
      let allowed = false
      let reason = ''
      if (isAdmin) {
        allowed = true
      } else {
        const friend = await areFriends(uid, targetId)
        if (friend) {
          allowed = true // amigos podem ser adicionados por qualquer dono
        } else {
          const ownerProfile = await C().from('profiles').select('role').eq('id', ownerId).maybeSingle()
          const ownerRole = ((ownerProfile.data as unknown as { role?: string } | null) || {}).role
          if (ownerRole === 'instructor') {
            // formador pode adicionar OS SEUS estudantes (inscritos em cursos dele)
            const { data: courses } = await C().from('courses').select('id').eq('instructor_id', ownerId)
            const ids = ((courses || []) as unknown as { id: string }[]).map((c) => c.id)
            if (ids.length) {
              const { data: enr } = await C().from('enrollments').select('student_id').in('course_id', ids).eq('student_id', targetId).limit(1)
              allowed = !!enr && (enr as unknown as unknown[]).length > 0
              if (!allowed) reason = 'not_student'
            } else {
              reason = 'not_student'
            }
          } else {
            reason = 'friends_only'
          }
        }
      }
      if (!allowed) return NextResponse.json({ error: reason || 'forbidden' }, { status: 403 })
      await C().from('group_members').insert({ group_id: gid, user_id: targetId, role: 'member', added_by: uid, created_at: new Date().toISOString() } as never)
      await audit(gid, uid, 'member.add', targetId, target.full_name)
      await notify(targetId, 'Adicionaram-te a um grupo', `Foste adicionado ao grupo "${group.name}".`, '/student/groups', 'group', uid)
      return NextResponse.json({ data: { ok: true } })
    }

    case 'group.remove_member': {
      const gid = String(body?.group_id || '')
      const targetId = String(body?.user_id || '')
      const { group, role } = await groupIdRole(gid, uid)
      if (!group || (role !== 'owner' && role !== 'admin' && !isAdmin)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      if (targetId === String(group.owner_id)) return NextResponse.json({ error: 'forbidden' }, { status: 400 })
      await C().from('group_members').delete().eq('group_id', gid).eq('user_id', targetId)
      const t = await C().from('profiles').select('full_name').eq('id', targetId).maybeSingle()
      const tName = ((t.data as unknown as { full_name?: string } | null) || {}).full_name || targetId
      await audit(gid, uid, 'member.remove', targetId, tName)
      return NextResponse.json({ data: { ok: true } })
    }

    case 'group.leave': {
      const gid = String(body?.group_id || '')
      const { group, role } = await groupIdRole(gid, uid)
      if (!group || !role) return NextResponse.json({ error: 'not_found' }, { status: 404 })
      if (role === 'owner') return NextResponse.json({ error: 'owner_cannot_leave' }, { status: 400 })
      await C().from('group_members').delete().eq('group_id', gid).eq('user_id', uid)
      await audit(gid, uid, 'member.leave', uid, user.full_name)
      return NextResponse.json({ data: { ok: true } })
    }

    case 'group.message': {
      const gid = String(body?.group_id || '')
      const text = String(body?.body || '').trim().slice(0, 4000)
      // v2.60 (Lote O): anexos + citação — validação server-side (corpo vazio SÓ com anexo)
      const aUrl = typeof body?.attachment_url === 'string' ? body.attachment_url : ''
      if (!text && !aUrl) return NextResponse.json({ error: 'empty' }, { status: 400 })
      const { role } = await groupIdRole(gid, uid)
      if (!role) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      const insRow: Record<string, unknown> = { group_id: gid, user_id: uid, body: text, created_at: new Date().toISOString() }
      if (aUrl) {
        if (!aUrl.startsWith('data:') || aUrl.length > 2_000_000) return NextResponse.json({ error: 'invalid_attachment' }, { status: 400 })
        const nm = typeof body?.attachment_name === 'string' ? body.attachment_name : ''
        if (nm.length > 200) return NextResponse.json({ error: 'invalid_attachment' }, { status: 400 })
        insRow.attachment_url = aUrl
        insRow.attachment_name = nm
        insRow.attachment_type = typeof body?.attachment_type === 'string' ? body.attachment_type.slice(0, 120) : null
        const sz = body?.attachment_size === undefined || body?.attachment_size === null ? NaN : Number(body.attachment_size)
        insRow.attachment_size = Number.isInteger(sz) && sz >= 0 && sz <= 1_900_000 ? sz : (Number.isNaN(sz) ? null : undefined)
        if (insRow.attachment_size === undefined) return NextResponse.json({ error: 'invalid_attachment' }, { status: 400 })
      }
      const rt = body?.reply_to ? String(body.reply_to) : ''
      if (rt) {
        // a mensagem citada tem de pertencer ao MESMO grupo
        const { data: ref } = await C().from('group_messages').select('id, group_id').eq('id', rt).maybeSingle()
        const refRow = ref as unknown as { id: string; group_id: string } | null
        if (!refRow || String(refRow.group_id) !== gid) return NextResponse.json({ error: 'invalid_reply' }, { status: 400 })
        insRow.reply_to = rt
      }
      const { data: ins, error } = await C().from('group_messages')
        .insert(insRow as never)
        .select('id, created_at')
        .single()
      if (error || !ins) return NextResponse.json({ error: 'db' }, { status: 500 })
      // menções → notificações (só para membros do grupo)
      const names = parseMentions(text)
      if (names.length) {
        const { data: ment } = await C().from('profiles').select('id, username').in('username', names)
        const rows = (ment || []) as unknown as { id: string; username?: string }[]
        for (const m of rows) {
          if (m.id === uid) continue
          const chk = await groupIdRole(gid, m.id)
          if (!chk.role) continue
          await notify(m.id, 'Menção num grupo', `${user.full_name} mencionou-te num grupo.`, '/student/groups', 'mention', uid)
        }
      }
      return NextResponse.json({ data: ins })
    }

    case 'group.delete_message': {
      const mid = String(body?.message_id || '')
      const r = await C().from('group_messages').select('id, group_id, user_id').eq('id', mid).maybeSingle()
      const msg = r.data as unknown as { id: string; group_id: string; user_id: string } | null
      if (!msg) return NextResponse.json({ error: 'not_found' }, { status: 404 })
      const { role } = await groupIdRole(msg.group_id, uid)
      const canDelete = msg.user_id === uid || role === 'owner' || isAdmin
      if (!canDelete) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
      await C().from('group_messages').delete().eq('id', mid)
      await audit(msg.group_id, uid, 'message.delete', msg.user_id, mid)
      return NextResponse.json({ data: { ok: true } })
    }

    default:
      return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })
  }
}
