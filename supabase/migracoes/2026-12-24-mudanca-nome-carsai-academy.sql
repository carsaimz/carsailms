-- ============================================================
-- Carsai Academy — Migração: mudança de nome da plataforma
-- Data: 2026-12-24 | App: v3.0.0
-- ============================================================
-- PROBLEMA: a plataforma passou de «Carsai LMS» para «Carsai Academy»
-- (o logótipo também mudou — LMS → ACADEMY). O frontend já foi
-- renomeado por inteiro; esta migração alinha o valor guardado na
-- base de dados, senão o site continua a mostrar o nome antigo
-- (a UI prefere settings.site_name ao fallback do código).
--
-- Idempotente e seguro: só altera se o valor guardado AINDA for o
-- nome antigo (exacto). Se o dono já mudou o nome nas Configurações,
-- esta migração não faz nada.
--
-- APLICAÇÃO (escolhe UMA forma):
--   1. Workflow «supabase-deploy» (manual, com confirmação SIM), OU
--   2. SQL Editor do Supabase → colar e correr ESTE ficheiro, OU
--   3. Painel admin → Configurações → Nome do site (mudança manual).
-- ============================================================

-- ── Nome do site: só se ainda estiver o valor antigo ──
update site_settings
   set value = '"Carsai Academy"'::jsonb
 where key = 'site_name'
   and value::text in ('"Carsai LMS"', '"CarsaiLMS"', '"Carsai Lms"');

-- ── Verificação (deve devolver o nome novo) ──
-- select key, value from site_settings where key = 'site_name';
