#!/usr/bin/env python3
# Carsai LMS — v2.25: gera os ícones Android do Cordova (res/android/) a partir
# de assets/icon.png, e copia o ícone para www/icon.png (splash do shell).
from PIL import Image
import shutil, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = Image.open(os.path.join(ROOT, 'assets', 'icon.png')).convert('RGBA')

DENSITIES = {'ldpi': 36, 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
out_dir = os.path.join(ROOT, 'res', 'android')
os.makedirs(out_dir, exist_ok=True)

for name, size in DENSITIES.items():
    src.resize((size, size), Image.LANCZOS).save(os.path.join(out_dir, f'{name}.png'))

# ícone "any" + splash do shell
src.resize((192, 192), Image.LANCZOS).save(os.path.join(out_dir, 'ic_launcher_192.png'))
shutil.copyfile(os.path.join(out_dir, 'xxxhdpi.png'), os.path.join(ROOT, 'www', 'icon.png'))
print('ok — res/android/* + www/icon.png')
