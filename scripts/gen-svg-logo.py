#!/usr/bin/env python3
# Versões vectoriais do símbolo (SVG) — mesmas proporções do raster.
import math

K = 43.5 / 172.0
R1, R2, R3, W = 118 * K, 134 * K, 150 * K, 46 * K

def pt(cx, cy, r, deg):
    a = math.radians(deg)
    return (round(cx + r * math.cos(a), 2), round(cy + r * math.sin(a), 2))

def seg(cx, cy, r, a0, a1):
    x0, y0 = pt(cx, cy, r, a0)
    x1, y1 = pt(cx, cy, r, a1)
    large = 1 if (a1 - a0) > 180 else 0
    return f'M {x0} {y0} A {r} {r} 0 {large} 1 {x1} {y1}'

paths = [seg(50, 50, R1, 30, 120), seg(50, 50, R2, 125, 235), seg(50, 50, R3, 240, 330)]
paths_attr = ''.join(f'      <path d="{p}"/>\n' for p in paths)

SYMBOL_SVG = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">
    <g stroke="#F06A4E" stroke-width="{round(W, 2)}" stroke-linecap="butt">
{paths_attr}    </g>
</svg>
'''

with open('/home/z/my-project/public/icon.svg', 'w') as f:
    f.write(SYMBOL_SVG)
with open('/home/z/my-project/public/logo.svg', 'w') as f:
    f.write(SYMBOL_SVG)
print('svg ok')
print(paths_attr)
