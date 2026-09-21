# 📝 Changelog — Carsai LMS (Português)

🇵🇹 Português · [🌐 English](CHANGELOG.md)

Todas as alterações notáveis deste projecto são documentadas aqui.
> **Nota (v2.25):** o changelog passou a estar separado por idioma — este ficheiro tem a versão completa em português (e o histórico bilíngue até à v2.24); a versão em inglês está no [CHANGELOG.md](CHANGELOG.md).

Formato baseado em / Format based on [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [v2.25.0] — 2026-09-21

### Novas funcionalidades
- feat: **checkout de matrícula** — ao carregar "Inscrever-se" num curso pago o estudante vai para uma página de checkout (`student/checkout`) com resumo do pedido (preço, bolsa, cupom, total) e escolha do método: **automático** vai directo ao provedor (Stripe/PayPal/M-Pesa/e-Mola) e volta como aprovado ou cancelado; **manual** (transferência) fica **pendente** até enviar o comprovativo, que o admin aprova / enrollment checkout flow with automatic or manual payment
- feat: **perfil público do formador** — clicar no nome do formador nas informações do curso (ou no cartão de curso) abre a página pública com bio, avatar, estatísticas (cursos, estudantes, aulas, avaliação média) e os cursos publicados / public instructor profile pages
- feat: **progressão sequencial de aulas** — o estudante não pode saltar aulas sem concluir as anteriores: lista com cadeados, botão "Seguinte" bloqueado, deep-links caem na primeira aula aberta e **validação no servidor** (`/api/data`) recusa marcar aulas fora de ordem / sequential lesson progression, server-enforced
- feat: **vídeo concluído automaticamente** — aulas de vídeo (YouTube via infoDelivery postMessage e vídeos directos via timeupdate) marcam-se como concluídas ao assistir 100% / video lessons auto-complete at 100%
- feat: **wizard usa credenciais do ambiente** — preenche URL/anon do `.env.local`/Vercel automaticamente, mostra chips do que já existe (service key, DB URL, Management API) e o botão **"Aplicar schema"** executa `supabase/schema.sql` no servidor (via `SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) — sem SQL Editor / wizard reuses env credentials and applies schema server-side
- feat: **sidebar pública com ícones** — todas as opções do menu offcanvas têm ícone, com novas entradas (blog, virar formador, termos, privacidade) e versão no fundo / public sidebar icons + more options
- feat: **app Windows** — wrapper Electron com instalador NSIS e versão portátil gerados no novo workflow `windows-build` (sem PC) / Windows desktop app via Electron
- feat: **migração Capacitor → Cordova** — `config.xml` na raiz com plugins nativos (splashscreen, network, device, inappbrowser, statusbar), ícones gerados por `scripts/gen_cordova_res.py`, workflow `android-build` reescrito para Cordova; scripts `npm run cordova:*` / switched from Capacitor to Cordova

### Correcções
- fix: **overflow horizontal em cards/tabelas** — URLs/links/IDs longos quebram (overflow-wrap anywhere) em vez de arrastar a página; tabelas de relatórios e logs com scroll horizontal; imagens/iframes de conteúdo rico limitados ao card / long text no longer breaks responsiveness
- fix: nota legal no rodapé — "Carsai Mozambique, Carsai LMS e CarsaiDev são projectos independentes — não são empresas registadas" (chave `f.projectNote` nos 8 idiomas) / official project note in footer

### Técnico
- chore: `GET /api/installer` devolve o estado do ambiente; nova acção `apply_schema` (protegida por admin quando o site já está instalado); `bump-version.mjs` actualiza package.json + config.xml + desktop + rodapé
- chore: documentação separada por idioma — README/CHANGELOG/ROADMAP/CONTRIBUTING/CONDUCT/INSTALAÇÃO/BACKUP agora existem em `*.md` (EN) e `*.pt.md` (PT); README reconstruído com badges, estado dos workflows e tabela de funcionalidades
- chore: versão 2.25.0 (package.json, config.xml android-versionCode 22500, desktop, rodapé, wizard); i18n: 29 chaves novas × 8 idiomas — 1430 × 8, 0 em falta

## [v2.24.0] — 2026-09-21

### Novas funcionalidades / Features
- feat: **MFA/TOTP para administradores** — nova aba **Segurança** nas Configurações com activação de 2FA via aplicação autenticadora (QR + chave manual + código de 6 dígitos, verificação challenge/verify no GoTrue do Supabase); o **login passa a exigir o código** quando o utilizador tem 2FA activo (2.º passo dedicado na página de autenticação com cookie de pré-sessão curto e assinado); operações administrativas sensíveis (editor SQL, criar/editar/apagar registos, backup) ficam bloqueadas sem a verificação (AAL2) / admin TOTP MFA with enrollment UI, login second step and AAL2 enforcement on sensitive admin operations
- feat: **rate limiting distribuído** — nova RPC atómica `rate_limit_hit` (Postgres, `SELECT … FOR UPDATE`) com contadores partilhados entre todas as instâncias serverless; aplicada nas rotas sensíveis (**auth/login, recuperação de palavra-passe, checkout, chat, loja, editor SQL**) com *fallback* automático em memória quando o RPC não existe / distributed rate limiting via shared Postgres counters with in-memory fallback
- feat: **backup completo no gestor de base de dados** — cartão "Backup completo" exporta **todas as tabelas da whitelist em JSON** (até 1000 registos/tabela, com `count` e `truncated`), descarrega como `carsai-backup-AAAA-MM-DD-HHMM.json` e fica registado em `activity_logs`; novo runbook `docs/BACKUP-RESTAURO.md` com cenários de restauro parcial/total e checklist / full JSON backup export + restore runbook
- feat: **medalha por avaliar formadores** — nova medalha automática "Crítico Construtivo" (`first_review`) atribuída pelo `check_badges` na primeira avaliação de um curso/formador (os pontos por avaliação já existiam desde a v2.8) / automatic badge for first instructor review
- feat: **sugestões proactivas com prazos** — o cartão "Sugestões para hoje" do painel do estudante mostra agora **trabalhos com entrega nos próximos 7 dias** e **aulas ao vivo agendadas** (nova vista server-side `student_deadlines`, ordenada por data, com atalho directo para o curso) / proactive deadline suggestions (assignments + live lessons)

### Técnico / Technical
- chore: schema v2.24 idempotente — tabela `rate_limits` + RPC `rate_limit_hit` (service-role only), seed da medalha `first_review`, `check_badges` actualizado — **re-importar `supabase/schema.sql`**
- chore: `/api/auth` ganha `mfa_status/mfa_enroll/mfa_verify/mfa_login_verify/mfa_cancel/mfa_disable` via GoTrue REST (factores verificados consultados com service role + cache 5 min); cookie `carsai_mfa` de pré-sessão (10 min, assinado)
- chore: `/api/admin-db` ganha acção `backup` e bloqueia acções sensíveis sem AAL2 quando o admin tem 2FA activo (erro `MFA_REQUIRED`, traduzido na UI)
- chore: smoke tests de produção — novo workflow `smoke` (GitHub Actions) após cada deploy e diariamente (`scripts/smoke.mjs`): versão no rodapé (com retries), páginas públicas, API de sessão e de definições
- chore: bump 2.24.0; i18n: 26 chaves novas × 8 idiomas (`mfa.*` ×15, `au.*` ×5, `db.*` ×4, `st.sugDue`/`st.sugLive`) — 1401 chaves × 8, **0 em falta**; auditoria de uso limpa

## [v2.23.0] — 2026-09-21

### Novas funcionalidades / Features
- feat: **assinatura Premium (mensalidade)** — nova página pública `/premium` com planos mensal/anual, benefícios e estado da assinatura; compra por **checkout automático** (Stripe/PayPal/M-Pesa/e-Mola) ou **transferência manual** (método + comprovativo, aprovada pelo admin); o preço é definido **no servidor** (Configurações → Pagamentos → Premium); a aprovação (manual ou automática) **estende o `vip_until`** com idempotência e notifica o utilizador; enquanto a assinatura estiver activa, a inscrição em cursos pagos é **grátis e directa** — badge "Incluído no Premium" na página do curso e botão de inscrição na página de pagamentos / premium subscription with auto + manual checkout, server-priced, extending VIP and unlocking free enrolment in paid courses
- feat: **bolsas por mérito** — nova tabela `merit_rules` com regras (desconto % ou inscrição grátis) por critérios de **pontos, ofensiva de estudo (dias) e cursos concluídos**, âmbito todos-ou-curso, janela de datas e estado; avaliação **server-side** (`bestMeritFor`) escolhe a melhor regra elegível; o desconto aplica-se **automaticamente** no envio do pagamento (sem empilhar com cupons) e a inscrição grátis é permitida directamente no servidor; badge "Bolsa de mérito" na página do curso e cartão explicativo nos pagamentos; gestão em `/admin/merit` (CRUD + testador de elegibilidade com métricas reais do utilizador) / merit-based scholarships enforced server-side
- feat: **guard de cursos pagos** — a inscrição directa por API num curso pago exige **pagamento aprovado, assinatura Premium activa ou bolsa de inscrição grátis** (fecha um buraco antigo; staff/admin não é afectado; matrícula em lote e aprovações automáticas mantêm-se) / paid-course enrolment guard closes an access hole
- feat: **IVA nas facturas** (iteração da v2.22) — Configurações → Pagamentos → Facturação ganha **nome e taxa do imposto**; a função `issue_invoice` faz *snapshot* fiscal e calcula o breakdown **com imposto incluído** (subtotal líquido + imposto + total) em `invoice_meta`; a página da factura mostra as novas linhas quando a taxa > 0 / tax-inclusive invoice breakdown

### Técnico / Technical
- chore: schema v2.23 idempotente — `payments.prem_plan` (+ índice parcial), tabela `merit_rules` com RLS de leitura, `issue_invoice` recriada com IVA e títulos Premium — **re-importar `supabase/schema.sql`**
- chore: nova API `/api/merit` (elegibilidade + pré-visualização para admins) e helpers `meritStatsFor`/`bestMeritFor` em server-db; `/api/payments/checkout` aceita `kind: 'premium'` com preço do servidor; `extendVipForPremium`/`ensureVipForPayment` em payments-approve
- chore: `/api/data` — ALLOWED com `merit_rules` e `payments.prem_plan`; inserção de pagamentos com preço Premium no servidor e desconto de bolsa automático; aprovação manual chama `ensureVipForPayment`; política de `merit_rules` (leitura pública, escrita admin)
- chore: navegação — "Premium" no menu público, ⌘K e sitemap; "Bolsas de mérito" na nav do admin; badge Premium na gestão de pagamentos
- chore: bump 2.23.0; i18n: 73 chaves novas × 8 idiomas (`prem.*` ×25, `merit.*` ×25, `set.*` ×8, `co.*` ×3, `st.*` ×5, `inv.*` ×4, `n.*` ×2, `c.remove`) — 1375 chaves × 8, **0 em falta**; auditoria de uso limpa

## [v2.22.0] — 2026-09-21

### Novas funcionalidades / Features
- feat: **matrícula em lote (contas institucionais)** — nova página `admin/bulk-enroll` (e para o formador em `instructor/bulk-enroll` nos próprios cursos): cola uma lista de e-mails (vírgulas/espaços/linhas, até 200 por lote) e a plataforma inscreve quem já tem conta e **cria conta de estudante** para quem não tem, com **palavra-passe temporária visível ao operador** e **link de configuração de acesso** (action link do Supabase, copiável para WhatsApp etc.); relatório por e-mail (inscrito/conta criada/já inscrito/falha) + e-mail de convite brandido quando SMTP activo; registado em `activity_logs` como `enroll.bulk` / bulk enrollment with auto account creation, setup links, branded invites and per-email report
- feat: **pré-requisitos rígidos nas trilhas** — novo interruptor **"Modo sequencial"** no admin de trilhas: com ele activo, cada curso da trilha só abre depois de concluir o anterior; bloqueio visível no detalhe público da trilha (cadeado + dica), nos cartões "As minhas trilhas" e **reforçado no servidor** — a inscrição num curso posterior de trilha sequencial (em que o aluno está inscrito) é recusada com mensagem clara enquanto não concluir os anteriores / rigid sequential prerequisites in learning paths, enforced server-side
- feat: **facturas com número fiscal** — cada pagamento aprovado (manual ou automático) emite factura idempotente **INV-2026-000123** (função SQL `issue_invoice` com contagem por ano e retry), com *snapshot* fiscal (comprador, item, método, dados da organização); doações aprovadas também emitem factura; página `/invoice?id=…` para o dono da conta e admin com botão **Imprimir/PDF**; botões "Factura" no histórico do estudante, na gestão de pagamentos e nas doações; nova secção **Facturação** em Configurações → Pagamentos (nome da organização, NIF/NUIT, endereço fiscal, nota de rodapé) / fiscal invoices with sequential numbers, print-ready page and org billing settings

### Técnico / Technical
- chore: schema v2.22 idempotente — `learning_paths.sequential`, colunas `kind/donation_id/seq/invoice_meta` + índices e índice único de número na tabela `invoices`, função `issue_invoice(payment, donation)` SECURITY DEFINER (REVOKE público, GRANT service_role) — **re-importar `supabase/schema.sql`**
- chore: nova API `/api/enroll-bulk` (staff; formador só nos próprios cursos; rate-limit 10/min; cria contas via Admin API com e-mail confirmado + perfil auto-reparado; SMTP opcional)
- chore: `/api/data` — `learning_paths.sequential` no ALLOWED, facturas com novas colunas, guard de pré-requisitos na inserção de inscrições, emissão de factura na aprovação manual de pagamentos/doações
- chore: `/api/views` — `paths_student` devolve `sequential` e `locked` por curso; nova vista `invoice_full` (dono/admin) com snapshot e fallback das configurações; **cache TTL 60s** para `courses_public`/`paths_public` de convidados
- chore: bump 2.22.0; i18n: 45 chaves novas × 8 idiomas (`be.*` ×19, `lp.*` ×5, `inv.*` ×12, `set.*` ×6, `c.copy/copied`, `s.scheduled`) — 1302 chaves × 8, **0 em falta**; auditoria de uso limpa

## [v2.21.0] — 2026-09-20

### Novas funcionalidades / Features
- feat: **trabalhos práticos (assignments) ponta-a-ponta** — o formador cria o trabalho directamente na aula (tipo **"Trabalho"** no editor: instruções + prazo opcional); o estudante entrega **texto + ficheiro** (PDF/imagem) na sala de aula, pode **reentregar** enquanto não estiver corrigido e vê a **nota e o comentário** do formador; nova página **"Trabalhos"** do estudante (`student/assignments`) com tudo o que tem pendente/entregue/corrigido nos cursos inscritos; o formador corrige na lista de aulas (botão **"Entregas (n)"** com contador de por-corrigir): vê o texto, abre o anexo, atribui nota 0-100 e feedback — o aluno recebe **notificação** com a nota / full assignment flow: create in lesson, submit with attachment, resubmit, grade with feedback, student assignments page + notification
- feat: **aulas ao vivo (webinars)** — novo tipo de aula **"Aula ao vivo"** com data/hora e link de entrada (Google Meet, Zoom, Teams ou Jitsi — colar o link, sem credenciais); na sala de aula o estudante vê o estado (**agendada** com contagem decrescente + botão "Adicionar ao Google Calendar", **a decorrer** com botão de entrada, **terminada**), e o formador vê a data agendada na lista de aulas / live lessons with schedule, countdown, calendar link and join button
- feat: **imagens dos cursos no sitemap** — nova rota pública `/api/thumb/[id]` serve a miniatura (base64 do banco) como imagem HTTP com cache; o sitemap passa a incluir `<image:loc>` para os cursos com capa (Google Imagens) / course thumbnails in the sitemap via /api/thumb/[id]

### Técnico / Technical
- chore: schema v2.21 idempotente — `lessons.scheduled_at` + `lessons.live_url`, tipo `live` na constraint de aulas, `assignment_submissions.graded_at`/`updated_at` + índice por utilizador — **re-importar `supabase/schema.sql`**
- chore: views novas — `assignment_for_lesson` (aula do estudante), `my_assignments` (página de trabalhos), `assignments_for_course` (contadores no editor), `assignment_submissions_list` (correcção, com verificação de dono do curso)
- chore: `/api/data` — política de entregas reforçada: inserir exige inscrição no curso; reentrega só do autor e enquanto não corrigido; correcção só do dono do curso/admin (força `status='graded'` + `graded_at` server-side); notificação ao aluno criada pelo formador
- chore: bump 2.21.0; i18n: 47 chaves novas × 8 idiomas (`asg.*` ×35, `live.*` ×11, `lty.assignment/live`, `n.assignments`) — 1257 chaves × 8, **0 em falta**; auditoria de uso limpa

## [v2.20.0] — 2026-09-20

### Novas funcionalidades / Features
- feat: **editor SQL no gestor de base de dados (admin)** — executa consultas SQL directamente em Admin → Base de Dados, sem visitar o Supabase; divide scripts com várias instruções (respeita strings, dollar-quotes `$$…$$`, comentários de linha/bloco), executa-as por ordem, mostra por cada uma **tabela de resultados** (SELECT, até 500 linhas) ou **OK** (DDL/INSERT/UPDATE/DELETE), para no primeiro erro como o editor do Supabase; Ctrl+Enter executa; última consulta guardada no browser / SQL editor inside the admin database manager
- feat: **segurança do editor SQL** — nova função `exec_sql(query, max_rows)` no schema (SECURITY DEFINER) com **dupla barreira**: REVOKE a anon/authenticated + GRANT só a service_role, e guard interno que valida o papel do JWT — a chave de serviço nunca chega ao browser; a API exige sessão de **admin**, rate-limit próprio (15/min) e regista cada execução em `activity_logs` / defense-in-depth SQL execution for admins
- feat: **entrar com Google e GitHub (OAuth do Supabase)** — botões na página de autenticação com logótipos oficiais; **só aparecem quando o provedor está activado no Supabase** (deteção server-side via `/auth/v1/settings`); fluxo implícito com retorno ao site, validação do access token no servidor (`verifySupabaseToken` + criação automática de perfil) e sessão por cookie httpOnly; preserva a rota pretendida (redirect) e mostra erros do provedor no formulário / Google & GitHub sign-in gated by Supabase provider status
- feat: **CTAs inteligentes para utilizadores com sessão** — quando o utilizador está logado, os botões de conta nas páginas públicas deixam de mostrar "Criar conta"/"Começar agora": o hero passa a **"Ir para a área do estudante/formador/administração"**, e "Começar agora" vira **"Explorar cursos"** (home e virar-formador; formador vê o atalho para a própria área) — nunca há botões de login/registo visíveis com sessão iniciada / logged-in CTA replacements everywhere on public pages

### Correcções / Fixed
- fix: **i18n — chave crua `ad.chatbotLog`** — o item de navegação "Registo do bot" (Admin → Chatbot) mostrava a chave crua porque nunca existiu nos dicionários; agora está traduzida nos 8 idiomas; a auditoria de uso i18n foi reforçada para apanhar também chaves em objectos de navegação (`{ key: 'x.y' }`), que antes passavam despercebidas / raw key fixed + stronger usage audit

### Técnico / Technical
- chore: bump 2.20.0; i18n: 28 chaves novas × 8 idiomas (`ad.chatbotLog`, `db.sql*` ×14, `h.goDash*` ×3, `au.oauth*`/`au.orContinue` ×4, status defensivos `s.*`/`st.urgent` ×8) — 1209 chaves × 8, **0 em falta**
- chore: schema v2.20 idempotente (função `exec_sql` + grants) — **re-importar `supabase/schema.sql`** para activar o editor SQL
- chore: `/api/admin-db` com action `sql` (divisor de instruções próprio, sem dependências); `/api/auth` com `GET ?providers=1` e action `oauth`; callback OAuth global no app-root (limpa o fragmento da URL antes de qualquer render)

## [v2.19.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **página de notificações em cada área** — estudante, formador e admin têm a sua própria página (`student/notifications`, `instructor/notifications` nova, `admin/notifications` reescrita); pontos não lidos com destaque, botão "Marcar todas como lidas", clique marca como lida e navega para o `link`; o sino do header de cada área mostra o contador e leva à página certa (antes o formador caía na área admin) / notifications page in every area with unread state and working bell
- feat: **centro de envio do admin (Recebidas | Enviadas | Enviar)** — a página admin passou a listar as notificações recebidas, tudo o que a equipa enviou (auditoria com criador, destinatário e estado dos canais) e um formulário de envio para **todos / por cargo / utilizador específico** com tipo (info/sucesso/aviso) e link opcional / admin compose + audit trail
- feat: **notificações por e-mail (quando activado)** — `/api/notifications` faz fan-out in-app (uma linha por destinatário → leitura individual) e envia e-mail com o template brandido **no idioma de cada utilizador** quando SMTP está configurado e o envio está activado (por notificação e toggle global `notifications_email_enabled`); a coluna `emailed_at` regista a entrega / branded per-language e-mail delivery
- feat: **push preparado para Firebase FCM** — nova tabela `push_tokens` (multi-dispositivo, web/android/ios) + `register_push` na API + envio via FCM implementado (activa ao colar a server key em Configurações); sem chave, o in-app é sempre entregue e o push fica marcado como "pronto"; coluna `pushed_at` no registo / FCM-ready push pipeline
- feat: **mensagens restritas por inscrição** — estudantes só conversam com **formadores dos cursos em que estão inscritos**; formadores só com **alunos inscritos nos seus cursos**; validação dupla (vista `chat_contacts` no cliente + políticas no `/api/data` no servidor); avatares com imagem nas conversas / enrollment-based chat eligibility enforced server-side
- feat: **moderação de mensagens (admin)** — nova página `admin/messages`: lista todas as conversas com contagem de mensagens, leitura de auditoria (o admin não participa nem inicia conversas), apagar mensagem abusiva ou conversa inteira / admin moderation & audit console

### Correcções / Fixed
- fix: **CRÍTICO — deletes da UI nunca chegavam ao servidor** — o executor de mutações exigia `payload !== undefined` também para `delete`, mas todas as 21 chamadas de delete do cliente enviam apenas filtros → "Pedido mal formado"; desde a v2.0 que eliminar cursos, aulas, quizzes, categorias, cupons, posts, comentários, depoimentos, parcerias, doações, badges, itens da loja, trilhas e anúncios falhava silenciosamente / all UI deletes were broken since v2.0 — fixed
- fix: **mensagens** — qualquer utilizador autenticado conseguia ler mensagens de conversas alheias por id (`messages_full` sem verificação de participante) e o staff podia enviar para qualquer conversa; agora apenas participantes leem e enviam (admin lê para auditoria) / unauthorized message access closed
- fix: **notificações** — utilizadores conseguiam alterar notificações de outros via update genérico; agora só as próprias (e apenas `read_at`) / notifications update locked to own rows
- fix: conversas antigas continuam a funcionar; admin deixa de conseguir iniciar chats (modera apenas)

### Técnico / Technical
- chore: bump 2.19.0; i18n: 29 chaves novas × 8 idiomas (`nf.*`, `chat.*`) — 1181 chaves × 8, 0 em falta
- chore: schema v2.19 idempotente (`notifications.created_by/emailed_at/pushed_at` + tabela `push_tokens` com RLS) — **re-importar `supabase/schema.sql`**
- chore: views novas `chat_contacts`, `conversations_admin`, `notifications_admin_sent`; `conversations_full` apenas participantes (+ avatar); `messages_full` com verificação de participante/admin
- chore: mail-strings com `hi`/`open` em 8 idiomas para o template de notificação

## [v2.18.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **pagamentos automáticos (SDK/clients próprios) + manuais** — `src/lib/payments.ts` com clientes REST sem dependências: **Stripe** (Checkout Sessions), **PayPal** (Orders v2 + captura), **M-Pesa** (Vodacom OpenAPI C2B com push para o telefone e consulta de estado) e **e-Mola** (Movam, endpoint configurável); `/api/payments/checkout` cria a linha pendente (pagamento ou doação) e devolve redirect ou instrução de push; `/api/payments/confirm` valida no retorno e **aprova + inscreve automaticamente**; `/api/payments/webhook/[provider]` aprova por callback (Stripe/PayPal/M-Pesa/e-Mola); os métodos **manuais (transferência + comprovativo)** continuam intactos; segredos (`pm_*_secret_key`, `pm_*_api_key`…) ficam sempre no servidor / automatic payments: Stripe, PayPal, M-Pesa and e-Mola clients with checkout/confirm/webhook chain, manual transfers untouched
- feat: **doações com Buy Me a Coffee e companhia** — nova secção na página de Doações com links de apoio (Buy Me a Coffee, Ko-fi, GitHub Sponsors, Patreon — configuráveis no admin) + checkout automático de doações pelos mesmos provedores / donation support links + automatic donation checkout
- feat: **loja (tags, molduras, VIP)** — tabelas `shop_items`, `shop_purchases`, `user_cosmetics` + `profiles.equipped_tag_id/equipped_frame_id/vip_until`; página `/student/shop` (saldo de pontos, catálogo por tipo com raridade, comprar com pontos via `/api/shop` com dedução idempotente no ledger, equipar/desequipar); `/admin/shop` com CRUD de itens (cores, ícone, raridade, preço, duração VIP, exclusivo VIP) e atribuição manual; VIP aparece com badge dourado / shop with points-based purchases of tags, avatar frames and VIP
- feat: **tags e molduras em todo lugar** — `UserAvatar` desenha a moldura equipada (anel com gradiente); `TagChip` mostra a tag equipada ao lado do nome (sidebar pública, sidebars de área, leaderboard); o leaderboard mostra tag + moldura + VIP de cada aluno / equipped tags and frames render everywhere (sidebars, leaderboard)
- feat: **sistema de anúncios** — tabela `ads` com placements (home topo/meio/fundo, cursos, blog, painéis do estudante e formador) e tipos **HTML, JS, texto, imagem e vídeo (base64)**; componente `AdSlot` (só renderiza quando há anúncio activo na janela de datas, prioridade máxima, rótulo "Anúncio"); gestão em `/admin/ads` com pré-visualização e upload de media / ads system with base64 content and placement slots
- feat: **ficheiros na base de conhecimento do bot** — `/api/knowledge` aceita `upload_file` de **PDF (via unpdf), TXT e MD** (máx. 8 MB), extrai texto, cria chunks `source='file'` com embeddings quando disponíveis; `/admin/knowledge` lista e remove ficheiros indexados / RAG now ingests PDF/TXT/MD files
- feat: **relatórios em PDF** — nova página `/admin/reports` com KPIs, receita por mês, top cursos, pagamentos/utilizadores/certificados recentes e botão "Exportar PDF" (impressão com CSS `@media print` que esconde a navegação) / PDF reports via print stylesheet
- feat: **legendas no player** — lições suportam `subtitles` (lista idioma/rótulo/URL ou VTT em base64); vídeos directos (mp4/webm) renderizam `<video>` com `<track kind="subtitles">`; o editor de aulas do formador permite adicionar legendas por URL ou carregar ficheiros `.vtt` / player captions (VTT) with editor support
- feat: **temas que mudam o fundo (ambientes)** — além do claro/escuro/sistema e das 5 cores de destaque, o seletor de tema ganhou 6 **ambientes**: Clássico, Creme, OLED (preto puro), Oceano, Floresta e Cereja — cada um redefine fundo, cartões, sidebar e bordas nos dois modos (`data-look` em globals.css) / full theme looks that restyle backgrounds in both modes

### Correcções / Fixed
- fix: **ícone da marca com fundo transparente e cor por tema** — favicon passa a `icon.svg` com `prefers-color-scheme` (**preto no modo claro, vermelho no escuro**); ícones PWA (512/192/webp) regenerados com fundo transparente e glifo vermelho legível em qualquer fundo; `apple-touch-icon` e ícone do APK com fundo **branco** sólido (o iOS/Android compõem transparência sobre **preto** — causa do "ícone vermelho com fundo preto"); assets do Capacitor (`icon-foreground` transparente + `icon-background` branco) substituem o gradiente azul antigo / theme-aware favicon + transparent brand icons everywhere

### Técnico / Technical
- chore: bump 2.18.0; i18n: 140 chaves novas × 8 idiomas (`pay.*`, `shop.*`, `ads.*`, `rep.*`, `th.look*`, `dn.*`, `kn.file*`, `n.shop/ads/reports`, `c.value/active/inactive/deleted`, `ad.role_*`, `in.subtitle*`) — 1152 chaves × 8, 0 em falta
- chore: schema v2.18 idempotente (novas tabelas + colunas `payments/donations.provider|checkout_ref`, `lessons.subtitles`, `knowledge_chunks.file_name` + source `file`) — **re-importar `supabase/schema.sql`**
- chore: `/api/data` com políticas para `shop_items` (leitura pública/escrita admin), `shop_purchases` e `user_cosmetics` (próprio lê, escrita só admin/via loja), `ads` (leitura pública/escrita admin); `profiles` aceita `vip_until`/`equipped_*` **apenas de admins**; `/api/settings` esconde todos os segredos de pagamento a não-admins (defesa em profundidade)

## [v2.17.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **trilhas de aprendizagem (learning paths) end-to-end** — novas tabelas `learning_paths`, `learning_path_items` (cursos ordenados com posição) e `learning_path_enrollments` (inscrição única por trilha); catálogo público `/paths` com cartões (capa, nível, nº de cursos, duração total, estudantes, preço "desde"), página pública `/path?id=…` com passos numerados e descrição completa, página do estudante `/student/paths` com barra de progresso (cursos concluídos / total) e botão "Continuar" que abre o próximo curso, e gestão admin `/admin/paths` (CRUD completo + adicionar/remover/reordenar cursos da trilha com ↑/↓); inscrição numa trilha dá +10 pontos idempotentes (`path_enroll` no ledger + `check_badges`); slug automático `trilha-…`; navegação "Trilhas" no menu público, ⌘K, nav do estudante e nav admin / learning paths end to end: public catalog, detail page with numbered steps, student progress page and full admin management
- feat: **RAG institucional** — "Indexar tudo" na base de conhecimento do CarsaiBot passa a indexar também as páginas do site (sobre/termos/privacidade/virar formador a partir de `site_settings`) e os artigos do blog publicados como chunks `source='page'` (com limpeza de HTML); o bot responde sobre regras e conteúdo institucional citando as páginas / institutional + blog content indexed into the RAG knowledge base
- feat: pontos por inscrição em trilha (`POINTS_TABLE.path_enroll = 10`) com notificação de medalha automática quando aplicável / path enrollment awards points

### Correcções / Fixed
- fix: **áreas restritas por cargo** — formador já não consegue aceder à área do estudante nem estudante à área do formador (o antigo redirect fixo para `student/dashboard` era inócuo quando o intruso já estava dentro de `student/*`); agora cada intrusão redirecciona para o painel da própria conta (`areaForRole`); o admin mantém acesso a todas as áreas / strict role-based area restriction (instructor↔student cross-access blocked)
- fix: **modais responsivos** — o `sm:max-w-lg` do `DialogContent` base ganhava (por ordem CSS) ao `max-w-2xl`/`max-w-xl` das instâncias e espremia TODOS os modais em desktop; base passa a `w-[calc(100%-2rem)] max-w-lg max-h-[85dvh] overflow-y-auto overscroll-contain` (largura de mobile garantida, altura com dvh e scroll — inclui teclado móvel); instâncias normalizadas; diálogo de edição de utilizador empilha telefone/perfil numa coluna no mobile / dialog width/height responsiveness fixed globally (user edit modal included)

### Técnico / Technical
- chore: bump 2.17.0; i18n: 46 chaves novas × 8 idiomas (`lp.*`×43, `n.paths`, `c.add`, `c.level`) — 1012 chaves × 8, 0 em falta; `/api/data` com políticas para as 3 tabelas novas (gestão admin, leitura pública, inscrição própria); `/api/views` com `paths_public` e `paths_student` (progresso calculado dos enrollments)

## [v2.16.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **admin edita utilizadores por completo** — nova acção "Editar" em Administração → Utilizadores: nome, e-mail, telefone, bio, perfil (admin/formador/estudante) e estado (activo/suspenso) num único diálogo; além disso, ajuste manual de **pontos** por utilizador (botão moeda): mostra o saldo actual, aceita delta positivo/negativo, aplica via RPC idempotente `add_points` (acção `manual`, registada no histórico de pontos e em activity_logs) e devolve o novo total / full user editing + manual points adjustment with auditable ledger entry
- feat: **admin edita cursos por completo** — "Editar" em Administração → Cursos abre diálogo com título, descrição curta, descrição completa (editor Quill completo), categoria, formador (reatribuição de propriedade), preço, preço em desconto, moeda, duração, nível, idioma, estado (rascunho/pendente/publicado/rejeitado), grátis, destacado e thumbnail (upload com pré-visualização) / full course editing dialog including instructor reassignment and Quill description
- feat: **admin gere TODAS as aulas** — nova página Administração → Aulas (`admin/lessons`): lista todas as aulas de todos os cursos com nome do curso, tipo, duração, grátis, estado e quiz associado; pesquisa por título/curso, filtro por curso; criar, editar (título, curso, tipo, conteúdo com Quill completo para aulas de texto, URL de vídeo, duração, ordem, estado publicado/rascunho, grátis, quiz anexado, descrição) e eliminar / new Lessons admin page: manage every lesson across all courses with full CRUD
- feat: **admin gere TODAS as avaliações** — nova página Administração → Testes (`admin/quizzes`): lista todos os quizzes com curso, número de perguntas, nota mínima e limite de tempo; criar/editar via o mesmo construtor do formador (`QuizBuilder`, agora exportado: escolha múltipla, resposta curta, banco de perguntas, geração por IA) e eliminar com limpeza de perguntas e desligação de aulas associadas / new Quizzes admin page reusing the instructor QuizBuilder
- feat: **Gestão de BD edita e cria registos** — em Administração → Base de dados, cada linha de tabelas editáveis tem botão "Editar" (diálogo com todos os campos: booleanos em interruptor, números validados, objectos como JSON, campos base64 com "limpar" explícito; só os campos alterados são enviados) e a barra de ferramentas ganhou "Novo registo" (formulário vazio que omite a chave primária `id` para a BD gerar); tudo limitado às tabelas da whitelist, tabelas só-de-leitura continuam bloqueadas e cada operação fica registada em `activity_logs` (`db.row_updated` / `db.row_inserted` com campos) / DB manager can now edit and create rows with type-aware forms, audited

### Técnico / Technical
- chore: bump 2.16.0; `/api/admin-db` novas acções `update` (pk imutável, colunas validadas contra a amostra da tabela) e `insert` (omite created_at/updated_at); `/api/data` passa a permitir a um admin ajustar `user_points` com delta via `add_points` + `check_badges` (resto das operações continua bloqueado); `QuizBuilder` exportado do módulo do formador; nav admin com Aulas e Testes; i18n: 30 chaves novas × 8 idiomas (ad.editUser, ad.points*×7, ad.editCourse, ad.courseInstructor, ad.imageLoaded, ad.newLesson, ad.allCourses, ad.lessonCourse, ad.manageQuizzesHint, ad.needCourseAndTitle, ad.needCourse, ad.quizNeedsTitle, ad.questionCount, in.courseLang, co.currency, db.*×9) — 962 chaves × 8, 0 em falta / admin-db update+insert actions, points adjustment API, i18n × 8

## [v2.15.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **QuillJS como editor de texto em toda a plataforma** — o antigo editor próprio (baseado em `document.execCommand`, depreciado nos browsers) foi substituído por **Quill 2** com três variantes de barra de ferramentas: **completa** para o administrador (cabeçalhos H1-H4, negrito/itálico/sublinhado/rasurado, cores de texto e fundo, listas numeradas/bullets/checklist, indentação, citações, blocos de código, alinhamento, direção RTL, link, imagem em base64, vídeo, limpar formatação), **standard** para formadores (cabeçalhos, formatação básica, citações, código, listas, indentação, alinhamento, imagem — ideal para aulas) e **limitada** para estudantes e formulários públicos (negrito, itálico, sublinhado, listas, link, limpar); imagens inseridas como base64 (sem storage externo), compatível com o HTML já existente no banco (o clipboard do Quill normaliza o conteúdo legado); tema visual integrado com claro/escuro e RTL / Quill 2 everywhere: full toolbar for admin, standard for instructors, limited for everyone else, base64 images, dark-mode styling
- feat: **avatar do utilizador em todo o lado** — novo componente `UserAvatar` mostra a **foto de perfil** (avatar_base64) quando existe, com fallback para a inicial num gradiente; aplicado na sidebar pública, nas sidebars das áreas (admin/instructor/student), no menu do header das áreas e nas bolhas do utilizador no CarsaiBot; o editor de perfil (upload de avatar) passa a pré-visualizar com o mesmo componente / UserAvatar component renders the profile photo everywhere with initial fallback
- feat: **diagnóstico do chatbot no painel admin** — novo botão "Testar ligação" em Configurações → Chatbot: chama `/api/chat-test` (só admin, rate-limit 5/5min) que tenta **a mesma cadeia de provedores do chat** na mesma ordem e devolve o resultado de cada tentativa (alvo, latência em ms, erro HTTP com mensagem do provedor); o admin vê imediatamente porque é que o bot respondia "de forma padrão" (caía no motor local) e qual provedor está activo / chatbot connection test that shows each provider attempt with latency and error
- feat: **i18n auditado ponta a ponta** — auditoria profunda dos 932 dicionários: 0 chaves em falta nos 8 idiomas, 0 valores corrompidos (valor = chave), todas as chamadas `t()` estáticas e dinâmicas (`t(\`prefix.${var}\`)`) verificadas contra os dicts; descrição do rodapé deixou de ser cortada a meio da frase (`t('ab.text').slice(0,120)` → nova chave `f.desc` completa nos 8 idiomas); página pública do formador `/t/[id]` totalmente traduzida (antes estava 100% em português) com detecção de idioma por `?lang=` ou header `Accept-Language`; labels hardcoded traduzidos (Avatar, Bio, Description, Website, Email, "Número / detalhes") / deep i18n audit, full footer description, translated trainer landing page, no more hardcoded labels

### Correcções / Fixed
- fix: **chatbot ignorava a API key configurada no painel (provider Z.ai)** — no provider `zai`, a `chatbot_api_key` do admin nunca era usada (só SDK local/variáveis de ambiente), pelo que o bot caía sempre no motor local; agora a key do painel é usada contra a API pública GLM (`api.z.ai/api/paas/v4`), em ambos os caminhos (streaming e não-streaming) / Z.ai admin API key actually used now
- fix: **falhas de provedores eram silenciosas** — todos os caminhos de streaming passam a registar o motivo da queda (SDK, env, HTTP status) em logs; o motor real usado continua a ser mostrado no rodapé do widget (CarsaiBrain/GLM/OpenRouter/…) / provider failures now logged with reason

### Técnico / Technical
- chore: bump 2.15.0; dependência `quill` 2.0.3; componente `src/components/lms/quill-editor.tsx` (wrapper React com import dinâmico, sincronização HTML segura e handler de imagem base64); estilos do Quill integrados no tema (claro/escuro); i18n: 24 chaves novas × 8 idiomas (f.desc, c.avatar, c.bio, ad.website, ad.payDetails, ad.siteDescription, ad.chatTest×6, tp.*×12) — 932 chaves × 8, 0 em falta; scripts `i18n_deep_audit.py` (auditoria profunda) e `add_i18n_v215.py` / version bump, Quill integration, i18n × 8

## [v2.14.0] — 2026-09-19

### Novas funcionalidades / Features
- feat: **CarsaiBrain v2 — motor local de conversação multilingue** — substitui o antigo fallback por regras (só português): detecta o idioma de CADA mensagem (scripts + palavras funcionais em 9 línguas), classifica a intenção com correspondência difusa (coeficiente de Dice, tolera erros de escrita), usa o contexto real da plataforma (catálogo com preços, pontos, ranking, streak, medalhas, inscrições) e os trechos RAG das aulas; responde nos 8 idiomas da plataforma (pt, en, es, fr, de, ar, sw, zh), avalia cálculos matemáticos (parser seguro, sem eval: "12*8+10", "20% de 1500"), mantém contexto de follow-up ("e o preço?") e pedidos de idioma ("responde em inglês") / local multilingual conversation engine: per-message language detection, fuzzy intent matching, real platform context, safe math, follow-up memory — zero download
- feat: **IA no dispositivo (on-device)** — o widget do CarsaiBot pode correr um modelo de linguagem real no navegador via transformers.js (WebGPU/WASM), carregado por CDN fora do bundle: **Qwen2.5-0.5B-Instruct** (~350 MB, multilingue real) ou **SmolLM2-135M-Instruct** (~100 MB, inglês), com barra de progresso de download, cache do browser (1× download), streaming token a token e fallback automático para a API se o modelo falhar / real small LLM running in the browser (transformers.js via CDN), with download progress and automatic fallback
- feat: **widget do CarsaiBot melhorado** — chips de sugestões rápidas nos 8 idiomas (cursos, inscrição, preços, pontos), rótulo do motor usado em cada resposta (CarsaiBrain, GLM, OpenRouter, On-device, …), envio do idioma da UI para a API / quick-prompt chips, engine badge, UI language sent to the API
- feat: **programa de referências** — cada utilizador tem código único (CRS-XXXXXX, gerado lazy) e link de convite `/auth?tab=register&ref=CRS-…`; o registo com convite atribui +50 pontos a quem convidou e +20 ao novo aluno (idempotente via `add_points`) e cria notificação; nova página `student/referrals` com link, botão copiar, estatísticas (convidados, pontos) e "como funciona"; schema v2.14 idempotente (`profiles.referral_code` + `profiles.referred_by`) / full referral programme: unique codes, signup attribution, bonus points, notifications and student page
- feat: **sugestões proactivas no painel do estudante** (roadmap P3) — cartão "Sugestões para hoje" gerado dos dados reais: continuar o curso activo (com % e ligação directa à sala de aula), faltam N pontos para a próxima medalha (liga ao ranking), explorar cursos para novas contas / proactive suggestions card on the student dashboard
- feat: **header público minimalista + sidebar offcanvas pública** — o header fica só com logo + navegação + menu; avatar, notificações (com contador), perfil, sair, login/registo, pesquisa (⌘K abre a Command Palette por evento `carsai:open-search`), tema claro/escuro e os 8 idiomas passam para a sidebar offcanvas (direita, overlay + Escape + bloqueio de scroll) / slim public header with a right-side offcanvas sidebar holding account, search, theme and languages
- feat: **/auth como página pública** — a autenticação passa a renderizar com o header e rodapé públicos (como as restantes páginas), mantendo o card central; wizard e reset-password mantêm layout dedicado / auth page now uses the public header/footer layout

### Técnico / Technical
- chore: bump 2.14.0; `/api/chat` aceita `lang` + histórico e devolve `engine` no evento final SSE (log de chat_logs passa a registar o motor real: 'local' quando o CarsaiBrain responde); `CommandPalette` ganha modo `buttonless`; i18n: 37 chaves novas × 8 idiomas — 908 chaves × 8, 0 em falta (auditoria automática OK); admin → Chatbot: dica com caminho grátis (OpenRouter :free) para respostas IA completas / engine tracking, i18n × 8, free-provider hint

### Correcções / Fixed
- fix: **build quebrado na Vercel por dependabot** — um bump automático tinha colocado `@prisma/client` em 7.10.0 com o CLI `prisma` em 6.x, quebrando o `npm ci` (postinstall `prisma generate`: ficheiro `query_engine_bg.sqlite.wasm-base64.js` inexistente) e, com isso, o deploy v2.14; versões realinhadas (`@prisma/client` ^6.19.3 + `prisma` 6.19.2) — build validado localmente / fixed broken Vercel build caused by a prisma client/CLI version mismatch

## [v2.13.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **IA própria — base de conhecimento do CarsaiBot (RAG)** — o conteúdo das aulas é dividido em chunks (~1100 caracteres) e indexado na tabela `knowledge_chunks`; as perguntas dos utilizadores passam a ser respondidas com trechos reais das aulas, com citação do nome da aula/curso; página `admin/knowledge` para indexar/reindexar por curso ou tudo, com estado do "cérebro" (chunks totais, com embeddings, modo de busca) / platform-owned RAG: lessons indexed as chunks, bot answers grounded in real course content with citations
- feat: **busca semântica + busca lexical** — quando existe provedor de embeddings (OpenAI, Gemini, endpoint compatível ou `ZAI_BASE_URL`), as perguntas são comparadas por significado com os chunks (similaridade de coseno); sem provedor, o sistema usa busca lexical em português (tsvector + RPC `search_knowledge` com índice GIN) — o RAG funciona 100% no próprio banco de dados / semantic embeddings with graceful lexical fallback, zero external dependency
- feat: **fallback local melhorado** — sem nenhum provedor IA configurado, o CarsaiBot responde no modo de recuperação própria: devolve os trechos indexados mais relevantes para a pergunta (modelo de recuperação sem IA externa) / retrieval-mode local fallback
- feat: **CarsaiBot fala (TTS)** — botão de alto-falante em cada resposta do bot gera voz natural via `/api/tts` (SDK Z.ai, backend only, rate-limit 20/5min, limpeza de markdown, máx. 950 caracteres) / speak answers aloud
- feat: **CarsaiBot ouve (STT)** — botão de microfone no widget grava com MediaRecorder e transcreve via `/api/stt` (base64, máx. ~3.5 MB, rate-limit 20/5min); o texto reconhecido é enviado automaticamente / voice input with automatic transcription
- feat: **gerador de descrições por IA para formadores** — botão "IA" no editor de cursos gera descrição curta (venda, máx. 220 caracteres) ou descrição completa (Markdown com "O que vai aprender" e "Para quem é"); API `/api/content-gen` (formador/admin, rate-limit 15/5min) / AI course description generator for instructors

### Técnico / Technical
- chore: bump 2.13.0; schema v2.13 idempotente: tabela `knowledge_chunks` (embedding jsonb + coluna gerada `fts tsvector` com índice GIN, política de leitura pública) + RPC `search_knowledge(text, limit)` security definer; `src/lib/ai-provider.ts` ganhou `getEmbedding()` (cadeia: cfg admin → env `ZAI_*`) e `chunkText()`; `/api/chat` injeta trechos RAG no system prompt (ambos os caminhos, JSON e SSE); cliente `api.tts`/`api.stt`/`api.contentGen`/`api.knowledge`; i18n: 36 chaves novas × 8 idiomas — 871 chaves × 8, 0 em falta

## [v2.12.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **cupons end-to-end** — o estudante escreve o código no formulário de pagamento, o servidor valida em tempo real (`/api/coupon`: activo, dentro da validade, com usos disponíveis e compatível com o curso) e mostra o valor com desconto; o pagamento registra o código e a aprovação pelo admin consome um uso (RPC `increment_coupon_use`, apenas na transição pending→approved) / full coupon flow: student applies code, server validates, approval consumes a use
- feat: **restrição de cupons por curso ou categoria** — no admin é possível limitar o cupom a um curso específico ou a uma categoria (null = todos os cursos) / coupons restricted per course or category
- feat: **relatório de uso de cupons** — nova secção em `admin/coupons` com os últimos 100 pagamentos que usaram cupom (data, código, aluno, curso, valor, estado) via view `coupons_admin` / coupon usage report in admin
- feat: **geração assistida de perguntas por IA** — botão "Gerar com IA" no editor de testes do formador: tema, tipo (escolha múltipla / resposta curta / misto), dificuldade e quantidade (1–10); a IA devolve JSON estruturado que é validado e acrescentado ao quiz para revisão antes de guardar; API `/api/quiz-gen` (formador/admin, rate-limit 10/5min) reutiliza a cadeia multi-provedor (Z.ai → env → OpenAI-compatível → Gemini) / AI-assisted quiz question generation in the instructor quiz builder
- feat: **notificação de medalha conquistada** — ao conquistar uma medalha automática (pontos, constância, primeira lição/quiz/curso/certificado) é criada uma notificação in-app com o nome e descrição da medalha, ligação para a gamificação; implementado no RPC `check_badges` com `RETURNING id` para notificar apenas medalhas novas / in-app notification when a badge is earned
- feat: **CarsaiBot com contexto de gamificação** — o assistente conhece os pontos do utilizador, posição aproximada no ranking, sequência de estudo, medalhas conquistadas e o próximo marco de pontos ("faltam N para a próxima medalha") e usa isso para motivar / CarsaiBot knows the user's gamification state

### Correcções / Fixed
- fix: **chaves de tradução usadas sem existir nos dicionários** — `c.history` (histórico de pagamentos) não existia nos 8 idiomas e `co.view` / `n.status` apontavam para chaves inexistentes; criada auditoria automática `scripts/audit_i18n_usage.py` que compara todas as chaves `t()` do código com os dicionários (0 em falta) / audit of all t() keys vs dictionaries; 3 missing keys fixed

### Técnico / Technical
- chore: bump 2.12.0; schema v2.12 idempotente: `coupons.course_id`/`category_id` (FKs), `payments.coupon_code` (+índices), RPC `increment_coupon_use`, `check_badges` reescrito (acumula códigos elegíveis e notifica medalhas novas); política de pagamentos em `/api/data` valida o cupom e aplica o desconto server-side no insert; `api.couponCheck`/`api.quizGen` no client; i18n: 23 chaves novas × 8 idiomas — 835 chaves × 8, 0 em falta

## [v2.11.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **header e sidebar próprios por área** — admin (vermelho), formador (violeta) e estudante (laranja) deixam de partilhar o header público: cada área tem header fixo com identidade própria (chip da área, barra de gradiente temático, notificações, ⌘K, tema claro/escuro, idioma e menu de utilizador) e sidebar com a navegação da área / dedicated per-area header and sidebar with distinct visual identity
- feat: **sidebar offcanvas no mobile** — desliza sobre a página com overlay, fecha com Escape, clique no overlay ou ao navegar; bloqueia o scroll do fundo; no desktop permanece estática / offcanvas slide-in sidebar on mobile with overlay, Escape and scroll-lock
- feat: **página de Analíticas** (`admin/analytics`) — 6 KPIs (utilizadores, novos 30 dias, inscrições, receita total, certificados emitidos, sequências activas) + gráfico de área de atividade dos últimos 30 dias (novos utilizadores / inscrições / lições concluídas), receita por mês (6 meses), utilizadores por perfil (donut), top 10 cursos, pagamentos por método, média de quizzes, doações confirmadas e uso do CarsaiBot (recharts) / full analytics page with KPIs and charts
- feat: **gestão de base de dados** (`admin/database`) — lista das 37 tabelas da plataforma com contagem de registos, navegação paginada (25/página), pesquisa em todas as colunas de texto, exportação CSV (até 5000 linhas) e eliminação de registos com confirmação; tabelas sensíveis (logs, ledger, streaks) são só-de-leitura; API `/api/admin-db` com service-role, whitelist de tabelas e registo de operações em `activity_logs` / admin database browser: browse, search, CSV export, row delete with audit log

### Correcções / Fixed
- fix: **acesso do formador ao próprio perfil** — o guard de `/profile` era restrito a estudantes e devolvia formadores ao painel em loop; agora o perfil exige apenas sessão iniciada e usa o shell da área da própria conta / instructor profile access fixed (session-only guard with per-area shell)
- fix: velocidade do vídeo reinicia correctamente ao mudar de lição (estado derivado da lição, sem setState em efeito) / video speed resets on lesson change via derived state

### Técnico / Technical
- chore: bump 2.11.0; nova rota API `/api/admin-db` (ações tables/browse/delete/export, rate-limit 90/min); view `analytics` em `/api/views`; `api.adminDb` no client; AreaShell movido para `src/components/layout/area-shell.tsx` com temas por área; i18n: 45 chaves novas × 8 idiomas — 813 chaves × 8, 0 em falta

## [v2.10.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **desafios semanais de gamificação** — 3 objectivos fixos por semana (seg–dom): completa 3 lições (+50), 5 lições (+80) e 2 quizzes (+40); progresso calculado a partir do livro-razão de pontos; bónus atribuídos automaticamente após cada lição/quiz e ao abrir a página, idempotentes por semana via RPC `claim_challenges`; nova secção com barras de progresso na página de gamificação / weekly challenges with automatic idempotent bonus rewards and progress bars
- feat: **painel de conversas do CarsaiBot no admin** — tabela `chat_logs` registra pergunta, resposta, provedor e página (fire-and-forget, nunca bloqueia o chat); página `admin/chatbot` com estatísticas (total, hoje, últimos 7 dias, sem resposta), pesquisa e visualização de conversa completa — respostas sem solução indicam novos conteúdos a criar / admin panel with CarsaiBot conversation logs and stats
- feat: **player de vídeo melhorado** — controlo de velocidade (0.75×–2×) para vídeos YouTube via IFrame API; marca de água discreta com o e-mail do aluno sobre o vídeo (dissuade partilha de ecrã) / video speed control and student e-mail watermark
- feat: **paginação incremental** — catálogo público de cursos com "Carregar mais" (9 de cada vez) e logs do admin com "Carregar mais" (50 de cada vez) / load-more pagination on courses catalog and admin logs

### Correcções / Fixed
- fix: e-mail de suporte corrigido para `carimosaidempinda@gmail.com` (contacto oficial mantém-se `carsaimozambique@gmail.com`) nos e-mails transaccionais, fallback do chatbot e placeholder do admin / official support e-mail updated

### Técnico / Technical
- chore: bump 2.10.0; schema v2.10 idempotente: tabela `chat_logs` (RLS activo sem políticas — só service-role), acção `challenge` no `points_ledger` (check constraint actualizado) e RPC `claim_challenges`; views `my_challenges` e `chat_admin`; i18n: 23 chaves novas × 8 idiomas — 768 chaves × 8, 0 em falta

## [v2.9.1] — 2026-09-18

### Correcções / Fixed
- fix: **login aceite mas utilizador permanecia desligado (loop de bounce)** — quando a linha `profiles` do utilizador não existia no banco (conta criada no dashboard do Supabase, ou registo anterior à importação do schema), o login POST era aceite mas todas as verificações de sessão devolviam `profile: null` e o RoleGuard devolvia o utilizador para /auth indefinidamente. Agora o perfil é **auto-reparado** (auto-heal): é criado automaticamente no login e em qualquer verificação de sessão / self-healing of missing profile rows so ghost users can finally enter
- fix: **redirect automático por role na página de autenticação** — visitar `/auth` com sessão iniciada redireciona de imediato para a área da conta (admin → `/admin`, formador → `/instructor`, estudante → `/student`); se o carregamento inicial da sessão falhar, é repetido uma vez ao abrir a página / visiting /auth while signed in now redirects to the account area automatically
- fix: **redirect pós-login robusto** — o perfil devolvido directamente pela resposta do login é usado de imediato (sem depender de um segundo pedido); se falhar, há fallback pelo cookie e, em último caso, mensagem de erro clara em vez de bounce silencioso; toast "Sessão iniciada ✓" / robust post-login redirect using the POST response profile with fallbacks
- fix: **rota pretendida preservada** — ser desviado para /auth por falta de sessão agora memoriza a rota (`?redirect=`) e devolve o utilizador lá após o login (se compatível com o role) / intended route is preserved through the login flow
- fix: **registo com confirmação de e-mail** — quando a confirmação de e-mail está activa no Supabase, é mostrado o aviso "Confirme o seu e-mail" em vez de um falso sucesso seguido de bounce / email-confirmation notice instead of fake success on register

### Técnico / Technical
- chore: bump 2.9.1; i18n: 6 chaves novas (au.alreadyIn, au.goNow, au.verifyEmailTitle, au.verifyEmailSub, au.noSession, au.sessionStarted) nos 8 idiomas — 745 chaves × 8, 0 em falta; `navigate()` do router suporta `replace` (redirects de auth não poluem o histórico)

## [v2.9.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **banco de perguntas reutilizável** — formadores guardam perguntas do quiz no banco pessoal (`question_bank`, RLS por formador + admin) e importam-nas noutros quizzes via novo diálogo "Importar do banco de perguntas" com pesquisa por texto, filtro por dificuldade (fácil/média/difícil), selecção múltipla e eliminação; botão "Guardar no banco" em cada pergunta do editor / reusable question bank for instructors with import dialog, search and difficulty filter
- feat: **streak de estudo (dias seguidos)** — concluir lição ou quiz alimenta o streak diário via RPC `touch_streak` (idempotente por dia); bónus automáticos nos marcos de 3 (+10), 7 (+30), 14 (+50) e 30 dias (+100); 4 novas medalhas automáticas de constância (streak_3/7/14/30); banner de constância com recorde pessoal na página /student/leaderboard; 🔥 streak visível no leaderboard e estatísticas de streak no admin de gamificação / daily study streak with milestone bonuses, badges and leaderboard display
- feat: **CarsaiBot com streaming (token a token)** — a rota `/api/chat` responde por SSE quando o cliente pede `stream:true`; widget do chatbot renderiza a resposta progressivamente em tempo real; streaming real para provedores OpenAI-compatíveis (Z.ai env, OpenAI, Groq, OpenRouter, custom) e Gemini (`alt=sse`); SDK Z.ai e fallback local continuam a funcionar (texto em bloco único); fallback automático para JSON se o stream falhar / token-by-token streaming in the CarsaiBot widget with provider-aware fallbacks
- feat: **CarsaiBot na Command Palette** — item "Perguntar ao CarsaiBot" no ⌘K/Ctrl+K abre o widget instantaneamente (evento `carsai:open-chat`) / ask CarsaiBot directly from the command palette
- feat: **hreflang nos 8 idiomas** — `sitemap.xml` passa a emitir `xhtml:link rel=alternate hreflang` (x-default + pt/en/es/fr/de/ar/sw/zh via `?lang=`); a app reconhece `?lang=xx` na URL, aplica o idioma e limpa o parâmetro / hreflang alternates in sitemap with ?lang= support in the app

### Técnico / Technical
- chore: bump 2.9.0; i18n: 21 chaves novas (qb.*, cp.askBot, gm.streak*, gm.actStreak, ad.gamStreaks) nos 8 idiomas — 739 chaves × 8, 0 em falta; tabelas `question_bank` e `study_streaks` + RPC `touch_streak` e `check_badges` actualizado no schema (idempotente, seguro re-importar); migração do check constraint de `points_ledger` para aceitar acção `streak`; CI: 4 PRs de Dependabot de GitHub Actions merged (upload-artifact v7, first-interaction v3, send-mail v21, setup-node v7)

## [v2.8.0] — 2026-09-18

### Novas funcionalidades / Features
- feat: **gamificação completa** — pontos automáticos por acção verificada (lição +10, quiz +25, inscrição +5, curso concluído +100, certificado +50, avaliação +15) com livro-razão idempotente (`points_ledger`, uma vez por (utilizador, acção, referência)); tabelas `user_points`, `badges`, `user_badges` + RPC `add_points`/`check_badges` no schema; catálogo inicial de 8 medalhas com auto-atribuição (primeira lição, primeiro quiz, primeiro curso, primeiro certificado, limiares 100/500/1000/2500 pontos); página **/student/leaderboard** com top 50, medalhas conquistadas, actividade recente e "como ganhar pontos"; cartão de pontos no painel do estudante / full gamification engine with points ledger, badges, leaderboard
- feat: **admin de gamificação** — página `admin/gamification` com estatísticas, CRUD de medalhas (código, nome, descrição, ícone, pontos exigidos, auto-atribuição), atribuição manual de medalha a estudante, top 10 e últimas pontuações / badge management and manual awards in admin
- feat: **blog SSR `/b/[slug]`** — artigos publicados renderizados no servidor com JSON-LD `Article` (headline, autor, datas, publisher), canonical, OG/Twitter, fallback por id e CTA para a app; posts publicados entraram no `sitemap.xml` / server-rendered blog posts with Article JSON-LD and sitemap inclusion
- feat: **perfis públicos de formadores `/t/[id]`** — página SSR com bio, avatar, antiguidade, cursos publicados (com links para `/c/[slug]`), total de inscrições e JSON-LD `Person` + `OfferCatalog`; o nome do formador na página do curso `/c/[slug]` passou a ligar ao perfil / public trainer profiles with Person JSON-LD, interlinked from course pages

### Técnico / Technical
- chore: bump 2.8.0; i18n: 53 chaves novas (gm.*, ad.gam*, n.leaderboard) nos 8 idiomas — 718 chaves × 8, 0 em falta; novas views `leaderboard`, `my_gamification`, `gamification_admin`, `trainer_public` em `/api/views`; tabelas de gamificação nas políticas de `/api/data`

## [v2.7.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: **recuperação de palavra-passe completa** — "Esqueceu a palavra-passe?" no início de sessão envia link de redefinição por e-mail (SMTP da marca); nova página `/reset-password?token=…` com confirmação de palavra-passe; tabela `password_resets` no schema (token guardado apenas como SHA-256, expira em 1 h, uso único, tokens anteriores invalidados); rate limiting dedicado (5 pedidos/15 min) / full password reset flow with emailed single-use hashed token and dedicated rate limit
- feat: **idioma dos e-mails** — as notificações automáticas são enviadas no idioma do utilizador (preferência guardada em `profiles.preferences.language`, sincronizada automaticamente ao mudar o idioma na UI); todos os templates (boas-vindas, pagamento, certificado, inscrição, suporte, resposta, doações, recuperação) traduzidos nos 8 idiomas; e-mails para a equipa de suporte permanecem em PT / transactional emails in the user's language (8 languages), team emails stay PT
- feat: **slug automático garantido** — a API gera slug a partir do título (ou nome) nos inserts de cursos/posts/categorias, com normalização de acentos e resolução de colisões (-2, -3); no update só normaliza quando o slug é explicitamente alterado; migração SQL preenche slugs vazios com fallback determinístico / automatic unique slug generation with migration backfill

### Corrigido / Fixed
- fix: página SSR `/c/[slug]` aceita também o id do curso quando o slug não resolve (links antigos e cursos legados continuam acessíveis; canonical aponta para o slug)

### Técnico / Technical
- chore: bump 2.7.0; i18n: 13 chaves au.* (recuperação) nos 8 idiomas; `scripts/i18n-check.ts` sem chaves em falta

## [v2.6.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: **URLs reais** — substituído o hash-router (`/#/courses`) por History API (`/courses`, `/admin`, `/student/...`); rota catch-all `[[...slug]]`; links antigos com `#/` são convertidos automaticamente (compatibilidade com QR codes e partilhas) / real path routing with legacy hash auto-migration
- feat: **sistema de e-mail SMTP** — nodemailer + templates com a marca Carsai; notificações automáticas: boas-vindas no registo, pagamento aprovado/rejeitado, certificado emitido, inscrição em curso, ticket recebido, resposta do suporte, doação confirmada, candidatura de parceria / full SMTP email system with branded templates and automatic transactional notifications
- feat: **página admin Email** — envio manual para todos os utilizadores, por perfil ou lista personalizada (máx. 500), editor rich-text, registo no diário de actividade / admin manual email sending
- feat: **Configurações → Email** — host/porta/utilizador/palavra-passe/seguro/remetente + e-mail de suporte + botão "Testar SMTP" (fallback: variáveis `SMTP_*` na Vercel)
- feat: **ícones oficiais da app Android** — `assets/` para `@capacitor/assets` (ícone 1024, foreground/background adaptativos, splash 2732) gerados a partir dos ícones do repo `carsailms-app`; workflow Android gera automaticamente / official Android launcher icons via @capacitor/assets

### Corrigido / Fixed
- fix: i18n **completo** — 128 chaves em falta em Espanhol traduzidas (Sobre, Virar Formador, Contacto, Termos, Privacidade, ajuda de documentos); 652 chaves × 8 idiomas verificados por script
- fix: e-mails oficiais actualizados — geral `carsaimozambique@gmail.com`, suporte `suporte.carsaimz@gmail.com` (footer, contacto, termos, privacidade, CarsaiBot, schema seed)

### Técnico / Technical
- chore: bump 2.6.0; `@capacitor/assets` como devDependency; sitemap com todas as páginas públicas reais
- i18n: chaves em.* nos 8 idiomas

## [v2.5.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: **SEO completo** — robots.txt, sitemap.xml dinâmico (cursos publicados do banco), JSON-LD EducationalOrganization + WebSite no layout e páginas SSR por curso em `/c/[slug]` com metadata OG/Twitter e JSON-LD Course / full SEO with dynamic sitemap, JSON-LD and SSR course landing pages
- feat: **Command Palette (⌘K / Ctrl+K)** — pesquisa global com cursos publicados (banco real), navegação por páginas e acções de conta; botão de pesquisa no header / global search + quick navigation
- feat: **QR code nos certificados** — cada certificado mostra QR que abre a verificação automática em `/#/tools?verify=SERIAL` / certificates now carry a QR code that opens automatic verification
- feat: **Exportação CSV no admin** — Utilizadores, Pagamentos e Certificados (UTF-8 BOM + `;` para Excel) / CSV export for users, payments and certificates

### Segurança / Security
- feat: **Rate limiting** nas APIs públicas — chat 20/5min, auth 30/5min, verify 60/min, data 300/min, settings 120/min + 30/min (PUT), installer 60/min; respostas 429 com `Retry-After` / in-memory sliding-window rate limiting on all public APIs

### Corrigido / Fixed
- fix: robots.txt antigo em `public/` sombreava o novo gerado pela app — removido / removed stale static robots.txt that shadowed the app-generated one

### Técnico / Technical
- chore: bump 2.5.0 (package.json, capacitor, footer); dependências actualizadas pelo Dependabot (50 minor/patch)
- i18n: chaves cp.* (palette), ad.exportCsv, st.qr* nos 8 idiomas

## [v2.4.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: modo escuro + temas — claro/escuro/sistema com 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes e sem flash / dark mode + themes with 5 accents (`15a1c39`-range — @carsaimz)
- feat: página **Ferramentas** — Pomodoro, Flashcards, Notas rápidas e Verificação pública de certificados por código (banco real) / Tools page with certificate verification
- feat: wizard começa pela **Vercel** e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente / wizard starts with Vercel token and auto-syncs Supabase env vars
- feat: workflow `vercel-env-sync` (CI) para sincronizar env vars Supabase → Vercel
- feat: chatbot renderiza **HTML** além de Markdown (sanitizado) / chatbot renders sanitized HTML
- feat: footer social com username `carsaimz` por omissão em 8 redes (admin pode substituir)

### Correcções / Bug fixes
- fix: botões outline em fundos escuros ficavam brancos com texto branco (invisíveis) — corrigido com `bg-transparent` / fixed invisible white-on-white buttons
- fix: cor primária = vermelho da marca com texto branco (legível nos dois modos)
- fix: ícone principal agora é o **logo vermelho** sobre fundo branco (legível no modo escuro)

### Removido / Removed
- remove: todas as referências demo — contas demo, dados demo, modo DEMO, badge "Modo Demo" / all demo references removed — production only

### Documentação / Documentation
- docs: **ROADMAP.md** — TODO vivo do projecto (fases P0–P5)

## [v2.1.1] — 2026-09-17

### Correcções / Bug fixes
- fix: android-build anexa APKs à release via workflow_run (GITHUB_TOKEN não dispara workflows em tag) (`fe144d4` — @carsaimz)
- fix: typecheck 100% verde — 0 erros TS em todo o projecto / full green typecheck (`f1d6f41` — @carsaimz)

### CI/CD & Infra / CI/CD & Infra
- chore: remover log tsc do repo / remove tsc log from repo (`f6ad393` — @carsaimz)

## [v2.1.0] — 2026-09-17

### Novas funcionalidades / Features
- feat: Carsai LMS v2.0 — Next.js 16 + Supabase + Capacitor (`a4d36b1` — @carsaimz)

### Documentação / Documentation
- docs: worklog (`cf84d8e` — @carsaimz)

### CI/CD & Infra / CI/CD & Infra
- ci: CI/CD 'Sem PC' completo — 11 workflows, CarsaiBot, docs bilíngues (`7433042` — @carsaimz)

### Outros / Other
- d44ae80a-d6bb-4cbd-931a-8a4c8a93263a (`720ce1b` — @carsaimz)
- Initial commit (`68c23dd` — @Z User)

## [v2.0.1] — 2026-09-17

### Correcções / Bug fixes
- Corrigida a variável de inscrição (enrollment) em `/api/views course_learn` / Fixed enrollment variable in `/api/views course_learn`

### Outros / Other
- Adicionadas capturas de ecrã da plataforma / Added platform screenshots

## [v2.0.0] — 2026-09-17

### Novas funcionalidades / Features
- Reconstrução completa: Next.js 16 + TypeScript + Supabase + Capacitor / Full rebuild: Next.js 16 + TypeScript + Supabase + Capacitor
- 3 áreas: estudante, instrutor e admin + site público / 3 areas: student, instructor and admin + public site
- Sala de aula: vídeo YouTube/Vimeo, texto rico, PDF e quizzes auto-corrigidos / Classroom: YouTube/Vimeo video, rich text, PDF and auto-graded quizzes
- Pagamentos locais com comprovativo: M-Pesa, e-Mola, M-Kesh, PayPal / Local payments with receipt: M-Pesa, e-Mola, M-Kesh, PayPal
- Certificados, mensagens, tickets, notificações, cupons, avaliações / Certificates, messages, tickets, notifications, coupons, reviews
- Chatbot IA multi-provedor (Z.ai/GLM, OpenAI, Groq, OpenRouter, Gemini, custom) com contexto do banco de dados / Multi-provider AI chatbot with database context
- 8 idiomas: PT, EN, ES, FR, DE, AR-RTL, SW, ZH / 8 languages
- Wizard de instalação web (`/#/wizard`) + instalador CLI / Web installation wizard + CLI installer
- Modo demo automático sem Supabase / Automatic demo mode without Supabase
- PWA instalável / Installable PWA
- Capacitor: shell Android leve (`com.carsaimz.lms`) / Lightweight Android shell

### Documentação / Documentation
- README e INSTALACAO com guias completos / Complete guides

## [v1.0.0] — 2026-09-16

### Outros / Other
- Sistema LMS PHP+MySQL original (19 tabelas) — legado / Original PHP+MySQL LMS system (19 tables) — legacy
