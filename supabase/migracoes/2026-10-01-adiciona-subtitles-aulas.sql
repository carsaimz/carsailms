-- ============================================================
-- Carsai Academy — Migração: coluna `subtitles` na tabela `lessons`
-- Data: 2026-10-01 | App: v2.75.0 | Schema version: 2.75
-- ============================================================
-- PROBLEMA: o código (formador → Nova aula) envia `subtitles` (array de
-- {lang,label,src}) mas a coluna nunca foi criada na base de dados →
-- PostgREST devolve PGRST204 "Could not find the 'subtitles' column of
-- 'lessons' in the schema cache" e a aula não é gravada.
--
-- APLICAÇÃO (escolhe UMA forma):
--   1. Painel admin do Carsai Academy → Base de dados → «Reparar schema»
--      (o botão reaplica o schema.sql completo, idempotente), OU
--   2. SQL Editor do Supabase → colar e correr ESTE ficheiro.
--
-- Idempotente: pode ser corrido várias vezes sem efeito secundário.
-- ============================================================

-- ── Coluna de legendas (jsonb: [{"lang":"pt","label":"Português","src":"https://…"}]) ──
alter table lessons add column if not exists subtitles jsonb;

-- ── Outras colunas recentes de lessons, por segurança (idempotentes) ──
alter table lessons add column if not exists is_preview boolean not null default false;
alter table lessons add column if not exists scheduled_at timestamptz;
alter table lessons add column if not exists live_url text;
alter table lessons add column if not exists module_name text;

-- ── Verificação (devolve a lista de colunas de lessons) ──
-- select column_name, data_type from information_schema.columns
--   where table_schema = 'public' and table_name = 'lessons' order by ordinal_position;
