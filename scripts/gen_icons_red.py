#!/usr/bin/env python3
"""Carsai LMS v2.4 — ícone principal = logo vermelho sobre fundo branco.
Legível em modo claro E escuro (pedido do utilizador): o logo vermelho não tem
problemas no modo escuro e o fundo branco dá contraste ao próprio logo."""
from PIL import Image

UP = "/home/z/my-project/upload"
PUB = "/home/z/my-project/public"
APP = "/home/z/my-project/src/app"
WHITE = (255, 255, 255, 255)

def red_logo() -> Image.Image:
    img = Image.open(f"{UP}/logo.png").convert("RGBA")
    img = img.crop(img.split()[3].getbbox())
    return img

def icon(size: int, ratio: float = 0.74) -> Image.Image:
    base = Image.new("RGBA", (size, size), WHITE)
    logo = red_logo()
    target = int(size * ratio)
    lw = round(logo.width * target / logo.height)
    logo = logo.resize((lw, target), Image.LANCZOS)
    base.paste(logo, ((size - lw) // 2, (size - target) // 2), logo)
    return base

targets = [
    (192, f"{PUB}/icon-192.png"),
    (512, f"{PUB}/icon-512.png"),
    (180, f"{PUB}/apple-touch-icon.png"),
    (256, f"{APP}/icon.png"),
    (180, f"{APP}/apple-icon.png"),
]
for size, path in targets:
    icon(size).save(path, optimize=True)
    print("ok", path, f"{size}x{size}")
print("Ícone principal: logo vermelho sobre fundo branco (legível em claro e escuro)")
