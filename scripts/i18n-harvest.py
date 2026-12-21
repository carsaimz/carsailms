#!/usr/bin/env python3
"""Harvest intended pt text for missing i18n keys from `t('key') || 'fallback'` patterns."""
import json, os, re

missing = json.load(open('/tmp/missing-keys.json'))
texts = {}
residual = []
for key in missing:
    found = None
    esc = re.escape(key)
    pat = re.compile(r"\bt\(\s*['\"]" + esc + r"['\"]\s*(?:,[^)]*)?\)\s*\|\|\s*'(([^'\\]|\\.)*)'")
    for dirpath, _, files in os.walk('src/ui'):
        for fn in files:
            if not fn.endswith(('.tsx', '.ts')):
                continue
            src = open(os.path.join(dirpath, fn), encoding='utf-8', errors='replace').read()
            m = pat.search(src)
            if m:
                found = m.group(1).replace("\\'", "'")
                break
        if found:
            break
    if found:
        texts[key] = found
    else:
        residual.append(key)

print('harvested:', len(texts), 'residual:', len(residual))
json.dump(texts, open('/tmp/harvested.json', 'w'), ensure_ascii=False, indent=0)
json.dump(residual, open('/tmp/residual.json', 'w'), ensure_ascii=False, indent=0)
print(json.dumps(residual))
