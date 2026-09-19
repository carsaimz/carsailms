# -*- coding: utf-8 -*-
# v2.20b — chave db.sqlOk em falta (apanhada pela auditoria reforçada)
import io, re

VAL = {
    'PT': 'OK', 'EN': 'OK', 'ES': 'OK', 'FR': 'OK', 'DE': 'OK',
    'AR': 'تم', 'SW': 'Sawa', 'ZH': '成功',
}

TARGETS = [
    ('src/lib/i18n/dicts-1.ts', ['PT', 'EN', 'ES']),
    ('src/lib/i18n/dicts-2.ts', ['FR', 'DE', 'AR']),
    ('src/lib/i18n/dicts-3.ts', ['SW', 'ZH']),
]

ok = True
for path, langs in TARGETS:
    with io.open(path, 'r', encoding='utf-8') as f:
        src = f.read()
    for lang in langs:
        m = re.search(r'export const %s: Dict = \{' % lang, src)
        if not m:
            print(f'ERRO: secção {lang} não encontrada em {path}'); ok = False; continue
        sec_start = m.end()
        a = src.find("'db.sqlStmt':", sec_start)
        nxt = src.find('export const', sec_start + 5)
        sec_end = nxt if nxt > 0 else len(src)
        if a < 0 or a > sec_end:
            print(f'ERRO: âncora db.sqlStmt não encontrada na secção {lang} de {path}'); ok = False; continue
        j = src.find('\n', a)
        src = src[:j] + f"\n  'db.sqlOk': '{VAL[lang]}'," + src[j:]
    with io.open(path, 'w', encoding='utf-8') as f:
        f.write(src)
    print(f'{path}: db.sqlOk inserido para {", ".join(langs)}')

print('Concluído.' if ok else 'COM ERROS')
