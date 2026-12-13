#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
unfuse_noncards.py — remove carsai-card-lift/glow que ficaram por engano em
elementos que NÃO são <Card> (CardContent, CardHeader, div, etc.).
A fusão pertence ao cartão, nunca aos seus filhos.
"""
import os
import re

ROOT = '/home/z/my-project'
TARGET_DIRS = ['src/components']
# tag de abertura que NÃO é <Card> puro: <CardContent, <CardHeader, <CardTitle,
# <CardFooter, <CardDescription, e qualquer outro elemento — greedy até ao '>'
# que fecha o tag (lazy devolvia só 2 caracteres e nunca via o className)
NONCARD = re.compile(r'<(?!Card(?![a-zA-Z]))[A-Za-z][^>]*')
CLS = re.compile(r'\s+carsai-card-(lift|glow)(?=(?:"|`))')

def clean_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    changed = 0
    out = []
    pos = 0
    for m in NONCARD.finditer(src):
        start, end = m.start(), m.end()
        if start < pos:
            continue
        text = src[start:end]
        if 'carsai-card-lift' in text or 'carsai-card-glow' in text:
            new = CLS.sub('', text, count=1)
            if new != text:
                out.append(src[pos:start])
                out.append(new)
                pos = end
                changed += 1
    out.append(src[pos:])
    if changed:
        with open(path, 'w', encoding='utf-8') as f:
            f.write(''.join(out))
    return changed

total = 0
for d in TARGET_DIRS:
    for dirpath, dirnames, filenames in os.walk(os.path.join(ROOT, d)):
        dirnames[:] = [x for x in dirnames if x != 'node_modules']
        for fn in sorted(filenames):
            if not fn.endswith('.tsx'):
                continue
            full = os.path.join(dirpath, fn)
            n = clean_file(full)
            if n:
                print(f'{os.path.relpath(full, ROOT)}: {n} removidos de não-Cards')
            total += n
print(f'TOTAL removidos de não-Cards: {total}')
