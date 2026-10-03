#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.87.0: gera os ícones adaptativos do Capacitor em res/cap/.
A partir de assets/icon-foreground.png e assets/icon-background.png (1024×1024,
gerados pelo gen_cap_assets.py na era v2.24) cria as 5 densidades do canvas
adaptativo Android (108dp): mdpi 108, hdpi 162, xhdpi 216, xxhdpi 324, xxxhdpi 432.
Idempotente — reexecutar regenera sempre os mesmos ficheiros.
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'res', 'cap')
os.makedirs(OUT, exist_ok=True)

# (pasta de densidade, tamanho do canvas 108dp em px)
DENSITIES = [
    ('mipmap-mdpi', 108),
    ('mipmap-hdpi', 162),
    ('mipmap-xhdpi', 216),
    ('mipmap-xxhdpi', 324),
    ('mipmap-xxxhdpi', 432),
]

fg = Image.open(os.path.join(ROOT, 'assets', 'icon-foreground.png')).convert('RGBA')
bg = Image.open(os.path.join(ROOT, 'assets', 'icon-background.png')).convert('RGBA')

for folder, size in DENSITIES:
    for src, name in ((fg, 'ic_launcher_foreground.png'), (bg, 'ic_launcher_background.png')):
        im = src.resize((size, size), Image.LANCZOS)
        path = os.path.join(OUT, folder, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im.save(path, optimize=True)
        print(f'  ✓ res/cap/{folder}/{name} ({size}×{size})')

# splash do Capacitor (usado pelo @capacitor/splash-screen em Android < 12)
sp = Image.open(os.path.join(ROOT, 'assets', 'splash.png')).convert('RGB')
sp.save(os.path.join(OUT, 'splash.png'), optimize=True)
print(f'  ✓ res/cap/splash.png {sp.size}')

print('✅ res/cap/ gerado')
