#!/usr/bin/env python3
"""Append missing pt keys (harvested fallbacks + 2 manual) into dict-pt.ts PT object."""
import json

texts = json.load(open('/tmp/harvested.json'))
texts['ic.category'] = 'Categoria'
texts['off.nav'] = 'Modo offline'

src = open('src/lib/i18n/dict-pt.ts', encoding='utf-8').read()
existing = set()
import re
existing = set(re.findall(r"'([a-z0-9_.]+)'\s*:", src))

block = ['\n  // ═══ chaves do front-end novo (Papel & Coral) — faltavam no dicionário ═══']
added = 0
for k in sorted(texts):
    if k in existing:
        continue
    v = texts[k].replace('\\', '\\\\').replace("'", "\\'")
    block.append(f"  '{k}': '{v}',")
    added += 1

# insert before final closing brace
idx = src.rstrip().rfind('}')
new = src[:idx] + '\n'.join(block) + '\n' + src[idx:]
open('src/lib/i18n/dict-pt.ts', 'w', encoding='utf-8').write(new)
print('added', added, 'keys')
