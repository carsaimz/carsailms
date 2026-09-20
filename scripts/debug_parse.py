#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Depura linhas mal parseadas."""
import json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

data = json.load(open('/home/z/my-project/scripts/dump_parsed.json', encoding='utf-8'))
L = data['lessons']
bad = [(i, len(r)) for i, r in enumerate(L['rows']) if len(r) != len(L['cols'])]
print(f"lessons: {len(L['rows'])} linhas, esperado {len(L['cols'])} cols")
print(f"linhas erradas: {len(bad)} -> primeiras 10: {bad[:10]}")

for i, ln in bad[:5]:
    r = L['rows'][i]
    print(f"\n--- linha {i} (len={ln}) ---")
    for j, v in enumerate(r[:22]):
        col = L['cols'][j] if j < len(L['cols']) else f'?{j}'
        print(f"  {col}: {str(v)[:100]!r}")

# categorias: quantas e ver todas
C = data['categories']
print(f"\ncategorias: {len(C['rows'])}")
