#!/usr/bin/env python3
"""Find i18n keys used in src/ui but missing from dict-pt.ts."""
import re, os, json

used = set()
for dirpath, _, files in os.walk('src/ui'):
    for fn in files:
        if not fn.endswith(('.tsx', '.ts')):
            continue
        src = open(os.path.join(dirpath, fn), encoding='utf-8', errors='replace').read()
        # t('key') / t("key") — also template keys t(`${s}.h${i}`) are skipped (dynamic)
        for m in re.finditer(r"\bt\(\s*['\"]([a-zA-Z][a-zA-Z0-9_.]+)['\"]", src):
            used.add(m.group(1))

dict_src = open('src/lib/i18n/dict-pt.ts', encoding='utf-8').read()
have = set(re.findall(r"'([a-z0-9_.]+)'\s*:", dict_src))

missing = sorted(k for k in used if k not in have)
print("USED:", len(used), "HAVE:", len(have), "MISSING:", len(missing))
print(json.dumps(missing, indent=0))
with open('/tmp/missing-keys.json', 'w') as f:
    json.dump(missing, f)
