# -*- coding: utf-8 -*-
# v2.76.3 — insere entradas no CHANGELOG (pt/en, cabeceira) e ROADMAP (pt/en, antes de v2.76.2)
# Idempotente: se a entrada já existir, SKIP.
import io

BASE = '/home/z/my-project/'

PT_CHANGELOG = u"""## [v2.76.3] — 2026-10-02

### Alterado — botão de pesquisa removido das áreas autenticadas
- alteração: **"Tire botão de pesquisa nas áreas autenticadas"** — o botão de pesquisa (lupa / ⌘K) do header das áreas logadas (aluno, formador, admin, organização, parceiro) foi REMOVIDO; o header fica agora com tema · idioma · notificações · perfil
- o SITE PÚBLICO mantém a pesquisa intacta (barra lateral com CommandPalette `buttonless` no header-rodapé) — só as áreas autenticadas perdem o botão
- nas áreas logadas os atalhos ⌘K e `/` deixam de abrir a paleta (não há instância montada; no site público continuam a funcionar)
- chore: sem schema novo e sem chaves i18n novas; «Reparar schema» NÃO é preciso

"""

EN_CHANGELOG = u"""## [v2.76.3] — 2026-10-02

### Changed — search button removed from authenticated areas
- change: **"Remove the search button in authenticated areas"** — the search button (magnifier / ⌘K) in the logged-in areas header (student, instructor, admin, organisation, partner) has been REMOVED; the header now keeps theme · language · notifications · profile
- the PUBLIC SITE keeps its search untouched (sidebar with `buttonless` CommandPalette in header-footer) — only authenticated areas lose the button
- in logged-in areas the ⌘K and `/` shortcuts no longer open the palette (no mounted instance; on the public site they keep working)
- chore: no schema change and no new i18n keys; "Repair schema" is NOT needed

"""

PT_ROADMAP = u"""### v2.76.3 — Pesquisa removida das áreas autenticadas (2026-10-02)
- [x] Botão de pesquisa (lupa/⌘K) removido do header das áreas logadas (pedido do dono); header fica com tema · idioma · notificações · perfil
- [x] Site público mantém a pesquisa intacta (offcanvas + CommandPalette `buttonless`); atalhos ⌘K e `/` continuam no site público
- [x] bump 2.76.3 (27603); sem schema novo; sem i18n novo

"""

EN_ROADMAP = u"""### v2.76.3 — Search removed from authenticated areas (2026-10-02)
- [x] Search button (magnifier/⌘K) removed from the logged-in areas header (owner's request); header keeps theme · language · notifications · profile
- [x] Public site keeps its search untouched (offcanvas + `buttonless` CommandPalette); ⌘K and `/` shortcuts keep working there
- [x] bump 2.76.3 (27603); no schema change; no new i18n

"""

ANCHOR_PT = u'### v2.76.2 — Botões empilham no telemóvel: notificações + app inteiro (2026-10-02)'
ANCHOR_EN = u'### v2.76.2 — Buttons stack on phones: notifications + whole app (2026-10-02)'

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

prepend('CHANGELOG.pt.md', PT_CHANGELOG, '## [v2.76.3]')
prepend('CHANGELOG.md',     EN_CHANGELOG, '## [v2.76.3]')
insert_before('ROADMAP.pt.md', ANCHOR_PT, PT_ROADMAP, '### v2.76.3 —')
insert_before('ROADMAP.md',     ANCHOR_EN, EN_ROADMAP, '### v2.76.3 —')
print('DONE v2.76.3 docs')
