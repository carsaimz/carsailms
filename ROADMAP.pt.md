# 🗺️ Carsai LMS — ROADMAP

> **Este ficheiro é o TODO vivo do projecto.** Sempre que itens são concluídos, novos itens são adicionados.
> This file is the living TODO of the project. Whenever items are completed, new items are added.

- **Produção:** https://carsailms.vercel.app
- **Repositório:** https://github.com/carsaimz/carsailms (privado)
- **Pacote Android:** `com.carsaimz.lms`
- **Stack:** Next.js + React · Supabase · Firebase · Vercel · Cordova (Android) · Electron (Windows) · CarsaiBot (IA)

---

## ✅ Concluído / Completed

### v2.48 — duração real dos cursos + carga horária (reporte do dono: "duração na trilha não combina com a do curso — há curso com apenas 8 mins") (2026-09-25)
- [x] **Causa raiz**: o campo `courses.duration` era lido de TRÊS maneiras — editor do admin "(min)", página do curso "h", trilha tratava como minutos → curso de 8 h aparecia como "8 min"
- [x] **Duração ≠ carga horária**: DURAÇÃO = tempo real do conteúdo, calculada da soma das aulas (idêntica em toda a plataforma); CARGA HORÁRIA = horas declaradas pelo formador/admin (campo existente, etiqueta corrigida para "Carga horária (horas)")
- [x] Página do curso: "Duração" calculada das aulas + "Carga horária: Xh" separada; trilha: duração real por curso e total, + carga horária total; view `paths_public` devolve `lesson_min`/`total_lesson_min`
- [x] Tema (decisão do dono): o ambiente não mudar a cor do texto foi considerado aceitável — "podemos deixar assim" (sem alteração)

### v2.47 — lote R completo: responsividade global, continuar no topo, progresso global, auto-avanço, +9 temas, conquistas com filtros (2026-09-25)
- [x] **Imagem da trilha nos detalhes quebrava a responsividade (reporte do dono)** — causa raiz: páginas como flex-items com `mx-auto` ficam com largura `fit-content` (min-content 450px > ecrã 390px); o wrapper de rotas força agora `w-full` em TODAS as páginas (scrollWidth 450→390, verificado em produção)
- [x] **"Continuar" no topo do painel do estudante** (lote R-1) + **progresso global** de todas as inscrições (R-3)
- [x] **Sala de aula**: auto-avanço para a aula seguinte após concluir + chip "Aula concluída" no estado feito (R-2; o falso "Sem permissão" ao concluir já tinha sido corrigido na v2.43 com recálculo server-side)
- [x] **+5 accents (Rosa/Dourado/Teal/Céu/Magenta) + 4 ambientes (Areia/Lavanda/Menta/Ardósia)** com variantes clara/escura (R-6)
- [x] **Conquistas: separadores Todas/Conquistadas/Bloqueadas** com contagens (R-9)
- [x] Itens do lote R já entregues antes: botão de inscrição em trilhas no celular (R-4, v2.45), e-mail de recuperação + admin muda senha (R-5, v2.43), página de formadores com estatísticas (R-7, v2.43), miniatura+categoria do blog (R-8, v2.43)

### v2.40 — capas de perfil (loja + upload VIP), cursos relacionados, prévia única, responsividade do curso (2026-09-23)
- [x] **Capa (banner) no perfil**: novo tipo `cover` na loja (4 capas gradiente iniciais + criação pelo admin com imagem/GIF ou gradiente); **utilizadores comuns escolhem/compram na loja**; **VIP activos, verificados e admin carregam a sua imagem ou GIF** (até 1,5 MB, GIF mantém animação) na edição do perfil; capa no cartão de identidade (todas as áreas) e no perfil público /u/; garantia por trigger SQL (`enforce_cover_upload`)
- [x] **Cursos relacionados abaixo do curso**: até 4 cartões — primeiro da mesma TRILHA, depois da mesma CATEGORIA — calculados no servidor no course_detail
- [x] **Prévia única de verdade**: aula marcada `is_preview` no editor (switch próprio, já separado do "Gratuita") ou, sem marca, a PRIMEIRA aula; aulas gratuitas deixaram de virar prévias automáticas; migração preserva cursos com uma única aula gratuita
- [x] **Responsividade da página do curso**: `grid-cols-1` base + `min-w-0` nas colunas + currículo com `flex-wrap` — fim do scroll horizontal no telemóvel (489px→390px); perfil público /u/ com espaçamento lateral próprio
- [x] **Logos do herói preenchem o círculo**: `object-cover` sem padding (fim dos "quadrados dentro de círculos")
- [x] **Fix**: equipar um cosmético desequipava os outros tipos (tag/moldura/capa desequipavam-se entre si) — agora só do mesmo tipo

### v2.39 — perfis públicos/@username, amizades, grupos de estudo com auditoria, voz nativa do chatbot, correcção de cartões no mobile (2026-09-23)
- [x] **Perfis públicos `/u/<username>`**: avatar, bio, emblemas, data de membro, contagem de amigos; cursos inscritos visíveis para **amigos aceites** (com aviso de privacidade para os restantes); @username editável no Perfil (validado no servidor, gerado automaticamente para contas existentes)
- [x] **Amizades**: adicionar por @username/nome, aceitar/recusar, reenviar após recusa, pedido mútuo aceita-se sozinho; amigos conversam directamente (contactos das DMs incluem amigos) e mencionam-se em grupos
- [x] **Grupos de estudo com auditoria completa**: grupos de formadores (adicionam os seus estudantes + amigos, validado no servidor), estudantes precisam de **VIP** para criar e só adicionam **amigos**; chat com polling, gestão de membros e trilha `group_audit` para dono/admin (criação/edição/entrada/remoção/saída/apagar mensagem)
- [x] **Menções @username**: `@username` em grupos e DMs destaca e notifica a pessoa mencionada (associação verificada no servidor)
- [x] **Voz do chatbot 100% nativa**: TTS por `speechSynthesis` (vozes do sistema, sem tokens), STT por Web Speech API / plugin cordova; rotas `/api/tts` + `/api/stt` removidas
- [x] **Correcção de cartões no mobile**: ícone empilha acima do texto, quebra por palavras em vez de letra a letra/reticências (StatCard em 6 dashboards)
- [x] **Correcções de CI**: build Windows — repository+author no desktop/package.json + `--publish never`; build Android — cordova 13 do próprio projecto (fix do exit code no Node 22)



### v2.38 — preview lessons, collaborator/sponsor sliders, recipient checklist, notification management, Discord, i18n language fixes (2026-09-23)
- [x] **Preview lesson per course**: one lesson marked as free preview, watchable by any visitor in a dialog (single-preview enforced in the editors)
- [x] **Collaborator slider in the hero** (beside the divider) + **sponsor slider before the footer** on Home/About — logos managed as base64 in Admin → Collaboration
- [x] **Recipient checklist** for notifications and email (searchable user list, select all/none) replacing manual typing
- [x] **Users delete / mark-read notifications** (per item + "delete read")
- [x] **Discord integration**: event mirror via webhook (payments, enrollments, certificates, posts, donations, announcements), public invite in the footer, test button and a standalone bot (`!carsai` commands)
- [x] **Release tags**: `tag-release.mjs` tags & pushes `v*` after deploys to trigger the build workflows
- [x] **i18n language fixes**: pt Spanish leftovers, sw Chinese leftovers, fr/de Arabic leftovers + stale 20/25% rates rewritten in all 8 languages (2164 keys, 0 missing)


