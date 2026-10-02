#!/usr/bin/env python3
# v2.83.0 — cabeceira do CHANGELOG (pt + en) e entrada no ROADMAP (pt + en)
# antes da âncora v2.82.1. Idempotente (SKIP se já existir).
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PT = '''## [v2.83.0] — 2026-10-02

### Adicionado — os ambientes aplicam-se AGORA às cartões, no modo escuro e nos diálogos
- pedido do dono: "Continue, melhore ambientes (devem aplicar-se nas cards, no modo escuro, etc.)"
- CAUSA-RAIZ: os blocos originais dos ambientes ESCUROS definiam `--card` IGUAL a `--background` (ex.: Oceano escuro = rgb(32,32,44) nos dois) — os cartões desapareciam na página; nos claros a diferença era ~3% de branco. Agora CADA um dos 38 ambientes (+ o Clássico) tem uma CAMADA DE SUPERFÍCIE própria derivada do seu próprio fundo com `color-mix` (mais claros nos modos claros, ELEVADOS ~12% nos escuros) e um toque da matiz de identidade (`--look-hue`) — os cartões distinguem-se SEMPRE do fundo, nos DOIS modos
- A camada aplica-se a: cartões (`bg-card`), dropdowns/popovers/selects/command (`bg-popover`) e DIÁLOGOS/SHEETS (nova regra que liga `dialog-content`/`alert-dialog-content`/`sheet-content` à camada sólida `--popover` — os diálogos de glass ficam quase opacos para o texto continuar legível)
- SOMBRA/BRILHO de assinatura nos cartões NOS DOIS MODOS (a v2.82.0 só tinha escuros): cada ambiente tem um brilho suave da sua matiz; as assinaturas fortes mantêm-se (néon ciano+rosa, cyberpunk amarelo, bling/obsidian dourado, aurora, legacy, moon, tomyris, dusk, ember, sakura, mocha, matcha, sandstone, glass-dark)
- AUTENTICIDADE preservada: OLED mantém cartões PRETO PURO/BRANCO PURO com anel azul; néon escuro = cartão ameixa com brilho rosa + anel ciano; glass/glass-dark mantêm cartões translúcidos; Clássico fica SUBTIL (toque de vermelho da marca a 3%) porque é o padrão de todos
- Lição da v2.82.1 respeitada: TODAS as regras claras usam `:root:not(.dark)[data-look=…]` — as paletas escuras autênticas intatas
- Validado no navegador: 9 ambientes medidos por estilo computado (ocean/neon/cream/classic/nord/legacy/oled/cyberpunk/glass × claro e escuro) — `--card` resolvido distinto do fundo em TODOS; capturas de ecrã de néon escuro, oceano escuro e creme claro confirmam a identidade visual

'''

EN = '''## [v2.83.0] — 2026-10-02

### Added — environments NOW apply to cards, dark mode and dialogs
- owner request: "Continue, melhore ambientes (devem aplicar-se nas cards, no modo escuro, etc.)"
- ROOT CAUSE: the original DARK look blocks set `--card` EQUAL to `--background` (e.g. dark Ocean = rgb(32,32,44) for both) — cards vanished into the page; light looks differed by only ~3% white. Now EACH of the 38 environments (+ Classic) has its own SURFACE LAYER derived from its own background via `color-mix` (brighter in light mode, LIFTED ~12% in dark) with a touch of its identity hue (`--look-hue`) — cards always stand out from the page, in BOTH modes
- The layer covers: cards (`bg-card`), dropdowns/popovers/selects/command (`bg-popover`) and DIALOGS/SHEETS (new rule binding `dialog-content`/`alert-dialog-content`/`sheet-content` to the solid `--popover` layer — glass dialogs become near-opaque so text stays readable)
- SIGNATURE glow/shadow on cards in BOTH modes (v2.82.0 only had dark): each environment gets a soft glow in its hue; strong signatures kept (neon cyan+pink, cyberpunk yellow, bling/obsidian gold, aurora, legacy, moon, tomyris, dusk, ember, sakura, mocha, matcha, sandstone, glass-dark)
- AUTHENTICITY preserved: OLED keeps PURE BLACK/PURE WHITE cards with blue ring; dark Neon = plum card with pink glow + cyan ring; glass/glass-dark keep translucent cards; Classic stays SUBTLE (3% brand red touch) because it is everyone's default
- v2.82.1 lesson respected: ALL light rules use `:root:not(.dark)[data-look=…]` — authentic dark palettes untouched
- Browser-verified: 9 environments measured via computed styles (ocean/neon/cream/classic/nord/legacy/oled/cyberpunk/glass × light and dark) — resolved `--card` distinct from background in ALL; screenshots of dark Neon, dark Ocean and light Cream confirm the visual identity

'''

ROAD_PT = '''### v2.83.0 — camada de cartões dos ambientes ✅
- Os 38 ambientes (+ Clássico) ganham superfície própria nos cartões/popovers/diálogos NOS DOIS MODOS — cartões elevados e tingidos com a matiz do ambiente (a causa-raiz era --card = --background nos escuros); sombras de assinatura também nos claros

'''

ROAD_EN = '''### v2.83.0 — environment card layer ✅
- All 38 environments (+ Classic) get their own surface on cards/popovers/dialogs in BOTH modes — cards are lifted and tinted with the environment hue (root cause was --card = --background on dark looks); signature glows now exist in light mode too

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
    prepend('CHANGELOG.pt.md', PT, '[v2.83.0]')
    prepend('CHANGELOG.md', EN, '[v2.83.0]')
    insert_before('ROADMAP.pt.md', ROAD_PT, '### v2.82.1', '### v2.83.0')
    insert_before('ROADMAP.md', ROAD_EN, '### v2.82.1', '### v2.83.0')
