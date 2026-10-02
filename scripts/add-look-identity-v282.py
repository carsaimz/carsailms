#!/usr/bin/env python3
# v2.82.0 — identidade visual dos ambientes (pedido do dono: "Além de Legacy,
# outros ambientes nem têm grandes diferenças (parece a mesma coisa, não mudam
# cores de texto ou algo do tipo, nem bordas ou sombras), por exemplo Néon, nem
# tem quase nada de néon").
# Acrescenta ao FIM do globals.css (ganha à cascade) tokens de TEXTO, BORDAS e
# PRIMÁRIA por ambiente + brilhos/sombras de assinatura (cartões) e vidro para
# glass/glass-dark. Idempotente pela sentinela LOOK-IDENTITY-V282.
# v2.82.1: regras de MODO CLARO passam a usar :not(.dark) — :root[data-look=x] e
# .dark[data-look=x] têm a MESMA especificidade (0,2,0) e esta secção vem NO FIM,
# logo as regras claras ganhariam às paletas escuras autênticas (néon escuro
# perdia o ciano; OLED escuro ficava ilegível). O script agora SUBSTITUI a
# secção anterior (strip + re-append), continuando idempotente.
import os, re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SENT = 'LOOK-IDENTITY-V282'

CSS = '''
/* ═══ v2.82.0: Identidade visual dos ambientes — [LOOK-IDENTITY-V282] ═══════
   Pedido do dono: os ambientes pareciam iguais ("não mudam cores de texto ou
   algo do tipo, nem bordas ou sombras"). Esta secção dá a CADA ambiente o seu
   conjunto de cores de TEXTO, BORDAS, PRIMÁRIA e SOMBRA/BRILHO — fica no fim
   do ficheiro para ganhar às regras anteriores (cascade), sem as apagar.      */

/* — Ambientes que só mudavam o fundo: agora têm texto, bordas e primária — */
/* Creme — papel antigo: texto sépia, primária caramelo */
:root:not(.dark)[data-look="cream"] { --foreground: oklch(0.37 0.045 75); --card-foreground: oklch(0.37 0.045 75); --popover-foreground: oklch(0.37 0.045 75); --secondary-foreground: oklch(0.37 0.045 75); --accent-foreground: oklch(0.37 0.045 75); --sidebar-foreground: oklch(0.37 0.045 75); --muted-foreground: oklch(0.5 0.04 75); --border: oklch(0.855 0.045 78); --input: oklch(0.855 0.045 78); --sidebar-border: oklch(0.855 0.045 78); --primary: oklch(0.55 0.11 65); --primary-foreground: oklch(0.98 0.008 85); --sidebar-primary: oklch(0.55 0.11 65); --ring: oklch(0.62 0.1 68); }
.dark[data-look="cream"] { --foreground: oklch(0.92 0.02 85); --card-foreground: oklch(0.92 0.02 85); --popover-foreground: oklch(0.92 0.02 85); --secondary-foreground: oklch(0.92 0.02 85); --accent-foreground: oklch(0.92 0.02 85); --sidebar-foreground: oklch(0.92 0.02 85); --muted-foreground: oklch(0.72 0.025 80); --border: oklch(0.6 0.08 78 / 35%); --input: oklch(0.6 0.08 78 / 35%); --sidebar-border: oklch(0.6 0.08 78 / 35%); --primary: oklch(0.78 0.12 80); --primary-foreground: oklch(0.2 0.03 70); --sidebar-primary: oklch(0.78 0.12 80); --ring: oklch(0.72 0.1 78); }
/* Floresta — texto verde-escuro, primária pinheiro */
:root:not(.dark)[data-look="forest"] { --foreground: oklch(0.34 0.05 152); --card-foreground: oklch(0.34 0.05 152); --popover-foreground: oklch(0.34 0.05 152); --secondary-foreground: oklch(0.34 0.05 152); --accent-foreground: oklch(0.34 0.05 152); --sidebar-foreground: oklch(0.34 0.05 152); --muted-foreground: oklch(0.47 0.04 152); --border: oklch(0.87 0.045 152); --input: oklch(0.87 0.045 152); --sidebar-border: oklch(0.87 0.045 152); --primary: oklch(0.5 0.12 155); --primary-foreground: oklch(0.98 0.01 150); --sidebar-primary: oklch(0.5 0.12 155); --ring: oklch(0.58 0.11 155); }
.dark[data-look="forest"] { --foreground: oklch(0.91 0.025 150); --card-foreground: oklch(0.91 0.025 150); --popover-foreground: oklch(0.91 0.025 150); --secondary-foreground: oklch(0.91 0.025 150); --accent-foreground: oklch(0.91 0.025 150); --sidebar-foreground: oklch(0.91 0.025 150); --muted-foreground: oklch(0.7 0.03 152); --border: oklch(0.55 0.07 152 / 38%); --input: oklch(0.55 0.07 152 / 38%); --sidebar-border: oklch(0.55 0.07 152 / 38%); --primary: oklch(0.72 0.14 155); --primary-foreground: oklch(0.15 0.03 152); --sidebar-primary: oklch(0.72 0.14 155); --ring: oklch(0.66 0.12 155); }
/* Cereja — texto vinho, primária cereja */
:root:not(.dark)[data-look="cherry"] { --foreground: oklch(0.36 0.055 18); --card-foreground: oklch(0.36 0.055 18); --popover-foreground: oklch(0.36 0.055 18); --secondary-foreground: oklch(0.36 0.055 18); --accent-foreground: oklch(0.36 0.055 18); --sidebar-foreground: oklch(0.36 0.055 18); --muted-foreground: oklch(0.5 0.045 18); --border: oklch(0.87 0.05 20); --input: oklch(0.87 0.05 20); --sidebar-border: oklch(0.87 0.05 20); --primary: oklch(0.55 0.17 20); --primary-foreground: oklch(0.98 0.008 20); --sidebar-primary: oklch(0.55 0.17 20); --ring: oklch(0.62 0.15 20); }
.dark[data-look="cherry"] { --foreground: oklch(0.92 0.02 15); --card-foreground: oklch(0.92 0.02 15); --popover-foreground: oklch(0.92 0.02 15); --secondary-foreground: oklch(0.92 0.02 15); --accent-foreground: oklch(0.92 0.02 15); --sidebar-foreground: oklch(0.92 0.02 15); --muted-foreground: oklch(0.72 0.03 18); --border: oklch(0.5 0.08 15 / 40%); --input: oklch(0.5 0.08 15 / 40%); --sidebar-border: oklch(0.5 0.08 15 / 40%); --primary: oklch(0.67 0.18 20); --primary-foreground: oklch(0.98 0.005 20); --sidebar-primary: oklch(0.67 0.18 20); --ring: oklch(0.62 0.16 20); }
/* Areia — texto duna, primária ocre */
:root:not(.dark)[data-look="sand"] { --foreground: oklch(0.38 0.04 78); --card-foreground: oklch(0.38 0.04 78); --popover-foreground: oklch(0.38 0.04 78); --secondary-foreground: oklch(0.38 0.04 78); --accent-foreground: oklch(0.38 0.04 78); --sidebar-foreground: oklch(0.38 0.04 78); --muted-foreground: oklch(0.51 0.035 78); --border: oklch(0.875 0.035 80); --input: oklch(0.875 0.035 80); --sidebar-border: oklch(0.875 0.035 80); --primary: oklch(0.58 0.1 70); --primary-foreground: oklch(0.98 0.008 85); --sidebar-primary: oklch(0.58 0.1 70); --ring: oklch(0.63 0.09 72); }
.dark[data-look="sand"] { --foreground: oklch(0.91 0.018 82); --card-foreground: oklch(0.91 0.018 82); --popover-foreground: oklch(0.91 0.018 82); --secondary-foreground: oklch(0.91 0.018 82); --accent-foreground: oklch(0.91 0.018 82); --sidebar-foreground: oklch(0.91 0.018 82); --muted-foreground: oklch(0.71 0.022 78); --border: oklch(0.58 0.06 75 / 35%); --input: oklch(0.58 0.06 75 / 35%); --sidebar-border: oklch(0.58 0.06 75 / 35%); --primary: oklch(0.76 0.11 75); --primary-foreground: oklch(0.2 0.03 70); --sidebar-primary: oklch(0.76 0.11 75); --ring: oklch(0.7 0.1 75); }
/* Lavanda — texto violeta suave, primária lavanda */
:root:not(.dark)[data-look="lavender"] { --foreground: oklch(0.37 0.05 300); --card-foreground: oklch(0.37 0.05 300); --popover-foreground: oklch(0.37 0.05 300); --secondary-foreground: oklch(0.37 0.05 300); --accent-foreground: oklch(0.37 0.05 300); --sidebar-foreground: oklch(0.37 0.05 300); --muted-foreground: oklch(0.5 0.04 300); --border: oklch(0.88 0.045 300); --input: oklch(0.88 0.045 300); --sidebar-border: oklch(0.88 0.045 300); --primary: oklch(0.52 0.15 300); --primary-foreground: oklch(0.98 0.008 300); --sidebar-primary: oklch(0.52 0.15 300); --ring: oklch(0.6 0.13 300); }
.dark[data-look="lavender"] { --foreground: oklch(0.91 0.025 300); --card-foreground: oklch(0.91 0.025 300); --popover-foreground: oklch(0.91 0.025 300); --secondary-foreground: oklch(0.91 0.025 300); --accent-foreground: oklch(0.91 0.025 300); --sidebar-foreground: oklch(0.91 0.025 300); --muted-foreground: oklch(0.71 0.03 300); --border: oklch(0.5 0.08 300 / 42%); --input: oklch(0.5 0.08 300 / 42%); --sidebar-border: oklch(0.5 0.08 300 / 42%); --primary: oklch(0.72 0.14 300); --primary-foreground: oklch(0.15 0.03 300); --sidebar-primary: oklch(0.72 0.14 300); --ring: oklch(0.66 0.13 300); }
/* Ardósia — texto grafite-azulado, primária ardósia */
:root:not(.dark)[data-look="slate"] { --foreground: oklch(0.35 0.022 255); --card-foreground: oklch(0.35 0.022 255); --popover-foreground: oklch(0.35 0.022 255); --secondary-foreground: oklch(0.35 0.022 255); --accent-foreground: oklch(0.35 0.022 255); --sidebar-foreground: oklch(0.35 0.022 255); --muted-foreground: oklch(0.49 0.02 255); --border: oklch(0.885 0.018 255); --input: oklch(0.885 0.018 255); --sidebar-border: oklch(0.885 0.018 255); --primary: oklch(0.46 0.06 255); --primary-foreground: oklch(0.97 0.005 255); --sidebar-primary: oklch(0.46 0.06 255); --ring: oklch(0.55 0.06 255); }
.dark[data-look="slate"] { --foreground: oklch(0.92 0.012 255); --card-foreground: oklch(0.92 0.012 255); --popover-foreground: oklch(0.92 0.012 255); --secondary-foreground: oklch(0.92 0.012 255); --accent-foreground: oklch(0.92 0.012 255); --sidebar-foreground: oklch(0.92 0.012 255); --muted-foreground: oklch(0.72 0.016 255); --border: oklch(0.5 0.03 255 / 45%); --input: oklch(0.5 0.03 255 / 45%); --sidebar-border: oklch(0.5 0.03 255 / 45%); --primary: oklch(0.74 0.07 250); --primary-foreground: oklch(0.17 0.02 255); --sidebar-primary: oklch(0.74 0.07 250); --ring: oklch(0.68 0.07 250); }
/* OLED claro — branco puro, texto preto, bordas finas (no escuro já é autêntico) */
:root:not(.dark)[data-look="oled"] { --foreground: rgb(10, 10, 12); --card-foreground: rgb(10, 10, 12); --popover-foreground: rgb(10, 10, 12); --secondary-foreground: rgb(10, 10, 12); --accent-foreground: rgb(10, 10, 12); --sidebar-foreground: rgb(10, 10, 12); --muted-foreground: rgb(90, 90, 100); --secondary: rgb(242, 242, 245); --muted: rgb(242, 242, 245); --accent: rgb(242, 242, 245); --border: rgba(0, 0, 0, 0.14); --input: rgba(0, 0, 0, 0.14); --sidebar-border: rgba(0, 0, 0, 0.12); --primary: rgb(0, 122, 255); --primary-foreground: rgb(255, 255, 255); --sidebar-primary: rgb(0, 122, 255); --ring: rgb(0, 122, 255); }

/* — Bordas com a cor do ambiente (escuros que usavam branco genérico) — */
.dark[data-look="candy"] { --border: oklch(0.55 0.08 340 / 35%); --input: oklch(0.55 0.08 340 / 35%); --sidebar-border: oklch(0.55 0.08 340 / 35%); }
.dark[data-look="coffee"] { --border: oklch(0.6 0.06 60 / 35%); --input: oklch(0.6 0.06 60 / 35%); --sidebar-border: oklch(0.6 0.06 60 / 35%); }
.dark[data-look="carbon"] { --border: oklch(0.45 0.01 240 / 40%); --input: oklch(0.45 0.01 240 / 40%); --sidebar-border: oklch(0.45 0.01 240 / 40%); --muted-foreground: oklch(0.7 0.008 240); }

/* — Néon CLARO com identidade própria (antes era quase cinzento neutro) — */
:root:not(.dark)[data-look="neon"] { --foreground: oklch(0.3 0.045 335); --card-foreground: oklch(0.3 0.045 335); --popover-foreground: oklch(0.3 0.045 335); --secondary-foreground: oklch(0.3 0.045 335); --accent-foreground: oklch(0.3 0.045 335); --sidebar-foreground: oklch(0.3 0.045 335); --muted-foreground: oklch(0.46 0.05 330); --border: oklch(0.86 0.05 340); --input: oklch(0.86 0.05 340); --sidebar-border: oklch(0.86 0.05 340); }

/* — Sombras e brilhos de assinatura (os cartões ganham a auréola do ambiente) — */
:root:not(.dark)[data-look="neon"] [data-slot="card"] { box-shadow: 0 1px 10px rgb(255 20 147 / 0.09), 0 0 2px rgb(255 20 147 / 0.25); }
.dark[data-look="neon"] [data-slot="card"] { box-shadow: 0 0 0 1px rgb(10 255 200 / 0.12), 0 0 24px rgb(255 20 147 / 0.1), 0 0 64px rgb(255 20 147 / 0.05); }
.dark[data-look="cyberpunk"] [data-slot="card"] { box-shadow: 0 0 0 1px oklch(0.85 0.12 100 / 0.2), 0 0 20px oklch(0.86 0.18 100 / 0.09); }
.dark[data-look="bling"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.18), 0 0 22px rgba(212, 175, 55, 0.09); }
.dark[data-look="aurora"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(45, 220, 180, 0.14), 0 0 20px rgba(45, 220, 180, 0.08); }
.dark[data-look="legacy"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(153, 153, 255, 0.25), 0 0 22px rgba(153, 153, 255, 0.12); }
.dark[data-look="moon"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(0, 188, 194, 0.15), 0 0 18px rgba(0, 188, 194, 0.07); }
.dark[data-look="obsidian"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(212, 175, 55, 0.15), 0 0 16px rgba(212, 175, 55, 0.06); }
.dark[data-look="tomyris"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(232, 75, 145, 0.16), 0 0 18px rgba(232, 75, 145, 0.07); }
.dark[data-look="dusk"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(167, 105, 220, 0.16), 0 0 18px rgba(167, 105, 220, 0.07); }
.dark[data-look="ember"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(217, 130, 60, 0.18), 0 0 18px rgba(217, 130, 60, 0.08); }
.dark[data-look="sakura"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(225, 95, 145, 0.15), 0 0 18px rgba(225, 95, 145, 0.06); }
.dark[data-look="mocha"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(230, 150, 90, 0.15), 0 0 16px rgba(230, 150, 90, 0.06); }
.dark[data-look="matcha"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(140, 200, 100, 0.15), 0 0 16px rgba(140, 200, 100, 0.06); }
.dark[data-look="sandstone"] [data-slot="card"] { box-shadow: 0 0 0 1px rgba(205, 108, 70, 0.16), 0 0 16px rgba(205, 108, 70, 0.06); }

/* — Glass: cartões translúcidos com desfoque (a promessa do ambiente) — */
:root:not(.dark)[data-look="glass"] [data-slot="card"] { background-color: rgb(255 255 255 / 0.65); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.dark[data-look="glass"] [data-slot="card"] { background-color: rgb(30 32 40 / 0.55); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
:root:not(.dark)[data-look="glass-dark"] [data-slot="card"] { background-color: rgb(255 255 255 / 0.6); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.dark[data-look="glass-dark"] [data-slot="card"] { background-color: rgb(28 27 38 / 0.6); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); box-shadow: 0 0 0 1px rgba(99, 102, 241, 0.18), 0 0 20px rgba(99, 102, 241, 0.08); }
/* ═══ fim: [LOOK-IDENTITY-V282] ══════════════════════════════════════════════ */
'''

def main():
    p = os.path.join(BASE, 'src', 'app', 'globals.css')
    src = open(p, encoding='utf-8').read()
    start = src.find('/* ═══ v2.82.0: Identidade visual dos ambientes — [LOOK-IDENTITY-V282] ═══════')
    if start >= 0:
        endm = src.find('/* ═══ fim: [LOOK-IDENTITY-V282] ══════════════════════════════════════════════ */')
        if endm < 0:
            print('ERRO: secção sem marcador de fim'); return
        src = src[:start] + src[endm + len('/* ═══ fim: [LOOK-IDENTITY-V282] ══════════════════════════════════════════════ */'):]
        src = src.rstrip() + '\n'
        print('OK — secção antiga removida (substituição v2.82.1)')
    if not src.endswith('\n'):
        src += '\n'
    open(p, 'w', encoding='utf-8').write(src + CSS)
    print('OK — secção de identidade dos ambientes regravada com :not(.dark) nas regras claras')

if __name__ == '__main__':
    main()