### v2.37 — navegação restaurada, logo da marca, IA sem fallback local, slugs nos URLs, SEO por página (2026-09-22)
- [x] **FIX crítico de navegação**: desde a v2.35 todas as páginas ficavam presas no home (o URL mudava, a vista não) — o `initRouter` + sessão/definições foram restaurados no componente certo / critical routing fix (router init lost in v2.35)
- [x] **Logo do herói corrigido**: `/logo.svg` era o logótipo z.ai — o herói usa a marca oficial CARSAI LMS (`/logo.png`) e o SVG passa a ser marca vetorial própria (C + capa) / real platform logo in the hero
- [x] **Chatbot 100% IA**: CarsaiBrain deixou de responder — é só contexto (catálogo, gamificação, página actual, RAG); sem provedor disponível mostra erro claro traduzido / AI-only answers, CarsaiBrain context-only
- [x] **IA on-device removida** (downloads de ~100–350 MB que nunca terminavam): módulo, UI e chaves i18n apagadas / on-device AI removed
- [x] **Cadeia de provedores por env**: fallback automático ZAI_BASE_URL → OPENROUTER → GROQ → OPENAI → GEMINI (chat, quizzes e diagnóstico admin) / env-based provider fallback
- [x] **Slugs nos URLs**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/courses?cat=<slug>` (cartões e atalhos usam slug; `?id=` continua a funcionar) / slug-based URLs
- [x] **SEO por página**: título/descrição/imagem por URL (catch-all `generateMetadata`), OG real de cursos (`/api/thumb`) e posts com excerto + capa (`/api/cover` nova), canonical `/c/*` e `/b/*`, áreas com `noindex`, sitemap com as novas formas / per-page SEO with real previews
- [x] i18n: 1 nova + 10 removidas + 2 reescritas × 8 idiomas — 2112 chaves, 0 em falta

### v2.36 — rubricas nos trabalhos, PDFs offline + voz nativa (APK), cache alargada (2026-09-22)
- [x] **Rubricas nos trabalhos**: rubrica opcional no editor de aulas (até 10 critérios com pontos máximos) — a correcção passa a ter pontos por critério e **calcula a nota automaticamente** (0–100%) / assignment rubrics with auto-computed grade
- [x] **Decomposição da nota para o estudante**: entregas corrigidas mostram pontos por critério (`pontos/máx.` + barras) por baixo da nota final / rubric breakdown shown to the student
- [x] **PDF das aulas descarregável na web** (botão "Descarregar PDF") — e **offline na app Android** via `cordova-plugin-file` ("Guardar no dispositivo", estado por aula) / PDF download on web + offline save in the APK
- [x] **Voz do CarsaiBot na app nativa**: reconhecimento de fala nativo (`cordova-plugin-speechrecognition`) no idioma do widget; caminho WebView mantido como alternativa / native STT in the APK
- [x] **Cache de convidados alargada** a 8 vistas públicas (catálogo, trilhas, detalhe do curso, perfis públicos, blog, stats, ranking) com chaves por parâmetros / guest cache widened
- [x] **Índices para listagens grandes**: logs de actividade, progresso, inscrições / indexes for large listings
- [x] i18n: 14 chaves novas × 8 idiomas — 2121 chaves, 0 em falta

### v2.35 — certificados de trilha, push real (Web Push/VAPID), monitorização (2026-09-22)
- [x] **Certificados de trilha**: concluir todos os cursos publicados de uma trilha → cartão dourado em *As minhas trilhas* → pedido pago (auto + manual, taxa `path_cert_fee` 250 MT, 0 = grátis) emitido **no servidor na aprovação**; seriais `CARSP-…` verificáveis em `/verify` com o **tipo** (curso/trilha) / path certificates with public verification
- [x] **Push real (Web Push/VAPID)**: permissão, service worker `/sw.js`, subscrições guardadas no servidor, subs expiradas limpas (404/410); admin gera as chaves com um botão (sem terminal); FCM legado mantido para apps nativas / real browser push with VAPID
- [x] **Cartão "Ativar push"** nos cinco perfis por área / push opt-in card on all area profiles
- [x] **Monitorização de erros do cliente**: gancho global `onerror`/`unhandledrejection` → `/api/errors` (com limite, silencioso) → painel **Admin → Erros** (filtros, pilha, marcar resolvido, eliminar) / client error monitoring
- [x] **Monitorização de uptime**: `uptime.yml` faz ping ao `/api/health` a cada 15 min, abre/actualiza issue 🚨 em falha e fecha automaticamente na recuperação; `/api/health` reporta versão + latência da BD / uptime monitoring with auto-issues
- [x] i18n: 49 chaves novas × 8 idiomas — 2107 chaves, 0 em falta

### v2.34 — ferramentas, KYC completo, taxas 25–30% + materiais 15%, áreas /organisation e /partner, perfil por área (2026-09-22)
- [x] **Ferramentas com catálogo**: nome, descrição e ícone por ferramenta + 3 novas — **Conversor MZN↔USD** (taxa da plataforma), **Calculadora de notas** (média ponderada + nota no exame) e **Checklist de estudos** (prazos e progresso)
- [x] **KYC completo**: BI/Passaporte/Carta de condução (frente + verso), certificado + instituição, **CV**, **foto tipo passe**, nacionalidade — tudo base64 / complete KYC with every document in base64
- [x] **Revisão KYC inline**: o admin vê TODOS os documentos renderizados (imagens + PDFs, CV incluído), sem zip
- [x] **Área `/organisation/*`**: dashboard, membros, cursos, aulas, auditoria, comunicação/notificações, receitas, definições e perfil — shell teal próprio
- [x] **Área `/partner/*`**: anúncios com planos Grátis/Básico/Premium (1/5/15 activos, aplicados no servidor) + moderação, blog em rascunho, estatísticas; admin associa conta + plano
- [x] **Perfil por área**: `student/profile`, `instructor/profile`, `admin/profile`, `organisation/profile`, `partner/profile` (`/profile` redirecciona)
- [x] **Taxas (antes "comissões")**: cursos **25% verificado / 30% não verificado** (instituição: 15/20% + 10%, total 25/30%) · **materiais 15%** — editáveis no admin
- [x] i18n: 192 chaves novas + 15 actualizações × 8 idiomas — 2058 chaves, 0 em falta

### v2.33 — certificados pagos, mínimos de saque por verificação, conversão USD, logo no herói, últimos posts (2026-09-22)
- [x] **Certificados pagos (250 MT)**: concluir um curso mostra o cartão "Certificado disponível" (taxa configurável, 0 = grátis); pedido por provedores automáticos ou métodos manuais; **emitido no servidor quando o pagamento é aprovado** + notificação — corrigido também o bug silencioso de RLS que impedia qualquer emissão client-side / certificado pago com emissão no servidor
- [x] **Mínimo de saque por verificação**: **2 500 MT (verificado) / 5 000 MT (não verificado)** — imposto no servidor e mostrado na página de saques / mínimos por estado de verificação (pedido do dono)
- [x] **Conversão automática MZN→USD**: moeda por método (MZN/USD/ZAR/EUR), equivalente em USD mostrado no checkout e no Premium, taxa configurável pelo admin (`usd_mzn_rate`); montantes de Stripe/PayPal convertidos **no servidor** (corrigido o bug de cobrar MT como USD directo)
- [x] **Responsividade da página Premium**: triggers limitados + itens quebram nomes longos (nome + nº de conta) + popup nunca ultrapassa o ecrã / deixa de esticar a página lateralmente
- [x] **Logo no herói (preto/vermelho)**: marca Carsai com brilho vermelho no herói da página inicial
- [x] **Secção "Últimos posts"**: os 3 posts mais recentes abaixo dos cursos em destaque
- [x] i18n: 23 chaves novas × 8 idiomas — 1866 chaves, 0 em falta

### v2.32 — saques (payouts) com aprovação do admin, ganhos só no líquido (2026-09-22)
- [x] **Página de Saques (`/instructor/withdrawals`)**: cartões de saldo (disponível/em análise/já sacado), **gestor de métodos de pagamento** (M-Pesa/e-Mola/mKesh = carteiras auto; banco/outro = manual), método predefinido, pedido com mínimo + saldo guardado no servidor, histórico com estados / withdrawals page with payment methods and history
- [x] **Gestão de saques pelo admin (`/admin/withdrawals`)**: fila de pendentes com totais, filtro por estado, Aprovar / Recusar com motivo (o valor volta ao saldo) / Marcar como pago com referência — o formador é notificado em cada decisão / admin withdrawal management with notifications
- [x] **Ganhos só no líquido (esclarecimento do dono)**: a comissão da plataforma (20/25% independente · 10+10% instituição) é descontada antes do crédito — o formador só vê e levanta a parte líquida; Ganhos abre com "Disponível para saque" e mostra o líquido por inscrição / net-only earnings view
- [x] **Comissões de instituição levantáveis**: o dono da instituição levanta os 10% da instituição na mesma página / institution commissions withdrawable by the owner
- [x] i18n: 68 chaves novas × 8 idiomas (`wd.*` + corrigidas `c.approve`/`c.reject` em falta) — 1843 chaves, 0 em falta

### v2.31 — marketplace de materiais (MT), verificação KYC, instituições, comissões, filtros da loja, atalhos, Premium (2026-09-22)
- [x] **Marketplace de materiais em Meticais (MT)**: instituições e formadores submetem livros/manuais/slides/exercícios à venda (MZN); estudantes compram com comprovativo M-Pesa/e-Mola/transferência; admin aprova; descarrego seguro (`/api/file`) desbloqueado após aprovação / materials marketplace with manual payment in MZN
- [x] **Verificação de formadores (KYC)**: submeter BI/certificado/diploma → revisão do admin → **selo Verificado** em toda a UI + notificação; limitações de não verificados: comissão 25%, só materiais gratuitos / KYC verification with badge and unverified limitations
- [x] **Instituições**: criar (dono) ou pedir para entrar; o dono aprova membros; admin verifica/suspende instituições; o perfil público mostra a instituição / institutions with owner, join requests and admin verification
- [x] **Repartição de receitas (comissões)**: livro `earnings_ledger` em cada pagamento/venda aprovada — independentes 20%/25% (verificado/não verificado); formadores de instituição: plataforma 10% (+5% se não verificado) + instituição 10%, que paga o formador; líquido do formador + relatório de Comissões do admin / revenue split with report
- [x] **Mais filtros na loja**: forma (pílula/arredondada/quadrada/hexágono/escudo/anel), só GIF, intervalo de preço, novidades, limpar filtros / shop shape/GIF/price-range/newest filters
- [x] **Atalhos de teclado**: ? abre a ajuda; d/c/m/l/n/p navegam; / ou Ctrl+K pesquisa — sem interferir com a escrita / global keyboard shortcuts
- [x] **Premium actualizado (pedido do dono)**: 1 curso à escolha + cupão com 5 usos a 50% de desconto (configurável) / Premium benefits: 1 course + 5-use 50% coupon
- [x] **Polish das tabelas**: cabeçalho destacado, zebra, hover / table header + zebra polish
- [x] i18n: 203 chaves novas × 8 idiomas (materiais/KYC/instituições/comissões/atalhos/filtros) — 1775 chaves, 0 em falta

### v2.30 — tabelas a sério, limpeza de registos, diagnóstico IA, abas mobile, QuillJS nos anúncios, perfil por área, i18n (2026-09-21)
- [x] **Tabelas a sério**: células com largura mínima (fim do texto quebrado a cada 1-2 letras), scroll horizontal nos cartões e bordas claras em todas as células (linhas e colunas) / proper tables with min-width cells and clear borders
- [x] **"Limpar conversas"/"Limpar registos" corrigido**: o DELETE passa a levar sempre um WHERE — acabou o erro "DELETE requires a WHERE clause" / log clearing always sends a WHERE filter
- [x] **IA com diagnóstico**: modelo por omissão de cada provedor (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) — corrigido o "nenhum provedor configurado" mesmo com provedor definido; o erro da geração de perguntas indica o motivo real (HTTP); chave do painel tentada na API pública da Z.ai / per-provider default models + real error reasons
- [x] **Abas quebram em linhas no mobile** em vez de estourarem o ecrã / tabs wrap into rows on mobile
- [x] **QuillJS nos anúncios**: tipos Texto e HTML usam o editor enriquecido; pré-visualização e slot público renderizam formatado; anúncios antigos continuam a funcionar / rich-text editor for text/HTML ads
- [x] **Perfil por área**: estudante (cursos/progresso/cosméticos/colecções), formador (estatísticas de docência, próprios cursos, inscrições recentes) e admin (números da plataforma, 9 atalhos de administração, cartão de segurança) — blocos partilhados em `profile-shared.tsx` / distinct profile pages per role
- [x] **Buracos de i18n fechados**: `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` traduzidos ×8; selos coloridos por tipo de notificação / dynamic-key translations

### v2.29 — Jitsi embutido, modal de notificações, loja em abas + filtros, perfil enriquecido, thumbnails (2026-09-21)
- [x] **Embed nativo do Jitsi**: cada aula ao vivo tem uma sala Jitsi embutida — botão "Abrir sala" no formador, estudantes entram incorporados pela página Ao vivo e pela sala da aula; sala privada automática quando não há link externo; Meet/Zoom/Teams continuam a abrir fora / native Jitsi embed for live classes
- [x] **Modal de detalhes das notificações**: clicar abre um modal (tipo, título, mensagem completa, data) com o botão "Abrir link anexado" (externo → nova janela, interno → navega); abrir marca como lida / notification details modal
- [x] **Loja em abas com cosméticos únicos + filtros**: abas Tags / Molduras / VIP com barra de filtros por aba — pesquisa, categoria, raridade, ordenação (preço ↑/↓, raridade), só animados, só possuídos, com pontos suficientes / shop tabs with filters
- [x] **Perfil enriquecido**: identidade com cosméticos equipados + VIP + ranking, cartões de estatísticas, "Os meus cosméticos" com equipar/desequipar, cursos inscritos com progresso e estados, "Colecções" (certificados + verificação, medalhas) / rich profile page
- [x] **Categorias de cosméticos**: novo campo `category` nos itens da loja a alimentar o filtro; itens semeados categorizados (idempotente) / cosmetic categories
- [x] **Thumbnails dos cursos sem cortes**: capa mais alta (16:10) com a imagem inteira (object-contain) sobre fundo desfocado da própria imagem (cartões + herói do curso) / thumbnails no longer cropped
- [x] i18n: 37 chaves novas × 8 idiomas — 0 em falta; schema v2.29 (shop_items.category)

### v2.28 — Formador: páginas Aulas, Avaliações e Ao vivo + página Ao vivo do estudante (2026-09-21)
- [x] **Página "Aulas" do formador**: gestão directa de aulas por curso (adicionar/editar/reordenar/apagar, todos os tipos incl. ao vivo) sem passar pelo editor de curso / dedicated cross-course lessons page
- [x] **Página "Avaliações" do formador**: separadores Quizzes (builder completo) e Trabalhos (prazos, entregas pendentes, correcção directa) / instructor assessments hub
- [x] **Página "Ao vivo" do formador**: agendamento rápido, próximas/terminadas, copiar link, editar e "Avisar alunos" (notificação in-app a todos os inscritos) / live-classes manager with student notifications
- [x] **Página "Ao vivo" do estudante**: aulas ao vivo dos cursos inscritos — a decorrer com entrada directa, próximas com contagem decrescente e Google Calendar / student live page
- [x] **Correcções de permissões**: formador já consegue editar perguntas de quizzes existentes (curso resolvido por quiz_id/lesson_id/id na política do `/api/data`); datas agendadas já não são apagadas ao regravar sem alterações
- [x] i18n: 25 chaves novas × 8 idiomas — 0 em falta

### v2.25 — Checkout de matrícula, perfil público do formador, progressão de aulas, Cordova + app Windows (2026-09-21)
- [x] **Checkout de matrícula**: "Inscrever-se" em curso pago leva à página de checkout (resumo + cupom/bolsa + total); métodos automáticos vão directo ao provedor e voltam como aprovados/cancelados; métodos manuais ficam pendentes até enviar o comprovativo / enrollment checkout flow
- [x] **Perfil público do formador**: clicar no nome do formador no curso ou no cartão abre página pública com bio, avatar, estatísticas e cursos publicados (vista `instructor_public`) / public instructor profile
- [x] **Progressão sequencial de aulas**: cadeados na lista, "Seguinte" bloqueado até concluir, deep-links corrigidos e validação server-side no `lesson_progress` / sequential lesson progression (server-enforced)
- [x] **Vídeo concluído automaticamente a 100%**: YouTube (postMessage infoDelivery) e vídeos directos (timeupdate) / video auto-complete
- [x] **Wizard com ambiente**: preenche credenciais do `.env`/Vercel, chips de detecção e "Aplicar schema" server-side (`SUPABASE_DB_URL` ou Management API) — sem SQL Editor / wizard env integration
- [x] **Sidebar pública com ícones + mais opções**: ícones em todas as entradas, termos/privacidade adicionados, versão visível / sidebar icons
- [x] **App Windows (Electron)**: instalador NSIS + portátil no workflow `windows-build` / Windows desktop app
- [x] **Capacitor → Cordova**: config.xml, plugins nativos, ícones android por densidade, workflow android-build reescrito / Cordova migration
- [x] **Overflow/responsividade**: overflow-wrap global, tabelas com scroll horizontal, conteúdo rico limitado aos cards / overflow fixes
- [x] **Documentação bilingue separada**: README/CHANGELOG/ROADMAP/CONTRIBUTING/CONDUCT/INSTALAÇÃO/BACKUP em `*.md` (EN) + `*.pt.md` (PT), README novo com badges / docs split
- [x] **Nota de projecto**: rodapé e docs deixam claro que Carsai Mozambique/LMS/CarsaiDev não são empresas — projecto independente / independent-project note
- [x] i18n: 29 chaves novas × 8 idiomas — 1430 × 8, 0 em falta


### v2.24 — MFA/TOTP admin, rate limiting distribuído, backup, sugestões com prazos (2026-09-21)
- [x] **MFA para admins (P4)**: aba **Segurança** nas Configurações com activação TOTP (QR + chave manual + código de 6 dígitos); o login passa a exigir o **código da aplicação autenticadora** quando activo (2.º passo dedicado, cookie de pré-sessão curto e assinado); operações sensíveis do gestor de BD (SQL, criar/editar/apagar, backup) exigem a verificação (AAL2) / admin TOTP MFA end-to-end
- [x] **Rate limiting distribuído (P4)**: RPC atómica `rate_limit_hit` no Postgres com contadores partilhados entre instâncias serverless; aplicada em auth, recuperação, checkout, chat, loja e editor SQL; *fallback* em memória / distributed rate limiting
- [x] **Backup automático/exports + runbook (P4, parte)**: cartão "Backup completo" no gestor de BD exporta todas as tabelas em JSON (1000 reg/tabela); runbook `docs/BACKUP-RESTAURO.md` com restauro parcial/total e checklist / full JSON backup + restore runbook
- [x] **Medalhas por avaliação de formadores (P2)**: medalha automática "Crítico Construtivo" na primeira avaliação de um curso / automatic first-review badge
- [x] **Sugestões proactivas: prazos (P3, parte)**: "Sugestões para hoje" mostra trabalhos com entrega nos próximos 7 dias e aulas ao vivo agendadas (vista `student_deadlines`) / deadline suggestions
- [x] **Testes E2E no pipeline (P4, parte)**: workflow `smoke` (GitHub Actions) — versão no rodapé, páginas públicas e APIs após cada deploy + diariamente / production smoke tests in CI
- [x] i18n: 26 chaves novas × 8 idiomas — 1401 chaves × 8, 0 em falta

### v2.23 — Assinatura Premium, Bolsas por mérito, IVA nas facturas (2026-09-21)
- [x] **Assinatura Premium (P5)**: página pública `/premium` com planos mensal/anual e benefícios; checkout automático (Stripe/PayPal/M-Pesa/e-Mola) **e** transferência manual com comprovativo; preços definidos no servidor (Configurações → Pagamentos); aprovação estende `vip_until` com idempotência + notificação; assinantes inscrevem-se **grátis** em cursos pagos (badge "Incluído no Premium" no curso, botão directo nos pagamentos) / premium subscription end-to-end
- [x] **Bolsas por mérito (P1)**: regras admin (`/admin/merit`) com desconto % ou inscrição grátis por pontos, ofensiva e cursos concluídos; âmbito todos/curso + janela de datas; avaliação e aplicação **server-side** (desconto automático no pagamento; inscrição grátis directa); badge no curso e testador de elegibilidade no admin / merit scholarships
- [x] **Guard de cursos pagos**: inscrição por API em curso pago exige pagamento aprovado, Premium activo ou bolsa grátis — fecha buraco de acesso antigo / paid-course enrolment guard
- [x] **IVA nas facturas**: nome + taxa do imposto nas Configurações; `issue_invoice` com snapshot e breakdown com imposto incluído (subtotal + imposto + total) na página da factura / tax-inclusive invoices
- [x] i18n: 73 chaves novas × 8 idiomas — 1375 chaves × 8, 0 em falta

### v2.22 — Matrícula em lote, pré-requisitos rígidos, facturas (2026-09-21)
- [x] **Matrícula em lote institucional** (P5): cola a lista de e-mails e inscreve todos no curso — quem já tem conta é inscrito, quem não tem recebe **conta criada automaticamente** com palavra-passe temporária e **link de configuração de acesso** copiável; convite por e-mail brandido com SMTP; relatório por e-mail + registo em `activity_logs`; disponível ao admin (todos os cursos) e ao formador (próprios cursos) em `admin/bulk-enroll` e `instructor/bulk-enroll` / bulk enrollment for schools & companies
- [x] **Pré-requisitos rígidos em trilhas** (P2): interruptor "Modo sequencial" no admin; bloqueio por cadeado no detalhe da trilha e nas "Minhas trilhas"; **reforçado no servidor** — inscrição no curso seguinte é recusada até concluir os anteriores / rigid sequential prerequisites, server-enforced
- [x] **Facturas automáticas** (P1): número fiscal sequencial por ano (INV-2026-000123) emitido na aprovação de pagamentos e doações (manual e automática), snapshot fiscal da organização; página `/invoice` com impressão PDF; botões "Factura" no estudante/admin; dados de facturação (organização/NIF/endereço) em Configurações → Pagamentos / fiscal invoices end-to-end
- [x] **Cache nas listagens públicas** (P4, parcial): `courses_public` e `paths_public` de convidados servidos de cache em memória (TTL 60s) / guest-view caching
- [x] i18n: 45 chaves novas × 8 idiomas — 1302 chaves × 8, 0 em falta

### v2.20 — Editor SQL no gestor de BD, OAuth Google/GitHub, CTAs para logados (2026-09-20)
- [x] **Editor SQL** (Admin → Base de Dados): executa consultas sem sair da plataforma — divisor de instruções próprio (strings, dollar-quotes, comentários), resultados em tabela (SELECT até 500 linhas), OK para DDL/DML, para no primeiro erro, Ctrl+Enter, última consulta guardada; segurança em dupla barreira (`exec_sql` SECURITY DEFINER com guard do papel do JWT + REVOKE/GRANT service_role, API só-admin com rate-limit e auditoria em `activity_logs`) / SQL editor in the admin DB manager
- [x] **Entrar com Google e GitHub**: botões com logótipos oficiais na autenticação, **visíveis só quando o provedor está activado no Supabase** (deteção via `/auth/v1/settings`); validação server-side do token + auto-criação de perfil + sessão httpOnly; preserva o redirect e reporta erros do provedor / Supabase OAuth with provider gating
- [x] **CTAs para utilizadores logados**: hero "Ir para a área do estudante/formador/administração" e "Começar agora" → "Explorar cursos" (home + virar-formador); zero botões de login/registo com sessão iniciada / logged-in CTA replacements
- [x] **FIX i18n**: chave crua `ad.chatbotLog` (Registo do bot) traduzida nos 8 idiomas; auditoria de uso reforçada para navs (`{ key: 'x.y' }`) — 1209 chaves × 8, 0 em falta / raw key fixed

### v2.19 — Notificações em todas as áreas + Mensagens com elegibilidade (2026-09-19)
- [x] **Página de notificações em cada área**: estudante, formador (nova) e admin; não lidas com destaque, "marcar todas como lidas", clique navega pelo link; sino do header aponta sempre à página da área / per-area notifications
- [x] **Envio com e-mail + push**: formulário admin (todos / por cargo / utilizador), fan-out in-app com leitura individual, e-mail brandido no idioma de cada destinatário (SMTP + toggle global), push **FCM-ready** (`push_tokens` multi-dispositivo + envio implementado, activa com a server key) / notifications with per-language email + FCM-ready push
- [x] **Auditoria de envio**: aba Enviadas com criador, destinatário e canais entregues (`emailed_at`/`pushed_at`) / send audit trail
- [x] **Mensagens restritas por inscrição**: estudante ↔ formadores dos seus cursos; formador ↔ alunos inscritos; validação no servidor (`/api/data`) e na vista `chat_contacts`; avatares nas conversas / enrollment-based chat
- [x] **Moderação admin**: `admin/messages` lista todas as conversas, auditoria read-only, apagar mensagens/conversas; o admin não inicia chats / admin moderation console
- [x] **FIX crítico**: deletes da UI falhavam desde a v2.0 (`payload !== undefined` no executor) — cursos, aulas, quizzes, categorias, cupons, posts, etc. voltaram a eliminar / all UI deletes restored
- [x] **FIX segurança**: leitura de conversas alheias por id e updates de notificações de outros utilizadores encerrados / access holes closed
- [x] i18n: 29 chaves novas × 8 idiomas — 1181 chaves × 8, 0 em falta

### v2.18 — Pagamentos automáticos, Loja, Anúncios, RAG de ficheiros, Ambientes (2026-09-19)
- [x] **Pagamentos automáticos + manuais** (roadmap P1 parcial ✓): clientes REST próprios para **Stripe** (Checkout), **PayPal** (Orders v2), **M-Pesa** (Vodacom OpenAPI C2B push + consulta) e **e-Mola** (Movam configurável); cadeia checkout → confirm/webhook aprova e inscreve automaticamente; métodos manuais (transferência + comprovativo) mantidos; doações com **Buy Me a Coffee, Ko-fi, GitHub Sponsors e Patreon** + checkout automático / Stripe, PayPal, M-Pesa, e-Mola clients + donation support links
- [x] **Loja de tags, molduras e VIP comprada com pontos**: `/student/shop` (saldo, catálogo por tipo, raridades, equipar) + `/admin/shop` (CRUD + atribuição manual); VIP com badge dourado / points-based cosmetics shop
- [x] **Tags e molduras em todo lugar**: moldura-anel no avatar (sidebars, leaderboard) e tag equipada junto ao nome / equipped cosmetics everywhere
- [x] **Anúncios em base64** (HTML/JS/texto/imagem/vídeo) com placements (home/cursos/blog/dashboards) e gestão `/admin/ads` com preview / ads system
- [x] **RAG de ficheiros**: upload PDF (unpdf)/TXT/MD na base de conhecimento do CarsaiBot / knowledge base file uploads
- [x] **Relatórios PDF** (roadmap P4 ✓): `/admin/reports` com KPIs e exportação via impressão / PDF reports
- [x] **Legendas VTT no player** (roadmap P2 parcial ✓): `lessons.subtitles` + `<track>` em vídeos directos + upload `.vtt` no editor de aulas / player captions
- [x] **Ambientes (temas que mudam o fundo)**: Clássico, Creme, OLED, Oceano, Floresta, Cereja — em ambos os modos / theme looks
- [x] **Ícone da marca transparente e theme-aware**: favicon SVG (preto no claro/vermelho no escuro), PWA transparente, iOS/APK com base branca (correcção do fundo preto) / transparent brand icons
- [x] i18n: 140 chaves novas × 8 idiomas — 1152 chaves × 8, 0 em falta

### v2.17 — Trilhas de aprendizagem, áreas por cargo, RAG institucional (2026-09-19)
- [x] **Trilhas de aprendizagem end-to-end** (roadmap P2 ✓): tabelas `learning_paths`/`learning_path_items`/`learning_path_enrollments`; catálogo público `/paths` + detalhe com passos numerados `/path?id=…`; página do estudante `/student/paths` com progresso (cursos concluídos / total) e "Continuar" para o próximo curso; gestão admin `/admin/paths` com CRUD, adicionar/remover/reordenar cursos (↑/↓); inscrição dá +10 pontos; slug automático; navegação no menu público, ⌘K, estudante e admin / learning paths with progress tracking
- [x] **Áreas restritas por cargo**: formador já não entra na área do estudante nem estudante na do formador — redirecção para o painel da própria conta; admin mantém acesso total / strict role-based area guards
- [x] **Modais responsivos**: corrigida a largura dos diálogos (o `sm:max-w-lg` do base espremia todos em desktop), `max-h` com `dvh` + scroll (inclui teclado móvel); modal de edição de utilizador empilha no mobile / dialog responsiveness fixed
- [x] **RAG institucional** (roadmap P3 ✓): "Indexar tudo" indexa também páginas do site (sobre/termos/privacidade/virar formador) e artigos do blog como chunks `source='page'` / institutional + blog RAG
- [x] i18n: 46 chaves novas × 8 idiomas — 1012 chaves × 8, 0 em falta

### v2.16 — Admin: edição completa (2026-09-19)
- [x] Utilizadores: edição completa (nome, email, telefone, bio, perfil, estado) + ajuste manual de pontos (delta ± via `add_points`, auditado)
- [x] Cursos: diálogo de edição completo (título, descrições com Quill, categoria, formador, preços, moeda, duração, nível, idioma, estado, grátis, destacado, thumbnail)
- [x] Aulas: nova página `admin/lessons` — CRUD de TODAS as aulas com filtro por curso e Quill completo
- [x] Avaliações: nova página `admin/quizzes` — CRUD de TODOS os quizzes reusando o QuizBuilder (banco de perguntas + IA)
- [x] Gestão de BD: editar e criar registos (formulários por tipo, base64 com "limpar", auditado em activity_logs)
- [x] i18n: 30 chaves novas × 8 idiomas — 962 chaves × 8, 0 em falta

### v2.15 — Qualidade e editores (2026-09-19)
- [x] QuillJS (Quill 2) em toda a plataforma: admin completo, formador standard, resto limitado; imagens base64; tema claro/escuro
- [x] Avatar com foto em toda a plataforma (UserAvatar: sidebar pública, sidebars de área, header, CarsaiBot)
- [x] Chatbot: API key do painel usada no provider Z.ai (api.z.ai/api/paas/v4); diagnóstico "Testar ligação" (cadeia de provedores com latência/erro); logs de falhas
- [x] i18n auditado: descrição do rodapé completa (f.desc), /t/[id] traduzida, labels hardcoded removidos, 932 chaves × 8 sem falhas

### v1.x — Fundação
- [x] Plataforma LMS completa (cursos, aulas, quizzes, inscrições, progresso)
- [x] Áreas: Estudante, Formador, Administrador
- [x] Pagamentos locais (M-Pesa, e-Mola, M-Kesh, transferência) com comprovativo
- [x] Certificados com código de verificação único
- [x] Blog, contactos (tickets), mensagens, notificações
- [x] PWA instalável + APK Android via Capacitor (GitHub Actions, sem PC)
- [x] i18n: pt, en, es, fr, de, ar (RTL), sw, zh
- [x] CI/CD: 11+ workflows (CI, deploy Vercel, Supabase, releases APK/AAB, dependabot, PR management)

### v2.0 — Instalação e marca
- [x] Wizard de instalação `/wizard` (sem PC): Supabase, admin, site, Firebase, Vercel
- [x] Logos oficial (vermelho/preto) em toda a plataforma + ícones PWA
- [x] Contas demo removidas em v2.4 (ver abaixo)

### v2.1 — IA
- [x] CarsaiBot (chatbot IA) com multi-provedor: Z.ai, OpenAI, Groq, OpenRouter, Gemini, custom
- [x] Contexto da página actual injectado no system prompt (a IA lê o ecrã do utilizador)
- [x] Fallback em cadeia: SDK → variáveis de ambiente → resposta local com contexto do banco

### v2.2 — Conteúdo e conformidade
- [x] Termos, Privacidade e Sobre melhorados, bilingues e editáveis pelo admin
- [x] "Powered by CarsaiBot" no widget de IA

### v2.3 — Comunidade e dados reais
- [x] Página de **Depoimentos** com submissão pública + aprovação no admin
- [x] Página de **Parcerias** (parceiros, apoios, financiamento) + candidatura pública + gestão no admin
- [x] Página de **Doações** (total angariado, objectivo, comprovativo, confirmação no admin)
- [x] Chatbot renderiza **Markdown** (tabelas, listas, código)
- [x] Remoção do "(carsaimz)" da UI (usado apenas como username nas redes sociais)
- [x] Redes sociais no footer (Facebook, Instagram, YouTube, GitHub, LinkedIn, X, TikTok, WhatsApp, Telegram) com campos no admin
- [x] Zero mock: todo o conteúdo vem do banco (estatísticas reais, estados vazios controlados)

### v2.4 — Temas, produção e ferramentas
- [x] **Modo escuro + temas**: claro/escuro/sistema + 5 cores de destaque (Carsai Red, Ocean, Forest, Royal, Mono), persistentes, sem flash
- [x] **Botões legíveis**: primária = vermelho da marca (texto branco) nos dois modos; botões outline em fundos escuros corrigidos
- [x] **Zero referências demo**: contas demo, dados demo e modo demo removidos — só produção
- [x] **Vercel primeiro**: wizard começa pelo token da Vercel e sincroniza automaticamente as credenciais Supabase como variáveis de ambiente; workflow `vercel-env-sync` para CI
- [x] **Chatbot renderiza HTML** (além de Markdown), sanitizado (scripts removidos)
- [x] **Social defaults com username carsaimz** nos ícones do footer (admin pode substituir)
- [x] **Logo vermelho como ícone principal** (fundo branco — legível em claro e escuro)
- [x] **Página Ferramentas**: Pomodoro, Flashcards, Notas rápidas (local) + Verificação pública de certificados (banco real)
- [x] i18n das novidades nos 8 idiomas

### v2.5 — SEO, pesquisa, segurança e relatórios
- [x] **SEO**: robots.txt + sitemap.xml dinâmicos (cursos publicados) + JSON-LD (EducationalOrganization, WebSite, Course) + **páginas SSR por curso** em `/c/[slug]` com metadata OG/Twitter e CTA para a app
- [x] **Command Palette (⌘K / Ctrl+K)**: pesquisa global de cursos (banco real) + navegação rápida por páginas e conta; botão de pesquisa no header
- [x] **Rate limiting** nas APIs públicas: chat 20/5min, auth 30/5min, verify 60/min, data 300/min, settings 120/min, installer 60/min (429 com Retry-After)
- [x] **QR code nos certificados**: cada certificado tem QR que abre `/tools?verify=SERIAL` — a página Ferramentas verifica automaticamente (deep-link)
- [x] **Exportação CSV no admin**: Utilizadores, Pagamentos e Certificados (UTF-8 BOM, separador `;` amigável para Excel)
- [x] i18n das novidades nos 8 idiomas (cp.*, ad.exportCsv, st.qr*)

---

### v2.6 — URLs reais, e-mail SMTP e ícones da app
- [x] **URLs reais (sem `/#/`)**: navegação por History API — `/courses`, `/admin`, `/student/dashboard`, …; catch-all `[[...slug]]`; links antigos `/#/rota` são convertidos automaticamente (QR codes e partilhas continuam a funcionar); sitemap/robots/JSON-LD actualizados
- [x] **i18n 100%**: 652 chaves nos 8 idiomas — preenchidas as 128 chaves que faltavam em Espanhol (Sobre, Virar Formador, Contacto, Termos, Privacidade); script `scripts/i18n-check.ts` verifica completeness
- [x] **E-mails oficiais**: geral `carsaimozambique@gmail.com` e suporte `suporte.carsaimz@gmail.com` (contacto, footer, termos, privacidade, CarsaiBot)
- [x] **SMTP + notificações automáticas**: nodemailer; config no admin (Configurações → Email) com fallback para env `SMTP_*`; e-mails automáticos de boas-vindas, pagamento aprovado/rejeitado, certificado emitido, inscrição, ticket recebido/respondido, doação confirmada, candidatura de parceria — templates com a marca Carsai
- [x] **Envio manual de e-mails**: página admin Email — destinatários (todos / por perfil / lista personalizada), editor rich-text, teste SMTP; log de envios no diário de actividade
- [x] **Ícones da app Android**: assets gerados para `@capacitor/assets` a partir dos ícones do repo `carsailms-app` (logo Carsai sobre gradiente); workflow Android gera ícones/splash automaticamente
- [x] i18n das novidades nos 8 idiomas (em.*)

### v2.7 — Recuperação de palavra-passe, e-mails no idioma do utilizador e slugs garantidos
- [x] **Recuperação de palavra-passe**: "Esqueceu a palavra-passe?" envia link por e-mail; página `/reset-password?token=…` com confirmação; tabela `password_resets` (hash SHA-256, expira em 1 h, uso único, tokens anteriores invalidados); rate limit dedicado 5/15 min
- [x] **E-mails no idioma do utilizador**: preferência em `profiles.preferences.language`, sincronizada automaticamente ao mudar o idioma na UI (e adoptada em novos dispositivos); todos os templates traduzidos nos 8 idiomas; e-mails para a equipa mantêm-se em PT
- [x] **Slug automático**: API gera slug único a partir do título (cursos/posts/categorias), normaliza acentos, resolve colisões (-2, -3); migração SQL preenche slugs vazios; `/c/[slug]` aceita também id como fallback
- [x] i18n das novidades nos 8 idiomas (au.* recuperação)

### v2.8 — Gamificação, blog SSR e perfis de formadores
- [x] **Gamificação completa**: pontos automáticos e idempotentes por acção verificada (lição +10, quiz +25, inscrição +5, curso concluído +100, certificado +50, avaliação +15) via `points_ledger` + RPC `add_points`/`check_badges`; tabelas `user_points`, `badges`, `user_badges` com RLS
- [x] **8 medalhas automáticas**: primeira lição, primeiro quiz, primeiro curso, primeiro certificado e limiares de 100/500/1000/2500 pontos (auto-award configurable pelo admin)
- [x] **Página /student/leaderboard**: top 50 com medalhas 🥇🥈🥉, destaque do utilizador, badges conquistadas, actividade recente e tabela "como ganhar pontos"; cartão de pontos no painel do estudante
- [x] **Admin de gamificação** (`admin/gamification`): estatísticas, CRUD de medalhas, atribuição manual a estudantes, top 10 e últimas pontuações
- [x] **Blog SSR `/b/[slug]`**: JSON-LD Article, canonical, OG/Twitter, fallback por id, posts no sitemap.xml; CTA para a app
- [x] **Perfis de formadores `/t/[id]`**: JSON-LD Person + OfferCatalog, bio/avatar/cursos publicados ligados a `/c/[slug]`; nome do formador na página do curso liga ao perfil
- [x] i18n das novidades nos 8 idiomas (53 chaves gm.*/ad.gam*/n.leaderboard)

