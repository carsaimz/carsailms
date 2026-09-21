#!/usr/bin/env python3
# Carsai LMS v2.29 — actualiza as referências de versão dos botões de reparação
# do schema (db.repairBtn / db.repairDone / db.sqlMissingFn) de v2.26 → v2.29 nos 8 idiomas.
import glob

REPL = [
    ('Aplicar schema v2.26', 'Aplicar schema v2.29'),
    ('tudo actualizado para a v2.26', 'tudo actualizado para a v2.29'),
    ('everything is now on v2.26', 'everything is now on v2.29'),
    ('todo está ahora en la v2.26', 'todo está ahora en la v2.29'),
    ('tout est passé en v2.26', 'tout est passé en v2.29'),
    ('alles ist jetzt auf v2.26', 'alles ist jetzt auf v2.29'),
    ('إصلاح المخطط» أدناه أو أعد استيراد supabase/schema.sql (v2.26)', 'إصلاح المخطط» أدناه أو أعد استيراد supabase/schema.sql (v2.29)'),
    ('الآن كله على v2.26', 'الآن كله على v2.29'),
    ('kila kitu sasa ni v2.26', 'kila kitu sasa ni v2.29'),
    ('Tumia schema v2.26', 'Tumia schema v2.29'),
    ('现已全部更新至 v2.26', '现已全部更新至 v2.29'),
    ('应用 v2.26 架构', '应用 v2.29 架构'),
    ('supabase/schema.sql (v2.26)', 'supabase/schema.sql (v2.29)'),
]

total = 0
for path in sorted(glob.glob('src/lib/i18n/dicts-*.ts')):
    src = open(path).read()
    n = 0
    for old, new in REPL:
        if old in src:
            n += src.count(old)
            src = src.replace(old, new)
    if n:
        open(path, 'w').write(src)
    total += n
    print(f'{path}: {n} substituições')
print(f'Total: {total}')
