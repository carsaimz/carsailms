#!/usr/bin/env python3
# v2.93.0 — acrescenta username/avatar aos joins das vistas (perfis clicáveis)
# Idempotente: cada patch verifica se o resultado já está presente (SKIP).
import re, sys, pathlib

P = pathlib.Path('/home/z/my-project/src/app/api/views/route.ts')
s = P.read_text(encoding='utf-8')
orig = s
ok = True

def sub_once(marker_re, new, name, insert_after=None):
    """Insert `new` after the line matching marker_re (idempotent: skip if new already in s)."""
    global s, ok
    if new.strip() and new in s:
        print(f'SKIP {name} (já presente)')
        return
    m = re.search(marker_re, s)
    if not m:
        print(f'FAIL {name}: marcador não encontrado: {marker_re[:80]}')
        ok = False
        return
    line_end = s.index('\n', m.start())
    s = s[:line_end + 1] + new + s[line_end + 1:]
    print(f'OK   {name}')

def repl_exact(old, new, name, already_re=None):
    global s, ok
    if new in s:
        print(f'SKIP {name} (já presente)')
        return
    if already_re and re.search(already_re, s):
        print(f'SKIP {name} (já presente, variante)')
        return
    if old not in s:
        print(f'FAIL {name}: bloco não encontrado')
        ok = False
        return
    s = s.replace(old, new, 1)
    print(f'OK   {name}')

# 1) post_detail — comentários com avatar + username
repl_exact(
    "comments: comments.filter((c) => c.post_id === post.id).map((c) => ({ ...c, user_name: profiles.find((pr) => pr.id === c.user_id)?.full_name || 'An",
    "comments: comments.filter((c) => c.post_id === post.id).map((c) => { const u = profiles.find((pr) => pr.id === c.user_id); return { ...c, user_name: u?.full_name || 'An\u00f3nimo', user_avatar: (u?.avatar_base64 as string | null) || null, user_username: (u?.username as string | null) || null } }),",
    'post_detail.comments',
    already_re=r"comments\.filter\(\(c\) => c\.post_id === post\.id\)\.map\(\(c\) => \{[\s\S]{0,400}?user_username",
)

# 2) course_detail — reviews com avatar + username
repl_exact(
    ".map((r) => ({ ...r, user_name: profiles.find((p) => p.id === r.user_id)?.full_name || 'An",
    ".map((r) => { const u = profiles.find((p) => p.id === r.user_id); return { ...r, user_name: u?.full_name || 'An\u00f3nimo', user_avatar: (u?.avatar_base64 as string | null) || null, user_username: (u?.username as string | null) || null } })",
    'course_detail.reviews',
    already_re=r"\.map\(\(r\) => \{\s*const u = profiles\.find\(\(p\) => p\.id === r\.user_id\)",
)

# 3) forum_threads_list — author_username
sub_once(
    r"author_avatar: \(a\?\.avatar_base64 as string \| null\) \|\| null,\n            is_mine: !!uid && String\(r\.author_id\) === uid,",
    "            author_username: (a?.username as string | null) || null,",
    'forum_threads_list.username',
)

# 4) forum_thread_detail — prof()
sub_once(
    r"const prof = \(p: Row \| undefined\) => \(\{\n          author_name: String\(p\?\.full_name \|\| ''\) \|\| 'Membro',\n          author_role: String\(p\?\.role \|\| 'student'\),\n          author_avatar: \(p\?\.avatar_base64 as string \| null\) \|\| null,",
    "          author_username: (p?.username as string | null) || null,",
    'forum_thread_detail.prof',
)

# 5) qa — user_username
sub_once(
    r"user_avatar: author\?\.avatar_base64 \|\| null,\n            answered_by_name:",
    "            user_username: (author?.username as string | null) || null,",
    'qa.user_username',
)

# 6) conversations_full — other_username (linha compacta)
repl_exact(
    "other_role: other?.role || '', other_frame: fm.get(String(otherId)) || null,",
    "other_role: other?.role || '', other_username: (other?.username as string | null) || null, other_frame: fm.get(String(otherId)) || null,",
    'conversations_full.username',
)

# 7) chat_search — other_username
repl_exact(
    "other_avatar: (other as Row | undefined)?.avatar_base64 || null, other_frame: fm.get(String(otherId)) || null,",
    "other_avatar: (other as Row | undefined)?.avatar_base64 || null, other_username: (other?.username as string | null) || null, other_frame: fm.get(String(otherId)) || null,",
    'chat_search.username',
)

# 8) mensagens directas — sender_username
repl_exact(
    "sender_avatar: (sender as Row | undefined)?.avatar_base64 || null, sender_frame: fm.get(String(m.sender_id)) || null }",
    "sender_avatar: (sender as Row | undefined)?.avatar_base64 || null, sender_username: (sender?.username as string | null) || null, sender_frame: fm.get(String(m.sender_id)) || null }",
    'messages.sender_username',
)

if not ok:
    print('ABORTADO — nada gravado')
    sys.exit(1)
if s == orig:
    print('Nenhuma alteração (tudo já presente)')
else:
    P.write_text(s, encoding='utf-8')
    print('Gravado:', P)
