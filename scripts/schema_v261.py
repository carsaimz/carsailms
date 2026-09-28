#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.61 (Lote P): corrige erro 42710 "constraint ... already exists" —
transforma cada `alter table X add constraint Y check (...);` NÃO-idempotente
num bloco DO $$ ... $$ que verifica pg_constraint antes de aplicar.
Depois acrescenta a secção v2.61 (ad_stats_daily, ad_reports).
Idempotente: correr 2× não duplica (marca @@V261@@)."""
import re

PATH = 'supabase/schema.sql'
src = open(PATH, encoding='utf-8').read()

# ── 1. transformar add constraint ... check (...) em DO blocks ──────────
# regex: alter table <t> add constraint <name> check ( ... );  (multi-linha,
# parênteses balanceados — os checks não contêm ';')
pat = re.compile(
    r"alter\s+table\s+([a-z_][a-z0-9_]*)\s+add\s+constraint\s+([a-z_][a-z0-9_]*)\s+check\s*\(",
    re.IGNORECASE,
)

out = src
matches = list(pat.finditer(src))
count = 0
# processar por ordem inversa para preservar offsets
for m in reversed(matches):
    table, cname = m.group(1), m.group(2)
    # encontrar o fim do statement: fecha parênteses até ao ';'
    depth = 1
    i = m.end()  # depois do '('
    while i < len(src) and depth > 0:
        ch = src[i]
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        i += 1
    # i está logo a seguir ao ')' de fecho; procurar o ';'
    semi = src.find(';', i)
    if semi == -1:
        raise SystemExit(f"sem ';' após constraint {cname}")
    body = src[m.start():semi]  # sem o ';'
    # extrair a expressão do check (entre o 1.º '(' e o último ')' do body)
    first_p = body.find('(')
    last_p = body.rfind(')')
    check_expr = body[first_p + 1:last_p].strip()
    do_block = (
        f"do $c61$\n"
        f"begin\n"
        f"  if not exists (select 1 from pg_constraint c join pg_class t on c.conrelid = t.oid\n"
        f"                 where c.conname = '{cname}' and t.relname = '{table}') then\n"
        f"    alter table {table} add constraint {cname} check ({check_expr});\n"
        f"  end if;\n"
        f"end\n"
        f"$c61$;"
    )
    out = out[:m.start()] + do_block + out[semi + 1:]
    count += 1

print(f"transformados {count} statements add constraint em blocos DO idempotentes")

# ── 2. secção v2.61: estatísticas diárias + relatórios de anúncios ──────
if '@@V261@@' not in out:
    v261 = """
-- ============================================================
-- @@V261@@ v2.61 — Lote P: estatísticas diárias de anúncios +
-- relatórios de conteúdo (denúncia estilo AdSense).
-- RLS activo sem políticas: só o servidor (service role) lê/escreve.
-- ============================================================
create table if not exists ad_stats_daily (
  ad_id uuid not null references ads(id) on delete cascade,
  day date not null,
  impressions bigint not null default 0,
  clicks bigint not null default 0,
  primary key (ad_id, day)
);
create index if not exists idx_ad_stats_day on ad_stats_daily(day);
alter table ad_stats_daily enable row level security;

create table if not exists ad_reports (
  id uuid primary key default uuid_generate_v4(),
  ad_id uuid not null references ads(id) on delete cascade,
  reporter_id uuid references profiles(id) on delete set null,
  reason text not null check (reason in ('inappropriate','misleading','spam','other')),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists idx_ad_reports_ad on ad_reports(ad_id);
alter table ad_reports enable row level security;
"""
    out = out.rstrip() + "\n" + v261

open(PATH, 'w', encoding='utf-8').write(out)
print("secção v2.61 garantida (ad_stats_daily, ad_reports)")
