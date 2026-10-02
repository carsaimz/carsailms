#!/usr/bin/env python3
# v2.83.0 — CAMADA DE CARTÕES dos ambientes (pedido do dono: "melhore ambientes
# (devem aplicar-se nas cards, no modo escuro, etc.)").
# Causa-raiz: os blocos originais dos looks ESCUROS definem --card IGUAL a
# --background (ex.: ocean escuro = rgb(32,32,44) nos dois) — os cartões
# desapareciam na página; nos claros a diferença era ~3%. Esta secção dá a cada
# um dos 38 ambientes (+ o clássico) uma CAMADA DE SUPERFÍCIE própria:
#   • --card e --popover derivados do fundo do PRÓPRIO ambiente (color-mix:
#     mais brancos nos claros, ELEVADOS nos escuros) com um toque da matiz
#     de identidade (--look-hue) — aplica-se a cartões, dropdowns, popovers,
#     selects e command (bg-popover) em AMBOS os modos;
#   • sombra/brilho de assinatura em [data-slot="card"] nos DOIS modos
#     (a v2.82.0 só tinha escuros) — as assinaturas existentes mantêm-se;
#   • diálogos/sheets passam a usar a camada de cartão (bg var(--card)).
# LIÇÃO da v2.82.1 respeitada: TODAS as regras claras usam :root:not(.dark)[…]
# para não esmagarem as paletas escuras autênticas.
# Idempotente: remove a secção [LOOK-CARDS-V283] anterior e regenera-a no FIM
# do ficheiro (ganha à cascade sem apagar as regras autênticas dos temas).
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS = os.path.join(BASE, 'src', 'app', 'globals.css')

START = '/* ═══ v2.83.0: Camada de cartões dos ambientes — [LOOK-CARDS-V283] ═══════'
END = '/* ═══ fim: [LOOK-CARDS-V283] ══════════════════════════════════════════════════ */'

# ── matiz de identidade de cada ambiente (r, g, b) — tirada das paletas
# autênticas do xcoder (v2.80.0) e dos brilhos de assinatura (v2.82.0) ──
LOOKS = {
    'classic':   (220, 38, 38),
    'cream':     (180, 140, 80),
    'forest':    (34, 120, 70),
    'cherry':    (200, 30, 45),
    'cyberpunk': (245, 197, 24),
    'candy':     (236, 72, 153),
    'coffee':    (160, 110, 60),
    'sand':      (202, 138, 90),
    'lavender':  (150, 100, 220),
    'slate':     (100, 116, 160),
    'xcoder':    (99, 102, 241),
    'aurora':    (45, 220, 180),
    'nord':      (136, 192, 208),
    'matcha':    (140, 200, 100),
    'mocha':     (230, 150, 90),
    'sakura':    (225, 95, 145),
    'oled':      (0, 122, 255),
    'ocean':     (51, 153, 255),
    'neon':      (255, 20, 147),
    'sunset':    (234, 88, 12),
    'mint':      (16, 185, 129),
    'dark':      (66, 133, 244),
    'light':     (100, 116, 139),
    'glass':     (99, 102, 241),
    'glass-dark':(129, 140, 248),
    'bump':      (235, 80, 100),
    'bling':     (212, 175, 55),
    'moon':      (0, 188, 194),
    'atticus':   (190, 160, 110),
    'tomyris':   (232, 75, 145),
    'menes':     (200, 160, 60),
    'obsidian':  (212, 175, 55),
    'ember':     (217, 130, 60),
    'dusk':      (167, 105, 220),
    'carbon':    (110, 120, 135),
    'sandstone': (205, 108, 70),
    'blossom':   (230, 110, 150),
    'legacy':    (153, 153, 255),
}

