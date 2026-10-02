#!/usr/bin/env python3
# v2.86.1 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.86.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.86.1] — 2026-10-03

### Corrigido — Miniatura/capa do post agora aparece em TODO o lado (não só no blog)
- CAUSA RAIZ: o editor do admin grava a imagem do post na coluna `thumbnail_base64`, mas o HOME, a própria POSTAGEM (SPA) e a página SSR `/b/[slug]` só liam `cover_base64` (coluna que nenhum editor preenche) — por isso só a lista do blog, que já lia a miniatura primeiro, mostrava a imagem e os restantes ficavam no gradiente de fallback
- Home (secção «Últimos artigos») e página da postagem mostram agora `thumbnail_base64 || cover_base64`; tipo `Post` ganhou `thumbnail_base64`/`category` oficiais (menos casts)
- `/api/cover/[id]` (partilhas sociais/OG) faz FALLBACK para a miniatura quando não há capa — os previews do WhatsApp/Facebook/X/Twitter voltam a ter imagem
- Página SSR `/b/[slug]` (SEO) ganhou a imagem de destaque do artigo (`<img>` servida por `/api/cover` com cache) quando o post tem imagem

### Corrigido — «Falha ao registar» no bot do Discord (erro 50240 do Entry Point)
- O Discord rejeita o registo em lote (PUT) que remove o comando de Entry Point (type 4) que a aplicação já tiver: «You cannot remove this app's Entry Point command in a bulk update operation» — mesmo com Application ID e Token correctos
- «Registar comandos /lms» agora BUSCA os comandos existentes e PRESERVA o(s) do tipo 4 no payload do PUT (campos de escrita limpos, ignorando os read-only); se o PUT ainda assim falhar, faz fallback a POST individual por comando (que NÃO apaga nada)
- Resultado: quem criou a app no portal do Discord e deixou o comando de Entry Point consegue registar `/lms` + `/chat` sem apagar nada

'''

EN = '''## [v2.86.1] — 2026-10-03

### Fixed — Post thumbnail/cover now shows EVERYWHERE (not only on the blog)
- ROOT CAUSE: the admin editor saves the post image into the `thumbnail_base64` column, but the HOME, the POST page itself (SPA) and the SSR `/b/[slug]` page only read `cover_base64` (a column no editor fills) — only the blog list, which already read the thumbnail first, showed the image while the others fell back to the gradient
- Home (latest articles section) and the post page now render `thumbnail_base64 || cover_base64`; the `Post` type gained official `thumbnail_base64`/`category` fields (fewer casts)
- `/api/cover/[id]` (social/OG shares) now FALLS BACK to the thumbnail when there is no cover — WhatsApp/Facebook/X/Twitter previews get their image back
- SSR `/b/[slug]` page (SEO) gained the article's featured image (`<img>` served by `/api/cover` with caching) when the post has one

### Fixed — Discord bot «Failed to register» (Entry Point error 50240)
- Discord rejects a bulk overwrite (PUT) that would remove the app's Entry Point command (type 4): «You cannot remove this app's Entry Point command in a bulk update operation» — even with a perfectly correct Application ID and Token
- «Register /lms commands» now FETCHES the existing commands and PRESERVES the type-4 one(s) in the PUT payload (writable fields only, read-only ones stripped); if the PUT still fails, it falls back to individual POST per command (which deletes NOTHING)
- Result: apps created on the Discord portal with an Entry Point command can register `/lms` + `/chat` without wiping anything

'''

ROAD_PT = '''### v2.86.1 — Miniatura do post em todo o lado + registo Discord sem erro 50240 ✅
- Home, postagem (SPA) e página SSR `/b/[slug]` mostram a miniatura/capa do post; partilhas sociais com imagem de novo (fallback `/api/cover` → thumbnail)
- «Registar comandos /lms» preserva o comando Entry Point (type 4) do Discord e tem fallback POST individual — erro 50240 resolvido

'''

ROAD_EN = '''### v2.86.1 — Post thumbnail everywhere + Discord registration without error 50240 ✅
- Home, post page (SPA) and SSR `/b/[slug]` show the post thumbnail/cover; social shares have their image again (`/api/cover` → thumbnail fallback)
- «Register /lms commands» preserves the Discord Entry Point command (type 4) and has an individual POST fallback — error 50240 solved

'''

def prepend(path, text, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    open(p, 'w', encoding='utf-8').write(text + src)
    print(f'OK {path}')

def insert_before(path, text, anchor, sent):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if sent in src:
        print(f'SKIP {path} (já tem {sent})'); return
    idx = src.find(anchor)
    if idx < 0:
        print(f'AVISO: âncora {anchor} não achada em {path}'); return
    open(p, 'w', encoding='utf-8').write(src[:idx] + text + src[idx:])
    print(f'OK {path}')

if __name__ == '__main__':
    prepend('CHANGELOG.pt.md', PT, '[v2.86.1]')
    prepend('CHANGELOG.md', EN, '[v2.86.1]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.86.0', '### v2.86.1')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.86.0', '### v2.86.1')
