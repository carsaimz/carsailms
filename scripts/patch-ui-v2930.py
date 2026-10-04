#!/usr/bin/env python3
# v2.93.0 — Perfis sociais CLICÁVEIS em todas as superfícies + componente ProfileLink
# + fix de toasts (safe-area). Idempotente: SKIP se o resultado já existe;
# aborta a gravação do ficheiro se algum âncora falhar (nunca grava a meio).
import sys, pathlib

BASE = pathlib.Path('/home/z/my-project/src')
fails = []

def patch_file(path, patches):
    """patches: list of (name, old, new, count) — count=None → replace all."""
    p = BASE / path
    s = p.read_text(encoding='utf-8')
    orig = s
    file_ok = True
    for (name, old, new, cnt) in patches:
        if new in s:
            print(f'  SKIP {path} :: {name}')
            continue
        n = s.count(old)
        if n == 0:
            print(f'  FAIL {path} :: {name} (bloco não encontrado)')
            fails.append(f'{path}::{name}')
            file_ok = False
            continue
        want = cnt if cnt is not None else n
        if n < want:
            print(f'  FAIL {path} :: {name} (esperava {want}, achei {n})')
            fails.append(f'{path}::{name}')
            file_ok = False
            continue
        s = s.replace(old, new) if cnt is None else s.replace(old, new, cnt)
        print(f'  OK   {path} :: {name} (x{want})')
    if file_ok and s != orig:
        p.write_text(s, encoding='utf-8')
        print(f'  GRAVADO {path}')
    elif not file_ok:
        print(f'  NÃO GRAVADO (falhas) {path}')

# ── 1) shared.tsx: componente ProfileLink ─────────────────────────
PROFILE_LINK = '''/** v2.93: PERFIL SOCIAL CLIC\u00c1VEL \u2014 wrapper leve que leva a /u/<username>
 *  (ou /u/<id> quando o membro ainda n\u00e3o escolheu username). Usado em TODOS os
 *  lugares que mostram o perfil de algu\u00e9m: f\u00f3rum, coment\u00e1rios do blog,
 *  avalia\u00e7\u00f5es de cursos, Q&A das aulas, mensagens e p\u00e1ginas sociais.
 *  stopPropagation() evita activar cart\u00f5es/bot\u00f5es pais; acess\u00edvel por teclado. */
export function ProfileLink({ userId, username, children, className, title }: {
  userId?: string | null
  username?: string | null
  children: React.ReactNode
  className?: string
  title?: string
}) {
  const navigate = useApp((s) => s.navigate)
  const { t } = useI18n()
  const target = username ? `u/${username}` : userId ? `u/${userId}` : null
  if (!target) return <>{children}</>
  const go = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(target)
  }
  return (
    <span
      role="link"
      tabIndex={0}
      data-profile-link={target}
      title={title || t('u.viewProfile')}
      className={cn('cursor-pointer rounded-sm outline-none hover:underline underline-offset-2 focus-visible:ring-2 focus-visible:ring-ring', className)}
      onClick={go}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') go(e) }}
    >
      {children}
    </span>
  )
}

'''
patch_file('components/lms/shared.tsx', [
    ('ProfileLink component', '/** Chip de tag equipada', PROFILE_LINK + '/** Chip de tag equipada', 1),
])

