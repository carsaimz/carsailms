#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Verificação semântica profunda do SQL gerado via AST do PostgreSQL."""
import sys, io, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import pglast
from pglast import ast

SQL = '/home/z/my-project/download/carsai-lms-migracao-cursos-aulas.sql'
raw = open(SQL, encoding='utf-8').read()
tree = pglast.parse_sql(raw)

def sval(node):
    """Extrai valor escalar de um A_Const (String/Integer/Boolean)."""
    v = getattr(node, 'val', None)
    if v is None:
        return ('other', str(node)[:30])
    if hasattr(v, 'sval'): return ('str', v.sval)
    if hasattr(v, 'ival'): return ('int', v.ival)
    if hasattr(v, 'boolval'): return ('bool', v.boolval)
    return ('other', str(v)[:30])

# lessons INSERT
for st in tree:
    stmt = st.stmt
    if isinstance(stmt, ast.InsertStmt) and stmt.relation.relname == 'lessons':
        sl = stmt.selectStmt
        subsel = None
        for item in (sl.fromClause or []):
            if isinstance(item, ast.RangeSubselect):
                subsel = item; break
            if isinstance(item, ast.JoinExpr):
                for side in (item.larg, item.rarg):
                    if isinstance(side, ast.RangeSubselect):
                        subsel = side; break
        lists = subsel.subquery.valuesLists
        print(f"lessons: {len(lists)} tuplas no VALUES")
        bad = [i for i, vl in enumerate(lists) if len(vl) != 11]
        print(f"tuplas com nº errado de campos: {len(bad)}")
        assert not bad
        ltypes = {}
        for vl in lists:
            k, v = sval(vl[4])
            ltypes[v] = ltypes.get(v, 0) + 1
        print("lesson_type no VALUES:", ltypes)
        frees = {}
        for vl in lists:
            k, v = sval(vl[8])
            frees[v] = frees.get(v, 0) + 1
        print("is_free no VALUES:", frees)
        durations = {}
        for vl in lists:
            k, v = sval(vl[7])
            durations[k] = durations.get(k, 0) + 1
        print("duração (tipos) no VALUES:", durations)
        # created: todas strings tipo 'YYYY-MM-DD HH:MM:SS'?
        bad_dates = 0
        for vl in lists:
            k, v = sval(vl[10])
            if k != 'str' or not re.match(r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$', v):
                bad_dates += 1
        print("datas inválidas:", bad_dates)
        break

# courses: validar colunas-alvo
for st in tree:
    stmt = st.stmt
    if isinstance(stmt, ast.InsertStmt) and stmt.relation.relname == 'courses':
        cols = [t.name for t in stmt.cols]
        print("\ncourses cols:", cols)
        break

print("\n== checagens textuais ==")
print("'$mig$' balanceado:", raw.count('$mig$') % 2 == 0, f"({raw.count('$mig$')} ocorrências)")
print("INSERT INTO count:", len(re.findall(r'insert into', raw, re.I)))
print("not exists em lessons:", 'where not exists (select 1 from public.lessons' in raw)
urls = re.findall(r'https://www\.youtube\.com/watch\?v=[\w-]+', raw)
print("URLs YouTube normalizadas:", len(urls), "| únicas:", len(set(urls)))
print("resíduos de URLs antigas (youtu.be/?si=):", len(re.findall(r'youtu\.be|\?si=', raw)))
print("datas 0000:", raw.count('0000-00-00'))

m = re.search(r"\('introducao-ao-desenvolvimento-web', 1, ", raw)
print("\n1ª aula (texto):")
if m: print(raw[m.start():m.start()+200].replace('\n', ' ¶ ')[:200])
m2 = re.search(r"\('lingua-inglesa-fundamentos', 7, 'Alfabeto em Inglês'", raw)
print("\n1ª aula (vídeo):")
if m2: print(raw[m2.start():m2.start()+280].replace('\n', ' ¶ ')[:280])
m3 = re.search(r"\('ingles-basico', 16, 'Tarefas - Alfabeto e Pronúncia'", raw)
print("\n1ª tarefa (assignment):")
if m3: print(raw[m3.start():m3.start()+200].replace('\n', ' ¶ ')[:200])
