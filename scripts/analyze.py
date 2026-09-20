#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Análise detalhada para desenho do SQL de migração."""
import json, sys, io, re
from collections import Counter, defaultdict
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

data = json.load(open('/home/z/my-project/scripts/dump_parsed.json', encoding='utf-8'))
L = data['lessons']
cols = L['cols']
idx = {c: i for i, c in enumerate(cols)}
rows = L['rows']
good = [r for r in rows if len(r) == len(cols)]
print(f"linhas válidas: {len(good)}/{len(rows)}")

# tipos por curso
bycourse = defaultdict(list)
for r in good:
    bycourse[r[idx['course_id']]].append(r)
for cid, rs in sorted(bycourse.items()):
    types = Counter(r[idx['lesson_type']] for r in rs)
    free = sum(1 for r in rs if r[idx['is_free']])
    prev = sum(1 for r in rs if r[idx['is_preview']])
    durs = [r[idx['duration']] for r in rs if r[idx['duration']]]
    atts = sum(1 for r in rs if r[idx['attachment']])
    sizes = [len(r[idx['content']] or '') for r in rs]
    print(f"\ncurso {cid}: {len(rs)} aulas | tipos={dict(types)} | free={free} preview={prev} attachment={atts}")
    print(f"  duração total={sum(d for d in durs if d)}min | content sizes: min={min(sizes)} max={max(sizes)} total={sum(sizes)}")

# video_urls
print("\n== VIDEO URLS (amostra) ==")
urls = Counter()
for r in good:
    u = r[idx['video_url']]
    if u: urls[u] += 1
print(f"aulas com vídeo: {sum(urls.values())}, urls distintas: {len(urls)}")
for u, c in list(urls.items())[:15]:
    print(f"  {c}x {u[:90]}")
# padrões
pats = Counter()
for u in urls:
    if 'youtu.be/' in u: pats['youtu.be'] += 1
    elif 'youtube.com/watch' in u: pats['youtube.com/watch'] += 1
    elif 'youtube.com/embed' in u: pats['embed'] += 1
    else: pats['outro'] += 1
print("padrões:", dict(pats))
for u in urls:
    if not ('youtu.be' in u or 'youtube.com' in u):
        print("  NÃO-YT:", u[:120])

# assignments
print("\n== ASSIGNMENTS ==")
for r in good:
    if r[idx['lesson_type']] == 'assignment':
        c = r[idx['content']] or ''
        print(f"  [{r[idx['id']]}] curso={r[idx['course_id']]} {r[idx['title']]!r} content({len(c)}): {c[:120]!r}")

# is_free/is_preview juntos
print("\n== free/preview por aula (exemplos) ==")
for r in good:
    if r[idx['is_free']] or r[idx['is_preview']]:
        print(f"  curso={r[idx['course_id']]} id={r[idx['id']]} free={r[idx['is_free']]} preview={r[idx['is_preview']]} {r[idx['title']][:50]!r}")
        if sum(1 for x in good if (x[idx['is_free']] or x[idx['is_preview']])) > 20:
            break

# categorias
print("\n== CATEGORIES ==")
for r in data['categories']['rows']:
    print('  ', r)

# descrições das aulas: preenchidas?
desc_empty = sum(1 for r in good if not r[idx['description']])
print(f"\nDescrições vazias: {desc_empty}/{len(good)}")
# slugs únicos?
slugs = Counter(r[idx['slug']] for r in good)
dups = {s: c for s, c in slugs.items() if c > 1}
print(f"slugs duplicados: {len(dups)}", list(dups.items())[:10])
# created_at zeros?
zeros = sum(1 for r in good if r[idx['created_at']] and '0000-00-00' in str(r[idx['created_at']]))
print(f"datas 0000-00-00: {zeros}")
# passing_score/time_limit/max_attempts
print("passing_score:", Counter(r[idx['passing_score']] for r in good))
print("time_limit:", Counter(str(r[idx['time_limit']]) for r in good))
print("max_attempts:", Counter(r[idx['max_attempts']] for r in good))
