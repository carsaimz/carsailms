## [v2.30.0] — 2026-09-21

### Correcções
- fix: **as tabelas voltam a parecer tabelas** — uma regra global `overflow-wrap: anywhere` nas células deixava as colunas encolherem até o texto quebrar **a cada 1-2 letras** (texto vertical nas tabelas de Aulas/Alunos); as células passam a ter **largura mínima** (5,5rem; 7,5rem na 1.ª coluna), só quebram palavras maiores que a coluna e as tabelas largas fazem scroll horizontal dentro do cartão; **limites claros** com borda em todas as células (linhas *e* colunas)
- fix: **"Limpar conversas" / "Limpar registos" já falham com `DELETE requires a WHERE clause`** — a acção de limpeza envia sempre um filtro WHERE (exclusão do UUID zero quando não há data); afecta conversas do chatbot e registos de actividades
- fix: **geração de perguntas dizia "nenhum provedor configurado" mesmo com provedor definido** — causa: a cadeia de IA usava `gpt-4o-mini` como modelo por omissão para **todos** os provedores, mas esse modelo **não existe na Groq nem no OpenRouter**; o pedido falhava em silêncio (HTTP 404) e a plataforma dizia "nenhum provedor"; cada provedor passa a ter o **seu modelo por omissão** (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) aplicado ao chat, ao gerador de perguntas, ao teste do chatbot e à geração de conteúdo; casos de chave/URL em falta são detectados de antemão e o erro agora **indica o motivo real** (ex.: `groq: HTTP 401 — invalid API key`); a chave do painel também é tentada na API pública da Z.ai como último recurso
- fix: **as abas já não quebram a página no mobile** — as barras de abas agora **quebram em várias linhas** (poucas por linha) em vez de ultrapassarem o ecrã
- fix: **chaves dinâmicas sem tradução** — `nf.type.shop` (e `referral`, `gamification`) apareciam cru nos selos das notificações; `ads.kind_html`/`ads.kind_js` apareciam crus na lista de anúncios; tudo traduzido em 8 idiomas + selos coloridos para os tipos loja/gamificação/convite

### Novas funcionalidades
- feat: **editor de texto enriquecido nos anúncios** — ao escolher **Texto** ou **HTML** no gestor de anúncios abre-se o editor **QuillJS** (títulos, cores, listas, links, imagens, alinhamento) em vez da área de texto simples; a pré-visualização e o anúncio público renderizam o resultado formatado, e anúncios antigos em texto simples continuam a funcionar
- feat: **a página de perfil passa a ser diferente por área** — mesma rota, três experiências distintas:
  - **Estudante**: pontos, cursos inscritos com progresso (botão continuar), certificados, cosméticos com equipar/desequipar, colecções (certificados + medalhas), edição
  - **Formador**: estatísticas de docência (cursos, alunos, ganhos totais, avaliação média), lista **"Docência"** com os próprios cursos (alunos/aulas/avaliação/estado + gerir), feed de **inscrições recentes**, colecções, cosméticos, edição
  - **Admin**: a plataforma em números (utilizadores, cursos publicados, receita, tickets abertos) além dos pontos pessoais, grelha de **9 atalhos de administração** (utilizadores, cursos, pagamentos, cupons, notificações, chatbot, base de dados, registos, configurações), cartão de **segurança** com atalho para MFA, além de cosméticos e edição
  - os blocos partilhados vivem em `src/components/lms/profile-shared.tsx` (cartão de identidade com moldura/tag/VIP e ranking, secção de cosméticos, colecções, edição, hook `useProfileCore()`)

### Técnico
- chore: chaves i18n novas ×8 idiomas — `pf.adminStats/adminTools/teaching/recentEnroll/security/mfaHint/avgRating`, `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` — **0 em falta**; auditoria de chaves dinâmicas adicionada (todas as expansões `t(\`…${…}\`)` verificadas contra os dicionários)
- chore: bump 2.30.0 (`android-versionCode` 23000)

## [v2.29.0] — 2026-09-21