# ── 2) forum.tsx ──────────────────────────────────────────────────
patch_file('components/views/forum.tsx', [
    ('import ProfileLink',
     "import { Empty, Loading, UserAvatar } from '@/components/lms/shared'",
     "import { Empty, Loading, UserAvatar, ProfileLink } from '@/components/lms/shared'", 1),
    ('types author_username (thread+reply)',
     'author_role: string; author_avatar?: string | null',
     'author_role: string; author_avatar?: string | null; author_username?: string | null', 2),
    ('lista: avatar clic\u00e1vel',
     '<UserAvatar src={th.author_avatar} name={th.author_name} className="w-9 h-9 text-xs shrink-0" />',
     '<ProfileLink userId={th.author_id} username={th.author_username}><UserAvatar src={th.author_avatar} name={th.author_name} className="w-9 h-9 text-xs shrink-0" /></ProfileLink>', 1),
    ('lista: nome do autor clic\u00e1vel',
     '''<span className="font-medium text-foreground/80">{th.author_name}</span>
                    <RoleBadge role={th.author_role} />
                    <span>\u00b7 {fmtDate(th.created_at)}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {th.replies_count}</span>''',
     '''<ProfileLink userId={th.author_id} username={th.author_username} className="font-medium text-foreground/80">{th.author_name}</ProfileLink>
                    <RoleBadge role={th.author_role} />
                    <span>\u00b7 {fmtDate(th.created_at)}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {th.replies_count}</span>''', 1),
    ('detalhe: avatar+nome do autor clic\u00e1veis',
     '''<UserAvatar src={th.author_avatar} name={th.author_name} className="w-6 h-6 text-[10px]" />
            <span className="font-medium text-foreground/80">{th.author_name}</span>''',
     '''<ProfileLink userId={th.author_id} username={th.author_username}><UserAvatar src={th.author_avatar} name={th.author_name} className="w-6 h-6 text-[10px]" /></ProfileLink>
            <ProfileLink userId={th.author_id} username={th.author_username} className="font-medium text-foreground/80">{th.author_name}</ProfileLink>''', 1),
    ('resposta: avatar clic\u00e1vel',
     '<UserAvatar src={r.author_avatar} name={r.author_name} className="w-7 h-7 text-xs shrink-0" />',
     '<ProfileLink userId={r.author_id} username={r.author_username}><UserAvatar src={r.author_avatar} name={r.author_name} className="w-7 h-7 text-xs shrink-0" /></ProfileLink>', 1),
    ('resposta: nome clic\u00e1vel',
     '<span className="font-medium text-foreground/80">{r.author_name}</span>',
     '<ProfileLink userId={r.author_id} username={r.author_username} className="font-medium text-foreground/80">{r.author_name}</ProfileLink>', 1),
])

# ── 3) public.tsx (coment\u00e1rios do blog + avalia\u00e7\u00f5es) ─────────────────
patch_file('components/views/public.tsx', [
    ('import ProfileLink',
     "import { B64Image, CourseCard, CourseThumb, RichContent, Loading, Empty, UserAvatar, TagChip, VerifiedBadge, fmtMin, type AvatarFrame } from '@/components/lms/shared'",
     "import { B64Image, CourseCard, CourseThumb, RichContent, Loading, Empty, UserAvatar, ProfileLink, TagChip, VerifiedBadge, fmtMin, type AvatarFrame } from '@/components/lms/shared'", 1),
    ('tipo reviews + avatar/username',
     'reviews?: (Review & { user_name?: string })[]; enrolled?: boolean',
     'reviews?: (Review & { user_name?: string; user_avatar?: string | null; user_username?: string | null })[]; enrolled?: boolean', 1),
    ('tipo comments + avatar/username',
     'comments?: (Comment & { user_name?: string })[]',
     'comments?: (Comment & { user_name?: string; user_avatar?: string | null; user_username?: string | null })[]', 1),
    ('blog: comentador com AVATAR real + clique',
     '''<div key={c.id} className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center font-bold text-sm uppercase shrink-0">{(c.user_name || 'A').charAt(0)}</div>
              <div className="flex-1 bg-secondary/50 rounded-xl px-4 py-3">
                <p className="text-sm font-medium">{c.user_name}</p>''',
     '''<div key={c.id} className="flex gap-3">
              {/* v2.93: comentador com AVATAR real + clique para o perfil social */}
              <ProfileLink userId={c.user_id} username={c.user_username} className="shrink-0">
                <UserAvatar src={c.user_avatar || undefined} name={c.user_name || 'A'} className="w-9 h-9 text-sm" />
              </ProfileLink>
              <div className="flex-1 bg-secondary/50 rounded-xl px-4 py-3">
                <p className="text-sm font-medium"><ProfileLink userId={c.user_id} username={c.user_username}>{c.user_name}</ProfileLink></p>''', 1),
    ('curso: avaliador com AVATAR real + clique',
     '''<div key={r.id} className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 text-white text-sm font-bold flex items-center justify-center shrink-0 uppercase">
                      {(r.user_name || 'A').charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{r.user_name}</p>''',
     '''<div key={r.id} className="flex gap-3">
                    {/* v2.93: avaliador com AVATAR real + clique para o perfil social */}
                    <ProfileLink userId={r.user_id} username={r.user_username} className="shrink-0">
                      <UserAvatar src={r.user_avatar || undefined} name={r.user_name || 'A'} className="w-9 h-9 text-sm" />
                    </ProfileLink>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm"><ProfileLink userId={r.user_id} username={r.user_username}>{r.user_name}</ProfileLink></p>''', 1),
])

