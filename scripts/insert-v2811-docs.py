#!/usr/bin/env python3
# v2.81.1 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.81.0. Idempotente (SKIP se já existir).
# Padrão idêntico ao insert-v2810-docs.py (python head-insert, nunca sed).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.81.1] — 2026-10-02

### Alterado — dropdown do tema com uma só opção + tela de aparência responsiva no telemóvel
- pedido do dono: **"Ao invés de colocar cores de destaque e temas naquela janela de dropdown, coloque só a opção que acione tela de temas e fontes"** — o menu do cabeçalho deixa de listar modo (claro/escuro/sistema), as 10 cores de destaque e os 38 ambientes (espremidos numa janela de 15rem) e passa a ter **uma única opção, «Personalizar aparência»**, que abre a tela completa de temas e fontes, onde tudo isso vive com espaço e busca
- pedido do dono: **"Tela de temas não tem responsividade para telas menores"** — a causa real era o min-content das pré-visualizações de fonte (texto numa só linha): obrigava a grade do diálogo a ~584px e **nada encolhia** no telemóvel (cartões de modo/ambiente cortados fora do ecrã, 632px de scroll horizontal interno num diálogo de 341px). Corrigido com `min-w-0` no item da grade; padding menor no mobile (p-4), altura máx. em `dvh` (barra do navegador) e etiquetas das cores de destaque só a partir de `sm` (no telemóvel 5 colunas de ~50px reduziam cada nome a 2–3 letras)
- medido a 375px: scroll interno 632→341px (zero overflow), cartões de modo 3×98px lado a lado, ambientes em 2 colunas, destaque em 5 colunas limpas; desktop intacto (672px, 3 colunas de ambientes, etiquetas visíveis)
- sem chaves i18n novas (reutiliza th.customize/th.title já traduzidas ×8). «Reparar schema» NÃO é preciso

'''

EN = '''## [v2.81.1] — 2026-10-02

### Changed — theme dropdown reduced to a single option + mobile-responsive appearance screen
- owner: **"Instead of putting accent colors and themes in that dropdown window, put only the option that opens the themes and fonts screen"** — the header menu no longer lists mode (light/dark/system), the 10 accent colors and the 38 environments (crammed into a 15rem window); it now has **a single option, "Customize appearance"**, which opens the full themes & fonts screen where all of that lives with room and search
- owner: **"The themes screen isn't responsive for smaller screens"** — the real cause was the min-content of the font previews (single-line text): it forced the dialog's grid to ~584px and **nothing would shrink** on a phone (mode/theme cards cut off-screen, 632px of internal horizontal scroll inside a 341px dialog). Fixed with `min-w-0` on the grid item; smaller mobile padding (p-4), max height in `dvh` (browser bar) and accent labels only from `sm` up (on phones 5 columns of ~50px squeezed each name to 2–3 letters)
- measured at 375px: internal scroll 632→341px (zero overflow), mode cards 3×98px side by side, environments in 2 columns, accents in 5 clean columns; desktop untouched (672px, 3 environment columns, visible labels)
- no new i18n keys (reuses th.customize/th.title already translated ×8). "Repair schema" NOT required

'''

ROAD_PT = '''### v2.81.1 — dropdown do tema com uma só opção + tela de aparência responsiva ✅
- Menu do tema no cabeçalho passa a ter UMA opção («Personalizar aparência») — cores de destaque e ambientes deixaram de ficar espremidos no dropdown
- Tela de personalização responsiva no telemóvel: eliminado o scroll horizontal (632→341px a 375px), modo/ambiente/destaque/fontes todos dentro do ecrã; desktop intacto

'''

ROAD_EN = '''### v2.81.1 — theme dropdown reduced to a single option + responsive appearance screen ✅
- Header theme menu now has ONE option ("Customize appearance") — accent colors and environments no longer crammed into the dropdown
- Customization screen now mobile responsive: horizontal scroll eliminated (632→341px at 375px), mode/themes/accents/fonts all fit on screen; desktop untouched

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
    prepend('CHANGELOG.pt.md', PT, '[v2.81.1]')
    prepend('CHANGELOG.md', EN, '[v2.81.1]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.81.0', '### v2.81.1')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.81.0', '### v2.81.1')
