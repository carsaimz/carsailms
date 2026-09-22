#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.37: documentação — CHANGELOG ×2 e ROADMAP ×2 (secção concluída)."""
import io, sys, pathlib
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
ROOT = pathlib.Path('/home/z/my-project')

PT = """## [v2.37.0] — 2026-09-22

### Correcções críticas
- fix: **NAVEGAÇÃO RESTAURADA (crítico)** — desde a v2.35 que **qualquer página ficava presa no home** (o URL mudava mas a vista não): o componente que substituiu o inicializador do router na v2.35 **perdeu a chamada `initRouter` e o carregamento da sessão/definições**. Tudo restaurado (`initRouter` + `loadSession` + `loadSettings` + callback OAuth) — os URLs `/courses`, `/blog`, `/student/*`, `/admin/*` etc. voltam a renderizar as páginas certas e a sessão carrega / critical routing fix
- fix: **logo do herói** — o azulejo do herói usava `/logo.svg`, que era o **logótipo de terceiros z.ai**; agora usa `/logo.png` (a marca oficial CARSAI LMS, preto/vermelho) e o `logo.svg` foi substituído por uma **marca vetorial própria** (C + capa de formando) / hero shows the real platform logo
- fix: **Chatbot usa IA a sério** — o CarsaiBot **responde SEMPRE por IA**; o **CarsaiBrain deixou de responder** — passa a ser apenas **fonte de contexto** (catálogo, gamificação, página actual, trechos RAG das aulas) no system prompt da IA. Sem nenhum provedor disponível o widget mostra uma **mensagem de erro clara traduzida nos 8 idiomas** (`cb.noProvider`) — nunca mais respostas locais "falsas" / CarsaiBrain is context-only, AI always answers

### Novas funcionalidades
- feat: **IA on-device removida (pedido do dono)** — o painel "IA no dispositivo" (transformers.js, downloads de ~100–350 MB que nunca terminavam e não eram usados) foi **apagado por completo** (`src/lib/on-device-ai.ts` eliminado, UI do widget simplificada, chaves `cb.od*` removidas dos 8 dicionários) / on-device AI removed
- feat: **cadeia de provedores por variáveis de ambiente** — se o provedor configurado no painel falhar, o bot tenta **automaticamente** qualquer provedor com chave no ambiente, pela ordem: `ZAI_BASE_URL` → `OPENROUTER_API_KEY` → `GROQ_API_KEY` → `OPENAI_API_KEY` → `GEMINI_API_KEY`; o mesmo para a geração assistida de quizzes e para o diagnóstico **Admin → Chatbot → Testar** (agora mostra a cadeia env) / env-based provider fallback chain
- feat: **slugs nos URLs (pedido do dono)** — cursos, posts, trilhas e categorias passam a usar **slugs em vez de ids**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>` e `/courses?cat=<slug>`; os cartões (catálogo, trilhas, blog, formador) e os atalhos do estudante navegam pelo slug; os formatos antigos `/course?id=…` continuam a funcionar (compatibilidade com QR codes e partilhas) / slug-based URLs everywhere
- feat: **SEO por página (pedido do dono)** — cada URL público tem agora **título, descrição e imagem próprios** (`generateMetadata` no catch-all): aba do navegador, Google e prévias sociais; **cursos** com thumbnail real (`/api/thumb/[id]`) e canonical para `/c/<slug>`; **posts** com **excerto e capa real** (nova rota `/api/cover/[id]`) e canonical para `/b/<slug>`; áreas autenticadas ficam com `noindex` / per-page SEO with real OG images

### Alterações
- chore: sitemap.xml actualizado — inclui `/course/<slug>`, `/post/<slug>` e `/path/<slug>` (além de `/c/*` e `/b/*`), posts com capa e trilhas publicadas
- chore: widget do chatbot simplificado — rodapé mostra o **motor real** (GLM, Groq, OpenRouter, Gemini, …); os erros do servidor chegam com código (`no_provider`) e são traduzidos no cliente
- chore: dicas do admin reescritas nos 8 idiomas — explicam a cadeia de fallback env e que **só a IA responde** (o CarsaiBrain é contexto)
- chore: **1 chave i18n nova + 10 removidas + 2 reescritas × 8 idiomas** (`cb.noProvider`, `cb.od*` fora, `ad.aiHint`/`ad.providerHint`) — 2112 chaves, 0 em falta
- chore: bump 2.37.0 (`android-versionCode` 23700)

"""