# ── 4) student.tsx (Q&A das aulas) ────────────────────────────────
patch_file('components/views/student.tsx', [
    ('import ProfileLink',
     "import { B64Image, RichContent, RichEditor, Loading, Empty, StatCard, gradientFor, UserAvatar, fmtMin, type AvatarFrame } from '@/components/lms/shared'",
     "import { B64Image, RichContent, RichEditor, Loading, Empty, StatCard, gradientFor, UserAvatar, ProfileLink, fmtMin, type AvatarFrame } from '@/components/lms/shared'", 1),
    ('tipo QA + user_username',
     'user_id: string; user_name: string; user_avatar: string | null; answered_by_name: string | null',
     'user_id: string; user_name: string; user_avatar: string | null; user_username: string | null; answered_by_name: string | null', 1),
    ('QA: avatar clic\u00e1vel',
     '<UserAvatar src={r.user_avatar || undefined} name={r.user_name || \'U\'} className="w-7 h-7 text-xs" />',
     '<ProfileLink userId={r.user_id} username={r.user_username}><UserAvatar src={r.user_avatar || undefined} name={r.user_name || \'U\'} className="w-7 h-7 text-xs" /></ProfileLink>', 1),
    ('QA: nome clic\u00e1vel',
     '<p className="text-xs font-medium truncate">{r.user_name || \'Estudante\'} <span className="text-muted-foreground font-normal">',
     '<p className="text-xs font-medium truncate"><ProfileLink userId={r.user_id} username={r.user_username}>{r.user_name || \'Estudante\'}</ProfileLink> <span className="text-muted-foreground font-normal">', 1),
])

