#!/usr/bin/env python3
"""Valida todos os valores inseridos em colunas jsonb no supabase/schema.sql.
Especificamente: cada tuple de insert into site_settings deve ter value JSON válido.
"""
import json
import re
import sys

SCHEMA = "/home/z/my-project/supabase/schema.sql"

def sql_unescape(s: str) -> str:
    """'don''t' -> don't"""
    return s.replace("''", "'")

def extract_string_literals(text: str):
    """Devolve lista de (literal_sql, start_offset) de strings SQL '...' no texto."""
    out = []
    i = 0
    while i < len(text):
        if text[i] == "'":
            j = i + 1
            buf = []
            while j < len(text):
                if text[j] == "'":
                    if j + 1 < len(text) and text[j + 1] == "'":
                        buf.append("'")
                        j += 2
                        continue
                    break
                buf.append(text[j])
                j += 1
            out.append(("".join(buf), i))
            i = j + 1
        else:
            i += 1
    return out

def main():
    src = open(SCHEMA, encoding="utf-8").read()
    lines = src.split("\n")

    # linha absoluta de cada offset
    def line_of(off):
        return src.count("\n", 0, off) + 1

    # encontra blocos insert into <tabela> ... ;
    errors = 0
    checked = 0
    for m in re.finditer(r"insert\s+into\s+(\w+)\s*\(([^)]*)\)\s*values(.*?);", src, re.S | re.I):
        table = m.group(1).lower()
        cols = [c.strip().strip('"').lower() for c in m.group(2).split(",")]
        body = m.group(3)
        if table != "site_settings":
            continue
        # jsonb column index
        json_cols = {"value"} & set(cols)
        if not json_cols:
            continue
        vidx = cols.index("value")
        kidx = cols.index("key") if "key" in cols else None
        # separa tuples: (...), (...)
        for tm in re.finditer(r"\(([^()]*(?:\([^()]*\)[^()]*)*)\)", body):
            tup = tm.group(1)
            lits = extract_string_literals(tup)
            if len(lits) < len(cols):
                continue  # valores não-literais (ex: excluded.value) — saltar
            key_lit = lits[kidx][0] if kidx is not None else "?"
            val_lit = lits[vidx][0]
            checked += 1
            try:
                json.loads(val_lit)
            except Exception as e:
                errors += 1
                ln = line_of(m.start() + tm.start(1))
                print(f"ERRO linha {ln}: key={key_lit!r} value={val_lit!r} — {e}")

    print(f"\nVerificados {checked} valores jsonb de site_settings — {errors} erros")
    sys.exit(1 if errors else 0)

if __name__ == "__main__":
    main()
