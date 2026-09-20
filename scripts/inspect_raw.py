#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Inspeciona o formato bruto de uma tupla de lessons."""
import re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

DUMP = '/home/z/my-project/upload/Pasted Content_1789929642336.txt'
raw = open(DUMP, encoding='utf-8', errors='replace').read()

m = re.search(r"INSERT INTO `lessons`[^V]*VALUES\s*", raw)
start = m.end()
print("=== Primeiros 1200 chars após VALUES ===")
print(raw[start:start+1200])
print("\n=== Procura fim do 1º tuple ('),'\\n(') ===")
# mostra a região da 1ª vírgula de fecho de tupla
seg = raw[start:start+200000]
idx = seg.find("),\n(")
print(f"índice: {idx}")
print(seg[max(0,idx-300):idx+20])
