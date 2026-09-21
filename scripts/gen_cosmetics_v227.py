#!/usr/bin/env python3
"""v2.27 — Mais cosméticos para a loja (ronda 2).
Gera 9 GIFs novos (matrix, aurora, trovão, galáxia, diamante, pôr do sol,
tóxica, fénix, doce) e acrescenta 16 itens novos ao supabase/schema.sql
(8 tags + 8 molduras) com guardas idempotentes por nome.

Uso: python3 scripts/gen_cosmetics_v227.py"""
import math
import base64
import os
import re
from PIL import Image, ImageDraw

OUT = '/home/z/my-project/assets/cosmetics'
SCHEMA = '/home/z/my-project/supabase/schema.sql'
os.makedirs(OUT, exist_ok=True)

START_MARK = '-- ─── Cosméticos v2.27 (ronda 2: GIFs novos + formas + animações) ───'
END_MARK = '-- ─── Fim dos cosméticos v2.27 ───'


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_gif(name, size, frames, painter, duration=110):
    imgs = []
    for f in range(frames):
        img = Image.new('RGB', (size, size), (15, 15, 20))
        d = ImageDraw.Draw(img)
        painter(d, size, f / frames)
        imgs.append(img)
    path = f'{OUT}/{name}'
    imgs[0].save(path, save_all=True, append_images=imgs[1:], duration=duration, loop=0, optimize=True)
    kb = os.path.getsize(path) / 1024
    print(f'{name}: {kb:.1f} KB')
    return path


def b64(name):
    return 'data:image/gif;base64,' + base64.b64encode(open(f'{OUT}/{name}', 'rb').read()).decode()


# ── pintores ─────────────────────────────────────────────────────

def p_matrix(d, s, t):
    d.rectangle([0, 0, s, s], fill=(3, 10, 4))
    cols = 12
    cw = s / cols
    for c in range(cols):
        head = ((t * 1.6 + c * 0.37) % 1) * (s + cw * 6) - cw * 6
        for k in range(7):
            y = head - k * cw
            if -cw < y < s:
                fade = 1 - k / 8
                g = int(70 + 185 * fade)
                d.rectangle([c * cw, y, (c + 1) * cw, y + cw], fill=(0, g, 30))


def p_aurora(d, s, t):
    for y in range(s):
        f = y / s
        band = math.sin(f * 3 * math.pi + t * 2 * math.pi) * 0.5 + 0.5
        c = lerp(lerp((8, 20, 40), (16, 185, 129), f), (139, 92, 246), band * 0.8)
        d.line([(0, y), (s, y)], fill=c)
    for x in range(0, s, 3):
        y1 = s * 0.4 + math.sin(x / s * 4 * math.pi + t * 2 * math.pi) * s * 0.14
        d.line([(x, y1), (x, y1 + s * 0.18)], fill=(110, 231, 183))


def p_bolt(d, s, t):
    d.rectangle([0, 0, s, s], fill=(12, 12, 24))
    flash = (t * 6) % 1
    base = lerp((30, 30, 60), (90, 80, 140), flash ** 3)
    d.rectangle([0, 0, s, s], fill=base)
    # relâmpago (zigue-zague) visível nos frames de flash
    if flash < 0.35:
        pts = [(s * 0.55, 0), (s * 0.35, s * 0.45), (s * 0.55, s * 0.5), (s * 0.4, s)]
        for i in range(len(pts) - 1):
            d.line([pts[i], pts[i + 1]], fill=(253, 224, 71), width=3)
        d.line([pts[0], pts[-1]], fill=(250, 204, 21), width=1)


def p_galaxy(d, s, t):
    d.rectangle([0, 0, s, s], fill=(16, 8, 38))
    cx = cy = s / 2
    for k in range(90):
        a = k * 0.35 + t * 2 * math.pi
        r = (k / 90) * s * 0.48
        x = cx + math.cos(a) * r
        y = cy + math.sin(a) * r * 0.7
        tw = (math.sin(t * 4 * math.pi + k) + 1) / 2
        c = lerp((124, 58, 237), (233, 213, 255), tw)
        d.ellipse([x - 1, y - 1, x + 1, y + 1], fill=c)
    for k in range(10):
        x = (k * 41) % s
        y = (k * 67) % s
        if (k + int(t * 12)) % 3 == 0:
            d.point([(x, y)], fill=(255, 255, 255))


