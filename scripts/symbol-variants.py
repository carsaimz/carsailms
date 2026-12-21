#!/usr/bin/env python3
# Iteração do símbolo: variantes de C em degraus
import math
from PIL import Image, ImageDraw

PAPER = (247, 243, 236)
INK = (31, 29, 26)
CORAL = (240, 106, 78)

def arc_seg(d, cx, cy, r_out, a0, a1, w_frac, color):
    """Arco com borda exterior comum; width frac do raio."""
    r = r_out
    bbox = [cx - r, cy - r, cx + r, cy + r]
    d.arc(bbox, start=a0, end=a1, fill=color, width=int(r * w_frac))

def variant_a():  # segmentos com espessura em degraus (boca direita)
    img = Image.new('RGB', (400, 400), PAPER)
    d = ImageDraw.Draw(img)
    cx, cy, R = 200, 200, 150
    arc_seg(d, cx, cy, R, 30, 120, 0.30, CORAL)
    arc_seg(d, cx, cy, R, 125, 235, 0.22, CORAL)
    arc_seg(d, cx, cy, R, 240, 330, 0.14, CORAL)
    return img

def variant_b():  # espiral: raios crescentes, mesma espessura
    img = Image.new('RGB', (400, 400), PAPER)
    d = ImageDraw.Draw(img)
    cx, cy = 200, 200
    w = 44
    for a0, a1, r in [(30, 120, 118), (125, 235, 134), (240, 330, 150)]:
        bbox = [cx - r, cy - r, cx + r, cy + r]
        d.arc(bbox, start=a0, end=a1, fill=CORAL, width=w)
    return img

def variant_c():  # C contínuo grosso + degrau quadrado na boca
    img = Image.new('RGB', (400, 400), PAPER)
    d = ImageDraw.Draw(img)
    cx, cy, R = 200, 200, 150
    d.arc([cx - R, cy - R, cx + R, cy + R], start=40, end=320, fill=CORAL, width=52)
    # passo quadrado no topo da boca
    d.rectangle([cx + R - 60, cy - R + 10, cx + R + 14, cy - R + 62], fill=CORAL)
    return img

def variant_d():  # C em degraus QUADRADOS (canto vivo): braços em escada
    img = Image.new('RGB', (400, 400), PAPER)
    d = ImageDraw.Draw(img)
    u = 26
    # espinha esquerda vertical grossa
    d.rectangle([80, 90, 130, 310], fill=CORAL)
    # topo
    d.rectangle([80, 90, 320, 140], fill=CORAL)
    # fundo
    d.rectangle([80, 260, 320, 310], fill=CORAL)
    # passo do meio: bloco que avança para a boca
    d.rectangle([130, 185, 230, 215], fill=CORAL)
    return img

sheet = Image.new('RGB', (820, 820), PAPER)
d = ImageDraw.Draw(sheet)
sheet.paste(variant_a(), (5, 5))
sheet.paste(variant_b(), (415, 5))
sheet.paste(variant_c(), (5, 415))
sheet.paste(variant_d(), (415, 415))
d.text((20, 380), 'A espessuras', fill=INK)
d.text((430, 380), 'B espiral', fill=INK)
d.text((20, 790), 'C degrau boca', fill=INK)
d.text((430, 790), 'D escada', fill=INK)
sheet.save('/tmp/variants.png')
print('ok')
