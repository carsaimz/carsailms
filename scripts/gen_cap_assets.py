#!/usr/bin/env python3
# Carsai LMS — gera assets/ para @capacitor/assets (ícone Android + splash)
# Fonte: gradiente do repo carsailms-app (mipmap 432px) + logo vermelho nítido do LMS (275x384 alpha)
from PIL import Image
import os

OUT = 'assets'
os.makedirs(OUT, exist_ok=True)
S = 1024

# 1. gradiente (ic_launcher_background do carsailms-app) -> 1024
grad = Image.open('/tmp/carsailms-app/app/src/main/res/mipmap-xxxhdpi/ic_launcher_background.png').convert('RGBA')
grad = grad.resize((S, S), Image.LANCZOS)

# 2. logo vermelho nítido com transparência
logo = Image.open('public/logo.png').convert('RGBA')

def composite_logo(canvas, logo_h):
    w, h = logo.size
    scale = logo_h / h
    lw, lh = int(w * scale), int(h * scale)
    lg = logo.resize((lw, lh), Image.LANCZOS)
    x = (canvas.width - lw) // 2
    y = (canvas.height - lh) // 2
    canvas.alpha_composite(lg, (x, y))
    return canvas

# icon.png — ícone completo 1024x1024 (logo ~62% da altura, margens iguais às do ícone feito)
icon = grad.copy()
composite_logo(icon, logo_h=int(S * 0.62))
icon.save(f'{OUT}/icon.png')
print('assets/icon.png', icon.size)

# icon-background.png — só o gradiente
grad.save(f'{OUT}/icon-background.png')
print('assets/icon-background.png', grad.size)

# icon-foreground.png — transparente + logo na zona segura (66% centro → logo ~42% altura)
fg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
composite_logo(fg, logo_h=int(S * 0.42))
fg.save(f'{OUT}/icon-foreground.png')
print('assets/icon-foreground.png', fg.size)

# splash.png — 2732x2732 fundo stone-900 (#1c1917) + logo centrado
SP = 2732
splash = Image.new('RGBA', (SP, SP), (28, 25, 23, 255))
composite_logo(splash, logo_h=int(SP * 0.30))
splash.convert('RGB').save(f'{OUT}/splash.png')
print('assets/splash.png', splash.size)

# preview pequena para verificação visual
icon.resize((172, 172), Image.LANCZOS).save('download/v26-icon-preview.png')
splash.resize((200, 200), Image.LANCZOS).save('download/v26-splash-preview.png')
print('previews guardadas em download/')