def p_diamond(d, s, t):
    for y in range(s):
        f = y / s
        c = lerp((8, 145, 178), (207, 250, 254), abs(math.sin(f * math.pi)))
        d.line([(0, y), (s, y)], fill=c)
    # brilho que atravessa
    x0 = ((t * 1.5) % 1) * (s * 2) - s
    for i in range(-s, s):
        xx = x0 + i
        if 0 <= xx < s:
            fade = 1 - abs(i) / s
            d.line([(xx, 0), (xx, s)], fill=lerp((207, 250, 254), (255, 255, 255), fade * 0.9))
    # facetas
    d.line([(0, s * 0.3), (s, s * 0.3)], fill=(255, 255, 255), width=1)
    d.line([(s * 0.3, 0), (s * 0.7, s)], fill=(224, 255, 255), width=1)
    d.line([(s * 0.7, 0), (s * 0.3, s)], fill=(165, 243, 252), width=1)


def p_sunset(d, s, t):
    for y in range(s):
        f = y / s
        if f < 0.5:
            c = lerp((37, 99, 235), (249, 115, 22), f * 2)
        elif f < 0.75:
            c = lerp((249, 115, 22), (236, 72, 153), (f - 0.5) * 4)
        else:
            c = lerp((236, 72, 153), (30, 10, 40), (f - 0.75) * 4)
        d.line([(0, y), (s, y)], fill=c)
    # sol a deslocar-se
    x = ((t * 1.2) % 1.3 - 0.15) * s
    d.ellipse([x - s * 0.1, s * 0.42 - s * 0.1, x + s * 0.1, s * 0.42 + s * 0.1], fill=(254, 240, 138))


def p_toxic(d, s, t):
    pulse = (math.sin(t * 2 * math.pi) + 1) / 2
    base = lerp((20, 60, 10), (74, 222, 128), pulse)
    d.rectangle([0, 0, s, s], fill=base)
    for k in range(9):
        x = (k * 43) % s
        y = (k * 71) % s
        r = s * 0.05 + (k % 3) * s * 0.02
        c = lerp((5, 46, 22), (10, 20, 5), (k % 2))
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)


