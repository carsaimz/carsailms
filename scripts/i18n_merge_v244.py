#!/usr/bin/env python3
# Carsai LMS — v2.44 (lote T): aplica as traduções geradas ao dicts-*.ts
# Entrada: scripts/i18n_missing_v244.json (idioma → {chave: valor PT})
#          scripts/i18n_translations_v244.jsonl ({pt, t:{en,es,fr,de,ar,sw,zh}})
# Estratégia: para cada idioma, para cada chave não traduzida cujo valor PT tem
# tradução, substitui o valor no objecto TS do idioma (regex por linha de chave).
# Uma substituição nunca atravessa a fronteira do objecto do idioma.
import json, re, sys

MISSING = json.load(open('scripts/i18n_missing_v244.json', encoding='utf-8'))
TRANS = {}
for line in open('scripts/i18n_translations_v244.jsonl', encoding='utf-8'):
    line = line.strip()
    if not line:
        continue
    try:
        row = json.loads(line)
    except Exception:
        continue
    if row.get('t'):
        TRANS[row['pt']] = row['t']

LANG_OBJ = {'en': 'EN', 'es': 'ES', 'fr': 'FR', 'de': 'DE', 'ar': 'AR', 'sw': 'SW', 'zh': 'ZH'}
FILES = {
    'en': 'src/lib/i18n/dicts-1.ts', 'es': 'src/lib/i18n/dicts-1.ts',
    'fr': 'src/lib/i18n/dicts-2.ts', 'de': 'src/lib/i18n/dicts-2.ts', 'ar': 'src/lib/i18n/dicts-2.ts',
    'sw': 'src/lib/i18n/dicts-3.ts', 'zh': 'src/lib/i18n/dicts-3.ts',
}

def ts_quote(s: str) -> str:
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

applied, skipped_no_trans, skipped_not_found = 0, 0, []
inserted = 0
for lang, keys in MISSING.items():
    path = FILES[lang]
    src = open(path, encoding='utf-8').read()
    obj_name = LANG_OBJ[lang]
    m = re.search(r'export const %s: Dict = \{' % obj_name, src)
    if not m:
        sys.exit(f'objecto {obj_name} não encontrado em {path}')
    start = m.end()
    m2 = re.search(r'\n\}', src[start:])
    end = start + (m2.start() if m2 else len(src) - start)
    body = src[start:end]
    replaced_keys = set()
    to_insert = []
    for key, ptval in keys.items():
        tr = TRANS.get(ptval)
        if not tr or not tr.get(lang):
            skipped_no_trans += 1
            continue
        newval = tr[lang]
        # procura "'<key>': '...'" — a chave pode partilhar a linha com outras;
        # literais existem em aspas SIMPLES e DUPLAS conforme o idioma/fase
        keyre = r"('" + re.escape(key) + r"'\s*:\s*)"
        mm = re.compile(keyre + r"'((?:[^'\\]|\\.)*)'").search(body) \
            or re.compile(keyre + r'"((?:[^"\\]|\\.)*)"').search(body)
        if not mm:
            to_insert.append((key, newval))
            continue
        old_lit = mm.group(2)
        if old_lit == newval:
            replaced_keys.add(key)
            continue
        body = body[:mm.start()] + mm.group(1) + ts_quote(newval) + body[mm.end():]
        replaced_keys.add(key)
        applied += 1
    # chaves que só existem via spread ...PT (herdam PT em runtime) → inserir
    # como override EXPLÍCITO, imediatamente ANTES do fecho do objecto (depois
    # do spread, para ganhar)
    if to_insert:
        lines = '  // v2.44 — lote T: traduções em falta (base ...PT não cobria estes textos)\n'
        lines += ''.join(f"  '{k}': {ts_quote(v)},\n" for k, v in to_insert)
        body = body.rstrip() + '\n' + lines
        inserted += len(to_insert)
        replaced_keys.update(k for k, _ in to_insert)
    src = src[:start] + body + src[end:]
    open(path, 'w', encoding='utf-8').write(src)
    print(f'{lang}: {len(replaced_keys)}/{len(keys)} (inseridas: {len(to_insert)})')

print(f'\naplicadas: {applied} | inseridas: {inserted}')
print(f'sem tradução disponível: {skipped_no_trans}')
