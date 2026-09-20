#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Testa parser no corpo completo do 1º INSERT de lessons."""
import re, sys, io
from collections import Counter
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
# scanner igual ao parse_dump.py
depth, in_str, end = 0, False, start
i = start
while i < len(raw):
    c = raw[i]
    if in_str:
        if c == '\\': i += 2; continue
        if c == "'":
            if i+1 < len(raw) and raw[i+1] == "'": i += 2; continue
            in_str = False
        i += 1; continue
    if c == "'": in_str = True; i += 1; continue
    if c == '(': depth += 1
    if c == ')': depth -= 1
    if c == ';' and depth == 0:
        end = i; break
    i += 1
body = raw[start:end]
print(f"body: {len(body)} chars")

items = parse_values(body)
lens = Counter(len(x.split(',')) for x in items)
print(f"tuplas: {len(items)}")
print("distribuição de nº de valores por tupla:", dict(lens))
for x in items[:3]:
    vs = x.split(',')
    print(f"  len={len(vs)}: {vs[:4]}")
