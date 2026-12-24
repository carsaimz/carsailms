# 💾 Backup e Restauro — Carsai Academy

> Runbook de operação para backups de dados da plataforma (v2.24+).

## 1. Exportar backup (JSON)

**Painel:** `Admin → Base de dados → Backup completo → Exportar backup (JSON)`

- Descarrega um ficheiro `carsai-backup-AAAA-MM-DD-HHMM.json` com **todas as tabelas geríveis** da whitelist do gestor de base de dados.
- Limite: **1000 registos por tabela** (o JSON indica `truncated: true` quando uma tabela foi cortada; `count` mostra o total real).
- Cada exportação fica registada em `activity_logs` (acção `db.backup`).
- Recomendação: exportar **semanalmente** (ou antes de qualquer operação de risco no Editor SQL) e guardar o ficheiro em local seguro (Google Drive, disco externo, etc.).

> Nota: o backup inclui dados sensíveis (perfis, e-mails, comprovativos em base64). Guarde o ficheiro encriptado ou em local confidencial.

## 2. O que está incluído

Perfis, cursos, aulas, quizzes, inscrições, progresso, pagamentos, cupons, facturas, certificados, avaliações, blog, mensagens, notificações, gamificação (pontos/medalhas/streak), configurações do site, entre outras — a mesma whitelist visível em `Admin → Base de dados`.

**Não incluído** (gerido fora da base de dados):

- Utilizadores de autenticação (`auth.users` do Supabase) — os *perfis* vêm no backup, mas as credenciais de login não.
- Configurações do Supabase (API keys, providers OAuth, SMTP).
- Ficheiros do Storage (se existirem).

## 3. Restauro

### Cenário A — perda parcial (tabela(s) específica(s))

1. Abrir o JSON do backup e localizar a tabela em causa (chave `tables.<nome>.rows`).
2. Gerar `INSERT`s a partir das linhas (qualquer conversor JSON→SQL) e colar no **Editor SQL** (`Admin → Base de dados → Editor SQL`) ou no SQL Editor do Supabase.
3. Respeitar as chaves primárias (o backup traz os IDs originais — os `INSERT`s não devem omitir `id`).

### Cenário B — perda total (projeto Supabase novo)

1. Criar o projeto Supabase e correr `supabase/schema.sql` completo (cria tabelas + RLS + funções).
2. Repor utilizadores: no Supabase, `Authentication → Users → Add user` (criar admin primeiro; os restantes podem ser recriados pelo `Admin → Matrícula em lote` ou pedindo re-registo).
3. Importar as linhas de cada tabela (Cenário A, tabela a tabela, começando por `profiles`, `categories`, `courses`, `lessons`).
4. Verificar no painel: contagens em `Admin → Base de dados`, catálogo público e login.

### Cenário C — projecto activo (recomendado, preventivo)

Activar os backups geridos do Supabase (**Settings → Add-ons → Point-in-Time / Daily backups**) — plano Pro. Este runbook manual é a alternativa no plano gratuito.

## 4. Checklist pós-restauro

- [ ] Login do admin funciona e vê `Admin → Base de dados` com contagens correctas
- [ ] Catálogo público (`/courses`) mostra os cursos
- [ ] Uma inscrição de teste aparece em `enrollments`
- [ ] SMTP re-configurado em `Admin → Configurações → Email` (a palavra-passe SMTP não vem no backup — volta a colar)
- [ ] Chaves de pagamento re-coladas (Stripe/PayPal/M-Pesa/e-Mola) — também não vêm no backup