### v2.9 — Banco de perguntas, streak diário e CarsaiBot com streaming
- [x] **Banco de perguntas reutilizável**: tabela `question_bank` (RLS por formador + admin); botão "Guardar no banco" em cada pergunta do editor de quiz; diálogo "Importar do banco de perguntas" com pesquisa, filtro por dificuldade, selecção múltipla e eliminação
- [x] **Streak de estudo**: RPC `touch_streak` alimenta dias seguidos a estudar (idempotente por dia) ao concluir lição/quiz; bónus idempotentes nos marcos 3/7/14/30 dias (+10/+30/+50/+100); 4 medalhas automáticas de constância; banner com recorde pessoal no leaderboard; 🔥 no leaderboard público; stats de streak no admin
- [x] **CarsaiBot com streaming**: `/api/chat` responde por SSE (`stream:true`); widget renderiza token a token; streaming real para OpenAI-compatíveis + Gemini; SDK Z.ai e fallback local em bloco único; fallback automático para JSON
- [x] **CarsaiBot na Command Palette**: "Perguntar ao CarsaiBot" no ⌘K abre o widget (evento `carsai:open-chat`)
- [x] **hreflang**: sitemap.xml com `x-default` + 8 idiomas via `?lang=`; a app aplica `?lang=xx` e limpa o parâmetro
- [x] i18n das novidades nos 8 idiomas (21 chaves qb.*/cp.askBot/gm.streak*/ad.gamStreaks) — 739 chaves × 8, 0 em falta
- [x] CI: Dependabot GitHub Actions merged (upload-artifact v7, first-interaction v3, send-mail v21, setup-node v7)