EN = """## [v2.37.0] — 2026-09-22

### Critical fixes
- fix: **NAVIGATION RESTORED (critical)** — since v2.35 **every page stayed stuck on the home view** (the URL changed but the view didn't): the component that replaced the router bootstrap in v2.35 **lost the `initRouter` call and the session/settings loading**. All restored (`initRouter` + `loadSession` + `loadSettings` + OAuth callback) — URLs like `/courses`, `/blog`, `/student/*`, `/admin/*` render the right pages again and the session loads
- fix: **hero logo** — the hero tile used `/logo.svg`, which was the **third-party z.ai logo**; it now uses `/logo.png` (the official CARSAI LMS mark, black/red) and `logo.svg` was replaced with an **own vector mark** (C + graduation cap)
- fix: **Chatbot really uses AI** — the CarsaiBot **always answers via AI**; **CarsaiBrain no longer answers** — it is now only a **context source** (catalogue, gamification, current page, RAG lesson excerpts) in the AI's system prompt. With no provider available the widget shows a **clear, translated error message** (`cb.noProvider`) — no more fake local answers

### New features
- feat: **on-device AI removed (owner request)** — the "On-device AI" panel (transformers.js, ~100–350 MB downloads that never finished and were never used) was **removed entirely** (`src/lib/on-device-ai.ts` deleted, widget UI simplified, `cb.od*` keys removed from all 8 dictionaries)
- feat: **env-based provider fallback chain** — if the provider configured in the admin panel fails, the bot **automatically** tries any provider with an environment key, in order: `ZAI_BASE_URL` → `OPENROUTER_API_KEY` → `GROQ_API_KEY` → `OPENAI_API_KEY` → `GEMINI_API_KEY`; the same applies to assisted quiz generation and to **Admin → Chatbot → Test** (now shows the env chain)
- feat: **slug-based URLs (owner request)** — courses, posts, paths and categories now use **slugs instead of ids**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>` and `/courses?cat=<slug>`; cards (catalogue, paths, blog, instructor) and student shortcuts navigate by slug; the old `/course?id=…` formats keep working (QR codes and shares stay valid)
- feat: **per-page SEO (owner request)** — every public URL now has its **own title, description and image** (`generateMetadata` on the catch-all): browser tab, Google and social previews; **courses** with the real thumbnail (`/api/thumb/[id]`) and canonical to `/c/<slug>`; **posts** with **excerpt and real cover** (new route `/api/cover/[id]`) and canonical to `/b/<slug>`; authenticated areas get `noindex`

### Changes
- chore: sitemap.xml updated — includes `/course/<slug>`, `/post/<slug>` and `/path/<slug>` (besides `/c/*` and `/b/*`), posts with cover and published paths
- chore: chatbot widget simplified — the footer shows the **real engine** (GLM, Groq, OpenRouter, Gemini, …); server errors travel as codes (`no_provider`) and are translated on the client
- chore: admin hints rewritten in 8 languages — they explain the env fallback chain and that **only the AI answers** (CarsaiBrain is context)
- chore: **1 new + 10 removed + 2 rewritten i18n keys × 8 languages** (`cb.noProvider`, `cb.od*` out, `ad.aiHint`/`ad.providerHint`) — 2112 keys, 0 missing
- chore: bump 2.37.0 (`android-versionCode` 23700)

"""

