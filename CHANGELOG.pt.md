## [v2.26.0] — 2026-09-21

### Novas funcionalidades
- feat: **Premium reformulado — benefícios em vez de acesso total** — a assinatura Premium já não desbloqueia todos os cursos pagos. Cada assinatura aprovada cria agora um grant (`prem_grants`) com **quota de cursos (por omissão 4, configurável 3-5 em Configurações → Pagamentos)**, um **cupão gerado automaticamente** (`PREM-XXXX-XXXX`, desconto 100%, N usos — por omissão 4) válido durante a assinatura, além do **estado VIP** (cosméticos/emblema). O VIP comprado na loja mantém o acesso total (`profiles.vip_source` = `shop` vs `premium`); VIP antigo (sem fonte) é tratado como loja
- feat: **limpar logs** — o admin pode apagar o registo de actividade (Admin → Logs, com filtro opcional "anterior a uma data") e as conversas do chatbot (Admin → CarsaiBot), por uma acção dedicada no servidor que **não depende** do RPC `exec_sql`
- feat: **reparar schema sem SQL Editor** — o gestor de base de dados ganha um cartão "Reparar schema" que reaplica o `supabase/schema.sql` no servidor (`SUPABASE_DB_URL` do ambiente, connection string colada pelo admin, ou Management API), resolvendo o erro *"A função exec_sql ainda não existe"* com um clique; o editor SQL também ganhou **fallback directo para PostgreSQL** quando o RPC não existe
- feat: **cosméticos avançados** — tags e molduras de avatar suportam agora **formas** (pílula/arredondada/quadrada/hexágono/escudo/anel), **animações CSS** (brilho, pulsar, arco-íris, saltar, flutuar, brilhar — respeitando `prefers-reduced-motion`) e **GIFs animados** (`media_url`, carregados no formulário do admin ou embutidos em base64); 12 cosméticos novos semeados com GIFs gerados (arco-íris, ouro brilhante, neon pulsante, fogo, noite estrelada, ondas do oceano)
- feat: **ranking público** (`/ranking`) — top 50 alunos por pontos com pódio, tags/molduras/GIFs equipados, coroa VIP e chamas de streak
- feat: **página de verificação de certificados** (`/verify`) — consulta pública por número de série; os QR codes dos certificados passam a apontar para ela
- feat: **favoritos (wishlist)** — botão de coração na página do curso e secção "Favoritos" no painel do estudante

### Correcções
- fix: mensagem de erro do editor SQL actualizada (v2.20 → v2.26) e passa a oferecer um atalho directo para o cartão de reparação

### Técnico
- chore: schema v2.26 (idempotente) — `prem_grants`, `course_wishlist`, `profiles.vip_source`, `shop_items.shape/animation/media_url/text_color` + sementes de cosméticos; 452 instruções validadas com pglast
- chore: `/api/admin-db` — novas acções `clear_logs` e `apply_schema` (protegidas por MFA, registadas em activity_logs); `next.config.ts` passa a incluir `supabase/schema.sql` no bundle serverless (`outputFileTracingIncludes`)
- chore: `grantPremium` (servidor) cria quota + cupão + VIP com notificação; o guard de inscrições consome a quota no servidor
- chore: i18n — 62 chaves novas × 8 idiomas (1505 × 8, 0 em falta); versão 2.26.0 (package.json, config.xml, desktop, rodapé)
