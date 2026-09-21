#!/usr/bin/env python3
"""v2.26 — Gera GIFs animados pequenos para os cosméticos da loja (molduras/tags).
Output: /home/z/my-project/assets/cosmetics/*.gif + base64 prontos a embutir no schema.
Todos opacos full-bleed (o centro fica escondido atrás do avatar no UI)."""
import math
from PIL import Image, ImageDraw

OUT = '/home/z/my-project/assets/cosmetics'


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def hsv_rainbow(t):
    import colorsys
    return tuple(int(c * 255) for c in colorsys.hsv_to_rgb(t % 1.0, 1.0, 1.0))


def make_gif(name, size, frames, painter, duration=110):
    imgs = []
    for f in range(frames):
        img = Image.new('RGB', (size, size), (15, 15, 20))
        d = ImageDraw.Draw(img)
        painter(d, size, f / frames)
        imgs.append(img)
    imgs[0].save(f'{OUT}/{name}', save_all=True, append_images=imgs[1:], duration=duration, loop=0, optimize=True)
    import os
    kb = os.path.getsize(f'{OUT}/{name}') / 1024
    print(f'{name}: {kb:.1f} KB')


# 1) Arco-íris: gradiente em rotação contínua
def p_rainbow(d, s, t):
    steps = 24
    for i in range(steps):
        c = hsv_rainbow(t + i / steps)
        d.line([(i * s / steps, 0), ((i + 1) * s / steps, s)], fill=c, width=s)
        d.line([(i * s / steps, s), ((i + 1) * s / steps, 0)], fill=lerp(c, (15, 15, 20), 0.35), width=max(2, s // 12))
make_gif('gif_rainbow.gif', 96, 18, p_rainbow, 90)


# 2) Ouro brilhante: brilho que atravessa
def p_gold(d, s, t):
    for y in range(s):
        base = lerp((120, 78, 10), (255, 214, 90), y / s)
        d.line([(0, y), (s, y)], fill=base)
    x = ((t * 2) % 1) * (s * 2) - s
    for i in range(-s, s):
        xx = x + i
        if 0 <= xx < s:
            fade = 1 - abs(i) / s
            c = (255, 250, 220)
            d.line([(xx, 0), (xx, s)], fill=lerp(base_of((120, 78, 10)), c, fade * 0.85), width=1)


def base_of(c):
    return c


make_gif('gif_gold.gif', 96, 24, p_gold, 70)


# 3) Neon pulse: ciano/magenta pulsando
def p_neon(d, s, t):
    pulse = (math.sin(t * 2 * math.pi) + 1) / 2
    for y in range(s):
        for part in (0,):
            pass
        half = s // 2
        if y < half:
            c = lerp((6, 40, 60), (34, 211, 238), (y / half) * (0.6 + 0.4 * pulse))
        else:
            c = lerp((60, 8, 60), (232, 62, 231), ((s - y) / half) * (0.6 + 0.4 * pulse))
        d.line([(0, y), (s, y)], fill=c)
    # varrimento diagonal claro
    for i in range(s):
        xx = int(((t * 1.5) % 1) * s * 2 - s + i)
        if 0 <= xx < s:
            d.line([(xx, 0), (xx, s)], fill=(255, 255, 255))
make_gif('gif_neon.gif', 96, 20, p_neon, 100)


# 4) Fogo: chama a tremular (para tag — pequena)
def p_fire(d, s, t):
    for y in range(s):
        frac = y / s
        c = lerp((255, 240, 120), (180, 20, 10), frac)
        d.line([(0, y), (s, y)], fill=c)
    # línguas de fogo
    for k in range(5):
        ph = (t + k / 5) % 1
        x = (k / 5) * s
        h = s * (0.35 + 0.4 * abs(math.sin(ph * math.pi)))
        c = lerp((255, 200, 40), (255, 90, 20), ph)
        d.ellipse([x - s * 0.09, s - h, x + s * 0.09, s + h * 0.25], fill=c)
make_gif('gif_fire.gif', 48, 16, p_fire, 90)


# 5) Estrelas cadentes (noite) — moldura
def p_stars(d, s, t):
    d.rectangle([0, 0, s, s], fill=(10, 12, 30))
    for k in range(14):
        x = (k * 37 % s)
        y = (k * 53 % s)
        tw = (math.sin(t * 2 * math.pi + k) + 1) / 2
        c = lerp((40, 46, 90), (255, 255, 230), tw)
        r = 1 + tw * 1.6
        d.ellipse([x - r, y - r, x + r, y + r], fill=c)
    # estrela cadente
    p = (t * 1.4) % 1
    x = p * s * 1.3 - s * 0.15
    y = p * s * 0.8
    d.line([(x, y), (x + s * 0.18, y - s * 0.18)], fill=(255, 255, 210), width=2)
make_gif('gif_stars.gif', 96, 24, p_stars, 110)


# 6) Onda-oceano (para moldura "Onda")
def p_wave(d, s, t):
    for y in range(s):
        frac = y / s
        c = lerp((8, 60, 110), (14, 165, 233), frac)
        d.line([(0, y), (s, y)], fill=c)
    for x in range(s):
        y1 = s * 0.55 + math.sin((x / s) * 2 * math.pi + t * 2 * math.pi) * s * 0.12
        y2 = s * 0.75 + math.sin((x / s) * 2 * math.pi * 1.5 + t * 2 * math.pi + 1.2) * s * 0.1
        d.point([(x, y1), (x, y2)], fill=(240, 253, 255))
make_gif('gif_wave.gif', 96, 22, p_wave, 100)

print('OK — GIFs gerados')
