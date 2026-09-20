#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Valida o SQL gerado com o parser real do PostgreSQL (libpg_query via pglast)."""
import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import pglast

SQL = '/home/z/my-project/download/carsai-lms-migracao-cursos-aulas.sql'
raw = open(SQL, encoding='utf-8').read()

try:
    tree = pglast.parse_sql(raw)
    print(f"SINTAXE OK — {len(tree)} statements parseados:")
    kinds = {}
    for st in tree:
        k = st.stmt.__class__.__name__
        kinds[k] = kinds.get(k, 0) + 1
    for k, v in kinds.items():
        print(f"  {k}: {v}")
except Exception as e:
    print("ERRO DE SINTAXE:", e)
    sys.exit(1)

# Verificações semânticas leves sobre a árvore
from pglast import ast
inserts = [s.stmt for s in tree if isinstance(s.stmt, ast.InsertStmt)]
print(f"\nINSERTs: {len(inserts)}")
for ins in inserts:
    target = ins.relation.relname
    # conta tuplas de VALUES
    src = ins.selectStmt
    n = None
    if hasattr(src, 'selectStmt'):  # SELECT com parênteses
        src = src.selectStmt
    if hasattr(src, 'valuesLists') and src.valuesLists:
        n = len(src.valuesLists)
    print(f"  -> {target}: {n if n else 'via SELECT/VALUES expr'} tuplas")
