#!/usr/bin/env python3
# v2.100.0 — fonte de ASSINATURA para certificados/facturas.
# 1) Dancing Script (OFL) variável → instância estática wght=500
# 2) subset latino (WinAnsi + acentos PT/FR/ES/DE) → public/fonts/signature.ttf
# 3) métricas + larguras WinAnsi → src/lib/signature-font.ts (embutida no PDF à mão)
import subprocess, sys, os

ROOT = '/home/z/my-project'
SRC = '/tmp/font-work/dance.ttf'
INST = '/tmp/font-work/dance-500.ttf'
OUT_TTF = f'{ROOT}/public/fonts/signature.ttf'
OUT_TS = f'{ROOT}/src/lib/signature-font.ts'

from fontTools import varLib
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.ttLib import TTFont

# ── 1) instância estática wght 500 (assinatura visível mas elegante) ──
f = TTFont(SRC)
if 'fvar' in f:
    instantiateVariableFont(f, {'wght': 500}, inplace=True)
f.save(INST)

# ── 2) subset ──
unicodes = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100))  # ASCII + latin-1 (PT/FR/ES/DE)
args = [INST, f'--unicodes={",".join(f"U+{u:04X}" for u in unicodes)}',
        '--layout-features=*', '--glyph-names', f'--output-file={OUT_TTF}']
subprocess.run(['pyftsubset'] + args, check=True)
sz = os.path.getsize(OUT_TTF)
print(f'✅ subset: {OUT_TTF} ({sz/1024:.1f} KB)')

# ── 3) métricas + larguras ──
ft = TTFont(OUT_TTF)
upm = ft['head'].unitsPerEm
hhea = ft['hhea']
os2 = ft['OS/2']
post = ft['post']
bbox = ft['head'].xMin, ft['head'].yMin, ft['head'].xMax, ft['head'].yMax
cmap = ft.getBestCmap()
hmtx = ft['hmtx']
glyph_set = ft.getGlyphSet()

# WinAnsiEncoding byte → unicode (códigos 32..255; 0x80-0x9F são os especiais do Windows)
WINANSI = {}
for b in range(0x20, 0x7F):
    WINANSI[b] = b
SPECIALS = {0x80:0x20AC,0x82:0x201A,0x83:0x0192,0x84:0x201E,0x85:0x2026,0x86:0x2020,0x87:0x2021,
            0x88:0x02C6,0x89:0x2030,0x8A:0x0160,0x8B:0x2039,0x8C:0x0152,0x8E:0x017D,
            0x91:0x2018,0x92:0x2019,0x93:0x201C,0x94:0x201D,0x95:0x2022,0x96:0x2013,0x97:0x2014,
            0x98:0x02DC,0x99:0x2122,0x9A:0x0161,0x9B:0x203A,0x9C:0x0153,0x9E:0x017E,0x9F:0x0178}
WINANSI.update(SPECIALS)
for b in range(0xA0, 0x100):
    WINANSI[b] = b

def width_upm(ch):
    g = cmap.get(ord(ch))
    if not g:
        return None
    return hmtx[g][0]

widths = {}
missing = []
for b, u in WINANSI.items():
    ch = chr(u)
    w = width_upm(ch)
    if w is None:
        # tenta decompor (p.ex. na fonte só existem formas compostas NFD)
        import unicodedata
        d = unicodedata.normalize('NFD', ch)
        w = width_upm(d[0]) if d else None
    if w is None:
        missing.append(hex(b))
        w = 556  # fallback Helvetica-ish
    widths[b] = round(w * 1000 / upm)  # PDF font units = 1000/em

ascent = round(hhea.ascent * 1000 / upm)
descent = round(hhea.descent * 1000 / upm)  # negativo
cap = round((os2.sCapHeight or 700) * 1000 / upm)
bbox_out = [round(v * 1000 / upm) for v in bbox]
italic = round(post.italicAngle or 0)

print(f'métricas: upm={upm} ascent={ascent} descent={descent} cap={cap} bbox={bbox_out} italic={italic}')
print(f'sem glifo (fallback 556): {missing if missing else "nenhum"}')

# ── 4) TS gerado ──
w = []
for b in range(32, 256):
    w.append(str(widths.get(b, 556)))
ts = f"""// GERADO por scripts/signature-font-v2100.py (v2.100.0) — NÃO editar à mão.
// Dancing Script (OFL) instância wght=500, subset latino — métricas em unidades PDF (1000/em).
// Usado por src/lib/certificate-pdf.ts para EMBUTIR a fonte (/FontFile2) e desenhar
// nomes de assinatura com aspecto manuscrito (pedido do dono).
export const SIGNATURE_FONT = {{
  name: 'DancingScript-Medium',
  file: '/fonts/signature.ttf',
  ascent: {ascent},
  descent: {descent},
  capHeight: {cap},
  italicAngle: {italic},
  bbox: [{bbox_out[0]}, {bbox_out[1]}, {bbox_out[2]}, {bbox_out[3]}],
  // larguras para bytes WinAnsi 32..255 (índice 0 = byte 32)
  widths: [{', '.join(w)}],
}} as const

/** Largura (pt) de um texto na fonte de assinatura ao tamanho `size`. */
export function signatureTextWidth(s: string, size: number): number {{
  let total = 0
  for (let i = 0; i < s.length; i++) {{
    const b = s.charCodeAt(i)
    if (b >= 32 && b <= 255) total += SIGNATURE_FONT.widths[b - 32]
    else total += 556
  }}
  return (total / 1000) * size
}}
"""
with open(OUT_TS, 'w') as fp:
    fp.write(ts)
print(f'✅ TS: {OUT_TS}')
print('LICENÇA: Dancing Script © The Dancing Script Project Authors — SIL Open Font License 1.1 (ofl.txt em ofl/dancingscript)')
