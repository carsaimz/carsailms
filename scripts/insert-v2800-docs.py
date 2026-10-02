#!/usr/bin/env python3
# v2.80.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora [v2.79.0]. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANCHOR = '[v2.79.0]'

PT = '''## [v2.80.0] — 2026-10-02

### Adicionado — coleção COMPLETA dos temas do xcoder + gestor de fontes com as lógicas deles
- feat: **"Pegou só 6? Porque não todos?"** — agora TODOS os temas do carsaimz/xcoder estão no site: +17 ambientes novos (**Acode Dark**, **Acode Light**, **Glass**, **Glass Dark**, **Bump**, **Bling**, **Moon**, **Atticus**, **Tomyris**, **Menes**, **Obsidian**, **Ember**, **Dusk**, **Carbon**, **Sandstone**, **Blossom**, **Legacy**) — 38 ambientes no total
- feat: **"Pegou só temas ou até as lógicas e layout de seleção? Gostaria que pegasse fontes e seu layout de seleção (incluindo lógicas)"** — a secção «Fonte» passou a ser uma cópia do **gestor de fontes do xcoder**: lista com BUSCA, pré-visualização ao vivo na própria fonte ("AaBbCc 123 — A raposa…"), subtítulos (padrão/integrada/personalizada/aplicada), badges dos alvos aplicados (Site/Editor), diálogo de DESTINO ao escolher (todo o site / apenas editores de conteúdo / ambos — port do chooseApplyTarget), restaurar padrões por alvo, ADICIONAR fonte própria (.ttf/.otf/.woff/.woff2 → guardada na IndexedDB com @font-face) e APAGAR com restauro automático dos alvos que a usavam
- UPGRADE: os ambientes OLED, Oceano, Néon, Pôr-do-sol e Menta passam a usar as paletas AUTÊNTICAS do `preInstalled.js` (eram aproximações nossas da v2.18/2.43/2.47)
- +3 FONTES mono do bundle do xcoder (Fira Code, JetBrains Mono, Roboto Mono) — 12 integradas no total; ideais para a fonte dos editores de conteúdo
- busca por nome também na grelha de AMBIENTES (com 38, faz falta — port da searchBar do themeSetting do xcoder)
- arquitectura: fonte dos editores via `data-editor-font` no `<html>` (textarea + contenteditable); fontes personalizadas em `src/lib/custom-fonts.ts` (IndexedDB → blob URL → @font-face injetado); script anti-flash estendido às duas fontes (site e editores); `sl.label` etc intactos

'''

EN = '''## [v2.80.0] — 2026-10-02

### Added — complete xcoder theme collection + font manager with its logic
- feat: **"Pegou só 6? Porque não todos?" (Only 6? Why not all?)** — ALL themes from carsaimz/xcoder are now in the site: +17 new environments (**Acode Dark**, **Acode Light**, **Glass**, **Glass Dark**, **Bump**, **Bling**, **Moon**, **Atticus**, **Tomyris**, **Menes**, **Obsidian**, **Ember**, **Dusk**, **Carbon**, **Sandstone**, **Blossom**, **Legacy**) — 38 environments total
- feat: **font manager ported from xcoder** — the «Font» section now mirrors the xcoder font manager: searchable list, live preview in the font itself ("AaBbCc 123 — The quick…"), subtitles (default/built-in/custom/applied), applied-target badges (Site/Editor), target dialog on pick (whole site / content editors only / both — port of chooseApplyTarget), per-target resets, ADD your own font (.ttf/.otf/.woff/.woff2 → stored in IndexedDB with @font-face) and DELETE with automatic restore of the targets that used it
- UPGRADE: OLED, Ocean, Neon, Sunset and Mint environments now use the AUTHENTIC palettes from `preInstalled.js` (they were our approximations from v2.18/2.43/2.47)
- +3 mono fonts from the xcoder bundle (Fira Code, JetBrains Mono, Roboto Mono) — 12 built-ins total; great as the content-editor font
- search box also in the ENVIRONMENTS grid (with 38, needed — port of the xcoder themeSetting searchBar)
- architecture: editor font via `data-editor-font` on `<html>` (textarea + contenteditable); custom fonts in `src/lib/custom-fonts.ts` (IndexedDB → blob URL → injected @font-face); anti-flash script extended to both fonts (site and editors)

'''

ROAD_PT = '''### v2.80.0 — Todos os temas do xcoder + gestor de fontes (lógicas completas) ✅
- +17 ambientes do carsaimz/xcoder (Acode Dark/Light, Glass, Glass Dark, Bump, Bling, Moon, Atticus, Tomyris, Menes, Obsidian, Ember, Dusk, Carbon, Sandstone, Blossom, Legacy) — 38 no total; OLED/Oceano/Néon/Pôr-do-sol/Menta com paletas autênticas
- Secção «Fonte» = port do fontManager do xcoder: busca, preview ao vivo, badges, diálogo de destino (site/editores/ambos), adicionar fonte própria (.ttf/.otf/.woff → IndexedDB) e apagar com restauro
- +3 fontes mono (Fira Code, JetBrains Mono, Roboto Mono) e busca de ambientes

'''

ROAD_EN = '''### v2.80.0 — All xcoder themes + font manager (full logic) ✅
- +17 environments from carsaimz/xcoder (Acode Dark/Light, Glass, Glass Dark, Bump, Bling, Moon, Atticus, Tomyris, Menes, Obsidian, Ember, Dusk, Carbon, Sandstone, Blossom, Legacy) — 38 total; OLED/Ocean/Neon/Sunset/Mint with authentic palettes
- «Font» section = port of the xcoder fontManager: search, live preview, badges, target dialog (site/editors/both), add your own font (.ttf/.otf/.woff → IndexedDB) and delete with restore
- +3 mono fonts (Fira Code, JetBrains Mono, Roboto Mono) and environment search

'''

def prepend(path, text):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if '[v2.80.0]' in src:
        print(f'SKIP {path} (já tem v2.80.0)'); return
    open(p, 'w', encoding='utf-8').write(text + src)
    print(f'OK {path}')

def insert_before_anchor(path, text, anchor=ANCHOR):
    p = os.path.join(BASE, path)
    src = open(p, encoding='utf-8').read()
    if 'v2.80.0' in src.split('v2.79.0')[0] if 'v2.79.0' in src else False:
        print(f'SKIP {path}'); return
    idx = src.find(anchor)
    if idx < 0:
        print(f'AVISO: âncora {anchor} não achada em {path}'); return
    open(p, 'w', encoding='utf-8').write(src[:idx] + text + src[idx:])
    print(f'OK {path}')

if __name__ == '__main__':
    prepend('CHANGELOG.pt.md', PT)
    prepend('CHANGELOG.md', EN)
    insert_before_anchor('ROADMAP.pt.md', ROAD_PT)
    insert_before_anchor('ROADMAP.md', ROAD_EN, anchor='### v2.79.0')
