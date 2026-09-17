#!/usr/bin/env python3
"""Carsai LMS — análise dos logos enviados (transparência, cores, bbox)."""
from PIL import Image

for name in ("logo.png", "logo-black.png"):
    img = Image.open(f"/home/z/my-project/upload/{name}").convert("RGBA")
    w, h = img.size
    px = img.getdata()
    n = len(px)
    transparent = sum(1 for r, g, b, a in px if a < 16)
    opaque = [(r, g, b) for r, g, b, a in px if a > 240]
    # amostra de cores opacas mais comuns
    from collections import Counter
    cnt = Counter(opaque[i] for i in range(0, len(opaque), max(1, len(opaque) // 5000)))
    bbox = img.getbbox()  # bbox de pixels não-zero (qualquer canal, inclui alpha)
    alpha_bbox = img.split()[3].getbbox()
    print(f"{name}: {w}x{h} transparent={transparent / n:.1%} opaque={len(opaque) / n:.1%} bbox={bbox} alpha_bbox={alpha_bbox}")
    print("  cores dominantes:", cnt.most_common(6))