### v2.9.1 — Autenticação: sessão persistente e redirect por role *(hotfix)*
- [x] **Auto-reparação de utilizadores "fantasma"**: linha `profiles` criada automaticamente no login e em qualquer verificação de sessão quando falta (causa raiz de "login aceite mas continuo desligado" — bounce infinito para /auth)
- [x] **Redirect automático por role na /auth**: visitar a página de autenticação com sessão iniciada leva directamente à área da conta (admin/formador/estudante); retry de sessão ao abrir a página
- [x] **Redirect pós-login robusto**: perfil da resposta do login usado de imediato + fallback pelo cookie + erro claro em último caso; toast "Sessão iniciada ✓"
- [x] **Rota pretendida preservada**: RoleGuard guarda `?redirect=` e o login devolve o utilizador à rota original (se compatível com o role)
- [x] **Registo com confirmação de e-mail**: aviso "Confirme o seu e-mail" em vez de falso sucesso
- [x] i18n: 6 chaves novas nos 8 idiomas — 745 chaves × 8, 0 em falta

### v2.10 — Desafios semanais, painel CarsaiBot, player melhorado e paginação
- [x] **Desafios semanais**: 3 objectivos fixos (3 lições +50, 5 lições +80, 2 quizzes +40) com bónus idempotentes por semana (RPC `claim_challenges`, acção `challenge` no ledger); auto-claim após lição/quiz e ao abrir a página; secção com barras de progresso na gamificação
- [x] **Painel de conversas do CarsaiBot**: tabela `chat_logs` + logging fire-and-forget em `/api/chat` (JSON e streaming); página `admin/chatbot` com stats, pesquisa e conversa completa — roadmap P3 concluído
- [x] **Player melhorado**: velocidade 0.75×–2× (YouTube IFrame API) + marca de água com e-mail do aluno — roadmap P2 parcial (velocidade, marca de água)
- [x] **Paginação incremental**: catálogo público (9/page) e logs admin (50/page) com "Carregar mais" — roadmap P4 parcial
- [x] E-mail de suporte oficial: `carimosaidempinda@gmail.com` (contacto: `carsaimozambique@gmail.com`)
- [x] i18n: 23 chaves × 8 idiomas — 768 chaves × 8, 0 em falta

