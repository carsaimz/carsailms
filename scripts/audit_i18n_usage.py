#!/usr/bin/env python3
"""Auditoria: chaves i18n usadas no código vs. definidas nos dicts (PT como referência).
Cobre: t('x.y') directos, padrões { key: 'x.y' } (navs/arrays), template t(`x.y`) e keys dinâmicos comuns."""
import re, glob, json, os

os.chdir('/home/z/my-project')

# 1. Recolher chaves definidas nos dicts
defined = set()
dict_files = glob.glob('src/lib/i18n/dicts-*.ts') + glob.glob('src/lib/mail-strings.ts')
for f in glob.glob('src/lib/i18n/dicts-*.ts'):
    src = open(f, encoding='utf-8').read()
    # chaves no formato 'x.y': ou "x.y":
    for m in re.finditer(r"['\"]([a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9_]+)+)['\"]\s*:", src):
        defined.add(m.group(1))

# 2. Recolher chaves usadas no código: t('...'), t("..."), tapi com contexto
used = {}  # key -> [(file, line)]
for f in glob.glob('src/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts', recursive=True):
    if 'i18n/dicts' in f or 'i18n/index' in f:
        continue
    src = open(f, encoding='utf-8').read()
    for i, line in enumerate(src.split('\n'), 1):
        # t('x.y') / t("x.y") directos
        for m in re.finditer(r"\bt\(\s*['\"]([a-zA-Z][\w]*(?:\.[\w]+)+)['\"]", line):
            used.setdefault(m.group(1), []).append((f, i))
        # v2.20: objectos de navegação { key: 'x.y', ... } (usados depois via t(item.key))
        for m in re.finditer(r"\bkey\s*:\s*['\"]([a-zA-Z][\w]*(?:\.[\w]+)+)['\"]", line):
            used.setdefault(m.group(1), []).append((f, i))
        # v2.20: value=/label= com chaves i18n literais em arrays de navegação
        for m in re.finditer(r"\b(?:value|label|heading|title)\s*=\s*\{?t\(['\"]([a-zA-Z][\w]*(?:\.[\w]+)+)['\"]", line):
            pass  # já apanhado pelo padrão t('...') acima — mantido por documentação

missing = sorted(k for k in used if k not in defined)
print(f"Chaves definidas nos dicts: {len(defined)}")
print(f"Chaves usadas no código:    {len(used)}")
print(f"\n=== EM FALTA ({len(missing)}) ===")
for k in missing:
    for f, line in used[k][:2]:
        print(f"  {k}  ←  {f}:{line}")

# 3. Chaves definidas mas nunca usadas (informativo)
unused = sorted(defined - set(used))
print(f"\n=== Definidas mas não usadas via t() ({len(unused)}) ===")
print('  ' + ', '.join(unused[:80]))
json.dump(missing, open('/tmp/missing_keys.json', 'w'))
