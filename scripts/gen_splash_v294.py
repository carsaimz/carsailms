#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.94.0: corrige o logo esticado no splash do APK.

Causa: assets/icon-foreground.png (1024×1024) tinha o logo a preencher o canvas
INTEIRO. O ícone adaptativo Android exige o conteúdo dentro da ZONA SEGURA
(círculo central de 66dp em 108dp ≈ 61%). No Android 12+ o splash nativo usa o
ícone adaptativo como windowSplashScreenAnimatedIcon → o logo transbordava o
círculo e ficava cortado/«esticado» verticalmente. O mesmo acontecia no launcher.

O que este script faz (IDEMPOTENTE — corre sempre a partir de *_source.png):
  1. Guarda o foreground original como assets/icon-foreground-source.png (1.ª vez)
     e o fundo como assets/icon-background-source.png.
  2. Regenera assets/icon-foreground.png com o logo a 58% do canvas, centrado
     (zona segura respeitada) — fundo transparente.
  3. Gera res/cap/splash-port.png (1080×1920) e res/cap/splash-land.png
     (1920×1080) a partir de assets/splash.png — fundo #1c1917 e o logo
     centrado com proporção intacta (o cap-android-patch.mjs copia-as para
     drawable-port-* / drawable-land-*).

Uso: python3 scripts/gen_splash_v294.py
Depois: python3 scripts/gen_cap_res_v287.py (regenera res/cap/mipmap-* e splash.png)
"""
import os
import shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, 'res', 'cap')
DARK_BG = (28, 25, 23, 255)  # #1c1917 — mesmo fundo do capacitor.config.ts

FG = os.path.join(ASSETS, 'icon-foreground.png')
FG_SRC = os.path.join(ASSETS, 'icon-foreground-source.png')
BG = os.path.join(ASSETS, 'icon-background.png')
BG_SRC = os.path.join(ASSETS, 'icon-background-source.png')
SPLASH = os.path.join(ASSETS, 'splash.png')

os.makedirs(OUT, exist_ok=True)

# ── 1. fontes imutáveis (1.ª execução preserva os originais full-bleed) ───────
if not os.path.exists(FG_SRC):
    shutil.copyfile(FG, FG_SRC)
    print(f'  ✓ fonte preservada: assets/icon-foreground-source.png')
if not os.path.exists(BG_SRC):
    shutil.copyfile(BG, BG_SRC)
    print(f'  ✓ fonte preservada: assets/icon-background-source.png')

# ── 2. foreground com zona segura (logo a 58% do canvas, centrado) ───────────
src = Image.open(FG_SRC).convert('RGBA')
canvas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
inner = 594  # 58% de 1024 — dentro do círculo seguro de 66/108 ≈ 61%
logo = src.resize((inner, inner), Image.LANCZOS)
canvas.paste(logo, ((1024 - inner) // 2, (1024 - inner) // 2), logo)
canvas.save(FG, optimize=True)
print(f'  ✓ assets/icon-foreground.png regenerado com zona segura (logo {inner}px de 1024)')

# ── 3. splash port/land com proporção intacta ────────────────────────────────
sp = Image.open(SPLASH).convert('RGB')
# no splash original (2732²) o logo ocupa ≈40% da largura
LOGO_FRAC = 0.40

def make_splash(w: int, h: int, target_frac: float, name: str) -> None:
    """Canvas w×h no fundo escuro da marca; assets/splash.png escalado para que
    o LOGO interior fique com target_frac da dimensão menor, sem distorção."""
    c = Image.new('RGB', (w, h), DARK_BG[:3])
    # escala do splash para que (0.40 × lado do splash) = target_frac × min(w,h)
    side = int((target_frac * min(w, h)) / LOGO_FRAC)
    sp_scaled = sp.resize((side, side), Image.LANCZOS)
    c.paste(sp_scaled, ((w - side) // 2, (h - side) // 2))
    c.save(os.path.join(OUT, name), optimize=True)
    print(f'  ✓ res/cap/{name} {w}×{h} (logo ≈{int(target_frac*100)}% de {min(w,h)}px)')

make_splash(1080, 1920, 0.34, 'splash-port.png')
make_splash(1920, 1080, 0.46, 'splash-land.png')

print('✅ splash v2.94.0 gerado — correr a seguir: python3 scripts/gen_cap_res_v287.py')
