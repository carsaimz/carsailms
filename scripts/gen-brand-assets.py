#!/usr/bin/env python3
# Carsai Academy — nova identidade «Papel & Coral»: gerador de TODOS os activos de marca.
# Símbolo: C aberto formado por três segmentos em degraus (percurso de aprendizagem).
# Desenho original, geometria própria (Pillow), sem reutilizar nenhum ficheiro antigo.
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = '/home/z/my-project'
PAPER = (247, 243, 236)
INK = (31, 29, 26)
CORAL = (240, 106, 78)
WHITE = (255, 255, 255)
SOFT = (231, 224, 212)  # linha/areia

def font_bold(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def draw_c_symbol(d, box, color):
    """C aberto: três segmentos em arco com raios crescentes (degraus de percurso).
    Boca à direita; o segmento inferior (maior raio) chega mais longe — espiral de progresso."""
    x0, y0, x1, y1 = box
    S = min(x1 - x0, y1 - y0)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    k = (S / 2) / 172.0
    r1, r2, r3, w = 118 * k, 134 * k, 150 * k, 46 * k
    for a0, a1, r in [(30, 120, r1), (125, 235, r2), (240, 330, r3)]:
        bbox = [cx - r, cy - r, cx + r, cy + r]
        d.arc(bbox, start=a0, end=a1, fill=color, width=int(w))

def new_img(size, bg=None):
    img = Image.new('RGB', (size, size), bg) if bg else Image.new('RGBA', (size, size), (0, 0, 0, 0))
    return img

def ensure_dir(p):
    os.makedirs(p, exist_ok=True)

# ---------- ícones quadrados (papel + coral) ----------
def app_icon(size, path, bg=PAPER, sym=CORAL, pad=0.30):
    img = new_img(size, bg)
    d = ImageDraw.Draw(img)
    inset = size * pad
    draw_c_symbol(d, [inset, inset, size - inset, size - inset], sym)
    ensure_dir(os.path.dirname(path))
    img.save(path)
    print('ok', path)

# ---------- símbolo transparente (foreground / splash_icon) ----------
def symbol_only(size, path, sym=CORAL, pad=0.10):
    img = new_img(size)
    d = ImageDraw.Draw(img)
    inset = size * pad
    draw_c_symbol(d, [inset, inset, size - inset, size - inset], sym)
    ensure_dir(os.path.dirname(path))
    img.save(path)
    print('ok', path)

def wordmark_block(size_w, size_h, path, bg=PAPER, sym=CORAL, text_color=INK, scale=1.0):
    """Símbolo + wordmark CARSAI centrados (para stamp/print/og)."""
    img = Image.new('RGB', (size_w, size_h), bg)
    d = ImageDraw.Draw(img)
    # símbolo
    s = int(size_h * 0.34 * scale)
    sx = (size_w - s) // 2
    sy = int(size_h * 0.16)
    draw_c_symbol(d, [sx, sy, sx + s, sy + s], sym)
    # wordmark
    f = font_bold(int(size_h * 0.115 * scale))
    label = 'CARSAI'
    # espaçamento óptico manual
    tw = sum(d.textlength(c, font=f) for c in label) + (len(label) - 1) * size_h * 0.018
    tx = (size_w - tw) / 2
    ty = sy + s + size_h * 0.055
    for c in label:
        d.text((tx, ty), c, font=f, fill=text_color)
        tx += d.textlength(c, font=f) + size_h * 0.018
    sub = 'ACADEMIA DIGITAL'
    f2 = font_bold(int(size_h * 0.038))
    sw = d.textlength(sub, font=f2) + (len(sub) - 1) * size_h * 0.006
    sx2 = (size_w - sw) / 2
    ty2 = ty + size_h * 0.155
    for c in sub:
        d.text((sx2, ty2), c, font=f2, fill=(120, 112, 100))
        sx2 += d.textlength(c, font=f2) + size_h * 0.006
    ensure_dir(os.path.dirname(path))
    img.save(path)
    print('ok', path)

# ---------- OG social ----------
def og(path):
    W, H = 1200, 630
    img = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(img)
    # faixa coral à esquerda
    d.rectangle([0, 0, 26, H], fill=CORAL)
    # símbolo grande
    s = 300
    draw_c_symbol(d, [110, 130, 110 + s, 130 + s], CORAL)
    # título
    f = font_bold(104)
    d.text((500, 190), 'Carsai', font=f, fill=INK)
    f2 = font_bold(104)
    d.text((500, 300), 'Academy', font=f2, fill=CORAL)
    f3 = font_bold(34)
    d.text((500, 470), 'Aprende uma ideia. Experimenta-a hoje.', font=f3, fill=(90, 84, 76))
    f4 = font_bold(24)
    d.text((500, 540), 'Formação com certificado - de Moçambique para o mundo', font=f4, fill=(150, 142, 130))
    ensure_dir(os.path.dirname(path))
    img.save(path)
    print('ok', path)

def ico(src_png, path):
    img = Image.open(src_png)
    img.save(path, format='ICO', sizes=[(256, 256), (128, 128), (64, 64), (32, 32), (16, 16)])
    print('ok', path)

def webp(size, path):
    img = new_img(size, PAPER)
    d = ImageDraw.Draw(img)
    inset = size * 0.30
    draw_c_symbol(d, [inset, inset, size - inset, size - inset], CORAL)
    ensure_dir(os.path.dirname(path))
    img.save(path, format='WEBP')
    print('ok', path)

def splash(path, W, H, bg=PAPER):
    img = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(img)
    s = int(min(W, H) * 0.26)
    draw_c_symbol(d, [(W - s) // 2, (H - s) // 2 - int(min(W, H) * 0.02), (W + s) // 2, (H + s) // 2 - int(min(W, H) * 0.02)], CORAL)
    f = font_bold(int(min(W, H) * 0.045))
    label = 'CARSAI'
    tw = sum(d.textlength(c, font=f) for c in label) + (len(label) - 1) * min(W, H) * 0.010
    tx = (W - tw) / 2
    ty = (H + s) // 2 + int(min(W, H) * 0.035)
    for c in label:
        d.text((tx, ty), c, font=f, fill=INK)
        tx += d.textlength(c, font=f) + min(W, H) * 0.010
    ensure_dir(os.path.dirname(path))
    img.save(path)
    print('ok', path)

# ============ EXECUÇÃO ============
# favicon / ícones web
app_icon(512, f'{ROOT}/public/icon-512.png')
app_icon(192, f'{ROOT}/public/icon-192.png')
app_icon(180, f'{ROOT}/public/apple-touch-icon.png')
app_icon(512, f'{ROOT}/src/app/icon.png')
app_icon(180, f'{ROOT}/src/app/apple-icon.png')
# og social
og(f'{ROOT}/public/og.png')
# brand (PDFs, certificados, impressos)
wordmark_block(800, 800, f'{ROOT}/public/brand/logo-print.jpg')
img = new_img(800); d = ImageDraw.Draw(img)
draw_c_symbol(d, [120, 120, 680, 680], INK)
ensure_dir(f'{ROOT}/public/brand'); img.save(f'{ROOT}/public/brand/logo.png'); print('ok brand/logo.png')
img = new_img(800); d = ImageDraw.Draw(img)
draw_c_symbol(d, [120, 120, 680, 680], WHITE)
img.save(f'{ROOT}/public/brand/logo-white.png'); print('ok brand/logo-white.png')
img = Image.new('RGB', (900, 900), PAPER); d = ImageDraw.Draw(img)
draw_c_symbol(d, [180, 140, 720, 660], CORAL)
f = font_bold(96)
label = 'CARSAI'
tw = sum(d.textlength(c, font=f) for c in label) + (len(label) - 1) * 18
tx = (900 - tw) / 2
for c in label:
    d.text((tx, 720), c, font=f, fill=INK)
    tx += d.textlength(c, font=f) + 18
img.save(f'{ROOT}/public/brand/logo-stamp.jpg'); print('ok brand/logo-stamp.jpg')
# watermark claro para PDFs
img = new_img(800); d = ImageDraw.Draw(img)
draw_c_symbol(d, [120, 120, 680, 680], (0, 0, 0, 26))
img = img.convert('RGB')
img.save(f'{ROOT}/public/brand/logo-watermark.jpg'); print('ok brand/logo-watermark.jpg')
# stamps
img = Image.new('RGB', (700, 700), PAPER); d = ImageDraw.Draw(img)
d.rounded_rectangle([30, 30, 670, 670], radius=56, outline=CORAL, width=14)
draw_c_symbol(d, [170, 130, 530, 490], CORAL)
f = font_bold(72)
label = 'CARSAI'
tw = sum(d.textlength(c, font=f) for c in label) + (len(label) - 1) * 14
tx = (700 - tw) / 2
for c in label:
    d.text((tx, 530), c, font=f, fill=INK)
    tx += d.textlength(c, font=f) + 14
img.save(f'{ROOT}/public/brand/stamp-carsaimz.png'); print('ok brand/stamp-carsaimz.png')
img = Image.new('RGB', (700, 700), PAPER); d = ImageDraw.Draw(img)
d.rounded_rectangle([30, 30, 670, 670], radius=56, outline=INK, width=14)
draw_c_symbol(d, [170, 130, 530, 490], INK)
f = font_bold(72)
tw = sum(d.textlength(c, font=f) for c in label) + (len(label) - 1) * 14
tx = (700 - tw) / 2
for c in label:
    d.text((tx, 530), c, font=f, fill=CORAL)
    tx += d.textlength(c, font=f) + 14
img.save(f'{ROOT}/public/brand/stamp-lms.png'); print('ok brand/stamp-lms.png')
img.save(f'{ROOT}/public/brand/logo-white-orange.jpg') if False else None
# assets Capacitor
symbol_only(1024, f'{ROOT}/assets/icon-foreground.png')
img = Image.new('RGB', (1024, 1024), PAPER)
ensure_dir(f'{ROOT}/assets'); img.save(f'{ROOT}/assets/icon-background.png'); print('ok assets/icon-background.png')
img.save(f'{ROOT}/assets/icon-background-source.png'); print('ok assets/icon-background-source.png')
img2 = new_img(1024); d2 = ImageDraw.Draw(img2)
draw_c_symbol(d2, [200, 200, 824, 824], CORAL)
img2.save(f'{ROOT}/assets/icon-foreground-source.png'); print('ok assets/icon-foreground-source.png')
app_icon(1024, f'{ROOT}/assets/icon.png', pad=0.26)
splash(f'{ROOT}/assets/splash.png', 2732, 2732)
# res/cap launcher
for name, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    app_icon(size, f'{ROOT}/res/cap/mipmap-{name}/ic_launcher_background.png', bg=PAPER, sym=PAPER, pad=0.0)
    symbol_only(size, f'{ROOT}/res/cap/mipmap-{name}/ic_launcher_foreground.png', pad=0.28)
splash(f'{ROOT}/res/cap/splash-port.png', 480, 800)
splash(f'{ROOT}/res/cap/splash-land.png', 800, 480)
splash(f'{ROOT}/res/cap/splash.png', 480, 800)
# res/android
for name, size in [('ldpi', 36), ('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    app_icon(size, f'{ROOT}/res/android/{name}.png', pad=0.30)
app_icon(192, f'{ROOT}/res/android/ic_launcher_192.png', pad=0.30)
symbol_only(512, f'{ROOT}/res/android/splash_icon.png', pad=0.22)
# desktop
app_icon(512, f'{ROOT}/desktop/icon.png', pad=0.28)
ico(f'{ROOT}/desktop/icon.png', f'{ROOT}/desktop/icon.ico')
# PWA webp
for size in (48, 72, 96, 128, 192, 256, 512):
    webp(size, f'{ROOT}/public/icons/icon-{size}.webp')
print('DONE')
