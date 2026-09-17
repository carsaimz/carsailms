#!/usr/bin/env python3
"""Carsai LMS — gera todos os assets de marca a partir dos logos enviados.
- public/logo.png        → versão vermelha (fundos escuros), recortada
- public/logo-black.png  → versão preta (fundos claros), recortada
- public/icon-{192,512}.png, public/apple-touch-icon.png, src/app/icon.png, src/app/apple-icon.png
- public/og.png (1200x630) para partilha social
"""
from PIL import Image, ImageDraw, ImageFont

UP = "/home/z/my-project/upload"
PUB = "/home/z/my-project/public"
APP = "/home/z/my-project/src/app"
BRAND_DARK = (12, 10, 9, 255)      # stone-950
RED = (234, 88, 12)                 # laranja de acento (para texto OG)

def load_trimmed(name: str, pad_ratio=0.02) -> Image.Image:
    img = Image.open(f"{UP}/{name}").convert("RGBA")
    bbox = img.split()[3].getbbox()
    img = img.crop(bbox)
    # padding uniforme
    pw = int(max(img.size) * pad_ratio)
    canvas = Image.new("RGBA", (img.width + 2 * pw, img.height + 2 * pw), (0, 0, 0, 0))
    canvas.paste(img, (pw, pw), img)
    return canvas

def save_height(img: Image.Image, path: str, height: int):
    w = round(img.width * height / img.height)
    img.resize((w, height), Image.LANCZOS).save(path, optimize=True)
    print("ok", path, f"{w}x{height}")

def app_icon(size: int) -> Image.Image:
    """Ícone quadrado full-bleed: fundo brand-dark + logo vermelho a 66%."""
    base = Image.new("RGBA", (size, size), BRAND_DARK)
    logo = load_trimmed("logo.png")
    target = int(size * 0.66)
    lw = round(logo.width * target / logo.height)
    logo = logo.resize((lw, target), Image.LANCZOS)
    base.paste(logo, ((size - lw) // 2, (size - target) // 2), logo)
    return base

# 1) logos recortados para web
red = load_trimmed("logo.png")
black = load_trimmed("logo-black.png")
save_height(red, f"{PUB}/logo.png", 384)
save_height(black, f"{PUB}/logo-black.png", 384)

# 2) ícones de aplicação
for size, path in [
    (192, f"{PUB}/icon-192.png"),
    (512, f"{PUB}/icon-512.png"),
    (180, f"{PUB}/apple-touch-icon.png"),
    (256, f"{APP}/icon.png"),
    (180, f"{APP}/apple-icon.png"),
]:
    app_icon(size).save(path, optimize=True)
    print("ok", path, f"{size}x{size}")

# 3) OG image 1200x630
W, H = 1200, 630
og = Image.new("RGBA", (W, H), BRAND_DARK)
logo = load_trimmed("logo.png")
lh = int(H * 0.62)
lw = round(logo.width * lh / logo.height)
logo = logo.resize((lw, lh), Image.LANCZOS)
og.paste(logo, (110, (H - lh) // 2), logo)

draw = ImageDraw.Draw(og)
def font(path, size):
    return ImageFont.truetype(path, size)
bold = font("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 96)
med = font("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 40)
small = font("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)

tx = 110 + lw + 90
draw.text((tx, 200), "CARSAI LMS", font=bold, fill=(255, 255, 255, 255))
draw.text((tx + 6, 330), "Aprende hoje, lidera amanhã", font=med, fill=(234, 88, 12, 255))
draw.text((tx + 6, 420), "Cursos online · Certificados · Moçambique", font=small, fill=(168, 162, 158, 255))
og.convert("RGB").save(f"{PUB}/og.png", optimize=True)
print("ok", f"{PUB}/og.png")

# 4) limpar SVGs antigos substituídos
import os
for old in ("logo.svg", "icon-192.svg", "icon-512.svg"):
    p = f"{PUB}/{old}"
    if os.path.exists(p):
        os.remove(p)
        print("removido", p)
