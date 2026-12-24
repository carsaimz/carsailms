# Geracao dos assets da marca Carsai Academy (a partir dos logos enviados pelo dono)
# Entrada: /tmp/upload-backup/{logo.png, logo-white.png, logo-red.png} (fundo preto)
# Saida: todos os ficheiros de marca/icone do repo, fundo transparente ou branco/preto conforme o uso actual.
import base64, collections, io, math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = '/home/z/my-project'
SRC = '/tmp/upload-backup'

# ---------- helpers ----------
def key_black_to_alpha(img):
    """Fundo preto -> transparente (feather suave nas bordas)."""
    im = img.convert('RGBA')
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            lum = max(r, g, b)
            alpha = max(0, min(255, int((lum - 10) * 255 / 50)))
            if a < 255:
                alpha = min(alpha, a)
            px[x, y] = (r, g, b, alpha)
    return im

def flatten_rgb(im, rgb):
    """Mantem a forma (alpha), uniformiza a cor dos pixels opacos."""
    im = im.convert('RGBA')
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 0:
                px[x, y] = (rgb[0], rgb[1], rgb[2], a)
    return im

def on_bg(im, bg, scale=0.82, rounded=None):
    """Coloca o logo centrado num canvas com fundo solido (escala relativa)."""
    im = im.convert('RGBA')
    S = max(im.size)
    side = int(S * scale)
    logo = im.copy()
    logo.thumbnail((side, side), Image.LANCZOS)
    canvas = Image.new('RGBA', (S, S), bg)
    if rounded:
        mask = Image.new('L', (S, S), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * rounded), fill=255)
        canvas.putalpha(mask)
    canvas.alpha_composite(logo, ((S - logo.size[0]) // 2, (S - logo.size[1]) // 2))
    return canvas

def save(im, path):
    os.makedirs(os.path.dirname(os.path.join(ROOT, path)), exist_ok=True)
    full = os.path.join(ROOT, path)
    if full.lower().endswith('.png'):
        im.save(full, 'PNG')
    elif full.lower().endswith('.webp'):
        im.save(full, 'WEBP', quality=92)
    else:
        im.convert('RGB').save(full, 'JPEG', quality=92)
    print('OK', path, im.size)

# ---------- carregar uploads ----------
red_src = key_black_to_alpha(Image.open(os.path.join(SRC, 'logo.png')))
white_src = key_black_to_alpha(Image.open(os.path.join(SRC, 'logo-white.png')))
print('uploads:', red_src.size, white_src.size)

# cor vermelha da marca (amostra dos pixels opacos)
cnt = collections.Counter()
px = red_src.convert('RGBA').resize((160, 160)).load()
for y in range(160):
    for x in range(160):
        r, g, b, a = px[x, y]
        if a > 200 and r > 120:
            cnt[(r, g, b)] += 1
RED = cnt.most_common(1)[0][0]
print('cor da marca (RED):', RED)

INK = (24, 21, 18)
WHITE = (255, 255, 255)
ORANGE = (232, 84, 28)
GRAY_W = (222, 219, 214)

red_ink = flatten_rgb(red_src, INK)
red_white = flatten_rgb(white_src, WHITE)
red_orange = flatten_rgb(red_src, ORANGE)
red_gray = flatten_rgb(red_src, GRAY_W)

# fundos de referencia dos ficheiros antigos
og_old = Image.open(os.path.join(ROOT, 'public/og.png')).convert('RGB')
OG_BG = og_old.getpixel((20, 20))
splash_old = Image.open(os.path.join(ROOT, 'assets/splash.png')).convert('RGB')
SPLASH_BG = splash_old.getpixel((20, 20))
print('bg og:', OG_BG, '| bg splash:', SPLASH_BG)

# ---------- logos principais ----------
save(red_src, 'public/logo.png')
save(red_ink, 'public/logo-black.png')
save(red_src, 'public/brand/logo.png')
save(red_white, 'public/brand/logo-white.png')

# variantes JPG (fundo branco) para impressao/PDF
for path, variant, side in [
    ('public/brand/logo-print.jpg', red_src, 480),
    ('public/brand/logo-stamp.jpg', red_src, 480),
    ('public/brand/logo-white-orange.jpg', red_orange, 420),
    ('public/brand/logo-watermark.jpg', red_gray, 410),
]:
    canvas = Image.new('RGB', (side, side), (255, 255, 255))
    v = variant.copy()
    v.thumbnail((int(side * 0.86), int(side * 0.86)), Image.LANCZOS)
    canvas.paste(v.convert('RGB'), ((side - v.size[0]) // 2, (side - v.size[1]) // 2))
    save(canvas, path)

# ---------- carimbo circular (stamp-lms.png) ----------
def arc_text(draw, text, cx, cy, radius, font, color, top=True):
    widths = []
    for ch in text:
        bb = font.getbbox(ch)
        widths.append(bb[2] - bb[0] + 6)
    span = sum(widths) / radius
    if top:
        start = -math.pi / 2 - span / 2
        direction = 1
    else:
        start = math.pi / 2 + span / 2
        direction = -1
    for ch, cw in zip(text, widths):
        ang = start + direction * (cw / 2) / radius
        start += direction * cw / radius
        x = cx + radius * math.cos(ang)
        y = cy + radius * math.sin(ang)
        deg = math.degrees(ang) + (90 if top else -90)
        glyph = Image.new('RGBA', (140, 140), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glyph)
        bb = font.getbbox(ch)
        gd.text((70 - (bb[0] + bb[2]) / 2, 70 - (bb[1] + bb[3]) / 2), ch, font=font, fill=color)
        glyph = glyph.rotate(-deg, resample=Image.BICUBIC)
        draw.bitmap((x - 70, y - 70), glyph)

def make_stamp():
    S = 1200
    cx = cy = S // 2
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([cx - 580, cy - 580, cx + 580, cy + 580], outline=RED + (255,), width=14)
    d.ellipse([cx - 548, cy - 548, cx + 548, cy + 548], outline=RED + (255,), width=5)
    d.ellipse([cx - 455, cy - 455, cx + 455, cy + 455], outline=RED + (255,), width=4)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 86)
    arc_text(d, 'CARSAI ACADEMY', cx, cy, 502, font, RED + (255,), top=True)
    arc_text(d, 'VERIFICADO', cx, cy, 502, font, RED + (255,), top=False)
    for ang in (0, math.pi):
        x = cx + 502 * math.cos(ang)
        y = cy + 502 * math.sin(ang)
        d.regular_polygon((x, y, 26), 5, rotation=0, fill=RED + (255,))
    lg = red_src.copy()
    lg.thumbnail((520, 520), Image.LANCZOS)
    img.alpha_composite(lg, (cx - lg.size[0] // 2, cy - lg.size[1] // 2))
    save(img, 'public/brand/stamp-lms.png')

make_stamp()

# ---------- icones transparentes ----------
for path in ['public/icon-512.png', 'public/icon-192.png',
             'public/icons/icon-512.webp', 'public/icons/icon-256.webp',
             'public/icons/icon-192.webp', 'public/icons/icon-128.webp',
             'public/icons/icon-96.webp', 'public/icons/icon-72.webp',
             'public/icons/icon-48.webp',
             'assets/icon-foreground-source.png', 'assets/icon-foreground.png']:
    size = Image.open(os.path.join(ROOT, path)).size[0]
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    lg = red_src.copy()
    ratio = 0.60 if 'foreground' in path else 0.82
    lg.thumbnail((int(size * ratio),) * 2, Image.LANCZOS)
    canvas.alpha_composite(lg, ((size - lg.size[0]) // 2, (size - lg.size[1]) // 2))
    save(canvas, path)

# ---------- icones fundo branco (apple / android launcher / next) ----------
for path in ['public/apple-touch-icon.png', 'src/app/icon.png', 'src/app/apple-icon.png',
             'assets/icon.png', 'assets/icon-background-source.png', 'assets/icon-background.png',
             'res/android/ldpi.png', 'res/android/mdpi.png', 'res/android/hdpi.png',
             'res/android/xhdpi.png', 'res/android/xxhdpi.png', 'res/android/xxxhdpi.png',
             'res/android/ic_launcher_192.png',
             'res/cap/mipmap-mdpi/ic_launcher_background.png', 'res/cap/mipmap-hdpi/ic_launcher_background.png',
             'res/cap/mipmap-xhdpi/ic_launcher_background.png', 'res/cap/mipmap-xxhdpi/ic_launcher_background.png',
             'res/cap/mipmap-xxxhdpi/ic_launcher_background.png']:
    size = Image.open(os.path.join(ROOT, path)).size[0]
    save(on_bg(red_src, (255, 255, 255, 255), 0.82).resize((size, size), Image.LANCZOS), path)

# ---------- foregrounds cap (transparente, logo 55%) ----------
for path in ['res/cap/mipmap-mdpi/ic_launcher_foreground.png', 'res/cap/mipmap-hdpi/ic_launcher_foreground.png',
             'res/cap/mipmap-xhdpi/ic_launcher_foreground.png', 'res/cap/mipmap-xxhdpi/ic_launcher_foreground.png',
             'res/cap/mipmap-xxxhdpi/ic_launcher_foreground.png']:
    size = Image.open(os.path.join(ROOT, path)).size[0]
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    lg = red_src.copy()
    lg.thumbnail((int(size * 0.55),) * 2, Image.LANCZOS)
    canvas.alpha_composite(lg, ((size - lg.size[0]) // 2, (size - lg.size[1]) // 2))
    save(canvas, path)

# ---------- splashes (fundo preto + logo) ----------
def splash(path, w, h, logo_h):
    canvas = Image.new('RGB', (w, h), SPLASH_BG)
    lg = red_src.copy()
    lg.thumbnail((logo_h, logo_h), Image.LANCZOS)
    canvas.paste(lg.convert('RGB'), ((w - lg.size[0]) // 2, (h - lg.size[1]) // 2), lg.split()[3])
    save(canvas, path)

splash('assets/splash.png', 2732, 2732, 640)
splash('res/cap/splash.png', 2732, 2732, 640)
splash('res/cap/splash-land.png', 1920, 1080, 420)
splash('res/cap/splash-port.png', 1080, 1920, 420)
splash('res/android/splash_icon.png', 512, 512, 300)

# ---------- og.png ----------
def fit(draw, text, font_path, max_w, start):
    size = start
    while size > 20:
        f = ImageFont.truetype(font_path, size)
        if draw.textlength(text, font=f) <= max_w:
            return f
        size -= 2
    return ImageFont.truetype(font_path, 20)

og = Image.new('RGB', (1200, 630), OG_BG)
lg = red_src.copy()
lg.thumbnail((360, 360), Image.LANCZOS)
og.paste(lg.convert('RGB'), (110, (630 - lg.size[1]) // 2), lg.split()[3])
d = ImageDraw.Draw(og)
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f1 = fit(d, 'CARSAI ACADEMY', FB, 660, 92)
f2 = fit(d, 'Aprende hoje, lidera amanha', FR, 660, 46)
f3 = fit(d, 'Cursos online · Certificados · Mocambique', FR, 660, 36)
d.text((500, 210), 'CARSAI ACADEMY', font=f1, fill=(255, 255, 255))
d.text((500, 330), 'Aprende hoje, lidera amanha', font=f2, fill=(240, 90, 60))
d.text((500, 410), 'Cursos online · Certificados · Mocambique', font=f3, fill=(150, 146, 142))
save(og, 'public/og.png')

# ---------- SVGs (raster embutido, mesmo padrao actual) ----------
def b64(im):
    buf = io.BytesIO()
    im.save(buf, 'PNG')
    return base64.b64encode(buf.getvalue()).decode()

icon_light = on_bg(red_src, (10, 10, 10, 255), 0.80, rounded=0.14).resize((512, 512), Image.LANCZOS)
icon_dark = red_src.copy()
icon_dark.thumbnail((512, 512), Image.LANCZOS)
sq = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
sq.alpha_composite(icon_dark, ((512 - icon_dark.size[0]) // 2, (512 - icon_dark.size[1]) // 2))

svg_icon = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-label="Carsai Academy">'
            '<style>.l{display:block}.d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:block}}</style>'
            '<image class="l" width="512" height="512" href="data:image/png;base64,' + b64(icon_light) + '"/>'
            '<image class="d" width="512" height="512" href="data:image/png;base64,' + b64(sq) + '"/>'
            '</svg>')
for p in ['public/icon.svg', 'src/app/icon.svg']:
    with open(os.path.join(ROOT, p), 'w') as f:
        f.write(svg_icon)
    print('OK', p)

logo_sq = on_bg(red_src, (10, 10, 10, 255), 0.86, rounded=0.12)
svg_logo = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="Carsai Academy">'
            '<image width="512" height="512" href="data:image/png;base64,' + b64(logo_sq) + '"/>'
            '</svg>')
with open(os.path.join(ROOT, 'public/logo.svg'), 'w') as f:
    f.write(svg_logo)
print('OK public/logo.svg')
print('CONCLUIDO')
