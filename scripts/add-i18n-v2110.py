#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.110 — adiciona chave i18n 'h.hlWords' ×8 idiomas (palavras que a máquina
de escrever do herói escreve/apaga — dono: «escrever, apagar, surgir, pular,
girar»). Idempotente: se a chave já existir, SKIP. Inserção: imediatamente
DEPOIS da linha 'h.title' de cada secção de idioma.
(dicts-1: pt,en,es · dicts-2: fr,de,ar · dicts-3: sw,zh)"""
import re, sys

BASE = '/home/z/my-project/src/lib/i18n'
WORDS = {
    'pt': 'online|em Moçambique|para todos',
    'en': 'online|from anywhere|for everyone',
    'es': 'en línea|desde cualquier lugar|para todos',
    'fr': 'en ligne|partout|pour tous',
    'de': 'online|überall|für alle',
    'ar': 'على الإنترنت|من أي مكان|للجميع',
    'sw': 'mtandaoni|kote|kwa wote',
    'zh': '在线|随时随地|人人可学',
}
FILES = {
    'dicts-1.ts': ['pt', 'en', 'es'],
    'dicts-2.ts': ['fr', 'de', 'ar'],
    'dicts-3.ts': ['sw', 'zh'],
}
def esc(s: str) -> str:
    return s.replace('\\', '\\\\').replace("'", "\\'")

total = 0
for fname, langs in FILES.items():
    path = f'{BASE}/{fname}'
    src = open(path, encoding='utf-8').read()
    if "'h.hlWords'" in src:
        print(f'SKIP {fname} (h.hlWords já existe)')
        continue
    it = iter(langs)
    def repl(m):
        lang = next(it)
        return m.group(0) + f"\n  'h.hlWords': '{esc(WORDS[lang])}',"
    new, n = re.subn(r"^  'h\.title': '.*',\s*$", repl, src, flags=re.M)
    if n != len(langs):
        print(f'ERRO {fname}: esperava {len(langs)} âncoras h.title, achei {n}'); sys.exit(1)
    open(path, 'w', encoding='utf-8').write(new)
    total += n
    print(f'OK {fname}: +h.hlWords ×{n}')
print(f'CONCLUÍDO — {total} secções actualizadas')