### Novas funcionalidades
- feat: **embed nativo do Jitsi nas aulas ao vivo** — cada aula ao vivo ganha uma sala Jitsi própria embutida na plataforma (`src/components/lms/jitsi.tsx`): a página "Ao vivo" do formador ganha o botão **"Abrir sala"**; os estudantes entram pela página **"Ao vivo"** e pela sala da aula com **"Entrar (incorporado)"**; links de `meet.jit.si` também são embutidos, Meet/Zoom/Teams continuam a abrir fora; interface localizada, sem marca d'água, com fallback para janela externa quando o script não carrega. **Sem link externo definido**, é criada automaticamente uma sala privada (`CarsaiLMS-<idDaAula>`) para a aula
- feat: **modal de detalhes das notificações** — clicar numa notificação abre um modal com o selo de tipo, título, mensagem completa e data de recepção em vez de navegar imediatamente; o botão **"Abrir link anexado"** abre links externos em nova janela e navega internamente nos links da plataforma; notificações não lidas são marcadas como lidas ao abrir
- feat: **loja em abas com cosméticos únicos + filtros** — o catálogo passa a **abas Tags / Molduras / VIP** (cada uma mostra só os seus itens, com contadores nos títulos) e uma barra de filtros por aba: **pesquisa**, **categoria**, **raridade**, **ordenação** (preço ↑/↓, raridade) e interruptores **só animados**, **só possuídos** e **com pontos suficientes**
- feat: **página de perfil enriquecida** — o perfil mostra identidade com moldura/tag/VIP equipados + posição no ranking, cartões de estatísticas (pontos, inscrições, concluídos, certificados, cosméticos), secção **"Os meus cosméticos"** com os itens comprados e botões equipar/desequipar, a **lista de cursos inscritos** com barras de progresso e estados em progresso/concluído, e a secção **"Colecções"** (certificados com número de série + verificação, medalhas conquistadas); o formulário de edição passou para um cartão "Editar perfil"
- feat: **categorias de cosméticos** — novo campo `category` nos itens da loja (editável pelo admin, ex.: "Neon", "Luxo", "Estações") que alimenta o filtro de categoria da loja; os cosméticos semeados receberam categorias por updates idempotentes do schema

### Correcções
- fix: **as thumbnails dos cursos já não são cortadas** — os cartões usam uma capa mais alta (16:10) e mostram a **imagem inteira** (`object-contain`) sobre um fundo desfocado da própria imagem; o herói da página de curso usa o mesmo tratamento

### Técnica
- chore: componente partilhado `CourseThumb` (fundo desfocado + imagem completa); usado no cartão de curso e no herói da página de curso
- chore: schema v2.29 — coluna `shop_items.category` + categorização dos itens semeados (idempotente); lista ALLOWED do `/api/data` actualizada
- chore: bump 2.29.0; i18n: 37 chaves novas × 8 idiomas (`live.embed*` ×9, `nf.*` ×3, `shop.*` ×14, `pf.*` ×11) — **0 em falta**; textos de reparação do schema actualizados para v2.29

## [v2.28.0] — 2026-09-21

### Novas funcionalidades
- feat: **página "Aulas" para o formador** — nova entrada na navegação (`instructor/lessons`) com selector de curso e gestão completa de aulas (adicionar, editar, reordenar, apagar) de **todos os tipos** (vídeo, texto, PDF, quiz, trabalho, **ao vivo**) sem passar pelo editor de curso; legendas VTT e sincronização de trabalhos incluídas
- feat: **página "Avaliações" para o formador** — nova entrada (`instructor/assessments`) com dois separadores: **Quizzes** (criar, editar, apagar com o builder completo — antes só no editor de curso ou no admin) e **Trabalhos** (todos os trabalhos dos próprios cursos com prazos e contagem de entregas pendentes, correcção directa)
- feat: **página "Ao vivo" para o formador** — nova entrada (`instructor/live`) com todas as aulas ao vivo dos próprios cursos divididas em **próximas** e **terminadas**; agendamento rápido (curso + título + data/hora + link Meet/Zoom/Teams/Jitsi), copiar link, editar, apagar e botão **"Avisar alunos"** que envia notificação in-app a todos os inscritos
- feat: **página "Ao vivo" para o estudante** — nova entrada na navegação do estudante (`student/live`) com as aulas ao vivo dos cursos inscritos: **a decorrer agora** (destaque vermelho + botão de entrada directa), **próximas** (contagem decrescente + "Adicionar ao Google Calendar" + atalho para a sala de aula); actualiza o estado a cada 30 s
- feat: notificações de aulas ao vivo apontam para a nova página do estudante (`link: student/live`)

