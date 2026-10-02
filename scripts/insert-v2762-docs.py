# -*- coding: utf-8 -*-
# v2.76.2 — insere entradas no CHANGELOG (pt/en, cabeceira) e ROADMAP (pt/en, antes de v2.76.1)
# Idempotente: se a entrada já existir, SKIP.
import io, re

BASE = '/home/z/my-project/'

PT_CHANGELOG = u"""## [v2.76.2] — 2026-10-02

### Corrigido — botões empilham na vertical no telemóvel (página de notificações + app inteiro)
- melhoria: **"Melhore responsividade na página de notificações (ao invés de botões se alinharem horizontalmente, devem se alinharem verticalmente, um encima de doutro)"** — no telemóvel o cabeçalho da página de notificações empilha: título em cima e os botões («Só não lidas», «Apagar lidas», «Marcar todas como lidas») um por linha com largura total; a partir de `sm:` voltam à linha horizontal; o modal de detalhes também empilha («Abrir link» / «Fechar»)
- melhoria: **"botões, em todo lugar, que estejam 1 a frente de outro, fiquem 1 encima/embaixo de outro (a menos que sejam pequenos demais para caber os 2 na largura de telas menores)"** — 46 fileiras de botões em 17 ficheiros ganharam `flex-wrap` (detetadas por scripts/find-button-rows.mjs): quando os botões CABEM lado a lado ficam como estão (a exceção pedida — p.ex. botões-ícone); quando NÃO cabem no ecrã pequeno passam para a linha de baixo em vez de transbordarem; no desktop NADA muda (flex-wrap só actua quando falta espaço)
- exclusões deliberadas: header da área logada (`h-16` de altura fixa — uma quebra de linha aí cortaria o conteúdo e os botões são ícones que cabem sempre) e fileiras só de botões-ícone
- chore: sem schema novo e sem chaves i18n novas; «Reparar schema» NÃO é preciso

"""

EN_CHANGELOG = u"""## [v2.76.2] — 2026-10-02

### Fixed — buttons stack vertically on phones (notifications page + whole app)
- improvement: **"Improve responsiveness on the notifications page (instead of buttons aligning horizontally, they should align vertically, one on top of the other)"** — on phones the notifications page header stacks: title on top and the buttons ("Only unread", "Delete read", "Mark all as read") one per line at full width; from `sm:` up they return to a horizontal row; the details dialog stacks too ("Open link" / "Close")
- improvement: **"buttons everywhere that are 1 in front of another should become 1 on top of/under another (unless they are small enough to fit both on smaller screen widths)"** — 46 button rows across 17 files gained `flex-wrap` (found by scripts/find-button-rows.mjs): when buttons FIT side by side they stay as they are (the requested exception — e.g. icon buttons); when they DON'T fit a small screen they move to the next line instead of overflowing; on desktop NOTHING changes (flex-wrap only acts when space runs out)
- deliberate exclusions: the logged-in area header (fixed `h-16` height — a line break there would clip content and its buttons are icons that always fit) and rows made only of icon buttons
- chore: no schema change and no new i18n keys; "Repair schema" is NOT needed

"""

PT_ROADMAP = u"""### v2.76.2 — Botões empilham no telemóvel: notificações + app inteiro (2026-10-02)
- [x] **Página de notificações**: no mobile, título em cima e botões um por linha (largura total) — «Só não lidas», «Apagar lidas», «Marcar todas como lidas»; a partir de `sm:` voltam à horizontal; modal de detalhes idem
- [x] **App inteiro**: 46 fileiras de botões em 17 ficheiros com `flex-wrap` — cabem = lado a lado (exceção do dono); não cabem = passam para a linha de baixo; desktop intacto (detetor permanente scripts/find-button-rows.mjs)
- [x] Header `h-16` e fileiras só de ícones deliberamente intactos (h-16 cortaria conteúdo quebrado; ícones cabem sempre)
- [x] bump 2.76.2 (27602); sem schema novo; sem i18n novo

"""

EN_ROADMAP = u"""### v2.76.2 — Buttons stack on phones: notifications + whole app (2026-10-02)
- [x] **Notifications page**: on mobile, title on top and buttons one per line (full width) — "Only unread", "Delete read", "Mark all as read"; from `sm:` they return to horizontal; details dialog likewise
- [x] **Whole app**: 46 button rows across 17 files with `flex-wrap` — fit = side by side (owner's exception); don't fit = move to the next line; desktop untouched (permanent detector scripts/find-button-rows.mjs)
- [x] Fixed-height `h-16` header and icon-only rows deliberately untouched (h-16 would clip wrapped content; icons always fit)
- [x] bump 2.76.2 (27602); no schema change; no new i18n

"""

ANCHOR_PT = u'### v2.76.1 — Chaves sem tradução no guia «Guia por curso» (2026-10-01)'
ANCHOR_EN = u'### v2.76.1 — Untranslated keys in the "Course guide" tab (2026-10-01)'

def prepend(path, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    io.open(BASE + path, 'w', encoding='utf-8').write(block + txt)
    print('OK prepend:', path)

def insert_before(path, anchor, block, marker):
    txt = io.open(BASE + path, encoding='utf-8').read()
    if marker in txt:
        print('SKIP (já existe):', path); return
    if anchor not in txt:
        raise SystemExit('ANCORA NAO ENCONTRADA em ' + path)
    txt = txt.replace(anchor, block + anchor, 1)
    io.open(BASE + path, 'w', encoding='utf-8').write(txt)
    print('OK insert:', path)

prepend('CHANGELOG.pt.md', PT_CHANGELOG, '## [v2.76.2]')
prepend('CHANGELOG.md',     EN_CHANGELOG, '## [v2.76.2]')
insert_before('ROADMAP.pt.md', ANCHOR_PT, PT_ROADMAP, '### v2.76.2 —')
insert_before('ROADMAP.md',     ANCHOR_EN, EN_ROADMAP, '### v2.76.2 —')
print('DONE v2.76.2 docs')
