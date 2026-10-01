#!/usr/bin/env python3
# Carsai LMS — auditoria de drift de colunas: ALLOWED (/api/data) vs supabase/schema.sql
# Detepta colunas que o código pode escrever mas que NÃO existem no schema (quebra insert/update).
import re, sys

ROOT = '/home/z/my-project'
route = open(f'{ROOT}/src/app/api/data/route.ts', encoding='utf-8').read()
schema = open(f'{ROOT}/supabase/schema.sql', encoding='utf-8').read()

# 1) ALLOWED map: `  table: ['col', 'col', ...],`
allowed = {}
for m in re.finditer(r"^\s{2}(\w+): \[([^\]]+)\]", route, re.M):
    tbl, cols = m.group(1), m.group(2)
    allowed[tbl] = [c.strip().strip("'\"") for c in cols.split(',') if c.strip()]

# 2) schema.sql: colunas por tabela (create table block) + alters incrementais
schema_cols = {}
for m in re.finditer(r"create table (?:if not exists )?(?:public\.)?(\w+)\s*\((.*?)\n\);", schema, re.S):
    tbl, body = m.group(1), m.group(2)
    cols = []
    for line in body.split('\n'):
        line = line.strip().rstrip(',')
        if not line or line.startswith('--'):
            # pode haver coluna após comentário na mesma linha
            line = re.sub(r'^--.*?(?=\w)', '', line).strip().rstrip(',')
        mm = re.match(r'^"?(\w+)"?\s', line)
        if mm and mm.group(1).lower() not in ('primary', 'unique', 'foreign', 'constraint', 'check', 'exclude'):
            cols.append(mm.group(1))
    schema_cols.setdefault(tbl, set()).update(cols)

for m in re.finditer(r"alter table (?:only )?(\w+)\s+add column (?:if not exists )?(\"?\w+\"?)", schema, re.I):
    schema_cols.setdefault(m.group(1), set()).add(m.group(2).strip('"'))

# 3) falsos positivos com justificação (payload nunca chega à tabela —
#    interceptado por caso especial na route):
#   user_points.points_delta → op update converte em RPC add_points (route.ts case 'user_points')
FALSE_POSITIVES = {('user_points', 'points_delta')}

# 4) comparar
missing = {}
for tbl, cols in sorted(allowed.items()):
    if tbl not in schema_cols:
        missing.setdefault(f'TABELA AUSENTE NO SCHEMA: {tbl}', []).extend(cols)
        continue
    have = {c.lower() for c in schema_cols[tbl]}
    for c in cols:
        if c.lower() not in have and (tbl, c) not in FALSE_POSITIVES:
            missing.setdefault(tbl, []).append(c)

print(f'Tabelas em ALLOWED: {len(allowed)} | no schema.sql: {len(schema_cols)}')
if not missing:
    print('OK — nenhuma coluna em falta')
else:
    print('\n=== DRIFT DETECTADO ===')
    for tbl, cols in missing.items():
        print(f'  {tbl}: {", ".join(cols)}')
    sys.exit(1)