### Correcções
- fix: **`/api/data`** — a política de `lessons/quizzes/quiz_questions/assignments` resolve agora o curso por **`quiz_id`, `lesson_id` ou `id` da linha** quando não há `course_id` nos filtros; antes, o formador era bloqueado ("Sem permissão sobre este curso") ao editar perguntas de quizzes existentes
- fix: regravar uma aula **ao vivo** ou **trabalho** sem tocar no campo de data **já não apaga** a data agendada (o valor gravado é mantido)

### Técnico
- chore: 3 vistas novas em `/api/views` — `instructor_live` (aulas ao vivo do formador + nº de inscritos), `instructor_assignments` (trabalhos com contagens) e `student_live` (aulas ao vivo dos cursos inscritos, próximas + a decorrer)
- chore: dialogs de aula e correcção extraídos para componentes partilhados (`LessonDialogShared`, `GradingDialogShared`, `persistLesson`) — editor de curso, página Aulas e página Ao vivo partilham a mesma lógica
- chore: navegação — "Aulas", "Avaliações" e "Ao vivo" na nav do formador; "Ao vivo" na nav do estudante; rotas registadas no router
- chore: bump 2.28.0; i18n: 25 chaves novas × 8 idiomas (`n.*` ×2, `ls.*` ×5, `av.*` ×3, `live.*` ×15) — **0 em falta**; auditoria de uso limpa

## [v2.27.0] — 2026-09-21

### Novas funcionalidades
- feat: **app nativa completa (Android e Windows)** — a app deixou de ser um shell leve que carrega a URL do site. Agora **embute a UI inteira da plataforma** (export estático da mesma app React: todas as páginas, ecrãs e assets) e fala com a API de produção por HTTPS. Abertura instantânea, navegação local (`#/rota`), botão "voltar" do Android tratado nativamente, splash escondido automaticamente, sessão refrescada ao voltar ao foco; a app Windows carrega a mesma UI embutida. OAuth (Google/GitHub) funciona dentro da app através de uma ponte com janela nativa
- feat: **16 cosméticos novos** — segunda vaga de itens da loja com GIFs gerados (chuva Matrix, aurora, relâmpagos, galáxia, brilho de diamante, pôr do sol, pulso tóxico, chamas de fénix) além de peças CSS pastel/retrô; novas formas (tags arredondadas, molduras hexagonais) e cores de texto — 8 tags + 8 molduras, preços 300-700 pontos
- feat: script `app:export` + `npm run cordova:build`/`cordova:release` geram agora o bundle completo da UI antes de empacotar o APK

### Correcções
- fix: **deploy da Vercel reparado** — removida a dependência `next-auth` (sem uso) cujo peer opcional (`nodemailer@^7`) conflituava com `nodemailer@10` e quebrava o `npm install` (ERESOLVE)

### Técnico
- chore: arquitectura do bundle da app — `NEXT_PUBLIC_APP_BUNDLE=1` comuta o `next.config.ts` para `output: export`; código server-only (rotas `/api`, páginas SSR `/b` `/c` `/t`, sitemap/robots, proxy CORS) é excluído do bundle em tempo de build por `scripts/build-app-export.mjs`; a rota catch-all gera só a raiz (navegação por hash)
- chore: sessão Bearer para a app — todas as rotas de API aceitam `Authorization: Bearer <sessão assinada>` (via `sessionFromRequest()`) além do cookie httpOnly; login/registo/OAuth/MFA devolvem a sessão assinada apenas a pedidos da app (`X-Carsai-App: 1`), incluindo o token de pré-sessão MFA para o 2.º passo
- chore: CORS — novo `src/proxy.ts` (proxy do Next 16) responde a preflights e autoriza as origens da app (`https://localhost`, `capacitor://localhost`, …) em `/api/*`
- chore: interceptor global de fetch (`src/lib/app-fetch.ts`) reescreve pedidos relativos `/api/*` para a API de produção e injecta os headers de autenticação — cobre `api.*` e fetch directos; router corre em modo hash dentro do bundle (`src/store/app.ts`)
- chore: Electron `main.js` carrega o `app/index.html` embutido (fallback: modo remoto); `windows-build.yml` gera o bundle antes de empacotar; `android-build.yml` gera o export antes do `cordova prepare`; config.xml ganha preferências de splash/media
- chore: schema v2.27 — 16 sementes de cosméticos (idempotentes, `where not exists` por nome); versão 2.27.0 (package.json, config.xml `22700`, desktop, rodapé, badge do wizard)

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
