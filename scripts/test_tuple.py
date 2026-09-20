#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testa parser na primeira tupla de lessons (funções inline)."""
import re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def parse_values(tuple_str: str):
    items, buf, depth, in_str = [], [], 0, False
    i, n = 0, len(tuple_str)
    while i < n:
        c = tuple_str[i]
        if in_str:
            if c == '\\' and i+1 < n:
                buf.append(c); buf.append(tuple_str[i+1]); i += 2; continue
            if c == "'":
                if i+1 < n and tuple_str[i+1] == "'":
                    buf.append("''"); i += 2; continue
                in_str = False; buf.append(c); i += 1; continue
            buf.append(c); i += 1; continue
        if c == "'":
            in_str = True; buf.append(c); i += 1; continue
        if c == '(':
            depth += 1
            if depth == 1:
                buf = []; i += 1; continue
        if c == ')':
            depth -= 1
            if depth == 0:
                items.append(''.join(buf)); buf = []; i += 1; continue
        if c == ',' and depth == 1:
            items.append(''.join(buf)); buf = []; i += 1; continue
        buf.append(c); i += 1
    return items

DUMP = '/home/z/my-project/upload/Pasted Content_1789929642336.txt'
raw = open(DUMP, encoding='utf-8', errors='replace').read()
m = re.search(r"INSERT INTO `lessons`[^V]*VALUES\s*", raw)
start = m.end()
end = raw.find("),\n(", start)
tuple1 = raw[start:end+1]
print(f"tupla1: {len(tuple1)} chars, termina: {tuple1[-60:]!r}")

items = parse_values(tuple1)
print(f"\nparse_values -> {len(items)} itens (esperado 20)")
for i, it in enumerate(items):
    print(f"  [{i}] len={len(it)}: {it[:70]!r}")