# ── 5) chat-core.tsx ──────────────────────────────────────────────
patch_file('components/messages/chat-core.tsx', [
    ('import ProfileLink',
     "import { Loading, UserAvatar, type AvatarFrame } from '@/components/lms/shared'",
     "import { Loading, UserAvatar, ProfileLink, type AvatarFrame } from '@/components/lms/shared'", 1),
    ('tipo Conv + other_username',
     "type Conv = Record<string, unknown> & { other_name?: string; other_id?: string; other_avatar?: string;",
     "type Conv = Record<string, unknown> & { other_name?: string; other_id?: string; other_avatar?: string; other_username?: string | null;", 1),
    ('tipo Msg + sender_username',
     "type Msg = Record<string, unknown> & { sender_id?: string; sender_name?: string; sender_avatar?: string;",
     "type Msg = Record<string, unknown> & { sender_id?: string; sender_name?: string; sender_avatar?: string; sender_username?: string | null;", 1),
    ('tipo Hit + other_username',
     'other_id?: string; other_name?: string; other_avatar?: string; other_frame?: AvatarFrame | null }',
     'other_id?: string; other_name?: string; other_avatar?: string; other_username?: string | null; other_frame?: AvatarFrame | null }', 1),
    ('tipo GDetail members + username',
     'members: { id: string; group_role: string; full_name: string; avatar_base64: string | null; role: string; frame: AvatarFrame | null }[]',
     'members: { id: string; group_role: string; full_name: string; username?: string | null; avatar_base64: string | null; role: string; frame: AvatarFrame | null }[]', 1),
    ('pesquisa: avatar clic\u00e1vel',
     '<UserAvatar src={String(h.other_avatar || \'\') || undefined} name={String(h.other_name || \'U\')} rounded="rounded-full" className="w-6 h-6 text-[10px]" frame={h.other_frame || null} />',
     '<ProfileLink userId={String(h.other_id || \'\') || undefined} username={h.other_username || null}><UserAvatar src={String(h.other_avatar || \'\') || undefined} name={String(h.other_name || \'U\')} rounded="rounded-full" className="w-6 h-6 text-[10px]" frame={h.other_frame || null} /></ProfileLink>', 1),
    ('lista conversas: avatar clic\u00e1vel',
     '<UserAvatar src={String(c.other_avatar || \'\') || undefined} name={String(c.other_name || \'U\')} rounded="rounded-full" className="w-10 h-10 text-sm" frame={c.other_frame || null} />',
     '<ProfileLink userId={String(c.other_id || \'\') || undefined} username={c.other_username || null}><UserAvatar src={String(c.other_avatar || \'\') || undefined} name={String(c.other_name || \'U\')} rounded="rounded-full" className="w-10 h-10 text-sm" frame={c.other_frame || null} /></ProfileLink>', 1),
    ('cabe\u00e7alho conversa: avatar clic\u00e1vel',
     '<UserAvatar src={String(selConvRow?.other_avatar || \'\') || undefined} name={String(selConvRow?.other_name || \'U\')} rounded="rounded-full" className="w-8 h-8 text-xs" frame={(selConvRow?.other_frame as AvatarFrame) || null} />',
     '<ProfileLink userId={String(selConvRow?.other_id || \'\') || undefined} username={selConvRow?.other_username || null}><UserAvatar src={String(selConvRow?.other_avatar || \'\') || undefined} name={String(selConvRow?.other_name || \'U\')} rounded="rounded-full" className="w-8 h-8 text-xs" frame={(selConvRow?.other_frame as AvatarFrame) || null} /></ProfileLink>', 1),
    ('cabe\u00e7alho conversa: nome clic\u00e1vel',
     '<p className="text-sm font-medium truncate">{selConvRow?.other_name || \'\u2014\'}</p>',
     '<p className="text-sm font-medium truncate"><ProfileLink userId={String(selConvRow?.other_id || \'\') || undefined} username={selConvRow?.other_username || null}>{selConvRow?.other_name || \'\u2014\'}</ProfileLink></p>', 1),
    ('modera\u00e7\u00e3o admin: avatar clic\u00e1vel',
     '<UserAvatar src={(m.sender_avatar as string) || undefined} name={String(m.sender_name || \'U\')} className="w-7 h-7 text-xs" frame={(m.sender_frame as AvatarFrame) || null} />',
     '<ProfileLink userId={String(m.sender_id || \'\') || undefined} username={(m.sender_username as string | null) || null}><UserAvatar src={(m.sender_avatar as string) || undefined} name={String(m.sender_name || \'U\')} className="w-7 h-7 text-xs" frame={(m.sender_frame as AvatarFrame) || null} /></ProfileLink>', 1),
    ('modera\u00e7\u00e3o admin: nome clic\u00e1vel',
     '<p className="text-[10px] font-semibold opacity-60 mb-0.5">{String(m.sender_name)} \u00b7 {fmtDate(String(m.created_at))}</p>',
     '<p className="text-[10px] font-semibold opacity-60 mb-0.5"><ProfileLink userId={String(m.sender_id || \'\') || undefined} username={(m.sender_username as string | null) || null}>{String(m.sender_name)}</ProfileLink> \u00b7 {fmtDate(String(m.created_at))}</p>', 1),
    ('contactos: avatar clic\u00e1vel',
     '<UserAvatar src={i.avatar_base64 || undefined} name={i.full_name || \'U\'} rounded="rounded-full" className="w-9 h-9 text-sm" frame={i.frame || null} />',
     '<ProfileLink userId={i.id} username={i.username || null}><UserAvatar src={i.avatar_base64 || undefined} name={i.full_name || \'U\'} rounded="rounded-full" className="w-9 h-9 text-sm" frame={i.frame || null} /></ProfileLink>', 1),
    ('candidatos grupo: avatar clic\u00e1vel',
     '<UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || \'U\'} rounded="rounded-full" className="w-7 h-7 text-xs" frame={p.frame || null} />',
     '<ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || \'U\'} rounded="rounded-full" className="w-7 h-7 text-xs" frame={p.frame || null} /></ProfileLink>', 1),
    ('membros grupo: avatar+nome clic\u00e1veis',
     '<UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || \'U\'} rounded="rounded-full" className="w-8 h-8 text-xs" frame={m.frame || null} />',
     '<ProfileLink userId={m.id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || \'U\'} rounded="rounded-full" className="w-8 h-8 text-xs" frame={m.frame || null} /></ProfileLink>', 1),
    ('membros grupo: nome clic\u00e1vel',
     '''<p className="text-sm font-medium truncate">
                          {m.full_name || 'U'}''',
     '''<p className="text-sm font-medium truncate">
                          <ProfileLink userId={m.id} username={m.username || null}>{m.full_name || 'U'}</ProfileLink>''', 1),
])

