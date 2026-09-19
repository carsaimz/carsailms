#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.18 — Marca/ícones:
#  • favicon SVG theme-aware (preto no modo claro, vermelho no escuro, fundo transparente)
#  • ícones PWA (512/192) com fundo transparente e glifo vermelho (legível em ambos os temas)
#  • apple-touch-icon com fundo BRANCO (iOS compõe transparência sobre preto — a queixa "fundo preto")
#  • assets Capacitor: icon.png branco+vermelho, foreground transparente, background branco sólido
#  • webps do manifest regenerados
from PIL import Image
import base64, io, os

ROOT = '/home/z/my-project'

def load(path):
    return Image.open(os.path.join(ROOT, path)).convert('RGBA')

def crop_content(im, pad=6):
    bbox = im.getchannel('A').getbbox()
    if not bbox:
        return im
    l, t, r, b = bbox
    l = max(0, l - pad); t = max(0, t - pad)
    r = min(im.width, r + pad); b = min(im.height, b + pad)
    return im.crop((l, t, r, b))

def fit_square(logo, size, ratio=0.78):
    """Compõe o glifo (recortado) centrado num canvas quadrado transparente."""
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    inner = int(size * ratio)
    lg = logo.copy()
    scale = min(inner / lg.width, inner / lg.height)
    nw, nh = max(1, int(lg.width * scale)), max(1, int(lg.height * scale))
    lg = lg.resize((nw, nh), Image.LANCZOS)
    canvas.paste(lg, ((size - nw) // 2, (size - nh) // 2), lg)
    return canvas

def on_solid(logo, size, bg, ratio=0.78):
    canvas = Image.new('RGBA', (size, size), bg)
    glyph = fit_square(logo, size, ratio)
    canvas.alpha_composite(glyph)
    return canvas

red = crop_content(load('public/logo.png'))
black = crop_content(load('public/logo-black.png'))

# 1) favicon SVG theme-aware (base64 dos glifos recortados)
def b64_png(im):
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    return base64.b64encode(buf.getvalue()).decode()

svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<style>.d{{display:none}}@media (prefers-color-scheme:dark){{.l{{display:none}}.d{{display:block}}}}</style>
<image class="l" width="512" height="512" href="data:image/png;base64,{b64_png(fit_square(black, 512))}"/>
<image class="d" width="512" height="512" href="data:image/png;base64,{b64_png(fit_square(red, 512))}"/>
</svg>'''
for dest in ['src/app/icon.svg', 'public/icon.svg']:
    with open(os.path.join(ROOT, dest), 'w') as f:
        f.write(svg)
    print('✓', dest)

# apagar favicon PNG estático (o SVG passa a mandar)
old = os.path.join(ROOT, 'src/app/icon.png')
if os.path.exists(old):
    os.remove(old); print('✓ removido src/app/icon.png (substituído por icon.svg)')

# 2) PWA icons transparentes com glifo vermelho
for size, name in [(512, 'public/icon-512.png'), (192, 'public/icon-192.png')]:
    fit_square(red, size).save(os.path.join(ROOT, name), optimize=True)
    print('✓', name)

# 3) apple-touch-icon: fundo BRANCO sólido + glifo vermelho (iOS: transparência vira preto)
for dest in ['public/apple-touch-icon.png', 'src/app/apple-icon.png']:
    on_solid(red, 180, (255, 255, 255, 255)).save(os.path.join(ROOT, dest), optimize=True)
    print('✓', dest)

# 4) assets Capacitor
on_solid(red, 1024, (255, 255, 255, 255)).save(os.path.join(ROOT, 'assets/icon.png'), optimize=True)
print('✓ assets/icon.png (branco + vermelho)')
fit_square(red, 1024, ratio=0.66).save(os.path.join(ROOT, 'assets/icon-foreground.png'), optimize=True)
print('✓ assets/icon-foreground.png (transparente)')
Image.new('RGBA', (1024, 1024), (255, 255, 255, 255)).save(os.path.join(ROOT, 'assets/icon-background.png'), optimize=True)
print('✓ assets/icon-background.png (branco sólido)')

# 5) manifest webps
os.makedirs(os.path.join(ROOT, 'public/icons'), exist_ok=True)
for size in [48, 72, 96, 128, 192, 256, 512]:
    fit_square(red, size).save(os.path.join(ROOT, f'public/icons/icon-{size}.webp'), 'WEBP', quality=90)
    print(f'✓ public/icons/icon-{size}.webp')

print('\nMarca v2.18 gerada — favicon preto/vermelho conforme o tema, ícones transparentes.')
