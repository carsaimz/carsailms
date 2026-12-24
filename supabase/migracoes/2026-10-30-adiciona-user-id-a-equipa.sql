-- ============================================================
-- Carsai Academy — Migração: coluna `user_id` na tabela `team_members`
-- Data: 2026-10-30 | App: v2.150.0 | Schema version: 2.150
-- ============================================================
-- PROBLEMA: o lote BP (página Equipa como gestão de membros) associa uma
-- CONTA ao membro do projecto (team_members.user_id) — a coluna ainda não
-- existia, e o PostgREST devolveria PGRST204 "Could not find the 'user_id'
-- column of 'team_members' in the schema cache" (a escrita tolerante
-- gravaria sem a associação).
--
-- APLICAÇÃO (escolhe UMA forma):
--   1. Painel admin do Carsai Academy → Base de dados → «Reparar schema»
--      (o botão reaplica o schema.sql completo, idempotente), OU
--   2. SQL Editor do Supabase → colar e correr ESTE ficheiro.
--
-- Idempotente: pode ser corrido várias vezes sem efeito secundário.
-- ============================================================

-- ── Conta associada ao membro (uuid do perfil; null = sem conta) ──
alter table team_members add column if not exists user_id uuid;

-- ── Verificação (devolve a lista de colunas de team_members) ──
-- select column_name, data_type from information_schema.columns
--   where table_schema = 'public' and table_name = 'team_members' order by ordinal_position;