### v2.11 — Shells próprios por área (offcanvas) + controlo avançado: analíticas e base de dados
- [x] **Header e sidebar próprios por área**: admin (vermelho), formador (violeta) e estudante (laranja) deixam de partilhar o header público — cada área tem o seu header fixo com identidade (chip da área, gradiente temático, notificações, ⌘K, tema, idioma, menu de utilizador) e a sua sidebar com navegação da área / dedicated per-area header + sidebar with distinct identity
- [x] **Sidebar offcanvas**: no mobile a sidebar desliza sobre a página (overlay + Escape + bloqueio de scroll); no desktop é estática; fecha ao navegar / offcanvas slide-in sidebar on mobile
- [x] **Áreas sem header/rodapé públicos**: rotas student/*, instructor/*, admin/* e perfil renderizam exclusivamente o shell da área (público mantém header+footer); sala de aula e editor de cursos também dentro do shell
- [x] **Página de Analíticas** (`admin/analytics`): KPIs (utilizadores, novos 30d, inscrições, receita, certificados, sequências activas), gráfico de atividade de 30 dias (recharts), receita por mês, utilizadores por perfil, top 10 cursos, pagamentos por método, média de quizzes, doações e uso do CarsaiBot / full analytics dashboard with charts
- [x] **Gestão de base de dados** (`admin/database`): 37 tabelas da whitelist com contagem de registos, browse paginado (25/página), pesquisa em colunas de texto, exportação CSV (5000 linhas), eliminação de registos com confirmação (tabelas sensíveis só-leitura); API `/api/admin-db` service-role com log de operações / admin database browser with search, CSV export and row delete
- [x] **Perfil com shell da área da conta** + formador já consegue aceder ao próprio perfil (bug de bounce corrigido)
- [x] i18n: 45 chaves novas × 8 idiomas — 813 chaves × 8, 0 em falta

### v2.12 — Cupons end-to-end, IA no editor de testes, notificações de medalha *(actual)*
- [x] **Cupons funcionais de ponta a ponta**: estudante aplica o código no pagamento (validação server-side em tempo real: activo, validade, usos, compatível com o curso), valor com desconto mostrado antes de enviar, aprovação consome um uso (RPC `increment_coupon_use`) / working coupon flow end to end
- [x] **Cupons restritos por curso ou categoria** no admin + **relatório de uso** (últimos 100 pagamentos com cupom)
- [x] **Geração assistida de perguntas por IA** no editor de testes do formador (tema, tipo, dificuldade, 1–10 perguntas; JSON validado e acrescentado ao quiz) — roadmap P3 concluído / AI quiz generation
- [x] **Notificação in-app quando conquista medalha** (nome + descrição + ligação para a gamificação) — roadmap P4 concluído / badge notification
- [x] **CarsaiBot contextualiza gamificação** (pontos, ranking, streak, medalhas e próximo marco) — roadmap P3 concluído
- [x] **Correcção i18n**: auditoria automática de todas as chaves `t()` usadas no código vs. dicionários — `c.history` criada nos 8 idiomas; `co.view`/`n.status` substituídas por chaves existentes (`c.view`/`c.status`); script `scripts/audit_i18n_usage.py` / systematic missing-translation audit
- [x] i18n: 23 chaves novas × 8 idiomas — 835 chaves × 8, 0 em falta

### v2.13 — IA própria: RAG dos cursos, CarsaiBot com voz, gerador de descrições *(actual)*
- [x] **Base de conhecimento própria (RAG)**: conteúdo das lições indexado em chunks na tabela `knowledge_chunks` — o CarsaiBot responde com trechos reais das aulas, citando a aula/curso; página `admin/knowledge` para indexar por curso ou tudo / platform-owned RAG grounded in course content
- [x] **Busca semântica com fallback lexical**: embeddings (OpenAI/Gemini/endpoint compatível/`ZAI_BASE_URL`) quando disponíveis; sem provedor, busca lexical em português (tsvector + RPC `search_knowledge`) — o RAG funciona 100% no próprio banco / semantic + lexical retrieval with zero external dependency
- [x] **Fallback local em modo recuperação**: sem nenhum provedor IA, o bot devolve os trechos indexados mais relevantes (modelo de recuperação próprio) / retrieval-mode local fallback
- [x] **CarsaiBot fala (TTS)**: botão de alto-falante nas respostas; `/api/tts` via SDK Z.ai (backend only) com rate limit / voice output
- [x] **CarsaiBot ouve (STT)**: botão de microfone no widget com MediaRecorder + transcrição via `/api/stt`; texto reconhecido enviado automaticamente / voice input
- [x] **Gerador de descrições por IA** no editor de cursos (descrição curta de venda + descrição completa em Markdown) via `/api/content-gen` / AI course descriptions for instructors
- [x] i18n: 36 chaves novas × 8 idiomas — 871 chaves × 8, 0 em falta

### v2.14 — CarsaiBrain v2, IA no dispositivo, referências e header público *(actual)*
- [x] **CarsaiBrain v2 (motor local multilingue)**: detecta o idioma de cada mensagem e responde nos 8 idiomas; NLU difuso (tolera erros de escrita); respostas com dados reais (catálogo, preços, pontos, streak, medalhas); matemática segura; follow-up ("e o preço?"); pedidos de idioma ("responde em inglês") / local multilingual brain with fuzzy NLU and real data
- [x] **IA no dispositivo**: modelos reais pequenos no navegador via transformers.js — Qwen2.5-0.5B (~350 MB, multilingue) ou SmolLM2-135M (~100 MB, EN), download 1× com cache, progresso e fallback automático / on-device small LLM (transformers.js via CDN)
- [x] **Widget**: chips de sugestões rápidas × 8 idiomas, rótulo do motor usado (CarsaiBrain/GLM/OpenRouter/On-device…), idioma da UI enviado à API / quick prompts + engine badge
- [x] **Programa de referências** (roadmap P5): código único CRS-XXXXXX + link de convite, +50 pts a quem convida e +20 ao novo aluno, notificação, página `student/referrals` com stats / referral programme end to end
- [x] **Sugestões proactivas no painel** (roadmap P3): continuar curso, próxima medalha, explorar cursos — geradas dos dados reais / proactive dashboard suggestions
- [x] **Header público minimalista + sidebar offcanvas pública**: avatar, notificações, pesquisa (⌘K), tema e 8 idiomas movidos para a sidebar à direita / slim header + offcanvas sidebar
- [x] **/auth com header e rodapé públicos** (deixa de ser página standalone) / auth as a normal public page
- [x] i18n: 37 chaves novas × 8 idiomas — 908 chaves × 8, 0 em falta

