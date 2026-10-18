#!/usr/bin/env python3
# v2.122.0 — LOGO SEM FUNDO (dono: «logo deve ser sem fundo» na página de download)
# Gera public/brand/logo.png: logo vermelho com fundo TRANSPARENTE, a partir do
# logo-print.jpg (vermelho sobre branco). Técnica de «unmixing» sobre branco:
#   pixel = a*F + (1-a)*255  →  a = 1 - min(r,g,b)/255 (com histerese suave nas
#   bordas anti-aliased) e F = (pixel - (1-a)*255)/a. Interior vermelho fica
#   opaco, furos/gaps brancos ficam transparentes, bordas ficam suaves.
# Idempotente: re-executar sobre o PNG transparente não estraga (protegido —
# sempre regenera do JPG fonte).
from PIL import Image
import os

SRC = 'public/brand/logo-print.jpg'
DST = 'public/brand/logo.png'

im = Image.open(SRC).convert('RGB')
px = im.load()
out = Image.new('RGBA', im.size)
opx = out.load()

for y in range(im.size[1]):
    for x in range(im.size[0]):
        r, g, b = px[x, y]
        mn = min(r, g, b)
        # alfa = distância ao branco (255 = opaco). Suaviza a curva perto do
        # branco para bordas anti-aliased limpas (sem «escada»).
        a = (255 - mn) / 255.0
        a = a ** 0.9  # gamma ligeiro: bordas um pouco mais sólidas
        if a <= 0.004:
            opx[x, y] = (0, 0, 0, 0)
            continue
        # un-premultiply sobre branco
        def unmix(c):
            v = (c - (1.0 - a) * 255.0) / a
            return max(0, min(255, int(round(v))))
        opx[x, y] = (unmix(r), unmix(g), unmix(b), int(round(a * 255)))

out.save(DST, 'PNG', optimize=True)
print('OK', DST, out.size, os.path.getsize(DST), 'bytes')

# verificação: contagem de pixels transparentes/opacos + amostra do vermelho
alpha = out.split()[3]
hist = alpha.histogram()
total = im.size[0] * im.size[1]
transp = sum(hist[:8])
opaque = sum(hist[248:])
print(f'transparente={transp/total:.1%} opaco={opaque/total:.1%}')
cx, cy = im.size[0] // 2, im.size[1] // 3
print('amostra vermelho (meio):', opx[cx, cy])
