#!/usr/bin/env python3
# Carsai LMS — v2.25: gera os ícones Android do Cordova (res/android/) a partir
# de assets/icon.png, e copia o ícone para www/icon.png (splash do shell).
# v2.44: além dos ícones do launcher (fundo branco), gera o ÍCONE DO SPLASH
# (res/android/splash_icon.png) com fundo TRANSPARENTE e o logo escalado para
# caber DENTRO do círculo do splash screen do Android 12+ — antes o APK usava
# o ic_launcher_192 (fundo branco, artwork full-bleed) e o sistema cortava o
# logo num círculo ("não encaixa no círculo, fundo branco"). O www/icon.png
# (shell de abertura) também passa a transparente — o fundo escuro do shell
# mostra-se através do logo.
from PIL import Image
import numpy as np
import shutil, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGBA')

DENSITIES = {'ldpi': 36, 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
out_dir = os.path.join(ROOT, 'res', 'android')
os.makedirs(out_dir, exist_ok=True)

for name, size in DENSITIES.items():
    src.resize((size, size), Image.LANCZOS).save(os.path.join(out_dir, f'{name}.png'))

# ícone "any" do launcher (mantém fundo branco — usado como ícone da app)
src.resize((192, 192), Image.LANCZOS).save(os.path.join(out_dir, 'ic_launcher_192.png'))


def transparent_logo(im: Image.Image) -> Image.Image:
    """Remove o fundo branco do logo (branco → alfa 0; anti-aliasing parcial).

    O logo é artwork vermelha sobre branco: a "distância ao branco" de cada
    pixel dá o alfa — vermelho sólido fica opaco, branco puro fica invisível
    e as bordas anti-aliased ganham alfa parcial (sem halo branco).
    """
    arr = np.array(im.convert('RGB')).astype(np.float64)
    dist = np.sqrt(((255.0 - arr) ** 2).sum(axis=2)) / 441.67
    alpha = (np.clip(dist * 1.9, 0.0, 1.0) * 255.0)
    rgba = np.dstack([arr, alpha]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


logo_t = transparent_logo(src)

# v2.44: ícone do SPLASH — fundo transparente, logo a ~62% do canvas (cabe
# dentro do círculo de máscara do Android 12+ com folga, mesmo redimensionado)
SPLASH = 512
canvas = Image.new('RGBA', (SPLASH, SPLASH), (0, 0, 0, 0))
inner = int(SPLASH * 0.62)
logo_fit = logo_t.resize((inner, inner), Image.LANCZOS)
canvas.paste(logo_fit, ((SPLASH - inner) // 2, (SPLASH - inner) // 2), logo_fit)
canvas.save(os.path.join(out_dir, 'splash_icon.png'))

# logo transparente para o shell de abertura (www/index.html — fundo escuro)
logo_t.resize((192, 192), Image.LANCZOS).save(os.path.join(ROOT, 'www', 'icon.png'))

print('ok — res/android/* + splash_icon.png (transparente) + www/icon.png (transparente)')