ROAD_PT = """### v2.37 — navegação restaurada, logo da marca, IA sem fallback local, slugs nos URLs, SEO por página (2026-09-22)
- [x] **FIX crítico de navegação**: desde a v2.35 todas as páginas ficavam presas no home (o URL mudava, a vista não) — o `initRouter` + sessão/definições foram restaurados no componente certo / critical routing fix (router init lost in v2.35)
- [x] **Logo do herói corrigido**: `/logo.svg` era o logótipo z.ai — o herói usa a marca oficial CARSAI LMS (`/logo.png`) e o SVG passa a ser marca vetorial própria (C + capa) / real platform logo in the hero
- [x] **Chatbot 100% IA**: CarsaiBrain deixou de responder — é só contexto (catálogo, gamificação, página actual, RAG); sem provedor disponível mostra erro claro traduzido / AI-only answers, CarsaiBrain context-only
- [x] **IA on-device removida** (downloads de ~100–350 MB que nunca terminavam): módulo, UI e chaves i18n apagadas / on-device AI removed
- [x] **Cadeia de provedores por env**: fallback automático ZAI_BASE_URL → OPENROUTER → GROQ → OPENAI → GEMINI (chat, quizzes e diagnóstico admin) / env-based provider fallback
- [x] **Slugs nos URLs**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/courses?cat=<slug>` (cartões e atalhos usam slug; `?id=` continua a funcionar) / slug-based URLs
- [x] **SEO por página**: título/descrição/imagem por URL (catch-all `generateMetadata`), OG real de cursos (`/api/thumb`) e posts com excerto + capa (`/api/cover` nova), canonical `/c/*` e `/b/*`, áreas com `noindex`, sitemap com as novas formas / per-page SEO with real previews
- [x] i18n: 1 nova + 10 removidas + 2 reescritas × 8 idiomas — 2112 chaves, 0 em falta

"""

def prepend(path: pathlib.Path, text: str, after_lines: int = 0):
    src = path.read_text(encoding='utf-8')
    if after_lines:
        lines = src.split('\n')
        src = '\n'.join(lines[:after_lines]) + '\n' + text + '\n'.join(lines[after_lines:])
    else:
        src = text + src
    path.write_text(src, encoding='utf-8')

prepend(ROOT / 'CHANGELOG.pt.md', PT)
prepend(ROOT / 'CHANGELOG.md', EN)

# ROADMAP: inserir a secção v2.37 logo após a linha "## ✅ Concluído / Completed"
for fname, sec in [('ROADMAP.pt.md', ROAD_PT), ('ROADMAP.md', None)]:
    p = ROOT / fname
    src = p.read_text(encoding='utf-8')
    body = sec
    if body is None:
        # versão EN: gerar por substituição de cabeçalhos básicos
        body = """### v2.37 — navigation restored, brand logo, AI without local fallback, slug URLs, per-page SEO (2026-09-22)
- [x] **Critical navigation fix**: since v2.35 every page stayed stuck on home (URL changed, view didn't) — `initRouter` + session/settings restored on the right component
- [x] **Hero logo fixed**: `/logo.svg` was the z.ai logo — the hero now uses the official CARSAI LMS mark (`/logo.png`) and the SVG becomes an own vector mark
- [x] **Chatbot 100% AI**: CarsaiBrain no longer answers — context only; with no provider a clear translated error is shown
- [x] **On-device AI removed** (downloads that never finished): module, UI and i18n keys deleted
- [x] **Env provider chain**: automatic fallback ZAI_BASE_URL → OPENROUTER → GROQ → OPENAI → GEMINI (chat, quizzes and admin diagnostics)
- [x] **Slug URLs**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/courses?cat=<slug>` (cards and shortcuts use slugs; `?id=` still works)
- [x] **Per-page SEO**: title/description/image per URL, real course OG (`/api/thumb`) and posts with excerpt + cover (`/api/cover` new), canonicals, noindex areas, sitemap updated
- [x] i18n: 1 new + 10 removed + 2 rewritten × 8 languages — 2112 keys, 0 missing

"""
    marker = '## ✅ Concluído / Completed'
    idx = src.find(marker)
    if idx < 0:
        print(f'AVISO: marcador não encontrado em {fname}')
        continue
    insert_at = src.find('\n', idx + len(marker)) + 1
    src = src[:insert_at] + '\n' + body.rstrip() + '\n' + src[insert_at:]
    p.write_text(src, encoding='utf-8')
    print(f'{fname} actualizado')

print('OK — docs v2.37')
