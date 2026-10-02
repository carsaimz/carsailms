#!/usr/bin/env python3
# v2.82.1 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.82.0. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.82.1] — 2026-10-02

### Corrigido — as paletas escuras dos ambientes já não são esmagadas pelas claras
- hotfix do CSS de identidade (v2.82.0): as regras de MODO CLARO usavam `:root[data-look=…]`, que tem a MESMA especificidade que `.dark[data-look=…]` (0,2,0) e vinham DEPOIS no ficheiro — no modo escuro ganhavam as claras: o **néon escuro perdia o texto ciano** (ficava magenta-escuro) e o **OLED escuro** recebia o texto preto da variante clara (ilegível em fundo preto). As regras claras passam a `:root:not(.dark)[data-look=…]` (11 regras: creme, floresta, cereja, areia, lavanda, ardósia, OLED claro, néon claro + brilhos/glass claras), mantendo as paletas escuras autênticas intatas
- detetado na verificação computada em produção (bodyFg no escuro devia ser rgb(10,255,200) e estava escuro) — nenhum utilizador com escolha guardada foi afetado na persistência, só na apresentação

'''

EN = '''## [v2.82.1] — 2026-10-02

### Fixed — dark palettes of environments are no longer crushed by the light ones
- hotfix for the v2.82.0 identity CSS: the LIGHT mode rules used `:root[data-look=…]`, which has the SAME specificity as `.dark[data-look=…]` (0,2,0) and came LATER in the file — in dark mode the light values won: **dark Neon lost its cyan text** (became dark magenta) and **dark OLED** received the light variant's black text (unreadable on black). Light rules now use `:root:not(.dark)[data-look=…]` (11 rules: cream, forest, cherry, sand, lavender, slate, light OLED, light neon + light glows/glass), keeping the authentic dark palettes intact
- caught by the computed-style check in production (dark bodyFg should be rgb(10,255,200), was dark) — saved choices were never affected, only presentation

'''

ROAD_PT = '''### v2.82.1 — hotfix: paletas escuras dos ambientes preservadas ✅
- Regras claras da identidade visual passam a :not(.dark) — néon escuro volta ao texto ciano autêntico e OLED escuro deixa de receber texto preto (ilegível)

'''

ROAD_EN = '''### v2.82.1 — hotfix: dark palettes of environments preserved ✅
- Light identity rules now use :not(.dark) — dark Neon is back to its authentic cyan text and dark OLED no longer gets black-on-black text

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
    prepend('CHANGELOG.pt.md', PT, '[v2.82.1]')
    prepend('CHANGELOG.md', EN, '[v2.82.1]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.82.0', '### v2.82.1')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.82.0', '### v2.82.1')