---

### v2.26 — Premium por quota/cupão, limpar logs, reparar schema, cosméticos avançados, ranking, verificação de certificados, favoritos (2026-09-21)

- ✅ **Premium reformulado** (pedido do dono): a assinatura deixa de dar acesso a todos os cursos pagos — passa a criar um grant com **quota de cursos à escolha (3-5, configurável)** + **cupão automático gerado (3-5 usos, desconto 100%)** + estado VIP cosmético; VIP da loja mantém o acesso total (`vip_source` distingue)
- ✅ **Limpar logs**: Admin → Logs (com filtro de data opcional) e Admin → CarsaiBot apagam registos por acção dedicada no servidor (sem depender de `exec_sql`)
- ✅ **Reparar schema sem SQL Editor**: cartão "Reparar schema" no gestor de BD reaplica o schema.sql (env `SUPABASE_DB_URL`, connection string colada, ou Management API); editor SQL com fallback PostgreSQL directo quando o RPC `exec_sql` não existe
- ✅ **Cosméticos avançados**: formas (pílula/quadrada/hexágono/escudo/anel), animações CSS (brilho/pulsar/arco-íris/saltar/flutuar/brilhar) e GIFs animados (`media_url`); 12 itens novos com GIFs gerados por `scripts/gen_cosmetic_gifs.py`
- ✅ **Ranking público** (`/ranking`): top 50 por pontos com pódio e cosméticos visíveis
- ✅ **Verificar certificado** (`/verify`): consulta pública por número de série; QR dos certificados aponta para a página
- ✅ **Favoritos**: coração no curso + secção no painel do estudante (`course_wishlist`)

