# -*- coding: utf-8 -*-
"""Auditoria COMPLETA das chaves do hub /docs (v2.76.1).
Cruza DOCS_TABS + TOUR_STEPS + estáticas de docs.tsx com os 8 dicionários.
Reporta TODAS as em falta, por língua."""
import io, re, sys

SRC = 'src/components/views/docs.tsx'
DICTS = {
    'pt': ('src/lib/i18n/dicts-1.ts', 'PT', 0),
    'en': ('src/lib/i18n/dicts-1.ts', 'EN', 1),
    'es': ('src/lib/i18n/dicts-1.ts', 'ES', 2),
    'fr': ('src/lib/i18n/dicts-2.ts', 'FR', 0),
    'de': ('src/lib/i18n/dicts-2.ts', 'DE', 1),
    'ar': ('src/lib/i18n/dicts-2.ts', 'AR', 2),
    'sw': ('src/lib/i18n/dicts-3.ts', 'SW', 0),
    'zh': ('src/lib/i18n/dicts-3.ts', 'ZH', 1),
}

with io.open(SRC, 'r', encoding='utf-8') as f:
    docs = f.read()

tabs = [(m.group(1), int(m.group(2))) for m in re.finditer(r"\{ key: '(\w+)', n: (\d+)", docs)]
tour = re.search(r'const TOUR_STEPS = \[([^\]]+)\]', docs).group(1).replace(' ', '').split(',')

cands = ['docs.title', 'docs.sub', 'docs.searchPh', 'docs.searchEmpty', 'docs.tourStep',
         'docs.tourSkip', 'docs.tourNext', 'docs.tourFinish', 'docs.hubBack', 'docs.moreT', 'docs.moreB']
for key, n in tabs:
    cands += [f'docs.{key}.card', f'docs.{key}.cardd']
    cands += [f'docs.{key}.t{i}' for i in range(1, n + 1)]
    cands += [f'docs.{key}.b{i}' for i in range(1, n + 1)]
cands += [f'docs.tour{s}' for s in tour]

# chaves extra usadas pelo guia de curso (bloco DocsCourseGuide)
cands += ['docs.courses.empty', 'docs.courses.lessons', 'docs.courses.instructor',
          'docs.courses.durationL', 'docs.courses.cert', 'docs.courses.certL',
          'docs.courses.certYes', 'docs.courses.open']

def dict_keys(path, var):
    with io.open(path, 'r', encoding='utf-8') as f:
        txt = f.read()
    m = re.search(r'export const %s\b' % var, txt)
    if not m:
        raise SystemExit(f'{path}: {var} não encontrado')
    start = txt.index('{', m.end())
    depth, i = 0, start
    for i in range(start, len(txt)):
        if txt[i] == '{': depth += 1
        elif txt[i] == '}':
            depth -= 1
            if depth == 0: break
    body = txt[start:i]
    return set(re.findall(r"'([A-Za-z0-9_.]+)':", body)), txt

print(f'DOCS_TABS: {len(tabs)} secções → {[f"{k}:{n}" for k, n in tabs]}')
print(f'TOUR_STEPS: {tour} → {len(tour)} chaves tour')
print(f'Candidatos: {len(cands)}')

# cache de dicionários por ficheiro
loaded = {}
missing_all = {}
for lang, (path, var, _idx) in DICTS.items():
    if path not in loaded:
        loaded[path] = dict_keys(path, 'PT')[0] if False else None  # placeholder
    keys, _ = dict_keys(path, var)
    loaded[(path, var)] = keys
    miss = [c for c in cands if c not in keys]
    missing_all[lang] = miss

total = 0
for lang in DICTS:
    miss = missing_all[lang]
    total += len(miss)
    print(f'\n[{lang}] em falta: {len(miss)}')
    if miss:
        print('  ' + ', '.join(miss))

# chaves docs.* "mortas" no dict PT (presentes mas nunca candidatas — só informativo)
pt_keys = loaded[(DICTS['pt'][0], 'PT')]
dead = sorted(k for k in pt_keys if k.startswith('docs.') and k not in cands)
print(f'\n[info] chaves docs.* no dict PT fora dos candidatos: {len(dead)}')
if dead: print('  ' + ', '.join(dead))
print(f'\n=== TOTAL em falta (todas as línguas): {total} ===')
sys.exit(0)
