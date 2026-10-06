#!/usr/bin/env python3
# v2.103.0 — CARIMBOS CIRCULARES nos assets (pedido do dono: «carimbo circular
# com logo no meio … guardar nos assets, assim como logo, e preparar as
# rotas/URLs para pegar carimbo»). Fonte: imagens enviadas pelo dono
# (upload/stamp.png = logo «C» da LMS; upload/carsaimz_logo.png = CarsaiMz).
#   public/brand/stamp-lms.png      — aro duplo + «CARSAI LMS» (arco superior)
#                                     + «VERIFICADO» (arco inferior) + logo C
#   public/brand/stamp-carsaimz.png — aro duplo + «CARSAI MOZAMBIQUE» + «★ ★ ★»
#                                     + logo CarsaiMz
# Tudo VERMELHO sólido sobre TRANSPARENTE (a transparência do carimbo é
# controlada no PDF por alphaScale e no HTML por opacity — como um carimbo real).
# v2: arcos CORRIGIDOS (topo = +90°, rotação tangente θ−90; fundo = −90° com
#     cabeça para o centro, rotação θ+90; espaçamento = avanço da fonte/rário).
from PIL import Image, ImageDraw, ImageFont
import math, os

OUT = '/home/z/my-project/public/brand'
os.makedirs(OUT, exist_ok=True)
RED = (200, 16, 16, 255)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
S = 1200
CX = CY = S // 2


def normalize_logo(path):
    """Logo enviado → sólido RED com alfa binário (o dono manda 50% de alfa)."""
    im = Image.open(path).convert('RGBA')
    px = im.load()
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            r, g, b, a = px[x, y]
            px[x, y] = RED if a > 40 else (0, 0, 0, 0)
    bbox = im.getbbox()
    return im.crop(bbox) if bbox else im


def paste_char(im, ch, font, r, th_deg, rot_deg):
    """Caractere CENTRADO no ponto do arco (th em graus, 0=este, 90=topo),
    rodado rot graus (PIL: positivo = CCW)."""
    ts = font.size * 3
    tile = Image.new('RGBA', (ts, ts), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    tb = td.textbbox((0, 0), ch, font=font)
    tw, th_ = tb[2] - tb[0], tb[3] - tb[1]
    td.text((ts / 2 - tw / 2 - tb[0], ts / 2 - th_ / 2 - tb[1]), ch, font=font, fill=RED)
    if rot_deg:
        tile = tile.rotate(rot_deg, resample=Image.BICUBIC)
    rad = math.radians(th_deg)
    x = CX + r * math.cos(rad) - ts / 2
    y = CY - r * math.sin(rad) - ts / 2
    im.alpha_composite(tile, (int(x), int(y)))


def arc_top(im, text, r, font):
    """Arco SUPERIOR — cabeça para FORA, lê-se esquerda→direita (θ: 90+δ → 90−δ)."""
    step = math.degrees(font.size * 0.68 / r)
    total = step * (len(text) - 1)
    for i, ch in enumerate(text):
        if ch != ' ':
            paste_char(im, ch, font, r, 90 + total / 2 - i * step, 90 + total / 2 - i * step - 90)


def arc_bottom(im, text, r, font):
    """Arco INFERIOR — cabeça para o CENTRO (fica legível), θ: −90−δ → −90+δ."""
    step = math.degrees(font.size * 0.68 / r)
    total = step * (len(text) - 1)
    for i, ch in enumerate(text):
        if ch != ' ':
            th = -90 - total / 2 + i * step
            paste_char(im, ch, font, r, th, th + 90)


def build_stamp(out, logo, top_text, bottom_text):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([CX - 570, CY - 570, CX + 570, CY + 570], outline=RED, width=18)
    d.ellipse([CX - 540, CY - 540, CX + 540, CY + 540], outline=RED, width=5)
    d.ellipse([CX - 400, CY - 400, CX + 400, CY + 400], outline=RED, width=6)
    arc_top(im, top_text, 478, ImageFont.truetype(FONT, 92))
    arc_bottom(im, bottom_text, 480, ImageFont.truetype(FONT, 78))
    f_star = ImageFont.truetype(FONT, 60)
    for ang in (160, 20):
        paste_char(im, '★', f_star, 478, ang, 0)
    lw, lh = logo.size
    scale = min(620 / lw, 620 / lh)
    logo_r = logo.resize((int(lw * scale), int(lh * scale)), Image.LANCZOS)
    im.alpha_composite(logo_r, (CX - logo_r.size[0] // 2, CY - logo_r.size[1] // 2))
    im.save(out)
    print('✅', out, im.size)


lms_logo = normalize_logo('/home/z/my-project/upload/stamp.png')
mz_logo = normalize_logo('/home/z/my-project/upload/carsaimz_logo.png')
build_stamp(f'{OUT}/stamp-lms.png', lms_logo, 'CARSAI LMS', 'VERIFICADO')
build_stamp(f'{OUT}/stamp-carsaimz.png', mz_logo, 'CARSAI MOZAMBIQUE', '★ ★ ★')
print('fim')