### v2.27 — App nativa completa (UI embutida) + 2.ª vaga de cosméticos (2026-09-21)

- ✅ **App nativa completa** (pedido do dono): Android/Windows deixam de carregar a URL do site — **embutem a UI inteira da plataforma** (export estático) e falam com a API de produção (sessão Bearer); botão "voltar" do Android, splash, refresco de sessão ao voltar ao foco e OAuth dentro da app por ponte de janela nativa
- ✅ **Fix do deploy**: `next-auth` (sem uso) removida — o peer opcional `nodemailer@^7` conflituava com `nodemailer@10` (ERESOLVE) e travava todos os deploys da Vercel
- ✅ **16 cosméticos novos**: GIFs Matrix/aurora/relâmpagos/galáxia/diamante/pôr do sol/tóxica/fénix + itens CSS pastel/retrô (8 tags + 8 molduras)

## 🔜 Próximos itens / Next up (TODO)

### P0 — Essenciais para operação
- [ ] **Re-importar `supabase/schema.sql`** (agora inclui v2.8 → v2.27: `prem_grants`, `course_wishlist`, `vip_source`, colunas de cosméticos + 28 itens novos da loja) — ou usar o novo cartão **"Reparar schema"** no Admin → Base de dados (sem SQL Editor) — **necessário para premium por quota/cupão, favoritos e cosméticos avançados**
- [ ] Configurar Supabase real (wizard) — **bloqueante para dados**
- [ ] Configurar provedor IA no admin (Configurações → Chatbot; dica: OpenRouter tem modelos **:free** — ex. `meta-llama/llama-3.3-70b-instruct:free`) ou env `ZAI_BASE_URL`/`ZAI_API_KEY` na Vercel — **sem provedor, o CarsaiBrain responde nos 8 idiomas; com provedor, respostas completas e ilimitadas**
- [ ] Conteúdo real: categorias, primeiros cursos, professores, depoimentos e parceiros; primeiro artigo de blog para ver a página `/b/[slug]`
- [ ] Utilizador: colar credenciais SMTP (Gmail app-password) em Configurações → Email e clicar "Testar SMTP" — necessário também para a recuperação de palavra-passe
- [ ] Câmbio MZN/USD e arredondamentos nos preços revisados com o negócio

### P1 — Pagamentos e monetização
- [ ] Activar credenciais reais nos clientes v2.18: Stripe (sk_live), PayPal (client/secret), M-Pesa Vodacom (API key/public key/sp code), e-Mola (base URL/API key/wallet) em **Configurações → Pagamentos** — os clientes e a cadeia confirm/webhook já estão prontos
- [x] Facturação automática (PDF com número fiscal, IVA) — **v2.22: facturas INV-AAAA-###### emitidas na aprovação de pagamentos/doações (manual e automática) com snapshot fiscal, página /invoice com impressão em PDF e dados da organização em Configurações → Pagamentos; v2.23: IVA com imposto incluído (subtotal + imposto) configurável em Facturação**
- [x] Cupões com restrição por curso/categoria e relatório de uso — **v2.12: cupom aplicável no pagamento, validação server-side, consumo na aprovação, relatório em admin/coupons**
- [x] Integrações de pagamento automático (SDKs/clients) — **v2.18: Stripe/PayPal/M-Pesa/e-Mola com checkout, confirmação no retorno e webhooks; falta colar credenciais reais**
- [x] Bursas/descontos por mérito (regras no admin) — **v2.23: /admin/merit com regras de desconto % ou inscrição grátis por pontos/ofensiva/cursos concluídos, aplicação e elegibilidade avaliadas no servidor**
- [x] Assinatura premium paga (acesso ilimitado por mensalidade — a base VIP por pontos existe na loja v2.18) — **v2.23: /premium com planos mensal/anual, checkout automático + manual, preços no servidor, aprovação estende vip_until, inscrição grátis em cursos pagos**

