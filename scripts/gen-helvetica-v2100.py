#!/usr/bin/env python3
# v2.100.0 — larguras Helvetica/Arial (Liberation Sans é métrica-compatível) para
# centralizar texto exactamente no PDF desenhado à mão (certificado).
from fontTools.ttLib import TTFont

REG = '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
BOLD = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
OUT = '/home/z/my-project/src/lib/helvetica-metrics.ts'

WINANSI = {b: b for b in range(0x20, 0x7F)}
WINANSI.update({0x80:0x20AC,0x82:0x201A,0x83:0x0192,0x84:0x201E,0x85:0x2026,0x86:0x2020,0x87:0x2021,
                0x88:0x02C6,0x89:0x2030,0x8A:0x0160,0x8B:0x2039,0x8C:0x0152,0x8E:0x017D,
                0x91:0x2018,0x92:0x2019,0x93:0x201C,0x94:0x201D,0x95:0x2022,0x96:0x2013,0x97:0x2014,
                0x98:0x02DC,0x99:0x2122,0x9A:0x0161,0x9B:0x203A,0x9C:0x0153,0x9E:0x017E,0x9F:0x0178})
for b in range(0xA0, 0x100):
    WINANSI[b] = b

def widths_for(path):
    f = TTFont(path)
    upm = f['head'].unitsPerEm
    cmap = f.getBestCmap()
    hmtx = f['hmtx']
    out = []
    for b in range(32, 256):
        u = WINANSI.get(b, 0)
        g = cmap.get(u)
        w = hmtx[g][0] if g else 556
        out.append(round(w * 1000 / upm))
    return out

reg, bold = widths_for(REG), widths_for(BOLD)
ts = f"""// GERADO por scripts/gen-helvetica-v2100.py (v2.100.0) — NÃO editar à mão.
// Larguras em unidades PDF (1000/em) para bytes WinAnsi 32..255, medidas do
// Liberation Sans (métrica-compatível com Arial ≈ Helvetica dos visualizadores).
export const HELV_REG_WIDTHS: number[] = [{', '.join(map(str, reg))}]
export const HELV_BOLD_WIDTHS: number[] = [{', '.join(map(str, bold))}]

/** Largura (pt) aproximada de texto Helvetica (WinAnsi) ao tamanho `size`. */
export function helvWidth(s: string, size: number, bold = false): number {{
  const t = bold ? HELV_BOLD_WIDTHS : HELV_REG_WIDTHS
  let total = 0
  for (let i = 0; i < s.length; i++) {{
    const b = s.charCodeAt(i)
    total += b >= 32 && b <= 255 ? t[b - 32] : 556
  }}
  return (total / 1000) * size
}}
"""
open(OUT, 'w').write(ts)
print(f'✅ {OUT} (reg[65]={reg[65-32]} bold[65]={bold[65-32]})')