# ── 6) social.tsx ─────────────────────────────────────────────────
patch_file('components/views/social.tsx', [
    ('import ProfileLink',
     "import { UserAvatar, Loading, Empty, BadgeIcon, type AvatarFrame } from '@/components/lms/shared'",
     "import { UserAvatar, ProfileLink, Loading, Empty, BadgeIcon, type AvatarFrame } from '@/components/lms/shared'", 1),
    ('pedidos: clique com fallback id + avatar clic\u00e1vel',
     '''<UserAvatar src={r.avatar_base64 || undefined} name={r.full_name || 'U'} className="w-9 h-9 text-sm" frame={r.frame || null} />
                <button className="min-w-0 flex-1 text-left" onClick={() => r.username && navigate(`u/${r.username}`)}>''',
     '''<ProfileLink userId={r.id} username={r.username || null}><UserAvatar src={r.avatar_base64 || undefined} name={r.full_name || 'U'} className="w-9 h-9 text-sm" frame={r.frame || null} /></ProfileLink>
                <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`u/${r.username || r.id}`)}>''', 1),
    ('amigos: clique com fallback id + avatar clic\u00e1vel',
     '''<UserAvatar src={f.avatar_base64 || undefined} name={f.full_name || 'U'} className="w-10 h-10 text-sm" frame={f.frame || null} />
                <button className="min-w-0 flex-1 text-left" onClick={() => f.username && navigate(`u/${f.username}`)} data-testid={`friend-${f.fid}`}>''',
     '''<ProfileLink userId={f.id} username={f.username || null}><UserAvatar src={f.avatar_base64 || undefined} name={f.full_name || 'U'} className="w-10 h-10 text-sm" frame={f.frame || null} /></ProfileLink>
                <button className="min-w-0 flex-1 text-left" onClick={() => navigate(`u/${f.username || f.id}`)} data-testid={`friend-${f.fid}`}>''', 1),
    ('pesquisa amigos: avatar+nome clic\u00e1veis',
     '''<UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{p.full_name}</p>
                  <p className="text-xs text-muted-foreground truncate">{p.username ? `@${p.username}` : ''}</p>
                </div>''',
     '''<ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate"><ProfileLink userId={p.id} username={p.username || null}>{p.full_name}</ProfileLink></p>
                  <p className="text-xs text-muted-foreground truncate">{p.username ? `@${p.username}` : ''}</p>
                </div>''', 1),
    ('grupo: mensagens avatar+nome clic\u00e1veis',
     '''<UserAvatar src={m.avatar_base64 || undefined} name={m.user_name || 'U'} className="w-8 h-8 text-xs shrink-0" frame={m.frame || null} />''',
     '''<ProfileLink userId={m.user_id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.user_name || 'U'} className="w-8 h-8 text-xs shrink-0" frame={m.frame || null} /></ProfileLink>''', 1),
    ('grupo: membros (detalhe) avatar clic\u00e1vel',
     '''<UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || 'U'} className="w-9 h-9 text-sm" frame={m.frame || null} />''',
     '''<ProfileLink userId={m.id} username={m.username || null}><UserAvatar src={m.avatar_base64 || undefined} name={m.full_name || 'U'} className="w-9 h-9 text-sm" frame={m.frame || null} /></ProfileLink>''', 1),
    ('grupo: candidatos avatar+nome clic\u00e1veis',
     '''<UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{p.full_name}</p>''',
     '''<ProfileLink userId={p.id} username={p.username || null}><UserAvatar src={p.avatar_base64 || undefined} name={p.full_name || 'U'} className="w-9 h-9 text-sm" frame={p.frame || null} /></ProfileLink>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate"><ProfileLink userId={p.id} username={p.username || null}>{p.full_name}</ProfileLink></p>''', 1),
])

print()
if fails:
    print(f'FALHAS ({len(fails)}):', ', '.join(fails))
    sys.exit(1)
print('TODOS OS PATCHES OK')
