#!/usr/bin/env python3
# v2.100.0 — assets de MARCA para os documentos (pedido do dono:
# «nome e logo em todo documento» + carimbo transparente + marca d'água preto e branco).
# Gera a partir de public/logo.png (RGBA, vermelho) e logo-black.png:
#   public/brand/logo-print.jpg        — logo VERMELHO achatado no branco (cabeçalho factura/certificado PDF)
#   public/brand/logo-white.png        — silhueta BRANCA com alpha (banda laranja no HTML)
#   public/brand/logo-white-orange.jpg — silhueta branca achatada no LARANJA #EA580C (banda do PDF)
#   public/brand/logo-watermark.jpg    — versão CINZA (preto e branco) muito clara sobre branco (marca d'água)
#   public/brand/logo-stamp.jpg        — logo vermelho no branco, fallback do carimbo (sem canvas)
from PIL import Image, ImageOps
import os

ROOT = '/home/z/my-project'
OUT = f'{ROOT}/public/brand'
os.makedirs(OUT, exist_ok=True)

src = Image.open(f'{ROOT}/public/logo.png').convert('RGBA')
black = Image.open(f'{ROOT}/public/logo-black.png').convert('RGBA')

def trim(im, pad_pct=0.05):
    a = im.getchannel('A')
    bb = a.getbbox()
    if not bb:
        return im
    im2 = im.crop(bb)
    # margem proporcional para não cortar traços
    px = max(4, int(max(im2.size) * pad_pct))
    canvas = Image.new('RGBA', (im2.width + px * 2, im2.height + px * 2), (0, 0, 0, 0))
    canvas.paste(im2, (px, px), im2)
    return canvas

def flatten(im, bg, out, target_h=None, quality=90):
    """acha no fundo bg e guarda JPEG RGB (o PDF passa o JPEG directo com /DCTDecode)."""
    im = trim(im)
    if target_h and im.height != target_h:
        w = round(im.width * target_h / im.height)
        im = im.resize((w, target_h), Image.LANCZOS)
    base = Image.new('RGB', im.size, bg)
    base.paste(im, (0, 0), im)
    base.save(out, 'JPEG', quality=quality, optimize=True)
    print(f'✅ {out} {base.size} ({os.path.getsize(out)/1024:.1f} KB)')

# 1) cabeçalho dos documentos (vermelho da marca sobre branco)
flatten(src, (255, 255, 255), f'{OUT}/logo-print.jpg', target_h=480, quality=92)

# 2) silhueta branca COM alpha (HTML: banda laranja do certificado)
logo_white = Image.new('RGBA', src.size, (255, 255, 255, 0))
alpha = src.getchannel('A')
white_rgb = Image.new('RGBA', src.size, (255, 255, 255, 255))
logo_white = Image.composite(white_rgb, logo_white, alpha)
logo_white = trim(logo_white)
logo_white.save(f'{OUT}/logo-white.png', 'PNG', optimize=True)
print(f'✅ {OUT}/logo-white.png {logo_white.size} ({os.path.getsize(f"{OUT}/logo-white.png")/1024:.1f} KB)')

# 3) silhueta branca achatada no laranja da banda (PDF — JPEG sem alpha, cor exacta)
flatten(logo_white, (234, 88, 12), f'{OUT}/logo-white-orange.jpg', target_h=360, quality=92)

# 4) marca d'água: PRETO E BRANCO (cinza) muito claro sobre branco — imprime fiel
wm_src = trim(black)
# RGBA→L IGNORA o alfa (transparente virava PRETO → quadrado cinza no papel);
# compor sobre BRANCO primeiro e só depois escalar
bg = Image.new('RGBA', wm_src.size, (255, 255, 255, 255))
flat = Image.alpha_composite(bg, wm_src).convert('L')
white = Image.new('L', flat.size, 255)
wm_light = Image.blend(white, flat, 0.08)  # alpha efectivo ~8%
wm_rgb = Image.merge('RGB', (wm_light, wm_light, wm_light))
# qualidade alta + subsampling off: o BRANCO tem de ficar 255 exacto (sem
# artefactos de quadrado no papel — v2.100 QA)
wm_rgb.save(f'{OUT}/logo-watermark.jpg', 'JPEG', quality=97, subsampling=0, optimize=False)
print(f'✅ {OUT}/logo-watermark.jpg {wm_rgb.size} ({os.path.getsize(f"{OUT}/logo-watermark.jpg")/1024:.1f} KB)')

# 5) carimbo fallback (sem canvas/SMask): vermelho no branco
flatten(src, (255, 255, 255), f'{OUT}/logo-stamp.jpg', target_h=420, quality=90)

print('\nLicença do logo: marca própria Carsai (ficheiros do repo).')
