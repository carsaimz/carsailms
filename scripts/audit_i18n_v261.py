#!/usr/bin/env python3
"""Auditoria robusta multi-linha: todas as strings tipo chave i18n usadas em t(...) no código vs dicts."""
import re, glob, os, json
os.chdir('/home/z/my-project')

defined = set()
for f in glob.glob('src/lib/i18n/dicts-*.ts') + ['src/lib/mail-strings.ts']:
    src = open(f, encoding='utf-8').read()
    for m in re.finditer(r"['\"]([a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9_]+)+)['\"]\s*:", src):
        defined.add(m.group(1))

used = {}
files = glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True)
for f in files:
    if 'i18n/dicts' in f or 'i18n/index' in f:
        continue
    src = open(f, encoding='utf-8').read()
    # t( ... ) multilinha: apanhar até 300 chars após t( e extrair o 1.º literal
    for m in re.finditer(r"\bt\(\s*['\"`]([a-zA-Z][\w]*(?:\.[\w]+)+)['\"`]", src, re.S):
        line = src[:m.start()].count('\n') + 1
        used.setdefault(m.group(1), []).append((f, line))
    # constantes: key: 'x.y' / keyI18n: 'x.y' / label: 'x.y' (arrays de nav)
    for m in re.finditer(r"\b(?:key|keyI18n|label|labelKey|heading|title)\s*:\s*['\"]([a-zA-Z][\w]*(?:\.[\w]+)+)['\"]", src):
        line = src[:m.start()].count('\n') + 1
        used.setdefault(m.group(1), []).append((f, line))

missing = sorted(k for k in used if k not in defined)
print(f"Definidas: {len(defined)}  Usadas: {len(used)}")
print(f"=== EM FALTA ({len(missing)}) ===")
for k in missing:
    for f, line in used[k][:2]:
        print(f"  {k}  <-  {f}:{line}")
if not missing:
    print("  (nenhuma)")
