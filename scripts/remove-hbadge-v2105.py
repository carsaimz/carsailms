#!/usr/bin/env python3
# v2.105 — o dono pediu para TIRAR o badge «🇲🇿 Plataforma de formação online
# de Moçambique» do hero. O uso (public.tsx) foi removido; aqui removemos a
# chave morta 'h.badge' dos 8 dicionários (3 ficheiros, 1 linha por idioma).
import re, sys

FILES = [
    'src/lib/i18n/dicts-1.ts',
    'src/lib/i18n/dicts-2.ts',
    'src/lib/i18n/dicts-3.ts',
]
# linha inteira da chave (valores com ' ou "), respeita o escape \' (lição v2.102)
PAT = re.compile(r"^  'h\.badge': (?:'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"),\n", re.M)

total = 0
for f in FILES:
    src = open(f, encoding='utf-8').read()
    out, n = PAT.subn('', src)
    open(f, 'w', encoding='utf-8').write(out)
    total += n
    print(f'{f}: {n} removida(s)')
print(f'TOTAL: {total} (esperado 8)')
sys.exit(0 if total == 8 else 1)