### P2 — Aprendizagem
- [ ] Player de vídeo melhorado (marca de água ✓ v2.10, velocidade ✓ v2.10, **legendas VTT ✓ v2.18** para vídeos directos; YouTube usa as legendas do próprio vídeo)
- [x] Download offline de PDFs das aulas na app Android — **v2.36: cordova-plugin-file grava o PDF no armazenamento da app ("Guardar no dispositivo", estado por aula); na web há botão "Descarregar PDF"**
- [x] Editor de quiz com banco de perguntas reutilizável — **v2.9: `question_bank` + importar/guardar no editor de quiz**
- [x] Trabalhos com prazo + rubricas de avaliação — **v2.21: trabalhos criados na aula (instruções + prazo), entrega do estudante com texto+anexo, reentrega até correcção, página "Trabalhos" do estudante, correcção com nota 0-100 + feedback + notificação; v2.36: rubricas por critérios (rubrica opcional no editor, pontos por critério na correcção com nota calculada, decomposição da nota para o estudante)**
- [x] Trilhas de aprendizagem (learning paths) — **v2.17: catálogo público, detalhe com passos, progresso do estudante, gestão admin com reordenação; v2.22: pré-requisitos rígidos (modo sequencial com bloqueio no servidor); v2.35: certificado de trilha ao concluir todos os cursos (taxa editável, emissão no servidor, verificação pública)**
- [x] Webinars/aulas ao vivo (integração Google Meet/Jitsi) — **v2.21: tipo de aula "Aula ao vivo" com data/hora + link de entrada (Meet/Zoom/Teams/Jitsi, sem credenciais), contagem decrescente, botão "Adicionar ao Google Calendar" e entrada activa durante a aula; v2.28: páginas "Ao vivo" dedicadas no formador (agendamento rápido + avisar alunos) e no estudante (próximas/a decorrer com entrada directa); embed Jitsi nativo dentro da plataforma fica para iteração futura**
- [x] Página pública de perfil de formador (bio, cursos, avaliações) — **v2.8: `/t/[id]` com bio, cursos e inscrições**
- [x] Medalhas por avaliação de formadores — **v2.24: medalha automática "Crítico Construtivo" (first_review) na primeira avaliação; +15 pontos por avaliação já existiam (v2.8)**
- [x] Streak de dias seguidos a estudar — **v2.9: RPC touch_streak + bónus 3/7/14/30 dias + 4 medalhas de constância**
- [x] Desafios semanais ("complete 3 lições esta semana") com recompensas de pontos — **v2.10: RPC claim_challenges + secção na gamificação**

### P3 — IA (CarsaiBot)
- [x] Streaming de respostas (token a token) no widget — **v2.9: SSE com fallback por provedor**
- [x] RAG sobre o conteúdo dos cursos — **v2.13: `knowledge_chunks` + embeddings (coseno) com fallback lexical tsvector; indexação em admin/knowledge; respostas citam a aula/curso; v2.17: também páginas institucionais e blog (source `page`)**
- [x] Voz: falar e ouvir o CarsaiBot (STT/TTS) na app — **v2.13: TTS + STT no widget web/PWA (SDK Z.ai); v2.36: STT nativo na APK via cordova-plugin-speechrecognition + permissão RECORD_AUDIO (teste no dispositivo fica como acção do utilizador)**
- [x] Sugestões proactivas: "revisar aula X", "próximo prazo Y" — **v2.14: cartão "Sugestões para hoje" (continuar curso, próxima medalha, explorar); v2.24: prazos — trabalhos a vencer em 7 dias e aulas ao vivo agendadas (vista student_deadlines)**
- [x] Geração assistida de quizzes/planos de aula para formadores (pode usar o banco de perguntas v2.9) — **v2.12: /api/quiz-gen + botão no QuizBuilder**
- [x] Painel de conversas no admin (qualidade, perguntas sem resposta → novos conteúdos) — **v2.10: admin/chatbot**
- [x] CarsaiBot na Command Palette: perguntar directamente no ⌘K — **v2.9**
- [x] CarsaiBot contextualiza gamificação: "falta-te X pontos para a próxima medalha" — **v2.12: contexto de pontos/rank/streak/medalhas no system prompt**

### P0 — Acções do utilizador (precisam das suas credenciais/dispositivo)
- [ ] Confirmar ícones gerados no próximo build Android (Actions → android-build → artefacto)
- [ ] Verificar o fluxo completo de recuperação de palavra-passe com SMTP real (pedir link → abrir e-mail → definir nova palavra-passe)

### P4 — Plataforma e infra
- [x] Notificações push reais — **v2.35: Web Push/VAPID activo na web+PWA (chaves geradas no admin); push na app nativa via plugin FCM permanece opcional**
- [x] Monitorização — **v2.35: `/api/health` + workflow de uptime com issues automáticas + painel de relatórios de erro (Admin → Erros); Sentry externo permanece opcional**
- [x] Relatórios em PDF (para além do CSV: vendas, alunos, conclusões com gráficos) — **v2.18: /admin/reports com KPIs, receita mensal, top cursos e exportação via impressão (⌘P → Guardar como PDF)**
- [x] Cache e paginação nas listagens grandes (cursos, logs) — **v2.10: load-more no catálogo e logs; v2.22: cache TTL 60s nas vistas públicas de convidados (catálogo/trilhas); v2.36: cache alargada a 8 vistas públicas (detalhe do curso, perfis públicos, blog, stats, ranking) com chaves por parâmetros + índices para logs/progresso/inscrições**
- [x] MFA para admins (Supabase Auth factors) — **v2.24: aba Segurança com activação TOTP (QR + chave manual), 2.º passo no login e AAL2 exigido no editor SQL e operações destrutivas do gestor de BD**
- [x] Rate limiting global distribuído (Upstash/Supabase) — **v2.24: RPC atómica `rate_limit_hit` no Postgres partilhada por todas as instâncias, aplicada em auth/checkout/chat/loja/SQL com fallback em memória**
- [x] Backup automático do Supabase (schedule) + runbook de restauro — **v2.24: backup JSON completo no gestor de BD (1000 reg/tabela) + runbook docs/BACKUP-RESTAURO.md; backups agendados do Supabase (plano Pro) continuam recomendados**
- [x] Monitorização: `/api/health` + alertas de uptime (workflow) + relatórios de erro do cliente — **v2.35**; Sentry externo (precisa de conta) fica opcional
- [x] Testes no pipeline para fluxos críticos — **v2.24: smoke tests de produção no workflow `smoke` (GitHub Actions, pós-deploy + diário): versão no rodapé, páginas públicas, APIs de sessão e definições; fluxos E2E com Playwright (inscrição/pagamento com dados de teste) continuam em aberto**
- [x] Blog SSR (`/b/[slug]`) com JSON-LD Article — **v2.8 concluído**
- [x] Notificação in-app quando conquista medalha — **v2.12: check_badges cria notificação tipo 'badge' com ligação para a gamificação**

### P5 — Crescimento
- [x] SEO avançado: índice de cursos no sitemap com imagens — **v2.21: `/api/thumb/[id]` serve as miniaturas com cache e o sitemap inclui `<image:loc>` para os cursos com capa (Google Imagens)**
- [x] hreflang para 8 idiomas — **v2.9: x-default + ?lang= no sitemap, reconhecido pela app**
- [x] Programa de referências (link único por aluno com recompensa) — **v2.14 concluído: código CRS-XXXXXX, link de convite, +50/+20 pontos, notificação e página student/referrals**
- [x] Loja de itens digitais comprados com pontos (tags/molduras/VIP) — **v2.18 concluída: /student/shop + /admin/shop; monetização externa (templates a dinheiro) continua em aberto**
- [x] Assinatura premium paga (acesso ilimitado por mensalidade) — **v2.23 concluída (ver P1): /premium com planos mensal/anual, checkout automático + manual, preços no servidor, aprovação estende vip_until, inscrição grátis em cursos pagos**
- [ ] App iOS (Cordova) quando houver conta Apple Developer
- [x] Parcerias com escolas/empresas: matrícula em lote — **v2.22: /admin/bulk-enroll inscreve turmas inteiras colando e-mails, criando contas com link de acesso copiável; facturas com dados da organização; gestão de contas institucionais propriamente dita (sub-contas/roles) fica para iteração futura**

---

## 🧭 Princípios
1. **Só banco de dados** — nenhum conteúdo simulado em produção; estados vazios honestos.
2. **Sem PC** — tudo accionável por UI (wizard/admin) ou GitHub Actions.
3. **Mobile-first** — cada funcionalidade nova tem de funcionar na app Android.
4. **i18n sempre** — qualquer texto novo entra nos 8 idiomas.
5. **Acessibilidade** — contraste verificado nos dois modos de tema.
