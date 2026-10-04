# Carsai LMS — v2.93.0: docs (CHANGELOG ×2 + ROADMAP ×2)
# Padrão: idempotente (SKIP se a versão já existir), âncoras v2.92.0,
# datas via .replace('{today}', TODAY) — NUNCA .format().
import sys

TODAY = '2026-10-04'

CHANGELOG_EN = """## [v2.93.0] — {today}

### Added / Improved
- Social profiles are now CLICKABLE everywhere someone's profile appears: forum (topic list, topic page and every reply), blog post comments, course reviews, lesson Q&A, direct chat (conversation list, header, admin moderation), group chat, friends/requests/search and group members — new shared `ProfileLink` component navigates to `/u/<username>` (or `/u/<id>` when the member has no username yet); opens the public social profile (friend button, badges, courses)
- Commenter avatars FIXED on posts: blog post comments and course reviews showed only a letter circle — now they show the real `avatar_base64` via `UserAvatar` (views `post_detail` and `course_detail` now join commenter/reviewer username + avatar)
- Views now return `author_username` / `user_username` / `other_username` / `sender_username` (forum ×2, post comments, reviews, Q&A, conversations, chat search, messages) so profile links can use clean @username URLs with automatic id fallback
- Toasts never clipped at the top anymore: the Sonner toaster now offsets by `env(safe-area-inset-*)` on all edges (desktop `offset` + `mobileOffset` for <600px) — in the Android app (edge-to-edge status bar) the toast top no longer hides behind the status bar
- Firebase PREPARED (plug-and-play): new `src/lib/firebase.ts` (lazy SDK — loads ONLY when keys exist, zero bundle cost otherwise), FCM token helper, analytics helper honouring Do-Not-Track, `/firebase-messaging-sw.js` generated dynamically with the keys injected server-side; Admin → Settings → Firebase panel shows live key status (green/amber) + 4-step activation guide; full guides docs/FIREBASE-GUIA.md (PT) + docs/FIREBASE-GUIDE.md (EN); same `NEXT_PUBLIC_FIREBASE_*` names the wizard (step 5) already saves; `firebase` v12 dependency added (dynamic import)
- i18n: 11 new keys ×8 languages (u.viewProfile + admin.fb.*) = 88 insertions; automated audit: 0 missing keys across 2,640 keys ×8 languages

"""

CHANGELOG_PT = """## [v2.93.0] — {today}

### Adicionado / Melhorado
- Perfis sociais CLICÁVEIS em todos os lugares que mostram o perfil de alguém: fórum (lista, página do tópico e cada resposta), comentários das postagens do blog, avaliações de cursos, Q&A das aulas, chat directo (lista de conversas, cabeçalho, moderação admin), chat de grupos, amigos/pedidos/pesquisa e membros de grupos — novo componente partilhado `ProfileLink` leva a `/u/<username>` (ou `/u/<id>` quando o membro ainda não tem username); abre o perfil social público (botão de amizade, emblemas, cursos)
- Avatar do comentador CORRIGIDO nas postagens: os comentários do blog e as avaliações de cursos mostravam só um círculo com letra — agora mostram o `avatar_base64` real via `UserAvatar` (as vistas `post_detail` e `course_detail` passam a juntar username + avatar do comentador/avaliador)
- As vistas devolvem `author_username` / `user_username` / `other_username` / `sender_username` (fórum ×2, comentários, reviews, Q&A, conversas, pesquisa de chat, mensagens) para os links de perfil usarem URLs limpos de @username com fallback automático para o id
- Toasts nunca mais cortados por cima: o Sonner agora respeita `env(safe-area-inset-*)` em todas as margens (`offset` desktop + `mobileOffset` <600px) — na app Android (barra de estado edge-to-edge) o topo do toast já não fica atrás da barra
- Firebase PREPARADO (plug-and-play): novo `src/lib/firebase.ts` (SDK lazy — só carrega quando as chaves existem, custo zero no bundle caso contrário), helper de token FCM, helper de analytics que respeita Do-Not-Track, `/firebase-messaging-sw.js` gerado dinamicamente com as chaves injectadas no servidor; painel Admin → Configurações → Firebase com estado real das chaves (verde/âmbar) + guia de 4 passos; guias completos docs/FIREBASE-GUIA.md (PT) + docs/FIREBASE-GUIDE.md (EN); os mesmos nomes `NEXT_PUBLIC_FIREBASE_*` que o wizard (Passo 5) já guarda; dependência `firebase` v12 (import dinâmico)
- i18n: 11 chaves novas ×8 idiomas (u.viewProfile + ad.fb.*) = 88 inserções; auditoria automática: 0 chaves em falta nas 2,640 chaves ×8 idiomas

"""

ROADMAP_EN = """### v2.93.0 — {today}
- [x] Clickable social profiles everywhere (forum, blog comments, reviews, Q&A, chat, groups, friends) via shared ProfileLink → /u/<username|id>
- [x] Commenter avatar fix on posts (blog comments + course reviews now show real avatars)
- [x] Toasts safe-area offset (never clipped behind the Android/iPhone status bar)
- [x] Firebase plug-and-play (lazy SDK + FCM service worker + admin status panel + guides PT/EN) — keys pending from the owner

"""

ROADMAP_PT = """### v2.93.0 — {today}
- [x] Perfis sociais clicáveis em todo o lado (fórum, comentários do blog, reviews, Q&A, chat, grupos, amigos) via ProfileLink partilhado → /u/<username|id>
- [x] Avatar do comentador corrigido nas postagens (comentários do blog + reviews mostram o avatar real)
- [x] Toasts com offset de safe-area (nunca mais cortados pela barra de estado Android/iPhone)
- [x] Firebase plug-and-play (SDK lazy + service worker FCM + painel de estado no admin + guias PT/EN) — chaves pendentes do dono

"""

JOBS = [
    ('CHANGELOG.md', '## [v2.92.0]', CHANGELOG_EN),
    ('CHANGELOG.pt.md', '## [v2.92.0]', CHANGELOG_PT),
    ('ROADMAP.md', '### v2.92.0', ROADMAP_EN),
    ('ROADMAP.pt.md', '### v2.92.0', ROADMAP_PT),
]

ok = True
for path, anchor, block in JOBS:
    s = open(path, encoding='utf-8').read()
    if 'v2.93.0' in s:
        print(f'SKIP {path} (v2.93.0 já existe)')
        continue
    if anchor not in s:
        print(f'ERRO âncora não encontrada em {path}: {anchor}')
        ok = False
        continue
    s = s.replace(anchor, block.replace('{today}', TODAY) + anchor, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print(f'OK {path} → v2.93.0 inserida antes de «{anchor}»')

if not ok:
    sys.exit(1)
print('Docs v2.93.0 concluídos')