# valores especiais de --card/--popover (autenticidade acima da fórmula)
SPECIAL_CARDS = {
    'oled':      ('rgb(255, 255, 255)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'rgb(0, 0, 0)'),
    'glass':     ('rgba(255, 255, 255, 0.72)', 'rgba(255, 255, 255, 0.94)',
                  'rgba(28, 30, 38, 0.6)', 'rgba(28, 30, 38, 0.94)'),
    'glass-dark':('rgba(255, 255, 255, 0.66)', 'rgba(255, 255, 255, 0.94)',
                  'rgba(26, 25, 35, 0.62)', 'rgba(26, 25, 35, 0.94)'),
}
# misturas por omissão (bg→branco) e toque da matiz
LIFT_LIGHT, TINT_LIGHT = 72, 5    # claro: card = 72% fundo + 28% branco + 5% matiz
LIFT_DARK, TINT_DARK = 88, 7      # escuro: card = 88% fundo + 12% branco + 7% matiz
TWEAKS = {  # (liftLight, tintLight, liftDark, tintDark)
    'classic': (78, 3, 90, 3),    # o padrão da marca fica SUBTIL (todos os utilizadores)
    'neon':    (72, 5, 92, 5),
    'cyberpunk': (74, 4, 90, 4),
    'legacy':  (70, 6, 88, 7),
}

# sombras de assinatura — as da v2.82.0 (escuros) mantêm-se IGUAIS; claras novas
SIG = {
    'neon': ('0 1px 10px rgb(255 20 147 / 0.09), 0 0 2px rgb(255 20 147 / 0.25)',
             '0 0 0 1px rgb(10 255 200 / 0.12), 0 0 24px rgb(255 20 147 / 0.1), 0 0 64px rgb(255 20 147 / 0.05)'),
    'cyberpunk': (None, '0 0 0 1px oklch(0.85 0.12 100 / 0.2), 0 0 20px oklch(0.86 0.18 100 / 0.09)'),
    'bling': (None, '0 0 0 1px rgba(212, 175, 55, 0.18), 0 0 22px rgba(212, 175, 55, 0.09)'),
    'aurora': (None, '0 0 0 1px rgba(45, 220, 180, 0.14), 0 0 20px rgba(45, 220, 180, 0.08)'),
    'legacy': (None, '0 0 0 1px rgba(153, 153, 255, 0.25), 0 0 22px rgba(153, 153, 255, 0.12)'),
    'moon': (None, '0 0 0 1px rgba(0, 188, 194, 0.15), 0 0 18px rgba(0, 188, 194, 0.07)'),
    'obsidian': (None, '0 0 0 1px rgba(212, 175, 55, 0.15), 0 0 16px rgba(212, 175, 55, 0.06)'),
    'tomyris': (None, '0 0 0 1px rgba(232, 75, 145, 0.16), 0 0 18px rgba(232, 75, 145, 0.07)'),
    'dusk': (None, '0 0 0 1px rgba(167, 105, 220, 0.16), 0 0 18px rgba(167, 105, 220, 0.07)'),
    'ember': (None, '0 0 0 1px rgba(217, 130, 60, 0.18), 0 0 18px rgba(217, 130, 60, 0.08)'),
    'sakura': (None, '0 0 0 1px rgba(225, 95, 145, 0.15), 0 0 18px rgba(225, 95, 145, 0.06)'),
    'mocha': (None, '0 0 0 1px rgba(230, 150, 90, 0.15), 0 0 16px rgba(230, 150, 90, 0.06)'),
    'matcha': (None, '0 0 0 1px rgba(140, 200, 100, 0.15), 0 0 16px rgba(140, 200, 100, 0.06)'),
    'sandstone': (None, '0 0 0 1px rgba(205, 108, 70, 0.16), 0 0 16px rgba(205, 108, 70, 0.06)'),
    'glass-dark': (None, '0 0 0 1px rgba(99, 102, 241, 0.18), 0 0 20px rgba(99, 102, 241, 0.08)'),
}

def sel_light(key):
    if key == 'classic':
        return ':root:not([data-look]):not(.dark)'
    return ':root:not(.dark)[data-look="%s"]' % key

def sel_dark(key):
    if key == 'classic':
        return '.dark:not([data-look])'
    return '.dark[data-look="%s"]' % key

def card_vals(key):
    if key in SPECIAL_CARDS:
        cl, pl, cd, pd = SPECIAL_CARDS[key]
        return cl, pl, cd, pd
    r, g, b = LOOKS[key]
    ll, tl, ld, td = TWEAKS.get(key, (LIFT_LIGHT, TINT_LIGHT, LIFT_DARK, TINT_DARK))
    hue = 'var(--look-hue)'
    cl = 'color-mix(in srgb, color-mix(in srgb, var(--background) %d%%, white), %s %d%%)' % (ll, hue, tl)
    cd = 'color-mix(in srgb, color-mix(in srgb, var(--background) %d%%, white), %s %d%%)' % (ld, hue, td)
    return cl, cl, cd, cd

def shadows(key):
    r, g, b = LOOKS[key]
    sl, sd = SIG.get(key, (None, None))
    if not sl:
        sl = '0 1px 2px rgb(%d %d %d / 0.08), 0 4px 16px rgb(%d %d %d / 0.06)' % (r, g, b, r, g, b)
    if not sd:
        sd = '0 0 0 1px rgb(%d %d %d / 0.14), 0 8px 28px rgb(0 0 0 / 0.4), 0 0 16px rgb(%d %d %d / 0.07)' % (r, g, b, r, g, b)
    return sl, sd

def build():
    out = []
    out.append(START)
    out.append('''
   Pedido do dono: os ambientes DEVEM aplicar-se nas cartões e no modo escuro.
   Raiz: os looks escuros originais punham --card = --background (cartões
   invisíveis na página). Aqui, cada ambiente ganha uma camada de superfície
   própria (cartões + popovers/dropdowns/selects + diálogos) e uma sombra de
   assinatura NOS DOIS MODOS, com a matiz de identidade --look-hue.
   As paletas escuras autênticas ficam intactas (regras claras = :not(.dark)). */''')

    out.append('''
/* — Diálogos e sheets usam a camada de elevação SÓLIDA (popover) — os cartões
   de glass ficam translúcidos, mas um diálogo tem de manter o texto legível — */
[data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="sheet-content"] { background-color: var(--popover); }
''')

    n = 0
    for key in LOOKS:
        r, g, b = LOOKS[key]
        cl, pl, cd, pd = card_vals(key)
        sl, sd = shadows(key)
        out.append('/* %s — camada de cartões com a matiz do ambiente */' % key)
        out.append('%s { --look-hue: rgb(%d, %d, %d); --card: %s; --popover: %s; }' % (sel_light(key), r, g, b, cl, pl))
        out.append('%s { --look-hue: rgb(%d, %d, %d); --card: %s; --popover: %s; }' % (sel_dark(key), r, g, b, cd, pd))
        out.append('%s [data-slot="card"] { box-shadow: %s; }' % (sel_light(key), sl))
        out.append('%s [data-slot="card"] { box-shadow: %s; }' % (sel_dark(key), sd))
        out.append('')
        n += 1
    out.append(END)
    return '\n'.join(out) + '\n', n

def main():
    src = open(CSS, encoding='utf-8').read()
    if START in src:
        i = src.find(START)
        j = src.find(END)
        assert j > i, 'marcador de fim antes do início?'
        src = src[:i] + src[j + len(END):]
        print('secção [LOOK-CARDS-V283] anterior removida')
    sec, n = build()
    if not src.endswith('\n'):
        src += '\n'
    src = src + '\n' + sec
    open(CSS, 'w', encoding='utf-8').write(src)
    print('OK: %d ambientes × (2 blocos de variáveis + 2 sombras) + regra de diálogos' % n)
    # sanidade: equilibrio de chavetas na secção
    body = sec
    assert body.count('{') == body.count('}'), 'chavetas desequilibradas: %d vs %d' % (body.count('{'), body.count('}'))
    print('chavetas equilibradas: %d' % body.count('{'))

if __name__ == '__main__':
    main()
