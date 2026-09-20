#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Parseia o dump MySQL (phpMyAdmin) do antigo LMS e relata conteúdo."""
import re, json, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

DUMP = '/home/z/my-project/upload/Pasted Content_1789929642336.txt'
raw = open(DUMP, encoding='utf-8', errors='replace').read()

def unescape_mysql(s: str) -> str:
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c == '\\' and i + 1 < len(s):
            n = s[i+1]
            mapping = {'n':'\n','r':'\r','t':'\t','0':'\0','Z':'\x1a','b':'\b',
                       "'":"'",'"':'"','\\':'\\','%':'\\%','_':'\\_'}
            if n in mapping:
                out.append(mapping[n]); i += 2; continue
        out.append(c); i += 1
    return ''.join(out)

def parse_values(tuple_str: str):
    """Extrai tuplas VALUES do MySQL (entre parênteses de nível superior)."""
    items, buf, depth, in_str = [], [], 0, False
    i, n = 0, len(tuple_str)
    while i < n:
        c = tuple_str[i]
        if in_str:
            if c == '\\' and i+1 < n:
                buf.append(c); buf.append(tuple_str[i+1]); i += 2; continue
            if c == "'":
                # aspas escapadas '' também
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
        if c == ',' and depth == 0:
            buf = []; i += 1; continue
        buf.append(c); i += 1
    return items

def split_top(s: str):
    """Divide por vírgulas no nível superior (fora de strings/parênteses)."""
    parts, buf, depth, in_str = [], [], 0, False
    i, n = 0, len(s)
    while i < n:
        c = s[i]
        if in_str:
            if c == '\\' and i+1 < n:
                buf.append(c); buf.append(s[i+1]); i += 2; continue
            if c == "'":
                if i+1 < n and s[i+1] == "'":
                    buf.append("''"); i += 2; continue
                in_str = False
            buf.append(c); i += 1; continue
        if c == "'": in_str = True; buf.append(c); i += 1; continue
        if c == '(': depth += 1
        if c == ')': depth -= 1
        if c == ',' and depth == 0:
            parts.append(''.join(buf)); buf = []; i += 1; continue
        buf.append(c); i += 1
    if buf: parts.append(''.join(buf))
    return parts

def parse_sql_value(v: str):
    v = v.strip()
    if v == 'NULL': return None
    if v.startswith("'") and v.endswith("'"):
        return unescape_mysql(v[1:-1].replace("''", "'"))
    if re.fullmatch(r"-?\d+", v): return int(v)
    if re.fullmatch(r"-?\d+\.\d+", v): return float(v)
    return v

INSERT_RE = re.compile(r"INSERT INTO `([a-z_]+)` \(([^)]+)\) VALUES\s*", re.I)

tables = {}  # name -> {'cols': [...], 'rows': [...]}
for m in INSERT_RE.finditer(raw):
    tname, cols_s = m.group(1), m.group(2)
    cols = [c.strip().strip('`') for c in cols_s.split(',')]
    # achar o fim do statement (termina em ; no nível 0)
    start = m.end()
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
    t = tables.setdefault(tname, {'cols': cols, 'rows': []})
    for item in parse_values(body):
        vals = [parse_sql_value(x) for x in split_top(item)]
        t['rows'].append(vals)

# salvar parse para etapa seguinte (antes da análise, para não perder em erro)
import json
with open('/home/z/my-project/scripts/dump_parsed.json', 'w', encoding='utf-8') as f:
    json.dump({k: {'cols': v['cols'], 'rows': v['rows']} for k, v in tables.items()}, f, ensure_ascii=False)
print("JSON salvo.")

print("== RESUMO DO DUMP ==")
for name, t in tables.items():
    print(f"{name}: {len(t['rows'])} linhas, {len(t['cols'])} colunas")
    print(f"   cols: {t['cols']}")

# Análise das lessons
L = tables.get('lessons')
if L:
    idx = {c: i for i, c in enumerate(L['cols'])}
    print("\n== LESSONS ==")
    good = [r for r in L['rows'] if len(r) == len(L['cols'])]
    print(f"linhas OK: {len(good)}/{len(L['rows'])}")
    print("course_ids:", sorted({r[idx['course_id']] for r in good}))
    print("lesson_types:", {r[idx['lesson_type']] for r in good})
    print("status:", {r[idx['status']] for r in good})
    print("is_free:", {r[idx['is_free']] for r in good})
    print("is_preview:", {r[idx['is_preview']] for r in good})
    # títulos por curso
    from collections import defaultdict
    bycourse = defaultdict(list)
    for r in good:
        bycourse[r[idx['course_id']]].append(r[idx['title']])
    for cid, titles in sorted(bycourse.items()):
        print(f"\n-- course_id={cid} ({len(titles)} aulas)")
        for t in titles[:60]:
            print(f"   • {t[:80]}")

# amostra de conteúdo de 3 aulas
if L:
    print("\n== AMOSTRA DE CONTEÚDO ==")
    for r in L['rows'][:3]:
        c = r[idx['content']] or ''
        print(f"\n[id={r[idx['id']]}] tipo={r[idx['lesson_type']]} title={r[idx['title']]!r}")
        print(f"  video_url={r[idx['video_url']]!r} dur={r[idx['duration']]} pass={r[idx['passing_score']]} limit={r[idx['time_limit']]} att={r[idx['max_attempts']]}")
        print(f"  content({len(c)} chars): {c[:300]!r}")

# categorias / reviews / questions
for tname in ('categories','reviews','lesson_questions','question_answers','lesson_progress','lesson_quiz_progress','posts'):
    t = tables.get(tname)
    if t and tname != 'lessons':
        print(f"\n== {tname.upper()} (primeiras 5) ==")
        for r in t['rows'][:5]:
            print('  ', [str(x)[:60] for x in r])

# posts CREATE TABLE (para contexto)
m = re.search(r"CREATE TABLE `posts`.*?;", raw, re.S)
if m: print("\n== CREATE TABLE posts (MySQL) ==\n", m.group(0)[:800])

# salvar parse para etapa seguinte
with open('/home/z/my-project/scripts/dump_parsed.json', 'w', encoding='utf-8') as f:
    json.dump({k: {'cols': v['cols'], 'rows': v['rows']} for k, v in tables.items()}, f, ensure_ascii=False)
print("\nOK -> dump_parsed.json")
