#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Carsai LMS — v2.96.0: insere a chave i18n nova (1 × 8 idiomas = 8 entradas):
  ad.tabFirebase — rótulo da ABA Firebase nas Definições (nome de marca, igual nos 8 idiomas)
Âncora: 'ad.fbTitle' (uma ocorrência por idioma, procura EM AVANÇO — lição v2.94).
Idempotência POR BLOCO (lição v2.91.1): só SKIPa se a 1.ª linha EXATA já existir.
Uso: python3 scripts/insert-i18n-v2960.py
Depois: node scripts/i18n-audit.mjs
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# (ficheiro, idioma) — o valor é o nome de marca «Firebase» em todos os idiomas
LANGS = [
    ('src/lib/i18n/dicts-1.ts', 'PT'),
    ('src/lib/i18n/dicts-1.ts', 'EN'),
    ('src/lib/i18n/dicts-1.ts', 'ES'),
    ('src/lib/i18n/dicts-2.ts', 'FR'),
    ('src/lib/i18n/dicts-2.ts', 'DE'),
    ('src/lib/i18n/dicts-2.ts', 'AR'),
    ('src/lib/i18n/dicts-3.ts', 'SW'),
    ('src/lib/i18n/dicts-3.ts', 'ZH'),
]

BLOCK = (
    "  // v2.96: Firebase ganhou ABA PRÓPRIA nas Definições (antes vivia no fundo da aba Discord)\n"
    "  'ad.tabFirebase': 'Firebase',\n"
)

FILES = {}
for path, lang in LANGS:
    FILES.setdefault(path, []).append(lang)

total = 0
for path, langs in FILES.items():
    full = os.path.join(ROOT, path)
    with open(full, 'r', encoding='utf-8') as f:
        s = f.read()
    anchor = "'ad.fbTitle'"
    if anchor not in s:
        print(f'ERRO: âncora {anchor} não encontrada em {path}')
        continue
    first_line = BLOCK.splitlines()[1].strip()  # [0] é comentário
    search_from = 0
    for lang in langs:
        idx = s.find(anchor, search_from)
        if idx == -1:
            print(f'ERRO {path} [{lang}]: âncora esgotada (ordem das línguas?)')
            break
        search_from = idx + len(anchor)
        # Idempotência POR BLOCO: o valor é IGUAL nos 8 idiomas («Firebase»), por isso
        # um check global de string apanhava a entrada do idioma anterior (bug v2.91.1
        # em variante nova). Teste LOCAL: a chave tem de estar JUSTO antes desta âncora.
        if first_line in s[max(0, idx - 250):idx]:
            print(f'SKIP {path} [{lang}]: {first_line}')
            continue
        s = s[:idx] + BLOCK + s[idx:]
        search_from += len(BLOCK)
        total += 1
        print(f'OK   {path} [{lang}]: ad.tabFirebase inserida antes de {anchor}')
    with open(full, 'w', encoding='utf-8') as f:
        f.write(s)

print(f'\n✅ {total} blocos inseridos (esperados 8 — o resto SKIPa em reexecuções)')
