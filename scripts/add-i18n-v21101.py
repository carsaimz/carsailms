#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.110.1 — adiciona chave i18n 'n.more' ×8 idiomas (rótulo do menu «Mais» do
header desktop, que agora agrupa as 9 opções secundárias — dono: «Diminua opções
no header público no modo desktop»). Idempotente: se a chave já existir, SKIP.
Inserção: imediatamente DEPOIS da linha 'n.home' de cada secção de idioma.
(dicts-1: pt,en,es · dicts-2: fr,de,ar · dicts-3: sw,zh)"""
import re, sys

BASE = '/home/z/my-project/src/lib/i18n'
WORDS = {
    'pt': 'Mais',
    'en': 'More',
    'es': 'Más',
    'fr': 'Plus',
    'de': 'Mehr',
    'ar': 'المزيد',
    'sw': 'Zaidi',
    'zh': '更多',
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
    if "'n.more'" in src:
        print(f'SKIP {fname} (n.more já existe)')
        continue
    it = iter(langs)
    def repl(m):
        lang = next(it)
        return m.group(0) + f"\n  'n.more': '{esc(WORDS[lang])}',"
    new, n = re.subn(r"^  'n\.home': '.*',\s*$", repl, src, flags=re.M)
    if n != len(langs):
        print(f'ERRO {fname}: esperava {len(langs)} âncoras n.home, achei {n}'); sys.exit(1)
    open(path, 'w', encoding='utf-8').write(new)
    total += n
    print(f'OK {fname}: +n.more ×{n}')
print(f'CONCLUÍDO — {total} secções actualizadas')