def p_phoenix(d, s, t):
    for y in range(s):
        f = y / s
        c = lerp((69, 10, 10), (249, 115, 22), f)
        d.line([(0, y), (s, y)], fill=c)
    # chamas sobem
    for x in range(0, s, 4):
        h = (math.sin(x / s * 6 * math.pi + t * 2 * math.pi) * 0.5 + 0.5) * s * 0.35 + s * 0.15
        c = (253, 186, 116) if (x // 4) % 2 == 0 else (239, 68, 68)
        d.line([(x, s), (x, s - h)], fill=c, width=2)


def p_candy(d, s, t):
    shift = (t % 1) * s * 0.5
    stripe = s / 6
    cols = [(249, 168, 212), (253, 230, 138), (165, 243, 252), (196, 181, 253)]
    for y in range(s):
        for x in range(s):
            pass  # pixel a pixel é lento — usar linhas diagonais abaixo
    for i in range(-s, 2 * s, int(stripe)):
        k = (i + shift) // int(stripe)
        c = cols[int(k) % 4]
        d.line([(i, 0), (i + s, s)], fill=c, width=max(2, int(stripe) // 2))


# ── geração ──────────────────────────────────────────────────────
GIFS = {
    'matrix':  make_gif('gif_matrix.gif', 96, 20, p_matrix, 100),
    'aurora':  make_gif('gif_aurora.gif', 96, 20, p_aurora, 110),
    'bolt':    make_gif('gif_bolt.gif', 96, 16, p_bolt, 90),
    'galaxy':  make_gif('gif_galaxy.gif', 96, 22, p_galaxy, 90),
    'diamond': make_gif('gif_diamond.gif', 96, 18, p_diamond, 100),
    'sunset':  make_gif('gif_sunset.gif', 96, 20, p_sunset, 110),
    'toxic':   make_gif('gif_toxic.gif', 96, 16, p_toxic, 120),
    'phoenix': make_gif('gif_phoenix.gif', 96, 18, p_phoenix, 100),
    'candy':   make_gif('gif_candy.gif', 96, 18, p_candy, 110),
}

# (kind, name, desc, icon, from, to, rarity, price, shape, animation, gif|None, text_color)
ITEMS = [
    ('tag', 'Matrix', 'Tag com chuva de código verde (GIF)', '🟩', '#052e16', '#166534', 'legendary', 560, 'pill', 'none', 'matrix', '#ffffff'),
    ('tag', 'Aurora', 'Tag com aurora boreal ondulante (GIF)', '🌌', '#134e4a', '#0e7490', 'epic', 480, 'pill', 'shine', 'aurora', '#ffffff'),
    ('tag', 'Trovão', 'Tag com relâmpagos a piscar (GIF)', '⚡', '#1e1b4b', '#4c1d95', 'rare', 430, 'pill', 'glow', 'bolt', '#fde047'),
    ('tag', 'Galáxia', 'Tag com espiral de estrelas (GIF)', '🌠', '#2e1065', '#6d28d9', 'legendary', 620, 'pill', 'none', 'galaxy', '#e9d5ff'),
    ('tag', 'Diamante', 'Tag hexagonal com brilho de diamante (GIF)', '💎', '#155e75', '#06b6d4', 'legendary', 580, 'hexagon', 'shine', 'diamond', '#ffffff'),
    ('tag', 'Doce', 'Tag pastel pulsante com texto escuro', '🍭', '#f9a8d4', '#c084fc', 'rare', 300, 'pill', 'pulse', None, '#1c1917'),
    ('tag', 'Pôr do Sol', 'Tag com o sol a passar (GIF)', '🌅', '#c2410c', '#be185d', 'rare', 390, 'rounded', 'none', 'sunset', '#fff7ed'),
    ('tag', 'Tóxica', 'Tag escudo verde-ácido a pulsar (GIF)', '☢️', '#14532d', '#4ade80', 'rare', 370, 'shield', 'pulse', 'toxic', '#052e16'),

    ('frame', 'Moldura Matrix', 'Moldura com chuva de código (GIF)', '🟩', '#052e16', '#166534', 'epic', 540, 'square', 'none', 'matrix', None),
    ('frame', 'Moldura Galáxia', 'Moldura com espiral de estrelas (GIF)', '🌠', '#2e1065', '#6d28d9', 'legendary', 700, 'ring', 'none', 'galaxy', None),
    ('frame', 'Moldura Aurora', 'Moldura com aurora boreal (GIF)', '🌌', '#134e4a', '#0e7490', 'epic', 560, 'ring', 'none', 'aurora', None),
    ('frame', 'Moldura Diamante', 'Moldura com brilho de diamante (GIF)', '💎', '#155e75', '#06b6d4', 'legendary', 640, 'square', 'none', 'diamond', None),
    ('frame', 'Moldura Trovão', 'Moldura hexagonal com relâmpagos (GIF)', '⚡', '#1e1b4b', '#4c1d95', 'epic', 520, 'hexagon', 'none', 'bolt', None),
    ('frame', 'Moldura Doce', 'Moldura pastel a pulsar', '🍭', '#f9a8d4', '#c084fc', 'rare', 340, 'ring', 'pulse', None, None),
    ('frame', 'Moldura Fénix', 'Moldura com chamas a subir (GIF)', '🔥', '#7f1d1d', '#f97316', 'epic', 540, 'ring', 'none', 'phoenix', None),
    ('frame', 'Moldura Retrô', 'Moldura quadrada arco-íris retrô', '📻', '#7c2d12', '#a21caf', 'rare', 330, 'square', 'rainbow', None, None),
]


def esc(s):
    return s.replace("'", "''")


def item_sql(it):
    kind, name, desc, icon, cfrom, cto, rarity, price, shape, anim, gif, text = it
    media = f"'{b64('gif_' + gif + '.gif')}'" if gif else 'null'
    tc = f"'{text}'" if text else 'null'
    return (
        f"insert into shop_items (kind, name, description, icon, color_from, color_to, rarity, price_points, duration_days, shape, animation, media_url, text_color)\n"
        f"select '{kind}', '{esc(name)}', '{esc(desc)}', '{icon}', '{cfrom}', '{cto}', '{rarity}', {price}, null, '{shape}', '{anim}', {media}, {tc}\n"
        f"where not exists (select 1 from shop_items where name = '{esc(name)}');"
    )


sql = open(SCHEMA, encoding='utf-8').read()

# remove secção v2.27 anterior (re-execução do script)
if START_MARK in sql:
    start = sql.index(START_MARK)
    end = sql.index(END_MARK) + len(END_MARK)
    sql = sql[:start] + sql[end:].lstrip('\n')
    print('secção v2.27 anterior removida — regenerada abaixo')

# remove rodapé antigo
old_footer_re = re.compile(r"-- =+\n-- Fim do schema — Carsai LMS v2\.\d+\n-- =+\n?")
sql = old_footer_re.sub('', sql).rstrip() + '\n'

section = [START_MARK, '-- PT: 16 itens novos (8 tags + 8 molduras) — GIFs gerados por scripts/gen_cosmetics_v227.py', '-- EN: 16 new items (8 tags + 8 frames) — GIFs generated by scripts/gen_cosmetics_v227.py', '']
for it in ITEMS:
    section.append(item_sql(it))
    section.append('')
section.append(END_MARK)
section.append('')
section.append('-- ============================================================')
section.append('-- Fim do schema — Carsai LMS v2.27')
section.append('-- ============================================================')

sql = sql.rstrip() + '\n\n' + '\n'.join(section)
open(SCHEMA, 'w', encoding='utf-8').write(sql)
total_kb = sum(os.path.getsize(f'{OUT}/gif_{k}.gif') for k in GIFS) / 1024
print(f'✅ schema.sql actualizado: {len(ITEMS)} itens novos, GIFs ~{total_kb:.0f} KB')
