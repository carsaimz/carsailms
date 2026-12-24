# Registo de alterações — Carsai Academy

Todas as alterações notáveis do projecto ficam aqui. O espelho inglês vive em [`CHANGELOG.md`](CHANGELOG.md).

## Formato (desde a v2.156.0)

- **Commits** seguem [Conventional Commits](https://www.conventionalcommits.org): `tipo(escopo): resumo` — o **escopo é o COMPONENTE tocado**, nunca a versão (`feat(certificados): …`, `fix(ui): …`, `refactor(api): …`); a versão vai no corpo do commit. Tipos em uso: **feat**, **fix**, **refactor**, **perf**, **docs**, **test**, **build**, **ci**, **chore**. Mudanças incompatíveis acrescentam `!` antes dos dois pontos.
- **Entradas deste registo** usam as categorias do [Keep a Changelog](https://keepachangelog.com) — **Added / Changed / Removed / Fixed / Security**, mais a secção própria do projecto **Quality** (testes, QA, ferramentas) — e cada entrada abre com o **componente em negrito** (`**certificados:** …`), para se poder seguir um componente ao longo de todas as versões. Componentes canónicos: crachás, certificados, pagamentos, testes, cursos, anúncios e parcerias, android, desktop, i18n, administração, contas, ao vivo, gamificação, notificações, mensagens, comunidade, equipa, pesquisa, e-mails, segurança, desempenho, actualizações, calendário, blog, documentação e suporte, ia, acessibilidade, api/backend, navegação, ui, geral.
- Entradas anteriores à v2.156.0 foram retro-etiquetadas com o seu componente e normalizadas nestas categorias a partir do formato narrativo original (um ponto por trabalho, subtítulos heterogéneos, prefixos `feat:`/`fix:`/`chore:`).

## [Unreleased]

### Added

- **ui:** a linguagem 3D v3.2.0 chega agora às páginas internas e dashboards — primitivas reutilizáveis `Page3DBackdrop`/`Page3DHero` (palco 3D com grelha blueprint, cubo/anel/laje/pílula flutuantes e tilt existente) aplicadas às páginas públicas (cursos, detalhe do curso, blog, post, sobre, contacto, formador, legais, autenticação, reposição de password, premium, ranking, verificação, FAQ, depoimentos, parceiros, doações, trilhas, loja) e aos dashboards de estudante, formador, admin, instituição, parceiro e loja; o `AreaShell` ganha um ambiente de fundo 3D. 100% CSS/GPU, sem WebGL, e os fallbacks existentes de mobile / `html.lite` / `prefers-reduced-motion` congelam as formas.
- **administração:** o wizard de instalação fala agora as variáveis oficiais. `/api/installer` faz fallback ao ambiente em `test_supabase` / `create_admin` / `seed_settings` quando os campos chegam vazios — resolução oficial → manual via `env-supabase.ts` (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, POSTGRES_URL… antes dos nomes clássicos NEXT_PUBLIC_*/SERVICE_ROLE). Nova `supabaseEnvSources()` rotula cada credencial detectada «oficial» ou «manual» (só rótulos, nunca valores) e os chips do wizard mostram-no; o `save_env` agora faz MERGE no `.env.local` em vez de o substituir, por isso um guardado parcial já não apaga as POSTGRES_*/SUPABASE_* da integração. O instalador CLI (`scripts/installer.mjs`) segue o mesmo contrato: prefills oficial-primeiro, a URI Postgres detectada de POSTGRES_*/SUPABASE_DB_URL (ENTER para usar), credenciais guardadas nos dois nomes (oficial e manual), e o passo do admin pode correr directamente com as credenciais oficiais do ambiente.

### Changed

- **ui:** o redesign continua a fundir-se com o chrome original — novo acento `.carsai-card-lift` (hover que ergue o cartão com sombra tinta da primária e brilho na borda, `color-mix` sobre `--primary`/`--border`, congelado sob `prefers-reduced-motion`) aplicado ao CourseCard (todas as grelhas de cursos da plataforma), aos cartões de posts da home e aos três cartões de download da app; a textura capulana passa também por trás da secção «Cursos em destaque» (como já acontecia no «Porquê»); e os dois círculos brancos genéricos do painel CTA viraram os swooshes orgânicos do redesign a ler `--primary → --chart-1/--chart-2`. Zero cores novas, zero alterações de fonte — cada pintura lê as variáveis de tema.

### Fixed

- **i18n/ui:** a página inicial deixou de repetir «Cursos em destaque» — a secção do ecossistema lê agora o seu próprio título `h.ecosystem` nos 8 dicionários (a grelha de cursos em destaque mantém `h.featured`), e os espaços de acções do `Page3DHero` empilham os botões na vertical a toda a largura.
- **administração:** o selo de versão do wizard deixou de ser um fóssil — o wizard web mostrava um «Carsai Academy v2.27.0» hardcoded (congelado desde a v2.27) e o banner do CLI imprimia «v2.0»; ambos leem agora a versão viva (`APP_VERSION` de `src/lib/version.ts` / package.json) e acompanham a v3.0.0 congelada.

### Removed

- **geral: o repositório perde o andaime de desenvolvimento — 472 ficheiros mortos, ~48 MB fora da árvore de trabalho.** `scripts/` fica apenas com os nove scripts que a plataforma realmente usa: `gen-app-config.mjs` (prebuild), `build-app-export.mjs` + `cap-android-patch.mjs` (export Android), `bump-version.mjs` + `gen-changelog.mjs` (workflow de release), `carsai-bot.mjs` (análise de código), `smoke.mjs` (testes de fumo), `installer.mjs` (CLI de instalação self-host) e `carsai-discord-bot.mjs` (bot comunitário legado). Todo o resto saiu: ~380 scripts one-off de migração/i18n/docs de versões passadas, a galeria de capturas `scripts/preview/` (5,4 MB), o modelo `scripts/hub-release/` e artefactos de teste perdidos (`.test-*.pdf`, `.qa-*.png`, dumps JSON, lotes antigos de chaves i18n). Também removidos: a pasta `marketing/` de 32 MB (PDFs, vídeos, banners — zero referências no código da app ou no CI), os scripts de runtime do sandbox em `tests/`, os GIFs sem referências em `assets/cosmetics/`, e dois ficheiros obsoletos trackeados em `download/` (já ignorados; o SQL de migração vive em `supabase/migracoes/`). Versão intocada — continua congelada na v3.0.0.

## [v3.0.0] — 2026-12-12

*O veredicto do dono abrandou e um novo contrato foi assinado: «Não é como se redesign fosse ruim, só precisava de alguns elementos que tinham sido omitidos e autenticidade. Então pode reaproveitar o redesign dentro do antigo ou antigo dentro do novo.» E, na mesma frase: «Mude versão para v3.0.0 e, a partir de agora, nunca mude versão até eu dizer» — a versão salta a linha maior e depois CONGELA. A v3.0.0 é, por isso, o marco do casamento: a assinatura capulana do redesign volta a entrar DENTRO do chrome v2.178.0 provado, com cada pintura a ler as variáveis de tema da própria plataforma — os três modos de falha de v2.185.x ficam banidos por construção.*

### Added

- **ui: a camada de acentos capulana — redesign dentro do original, paleta ligada por construção.** Novo `src/styles/unique-design-3.css` (importado logo a seguir aos imports do Tailwind v4) reintroduz os gestos de assinatura do redesign com três regras auto-impostas que tornam o white-on-white impossível de repetir: (1) ZERO cores novas — cada gradiente/textura lê `--primary`, `--chart-1`, `--chart-2` e as outras variáveis de tema, pelo que a paleta oklch original, o seletor `data-theme` e o modo escuro continuam no controlo total (os hex terra #c45830 / papel #fff7ed que pintavam quase-branco sobre a paleta base ficam banidos); (2) ZERO font-family — a tipografia continua propriedade do seletor de fontes (v2.79.0), a camada só carrega forma; (3) ZERO seletores globais e ZERO redefinições de classes que os componentes originais carregam dormentes — nada é ativado às escondidas. Os três acentos, aplicados aditivamente na home: `.carsai-swoosh` / `.carsai-swoosh-2` — as manchas orgânicas, repintadas em `--primary → --chart-1` e `--chart-2 → --primary`, escondidas atrás do conteúdo `relative` do herói escuro (o overflow-hidden corta o excedente); `.carsai-pattern-bg` — a textura de pontos capulana a 3% da primária, na secção «Porquê»; `.carsai-reveal-text` — o texto com degradado cintilante (a ideia autêntica do caret do herói, #fb923c → #fb7185, agora consciente do tema), no título da secção de download da app, com congelamento em `prefers-reduced-motion`. O chrome antigo fica intacto: Header, Footer com a sua onda estática única, sidebar do AreaShell, herói escuro assimétrico e todas as definições panel/eyebrow/rule/display continuam byte a byte iguais.

### Changed

- **geral: a versão salta para v3.0.0 — e congela.** O `scripts/bump-version.mjs` passa a ter uma guarda mecânica (`VERSION_FROZEN = '3.0.0'`): qualquer tentativa de bump sem a flag explícita `--unfreeze` recusa-se com as palavras do dono («nunca mude versão até eu dizer»). O congelamento é o contrato do dono, imposto pela ferramenta e não pela memória. package.json, capacitor.config.ts, desktop/package.json, version.ts, o endpoint de saúde e ambas as menções no rodapé leem agora 3.0.0.

## [v2.187.0] — 2026-12-12

*O veredicto sobre o redesign reintegrado: as cores estão quase todas brancas ou indistinguíveis dos fundos; manter as ORIGINAIS, mudar só a estrutura — e manter o header, a sidebar, o hero antigos e o rodapé com ondulações, aplicado também às áreas restantes. A investigação rastreou as duas queixas a um único mecanismo: o redesign nunca substituiu a paleta base — sobrepois-lhe tokens quase brancos (#fdfbf7 de página, #fff7ed de cartões) E o `unique-design.css` reintroducido ACTIVOU silenciosamente classes `carsai-*` dormentes que os componentes da v2.178.0 trazem sem uso desde o princípio (9× `.carsai-display`, 4× `.carsai-heading`, 4× `.carsai-card`, `.carsai-btn-outline`, `.carsai-swoosh`…). Sob a v2.178.0 essas classes não tinham regra CSS nenhuma (no-ops inofensivos); com a folha de estilo de volta, os cartões de student/instructor/admin/tools/lab passaram a pintar #fff7ed pálido sobre a página #fdfbf7 — o branco-sobre-branco nas áreas restantes, exactamente como reportado.*

### Changed

- **ui: a produção volta ao chrome da v2.178.0 — desta vez a sério.** `app-root.tsx` e `globals.css` são restaurados byte-a-byte de `7ad0b9f` (v2.178.0): a home volta a renderizar `HomePage` com o seu hero escuro assimétrico (`bg-stone-950`), o shell público serve o `Header`/`Footer` comprovados em TODAS as páginas públicas (acabou a alternância de chrome por rota) e as variáveis da paleta Carsai + registos `@theme` saem da folha de estilo. O bundle compilado confirma a restauração: zero referências a `carsai-terra`/`carsai-papel`, a paleta oklch minificada intacta (`--primary` → vermelho #e40014, fundo papel), 1097 seletores únicos ≈ linha de base da v2.178.0, e os estilos `.carsai-quill` do editor preservados. As classes dormentes voltam ao estado de no-op da v2.178.0, por isso as áreas restantes (student, instructor, admin, tools, lab…) recuperam as cores originais sem tocar num único componente.

### Removed

- **ui: os ficheiros de chrome do redesign saem da árvore** — `public-landing.tsx`, `unique-header.tsx`, `unique-footer.tsx` e `unique-design.css` (sem uso após o revert; preservados na história em `redesign-wip` e nos commits da v2.185.x para a próxima tentativa, fiel à paleta).

## [v2.186.0] — 2026-12-12

*Os dois bloqueadores do editor SQL em produção desapareceram. «DB_ERROR: self-signed certificate in certificate chain» — o driver `pg` mescla os parâmetros do connection string SOBRE as opções explícitas (`Object.assign` em connection-parameters.js), por isso qualquer `?sslmode=require` apagava o nosso `rejectUnauthorized: false` e o TLS do Node rejeitava então a cadeia assinada pela CA do Supabase. E «exec_sql: apenas o serviço pode executar SQL» — o guard interno da função só aceitava o GUC da claim do JWT, pelo que os contextos pg-directo/Management-API e variantes antigas mais rígidas ficavam presos; pior, esse erro de guard interrompia todo o caminho SQL mesmo com a ligação Postgres (POSTGRES_* oficiais) perfeitamente utilizável.*

### Fixed

- **api/backend: nenhum connection string volta a reactivar a verificação do certificado.** O novo `forceNoVerifyUrl` reescreve `sslmode=…` (excepto `disable` em localhost) para `sslmode=no-verify` antes de qualquer `pg.Client` — o valor que o pg-connection-string traduz em `rejectUnauthorized: false` — e um único helper `pgConfig()` alimenta agora TODOS os cinco pontos de criação (via pg do editor SQL, sondas, provisionamento do exec_sql, apply_schema, test_db/apply do instalador, heal do tipo de curso). Idempotente; o ssl explícito fica como cinto e suspensas para strings sem sslmode.
- **api/backend: uma rejeição do guard já não mata o pedido SQL.** O `pickSqlPath` cai rpc → pg → Management API em vez de devolver o texto do guard; em erros de guard/permissão tenta TODAS as chaves secretas distintas (oficial `SUPABASE_SECRET_KEY` primeiro, manual `SUPABASE_SERVICE_ROLE_KEY` depois — podem coexistir desde a integração Supabase↔Vercel) e, quando a função em produção não tem o guard tolerante, re-provisiona (`create or replace`) por pg ou Management API e repete. O `sql_status` reporta a mesma resolução com diagnóstico real em vez de um «apenas o serviço…» nu.

### Security

- **api/backend: o guard do exec_sql continua a bloquear anon/authenticated.** O guard tolerante aceita o papel de serviço pelo GUC da claim do PostgREST (`request.jwt.claim.role`) OU por `session_user in (service_role, postgres)` — as vias pg-directo/pooler/Management-API correm como postgres — enquanto o portão duro `REVOKE … FROM public/anon/authenticated` + `GRANT … TO service_role` e a exigência de sessão admin na API ficam exactamente como estavam. O DDL tolerante está sincronizado nas três cópias (bootstrap da rota, snippet SQL do painel, `supabase/schema.sql`).

## [v2.185.1] — 2026-12-12

*A CAUSA RAIZ do «branco sobre branco» do redesign original — encontrada e reparada. Três chavetas partidas no `unique-design.css` aninhavam silenciosamente ~300 linhas do sistema de design dentro de `.dark` (no modo claro, o cartão CTA terracota, a faixa do rodapé, os divisores, os utilitários… simplesmente não existiam), e a paleta Carsai nunca foi registada como tema do Tailwind v4, pelo que nenhum utilitário com modificador de opacidade (`bg-carsai-terra/90`, `text-carsai-fg/60`, `border-carsai-terra/15`…) chegou a ser gerado. Ambos reparados; todas as secções verificadas visualmente num navegador real desta vez.*

### Fixed

- **ui: três chavetas partidas desaninham todo o sistema de design.** O bloco de paleta `.dark` e a regra `.carsai-btn-primary:hover` nunca fechavam no `unique-design.css`, e um bloco de declarações de hover ficou órfão a seguir às regras da scrollbar, com um `}` extra a compensar no fim do ficheiro. No CSS compilado isso transformava `.bg-carsai-terra` em `.dark .carsai-btn-primary:hover .bg-carsai-terra` — o cartão CTA terracota, a faixa do rodapé e todos os utilitários definidos depois da linha 44 só existiam em modo escuro, que é precisamente o caos «branco sobre branco» relatado quando o redesign chegou pela primeira vez. As chavetas estão reparadas (equilíbrio verificado por programa) e a regra de hover recuperou o seu `transform`/`box-shadow`/`filter`.
- **ui: a paleta Carsai entra no tema do Tailwind v4.** As 13 entradas `--color-carsai-*` no `@theme inline` fazem o Tailwind gerar o conjunto COMPLETO de utilitários da paleta — todos os modificadores de opacidade (`bg-carsai-terra/90`, `bg-carsai-terra/10`, `text-carsai-fg/60`, `border-carsai-terra/15`, `shadow-carsai-terra/20`, `from-carsai-terra/20`, `to-carsai-savana/10`, `selection:bg-carsai-terra/30`…) e as cores que não tinham classe escrita à mão (`carsai-fg`, `carsai-ocre`, `carsai-couro`, `carsai-tinta`, `carsai-terra-dark`, `carsai-savana-light`, `carsai-azul-light`). Títulos brancos agora assentam em terracota real, não em esperança.


## [v2.185.0] — 2026-12-12

*O redesign volta à produção — por etapas, cada uma verificada. A etapa 1 traz de volta a fundação CSS Carsai (classes da paleta capulana + tokens de design) e as chaves i18n do design, puramente aditivas. A etapa 2 faz aterrar a home única com exactamente UM header e UM rodapé, o selector de idioma de volta ao chrome e um rodapé em que todos os links funcionam. As restantes peças do redesign (migração das outras páginas públicas, as shells únicas de área) voltam em etapas seguintes — um deploy de cada vez.*

### Added

- **ui: a fundação de design Carsai está de volta.** `unique-design.css` (396 linhas — `carsai-btn-*`, `carsai-card`, `carsai-badge-*`, `carsai-course-*`, as classes do padrão capulana e os tokens `--carsai-*` para claro e escuro) regressa do branch do redesign juntamente com as variáveis `:root` de que as suas 45 referências `var(--carsai-*)` precisam. Nada do que existe é substituído: a única sobreposição de classes com a folha de estilos actual é `.carsai-display` — a definição posterior continua a vencer, pelo que todas as páginas comprovadas ficam iguais.
- **i18n: as chaves de dicionário do design regressam.** `nav.*`, `footer.*` e `landing.*` voltam à dict-pt/dict-en (bloco de 74 linhas), mais as duas chaves de que o esboço carecia (`landing.apiError`, `landing.noCourses`); as outras seis línguas continuam a cair no português exactamente como antes.

### Changed

- **navegação: a home veste o chrome único — e apenas um de cada.** A shell pública renderiza `UniqueHeader`/`UniqueFooter` na `home` e mantém o `Header`/`Footer` comprovado nas restantes páginas públicas até migrarem. A landing em si é agora um componente de conteúdo puro: o esboço original embutia um par header+rodapé dentro dela, embrulhava-a em `UniquePublicLayout` (outro par) e deixava a shell pública acrescentar o par antigo — 3 headers e 3 rodapés empilhados. Agora renderiza exactamente um de cada.
- **navegação: o selector de idioma sobreviveu ao redesign.** O `UniqueHeader` ganha o seletor de 8 idiomas (dropdown no desktop, linha de bandeiras no menu móvel) que o header comprovado sempre teve — perdê-lo seria uma regressão, não uma escolha de design. A rota por omissão também serve a landing, como o esboço pretendia.

### Fixed

- **navegação: todos os links do rodapé único funcionam.** Os 15 links do rodapé eram marcadores `href="#"`; agora navegam para as rotas reais (cursos, blog, testemunhos, parceiros, área do estudante, área do formador, termos/privacidade/cookies/DMCA) e os ícones das redes sociais apontam para os URLs reais da marca em vez de `#`.
- **navegação: «Entrar» no móvel entra de verdade.** O botão de login do menu móvel apenas fechava o menu; agora navega para a página de autenticação (e só aparece sem sessão, como no desktop).
- **ui: o rodapé único mostra a versão real.** O marcador hardcodado `v2.178.0` passa a ler `APP_VERSION` (2.185.0) como todos os restantes manifestos.
- **ui: a coluna «Plataforma» do rodapé renderiza como coluna.** No esboço do redesign estava aninhada dentro da coluna da marca (JSX válido, layout errado); volta a ser coluna irmã.


## [v2.184.0] — 2026-12-12

*O gestor de base de dados passa a aceitar TODAS as vias — e as variáveis OFICIAIS da integração Supabase↔Vercel passam a ter SEMPRE prioridade, ficando as manuais/legadas como fallback. O deployment anterior (v2.183.0) foi construído ANTES de `SUPABASE_ACCESS_TOKEN` existir no Vercel — variáveis novas só entram num NOVO deployment; por isso o editor dizia que não as via. Esta versão nasce já com elas*

### Changed

- **api/backend: ordem de resolução invertida (oficial primeiro, manual como fallback).** `env-supabase.ts` passa a resolver URL (`SUPABASE_URL` → `NEXT_PUBLIC_SUPABASE_URL`), chave publishable (`SUPABASE_PUBLISHABLE_KEY` → `SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`), chave secreta (`SUPABASE_SECRET_KEY` → `SUPABASE_SERVICE_ROLE_KEY`) e connection string (`POSTGRES_URL` → `POSTGRES_PRISMA_URL` → `POSTGRES_URL_NON_POOLING` → derivada das peças `POSTGRES_*` → `SUPABASE_DB_URL` legado em ÚLTIMO lugar), cumprindo a regra do dono: variáveis oficiais primeiro, manuais só se faltar alguma.

### Added

- **administração: o gestor de BD aceita agora TODOS os canais de ligação.** Novo painel «Ligação manual (fallback)» no editor SQL com três campos opcionais — connection string (`postgres://…` **ou DSN estilo PDO** `pgsql:host=…;port=…;dbname=…;user=…;password=…`), `SUPABASE_ACCESS_TOKEN` (Management API) e `SUPABASE_PROJECT_REF` — que entram nas acções `sql`, `sql_status` e `apply_schema` como fallback quando o deployment não tem a variável correspondente (o env oficial mantém prioridade; os valores nunca são ecoados nem guardados).
- **api/backend: DSN estilo PDO aceite em toda a aplicação.** `normalizePostgresUrl` converte `pgsql:`/`postgresql:` no formato `chave=valor;…` para um URL `postgresql://` antes de chegar ao `pg` — uma connection string colada do PHP/PDO já funciona no «Reparar schema» e no editor.
- **administração: o diagnóstico SQL reporta `access_token`** (boolean: o env tem SUPABASE_ACCESS_TOKEN?) ao lado dos booleans existentes, para se ver de imediato o que falta.

## [v2.183.0] — 2026-12-12

*As variáveis da integração Supabase↔Vercel passam a ser lidas pelo projecto. A integração injeta o SEU próprio conjunto de nomes (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF, POSTGRES_URL / POSTGRES_POOLER_HOST / POSTGRES_DATABASE…), que não coincide 1:1 com os clássicos que o código sempre leu (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL) — a partir de agora TODOS os nomes são aceites, a connection string Postgres pode ser derivada das peças POSTGRES_* e o /api/health mostra, em booleans, quais variáveis chegaram ao deployment*

### Added

- **api/backend: novo módulo central `src/lib/env-supabase.ts`.** Fonte única que resolve cada variável do Supabase aceitando PRIMEIRO os nomes clássicos (para quem configura à mão) e DEPOIS os da integração Supabase↔Vercel: URL (`NEXT_PUBLIC_SUPABASE_URL` → `SUPABASE_URL`), chave publishable (`NEXT_PUBLIC_SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → `SUPABASE_ANON_KEY` → `SUPABASE_PUBLISHABLE_KEY`), chave secreta (`SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_SECRET_KEY`), segredo JWT (`SUPABASE_JWT_SECRET`), ref do projecto (`SUPABASE_PROJECT_REF` → extraída do URL quando ausente), token de Management API e connection string da BD.
- **api/backend: `/api/health` ganha o bloco `env`.** Devolve APENAS booleans (`url`, `publishableKey`, `secretKey`, `jwtSecret`, `projectRef`, `dbUrl`, `accessToken`, `integrationPostgres`) para se ver em produção, sem expor valores, quais nomes de variáveis chegaram a este deployment e se as POSTGRES_* da integração estão presentes.

### Changed

- **api/backend: todos os consumidores passam a ler pelo módulo central.** A camada de dados (server-db: clientes admin/anónimo), o rate limiting distribuído, a autenticação (chave de serviço do MFA/GoTrue), a auto-reparação do formato «ao vivo» (sql-heal), o editor SQL e a reparação de schema (admin-db: vias rpc → pg → Management API), o wizard de instalação (que agora também reporta `integrationPostgres`) e a página de download.
- **api/backend: a connection string da BD aceita as peças da integração.** `SUPABASE_DB_URL` continua em primeiro lugar (legado) e ganha as alternativas da integração por ordem: `POSTGRES_URL` → `POSTGRES_PRISMA_URL` → `POSTGRES_URL_NON_POOLING` → string derivada de `POSTGRES_POOLER_HOST`/`POSTGRES_HOST` + `POSTGRES_DATABASE` + `POSTGRES_USER` (ou `postgres.<ref>`) + `POSTGRES_PASSWORD`. As mensagens de erro do wizard e do editor SQL passam a mencionar as variáveis da integração.

## [v2.182.0] — 2026-12-12

*Recuo: a produção volta ao código exacto que esteve no ar e a funcionar até esta manhã (v2.178.0, commit 7ad0b9f). Os lotes do redesign que hoje finalmente chegaram à produção traziam quatro grupos independentes de avarias que um conserto por deploy não esgotava: os imports do Tailwind v4 tinham sido trocados pelas diretivas v3 (site sem estilo), a landing renderizava o próprio header+footer dentro do layout do router (três headers e três footers empilhados), o redesign reescreveu os tokens do tema (branco sobre branco, os tons Carsai desaparecidos) e a área autenticada caía no ecrã «Algo correu mal». O redesign fica preservado intacto no ramo `redesign-wip` e pode ser reparado peça a peça e reintroduzido aos poucos — nada se perde, a produção é que deixa de ser o laboratório*

### Fixed

- **geral: a produção é outra vez o build v2.178.0.** A árvore inteira foi restaurada byte a byte para o commit `7ad0b9f` (v2.178.0 — o build que a Vercel enviou a 8 de Dez e os utilizadores usaram sem quebra global do site), verificado localmente com um build de produção limpo, e só o marcador de versão subiu para 2.182.0 para o deploy poder ser confirmado por `/api/health`. A tag literal v2.77.0 (2 de Outubro) NÃO foi usada como destino do recuo: é anterior a ~100 versões de trabalho — a correcção do APK em telemóveis de 32 bits, as aulas ao vivo, pagamentos e certificados — e apagaria tudo isso; a v2.178.0 É «a versão de antes» em tudo o que se vê (header, footer, tons, área autenticada).
- **ui: os headers e footers empilhados partiram com o shell do redesign.** No código recuado as páginas públicas renderizam um único header e um único footer (o `Header`/`Footer` clássico), contra os três de cada que o redesign produzia — o `app-root.tsx` envolvia cada rota em `UniquePublicLayout` (header+footer) enquanto a landing redesignada TAMBÉM renderizava `UniqueHeader`+`UniqueFooter` lá dentro, por cima do header global.
- **ui: os tons Carsai voltaram.** A paleta creme/terracota, fundos e estilização de componentes do sistema de design anterior regressam com o `globals.css` restaurado, que já não traz as reescritas oklch do tema em conflito que produziam elementos brancos sobre fundos brancos.
- **ui: a área autenticada abre outra vez.** O crash «Algo correu mal» na área com sessão vivia no shell de área do redesign e nas suas dependências que nunca tinham sido enviadas (`carsai-area-shell.tsx` e companhia) — todos saem da produção com o recuo; o shell autenticado volta a ser o que funcionava a 8 de Dez.

## [v2.178.0] — 2026-12-08

*Lote EV: as aulas ao vivo finalmente funcionam em TODAS as instalações — em instâncias sem SUPABASE_DB_URL nem credenciais da Management API (o caso exacto desta produção) a coluna `courses.course_type` nunca existiu, todos os cursos eram gravados como «padrão» em silêncio e toda a separação da v2.169 parecia partida: agendar respondia sempre «Ainda não tens cursos do tipo «ao vivo»» mesmo com um curso criado, o diálogo de aulas escondia a opção ao vivo e o catálogo nunca mostrava o crachá; a auto-reparação agora cria a coluna pela via RPC universal exec_sql com a chave de serviço e corre PRO-ACTIVAMENTE antes das escritas que precisam dela*

### Fixed

- **live: o formato do curso chega à base de dados em qualquer instalação.** A separação padrão/ao vivo (v2.169) guarda o tipo em `courses.course_type`; sem a coluna, a escrita caía no `tolerantWrite` (v2.75), que largava o campo EM SILÊNCIO depois de a auto-reparação falhar — e essa reparação (v2.169) só conhecia duas vias de DDL: Postgres directo (SUPABASE_DB_URL) e Management API (SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF). Esta instância de produção não tem NENHUMA (verificado em /api/installer: `dbUrlConfigured: false`, `accessTokenConfigured: false`), por isso todos os cursos — incluindo os criados como «ao vivo» — ficavam padrão, a página de agendamento respondia «Ainda não tens cursos do tipo «ao vivo»», o editor escondia a opção ao vivo no diálogo de aulas e o catálogo nunca mostrava o crachá violeta. A reparação ganha a TERCEIRA via, universal, EM PRIMEIRO LUGAR: a função Postgres `exec_sql` (SECURITY DEFINER, com grant para service_role — criada pelo wizard/editor SQL desde a v2.167) chamada com a chave de serviço que toda a instalação tem, tentando as 3 assinaturas históricas e só depois caindo para pg → Management API. O DDL passa a um único bloco DO (o `execute` do plpgsql recusa strings com vários comandos) e as falhas ganham cooldown de 60 s, para uma instância partida ser sondada no máximo uma vez por minuto.
- **live: a coluna é reparada PRO-ACTIVAMENTE — sem SQL manual.** O heal agora corre (memoizado após sucesso, barato) antes de qualquer insert/update de curso que traga um formato e quando a lista de cursos do formador, a página «Ao vivo» ou o catálogo público são lidos — assim a primeira gravação depois do deploy leva o formato escolhido à primeira; abrir um curso no editor, mudar para «Ao vivo» e gravar agora fixa-se (o servidor continua a guardar a troca: live exige zero aulas fixas, padrão exige zero aulas ao vivo).
- **live: a orientação do estado vazio diz a verdade** — «Ainda não tens cursos do tipo «ao vivo»» agora diz para ABRIR um curso existente no editor, escolher o formato «Ao vivo» e gravar (ou criar um novo), em vez de só «cria um» — actualizado nas 8 línguas.

## [v2.177.0] — 2026-12-08

*Lote EU: o APK Android volta a instalar em telemóveis de 32 bits — desde a v2.174 que a release trazia os binários proot do terminal real só em arm64-v8a, e o Android recusava o APK inteiro em aparelhos armeabi-v7a (INSTALL_FAILED_NO_MATCHING_ABIS, «App não instalado» mesmo depois de desinstalar a versão anterior); a correcção traz os binários do XCoder em DUAS ABIs e casa o rootfs Alpine com a CPU do dispositivo*

### Fixed

- **android: o APK volta a instalar em telemóveis de 32 bits (armeabi-v7a).** Desde a v2.174 que o APK release carregava os binários proot do terminal real APENAS em `lib/arm64-v8a/` — e o Android recusa um APK cujas bibliotecas nativas não correspondem a nenhuma ABI do dispositivo (`INSTALL_FAILED_NO_MATCHING_ABIS`, mostrado como «App não instalado»), mesmo depois de desinstalar a versão anterior; é exactamente o padrão das últimas três releases (v2.174–v2.176, APK +4 MB) contra todas as anteriores até à v2.173, que não traziam bibliotecas nativas nenhumas e instalavam em qualquer aparelho. A correcção traz os binários arm32 comprovados do XCoder (`libproot.so`, `libproot-xed.so`, `libtalloc.so`) para `jniLibs/armeabi-v7a/` — mesma fonte e arquitectura do conjunto arm64 (carsaimz/xcoder) — e assim qualquer telemóvel Android, arm64 ou armv7, volta a corresponder ao APK. O `useLegacyPackaging` mantém a extracção do conjunto correspondente para o `nativeLibraryDir`; o `libproot32.so` continua só em arm64 (é o loader de 32 bits usado pelo proot de 64 bits, ausente por desenho no conjunto arm32 do XCoder).
- **android: o rootfs Alpine segue a CPU do dispositivo.** O plugin escolhe o asset do rootfs pela ABI primária do aparelho (`Build.SUPPORTED_ABIS[0]`): `alpine.rootfs` (aarch64) em telemóveis arm64 e o novo `alpine-arm32.rootfs` (armv7, mesmo build do XCoder) em aparelhos de 32 bits — um rootfs aarch64 não corre numa CPU armv7. O registo da instalação grava o par ABI → asset escolhido; em aparelhos arm64 nada muda.

### Quality

- **android: o README do plugin documenta a embalagem em duas ABIs** — jniLibs por ABI, rootfs por arquitectura e porque é que o `libproot32.so` só existe em arm64 — para que uma futura alteração ao terminal não volte a deixar cair uma ABI em silêncio.

## [v2.176.0] — 2026-12-07

*Lote ET: o Laboratório responde a 5 pontos do produto — o editor fica magro (uma só barra, alternância por separadores no móvel), as ferramentas espelham o catálogo da /tools com 8 novas utilidades, o editor ganha autocompletar + snippets + guias de indentação + chips de cor do XCoder, e duas NOVAS ÁREAS entram na grelha: PYTHON (execução real dentro da app via apk) e BASE DE DADOS (miniSQL, 0 download)*

### Added

- **laboratório: a área PYTHON entra na grelha.** Linguagem Python do CodeMirror com autocompletar + snippets e 3 exemplos guiados (funções e listas, FizzBuzz, classes). Na web a bancada diz a regra do produto com honestidade — o Python real (dezenas de MB) descarrega-se DENTRO da app e fica guardado no dispositivo — enquanto no navegador o código pode ser escrito, copiado e descarregado como .py. Dentro da app (terminal Alpine real instalado) um toque corre «apk add python3» — o apk descarrega o runtime para o rootfs privado, que persiste — e «Executar script» envia o código do editor ao python3 através de um heredoc entre plicas; a saída chega em directo à consola da bancada.
- **laboratório: a área BASE DE DADOS entra na grelha.** miniSQL (`src/lib/mini-sql.ts`) — um motor SQL leve escrito para o Laboratório, 0 download: CREATE TABLE, INSERT INTO (várias linhas, lista de colunas opcional), SELECT com WHERE (AND/OR/NOT, LIKE, IS [NOT] NULL), ORDER BY (ASC/DESC), LIMIT, UPDATE, DELETE e DROP TABLE [IF EXISTS] — sobre duas tabelas de demonstração (estudantes, cursos, dados moçambicanos) semeadas automaticamente mais 3 exemplos guiados (SELECT básico, filtrar com WHERE, INSERT/UPDATE/DELETE). Os resultados aparecem como tabelas com scroll, mensagens verdes e erros vermelhos; Ctrl+Enter executa. Na app a nota aponta para o SQLite REAL via «apk add sqlite» no terminal Alpine (descarregado dentro da app, guardado no dispositivo). O motor acompanha a sua própria suíte de testes (`scripts/test-mini-sql.mjs`).
- **laboratório: +8 ferramentas novas** (catálogo com 13): hashes SHA (SHA-1/256/384/512 via WebCrypto, ao vivo), decodificador JWT (header + payload + exp em data legível), URL encode/decode, entidades HTML, diff de linhas (LCS, +/− colorido), CSV⇄JSON (aspas seguras), conversor de timestamps (unix s/ms ⇄ ISO + «Agora») e conversor de caixas de texto (UPPER/lower/Title/camelCase/PascalCase/snake_case/kebab-case).

### Changed

- **laboratório: o editor fica MAGRO** (pedido do produto: «o editor é longo demais») — as duas barras fundem-se numa ÚNICA linha compacta (inserção rápida + moldar linhas + tamanho A−/A+), e no móvel o editor e a sua saída/pré-visualização alternam por SEPARADORES (novo componente SplitPanes) em vez de empilharem dois painéis altos; as alturas caem para 22–24 rem no móvel (30 rem lado a lado no desktop). Vale para as bancadas Web, Programação, Python e Base de Dados.
- **laboratório: as ferramentas espelham o catálogo da /tools** (pedido do produto: «organize ferramentas assim como estão organizadas na página /tools») — a antiga grelha de 3 grupos com tudo aberto passa a um catálogo de 13 cartões (ícone colorido em cima, nome, descrição) que abre uma vista centrada com o ícone acima do título e o botão «Todas as ferramentas», exactamente como a página /tools.
- **laboratório: o editor recebe MAIS do XCoder** (`carsaimz/xcoder`) — autocompletar explícita (activar ao escrever, ícones), SNIPPETS por linguagem (html5/table/form/linkcss/script/img · flex/grid/center/media/radius/shadow · fn/arrow/for/forof/ifelse/log/qs/listener/class/try/fetch · def/class/for/ifmain/with/try/print · sel/selo/ins/upd/del/ct), completar com PALAVRAS DO DOCUMENTO (inspirado no `localWordCompletions.ts` do XCoder), GUIAS DE INDENTAÇÃO (`indentGuides.ts`) e CHIPS DE COR nos hex (`colorChip.ts`/`colorView.ts`) — os completamentos nativos das linguagens (etiquetas HTML, propriedades CSS, palavras JS) continuam a funcionar ao lado; a autocompletar do basicSetup é desligada para não duplicar.
- **i18n: 51 chaves novas × 8 línguas** (`lab.ed.*`, `lab.py.*`, `lab.db.*`, `lab.tool.*`, `lab.area.python.*`, `lab.area.db.*`, `ex.py.*`, `ex.sql.*` mais descrições para as 5 ferramentas originais) — auditoria 0 em falta.

### Quality

- tsc 0; eslint limpo em todos os ficheiros tocados; auditoria i18n 0 em falta (51 chaves novas × 8); mail 1289/1289; deep-links 23/23; suítes PDF OK (cert, idcard, invoice, transcript); suíte miniSQL toda verde; build de produção OK — o Laboratório mantém o seu chunk próprio. Teste de fumo em navegador headless sobre o build de produção: grelha de 6 áreas, editor CodeMirror, popup de autocompletar (nativo + snippets), chips de cor, alternância de painéis no móvel, portão da área Python, tabelas do miniSQL, catálogo de 13 ferramentas, ferramenta de hash (SHA-256 verificada contra o node crypto) e o terminal simulado (neofetch) — sem erros na consola.

## [v2.175.0] — 2026-12-07

*Lote ES: o Laboratório organiza-se por ÁREAS (Desenvolvimento Web, Programação, Terminal & Linux, Ferramentas), passa a viver dentro das áreas de estudante E de formador (`student/lab` + `instructor/lab`), o editor recebe funcionalidades do XCoder (barra de inserção rápida, Ctrl+Enter/Ctrl+S, painel de busca, moldar linhas, tamanho do tipo de letra, scroll past end) e os anúncios automáticos do produto são desligados — o blog volta a ser escrito por humanos*

### Added

- **laboratório: o Laboratório de prática organiza-se em 4 ÁREAS.** Abre numa grelha de áreas (Desenvolvimento Web / Programação / Terminal & Linux / Ferramentas) e desce para a bancada escolhida com botão de regresso. A NOVA área de Programação corre JavaScript puro com a consola capturada num painel escuro dentro do iframe sandbox (3 exercícios guiados: recursão — fatorial, arrays — filter/map/reduce, classes e objetos). A área Web ganha 2 exemplos (galeria flexbox responsiva, formulário com validação) num total de 5. A bancada de ferramentas agrupa-se por tema: Dados (JSON, Base64, UUID) · Texto e busca (regex) · Design (cores). Novas chaves i18n `lab.areas.*`, `lab.area.*`, `lab.prog.*`, `ex.flex`/`ex.form`/`ex.fatorial`/`ex.arrays`/`ex.classes`, `lab.tools.g.*` — 27 chaves × 8 línguas.
- **laboratório: o editor recebe funcionalidades do XCoder** (`carsaimz/xcoder`, `src/cm/*`): barra de inserção rápida para telemóvel (Tab, `{}`, `()`, `[]`, `<>`, `</>`, aspas, `;`, `:`, `=`, `=>`) que insere no cursor com posicionamento entre pares, Ctrl+Enter executa a bancada e Ctrl+S descarrega o ficheiro (keymap), painel de busca (Ctrl+F, no topo), alternância de moldar linhas, tamanho do tipo de letra A−/A+ (11–18 px) e scroll-past-end.

### Changed

- **navegação: o Laboratório vive DENTRO das áreas de estudante E de formador.** Novas rotas por área `student/lab` e `instructor/lab` renderizam o Laboratório dentro da AreaShell de cada área — a sidebar da área permanece visível e o RoleGuard mantém os cargos separados (o admin entra em ambas) — enquanto `/lab` continua público e deep-linkable. A entrada da sidebar do estudante passa a apontar para `student/lab`; a área do formador ganha a sua própria entrada «Laboratório» (grupo Ensino).
- **anúncios: os anúncios automáticos do produto são desligados** (pedido do produto: «não precisa lançar anúncios sempre, eu mesmo faço isso no blog») — o workflow diário `announce.yml` e a entrada `product-announce` dos crons do vercel.json foram removidos; a rota continua disponível como ferramenta MANUAL (curl com CRON_SECRET ou sessão de admin). As comunicações de lançamento voltam a ser escritas por humanos — um snippet de blog pronto a colar acompanha esta release.

### Quality

- tsc 0; eslint limpo em todos os ficheiros tocados; i18n 0 em falta (27 chaves novas `lab.*` × 8 línguas); mail 1289/1289; deep-links 23/23; suítes PDF OK; build de produção OK com o Laboratório no seu chunk próprio (240 KB, carregado só ao abrir).

## [v2.174.0] — 2026-12-07

*Lote ER: o Laboratório ganha um terminal Alpine Linux REAL dentro da app Android — a arquitectura proot do XCoder (binários no nativeLibraryDir, rootfs no armazenamento privado, instalação opcional num toque), o modo simulado continua para todos em qualquer dispositivo; o anúncio do Laboratório é actualizado no blog + in-app + e-mail; correções de conformidade no texto*

### Added

- **android: o terminal Alpine Linux REAL — plugin Capacitor local (`carsai-capacitor-alpine-terminal`).** A mesma arquitectura do XCoder (`carsaimz/xcoder`), provada em produção: os binários proot viajam como jniLibs (`libproot-xed.so` principal + carregadores estáticos `libproot.so`/`libproot32.so` + `libtalloc.so`), por isso o Android extrai-os para o **nativeLibraryDir** — o único sítio onde uma app com targetSdk 29+ pode executar código; o rootfs Alpine (arm64, ~4 MB, asset tar.gz) é extraído para o **armazenamento PRIVADO** da app por um extractor tar em Java sem dependências (ustar + nomes longos GNU + symlinks via `Os.symlink` + saneamento anti path-traversal); o **proot** (ptrace, sem root) liga o rootfs com os binds essenciais (/dev, /proc, /sys, home → armazenamento da app, /dev/shm) e o `libtalloc.so.2` resolve-se por um symlink no directório de bibliotecas (o SELinux avalia o ficheiro REAL, que vive lá). Acções do plugin: `status` / `install` / `uninstall` / `start` / `write` / `stop`; eventos: `progress` (fases da instalação), `output` (stream UTF-8 com buffer de caracteres parciais), `exit` (código). DNS (1.1.1.1 + Google), MOTD, ficheiro de boas-vindas e linkerconfig escritos na instalação; o script de arranque do convidado (adaptado do XCoder, sem axs/bash) define PATH/HOME/TERM e passa a um `/bin/sh` interactivo.
- **lab: a bancada do terminal ganha alternância de modo — Simulado ⇄ Real.** Dentro da app o terminal mostra três estados: na web, um cartão de convite com «Obter a app Android» (→ /download-app); não instalado, um cartão de INSTALAÇÃO num toque com barra de progresso (copy → extract → configure → libs) e a arquitectura do dispositivo; instalado, a sessão REAL — output em stream com auto-scroll, input por linha com eco local, botões terminar/limpar, suporte a «exit» e reconexão a uma sessão activa via `status()`. No navegador só existe o modo simulado, como antes. Novas chaves i18n `lab.rt.*` ×17 nas 8 línguas.
- **android: patch de extracção de jniLibs.** O `cap-android-patch.mjs` injecta agora `packagingOptions { jniLibs { useLegacyPackaging = true } }` no build.gradle da app — sem isto os .so ficam DENTRO do APK e o nativeLibraryDir não recebe nada, tornando o proot inexequível.

### Changed

- **blog/email: o anúncio do Laboratório cresce com o terminal real.** O `product-announce` agora ACTUALIZA o post existente (slug estável) quando a versão muda — a v2.174.0 re-dispara os três canais: nova secção «Terminal Alpine Linux REAL — dentro da app» no blog, nova mensagem in-app e novo ponto de e-mail (`lb_li4`, ×8 línguas) a anunciar o terminal real com instalação num toque.
- **i18n: correções de conformidade no texto.** «Certificado reconhecido» passa a «Certificado verificável» (`h.why2t` ×8 línguas) e a promessa «milhares de estudantes» torna-se o honesto «junte-se aos estudantes que já aprendem aqui» (`h.ctaSub` ×8) — alinhado com os Termos e com a passagem «números verdadeiros» da v2.168.

### Quality

- tsc 0; eslint limpo em todos os ficheiros tocados; auditoria i18n 0 em falta (`lab.rt.*` ×17 ×8 línguas); templates de e-mail 1289/1289 (incluindo o novo `lb_li4`); deep-links 23/23; suítes PDF OK; build de produção OK com o Laboratório no seu chunk próprio e o plugin nativo isolado do bundle web.


## [v2.173.0] — 2026-12-07

*Lote EQ: a plataforma arranca os disfarces sazonais e cresce — os temas secretos SAÍRAM, toda a plataforma veste uma nova camada de design institucional (papel académico claro / tinta tecnológica escura, títulos serifa de display, grelhas blueprint, painéis premium), a landing torna-se uma página institucional, tudo fica mais responsivo e nasce um LABORATÓRIO DE PRÁTICA (editor CodeMirror + terminal Alpine simulado + ferramentas do dia-a-dia), anunciado no blog, in-app e por e-mail*

### Added

- **lab: o LABORATÓRIO DE PRÁTICA — espaço seguro para experimentar o que se aprende.** Três bancadas, 100% client-side (nada chega ao servidor): ① EDITOR DE CÓDIGO — CodeMirror 6 com realce HTML/CSS/JS, autocompletar, dobragem e temas claro/escuro, pré-visualização ao vivo num iframe sandbox com captura de erros, três exemplos prontos (cumprimentar, contador, relógio digital), execução automática com debounce de 700 ms, execução/reposição manual e exportação do experimento em .html; ② TERMINAL — Alpine Linux 3.21 SIMULADO (ash/busybox) com sistema de ficheiros em memória (~30 comandos: ls, cd, cat, head/tail, echo, touch, mkdir, rm, cp, mv, wc, grep, apk add/search/info/remove com lista de pacotes, uname, date, whoami, ps, free, df, uptime, history, neofetch com a arte ASCII do Alpine, clear e histórico com ↑/↓) para praticar a linha de comandos sem medo; ③ FERRAMENTAS — formatador/minificador de JSON com mensagens de erro, testador de expressões regulares com correspondências ao vivo, codificador/decodificador Base64 com detecção automática, conversor de cores (HEX↔RGB↔HSL com conta-gotas) e gerador de UUID v4 via Web Crypto — todos com botão de copiar.
- **lab: o CodeMirror entra num CHUNK PRÓPRIO.** O editor é lazy dentro da vista (que já é lazy) — o bundle principal da plataforma não cresce um byte; o editor (~400 KB com os cinco pacotes @codemirror/*) só descarrega quando alguém abre o Laboratório.
- **lab: pontos de entrada em todo o lado.** Nova rota pública `/lab` (deep-linkable), entrada na sidebar do estudante (Formação → Laboratório), cartão no menu «Mais» do header público e na sidebar pública, e um NOVO destaque no topo da página de ferramentas.
- **api/backend: pipeline de anúncio de novidades do produto.** Nova rota de admin/cron `POST /api/cron/product-announce` (CRON_SECRET ou sessão de admin) que anuncia um marco do produto em três canais com idempotência por versão em site_settings: publica o post no blog (slug estável, criado só se não existir, autor = primeiro admin), envia a notificação in-app a todas as contas activas (cap 2000, lotes de 500) e faz o fan-out de e-mails NO IDIOMA de cada utilizador com um novo template de e-mail em 8 línguas — respeita `preferences.email_off`, corre em lotes retomáveis de 250 por invocação (serverless + SMTP seguros) e guarda um offset para corridas seguintes terminarem a lista sem duplicar ninguém. Novo workflow `announce.yml` (disparo manual) que tira o CRON_SECRET das envs da Vercel (nunca impresso) e acciona a rota.
- **email: novo template de 8 línguas para o anúncio do Laboratório** (assunto, título, três pontos de funcionalidades, fecho, CTA) em pt/en/es/fr/de/ar/sw/zh.

### Changed

- **ui: a camada de design «Carsai Academy» — identidade institucional e tecnológica única.** A paleta base sai dos cinzas neutros: o modo claro veste PAPEL ACADÉMICO (branco com o mínimo calor) e o escuro veste TINTA TECNOLÓGICA (escuro com matiz azul profunda) — cards e popovers seguem; o raio global sobe para 0.75 rem para cantos mais suaves em toda a plataforma. Novos utilitários só-CSS usados nas páginas: `.carsai-display` (títulos serifa de display com as Lora/Merriweather já no bundle), `.carsai-eyebrow` (kicker espaçado com travessão da marca), `.carsai-rule` (régua académica dupla), `.carsai-panel` (superfície premium com borda hairline de gradiente e sombra de elevação tingida), `.carsai-panel-ink` (painel escuro institucional para CTAs), `.carsai-blueprint` (grelha blueprint discreta com máscara radial), `.carsai-halo` (brilho da marca), `.carsai-stat-num` (números tabulares), `.carsai-chip` (pílula institucional) e `.carsai-navlink` (navegação do header com sublinhado da marca que cresce em hover/activo).
- **ui: a landing torna-se uma página institucional.** O herói ganha a grelha blueprint + halo da marca sobre o fundo fluido e um kicker institucional acima do título animado, cujo tamanho passa a ser fluido (`clamp`) em vez de breakpoints fixos; a banda de estatísticas é reconstruída como banda académica (divisores verticais hairline no desktop, números serifados tabulares, micro-rótulos em versalete); «Em destaque» e «Publicações» recebem cabeçalhos com kicker + título serifa + régua; os cards do «Porquê» tornam-se painéis premium numerados (01/02/03 com distintivo de ícone flutuante); a caixa de downloads e o CTA final deixam a mancha de gradiente laranja pelo painel «ink» com grelha blueprint e chips institucionais.
- **ui: botões, cards, badges e inputs refinados.** Botões por omissão em `rounded-lg` com rótulo semibold e sombra em camadas tingida da primária (maior elevação no hover); o tamanho `lg` cresce para 44 px; cards em `rounded-2xl`; badges viram pílulas; inputs e textareas arredondam para acompanhar. O header ganha a hairline da marca (barra de gradiente de 3 px) acima da barra de vidro, e a navegação usa os estados de sublinhado que cresce.
- **ui: ritmo responsivo em todo o lado.** Novos paddings de secção fluidos (`.carsai-section` / `.carsai-section-tight` escalam com o ecrã), tamanhos fluidos para títulos do herói e das secções (`clamp`), gaps menores nos cards em telemóvel, e os alvos de toque ≥44 px mantidos — a plataforma lê-se premium dos 320 px ao 4K.

### Removed

- **ui: os TEMAS SAZONAIS SECRETOS saíram — todos.** O dono decidiu que a plataforma deve ter uma identidade consistente o ano inteiro: o motor sazonal (`seasonal.ts` com as portas de data Hijri/Umm al-Qura), o componente de sobreposição (neve, chão de neve, vinheta de geada, molduras de neve, estrelas e lanternas de Ramadan/Eid), o interruptor do admin e as três chaves i18n por língua, e a definição `seasonal_themes` saem do código. As secções da landing já não carregam as classes de geada. O logo fica intocado (é a versão personalizada do dono desde a v2.170).

### Quality

- tsc 0; eslint limpo em todos os ficheiros tocados (1 aviso pré-existente noutro ficheiro); i18n audit 0 em falta (novas chaves: `n.lab`, `lab.*` ×34 e `h.eyebrow` nas 8 línguas); deep-links 23/23; templates de e-mail 1289/1289 (o novo incluído); suites de PDF OK (cert 112/112, idcard, invoice, transcript 27/27); build de produção OK com o CodeMirror verificado no seu chunk lazy próprio.
## [v2.172.0] — 2026-12-06

*Lote EP: MOLDURAS TEMÁTICAS DE VERDADE — anéis de neve completos em todos os cards e botões, gorros de neve com estalactites e secções inteiras da home emolduradas; o floco solitário do canto saiu*

### Changed

- **ui: os cards usam uma MOLDURA COMPLETA de neve.** O floco solitário no canto e o gorro fino que o dono leu como «um cristal e uma linha por cima» saíram. Cada card agora ganha uma moldura de verdade: um ANEL de neve de 6 px em volta de todo o card (técnica de máscara CSS «content-box xor» — segue qualquer border-radius: cards rounded-xl, caixas rounded-3xl e formas de pílula) com grão de geada e gradiente branco→azul-gelo, mais um GORRO DE NEVE assente na borda superior — um banco de neve com silhueta ondulada contornada e CINCO ESTALACTITES de comprimentos diferentes penduradas 4–12 px para dentro do card. A borda azul-gelo e o brilho de geada continuam. Tudo é CSS/SVG puro (um SVG de gorro e um gorrinho partilhados por variáveis CSS), pointer-events-none, e cards com overflow-hidden mantêm o anel e as estalactites.
- **ui: os botões ganham a moldura em miniatura.** Cada botão veste um anel de geada de 3 px (a mesma técnica, segue rounded-md e rounded-full) mais um gorrinho de neve com três estalactites curtas na borda superior, sobre o halo gelado que já existia. Botões ghost incluídos — a moldura é o que torna a estação visível em cada acção.
- **ui: SECÇÕES inteiras emolduradas.** As três faixas de largura total da home (estatísticas, «Porquê», patrocinadores) recebem a banca de neve larga com estalactites ao longo da borda superior, e as duas caixas destacadas da home — a de download da aplicação e a CTA laranja — levam o tratamento completo (anel de geada de 7 px + gorro com estalactites; dentro da caixa CTA, que corta o conteúdo, as estalactites pendem do tecto). Cinco secções da landing carregam agora a estação, marcadas com as classes dedicadas `.carsai-frost` / `.carsai-snow-top`, para a decoração ficar confinada e desligar quando o tema acaba.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente noutro sítio); i18n audit 0 em falta (sem chaves novas); deep-links 23/23; templates de email 1289/1289; build de produção OK; o conjunto completo de molduras verificado numa pré-visualização isolada em modo claro E escuro (cards, todas as variantes de botão incl. pílula e ícone, faixa de largura total, caixa arredondada, CTA com overflow-hidden).

## [v2.171.0] — 2026-12-04

*Lote EO: o inverno assenta-se na página — a neve quase dobra de densidade (54 flocos no desktop, cortados por CSS no mobile), o fundo do ECRÃ ganha neve acumulada com montinhos, a janela veste uma vinheta de geada subtil e o gorro dos cards fica com a silhueta mais fina e ondulada*

### Alterado

- **ui: a neve ganha densidade e um CHÃO.** As três camadas passam de 34 para 54 partículas no desktop (24 ao longe, 18 ao meio, 12 de perto) — cada camada vive agora num div próprio e, em ecrãs ≤640 px, o próprio CSS corta parte dos flocos por camada (`display:none` por `:nth-child`), sem JavaScript, para o telemóvel não virar nevasca. Na base do ecrã nasce um CHÃO DE NEVE: duas carreiras de montinhos brancos (frente forte, fundo mais suave) sobre uma faixa contínua, com um halo azul-claro por cima — lê-se como neve acumulada no fundo da janela, em modo claro e escuro. As bordas do ecrã recebem uma VINHETA DE GEADA (gradiente radial muito subtil, centro intacto) — quase invisível no claro, um véu gelado no escuro. Tudo continua dentro da mesma sobreposição pointer-events-none, 100% CSS/SVG sem dependências, e `prefers-reduced-motion` continua a desligar tudo.
- **ui: o gorro dos cards fica mais fino e ondulado.** A faixa de neve no topo de cada card passa de uma carreira compacta para duas carreiras de montinhos com falhas à vista (raios 7 px/4,5 px em azulejos de 30/21 px sobre uma base de 5 px): a silhueta lê-se como neve pousada, não como uma barra branca.

### Qualidade

- tsc 0; eslint limpo no ficheiro tocado; auditoria i18n 0 em falta (nenhuma chave nova); deep-links 23/23; build de produção OK; chão de neve, vinheta e gorro verificados numa prévia isolada no navegador (claro + escuro) e a neve completa re-verificada no sítio em produção.
## [v2.170.0] — 2026-12-04

*Lote EN: o tema de Natal finalmente parece inverno — a neve é refeita com cristais de verdade em três camadas de profundidade, os cards ganham gorro de neve com moldura gelada e os botões um brilho de geada, e o logo deixa de usar gorro*

### Fixed

- **ui: a neve torna-se NEVE.** O tema anterior desenhava ~30 pontos brancos simples que liam como bolhas, não como flocos. A nova neve tem três camadas de profundidade — ao longe (pequena, lenta, desfocada, quase transparente), ao meio (flocos suaves de borda difusa + os primeiros cristais pequenos) e de perto (grandes cristais dendrite de 6 braços que rodam enquanto caem, ao lado de flocos nítidos e rápidos) — cada partícula balança no seu ritmo e leva um halo gelado que a mantém visível em fundos claros E escuros. 34 partículas, continua 100% CSS/SVG sem dependências, continua pointer-events-none e seguro com `prefers-reduced-motion`.
- **ui: os cards e os botões vestem-se de Natal.** Com o tema de Natal activo, uma classe no body liga a camada gelada: cada card ganha borda azul-gelo, brilho interior de geada e um GORRO DE NEVE — uma faixa de neve acumulada com o topo ondulado pousada no card — além de um floco no canto; os botões ganham reflexo branco no topo e halo gelado. Cards que cortam os cantos (`overflow-hidden`) mantêm a geada interior e a borda gelada. Os selectores miram os primitivos `data-slot` do shadcn — nenhuma classe de componente foi tocada.

### Removed

- **ui: o gorro sai do logótipo.** O gorro que a versão anterior desenhava sobre o logótipo não se encaixava na marca — o produto terá o seu próprio logo temático; a decoração de Natal vive na neve e nas molduras geladas em vez disso. A descrição em Definições do admin já não promete o gorro (reescrita ×8 idiomas).

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave reescrita ×8); deep-links 23/23; build de produção OK; o conjunto das molduras verificado numa prévia isolada no navegador (fundo claro + escuro, `overflow-hidden` incluído).
## [v2.169.0] — 2026-12-04

*Lote EM: os cursos dividem-se em dois tipos CLAROS — padrão (aulas fixas, sem ao vivo) e ao vivo (só sessões agendadas) com gerador de agenda recorrente; temas sazonais secretos vestem o site nas datas globais (Natal 1–31 de dezembro com neve e gorro no logo, Ano Novo, Ramadan, Eid al-Fitr e Eid al-Adha); a separação é garantida no servidor, explicada em todo o lado onde os cursos aparecem, e a coluna nova auto-repara-se na primeira escrita*

### Adições

- **cursos: dois TIPOS de curso com regras claras.** `courses.course_type` separa os formatos que o produto pediu: **padrão** (omissão — todos os cursos existentes incluídos) tem aulas FIXAS (vídeo, texto, PDF, quiz, trabalho) e o estudante avança ao seu ritmo — aulas ao vivo são recusadas; o novo tipo **ao vivo** tem SÓ aulas agendadas: cada aula é uma sessão com data e hora marcadas, o currículo É a agenda (ordenado por data), o progresso conta as sessões participadas (sem travas sequenciais, sem drip) e a conclusão do curso funciona como antes. A escolha FIXA quando o curso já tem aulas (os formatos são incompatíveis nas aulas) e o editor explica as duas opções à vista.
- **cursos: gerador de agenda recorrente.** Os editores de cursos ao vivo ganham «Agenda recorrente»: dias da semana, uma hora, duração, número de sessões — a plataforma gera as aulas «Sessão N» com as datas certas (até 60), pelo que «seg/qua às 18:00, 8 sessões» é um clique. A página Ao vivo do formador e a página Aulas abrem sessões nativamente para cursos ao vivo (novas sessões são recusadas em cursos padrão — o seletor só oferece os live).
- **cursos: o tipo é visível e explicado EM TODO O LADO onde os cursos aparecem.** Selo violeta «Ao vivo» nos cartões de curso (catálogo, destaques da home, os meus cursos, lista do formador, gestão do admin), faixa ao vivo no detalhe do curso com a data da PRÓXIMA SESSÃO (ou «sem sessões agendadas»), o currículo mostra a data/hora de cada sessão a violeta, o cabeçalho do classroom nomeia o tipo com uma linha de explicação, o catálogo ganha o filtro Formato (todos / padrão / ao vivo, persistido com os outros filtros), a lista de cursos do formador e o seletor da página Aulas marcam os cursos live, e o diálogo de edição do admin ganha o seletor de tipo (transições validadas no servidor).
- **ui: temas sazonais secretos.** O site veste-se sozinho nas datas globais, sem interruptor à vista: **Natal, 1–31 de dezembro** (neve discreta a cair + gorro de Natal no logo — o extra que o produto pediu), **Ano Novo, 1 de janeiro** (confetti), **Ramadan** (estrelas douradas a cintilar, crescente, lanternas a flutuar), **Eid al-Fitr** (Shawwal 1–3) e **Eid al-Adha** (Dhu al-Hijjah 10–12) com faíscas douradas e crescente. 100% CSS/SVG (zero dependências, zero imagens), pointer-events-none, nunca anunciado, respeita `prefers-reduced-motion`, reavaliado a cada 30 minutos; o calendário islâmico segue Umm al-Qura via Intl com tabela de recurso 2026–2030 (±1 dia). O admin desliga tudo em Definições → «Temas sazonais» (ligado por omissão).

### Alterado

- **api/backend: a coluna do tipo de curso auto-repara-se.** A primeira escrita de curso que leva `course_type` cria a coluna na hora pelas vias do próprio editor SQL (pg directo → Management API), pelo que a separação funciona logo no primeiro deploy sem esperar pelo «Reparar schema»; o `supabase/schema.sql` traz a coluna + CHECK para instalações novas e a migração é idempotente.

### Correções

- **cursos: os cursos ao vivo ficam isentos das travas de sequência.** O servidor recusava concluir uma aula cujas anteriores (por sort_order) não estavam concluídas e aplicava janelas de drip por posição — ambos os portões agora ignoram cursos do tipo live (as sessões são portadas pelo próprio horário; o estudante marca as que participou, por qualquer ordem), e o recálculo do progresso da inscrição conta TODAS as aulas de um curso live — a regra da v2.161 que excluía `lesson_type = live` deixaria os 100% inatingíveis lá.

### Qualidade

- tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); auditoria i18n 0 em falta (42 chaves novas ×8 — `cty.*` dos tipos de curso + `set.seasonal*`; o prefixo `ct.*` ficou com o formulário de contacto); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf 112/112 + invoice-pdf verde; build de produção OK.
## [v2.168.0] — 2026-11-29

*Lote EL: os números públicos dizem a verdade — a página inicial lê as MESMAS estatísticas reais da base de dados que a página Sobre (o «100%» fixo passa à contagem real de certificados emitidos), «certificado reconhecido» passa a «certificado verificável» alinhado com os Termos, as promessas «milhares de estudantes» saem dos textos públicos e os regex que o push anterior mutilou são restaurados*

### Alterado

- **ui: as estatísticas da página inicial partilham a fonte do «Sobre».** Os números do herói vêm agora da MESMA vista `public_stats` que a página Sobre e `/status` usam: cursos = cursos publicados, estudantes = estudantes registados, certificados emitidos = o total REAL (o 4.º cartão imprimia um «100%» fixo — hoje mostra 1, porque 1 é a verdade). O cartão dos formadores conta nomes DISTINTOS sobre a lista COMPLETA de publicados — o que exigiu o fim do corte: a home buscava só os primeiros 6 cursos (`slice(0, 6)`) para derivar os seus números, pelo que os destaques e todas as contagens derivadas viam apenas esses 6; o corte saiu e a secção de destaques escolhe sobre TODOS os cursos publicados.
- **geral: uma camada de correcções de texto sobre os dicionários.** O novo `src/lib/i18n/text-fixes.ts` aplica as regras de texto da plataforma aos 8 idiomas nas três vias de leitura — o PT eager e o seu fallback, cada chunk lazy de idioma ao entrar, e o agregador do servidor que alimenta as páginas SSR, `/status`, error/not-found e o chatbot. Os 8 `dict-*.ts` ficam intactos, pelo que as correcções sobrevivem à regeneração dos dicionários pelo pipeline de traduções — quando o pipeline incorporar os novos textos, basta esvaziar `TEXT_FIXES`.
- **certificados: «Certificado reconhecido» → «Certificado verificável».** O cartão «porquê» da página inicial diz agora o que os Termos já prometem: cada certificado tem um código único de verificação pública (`/verify/<serial>`) e comprova a conclusão do curso sem ser diploma académico nem credencial profissional regulada — «reconhecido» prometia mais do que os Termos suportam. Reescrito nos 8 idiomas pela camada de correcções, na mesma redação que a plataforma já usa na página Sobre, no kit de imprensa, nos docs e no e-mail de boas-vindas.
- **geral: as promessas inverificáveis saem dos textos públicos.** «Junte-se a milhares de estudantes moçambicanos» (CTA da página inicial) e «alcance milhares de estudantes…» (Virar formador) não convidavam ninguém a verificar um número que não existe — ambos falam agora da comunidade sem inventar escala ×8 idiomas; o post de boas-vindas dos dados de demonstração perdeu o «capacitar milhares de moçambicanos» também.

### Corrigido

- **push:** o bump do dependabot para o web-push 4.0.0 (ESM puro, sem export default) partiu o build nos dois pontos de uso — as importações passam a nomeadas (`generateVAPIDKeys` / `sendNotification`).
- **cursos/ui:** a detecção da prévia de vídeo e o divisor de parágrafos dos posts perderam os escapes dos regex no push anterior (`https?:\\/\\/`, `youtube\\.com`, `split(/<\\/p>/i)`) — um SyntaxError que partia o build; os regex correctos estão de volta (`https?:\/\/`, `youtube\.com`, `<\/p>`), as prévias mp4/data-URL voltam a renderizar como `<video>` e os posts voltam a dividir-se em parágrafos `</p>`.

### Qualidade

- tsc 0; eslint limpo nos ficheiros tocados (um aviso pré-existente fora da alteração); i18n 0 em falta (3 chaves reescritas ×8 pela camada de correcções, nenhuma chave nova); deep-links 23/23; build de produção OK.

## [v2.167.0] — 2026-11-17

*Lote EK: a caixa de ferramentas de DADOS fica completa — esvaziar tabelas e apagar por SELECÇÃO — o editor SQL resolve-se SOZINHO (cria o exec_sql que faltava, tenta assinaturas alternativas e corre por pg ou Management API quando o RPC não serve), a sidebar das áreas fica FIXA com rolagem própria e encolhe para só-ícones, o site sugere a APLICAÇÃO em algumas visitas, os e-mails de inatividade passam a «7 em 7 dias», as doações CONVERTEM moedas para MZN e o player retoma a aula onde o estudante parou*

### Added

- **administração: esvaziar tabelas.** Novo botão «Esvaziar tabela» na ferramenta de base de dados (tabelas não-só-leitura): apaga TODOS os registos com contagem real (ex.: notificações antigas), com confirmação própria e botões empilhados; `site_settings` fica de fora por segurança (esvaziá-la quebraria login, tema e pagamento) e todas as operações ficam nos registos de actividade.
- **administração: apagar por selecção.** O browser de registos ganhou uma coluna de escolha: quadrado por linha, «seleccionar todos» na página, contagem ao vivo, e o botão vermelho «Eliminar seleccionados (N)» apaga em lote (até 300 por vez) com confirmação — as linhas seleccionadas ficam realçadas e a selecção limpa-se ao trocar de tabela.
- **administração: diagnóstico do editor SQL.** Uma faixa de estado mostra, à abertura, o que existe: função `exec_sql` (✓ / ✗ / criada agora), chave de serviço, ligação pg directa e Management API — o administrador vê a CAUSA em vez de adivinhar erros; a resposta de cada execução diz por qual via correu (`rpc` / `pg` / `mgmt`).
- **ui: o site sugere a aplicação (em algumas visitas).** Novo diálogo «use a plataforma na aplicação»: aparece ~4 s depois de abrir a página, em ~50% das visitas elegíveis e no máximo 1× por 72 h (nunca dentro da app, nunca na página de descargas); lista as vantagens (aulas offline, notificações push, mais rápido e leve, gratuita para Android e computador) e empilha três botões — «Abrir a aplicação» (deep link `carsailms://open`, com dica de baixar se nada abrir), «Baixar a aplicação» e «Continuar no navegador» (que silencia por 7 dias).
- **cursos: retomar a aula onde parou.** O player guarda a posição do vídeo por aula (throttle de ~5 s) e ao reabrir salta para lá automaticamente (a partir de 15 s), com um aviso discreto «Retomado de 12:34»; a conclusão aos 95% limpa o registo sozinho.
- **api/backend: câmbio vs MZN (`/api/fx`).** Taxas de câmbio contra o MZN de fonte gratuita (open.er-api.com) com cache de 12 h no servidor e tabela de referência embebida como socorro — a resposta diz sempre qual a fonte, e o UI marca os valores convertidos com «≈».

### Changed

- **e-mails: inatividade «7 em 7 dias».** O reengajamento deixou de avisar uma vez por limiar (7/14/30/60/90) e passou a uma cadência FIXA: enquanto a conta não entra, recebe um e-mail a cada 7 dias de inatividade (7, 14, 21, 28 … até 90), no idioma de cada utilizador e com os dias no assunto; ao voltar a entrar o contador recomeça do zero (e os selos antigos são migrados automaticamente). O painel de configuração mostra a nova cadência e o campo de limiares saiu.
- **comunidade: moeda da doação escolhida pelo doador.** O formulário de doação ganhou um selector de moeda (MZN, USD, EUR, ZAR, GBP, BRL — por omissão MZN): o valor é gravado na moeda escolhida, o formulário mostra em tempo real o «≈ equivalente em MZN», e os botões de valores rápidos ficam apenas para MZN.
- **comunidade: totais de doações em MZN.** O total angariado da página pública e o total confirmado do painel de doações somam AGORA cada doação convertida para MZN (≈) — antes doações noutra moeda entravam na soma com o número cru como se fosse MZN; cada ficha/lista mostra o valor original + o equivalente em MZN.
- **ui: sidebar das áreas FIXA com rolagem independente.** No desktop a janela deixa de rolar a página inteira: o cabeçalho fica no topo, a sidebar tem rolagem PRÓPRIA (independente do conteúdo) e só o conteúdo principal rola. Um botão na própria barra encolhe-a para MODO SÓ-ÍCONES (largura fixa, ícones centrados com dica ao passar o rato, separadores em vez de cabeçalhos de grupo) — a escolha persiste entre sessões; no mobile tudo continua como era (offcanvas).
- **administração: o editor SQL resolve-se SOZINHO.** Quando o RPC `exec_sql` não existe, a primeira consulta CRIA-O automaticamente pela primeira via disponível (ligação pg directa ou Management API) e segue; scripts antigos com assinaturas diferentes (`query` / `query+max_rows` / `sql`) são reconhecidos e a assinatura boa fica memorizada; sem chave de serviço, o editor já não bloqueia com «SQL_NO_SERVICE_ROLE» — corre por pg directo ou Management API, e cada instrução devolve o erro real quando algo falha.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (41 chaves novas `db.*`/`ap.*`/`n.*`/`dn.approx`/`set.inactWeekly`/`st.resumedAt` ×8; `set.inactTh`/`set.inactHint` retiradas ×8); deep-links 23/23; mail-basic 1289/1289; cert-pdf, idcard-pdf (112/112) e invoice-pdf verdes; build de produção OK.

## [v2.166.0] — 2026-11-14

*Lote EJ: o chatbot fica MULTI-PROVEDOR — lista de provedores na base de dados com um PRIORITÁRIO e fallback automático, teste por provedor, z.ai como provedor normal da base de dados sem variáveis de ambiente — e o cérebro GGUF no servidor sai após se mostrar instável em produção*

### Added

- **ia: chatbot multi-provedor com prioritário + fallback.** A configuração passou de um par «provedor + chave» para uma **lista** na base de dados (`site_settings.chatbot_providers`): cada entrada = um provedor (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini ou um endpoint personalizado OpenAI-compatível) com nome, endpoint, chave da API, modelo e interruptor activo. Cada tipo traz **endpoint e modelo por omissão** (editáveis). Um provedor é o **prioritário** (`chatbot_active_provider`): o chat responde por ele primeiro e, quando falha, os outros activos com chave preenchida respondem pela ordem da lista (**fallback**). Um timeout por provedor (45 s) e um orçamento global de tempo mantêm o chat responsivo mesmo quando vários provedores falham; o provedor que realmente respondeu dá o nome ao rodapé («Powered by CarsaiBot · …»), aos registos do chat e ao bot do Discord (que segue a mesma cadeia). O editor no painel (Definições → Chatbot) empilha todas as acções: testar / definir como prioritário / mover para cima / mover para baixo / remover, com um selector para adicionar provedor.
- **ia: um teste para cada provedor.** Cada cartão de provedor tem o próprio botão de teste com latência real e o erro real (falta de chave, estado HTTP, resposta vazia); a caixa de diagnóstico testa todos os provedores configurados em lote (prioritário primeiro) e «a funcionar» só aparece após uma resposta real. O endpoint de diagnóstico aceita o id de um provedor para o testar isoladamente.
- **geral: migração automática.** Na primeira leitura, uma base de dados que ainda tenha a configuração antiga «provedor + chave» semeia a nova lista a partir dela (o provedor «local», retirado, não é migrado) — nada para refazer à mão.

### Changed

- **ia: z.ai passou a provedor normal da base de dados.** Base URL (`https://api.z.ai/api/paas/v4`) + chave da API guardadas na base de dados como nos outros provedores (modelo por omissão `glm-4.5-flash`); a cadeia por variáveis de ambiente (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) saiu do chat, das rotas de IA (geração de quizzes, sugestões de Q&A, importação de programas, geração de conteúdo), da moderação e dos embeddings — tudo segue a mesma cadeia prioritário → fallback. A SDK integrada sem chave fica apenas como fallback de custo zero do z.ai.
- **segurança: as chaves das APIs dos provedores não chegam a utilizadores não-admin.** A lista de provedores leva as chaves dentro do JSON — o GET de definições agora remove-as para clientes não-admin (fica uma bandeira `has_key`); o editor do admin mantém-nas editáveis.

### Removed

- **ia: o cérebro GGUF no servidor sai.** O provedor «local» (LFM2.5-230M via `node-llama-cpp`) deixou a plataforma — no runtime serverless respondia com demoras longas ou não respondia. A dependência, a configuração de tracing serverless para ele, os campos da UI do chatbot, as tentativas do diagnóstico e o rótulo do motor no widget saíram; o `@wllama/wllama` já tinha saído na v2.164 — a plataforma corre IA apenas pelos provedores configurados.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (13 chaves novas `ad.prov*`, 4 reescritas e o trio `ad.local*` retirado ×8); deep-links 23/23; mail-basic 1289/1289; build de produção OK.

## [v2.165.0] — 2026-11-14

*Lote EI: o cérebro do servidor CARREGA a sério no runtime serverless — o ficheiro de tracing em falta corrigido, binários CPU-only, e um erro honesto com o motivo real quando o provedor configurado falha*

### Fixed

- **ia: o GGUF local agora carrega no runtime serverless.** O cérebro do chatbot morria no import com `ENOENT …/llama/binariesGithubRelease.json` — o pacote lê esse JSON EM TOP-LEVEL no import e o ficheiro não viajava no tracing da função (só `dist/**` e o binário CPU iam), por isso qualquer chamada ao modelo local caía no enganoso «Nenhum provedor de IA está configurado» e o teste de ligação reportava «a funcionar» apenas pelo estado idle. O ficheiro agora viaja nas seis rotas que podem chegar ao provedor local (`/api/chat`, `/api/chat-test`, `/api/qa-suggest`, `/api/quiz-gen`, `/api/syllabus-import`, `/api/discord/interactions`) através de uma lista de trace partilhada — verificado nos ficheiros de trace construídos (JSON + o addon nativo + as bibliotecas partilhadas presentes, ≈41 MB por função).
- **ia: CPU-only no servidor, sem tentativas de compilação.** `getLlama({ gpu: false, build: 'never' })` — a sonda CUDA/Vulkan é saltada por completo (não há GPU no serverless) e um pré-compilado em falta dá agora um erro claro em vez de o runtime tentar compilar o llama.cpp dentro do lambda (impossível).
- **ia: o teste de ligação só reporta sucesso após uma geração real.** A sonda de estado deixou de contar como «a funcionar» com o modelo apenas idle — o alvo «a funcionar» do painel passa a reflectir uma resposta efectiva do modelo.
- **ui: erro honesto do chatbot quando o provedor configurado falha.** O stream do chat leva o motivo real da falha (`no_provider:<motivo>`) e o widget mostra-o traduzido nas 8 línguas (chave nova `cb.providerFail`) em vez do genérico «Nenhum provedor de IA está configurado» — o administrador vê a causa real directamente no chat.

### Quality

- tsc 0; eslint limpo nos ficheiros tocados; auditoria i18n 0 em falta (1 chave nova ×8); deep-links 23/23; mail-basic 1289/1289; o import do `node-llama-cpp` verificado contra o pacote real (89 exports); build de produção OK com o tracing das seis rotas confirmado nos `.nft.json`.

## [v2.164.0] — 2026-11-14

*Lote EG–EH: o cérebro do chatbot passa para o SERVIDOR — LFM2.5-230M corre no backend sem API externa de IA e sem descarregamentos para o utilizador — e a estrutura legal fica completa: páginas de DMCA e de Política de Cookies juntam-se aos Termos e à Privacidade*

### Added

- **ia: EG — o cérebro do bot corre no servidor.** Novo provedor «local» para o chatbot: llama.cpp nativo (`node-llama-cpp` 3.22.3) executa o GGUF (LFM2.5-230M Heretic, Q4_K_M, ≈146 MB) dentro do backend — **nenhuma API externa de IA e nada para o utilizador descarregar**. O admin define a fonte do modelo em Definições → Chatbot (vazio = o LFM2.5-230M Heretic Q4_K_M oficial; qualquer outro «repo:quant» da HuggingFace ou um URL https directo a um `.gguf` também serve); o modelo descarrega UMA vez para o cache tmp do servidor (salta quando o ficheiro já existe com o tamanho remoto), fica enquanto a instância estiver quente, e a geração é limitada por construção: uma resposta de cada vez por instância (fila interna), max_tokens 240, temperature 0.1 + top_k 50 (recomendação da Liquid AI para o LFM2.5), contexto 4k e timeout de geração de 50 s. O streaming chega ao widget token a token pelo mesmo caminho SSE, o rodapé do widget nomeia o motor («IA local · servidor»), e o mesmo cérebro serve o bot do Discord (`/lms chat`) e as rotas de geração assistida (geração de testes, sugestões de Q&A, importação de programa) quando o provedor é o local. O diagnóstico do chatbot ganhou duas tentativas locais: o estado do modelo (idle/downloading/loading/ready/error com progresso e a fonte resolvida) e uma geração mínima real que também aquece a instância. Os binários nativos viajam APENAS na variante CPU linux-x64 — as variantes CUDA/Vulkan/ARM ficam fora dos bundles serverless (≈40 MB por função afectada) — e a moderação IA em `/api/data` salta deliberadamente o provedor local (um modelo de 230M não é um moderador de conteúdo, e a rota de dados não embarca os binários).
- **documentação e suporte: EH — DMCA e Política de Cookies completam a estrutura legal.** Duas páginas públicas novas seguindo a estrutura dos modelos General-Legal: `/dmca` (8 secções: compromisso com direitos de autor, agente designado, elementos de uma notificação válida, tratamento após notificação, contra-notificação, infractores reincidentes, responsabilidade por falsas notificações 512(f), contacto) e `/cookies` (6 secções: o que são cookies, armazenamento essencial vs preferências, serviços de terceiros, publicidade e rastreamento, controlo no navegador, alterações e contacto) — ambas com conteúdo personalizado pelo admin como Termos/Privacidade (`site_settings.dmca_content`/`cookies_content`), em 8 idiomas, ligadas no rodapé, listadas no sitemap, e conhecidas pelo CarsaiBot: perguntas sobre direitos de autor/DMCA ou cookies mapeiam para estas páginas e o bot responde a partir delas sob as regras de links clicáveis habituais.

### Changed

- **ia: o modo no aparelho foi reformado.** O caminho wllama da v2.163 saiu por completo — o widget perdeu o botão Cpu, o progresso do download e a oferta do cérebro local quando não há provedor; o widget fala apenas com `/api/chat` e o rodapé mostra o motor que o servidor realmente usou. As definições do admin ganharam campos condicionais: com o provedor local, a chave de API, o base URL e o modelo da nuvem saem do caminho para dar lugar a um único campo de fonte do modelo.

### Removed

- **repositório: `@wllama/wllama` saiu da superfície de dependências** junto com a referência wasm do CDN, `src/lib/local-ai.ts` e o endpoint `/api/chat-context` (feito para o modo no aparelho, sem uso desde então); o único llama.cpp da plataforma é agora o build nativo do servidor.

### Quality

- **testes:** tsc 0; eslint limpo nos ficheiros tocados (o único aviso pré-existente do OAuth intocado); auditoria i18n 0 em falta (3 frases de administração + 32 frases legais ×8 idiomas; as 6 frases `cb.local*` reformadas ×8); suíte do chatbot-engine 38/38; **o cérebro do servidor verificado de ponta a ponta em CPU real** — o GGUF resolve e descarrega via resolvedor «repo:quant» da HF (146 MB), o modelo monta em ~1 s com contexto 4k e um prompt multilingue alicerçado responde correctamente a ≈50 chunks/s com os parâmetros exactos que o servidor usa; build de produção OK com o tracing do llama confinado ao binário CPU linux-x64.

## [v2.163.0] — 2026-11-14

*Lote EE–EF: o CarsaiBot ganha um cérebro no aparelho — LFM2.5-230M corre no browser sem qualquer carga no servidor — e o design fica premium: three.js saiu, o herói veste gradientes fluidos, as animações decorativas foram embora*

### Added

- **ia: EE — o bot ganha um cérebro NO APARELHO, LFM2.5-230M.** Um modelo leve (LFM2.5-230M Heretic, quantização Q4_K_M) passa a ser o cérebro de recurso do chatbot, e **corre 100% no aparelho do utilizador**, dentro do browser/WebView, via llama.cpp compilado para WebAssembly (`@wllama/wllama` 3.13.0) — o servidor nunca gera um token. Um novo endpoint `/api/chat-context` devolve apenas o contexto COMPACTO (dados do utilizador, trechos RAG, as páginas institucionais reais, ferramentas em tempo real, as regras de LINKS e de entrega, a página em que o utilizador está), medido para os 4k de contexto de um modelo de 230M. O GGUF (`mradermacher/LFM2.5-230M-heretic`, Q4_K_M, ≈146 MB) descarrega UMA vez do CDN da HuggingFace e fica no cache do browser (CacheManager do wllama) — nunca toca no repositório (o GitHub bloqueia ficheiros >100 MB, e o repo é o produto) e nunca carrega no servidor. A geração segue a recomendação oficial da Liquid AI (temperature 0.1, top_k 50), o `cache_prompt` reutiliza o system prompt entre turnos, as respostas chegam token a token e o descarregamento pode ser abortado. O interruptor é o botão Cpu no cabeçalho do widget; quando a nuvem não tem provedor, o widget OFERECE o cérebro local com um único botão empilhado («Ativar IA local») e reenvia a pergunta pendente sozinho assim que o modelo fica pronto. O modo persiste entre visitas, o modelo sai da memória quando o widget fecha e mensagens honestas cobrem aparelhos sem suporte e arranques falhados (6 frases novas ×8 idiomas). O detector de escalada (ED) também corre no modo local — pedir um humano localmente continua a avisar a equipa.
- **ui: EF — design fluido premium substitui o three.js.** O enxame 3D do herói (`three` + `@types/three`, o componente `hero-scene`) SAIU — no lugar entra um `FluidBackdrop` 100% CSS: três manchas de gradiente da marca (tom ember no herói escuro, um tom claro pronto para superfícies claras) com grão fino à la Linear/Vercel. Sem `filter:blur`, sem JavaScript — a suavidade vem dos próprios gradientes radiais; as manchas driftam só no desktop (≥1024px) e ficam perfeitamente paradas no telemóvel, no modo leve e com `prefers-reduced-motion`. A camada de parallax, os ícones flutuantes, as bolhas a subir, o guilhoché a girar e as estrelinhas a surgir saíram com ele — o herói é agora uma lavagem fluida de cor da marca com o conteúdo real por cima.

### Changed

- **ui: EF — animações decorativas saíram, o feedback de carregamento fica.** O sistema de reveal ao rolar (conteúdo a deslizar entrar/sair em todas as páginas) foi reformado — os elementos estão simplesmente LÁ quando o ecrã os atinge; o logótipo do herói deixou de flutuar; `framer-motion` e `tailwindcss-animate` saem das dependências (ninguém os usava mais). Ficam, porque significam algo: o cursor da máquina de escrever, o surgir em tabs/barras, skeletons, spinners e todo o micro-feedback de hover/focus. As páginas ficam firmes e rápidas — o visual premium carrega o design em vez do movimento.
- **android/desktop: EE — o cérebro local embarca na mesma interface.** O rodapé do widget nomeia o motor com honestidade («IA local · LFM2.5-230M» vs o motor da nuvem), e todo o fluxo local funciona sem alterações na WebView Android e no shell desktop Electron — a sandbox WASM não precisa de permissões, chaves, nem rede depois do único download.

### Removed

- **repo: os resquícios das sessões interrompidas foram embora.** Duas sessões paradas deixaram entulho na árvore de trabalho: o motor de regras da v2.13 (`carsai-brain.ts`, 710 linhas sem uso), o caminho transformers.js ressuscitado (`on-device-ai.ts`, sem uso desde a v2.37), um esquema Prisma à solta + `db.ts` a importar `@prisma/client` — que nunca foi dependência (o tsc só sobrevivia porque o ficheiro estava excluído à força do tsconfig), um `test_brain.ts` para o motor morto, e a desordem da era `config.xml` fica onde as ferramentas de build ainda a leem. Todos os ficheiros mortos eliminados; a exclusão no tsconfig já não é precisa.
- **ci: o workflow partido e redundante saiu.** O `build-and-release.yml` tinha YAML inválido (`branches: ain]` — o GitHub nunca o aceitou, nunca correu) e duplicava o pipeline real: o deploy web pertence à Vercel, os builds assinados de APK/AAB/desktop vivem no repositório hub. Removido.

### Fixed

- **navegação: a colisão de rotas que partia builds locais está resolvida para sempre.** A mesma sessão interrompida tinha cometido por acidente `src/app/page.tsx` e `src/app/sitemap.ts` — o primeiro colide com a catch-all opcional `[[...slug]]` (o Next 16 recusa dois donos de «/»), o segundo com a rota explícita `sitemap.xml/route`. A v2.162 saiu porque esses ficheiros ficaram untracked e a Vercel nunca os viu; todo o build LOCAL precisava do gesto de «os tirar durante o build» anotado naquela release. Ambos os ficheiros estão agora apagados do repositório — o Turbopack compila limpo, sem nenhum gesto de contorno.
- **ia: EE — o widget volta a compilar de facto.** A sessão interrompida deixou o `chatbot-widget.tsx` a importar `@/lib/local-ai` — um módulo que nunca existiu — e o merge dos bumps da dependabot tinha deixado o lockfile npm velho face ao `package.json` (three/framer-motion ainda pinados, wllama em falta). O módulo agora embarca (wrapper do wllama com progresso, abort, streaming e descarga) e os dois lockfiles (`package-lock.json`, `bun.lock`) foram regenerados em sincronia.

### Quality

- **testes:** tsc 0; eslint limpo nos ficheiros tocados (o único aviso pré-existente do OAuth intocado); auditoria i18n 0 em falta (6 chaves novas ×8); deep-links 23/23; mail-basic 1.289; chatbot-engine 38; PDFs de carteirinha 112/112; suítes de certificado + factura verdes; **build de produção OK sem gestos de contorno** — as colisões de rotas saíram do repositório.

## [v2.162.0] — 2026-11-03

*Lote EA–ED: o CarsaiBot lê páginas reais, responde com links clicáveis e escala para humanos — e a lista de ficheiros da base de conhecimento finalmente mostra os anexos*

### Added

- **ia: EA — o bot lê as páginas REAIS.** Pergunta pelos termos («como funcionam os termos?») e o CarsaiBot responde com o texto EXACTO que a página mostra: a pergunta é mapeada para a página institucional e o conteúdo que a vista renderiza (a mesma fonte `site_settings`) entra no system prompt — termos, privacidade, sobre/contacto, virar formador, o fluxo de suporte/tickets e a página de download da app; a detecção de intenção funciona nos 8 idiomas (sem acentos, à prova de falsos positivos), o texto lido fica em cache 10 minutos e o prompt ordena dizer ONDE clicar e fechar com um link clicável para a página. Nada precisa de estar indexado — funciona mesmo que «Indexar tudo» nunca tenha corrido.
- **ia: EC — toda a resposta traz links clicáveis.** Uma regra de LINKS obrigatória entra no system prompt dos DOIS canais (widget do site e Discord): sempre que o bot menciona uma página, curso, trilha, publicação ou recurso, escreve um link completo em Markdown `[Clique aqui](URL)` com o domínio real — nunca um caminho solto `/rota`, nunca `localhost`, nunca um endereço inventado. O widget já renderiza links Markdown como âncoras laranja sublinhadas que abrem num novo separador.
- **ia: ED — quando o bot não consegue ajudar, a equipa fica a saber.** Dois detectores, ambos discretos: o utilizador pede explicitamente um humano («falar com o suporte», «talk to a human», «转人工», frases de frustração — acentos opcionais) ou a própria resposta do bot admite que não consegue ajudar. A equipa recebe então (1) um sino in-app para cada administrador («CarsaiBot precisou de ajuda humana», com a pergunta e a rota, a ligar à área de tickets) e (2) o e-mail brandido de suporte em português (convenção da plataforma para correio da equipa) com quem, onde, quando e o que foi perguntado — enquanto o bot responde com uma entrega empática apontando ao ticket de suporte. Limitado a 1 alerta por utilizador a cada 30 minutos; corre no widget do site e no Discord; nunca bloqueia o chat (import dinâmico, falhas silenciosas).

### Fixed

- **ia: EB — a lista de ficheiros da base de conhecimento estava SEMPRE vazia.** O ecrã da base de conhecimento no admin tem um cartão de ficheiros anexados (PDF/TXT/MD) com botões de remover desde a v2.18 — mas o endpoint GET fazia `select` apenas de `course_id, emb_model`, o filtro `source='file'`/`file_name` nunca encontrava nada e `files` nunca voltava. O pedido «deveria listar arquivos anexados (podendo remover também)» era a metade em falta de uma funcionalidade já lançada; o select passa a trazer os dois campos, os uploads aparecem com a contagem de chunks e a remoção funciona de ponta a ponta. O mesmo ponto cego mantinha o contador `pages_chunks` errado — agora conta correctamente.

### Quality

- **testes:** novo `test-chatbot-engine.mjs` — **38 verificações** sobre o motor partilhado (deteção de escalação em 8 idiomas incluindo escrita sem acentos, a armadilha do artigo em «falar com **o** suporte» e falsos positivos como «quero falar com o instrutor»; a varredura de respostas de entrega; as orientações de LINKS/handoff; a leitura de páginas com settings simuladas, incluindo a cache de 10 minutos e intenções negativas); tsc 0; eslint limpo nos ficheiros tocados; i18n 0 em falta (sem chaves novas); mail-basic 1.289; deep-links 23/23; PDFs de certificado + factura + crachá verdes; build de produção OK.

## [v2.161.0] — 2026-11-02

*Lote DV–DZ: aulas ao vivo independentes · push sempre activo · notificações importantes (e-mail + Discord) · passe de design/responsividade · resgate de links antigos*

### Added

- **email: DY — agendar aula ao vivo passa a enviar e-mail a todos os inscritos.** O e-mail brandido sai no idioma de cada aluno (curso, título da aula, data e hora, chamada para a página Ao vivo) quando o formador cria uma aula live com data futura ou muda a data — re-gravações com a mesma data nunca re-enviam. Respeita o «E-mail de notificações», fica silencioso sem SMTP, tecto de 300 destinatários por live.
- **discord: DY — a comunidade também fica a saber das aulas ao vivo.** Uma live agendada num curso publicado publica «Aula ao vivo agendada» com o curso, a data (UTC) e o link; novo interruptor «Lives agendadas» em Definições → Discord (LIGADO por omissão em instalações novas). Mesma guarda de transição do e-mail: só datas novas anunciam.
- **email: DY — os certificados de TRILHA ganharam o seu e-mail brandido.** Os de curso avisam o estudante desde o início; o de trilha (com taxa, emitido na página da trilha) passa a enviar o mesmo tipo de e-mail com o título da trilha e o código de verificação.
- **ui: DX — alvos tácteis de 44px em ecrãs de toque.** Em dispositivos `pointer: coarse` (telefones/tablets) botões, campos, selectores e textareas ganham a altura mínima padrão de alvo táctil; o desktop fica pixel-idêntico. Interruptores ganham uma área de acerto invisível maior.
- **ui: DX — o catálogo de cursos entra com animação.** Os cartões do catálogo usam agora o mesmo reveal com IntersectionObserver e stagger pequeno da home; o lote do «carregar mais» anima ao chegar.

### Changed

- **android: DW — as notificações push ficam SEMPRE ACTIVAS.** O push não precisa de permissão do utilizador — é habilitado por omissão e não pode ser desligado. O fan-out no servidor (`sendPushAll`) deixa de ler a preferência `push_off`: todos os dispositivos registados recebem push (eventos multicanal, digests semanais, lembretes do calendário, envios do admin, anúncios de versão). A linha das Definições virou um selo fixo «Sempre activas» (a preferência de e-mail mantém o interruptor) e o cartão de push do perfil subscreve o dispositivo automaticamente — sem botões de activar/desactivar; se o navegador bloquear notificações, diz-o com honestidade. O aviso único de permissão do navegador (só na web) é do sistema, não da plataforma.
- **classroom: DV — as aulas ao vivo saem da lista de aulas.** O currículo, a progressão sequencial, anterior/próxima, o drip, o progresso por módulo e os portões de testes contam SÓ aulas normais; as lives passam a ser acessadas de forma independente. O lateral ganha um atalho «Ao vivo» empilhado com o nº de lives agendadas, que leva à página Ao vivo (contagem decrescente, Google Calendar, sala Jitsi). A live continua a abrir directamente quando navegada da página Ao vivo — a guarda de desbloqueio deixa de a expulsar para a primeira aula aberta.

### Fixed

- **api/backend: DV — os 100% de progresso eram inatingíveis em cursos com aulas ao vivo.** O recálculo de progresso no servidor contava lives no total enquanto o classroom (certo) nunca exige concluí-las; agora o total exclui `lesson_type = 'live'`, e o portão do teste final, os e-mails de conclusão e o pedido de certificado funcionam como esperado.
- **navegação: DZ — os links antigos `/n<slug>` são resgatados.** Links partilhados entre a v2.157 e a v2.160 traziam o prefixo morto `/n<slug>` e caíam no 404; a página de não-encontrado passa a redireccionar essa forma exacta para o post certo (`/nbem-vindo` → `/post/bem-vindo`). Todos os links já espalhados no mundo começam a funcionar.

### Quality

- **testes:** `test-mail-basic` cresceu para **1.289 verificações** (os 2 eventos novos ×8 idiomas: paridade de chaves, campos não vazios, consistência de placeholders); auditoria i18n 0 em falta (5 chaves novas ×8); tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); deep-links 23/23; suites de PDF de cert + factura + crachás verdes; build de produção OK.

## [v2.160.0] — 2026-10-31

*Lote DU: os links partilhados levam a rota e a origem reais — `/post/<slug>` em vez do `/n<slug>` morto, e `siteOrigin()` em vez do localhost da WebView*

### Fixed

- **navegação: DU — o link partilhado é o link VERDADEIRO.** O relato: «se o link verdadeiro é /post/bem-vindo, o link partilhado fica /nbem-vindo e via app vira https://localhost/nbem-vindo». Duas falhas numa linha só. (1) A partilha de posts construía `/n<slug>` — um prefixo de rota antiga que não leva a lado nenhum; o `mainEntityOfPage` do JSON-LD do post apontava para o mesmo endereço morto. Ambos constroem agora `/post/<slug>`, a rota que realmente existe. (2) Todos os URLs partilhados usavam `window.location.origin`, que dentro da WebView nativa (Android Capacitor, Electron) é `localhost`, não a produção. O novo `siteOrigin()` (no `app-shell.ts`) devolve a base da API de produção dentro do bundle da app, produção em dev local, a origem actual no site real e `NEXT_PUBLIC_SITE_URL` no servidor — e todos os pontos de partilha/QR passam por ele: partilha de post + JSON-LD do post, partilha de curso (`/c/<slug>`), partilha de certificado, o QR dos «meus certificados», os QR das páginas imprimíveis e das pré-visualizações de PDF (curso e trilha), o gerador web de PDFs (`cert-download`), a partilha da carteirinha + o seu QR (`/u/<handle>`), a pré-visualização de desenhos de certificado e o endpoint de interacções do Discord mostrado nas definições de admin. O ramo OAuth da web fica intocado (a app tem o seu fluxo próprio de InAppBrowser).

### Quality

- **testes:** tsc 0; eslint limpo nos ficheiros tocados (o único aviso é o `location.assign` do OAuth pré-existente, intocado); i18n intocado (nenhuma cadeia nova); build de produção OK.

## [v2.159.0] — 2026-10-31

*Lote DK–DT: e-mails automáticos para mais 4 acções específicas · o FIM dos e-mails de notificação duplicados · o Discord cresce — anúncios públicos de trilhas e materiais da loja, `/lms trilhas` + `/lms materiais`, contador semanal de cursos*

### Added

- **email: DK — quem convida recebe o e-mail «convite aceite».** Quando alguém cria conta com um código de referência, o convidante ganhava +50 pontos e o sino — mas nenhum e-mail. Agora `notifyReferralBonus` (disparada da rota de registo logo depois do bónus) envia o e-mail brandido no idioma do convidante: quem entrou, os +50 pontos e o link para a página de referências. Silencioso sem SMTP; respeita a preferência «E-mail de notificações»; nunca bloqueia o registo.
- **email: DL — o formador recebe a dúvida nova do aluno.** Uma nova linha em `lesson_qa` envia e-mail ao formador do curso (no idioma dele): quem perguntou, em que curso, com link directo para a aula. O sino existia desde a v2.50 (`qaNotifyInstructor`) — o e-mail era a metade que faltava. Perguntas do próprio formador saltam; o «resposta recebida» do estudante continua no seu caminho próprio.
- **email: DM — o aluno recebe o trabalho avaliado com a nota.** Quando uma submissão é avaliada (estado ou nota presente, com guarda de transição para não reenviar em re-gravações), o aluno recebe um e-mail brandido com o título do trabalho, a NOTA e o link para a página de trabalhos — substituindo a cópia genérica do fan-out por um e-mail de marco.
- **email: DN — o dono da instituição recebe o pedido de adesão.** Um insert pendente em `institution_members` (nunca linha própria ou de dono) envia e-mail ao dono da instituição: o nome do candidato, a instituição e o link para a gestão de membros. O sino existia; o e-mail agora acompanha-o.
- **notifications: DQ — o Discord anuncia trilhas publicadas.** A família pública cresce (regra v2.101 mantida): uma linha de `learning_paths` a chegar a `published` (insert ou transição de update — re-publicações nunca repetem) publica um embed com a descrição, o número de cursos da trilha, o nível e a nota de ordem sequencial, com link para a área de trilhas. Interruptor «Trilhas publicadas» em Definições → Discord, traduzido ×8; LIGADO por omissão em instalações novas.
- **notifications: DR — o Discord anuncia os materiais da loja.** Uma linha de `materials` a chegar a `approved` (mesma guarda de transição) publica a novidade da loja: título, descrição, preço (ou 🆓) e tipo, com link para a área de materiais. Interruptor «Materiais aprovados na loja» traduzido ×8; LIGADO por omissão em instalações novas.
- **discord: DS — o digest semanal conta os cursos publicados na semana.** `collectPlatformWeeklyStats` ganha `weekCourses` (cursos publicados criados nos últimos 7 dias); o campo entra no embed do Discord E no e-mail semanal da equipa.
- **discord: DT — `/lms trilhas` + `/lms materiais`.** Dois novos subcomandos públicos: as últimas 5 trilhas publicadas (nível, nota de ordem, descrição curta) e os últimos 5 materiais aprovados na loja (preço ou grátis); o embed de ajuda e o guia passo-a-passo do admin (passo 6) passam a listá-los, traduzido ×8. O endpoint de interacções apanha-os automaticamente (dispatch genérico).

### Changed

- **email: DP — os e-mails de notificação respeitam a preferência «E-mail de notificações».** A preferência que já tirava os utilizadores dos fan-outs desde a v2.136 (AE) passa a governar TAMBÉM os e-mails brandidos por evento: as 40 buscas de contacto dentro do `notifyDataEvent` passam por `getNotifContact`, que devolve null quando `preferences.email_off` está activo. Os transaccionais puros (recuperar palavra-passe, boas-vindas) não passam por ali e continuam sempre.

### Fixed

- **email: DO — o FIM dos e-mails de notificação duplicados.** Uma dúzia de eventos entregava DOIS e-mails à mesma pessoa: o brandido do `notifyDataEvent` E a cópia genérica do fan-out que o sino dispara (`emailOn` tratava essas tabelas como «descobertas»): inscrições (aluno E formador), certificados (ambos), mensagens (brandido com tecto + genérico sempre), saques, trabalhos avaliados, decisões de KYC, adesão/decisão de instituição, moderação de materiais, compras de materiais, anúncios de parceiro, activação de parceria, associação à equipa e inscrições em trilhas. As tabelas com e-mail brandido próprio ficam de fora do fan-out genérico (conjunto `NOTIF_BRANDED` no `emailOn`) — UM e-mail por evento; o sino e o push continuam exactamente como estavam.

### Quality

- **tests:** novo `scripts/test-mail-basic.mjs` — **1.193 verificações**: as 8 línguas têm exactamente as mesmas chaves, cada entrada tem assunto/título/corpo/cta não vazios, os placeholders são consistentes por evento entre línguas, os 4 eventos novos trazem as suas variáveis (`name`/`subject`/`grade`) e nenhuma chaveta partida sobrevive; auditoria i18n **0 em falta** (4 chaves novas ×8 + `dis.step6` reescrito ×8); tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); PDFs de certificados + facturas passam; build de produção OK.

## [v2.158.0] — 2026-10-30

*Lote CZ–DJ: a app abre links https partilhados NA PÁGINA certa (Android App Links verificados) · a plataforma fica LEVE no telemóvel — o JS inicial desce 3,18 → 1,72 MB (−46%) com chunks preguiçosos por área e dicionários por idioma · modo leve · failsafe de arranque · cache de leitura*

### Added

- **android: DA — Android App Links VERIFICADOS.** O site passa a servir `/.well-known/assetlinks.json` com a impressão digital SHA-256 do certificado de assinatura release real (extraída do APK publicado; o keystore vive nos segredos do hub, estável até 2053) e o intent-filter https passa a `android:autoVerify="true"` no patch do Capacitor — o Android verifica a associação e abre `https://carsailms.vercel.app/…` DIRECTAMENTE na app, sem chooser. O esquema personalizado `carsailms://` continua igual.
- **ui: DI — Modo leve.** Interruptor no diálogo de aparência («Modo leve») que desliga animações e efeitos pesados em toda a plataforma: a cena three.js do herói descarrega ao vivo, as transições/animações CSS ficam instantâneas e os spinners continuam a girar (o progresso tem de ser visível). A preferência é aplicada pelo theme-init antes do primeiro paint (sem flash), guardada no dispositivo e traduzida ×8 — pensado para telemóveis em redes lentas.

### Changed

- **i18n: DJ — dicionários por idioma.** Os 8 idiomas (~1,7 MB de traduções) entravam no JavaScript inicial de TODAS as páginas. Agora só o PT (fallback) é eager; os outros 7 vivem em chunks próprios e carregam a pedido (idioma guardado, `?lang=` ou preferência do perfil), com a UI a re-renderizar quando o chunk chega — as páginas do servidor (`/status?lang=de`, `/press`, `/t/[id]`) mantêm os dicionários completos para SSR. Os boundaries error/not-found da raiz leem o registo vivo (já registrado num pedido normal) e caem no PT. **JS inicial: 3,18 → 1,72 MB (−46%)**, medido no HTML servido.
- **performance: DB — chunks preguiçosos por área.** A raiz da app importava TODAS as vistas eager (~29k linhas: admin 5,7k, student, instructor, organização, parceiro…), e o telemóvel descarregava tudo antes de pintar a aterragem. Aterragem/auth públicas e manutenção ficam eager; cada área vira um chunk `React.lazy` atrás de um único fallback `<Loading/>` em Suspense; as constantes das barras laterais (NAVs) mudaram para o módulo leve `views/nav-config.tsx` (importá-las dos ficheiros de vistas puxava a área inteira outra vez).
- **performance: DC — a folha de fontes das 11 famílias deixa de bloquear o primeiro paint.** O CSS do Google Fonts (11 famílias — o escolhedor de fontes do produto) carregava como `<link rel=stylesheet>` bloqueante; agora faz preload e troca via `media="print"` → `all` ao chegar, com fallback `<noscript>`.
- **performance: DG — cache de leitura deduplica pedidos idênticos.** Montar uma página disparava o MESMO `api.view` 2–4× (widgets de estatísticas, listas, contadores) — viagens redundantes em dados móveis. Pedidos idênticos dentro de 8 s partilham a mesma promessa (in-flight ou resolvida); QUALQUER mutação ou troca de sessão limpa a cache, nada fica velho. Erros nunca ficam em cache.
- **performance: DE — os pollers de 30 s saltam os ticks com a página escondida.** Os pollers de notificações do header e das áreas (e qualquer intervalo de 30 s futuro) verificam `document.hidden` antes de cada tick — zero bateria/dados em fundo; o tick seguinte após voltar à app refresca.
- **performance: DD — trabalho de arranque não-crítico corre ocioso.** O registo do push nativo (FCM) e o carregamento dos cosméticos passam para `requestIdleCallback` (fallback 1,5 s) — deixam de competir com o primeiro paint no telemóvel. Os handlers de deep links continuam cedo (correcção da funcionalidade).
- **performance: DH — fontes do Google servidas cache-first pelo service worker.** O CSS das fontes + ficheiros woff2 ganham cache própria no SW (`carsai-fonts-v1`): a 2.ª visita é instantânea mesmo com carga fria da página e o texto funciona offline. Limpa com as outras caches na activação.

### Fixed

- **deep links: CZ — links https partilhados abrem a app NA PÁGINA certa.** O relato: «Clicando link e abrindo no app, não vai diretamente naquela página». O parser só aceitava os esquemas personalizados `carsailms://` e REJEITAVA `https://carsailms.vercel.app/course/x?id=1` — o `appUrlOpen`/`getLaunchUrl` devolvia null e o link aberto na app caía no início. A origem de produção entrou numa allow-list fechada e converte-se na rota interna (pathname + query, incluindo o fallback aninhado `?link=carsailms://…`); qualquer outra origem continua rejeitada; a navegação de arranque frio usa `replace`, para o botão voltar nativo cair no início em vez de reproduzir o link. 23 verificações novas cobrem as formas https e as guardas antigas (`scripts/test-deep-links.mjs`).
- **boot: DF — o overlay de arranque nunca mais mura a app.** O overlay de ecrã inteiro esperava `sessionLoaded` sem tecto — BD/rede pendurada significava página tapada para sempre. Um failsafe de 10 s faz o fade-out de qualquer forma; a UI segue reactiva e pinta a sessão quando a resposta chegar.

### Quality

- **i18n:** auditoria **0 em falta** (4 chaves novas ×8: `th.lite`, `th.liteHint`); o script de auditoria conhece os módulos de dicionário por idioma.
- **testes:** `test-deep-links` 23/23 (allow-list https, fallback aninhado, origens maliciosas, fugas `..`, esquemas antigos); testes PDF de certificados + facturas passam; PDF de crachás 112/112; tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); build de produção OK — JS inicial medido 3,18 → 1,72 MB no HTML servido, chunks por área (admin 1,7 MB, student, instructor…) carregam a pedido.

## [v2.157.0] — 2026-10-30

*Lote CP–CY: o badge «Recomendado» deixa de esmagar o cabeçalho da página de download · blog com tempo de leitura, datas relativas, partilha, copiar código e JSON-LD · o catálogo lembra os filtros · saltar-para-o-conteúdo + imagens lazy · tabs de download com setas*

### Added

- **blog: CQ — tempo de leitura estimado.** Os cartões do blog e a página do post mostram o tempo de leitura estimado junto da contagem de comentários e da data («6 min de leitura»): palavras do texto rico ÷ 200, mínimo 1, etiquetas removidas antes de contar. Uma forma rápida de decidir «leio agora ou guardo» — honesto, calculado localmente, sem pedidos extra.
- **blog: CW — datas relativas com etiquetas `<time>` reais.** «Há 3 d» substitui a data crua nos cartões, no cabeçalho do post e em todos os comentários (até 30 dias; depois disso volta a data absoluta). Ao pairar aparece a data completa; o atributo `dateTime` permanece legível para os motores de busca e leitores.
- **blog: CR — partilhar o post, WhatsApp primeiro.** Um botão «Partilhar» EMPILHADO sob o título do post: nos telefones a Web Share API abre a folha nativa (o WhatsApp logo ali); no desktop copia o link E abre o WhatsApp Web com a mensagem traduzida pronta («Vale a pena ler: {title} na Carsai Academy! Vê aqui: {url}»). Os cancelamentos ficam silenciosos — o mesmo padrão da partilha do curso e do certificado.
- **blog: CT — botão «Copiar código» nos blocos de código.** Posts que embutam blocos `<pre>` (conteúdo rico) ganham um pequeno botão de cópia no canto de cada bloco: um toque põe o código exacto na área de transferência (o próprio botão fica de fora da cópia), mostra «Copiado» e volta ao normal em silêncio. O posicionamento com `inset-inline-end` lógico mantém-no certo no árabe RTL também.
- **cursos: CV — o catálogo lembra os seus filtros.** A pesquisa, o nível e a ordenação do catálogo de cursos ficam guardados localmente e são restaurados na próxima visita (a categoria já vivia no URL, `?cat=`, e continua partilhável). Um botão «Limpar filtros» aparece sempre que algo estiver activo — restaurado ou escolhido — para uma pesquisa lembrada nunca prender um visitante.
- **seo: CY — JSON-LD Article em todos os posts.** A página do post injecta um bloco `schema.org/Article` no cabeçalho (título, autor, datas, URL canónico `/n<slug>`, editor) enquanto o post está aberto e remove-o ao sair da rota — os motores de busca recebem dados estruturados mesmo com a app a ser uma SPA.
- **acessibilidade: CS — link «saltar para o conteúdo».** O primeiro elemento focável de TODAS as páginas (shells públicas e de área) é um link traduzido «Saltar para o conteúdo», invisível até receber foco de teclado, que salta directamente ao conteúdo principal (`#carsai-main`) — quem navega por teclado ou leitor de ecrã deixa de percorrer o cabeçalho inteiro em todas as páginas.

### Changed

- **desempenho: CU — imagens abaixo da dobra carregam lazy.** Os cartões de curso (`CourseThumb`) e do blog (`B64Image`) passam a renderizar com `loading="lazy"` + `decoding="async"`; tudo o que está acima da dobra (herói, primeiros cartões, capa do post) continua eager para não tocar no LCP. A marca deslizante e as imagens de anúncios já eram lazy.

### Fixed

- **actualizações: CP — o badge «Recomendado» já não quebra nome/versão letra a letra.** Na página de download, a pílula comprida «Recomendado para o seu sistema» tinha `shrink-0 nowrap` enquanto o bloco do nome/versão encolhia livremente — com o badge presente, o bloco colapsava para um carácter por linha (exactamente o relatório: «nome, versão e outras coisas dão wrap letra a letra»). O texto do badge ficou compacto («Recomendado», a frase completa fica como tooltip), a fila passa a quebrar linha (`flex-wrap`) e o bloco de texto tem largura mínima — o badge desce para a sua própria linha em vez de esmagar qualquer coisa, em toda a largura e em todos os idiomas.

### Quality

- **i18n:** auditoria **0 em falta** (10 chaves novas ×8 idiomas: `bl.minRead`, `bl.share`, `bl.shareText`, `bl.relNow`, `bl.relMin`, `bl.relH`, `bl.relD`, `c.skipContent`, `c.copyCode`, `co.clearFilters`; os textos inline da página de download ganham a etiqueta compacta do badge ×8 com a frase completa como tooltip); tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); testes PDF de certificados e facturas passam; build de produção OK.

## [v2.156.0] — 2026-10-30

*Lote CB–CO: a forma ondulada do rodapé volta (só as ondulações morreram) · animações pesadas só no desktop · herói interactivo em three.js · a página de download passa a TABS com versões anteriores · um changelog totalmente por componentes*

### Added

- **ui: CB — a FORMA ONDULADA do limite do rodapé volta.** O «tire pequenas ondulações no footer» foi executado a mais: a onda inteira saiu e o rodapé ficou com um corte duro e recto. Agora UMA onda suave e ESTÁTICA (recorte da cor da página, SVG só com fill — sem animação, sem dentes, sem camada laranja) coroa de novo o rodapé escuro nas duas direcções, exactamente a forma de limite que devia ficar; as pequenas ondulações animadas continuam fora, como foi pedido. Custo zero: um caminho SVG.
- **ui: CC — animações decorativas pesadas passam a correr SÓ no desktop.** Os loops infinitos decorativos (bolhas a subir, flutuações, pulo, giro, respiração, wiggle) param abaixo de 1024px — no telemóvel ficam ESTÁTICOS (poupa bateria/GPU na app Android) e o parallax do herói da home deixa de ouvir o scroll, limpando as transformações ao vivo se a classe de ecrã mudar. As animações LEVES (transições de página, reveal ao rolar, micro-interações) correm em todo o lado como sempre; a marca deslizante vira uma fila COM ROLAGEM no mobile para nenhum logótipo se perder sem o loop (gancho `data-marquee` no CSS).
- **ui: CD — cena interactiva em three.js no herói (desktop).** O herói da home ganha um enxame flutuante de formas nas cores da marca (icosaedro, toro, caixa, octaedro, nó toroidal — paleta laranja/rosa/marfim) que REAGE ao ponteiro: o grupo vira suavemente para onde o rato vai e as formas inclinam-se, por cima do conteúdo existente (pointer-events-none, tudo continua clicável). O three.js entra por IMPORT DINÂMICO decidido por `matchMedia('(min-width: 1024px)')` — o bundle do telemóvel nunca o baixa — e a cena é desenhada como fundo: renderer alfa, DPR limitado a 1,75, só geometrias primitivas, pausa total quando o herói sai do ecrã (IntersectionObserver) ou o separador se esconde, UM frame estático com `prefers-reduced-motion` e `dispose()` completo no unmount. Sem WebGL, o herói fica simplesmente como estava.
- **comunidade: CF — pesquisa dentro das dúvidas da aula.** Os painéis com mais de 3 perguntas ganham um campo de pesquisa (sem acentos, mesma técnica do FAQ) que cobre pergunta, resposta e nome de quem perguntou sem recarregar; o contador mostra «encontradas/total» durante o filtro e um honesto «Nenhuma dúvida corresponde à pesquisa» substitui a lista quando nada corresponde.
- **certificados: CG — adicionar o certificado ao LinkedIn.** Cada cartão d'«As minhas notas/certificados» ganha um botão empilhado «Adicionar ao LinkedIn» que abre o formulário de certificação do LinkedIn JÁ PREENCHIDO (título do curso, organização e o link público de verificação `/verify/<serial>`, mês/ano de emissão) — um toque e o certificado também vive no perfil.
- **cursos: CH — partilhar o curso, WhatsApp primeiro.** A página do curso ganha um botão empilhado «Partilhar o curso»: a Web Share API abre a folha nativa nos telefones (o WhatsApp logo ali), no desktop o link é copiado e o WhatsApp Web abre com a mensagem traduzida pronta («Estou a ver o curso «{course}» na Carsai Academy! Vê aqui: {url}»). Cancelamentos ficam silenciosos.
- **testes: CI — «As minhas notas», o boletim do próprio estudante.** O gradebook era do formador; o estudante não tinha UM sítio com os SEUS resultados. A nova página «As minhas notas» (com entrada na navegação) lista o MELHOR resultado por teste, agrupado por curso, com o tipo de teste (chips final/periódico/exercício), o mínimo para passar, o n.º de tentativas, a data do último envio e o estado aprovado verde/âmbar; cada bloco de curso traz um atalho «Continuar a aprender». Sustentada pela nova vista `my_grades` (melhor score + tentativas por teste a partir de `quiz_attempts` 'graded', lista vazia honesta quando não há nada).
- **ui: CJ — aviso global escrito pelo admin.** As Configurações ganham um editor de aviso (mensagem + prazo opcional «mostrar até»): a mensagem aparece no TOPO de todas as páginas públicas e de todas as áreas autenticadas, com botão de fecho cuja escolha fica guardada POR MENSAGEM no localStorage (uma mensagem NOVA volta a aparecer, uma expirada nunca aparece). SSR-safe — nenhuma faixa fantasma na primeira pintura.
- **testes: CK — folha imprimível do teste com chave de correcção.** O editor de testes ganha um botão «Folha imprimível» que abre uma janela de impressão com o estado ACTUAL do editor (nem precisa de gravar antes): perguntas numeradas, opções A–D quando existem, linhas pontilhadas de resposta para resposta curta, campos nome/turma/data e a CHAVE DE CORRECÇÃO em secção própria com quebra de página no fim — salas offline fazem o teste no papel.
- **actualizações: CN+CO — a página de download passa a TABS, cada tab com a informação do sistema e espaço para VERSÕES ANTERIORES.** Os três cartões lado a lado dão lugar a uma barra de tabs (Android / Windows / Linux, ícones oficiais, ponto do sistema recomendado) e um painel por tab: versão actual («mais recente»), botões de download da plataforma (empilhados, como sempre), nota «Como instalar» específica desse sistema e uma secção de VERSÕES ANTERIORES com as últimas releases que trazem ficheiro dessa plataforma (até 5, versão + data + tamanho, botões empilhados). O backend sustenta: `/api/app-version` devolve agora `releases` (últimas 8 releases do hub com os assets classificados por tipo, cache de 5 min no servidor, vazio em qualquer falha para nada partir) e `/api/app-download` aceita `&tag=vX.Y.Z` para transmitir em streaming o ficheiro de uma versão ESPECÍFICA (validação estrita da tag, asset resolvido dentro dessa release pelo mesmo classificador de nomes do workflow do hub).

### Fixed

- **i18n: CL — as chaves das notas colidiam com as chaves dos grupos de estudo.** As novas cadeias d'«As minhas notas» foram baptizadas `gr.*` — o MESMO prefixo que a página de grupos usa desde a v2.55 (`gr.title`, `gr.empty`). Literais de objecto JavaScript ficam com o ÚLTIMO duplicado, por isso a página de grupos mostraria «As minhas notas» como título, e as chaves duplicadas ainda rebentavam o build TypeScript (TS1117 ×16). As chaves das notas passaram para o namespace próprio `mg.*` nos 3 dicionários (×8 idiomas) e na página.
- **docs: CM — o cabeçalho corrupto da v2.30.0 deste registo (o título estava duplicado na mesma linha) fica corrigido pela reescrita abaixo.**

### Quality

- **docs: CM — o changelog INTEIRO reescrito no formato por componentes (os dois idiomas, 160 versões).** Cada entrada abre agora com o COMPONENTE em negrito (`**certificados:** …`) e vive nas categorias Keep a Changelog Added/Changed/Removed/Fixed/Security/Quality; os subtítulos antigos heterogéneos (Features/Novidades/Technical/Verificação/Correcções…) ficam normalizados, os prefixos `feat:`/`fix:`/`chore:` das entradas desaparecem e a nota de Formato documenta a nova convenção de commits: `tipo(escopo): resumo` com o escopo sendo o COMPONENTE tocado (`feat(certificados): …`), nunca a versão. A retro-etiquetagem classificou cada uma das ~900 entradas históricas com um mapa de palavras-chave de 30 componentes canónicos (crachás, certificados, pagamentos, testes, cursos, android, desktop, i18n, administração, contas, ao vivo, gamificação, notificações, mensagens, comunidade, equipa, pesquisa, e-mails, segurança, desempenho, actualizações, calendário, blog, documentação e suporte, ia, acessibilidade, api/backend, navegação, ui, geral).
- **i18n:** auditoria i18n **0 em falta** (30 chaves novas ×8 idiomas para a página de download, notas, aviso, pesquisa nas dúvidas, LinkedIn, partilha e folha imprimível); tsc 0; eslint limpo nos ficheiros tocados; build de produção OK.


## [v2.155.0] — 2026-10-30

*Lote CA: campo de código de referência no registo*

### Added

- **contas: CA — Escrever o convite, não só clicar no link.** — A criação de conta ganha um **campo opcional de «Código de referência»**. Até agora a referência só funcionava pelo link de quem convida (`/auth?tab=register&ref=CRS-XXXXXX`) — se um amigo ditasse o código ao telefone, no WhatsApp ou no papel, não havia onde o escrever. O campo fica abaixo da palavra-passe (empilhado, como sempre), aceita o código exactamente como é partilhado (`CRS-XXXXXX`, maiúsculas automáticas, caracteres alheios filtrados) e chega **pré-preenchido quando o visitante entra por um link de convite**. Enquanto se escreve, um debounce (600 ms) valida o código em tempo real: «A verificar o código…» → **«Convite aplicado: Ana»** a verde quando existe (o primeiro nome de quem convida vem do servidor) ou um âmbar calmo «Código não encontrado — confirme com quem o partilhou» quando não existe. As regras de bónus ficam intactas: quem partilhou o código recebe **+50 pontos** e o novo aluno começa com **+20** — exactamente como se o link tivesse sido clicado.
- **contas: Nova acção `check-ref` em `/api/auth`** — que sustenta a validação ao vivo. Responde apenas se o código existe e o PRIMEIRO nome de quem convida (sem e-mail, sem detalhes de perfil). Anti-enumeração: os códigos `CRS-` têm ~10⁹ combinações e a acção é limitada a **12 pedidos/minuto/IP** por cima do tecto global de auth (30/5 min) — sondar códigos é impraticável. Código vazio ou ausente responde `{ valid: false }` sem tocar na base de dados; toda a resposta vive num try/catch para um schema antigo nunca partir a página de registo.

### Quality

- **i18n:** Auditoria i18n **0 em falta** (4 chaves novas ×8 idiomas: `au.refField`, `au.refHint`, `au.refChecking`, `au.refBad`; o rótulo reutiliza o `c.optional` existente); tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); build de produção OK.

## [v2.154.0] — 2026-10-30

*Lote BX–BZ: alunos em risco · partilhar o certificado (WhatsApp primeiro) · CSV dos alunos*

### Added

- **cursos: BX — «Alunos que precisam de atenção» para o formador.** — A página de Alunos do formador ganha um painel **acima da tabela** que realça alunos em risco real de abandono, calculado SÓ com sinais reais — sem palpite: **«Nunca começou»** = inscrito há ≥14 dias com 0 aulas concluídas; **«Parou»** = chegou a concluir aulas mas nenhuma nos últimos 21 dias; **«Devagar»** = inscrito há ≥7 dias com progresso abaixo de 25% e nenhuma aula concluída. A nova vista `instructor_at_risk` cruza matrículas activas com `lesson_progress` (a última conclusão É a última actividade — nada mais é assumido), ordena por gravidade e limita a 50. Cada linha mostra o aluno, o curso, aulas feitas/total, uma barra de progresso, o contador de dias sem actividade e uma etiqueta de risco com cor própria; o botão **«Mensagem»** abre uma conversa com o aluno no chat do formador (deep-link `instructor/messages?c=`) — o texto é sempre escrito pelo formador, nada parte automaticamente.
- **crachás: BY — Partilhar o certificado, WhatsApp primeiro.** — Cada cartão dos «Os meus certificados» ganha um botão **Partilhar** EMPILHADO (abaixo de «Descarregar certificado», como sempre). O WhatsApp é o canal n.º 1 em Moçambique e no PALOP, por isso: quando o aparelho oferece a **Web Share API** (todos os telefones modernos) abre a folha nativa com o texto e o link de verificação — o WhatsApp está logo ali; no computador o link é **copiado e o WhatsApp Web abre com a mensagem pronta** (`wa.me`). O texto partilhado está traduzido ×8 («Concluí «{course}» na Carsai Academy! Confirma aqui: {url}») e o link aponta à página pública de verificação `/verify/<serial>` — quem recebe consegue confirmar que o certificado é verdadeiro. Cancelamentos ficam silenciosos (igual à partilha da carteirinha).
- **cursos: BZ — Exportação CSV dos alunos.** — A página de Alunos do formador ganha um botão **«Exportar CSV»** abaixo do título (empilhado, como sempre) que exporta exactamente as linhas do ecrã — nome, e-mail, curso, progresso, estado, data de inscrição — com o mesmo formato BOM + `;` amigo do Excel usado em toda a plataforma.

### Quality

- **i18n:** Auditoria i18n **0 em falta** (12 chaves novas ×8 idiomas); tsc 0; eslint limpo nos ficheiros tocados; build OK.

## [v2.153.0] — 2026-10-30

*Lote BU–BW: descrições de categoria · essenciais de projectos LMS públicos · histórico profissional*

### Added

- **cursos: BU — Descrições de categoria, finalmente escrevíveis.** — O formulário de gestão de categorias só tinha o NOME enquanto a listagem lia `c.description` — um campo que ninguém conseguia preencher. O formulário ganha uma descrição opcional (máx. 500 caracteres) que passa no payload de insert/update, e o catálogo público de cursos mostra a descrição da categoria ACTIVA como legenda sob os filtros sempre que uma categoria é escolhida.
- **cursos: BV — Páginas de erro globais, à maneira oficial do Next.js.** — A app NÃO tinha `not-found.tsx`, `error.tsx` nem `global-error.tsx` na raiz — links mortos caíam na fallback crua da plataforma e um crash de renderização mostrava a página de erro do provedor de hospedagem. Agora um **404** com a marca traz os botões empilhados «Voltar ao início» / «Ver cursos», uma **barreira de erro** oferece «Tentar de novo» (`reset()`), mostra o digest para o suporte e registra o erro, e um **global-error** mínimo bilingue desenha o próprio `html`/`body` quando o root layout falha. As três leem o idioma do visitante de `carsai_lang` nas 8 línguas sem o I18nProvider (o `global-error` fica estático bilingue PT/EN — carrega quando tudo o resto falhou).
- **i18n: BV — Medidor de força da palavra-passe no registo** — (zxcvbn-inspirado, sem dependências — `src/lib/pwd-strength.ts`, portado das ideias do estimador MIT do Dropbox). Ao escrever no separador de registo, uma barra de 4 segmentos com cor + rótulo traduzido («Muito fraca» → «Forte») + até duas pistas de melhoria (comprimento ≥8/≥12, mistura maiúsculas/minúsculas, número, símbolo, senhas comuns, sequências, repetições) orientam a escolha; a lista de senhas comuns inclui tops reais de fugas de dados e palpites específicos de Moçambique. O login fica intocado.
- **administração: BV — Importação de utilizadores por CSV** — (o essencial «Upload users» do Moodle, adaptado). A página de Utilizadores do admin ganha **«Importar CSV» EMPILHADO abaixo de «Exportar CSV»**: descarrega o modelo (`full_name;email;role;cohort`), escolhe o ficheiro ou cola o CSV, e importa. A nova rota `/api/admin-import-users` (só admins) cria cada conta (utilizador de auth + perfil, cargo validado, omissão `student`) com palavra-passe temporária enviada por e-mail, marca contas existentes como «Já existiam» (nunca duplica), reporta o estado linha a linha (criadas / já existiam / falharam) com resumo, respeita campos entre aspas com separadores `;` ou `,`, tem limite de frequência e máximo de 200 linhas.
- **testes: BW — Histórico profissional: conventional commits + Keep a Changelog.** — Os commits seguem `tipo(escopo): resumo` (feat / fix / refactor / perf / docs / test / build / ci / chore, o escopo costuma ser a versão); os dois changelogs abrem com a nota de formato e as entradas usam as categorias **Added / Changed / Removed / Fixed / Quality** (a v2.152 reformatada como vitrine — entradas anteriores mantêm o formato narrativo). O novo **CONTRIBUTING.md** documenta as duas convenções bilinguamente, mais as regras de sempre do projecto (i18n ×8, botões empilhados, suíte de validação).

### Quality

- **crachás:** Auditoria i18n **0 em falta** (33 chaves novas ×8 idiomas); tsc 0; eslint 0 erros (1 aviso pré-existente); `test-cert-pdf` / `test-idcard-pdf` (112) / `test-invoice-pdf` / `test-transcript-pdf` (27) todos verdes; build OK (página 404 pré-renderizada).

## [v2.152.0] — 2026-10-30

*Lote BS–BT: o VERSO do noturno entra no PDF · escolhe-se QUEM vai para a folha · rodapé liso*

### Added

- **crachás: BS — A descarga do crachá noturno leva agora o VERSO.** — O modelo HTML noturno sempre desenhou uma segunda face (notas de uso, data de emissão/«membro desde», número de membro, contacto), mas o PDF saía só com a FRENTE. Em `layout: 'card'` o PDF do noturno passa a ter **2 páginas por membro (frente + verso)**, espelhando fielmente o verso do HTML: banda laranja com o nome da instituição, linha «Emitido»/«Membro desde» com a data a laranja, o N.º em monoespaçada, as três notas de uso numeradas (quebra manual — `wrapTxt` — já que o HTML quebra sozinho) e o contacto no rodapé acima do filete. A folha A4 3×3 continua só-frente (existe para recortar); os outros modelos mantêm 1 página por membro. Nenhuma «validade» em lado nenhum (saiu na v2.151).
- **crachás: BT — Escolhe-se QUEM vai para a folha de crachás.** — A folha A4 e a impressão do diálogo dos crachás levavam TODOS os membros activos, sem perguntar. O diálogo ganhou **selecção de membros**: um quadrado de escolha no canto de cada cartão, um bloco «Quem vai para a folha» com contador ao vivo «N / M · selecionados», e botões de largura total EMPILHADOS «Selecionar todos» / «Limpar» (empilhados, como sempre). Por omissão todos vão seleccionados; o PDF da folha e a impressão levam SÓ os escolhidos (os cartões fora da selecção esmaecem para 40% e a regra `print-hide` mantém-nos fora do papel — o quadrado de escolha nunca sai na impressão); a descarga individual de cada cartão continua sempre disponível.

### Removed

- **navegação: Ondas do rodapé.** — As ondas decorativas do topo do rodapé público — o recorte da cor da página mais a camada laranja animada (`carsai-wave-x`, ciclo de 18 s) — saíram: o rodapé começa agora numa superfície escura lisa e os keyframes órfãos saíram do CSS.

### Quality

- **crachás:** `test-idcard-pdf` estendido para **112 verificações** (novas: noturno card = exactamente 2 páginas ambas com o MediaBox do cartão, as três notas presentes, «EMITIDO» no verso, sem «VALIDADE», contacto no rodapé, o verso existe mesmo sem notas (rótulos opcionais), o azul continua 1 página, a folha A4 do noturno continua só-frente, 2 membros = 4 páginas, nenhum texto fora do cartão no verso); suites de certificados/facturas verdes; tsc 0; eslint limpo (1 aviso pré-existente); i18n 0 em falta (4 chaves novas ×8); build OK. QA visual: o cartão noturno frente+verso renderizado em PNG e inspectcionado — o verso espelha o HTML sem nada sobreposto.

## [v2.151.0] — 2026-10-30

*Lote BR: a descarga do crachá É o crachá · um logótipo em todos os modelos · nunca mais «20261»*

- **BR — A descarga de UM crachá tem O TAMANHO DO CARTÃO.** Descarregar um crachá (linha dos Utilizadores, ficha do membro na Equipa, carteirinha, diálogo dos crachás) produzia uma **folha A4 com o cartão esquecido no canto superior esquerdo** — a queixa exacta: «o documento é muito grande e o crachá só fica no cantinho». O gerador ganhou o modo `layout: 'card'`: a página do PDF É o crachá (MediaBox de 54×85 mm, `153,07×240,94 pt`) com a arte a preencher a página inteira — **sem cabeçalho de folha, sem data de geração, sem «Página 1/1», só o crachá**, como pedido («sem data ou algo do tipo, só crachá»). A grelha A4 3×3 (modo «sheet») mantém-se na grelha imprimível da Equipa, onde as guias de recorte fazem sentido.
- **BR — TODOS os modelos desenham o logótipo.** «azul», «coral» e «quartz» só mostravam o logótipo em algumas superfícies: o azul tinha uma pílula decorativa em vez de logótipo (HTML + PDF), o coral imprimia uma caixa com a letra «C» cravada (HTML) e o quartz era só texto (HTML + PDF). Os 7 modelos renderizam agora o logótipo real da marca nos cartões HTML E no PDF — as ondas do azul levam o logótipo centrado no topo, o cabeçalho petrol do coral mostra-o junto ao nome e o quartz ganha-o ao lado do nome da instituição. Bónus de fidelidade: os logótipos dos crachás passaram de object-**cover** (cortava logótipos largos) a object-**contain**, igual ao `InstLogo` do HTML — e o logótipo da marca das prévias «em grande» sobrevive agora em todas as descargas.
- **BR — O modelo sem nome voltou a ter nome (nos dois selectores).** O selector de crachás mostrava a chave crua «coral» e o de certificados a chave crua «maputo» (o desenho POR OMISSÃO dos certificados!) porque `set.id_coral` e `set.cd_maputo` não existiam em nenhum dicionário — adicionadas ×8 idiomas (Coral (editorial) / Maputo (Moçambique)…). Os 7 modelos de crachá e os 8 desenhos de certificado mostram nomes traduzidos em todo o lado.
- **BR — A VALIDADE saiu dos crachás.** A linha «Validade» imprimia um incompreensível «20261» — um bug de concatenação (`String(ano) + 1` colava os dígitos em vez de somar). Por preferência do produto («melhor se não tivesse validade… indefinida/vitalícia»), a linha de validade foi **removida de todos os cargos e modelos**: o crachá é vitalício enquanto a conta existir. Os estudantes imprimem N.º / Turma (quando têm) / Emitido / Contacto; os restantes N.º / Membro desde / Contacto. O verso do noturno mostra a data de emissão (estudantes) ou «Membro desde» (restantes cargos) onde estava a Validade.
- **Qualidade** — `test-idcard-pdf` estendido para **99 verificações** (novas: MediaBox do modo card é o tamanho do cartão nos 7 modelos, sem número de página/cabeçalho/data no card, «VALIDADE» ausente em todo o lado, o logótipo é de facto DESENHADO no azul e no quartz — operador `Do` com XObject exclusivo); suites de certificados/facturas verdes; tsc 0; eslint limpo (1 aviso pré-existente); i18n 0 em falta (2 chaves novas ×8); build OK. QA visual: os 7 PDFs de cartão e as folhas azul/quartz renderizados em PNG e inspectcionados — logótipos bem colocados, nada sobrepõe, os cartões preenchem a página.

## [v2.150.0] — 2026-10-30

*Lote BP–BQ: a Equipa passa a ser a casa dos membros · cargo específico no crachá · associação conta ↔ membro*

- **BP — A página Equipa é AGORA a gestão dos membros.** O produto fixou a arquitectura: a **página de Utilizadores segue o CARGO DA CONTA** (estudante, formador, admin) e a **página Equipa serve os MEMBROS do projecto**. A faixa de modelos de crachá e o diálogo de crachás de todas as contas saíram dos Utilizadores para a Equipa — que passa a ter a faixa de desenhos (7 modelos, miniaturas, prévia «em grande» por modelo, gravação imediata em `site_settings.idcard_design`), um botão «Crachás» que abre a grelha imprimível com SÓ os membros ACTIVOS da equipa, e um botão «Descarregar» de largura total na ficha de cada membro (empilhado abaixo do conteúdo, como sempre; membro inactivo não descarrega). A página de Utilizadores mantém a descarga de crachá por linha — cada conta continua a ser membro da plataforma e o crachá segue o CARGO DA CONTA — e ganha um filtro por cargo (Todos / Estudantes / Formadores / Admins com contagens ao vivo).
- **BP — Um CARGO específico para os membros do projecto, no crachá.** O `BadgeMember` ganha `cargo` (alimentado por `team_members.role_title`); quando existe, a pílula do crachá mostra o cargo REAL — ex. «Coordenadora Pedagógica» — em vez do rótulo genérico «Equipa do projecto», mantendo o tom violeta da função para a identidade ficar clara à primeira vista. A prévia «em grande» demonstra a regra: ao escolher «Equipa do projecto» a amostra mostra um cargo específico (`set.previewCargo` ×8). O gerador PDF deixa o cargo passar intacto — prévia == descarga.
- **BP — Uma CONTA pode ser associada ao membro.** `team_members.user_id` (espelhando `partners.user_id`): o diálogo da Equipa ganha o seletor «Conta associada» sobre todas as contas (`users_lite`, com a opção «sem conta associada»), a ficha do membro mostra a conta ligada ao lado dos contactos, e o crachá usa o e-mail da conta associada quando o membro não tem. O schema segue idempotente (`alter table team_members add column if not exists user_id`) + ficheiro de migração próprio em `supabase/migracoes/`; a coluna entrou na lista branca do filtro de payload da API de dados e a escrita tolerante protege schemas velhos.
- **BQ — A associação é ANUNCIADA, dentro e fora.** Associar uma conta dispara sino + notificação push («Fazes parte da equipa do projecto 🎉», com o cargo) e um e-mail `team_now` ×8 idiomas a apontar à página Sobre — só no insert ou quando a conta associada MUDA de facto (sem spam em edições alheias). Na página Sobre pública, o membro com conta associada ganha o atalho «perfil público» que abre `/u/<username>` junto aos ícones das redes (resolvido com uma procura de perfis best-effort).
- **Qualidade** — `test-idcard-pdf` estendido para **78 verificações** (novas: um cargo específico imprime na pílula, o rótulo genérico «Equipa do projecto» sobrevive sem cargo, o tom violeta mantém-se com cargo específico); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) verdes; tsc 0; eslint limpo nos ficheiros tocados (1 aviso pré-existente); i18n 0 em falta (2 chaves novas ×8); build OK.

## [v2.149.0] — 2026-10-29

*Lote BM–BN: o crachá muda de CONTEÚDO por cargo · o logótipo da marca chega às prévias · botões empilhados, como sempre*

- **BM — A INFORMAÇÃO do crachá difere por cargo.** A v2.148 deu CORES de função aos crachás; o produto pediu depois também a INFORMAÇÃO por cargo («algo como turma só pertence ao estudante»). As linhas de dados decidem-se agora numa ÚNICA função partilhada (`badgeRowsFor` em `idcard-designs.ts`) usada pelos componentes HTML E pelo gerador PDF: o **estudante** imprime N.º / **Turma (só quando tem)** / Emitido / Contacto / Validade; **formador, proprietário e equipa do projecto** imprimem N.º / **Membro desde** / Contacto / Validade — a linha de turma NUNCA sai para eles, mesmo que o registo traga uma. O modelo «noturno» mostra a turma como a linha pequena sob a pílula (só estudantes) e escolhe «Emitido» vs «Membro desde» na sua 2.ª linha; todos os outros modelos recompoem grelha/linhas com quatro linhas sempre preenchidas (o estudante sem turma mostra agora a Validade em vez de um buraco). Novo rótulo traduzido `orgAcc.bSince` ×8 («Membro desde» / «Member since» / «Miembro desde» / «Membre depuis» / «Mitglied seit» / «عضو منذ» / «Mwanachama tangu» / «加入于»).
- **BO — O logótipo FINALMENTE aparece nas prévias dos crachás.** As prévias e os crachás da plataforma só olhavam para `settings.logo_base64` — VAZIO se o admin não carregasse um logótipo próprio — por isso a prévia «em grande», o diálogo de crachás do admin e a carteirinha mostravam a caixa de iniciais em vez do logótipo Carsai («Não vejo logo nas crachás (prévias)»). O novo hook `useBrandLogo` resolve a marca REAL (upload do admin → `/logo.png` transparente, descarregado uma vez, em cache) e alimenta a prévia «em grande», a faixa/diálogo/descargas por linha dos Utilizadores do admin e a carteirinha digital; os cartões HTML mantêm a chave de transparência e os PDF passam a embutir o logótipo transparente com /SMask real mesmo sem upload.
- **BN — Botões EMPILHADOS, como sempre.** As superfícies dos crachás ainda tinham botões lado a lado: «Descarregar PDF» + «Imprimir» do diálogo partilhavam uma linha, o trio Partilhar/Descarregar/Imprimir da carteirinha outro, a troca de funções da prévia «em grande» era uma fila de chips horizontal, e o cabeçalho dos Utilizadores punha «Crachás» + «Exportar CSV» ao lado da pesquisa. Tudo passou a PILHAS VERTICAIS — botões de largura total um abaixo do outro, a pesquisa na sua própria linha, e o botão da faixa de modelos abaixo do título.
- **Qualidade** — `test-idcard-pdf` estendido para **75 verificações** (novas: um formador nunca imprime «TURMA» mesmo com cohort, imprime «MEMBRO DESDE» + contacto + validade e nunca «EMITIDO»; o estudante sem turma imprime «EMITIDO» e nunca «MEMBRO DESDE»; grafite/quartz cumprem a regra); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) verdes; tsc 0; eslint limpo nos ficheiros tocados; i18n 0 em falta (1 chave nova + 1 reescrita ×8); build OK. QA visual: folhas azul/noturno/quartz/vinho renderizadas com mistura de 4 cargos (estudante com e sem turma, formador, equipa do projecto) e inspeccionadas — cada cargo mostra o seu conjunto de informação, nada transborda.

## [v2.148.0] — 2026-10-29

*Lote BK–BL: modelos nas páginas de gestão · crachás diferenciados por função · «Turma» fantasma eliminada*

- **BK — Os selectores de desenhos SAÍRAM das Configurações.** A escolha da moldura dos certificados e do modelo dos crachás vivia em Administração → Configurações → Visão geral — enfiada entre métodos de pagamento, taxas e saques, exactamente onde o produto reclamou («porque estão nos métodos de pagamento ao invés de algo como visual?»). Agora vivem SÓ onde o trabalho acontece: **desenhos de certificado na página de gestão de Certificados** (a faixa já lá estava — ganhou também o olho de «Ver em grande» por desenho) e **modelos de crachá na página de gestão de Utilizadores** — nova faixa VISÍVEL com miniaturas reais, diálogo de pré-visualização por modelo e gravação imediata em `site_settings.idcard_design`, ao lado do botão «Crachás». Os dois blocos das Configurações foram removidos (não sobrou aba «Visual» órfã). Os estados de pré-visualização acompanharam os seus selectores.
- **BL — Os crachás FINALMENTE diferem por função.** Os 7 modelos de crachá desenham agora uma **pílula de função** cuja cor identifica o cargo do membro — nos componentes HTML e no PDF descarregado (paleta partilhada em `idcard-designs.ts`): **estudante = azul** (#2563EB), **formador/gestor = teal** (#0D9488), **proprietário de instituição = âmbar** (#B45309), **equipa do projecto (admin) = violeta** (#7C3AED). O modelo teal ting a sua faixa inclinada do cargo com o tom da função; os outros trocam o texto simples pela pílula cheia (texto branco sobre a cor, centrada ou à esquerda conforme o modelo). O crachá e a carteirinha dos admins passam a dizer **«Equipa do projecto»** em vez dos rótulos genéricos — nova chave `orgAcc.roleTeam` ×8 idiomas, reutilizada pela carteirinha digital. A pré-visualização «em grande» ganhou **botões de troca de função** (estudante/formador/equipa) para VER a diferença de cor antes de escolher.
- **«Turma» só quando existe.** A linha de turma nos crachás mostrava «Turma: —» para toda a gente fora das cohorts de instituições, daí a pergunta «o que é isso de turma, tem turmas na plataforma?». O campo aparece agora SÓ quando o membro tem mesmo turma (as contas de estudantes criadas por instituições mantêm); a grelha recompõe-se nos 7 modelos HTML e no PDF. O membro de amostra da prévia sai sem turma. Bónus de consistência: os rótulos dos cartões HTML (N.º/Turma/Emitido/Contacto/Validade/Matrícula) eram português FIXO — agora usam os mesmos rótulos traduzidos que o PDF sempre usou (8 idiomas).
- **Qualidade** — `test-idcard-pdf` estendido para **66 verificações** (novas: cores da pílula afirmadas por tom no stream do PDF, rótulo «TURMA» ausente sem cohort e presente com ela, tom da faixa do teal, os 7 modelos continuam verdes); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) verdes; tsc 0; eslint limpo em todos os ficheiros tocados; i18n 0 em falta (1 chave nova + 2 reescritas ×8); build OK. QA visual: folhas azul/teal/quartz renderizadas em PNG e inspeccionadas — pílulas legíveis nas três, faixa teal absorve os tons violeta/azul.

## [v2.147.0] — 2026-10-29

*Lote BH–BJ: fidelidade dos documentos + logótipos sem caixa branca + crachás ao alcance*

- **BH — O PDF do certificado passou a ser o que a prévia mostra.** O certificado descarregado tinha bugs reais de geometria que as miniaturas do selector não revelavam: a linha interior coral do «Maputo» só desenhava as margens de TOPO e DIREITA e parava a meio do ar no canto inferior direito (a reclamação: «linhas que pareciam sair dum ponto para outro acabam pela metade»). O rectângulo interior agora FECHA nas quatro margens. O **QR encolheu de 70 pt para 52 pt** e mudou-se para a coluna inferior ESQUERDA, ao lado da data/serial — deixou de esmagar a fórmula de encerramento («E, para constar aos devidos fins…»), que ele SOBREPUNHA em todos os desenhos, e de flutuar sobre a marca d'água. A legenda do QR alinhou-se à margem (centrada no QR pequeno, saía da página). O **logótipo do cabeçalho é agora o PNG transparente** (`/logo.png`; o JPG de impressão fica só como socorro) em vez do JPEG com caixa branca.
- **BI — Logótipo transparente em toda a parte; o modelo escuro finalmente tem logótipo.** Os desenhos «Noite dourada» e «Ondas» OMITIAM o logótipo porque o JPEG nascera para papel branco — no papel escuro ficava uma caixa branca pior do que nada. A paleta passa a ter variante BRANCA (`/brand/logo-white.png`, transparente) desenhada com `/SMask` real: a noite mostra o logótipo branco, as ondas mostram o colorido, e nenhum desenho volta a levar rectângulo branco atrás da marca. **Logótipos carregados ganham chave cromática**: o novo `src/lib/logo-alpha.ts` processa o logótipo da instituição no navegador — pixels quase brancos ficam transparentes com feather suave (chave por distância à cor branca, amarelos claros sobrevivem) — alimentando os cartões HTML (o chip `bg-white/90` saiu de TODOS os cabeçalhos de crachá) e o PDF do crachá (novo campo `logoAlpha` embutido com SMask, com prioridade sobre o JPEG achatado).
- **BJ — Crachá ao alcance (e utilizadores ↔ membros amarrados).** O selector de modelos e a descarga existiam, mas escondidos no diálogo; o produto pediu «botão de download no perfil de cada um e na página de gestão de membros». Passam a existir QUATRO entradas com UMA implementação (`downloadBadgePdfOne`): ① **botão de crachá POR LINHA na tabela de Utilizadores do admin** — cada utilizador É um membro da plataforma; um clique descarrega o cartão dele no modelo escolhido na plataforma, sem abrir diálogo nenhum; ② **descarga por linha na página de membros da instituição** para membros activos (a ligação `institution_members.user_id` amarra contas a membros); ③ o diálogo da **carteirinha do PRÓPRIO membro** ganhou «Descarregar» (PDF A4, 1 cartão, marca da plataforma) ao lado de Partilhar e Imprimir; ④ o diálogo existente mantém a grelha + selector. Bónus: o crachá de um **admin já não diz «Estudante»** — o mapeamento de funções passou a conhecer `admin`. A carteirinha passa a levar a marca REAL da plataforma (nome + logo das configurações) em vez da constante fixa.
- **Miniaturas do selector = geometria EXACTA do PDF.** `CertDesignThumb` era uma aproximação CSS solta (o «diagonal» mostrava bandas de altura toda enquanto o PDF as corta a 200 pt com eco no canto inferior esquerdo). Cada miniatura de certificado é agora um **SVG com as coordenadas EXACTAS das funções de moldura do PDF** (mesmo viewBox 841.89×595.28, mesmas cores, mesmas curvas) — o selector mostra precisamente o que sai na descarga.
- **Qualidade** — `test-cert-pdf` actualizado e verde: noite/ondas afirmam o logótipo branco/colorido (`cm /ImLogo Do Q`), Maputo afirma o rectângulo coral fechado, a legenda do QR afirma a nova posição alinhada, contagem de `/SMask` passa a 3 (logo + 2 carimbos); `test-idcard-pdf` 60/60, `test-invoice-pdf` e `test-transcript-pdf` (27) intocados e verdes; tsc 0, eslint 0 erros (1 aviso pré-existente), i18n 0 em falta (chaves reutilizadas — nenhuma string nova), build OK. QA visual: os 8 desenhos re-renderizados em PNG e inspeccionados (molduras completas, QR equilibrado, logótipos a fundir-se em papéis escuros e claros).

## [v2.146.0] — 2026-10-29

*Lote BF–BG: catálogo de documentos maior — 8 desenhos de certificado · 7 modelos de crachá (incl. Maputo + Coral)*

- **«Maputo» é a nova moldura omissão** — `DEFAULT_CERT_DESIGN` passou de «aurora» para o novo **«Maputo»** (commit e3c4cb5): moldura editorial terracota/petróleo com assinatura moçambicana — barra petróleo na base, margem terracota + filete coral à esquerda, geometria no canto, linha interior coral fina, mapas com tinta areia; honrada pelo PDF do navegador, rota do servidor, pré-visualizações e impressão (plataformas com `certificate_design` gravado mantêm a escolha).
- **Descarga de crachá por membro** (commit 0334108): cada cartão da grelha do diálogo dos crachás ganhou o próprio botão **«Descarregar»** que produz um PDF A4 de UM cartão (`cracha-<nome>.pdf`) pelo mesmo gerador sem dependências; chaves `orgAcc.badgeDownload`/`badgeDownloadOk` ×8.
- **BF — Dois desenhos novos de certificado (catálogo chega a 8)**: o catálogo de molduras da plataforma ganha os dois aspectos mais pedidos. **«Clássico»** — o diploma formal de sempre: dupla moldura (contorno azul-marinho 2.4 pt + filete dourado 0.8 pt), losangos duplos navy/dourados nos QUATRO cantos e losangos dourados a fechar o meio de cada margem, tinta azul-marinho com acentos dourados, os dois mapas (Moçambique + África) com tinta própria acinzentada quente, marca d'água e logotipo mantidos. **«Capulana»** — a identidade moçambicana no papel: bandas de triângulos terracota/castanho alternados sobre creme no topo e na base (gramática do tecido capulana, 42 pt, filete dourado na margem interna), tinta castanha escura com acentos terracota, os dois mapas mantidos. Ambos funcionam em toda a parte ao mesmo tempo — PDF do navegador (o cert-download lê o store), rota do servidor (lê site_settings), pré-visualização «Ver em grande» e impressão; o motivo por curso continua a aplicar-se por cima.
- **BG — Dois modelos novos de crachá (catálogo chega a 7)**: o catálogo de cartões de identidade cresce no mesmo espírito. **«Coral»** — cabeçalho petróleo com azulejo coral, foto com anel coral, rodapé coral — nos componentes HTML e espelhado no PDF A4. **«Vinho»** — clássico institucional: faixa de cabeçalho vinho com logótipo + site, filete dourado em degradê, foto central com anel dourado, nome/cargo centrados, linhas de dados com separador pontilhado, rodapé branco com filete vinho. **«Quartz»** — minimalista moderno: barra lateral escura com ponta laranja, foto no canto superior direito, tipografia à esquerda com régua laranja sobre o nome, linhas de dados com separadores finos, rodapé discreto centrado. Ambos renderizam nas TRÊS superfícies com uma implementação cada: os componentes HTML (diálogo dos crachás, área da instituição, carteirinha digital, pré-visualização em grande) e o gerador PDF A4 3×3 (geometria nova espelhada: cabeçalho vinho + filete dourado, separadores pontilhados por dash arrays do PDF, barra lateral do quartz + foto no canto com iniciais centradas no novo eixo 244 px). Os selectores (página de membros do admin, página de certificados, Configurações → Visão geral) são guiados pelo catálogo — apanharam as entradas novas sem código extra, com as grelhas reequilibradas para 7/6 itens.
- **Qualidade** — `test-cert-pdf` estendido aos 8 desenhos (assinaturas das molduras, contagem de mapas, invariantes anti-transbordo) 100% PASS; `test-idcard-pdf` estendido aos 7 modelos — 60/60 verificações (A4 retrato, paginação 9/página, fotos JPEG, alternativa em iniciais, nenhum texto fora da página) incluindo os dois novos; i18n +7 chaves ×8 idiomas (`set.cd_maputo`, `set.cd_classico`, `set.cd_capulana`, `set.id_coral`, `set.id_vinho`, `set.id_quartz`, `orgAcc.badgeDownload`/`badgeDownloadOk`); README PT+EN (tamanhos dos catálogos), ROADMAP PT+EN (Lote BF–BG), CHANGELOG ×2 — tsc 0, eslint 0 erros (1 aviso pré-existente), i18n 0 em falta, build OK.

## [v2.145.0] — 2026-10-29

*Lote BB–BE: sidebars agrupadas · auditoria de actividade completa · e-mails automáticos completos · descarga de crachás/certificados + escolha de modelo nas páginas de membros*

- **BB — Sidebars agrupadas por categoria**: as cinco sidebars das áreas (estudante, formador, admin, instituição, parceiro) passam a mostrar os itens AGRUPADOS sob cabeçalhos de secção — o `AreaNavItem` ganhou um `group` opcional (chave i18n) e o `AreaShell` renderiza uma secção por grupo consecutivo com um rótulo pequeno em maiúsculas (itens sem grupo mantêm o aspecto simples nas áreas pequenas). A sidebar do admin (~48 páginas) organiza-se em 9 secções (Principal, Utilizadores, Cursos & conteúdos, Certificados & mérito, Comunidade, Financeiro, Parcerias & loja, Suporte & comunicação, Sistema); a do estudante em 5 (Principal, Formação, Comunidade, Recompensas, Conta & sistema); a do formador em 6 (Principal, Docência, Alunos, Financeiro, Comunidade, Conta); instituição e parceiro seguem o mesmo padrão. 16 chaves novas `navg.*` ×8 idiomas. O destaque do item activo, o offcanvas mobile e as acções do rodapé ficaram intactos.
- **BC — Registos de actividade COMPLETOS**: toda a mutação IMPORTANTE que passa pela rota genérica `/api/data` fica agora registada em `activity_logs` automaticamente — um gancho universal `logMutation` dispara após cada insert/upsert/update/delete bem sucedido para uma lista branca de 40 tabelas (cursos, aulas, testes, inscrições, pagamentos, certificados, perfis, categorias, cupões, loja, materiais, trilhas, configurações do site, equipa, KYC, instituições, saques, tickets…). As tabelas de ALTA frequência (heartbeats de aula, mensagens, leituras de notificações, streaks, votos) ficam FORA por desenho. O detalhe mostra a identidade da linha (título/nome/serial) e, nas edições, a transição de estado (`pending → published`) ou os campos alterados (máx. 6). A criação de conta fica registada no signup (`account.created`). A página de Registos do admin ganha pesquisa livre, chips por família de acção (courses., payments., …), contador vivo e exportação CSV — a auditoria passou a ser completa E navegável.
- **BD — E-mails automáticos COMPLETOS**: 19 eventos de notificação novos juntam-se ao fluxo transaccional, todos traduzidos ×8 idiomas no novo módulo sem dependências `src/lib/mail-basic.ts` (assunto/título/corpo/CTA por evento): dúvida respondida (estudante), verificação de identidade aprovada/recusada, adesão à instituição aprovada/recusada, material do vendedor aprovado/recusado, cabeça-de-venda de compra de material (vendedor) + pronto-a-descarregar (comprador), anúncio do parceiro aprovado/recusado, parceria activada, inscrição em trilha confirmada, distintivo desbloqueado, ticket de suporte resolvido, cargo da conta alterado (com o nome do cargo traduzido), conta suspensa/reactivada e parabéns por curso concluído. Além disso, e-mails que o fluxo nem tinha: **contas criadas pelo admin passam a receber o e-mail de boas-vindas**, as respostas de utilizadores num ticket chegam à caixa da equipa de suporte, e o **formulário de contacto público finalmente entrega a mensagem**: o formulário abre agora um ticket anónimo (visitantes sem sessão conseguem contactar a plataforma) e publica o corpo da mensagem como primeira resposta — antes o corpo era descartado em silêncio. Tudo respeita os interruptores de SMTP existentes e a preferência de e-mail por utilizador.
- **BE — Descarregar + escolher modelo nas páginas de membros (crachás E certificados)**: o diálogo dos crachás (área da instituição) ganha um **selector de modelo com miniaturas reais** (local, para a sessão) e um botão **«Descarregar PDF»** que produz uma folha A4 REAL — grelha 3×3 de cartões 54×85 mm por página pelo novo `src/lib/idcard-pdf.ts` sem dependências, que espelha fielmente os quatro modelos HTML (mesmas ondas por amostragem de Bézier, mesmas paletas com opacidades pré-misturadas, foto circular recortada com `W n`, alternativa em iniciais, fotos em crop «cover», rótulos traduzidos). Avatares JPEG embutem directamente; PNG passam por canvas no navegador. Na **página de membros do admin (Utilizadores)** um botão novo «Crachás» abre o MESMO diálogo com a marca da PLATAFORMA, e a escolha do modelo aí é GRAVADA na plataforma (`site_settings.idcard_design`). Nos **Certificados do admin** uma faixa com os cinco desenhos grava `site_settings.certificate_design` na hora, e cada certificado emitido ganha um botão **PDF** (a mesma rota pública de attachment que o estudante usa — nas apps o DownloadListener entrega ao gestor de descargas). Novo `scripts/test-idcard-pdf.mjs`: 36 verificações (A4 retrato, paginação 9/página, os quatro modelos, JPEG real embutido, invariantes de transbordo, alternativa só com iniciais) — 100% PASS.
- i18n: 28 chaves novas ×8 idiomas (navg.*, orgAcc.b*/badges*, ad.logsSearch). README (PT+EN) actualizado (sidebars agrupadas, auditoria, e-mails, descarga de crachás/certificados); ROADMAP (PT+EN) ganhou a secção do Lote BB–BE. tsc 0; ESLint 0 erros (1 aviso pré-existente); i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; test-transcript-pdf 100% (27); test-idcard-pdf 100% (36, novo); build de produção OK.

## [v2.144.0] — 2026-10-29

*Lote AY–BA: carteirinha digital do membro · histórico escolar em PDF · pré-visualização em grande dos desenhos*

- **AY — Carteirinha digital do membro («A minha carteirinha»)**: qualquer membro tem agora um cartão de identificação pessoal no painel (estudante e formador). Usa os MESMOS quatro modelos de crachá que a instituição imprime (o escolhido pelo admin em `site_settings.idcard_design`), renderizado a partir do perfil em memória: foto ou iniciais, nome completo, função, número de matrícula (`MZ-XXX-XXXX`, agora num módulo partilhado `src/lib/idbadge.ts` usado pelo cliente E pelo servidor), «membro desde» e validade. O diálogo mostra o cartão em tamanho real mais um **código QR para o perfil público** (`/u/<username>`), com **Partilhar** (Web Share, alternativa na área de transferência) e **Imprimir** (passagem dedicada — só o cartão sai no papel, 54×85 mm). O `ProfileLite` passa a transportar `created_at` (a API de autenticação já devolvia a linha completa).
- **AZ — Histórico escolar em PDF (self-service, privado)**: a página de Certificados do estudante ganha **«Histórico (PDF)»** — depois do diálogo partilhado de idioma do documento, descarrega um histórico A4 PAGINADO com TODAS as inscrições: curso, estado (concluído / em curso), nota final (formato `16,5/20`), serial do certificado e data de emissão, mais um bloco de resumo (concluídos / em curso / certificados) com o QR do perfil público. Ao contrário do certificado (público por serial), este documento é PRIVADO: a nova rota `GET /api/transcript/pdf` exige SESSÃO (cookie web ou Bearer da app, mesmo esquema do /api/export), junta inscrições + cursos + certificados no servidor (o certificado mais recente ganha por curso) e renderiza pelo novo `src/lib/transcript-pdf.ts` sem dependências (mesmo núcleo artesanal da factura/certificado, WinAnsi, rótulos ×6 idiomas latinos no doc-labels, marca d'água + logótipo, régua laranja da marca, cabeçalho da tabela repetido em cada página, rodapé «Página X/Y»). A descarga é SEMPRE um fetch autenticado (blob → object-URL no navegador, data-URL → Downloads nativo nas apps). Novo `scripts/test-transcript-pdf.mjs`: 27 verificações (paginação 22+28+10, cabeçalho repetido, rótulos traduzidos, formato de nota, invariantes de transbordo, estado vazio, marca d'água, URL só no QR) — 100% PASS.
- **BA — Pré-visualização «em grande» nas Configurações**: cada desenho de certificado e cada modelo de crachá em Configurações → Visão geral tem agora uma acção **«Ver em grande»**. Os desenhos de certificado pré-visualizam o PDF REAL gerado no navegador com dados de amostra (o desenho a pré-visualizar — o que se vê é o que se imprime) dentro do diálogo, com descarga do PDF de amostra; os modelos de crachá renderizam os componentes REAIS com um membro de amostra. Chega de escolher às cegas pelas miniaturas.
- i18n: 20 chaves novas ×8 idiomas (mc.*, st.transcript*, set.preview*). README (EN+PT) actualizado (bullet da carteirinha + histórico); ROADMAP (EN+PT) ganhou a secção do Lote AY–BA. tsc 0; ESLint 0 erros (2 avisos pré-existentes); i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; test-transcript-pdf 100% (27 verificações); build de produção OK (`/api/transcript/pdf` presente).

## [v2.143.0] — 2026-10-28

*Lote AU–AX: marketing de lado · herói com espaço fixo · 5 desenhos de certificado · crachás de membros*

- **AU — Pasta marketing REMOVIDA do repositório (pedido: «deixe de lado a parte de marketing, pode até apagar»)**: a pasta `marketing/` inteira (banners, posters, os dois PDF de documentação e as fontes HTML commitadas), os scripts de regeneração (`make-banners.py`, `make-brand.py`, `make-posters.py`, `brand_css.py`, `doc_kit.py`, `doc_part1-3.py`, `doc-diagrams.py`, `make-doc-plataforma.py`, `make-doc-tecnica.py`) e os ficheiros de vídeo remanescentes saíram (~32 MB fora do repo). O README (PT+EN) já não anuncia o kit; a página pública de imprensa (/press) continua a ser uma funcionalidade da plataforma (vive na app, não na pasta). O repositório volta a ser o produto — sem carga de marketing.
- **AV — Herói com espaço FIXO para as frases rotativas**: o h1 da página inicial nunca mais muda de altura enquanto a máquina de escrever apaga uma frase ou vem uma frase mais curta. Um «medidor» invisível (mesma largura, tamanho, peso e entrelinha do h1 real) mede TODAS as frases × a FONTE activa (as fontes dançam a ⅓ s e cada uma embrulha diferente) e fixa o `min-height` do h1 no máximo — re-medido à mudança de fonte e no resize (o breakpoint text-4xl→text-6xl), nunca durante a escrita. «Só deixe espaço que cabe» — espaço da maior frase, reservado em permanência.
- **AW — DESENHOS do certificado (molduras) — o admin escolhe um para toda a plataforma**: cinco molduras convivem com o MESMO corpo (nome, caixa do curso, chips, assinaturas, carimbos, QR e mapas laterais intactos): **aurora** (o papel actual, anel laranja arredondado — a omissão), **esmeralda** (faixas diagonais verdes degradê nos cantos sup-esq/inf-dir + barra azul-marinho na base, acentos esmeralda e caixa verde-claro), **noite** (papel quase preto com ondas douradas duplas topo/base, fileiras de pontos dourados e medalha com fitas vermelhas — texto claro, mapas em tons de ouro, marca d'água e logotipo JPG dispensados, QR sobre prancha branca para ler sempre), **ondas** (bandas de ondas azuis rasas topo/base + medalha de louros dourada à esquerda — o mapa de Moçambique cede o lugar à medalha) e **diagonal** (blocos geométricos navy/cinza/azul na margem direita com eco no canto inferior esquerdo + emblema serrado com coroa que substitui o selo redondo; o mapa de África cede aos blocos). O admin escolhe em **Configurações → Visão geral → «Desenho do certificado»** com miniaturas CSS de cada moldura; a escolha vive em `site_settings.certificate_design` e é honrada EM TODO O LADO: o gerador no navegador lê das configurações carregadas, a rota de descarga no servidor (`/api/certificates/pdf`) lê directamente da base de dados e a página de impressão (que pré-visualiza o PDF REAL) segue automaticamente. O motivo por curso continua como estava — esta escolha nova é de PLATAFORMA. A suite de testes gera agora os cinco desenhos e verifica integridade do corpo, invariantes de transbordo e assinaturas por desenho (100% PASS).
- **AX — CRACHÁS de membros com 4 modelos — o mesmo modelo de «admin escolhe»**: o painel de contas de estudantes da instituição ganha **«Crachás»**: um diálogo imprimível desenha o cartão (proporção 54×85 mm) de cada membro ACTIVO — nome e logótipo da instituição (ou iniciais), foto (avatar ou iniciais), nome completo, função (estudante/formador/direção), turma, número de matrícula do crachá (`MZ-XXX-XXXX`, estável a partir do id do membro), data de emissão e validade — num de quatro modelos inspirados em crachás profissionais: **azul** (ondas azuis, foto circular, grelha de dados em duas colunas, rodapé azul), **teal** (cabeçalho teal com logótipo, nome e função em faixas diagonais), **grafite** (cabeçalho grafite escuro com a foto dentro, ondas laranja na base, linhas de matrícula/validade) e **noturno** (cartão preto com ondas laranja — com VERSO com validade e três instruções numeradas: usar sempre visível, comunicar perda de imediato, devolver ao sair). O admin escolhe o modelo da plataforma em **Configurações → «Crachás de membros»** (com miniaturas; `site_settings.idcard_design`) e a instituição imprime com uma passagem de impressão dedicada (`print-idcards`: só a grelha de cartões sai no papel, 54×85 mm exactos com cores exactas).
- Arrumação: os legado não rastreados `src/app/page.tsx` (duplicado de Setembro da raiz, que o catch-all já serve) e `src/app/sitemap.ts` (duplicado do `sitemap.xml/route.ts` commitado) foram removidos — colidiam com as rotas reais e partiam o `next build` local; o eslint ignora agora `scripts/**` (scripts utilitários locais, um deles com encoding partido). O `tsconfig` exclui do type check o legado não rastreado `src/lib/db.ts` (Prisma).
- i18n: 22 chaves novas ×8 idiomas (set.certDesign*, set.cd_*, set.idcard*, set.id_*, orgAcc.badges*, orgAcc.badgeBack*, orgAcc.roleStudent). README (PT+EN) actualizado (bullet do marketing removido, desenhos de certificado + crachás acrescentados); ROADMAP (PT+EN) ganhou a secção Lote AU–AX. tsc 0; ESLint 0 erros (1 aviso pré-existente); i18n 0 em falta; test-cert-pdf 100% (agora com os 5 desenhos); test-invoice-pdf 100%; build de produção OK.

## [v2.142.0] — 2026-10-28

### Added

- **certificados: Herói e descrição institucionais (pedido: tom profissional, sem preços/pagamentos)** — : o herói da página inicial e todas as descrições do site passam a dizer a ambição real da plataforma — educação global com raiz em Moçambique e na comunidade PALOP. O novo título «Formação de excelência, de Moçambique para o mundo» roda por frases institucionais (conhecimento que cruza fronteiras · a escola digital da comunidade PALOP · tecnologia ao serviço da educação); o subtítulo troca o discurso de preços/pagamentos pela apresentação institucional (cursos com certificado, formadores qualificados, tecnologia pensada para Moçambique, a comunidade PALOP e o mundo). A terceira carta «porquê» trocou «Pagamento local» por **«Feita para África, aberta ao mundo»** (ícone de globo) — os pagamentos continuam documentados onde pertencem (páginas de pagamentos, docs, FAQ), nunca no discurso institucional. A descrição do rodapé, os metadados do `layout.tsx` (título/descrição/OG/Twitter/palavras-chave agora incluem PALOP) e o `manifest.json` seguem a mesma voz. Tudo ×8 idiomas; o marcador da página de curso que reutilizava o rótulo de pagamentos passa a usar a nova chave «Funciona no telemóvel e no computador».
- **documentação e suporte:** O rodapé ganha «Estado da plataforma» (Suporte) e «Imprensa» (Plataforma) para as duas rotas reais novas; as duas páginas trazem metadados canonical + OG.

### Changed

- **certificados: AR — Página de estado pública (`/status`)** — : rota real SSR — o sinal de confiança institucional que toda plataforma séria tem. Faixa de estado global (operacional/instável com ponto pulsante), os quatro componentes do sistema (site e aplicação web, API, base de dados com a latência medida no servidor em ms, aplicações nativas), a versão actual e as estatísticas públicas da plataforma (cursos, estudantes, certificados) da vista `public_stats`. Uma pequena ilha cliente repete a verificação pública `/api/health` a cada 60 segundos sem recarregar (hidratação estável, 1.ª actualização só depois do load). Totalmente pública, sem dados pessoais, ×8 idiomas via `?lang=`/Accept-Language, ligada da coluna Suporte do rodapé e listada no sitemap.
- **certificados: AS — Imprensa & media kit (`/press`)** — : a página oficial da marca para jornalistas, parceiros e instituições — o boilerplate institucional (curto, citável, e longo) nos 8 idiomas, a ficha técnica (8 idiomas, certificados verificáveis por QR, modo offline completo + app Android nativa, foco em Moçambique/PALOP com alcance global, áreas dedicadas a formadores e instituições), os ficheiros oficiais descarregáveis com um clique (logótipo, variantes branca/preta, banner OG, ícone 512), a paleta oficial (Laranja Carsai #F97316, Vermelho #DC2626, Noite #0C0A09, Branco) com regras de utilização, e o contacto de imprensa lido das configurações em vivo. Ligada da coluna Plataforma do rodapé e listada no sitemap.

### Removed

- **cursos: AT — Dados estruturados (SEO)** — : `FAQPage` JSON-LD é agora injectado na FAQ pública com as 21 perguntas/respostas do idioma activo (actualizado em vivo à mudança de língua, removido no unmount) — as respostas ficam elegíveis para resultados ricos; `BreadcrumbList` JSON-LD (Início → Cursos/Blog → item) acrescentado às páginas SSR de curso e blog ao lado do markup Course/Article existente.

### Quality

- **pagamentos:** i18n: 40 chaves novas ×8 idiomas (sts.*, prs.*, n.status, n.press, co.mobile) + chaves do herói/descrição actualizadas. README (PT+EN) actualizado; ROADMAP (PT+EN) ganhou a secção Lote AR–AT. tsc 0; ESLint 0 erros (4 avisos pré-existentes); i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK (/status e /press presentes).

## [v2.141.0] — 2026-10-28

### Added

- **pagamentos: Sistema de marca v2 «Aurora» (banners ×3, refeitos de raiz)** — : os três banners foram redesenhados com uma linguagem de marketing de produto em vez do brilho plano antigo — fundo neutro profundo com campos de gradiente aurora (laranja/rosa/violeta/azul), textura de ruído fina e grelha com máscara; tipografia **Sora** para títulos + Inter para texto; cartões em vidro com sombras em camadas; e um **mockup de telemóvel desenhado em CSS a mostrar a UI real da app** (saudação, pill de streak, cartões de curso com progresso, navegação inferior). O banner OG (1200×628) emparelha o título «Aprende hoje, lidera amanhã.» com dois chips flutuantes junto ao telemóvel; o quadrado (1080×1080) acrescenta a faixa de estatísticas (8 idiomas · 3 tipos de teste · 24/7 · QR) com chips a ladearem o telemóvel; o story (1080×1920) empilha o telemóvel entre três filas de funcionalidades em vidro, estatísticas e um **código QR real e legível** (biblioteca qrcode) que aponta para a plataforma. Tudo renderizado a 2× com Playwright; fontes HTML commitadas em `marketing/_src/brand/`.
- **certificados: NOVO — Documentação completa da plataforma** — (`marketing/carsailms-documentacao-completa.pdf`, A4, 28 páginas, 26 capítulos): o guia explicativo e detalhista que a documentação técnica nunca foi — cada página e cada fluxo da plataforma, escritos a partir de uma auditoria completa ao código (três passes de pesquisa em paralelo sobre todas as vistas, os dicionários i18n e as rotas da API): criação de conta e login com 2FA/códigos de recuperação; todas as páginas públicas; catálogo + detalhe do curso; matrícula e TODOS os caminhos de pagamento (push M-Pesa/e-Mola, redireccionamento Stripe/PayPal, comprovativo manual, cupões, regras VIP/quota/bolsa); a sala de aula (os seis tipos de aula, leitor HTML arenado, gravações offline, bloqueios de drip, dúvidas, caderno, heartbeats de tempo de estudo); testes/trabalhos/rubricas; certificados (regras de taxa, média de 80%, nota ponderada, serial + verificação pública por QR); gamificação (valores exactos de pontos, marcos de streak, desafios semanais, pódios); painel do estudante/offline/apps; toda a jornada do formador (KYC passo a passo, editor de curso campo a campo, tipos de aula, importação de sílaba, importação com IA, duplicação/backup, construtor de quiz + banco de perguntas, boletim, matrícula em lote, relatórios/CSV); ganhos e saques (tabela exacta de comissões, mínimos, métodos, fluxo de pedido); a área da instituição; um passeio completo pela administração (os 45 painéis + as 8 abas de configurações); resumo dos mecanismos internos; FAQ; uma tabela de descodificação de mensagens de erro e um glossário. Dois diagramas de fluxo no estilo da marca (jornada do estudante, ciclo de pagamento), índice clicável com marcadores, numeração romana/arábica, capa na mesma identidade «Aurora» e `pdf_qa` PASS (fontes embebidas, sem transbordos, tamanho de página consistente).

### Removed

- **ui: Vídeos removidos** — : os dois comerciais MP4 narrados e as respectivas fontes HTML saíram de `marketing/` (ficheiros, `make-videos.py`, `_src/video-frames`) — o kit passa a conter só o que está à altura; nada aponta para eles.

### Fixed

- **pagamentos: Posters A4 ×2 (refeitos, PDF vectorial + PNG @2x)** — : o mesmo sistema «Aurora» em tamanho de impressão (794×1123, A4 exacto). «Para estudantes»: herói com telemóvel, grelha 2×2 de funcionalidades em vidro, faixa de estatísticas, «Começa em 3 passos» e faixa de CTA com o QR real. «Para formadores e instituições»: a repartição de receita como visual principal (barra 75/25 «Tu — 75% · Plataforma 25%», formador verificado), grelha editor/correcção automática/boletim/pagamentos locais e publicar-em-3-passos. Os dois PDF são vectores de página única (html2poster, geometria verificada pelo `pdf_qa`: 794×1123).

### Quality

- **mensagens: Pipeline de regeneração commitada** — : `scripts/brand_css.py` (tokens de design partilhados + mockup + ícones), `scripts/make-brand.py` (QR + 3 banners), `scripts/make-posters.py` (2 posters), `scripts/doc-diagrams.py` + `scripts/doc_kit.py` + `scripts/doc_part1-3.py` + `scripts/make-doc-plataforma.py` (a documentação). O `marketing/README.md` foi reescrito como índice do kit com mensagens oficiais e comandos de build.
- **geral:** Nenhum código da aplicação mudou — as seis versões dos pacotes alinham-se por bump para manter web/app/secretária em passo uníssono.

## [v2.140.0] — 2026-10-27

*Lote autónomo AO–AP: boletim de notas do formador · liberação programada de aulas (drip)*

- **AO — Boletim de notas do formador (matriz alunos × testes)**: a nova página «Boletim de notas» na área do formador (Formador → Alunos → Boletim de notas) transforma a lista plana de alunos numa verdadeira visão de avaliação. Escolhe um curso e recebe a matriz completa: uma linha por aluno inscrito, uma coluna por teste (com o tipo: exercício da aula / periódico / final), cada célula com a MELHOR nota do aluno e cor (verde = atingiu o mínimo do teste, âmbar = abaixo, — = sem tentativa), mais barra de progresso geral, tempo de estudo acumulado (o heartbeat de visualização da v2.59, somado no servidor a partir de `lesson_progress.time_spent`) e um selo quando o certificado do curso já foi emitido. A primeira coluna fica fixa em turmas largas, a tabela roda na horizontal no telemóvel e uma legenda explica as cores. «Exportar CSV» descarrega a mesma vista (nome, e-mail, progresso %, minutos de estudo, notas por teste, tentativas, serial do certificado) com a convenção da plataforma (UTF-8-BOM, separador `;`) que abre limpa no Excel. Os dados vêm de uma nova vista no servidor `instructor_gradebook` (com escopo de formador: só devolve cursos do próprio; o admin pode auditar via `instructor_id`).
- **AP — Liberação programada de aulas (drip content)**: os cursos podem agora libertar as aulas aos poucos em vez de todas de uma vez. O editor do formador e o diálogo de cursos do admin ganham **«Liberação programada (dias)»** (`courses.drip_days`, 0 = desligado, por omissão — nada muda nos cursos existentes). Com N dias definidos, a aula n.º 2 abre N dias depois da INSCRIÇÃO do estudante, a n.º 3 depois de 2×N, e assim por diante (a 1.ª abre logo). A regra tem camadas: o **servidor recusa** concluir uma aula ainda fechada (mensagem clara com a data de abertura; staff nunca é bloqueado); o **classroom trava** as linhas da lista lateral com a data como tooltip, substitui o conteúdo do player por um cartão «Aula ainda fechada — disponível a partir de {data}», esconde «Marcar como concluída» e bloqueia «Aula seguinte» até chegar o dia. A migração de schema é idempotente (`drip_days integer not null default 0` + verificação 0–365) e entra pelo fluxo habitual de «Reparar schema».
- i18n: 14 chaves novas ×8 idiomas (gb.*, co.drip*, st.drip*). README (PT+EN) actualizado (bullet do formador + configurações do curso); ROADMAP (PT+EN) ganhou a secção Lote AO–AP. tsc 0; ESLint 0 erros (4 avisos pré-existentes); i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.139.0] — 2026-10-27

*Lote de estabilidade da app — aulas HTML nunca mais partem a página · botão voltar do Android funciona · arranque a frio sempre do zero*

- **AL — Aulas HTML renderizadas num iframe arenado (a página nunca mais parte)**: o renderizador inline (`dangerouslySetInnerHTML`) confiava que o HTML da aula era bem-formado — um `<div>` não fechado engolia o resto da página, um `<style>` colado vazava regras para a app toda, e tabelas largas ainda escapavam ao confinamento de CSS nalguns conteúdos. O conteúdo de aulas texto/HTML agora renderiza dentro de um **iframe `srcDoc` arenado**: marcação malformada é fechada automaticamente no `</body>` do iframe (fisicamente não consegue alcançar a página da app), o documento interno tem viewport próprio + CSS responsivo à prova de tudo (tabelas em embrulhos com rolagem, imagens/embeds/vídeos limitados a 100%, `overflow-x` escondido, palavras compridas quebradas), scripts morrem em dobro (sanitizador + sandbox sem `allow-scripts`), links abrem em novo separador via `<base target="_blank">`, a altura sincroniza automaticamente (ResizeObserver + load tardio de imagens + polling curto + resize) e o tema (escuro + look) é espelhado em vivo através das variáveis CSS resolvidas. O `RichContent` normal continua para snippets curtos (descrições, feedback) que não conseguem partir o layout.
- **AM — Botão voltar do Android funciona (sai na raiz, volta no resto)**: o handler do voltar era código da era Cordova (eventos DOM `deviceready` + `backbutton`) que nunca disparam no Capacitor — o botão físico caía no comportamento por omissão do WebView e parecia morto: «não volta e nem fecha app». A app agora registra um **listener determinístico `backButton` do Capacitor** (`@capacitor/app`, importado a pedido): na raiz (home/auth) **fecha a app**; havendo navegação desta sessão para desfazer chama `history.back()` (o popstate do router actualiza o ecrã); quando a app foi aberta por deep link em arranque a frio (sem histórico desta sessão) volta primeiro à home — o próximo voltar sai. Um contador de profundidade de push (`pushState` conta, `replaceState` não, `popstate` devolve uma) decide o caminho. Bónus: a sessão revalida em `appStateChange` (resume), mantendo o padrão offline-first.
- **AN — Arranque a frio é sempre do zero**: desde a v2.108 a app gravava a última rota no localStorage e restaurava-a no arranque «para sobreviver à morte do processo» — exactamente o bug relatado: «app sempre abre onde parou da última vez, mesmo fechando por completo, fica parecendo onresume». O restauro no arranque a frio FOI REMOVIDO: fechar por completo abre a home; deep links continuam a aterrar no destino (`appUrlOpen`/`getLaunchUrl`); reloads em-processo mantêm a rota actual pelo hash do URL; e o resume com o processo vivo nunca recarrega — o WebView preserva a página. O mesmo restauro em localStorage era também o eco escondido dentro do botão voltar: voltar chegava à entrada da história sem hash e o restauro repunha a MESMA rota, parecendo que o botão estava morto — os dois bugs eram um mecanismo só, e ambos saíram.
- i18n: sem chaves novas (só comportamento interno). README (EN+PT) actualizado (bullet da área do estudante: renderização isolada; notas da app: botão voltar + arranque do zero). ROADMAP (EN+PT) ganhou a secção do Lote AL–AN. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.138.0] — 2026-10-26

*Lote autónomo AG–AK — conta & segurança self-service (sem pedidos)*

- **AG — Códigos de recuperação do 2FA**: o login em dois passos ganhou caminho de volta quando o telefone não está à mão. Configurações → Segurança (cartão do 2FA) ganha **«Códigos de recuperação»**: dez códigos de uso único `XXXX-XXXX` gerados no servidor (`crypto.randomBytes`), guardados APENAS como hash SHA-256 em `profiles.preferences.mfa_recovery` (o texto em claro sai do servidor exactamente uma vez), mostrados num diálogo com «copiar todos» e aviso «só são mostrados uma vez». O 2.º passo do login ganha o atalho **«Sem telefone? Usar um código de recuperação»**: o campo muda para o formato XXXX-XXXX, o servidor normaliza (travessões/espaços/maiúsculas), compara o hash com os códigos ainda não usados e marca o usado (`used_at`) antes de abrir a sessão — um código nunca gasta duas vezes. `mfa_status` agora reporta `recovery_left`, as configurações mostram «X de 10 códigos ainda disponíveis» e regerar substitui todos os hashes anteriores (um lote novo invalida os roubados ou esquecidos).
- **AH — Exportar os meus dados (portabilidade self-service)**: Configurações → Conta → **«Exportar os meus dados»** descarrega um ficheiro JSON completo com tudo o que a plataforma guarda sobre a conta autenticada: perfil + preferências, matrículas, matrículas em trilhas, progresso das aulas, tentativas de testes, certificados de curso e trilha, submissões de trabalhos, pagamentos, saques, pontos, notificações (últimas 500), posts, tópicos/respostas do fórum, comentários, avaliações, favoritos, materiais e membros de instituição. Cada tabela é lida best-effort (uma tabela que falhe ou tenha sido renomeada nunca parte o ficheiro), o limite é 5 exportações/hora, os hashes `mfa_recovery` são removidos do export (segredos nunca saem da conta nem como hash), e o ficheiro descarrega como anexo (`carsailms-meus-dados-AAAA-MM-DD.json`) via blob — funciona no site e dentro das apps nativas.
- **AI — Terminar sessão em todos os dispositivos**: Configurações → Conta ganha a acção clássica de segurança: depois de uma confirmação de perigo chama **`POST /auth/v1/logout?scope=global`** do GoTrue com o token do utilizador, revogando TODOS os refresh tokens da conta (telefone, computador e app), e depois limpa o cookie de sessão local e a sessão guardada da app nativa. Os outros dispositivos voltam ao ecrã de login na próxima verificação de sessão.
- **AJ — Alterar palavra-passe sem e-mail**: Configurações → Conta ganha **«Alterar palavra-passe»** (actual + nova + repetir). O servidor verifica a palavra-passe ACTUAL com um `signInWithPassword` real (como o fluxo de recuperação por e-mail), define a nova via API admin e desliga as OUTRAS sessões (`logout?scope=others`) mantendo esta viva. Palavra-passe actual errada devolve um erro traduzido claro (WRONG_PASSWORD), nunca uma falha genérica.
- **AK — Novidades para todos**: Configurações → Sobre ganha a linha **«Novidades»** + diálogo com o changelog das últimas versões da plataforma (versão, data, título, corpo de /api/app-version, até 10 entradas). Antes o changelog só era visível dentro do cartão de actualização do app (apps instaladas) — agora qualquer utilizador em qualquer superfície lê o que mudou.
- i18n: 29 chaves novas ×8 idiomas (au.mfaRec*, mfa.rec*, st.pwd*/logoutAll*/export*/whatsNew*). README (EN+PT) ganhou o bullet «Conta & segurança»; ROADMAP (EN+PT) ganhou a secção do Lote AG–AK. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.137.0] — 2026-10-26

### Added

- **pagamentos: Login sem recarregar (SPA) já não arrasta anúncios de visitante para a sessão nova** — : entrar por palavra-passe, 2FA ou OAuth não recarrega a página — os scripts das redes de anúncios injectados no estado de visitante (exactamente o público-alvo das redes) continuavam a correr depois; um VIP que abrisse sessão via ads até fechar o separador. Agora, quando algum snippet de terceiros já correu nesta carga da página, abrir sessão recarrega a página; a carga nova re-avalia a audiência com a sessão activa e sessões premium/admin começam limpas. A app restaura a rota actual depois da recarga.

### Changed

- **pagamentos: Audiência de anúncios/snippets à prova de falhas (premium VIP e admin nunca veem)** — : a caixa antiga **Analytics & integrações** (`custom_head_html`, o campo que existia muito antes da aba Monetização — onde ficavam os primeiros testes com Monetag) era injectada incondicionalmente em todas as páginas para TODOS. Agora partilha a mesma regra de audiência da monetização: espera pela sessão + loja de cosméticos e NUNCA injecta para administradores nem para premium (VIP) (`vip_until` no futuro). As tags de verificação `<meta>`/`<link>` continuam a sair no servidor para os crawlers, sem mudanças.
- **pagamentos: Dedupe de injecção** — : a loja de configurações revalida em segundo plano e substitui o objecto, o que re-disparava os efeitos de injecção — o MESMO snippet podia correr 2× numa só carga (Monetag/GA duplicados). Toda a injecção de snippet no head/inline fica deduplicada por carga de página, partilhada pela caixa de analytics, pela caixa das redes de anúncios, pelo campo JS dedicado e pelas integrações nomeadas.

### Fixed

- **cursos: Aulas HTML (e posts do blog) 100% responsivas — tabelas primeiro** — : cada `<table>` em aulas/posts recebe um embrulho com rolagem segura através de um parser com rastreio de profundidade em vez da regex cega antiga: tabelas aninhadas, marcação malformada (`</table>` em falta) e `<table>` dentro de comentários já não geram `</div>` órfãos que partiam o layout da página. Reparação de CSS pelo caminho: a regra `.rich-html img[width], .rich-html imgeight]` tinha um selector inválido que descartava a regra INTEIRA em silêncio (selector inválido invalida a lista toda). No pequeno ecrã (≤640px) as células deixam de forçar `white-space: nowrap`, o `min-width` inline (colado do Word/Notion) é neutralizado e larguras fixas de tabela cedem ao contentor — a página nunca roda de lado por causa de uma tabela de aula. Posts com tabelas deixam de ser cortados ao meio pelo divisor de parágrafos dos anúncios in-feed (a tabela rende inteira, num bloco único), e os slots de anúncios externos e os anúncios HTML internos herdam o mesmo confinamento.

### Quality

- **pagamentos:** i18n: sem chaves novas (só comportamento interno). README (EN+PT) actualizado (bullets de monetização + bullet da área do estudante). tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.136.0] — 2026-10-26

*Lote autónomo AA–AF: nota ponderada no certificado · pré-visualização do motivo · aviso de versão nova · RSS · preferências de notificação · cabeçalhos de segurança*

- **AA — Nota final do certificado PONDERADA pelo tipo de teste** (prometido desde a v2.116, entregue agora): na emissão, a média ponderada das MELHORES tentativas fica gravada no próprio certificado (coluna `certificates.final_grade`, idempotente) — exercício da aula ×1, periódico ×2, final ×3, ou seja, um teste final pesa tanto como três exercícios. A verificação pública, o PDF e o cartão de certificados do estudante mostram a nota gravada (a média simples ao vivo anterior fica como fallback para certificados antigos); cursos sem testes não guardam nota e a emissão nunca falha por causa dela (best-effort). A regra de elegibilidade mantém-se: TODOS os testes com média simples acima de 80%.
- **AB — Pré-visualização ao vivo do motivo do certificado no editor**: um `CertMotifPreview` partilhado desenha um mini-certificado (moldura dupla, anel dourado pontilhado, rosetas de canto, ícone do motivo escolhido, título do curso de exemplo) por baixo do Select do motivo nos DOIS editores (formador e admin) — vê-se o que vai ser impresso; «Automático» fica assinalado quando não há motivo fixo. Mesma lista/arte do PDF real (zero dependências novas).
- **AC — Aviso automático de nova versão (cron)**: `/api/cron/release-announce` diário (04:40 UTC, adicionado ao vercel.json) compara a meta da release publicada pelo hub (`app_release_meta`) com a versão anunciada guardada (`release_announced_version`); numa versão nova, TODAS as contas activas (suspensas de fora) recebem UMA notificação in-app (inserts em lotes, tecto 2000) + push via `sendPushAll` (tecto 500, VAPID/FCM, preferência push-off respeitada) com ligação para /download-app. SEM e-mail de propósito — aviso de versão é leve, não é transacção. Nunca se repete: a versão anunciada fica registada, por isso corridas no mesmo dia, falhas parciais e redeploys nunca duplicam o aviso.
- **AD — Feed RSS do blog (`/feed.xml`)**: RSS 2.0 com os últimos 50 artigos publicados (título, link, descrição, data, atom self), servido como `application/rss+xml` com cache de 10 minutos; descoberto pelo `<link rel="alternate" type="application/rss+xml">` no cabeçalho de todas as páginas. Handler server-only excluído do export estático da app nativa (mesmo tratamento do sitemap/ads.txt — export re-testado, 6,7 MB OK).
- **AE — Preferências de notificação por utilizador**: cartão Notificações nas Configurações (todas as áreas) com dois interruptores — e-mail de notificações e push — gravados em `profiles.preferences` (`email_off`/`push_off`) e respeitados NO SERVIDOR em todos os pontos de passagem: fan-out multicanal do mailer, `sendPushAll` (web push + FCM), resumo semanal e cron de inatividade. O sino in-app fica sempre ligado e o e-mail transaccional (recuperar palavra-passe, boas-vindas) nunca é afectado.
- **AF — Cabeçalhos de segurança**: todas as respostas web passam a trazer `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy: camera=(), geolocation=(), microphone=(self)` (o reconhecimento de voz do bot continua a funcionar). Deliberadamente SEM CSP com `script-src` — quebraria a injecção de scripts de monetização (Monetag/AdSense/integrações).
- i18n: 8 chaves novas ×8 idiomas (pré-visualização + preferências de notificação). README (EN+PT) actualizado — a versão portuguesa ganhou também as bullets de Monetização e Notificações que só existiam em inglês. ROADMAP (EN+PT) com a secção do Lote AA–AF. Schema: `certificates.final_grade` (idempotente). tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK; export da app OK.

## [v2.135.0] — 2026-10-23

### Added

- **pagamentos: Mais campos de monetização (Admin → Configurações → Monetização)** — a aba passa a ter, além do snippet da rede, caixas dedicadas: **tags HTML** extra (meta/link/HTML, servidas no servidor no HTML bruto, tal como as tags de verificação da rede) e um campo livre de **script JS** para SDKs de anúncios que o snippet não cobre. Uma lista nova de **Integrações** regista integrações nomeadas (Unity Ads, AppLovin MAX, LevelPlay ou qualquer outra): nome + código + interruptor, e o código de cada integração activa corre no site e na app. Tudo mantém a mesma regra de audiência: nunca a contas premium (VIP) nem a administradores.
- **pagamentos: Anúncios em pontos específicos** — em vez do padrão da rede (ex.: o Monetag injeta os seus blocos em qualquer lugar da página), cada anúncio pode ficar preso a um ponto exacto: início depois do herói, rodapé do início, topo do catálogo de cursos, topo do detalhe do curso, fim da aula na sala de aula e topo do fórum. Cada ponto tem um tipo (HTML, JS ou iframe isolado renderizado via `srcdoc`), interruptor e código próprios, renderizados por um novo componente `ExternalAdSlot` montado exactamente nesses lugares; pontos sem configuração não renderizam nada (zero espaço vazio) e premium/admin nunca os vêem.

### Removed

- **pagamentos: E-mails de inatividade** — um cron diário novo (`/api/cron/inactivity`, 03:20 UTC, adicionado ao vercel.json) envia e-mails de reengajamento no idioma de quem recebe a contas inactivas há 7/14/30/60/90 dias (limites configuráveis em Admin → Configurações → E-mail → Inactividade). A actividade é medida por um heartbeat leve: o `GET /api/auth` grava `preferences.last_seen_at` em segundo plano (throttle de 1 h, via `after()`, nunca atrasa a resposta; o caminho de renovação de sessão da app Android também grava). Anti-repetição: cada limite avisa **uma vez por janela de inatividade** (ganha o limite mais alto já alcançado — sem cascata 7+14+30 no mesmo dia), o registo fica em `preferences.inactivity_notified` e, ao voltar a entrar, é apagado para a contagem recomeçar. Contas suspensas e administradores ficam de fora, a corrida é limitada a 150 e-mails/dia e, sem SMTP, o cron responde `smtp_not_configured` em vez de falhar em silêncio. Desligado por omissão.

### Quality

- **pagamentos:** i18n: 27 chaves novas ×8 idiomas (monetização avançada + inatividade). README actualizado com os novos campos/pontos de monetização e os e-mails de inatividade. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.134.0] — 2026-10-23

### Added

- **pesquisa: O sitemap.xml abre como tabela organizada** — o sitemap sempre foi XML válido com o content-type `application/xml` certo, mas abri-lo no navegador mostrava um muro de texto sem formato nenhum. A rota (reconstruída como handler a partir do mesmo construtor de entradas, fonte única) declara agora uma folha de estilo XSL: o navegador mostra URL, última modificação, frequência e prioridade numa tabela limpa com a identidade da plataforma e contadores, enquanto os crawlers recebem exactamente o mesmo XML de antes. O `robots.txt` ganha também a directiva `Sitemap:` que faltava (o ficheiro estático sombreava o dinâmico e não tinha linha de sitemap nem os caminhos protegidos), para os motores de busca descobrirem o sitemap sozinhos.
- **pagamentos: Secção de Monetização (Admin → Configurações → Monetização)** — uma nova aba integra plataformas externas de monetização sem tocar em código. A caixa de rede de anúncios aceita o snippet exacto que cada plataforma dá (Monetag, AdSense, qualquer outra): as tags de verificação `<meta>`/`<link>` passam a ser servidas **no servidor, no HTML bruto de todas as páginas** — a verificação de posse do site falhava antes porque os scripts só eram injectados no cliente, no navegador, invisíveis aos robôs de verificação (o «nem deu para verificar o site» reportado). Os scripts continuam a executar no cliente, por cima das tags servidas. Uma caixa de `ads.txt` publica o conteúdo em `/ads.txt` no domínio. Os campos AdMob (ID da app, bloco de banner, bloco intersticial) para a app Android são lidos em directo de `/api/settings` — sem redeploy. **Anúncios nunca chegam a contas premium (VIP) nem a administradores** no site nem na app: a injecção dos scripts espera pela sessão e pelos cosméticos da loja antes de decidir, e os espaços de anúncios internos de parceiros também passam a saltar administradores. A caixa «Analytics & integrações» (custom head HTML) recebe o mesmo tratamento server-side de meta/link.

### Changed

- **certificados: Notificações importantes chegam agora in-app, por push e por email em simultâneo** — todas as notificações automáticas (mensagens directas, curso publicado/actualizado, aula nova, recibos de inscrição, certificados, pagamentos, trabalhos avaliados, adesões a instituições, materiais, anúncios, parcerias, doações, saques, KYC) continuam a escrever a notificação do sino de imediato e passam a despachar também Web Push (VAPID) + FCM (Android) mais um email brandido no idioma de quem recebe, em segundo plano logo após a resposta (nunca atrasando a acção que as originou). Fan-outs grandes têm limites (push 500 destinatários, email 60 por evento) e o interruptor global `notifications_email_enabled` também governa estes emails automáticos. Eventos de alta frequência e baixa relevância (comentários, avaliações, resultados de quiz, distintivos, novas submissões) ficam só com in-app + push para não inundar caixas de entrada; o envio manual do admin mantém os seus próprios interruptores por canal como antes.

### Quality

- **pagamentos:** i18n: 15 chaves novas ×8 idiomas (aba Monetização). README actualizado com a folha de estilo do sitemap, a secção de Monetização e as notificações multicanal. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.133.1] — 2026-10-22

### Changed

- **pagamentos: Erros legíveis em vez de ruído de parse** — ao gravar as configurações do site (métodos de pagamento incluídos), chegava uma resposta que não era JSON e o navegador mostrava o erro cru de parse «Unexpected token 'A', "An error o"… is not valid JSON», sem pista nenhuma do problema real. Todas as chamadas de configurações/sessão passam a ler o corpo como TEXTO primeiro e só depois tentar o parse: uma falha do gateway/função mostra o texto real do servidor (ou o código HTTP), e o caminho de erro amigável que o resto do cliente de API já usava desde a v2.59 cobre agora também `me()`, `settings()` e `saveSettings()`.
- **documentação e suporte: Gravação das configurações num único lote atómico** — o PUT /api/settings gravava a configuração CHAVE A CHAVE (dezenas de queries sequenciais por cada Guardar). Uma cadeia lenta podia esgotar o tempo da função; quando isso acontecia, a plataforma devolvia um erro em texto puro — que o cliente depois não conseguia interpretar (o sintoma reportado). O handler passa a validar os limites de tamanho como antes e gravar tudo numa única upsert: ordens de grandeza mais rápido, atómico (grava tudo ou nada), com fallback automático em blocos se um payload muito grande o exigir. Gravações parciais (metade da configuração) deixaram de ser possíveis.

### Quality

- **pagamentos:** Sem alterações de base de dados nem de ecrãs; o editor de métodos de pagamento funciona exactamente igual. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.133.0] — 2026-10-22

### Added

- **testes: A edição mantém o curso publicado** — na rota /api/data, qualquer gravação do formador num curso com estado «publicado» era forçada de volta a «pendente» (o servidor reescrevia `status: published` → `pending` em cada update), retirando o curso do catálogo público após qualquer edição até nova aprovação do administrador. O servidor passa a ler o estado actual antes de gravar: curso já publicado mantém-se publicado quando editado; só a PRIMEIRA publicação (rascunho/pendente/rejeitado) continua a ir para pendente para aprovação do administrador. Despublicar deliberadamente (guardar como rascunho) e todo o fluxo de primeira aprovação mantêm-se.
- **testes: Avisos de actualização do curso** — gravar um curso publicado envia agora uma notificação interna («Curso actualizado») à administração e a todos os estudantes matriculados, com ligação directa para a sala de aula; o formador que grava não é avisado da própria acção. Um throttle de 10 minutos por curso impede que gravações repetidas gerem avisos repetidos (mesmo padrão do fan-out «nova aula publicada»). A aprovação de um curso novo mantém o anúncio público a todos os utilizadores.

### Changed

- **cursos: Sitemap completo** — o /sitemap.xml já existia e era referido no robots.txt, mas faltava-lhe o conteúdo da comunidade: passa a listar também o índice do fórum (/forum), todos os tópicos visíveis do fórum (/forum/<id>), as páginas de perfil de formador (/t/<id>, com o mesmo filtro de role da página SSR) com os perfis públicos /u/<username>, e a página de download da app (/download-app). Estáticas, cursos, artigos e trilhas mantêm-se como antes, todos com alternates hreflang nos 8 idiomas.

### Quality

- **pagamentos:** i18n: chave nova `in.courseUpdated` ×8 idiomas (toast de curso actualizado). README actualizado com a cobertura completa do sitemap e o novo comportamento de edição. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.132.0] — 2026-10-22

### Changed

- **testes: Admin: o construtor de testes passa a ter «Tipo de teste» e «Aula»** — o admin geria só curso/título/nota; agora carrega as aulas de todos os cursos e recebe os mesmos seletores do formador: tipo (exercício da aula, periódico, final), aula ligada (exercício) e «disponível após a aula» (periódico). A gravação sincroniza a ligação à aula como no formador: desliga o teste de qualquer aula anterior e, no exercício, transforma a aula escolhida em aula de quiz; ao abrir um teste existente, o tipo e a aula guardados voltam seleccionados.

### Fixed

- **testes: Reparado o erro «Cannot coerce the result to a single JSON object» ao guardar teste** — na rota /api/data, TODA a operação de update terminava com `.select().single()`: quando o update correspondia a 0 linhas (ex.: o passo que desliga a aula anterior de um teste novo ainda sem aula), o PostgREST devolvia o erro PGRST116 e a gravação abortava inteira. O update passou a usar `.maybeSingle()`: 0 linhas devolve `data: null` sem erro (o update aplica-se na mesma), 1 linha devolve a linha, várias linhas continuam a falhar como antes. A correcção é global — vale para todos os ecrãs e tabelas que fazem updates condicionais (apagar teste também fazia este update e podia falhar da mesma forma).

### Quality

- **pagamentos:** i18n: sem chaves novas (reusa qz.kind/qz.lesson/qz.lessonPick/qz.afterLesson já existentes ×8 idiomas). tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.131.1] — 2026-10-22

### Changed

- **testes: Reparado: os seletores do construtor de testes não abriam** — no diálogo de criação/edição de testes (em Avaliações), os campos «Curso do teste», «Tipo de teste», «Aula» e «Disponível após a aula» mostravam apenas o rótulo e a linha de dica, sem qualquer controlo clicável: os quatro componentes Select estavam sem `SelectTrigger`, o elemento que abre a lista de opções no Radix UI — a lista nunca surgia e nada podia ser escolhido (nem curso, nem tipo, nem aula). Cada campo passou a ter o gatilho visível com a selecção actual e placeholders próprios («Escolhe o curso do teste», «Escolher aula (opcional)», «Logo no início»).
- **geral:** Varredura de toda a base de código confirma que nenhum outro Select do projecto ficou sem trigger.

### Quality

- **pagamentos:** i18n: 1 chave nova (`qz.lessonPick`) × 8 idiomas. tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.131.0] — 2026-10-22

### Removed

- **cursos: HIGIENE DE WORDING (regra permanente aplicada a fundo)** — atribuições do estilo «(dono: «…»)» e «pedido do dono» removidas de TODOS os comentários do código (84 ficheiros) e das entradas v2.130.0/v2.128.0 dos dois CHANGELOGs; usos legítimos da palavra como cargo (dono do curso/instituição/grupo, chaves dn.donors) mantidos. Commits e changelogs futuros mantêm wording objectivo.

### Fixed

- **crachás: RESPONSIVIDADE GLOBAL (reforço na base)** — Badge (min-w-0 + max-w-full), Button (min-w-0 + max-w-full), Card (min-w-0) e CardTitle (min-w-0 + break-words): texto longo em badges/botões/cards nunca estica grelhas, linhas nem diálogos em ecrãs pequenos. Varredura completa de confirmação: tabelas dentro de contentores de scroll, TabsList com wrap, SelectTrigger/SelectContent limitados ao ecrã, diálogos com w-[calc(100%-2rem)] + max-h dvh + scroll, sidebar w-72 max-w-[85vw], intersticial de anúncios max-w-lg com conteúdo max-h-[68vh] e vídeo max-h-[70vh], sem larguras fixas fora de contentores de scroll.

### Quality

- **certificados: CERTIFICADO MODERNO (PDF + cartões HTML em paridade)** — moldura minimalista ARREDONDADA: anel laranja 2.2pt + filete dourado 0.7pt com cantos em Bézier (sai o guilhoché tracejado e os cantos gravados com losango); QUARTOS-DE-DISCO muito claros nos dois cantos superiores como acento geométrico; BARRA DE GRADIENTE laranja→dourado (30 segmentos, zero dependências) sob o nome da plataforma; subtítulo numa «pill» arredondada; caixa do curso com cantos arredondados; carga horária e nota final em CHIPS dourados; contorno suave arredondado em volta do QR. Mantidos: mapas de Moçambique e de África de lado, marca d'água do logo, carimbos oficiais, selo, secção de assinaturas, frase formal e QR de verificação. Cartões HTML do curso e da trilha em paridade; test-cert-pdf v2.131 valida anel, discos, gradiente (início/fim exactos), pill, chips e os invariantes de Bézier/linha dentro da página.
- **pagamentos:** Validação: tsc 0; ESLint 0 erros (4 warnings antigos); i18n 0 em falta; test-cert-pdf 100% (v2.131); test-invoice-pdf 100%; build de produção OK.

## [v2.130.0] — 2026-10-21

### Changed

- **i18n: CHANGELOG dentro do app** — a rota /api/app-version passa a devolver `changelog` (as últimas 3 entradas de CHANGELOG.md, que viaja no bundle serverless via outputFileTracingIncludes); a página /download-app ganhou a secção «Novidades da versão» (8 idiomas) e o diálogo de actualização das Configurações (app instalada) mostra as novidades por baixo do botão de download.
- **testes: IA de testes lê o curso inteiro** — /api/quiz-gen aceita `course_id`: carrega a descrição do curso e TODAS as aulas (título + descrição, até 80) e monta o contexto para o provedor IA, com instruções para basear cada pergunta nesse material real, distribuídas pelas aulas. O construtor de testes envia o curso automaticamente (o diálogo indica «A IA vai ler a descrição do curso…»); o tema/foco continua opcional.
- **certificados: REGRA DOS TESTES PARA O CERTIFICADO** — quando o curso tem testes (quizzes), o estudante tem de os fazer TODOS e ter média (melhores tentativas) acima de 80% (8 valores em 10); cursos sem testes mantêm a elegibilidade normal. Aplicado no SERVIDOR em 3 pontos: checkout da taxa (bloqueia ANTES de pagar), emissão grátis via /api/data e defesa extra na aprovação do pagamento (ensureCertificateForPayment) — a emissão manual pelo staff continua permitida por decisão. A UI do estudante mostra o requisito no cartão do certificado (média actual, testes em falta X/Y), desactiva o botão enquanto não cumprir e passa a emitir automaticamente (curso sem taxa) quando a regra fica cumprida DEPOIS da conclusão das aulas.
- **api/backend: README do repo de app (carsailms-app) simplificado** — reescrito via API para um formato enxuto focado na app.

### Quality

- **pagamentos:** i18n: 4 chaves novas × 8 idiomas (upd.whatsNew, cert.testsReq, cert.testsMissing, cert.testsAvg, qb.aiCtx). tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.129.1] — 2026-10-21

### Changed

- **certificados: Termo 9 (Certificados) e FAQ «Recebo certificado no final?»** — passa a informar que o certificado, embora emitido automaticamente quando o estudante conclui as aulas obrigatórias e atinge a pontuação mínima, só fica disponível para download em PDF após o pagamento de uma taxa definida. Texto actualizado nas 8 línguas.
- **pagamentos: Mensagem de demonstração** — (conversa exemplo do modo demo) alinhada com a mesma política: sem necessidade de documentos; disponibilidade após o pagamento da taxa definida.
- **certificados: README (EN + PT)** — a secção Certificados passa a mencionar a emissão na conclusão e a disponibilização após pagamento da taxa (referência ao Termo 9).

### Removed

- **i18n: Termo 13 (Lei Aplicável e Resolução de Disputas)** — o foro deixa de ser fixado na Cidade de Maputo: as disputas, não resolvidas por diálogo com o suporte, ficam submetidas aos tribunais competentes do distrito ou da província onde o utilizador residir, ou seja, o foro mais próximo da sua localidade. Texto actualizado nas 8 línguas (pt/en/es/fr/de/ar/sw/zh); na tradução árabe corrigidos dois erros pré-existentes na mesma frase («قوانيم»→«قوانين», «الحقوغير»→«الحقوق غير») e na chinesa foi removida a palavra inglesa «competent» que tinha ficado no meio da frase.

### Quality

- **actualizações: bun.lock** — concluída a actualização iniciada na v2.129.0: lockfile alinhado com o package.json (saída de @prisma/client e prisma; eslint 10.13.0).
- **pagamentos:** Sem alterações de código, ecrãs ou fluxos: tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.129.0] — 2026-10-20

### Removed

- **api/backend: Prisma removido (código morto do scaffold)** — src/lib/db.ts e prisma/ (schema sqlite) não tinham NENHUM importador no projeto (a persistência usa Supabase + PostgreSQL directo via db-url): saíram as dependências @prisma/client e prisma, o postinstall «prisma generate», os scripts db:*, o passo «Gerar cliente Prisma» do CI e as entradas do dependabot/labeler — instalação mais leve na Vercel/CI/hub e fim do risco documentado «prisma 7 quebra o generate/schema».

### Fixed

- **android: Dependências actualizadas dentro da faixa semver** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 e eslint 10.13.0 (actualização de ferramenta; o erro de parsing do ESLint já resolvido na 2.128.1 com a renomeação do script python). Os majors conhecidos continuam ignorados com motivo registado no dependabot.yml (Capacitor 8 — peer conflict no npm install que já quebrou CI/Vercel na v2.117/v2.118; lucide-react 1.x — removeu ícones de marca; recharts 3 — muda a API do chart.tsx; react-day-picker 10 — muda ClassNames; react-resizable-panels 4; TypeScript 7 — não suportado pelo ts-eslint).
- **pagamentos: ROADMAP (PT + EN) a zero itens abertos** — varredura completa: Linux AppImage/deb ×4 e «Reportar»/denúncias ×4 marcados como ENTREGUES com evidência (v2.84.0 e v2.61–2.63; re-verificado em /api/app-version); moderação IA do Q&A e importação de sílabas com IA creditadas à v2.90.0; checklist operacional da era v2.51–2.62 encerrada (deploy automático, schema reparado, builds via hub); «Legendas automáticas por IA» e «App iOS» ficam na nova secção «Fila futura (não programado)» SEM caixas abertas; as acções que dependem de credenciais do utilizador (SMTP real, pagamentos live, provedor IA, WebCal, pacote da loja) estão resumidas como «Operacional (fora do código)».

### Quality

- **pagamentos: Sem alterações visíveis na aplicação** — : nenhum ecrã, texto ou fluxo mudou; tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.128.1] — 2026-10-20

### Changed

- **certificados: Fim do polyfill `buffer` no bundle inicial do navegador** — os relatos anteriores de «Module …/next/dist/compiled/buffer/index.js [app-client] … module factory is not available» vinham da cadeia de imports estáticos que arrastava o gerador de PDF para a aplicação inteira: os editores de cursos importavam apenas a LISTA de motivos (`CERT_MOTIFS`) e, com ela, `certificate-pdf` → `pdf-core` → `qrcode` (que exige o polyfill `buffer` do Next). A lista vive agora em `src/lib/cert-motifs.ts` (módulo mínimo, sem dependências) e o gerador de PDF passou a carregar SOB DEMANDA (import dinâmico) nos pontos de uso: factura (pré-visualização + descarga), certificado no navegador (`cert-download.ts`) e QR codes (certificados de cursos e trilhas). O `qrcode`, o `pdf-core` e a fonte manuscrita (~4 MB) saem do arranque e carregam só quando um PDF/QR é gerado de facto.

### Removed

- **cursos: Service Worker: caches v3 → v4** — os caches `carsai-*-v3` não mudavam de nome desde a v2.72 e o `activate` só apaga caches com OUTRO nome: acumulavam HTML e chunks de dezenas de versões. HTML antigo servido pelo SW referenciava chunks que a Vercel já podou — a origem dos erros «module factory is not available» e «Encountered a script tag while rendering React component» relatados em versões anteriores (dois sintomas do mesmo desvio entre cache e deploy). A virada para v4 força a limpeza total no primeiro carregamento após esta actualização; as navegações deixam de casar por caminho sem query (`ignoreSearch` removido — /t/abc?lang=pt e /t/abc?lang=de são HTML diferentes).
- **geral: Lint: script Python com extensão .mjs renomeado** — `scripts/make-moz-poly.mjs` (shebang python3, gerador do polígono normalizado de Moçambique) passou a `make-moz-poly.py`; o ESLint já não tenta parseá-lo como JavaScript (1 erro de parsing eliminado).

### Quality

- **pagamentos: Sem alterações visíveis** — : nenhum ecrã, texto ou fluxo mudou; tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.128.0] — 2026-10-20

### Added

- **android: Paridade no cartão HTML** — novo componente `AfricaMapWatermark` (SVG) na margem direita do cartão de pré-visualização, mesmo desenho/cores do papel; o mapa MZ continua à esquerda. O desenho dos dois mapas no PDF passou por um helper genérico (`mapSideOps`) que aceita uma ou mais silhuetas por mapa.

### Changed

- **certificados: Mapa de ÁFRICA na margem direita do papel** — O certificado ganhou a silhueta do continente (com Madagascar) na margem direita, em paridade com o mapa de Moçambique da esquerda: mesma tinta clara (preenchimento creme ~7% + contorno `#F2D7B8`) e **estrela dourada marcando Moçambique** dentro do continente (a estrela da esquerda marca Maputo). Os dois mapas ficam centrados no mesmo eixo horizontal, sem colidir com o selo, o QR nem as assinaturas.
- **gamificação: Fonte de dados nova: `src/lib/africa-map.ts`** — contorno gerado a partir do Natural Earth 110m (feição «Continent: AFRICA» + ilha MADAGASCAR), Douglas-Peucker 0,35° (117 pontos), projecção plate carrée com cos(lat médio) no mesmo espaço normalizado do mapa MZ (máx. 1000, y para baixo). O gerador fica em `scripts/gen-africa-map.mjs` (reprodutível).
- **pagamentos: Painel admin (página inicial/analíticas)** — nos gráficos de barras de receita e matrículas, os rótulos «MM/AA» passam a alternar quando há mais de 8 meses (fim da sobreposição de rótulos em ecrãs estreitos); a responsividade do card «Cursos populares» tinha entrado na v2.124.1 e foi revista — sem outras ocorrências na página.

### Quality

- **testes: Nota sobre erro de build reportado (versões anteriores)** — o «Expression expected» em `cert-signatures.tsx` vinha de um comentário que continha `*/` no meio do texto (`-scale-*/`), fechando o comentário antes do fim; o comentário fora reescrito antes do lançamento da v2.127.0 e a versão publicada compila sem erro — nenhuma acção adicional foi necessária.
- **testes: Testes** — : `scripts/test-cert-pdf.mjs` actualizado — dois mapas preenchidos, dois contornos, duas estrelas douradas e o mapa de África verificado na margem direita (x > 650); tsc 0; eslint 0; i18n 0 em falta (8 idiomas); build de produção OK.

## [v2.127.0] — 2026-10-20

### Added

- **pagamentos: Carimbos OFICIAIS de volta** — os carimbos circulares oficiais (assets `/brand/stamp-carsaimz.png` e `/brand/stamp-lms.png` de v2.103, com texto em arco, aro duplo e a arte original) substituem os carimbos vectoriais da v2.126 (mantido o desenho original de v2.103). Voltam semi-transparentes sobre as duas assinaturas de direcão, sem inclinação, exactamente como os originais. **Fim do problema do servidorless:** o `sharp` nunca entrava no bundle da Vercel e os PNG saíam invisíveis — agora existe um **decodificador PNG em JavaScript puro** em `pdf-core.ts` (chunks + zlib via `DecompressionStream` + des-filtro Paeth), que corre igual no navegador, no serverless e nos testes, sem dependências nativas.

### Changed

- **geral: Marca d'água do logo de volta ao fundo** — o logo preto-e-branco volta ao centro do papel (tinha saído na v2.126); paridade no cartão HTML.
- **ui: Mapa de Moçambique DE LADO** — a silhueta do país sai do centro e fica de pé na margem esquerda, muito clara, com a **estrela dourada em Maputo**; o cartão HTML recebe o mesmo mapa em SVG na mesma posição.
- **geral: Moldura clássica elegante** — régua laranja 2,5 pt + filete dourado 0,9 pt + **linha fina tracejada** (textura guilhoché discreta dos diplomas clássicos) + **cantos gravados** (L duplo dourado/laranja com losango âncora). O mesmo desenho no cartão HTML (paridade).
- **contas:** O mapa de motivos por categoria (`certMotifFor`) mantém-se para os seletores de motivo dos editores; o papel limpo deixa de desenhar medalhões.

### Removed

- **gamificação: Fim dos símbolos/círculos** — removidos do papel e do cartão: bandas capulana de peixes e flores, sol-nascentes dos cantos, colunas de losangos, grelha de pontos, medalhões/insígnias da categoria, rabiscos (estrelinhas e losangos). O papel fica limpo, com o **nome do estudante como herói** (modelos modernos analisados: menos ornamento, mais espaço branco).

### Fixed

- **testes: Testes** — : `scripts/test-cert-pdf.mjs` reescrito para a v2.127 — carimbos PNG com `/SMask` ×2, marca d'água `ImMark` de volta, 4 cantos gravados, mapa lateral (contorno único), ausência total de capulana/círculos/rabiscos/tinta vectorial, **novo invariante de LINHAS** (nenhum ponto m/l fora da página — apanhou e corrigiu um bug de sinal nos braços dos cantos), anti-raios Bézier mantido, pypdf/pdftoppm OK. tsc 0; eslint 0; i18n 0 em falta; build OK.

## [v2.126.0] — 2026-10-20

### Changed

- **certificados: Carimbos que faltavam: REPARADO a fundo.** — Os carimbos circulares (Carsai Mozambique + Carsai Academy) não apareciam no PDF descarregado nas apps: em produção (serverless) o import dinâmico do `sharp` nunca entrava no bundle e a falha era silenciosa. Agora os carimbos são **100% vectoriais**, desenhados directamente no PDF (anéis duplos, texto em arco «CARSAI MOZAMBIQUE / CERTIFICADO OFICIAL» e «CARSAI ACADEMY / VERIFICADO», estrelas laterais, tinta vermelha semi-transparente, inclinados sobre as assinaturas como um carimbo real). Sem rede, sem `sharp`, sem dependência de assets — o mesmo desenho no navegador e no servidor. Arte central: **silhueta do mapa de Moçambique** no carimbo Carsai Mozambique e **barrete de formatura** no carimbo Carsai Academy.
- **certificados: Mapa de Moçambique como marca de água central** — contorno vectorial do país (fonte aberta, 215 pontos) em tom creme muito claro no fundo do certificado, com **estrela dourada em Maputo**; substitui a marca d'água preto-e-branco do logo (que continua no cabeçalho). O cartão HTML de pré-visualização recebeu o **mesmo mapa em SVG** (polígono partilhado em `src/lib/moz-map.ts`) — paridade total.
- **cursos: Ícones da categoria de volta ao fundo** — para além dos dois medalhões que ladeiam o QR, o fundo volta a espalhar o ícone dinâmico da categoria do curso (programação, idiomas/marketing, design, informática, trilhas, etc.) em quatro medalhões claros nas laterais, como nas versões anteriores.

### Removed

- **certificados: Nome do curso garantido no papel (snapshot na emissão)** — se um curso ou trilha for apagado depois de o certificado ser emitido, o PDF e a página de verificação pública passam a mostrar o **título guardado no momento da emissão** (novas colunas `certificates.course_title` / `path_certificates.path_title` no schema; a emissão grava-o automaticamente; a leitura aceita bases antigas sem a coluna e cai para o título ao vivo → snapshot → «—»). Antes, apagar o curso deixava o certificado com «—» no lugar do nome. Em bases existentes, as colunas são criadas pelo botão **Reparar schema** (Ferramenta de BD) ou pelo schema atualizado.
- **ui: Rodapé limpo** — removidas as palavras dos dois cantos do rodapé do PDF («Carsai Academy · documento oficial · verificação digital» e «Carsai Mozambique · CarsaiDev»); no cartão HTML a barra de rodapé saiu e a dica de verificação passou para baixo do código QR. A banda capulana fica sozinha na margem.

### Quality

- **cursos:** `scripts/test-cert-pdf.mjs` 100%: dois carimbos vectoriais (`/GSs gs` ×2), texto em arco por caractere, tinta vermelha ≥16 traços, rotação −7°/+6°, mapa preenchido + estrela de Maputo, medalhões laterais, rodapé extinto (`documento oficial`/`CarsaiDev` ausentes), invariante anti-raios (Bézier fora da página = 0, regex agora ignora `cm`); pypdf 1 página A4 paisagem nas variantes curso/trilha/EN; render poppler sem erros de sintaxe.
- **i18n:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta; build de produção OK.

## [v2.125.1] — 2026-10-20

### Fixed

- **certificados: Certificado: «Descarregar» na app devolvia `{"error":"Erro ao gerar o certificado"}` — REPARADO** — . A causa: o gerador do PDF (`certificate-pdf.ts`, `pdf-core.ts`, `doc-labels.ts`) estava marcado com a directiva `'use client'`; a rota de servidor `GET /api/certificates/pdf` (caminho de download das apps) recebia, em vez do código, referências de cliente vazias — qualquer chamada lançava erro e devolvia 500. No navegador o defeito era mascarado porque o PDF é gerado na própria página. A directiva foi removida dos três módulos partilhados; a rota passa a executar o gerador real.
- **actualizações: Paridade de arte no PDF do servidor** — : sem canvas no Node, os carimbos circulares (Carsai MZ + Carsai Academy) ficavam de fora do PDF descarregado nas apps. Agora os PNG são decodificados com **sharp** (RGB + alfa embutidos como `/FlateDecode` + `/SMask`, mesmo resultado de transparência do navegador) e os carimbos entram em todas as versões do PDF.
- **api/backend: Diagnóstico** — : a falha de geração fica registada nos logs do servidor (`console.error`) — antes um 500 genérico era indistinguível da causa.
- **certificados: Verificação pública mais resistente** — : com a base de dados indisponível/mal configurada, a rota responde **404** controlado («Certificado não encontrado») em vez de 500 sem corpo (o cliente de BD é agora obtido dentro do bloco protegido).

### Quality

- **certificados:** Percurso ponta a ponta validado em produção local (build standalone + REST simulado): `200 OK`, `Content-Disposition: attachment; filename="certificado-<serial>.pdf"`, PDF A4 paisagem com nome do curso, estudante, motivo da categoria, carimbos, QR e assinaturas (pypdf/pdftoppm).
- **i18n:** `scripts/test-cert-pdf.mjs` actualizado: carimbos agora esperados também em Node (checks `/ImStampMz`+`/ImStampLms`, `/SMask`, `/FlateDecode` ×3+) — 100%; tsc 0; eslint 0; auditoria i18n 0 em falta.

## [v2.125.0] — 2026-10-19

### Added

- **certificados: Certificado: download na app Android REPARADO** — o PDF era gerado no navegador como data-URL e a WebView do Android ignorava o clique (nada acontecia). Agora as apps descarregam pela nova rota pública `GET /api/certificates/pdf?serial=…&kind=…&lang=…` (o MESMO PDF, como resposta HTTPS «attachment»): o **DownloadListener nativo** (v2.124.0) entrega ao **DownloadManager** — progresso nas notificações e ficheiro guardado na pasta **Downloads/Carsai Academy/Certificados** do sistema (subpasta nova no patch da MainActivity; os restantes downloads continuam na raiz de Downloads).
- **certificados: Certificado: ARTE CAPULANA MOÇAMBICANA** — (fim dos traços finos) — a moldura em traço fino deu lugar a desenhos SÓLIDOS preenchidos: **bandas capulana contínuas** topo/fundo com **peixes** e **flores de 8 pétalas** alternados (laranja/terracota/dourado) e pontos dourados, **SOL-NASCENTE** com 12 raios sólidos nos 4 cantos, colunas de losangos cheios nas laterais, flor maior no meio do topo e peixe terracota sobre ondas no meio do fundo; os medalhões da categoria ganharam insígnia (disco creme + anel laranja + pontos dourados). O mesmo desenho entrou no cartão HTML (paridade total).

### Changed

- **certificados: Certificado: pré-visualização em branco na app reparada** — a WebView do Android não tem leitor de PDF embutido e o preview em `<iframe>` aparecia vazio (o certificado parecia «sem nome nem curso»); na app o preview passa a ser o cartão HTML completo (nome do estudante, **nome do curso/trilha**, carga, nota, QR, assinaturas e carimbos) — o preview em PDF real continua no site e no desktop.
- **android: Download por plataforma decidido num só sítio** — (`downloadCertPdfSmart`): app Android recente → rota HTTPS (DownloadManager); app Android antiga (≤ 2.123.0, sem listener nativo) → o mesmo URL abre no browser do sistema; desktop (Electron) → guarda em ~/Downloads; no navegador web o PDF continua a ser gerado localmente (custo zero no servidor). A página pública de impressão passa a usar o mesmo caminho (4 botões de download unificados).
- **certificados:** Toast de confirmação do certificado nas apps distinto do do site, em **8 idiomas**, indicando a pasta final (Downloads/Carsai Academy/Certificados).

### Fixed

- **certificados: Correcção de um defecto antigo de renderização** — : o helper de arcos do fundo do certificado emitia pontos de controlo de Bézier em coordenadas locais em vez de absolutas — nos motivos «louros», «megafone», «microfone» e «globo» disparavam **linhas diagonais gigantes** da medalha até aos cantos da página. Agora são arcos circulares verdadeiros (tangentes de Bézier corretas) e o teste ganhou um invariante que proíbe qualquer ponto de Bézier fora da página.

### Quality

- **cursos:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta (1 chave `pc.certAppDl` nova × 8 idiomas); `scripts/test-cert-pdf.mjs` 100% (novos checks: bandas capulana, sol-nascente, insígnia, rodapé acima da banda, invariante anti-raios; pypdf 1 página paisagem nas variantes curso/trilha e EN).

## [v2.124.1] — 2026-10-19

### Fixed

- **cursos: Analíticas — «Cursos mais populares» responsivo no telemóvel** — : o título do curso era um item flex com `truncate` sem `min-w-0` — o CSS não encolhe um item flex abaixo do seu conteúdo, por isso um título comprido empurrava a linha (e o número de alunos) para fora do card, com scroll horizontal. Agora o título encolhe e corta com «…» e a contagem fica fixa à direita.
- **crachás: Mesmo correctivo nos cartões de populares do painel admin e do formador** — (mesmo padrão de barra de progresso) e em **Pagamentos por método** (nome do método longo deixava de empurrar o badge).
- **pagamentos: Notas de gráfico vazio** — (activity/receita sem registos no período) já não transbordam com totais longos — `break-words` nas linhas secundárias.
- **navegação:** Restante página de analíticas revista: cabeçalho com quebra, KPIs em grelha 2→6 colunas, gráficos em contentor responsivo e eixos com rótulos curtos (DD/MM, MM/AA) — sem outras ocorrências do padrão problemático.

### Quality

- **geral:** tsc 0 erros; eslint 0 erros; build OK.

## [v2.124.0] — 2026-10-19

### Added

- **android: «Baixar agora» na app Android voltou a funcionar** — : a WebView do Capacitor ignora respostas de download (não tem DownloadListener) — o botão mostrava «Download iniciado» e nada acontecia. A MainActivity da app regista agora um listener que entrega o APK ao **DownloadManager do Android**: progresso na barra de notificações, ficheiro na pasta Downloads (Android 10+) e o **instalador do APK abre automaticamente** quando a descarga termina (nova permissão `REQUEST_INSTALL_PACKAGES` no manifest).

### Changed

- **notificações: Apps já instaladas (≤ 2.123.0) também baixam de verdade** — : nessas versões o download de actualizações passa a abrir no **browser do sistema** (o Chrome mostra o progresso e a notificação de conclusão) em vez de falhar em silêncio — a versão da shell decide o caminho automaticamente ao tocar em «Baixar agora» (diálogo de actualização e Configurações → Sobre).
- **i18n:** Mensagem de confirmação do download revista em 8 idiomas: indica agora onde acompanhar o progresso (notificações do sistema) e o passo final (confirmar a instalação).

### Quality

- **android:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta (1 chave `upd.downloadStartedApp` nova × 8 idiomas); patch Android validado em dry-run local — MainActivity com DownloadListener gerada e idempotente, `REQUEST_INSTALL_PACKAGES` injectado no manifest.

## [v2.123.0] — 2026-10-19

### Added

- **administração: Bootstrap do exec_sql SEM ligação postgres** — : novo botão **«Copiar SQL do exec_sql»** (no cartão «Reparar schema» e na linha do editor SQL com a função em falta) copia o bloco EXACTO `CREATE FUNCTION public.exec_sql` do `supabase/schema.sql` para colar no SQL Editor do painel do Supabase — cria a função sem qualquer ligação postgres, desfazendo o impasse «a função não existe → reparar → ligação falha».

### Changed

- **desktop: Instalador (wizard)** — : `test_db` e `apply_schema` devolvem a orientação do session pooler quando o host directo não responde — o assistente mostra a explicação completa em vez do erro crú.
- **android: README e documentação orientados a VISITANTES** — : README (EN+PT) reescrito para quem vem baixar — sobre a plataforma, descargas (web/Android/Windows/Linux + auto-actualização), funcionalidades, idiomas, auto-hospedagem e links de documentação; changelog e roadmap passam a descrever apenas o que foi alterado; log de trabalho interno deixa de ser publicado (`.gitignore`).

### Removed

- **testes: Pesquisa em tabelas com colunas jsonb** — : a pesquisa de registos deixou de falhar com `operator does not exist: jsonb ~~* unknown` — os tipos reais das colunas vêm da definição OpenAPI do PostgREST (cache de 10 min); tabelas com colunas jsonb (ex.: `site_settings`) são pesquisadas por varredura em memória das 2 000 linhas mais recentes (texto + jsonb numa só passagem, com nota visível), e qualquer erro inesperado de ilike cai na mesma varredura em vez de devolver erro.

### Fixed

- **administração: Ferramenta de base de dados — falha de ligação postgres fica EXPLICADA** — : connection strings que apontam ao host directo `db.<ref>.supabase.co` deixam de devolver um `DB_ERROR: getaddrinfo ENOTFOUND …` crú — as ligações directas do Supabase são apenas IPv6 e o ambiente serverless só resolve IPv4. A reparação agora explica o caso e orienta para a connection string do **SESSION POOLER** (painel do Supabase → Connect → Session pooler; porta 5432, utilizador `postgres.<ref>`); quando `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` estão configurados, a reparação passa AUTOMATICAMENTE para a Management API quando o host directo não responde. O fallback pg do editor SQL também passou a mostrar a falha de ligação real (`SQL_PG_FAIL:`) em vez de a mascarar como «função em falta».
- **contas: Gerador de palavras-passe corrigido** — : o botão de regenerar calculava a senha nova e descartava-a (falta do `setPw`) — agora substitui de facto a palavra-passe apresentada.

### Quality

- **testes:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (5 chaves `db.*` novas × 8 idiomas); 19/19 testes da normalização de connection strings passam (incluindo a detecção do host directo só-IPv6); paridade do snippet `exec_sql` com o `schema.sql` confirmada byte a byte.

## [v2.122.0] — 2026-10-19

### Added

- **crachás: Micro-animações em TODOS os botões, cartões e campos** — : os primitivos da plataforma ganharam vida — **botões** levantam ao passar o rato (sombra crescida + brilho suave) e ENCOLHEM ao clicar (escala 97%); variantes `ghost` encolhem sem levantar; **cartões** elevam 2px com sombra difusa e borda que acorda; **inputs/areas de texto** acendem o contorno ao passar o rato e fazem a transição do anel de foco sem «saltos» de layout; **badges** dentro de links respondem ao rato. Tudo desligado automaticamente com `prefers-reduced-motion` (acessibilidade) e novos utilitários `.carsai-press`/`.carsai-press-sm` no globals.css para elementos avulsos.
- **certificados: Moldura do certificado REPAGINADA — dourado clássico, rosetas e setas duplas** — : o PDF (e o cartão HTML de fallback, com paridade) saiu da moldura simples para uma **moldura TRIPLA** — linha laranja cheia por fora, **anel dourado pontilhado** (clássico de diploma, desenhado com `setdash`) e fio creme por dentro. Os cantos ganharam **nó dourado no vértice, ROSETA** (2 círculos concêntricos + 4 pétalas douradas a ancorar o losango) e **SETA DUPLA** (dois chevrons, laranja + dourado); os **meios das margens** (topo/fundo) ganharam losango laranja com pontos dourados — a moldura deixa de ser «vazia» entre os cantos. Paleta enriquecida com dourado `#C9962E`/`#EDD9A3` em harmonia com o laranja/creme. O cartão HTML (fallback sem iframe) recebe o mesmo desenho via novo componente `CertFrameOverlay` (student + trilhas), com o selo reacomodado para não colidir com a roseta.

### Fixed

- **actualizações: Página de download com botão «Voltar ao início» e logo SEM FUNDO** — : a página de download é standalone (fora do header/footer do site) — agora tem um **botão fixo «Voltar ao início»** no canto superior (funciona em RTL/árabe) e o **rodapé ganhou link para a home**. O logótipo trocou o JPG de caixa branca por um **PNG transparente** novo (`/brand/logo.png`, gerado do logo oficial por `scripts/make-transparent-logo.py` com «unmixing» sobre branco — o vermelho fica opaco, o fundo desaparece e as bordas anti-aliased ficam suaves); no modo escuro o logo deixa de ter o rectângulo branco à volta.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 1 chave `home` nova apenas nos dicionários inline ×8 da página de download, fora do alcance da auditoria); 100% dos checks do PDF passam (`node scripts/test-cert-pdf.mjs`) com a nova moldura renderizada e verificada visualmente (A4 paisagem, sem colisões).

## [v2.121.0] — 2026-10-18

### Added

- **administração: O relatório da reparação confirma o `exec_sql`** — : a cadeia inteira era esta — a reparação falhava no «Invalid URL» → o RPC `exec_sql` nunca era criado → o editor SQL continuava a avisar. Agora, além da reparação funcionar com a senha especial, o relatório termina com **exec_sql ✓/✗** (verificação directa em `pg_proc` — ou Management API) e o log de actividade guarda o estado. Com a função criada, o editor SQL volta a funcionar sem re-import manual.

### Changed

- **administração: O botão «Reparar schema» já não diz «v2.34»** — : o rótulo e as mensagens tinham a versão cravada desde a v2.26 — o schema real já vai em 2.75. O rótulo ficou «Aplicar schema» e a versão REAL aplicada aparece no relatório da execução (fonte GitHub/bundle · v2.x) e no cartão (schema_info), sempre actualizada.
- **navegação: Scroll ao abrir ferramentas** — : abrir/fechar uma ferramenta em **/tools** é só estado local — o ecrã ficava onde o clique aconteceu (fundo da grelha, junto ao rodapé) e era preciso rolar à mão. Agora a página volta ao topo ao abrir a ferramenta e também ao voltar para «Todas as ferramentas».

### Quality

- **testes: Connection string com `#` na senha já não rebenta** — : sim, era isso — o parser de URL do `pg` trata `#`, `?`, espaços e `%` soltos como estrutura do URL e partia a string. Nova lib `src/lib/db-url.ts`: sempre que o URL tem credenciais, user+password são percent-encodados (regra do ÚLTIMO `@` — a senha pode conter `@`), com host e query intactos; idempotente (não codifica duas vezes, senhas já com `%XX` ficam intactas). Ligado a TODOS os pontos que ligam ao Postgres: **Reparar schema** (Admin → Base de dados), **editor SQL** (fallback pg) e **wizard de instalação** (testar ligação + aplicar schema). Validado com o parser real do `pg`: sem normalizar devolve «Invalid URL», normalizado a senha chega intacta (16 testes em `scripts/test-db-url.mjs`).
- **testes:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (sem chaves novas — 3 chaves `db.*` reescritas × 8 idiomas); 16/16 testes de connection string passam (`node scripts/test-db-url.mjs`, incluindo a prova com o parser real do `pg`).

## [v2.120.0] — 2026-10-18

### Changed

- **certificados: Imagem OG dinâmica em TODAS as páginas** — : a SPA inteira (rota catch-all) ganhou `generateMetadata` com resolução no banco (`src/lib/route-meta.ts`) — partilhar `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/u/<username>` ou `/forum/<id>` mostra o título REAL, a descrição e a **thumbnail/capa** do conteúdo (`/api/thumb`, `/api/cover`); as páginas públicas (cursos, blog, trilhas, fórum, verificar certificado, premium, ranking, ferramentas, etc.) têm título+descrição próprios; as **áreas autenticadas** (aluno, formador, admin, organização, parceiro, perfil) também têm título+descrição e ficam `noindex,nofollow`; a página de download ganhou metadata própria (server layout). Canónicos inteligentes: curso→`/c/<slug>`, post→`/b/<slug>` (as páginas SSR de SEO continuam a fonte canónica).

### Removed

- **certificados: Revogação de matrícula AVISA o estudante** — : ao revogar (Admin/Formador → Alunos), o aluno recebe **notificação in-app** — título «Matrícula revogada», com o nome do curso, quem revogou, a lista do que foi apagado (aulas, dúvidas, anotações, testes, trabalhos, certificado) e o caminho para recorrer. Best-effort: nunca bloqueia a operação de revogação.
- **pagamentos: HUB PÚBLICO DE RELEASES — carsaimz/carsailms-app** — : o repo público `carsailms-app` foi limpo (conteúdo antigo do protótipo nativo preservado na branch `legacy/v1.1.1`; 16 releases/tags de debug removidas) e virou o hub oficial de distribuição: os binários (APK/EXE/AppImage/deb) vivem nas **Releases** com o **CHANGELOG da própria versão** no corpo. NOVO workflow `release-hub` no hub — faz checkout do repo privado, constrói Android (Capacitor) + Windows (NSIS/Portable) + Linux (AppImage/deb) e publica SOZINHO (schedule a cada 2 h + manual; **minutos ilimitados por ser público — resolve o bloqueio de quota que parava os binários desde 13-10**). Os workflows do repo privado (android-build/windows-build) agora também publicam no hub (cross-repo com PAT, secção do CHANGELOG no corpo). `/api/app-download` e `/api/app-release-upload` apontam para o hub: o streaming pelo servidor mantém-se E o download directo pelo GitHub também funciona (repo público). Para o APK release ASSINADO no hub, colam-se os segredos `ANDROID_KEYSTORE`/`ANDROID_KEYSTORE_PASSWORD` no hub (o GitHub nunca expõe valores); sem eles, o hub publica o APK beta e os workflows do repo privado continuam a produzir o release assinado quando a quota repuser.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta; hub validado com a publicação dos binários 2.119.0 (fecha o gap 2.117→2.119 das apps) e depois 2.120.0.

## [v2.119.0] — 2026-10-18

### Changed

- **android: Ícones oficiais na página de download** — : os desenhos caseiros deram lugar aos traçados oficiais — a **cabeça do robô Android** actual, o **logotipo de 4 painéis da Microsoft** e o **Tux verdadeiro** — cada cartão com a cor de marca (verde `#3DDC84`, azul `#0078D4`, Tux escuro), mantendo o tema laranja da página.

### Removed

- **certificados: Revogar matrícula com limpeza TOTAL do progresso** — : nova acção **Revogar matrícula** na tabela de alunos (Admin → **Alunos** — atalho novo no menu do admin; formadores mantêm a tabela dos próprios cursos). O servidor (`/api/data`, op `revoke_enrollment`) apaga a matrícula **E** todo o progresso do aluno naquele curso: aulas concluídas + tempo de estudo (`lesson_progress`), **dúvidas** (`lesson_qa`), **anotações** (`lesson_notes`), avaliações rápidas das aulas (`lesson_ratings`), tentativas de testes (`quiz_attempts`), submissões de trabalhos (`assignment_submissions`) e o **certificado** emitido. Confirmação explícita em modal (vermelho, com a lista do que será apagado), toast com o total de registos removidos e registo no log de actividade. Permissão validada no servidor: admin OU dono do curso.

### Fixed

- **crachás: Responsividade GLOBAL** — : camada de defesa aplicada a toda a plataforma — nada estica a página para os lados (`overflow-x: clip` no html/body; a decoração com blur de largura fixa incluída), palavras compridas (emails, URLs) quebram em vez de abrirem scroll, gráficos Recharts e embeds ficam presos ao ecrã, **badges** nunca transbordam a linha/cartão, **botões** com texto comprido quebram em vez de estourar, **selectors** cortam o valor comprido (o popup continua completo), e em ecrãs pequenos (≤480px) **dialogs e janelas de anúncios** compactam (padding/raio) com rodapés de botões em duas linhas. Os cabeçalhos de página «título + acções» passam a quebrar para a linha seguinte em vez de colidir.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 7 chaves novas `rv.*` × 8).
- **pagamentos:** Nota de infra: os binários (APK/EXE) continuam em 2.116.1 enquanto a quota mensal de minutos do GitHub Actions não repuser (repo privado, plano free — workflows falham com 0 steps). O deploy web segue normal pela integração Git da Vercel.

## [v2.118.0] — 2026-10-17

### Added

- **testes: Avaliações privadas por formador** — : o criador de testes ganhou **selector de curso** — o formador escolhe entre os SEUS cursos (antes ia sempre para o 1.º curso, sem avisar; o admin ia para o 1.º curso da PLATAFORMA, que podia ser de outro formador — era aí que «o meu teste aparecia ao outro»). O admin atribui a avaliação a qualquer curso/instrutor. Sem curso escolhido, o teste não grava.
- **comunidade: Banco de perguntas PARTILHADO** — : as perguntas guardadas no banco passam a ser visíveis e reutilizáveis por TODOS os formadores (antes cada um só via as suas); apagar/editar continua exclusivo do autor (botão de apagar só aparece nas próprias perguntas; servidor mantém a regra). Aviso novo no diálogo do banco explica a partilha.

### Changed

- **testes: Privacidade também no SERVIDOR** — (`/api/data`): o select de `quizzes`/`quiz_questions` para formadores (não-admin) fica restrito aos cursos que ele **possui ou nos quais está inscrito** (o player continua a funcionar para formador-estudante); admin e estudantes não mudam. Além disso, criar/mover teste ou aula para um curso alheio via API é recusado (o destino do `payload.course_id` tem de ser do próprio formador).

### Fixed

- **testes:** Correcção associada: ao mover um teste de curso, o update usa o curso ORIGINAL da linha (antes o filtro `course_id=novo` não encontrava a linha e a mudança silenciava-se); trocar de curso no criador limpa a aula ligada (aulas pertencem ao curso anterior).

### Quality

- **cursos:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.782 usadas × 8 idiomas — 5 chaves novas `qz.course*`/`qb.sharedHint`/`qb.notYours` × 8).
- **pagamentos:** Nota de infra: os binários (APK/EXE) continuam em 2.116.1 — o GitHub Actions da conta está parado por **limite mensal de minutos** (repo privado, plano free): os workflows são acionados mas falham com 0 steps. Quando a quota repuser (ou com billing activo/repo público), o próximo push publica as apps.

## [v2.117.0] — 2026-10-17

### Added

- **crachás: Tipos de teste — avaliações completas (roadmap)** — : novo campo `quizzes.kind` — **exercício da aula** (fica como quiz DA aula escolhida, tipo passa a «quiz»), **teste periódico** (desbloqueia após concluírem certa aula — `after_lesson_id` — ou logo no início) e **teste final** (só abre com o curso 100% concluído). O player do estudante ganha a secção **«Avaliações do curso»** na lista de aulas, com estado (melhor nota, bloqueado com motivo, concluído) — nenhum teste fica mais invisível: exercícios sem aula também aparecem lá. O criador de testes nas Avaliações (e no backup/import do curso) recebe o tipo + a aula; a lista mostra badges de tipo e aviso quando o exercício está fora das aulas.
- **cursos: Duração dos trabalhos** — : novo campo `assignments.opens_at` («Abre em» no diálogo da aula, com fallback pré-preenchido; export/import do curso leva a janela). Janela completa no painel do estudante: **ainda não aberto** (banner + sem formulário), **aberto** e **encerrado** (banner + sem entrega) — bloqueado no cliente E validado no servidor em `/api/data` (insert e reentrega de `assignment_submissions`); a página Trabalhos e as Avaliações do formador mostram o estado da janela.
- **android: Verificação de actualizações AUTOMÁTICA nas apps** — : novo vigia global (`app-update-watcher`) — verifica 8 s após abrir e depois **a cada 30 minutos**; 1.ª detecção → **diálogo** com «Baixar agora» / «Abrir na web» / «Mais tarde»; detecções seguintes → **toast temporário**. A versão da shell vem do próprio binário (Electron injecta `window.__CARSAI_SHELL__`; Android usa `@capacitor/app`), compara com `/api/app-version`.
- **android: Download da nova versão DENTRO do app** — : o download passa por âncora para `/api/app-download?kind=…` — **Electron**: novo handler `will-download` guarda o instalador em Downloads e abre a pasta no fim (sem sair da app); **Android**: o DownloadListener nativo entrega ao DownloadManager com notificação do sistema; **fallback explícito** «Abrir na web» (também nas Configurações → Actualização) para quando a plataforma não permite.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros; build OK; test-cert-pdf TODOS os checks; auditoria i18n 0 em falta (2.779 usadas × 8 idiomas — 24 chaves novas `qz.*`/`asg.opens*`/`upd.*` × 8).
- **testes:** Schema idempotente: `quizzes.kind` + `after_lesson_id` (constraint com os 3 tipos) + `assignments.opens_at` (Reparar schema aplica sozinho).

## [v2.116.3] — 2026-10-13

### Added

- **certificados: Motivo do certificado ESCOLHIDO pelo admin/formador (roadmap — override por curso)** — : novo campo `courses.certificate_motif` — Select «Motivo do certificado» no editor do formador e no diálogo de cursos do admin, com «Automático (categoria e título)» + os 18 motivos COM o mesmo ícone lucide do PDF (MOTIF_ICON exportado). A escolha fixa vale para o PDF e para o cartão HTML (paridade total): `certMotifFor(category, kind, course, override)` aceita o override; `verify_certificate` devolve `certificate_motif`; a API de dados aceita o campo novo.
- **certificados:** Schema idempotente: `alter table courses add column if not exists certificate_motif text not null default ''` + constraint com os 18 ids válidos (Reparar schema aplica sozinho).

### Fixed

- **testes: Página de manutenção mostrava «Materiais»** — : as chaves i18n da manutenção viviam sob o prefixo `mt.*` — o MESMO do módulo MATERIAIS — e `mt.title` = «Materiais» ganhava como título. Correcção: namespace PRÓPRIO `maint.*` (título novo «Em manutenção», 8 idiomas) em `maintenance.tsx` e nos avisos de login bloqueado; chaves antigas removidas dos dicionários (varredura completa 8/8).

### Quality

- **cursos:** tsc 0 erros; eslint 0 erros (1 warning pré-existente); build OK; test-cert-pdf TODOS os checks (100/100); sanity do override: manual ganha, ''/inválido = automático, trilha mantém rota; auditoria i18n 0 em falta (2.745 usadas × 8 idiomas).

## [v2.116.2] — 2026-10-13

### Changed

- **pagamentos:** O site cura-se sozinho nas visitas seguintes ao deploy (a 1.ª instância que receber um GET /api/settings apaga tudo em segundo plano). Atalho manual equivalente no SQL Editor do Supabase, se quiser ver o espaço libertado já: `DELETE FROM site_settings WHERE key LIKE 'app_%_part_%'; VACUUM (FULL, ANALYZE) site_settings;`

### Fixed

- **comunidade: A purga v2.116.1 não apagou nada — porquê e o fix definitivo** — : o DELETE único de ~480 MB morria em silêncio (o pooler partilhado do Supabase cancela statements longos, statement_timeout ~8 s; e a função tinha maxDuration 10 s). Nova **purga em LOTES de 20 chaves** (`src/lib/settings-purge.ts`): lista as chaves (só a coluna key — os valores TOAST nunca são lidos) e apaga em statements pequenos que cabem no timeout, com SERVICE_ROLE.
- **pagamentos: Purga em SEGUNDO PLANO** — (`after()` do next/server): a resposta do GET `/api/settings` nunca fica refém da purga; `maxDuration = 60` nas rotas de settings e de publicação.
- **api/backend: Estado observável** — : o GET `/api/settings` devolve o header `X-Settings-Purge` (state/found/deleted/errors — só contagens, nunca valores) e cada publicação dos workflows continua a devolver `legacy_parts_removed` com números REAIS.
- **actualizações:** A auto-limpeza da `/api/app-release-upload` usa a mesma purga em lotes (por tipo).

### Quality

- **i18n:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta. Sem schema novo.

## [v2.116.1] — 2026-10-13

### Changed

- **pagamentos:** Depois do deploy, as configurações em falta têm de ser **repostas em Admin → Definições** (números, métodos de pagamento, preço do VIP, redes sociais, Firebase/Discord) — ou restauradas de um **backup do Supabase**, se existir (Database → Backups). A purga liberta o espaço na hora (para o dashboard reflectir de imediato: `VACUUM (FULL, ANALYZE) site_settings;` no SQL Editor).

### Fixed

- **geral: site_settings «vazio» no site — CAUSA RAIZ encontrada e curada** — :
  - **A purga da v2.115 NUNCA chegou à BD**: o workflow db-migrate falhou sempre (sem `SUPABASE_SERVICE_ROLE_KEY`/`VERCEL_TOKEN` nos segredos do repo) e a auto-limpeza da `/api/app-release-upload` usava o cliente ANON — o RLS do Supabase bloqueia DELETE anónimo; `legacy_parts_removed: 0` em TODAS as publicações (confirmado nos logs do android-build de hoje). A tabela continuava com ~480 MB de partes base64.
  - **Efeito em cadeia**: com a tabela gigante, o `select('*')` do GET `/api/settings` falhava/estourava o tempo limite em silêncio → o site recebia SÓ os defaults («vazio» em números, métodos de pagamento, VIP, redes sociais…). Pior: um Guardar no Admin → Definições com o form vazio **sobrescreveu as configurações reais com defaults** (inventário confirmado por leituras filtradas: as 65 linhas EXISTEM, mas com valores por omissão — contact_phone/whatsapp vazio, payment_methods [], prem_enabled false, installed false, redes sociais vazias).
- **geral: PURGA REAL (v2.116.1)** — :
  - GET `/api/settings` ganhou **cura própria**: a 1.ª leitura de cada instância conta as partes `app_%_part_%` (count head — não lê os valores TOAST, rápido mesmo com 480 MB) e, se houver, APAGA com o cliente **SERVICE_ROLE** (contorna RLS). O site cura-se sozinho na primeira visita após o deploy — sem acção manual.
  - `/api/app-release-upload` publica agora com **SERVICE_ROLE** (upserts + limpeza) — `legacy_parts_removed` passa a reportar números REAIS em cada publicação dos workflows.
  - GET `/api/settings` deixou de engolir erros: falhas do select vão para os logs da Vercel (`console.error`).
- **desktop: Protecção da bandeira `installed`** — : o PUT `/api/settings` ignora-a — a bandeira do instalador nunca mais é rebentada por um Guardar do form do admin.
- **api/backend: db-migrate em modo DIAGNÓSTICO** — : sem service_role no repo, o workflow corre só-leitura com a ANON key (lista chaves + tamanhos em bytes, verifica as 6 metas e as configurações do site — valores nunca aparecem nos logs).

### Quality

- **i18n:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (mensagens de servidor, sem chaves novas). Sem schema novo. Purga verificada no ar após o deploy (logs `[settings] purga legado` + `legacy_parts_removed` > 0).

## [v2.116.0] — 2026-10-13

### Added

- **certificados: VARIAÇÕES DE MOTIVO POR SUB-CATEGORIA NO CERTIFICADO** — (roadmap — «Próximo») — além dos motivos largos por categoria (v2.104), o TÍTULO do curso agora afina o ícone do fundo para 11 desenhos vectoriais NOVOS (mesmo traço claro BG_ICON, nunca atrapalha a leitura):
  - Excel/planilha/base de dados → **planilha** (grelha 3×3) · Word/processador/texto → **documento** (página + dobra) · PowerPoint/apresentação → **apresentação** (quadro + suporte) · Fotografia/câmera → **câmera** (corpo + objectiva + flash) · Vídeo/cinema → **play** (ecrã + triângulo) · Áudio/podcast/rádio → **microfone** (cabeça + garra + base) · Sites/HTML/CSS/SEO → **globo** (meridiano + equador) · Mobile/aplicativos/Android/iOS → **telemóvel** · IA/ChatGPT/robôs/automação → **robô** · Redes/servidor/nuvem/segurança → **nós ligados** · Finanças/contabilidade/impostos → **nota** (nota + moeda central).
  - Ordem de resolução: sub-categoria (categoria + título do curso) PRIMEIRO; sem sinal, mantém os motivos largos da v2.104 (código/megafone/maleta/paleta/monitor/louros; trilha continua sempre ROTA). Falsos positivos tratados: «negócios» não casa «ios», «Programação Web» mantém o código (o «web» solto saiu do globo), «contexto» não casa «texto».
  - **Paridade total PDF ↔ fallback HTML**: `certMotifFor(category, kind, course?)` com 3.º parâmetro; `CertCategoryBackground` aceita `course` e os 11 ícones têm equivalente lucide (Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote) — cartão de impressão do estudante e da trilha passam o título.
- **testes: TESTES** — : test-cert-pdf.mjs +11 asserts de mapeamento (sub-categorias e casos-largo) + um 2.º PDF de regressão (Informática + «Excel do Zero ao Avançado» → grelha da planilha nos medalhões).

### Quality

- **pagamentos:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; test-cert-pdf 100/100 verdes · 0 falhas; test-invoice-pdf verde; auditoria i18n 2.724 usadas / 0 em falta (motivo é visual — sem chaves novas). Sem schema novo.

## [v2.115.1] — 2026-10-13

### Changed

- **android: Sem repo extra nem token no cliente** — os 6 tipos (APK release + beta, Setup.exe + Portable, AppImage + .deb) continuam a descarregar dos GitHub Release Assets do repo principal; repo privado servido em streaming pelo servidor com o token guardado na própria plataforma (`github_asset_token`, lista SENSITIVE; env `GITHUB_TOKEN` como alternativa).

### Removed

- **api/backend: Caminho legado base64 REMOVIDO DO CÓDIGO** — a v2.115 já tinha purgado as ~480 MB de partes `app_*_part_*` de `site_settings` (confirmado no ar: `/api/settings` devolve 1.444 bytes / 65 chaves / zero partes; maior valor restante: 34 caracteres); agora o código do caminho antigo também saiu:
  - `/download-app` — removidos `fetchPart`, `b64ToBytes`, o estado de progresso por partes e o ramo que montava o ficheiro no browser; o clique abre `/api/app-download` (descarga nativa em streaming). A BD passa a ser consultada SÓ para a meta (versão/tamanho nos cartões, ~2 KB/tipo).
  - `/api/app-download` — sem meta completa (tipo nunca publicado no fluxo novo) devolve **404 claro** («nenhuma versão publicada para este tipo») em vez do 302 para a página legada.
  - Mantêm-se as defesas: auto-limpeza das partes na `/api/app-release-upload` a cada publicação e guarda 600 KB em todas as escritas de `site_settings` (413).

### Quality

- **android:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; i18n 2.724 usadas / 0 em falta (sem chaves novas — página de descarga usa strings inline ×8); streaming do APK verificado (200, content-disposition correcto). Sem schema novo.

## [v2.115.0] — 2026-10-11

### Added

- **pagamentos: CONFIGURAÇÃO LOCAL DA APP** — `public/app-config.json` GERADO no build (scripts/gen-app-config.mjs, hook prebuild + build de export da app) cozinha as env NEXT_PUBLIC_* num JSON estático que viaja DENTRO do pacote: na app (Capacitor) é servido do DISCO e a app arranca com Firebase/Supabase configurados SEM rede e SEM tocar na BD. Resolução em runtime: BD (fb_*) → ficheiro local → env (src/lib/app-config.ts + setFirebaseLocalConfig no store). ⚠️ Só valores PÚBLICOS por design (ids Firebase, Supabase URL + anon, VAPID pública) — segredos (service_role, SMTP, pagamentos, FCM server) continuam SÓ no servidor; encriptar chaves no cliente não as esconde (viajam dentro do APK).
- **android: CONFIG LOCAL NO BUILD ANDROID** — o export da UI recebe NEXT_PUBLIC_SUPABASE_URL/ANON + NEXT_PUBLIC_FIREBASE_* dos segredos do repo (SUPABASE_URL, SUPABASE_ANON_KEY, FIREBASE_API_KEY, FIREBASE_PROJECT_ID, etc.), para o app-config.json do APK sair completo.

### Changed

- **android: SITE_SETTINGS ESTAVA EM 93% DA QUOTA (500 MB)** — a causa: os binários da app (APK release + beta, Setup.exe, Portable, AppImage, .deb ≈ 360 MB) viviam em PARTES BASE64 dentro de site_settings (×1,33 de overhead ≈ 480 MB). Solução completa:
  - **Ficheiros → GitHub Release Assets** (grátis, fora da BD): os workflows android-build e desktop-build (windows/linux) já anexam os artefactos à release v X.Y.Z e agora mandam para a plataforma SÓ A META {version, filename, size, tag, asset} — a BD passa de ~480 MB para ~2 KB por tipo.
  - **/api/app-download?kind=… REESCRITA** — proxy em STREAMING do release asset (Accept: application/octet-stream + token GITHUB_TOKEN do servidor; o corpo nunca é carregado em memória): o visitante descarrega directo, sem ver o GitHub (repo privado). Resolve o asset por asset_id guardado na meta (com fallback por nome na tag). Metas antigas (partes) continuam a funcionar por fallback para /download-app.
  - **/api/app-release-upload REESCRITA** — aceita só a meta; modo binário (data/parts) devolve 410 para NENHUM workflow antigo voltar a encher a BD; cada publicação APAGA as partes legado do próprio tipo (auto-limpeza).
  - **/download-app** — o clique abre /api/app-download (descarga nativa do browser, streaming, sem montar nada em JS); fallback base64 mantido para metas antigas; APK debug passa a «-beta.apk» TAMBÉM na GitHub Release (renome antes do attach).
  - **GUARDA 600 KB** em todas as escritas de site_settings (PUT /api/settings, /api/admin-db update/insert, /api/data) — valores maiores devolvem 413 «use GitHub Releases/Storage» — a escombreira nunca mais volta.
  - **Workflow db-migrate (manual)** — varredura final: conta e APAGA todas as linhas app_*_part_* com service_role, lista as chaves restantes (só nomes, valores nunca nos logs) e verifica as 6 metas; idempotente.
- **testes: Nota** — o Postgres reutiliza o espaço libertado automaticamente (a BD deixa de crescer); para o dashboard mostrar o tamanho reduzido de imediato, rode no SQL Editor: `VACUUM (FULL, ANALYZE) site_settings;`

### Quality

- **certificados:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (sem chaves novas — página de descarga usa strings inline ×8); certificado + factura PDF verdes; YAML dos 3 workflows validado + heredocs python compilados e executados com servidor stub (payload meta-only confirmado). Sem schema novo.

## [v2.114.0] — 2026-10-11

### Added

- **anúncios e parcerias: CTA «BAIXAR APLICATIVO» SÓ NO SITE** — novo botão no herói (testid hero-appdl) + secção nova na página inicial com 3 cartões (Android / Windows / Linux) que descrevem os 6 tipos reais de descarga e levam a /download-app; escondido DENTRO das apps (detecção nova isWebsite() em app-shell: bundle da app NEXT_PUBLIC_APP_BUNDLE=1, Capacitor.isNativePlatform() e user-agent Electron) — quem já tem a app não vê publicidade à descarga; render só após o mount (zero desvio de hidratação).
- **android: PUSH NATIVO (FCM) NA APP ANDROID** — o canal nativo verdadeiro chegou: plugin @capacitor/push-notifications no build Android, pedido de permissão + registo na arranque da app, token FCM gravado em push_tokens (provider 'fcm', action register_push existente) com retry 5× enquanto a sessão carrega, e toque na notificação abre o link interno com a validação parseDeepLink (mesma protecção anti-URL-externa dos deep links). O servidor JÁ enviava por FCM HTTP v1/legacy — agora as apps nativas finalmente recebem MESMO COM A APP FECHADA (o Google Play services acorda o listener; não é preciso ler a base de dados nem manter a app aberta). google-services.json entra via segredo novo GOOGLE_SERVICES_JSON (passo novo no android-build; sem o segredo o build compila igual e nada muda — o patch v2.87 só liga o plugin gradle quando o ficheiro existe).
- **pagamentos: HIGIENE ESLINT** — 3 erros da regra react-hooks v7 em código OAuth/pagamento corrigidos (setState diferido no effect do AuthPage; window.location.href → window.location.assign no redirect OAuth e no checkout premium); ficheiros tocados: 0 erros / 1 aviso pré-existente (redirect externo Supabase).
- **android: LIMPEZA** — ficheiros não rastreados alheios ao repo removidos (duplicado antigo da rota / que conflitava com [[...slug]], experimentos stt/tts/carsai-brain nunca commitados, config.xml/www Cordova, build-and-release.yml nunca activo) — build local volta a ficar determinístico.

### Quality

- **android:** tsc 0 erros; eslint (ficheiros tocados) 0 erros / 1 aviso pré-existente; build OK; auditoria i18n 2.724 usadas / 0 em falta (7 chaves novas ×8: h.appBtn + appdl.*). Sem schema novo. Android + desktop builds disparam em TODO push; o passo google-services.json só actua com o segredo definido.

## [v2.113.0] — 2026-10-11

### Added

- **anúncios e parcerias: ANÚNCIOS 100% RESPONSIVOS** — imagens/GIF escalam para a largura do slot com altura proporcional, teto de 420 px e object-contain (nada distorcido nem cortado); vídeos com altura proporcional e teto de 70vh; anúncios JS e HTML vivem em hosts responsivos novos (.carsai-ad-host / .carsai-ad-html) que prendem iframes (16:9), imagens, tabelas e qualquer largura fixa inline; texto rico herda as contenções .rich-html (tabelas com scroll); intersticial com corpo rolável (max-h 68vh) em ecrãs baixos.
- **android: DESCARGAS: TODOS OS TIPOS** — /download-app mostra agora 6 ficheiros em 3 cartões: Android (APK Release assinado + APK Beta = o ex-debug, renomeado CarsaiAcademy-vVER-beta.apk), Windows (Instalador .exe + Portátil .exe) e Linux (AppImage + pacote .deb); NENHUMA descarga automática — o cartão do sistema do visitante só ganha o selo «recomendado» e a descarga começa SEMPRE por clique; /api/app-version anuncia os 6 tipos (android_beta, windows_portable, linux_deb novos) e os 3 workflows publicam os pares completos (android+android_beta, windows+win_portable, linux+lin_deb) com fallback seguro por ficheiro.

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (página de descarga usa i18n inline próprio ×8); testes cert + invoice verdes; YAML dos 3 workflows validado + loops de publicação simulados (2 ficheiros por plataforma). Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.112.0] — 2026-10-10

### Added

- **i18n: HERÓI: FRASES COMPLETAS A RODAR** — a máquina de escrever agora apaga e reescreve a FRASE INTEIRA: nova chave `h.phrases` ×8 idiomas com frases autónomas (pt «Estuda online ao teu ritmo», «Aprende de qualquer lugar», «Ensino de qualidade para todos»…), a 1.ª é o título; a dança de fontes a ⅓ s mantém-se durante a pausa.
- **cursos: HERÓI EM ECRÃ INTEIRO + LOGÓTIPO GRANDE** — o herói cobre agora 100 svh/vh em TODOS os dispositivos com conteúdo centrado na vertical; no desktop (lg+) o espaço vazio à direita passa a ter o LOGÓTIPO da marca GRANDE (w-52/w-60) com brilho e flutuação suave (carsai-float); limpeza: bloco de bolhas duplicado removido.
- **cursos: AULAS TEXTO/HTML 100% RESPONSIVAS** — novo endurecimento CSS do .rich-html: larguras fixas INLINE de conteúdo colado vencidas por max-width, embeds de vídeo com aspect-ratio 16:9 (width 100%, altura proporcional em qualquer ecrã), código `pre` passa a QUEBRAR linhas (nada de scroll horizontal), listas com recuo adaptável, margem p-4 no telemóvel.

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros (fix: PasswordTool deixou de aceder a ref em render — lazy init do useState); build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — h.hlWords substituída por h.phrases, contagem líquida igual); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.111.0] — 2026-10-09

### Added

- **i18n: MODO MANUTENÇÃO COMPLETO** — novo interruptor nas Configurações do admin: página de manutenção em ecrã inteiro para TODOS os visitantes (bolhas a subir + chave inglesa a mexer + CONTAGEM DECRESSENTE em tempo real até à hora de fim), duração configurável (botões rápidos 30 min/1 h/2 h/4 h/8 h/24 h + data/hora personalizada), mensagem personalizada opcional, **login bloqueado para não-admin** durante a manutenção (login e 2.ª etapa 2FA); o admin navega normalmente e vê uma barra discreta com «Terminar agora»; ao expirar, o site volta sozinho (sem redeploy). Chaves i18n mt.* ×8.
- **i18n: +3 FERRAMENTAS** — Gerador de palavras-passe (tamanho 6-40, maiúsculas/números/símbolos, medidor de força, copiar), Contador de texto (palavras, caracteres, frases, parágrafos, tempo de leitura em tempo real) e Conversor de unidades (comprimento/peso/volume/temperatura, conversão instantânea ×8 idiomas). 10 ferramentas no catálogo.
- **pagamentos: CHARTS COM SELECTOR DE TIPO** — nas Analíticas do admin: Actividade (área/linha/barras), Receita (barras/linha/área/pizza) e Utilizadores por perfil (pizza/barras) com selector visual de ícones; mesma paleta, ChartGuard mantido.
- **navegação: ANIMAÇÕES + ÍCONES + FLOATING + ONDA** — bolhas a subir no fundo do herói (carsai-rise) e na página de manutenção; ONDA no topo do rodapé (recorte do fundo + camada laranja a ondular devagar); RESPIRAR (carsai-breathe) nos ícones de secção/títulos de ferramenta; MEXER (carsai-wiggle) nos ícones das ferramentas ao passar e na chave inglesa; botão flutuante «voltar ao topo» nas páginas públicas. Tudo só transform/opacity (GPU), SEM cortes reduced-motion.
- **navegação: ÍCONE EM CIMA DO TÍTULO** — SectionTitle (todas as páginas públicas), cabeçalho das ferramentas e estados vazios agora empilham ícone sobre o título, centrado.
- **crachás: RESPONSIVIDADE DOS CARTÕES** — CourseCard com categorias/badges truncados e meta em linha flex-wrap; selectores e inputs dos cartões a w-full com min-w-0 (nada de overflow em ecrãs pequenos).

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — 51 chaves novas: mt.*, set.maint*, an.chart_*, tl.pw*/tl.word*/tl.units*); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.110.1] — 2026-10-09

### Fixed

- **pagamentos: HEADER PÚBLICO MAIS LIMPO NO DESKTOP** — a barra de navegação desktop passou de 14 botões para **5 essenciais** (Início, Cursos, Trilhas, Premium, Ranking) + um menu **«Mais»** que agrupa as outras 9 páginas (Fórum, Verificar, Ferramentas, Testemunhos, Parceiros, Doar, FAQ, Sobre, Contacto) com ícones; a página activa dentro do menu deixa o «Mais» destacado. NADA foi retirado: todas as opções continuam na sidebar offcanvas pública (e o menu móvel não muda — já era só hambúrguer). Nova chave i18n `n.more` ×8 idiomas (pt/en/es/fr/de/sw/ar/zh).

### Quality

- **android:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.687 usadas, 0 em falta (varredura completa ×8). Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.110.0] — 2026-10-08

### Fixed

- **android: PÁGINA DE DESCARGA COM BOTÕES CATEGORIZADOS (Android, Windows e Linux)** — a página `/download-app` foi redesenhada com 3 cartões (Android 🤖 APK, Windows 🪟 Setup.exe, Linux 🐧 AppImage), cada um com versão, tamanho, botão próprio e progresso por partes; a descarga automática ao abrir segue o sistema do visitante (Android recebe o APK release — fluxo do verificador de actualizações mantido). Ícones SVG próprios (emoji de plataformas não renderiza em Android/Windows); textos ×8 idiomas inline (pt/en/es/fr/de/sw/ar/zh, RTL em árabe).
- **cursos: ANDROID: BUILD RELEASE ASSINADO REPARADO** — o workflow nunca passava `CARSAI_SIGNING=1` ao patch, a signingConfig não era injetada, o `assembleRelease` produzia `app-release-unsigned.apk` e o `cp` de `app-release.apk` falhava («No such file or directory»), saltando Attach + Publish do APK. Agora: `CARSAI_SIGNING=1` quando os segredos do keystore existem + passo robusto que mostra o conteúdo do diretório e falha com mensagem clara se o APK assinado não for produzido (nunca publicar unsigned). O passo de publicação dá preferência ao `-release.apk` (só cai para debug se não houver release).
- **android: WINDOWS E LINUX PUBLICADOS NA PLATAFORMA** — o workflow `desktop-build` passou a correr em TODO push para main (além de tags), anexa os instaladores à release E publica na própria plataforma: Windows publica o `Setup.exe` (partes base64 em `app_desktop_win_meta`/`app_desktop_win_part_N`), Linux publica o `AppImage` (`app_desktop_lin_meta`/`app_desktop_lin_part_N`) — o repo é privado, o asset da release não abre sem login. `/api/app-release-upload` generalizada com `kind` (android/windows/linux, cap 90 partes, limpeza de órfãos alargada); `/api/app-version` devolve também `windows` e `linux`.
- **android: ANIMAÇÕES SEMPRE VISÍVEIS + NOVAS ENTRADAS/SAÍDAS** — causa raiz: o Android reporta `prefers-reduced-motion: reduce` e TODAS as animações estavam desligadas nesse caso. Removidos os guards de reduced-motion das animações da marca (entrada de página, reveal ao rolar, flutuação, parallax, marquee, cosmetics) — correm SEMPRE, só transform+opacity na GPU. NOVAS animações: SURGIR escalonado (carsai-pop) nos ícones e estrelinhas do herói; PULO periódico (carsai-float-hop) em 3 ícones; GIRO lento (carsai-spin) nos círculos concêntricos e numa estrelinha; MÁQUINA DE ESCREVER no texto destacado do herói (escreve/apaga ciclicamente a frase do título + palavras novas ×8 idiomas — nova chave `h.hlWords`) com cursor a piscar; a dança de FONTE a cada ⅓ s (v2.109) mantém-se durante a pausa da frase.
- **testes: CI: cota de artefactos nunca mais falha o run** — upload-artifact com `continue-on-error` (artefactos são descartáveis; as releases guardam os ficheiros) + limpeza 24 h → 6 h e retenção 7 → 3 dias; `res/cap` + `res/android` (fontes dos ícones/splash da marca usados a cada build) restaurados na v2.109 e o patch do Android fica à prova de fontes em falta (mantém o ícone stock + aviso, em vez de quebrar o AAPT).

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.686 usadas, 0 em falta (varredura completa ×8). Android + desktop builds disparam em TODO push. Sem schema novo.

## [v2.109.0] — 2026-10-08

### Fixed

- **android: DOWNLOAD DO APK REPARADO** — causa raiz: o workflow dividia a string base64 em partes de tamanho arbitrário e a ÚLTIMA parte chegava SEM padding «=» (o `atob` rejeita). Corrigido em 3 níveis: (1) `/download-app` normaliza o base64 (espaços fora, variante URL-safe, padding reposto) — decodifica TAMBÉM as partes já publicadas, sem precisar de nova publicação; (2) o workflow arredonda o tamanho de cada parte a MÚLTIPLO de 4; (3) `/api/app-release-upload` canonicaliza (re-emite com padding) antes de gravar.
- **navegação: ANIMAÇÕES 2× MAIS LENTAS** — transição de páginas 0,2 s → 0,4 s; reveal ao rolar 0,36 s → 0,72 s; ícones flutuantes 4,5 s → 9 s (e durações individuais 14-20 s); parallax do herói reduzido a metade (0,08/0,16/0,22/0,10, deriva lateral ±0,05/−0,04).
- **android: IDIOMAS: DROPDOWN + BANDEIRAS** — a grelha de 8 idiomas na sidebar pública passou a um DROPDOWN que mostra o idioma activo com a bandeira; bandeiras SVG PRÓPRIAS (`lang-flag.tsx`) nos 8 idiomas — em vez de emoji de bandeira, que não renderiza em Android/Windows — usadas também no selector de idiomas das áreas (o ícone de globo deu lugar à bandeira do idioma activo) e nas Configurações.
- **pagamentos: TEXTO DESTACADO DO HERÓI TROCA DE FONTE A CADA ⅓ SEGUNDO** — cicla pelas 12 fontes da plataforma (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora, Fira Code, JetBrains Mono, Roboto Mono + SignatureFont das assinaturas) com escrita directa no DOM (zero re-render), intervalo limpo no unmount.
- **testes: IMAGENS NÃO USADAS REMOVIDAS** — varredura do repo: removidos 55 ficheiros — `res/` inteiro (22 imagens da era Cordova: splashes, mipmaps, launchers), `assets/` inteiro (ícones/splash de capacitor-assets nunca usados pelo pipeline + GIFs cosmetics que vivem embutidos na BD), `www/icon.png` (output obsoleto — o export regenera `www/`), `public/logo.svg` + `public/icon-192.svg` + `public/icon-512.svg` (marca antiga substituída), 13 artefactos `.qa-*` dos testes PDF (gitignore alargado para `scripts/.qa-*`). Mantidos TODOS os usados: `public/**` (manifest, metadata, marca), `src/app/icon.png`/`apple-icon.png` (convenção Next), `desktop/icon.*` (electron-builder), `android/app/src/main/res/**` (build do APK).

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); auditoria i18n 2.685 usadas, 0 em falta (varredura completa ×8). Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

## [v2.108.0] — 2026-10-08

### Changed

- **desempenho: VELOCIDADE DOS MOVIMENTOS** — : transição de páginas 0,32 s → 0,2 s; reveal ao rolar 0,55 s → 0,36 s; flutuação dos ícones 7 s → 4,5 s; parallax do herói MAIS RÁPIDO (camadas 0,10/0,22/0,30/0,14 → 0,16/0,32/0,44/0,20; deriva lateral ±0,06/−0,05 → ±0,10/−0,08) — tudo continua só transform/opacity na GPU, reduced-motion desliga.
- **testes: DESCRIÇÃO DA AULA** — : novo campo «Descrição da aula» no diálogo de aula (todos os tipos — vídeo, texto, PDF, quiz, trabalho, ao vivo), resumo curto que o aluno vê no player por baixo do título; chaves `in.lessonDesc`/`in.lessonDescPh` ×8.
- **certificados: MAIS NOTIFICAÇÕES** — : 14 novos eventos no sino — pagamento aprovado → aluno; nova aula publicada → todos os inscritos do curso (fan-out em lotes, throttle 10 min/curso para importações); trabalho avaliado → aluno; inscrição de curso/trilha → recibo ao aluno; certificado pronto → aluno; distintivo desbloqueado; pedido de adesão à instituição → dono; adesão aprovada/recusada → membro; material aprovado → vendedor; compra de material → vendedor e comprador; anúncio aprovado/rejeitado → parceiro; parceria activa → conta associada; candidatura de parceria → admins; doação/patrocínio pendente → admins; saque aprovado/recusado → formador; verificação KYC → utilizador.
- **android: APP COM ON RESUME** — : manifest Android ganha `android:alwaysRetainTaskState="true"` + `launchMode="singleTask"` (patch CI idempotente) e a app restaura a ÚLTIMA ROTA do localStorage quando o processo é recriado (a rota vive no hash `#/rota`, que se perdia) — reabrir continua onde estava.
- **android: SESSÃO PERSISTENTE OFFLINE** — : cache do perfil/settings passou de sessionStorage (TTL 10 min, morria com o processo) para LOCALSTORAGE — perfil 30 dias, arranque LOGADO mesmo sem rede (padrão offline-first); falha de rede NUNCA desloga quem tem cache; logout limpa tudo.
- **anúncios e parcerias: INTERSTICIAL SÓ FECHA NO ✕** — : o fecho pelo fundo/qualquer clique foi REMOVIDO — só o botão ✕ fecha (o diálogo de denúncia nunca mais encerra o anúncio por acidente).
- **cursos: RITMO DAS INTERSTICIAIS** — : novo módulo `ad-pacing.ts` — cada mudança de página conta; intersticial abre quando o contador atinge 10 páginas (visitante) ou 15 (sessão iniciada); VIP continua sem anúncios (nunca busca); banner/nativo não-intrusivos mantêm-se; cap diário por anúncio só quando o admin define `frequency_cap > 0`; trava de concorrência entre colocações na mesma página.
- **pagamentos: LIMITE VIP = BENEFÍCIO** — : o fallback do VIP sem quota activa lê `prem_quota_courses` das configurações (o MESMO campo dos benefícios Premium; omissão = 1) — no servidor (guard de inscrições) e no cliente (cartão «Premium activo»/checkout mostram as inscrições restantes segundo o benefício).

### Quality

- **pagamentos:** tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.685 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

## [v2.107.0] — 2026-10-07

### Added

- **pagamentos: LIMITE VIP APLICADO** — : o VIP da loja/admin/legado SALTAVA toda a verificação e podia inscrever-se ilimitadamente — agora TODOS os VIPs respeitam a quota (grant activo consome quota; sem grant, FALLBACK de 1 inscrição directa no total, contando cursos pagos sem pagamento aprovado); aplicado no SERVIDOR (guard /api/data) e no cliente (cartão «Premium activo» só aparece quando AINDA há inscrições, quota recarregada após cada inscrição, checkout deixa de prometer acesso grátis com limite esgotado); nova chave `st.vipLimitReached` ×8 e `st.premiumIncludedHint` ×8 com {n} restantes.

### Changed

- **pagamentos: RESPONSIVIDADE Meus Pagamentos** — : células da grelha podem encolher (`min-w-0`), SelectTrigger `w-full`, botões de métodos automáticos com `truncate`, linha do cupão `flex-wrap` — nada sai mais do cartão.
- **ui:** As camadas do herói movem-se TAMBÉM PARA OS LADOS: `data-parallax-x` — brilho laranja +0.06, brilho rosa −0.06, desenhos −0.05; mesmo listener único + rAF, só GPU.

### Fixed

- **pagamentos: SEM SCROLL HORIZONTAL** — : `overflow-x: clip` no html+body — corta TODO o scroll horizontal sem criar scroll-container (sticky continua a funcionar); CULPRITO REAL corrigido — SelectTrigger era `w-fit`: títulos de cursos longos esticavam a grelha para FORA do cartão (Meus Pagamentos); grelhas com `[&>*]:min-w-0`, triggers `w-full`, linha do cupão `flex-wrap`; a animação de página deixou o fill-mode `both` (o transform persistente criava containing-block que desfocava elementos FIXED como o offcanvas).
- **cursos: TEXTOS NO IDIOMA ERRADO** — : 5 valores trocados corrigidos — `dis.step7` PT estava EM ESPANHOL, FR estava EM ÁRABE, SW estava EM CHINÊS; `dis.ev.courses` FR (árabe) e SW (chinês); + 2 homóglifos INVISÍVEIS encontrados por varredura de escritas (٪ árabe e а cirílico no SW); nova varredura anti-contaminação entre as 8 secções = 0 restantes.

### Quality

- **pagamentos:** tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); i18n 2.683 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

## [v2.106.0] — 2026-10-07

### Changed

- **anúncios e parcerias: Transições entre páginas** — o router SPA monta cada vista num contentor `key={rota}` com a animação `.carsai-page-in` (fade + subir, 0,32 s, SÓ transform/opacity = GPU): navegar entre páginas tem agora uma entrada suave, em TODO o site (público, áreas student/instructor/admin/organização/parceiro, wizard).
- **desempenho: Parallax suave no herói** — as 4 camadas decorativas (gradiente radial, brilho laranja, brilho rosa, desenhos) deslizam a velocidades diferentes (0,10/0,22/0,30/0,14) enquanto se rola: PROFUNDIDADE sem peso — UM listener passivo com requestAnimationFrame (máx. 1 escrita por frame), ZERO setState/re-render, desligado em `prefers-reduced-motion`.
- **crachás: README.md + README.pt.md REESCRITOS por completo** — reflectem TUDO o que existe hoje (Capacitor `com.carsaimz.lms`, auto-actualizador da app com `/api/app-version` + `/download-app`, 15 workflows, 2.682 chaves i18n × 8, motores de PDF de certificados/facturas, áreas de organização/parceiro, fórum, leitor offline) e RETIRAM o que já não faz parte (Cordova → Capacitor, contagem antiga «1430 keys», enquadramento «v2.25», badges/fluxos desactualados).
- **actualizações: REGRA PERMANENTE** — a partir de agora TODA a release actualiza o README.

### Quality

- **pagamentos:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice intactos (21/21); auditoria i18n 2.682 usadas, 0 em falta. Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

## [v2.105.0] — 2026-10-07

### Added

- **comunidade: Animações de scroll** — novo componente `Reveal` (IO partilhado único): textos aparecem ao entrar e desaparecem ao sair do ecrã, em DIREÇÕES diferentes, com escadinha no herói.

### Changed

- **cursos:** Aplicado no herói, estatísticas, destaques, posts, «Porquê», CTA final, Cursos, Blog e Sobre.
- **desempenho: Desempenho guardado** — só `transform`+`opacity` (GPU), UM observer para todo o site, `prefers-reduced-motion` respeitado.
- **gamificação:** Desenhos espalhados (grelhas de pontos, círculos, rabiscos, estrelinhas, cruzinhas) + ícones de categorias em flutuação lenta, tamanho reduzido (w-4/w-5).
- **ui: Mais ícones, menores e espalhados** — 2 medalhões pequenos (r=13, escala ½) aninhados nos arcos guilhoché laterais, com o motivo dinâmico da categoria.
- **geral:** Fallback HTML em paridade (w-16 + medalhões pequenos + estrelinhas/losangos).

### Removed

- **crachás: Badge do herói removido** — «🇲🇿 Plataforma de formação online de Moçambique» saiu do topo da página inicial; chave morta `h.badge` eliminada dos 8 idiomas.

### Quality

- **comunidade: Rabiscos novos** — 8 estrelinhas/losangos espelhados nos vazios laterais, tons claríssimos; QA visual sem colisões.
- **pagamentos:** test-cert-pdf.mjs +8 checks v2.105 verdes; invoice 21/21; i18n 2.682 usadas, 0 em falta; tsc 0; eslint 0 erros; build OK. Android em TODO push.

## [v2.104.0] — 2026-10-07

Neste nível: mais detalhes no fundo, textos mais formais, impressão restrita e a primeira funcionalidade EXCLUSIVA da app instalada.

### Added

- **certificados: Fundo rico do certificado** — («Pode adicionar mais detalhes no fundo»): grelha de pontos muito clara nas bandas superior/inferior, medalhas guilhoché (arcos concêntricos) nas laterais e DOIS medalhões espelhados com o ícone da categoria do curso — vectorial, em tons claros que nunca atrapalham a leitura.
- **cursos: Ícones dinâmicos por tipo de curso** — : Programação/dev → código `< / >`; Marketing/vendas → megafone; Negócios/finanças → maleta; Design/arte → paleta; Excel/Word/informática → monitor; TRILHAS → rota com bandeira; sem categoria → louros com estrela. O mapeamento (`certMotifFor`) é partilhado entre o PDF e o fallback HTML (lucide) — mesma linguagem nos dois.
- **certificados: Fórmula de encerramento formal** — nos certificados: «E, para constar aos devidos fins, se lavrou o presente certificado.» — ×6 idiomas de documento (EN «In witness whereof…», FR «…pour valoir ce que de droit», ES/DE/SW próprios) + ×8 no fallback HTML.
- **android: Verificação de atualização + download direto na APP** — (só na app instalada): nova secção nas Configurações → «Atualização da aplicação» — consulta a última release do GitHub via `/api/app-version` (nova rota), compara semver com a versão instalada e abre o APK release no browser do sistema (InAppBrowser `_system`) para instalar com um toque. ×8 idiomas.
- **android: Build Android SEMPRE** — («Sempre acione build android»): `android-build.yml` corre em TODOS os push para main, anexa os APK/AAB à GitHub Release (tag criada na hora, marcada «latest») — é dela que a app descarrega a atualização; fix do trigger quebrado `branches: ain]` → `[main]` + concurrency.

### Changed

- **certificados: Textos do certificado mais formais e profissionais** — («Torne textos mais formal e profissional»): «Certifica-se de que» → «Certificamos que» (voz institucional; ES «Certificamos que»); «concluiu com sucesso o curso» → «concluiu com aproveitamento o curso» (expressão clássica dos certificados lusófonos; EN «has successfully completed», ES «ha completado satisfactoriamente», FR «a validé avec succès»); subtítulos em Capitalização formal; QR hint e rodapé em registo documental («A autenticidade deste documento pode ser confirmada através do código QR» / «documento oficial · verificação digital»). doc-labels ×6 + i18n ×8 (fallback HTML igual).
- **certificados: Impressão restrita a quem decide** — («Tire botão de imprimir — opções de impressão ficam pro admin e outros, excepto estudantes»): o botão IMPRIMIR desaparece para estudantes nas páginas do certificado (curso e trilha) e da factura — estudante baixa e guarda; admin e formador mantêm a impressão.

### Quality

- **pagamentos:** `test-cert-pdf.mjs`: +13 verificações (mapeamento de motivos ×8, fórmula de encerramento em y=245.28, grelha de pontos ≥150, guilhoché ≥6, medalhões esq/dir, motivo ROTA na trilha, motivo CÓDIGO com categoria «Programação», conectores formais PT/EN e extinção dos antigos, pypdf «Certificamos que») — todas verdes; invoice 21/21 intacto.
- **i18n:** tsc 0 · eslint 0 erros (1 aviso pré-existente) · build OK · auditoria i18n 2.683 usadas, 0 em falta.

## [v2.103.0] — 2026-10-06

### Added

- **crachás: Varredura COMPLETA das chaves dinâmicas do i18n** — o badge aparecia cru «nf.type.message»; todas as famílias dinâmicas foram auditadas contra os dicionários e as lacunas fechadas ×8 idiomas: `nf.type.message/comment/review/assignment/live` (tipos realmente inseridos pela plataforma), `s.archived`, `lty.multiple_choice/short_answer`; os badges ganharam fallback humanizado — qualquer tipo futuro desconhecido mostra «Mensagem»-estilo em vez da chave crua

### Changed

- **pagamentos: CARIMBOS CIRCULARES nos assets** — por decisão de design («carimbo circular com logo no meio … guardar nos assets, assim como logo, e preparar as rotas/URLs para pegar carimbo»): dois assets novos cozidos a partir das imagens enviadas — `/brand/stamp-lms.png` (aro duplo, «CARSAI ACADEMY» no arco superior, «VERIFICADO» no inferior, o «C» ao centro) e `/brand/stamp-carsaimz.png` («CARSAI MOZAMBIQUE» + estrelas + logo CarsaiMz) — vermelho transparente, carimbados sobre as assinaturas de direcão (75 % de alfa no PDF via /SMask, opacity-75 no HTML); trocar um carimbo = substituir o ficheiro nos assets
- **certificados: Ornamentos ricos nos cantos** — por decisão de design («nos cantos, uns gráficos/desenhos ou setas, símbolos ou listras»): cada canto do certificado tem agora L duplo, três listras diagonais (a corda exterior liga as pontas do L), um losango preenchido e uma SETA (chevron) apontando ao centro — tudo vectorial, laranja subtil, nada colide
- **certificados: SELO movido e minúsculo** — a roseta grande saiu da banda do meio e ficou MINÚSCULA no canto SUPERIOR DIREITO, no PDF (r=16) e no cartão HTML (w-10); a banda data/serial/QR subiu para ocupar o espaço
- **certificados:** `scripts/stamps-v2103.py` coze os carimbos circulares (PIL: texto arco caractere a caractere, aros, envios com 50 % de alfa normalizados → vermelho sólido sobre transparente); `certificate-pdf.ts` carrega os dois carimbos com alfa; testes com as coordenadas novas do selo, 4 chevrons, losangos, as 3 legendas de assinatura (PT + EN + membro) e o emissor da factura — todos verdes; auditoria i18n 2.675 usadas, 0 em falta

### Fixed

- **pagamentos: O emissor da factura é sempre «Carsai Academy»** — o cabeçalho da factura puxava o nome da organização da base de dados (que passou a dizer «Carsai Mozambique»); a factura é um documento da PLATAFORMA — o emissor ficou fixo em «Carsai Academy» no PDF e no cartão HTML (endereço/NIF continuam das definições; provado por uma variante de teste em que a organização diz «Carsai Mozambique» e o papel continua «Carsai Academy»)
- **pagamentos: Terceira assinatura: Carsai Mozambique** — a secção de assinaturas passa a ter TRÊS colunas na ordem fixa: **Formador > Carsai Mozambique > Carsai Academy**; o projecto-mãe assina com o CEO «Carimo S. Mpinda» como «Diretor Geral · Carsai Mozambique»; a coluna da plataforma mantém o director/secretário da equipa (ou o CEO como reserva) como «… · Carsai Academy»
- **certificados: Assinaturas em secção fixa por baixo** — um divisor separa agora a área de assinaturas no fundo do certificado; NADA mais entra nela; o cartão HTML acompanha com secção própria (border-top)

## [v2.102.0] — 2026-10-06

### Changed

- **certificados: O certificado lê-se como UMA frase** — o corpo do certificado é a frase contínua «**Certifica-se de que [Estudante] concluiu com sucesso o curso [Curso]**»; o corpo antigo de duas linhas («pela conclusão de todas as aulas… com conclusão verificada pela plataforma») e o rótulo «Concede-se a» saíram. A frase abre por cima do nome grande do estudante, um conector traduzido liga o nome à caixa destacada do curso («concluiu com sucesso o curso») e o nome do curso completa a leitura — o mesmo fluxo nos 6 idiomas de documento (EN: «This is to certify that … successfully completed the course»; DE mantém a ordem alemã com «dass … hat:»; ES/FR/SW adaptados)
- **certificados:** `doc-labels.ts`: `awardedTo`/`bodyCourse`/`bodyPath` deram lugar a `certifiesThat`/`completedCourse`/`completedPath` (×6); o PDF do certificado perdeu o bloco de quebra do corpo e a caixa do curso desceu 24 pt (topo 266–300)

### Removed

- **cursos:** O cartão HTML de reserva (WebView sem leitor de PDF) acompanha a mesma estrutura de frase (chaves novas `pc.printCertifies`, `pc.printCompletedCourse`, `pc.printCompletedPath` ×8 idiomas, incluindo árabe e chinês; as 3 chaves reformadas foram removidas)
- **i18n:** i18n: 3 chaves novas ×8 idiomas + 3 chaves mortas removidas ×8 (âncoras únicas por idioma, idempotente); auditoria 2.675 chaves usadas, 0 em falta

### Quality

- **testes:** Testes: `test-cert-pdf.mjs` com verificações da frase (PT + EN presentes, redacção antiga extinta, invariantes de posição y=404.28/343.28/295.28, conector da trilha) e extracção pypdf da frase — todos verdes

## [v2.101.0] — 2026-10-06

### Added

- **certificados: Redesign moderno do certificado** — logo CENTRADO por cima do nome da plataforma, moldura fina com cantos em L laranja, o curso dentro de uma caixa destacada com barra lateral, e um SELO vectorial de autenticidade (roseta serrilhada + visto de traço redondo, desenhado à mão — zero imagens) entre o serial e o QR; o cartão HTML de reserva acompanha o novo desenho (selo em SVG)

### Changed

- **certificados: Documentos WYSIWYG** — a página do certificado e a página da factura mostram AGORA o MESMO PDF que o botão de baixar produz (leitor embutido); o que se vê é byte a byte o que se descarrega e imprime — carimbo/posições nunca mais diferem do ficheiro descarregado. Imprimir imprime o PRÓPRIO PDF (posições idênticas); ambientes sem leitor de PDF embutido (WebView do APK) mantêm o cartão HTML como reserva (`navigator.pdfViewerEnabled`)
- **certificados: Discord = canal SÓ público** — NENHUMA mensagem dentro da plataforma volta a chegar ao Discord: mensagens privadas/de grupos, fórum e todos os eventos individuais (pagamentos, inscrições, certificados individuais, quizzes, tickets, levantamentos, novos membros…) saíram do espelho; restam apenas os ANÚNCIOS PÚBLICOS (curso aprovado/publicado, posts do blog, anúncios do staff, resumo semanal)
- **administração:** O painel de Definições → Discord lista só os 4 eventos públicos e explica a política
- **certificados:** `src/lib/doc-labels.ts`: pacotes de rótulos por idioma do documento (certificado + factura); a geometria da factura está INTOCADA (as 14 invariantes de coordenadas continuam a passar, provado com uma variante traduzida nas MESMAS posições)
- **testes:** i18n: 4 chaves novas ×8 idiomas (diálogo do idioma ×3 + nota pública do Discord) + valores actualizados de `dis.ev.courses` e `dis.step7`; auditoria 0 em falta

### Removed

- **certificados: Aprovação de curso é notícia pública** — quando o admin aprova um curso, o aviso «curso X foi adicionado e aprovado com sucesso» vai ao canal da comunidade E ao sino de TODOS os utilizadores (fan-out público, com guarda de transição para as edições não repetirem); a mensagem no Discord do certificado emitido (individual) foi removida — o estudante continua a receber a notificação in-app

### Fixed

- **certificados: Descargas traduzidas** — todas as descargas de certificado/factura PEDEM O IDIOMA primeiro (diálogo partilhado com os 6 idiomas de escrita latina: Português, English, Español, Français, Deutsch, Kiswahili — nomes nativos); os rótulos fixos do PDF ficam traduzidos (título, subtítulo, corpo, «Emitido em», «Serial», dica do QR, legendas, rótulos fiscais da factura); nomes próprios e títulos de cursos mantêm o original; separador decimal segue o idioma (85,5 / 85.5); a pré-visualização acompanha o idioma escolhido
- **testes:** `pdf-core.ts`: novos `sealOps`/`circlePath` — círculos de Bézier em ordem POS-FIXA (a 1.ª tentativa usava estilo SVG com `C`/argumentos à frente e o poppler rejeitou — apanhado no QA visual); títulos com espaçamento de letras via `Tc`

### Quality

- **pagamentos:** Testes: `test-cert-pdf.mjs` 18 verificações (incl. coordenadas logo-acima-do-nome, segmentos do selo, tradução EN) e `test-invoice-pdf.mjs` 21 (incl. variante EN nas mesmas coordenadas) — todos verdes

## [v2.100.0] — 2026-10-06

### Changed

- **certificados: Identidade da marca em TODOS os documentos (certificado, factura, …)** — em vez do link do site, os documentos mostram o NOME + LOGO da plataforma; como o código QR já autentica, as instruções de verificação com URL saíram do papel (fica só «leia o código QR»)
- **certificados: Assinaturas no certificado** — lugar de assinatura do FORMADOR e da DIREÇÃO; os nomes aparecem com aspecto MANUSCRITO (Dancing Script, SIL OFL, subset embutido no PDF); a direção é um membro da equipa com cargo de director/secretário quando existe, senão o CEO «Carimo S. Mpinda» assina como «Diretor Geral»
- **pagamentos: CARIMBO da plataforma** — o logo é carimbado sobre a área das assinaturas, SEMI-TRANSPARENTE (alfa real via /SMask no navegador)
- **certificados: MARCA D'ÁGUA preto e branco** — logo em cinza muito claro ao fundo dos certificados e facturas (pixels cozidos no JPEG — imprime fiel)
- **certificados: Baixar PDF do certificado DIRECTAMENTE** — o botão já não abre a página de impressão: o PDF é gerado no navegador e descarregado na hora, com o SERIAL como nome do ficheiro (`certificado-<serial>.pdf`); A4 paisagem espelha o cartão do ecrã (banda da marca, QR vectorial, dados de verificação, assinaturas)
- **certificados:** Páginas de impressão dos certificados (curso + trilha): topo com logo + nome (sem URL), linha do serial sem link cru, rodapé explica o QR; botões empilhados por decisão de design; «Imprimir» manual mantido como acção secundária
- **certificados:** Núcleo PDF artesanal partilhado por factura + certificado (`src/lib/pdf-core.ts`): assembler binário com xref exacta em bytes, JPEG directo (/DCTDecode) para as imagens da marca, transparência via canvas (/SMask) para o carimbo, QR VECTORIAL (rectângulos), TrueType embutido (/FontFile2) com tabela de larguras WinAnsi; codificação latin-1 auditada (acentos verificados com pypdf)
- **certificados:** i18n: 3 chaves novas ×8 idiomas (dica de verificação por QR, toasts do download do certificado); auditoria 0 em falta

### Quality

- **testes:** Assets novos em `public/brand/` (logo do cabeçalho, logo branco da banda, marca d'água P&B) + subset manuscrito em `public/fonts/signature.ttf`; tsconfig ganha `allowImportingTsExtensions` para os testes node importarem a cadeia TS directamente

## [v2.99.0] — 2026-10-06

### Added

- **certificados: Facturas e pagamentos divididos por TIPO** — na área administrativa há um filtro novo (Todos os tipos / Inscrição / Certificado / Premium) e cada linha/página/factura mostra o selo do tipo; «factura» passa a significar qualquer documento que sai da plataforma
- **certificados: Emissão manual de certificados** — novo separador «Elegíveis» em Gestão › Certificados: estudantes com curso concluído, com o estado da taxa (Pago/Pendente/Não pago), e botão «Emitir» — funciona mesmo sem pagamento, de propósito

### Changed

- **pagamentos: Botões da factura empilhados** — «Baixar PDF» e «Imprimir» ficam um acima do outro (regra de design: botões com texto de mais de uma palavra nunca lado a lado)
- **pagamentos: Tipo visível na factura** — no ecrã (selo junto ao PAGO) e no PDF baixado (linha «Tipo:» nos detalhes)
- **certificados: Aprovar pagamento de certificado emite o certificado IMEDIATAMENTE** — a aprovação manual do admin passou a seguir o fluxo completo do servidor (a antiga fazia um update directo que saltava certificados, cupões, comissões e a factura fiscal)
- **certificados: Certificado anunciado no Discord** — ao emitir (por pagamento aprovado ou manualmente), o webhook recebe o nome do estudante e o curso/trilha; o estudante continua a receber a notificação in-app (com e-mail/push quando activos)
- **certificados:** Rotas novas: POST /api/payments/approve (staff — fluxo completo) e POST /api/certificates/issue (staff — valida conclusão, não exige pagamento); vista certificates_eligible

### Fixed

- **pagamentos: Factura em PDF: data, «DETALHES» e «PAGO» deixaram de sair empilhados** — a coluna direita (número/data/selo) era posicionada a partir da altura do bloco da esquerda e o selo PAGO descia para dentro da banda CLIENTE/DETALHES; agora a coluna direita tem posição fixa e a regra + banda começam sempre abaixo do maior das duas colunas (testado com invariantes de coordenadas + pypdf)
- **android:** Chat: Enter insere nova linha (não envia — o envio é só no botão) e a janela passou a ter altura constrangida com header/footer fixos (no telemóvel o campo de escrita deixava de ser visível); i18n 11 chaves ×8 (auditoria 2.669, 0 em falta)

## [v2.98.0] — 2026-10-06

### Added

- **cursos:** MENU ADMIN: a opção «Equipa» (gestão de team_members) mostrava «Depoimentos» — reutilizava a chave tm.title, que é do módulo de TESTEMUNHOS (as duas entradas mostravam o mesmo rótulo desde que a página de equipa foi criada). O corpo da página já tinha as chaves próprias team.adminTitle; agora o menu tem a chave própria ad.team ×8 idiomas

### Changed

- **pagamentos:** FACTURA: o botão imprimir devolvia papel EM BRANCO (2 páginas vazias) — a regra print global da v2.63 «body * { visibility: hidden }» aplicava-se a TODAS as páginas em impressão, portanto qualquer página sem data-print-target imprimia nada. Agora o esconder-tudo só acontece quando há um alvo escolhido; a factura do estudante ganhou alvo próprio (student_invoice) com texto PRETO no papel (em tema escuro o texto branco ficava invisível sobre o fundo escuro que o navegador não imprime), o selo PAGO mantém branco-sobre-verde via print-color-adjust, e todos os botões de imprimir (factura + mensal/recibo do parceiro) limpam o alvo no afterprint para nunca ficar preso no body
- **anúncios e parcerias:** i18n: 4 chaves novas ×8 idiomas (ad.team, inv.downloadPdf, inv.downloaded, inv.savedDevice) — auditoria limpa: 2 656 chaves, 0 em falta; lição registada: as âncoras por idioma têm de ser ÚNICAS dentro de cada ficheiro de dict (3 idiomas por ficheiro) ou a inserção duplica

### Fixed

- **administração:** PÁGINA DE MODERAÇÃO DE DÚVIDAS PRESA A CARREGAR — bug de duplo-embrulho da v2.91: api.view() já devolve o CORPO da resposta { data: [...], stats: {...} }, mas o cliente lia «r.data.data» (= undefined) → setRows(undefined) → <Loading> eterno. Corrigido em 3 sítios (qa_moderation no admin.tsx; category_champions no public.tsx e no gamification.tsx — esses dois escondiam o pódio dos campeões silenciosamente pelo mesmo bug), todos com defesa Array.isArray das duas formas
- **pagamentos:** FACTURA: botão «Baixar PDF» REAL acrescentado — gera um PDF verdadeiro no próprio navegador com ZERO dependências novas (PDF 1.4 feito à mão: catálogo/página/stream/xref, Helvetica/Helvetica-Bold/Courier, codificação WinAnsi, rótulos fixos em português fiscal, selo PAGO verde); na app nativa grava no dispositivo via cordova-plugin-file (mesmo caminho dos anexos do chat)

## [v2.97.1] — 2026-10-06

### Changed

- **android:** Defesa em profundidade no cap-android-patch.mjs: NUNCA escreve versionCode <= 0 — se o CAP_VERSION_CODE chegar vazio/0, deriva o código da versão X.Y.Z (major*10000+minor*100+patch, a mesma fórmula do workflow), e se nem isso existir mantém o versionCode 1 do template com um aviso honesto (0 partia o configure do Gradle)
- **notificações:** Verificado localmente: 6 cenários de gatilho simulados (dispatch em branch, workflow_run com describe a falhar, 0.0.0 a chegar mesmo assim, push de tag, ref vazia) — todos produzem versão válida + versionCode positivo; o script de patch foi exercitado com 3 cenários (vcode=0 deriva, vazio mantém template, caminho normal)
- **android:** Sem alterações no código da app, sem schema, sem i18n — o site/PWA fica intocado

### Removed

- **android:** COTA de armazenamento de artefactos CORRIGIDA: 9,7 GB de artefactos antigos (retenção de 30 dias, ~120 itens) tinham esgotado a cota do GitHub — o upload do APK falhou com «Artifact storage quota has been hit» mesmo com o Gradle a compilar bem (o erro real visto antes já estava morto). Todos os artefactos antigos foram apagados (os downloads das releases são release ASSETS e nunca contam para a cota), retenção cortada para 7 dias e os dois workflows de build (android + windows/linux) agora limpam artefactos com mais de 24 h antes de compilar; o «Anexar à Release» também passou para ANTES do upload de artefactos, para uma cota cheia nunca mais bloquear a entrega

### Fixed

- **pagamentos:** WORKFLOW DO APK CORRIGIDO — o erro do Gradle «android.defaultConfig.versionCode is set to 0, but it should be a positive integer»: quando o android-build corre numa BRANCH («Run workflow» manual ou logo a seguir ao workflow release), o GITHUB_REF_NAME era o nome da branch («main») e o awk antigo convertia texto em 0, ou o `git describe` falhava no checkout raso (fetch-depth=1) → 0.0.0 → CAP_VERSION_CODE=0 → o patch escrevia versionCode 0 → o Gradle recusa em configure. AGORA: a versão vem sempre do package.json (mantido em sincronia pelo bump-version.mjs), a tag só é usada quando o ref É uma tag, sanitização X.Y.Z obrigatória (um 0.0.0 perdido também é rejeitado) e o versionCode é calculado com node e garantido >= 1 (fallback 10000)
- **desktop:** windows-build.yml (os dois jobs) tinha a mesma doença — versões hardcoded antigas 2.27.0/2.84.0 no ramo else e o fallback 0.0.0: agora recebe o mesmo tratamento package.json + sanitização, para os artefactos do desktop nunca levarem versão errada

## [v2.97.0] — 2026-10-06

### Added

- **contas:** FCM HTTP v1 (conta de serviço) acrescentado — o caminho ACTUAL da Google para projectos novos (a API legada de chave de servidor foi desligada para projectos como o carsai-lms): cola-se o JSON da conta de serviço na aba Firebase e os tokens das apps nativas (push_tokens provider=fcm) recebem push real via https://fcm.googleapis.com/v1/projects/<id>/messages:send, autenticado com JWT RS256 assinado no próprio servidor (node:crypto, zero dependências novas) com cache do access token OAuth2 (1 h)
- **administração:** fcm_service_account guardado em site_settings e acrescentado à lista SENSITIVE (contém uma private_key — nunca sai do servidor, só admins)

### Changed

- **i18n:** i18n: 3 chaves novas ×8 idiomas (set.pushSaLabel/set.pushSaHint/set.pushFcmLegacyNote) — auditoria limpa: 2 653 chaves, 0 em falta

### Fixed

- **administração:** O PUSH FICA CONFIGURÁVEL EM 2 CLIQUES — dúvida esclarecida no painel: a resposta era que as chaves do LADO DO SERVIDOR nunca foram coladas (o google-services.json só ensina a APP a RECEBER; o servidor precisa das dele para ENVIAR) e o bloco de configuração de push estava enterrado no meio da enorme aba «Visão geral» desde a v2.35. O bloco completo (VAPID pública/privada + gerador de 1 clique + chave FCM) MOVEU-SE para a aba Firebase — uma casa óbvia para tudo o que é push
- **android:** Estado/avisos corrigidos: o compositor de notificações passa a considerar o push «configurado» quando existir VAPID pública OU conta de serviço OU chave legada (antes só a legada contava); a ordem de envio é VAPID (navegadores) + conta de serviço v1 (Android), com a chave legada como fallback

## [v2.96.1] — 2026-10-06

### Quality

- **android:** O build de export da app (APK/desktop) partia desde a v2.93: a rota dinâmica /firebase-messaging-sw.js (lê as chaves Firebase da BD no servidor) usa force-dynamic, incompatível com o export estático (output: export) do build-app-export.mjs — «Failed to collect page data for /firebase-messaging-sw.js». A rota entrou agora na lista server-only MOVE_ASIDE do script (movida à parte durante o build e restaurada no fim, o mesmo padrão de /api, /b, /c, /t, robots, sitemap e proxy). O site/PWA continua a servir o SW normalmente pela Vercel; a app nativa usa FCM NATIVO (plugin Gradle google-services desde a v2.95), por isso nada se perde
- **actualizações:** Verificado localmente: node scripts/build-app-export.mjs passa de ponta a ponta outra vez (exit 0, UI completa, assets relativos + fetch shim + watchdog injectados)

## [v2.96.0] — 2026-10-06

### Added

- **anúncios e parcerias:** i18n: 1 chave nova ×8 idiomas (ad.tabFirebase) — auditoria limpa: 2 650 chaves, 0 em falta

### Fixed

- **crachás:** Firebase FINALMENTE visível: ganhou ABA PRÓPRIA em Admin → Definições (relato: «Não vejo nada sobre firebase nas configurações, só vejo abas: Visão geral / Métodos de pagamento / E-mail / Chatbot IA / Discord»). O painel Firebase estava enterrado no FUNDO da aba Discord desde a v2.95 — agora existe uma aba «Firebase» dedicada (ícone de chama, rótulo nos 8 idiomas) com os 6 campos da base de dados (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket), badges de origem (BD/env/em falta), o guia passo a passo E o próprio botão Guardar (antes dependia do Guardar da aba Discord — fácil de perder)

## [v2.95.0] — 2026-10-06

### Changed

- **notificações:** A chave de servidor FCM legada também vem da base de dados (site_settings.push_fcm_key — continua na lista SENSITIVE, nunca sai do servidor) com fallback para a env FCM_SERVER_KEY (src/lib/push-send.ts); o par VAPID do Web Push já vinha da BD desde a v2.35
- **contas:** O login social fica GENÉRICO: o /api/auth?providers=1 devolve TODOS os providers activados na consola Supabase e a página de autenticação desenha um botão para cada, sozinho — Google, GitHub, Facebook, Apple, Microsoft, Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS, Figma (lista fechada; chaves desconhecidas nunca passam). Activar no Supabase → o botão aparece; desactivar → desaparece; zero deploys. Os fluxos de retorno (fragmento web → /api/auth action=oauth; ponte InAppBrowser na app) já eram agnósticos de provider
- **crachás:** Painel Firebase do admin reescrito: inputs para os 6 campos da BD, badges de origem por campo (BD / env / em falta) e uma nota honesta: o App ID WEB vem de uma app Web na consola Firebase (o google-services.json só traz apps Android)
- **anúncios e parcerias:** i18n: 11 chaves novas ×8 idiomas (au.ssoWith + ad.fbFApi/fbFProject/fbFSender/fbFApp/fbFVapid/fbFBucket/fbViaDb/fbViaEnv/fbWebNote/fbDbHint) — auditoria limpa: 2 649 chaves, 0 em falta

### Fixed

- **administração:** A configuração Firebase passa a viver na BASE DE DADOS: novos campos em Admin → Definições → Discord/Firebase (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket) gravam no site_settings com o botão Guardar habitual e funcionam SEM redeploy; as env vars NEXT_PUBLIC_FIREBASE_* continuam como fallback campo a campo — novo resolvedor em src/lib/firebase.ts (BD primeiro, env depois) partilhado pelo SDK cliente e pelo /firebase-messaging-sw.js dinâmico

### Quality

- **android:** google-services.json no raiz do repo (projecto carsai-lms — apps com.carsailms + com.carsaimz.lms); o cap-android-patch.mjs copia-o para o build Android e liga o plugin Gradle google-services (4.4.2) SÓ quando o applicationId do APK existe no JSON (idempotente e defensivo) — o FCM nativo fica plug-and-play no próximo APK

## [v2.94.0] — 2026-10-05

### Added

- **i18n:** OVERLAY de arranque em página inteira até a base de dados responder: logo da marca (object-contain, nunca esticado) + texto traduzido (boot.loading ×8 idiomas) + spinner; fade-out de 300 ms assim que a verificação de sessão termina; em rede lenta, após 4 s a mensagem muda para boot.slow — novo src/components/boot-overlay.tsx
- **testes:** Deep links `carsailms://`: o pacote Android passa a registar o esquema personalizado (intent-filter injectado pelo cap-android-patch.mjs no AndroidManifest.xml, idempotente) E o https://carsailms.vercel.app; a navegação interna é tratada pelo novo src/lib/deep-links.ts (parser rigoroso: 13/13 testes de segurança — rejeita URLs externas embutidas e truques de duplo slash), com @capacitor/app v7 a ouvir appUrlOpen/getLaunchUrl; no lado PWA/web o `web+carsailms` fica registado no manifest (protocol_handlers → /?link=%s) e o ?link= é lido no arranque
- **android:** Permissões esclarecidas: enviar documentos/imagens NÃO precisa de permissão Android — o clip do chat abre o seletor de ficheiros do sistema (SAF); a única permissão futura será notificações, quando as chaves Firebase forem adicionadas (painel já preparado na v2.93)

### Changed

- **contas:** ARRANQUE mais rápido: cache de boot no sessionStorage — perfil e settings voltam INSTANTANEAMENTE nas visitas seguintes (TTL de 10 minutos) enquanto a rede revalida em fundo (stale-while-revalidate); o primeiro arranque continua a precisar da API, todos os outros pintam logo; o logout limpa a cache
- **android:** Descarregar que funciona na app: os anexos do chat (imagens + documentos, DM e grupos) passam a gravar no dispositivo via cordova-plugin-file (o WebView ignora o atributo download para data-URLs) e mostram «guardado no dispositivo»; no navegador mantém-se a âncora normal com download — ajudante partilhado src/lib/download-file.ts

### Fixed

- **android:** Imagem do splash CORRIGIDA: o foreground do launcher tinha o logo a preencher TODO o canvas de 1024px, fora da zona segura do ícone adaptativo (66/108) — no Android 12+ o splash do sistema recorta/escala o ícone para o círculo (parece esticado). Agora o foreground é regenerado com o logo a 58% centrado (scripts/gen_splash_v294.py, fontes preservadas como assets/*-source.png), splash-port.png (1080×1920) e splash-land.png (1920×1080) dão a proporção certa a cada orientação, e o scaleType do plugin mudou de CENTER_CROP para FIT_CENTER (sem distorção, letterbox no fundo da marca)

## [v2.93.0] — 2026-10-04

### Added

- **cursos:** Perfis sociais CLICÁVEIS em todos os lugares que mostram o perfil de alguém: fórum (lista, página do tópico e cada resposta), comentários das postagens do blog, avaliações de cursos, Q&A das aulas, chat directo (lista de conversas, cabeçalho, moderação admin), chat de grupos, amigos/pedidos/pesquisa e membros de grupos — novo componente partilhado `ProfileLink` leva a `/u/<username>` (ou `/u/<id>` quando o membro ainda não tem username); abre o perfil social público (botão de amizade, emblemas, cursos)
- **administração:** Firebase PREPARADO (plug-and-play): novo `src/lib/firebase.ts` (SDK lazy — só carrega quando as chaves existem, custo zero no bundle caso contrário), helper de token FCM, helper de analytics que respeita Do-Not-Track, `/firebase-messaging-sw.js` gerado dinamicamente com as chaves injectadas no servidor; painel Admin → Configurações → Firebase com estado real das chaves (verde/âmbar) + guia de 4 passos; guias completos docs/FIREBASE-GUIA.md (PT) + docs/FIREBASE-GUIDE.md (EN); os mesmos nomes `NEXT_PUBLIC_FIREBASE_*` que o wizard (Passo 5) já guarda; dependência `firebase` v12 (import dinâmico)

### Changed

- **contas:** As vistas devolvem `author_username` / `user_username` / `other_username` / `sender_username` (fórum ×2, comentários, reviews, Q&A, conversas, pesquisa de chat, mensagens) para os links de perfil usarem URLs limpos de @username com fallback automático para o id
- **android:** Toasts nunca mais cortados por cima: o Sonner agora respeita `env(safe-area-inset-*)` em todas as margens (`offset` desktop + `mobileOffset` <600px) — na app Android (barra de estado edge-to-edge) o topo do toast já não fica atrás da barra
- **anúncios e parcerias:** i18n: 11 chaves novas ×8 idiomas (u.viewProfile + ad.fb.*) = 88 inserções; auditoria automática: 0 chaves em falta nas 2,640 chaves ×8 idiomas

### Fixed

- **cursos:** Avatar do comentador CORRIGIDO nas postagens: os comentários do blog e as avaliações de cursos mostravam só um círculo com letra — agora mostram o `avatar_base64` real via `UserAvatar` (as vistas `post_detail` e `course_detail` passam a juntar username + avatar do comentador/avaliador)

## [v2.92.0] — 2026-10-04

### Added

- **segurança:** As respostas continuam em texto simples de propósito (mais simples e seguro); podem ganhar o mesmo editor mais tarde, se quiseres

### Changed

- **cursos:** Texto rico no fórum (Quill 2): o campo de conteúdo do tópico é agora um editor completo (títulos, negrito/itálico/sublinhado/rasurado, listas numeradas/pontuação, citação, bloco de código, links, limpar formatação) — novos componentes partilhados RichTextEditor/RichTextView (src/components/lms/rich-text.tsx)
- **segurança:** Renderização segura: o HTML do tópico é sanitizado com DOMPurify no cliente (fallback para texto simples antes da hidratação); imagens coladas são descartadas (sem base64 no corpo); as pré-visualizações da lista convertem HTML → texto simples (src/lib/rich-text.ts, também usado pelo espelho Discord — não vaziam tags para o Discord)
- **i18n:** API: limite do corpo do tópico subiu de 8 000 para 20 000 caracteres para acomodar o HTML (verificação no cliente com mensagem traduzida, forum.bodyTooLong ×8 idiomas)
- **cursos:** Margens da página do fórum: padding horizontal na lista e na página do tópico (px-3 sm:px-6) — o conteúdo já não toca nas bordas do ecrã

## [v2.91.1] — 2026-10-04

### Added

- **i18n:** i18n do fórum: chave `forum.empty` em falta adicionada nos 8 idiomas (aparecia crua na lista vazia); auditoria completa de todas as chaves usadas no código (2.628) × 8 idiomas fica com zero lacunas — novo script reutilizável scripts/i18n-audit.mjs
- **android:** Responsividade móvel do fórum: chips de categoria rodam horizontalmente no telemóvel (fim das 3 linhas embrulhadas), botões de acção de tópicos/respostas passam para uma linha inferior em ecrãs pequenos (fim dos títulos espremidos), botão «Voltar» compacto só com ícone, paddings/tipografia adaptativos, botões primários em largura total, diálogo de novo tópico com scroll em ecrãs baixos

### Removed

- **testes:** Correcção de CI: revertido o bump do eslint 10.11.0 (dependabot) para 9.39.5 — o eslint-plugin-react ainda crasha com ESLint 10 (context.getFilename removido) e partia o job de qualidade «bun run lint»; «npm run lint» volta ao verde (0 erros, 4 avisos pré-existentes)
- **i18n:** Limpeza: cópias geradas em scripts/tmp-i18n/ retiradas do git e ignoradas

## [v2.91.0] — 2026-10-03

### Changed

- **testes: Bot do Discord — pronto a activar, documentado** — : nada faltava na aplicação (bot integrado desde a v2.85/v2.86), pelo que esta versão traz um **passo a passo de activação dentro de Administração → Definições → Discord** (7 passos + nota honesta sobre a verificação do Discord: funciona no teu servidor sem verificação; só é exigida para bots públicos em 100+ servidores) e guias completos no repositório: `docs/DISCORD-BOT-GUIA.md` (PT) e `docs/DISCORD-BOT-GUIDE.md` (EN) — criação da aplicação, URL de convite (scopes + permissões mínimas), credenciais, registo de comandos, eventos do webhook, tabela de resolução de problemas (inclui 403/404 e 50240) e notas de segurança.
- **i18n:** i18n: 61 chaves novas × 8 idiomas (488 inserções verificadas por script): `forum.*` (43), `dis.step1..7/stepsTitle/verifiedNote/ev.forum`, `off.pdfTitle/textTitle/pdfOpen/pdfTooBig`, `qa.report`, `qaMod.userFilter/userFlag`, `n.forum`. A navegação do cabeçalho + rodapé + sidebar móvel passam a incluir o **Fórum**.

### Removed

- **cursos: Modo offline completo (PDFs)** — : o item pendente «modo de leitura offline» está fechado — as aulas em PDF passam a poder guardar-se no dispositivo (IndexedDB, `src/lib/offline-pdf.ts`: máx. 10 PDFs, 30 MB cada, os mais antigos são removidos) com um botão «Guardar offline» junto à aula PDF (web/PWA; a APK nativa mantém o guardar próprio via Cordova). A página de Leitura offline (student/offline) lista agora os PDFs guardados com tamanho/data, abre-os num leitor embutido (blob URL) ou num novo separador, além das aulas de texto da v2.72 — contador combinado. Funciona com o offline shell do service worker (v2.51).

### Fixed

- **testes: Fórum da comunidade (completo)** — : nova página pública `/forum` (convidados leem; iniciar sessão para publicar/responder). 5 categorias fixas (geral / cursos e aulas / dúvidas / sugestões / off-topic), pesquisa (título/texto/autor), cartões com avatar e cargo do autor, contagem de respostas e ordenação por actividade (fixados primeiro). Página do tópico com respostas, caixa de resposta e o autor pode apagar o próprio conteúdo. **Moderação**: admin fixa 📌 / bloqueia / oculta / mostra / apaga inline (lista e detalhe); tópicos ocultos continuam visíveis ao próprio autor com a razão. **Denúncia por utilizadores**: qualquer utilizador com sessão denuncia um tópico ou resposta (spam / ofensivo / outro + nota) — o conteúdo é ocultado com `mod_source='user_report'` + razão, e o admin reverte no próprio fórum. Schema: novas tabelas `forum_threads` + `forum_replies` com um trigger que mantém `replies_count` e `last_activity_at` exactos no insert/delete (idempotente — correr «Reparar schema» 1× após o deploy). Novas vistas `forum_threads_list` + `forum_thread_detail` (regras finas de visibilidade no servidor). Discord: novo evento de espelho **fórum** (novos tópicos) na lista de eventos do webhook.
- **crachás: Moderação do Q&A melhorada (ciclo humano)** — : os estudantes já podem DENUNCIAR a dúvida de um colega directamente no Q&A da aula (botão de bandeira → mesmo diálogo do fórum) — fica oculta com `mod_source='user_report'` e razão curta. A página de moderação do admin ganha um separador «Denunciadas» com contagem e um badge «Denunciada por utilizador». **Correcção de bug**: a vista por trás da página admin só devolvia dúvidas VISÍVEIS, pelo que os separadores «Sinalizadas pela IA» (v2.90) e «Ocultas» mostravam a contagem mas a lista VAZIA desde a introdução — a página pede agora `status=all` e todos os separadores populam pela primeira vez.

### Quality

- **geral:** Verificação: tsc 0; eslint — exactamente os 49 erros pré-existentes (baseline inalterada); build OK.

## [v2.90.0] — 2026-10-03

### Added

- **cursos: Moderação IA do Q&A** — («sinalizar conteúdo sensível antes de o formador ver»): cada dúvida de estudante numa aula é SEMPRE gravada primeiro e depois classificada pelo provedor de IA configurado na plataforma (Definições › Chatbot, com fallback por env). Conteúdo claramente impróprio (ódio, assédio/bullying, sexual, violência, ilegal/fraude, spam) é ocultado automaticamente com `hidden=true` + `mod_source='ai'` + uma razão curta guardada em `mod_reason` (escrita em português, prefixada pela categoria, ex.: «[spam] …»). Todo o resto fica visível; se a IA estiver indisponível ou demorar (limite de 12 s) a dúvida simplesmente fica visível — fallback honesto, conteúdo nunca se perde. A página de moderação do admin ganha um separador «Sinalizadas pela IA» com contagem e mostra a razão da IA nas linhas sinalizadas; o FORMADOR (dono do curso) ganha um botão «Mostrar sinalizadas» no cartão de dúvidas do curso: as ocultas/sinalizadas aparecem esbatidas com a razão e um botão «Mostrar novamente». Schema: `lesson_qa.mod_source` + `mod_reason` (idempotente — correr «Reparar schema» 1× após o deploy).
- **cursos: Importação de programa com IA (PDF/DOCX → rascunho de curso)** — : novo botão «Importar programa com IA» em Os Meus Cursos — envia um ficheiro PDF, DOCX, TXT ou MD (ou cola texto, mín. 80 caracteres) e a IA estrutura-o em módulos → aulas (máx. 8 × 12) com resumos de uma linha, criando as aulas do rascunho no servidor (aulas de texto; o curso fica em RASCUNHO até ser revisto e publicado). Só os campos VAZIOS do curso são preenchidos com a proposta da IA (título/descrição/nível) — o conteúdo do dono nunca é substituído. Se a IA falhar ou não estiver configurada, nada é escrito e o rascunho vazio é limpo. Nova rota `/api/syllabus-import` (só autor do curso/admin, limite 6/5 min, tecto de 45 s na IA) + extrator de ficheiros partilhado `src/lib/file-text.ts` (PDF via unpdf como antes, DOCX via mammoth — a base de conhecimento do RAG também passa a aceitar DOCX, de brinde).

### Changed

- **i18n:** i18n: 16 chaves novas × 8 idiomas (128 inserções verificadas por script): `qaMod.aiFilter/aiFlag`, `qa.aiBadge/aiShowFlagged/aiHideFlagged/aiFlag/aiUnhide`, `in.aiImport*` (×9).

### Quality

- **geral:** Verificação: tsc 0; eslint — só os 3 erros pré-existentes (baseline deslocada +29 linhas, mesmo código); build OK.

## [v2.89.1] — 2026-10-03

### Changed

- **i18n:** Sem alterações de código, schema ou i18n nesta versão — apenas manutenção de documentação/versão.

### Fixed

- **anúncios e parcerias: Auditoria dos dois itens «pendentes» do ROADMAP contra a PRODUÇÃO: ambos já estavam entregues** — vinham a ser arrastados de versão em versão pelos scripts de docs. (1) O botão «Reportar» do anúncio + a página de denúncias saíram na v2.61–v2.63 (tabela `ad_reports`, motivos, secção admin com filtros + desactivar/apagar/ignorar + notificação ao parceiro) e o bug de visibilidade foi corrigido na v2.84.0 (z-index do diálogo + secção sempre visível); (2) o empacotamento desktop Linux saiu na v2.84.0 — o workflow `desktop-build` tem um job Linux completo e as releases v2.87.2, v2.88.0 e v2.89.0 TODAS trazem `CarsaiAcademy-x86_64.AppImage` (103 MB) + `CarsaiAcademy-amd64.deb` (71 MB), verificado pela API do GitHub. Os dois itens ficam marcados como feitos no ROADMAP.

### Quality

- **android: Reruns de APK/AAB 2.47–2.86.1: a lista já estava cumprida** — a auditoria às 43 releases mostra que toda a tag desde a v2.40 tem o seu APK, EXCETO a **v2.84.0** (a vítima do incidente de storage: os builds EXISTIRAM mas os uploads falharam, e a release ficou sem ficheiros). Um re-run dos dois workflows (android-build + desktop-build) para a v2.84.0 foi disparado **pela API — sem precisar de push** (attempt 2); quando terminar, a release v2.84.0 ganha o APK/AAB + exe + AppImage/deb. A v2.39.0 e a v2.1.0 são anteriores à política de APK por release e ficam como estão.

## [v2.89.0] — 2026-10-03

### Changed

- **android: Nome e texto do perfil social quase em vertical (uma letra por linha)** — causa raiz provada em browser real à largura de telemóvel: a linha do cabeçalho é `flex flex-wrap` e a coluna de texto usava `flex-1` (flex-basis **0**). O empacotamento do flex-wrap só olha os tamaNHOS BASE, por isso avatar (80px) + botões (161px) cabiam na MESMA linha e a coluna de texto ficava só com o sobrante — medido: **13px de largura × 252px de altura (9 linhas)** para «CarsaiDev». Com `min-w-[10rem]` na coluna, os botões descem para a linha seguinte (validado em vivo: 13px → 190px, 9 linhas → 1). Aplicado ao perfil público (/u/…) E ao ProfileIdentityCard (perfil próprio em todas as áreas — mesmo padrão).
- **pagamentos: Gráficos do painel admin «só mostram números»** — duas causas somadas: (a) a API construía os meses SÓ com meses que tinham dados (`Object.entries(...).slice(-6)`), portanto sem pagamentos recentes as mini-barras ficavam vazias ou mostravam meses espalhados enganosos; agora devolve meses CONTÍNUOS terminando no mês corrente (6 → estende para 12 quando há histórico, mesma política das analíticas v2.88.0); (b) com valores pequenos as barras CSS tinham 0px de altura (só se via o rótulo «0k»/contagem) — barras agora têm `minHeight: 3px` quando > 0, rótulos MM/AA (antes só MM), valores pequenos aparecem como número em vez de «0k», e quando o período está vazio a sério o cartão mostra a nota tracejada honesta com o total histórico («Sem registos neste período — Receita total: 0 MT»).
- **android: Janela de documentos do formador (revisão KYC) sem responsividade / comprida** — as imagens inline usavam `max-h-80 w-auto` SEM `max-w-full`, e um documento digitalizado largo crescia até à largura intrínseca e ultrapassava a janela no telemóvel; agora limitada à largura da janela.

### Fixed

- **android: Barra de pesquisa da página de utilizadores comprida no telemóvel** — `w-64` fixa (256px, ~70% do ecrã) passa a `w-44 sm:w-64` (igual na página de Formadores, que partilhava o padrão).
- **testes:** Validação: mecanismo da correcção provado EM VIVO na página de produção por injecção de estilo antes de codificar; tsc 0; eslint — só erros pré-existentes (baseline por git stash); build OK.

## [v2.88.0] — 2026-10-03

### Removed

- **contas: Tecto silencioso de 1000 linhas removido (servidor, API `views`):** — o helper `all()` fazia `select('*')` sem paginação — o PostgREST alojado do Supabase corta em silêncio a 1000 linhas/pedido (SEM erro!) e a ordem física (heap) põe as linhas MAIS ANTIGAS primeiro: bastava uma tabela passar 1000 linhas para as analíticas perderem todos os registos recentes (KPIs limitados, gráficos vazios). `all()` agora pagina com `.range()` até 5.000 linhas/tabela e mantém o contrato de resiliência (erro → o que conseguiu; tabela em falta → lista vazia).

### Fixed

- **pagamentos: «Gráficos de inscrições e receita não mostram nada» — os gráficos estavam a funcionar; as JANELAS é que estavam vazias.** — Auditoria à produção (API de stats públicas) mostrou uma plataforma jovem: as inscrições totais cabem em poucas linhas, por isso as janelas fixas «últimos 30 dias» / «últimos 6 meses» não tinham mesmo eventos e os gráficos desenhavam uma linha plana a zero / nenhumas barras — indistinguível de um gráfico partido. Três mudanças transformam «parece partido» em «explica-se a si próprio»:
  - **Janelas auto-expansíveis (servidor):** quando os 30 dias estão todos a zero MAS existe histórico, a série de atividade passa a buckets MENSAIS desde o 1.º evento (máx. 12 meses) e o título muda para «Atividade — histórico completo (por mês)». Na receita, se os 6 meses estão a zero mas há pagamentos aprovados, estende para 12 meses («Receita por mês (12 meses)»). Novos campos `series_window` / `revenue_window` dizem à UI que título usar.
  - **Estado vazio honesto (UI):** quando o período não tem registos a sério (e não há histórico para estender), a área do gráfico mostra uma nota tracejada clara — «Sem registos neste período — os totais históricos continuam nos cartões acima» — com os totais (utilizador · inscrições, ou receita total), em vez de uma caixa silenciosa com eixos.
  - **Dados minúsculos visíveis:** as barras ganharam `minPointSize={3}` (até um pagamento pequeno mostra um filete) e a série mensal desenha pontos r=3, para 1-3 eventos lerem-se bem; a densidade dos rótulos do eixo X adapta-se (todos os pontos quando ≤ 15 buckets).
- **i18n:** i18n: 3 chaves novas × 8 idiomas (`an.activityAll`, `an.revenue12`, `an.noDataPeriod`) = 24 inserções. Cadeia de autenticação reverificada ponta a ponta (header Bearer da app → `sessionFromRequest` → verificação admin) — sem alterações necessárias; as correcções de renderização da v2.87.1 (polyfill ResizeObserver + ChartGuard) mantêm-se.

## [v2.87.2] — 2026-10-03

### Added

- **android: Sidebar entrava por baixo da status bar** — o header já respeitava `env(safe-area-inset-top)`, mas as duas sidebars off-canvas (pública à direita e admin/mobile à esquerda) não, e as suas primeiras linhas ficavam atrás da status bar translúcida no Android edge-to-edge. Ambas ganham `pt-[env(safe-area-inset-top)]` + `pb-[env(safe-area-inset-bottom)]`; o botão de fechar da sidebar do admin desce em conformidade (`top-[calc(env(safe-area-inset-top)+12px)]`). Sem alteração visual em browsers de desktop (insets = 0).

### Changed

- **android: Splash mostrava o logo do Capacitor em vez da marca Carsai** — o template Android do Capacitor 7 traz `splash.png` em 11 variantes (`drawable/`, `drawable-land-mdpi…xxxhdpi/`, `drawable-port-mdpi…xxxhdpi/`) e o Android escolhe SEMPRE o qualificador mais específico — com o telemóvel em retrato é `drawable-port-*/`, por isso substituir só `drawable/splash.png` (v2.87.0) deixava o splash original do Capacitor no ecrã. O patch agora sobrescreve TODAS as variantes (validado localmente: 11/11 hashes iguais ao splash da marca 2732×2732; ícones launcher 5/5 densidades + adaptativo foreground/background já da marca).

## [v2.87.1] — 2026-10-03

### Added

- **android: Analíticas do admin: gráficos não aparecem em alguns dispositivos** — o `ResponsiveContainer` do recharts faz `new ResizeObserver(...)` sem guarda; em WebViews Android antigos (Chrome < 64) e browsers embutidos isso lança dentro de um `useEffect` e os gráficos morrem em silêncio.
  - Polyfill minúsculo de `ResizeObserver` (≈25 linhas, ES5) injetado `beforeInteractive` no layout raiz — instala-se APENAS se a API faltar, entrega o tamanho inicial e as mudanças, e alimenta o `ResponsiveContainer` tal como a API nativa (validado em Chromium real com o polyfill forçado).
  - Nova barreira de erro `ChartGuard` envolve os três gráficos do admin — se um gráfico falhar num dispositivo desconhecido, a página continua viva e mostra uma nota discreta «gráficos indisponíveis» em vez de morrer calada.
  - Animações dos gráficos desligadas (`isAnimationActive={false}`): abas ao fundo / WebViews lentos suspendem o `requestAnimationFrame`, o que podia deixar gráficos animados invisíveis para sempre; agora desenham de imediato.

### Changed

- **i18n:** Chaves novas nos 8 idiomas: `an.chartsFail`, `an.chartsFailHint`, `dis.botNotInGuild`.

### Fixed

- **administração: Registo Discord com escopo de servidor agora explica 403/404** — : quando `discord_guild_id` está definido mas o bot não está nesse servidor (ou o ID está errado), o painel mostra uma mensagem clara («convide o bot via OAuth2 → URL Generator e confirme o ID») em vez do erro cru do Discord.

## [v2.87.0] — 2026-10-03

**A app Android foi reconstruída de raiz sobre o Capacitor** (sucessor oficial do Cordova, mantido pela Ionic) depois de 3 gerações de APKs Cordova (v2.27–v2.43 e v2.84–v2.86.2) abrirem «sem estilização e sem cliques».

### Changed

- **android: App REAL:** — o APK continua a embutir a UI completa (export estático webpack, 5,5 MB) e a buscar dados à API de produção com sessão Bearer (`carsai_app_session`); não é um webview do site.
- **anúncios e parcerias: Plugins nativos mantidos** — pela camada de compatibilidade do Capacitor: statusbar (sincronia com o tema), device, network-information, inappbrowser (OAuth/links de anúncios) e file (PDF offline) + `@capacitor/splash-screen`.
- **android: 🛟 Watchdog de hidratação (rede de segurança definitiva):** — se a UI não arrancar em 7 s no dispositivo (WebView antigo, chunk falhado, o que for), aparece um banner com o botão **«Abrir versão web / Open web»** que abre a plataforma online DENTRO da app (`allowNavigation`), e o incidente é reportado a `/api/errors` — o admin passa a VER se algum dispositivo ficou sem hidratação (com o user-agent). Se a hidratação chegar tarde, o banner desaparece sozinho.
- **android: Observabilidade do problema original:** — os relatórios do watchdog (mensagem `app_no_hydration`) chegam à gestão de erros do admin com o user-agent do WebView — acaba o diagnóstico às cegas.

### Removed

- **android:** `config.xml` (Cordova) removido; `bump-version.mjs` atualiza `capacitor.config.ts`; workflow `android-build` reescrito (`cap add android` → patch → `cap sync` → gradle assembleDebug/assembleRelease/bundleRelease).

### Fixed

- **android: Porquê Capacitor:** — o WebViewAssetLoader do Cordova serve a app em `https://localhost/www/…` — qualquer descuido nos caminhos do export (`/_next/…` absoluto) dava 404 em TODOS os assets e abria HTML pelado. O Capacitor serve os assets no seu próprio servidor local **na raiz** de `https://localhost`, com MIME types correctos e caminhos relativos — a classe inteira de bugs desaparece.
- **desktop:** Desktop (Windows/Linux Electron) usa o mesmo export corrigido — sem alterações necessárias.

### Quality

- **pagamentos: Ícones adaptativos da marca** — (foreground/background, 5 densidades) + splash escuro `#1c1917`; versão/versionCode aplicados ao build.gradle no CI; assinatura release via gradle (`CARSAI_*`, mesmos segredos do keystore).

## [v2.86.2] — 2026-10-03

### Added

- **desktop:** Bónus: o Electron (Windows/Linux) usa o MESMO export — os desktops ganham a app real a funcionar também

### Changed

- **android:** TRÊS causas encadeadas, todas reproduzidas e validadas num simulacro do WebView Cordova (servido sob `https://localhost/www/`, como o WebViewAssetLoader do cordova-android 10+):
- **cursos:** (2) **Dados 404** — os pedidos `/api/…` saíam para o origin local (o interceptor `app-fetch` depende da ordem de execução dos módulos e nem sempre corria a tempo); agora um shim de fetch NATIVO (API_BASE + Bearer de `carsai_app_session` + `X-Carsai-App`) é injetado no `<head>` ANTES de qualquer chunk
- **segurança:** VALIDAÇÃO sob `/www/`: 4 stylesheets (747 regras), fundo do tema aplicado, React hidratado, navegação por hash a funcionar, fetch shim activo (o CORS de produção já permite `https://localhost`)
- **android:** `config.xml` ganhou `<allow-navigation href="https://localhost/*" />` — as navegações internas do WebView nunca saem da app

### Fixed

- **android:** (1) **CSS e JS 404** — o export Next gera caminhos ABSOLUTOS (`/_next/…`, `/logo.png`), mas o Cordova serve os assets em `https://localhost/www/…` (não na raiz): o WebView abria o HTML pelado, sem folhas de estilo e sem JavaScript. O export agora reescreve TODAS as refs `(src|href)="/…"` para relativas (`./…`) e injeta `TURBOPACK_CHUNK_BASE_PATH` absoluto derivado de `document.baseURI` — resolvese certo em `localhost/www`, `file://` e no Electron
- **cursos:** (3) **Hidratação morta (zero cliques)** — com o Turbopack, o módulo arrancador do export estático (94553) nunca chegava a correr (a promise dos otherChunks não resolvia, em silêncio): o HTML ficava estático para sempre — nem um clique respondia. O export da app passa a usar **WEBPACK** (`next build --webpack`), que hidrata correctamente: validado com fibras React no DOM, `window.next` presente e cliques reais a navegar (`#/auth?tab=login`, email input)

## [v2.86.1] — 2026-10-03

### Changed

- **administração:** CAUSA RAIZ: o editor do admin grava a imagem do post na coluna `thumbnail_base64`, mas o HOME, a própria POSTAGEM (SPA) e a página SSR `/b/[slug]` só liam `cover_base64` (coluna que nenhum editor preenche) — por isso só a lista do blog, que já lia a miniatura primeiro, mostrava a imagem e os restantes ficavam no gradiente de fallback
- **blog:** Home (secção «Últimos artigos») e página da postagem mostram agora `thumbnail_base64 || cover_base64`; tipo `Post` ganhou `thumbnail_base64`/`category` oficiais (menos casts)
- **comunidade:** `/api/cover/[id]` (partilhas sociais/OG) faz FALLBACK para a miniatura quando não há capa — os previews do WhatsApp/Facebook/X/Twitter voltam a ter imagem
- **desempenho:** Página SSR `/b/[slug]` (SEO) ganhou a imagem de destaque do artigo (`<img>` servida por `/api/cover` com cache) quando o post tem imagem
- **contas:** O Discord rejeita o registo em lote (PUT) que remove o comando de Entry Point (type 4) que a aplicação já tiver: «You cannot remove this app's Entry Point command in a bulk update operation» — mesmo com Application ID e Token correctos
- **pesquisa:** «Registar comandos /lms» agora BUSCA os comandos existentes e PRESERVA o(s) do tipo 4 no payload do PUT (campos de escrita limpos, ignorando os read-only); se o PUT ainda assim falhar, faz fallback a POST individual por comando (que NÃO apaga nada)
- **gamificação:** Resultado: quem criou a app no portal do Discord e deixou o comando de Entry Point consegue registar `/lms` + `/chat` sem apagar nada

## [v2.86.0] — 2026-10-03

### Added

- **cursos:** Novo motor partilhado `src/lib/chatbot-engine.ts`: o cérebro do chatbot (config do painel admin, contexto da base de dados, RAG das aulas indexadas, ferramentas em tempo real — câmbio, meteorologia, Wikipédia — e a cadeia completa de provedores) foi extraído da rota /api/chat e agora alimenta TANTO o widget do site COMO os comandos do Discord
- **administração:** «Registar comandos /lms» agora regista os DOIS comandos (PUT com [LMS_COMMAND, CHAT_COMMAND]); o admin que já tinha o bot integrado só precisa de voltar a clicar em «Registar comandos» para ganhar o /chat
- **certificados:** NOVA camada de notificações INTERNAS (sino do painel), independente do SMTP: nova mensagem directa (destinatário), novo comentário no artigo (autor), nova avaliação (formador), nova inscrição (formador), certificado emitido (formador), curso publicado (formador), artigo publicado (autor), trabalho submetido e quiz concluído (formador) — o actor nunca se auto-notifica
- **testes:** E-mails para a EQUIPA (PT): curso submetido para aprovação, publicação de parceiro pendente, novo pedido de levantamento e denúncia de anúncio

### Changed

- **mensagens:** Comando directo `/chat mensagem:…` (raiz) e subcomando `/lms chat mensagem:…` — a resposta chega como embed «🤖 CarsaiBot» por follow-up (sem estourar os 3 s do Discord); respostas truncadas a ~1 900 caracteres com aviso
- **administração:** Tecto de utilização em memória: 10 perguntas por utilizador a cada 5 minutos (protecção contra abuso); cada conversa fica registada em chat_logs (route «discord:/chat») para o painel admin
- **testes:** VALIDADO: teste do motor real (resposta Z.ai through callChatProvider) + interacções assinadas com Ed25519 — /chat e /lms chat → {type:5} deferido (8/8 testes)
- **testes:** NOVOS e-mails automáticos (template branco/vermelho existente, no idioma de cada utilizador): mensagem recebida (com tecto de 1 por conversa/10 min), comentário no artigo, avaliação no curso, inscrição e conclusão de curso para o FORMADOR, curso aprovado/publicado, artigo publicado, decisão de levantamento (aprovado/pago/recusado) e trabalhos/quizzes para o formador
- **testes:** 4 NOVOS eventos do Discord (18 no total): **Comentários no blog**, **Mensagens directas** (opt-in), **Trabalhos submetidos** e **Resultados de quiz** — mais espelho de decisões de levantamento e de cursos à espera de aprovação (evento «courses» enriquecido); checkboxes no admin passaram de 14 para 18
- **cursos:** TRANSIÇÕES sem repetição: a API de dados captura o estado ANTES do update (courses/posts/withdrawals) e as notificações só disparam quando o estado realmente muda (ex.: curso publicado AGORA, levantamento aprovado AGORA)
- **certificados:** Resumo semanal da PLATAFORMA também por E-MAIL para a equipa (além do Discord): estudantes, inscrições e certificados da semana, receita aprovada e top estudante — enviado pelo cron do digest às segundas

## [v2.85.0] — 2026-10-03

### Added

- **certificados:** Novos eventos activáveis em Admin → Definições → Discord: **Novos registos** (contas criadas, incluindo via /api/auth), **Cursos publicados** (com formador e preço), **Avaliações de cursos** (⭐ + comentário), **Tickets de suporte** (prioridade em cor), **Denúncias de anúncios** (motivo + anúncio), **Anúncios para aprovação**, **Pedidos de levantamento** (valor + método) e **Resumo semanal da plataforma** (estudantes, inscrições, certificados e receita da semana + top estudante — enviado pelo cron do digest às segundas)

### Changed

- **certificados:** Comandos (todos sob o prefixo `/lms`): `ajuda` · `stats` · `cursos [busca]` · `top` · `verificar <serial>` · `anuncio <mensagem>` (restrito aos IDs Discord do staff configurados) · `suporte` (contactos + convite da comunidade)
- **comunidade:** Respostas DEFERIDAS (`type:5` + follow-up via `after()`): o Discord recebe «a pensar…» dentro do prazo de 3 s e o embed real segue de seguida — sem timeouts nas funções serverless; o legado `!carsai` (scripts/carsai-discord-bot.mjs) continua a funcionar, mas já não é necessário
- **administração:** Botão «Registar comandos /lms» no admin (PUT na API v10 do Discord; escopo de servidor = instantâneo quando o ID do servidor está preenchido, senão global ~1 h); erros legíveis (token inválido, não configurado); token do bot guardado como segredo (`SENSITIVE` — nunca sai do servidor; fallbacks por ambiente `DISCORD_APP_ID`/`DISCORD_BOT_TOKEN`/`DISCORD_PUBLIC_KEY`)
- **pagamentos:** VALIDADO com testes de assinatura reais: PING assinado → `{type:1}` (o mesmo handshake que o portal do Discord faz ao guardar o endpoint), sem/mau assinatura → 401, `/lms ajuda` e `/lms anuncio` → `{type:5}` deferido; registo sem sessão → 403
- **certificados:** As notificações agora são mais RICAS: inscrições mostram o nome do aluno e o curso, certificados mantêm a série verificável, tudo com ligação directa à página certa do admin/site

### Removed

- **pagamentos:** O bot deixou de exigir script/hospedagem própria: os comandos passam a responder DIRECTAMENTE do site através do endpoint de interacções `/api/discord/interactions` — o admin cola Application ID + Chave pública + Token em Admin → Definições → Discord, clica «Registar comandos /lms» e cola o endpoint no portal do Discord; a assinatura de cada pedido é verificada com Ed25519 (`crypto.verify`, construção SPKI a partir da chave hex de 32 bytes)

## [v2.84.0] — 2026-10-02

### Changed

- **cursos:** CAUSA-RAIZ descoberta em produção: o diálogo de denúncia (overlay e conteúdo a `z-50`) abria POR TRÁS da intersticial (`z-[60]`) — o utilizador carregava em «Reportar», o diálogo abria mesmo, mas INVISÍVEL atrás do anúncio; parece que «o botão não funciona». Diálogo e overlay passam a `z-[70]` (DialogContent ganhou prop `overlayClassName` para elevar os dois juntos)
- **administração:** O erro da escrita da denúncia passou a ser VERIFICADO no servidor: antes devolvia `ok:true` mesmo quando o insert falhava (ex.: tabela ausente numa base de dados sem o schema novo) — «Relatório enviado» sem nada ficar gravado; agora devolve 500 com instrução (Configurações → Reparar schema)
- **anúncios e parcerias:** Secção «Denúncias de anúncios» (admin/ads) passou a estar SEMPRE visível — antes só aparecia quando já existiam denúncias; com zero denúncias mostra o estado vazio («Nenhuma denúncia para este filtro»), por isso a página de denúncias ficava inacessível
- **anúncios e parcerias:** `supabase/schema.sql`: políticas RLS de `ad_reports` (a tabela vivia SEM políticas — só a chave de serviço acedia): público insere denúncias; admin vê/actualiza/apaga; parceiro vê as denúncias dos seus anúncios — defesa em profundidade, idempotente
- **testes:** `fontRows` (tela de aparência) recebeu guardas `Array.isArray` — no dev com cache Turbopack velho chegou a rebentar com FONTS/customs indefinidos; não reproduz com cache limpa, agora é à prova de bala
- **desempenho:** O script anti-flash `themeInit` e os 2 blocos JSON-LD passaram de `<script>` cru para `next/script` (`strategy="beforeInteractive"`) — elimina o aviso «Encountered a script tag while rendering React component» na hidratação
- **api/backend:** VALIDADO localmente: export gerado (5,2 MB), servido estático, app inicia com CSS (4 stylesheets) e camada de cartões da v2.83 intacta, interceptor de fetch activo (`window.__carsaiFetchPatched`) e base da API embutida nos chunks
- **desktop:** `desktop/package.json`: alvo Linux (AppImage + .deb x64, categoria Education, `icon.png` 512×512 gerado a partir do .ico) + script `dist:linux`

### Quality

- **android:** O APK volta a embutir a UI INTEIRA (export estático, como v2.27–2.43) em vez de redireccionar para o site: `scripts/build-app-export.mjs` restaurado da v2.43 + passo no `android-build.yml` antes do `cordova build` — o WebView serve a app localmente e os dados vêm da API de produção (HTTPS) com sessão Bearer (infra-estrutura da v2.27: CORS no `src/proxy.ts` para origens da app, `app-fetch` intercepta todos os fetch, `NEXT_PUBLIC_API_BASE` embutido no bundle)
- **android:** O próximo APK (a partir da tag v2.84.0) já é um build REAL com banco de dados via API do site
- **desktop:** `windows-build.yml` → `desktop-build`: NOVO job Linux (ubuntu) que gera `CarsaiAcademy-<versão>-x86_64.AppImage` e `CarsaiAcademy-<versão>-amd64.deb`, com upload de artefactos e anexo à Release como o Windows

## [v2.83.0] — 2026-10-02

### Added

- **ui:** A camada aplica-se a: cartões (`bg-card`), dropdowns/popovers/selects/command (`bg-popover`) e DIÁLOGOS/SHEETS (nova regra que liga `dialog-content`/`alert-dialog-content`/`sheet-content` à camada sólida `--popover` — os diálogos de glass ficam quase opacos para o texto continuar legível)

### Changed

- **ui:** "Continue, melhore ambientes (devem aplicar-se nas cards, no modo escuro, etc.)"
- **navegação:** CAUSA-RAIZ: os blocos originais dos ambientes ESCUROS definiam `--card` IGUAL a `--background` (ex.: Oceano escuro = rgb(32,32,44) nos dois) — os cartões desapareciam na página; nos claros a diferença era ~3% de branco. Agora CADA um dos 38 ambientes (+ o Clássico) tem uma CAMADA DE SUPERFÍCIE própria derivada do seu próprio fundo com `color-mix` (mais claros nos modos claros, ELEVADOS ~12% nos escuros) e um toque da matiz de identidade (`--look-hue`) — os cartões distinguem-se SEMPRE do fundo, nos DOIS modos
- **pagamentos:** SOMBRA/BRILHO de assinatura nos cartões NOS DOIS MODOS (a v2.82.0 só tinha escuros): cada ambiente tem um brilho suave da sua matiz; as assinaturas fortes mantêm-se (néon ciano+rosa, cyberpunk amarelo, bling/obsidian dourado, aurora, legacy, moon, tomyris, dusk, ember, sakura, mocha, matcha, sandstone, glass-dark)
- **ui:** AUTENTICIDADE preservada: OLED mantém cartões PRETO PURO/BRANCO PURO com anel azul; néon escuro = cartão ameixa com brilho rosa + anel ciano; glass/glass-dark mantêm cartões translúcidos; Clássico fica SUBTIL (toque de vermelho da marca a 3%) porque é o padrão de todos
- **geral:** Lição da v2.82.1 respeitada: TODAS as regras claras usam `:root:not(.dark)[data-look=…]` — as paletas escuras autênticas intatas

### Fixed

- **navegação:** Validado no navegador: 9 ambientes medidos por estilo computado (ocean/neon/cream/classic/nord/legacy/oled/cyberpunk/glass × claro e escuro) — `--card` resolvido distinto do fundo em TODOS; capturas de ecrã de néon escuro, oceano escuro e creme claro confirmam a identidade visual

## [v2.82.1] — 2026-10-02

### Changed

- **contas:** detetado na verificação computada em produção (bodyFg no escuro devia ser rgb(10,255,200) e estava escuro) — nenhum utilizador com escolha guardada foi afetado na persistência, só na apresentação

### Fixed

- **ui:** hotfix do CSS de identidade (v2.82.0): as regras de MODO CLARO usavam `:root[data-look=…]`, que tem a MESMA especificidade que `.dark[data-look=…]` (0,2,0) e vinham DEPOIS no ficheiro — no modo escuro ganhavam as claras: o **néon escuro perdia o texto ciano** (ficava magenta-escuro) e o **OLED escuro** recebia o texto preto da variante clara (ilegível em fundo preto). As regras claras passam a `:root:not(.dark)[data-look=…]` (11 regras: creme, floresta, cereja, areia, lavanda, ardósia, OLED claro, néon claro + brilhos/glass claras), mantendo as paletas escuras autênticas intatas

## [v2.82.0] — 2026-10-02

### Added

- **anúncios e parcerias: "não há página de configurações nas áreas autenticadas (além de administrativa)"** — nova página **«Configurações»** para estudante, formador e parceiro (`student/settings`, `instructor/settings`, `partner/settings`; admin e organização já tinham as suas): secções **Aparência** (modo claro/escuro/sistema + resumo das escolhas + botão que abre a tela completa de temas e fontes), **Idioma** (as 8 línguas), **Conta** (perfil, notificações, terminar sessão) e **Sobre** (versão da app, termos, privacidade, FAQ). Item «Configurações» também no menu da conta (avatar) de TODAS as áreas

### Changed

- **i18n:** i18n: 8 chaves novas (st.hint/appearance/appearanceHint/account/accountHint/languageHint/about/version) ×8 línguas
- **api/backend:** «Reparar schema» NÃO é preciso (sem schema novo)

### Removed

- **ui: "Ao clicar no ícone de tema, ao invés de vir opção de personalização, deve abrir diretamente layout"** — o botão sol/lua do cabeçalho (site público e áreas autenticadas) deixou de ter dropdown e abre IMEDIATAMENTE a tela «Personalizar aparência» (modo, 38 ambientes, destaque, fontes)
- **pagamentos: "Além de Legacy, outros ambientes nem têm grandes diferenças (parece a mesma coisa, não mudam cores de texto ou algo do tipo, nem bordas ou sombras), por exemplo Néon, nem tem quase nada de néon"** — secção nova de CSS «identidade visual dos ambientes»: os 6 ambientes que só mudavam o fundo (creme, floresta, cereja, areia, lavanda, ardósia) agora têm TEXTO, BORDAS e PRIMÁRIA com a cor do ambiente (claro E escuro); OLED claro ganhou identidade própria; néon claro deixou de ser cinzento (texto magenta-grafite, bordas rosadas, primária rosa-néon); bordas genéricas brancas substituídas por bordas tingidas (candy, coffee, carbon no escuro); e os cartões ganharam SOMBRA/BRILHO de assinatura — néon rosa/ciano, cyberpunk amarelo, bling dourado, aurora turquesa, legacy lavanda, moon/toomris/dusk/ember/sakura/mocha/matcha/sandstone com auréola da sua cor, e glass/glass-dark com cartões translúcidos e desfoque (backdrop-blur)

## [v2.81.1] — 2026-10-02

### Changed

- **pesquisa: "Ao invés de colocar cores de destaque e temas naquela janela de dropdown, coloque só a opção que acione tela de temas e fontes"** — o menu do cabeçalho deixa de listar modo (claro/escuro/sistema), as 10 cores de destaque e os 38 ambientes (espremidos numa janela de 15rem) e passa a ter **uma única opção, «Personalizar aparência»**, que abre a tela completa de temas e fontes, onde tudo isso vive com espaço e busca
- **desktop:** medido a 375px: scroll interno 632→341px (zero overflow), cartões de modo 3×98px lado a lado, ambientes em 2 colunas, destaque em 5 colunas limpas; desktop intacto (672px, 3 colunas de ambientes, etiquetas visíveis)
- **i18n:** sem chaves i18n novas (reutiliza th.customize/th.title já traduzidas ×8). «Reparar schema» NÃO é preciso

### Fixed

- **testes: "Tela de temas não tem responsividade para telas menores"** — a causa real era o min-content das pré-visualizações de fonte (texto numa só linha): obrigava a grade do diálogo a ~584px e **nada encolhia** no telemóvel (cartões de modo/ambiente cortados fora do ecrã, 632px de scroll horizontal interno num diálogo de 341px). Corrigido com `min-w-0` no item da grade; padding menor no mobile (p-4), altura máx. em `dvh` (barra do navegador) e etiquetas das cores de destaque só a partir de `sm` (no telemóvel 5 colunas de ~50px reduziam cada nome a 2–3 letras)

## [v2.81.0] — 2026-10-02

### Changed

- **gamificação: "selecione algumas fontes e temas só para VIP (pelo menos 2 podem ser free)"** — 10 ambientes passam a ser EXCLUSIVOS VIP (**Aurora**, **Nord**, **Glass Dark**, **Moon**, **Obsidian**, **Néon**, **Cyberpunk**, **Bling**, **Blossom**, **Legacy**) e 4 fontes (**Montserrat**, **Merriweather**, **Fira Code**, **JetBrains Mono**); os restantes **28 ambientes** e **8 fontes** (incluindo a Padrão e as personalizadas) continuam GRÁTIS para todos
- **pagamentos:** nos seletores, os itens VIP mostram coroa + selo dourado «VIP»; quem não é VIP e clica vê o diálogo **«Tornar-se VIP»** — o botão leva à página premium
- **gamificação:** mesma régua da loja: estado VIP = `vip_until` válido (my_cosmetics); se o VIP expira, as escolhas exclusivas guardadas voltam automaticamente ao padrão gratuito (com aviso) ao abrir a tela de personalização
- **gamificação:** atalho rápido do cabeçalho: clicar num ambiente VIP sem ser VIP abre a tela de personalização, onde estão os selos e o CTA
- **ui:** CORREÇÃO: oled/oceano/néon/pôr-do-sol/menta apareciam DUPLICADOS na lista de ambientes (entrada antiga + autêntica da v2.80.0, 43 cartões com chaves repetidas) — agora são 38 ambientes únicos
- **i18n:** i18n: 6 chaves (th.vipCta/vipCtaHint/vipLookLockHint/vipFontLockHint/vipResetToast/fontSubVip) ×8 línguas

## [v2.80.0] — 2026-10-02

### Added

- **crachás: "Pegou só temas ou até as lógicas e layout de seleção? Gostaria que pegasse fontes e seu layout de seleção (incluindo lógicas)"** — a secção «Fonte» passou a ser uma cópia do **gestor de fontes do xcoder**: lista com BUSCA, pré-visualização ao vivo na própria fonte ("AaBbCc 123 — A raposa…"), subtítulos (padrão/integrada/personalizada/aplicada), badges dos alvos aplicados (Site/Editor), diálogo de DESTINO ao escolher (todo o site / apenas editores de conteúdo / ambos — port do chooseApplyTarget), restaurar padrões por alvo, ADICIONAR fonte própria (.ttf/.otf/.woff/.woff2 → guardada na IndexedDB com @font-face) e APAGAR com restauro automático dos alvos que a usavam

### Changed

- **testes:** UPGRADE: os ambientes OLED, Oceano, Néon, Pôr-do-sol e Menta passam a usar as paletas AUTÊNTICAS do `preInstalled.js` (eram aproximações nossas da v2.18/2.43/2.47)
- **cursos:** +3 FONTES mono do bundle do xcoder (Fira Code, JetBrains Mono, Roboto Mono) — 12 integradas no total; ideais para a fonte dos editores de conteúdo
- **pesquisa:** busca por nome também na grelha de AMBIENTES (com 38, faz falta — port da searchBar do themeSetting do xcoder)
- **ui:** arquitectura: fonte dos editores via `data-editor-font` no `<html>` (textarea + contenteditable); fontes personalizadas em `src/lib/custom-fonts.ts` (IndexedDB → blob URL → @font-face injetado); script anti-flash estendido às duas fontes (site e editores); `sl.label` etc intactos

### Quality

- **ui: "Pegou só 6? Porque não todos?"** — agora TODOS os temas do carsaimz/xcoder estão no site: +17 ambientes novos (**Acode Dark**, **Acode Light**, **Glass**, **Glass Dark**, **Bump**, **Bling**, **Moon**, **Atticus**, **Tomyris**, **Menes**, **Obsidian**, **Ember**, **Dusk**, **Carbon**, **Sandstone**, **Blossom**, **Legacy**) — 38 ambientes no total

## [v2.79.0] — 2026-10-02

### Added

- **ui: "Vamos adicionar mais fontes e uma tela de personalização de temas (visual inteiro), desde cor de letras, fonte, etc. (Gostaria que estudasse Acode ou carsaimz/xcoder e pegasse os temas lá)"** —
- **contas:** NOVA TELA «Personalizar aparência», aberta a partir do seletor de tema no cabeçalho — junta num só ecrã: modo (claro/escuro/sistema), ambiente (agora 21 temas em cartões com nome e swatch duplo claro/escuro), cor de destaque (10) e FONTE do texto (9 opções, cada uma desenhada na própria fonte)
- **desempenho:** arquitectura: `data-font` e `data-look` no `<html>`; o `--font-sans` do Tailwind passa a alimentar-se de `--font-app` (antes apontava para `--font-geist-sans`, variável do template que NUNCA existiu — agora há uma pilha de sistema real por defeito); o script anti-flash do layout também aplica look e fonte guardados antes da hidratação

### Changed

- **ui:** TEMAS DO XCODER: estudámos o Acode e o **carsaimz/xcoder** (o seu fork) e trouxemos 6 temas completos do `preInstalled.js` — **Xcoder** (índigo profundo com destaque roxo), **Aurora** (verde-água luminoso), **Nord**, **Matcha**, **Mocha** e **Sakura** — paletas fiéis ao xcoder; nos modos claro cada tema tem o seu companheiro claro equivalente. São temas COMPLETOS: mudam fundo, cartas, bordas, COR DAS LETRAS e destaque ("visual inteiro")
- **ui:** MAIS FONTES: 8 famílias novas via Google Fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather e Lora) + «Padrão do sistema»; aplica-se a TODO o site (letras, menus, botões) e fica guardada no dispositivo
- **i18n:** i18n: 10 chaves novas (`th.customize`, `th.customizeHint`, `th.font`, `th.fontDefault`, `th.fontHint` + 6 nomes `th.look_xcoder/aurora/nord/matcha/mocha/sakura`) × 8 línguas = 80 entradas
- **api/backend:** sem schema novo; «Reparar schema» NÃO é preciso

## [v2.78.0] — 2026-10-02

### Added

- **cursos:** simplificação: os 3 seletores lado a lado (curso / categoria / trilha) saem do formulário; categoria e trilha continuam VÁLIDAS nos cupões antigos já criados (o servidor continua a respeitá-las), mas deixam de se poder criar novas por aqui
- **cursos:** cartão do cupom passa a mostrar SEMPRE o tipo: «Geral (todos os cursos)», o título do curso ou o rótulo antigo de categoria/trilha — o admin vê de relance a que serve cada cupom

### Changed

- **cursos: "Cupons deve ser 2 tipos: gerais e de cursos específicos"** — o formulário de cupons do admin passa a ter um seletor «Tipo de cupom» com 2 opções: **Geral (todos os cursos)** — vale para qualquer compra — e **Curso específico** — ao escolher este tipo aparece o seletor do curso e o cupom só vale nesse curso (obrigatório)
- **pagamentos:** servidor já garantia a validação correcta (cupão sem restrição = vale para tudo; com `course_id` = só no curso certo) — nenhuma alteração de API ou schema
- **pagamentos:** i18n: 4 chaves novas (`ad.couponType` / `ad.couponTypeGeneral` / `ad.couponTypeCourse` / `ad.couponPickCourse`) × 8 línguas = 32 entradas

## [v2.77.0] — 2026-10-02

### Added

- **cursos: "Deve ser possível editar slugs (posts e cursos)"** — novo campo «Endereço público (slug)» no editor de cursos (formador), no diálogo de edição de cursos (admin) e no diálogo de posts (admin); mostra a pré-visualização do link público (`/c/…` ou `/b/…`) e avisa que alterar o slug muda o link partilhado

### Changed

- **api/backend:** servidor já normaliza e garante unicidade (`ensureUniqueSlug` da v2.7, agora também sobre o valor editado, excluindo o próprio id); campo vazio = gera a partir do título
- **i18n:** i18n: 3 chaves novas (`sl.label` / `sl.ph` / `sl.hint`) × 8 línguas = 24 entradas
- **api/backend:** sem schema novo; «Reparar schema» NÃO é preciso

### Fixed

- **testes:** correcção associada: o editor de cursos e o diálogo de posts REGENERAVAM o slug a cada gravação (título + sufixo aleatório) — o link público `/c/[slug]` e `/b/[slug]` mudava sozinho a cada «Guardar»; agora o slug do formulário é preservado e o estado sincroniza com o slug FINAL do servidor (que só sufixa -2/-3 em colisão)

## [v2.76.3] — 2026-10-02

### Added

- **i18n:** sem schema novo e sem chaves i18n novas; «Reparar schema» NÃO é preciso

### Changed

- **pesquisa:** o SITE PÚBLICO mantém a pesquisa intacta (barra lateral com CommandPalette `buttonless` no header-rodapé) — só as áreas autenticadas perdem o botão
- **geral:** nas áreas logadas os atalhos ⌘K e `/` deixam de abrir a paleta (não há instância montada; no site público continuam a funcionar)

### Removed

- **anúncios e parcerias:** alteração: **"Tire botão de pesquisa nas áreas autenticadas"** — o botão de pesquisa (lupa / ⌘K) do header das áreas logadas (aluno, formador, admin, organização, parceiro) foi REMOVIDO; o header fica agora com tema · idioma · notificações · perfil

## [v2.76.2] — 2026-10-02

### Added

- **desktop:** melhoria: **"botões, em todo lugar, que estejam 1 a frente de outro, fiquem 1 encima/embaixo de outro (a menos que sejam pequenos demais para caber os 2 na largura de telas menores)"** — 46 fileiras de botões em 17 ficheiros ganharam `flex-wrap` (detetadas por scripts/find-button-rows.mjs): quando os botões CABEM lado a lado ficam como estão (a exceção pedida — p.ex. botões-ícone); quando NÃO cabem no ecrã pequeno passam para a linha de baixo em vez de transbordarem; no desktop NADA muda (flex-wrap só actua quando falta espaço)
- **i18n:** sem schema novo e sem chaves i18n novas; «Reparar schema» NÃO é preciso

### Changed

- **android:** melhoria: **"Melhore responsividade na página de notificações (ao invés de botões se alinharem horizontalmente, devem se alinharem verticalmente, um encima de doutro)"** — no telemóvel o cabeçalho da página de notificações empilha: título em cima e os botões («Só não lidas», «Apagar lidas», «Marcar todas como lidas») um por linha com largura total; a partir de `sm:` voltam à linha horizontal; o modal de detalhes também empilha («Abrir link» / «Fechar»)

### Fixed

- **cursos:** exclusões deliberadas: header da área logada (`h-16` de altura fixa — uma quebra de linha aí cortaria o conteúdo e os botões são ícones que cabem sempre) e fileiras só de botões-ícone

## [v2.76.1] — 2026-10-01

### Added

- **i18n: auditoria dinâmica alargada** — `scripts/dynamic-key-audit.ts` agora gera candidatos a partir de `DOCS_TABS` + `TOUR_STEPS` de `docs.tsx` (família `docs.*` composta: secção × índice); uma secção nova sem traduções volta a ser apanhada a cada lote — o buraco nunca mais se repete

### Changed

- **administração:** auditoria: **todas as 238 chaves do hub /docs verificadas nas 8 línguas** (`scripts/audit-docs-keys.py`) — estas 4 eram as ÚNICAS em falta; zero chaves mortas no dict
- **api/backend:** sem schema novo; «Reparar schema» NÃO é preciso

### Fixed

- **certificados: "Ainda há chaves sem traduções: docs.courses.t1/b1, docs.courses.t2/b2"** — o separador `courses` do hub de documentação declara 2 secções (`DOCS_TABS`), mas as 4 chaves `docs.courses.t1/b1/t2/b2` nunca foram criadas nos dicionários → o UI mostrava a chave crua; 4 chaves × 8 línguas = **32 entradas adicionadas** (t1: o que cada guia mostra · b1: categoria, carga horária, aulas, alunos, avaliação, preço, formador, nível e certificado · t2: como usar · b2: abrir, expandir o cartão, «Ver curso» e pesquisa)

## [v2.76.0] — 2026-10-01

### Removed

- **cursos: "botão de minimizar (–) não funciona"** — minimizar foi REMOVIDO conforme o pedido ("que ele feche janela de vez, assim como faz botão X"): o «–» agora FECHA a janela de vez (igual ao X do FAB); antes, com a janela nunca arrastada, a altura vinha da classe h-[28rem] e o «–» só escondia o conteúdo (ficava uma casca vazia do mesmo tamanho — parecia não funcionar); estado `minimized` eliminado (código morto)

### Fixed

- **cursos: "Sempre que clico em 'Marcar como concluída' em qualquer aula aparece: duplicate key value violates unique constraint lesson_progress_lesson_id_user_id_key"** — o upsert do /api/data era feito SEM alvo de conflito, por isso o PostgREST usava a chave primária (id) e tentava INSERT; como o heartbeat já cria a linha de progresso ao abrir a aula, o índice único (lesson_id, user_id) violava-se SEMPRE; agora o upsert conflige por (lesson_id, user_id) — padrão por tabela no servidor (UPSERT_CONFLICTS) + conflito explícito enviado pelo cliente; voltar a clicar numa aula concluída também já não falha (actualiza completed_at) e a gamificação continua idempotente (add_points é uma vez por utilizador+lição)
- **testes:** sem schema novo e sem chaves i18n novas (correcção 100% servidor + widget); «Reparar schema» NÃO é preciso para esta versão

## [v2.75.1] — 2026-10-01

### Removed

- **navegação: "FAB já se arrasta, mas janela nem aparece mais"** — a v2.74 adicionou `relative` ao contentor da janela que já tinha `fixed`; no Tailwind v4 `.relative` é emitido DEPOIS de `.fixed` no CSS compilado e, com especificidade igual, `position: relative` GANHAVA — a janela deixava de estar fixa ao ecrã e caía no fluxo da página (depois do rodapé, fora do viewport). `relative` removido: `position: fixed` já é um elemento posicionado e ancora os filhos absolutos (pegas de resize) na mesma — verificado na ordem real das utilities no código do Tailwind v4

### Fixed

- **ui:** pegas de redimensionar agora clampam SEMPRE (arrastar a pega esquerda para dentro podia gravar largura/altura negativas no `localStorage` — CSS inválido e estado corrompido)
- **ui:** gesto cancelado (`pointercancel`) também encerra arrastos do botão/janela/pegas — sem listeners presos

## [v2.75.0] — 2026-10-01

### Changed

- **contas: escritas auto-reparáveis (defesa em profundidade)** — se qualquer insert/update/upsert inclui uma coluna que ainda não existe na BD, o `/api/data` repete a escrita SEM essa coluna em vez de bloquear o utilizador (aviso no log do servidor); o payload original nunca é mutado; depois de aplicar o schema, o campo volta a persistir normalmente — nenhuma escrita da aplicação volta a ficar bloqueada por drift de schema
- **administração: auditoria de drift de colunas (fica no repo)** — `scripts/audit-schema-columns.py` cruza as colunas aceites por `/api/data` (63 tabelas) com as colunas REAIS do `schema.sql` (create + alters); na 1.ª corrida apanhou exatamente esta falha; agora devolve 0 em falta e corre a cada lote, como a auditoria de chaves dinâmicas

### Fixed

- **cursos: formador não conseguia adicionar aula (pedido: "coluna subtitles não existe na lessons")** — o código envia `subtitles` (legendas: array de {lang,label,src}) mas a coluna nunca existiu na tabela `lessons` do Supabase → PostgREST devolvia PGRST204 e a aula não era gravada; `supabase/schema.sql` agora cria a coluna (`subtitles jsonb`, mais `is_preview`, `scheduled_at`, `live_url`, `module_name` por segurança, todas idempotentes) e o marcador "Schema version" passou a 2.75 — **APLICA «Reparar schema» no painel admin (Base de dados) ou corre `download/carsai-lms-migracao-subtitles-aulas.sql` no SQL Editor para activar as legendas**
- **testes:** migração standalone `supabase/migracoes/2026-10-01-adiciona-subtitles-aulas.sql` (idempotente) + cópia em `download/carsai-lms-migracao-subtitles-aulas.sql`; sem chaves i18n novas (correcção 100% servidor)

## [v2.74.0] — 2026-10-01

### Changed

- **cursos: botão flutuante ARRASTÁVEL (pedido: "botão devia ser possível arrastar, pois acaba cobrindo outros botões")** — arrastar com rato ou toque (pointer events); ao largar encosta-se à borda vertical mais próxima (íman) para nunca cobrir conteúdo; a posição fica guardada no dispositivo (`localStorage`); toque curto continua a abrir/fechar
- **android: janela do chat livre (pedido: "janela devia ser arrastada, minimizada e maximizada livremente")** — arrastar pelo cabeçalho (funciona minimizada também), redimensionar pelas 2 pegas dos cantos inferiores (mín. 280×320), botões minimizar (fica só a barra do título) e maximizar (ocupa o ecrã), posição/tamanho guardados; no mobile funciona igual (mudar posição e tamanho); posição reposiciona-se automaticamente em rotação/redimensionamento do ecrã; foco automático no campo só em dispositivos com rato
- **gamificação: ferramentas em tempo real (dados públicos, sem chave de API)** — câmbio do dia USD/EUR/GBP/ZAR/BRL → MZN (open.er-api.com), meteorologia actual de qualquer cidade com máx/mín (Open-Meteo + geocodificação Open-Meteo/Nominatim/OSM, Maputo por omissão), conhecimento geral (Wikipédia PT com fallback DuckDuckGo Instant Answer); detectadas por intenção na pergunta, corridas em paralelo com timeout e nunca falham o chat; o bot cita a fonte e diz que os dados são de agora
- **geral:** 2 novas sugestões rápidas que mostram as ferramentas — «Como está o tempo em Maputo?» e «Quanto está o dólar em meticais?»
- **i18n:** i18n — +6 chaves `cb.*` × 8 línguas (48 entradas); i18n-check 0 em falta (3088 chaves PT); key-usage-check 0 em falta; sem schema novo

## [v2.73.0] — 2026-10-01

### Changed

- **administração: filtro «Só não lidas»** — na caixa de entrada de notificações (estudante, formador e admin) — alterna a lista para mostrar apenas as não lidas, com estado vazio dedicado «Tudo lido»; etiqueta escondida em ecrãs muito estreitos para não partir o cabeçalho
- **i18n:** i18n — +7 chaves × 8 línguas (56 entradas); i18n-check 0 em falta (3082 chaves PT); key-usage-check 0 em falta; auditoria dinâmica 0 em falta

### Fixed

- **pagamentos: chaves dinâmicas sem tradução (pedido: "ainda há chaves sem traduções, ex: nf.type.friend_request")** — novo script de auditoria `scripts/dynamic-key-audit.ts` cruza TODAS as famílias dinâmicas t(`…`) com os valores REAIS emitidos pelo código; 5 chaves em falta corrigidas × 8 línguas (40 entradas): `nf.type.friend_request`, `nf.type.friend_accepted` e `nf.type.group` (notificações do módulo social), `r.partner` (conversas com parceiros) e `s.confirmed` (pagamentos/doações confirmadas — apareciam a chave crua nos relatórios)
- **notificações:** selos das notificações sociais com COR própria — pedidos de amizade (azul céu) e grupos (índigo), em vez do estilo neutro

## [v2.72.0] — 2026-10-01

### Added

- **cursos: modo leitura offline (item do backlog)** — as aulas de TEXTO podem ser guardadas no dispositivo: botão «Guardar offline» na aula (verde quando já guardada, toque de novo para remover); nova página «Leitura offline» na área do estudante com a lista das aulas guardadas (curso, título, data), contagem, leitor do conteúdo e remoção; guarda no `localStorage` (máx. 20 aulas, protege contra quota); faixa âmbar «Sem ligação» no cabeçalho das áreas sempre que o dispositivo fica offline, a apontar para as aulas guardadas; página /offline.html passa a mencionar as aulas guardadas
- **cursos:** `student.tsx` exporta `readOfflineLessons`/`writeOfflineLessons`/`OfflineLesson` (partilhados com a nova vista); `app-root` regista a rota `student/offline` + item «Leitura offline» na sidebar do estudante; `area-shell` ganha detector online/offline

### Changed

- **i18n:** i18n — +11 chaves `off.*` × 8 línguas (88 entradas); i18n-check 0 em falta (3075 chaves PT)
- **comunidade:** sw.js — `SHELL_CACHE`/`STATIC_CACHE` v2 → v3 (a activação apaga versões antigas); comentário actualizado

### Removed

- **android: imagens preview "que ainda aparecem" (esclarecido e tratado)** — verificação exaustiva: o ambiente e o repositório têm ZERO imagens (a pasta download só tem README + SQL); o que persistia era a CACHE do service worker no telemóvel (caches v2 com páginas antigas); caches v2 → **v3**: na próxima visita TODAS as páginas antigas em cache são apagadas automaticamente (o histórico de tags antigas no GitHub ≤ v2.50 continua a mostrá-las se aberto — isso é histórico do git, não ficheiros vivos)

### Quality

- **android:** bump 2.72.0 (android-versionCode 27200) — sem alterações de schema

## [v2.71.0] — 2026-10-01

### Changed

- **i18n:** auditoria i18n re-verificada — `i18n-check` 0 em falta (3064 chaves PT) e `key-usage-check` 0 em falta (2463 usos estáticos + 95 dinâmicos); famílias dinâmicas (`s.*`, `r.*`, `shop.kind_*`, `th.look_*`, `wd.kind_*`, `st.*`, `lv.*`, `lty.*`, `nf.type.*`) todas cobertas

### Fixed

- **cursos: tabelas esticavam a página (pedido: "aulas do tipo texto/HTML quando têm algo como tabela acaba esticando página")** — o `RichContent` (aulas, descrições de trabalhos, materiais, previews públicos) passa a embrulhar cada `<table>` num `.table-wrap` com `overflow-x: auto` e `max-width: 100%`: a tabela rola DENTRO do próprio bloco (scroll horizontal) em vez de empurrar o layout inteiro; imagens/vídeos limitados a 100%, iframe com `max-width: 100%`, células com `overflow-wrap: break-word`
- **administração: chave `nf.type.error` em falta (pedido: "assunto de chaves ainda está decorrendo, vi umas chaves com nf.*")** — notificações de levantamento de ganhos REJEITADO usavam o tipo `error`, que não existia no dicionário: o selo mostrava o texto cru "nf.type.error"; adicionado ×8 línguas (PT "Erro", EN/ES "Error", FR "Erreur", DE "Fehler", AR "خطأ", SW "Hitilafu", ZH "错误") e o painel do estudante ganhou um selo vermelho próprio para o tipo

### Quality

- **android:** bump 2.71.0 (android-versionCode 27100) — sem alterações de schema

## [v2.70.0] — 2026-10-01

### Changed

- **android: barra de estado acompanha o tema** — a ponte nativa (`native-bridge.tsx`) aplica `styleLightContent()` + fundo `#1c1917` no tema escuro e `styleDefault()` + fundo `#ffffff` no tema claro, reagindo às trocas de tema (MutationObserver no `.dark` do `<html>`)

### Fixed

- **cursos: causa raiz (nativa)** — o config.xml não tinha NENHUMA preferência da StatusBar; o plugin cordova-plugin-statusbar usa `overlaysWebView=true` por predefinição, a WebView desenhava o conteúdo POR TRÁS da barra de estado (em Android 15/SDK 35, edge-to-edge) e o cabeçalho aparecia cortado
- **android: preferências nativas novas** — `StatusBarOverlaysWebView=false` (a WebView passa a começar ABAIXO da barra de estado) + `StatusBarBackgroundColor=#1c1917` (fundo do tema escuro) + `StatusBarStyle=lightcontent` (ícones claros); aplica-se no próximo APK (Actions)
- **testes: correcção web (defesa em profundidade, efeito IMEDIATO sem novo APK)** — `viewportFit: "cover"` no viewport da plataforma web + `pt-[env(safe-area-inset-top)]` nos DOIS cabeçalhos (público e áreas autenticadas); nos dispositivos com edge-to-edge ou notch, o cabeçalho recebe o respiro real da barra de estado; em browsers desktop o inset é 0 (layout inalterado) — como a app carrega a plataforma web de produção, a correcção chega a APK existentes com o deploy
- **testes:** sem alterações de schema, sem chaves i18n novas (correcção visual)

### Quality

- **android:** bump 2.70.0 (android-versionCode 27000)

## [v2.69.0] — 2026-09-30

### Added

- **certificados: exportação de matrículas/progresso por curso (X-1, pedido do roadmap)** — nova op `instructor_course_students` (só o dono do curso ou admin) devolve a lista por aluno: nome, e-mail, data de inscrição, progresso, conclusão + data, tentativas de quiz, melhor nota e certificado emitido (serial); no Relatório do formador, cada curso ganha um botão "CSV" com spinner por linha que descarrega `carsai-<curso>-alunos.csv` (BOM UTF-8, `;`)
- **i18n: pesquisa na documentação (X-2)** — o hub /docs ganha uma caixa de pesquisa que procura em TODOS os títulos e corpos das 97 secções no idioma activo, ignorando acentos (mesma técnica da FAQ); resultados com excerto, número da secção e guia de origem; clicar abre a página do guia e rola suavemente até à secção; cada secção passou a ter âncora (`docs-sec-<guia>-<n>`) — funciona também por hash (`#docs-sec-…`) para deep-links
- **anúncios e parcerias: playbook do parceiro em PDF (X-5)** — novo cartão "Playbook (PDF)" no dashboard do parceiro abre uma página imprimível com as 12 secções do guia do parceiro (boas práticas de anúncios) gerada da documentação oficial ×8 línguas, com data de geração e "Imprimir / Guardar como PDF" (o `@media print` esconde o cromo da app)

### Changed

- **cursos: dica da documentação no painel (X-3)** — o formador SEM cursos vê no dashboard um cartão de boas-vindas com atalho directo ao tutorial "Criar o seu primeiro curso" (secção 5 do guia do formador, aberto por âncora); dispensável ("Não mostrar novamente" guardado em localStorage)
- **cursos:** `/api/views` — op `instructor_course_students` com validação de posse (curso do próprio formador; admin pode consultar por `instructor_id`), curso desconhecido devolve lista vazia (sem fuga de dados)
- **cursos:** i18n — +27 chaves × 8 línguas (216 novas): tipos de notificação ×6, `ads.format`, pesquisa docs ×2, dica do formador ×4, playbook ×5, CSV por curso ×9; i18n-check 0 em falta (3063 chaves PT)

### Fixed

- **anúncios e parcerias: verificação de chaves i18n (pedido: "cheque chaves, principalmente nas notificações")** — novo verificador `scripts/key-usage-check.ts` cruza TODAS as chaves `t('…')` usadas no código com o dicionário; encontrou e corrigiu as em falta: `nf.type.digest/ads/totp/profiles/mention/calendar` (os selos dos tipos de notificação novos apareciam como texto cru, ex. "nf.type.digest") e `ads.format` (cabeçalho do CSV de exportação do admin); auditoria das famílias dinâmicas (`s.*`, `r.*`, `shop.kind_*`, `th.look_*`, `wd.kind_*`, `st.*`, `lv.*`, `lty.*`) confirmou 100% cobertas

### Quality

- **android:** bump 2.69.0 (android-versionCode 26900) — sem alterações de schema

## [v2.68.0] — 2026-09-30

### Added

- **administração: gestão da equipa do projecto (W-2)** — nova tabela `team_members` (nome, cargo, bio, foto, e-mail, website, LinkedIn, GitHub, X, Instagram, ordem, visível) com RLS (leitura pública, escrita admin); novo cartão "Equipa do projecto" no admin (CRUD com upload de foto e redes sociais); nova secção EQUIPA na página Sobre com cartões (avatar/iniciais) e botões sociais — escondida quando vazia
- **certificados: FAQ pesquisável (W-3)** — nova página pública /faq com 21 perguntas em 7 categorias (conta e acesso, cursos e estudo, pagamentos e VIP, certificados, comunidade, parceiros e patrocínio, apps/segurança/apoio): pesquisa no cliente que ignora acentos, chips de categoria com contagens, respostas em acordeão e CTA de apoio; navegação no rodapé e sidebar, sitemap e meta SEO

### Changed

- **anúncios e parcerias: duração da intersticial (W-1)** — a intersticial de ecrã inteiro passa a ter CONTAGEM: o botão de fechar (e o fecho pelo fundo) só aparece no fim do timer; chip "Fechar em {n}s" mostra os segundos restantes; a duração é por anúncio (`ads.close_after`, predefinição 10 s, 0 = imediato, 10–15 s recomendado) com o campo "Segundos até fechar" no editor do admin E do parceiro; selo com `aria-live` para leitores de ecrã
- **cursos: DOCUMENTAÇÃO EXAUSTIVA (pedido: "informação completa sobre a plataforma, cada área, cada funcionalidade, cada ferramenta, instruções/tutoriais completos para tudo o que os utilizadores precisam saber")** — as guias crescem de 72 para 97 secções: plataforma +5 (área do estudante, área do formador, instituições/patrocinadores/parceiros, FAQ e apoio, equipa e transparência), estudante +4 (tutorial calendário/WebCal, tutorial caderno/Q&A/avaliações, pódio/desafios/metas, perfil/VIP/preferências), formador +5 (tutorial sílabas e módulos, tutorial backup e duplicação, trabalhos e rubricas, relatórios por aula, venda de materiais), institucional +2 (tutorial criar organização, desafios de turma), patrocinador +2 (tutorial tornar-se patrocinador, reconhecimento e relatórios), parceiro +2 (tutorial da candidatura ao 1.º anúncio, duração da intersticial e boas práticas), doações +1 (doar passo a passo), ferramentas +1 (fluxo de estudo recomendado), funcionalidades +3 (FAQ, equipa e transparência, novidades e versões) — corpos multi-linha viram passos numerados
- **anúncios e parcerias:** schema v2.68 — `ads.close_after` integer (predefinição 10, check 0–60) + tabela `team_members` com RLS; aplica-se com "Reparar schema" após o deploy (busca o SQL do repo)
- **anúncios e parcerias:** `/api/data` — `team_members` na whitelist (escrita só admin) e `close_after` na whitelist de colunas de `ads`
- **ui:** AdSlot — estado `closeIn` (intervalo de 1 s) porta o botão X e o clique no fundo; os editores persistem `close_after` (limite 0–60)
- **cursos:** i18n — +87 chaves × 8 línguas (secções docs ×50 + equipa ×16 + FAQ ×20 + timer dos anúncios ×3…); o conteúdo do FAQ vive em `src/lib/i18n/faq-data.ts` (objectos por língua, fallback PT); i18n-check 0 em falta

### Removed

- **api/backend:** higiene do repositório — ficheiros de log acidentais `3111`/`3222` removidos do git e a pasta local legada `upload/` (backup PHP antigo com imagens) limpa; o repositório em si tem ZERO imagens de pré-visualização (verificado em main e em todas as branches remotas)

### Fixed

- **contas: declarações da AuthPage reparadas** — três declarações `useState` corrompidas (`const ode, setMode]`, `const faStep`, `const faCode`) partilhavam a compilação; restauradas para `const [mode, setMode]`, `const [mfaStep, setMfaStep]`, `const [mfaCode, setMfaCode]`

### Quality

- **android:** bump 2.68.0 (android-versionCode 26800)

## [v2.67.0] — 2026-09-30

### Added

- **anúncios e parcerias: relatório mensal do parceiro por e-mail (V-1)** — o cron `partner-ad-report` ganha `?mode=monthly` (dia 1 de cada mês, 07:30 UTC): janela = mês anterior COMPLETO delimitado (gte+lte), e-mail SMTP com a TABELA completa do mês (anúncio, impressões, cliques, CTR + TOTAL + valor simulado CPM 50 MT), notificação interna com dedupe próprio e Web Push; nova preferência "Mensal (só o resumo do mês)" em `user_prefs.ad_report_freq` (daily = tudo · weekly = semanal+mensal · monthly = só mensal · off = nada); entrada nova no vercel.json
- **testes: segmentação por categoria com múltiplas selecções visuais (V-2)** — além dos chips, o editor do parceiro E do admin ganham uma grelha de CHECKBOXES das categorias existentes (2 colunas, scroll, teste visual claro); o `ad_stats` do servidor passa a devolver `target_categories` por anúncio e o RANKING do parceiro mostra as categorias-alvo de cada anúncio (pré-visualização por categoria); o admin também vê as categorias no cartão de cada anúncio
- **certificados: guia por curso em /docs (V-4)** — novo tab "Guia por curso" na documentação: lista VIVA gerada do catálogo (`courses_public`), com cartão expansível por curso (descrição completa, formador, nível, carga horária, nº de aulas, estudantes, avaliação, preço/gratuito e selo "Certificado com verificação pública") e botão "Ver curso" para o detail; 2 secções estáticas explicam o guia + requisitos/certificado
- **certificados: DOCUMENTAÇÃO PROFUNDA (pedido "cada área, cada recurso, cada benefício, cada ferramenta, cada funcionalidade, tutoriais ou instruções para cada tipo de utilizador")** — as 9 guias existentes passam de 3-4 para 5-10 secções cada (52 secções no total): passos numerados de tutorial para criar conta, inscrever-se, chegar ao certificado, criar o primeiro curso (formador), contas de organização e inscrição em massa, tornar-se patrocinador, planos/formatos/segmentação/A-B/moderação do parceiro; documentação FERRAMENTA a ferrAMENTA (Pomodoro, flashcards, notas, checklist, conversor+calculadora, verificação de certificados); benefícios VIP, doação transparente, mensagens/grupos, gamificação, apps, idiomas/segurança; corpos com várias linhas são renderizados como PASSOS numerados por um novo componente `DocsBody`
- **anúncios e parcerias:** cron `partner-ad-report` — modo `monthly` com janela delimitada (`buildPartnerReport` ganha `untilDay` com lte) + tabela HTML no e-mail mensal; sem schema novo este lote (sem "Reparar schema" necessário)

### Changed

- **anúncios e parcerias: tour guiado da documentação (V-5)** — na primeira visita ao hub /docs, um passeio de 5 passos realça os cartões principais (plataforma → estudante → formador → parceiro → funcionalidades) com anel laranja + cartão flutuante ("Passo n de 5") e botões Seguinte/Saltar; guardado em `localStorage` (`docs_tour_done`)
- **api/backend:** `/api/data` — `ad_stats` passa a devolver `target_categories` no select e no `perAd`
- **cursos:** i18n — +98 chaves × 8 línguas (repFreqMonthly + docs.courses ×10 + tour ×9 + secções novas das 9 guias ×78); corpos com `\n` viram passos numerados; i18n-check 0 em falta (2949 chaves PT)

### Removed

- **testes: significância A/B também no admin (V-3)** — `abSignificance` exportada do parceiro e reusada no `AdsAdmin`: cada anúncio com variantes mostra as letras A/B/C… com CTR, coroa do vencedor e o PONTO verde/apagado de significância (p < 0,05, mínimo 100 impressões por variante — mesma fórmula do parceiro); o admin deixa de estar cego às conclusões do teste

### Quality

- **android:** bump 2.67.0 (android-versionCode 26700)

## [v2.66.0] — 2026-09-30

### Added

- **anúncios e parcerias: relatório mensal em CSV (U-2, pedido)** — ao lado de "Imprimir / Guardar PDF", o cartão do relatório mensal ganha o botão "CSV" que exporta a série diária do mês escolhido (dia, impressões, cliques, CTR) mais uma linha TOTAL para `carsai-ads-mensal-<AAAA-MM>.csv` (BOM + ';' como as outras exportações)
- **cursos: segmentação por categoria de curso/página (U-3, pedido)** — nova coluna `ads.target_categories` (nomes de categorias separados por vírgula, sem maiúsculas/minúsculas, vazio = todas as páginas); o AdSlot aceita a prop `category` — o catálogo (`courses_top`, `courses_between`) passa a categoria activa do filtro e o blog (`blog_top`, `blog_between_posts`) a categoria seleccionada; página SEM categoria nunca serve anúncio restrito por categoria; o editor do parceiro E do admin ganham o campo "Categorias" com chips clicáveis das categorias existentes; a pré-visualização segmentada ganha a 4.ª dimensão (categoria da página) e o CSV do admin passa a incluir a coluna
- **anúncios e parcerias: pré-visualização na app nativa (U-4, pedido)** — o editor do parceiro e do admin ganham a alternância Navegador/App nativa acima da pré-visualização: "App nativa" renderiza o criativo (e as variantes A/B) dentro de uma moldura de telemóvel com barra de estado Android, tal como aparece no APK; a dica muda em conformidade
- **anúncios e parcerias:** `/api/data` — ALLOWED de `ads` alargado (`target_categories`); `matchesTargeting` ganha o parâmetro `category` (5.º) e `matchesSim` a 5.ª dimensão ('*' salta, vazio = página sem categoria)
- **documentação e suporte:** link no rodapé + entrada no sitemap + STATIC_META para `/docs`; novo componente `DocsPage` (`src/components/views/docs.tsx`) ligado ao router (`case 'docs'`)

### Changed

- **certificados: nota também no PDF do certificado de curso (U-5, pedido)** — o certificado imprimível do curso (`/certificate/course/<serial>`) mostra agora a CARGA HORÁRIA e a NOTA FINAL do estudante quando o opt-in `show_grades_on_verify` do formador está activo (mesma fonte da verificação pública)
- **anúncios e parcerias:** schema v2.66 (idempotente, via "Reparar schema"): `ads.target_categories` (text, default ''); cabeçalho com `-- Schema version: 2.66`
- **i18n:** i18n — +95 chaves × 8 línguas (selos/campos do U ×10 + docs hub/cartões/secções ×85); i18n-check 0 em falta (2851 chaves PT)

### Removed

- **testes: relatório de significância A/B (U-1, pedido)** — o ranking do parceiro mostra, por variante B…E, se a diferença de CTR face ao criativo A é estatisticamente significativa: teste z bicaudal com proporção combinada (p < 0,05), só se pronuncia quando AMBAS as variantes têm ≥ 100 impressões (abaixo disso o selo fica escondido para não ler ruído); selos verde "A/B: significativo" / apagado "A/B: não significativo" ao lado da letra e da coroa do vencedor

### Fixed

- **anúncios e parcerias: secção de documentação completa (/docs)** — novo hub público de Documentação com 9 guias completos por audiência: Visão geral (pública), Estudante, Formador, Institucional, Patrocinador, Parceiro (anúncios), Doações, Ferramentas de estudo e Funcionalidades — tudo o que a plataforma tem a oferecer; sidebar fixa de navegação, deep-links (`/docs?tab=student`, `/docs?tab=partner`, …), secções numeradas por guia (3-4 cada), CTA de contacto/doação no fim; ligado no rodapé (coluna Plataforma) e no sitemap; meta SEO para /docs

### Quality

- **android:** bump 2.66.0 (android-versionCode 26600)

## [v2.65.0] — 2026-09-30

### Added

- **anúncios e parcerias: segmentação de anúncios por dispositivo/plataforma (T-1, pedido)** — nova coluna `ads.target_device` (vazio = todos os dispositivos, `native` = só na app Android via Cordova, `web` = só no navegador); o AdSlot detecta a plataforma e só serve anúncios que correspondam; o editor do parceiro e do admin ganham o selector "Dispositivo" na secção de segmentação
- **pagamentos: relatório mensal do parceiro em PDF (T-2, pedido)** — novo cartão no Parceiro → Anúncios: escolhe qualquer um dos últimos 6 meses e obtém um resumo imprimível (o `ad_stats` do `/api/data` aceita agora `payload.month = 'AAAA-MM'` e devolve a série diária do mês, totais e ranking por anúncio a partir dos baldes `ad_stats_daily`) — gráfico diário (impressões + cliques), totais com CTR, tabela por anúncio e valor simulado (CPM 50 MT); "Imprimir / Guardar PDF" imprime SÓ a área do relatório (CSS de impressão partilhado com a factura via `body[data-print-target]`)
- **anúncios e parcerias: pré-visualização segmentada (T-3, pedido)** — antes de submeter, o parceiro/admin simula "o que vê um visitante": escolhe o idioma (os 8 ou QUALQUER), o país (2 letras, vazio = desconhecido) e o dispositivo (qualquer/nativo/web); a simulação espelha as regras do AdSlot (novo `matchesSim` exportado) e mostra o veredicto verde "Este visitante VERIA o anúncio" ou âmbar "NÃO veria"
- **certificados: verificação pública do certificado com dados do curso (T-5, pedido)** — quando o formador/admin activa o novo opt-in ("Mostrar carga horária e nota na verificação pública" nos dois editores de curso), a `/verify/<serial>` mostra também a CARGA HORÁRIA do curso (horas declaradas) e a NOTA FINAL do estudante (média da MELHOR tentativa de cada quiz); sem opt-in a página fica como estava — nada vaza
- **cursos:** `/api/data` — ALLOWED de `ads` alargado (`target_device`), ALLOWED de `courses` alargado (`show_grades_on_verify`); `ad_stats` ganha o bloco opcional `month` (série/totais/perAd do mês escolhido)
- **anúncios e parcerias: segmentação de anúncios por idioma/país (S-1, pedido)** — novas colunas `ads.target_langs`/`ads.target_countries` (listas separadas por vírgula; VAZIO = servir a todos); o AdSlot compara com o idioma da interface e com o país do visitante (novo `/api/geo` lê `x-vercel-ip-country`/`cf-ipcountry`, cache por sessão) e só serve anúncios que correspondam — país desconhecido só vê anúncios SEM filtro de país; o editor do parceiro E do admin ganham a secção "Segmentação de anúncios" com os dois campos e dicas
- **anúncios e parcerias: limite de frequência da intersticial (S-2, pedido)** — nova coluna `ads.frequency_cap` (predefinição 3, 0 = sem limite): no máximo N intersticiais por utilizador/dia, contados no dispositivo por anúncio+dia — "respiro" estilo AdSense; campo "Limite diário da intersticial" no editor do parceiro/admin
- **api/backend:** novo endpoint `/api/geo` (país do visitante a partir dos headers da Vercel; sem header devolve vazio — comportamento degradado honesto)

### Changed

- **anúncios e parcerias: limite de frequência também em banner/nativo (T-4, pedido)** — o `ads.frequency_cap` passa a aplicar-se ao FORMATO do próprio anúncio: banner e nativo contam impressões/dia no dispositivo (`ad_fmt_<id>_<data>`) e deixam de ser servidos ao atingir o cap; a intersticial mantém o seu gating de sessão+dia; normalização idempotente converte o default antigo (3) dos banner/nativo para 0 (sem limite) e o default da coluna passa a 0 — o limite diário é agora opt-in no editor (rótulos/dicas actualizados ×8)
- **cursos:** schema v2.65 (idempotente, via "Reparar schema"): `ads.target_device` (check in ('','native','web')), `courses.show_grades_on_verify` (boolean, default false), normalização do `frequency_cap` + default 0; cabeçalho do schema.sql com `-- Schema version: 2.65`
- **certificados:** `/api/views` `verify_certificate` — o ramo de curso devolve agora `workload` e `final_grade` (nota só calculada com opt-in, média da melhor tentativa, à prova de falhas)
- **i18n:** i18n — +22 chaves × 8 idiomas (segmentação por dispositivo, pré-visualização segmentada, relatório mensal, dados da verificação) + 2 valores actualizados (freqCap/freqCapHint); i18n-check 0 em falta (2756 chaves PT)
- **anúncios e parcerias: exportação CSV das estatísticas (S-3, pedido)** — parceiro: botão "Exportar CSV" no cartão de estatísticas (série diária com impressões/cliques/CTR por dia) e no ranking (linha por anúncio + linhas A/B… por variante); admin: botão "Exportar CSV" na gestão que descarrega TODA a lista de anúncios (local, formato, estado, impressões, cliques, CTR, meta, variantes, vencedor, segmentação); ficheiros com BOM UTF-8 e `;` (Excel PT amigável)
- **certificados: certificado de curso com QR no PDF (S-5, pedido)** — o botão "Descarregar PDF" do certificado de curso deixa de imprimir a página toda e abre a vista dedicada `/certificate/course/<serial>` (A4 paisagem, cabeçalho CARSAI ACADEMY, nome, curso, data, serial e QR verificável que aponta para `/verify/<serial>`), igual ao certificado de trilha; rota pública
- **anúncios e parcerias:** schema v2.64 (idempotente, via "Reparar schema"): `ads.target_langs`, `ads.target_countries`, `ads.frequency_cap` (check ≥0), `ads.ab_weight` (check ≥1), `ads.winner_variant`; cabeçalho do schema.sql com `-- Schema version: 2.64`
- **anúncios e parcerias:** `/api/data` — colunas ALLOWED de `ads` alargadas (target_langs/target_countries/frequency_cap/ab_weight/winner_variant); `ad_impression`/`ad_click` aceitam variantes 0–19; `ad_stats.perAd` devolve `winner_variant` e até 20 linhas de variante
- **certificados:** i18n — +22 chaves × 8 idiomas (segmentação, cap, CSV, A/B multi, certificado de curso); i18n-check 0 em falta (2734 chaves PT)

### Removed

- **comunidade:** higiene do repo confirmada — as 12 branches `dependabot/*` antigas que ainda tinham as 38 imagens de preview (removidas do main na v2.51) já não existem; o main e todas as branches restantes têm ZERO imagens de preview

### Fixed

- **testes: teste A/B com mais variantes (S-4, pedido)** — o criativo B alargou-se a ATÉ 4 VARIANTES (B…E) com conteúdo, link e PESO próprios + peso relativo do criativo A (`ads.ab_weight`): a distribuição segue a soma dos pesos (ex.: A=2, B=1 serve A 2× mais); o tracking por variante (`variant_stats`) suporta índices 0–19; o ranking mostra as linhas com letras A/B/C… e o botão "Declarar vencedor" fixa `ads.winner_variant` — o AdSlot passa a servir SEMPRE o vencedor (removível)

### Quality

- **android:** bump 2.65.0 (android-versionCode 26500)
- **android:** bump 2.64.0 (android-versionCode 26400)

## [v2.63.0] — 2026-09-29

### Added

- **pagamentos: recibo/factura simulada da campanha (R-2)** — novo cartão no parceiro com o resumo por anúncio (impressões, cliques, CTR e valor simulado = impressões ÷ 1000 × CPM de referência 50 MT) do período seleccionado; botão "Imprimir / Guardar PDF" com CSS de impressão dedicado (só a área do recibo sai no PDF); nota clara: documento simulado, a plataforma NÃO cobra nada
- **testes: teste A/B de criativos (R-3)** — nova coluna `ads.variants`: o editor do parceiro e do admin aceita um criativo B (conteúdo + link opcional); o AdSlot alterna 50/50 entre A e B a cada exibição e o tracking registra a variante exibida em `ads.variant_stats` (escrita só pelo servidor); o ranking do parceiro mostra linhas A/B com impressões, cliques e CTR por variante para comparar

### Changed

- **anúncios e parcerias: preferência do relatório do parceiro (R-1)** — o parceiro escolhe em Parceiro → Anúncios a frequência do relatório: Diário (e semanal), Só semanal ou Desligado; guardado em `user_prefs.ad_report_freq` e respeitado pelo cron `/api/cron/partner-ad-report` (sem linha, comportamento anterior — compatível); a resposta do cron passa a contar `skipped_prefs`
- **anúncios e parcerias: anúncios na app nativa (R-5)** — os links dos anúncios abrem no browser do sistema via InAppBrowser do Cordova quando corrido na app (`openAdLink`), mantendo `window.open` no navegador
- **anúncios e parcerias:** schema (idempotente, via "Reparar schema" — agora alimentado pelo repo): `ads.variants` + `ads.variant_stats` (jsonb), `user_prefs.ad_report_freq` (check daily/weekly/off); cabeçalho do schema.sql com `-- Schema version: 2.63`
- **i18n:** i18n — +27 chaves × 8 idiomas (A/B, recibo, preferência, filtros, fonte do schema); i18n-check 0 em falta

### Fixed

- **anúncios e parcerias: filtros e paginação de denúncias no admin (R-4)** — Admin → Anúncios: filtro por estado (todas/abertas/resolvidas) e por motivo (impróprio/enganoso/spam/outro) + contador com o total do filtro + "Mostrar mais N" (páginas de 20 via `ad_reports_list` paginada com `count: 'exact'`)
- **administração: "Reparar schema" busca o schema do REPO (pedido)** — o `apply_schema` passou a tentar PRIMEIRO o `supabase/schema.sql` do GitHub (branch main; token opcional via `GITHUB_TOKEN`; `SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH` configuráveis) e só usa o bundle do deploy como fallback — o schema aplicado deixa de poder ficar velho; a resposta e o cartão no Admin → BD mostram a FONTE e a VERSÃO aplicada ("Do repositório (GitHub) · v2.63"), e a nova op `schema_info` dá o estado sem escrever nada
- **api/backend: gráficos das analíticas já não desaparecem (pedido "não vejo gráficos")** — a op `analytics` usava `Promise.all` sobre 10 tabelas: UMA tabela em falta (schema parcial) derrubava TODOS os gráficos; agora cada consulta falha isoladamente (`.catch(() => [])`) e a página mostra a causa real quando falha de verdade
- **anúncios e parcerias: denúncia de anúncios e moderação rebentavam (payload filtrado)** — as ops especiais `ad_report`/`ad_report_action`/`ad_stats` liam o payload DEPOIS do filtro ALLOWED: `ad_id`, `reason`, `report_id`, `action` e `period` eram descartados (a denúncia devolvia sempre 400 "ad_id e reason válidos são necessários" e o filtro de período do ranking era ignorado); agora leem o payload cru
- **administração: upsert de preferências já não apisa o digest** — o upsert de `user_prefs` só escreve as preferências que vêm no pedido (guardar a frequência do relatório não rebenta o digest semanal) e o SELECT passa a devolver só as preferências do próprio

### Quality

- **android:** bump 2.63.0 (android-versionCode 26300)

## [v2.62.0] — 2026-09-29

### Added

- **anúncios e parcerias: relatório diário/semanal ao parceiro (Q-2)** — novo cron `/api/cron/partner-ad-report` (diário 05:00 UTC, semanal segundas 06:00 UTC com `?mode=weekly`): impressões, cliques, CTR, top 3 anúncios e alertas de meta atingida por período, entregues como notificação interna (dedupe por parceiro+período), Web Push best-effort e e-mail via SMTP (senão `smtp_not_configured` honesto); `?preview=<userId>` deixa o admin pré-visualizar o relatório de um parceiro sem gravar
- **testes: meta de campanha e orçamento simulado (Q-3)** — nova coluna `ads.impressions_goal`: meta opcional de impressões por anúncio no editor do parceiro E do admin; ao atingir, o anúncio deixa de ser servido automaticamente (a rotação salta-o); a lista do parceiro mostra o progresso (x/meta), selo "Meta atingida" / "Campanha terminada" e um alerta lista as campanhas terminadas; a nota de orçamento simulado explica meta × CPM estimado sem cobrar nada
- **anúncios e parcerias: ranking de anúncios do parceiro (Q-4)** — novo cartão de ranking em Parceiro → Anúncios: impressões, cliques e CTR por anúncio, ordenável por qualquer coluna, com filtro de período (7 dias / 30 dias / todo o período); a op `ad_stats` do servidor passou a devolver linhas `perAd` e respeita `payload.period` via baldes diários
- **anúncios e parcerias:** nova op `ad_report_action` no /api/data (admin): desactivar/apagar/ignorar com auditoria + notificação do parceiro; `ad_reports_list` devolve agora estado do anúncio e autor

### Changed

- **anúncios e parcerias: smoke test do fluxo de anúncios (Q-5)** — `scripts/ads-smoke.mjs <deploy>` valida health + páginas públicas e, com `SMOKE_EMAIL/SMOKE_PASSWORD`, corre o fluxo E2E via API: criar → (admin) aprovar → aparece no local certo → tracking de impressão → denúncia → limpeza; sai com código não-zero em falha (pronto para CI)
- **cursos: slots de anúncio adaptativos (margens por dentro e por fora)** — os banners passam a ter padding interno (`p-3 sm:p-4`) para o texto/HTML nunca tocar nem ser cortado pelas bordas, e todos os slots banner/nativo têm margem externa por defeito (`my-5`) para o anúncio nunca se ligar visualmente às secções vizinhas, em qualquer local (home, cursos, blog, painéis); a pré-visualização do banner espelha o mesmo padding interno
- **i18n:** i18n — +25 chaves × 8 idiomas (goal/campanha/ranking/acções de denúncia); i18n-check 0 em falta
- **anúncios e parcerias:** vercel.json — dois crons novos (partner-ad-report diário + semanal)

### Fixed

- **anúncios e parcerias: acções de moderação sobre denúncias (Q-1)** — cada denúncia aberta em Admin → Anúncios passa a ter acções directas: Desactivar anúncio, Apagar anúncio ou Ignorar; qualquer acção fica auditada na denúncia (status/action/resolved_at/resolved_by) e o parceiro autor é notificado automaticamente (notificação in-app com dedupe por denúncia + e-mail com SMTP activo); as resolvidas continuam visíveis com selo
- **anúncios e parcerias:** schema (idempotente, via "Reparar schema"): `ads.impressions_goal`, `ad_reports.status/action/resolved_at/resolved_by` + índice em status

### Quality

- **android:** bump 2.62.0 (android-versionCode 26200)

## [v2.61.0] — 2026-09-29

### Added

- **anúncios e parcerias: estatísticas de anúncios para o parceiro** — nova tabela `ad_stats_daily` (balde por anúncio/dia) alimentada pelo tracking existente; o painel do parceiro ganha o cartão "Estatísticas dos anúncios" com totais (impressões, cliques, anúncios), CTR e gráfico de barras dos últimos 14 dias (impressões violeta, cliques âmbar, tooltip por dia); o admin vê as mesmas séries de TODOS os anúncios
- **cursos: copiar matrículas ao duplicar curso** — a caixa "em breve" da v2.60 está activa (opt-in): nova operação `copy_enrollments` no servidor (valida autor de AMBOS os cursos, ignora pares já existentes, progresso a zero); o resumo do diálogo passa a mostrar "· n matrículas" e o toast confirma "{n} matrícula(s) copiada(s)"
- **testes: denúncia de anúncios (padrão AdSense)** — rodapé discreto "Reportar" em banner, nativo e intersticial abre um diálogo com motivo (impróprio/enganoso/spam/outro) + nota opcional; nova tabela `ad_reports` (sessão opcional, nota ≤300); o admin vê as denúncias recentes no topo da gestão de anúncios com anúncio, motivo e nota

### Changed

- **anúncios e parcerias: rotação ponderada e agendamento** — o AdSlot já não escolhe só o maior `priority`: sorteio ponderado por peso (priority maior = aparece mais vezes, iguais em sorteio uniforme, estilo AdSense, roda a cada carregamento); o editor do parceiro (e do admin) expõe peso de rotação e período da campanha (início/fim opcional — vazio roda sempre), com o período e o peso visíveis na lista de anúncios do parceiro
- **cursos: pré-visualização do anúncio em contexto real** — componente `AdPreview` partilhado: renderiza o conteúdo real no formato escolhido (banner em faixa, nativo como cartão in-feed, intersticial como miniatura do overlay com fundo escurecido); JS NÃO executa na pré-visualização (mostra o código); disponível no editor do parceiro e do admin

### Fixed

- **api/backend: erro 42710 ao reparar/aplicar o schema** — os 13 `alter table … add constraint … check` do `schema.sql` não eram idempotentes (ex.: `shop_items_stock_check`); agora cada um corre dentro de um bloco `DO $$ … $$` que verifica `pg_constraint` antes de aplicar — reparar o schema NUNCA mais falha com "constraint already exists", no p.sql directo, no SQL Editor ou via Management API
- **anúncios e parcerias: rótulos dos locais de anúncio estavam hardcoded em PT** — `AD_PLACEMENTS` passou a usar chaves i18n (`ads.place*`); os selects e listas do admin e do parceiro respeitam o idioma activo

### Quality

- **segurança:** schema (idempotente, via "Reparar schema"): tabelas novas `ad_stats_daily` (pk ad_id+day) e `ad_reports` (RLS activo, só o servidor acede); 13 constraints em blocos DO idempotentes
- **cursos:** ops novas no /api/data: `ad_stats` (série 14 dias + totais + CTR), `ad_report`, `ad_reports_list` e `copy_enrollments`; tracking grava agora também o balde diário
- **cursos:** i18n — +33 chaves × 8 idiomas (ads.place*/stats*/report*/priorityHint/periodHint/previewHint, co.copyEnrollments/enrollCopied/enrollShort); i18n-check 0 em falta
- **android:** bump 2.61.0 (android-versionCode 26100)

## [v2.60.0] — 2026-09-29

### Added

- **testes: feedback de progresso ao duplicar curso** — a duplicação corre dentro de um diálogo de progresso (curso → módulos → aulas → quizzes) com contagens reais por fase, progresso determinado, resumo "Cópia concluída · n aulas" e fecho automático; as aulas agora copiam ANTES dos quizzes (quiz_id religado por mapa título→novo id); caixa desabilitada "Copiar matrículas (em breve)" marca a opção futura
- **cursos: reordenar módulos inteiros** — cabeçalhos de módulo com pega de arrasto: largar o cabeçalho A sobre o B move TODAS as aulas em conjunto (UI instantânea + operação nova `reorder_modules` no servidor que recalcula o sort_order por módulo; aulas fora de módulo ficam no fim; idempotente)
- **pesquisa: histórico do pódio por categoria** — a secção pública de histórico do pódio ganha filtro de categoria (deep-link `?cat=<id>` suportado) e cada cartão de categoria dentro da app liga ao seu histórico público
- **cursos: formatos de anúncio** — os anúncios ganham a coluna `format`: `banner` (faixa horizontal, predefinido/legado), `native` (cartão in-feed "Conteúdo patrocinado", clicável com rastreio de clique) e `interstitial` (ecrã inteiro que abre ~2,5 s depois de entrar na área, 1×/sessão por local, fecha com X/fundo); o motor de conteúdo interno (html/js/texto/imagem/vídeo) mantém-se

### Changed

- **administração: anexos nas mensagens (DM + grupos)** — clipe no compositor aceita imagens ou ficheiros (pdf/office/zip/txt/csv); imagens são reduzidas no cliente (máx. 1280 px, JPEG 0.75) e seguem como data-URL (zero infra de storage, guarda de ~1,5 MB com aviso claro); os balões mostram miniaturas de imagem (máx. 56 de altura, toque para abrir/descarregar) e fichas 📄 com nome + tamanho + descarregar; o servidor valida cada anexo (prefixo `data:`, ≤1,9 MB, limites de nome/tipo/tamanho) e só permite corpo vazio COM anexo; as prévias das conversas mostram "📎 nome"
- **mensagens: responder com citação (DM + grupos)** — "Responder" no hover de qualquer balão; barra de citação acima do compositor (remetente + excerto, cancelável); a mensagem enviada traz a caixa de citação (borda à esquerda, remetente + excerto de 90 caracteres ou 📎) e clicá-la faz scroll suave até à original com brilho âmbar; o servidor confirma que a mensagem citada pertence à MESMA conversa/grupo
- **cursos: novos locais** — `blog_between_posts` (a cada 4 posts), `blog_in_post` (entre parágrafos, após o 2.º e o 5.º) e `courses_between` (linha inteira a cada 9 cartões de curso); o editor do admin expõe formato + os 10 locais
- **pagamentos: VIP não vê anúncios** — o AdSlot não renderiza nada para sessão VIP (qualquer local, incluindo intersticiais); "Sem anúncios (experiência limpa)" entra como o PRIMEIRO benefício premium
- **anúncios e parcerias: rastreio real de anúncios** — operações `ad_impression`/`ad_click` no servidor (sessão opcional, valores limitados por sanidade) — as colunas de impressões/cliques nunca eram incrementadas
- **pagamentos: planos do parceiro alinhados às capacidades** — free: banner × locais de blog; basic: + native + entre parágrafos/courses_top/home_top; premium: + interstitial + dashboards/home_mid/home_bottom; o editor do parceiro desabilita opções fora do plano com dica e mostra o cartão "O teu plano inclui"; anúncios de parceiro continuam para moderação (created_by + status pending)
- **anúncios e parcerias:** schema (idempotente, via "Reparar schema"): `messages`/`group_messages` + `reply_to` (auto-FK) + `attachment_url/name/type/size`; `ads.format` + `ads_format_check`; `ads_placement_check` alargado com os 3 novos locais
- **cursos:** i18n — +33 chaves × 8 línguas (ads.*, msgs.*, co.dup*/reorderModulesHint, pod.*, prem.bNoAds, pt.*); i18n-check 0 em falta

### Quality

- **android:** bump 2.60.0 (android-versionCode 26000)

## [v2.59.0] — 2026-09-28

### Added

- **mensagens: mensagens: não lidas + pesquisa** — cada conversa mostra um selo verde estilo WhatsApp com o número de mensagens recebidas por ler (`conversations_full` devolve `unread`); abrir a conversa (ou chegar mensagem com ela aberta) marca como lidas por um caminho NOVO de `messages.update` controlado no servidor, que força `sender ≠ eu`, `read_at IS NULL` e participação na conversa — o cliente não consegue marcar mais nada; um campo de pesquisa acima da lista filtra contactos e, a partir de 2 caracteres, pergunta ao servidor (`chat_search`: texto completo nas mensagens das MINHAS conversas, top 30) com resultados clicáveis que abrem a conversa; com a conversa aberta, os balões filtram-se às correspondências com selo "n a mostrar"
- **gamificação: histórico do pódio público** — a página PÚBLICA de ranking ganha a secção "Histórico do pódio" (escondida até existir o primeiro período fechado): selector com TODOS os meses fechados + períodos anuais (marcados "ano") e cartões por categoria com os 3 medalhados e os pontos; reutiliza a vista pública `category_champions` — zero schema novo

### Changed

- **administração: o cartão de reparação mostra o relatório** — "Schema reparado (N OK · M já existiam · K falharam — 1.º erro)" em vez de um sucesso às cegas
- **api/backend:** o `client.ts` deixa de engolir respostas não-JSON — passa a mostrar o código HTTP ou o início do corpo real (HTML limpo) em vez do genérico "Resposta inválida"
- **cursos: estatísticas por aula: tempo real e abandono** — o player envia um heartbeat de 30 s (só com o separador VISÍVEL) que faz upsert de `lesson_progress.time_spent` (coluna int nova, em segundos, aplicada com "Reparar schema" após o deploy); os relatórios do formador passam a mostrar por aula: Iniciadas, Concluídas, Abandono % e Tempo médio (também no CSV), ordenadas por iniciadas
- **cursos: módulos completos** — as aulas do editor são agora ARRASTÁVEIS: larga sobre o cabeçalho de um módulo para mover a aula para lá, larga na zona tracejada "sem módulo" para a retirar (actualização instantânea + toast); os cabeçalhos mostram a duração somada ("4 · 95 min"); o currículo do player mostra o progresso por módulo ("2/5") ao lado de cada cabeçalho
- **api/backend:** schema — UMA coluna nova: `lesson_progress.time_spent int not null default 0` (+ `alter table … add column if not exists` para bases existentes); correr "Reparar schema" UMA vez após o deploy
- **cursos:** i18n — +11 chaves × 8 línguas (msg.searchPh/searchResults/searchNone/filterOn, c.clear, rp.started/abandon/timeAvg, in.moduleMoved/noModule, rank.podHistory); i18n-check 0 em falta

### Fixed

- **documentação e suporte: a acção de reparar schema executava os ~750 KB do `schema.sql` como UM `client.query()`** — qualquer falha (ligação pg recusada, instrução inválida, timeout do Vercel) rebentava fora do handler e o Next devolvia uma página de erro em texto puro; o browser só conseguia mostrar "Resposta inválida", sem pistas
- **administração: execução por instruções** — o SQL é agora dividido em instruções (respeitando blocos `$$` com aspas-dólar, cadeias e comentários) e executado uma a uma com relatório completo: aplicadas / ignoradas (erros "already exists" contam como ignoradas — a reparação fica idempotente) / falhadas com os primeiros 5 erros reais; timeout de ligação de 15 s e um `try/catch` que responde SEMPRE JSON com a causa real (`DB_ERROR: …`)
- **api/backend: via Management API** — recebe o mesmo tratamento por instruções (tecto de 400 instruções para caber no tempo do Vercel)

### Quality

- **android:** bump 2.59.0 (`android-versionCode` 25900)

## [v2.58.0] — 2026-09-28

### Added

- **administração: três páginas distintas em vez de um componente "de estudante"** — `student/messages` renderiza `StudentMessages`, `instructor/messages` renderiza `InstructorMessages` e `admin/messages` renderiza `AdminMessages`; as três partilham um núcleo novo estilo WhatsApp (`src/components/messages/chat-core.tsx`) mas mantêm identidade própria (test ids, títulos role-aware e regras de contactos validadas no servidor)
- **administração: grupos dentro das Mensagens** — um segundo separador lista os teus grupos de estudo do Social (`my_groups`) com avatar de gradiente; abre o grupo para conversar (`group_messages`), toca no cabeçalho para ver a folha de membros (dono da instituição/papel), adiciona membros (pesquisa com as mesmas regras do Social), remove membros ou sai do grupo; "Novo grupo" cria um ali mesmo (`group.create` — regras formador/admin/VIP intactas, erro de VIP visível)
- **administração: clica em qualquer linha de Admin → Notificações → Enviadas** — e abre os detalhes: selo do tipo, título, mensagem COMPLETA (com quebras), destinatário (nome + e-mail ou "todos"), quem enviou, link de destino, estado dos canais com horas (in-app sempre ✓, e-mail/Push com hora de envio ou "não enviada") e a data exacta; as linhas ganham seta e hover

### Changed

- **android: layout estilo WhatsApp** — lista de conversas com avatares, prévia da última mensagem e horas; painel de chat com balões (nome do remetente nos grupos), hora HH:MM em cada balão, separadores de dia (Hoje / Ontem / data), botão voltar no telemóvel, auto-scroll e polling (DM 4 s · grupos 5 s · moderação 6 s); deep-links mantidos: `?c=<conversa>` e agora `?g=<grupo>`
- **administração: moderação como terceiro separador** — a administração conversa E modera na mesma página: o separador de moderação lista TODAS as conversas (`conversations_admin`), abre-as em leitura com botão de apagar mensagem ao passar o rato e botão de apagar conversa no cabeçalho (os mesmos poderes da antiga página `MessagesAdmin`, agora a um separador de distância)
- **administração:** ZERO alterações de schema — os grupos reutilizam `study_groups` / `group_members` / `group_messages` / `group_candidates` e as operações sociais; a moderação reutiliza `conversations_admin`
- **i18n:** i18n — +20 chaves × 8 línguas (msg.tabChats/tabGroups/tabModeration, msg.emptyChats/emptyGroups/selectChat/selectGroup, msg.newGroup/groupName/groupDesc/groupCreated/viewMembers, msg.today/yesterday, nf.detMessage/detSentBy/detChannels/detApp/detNotSent/detSentAt); i18n-check 0 em falta

### Quality

- **android:** bump 2.58.0 (`android-versionCode` 25800)

## [v2.57.0] — 2026-09-28

### Added

- **pagamentos: duplicar curso num clique (Z-1)** — botão "Duplicar curso" em cada cartão de curso em Os meus cursos: copia o curso inteiro (meta, miniatura, preço, nível, idioma) para um NOVO RASCUNHO com todas as aulas por ordem (módulos, legendas, PDFs embutidos, flags de grátis/prévia), quizzes com perguntas e trabalhos com rubricas/prazos — reutilizando a mecânica do backup Y-4 no servidor, sem ficheiro; a prévia única é respeitada (passe do persistLesson); a cópia fica em rascunho até o autor rever e publicar

### Changed

- **cursos: a administração também INICIA conversas** — desde a v2.19 o servidor recusava admins ("a administração modera, não inicia") e a vista de contactos não tinha ramo para admin, por isso o admin do site (que muitas vezes é o formador) via uma lista vazia e, por cima, o texto de estado vazio DO ESTUDANTE a exigir inscrição num curso; `chat_contacts` devolve agora todos os outros utilizadores para admins (limite 300) e o `/api/data` confia na equipa de moderação para conversar com qualquer um
- **i18n:** i18n — +6 chaves × 8 línguas (chat.newConv, chat.newConvInstructor, chat.emptyContactsAdmin, in.duplicate/dupOk/dupEmpty/copyTag) + texto de chat.emptyContactsInstructor actualizado ×8; i18n-check 0 em falta, auditoria de uso 0

### Fixed

- **administração: o diálogo de nova conversa dizia "Conversar com o formador" para TODOS os papéis** — agora é role-aware: estudantes vêem "Conversar com o formador", formadores vêem "Conversar com os meus alunos", administração vê "Nova conversa"
- **cursos: estado vazio do formador mais claro** — "Ainda sem contactos — os alunos inscritos nos teus cursos e os teus amigos aparecem aqui" substitui a redacção da porta de inscrição; os contactos elegíveis sempre foram alunos dos próprios cursos e amigos, o texto é que parecia um muro

### Quality

- **android:** bump 2.57.0 (`android-versionCode` 25700)

## [v2.56.0] — 2026-09-28

### Added

- **cursos: módulos no LMS (Y-1, fecha o X-4)** — as aulas ganham `module_name` (etiqueta livre, "Módulo 1 — Fundamentos"): o editor do curso agrupa a lista por cabeçalhos de módulo (APENAS visual, a ordem de reprodução mantém-se), o diálogo de aula ganha o campo "Módulo", o player do estudante mostra os cabeçalhos no currículo e a importação de sílabas passa a APLICAR os cabeçalhos — "Módulo 3: Bancos de dados" dá nome a um módulo que agrupa as aulas seguintes, com o esboço a mostrar "{n} aulas em {m} módulos"
- **cursos: desafios semanais entre turmas (Y-3)** — cartão "Desafio semanal de turmas" na área da instituição: aulas concluídas desde a 2.ª-feira 00:00 (UTC) pelos membros ESTUDANTES activos, agregadas por turma (etiqueta do cohort das sub-contas) com classificação, medalhas, barras de progresso, membros activos e o líder da semana em cada turma — calculado no servidor na view nova `cohort_challenge` (o dono vê a SUA instituição; o admin pode passar outra)
- **testes: backup do curso em JSON (Y-4)** — o editor do curso ganha "Backup JSON" e "Importar backup": exportar descarrega num único ficheiro as aulas (conteúdo, vídeo, módulos, legendas, flags de prévia/gratuita), os quizzes com perguntas e os trabalhos com rubricas/prazos (PDFs embutidos ficam de fora pelo peso); importar recria quizzes → aulas (módulos e ligações a quizzes preservados por mapeamento de títulos) → trabalhos, no curso ACTUAL — duplicar cursos e partilhar entre formadores
- **api/backend:** vercel.json — nova entrada de cron `/api/cron/category-champions?mode=annual` a 1 de Janeiro (0 9 1 1 *)

### Changed

- **crachás: pódio ANUAL por categoria (Y-2)** — além do mensal, o modo `?mode=annual` fecha o ANO ANTERIOR (Jan–Dez) em `category_champions` com período 'YYYY' (nunca colide com os meses), badge própria `cat_champ_year` para o 1.º lugar e notificações próprias; corre no cron de 1 de Janeiro e no botão manual "Fechar ano anterior" em Admin → Conquistas; o selector de períodos do pódio marca os anos com o sufixo "ano"
- **crachás:** schema v2.56 — `lessons.module_name text` + seed da badge `cat_champ_year` (idempotente); o pódio anual reutiliza `category_champions` com period_ym='YYYY'
- **cursos:** i18n — +20 chaves × 8 línguas (in.module*, in.syllabusGrouped/Modules2, in.backup*/import*, pod.year/closeYearBtn/yearAlreadyClosed/yearClosedToast, orgAcc.challenge*/noChallenge/activeShort/lessonsShort, c.refresh); i18n-check 0 em falta

### Fixed

- **cursos: `is_preview` era descartada ao gravar** — a whitelist de payloads de aulas no `/api/data` não tinha `is_preview` (desde a v2.40), pelo que a prévia escolhida nunca chegava à BD; agora está na lista (junto com `module_name`)

### Quality

- **android:** bump 2.56.0 (`android-versionCode` 25600)

## [v2.55.0] — 2026-09-27

### Added

- **contas: revogar o token WebCal (X-1)** — cartão "Calendário WebCal" no perfil (todas as áreas) com "Copiar URL WebCal" e "Gerar novo token": o novo modo `/api/ics?reset=1` roda o token no servidor (exige sessão — quem só tem o token não o pode substituir), copia o novo URL e avisa que o antigo deixa de funcionar; diálogo de confirmação antes de revogar
- **administração: pré-visualização do digest (X-2)** — cartão "Pré-visualizar digest" em Admin → Email: pesquisa o utilizador por nome/e-mail e vê EXACTAMENTE o resumo que ele receberia esta semana (secções de estudante e formador, com a preferência actual); o novo modo `?preview=<userId>` do cron weekly-digest reutiliza as MESMAS funções de composição do envio (extraídas para helpers partilhados) mas nunca notifica, faz push nem envia e-mail; exige sessão de admin real mesmo sem CRON_SECRET
- **cursos:** API — `/api/ics` ganha `?reset=1` (rotação só com sessão via `crypto.randomUUID`) e une os cursos leccionados no feed; cron weekly-digest refactorizado em `composeStudentDigest`/`composeInstructorDigest` (envio e pré-visualização partilham exactamente o mesmo texto) com ramo de pré-visualização só-admin; SEM alterações de schema — **não é preciso "Reparar schema" nesta versão**

### Changed

- **testes: ⌘K procura no caderno (X-3)** — a pesquisa global também olha DENTRO das notas de aula do próprio utilizador (filtro `user_id` + ilike no servidor, só com 2+ caracteres, silenciosa em falha) e mostra até 6 resultados com excerto; clicar salta directamente para a aula
- **cursos: cabeçalhos de módulo na sílaba (X-4, parcial)** — linhas que são APENAS um cabeçalho numerado de módulo ("Módulo 1", "Unidad 2", "Capítulo 3"…) são detectadas e excluídas da importação; o esboço mostra "{m} cabeçalhos de módulo ignorados" e qualquer cabeçalho com texto real ("Módulo 3: Bancos de dados") fica como aula — o agrupamento completo espera a funcionalidade de módulos no LMS
- **testes: calendário do formador na subscrição (X-5)** — o feed .ics/WebCal passa a incluir as aulas ao vivo e os prazos de trabalhos dos cursos que o utilizador LECIONA (união com as inscrições; estudante puro não nota diferença) — o formador subscreve uma vez e recebe a agenda toda no Google/Apple/Outlook
- **cursos:** i18n — +15 chaves × 8 línguas (pf.webcal*, cp.notes, ad.digestPreview*/digestStud/digestInstr, in.syllabusModules); i18n-check 0 em falta, auditoria de uso 0 usadas-não-definidas

### Quality

- **android:** bump 2.55.0 (`android-versionCode` 25500)

## [v2.54.0] — 2026-09-26

### Added

- **testes: caderno de notas: exportação (W-3)** — o caderno do estudante ganha botões MD e CSV que descarregam todas as notas do curso (título da aula + data + conteúdo; CSV com BOM para o Excel abrir acentos correctamente)
- **contas: preferência de digest (W-4)** — novo cartão "Resumo automático" no perfil (todas as áreas): Semanal / Mensal / Desligado, guardado em `user_prefs` (uma linha por utilizador, upsert na linha própria, validação no servidor); o cron semanal entrega a quem escolheu semanal, a corrida mensal nova (`?mode=monthly`, dia 1 às 09:00) a quem escolheu mensal e "desligado" nunca recebe — sem escolha, continua semanal (compatível com todas as contas)

### Changed

- **cursos: subscrição WebCal do calendário (W-1)** — além do download .ics, o botão "Copiar URL WebCal" no calendário do estudante dá o URL de subscrição com token pessoal (`/api/ics?token=…`): cola no Google/Apple Calendar e os prazos e aulas ao vivo actualizam-sozinhos, sem credenciais externas; o token é gerado pela BD (uuid), entregue só ao próprio dono (`/api/ics?info=1`) e pode ser revocado limpando a linha em `user_prefs`
- **pagamentos: importação de sílabas sem IA (W-2)** — botão "Importar sílaba" no editor do curso: cola o plano (uma aula por linha), a limpeza local remove numeração (1., 1.2) e marcadores (-, •), o esboço mostra "{n} aulas detectadas" e "Criar {n} aulas" grava tudo por ordem (aulas de texto, reordenáveis como as outras)
- **administração:** schema v2.54 — tabela `user_prefs` (user_id PK, `ics_token` uuid default gen_random_uuid() unique, `digest_freq` weekly/monthly/off com check, RLS owner) — **RE-APLICA O SCHEMA** (Admin → Base de dados → "Reparar schema")
- **contas:** API — `/api/ics` com três modos (download autenticado da v2.52, `?info=1` devolve token/URL, `?token=…` subscrição sem sessão com validação na BD); `/api/data` com `user_prefs` (upsert/update/delete só a linha própria; `ics_token` NUNCA aceite do cliente); cron weekly-digest com `mode` (weekly/monthly), janela de 30 dias e dedupe por mês na corrida mensal; vercel.json com o cron mensal novo
- **i18n:** i18n — +14 chaves × 8 línguas (cal.webcal*, pf.digest*, in.syllabus*); i18n-check 0 em falta

### Quality

- **android:** bump 2.54.0 (`android-versionCode` 25400)

## [v2.53.0] — 2026-09-26

### Added

- **cursos: meta semanal de estudo (V-2)** — o estudante define quantas aulas quer concluir por semana (1–70) e o painel mostra o progresso da semana (de 2.ª-feira 00:00) em barra, com "🎉 Meta da semana alcançada!" ao cumprir; cartão novo ao lado do mapa de calor de estudo; guardado em `study_goals` (uma linha por utilizador, upsert na linha própria, validado no servidor)
- **administração:** API — views novas `study_week` ({target, done, week_start}) e `shop_bundles` (com itens detalhados e poupança); `/api/data` com `study_goals` (upsert/update/delete só a linha própria, validação 1–70) e `shop_bundles` (escrita admin, item_ids tem de ser lista, `gift_trigger` adicionado ao `shop_items`); `/api/shop` com `purchase_bundle` (debita só itens em falta, rollback, dedução única no ledger); cliente `api.shopBundle()`

### Changed

- **cursos: digest semanal do formador (V-1)** — o cron de segundas 08:00 passa a compor também um resumo para cada FORMADOR: inscrições novas da semana, dúvidas sem resposta (com extrato, acumuladas) e avaliações 👍/👎 recebidas nos cursos dele; entra como notificação interna com dedupe próprio (`idigest_…`), push best-effort e e-mail só com SMTP activo; um formador que também estuda recebe os DOIS resumos; a resposta da API passa a trazer `instructors_notified`/`instructors_emailed` e o botão manual do admin mostra um 2.º toast com os números dos formadores
- **pagamentos: pacotes com desconto na loja (V-3)** — o admin cria pacotes de 2+ cosméticos (não-VIP) por um preço único inferior à soma; o estudante vê a secção "Pacotes" com os itens incluídos (os já possuídos riscados), a poupança e o botão de compra — o servidor só debita os itens em FALTA (o preço do pacote mantém-se), com rollback em falha; a compra entra no ledger e notifica; gestão completa (criar/editar/activar/desactivar/apagar) no gestor da loja
- **certificados: brindes automáticos por marcos (V-3)** — itens da loja podem ficar marcados com `gift_trigger`: `first_certificate` (disparado por TRIGGER na tabela `certificates` — apanha todas as vias de emissão) e `streak_30` (dentro do `touch_streak`, junto do bónus de 100 pontos); o item entra GRÁTIS no inventário de forma idempotente com notificação "🎁 Brinde desbloqueado!"
- **testes: relatórios do formador em PDF (V-4)** — botão "Versão PDF" nos relatórios abre `/reports/print`: página imprimível sem o cromo da app (cabeçalho CARSAI ACADEMY, resumo em 4 números e as 3 tabelas — retenção por curso com satisfação, quizzes, aulas mais assistidas — em tabelas com bordas); o botão "Imprimir / Guardar PDF" abre o diálogo do navegador e o `@media print` existente trata do resto
- **certificados:** schema v2.53 — tabela `study_goals` (user_id PK, target 1–70, RLS owner), tabela `shop_bundles` (item_ids jsonb, preço ≥ 0, RLS leitura pública/escrita admin), coluna `shop_items.gift_trigger` + índice parcial, RPC `grant_milestone_gift` (idempotente), função `touch_streak` reemitida com brinde aos 30 dias e trigger `trg_cert_gift` em `certificates` — **RE-APLICA O SCHEMA** (Admin → Base de dados → "Reparar schema"; aplicação única absorve também v2.51+v2.52 se ainda pendentes)
- **cursos:** cron weekly-digest — passe de formadores (cap 100 formadores, inscrições/dúvidas/avaliações dos últimos 7 dias, cap 12 itens)
- **anúncios e parcerias:** i18n — +22 chaves × 8 línguas (ad.digestInstrOk, wg.*, shop.bundle*, rp.print*); i18n-check 0 em falta e auditoria de uso 0 usadas-não-definidas

### Quality

- **android:** bump 2.53.0 (`android-versionCode` 25300)

## [v2.52.0] — 2026-09-26

### Added

- **cursos: exportar o calendário em .ics (U-1)** — botão "Adicionar ao calendário (.ics)" no calendário do estudante: o servidor gera um ficheiro iCalendar (RFC 5545) com prazos de trabalhos e aulas ao vivo dos cursos inscritos (janela −35 d → +210 d), com alarme de 1 hora e deep-link para a aula/trabalho; abre em Google Calendar, Apple Calendar e Outlook sem credenciais externas
- **cursos:** API — view `lesson_ratings_summary` ({up, down, mine}), view `study_heatmap` (35 dias), `instructor_reports` com `satisfaction`/`ratings_count`/`ratings_up`/`ratings_down`, `/api/data` com políticas de `lesson_ratings` (insert exige inscrição, update/delete só a linha própria), rota nova `/api/ics` (text/calendar autenticado)

### Changed

- **crachás: avaliação rápida por aula (U-3)** — 👍/👎 no player (entre o conteúdo e o Q&A): o estudante inscrito vota, o 2.º clique no mesmo botão REMOVE o voto e clicar no outro TROCA-o (uma linha por aula/utilizador, validada no servidor); a satisfação (% de 👍) aparece nos relatórios do formador — por aula (coluna com badge verde) e por curso (na linha do curso), incluída nos CSV exportáveis; aulas com só votos entram no top de aulas
- **cursos: mapa de calor de estudo (U-4)** — cartão no painel do estudante com os últimos 35 dias em grelha estilo GitHub (7 linhas × 5 semanas, laranja em 4 intensidades), "{n} dias activos nos últimos 35" e legenda; calculado server-side a partir das aulas concluídas (`lesson_progress.completed_at`)
- **administração: push no digest semanal (U-2)** — além da notificação interna e do e-mail, o resumo semanal vai também por push (Web Push VAPID + FCM legado) logo após a notificação, com o 1.º item como corpo e deep-link para o painel; best-effort (falha de push nunca bloqueia o digest); contagem `pushed` na resposta da API
- **cursos:** schema v2.52 — tabela `lesson_ratings` (value ±1, constraint unique(lesson_id,user_id), índices por aula/curso/utilizador, RLS com políticas owner) — **RE-APLICA O SCHEMA** (Admin → Base de dados → "Reparar schema"; aplicação única absorve também o schema v2.51 se ainda pendente)
- **notificações:** digest semanal envia push (contagem `pushed` no JSON)
- **i18n:** i18n — +10 chaves × 8 línguas (cal.exportIcs*, lr.*, hm.*, rp.thSatisfaction); i18n-check 0 em falta e auditoria de uso 0 usadas-não-definidas

### Quality

- **android:** bump 2.52.0 (`android-versionCode` 25200)

## [v2.51.0] — 2026-09-26

### Added

- **cursos: sub-contas institucionais por turma (B-1)** — o dono da instituição (ou admin) cria contas de ESTUDANTE individualmente ou em lote (palavra-passe temporária ou link de configuração, e-mail de convite quando há SMTP), agrupa por turma (cohort), activa/suspende, reenvia convite e apaga — continuação das inscrições em lote da v2.22; painel novo "Contas de estudantes" na área da instituição

### Changed

- **android: PWA offline shell (T-1)** — service worker com cache das páginas já visitadas (stale-while-revalidate com timeout de 3 s), cache-first para estáticos imutáveis, página de fallback `/offline.html` para navegar sem rede; `/api/` nunca é cacheada; registado globalmente no site (salta a app Cordova); instalável como app
- **cursos: moderação do Q&A (T-2)** — o admin vê e modera TODAS as dúvidas da plataforma em `admin/qa`: separadores todas/sem resposta/respondidas/ocultas (com contagem), pesquisa por dúvida/aluno/curso/aula, ocultar/mostrar sem apagar (coluna `hidden`), apagar individual e em MASSA (checkbox + seleção)
- **certificados: certificado de trilha em PDF (T-3)** — página de impressão dedicada `certificate/path/<serial>` (A4 paisagem, moldura laranja, QR + serial + URL de verificação) aberta pelo botão "Descarregar PDF" do cartão do certificado da trilha; o `window.print()` deixa de imprimir a página inteira
- **testes: notificações do calendário (T-4)** — lembretes automáticos de aulas ao vivo e prazos de trabalhos: cron horário `/api/cron/calendar-reminders` (+ gatilho ao abrir o calendário) cria "Hoje: …" e "Falta 1 hora: …" de forma idempotente (índice único `notifications.dedupe_key`) e envia push (VAPID/FCM); botão "Correr lembretes do calendário agora" no admin para teste imediato
- **cursos: digest semanal (T-5)** — cron de segundas 08:00 `/api/cron/weekly-digest`: prazos da semana, aulas ao vivo, aulas novas publicadas e aviso de streak em risco; entra SEMPRE como notificação interna (dedupe por semana ISO) e o e-mail só sai com SMTP configurado (estado honesto `smtp_not_configured`); botão "Gerar e enviar o digest semanal agora" no admin
- **crachás: loja com inventário e coleções sazonais (B-2)** — stock limitado (badges "{n} restantes"/"Esgotado", compra bloqueada com 409 `sold_out`), coleções sazonais com prazo (badge "Até {data}", 410 `season_over` no fim) e etiqueta de coleção com filtro próprio na loja; tudo configurável no gestor da loja (stock ∞ por omissão)
- **certificados: emblemas mensais de categoria (B-3)** — pódio mensal por categoria: cron do dia 1 `/api/cron/category-champions` (ou botão "Fechar mês anterior" no admin, idempotente) coroa o top 3 de cada categoria (aulas concluídas ×10 + certificados ×100) com medalhas ouro/prata/bronze, notifica os vencedores e atribui o emblema `cat_champ` ao 1.º; pódio com histórico por período na página de conquistas
- **testes: sugestão de resposta do CarsaiBot no Q&A (B-5)** — no cartão "Dúvidas dos alunos", o formador pede uma sugestão de resposta gerada a partir dos materiais do curso (RAG via `knowledge_chunks` + IA) e aprova-a editando antes de publicar
- **administração:** schema v2.51 — `lesson_qa.hidden` + índice, `notifications.dedupe_key` + índice único parcial, `shop_items.stock_total/limited_until/collection` + constraint e índice, `institution_members.member_role` passa a aceitar 'student' + coluna `cohort` + índice, tabela `category_champions` + emblema `cat_champ` — **RE-APLICA O SCHEMA** (Admin → Base de dados → "Reparar schema")
- **cursos:** API — views novas `qa_moderation` (admin), `category_champions` (histórico por período) e `shop_stock`; extracção de `src/lib/push-send.ts` (VAPID + FCM) e `src/lib/calendar-reminders.ts`; rotas `/api/org-accounts` e `/api/qa-suggest` (RAG + IA); `/api/data` aceita `hidden` no `lesson_qa` (admin/dono do curso, sem tocar em answered_at)
- **anúncios e parcerias:** i18n — +70 chaves × 8 línguas (orgAcc.*, qaMod.*, qa.suggest*, pc.print*, pod.*, shop.*, ad.cron*/digest*, gm.ptsShort); i18n-check 0 em falta e auditoria de uso 0 usadas-não-definidas

### Removed

- **comunidade: 38 imagens de preview antigas removidas do repositório** — (download/*.png) não têm utilidade

### Fixed

- **contas: 5 erros de TypeScript do lote T reparados** — (a sessão anterior commitou sem validar): `getSmtpConfig()` sem argumento, `rank` na ordenação do pódio, `t()` sem parâmetros (padrão `.replace('{n}', …)`), prop `src` no `B64Image` do pódio e interpolação de `qaMod.confirmBulk`
- **i18n: o script de auditoria i18n só via a 1.ª chave por linha** — o regex usava `.exec()` em vez de varrimento global e escondia chaves usadas em ternários (`t('a') : t('b')`); com o bug corrigido, 65 chaves em falta foram detectadas e TODAS adicionadas

### Quality

- **android:** bump 2.51.0 (`android-versionCode` 25100)

## [v2.50.0] — 2026-09-26

### Added

- **cursos: dúvidas & respostas por aula (Q&A)** — a sala de aula ganha o painel "Dúvidas da aula": o estudante inscrito pergunta, o formador dono do curso (ou admin) responde no gestor de aulas (cartão "Dúvidas dos alunos" com contador de sem-resposta); a pergunta fica visível para a comunidade da aula, as respondidas em verde, as pendentes destacadas a âmbar; notificações automáticas para o formador (nova dúvida) e para o estudante (resposta publicada); o autor pode apagar a própria dúvida enquanto sem resposta (tabela nova `lesson_qa`)
- **testes: caderno do estudante** — painel "Caderno" na sala de aula com notas PRIVADAS por aula: gravação automática (debounce 1,2 s) + botão Guardar, indicação "Guardado", e **pesquisa em todas as notas do curso** com salto directo para a aula (tabela nova `lesson_notes`, leitura/escrita restritas ao dono por RLS e pela API)
- **cursos: calendário do estudante** — página nova `student/calendar` com vista mensal (navegação anterior/seguinte, semana a começar na 2.ª feira): prazos de trabalhos (ponto laranja) e aulas ao vivo (ponto rosa), dia de hoje destacado, lista do dia com salto directo para a aula/trabalho (reaproveita prazos de `assignments` + `lessons.scheduled_at`)
- **testes: relatórios do formador** — página nova `instructor/reports`: resumo (cursos/alunos/inscrições/conclusões), **retenção por curso** (taxa de conclusão + progresso médio + avaliação média), **resultados dos quizzes** (média, taxa de aprovação, tentativas) e **aulas mais assistidas** (top 15) — tudo com **exportação CSV** (BOM + `;`, abre direto no Excel)
- **certificados: cupões para TRILHAS** — os cupões deixam de valer só para cursos: o admin cria cupões restritos a uma trilha (seletor novo no gestor de cupões) e o estudante aplica o código no pedido do certificado da trilha (desconto validado e aplicado NO SERVIDOR; cupão 100% emite o certificado logo, com pagamento a 0 MT aprovado automaticamente)
- **cursos: ranking por categoria** — a página `/ranking` ganha a secção "Ranking por categoria": escolhe a categoria e vê o top 50 com pontuação própria (100 × cursos concluídos + 10 × aulas concluídas), ao lado do ranking global por pontos

### Changed

- **certificados: certificados com QR Code → `/verify/<serial>`** — os QR dos certificados (curso e TRILHA) passam a apontar para o deep-link limpo `/verify/<serial>` que abre a verificação automaticamente (a rota `/verify?serial=` continua a funcionar); a trilha emitida agora também mostra QR no cartão
- **cursos: pesquisa global unificada** — a pesquisa do cabeçalho (⌘K / Ctrl+K ou lupa) passa a procurar a sério: **cursos + trilhas + posts do blog + AULAS por título e conteúdo** (via `knowledge_chunks`, com excerto do trecho encontrado), agrupado e com debounce de 300 ms; aulas abrem na sala de aula
- **pagamentos: recomendação "próximo curso"** — quando o painel não tem curso a meio, mostra um cartão "Seguinte na trilha: X" (1.º curso por abrir da trilha activa) ou "Recomendado para ti" (melhor avaliado da categoria do último curso inscrito → destaque → mais recente), com nível, duração real e preço
- **pagamentos:** schema v2.50 — tabelas novas `lesson_qa` e `lesson_notes` (RLS: Q&A público-leitura/inserção pelo autor/resposta pelo dono do curso; notas owner-only) + coluna `coupons.path_id` — **RE-APLICA O SCHEMA** (Admin → Base de dados → "Reparar schema") para activar o Q&A, o caderno e os cupões de trilha
- **pagamentos:** API — políticas server-side para `lesson_qa` (inserir = inscrito; responder = dono do curso/admin; apagar = autor sem resposta ou admin) e `lesson_notes` (owner-only); notificações automáticas de Q&A; views novas: `lesson_qa_list`, `student_calendar`, `instructor_reports`, `global_search`, `next_course_rec`, `leaderboard_category`; `validateCoupon` aceita trilhas; rota `/api/coupon` valida cupão de trilha (base = `path_cert_fee`)
- **pagamentos:** i18n — +85 chaves × 8 línguas (qa.*, notes.*, cal.*, rec.*, cert.coupon*, rp.*, cp.*, rank.*, ad.coupon*, n.calendar); correção das 7 chaves v2.47; i18n-check 0 em falta

### Fixed

- **i18n: 7 chaves da v2.47 tinham valores errados nas línguas FR/DE/AR/SW/ZH** — (`st.lessonDone`, `st.globalProgress`, `st.globalProgressHint`, `th.look_sand/lavender/mint/slate`) — o script da v2.47 reiniciava o índice de língua por ficheiro e gravou PT/EN/ES nas secções francesa/alemã/árabe/suaíli/chinesa (ex.: francês via "Areia" em vez de "Sable"); todos os valores foram repostos nas traduções correctas; i18n-check 0 em falta nas 8 línguas e auditoria de uso: 0 chaves usadas-não-definidas

### Quality

- **android:** bump 2.50.0 (`android-versionCode` 25000)

## [v2.49.0] — 2026-09-25

### Added

- **cursos: o formador também declara a carga horária do curso** — o formulário do curso do formador ganha o campo "Carga horária (horas)" (antes só o admin o tinha); o valor vai no payload e é usado pela duração/carga horária em toda a plataforma (v2.48)
- **desempenho: player de vídeo melhorado** — fecha o último item aberto do roadmap antigo: o vídeo directo ganha uma barra própria com **recuar/avançar 10 s**, **velocidade 0,75×–2×** (aplicada ao elemento e reaplicada ao carregar), **mini-janela PiP** e **ecrã inteiro**; o YouTube mantém os controlos e legendas próprios; acessível (title + aria-label)
- **certificados: ROADMAP antigo FECHADO e NOVO roadmap gerado** — (pt + en) — itens implementáveis sem credenciais externas todos entregues; obsoletos fechados com nota (schema periódico, Supabase real, conteúdo inicial, câmbio, player); ficam as **acções do dono** (SMTP, pagamentos reais, IA própria, ícones Android, teste de recuperação); novo **Lote S** proposto (Q&A por aula, caderno do estudante, calendário, relatórios do formador, certificados com QR, cupões para trilhas) + backlog de ideias

### Changed

- **i18n:** i18n — 4 chaves novas × 8 línguas (`st.skipBack`, `st.skipFwd`, `st.pip`, `st.fullscreen`); i18n-check 0 em falta

### Quality

- **android:** bump 2.49.0 (`android-versionCode` 24900); sem schema — nada a re-aplicar

## [v2.48.0] — 2026-09-25

### Added

- **cursos: duração ≠ carga horária — os dois conceitos agora existem e são mostrados em separado** — a DURAÇÃO é o tempo real do conteúdo, CALCULADA automaticamente a partir da soma das aulas (minutos → "2h 30min"), e por isso é idêntica na trilha, no cartão e na página do curso (impossível discordar); a CARGA HORÁRIA é o esforço total declarado pelo formador/admin (horas — aulas + exercícios + trabalhos), o campo que já existia, agora com a etiqueta certa
- **cursos: página do curso** — mostra "Duração: 2h 30min" (calculada das aulas) e, quando o formador declarou horas, também "Carga horária: Xh" com ícone próprio
- **cursos: detalhe da trilha** — mostra "Duração: X" (soma real dos minutos de todas as aulas da trilha) + "Carga horária: Xh" (soma das horas declaradas); os PASSOS da trilha mostram a duração real de cada curso (fallback: horas declaradas quando não há aulas medidas)
- **cursos: editor do admin** — o campo passa a chamar-se "Carga horária (horas)"; os formadores nunca definiram duração de curso (só o admin), a aula continua em minutos

### Changed

- **cursos:** view `paths_public` calcula `lesson_min` por curso e `total_lesson_min` por trilha (soma de `lessons.duration` no servidor)
- **cursos:** helper partilhado `fmtMin` (minutos → "45 min" / "2h 30min") usado na trilha e na página do curso
- **i18n:** i18n — 2 chaves novas × 8 línguas (`co.workload`, `co.workloadHours`); i18n-check 0 em falta

### Fixed

- **cursos: duração dos cursos na trilha não combinava com a página do curso ("há curso com apenas 8 mins")** — o mesmo campo `courses.duration` era lido de TRÊS maneiras: o editor do admin dizia "(min)", a página do curso mostrava "h" e a trilha tratava o número como MINUTOS — um curso de 8 horas aparecia como "8 min" na trilha; a duração deixa de depender desse campo ambíguo (ver "Novidades")

### Quality

- **android:** bump 2.48.0 (`android-versionCode` 24800); sem alterações de schema — nada a re-aplicar

## [v2.47.0] — 2026-09-25

### Added

- **cursos: progresso GLOBAL no painel** — nova barra com a % de aulas concluídas em TODOS os cursos inscritos ("X de Y aulas concluídas")
- **gamificação: página Conquistas com filtros** — o catálogo de medalhas ganha separadores Todas / Conquistadas / Bloqueadas com contagens

### Changed

- **testes: sala de aula: auto-avanço + estado claro** — ao marcar uma aula como concluída (ou terminar o vídeo/quiz), a plataforma salta directamente para a aula seguinte desbloqueada; quando a aula já está concluída, aparece um chip verde "Aula concluída" no lugar do botão (antes o botão simplesmente desaparecia)
- **ui: +5 cores de destaque (Rosa, Dourado, Teal, Céu, Magenta) e +4 ambientes (Areia, Lavanda, Menta, Ardósia)** — o seletor de tema passa a 10 accents e 15 ambientes, todos com variantes clara e escura
- **cursos:** Os restantes itens do lote R já tinham sido entregues em versões anteriores: inscrição em trilhas visível no celular (v2.45), e-mail de recuperação de palavra-passe + admin define senha (v2.43), página de formadores com estatísticas (v2.43), miniatura + categoria no blog com filtros (v2.43)
- **i18n:** i18n — 7 chaves novas × 8 línguas (`st.lessonDone`, `st.globalProgress`, `st.globalProgressHint`, `th.look_sand`, `th.look_lavender`, `th.look_mint`, `th.look_slate`); i18n-check 0 em falta

### Removed

- **anúncios e parcerias: botão "Continuar" no TOPO do painel do estudante** — o cartão "Continue de onde parou" passou para a primeira posição (antes ficava depois do anúncio e dos favoritos, fora do campo de visão no celular); o cartão duplicado nas sugestões foi removido

### Fixed

- **cursos: imagem da trilha nos detalhes "muito grande e larga, quebra a responsividade"** — causa raiz NÃO era a imagem: as páginas são flex-items do wrapper de rotas; com `mx-auto`, as margens automáticas desligam o stretch e a largura passa a `fit-content` — bastava uma linha com texto não-quebrável (os títulos/linhas truncados dos passos da trilha, min-content 416px) para a PÁGINA INTEIRA alargar até 450px num ecrã de 390px (scroll horizontal + imagem esticada a 418px); o wrapper de rotas agora força `w-full` em todas as páginas (verificado no site real: scrollWidth 450 → 390)

### Quality

- **android:** bump 2.47.0 (`android-versionCode` 24700)

## [v2.46.1] — 2026-09-25

### Fixed

- **pagamentos: "MFA_HTTP_404: 404 page not found" ao activar o 2FA** — causa raiz: o serviço Auth (GoTrue) do projecto Supabase NÃO tem as rotas MFA (build antigo), pelo que a chamada de activação caía no 404 do router de Go ("404 page not found" em texto puro — um 404 do Kong/Vercel tem outro aspecto); a plataforma agora detecta este caso exacto no servidor e mostra uma mensagem CLARA e traduzida nas 8 línguas ("2FA indisponível neste projecto Supabase — reinicia o projecto no painel Supabase e tenta de novo") em vez do código cru, tanto nas configurações de admin (activar/verificar/desactivar) como no passo 2FA do login; o login, os pagamentos e todo o resto funcionam normalmente

### Quality

- **i18n:** `mfaErrFrom` mapeia um 404 ao nível do router (corpo não-JSON "404 page not found") para o código estável `MFA_UNAVAILABLE`; 404s JSON por-factor (ex.: factor desconhecido no verify) mantêm a mensagem real; chave i18n `mfa.unavailable` adicionada a pt/en/es/fr/de/ar/sw/zh; bump 2.46.1 (versionCode 24610)

## [v2.46.0] — 2026-09-25

### Added

- **pagamentos:** nova rota `/api/payments/zero-enroll` — inscrição a preço ZERO validada no servidor (curso gratuito OU cupão 100%; idempotente; cria pagamento aprovado 0 MT + factura via `issue_invoice`); VIP/quota/bolsa continuam pelo insert de inscrições, cujo guard do `/api/data` valida o benefício e CONSOME a quota no servidor

### Changed

- **pagamentos: cupão de 100% transforma o checkout numa inscrição gratuita — com FACTURA a 0** — ao aplicar no checkout um cupão que reduz o preço a 0, os métodos de pagamento desaparecem e aparece a confirmação de inscrição com o resumo do cupão e o TOTAL 0 MT; ao confirmar, o SERVIDOR cria a inscrição, um pagamento APROVADO de 0 MT e EMITE A FACTURA a 0 (mantém 0 na factura); o mesmo comportamento chega à página As minhas inscrições/pagamentos (cartão "Cupom 100% — inscrição gratuita")
- **pagamentos:** i18n — 3 chaves novas × 8 línguas (`ck.freeInfo`, `ck.couponFree`, `ck.couponFreeTitle`); i18n-check 0 em falta

### Removed

- **pagamentos: cursos gratuitos passam TAMBÉM pelo checkout** — na página do curso, o botão de inscrição de um curso gratuito deixou de inscrever directamente: leva ao checkout, que mostra APENAS a mensagem "este curso é gratuito — basta confirmar a inscrição" com o botão de confirmação; sem métodos de pagamento, sem telefone, sem comprovativo; VIP da loja / quota Premium / bolsa 100% continuam a ter o seu ecrã próprio no checkout
- **cursos: tradução instantânea do SITE INTEIRO para conteúdo em português** — a tradução Google deixou de se limitar ao blog: enquanto uma língua ≠ PT estiver seleccionada, TODO o texto que ficar em português (posts, títulos/descrições de cursos e trilhas, dados da BD, chaves sem tradução, texto hardcoded) é traduzido em tempo real; as strings OFICIAIS do dicionário da língua activa são saltadas (nunca re-traduzidas); novo modo BATCH (1 pedido por ~24 textos — antes era 1 pedido por texto) com fallback 1-por-1; cache por sessão, restauro automático em PT

### Fixed

- **cursos:** eslint — `react-hooks/set-state-in-effect` na página do curso: a bolsa por mérito passa a DERIVAR-se (curso pago + sessão + não inscrito) em vez de `setMerit(null)` síncrono no effect
- **pagamentos: o checkout automático ignorava o cupão (cobrava o preço cheio)** — o cupão era aplicado no resumo do checkout mas o Stripe/PayPal/M-Pesa/e-Mola recebiam o montante SEM desconto; o cupão é agora validado e aplicado NO SERVIDOR no momento de criar o pagamento (o cliente nunca define o preço); cupão esgotado/inválido rejeitado no servidor
- **pagamentos: o contador de usos dos cupões nunca era incrementado** — um cupão com max_uses nunca esgotava; agora o `uses` incrementa quando um pagamento com cupão é aprovado (fluxo automático/manual) e na inscrição gratuita por cupão 100%
- **pagamentos: o montante pendente do fluxo manual ignorava o cupão** — o admin via o preço cheio em pagamentos criados com cupão aplicado; agora o valor pendente reflecte o desconto
- **i18n: a marca "Carsai Mozambique" saía "Msumbiji" da tradução Google** — depois de cada tradução instantânea, as variantes devolvidas pelo Google (Msumbiji/Mosambique/莫桑比克/موزمبيق…) são restauradas para "Carsai Mozambique"

### Quality

- **android:** bump 2.46.0 (`android-versionCode` 24600)

## [v2.45.0] — 2026-09-24

### Added

- **anúncios e parcerias:** i18n — 2 chaves usadas mas nunca definidas (apareciam cruas) adicionadas às 8 línguas: `ad.achievements` (nav admin + página Conquistas) e `r.instructors` (cartão de estatísticas de formadores); novo script de auditoria `scripts/i18n_usage_audit.mjs` (usadas-vs-definidas, lacunas por língua, não usadas — 0 em falta agora); i18n-check 0/0

### Changed

- **cursos: tradução INSTANTÂNEA do conteúdo manual com o Google Translate — sem recarregar** — posts e textos escritos à mão (lista do blog + página do post, título/descrição do curso, descrição da trilha) recebem a classe `carsai-mt`; ao escolher uma língua ≠ PT, só esses nós de texto são traduzidos em tempo real pelo endpoint público do Google (o mesmo motor do widget antigo), preservando o HTML, com cache por nó e restauro automático em PT; o dicionário da plataforma NÃO é tocado (as traduções oficiais têm prioridade); falha de rede → fica o texto original

### Fixed

- **cursos: clicar numa trilha com slug abria "trilha não encontrada"** — os cartões navegam para `/path/<slug>` (ex.: `nova-trilha`, gerado do título) mas a página de detalhe procurava a trilha SÓ por id, pelo que toda a trilha COM slug caía no "não encontrada"; a procura agora aceita slug OU id — na resolução do detalhe, na correspondência de progresso do estudante e na inscrição (que passa a resolver o id REAL antes de inserir)
- **anúncios e parcerias: logos de patrocinadores/colaboradores apareciam 2× quando só há um** — o marquee duplica a lista para o loop infinito, logo um único logo aparecia 2×; as listas passam a ser DEDUPLICADAS (por id e nome) e listas pequenas (≤6) renderizam como fila estática SEM duplicação nem animação
- **i18n: "Visão" traduzido como "Ver/Ver algo" em 5 línguas da página Sobre** — o lote de IA da v2.44 escolheu o SENTIDO ERRADO de "Visão": FR 'Vue', DE 'Ansicht', AR 'عرض', SW 'Angalia', ZH '查看' → agora FR 'Vision', DE 'Vision', AR 'الرؤية', SW 'Maono', ZH '愿景'
- **i18n: a marca "Carsai Mozambique" estava a ser traduzida** — a marca NUNCA muda: SW 'Carsai Msumbiji' → 'Carsai Mozambique' (também em f.projectNote, lt.b7, lt.b12 e ab.text/ab.title), DE 'Carsai Mosambique' → 'Carsai Mozambique', ZH 'Carsai 莫桑比克' → 'Carsai Mozambique', AR 'كارسي موزمبيق' → 'Carsai Mozambique' (referências genéricas ao país ficam na língua local — só a MARCA é fixa)
- **anúncios e parcerias: secção de patrocinadores agora em GRELHA FIXA em vez de slider** — 4 colunas no mobile ("4×4"), 6 no tablet, 8 no desktop, centrada; o slider de colaboradores do herói só arranca quando há MAIS de 6 logos

### Quality

- **android:** bump 2.45.0 (`android-versionCode` 24500)

## [v2.44.1] — 2026-09-23

### Added

- **gamificação:** smoke — nova variável `SMOKE_GRACE_SECS` (por omissão 180 s) declarada no `smoke.yml`; os três caminhos testados localmente contra a produção (igual → passa, dentro da graça → repete, após a graça → falha rápida)

### Fixed

- **testes: o smoke falhou uma vez após o deploy v2.44.0 (condição de corrida)** — o smoke de produção corre logo que o `deploy-vercel` termina, mas a propagação da Vercel ainda servia a versão ANTIGA do rodapé durante ~1–3 min; o script tratava "versão diferente" como diferença real à PRIMEIRA tentativa e saltava as 16 repetições (run 35867352461: `rodapé não mostra v2.44.0` 14 s após o deploy; o re-run passou). Agora o veredicto "diferença real" só é emitido DEPOIS de uma janela de graça de 180 s de propagação (`SMOKE_GRACE_SECS`); dentro da janela continua a repetir com log mais claro (`tentativa 1/16: v2.44.0 — a aguardar 30s…`); diferenças reais (ex.: bump do rodapé esquecido) continuam a falhar depressa após a graça, sem queimar 8 minutos

### Quality

- **android:** bump 2.44.1 (`android-versionCode` 24410)

## [v2.44.0] — 2026-09-23

### Added

- **administração: scripts de terceiros pelo ADMIN, sem editar o HTML** — Admin → Configurações → novo bloco "Analytics e integrações": cole o snippet (Google Analytics/GA4, Google Tag Manager, Firebase, Facebook Pixel…) e ele é injectado no cabeçalho de TODAS as páginas em runtime (`site_settings.custom_head_html`, injectado por `analytics-scripts.tsx` com execução real dos scripts); activo de imediato ao recarregar — sem redeploy, sem tocar no HTML; aviso no ecrã para colar apenas código de confiança

### Changed

- **anúncios e parcerias:** i18n — 4 chaves novas (ad.analytics*) × 8 idiomas; i18n-check 0 em falta; correções de infraestrutura nos dicionários (spread `...PT` no topo de FR/DE/AR/SW/ZH)
- **notificações:** workflows — branch filter `workflow_run` verificado em todos os ficheiros; logs de CI confirmados via API (com token do remote — "ver Actions sempre que fizer push" verificado a cada push: faz parte do fluxo)
- **i18n: +2 500 traduções aplicadas às 7 línguas ("chaves sem traduções")** — levantamento completo de chaves cujo valor estava IGUAL ao PT: 336 em ES, 736 em FR, 728 em DE, 711 em AR, 716 em SW, 712 em ZH e 43 em EN foram traduzidas (assistidas por IA, com preservação de placeholders/HTML/marcas); chaves que só existiam via spread `...PT` foram inseridas como overrides explícitos (+640); placeholders verificados: 0 divergências nas 8 línguas
- **android: a app nativa deixa de precisar do build de export** — o passo "Gerar bundle completo da UI" saiu do android-build e windows-build (builds mais rápidos), o script `build-app-export.mjs` ficou marcado como DESCONTINUADO e os scripts npm `cordova:build`/`cordova:release` correm o Cordova directamente

### Fixed

- **android: a APP (Android/Windows) carregava SEM CSS e SEM dados** — o export estático embutido (v2.27–v2.43) não se sustentava no WebView: folhas de estilo e chamadas à API falhavam ao abrir. A app voltou a carregar a PLATAFORMA WEB de produção (carsailms.vercel.app): o shell de abertura (logo + barra de progresso + detecção de offline com "Tentar novamente") redirecciona para o site, e a UI corre SEMPRE na versão mais recente, com CSS e dados garantidos; o Electron (Windows) passa a carregar directamente a plataforma web
- **android: o logo do SPLASH não encaixava no círculo e tinha fundo branco** — o Android 12+ corta o ícone do splash num CÍRCULO e o APK usava o ic_launcher (quadrado, fundo branco, artwork full-bleed): o logo ficava cortado dentro de um círculo branco; novo `res/android/splash_icon.png` com fundo TRANSPARENTE e o logo a 62% do canvas (folga garantida dentro da máscara circular), sobre o fundo escuro do próprio splash (#1c1917); o ícone do shell de abertura também passou a transparente
- **i18n: a página "Sobre" não traduzia — Swahili/FR/DE/AR/ZH mostravam TEXTO EM PORTUGUÊS** — a página usa chaves `ab.*` que nos dicionários FR/DE/AR/SW/ZH estavam SEMPRE por definir explicitamente: caíam no fallback `...PT` e apareciam em português (em inglês funcionava porque EN tinha as chaves); agora TODAS as línguas têm as 27 chaves da página Sobre traduzidas
- **i18n: BUG LATENTE: as traduções definidas ANTES do spread `...PT` nos dicionários FR/DE/AR/SW/ZH eram sobrepostas pelo PT em runtime** — o objecto fazia `{ 'cert…': 'Certificat…', …, ...PT }`: em JS, o spread posterior GANHA e rebatia centenas de traduções explícitas com o texto PT; o spread passou para o INÍCIO de cada objecto (`{ ...PT, 'cert…': 'Certificat…', … }`) e as traduções existentes voltaram a funcionar (nº de chaves iguais ao PT em FR: 750 → 46)
- **actualizações: CI falhava no lint desde a actualização do dependabot para eslint 10** — o `eslint-plugin-react` (7.37.5, trazido pelo eslint-config-next) ainda não suporta eslint 10 (`contextOrFilename.getFilename is not a function`); eslint voltou a ^9.7.0 (compatível) e o lint voltou a passar localmente e no CI

### Quality

- **android:** bump 2.44.0 (`android-versionCode` 24400)

## [v2.43.0] — 2026-09-23

### Added

- **administração: admin muda a palavra-passe de qualquer utilizador** — novo botão de chave em cada linha (Admin → Utilizadores) abre um diálogo que define a nova palavra-passe no servidor pela API admin do Supabase; cada mudança fica no registo de auditoria
- **pagamentos: página dedicada de FORMADORES no admin com estatísticas completas** — Admin → Formadores: cartões por formador com cursos (publicados/total), aulas, alunos, conclusões, receita (pagamentos aprovados) e avaliação (reviews) + totais da plataforma; nova vista `admin_instructors`
- **administração: posts com miniatura e categoria** — novas colunas `thumbnail_base64` + `category` (schema v2.43); o editor de posts do admin ganha upload de miniatura + campo de categoria com sugestões; o blog público mostra a miniatura, o selo de categoria e filtros por categoria
- **administração: as conquistas ganharam páginas próprias em todas as áreas** — NOVA página "Conquistas" dedicada para ESTUDANTE e FORMADOR (item de menu) com o catálogo completo de medalhas, ícones/formas reais, progresso da colecção %, pontos/posição/streak; a página de gamificação deixa de acumular medalhas (banner leva à nova página); o ADMIN ganha a página dedicada de Conquistas (CRUD do catálogo + atribuição manual movidos para lá, gamificação fica com números/classificação)

### Changed

- **contas: o e-mail de recuperação passa a dizer a verdade** — o fluxo "esqueci a palavra-passe" enviava o e-mail fire-and-forget: com SMTP não configurado, o utilizador esperava para sempre; agora o servidor AGUARDA o envio e responde `mailConfigured/mailSent`, e a interface avisa quando o correio não está configurado
- **ui: 5 temas NOVOS imersivos que afectam todo o ambiente INCLUINDO os textos** — Néon (brilho ciano no espaço profundo), Cyberpunk (amarelo eléctrico no grafite), Pôr-do-sol, Candy e Café juntam-se ao selector de ambientes; ao contrário dos anteriores, estes também trocam as cores de texto e cartões nos modos claro E escuro
- **crachás:** schema v2.43 — posts.thumbnail_base64/category, badges.shape, 10 novas medalhas semeadas, `check_badges` estendido (streaks, cursos concluídos, trilhas, points_5000) — **re-aplicar o schema é obrigatório para as novas medalhas/campos de posts**
- **cursos: +10 medalhas novas e formas de medalha** — Lenda (5000 pts), Semana em Chamas (streak de 7 dias), Imparável (30 dias), Dedicado (5 cursos), Maratonista (10 cursos), Caminheiro (1.ª trilha), Trilha Vencida (trilha concluída), Crítico Construtivo, Borboleta Social, Pontaria Perfeita; as de streak/cursos/trilha são ATRIBUÍDAS AUTOMATICAMENTE pelo `check_badges` (estendido); as medalhas ganharam coluna `shape` (círculo/quadrado/hexágono/escudo) e o mapa de ícones cresceu +10 (zap, rocket, target, route, map, heart, users, clock, thumbs-up, lightbulb, book)

### Fixed

- **cursos: "Continuar curso" abria a 1.ª AULA em vez de onde parou** — a sala de aula escolhia sempre `lessons[0]` ao carregar; agora escolhe a PRIMEIRA aula NÃO concluída (com fallback à primeira quando está tudo feito), e actualizar a página volta ao ponto exacto onde ficou
- **cursos: "Marcar como concluída" devolvia "Sem permissão" mas a conclusão era gravada** — o cliente tentava actualizar `enrollments` directamente depois de concluir a aula, mas o guard da API só permite updates dessa tabela ao ADMIN → o estudante via o erro, a interface ficava desactualizada ("tudo bagunça") e só depois de actualizar a página a conclusão aparecia; a lição é gravada ANTES (por isso aparecia concluída no refresh)
- **cursos: o progresso do curso ficava a 0% em todo o lado excepto na sala de aula** — mesma causa raiz: o progresso da inscrição era recalculado PELO CLIENTE com uma chamada sempre negada; o recálculo agora acontece NO SERVIDOR (a `/api/data` recalcula progresso/is_completed/status logo após cada conclusão de aula), e o painel, os meus cursos e a página do curso reflectem-no de imediato
- **cursos: não havia botão visível para se inscrever numa trilha** — o CTA só aparecia para `role === 'student'`: quem via a página com conta admin/formador não via acção nenhuma (e no telemóvel parecia que o botão não existia); agora qualquer utilizador com sessão se inscreve, e visitantes continuam a ver "criar conta"
- **i18n:** i18n — 37 chaves novas × 8 idiomas; i18n-check 0 em falta; o script de inserção caiu no mesmo bug da "1.ª âncora" da v2.41 e foi corrigido com ancoragem na N-ésima ocorrência (scripts/i18n_v243.py)

### Quality

- **android:** bump 2.43.0 (`android-versionCode` 24300)

## [v2.42.1] — 2026-09-23

### Removed

- **i18n:** gamification importa `BADGE_ICONS` do shared (duplicação local removida); o editor de medalhas do admin já oferecia exactamente os nomes suportados; i18n — sem alterações

### Fixed

- **contas: medalhas ficavam SEM ícone — aparecia o texto cru ("star …")** — a base de dados guarda o ícone da medalha como NOME Lucide (`star`, `play`, `trophy`…), e a página de gamificação mapeava correctamente, mas a secção de colecções do perfil e o perfil público /u/ renderizavam a STRING crua como texto: o chip literalmente lia "star Primeiros Passos"; o mapa agora vive num único lugar (`shared.tsx` → `BADGE_ICONS` + `<BadgeIcon>`, com fallback ao ícone de award para nomes desconhecidos) e é usado pelas colecções do perfil, pelo perfil público (que agora TAMBÉM ganhou o ícone junto a cada medalha) e pela página de gamificação

### Quality

- **android:** bump 2.42.1 (`android-versionCode` 24210)

## [v2.42.0] — 2026-09-23

### Changed

- **pagamentos: admin pode atribuir/remover VIP** — novo botão de coroa em cada utilizador (Admin → Utilizadores) abre um diálogo com duração (7/30/90/180/365 dias, acumulativa se já tiver VIP) e remoção; escreve `vip_source='admin'` para distinguir de VIP da loja/assinatura; utilizadores com VIP mostram coroa na lista
- **testes: modais de confirmação estilizados ("SweetAlerts ou modais")** — os diálogos NATIVOS do browser (feios, em inglês, com aspecto de sistema) foram substituídos por um modal da plataforma com botões traduzidos; 30+ confirmações de eliminação/perigo convertidas (cursos, aulas, trilhas, posts, cupões, utilizadores, materiais, patrocínios, anúncios, instituições, entregas…) + os 3 `prompt()` nativos (notas de saques/rejeição de materiais) passam a modais com campo de texto; novo módulo partilhado `lms/confirm.tsx` (`askConfirm`/`askPrompt` com fila) montado no app-root
- **contas:** servidor — `equippedKindMap(kind)` unifica mapas de tag/moldura/capa lidos das colunas de profiles (fallback à flag); `equippedCoverMap` passa a usar a mesma fonte
- **anúncios e parcerias:** i18n — 9 chaves novas × 8 idiomas (`ad.vip*`); i18n-check 0 em falta; scripts/migrate_confirm_v242.py (migração de confirms, fica como registo)

### Fixed

- **cursos: comprar na loja NÃO descontava pontos** — causa raiz na base de dados: a constraint `points_ledger_action_check` (lista fechada de acções) nunca incluía `shop`/`shop_grant`/`referral`/`path_enroll`; o RPC `add_points` violava o CHECK, o erro era engolido pela rota e a compra prosseguia com o item GRÁTIS; agora a constraint aceita todas as acções usadas pela app (schema v2.42 — **re-aplicar o schema é obrigatório**) e a rota verifica o resultado do RPC: se a dedução falhar, a compra aborta sem entregar o item
- **android: molduras redondas viravam rectângulos/"banners"** — o anel da moldura esticava-se em pais flex/grid SEM alinhamento: mensagens de grupo (esticava verticalmente), perfil público do formador no telemóvel (`flex-col` → esticava horizontalmente tipo capa) e pódio do ranking; o `UserAvatar` agora tem tamanho próprio (`w-fit h-fit`) que nenhuma disposição estica, e os pais flex das mensagens/perfil ganham alinhamento explícito
- **contas: equipar tag/moldura/capa às vezes não aparecia** — havia DUAS fontes de verdade: os avatares liam a flag antiga `user_cosmetics.equipped` enquanto a loja e `my_cosmetics` liam as colunas `profiles.equipped_tag_id/equipped_frame_id/equipped_cover_id`; quando divergiam (linhas antigas, atribuição manual), o avatar ficava sem o cosmético; agora os mapas do servidor (molduras e capas em TODAS as vistas) leem PRIMEIRO as colunas de profiles — a mesma fonte da loja — com fallback à flag antiga

### Quality

- **certificados:** schema v2.42 — `points_ledger_action_check` recriada com `lesson, quiz, enrollment, course, certificate, review, streak, challenge, manual, shop, shop_grant, referral, path_enroll` (662 statements parseados com pglast, 24 valores jsonb OK); rota da loja verifica `ded.error` antes de registar a compra
- **android:** bump 2.42.0 (`android-versionCode` 24200)

## [v2.41.0] — 2026-09-23

### Added

- **cursos:** i18n — 1 chave nova × 8 idiomas (`h.morePosts`); o botão dos cursos reutiliza `h.cta1` ("Explorar cursos"); i18n-check 0 em falta

### Changed

- **cursos: botões "ver mais" na página inicial** — as secções "Cursos em destaque" e "Últimos posts" tinham um botão "Ver todos" que SÓ aparecia em ecrãs ≥640px (`hidden sm:flex`): no telemóvel as secções ficavam sem forma de chegar ao catálogo completo; agora cada secção tem um botão centrado abaixo da grelha — **"Explorar cursos"** abre a lista completa de cursos e **"Ler mais posts"** abre o blog; em desktop mantém-se o botão discreto no cabeçalho da secção (sem duplicação)

### Quality

- **android:** bump 2.41.0 (`android-versionCode` 24100)

## [v2.40.0] — 2026-09-23

### Added

- **administração: capa (banner) no perfil** — novo tipo de item `cover` na loja (4 capas gradiente iniciais: Aurora, Oceano, Floresta e Galáxia; o admin pode criar mais com imagem/GIF ou gradiente nos dois tons); comprar com pontos e equipar como tag/moldura; **utilizadores comuns escolhem/compram capas NA LOJA**, enquanto **VIP activos, formadores verificados e admin podem carregar a SUA imagem ou GIF** (até 1,5 MB — imagens são redimensionadas, GIFs mantêm a animação) directamente na edição do perfil; a capa aparece no cartão de identidade do perfil (todas as áreas) e no perfil público /u/ (com o gradiente suave de sempre como fallback); garantia no SERVIDOR por trigger SQL — só VIP/verificado/admin pode definir `cover_url`

### Changed

- **cursos: secção de cursos relacionados abaixo do curso** — até 4 cartões de cursos publicados que partilham a MESMA TRILHA (learning_path_items, primeiro) ou a MESMA CATEGORIA (depois), calculados no servidor dentro do course_detail; clicar abre o curso como em qualquer outra grelha
- **crachás: interruptor "Gratuita" separado no editor de aulas** — formador e admin passam a ter DOIS interruptores independentes: "Aula prévia" (única por curso, aberta a visitantes) e "Gratuita" (marca informativa, sem limite por curso); badges PRÉVIA e Gratuita independentes nas listas de aulas
- **i18n:** i18n — 11 chaves novas × 8 idiomas (`co.related`, `co.freeSwitch`, `shop.kind_cover`, `pf.cover*`); i18n-check 0 em falta

### Fixed

- **contas:** servidor — `equippedCoverMap()` + `resolveCover()` no /api/views (a capa equipada da loja segue o perfil público), `my_cosmetics` devolve `equipped_cover_id` + `cover_url` (só a VIP/verificados), /api/shop equipa/desequipa capas
- **cursos: todas as aulas gratuitas viravam prévia** — a prévia passou a ser a aula marcada `is_preview` (nova coluna, uma por curso) e, sem marca, a PRIMEIRA aula do curso; aulas gratuitas deixam de ficar automaticamente assistíveis a visitantes; migração: cursos com EXACTAMENTE uma aula gratuita mantêm a intenção do formador (essa aula vira a prévia escolhida)
- **crachás: página de detalhes do curso transbordava no telemóvel** — a grelha usava `grid lg:grid-cols-3` SEM `grid-cols-1` base: no mobile a trilha implícita crescia até ao min-content do currículo (número + ícone + badge + duração não encolhíveis ≈ 457px) e a página inteira ficava com scroll horizontal (medido: documento 489px num ecrã de 390px); corrigido com `grid-cols-1` (minmax(0,1fr)) + `min-w-0` nas colunas + linhas do currículo com `flex-wrap`; perfil público /u/ também ganhou `px-4` (o conteúdo colava às margens do ecrã) e `min-w-0`
- **ui: imagens do herói não preenchiam o círculo** — os logos redondos usavam `object-contain` com padding: logos de fundo sólido apareciam como "quadrados dentro de círculos"; agora `object-cover` sem padding preenche o círculo por completo
- **contas: equipar um cosmético desequipava os outros tipos** — o `equip` limpava o flag `equipped` de TODOS os itens do utilizador (equipar uma tag apagava a moldura das conversas/grupos); agora desequipa apenas itens do MESMO tipo

### Quality

- **cursos:** schema v2.40 — `lessons.is_preview` (boolean, com migração de prévia única), `shop_items.kind` passa a aceitar `cover`, `profiles.equipped_cover_id` + `profiles.cover_url`, trigger `enforce_cover_upload` (bloqueia `cover_url` em não-VIP/não-verificados, exceto admin), 4 capas iniciais da loja; 660 statements parseados com pglast e 24 valores jsonb validados (0 erros)
- **android:** bump 2.40.0 (`android-versionCode` 24000)

## [v2.39.3] — 2026-09-23

### Changed

- **cursos: molduras equipadas acompanham o avatar EM TODOS os lados** — a moldura da loja aparecia só no cabeçalho, sidebars e perfil; agora o servidor devolve `frame` em todas as vistas com avatares e o cliente passa-a em todos os locais: conversas e contactos de chat, mensagens directas (aluno e admin), pedidos e lista de amigos, pesquisa de @username, perfil público /u/, grupos (mensagens, membros e candidatos), página do curso (formador), perfis públicos de formador (/t/ e instructor_public) e entregas de trabalhos; o avatar do chatbot e o da barra superior das áreas também levam a moldura do próprio utilizador
- **anúncios e parcerias: logotipos de colaboradores/patrocinadores REDONDOS** — no herói e na faixa antes do rodapé, os logos passam a viver num círculo perfeito (quadrado com object-contain, como os avatares) e os nomes sem imagem ficam em pílula totalmente redonda
- **i18n:** i18n — 3 chaves novas × 8 idiomas (`mfa.notEnabled`, `mfa.network`, `mfa.sessionOld`); i18n-check 0 em falta

### Fixed

- **i18n: aba de Segurança mostrava "MFA_FAILED" sem explicação** — os erros do GoTrue (Supabase Auth) eram achatados para um código cego quando a resposta não tinha os campos esperados; agora o servidor extrai a causa REAL (estado HTTP + mensagem, com tolerância a corpos não-JSON) e o cliente traduz os casos conhecidos: **MFA_DISABLED** ("2FA não está activado no teu projecto Supabase — Authentication → Factors → TOTP"), **MFA_NETWORK** (sem contacto com o servidor) e sessão expirada (401/403) — os restantes mostram o detalhe real em vez de "MFA_FAILED"
- **contas:** tipo partilhado `AvatarFrame` (shared.tsx) usado pelo `UserAvatar`, pelo servidor e pelos clientes; helper `equippedFrameMap()` no /api/views resolve a moldura equipada por utilizador (user_cosmetics × shop_items) com fallback silencioso se a loja não estiver configurada

### Quality

- **android:** bump 2.39.3 (`android-versionCode` 23903)

## [v2.39.2] — 2026-09-23

### Fixed

- **certificados: schema.sql falhava ao aplicar — `invalid input syntax for type json` na linha do Discord** — o bloco de definições da v2.38 inseria strings SQL nuas (`''` e `payments,enrollments,…`) na coluna `site_settings.value`, que é **`jsonb`** (string vazia não é JSON válido; o editor parava no primeiro erro, mas o `discord_events` também falharia a seguir); corrigido para literais JSON próprios — `'""'` para strings vazias e `'"payments,enrollments,certificates,posts,donations"'` para a lista de eventos, na convenção que a app já usa ao ler (o supabase-js devolve o JSON já parseado); 24/24 valores jsonb validados e 650 statements parseados sem erros
- **api/backend:** validador permanente **`scripts/validate_schema_json.py`** — percorre todos os inserts em colunas jsonb do schema e valida cada literal como JSON (apanha estes erros antes do deploy)

## [v2.39.1] — 2026-09-23

### Fixed

- **android: o config.xml era XML inválido — a causa real dos builds Android falhados** — o comentário do cabeçalho continha `--` (ilegal dentro de comentários XML; "Parsing config.xml failed") e o config-file da v2.36 usava o prefixo `android:` **sem declarar `xmlns:android`** ("unbound prefix"); ambos corrigidos — o `cordova platform add android@14` agora analisa o ficheiro sem erros (o erro era invisível porque o cordova-cli 12 no Node 22 rebentava antes de o mostrar)
- **android: workflow legado Capacitor removido** — o build-and-release.yml (era pré-v2.25) duplicava o android-build com o fluxo obsoleto do Capacitor e falhava nas permissões de release ("Resource not accessible by integration"); removido — o android-build.yml é a pipeline mantida
- **testes: workflow smoke** — filtro `branches` corrompido corrigido para `[main]` e retries da verificação de versão duplicados para 16×30 s (8 min), para deploys da Vercel mais lentos não derrubarem o teste

## [v2.39.0] — 2026-09-23

### Added

- **cursos: amizades** — adicionar amigo por **@username ou pesquisa de nome** (`Estudante → Amigos`), com **aceitar/recusar** do outro lado; amigos **vêem os cursos inscritos uns dos outros**, **conversam directamente** (a lista de contactos das mensagens passa a incluir amigos — antes só formadores dos cursos inscritos) e **mencionam-se em grupos**; pedidos recusados podem ser reenviados e pedido mútuo aceita-se automaticamente
- **cursos: grupos de estudo com auditoria completa** — novas páginas `student/groups` e `instructor/groups`: **formadores criam grupos e adicionam os seus estudantes** (inscritos nos seus cursos — validado no servidor) **e amigos**; **estudantes só criam grupo com VIP** e só podem **adicionar amigos**; admins podem tudo; cada mutação (criação, edição, entrada/remoção de membro, saída, apagar mensagem) fica em **`group_audit`, visível ao dono e ao admin** (autor, alvo, data, detalhes)
- **contas:** novo endpoint **`/api/social`** — `username.set`, `friend.request/respond/remove`, `group.create/update/delete/add_member/remove_member/leave/message/delete_message` com **todas as regras de negócio validadas no servidor**; inserts de DM via `/api/data` passam a gerar **notificações de menção**; `/api/views` ganha 9 vistas sociais (`my_friends`, `friend_requests`, `users_lookup`, `public_profile`, `my_groups`, `group_detail`, `group_messages`, `group_audit`, `group_candidates`); `chat_contacts` inclui amigos aceites

### Changed

- **cursos: perfis públicos com @username** — cada conta passa a ter um **@username público** (`/u/<username>`): cartão com avatar, bio, emblemas (coroa VIP, selo verificado), data de membro e contagem de amigos; a página mostra os **cursos inscritos com progresso — visíveis para amigos aceites** (ou o próprio/admin), com aviso de privacidade para os restantes; usernames existentes foram gerados automaticamente (derivados do nome, sem duplicados) e são editáveis em **Perfil → @username** (3–24 caracteres, únicos, validados no servidor)
- **contas:** schema v2.39 (idempotente) — `profiles.username` (+ índice único case-insensitive + backfill dos utilizadores existentes + trigger de signup com fallback único), `friendships` (pending/accepted/declined, par único nas duas direcções, RLS), `study_groups` / `group_members` / `group_messages` / `group_audit` com RLS
- **contas:** SEO — `/u/<username>` tem título próprio com `noindex` (dados pessoais)
- **i18n: 70 chaves i18n novas × 8 idiomas** — (`fr.*`, `u.*`, `gr.*`, `pr.username*`, `n.friends`, `n.groups`) — 0 em falta

### Removed

- **android: voz do chatbot 100% nativa** — o TTS/STT do servidor (falhava sem provedor de IA e gastava tokens) foi removido: **ler respostas usa `window.speechSynthesis`** (vozes do sistema, offline, zero tokens, voz ajustada ao idioma) e **o microfone usa a Web Speech API** (`SpeechRecognition` no Chrome/Edge/Safari) **ou o plugin nativo na APK**; os botões escondem-se quando não há suporte

### Fixed

- **contas: menções @username** — escrever `@username` nas **conversas de grupo e directas** destaca a menção e **envia notificação à pessoa mencionada** (só usernames reais resolvem; em grupos só notifica membros); mensagens de grupo e DMs renderizam menções destacadas
- **android: quebra de texto nos cartões pequenos no telemóvel** — cartões pequenos com ícones (pontos, estatísticas) quebravam o texto **letra a letra** ou cortavam com "…": o `StatCard` (usado em 6 dashboards) passa a **empilhar o ícone acima do texto no mobile** e quebra por palavras (`break-words`) — sem wraps rigorosos nem truncagem
- **desktop: workflow do Windows** — o electron-builder não detectava o repositório ("Cannot detect repository by .git/config"): `desktop/package.json` agora tem `repository` + `author` e o workflow compila com `--publish never` (os artefactos são anexados pelo passo de release)
- **android: workflow do Android** — o cordova CLI 12 instalado no runner **rebentava com Node 22** (`The "code" argument must be of type number … ERR_UNHANDLED_ERROR`, escondendo o erro real): o workflow usa agora **o cordova 13 do próprio projecto** (devDependency mantida pelo dependabot), que corrige o bug do exit code string e mostra os erros reais do build

### Quality

- **android:** bump 2.39.0 (`android-versionCode` 23900)

## [v2.38.0] — 2026-09-23

### Added

- **cursos: aula prévia por curso** — cada curso pode marcar **uma aula como prévia** ("Aula prévia"): na página do curso a linha fica destacada e **qualquer visitante — mesmo sem conta — pode assisti-la num diálogo** (embed YouTube/Vimeo, vídeo directo ou texto rico) com botão "Inscrever-te"; o editor de aulas do formador e do admin ganha um switch próprio **"Aula prévia"** e **garante uma única prévia por curso** (marcar uma desmarca as outras automaticamente)
- **administração: slider de colaboradores no herói** — nova tabela **brand_logos** + página **Admin → Colaboração** onde os logotipos são carregados **em base64** (nome, link, ordem, activo); o herói da home mantém a **linha divisória** e passa a mostrar ao lado um **marquee CSS** com os logotipos dos colaboradores (pausa ao pairar; sem imagem mostra o nome)
- **contas: utilizador gere as próprias notificações** — cada cartão tem agora **"marcar como lida"** e **"apagar"** (sem abrir o modal), além de **"Apagar lidas"**; a API ganha as acções `delete` e `delete_read` limitadas ao dono
- **certificados: integração com Discord** — novo `src/lib/discord.ts` espelha eventos da plataforma no servidor da comunidade por **webhook**: pagamentos aprovados, inscrições, certificados, posts publicados, doações aprovadas e anúncios do staff (cada um activável); **Admin → Definições → Discord** guarda o **link de convite público** (mostra o ícone Discord no rodapé quando definido), o webhook (só no servidor) e o botão **"Enviar teste"** (`/api/discord`)
- **desempenho:** `/api/views` — nova vista pública `brand_logos_public` (com cache de convidados); whitelist do `/api/data` ganha `brand_logos`

### Changed

- **anúncios e parcerias: slider de patrocinadores antes do rodapé** — a mesma página gere os **patrocinadores**; uma faixa elegante aparece **antes do rodapé na home e no Sobre** (só quando há patrocinadores activos)
- **certificados: bot do Discord** — `scripts/carsai-discord-bot.mjs` (discord.js, autónomo) responde a `!carsai ajuda/stats/cursos/top/cert` com **dados públicos da plataforma** (estatísticas, pesquisa de cursos, ranking, verificação de certificados)
- **anúncios e parcerias:** schema v2.38 (idempotente) — tabela `brand_logos` (kind collab/sponsor, base64, ordem, activo) com leitura pública e escrita admin (RLS) e seeds `discord_*`
- **notificações:** `/api/notifications` — alvo `custom` (`user_ids[]`), acções `delete`/`delete_read`; `notifyDataEvent` espelha no Discord **antes** do gate de SMTP (funciona sem SMTP)
- **anúncios e parcerias: 52 chaves i18n novas × 8 idiomas** — (col.*, dis.*, nf.*, h.collabs/h.sponsors, co.previewSwitch, em.extraEmails) + **15 chaves de taxas reescritas × 8** — 2164 chaves, 0 em falta

### Fixed

- **contas: selecção de destinatários com checkboxes** — o envio personalizado de **notificações** e **e-mails** deixa de ser escrito à mão: uma **lista de utilizadores com pesquisa** (nome, e-mail, papel, todos/ninguém, contador) é agora o selector; as notificações ganham o alvo `custom` (o servidor resolve até 500 utilizadores) e o e-mail mantém um campo opcional para endereços externos
- **i18n: contaminação de idiomas no i18n** — auditoria completa encontrou e corrigiu **textos na língua errada**: o **pt tinha 11 textos de taxas em espanhol** (exactamente o "taxa → tasa" reportado: cm.*, ky.*, ins.*, wd.*), o **sw tinha 15 textos em chinês**, o **fr 14 em árabe** e o **de 1 em árabe**; os **15 textos de taxas foram reescritos nas 8 línguas** com o esquema actual (25/30% · instituição 15/20+10 · materiais 15%) — en/es/de tinham **percentagens antigas (20/25)** e ficaram coerentes

### Quality

- **android: tags de versão** — `scripts/tag-release.mjs` marca a tag da versão actual (`v2.38.0`) e envia-a **após cada deploy**, acionando automaticamente os workflows `android-build` e `build-and-release`
- **android:** bump 2.38.0 (`android-versionCode` 23800)

## [v2.37.0] — 2026-09-22

### Added

- **cursos: SEO por página** — cada URL público tem agora **título, descrição e imagem próprios** (`generateMetadata` no catch-all): aba do navegador, Google e prévias sociais; **cursos** com thumbnail real (`/api/thumb/[id]`) e canonical para `/c/<slug>`; **posts** com **excerto e capa real** (nova rota `/api/cover/[id]`) e canonical para `/b/<slug>`; áreas autenticadas ficam com `noindex` / per-page SEO with real OG images

### Changed

- **testes: cadeia de provedores por variáveis de ambiente** — se o provedor configurado no painel falhar, o bot tenta **automaticamente** qualquer provedor com chave no ambiente, pela ordem: `ZAI_BASE_URL` → `OPENROUTER_API_KEY` → `GROQ_API_KEY` → `OPENAI_API_KEY` → `GEMINI_API_KEY`; o mesmo para a geração assistida de quizzes e para o diagnóstico **Admin → Chatbot → Testar** (agora mostra a cadeia env) / env-based provider fallback chain
- **cursos: slugs nos URLs** — cursos, posts, trilhas e categorias passam a usar **slugs em vez de ids**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>` e `/courses?cat=<slug>`; os cartões (catálogo, trilhas, blog, formador) e os atalhos do estudante navegam pelo slug; os formatos antigos `/course?id=…` continuam a funcionar (compatibilidade com QR codes e partilhas) / slug-based URLs everywhere
- **cursos:** sitemap.xml actualizado — inclui `/course/<slug>`, `/post/<slug>` e `/path/<slug>` (além de `/c/*` e `/b/*`), posts com capa e trilhas publicadas
- **i18n:** widget do chatbot simplificado — rodapé mostra o **motor real** (GLM, Groq, OpenRouter, Gemini, …); os erros do servidor chegam com código (`no_provider`) e são traduzidos no cliente
- **i18n:** dicas do admin reescritas nos 8 idiomas — explicam a cadeia de fallback env e que **só a IA responde** (o CarsaiBrain é contexto)

### Removed

- **cursos: Chatbot usa IA a sério** — o CarsaiBot **responde SEMPRE por IA**; o **CarsaiBrain deixou de responder** — passa a ser apenas **fonte de contexto** (catálogo, gamificação, página actual, trechos RAG das aulas) no system prompt da IA. Sem nenhum provedor disponível o widget mostra uma **mensagem de erro clara traduzida nos 8 idiomas** (`cb.noProvider`) — nunca mais respostas locais "falsas" / CarsaiBrain is context-only, AI always answers
- **administração: IA on-device removida** — o painel "IA no dispositivo" (transformers.js, downloads de ~100–350 MB que nunca terminavam e não eram usados) foi **apagado por completo** (`src/lib/on-device-ai.ts` eliminado, UI do widget simplificada, chaves `cb.od*` removidas dos 8 dicionários) / on-device AI removed
- **anúncios e parcerias: 1 chave i18n nova + 10 removidas + 2 reescritas × 8 idiomas** — (`cb.noProvider`, `cb.od*` fora, `ad.aiHint`/`ad.providerHint`) — 2112 chaves, 0 em falta

### Fixed

- **cursos: NAVEGAÇÃO RESTAURADA (crítico)** — desde a v2.35 que **qualquer página ficava presa no home** (o URL mudava mas a vista não): o componente que substituiu o inicializador do router na v2.35 **perdeu a chamada `initRouter` e o carregamento da sessão/definições**. Tudo restaurado (`initRouter` + `loadSession` + `loadSettings` + callback OAuth) — os URLs `/courses`, `/blog`, `/student/*`, `/admin/*` etc. voltam a renderizar as páginas certas e a sessão carrega / critical routing fix
- **ia: logo do herói** — o azulejo do herói usava `/logo.svg`, que era o **logótipo de terceiros z.ai**; agora usa `/logo.png` (a marca oficial CARSAI ACADEMY, preto/vermelho) e o `logo.svg` foi substituído por uma **marca vetorial própria** (C + capa de formando) / hero shows the real platform logo

### Quality

- **android:** bump 2.37.0 (`android-versionCode` 23700)

## [v2.36.0] — 2026-09-22

### Changed

- **cursos: rubricas nos trabalhos** — o formador pode anexar uma **rubrica** opcional (até 10 critérios, cada um com pontos máximos) a qualquer trabalho, directamente no editor de aulas; o total dos pontos é mostrado durante a edição
- **cursos: PDF das aulas descarregável na web** — um botão **"Descarregar PDF"** aparece nas aulas PDF (download por data-URL, funciona em qualquer navegador)
- **cursos: PDF das aulas offline na app Android** — com o `cordova-plugin-file`, a app nativa troca o download por **"Guardar no dispositivo"**: o PDF é gravado no armazenamento da app e fica **disponível offline** (estado por aula, com tratamento de erro)
- **android: voz do CarsaiBot na app nativa** — o APK passa a usar **reconhecimento de fala nativo** (`cordova-plugin-speechrecognition`) com o reconhecedor do sistema no idioma do widget (pt-PT, en-US, es-ES, fr-FR, de-DE, ar-SA, sw-KE, zh-CN); o botão do micro aparece assim que a ponte do plugin está pronta, e o caminho `MediaRecorder` do WebView continua como alternativa na web/PWA
- **cursos: cache de convidados alargada** — a cache em memória de 60 s para convidados passa a cobrir **8 vistas públicas**: catálogo de cursos, trilhas, **detalhe do curso, perfis públicos de formador/trainer, lista do blog, estatísticas públicas e ranking** (chaves de cache com parâmetros; só respostas sem sessão são alguma vez cacheadas)
- **cursos:** schema v2.36 (idempotente) — `assignments.rubric` (jsonb) + `assignment_submissions.rubric_scores` (jsonb) e índices para as listagens grandes: `activity_logs(created_at desc)`, `lesson_progress(user_id)`, `lesson_progress(course_id)`, `enrollments(student_id)`
- **api/backend:** lista branca do `/api/data` — `rubric` nos trabalhos e `rubric_scores` nas entregas (payload sanitizado)
- **android:** `config.xml` — `cordova-plugin-file@^8.1.3` + `cordova-plugin-speechrecognition@^1.2.0` e permissões `RECORD_AUDIO`/`MODIFY_AUDIO_SETTINGS` via `config-file`
- **i18n: 14 chaves i18n novas × 8 idiomas** — (asg.rubric*, pdf.*) — **2121 chaves, 0 em falta**

### Fixed

- **testes: correcção por critérios** — quando o trabalho tem rubrica, o diálogo de correcção passa a ter **um campo de pontos por critério** e a **nota é calculada automaticamente** (soma dos pontos ÷ total da rubrica → 0–100%); os pontos atribuídos ficam guardados como snapshot na entrega
- **testes: decomposição da nota para o estudante** — as entregas corrigidas mostram os **pontos por critério** (nome, `pontos/máx.` e barra de progresso) por baixo da nota final no painel da aula

### Quality

- **android:** bump 2.36.0 (`android-versionCode` 23600)

## [v2.35.0] — 2026-09-22

### Added

- **anúncios e parcerias: cartão "Ativar push" em todos os perfis** — os perfis de estudante, formador, admin, instituição e parceiro ganham um cartão de opt-in push (estado, aviso de navegador não suportado, opção de desativar)
- **testes: monitorização de uptime no CI** — novo workflow `uptime.yml` faz ping ao `/api/health` a cada 15 minutos (3 tentativas); em falha abre/actualiza uma issue 🚨 e **fecha-a automaticamente na recuperação** — sem credenciais externas
- **certificados:** as Definições do admin ganham o bloco **"Notificações push"** — chaves VAPID pública/privada com botão **"Gerar chaves VAPID"** (sem terminal), chave de servidor FCM opcional, e o campo da **taxa do certificado de trilha** no bloco de certificados

### Changed

- **certificados: certificados de TRILHA** — quando o estudante conclui **todos os cursos publicados** de uma trilha, aparece um cartão dourado **"Certificado de trilha disponível"** em *As minhas trilhas*; o pedido suporta **provedores automáticos** (Stripe/PayPal com equivalente em USD, M-Pesa/e-Mola) e **métodos manuais**; o certificado é emitido **no servidor quando o pagamento é aprovado** (taxa `path_cert_fee` = 250 MT, editável no admin, `0` = grátis com emissão imediata validada)
- **certificados: certificados de trilha verificáveis publicamente** — os seriais começam por `CARSP-…` e a página `/verify` consulta as duas tabelas e mostra o **tipo** (curso ou trilha)
- **api/backend: `/api/health`** — endpoint público de saúde com versão, latência da BD e estado (usado pelo monitor de uptime e por qualquer verificador externo)
- **certificados:** as colecções nos perfis passam a mostrar **certificados de trilha** numa secção própria com atalho de verificação
- **certificados:** schema v2.35 (idempotente) — tabela `path_certificates` + RLS, `payments.path_id`, `push_tokens.keys` (jsonb), tabela `error_reports` + RLS (insert só via service role), seed `path_cert_fee` = 250
- **certificados:** `/api/data` — validação do certificado de trilha no insert de pagamentos (inscrição + conclusão a 100% de todos os cursos publicados), política de emissão grátis para `path_certificates`, `error_reports` só-admin
- **certificados:** `/api/views` — `paths_student` devolve `path_cert_serial`/`path_cert_issued_at`; `verify_certificate` passa a consultar também os certificados de trilha
- **notificações:** dependência `web-push` + `@types/web-push`; `register_push` aceita subscrições Web Push (`endpoint` + `keys`); o fan-out de notificações envia por **Web Push e FCM**
- **i18n: 49 chaves i18n novas × 8 idiomas** — (pc.*, push.*, er.*, set.push*, set.pathCertFee*, verify.kind*) — **2107 chaves, 0 em falta**

### Removed

- **android: notificações push reais (Web Push / VAPID)** — o navegador pede permissão, registra o service worker `/sw.js` e guarda a subscrição no servidor; o envio de notificações com "push" activado passa a chegar como **notificação real do sistema** (subscrições expiradas com 404/410 são removidas automaticamente); o caminho FCM legado continua a funcionar para as apps nativas

### Fixed

- **administração: monitorização de erros do cliente** — um gancho global reporta `window.onerror` / `unhandledrejection` (com limite, silencioso) para `/api/errors`; o admin ganha a página **Admin → Erros** com filtros por estado, pré-visualização da pilha, "marcar como resolvido" e eliminar

### Quality

- **android:** bump 2.35.0 (`android-versionCode` 23500); o script de bump actualiza também a versão reportada pelo `/api/health`

## [v2.34.0] — 2026-09-22

### Added

- **pagamentos: área do parceiro `/partner/*`** — contas associadas a parceiros ganham autoridade própria: **Dashboard** com plano e estatísticas (impressões, cliques), **Anúncios** com **planos Grátis (1) / Básico (5) / Premium (15)** aplicados no servidor, **moderação** (o anúncio entra pendente e o admin aprova/activa), pausa/activação dos aprovados, e **Blog** (artigos como rascunho que o admin publica); o admin associa a conta e escolhe o plano em **Admin → Parceiros**

### Changed

- **certificados: página de Ferramentas redesenhada com catálogo** — cada ferramenta passa a ter **nome, descrição e ícone** num cartão do catálogo; para além de Pomodoro, Flashcards, Notas e Verificação de certificados, chegam **3 ferramentas novas**: **Conversor MZN↔USD** (usa a taxa oficial da plataforma), **Calculadora de notas** (média ponderada + nota necessária no exame final) e **Checklist de estudos** (tarefas com prazos e progresso)
- **certificados: KYC completo** — a verificação de formadores passa a pedir: **documento de identificação** (BI, Passaporte, Carta de condução ou outro) com **frente e verso**, **certificado/diploma + instituição**, **CV**, **foto tipo passe** e **nacionalidade** (número, data de nascimento e profissão incluídos); tudo convertido em base64
- **administração: revisão de KYC sem zip** — o admin vê **todos os documentos renderizados inline** num diálogo de revisão (imagens e PDFs, incluindo o CV), com descarregamento opcional por documento; a tabela mostra identidade, documentos anexados e estado
- **pagamentos: área da instituição `/organisation/*`** — área administrativa completa para o dono: **Dashboard** (membros, cursos, estudantes, receita, pedidos de entrada, inscrições recentes), **Membros** (aprovar/remover), **Cursos dos membros** (com filtros), **Aulas** (auditoria curricular), **Auditoria** (actividade dos membros), **Comunicação** (notificações para membros e estudantes dos cursos da instituição), **Receitas** (quota da instituição) e **Definições** (nome, descrição, contactos, logótipo) — tudo com o shell próprio em tom teal
- **anúncios e parcerias: perfil POR ÁREA** — cada área tem o seu `/profile`: **`/student/profile`, `/instructor/profile`, `/admin/profile`, `/organisation/profile` e `/partner/profile`**; o `/profile` antigo redirecciona para o da conta
- **gamificação: "comissão" passa a "taxa"** — em toda a plataforma (página de taxas, ganhos, saques, verificação, instituições) — evita confusão
- **cursos: taxas de curso ajustadas para 25–30%** — : **25% verificado / 30% não verificado** para formadores independentes; formadores de instituição mantêm a taxa total em **25/30%** (15/20% plataforma + 10% instituição)
- **geral: taxa de materiais = 15%** — o vendedor recebe **85%** de cada venda aprovada (independente ou instituição)
- **administração:** as taxas passam a ser **editáveis no admin** (Definições → Taxas) e lidas do banco na repartição (`fee_*` com fallback aos valores acima)
- **pagamentos:** schema v2.34 (idempotente) — 15 colunas novas em `kyc_submissions` (id_type, id_number, nationality, birth_date, profession, id_front/back, cert, cv, photo — base64 + nome), constraint de `doc_type` relaxada, settings `fee_*` semeadas, `partners.user_id/plan/contact_email`, `ads.created_by/status` (default `approved` para as linhas existentes)
- **administração:** `/api/file` passa a servir **todos os documentos do KYC** por campo (`doc`, `id_front`, `id_back`, `cert`, `cv`, `photo`) com permissão dono/admin
- **pagamentos:** `/api/data` — políticas novas: anúncios de parceiros com limite de plano e moderação, posts de parceiros (rascunho), donos de instituição podem **notificar membros e estudantes dos cursos dos membros**; whitelist de colunas actualizada (kyc, ads, partners)
- **i18n:** chaves i18n novas **192 × 8 idiomas** (tl.*, ky.*, org.*, pt.*, ins.*, set.fee*, n.*) + **15 actualizações de terminologia × 8**; **2058 chaves, 0 em falta**

### Fixed

- **equipa:** fix — criar uma instituição **não criava a linha de dono** em `institution_members`; a partir da v2.34 o criador fica dono activo (com fallback por `owner_id` para instituições antigas)
- **cursos:** `/api/views` novas — `org_overview`, `org_courses`, `org_lessons`, `org_activity`, `org_earnings`, `org_people`, `partner_overview`, `users_lite`; as vistas org resolvem a instituição por membro activo **ou** por `owner_id` (legado)
- **cursos:** motor de taxas (`feePcts`) com settings no servidor — `recordSplit` passa a usar `kind` (curso vs material) para aplicar os 25–30% ou os 15% fixos

### Quality

- **android:** bump 2.34.0 (`android-versionCode` 23400)

## [v2.33.0] — 2026-09-22

### Added

- **certificados:** as Definições do admin ganham o bloco **"Certificados, saques e moeda"** (taxa do certificado, taxa USD, mínimos de saque por verificação) e cada método de pagamento tem agora um **selector de moeda**
- **certificados:** `/api/payments/checkout` — novo `kind: 'certificate'` (valida conclusão a 100%, sem certificado duplicado, taxa no servidor + conversão USD para Stripe/PayPal); o checkout de cursos/Premium converte com a taxa do admin no servidor

### Changed

- **certificados: certificados pagos (250 MT)** — concluir um curso deixa de emitir certificado automaticamente: aparece um cartão dourado **"Certificado disponível"** na sala de aula com a taxa da plataforma (**`cert_fee` = 250 MT**, configurável, `0` = grátis); o diálogo de pedido suporta **provedores automáticos** (Stripe/PayPal com equivalente em USD, M-Pesa/e-Mola push) e **métodos manuais** (método + referência + comprovativo); o certificado é emitido **no servidor quando o pagamento é aprovado** e o estudante é notificado
- **api/backend: mínimo de saque por verificação** — **2 500 MT para formadores verificados** e **5 000 MT para não verificados** (substitui a definição única de 50 MT); imposto no servidor no pedido e mostrado na página de saques
- **navegação: logótipo da marca no herói (preto/vermelho)** — o herói da página inicial mostra agora a marca Carsai num azulejo preto com **brilho vermelho**, além de uma luz ambiente vermelha suave no fundo
- **cursos: secção "Últimos posts" na página inicial** — os 3 posts mais recentes do blog aparecem **abaixo dos cursos em destaque** (capa, título, resumo, autor/data) com atalho "Ver todos" para o blog
- **certificados:** schema v2.33 (idempotente) — `payments.pay_kind` (`course`/`premium`/`certificate`) + definições semeadas `wd_min_verified=2500`, `wd_min_unverified=5000`, `cert_fee=250`, `usd_mzn_rate=64`
- **certificados:** `/api/data` — pagamentos de certificado validam conclusão/duplicado/taxa na inserção (o cliente não define o montante); os ganchos de aprovação emitem o certificado e notificam; certificados grátis (`cert_fee=0`) emitidos por inserção validada no servidor
- **i18n:** chaves i18n novas ×8 idiomas — `cert.*` (10), `ck.usd*` (3), `h.posts*` (2), `set.certWd*/certFee*/usdRate*/wdMin*` (8); **1866 chaves, 0 em falta**

### Fixed

- **certificados: corrigido o bug silencioso dos certificados** — a emissão automática antiga era feita no cliente e bloqueada pela política RLS `cert_admin` (os estudantes nunca conseguiram inserir certificados — o erro era engolido); a emissão passa a ser no servidor (aprovação do pagamento para os pagos, inserção validada para os grátis)
- **pagamentos: conversão automática MZN→USD** — cada método manual pode declarar a sua **moeda** (MZN/USD/ZAR/EUR); ao escolher um método que cobra em USD, o checkout mostra o **equivalente em USD** (`usd_mzn_rate`, configurável no admin, padrão 64); os montantes de Stripe/PayPal passam a ser **convertidos no servidor** (antes o preço em MT era cobrado como USD directo — corrigido também no Premium)
- **pagamentos: responsividade da página Premium** — corrigida a causa raiz do esticamento lateral: o `SelectTrigger` fica limitado a `max-w-full` com valor truncado, os itens do dropdown **quebram** texto longo (nome + nº de conta), o popup nunca ultrapassa a largura do ecrã e a página Premium passa a mostrar só o **nome** do método no select, com os detalhes da conta numa dica abaixo com quebra de linha

### Quality

- **android:** bump 2.33.0 (`android-versionCode` 23300)

## [v2.32.0] — 2026-09-22

### Added

- **pagamentos: aprovação de saques (admin)** — nova página **`/admin/withdrawals`**: fila de pendentes com totais, filtro por estado e acções de um clique — **Aprovar**, **Recusar com motivo** (o valor volta ao saldo do formador) ou **Marcar como pago com referência**; cada decisão **notifica o formador** na aplicação
- **pagamentos:** nova lib partilhada `src/lib/withdrawals.ts` (cálculo do saldo + mínimo + etiquetas) usada por `/api/data` e `/api/views`; vistas novas `wd_overview` (saldo + métodos + histórico numa chamada) e `withdrawals_admin`

### Changed

- **pagamentos: saques (payouts)** — os formadores têm agora uma página dedicada **`/instructor/withdrawals`** para pedir os seus **ganhos líquidos**: cartões de saldo (disponível / em análise / já sacado), **gestor de métodos de pagamento** (M-Pesa, e-Mola, mKesh como carteiras **auto**; transferência bancária / outro como **manual**), método predefinido, diálogo de pedido (montante ≤ disponível, mínimo configurável) e **histórico** completo com estados (pendente → aprovado → pago, ou recusado)
- **cursos: modelo de comissões esclarecido** — a comissão da plataforma (20% verificado / 25% não verificado independente; 10%+10% instituição) é **descontada antes do crédito**: o formador **só vê e pode levantar a parte líquida**. A página de Ganhos passa a abrir com **"Disponível para saque"**, mostra o líquido por inscrição (o bruto fica como referência esbatida) e a tabela de repartições destaca a parte do formador
- **pagamentos: comissões de instituição são levantáveis** — o dono da instituição pode levantar os 10% da instituição na mesma página de saques (mostrado como linha separada no saldo)
- **administração:** schema v2.32 (idempotente) — tabelas novas `payout_methods` (tipo auto/manual, titular, conta, predefinido) e `withdrawals` (montante, snapshot do método, estado pending/approved/paid/rejected, admin_note, reference, reviewed_by/at, paid_at) com RLS; definição `wd_min_amount=50` semeada
- **pagamentos:** `/api/data` — validação no servidor na inserção de saques (método próprio, montante mínimo, **saldo disponível** calculado a partir do `earnings_ledger` menos saques reservados); mudanças de estado são **só para o admin** com payload filtrado e notificação na aplicação; `payout_methods` geridos pelo dono

### Fixed

- **i18n:** chaves i18n novas ×8 idiomas — `wd.*` (66) + **corrigidas `c.approve`/`c.reject` em falta** usadas pela moderação desde a v2.31; textos do botão de reparação do schema actualizados para v2.32; **1843 chaves, 0 em falta**

### Quality

- **android:** bump 2.32.0 (`android-versionCode` 23200)

## [v2.31.0] — 2026-09-22

### Added

- **pagamentos: mais filtros na loja** — novo filtro de **forma** (pílula/arredondada/quadrada/hexágono/escudo/anel), botão **só GIF**, **intervalo de preço** (mín–máx pontos), ordenação por **novidades** e atalho **"Limpar filtros"** sempre que houver filtros activos
- **pagamentos: benefícios Premium actualizados** — cada assinatura passa a atribuir **1 curso à escolha** + um cupão gerado automaticamente com **5 usos a 50% de desconto** (antes: 3–5 cursos + 3–5 usos a 100%); os valores ficam semeados no schema e continuam configuráveis nas Configurações (novo campo "Desconto do cupão")

### Changed

- **pagamentos: marketplace de materiais (materiais pagos em MT)** — instituições e formadores podem submeter materiais pagos (livros, manuais, slides, exercícios, outros) à venda em **Meticais (MZN)**: catálogo em `/student/materials` com pesquisa e filtro por tipo, checkout manual (M-Pesa/e-Mola/transferência) com comprovativo, aprovação do admin e **descarrego seguro** desbloqueado após aprovação (endpoint `/api/file` — os bytes nunca saem nas listagens); o formador gere os seus materiais em `/instructor/materials` (vendas, pedidos pendentes, receita); o admin modera tudo em `/admin/materials` (abas Materiais + Compras)
- **certificados: verificação de formadores (KYC)** — o formador submete BI, certificado ou diploma (licenciatura/mestrado/doutoramento/profissional) em `/instructor/verification`; o admin revê em `/admin/verifications` e a **aprovação marca o perfil como verificado** (selo + notificação); o **selo azul "Verificado"** aparece junto ao nome do formador nas páginas de curso, perfis públicos de formador (com instituição), perfil e painéis
- **gamificação: limitações de formadores não verificados** — comissão de plataforma de **25%** em vez de 20% (ver comissões), **só materiais gratuitos** no marketplace (imposto no servidor) e estado "Não verificado" visível até o KYC ser aprovado
- **testes: instituições** — formadores podem **criar uma instituição** (tornando-se donos) ou **pedir entrada** numa existente (`/instructor/institution`); o dono aprova pedidos e gere membros; instituições podem ser **verificadas/suspensas pelo admin** (`/admin/institutions`); o perfil público do formador mostra o nome da instituição
- **pagamentos: repartição de receitas (comissões)** — cada inscrição paga aprovada *e* cada venda de material aprovada grava uma entrada no **livro de comissões** (tabela `earnings_ledger`, idempotente) com a repartição exacta:
  - **formador independente**: plataforma fica com **20%** (verificado) / **25%** (não verificado) — o formador fica com o resto
  - **formador de instituição**: plataforma **10%** (+5% se não verificado) e a **instituição 10%** — os restantes 80%/75% são recebidos pela instituição, que paga o formador
  - a página de Ganhos do formador mostra o **líquido** após comissões + cartão com a taxa pessoal; o admin tem o relatório completo em **Comissões** (`/admin/commissions`)
- **cursos: atalhos de teclado** — premir **?** abre o diálogo de atalhos; teclas únicas navegam: **d** (painel da tua área), **c** (cursos), **m** (materiais), **l** (ao vivo), **n** (notificações), **p** (perfil), **/** ou **Ctrl+K** (pesquisa); as teclas são ignoradas enquanto se escreve ou com um diálogo aberto; a paleta de comandos ganhou entradas de Materiais/Verificação
- **ui: polish das tabelas** — cabeçalhos com fundo destacado, **linhas zebra** suaves e destaque ao passar o rato (por cima das células com largura mínima e bordas claras da v2.30)
- **pagamentos:** schema v2.31 (idempotente) — tabelas novas `institutions`, `institution_members`, `kyc_submissions`, `materials`, `material_purchases`, `earnings_ledger`; `profiles.verified/verified_at/verification_doc`; políticas RLS para todas; definições premium semeadas (`prem_quota_courses=1`, `prem_coupon_uses=5`, `prem_coupon_discount=50`)
- **pagamentos:** políticas em `/api/data` para as seis tabelas novas (materiais impõem preço no servidor, vendedor não verificado, estado pendente e nunca devolvem `file_base64`; a aprovação do KYC escreve a verificação no perfil e notifica o formador); endpoint `/api/file` de descarrego seguro (comprador aprovado/vendedor/admin nos materiais; dono/admin nos documentos KYC)
- **geral:** vistas novas — `materials_market`, `my_materials`, `my_material_purchases`, `materials_admin`, `my_kyc`, `kyc_admin`, `institutions_public`, `my_institution`, `earnings_full`; `instructor_public` devolve agora `verified` + `institution`
- **pagamentos:** chaves i18n novas ×8 idiomas — `mt.*` (75), `ky.*` (42), `ins.*` (41), `cm.*` (20), `shop.shape*/gifOnly/priceMin/priceMax/sortNewest/clearFilters` (6), `sc.*` (11), `set.premCouponDiscount`; textos premium actualizados (`prem.bCoupon` com `{d}%`); **1775 chaves, 0 em falta**

### Removed

- **android:** bump 2.31.0 (`android-versionCode` 23100); removido um `src/app/page.tsx` solto (não rastreado) que conflituava com a rota catch-all opcional e partia o `next build`

## [v2.30.0] — 2026-09-21

### Added

- **cursos:** chaves i18n novas ×8 idiomas — `pf.adminStats/adminTools/teaching/recentEnroll/security/mfaHint/avgRating`, `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` — **0 em falta**; auditoria de chaves dinâmicas adicionada (todas as expansões `t(\`…${…}\`)` verificadas contra os dicionários)

### Changed

- **anúncios e parcerias: editor de texto enriquecido nos anúncios** — ao escolher **Texto** ou **HTML** no gestor de anúncios abre-se o editor **QuillJS** (títulos, cores, listas, links, imagens, alinhamento) em vez da área de texto simples; a pré-visualização e o anúncio público renderizam o resultado formatado, e anúncios antigos em texto simples continuam a funcionar
- **contas: a página de perfil passa a ser diferente por área** — mesma rota, três experiências distintas:
  - **Estudante**: pontos, cursos inscritos com progresso (botão continuar), certificados, cosméticos com equipar/desequipar, colecções (certificados + medalhas), edição
  - **Formador**: estatísticas de docência (cursos, alunos, ganhos totais, avaliação média), lista **"Docência"** com os próprios cursos (alunos/aulas/avaliação/estado + gerir), feed de **inscrições recentes**, colecções, cosméticos, edição
  - **Admin**: a plataforma em números (utilizadores, cursos publicados, receita, tickets abertos) além dos pontos pessoais, grelha de **9 atalhos de administração** (utilizadores, cursos, pagamentos, cupons, notificações, chatbot, base de dados, registos, configurações), cartão de **segurança** com atalho para MFA, além de cosméticos e edição
  - os blocos partilhados vivem em `src/components/lms/profile-shared.tsx` (cartão de identidade com moldura/tag/VIP e ranking, secção de cosméticos, colecções, edição, hook `useProfileCore()`)

### Fixed

- **cursos: as tabelas voltam a parecer tabelas** — uma regra global `overflow-wrap: anywhere` nas células deixava as colunas encolherem até o texto quebrar **a cada 1-2 letras** (texto vertical nas tabelas de Aulas/Alunos); as células passam a ter **largura mínima** (5,5rem; 7,5rem na 1.ª coluna), só quebram palavras maiores que a coluna e as tabelas largas fazem scroll horizontal dentro do cartão; **limites claros** com borda em todas as células (linhas *e* colunas)
- **contas: "Limpar conversas" / "Limpar registos" já falham com `DELETE requires a WHERE clause`** — a acção de limpeza envia sempre um filtro WHERE (exclusão do UUID zero quando não há data); afecta conversas do chatbot e registos de actividades
- **testes: geração de perguntas dizia "nenhum provedor configurado" mesmo com provedor definido** — causa: a cadeia de IA usava `gpt-4o-mini` como modelo por omissão para **todos** os provedores, mas esse modelo **não existe na Groq nem no OpenRouter**; o pedido falhava em silêncio (HTTP 404) e a plataforma dizia "nenhum provedor"; cada provedor passa a ter o **seu modelo por omissão** (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) aplicado ao chat, ao gerador de perguntas, ao teste do chatbot e à geração de conteúdo; casos de chave/URL em falta são detectados de antemão e o erro agora **indica o motivo real** (ex.: `groq: HTTP 401 — invalid API key`); a chave do painel também é tentada na API pública da Z.ai como último recurso
- **android: as abas já não quebram a página no mobile** — as barras de abas agora **quebram em várias linhas** (poucas por linha) em vez de ultrapassarem o ecrã
- **anúncios e parcerias: chaves dinâmicas sem tradução** — `nf.type.shop` (e `referral`, `gamification`) apareciam cru nos selos das notificações; `ads.kind_html`/`ads.kind_js` apareciam crus na lista de anúncios; tudo traduzido em 8 idiomas + selos coloridos para os tipos loja/gamificação/convite

### Quality

- **android:** bump 2.30.0 (`android-versionCode` 23000)

## [v2.29.0] — 2026-09-21

### Added

- **cursos: embed nativo do Jitsi nas aulas ao vivo** — cada aula ao vivo ganha uma sala Jitsi própria embutida na plataforma (`src/components/lms/jitsi.tsx`): a página "Ao vivo" do formador ganha o botão **"Abrir sala"**; os estudantes entram pela página **"Ao vivo"** e pela sala da aula com **"Entrar (incorporado)"**; links de `meet.jit.si` também são embutidos, Meet/Zoom/Teams continuam a abrir fora; interface localizada, sem marca d'água, com fallback para janela externa quando o script não carrega. **Sem link externo definido**, é criada automaticamente uma sala privada (`CarsaiAcademy-<idDaAula>`) para a aula
- **notificações: modal de detalhes das notificações** — clicar numa notificação abre um modal com o selo de tipo, título, mensagem completa e data de recepção em vez de navegar imediatamente; o botão **"Abrir link anexado"** abre links externos em nova janela e navega internamente nos links da plataforma; notificações não lidas são marcadas como lidas ao abrir
- **administração: categorias de cosméticos** — novo campo `category` nos itens da loja (editável pelo admin, ex.: "Neon", "Luxo", "Estações") que alimenta o filtro de categoria da loja; os cosméticos semeados receberam categorias por updates idempotentes do schema

### Changed

- **pagamentos: loja em abas com cosméticos únicos + filtros** — o catálogo passa a **abas Tags / Molduras / VIP** (cada uma mostra só os seus itens, com contadores nos títulos) e uma barra de filtros por aba: **pesquisa**, **categoria**, **raridade**, **ordenação** (preço ↑/↓, raridade) e interruptores **só animados**, **só possuídos** e **com pontos suficientes**
- **certificados: página de perfil enriquecida** — o perfil mostra identidade com moldura/tag/VIP equipados + posição no ranking, cartões de estatísticas (pontos, inscrições, concluídos, certificados, cosméticos), secção **"Os meus cosméticos"** com os itens comprados e botões equipar/desequipar, a **lista de cursos inscritos** com barras de progresso e estados em progresso/concluído, e a secção **"Colecções"** (certificados com número de série + verificação, medalhas conquistadas); o formulário de edição passou para um cartão "Editar perfil"
- **cursos:** componente partilhado `CourseThumb` (fundo desfocado + imagem completa); usado no cartão de curso e no herói da página de curso
- **actualizações:** schema v2.29 — coluna `shop_items.category` + categorização dos itens semeados (idempotente); lista ALLOWED do `/api/data` actualizada

### Fixed

- **cursos: as thumbnails dos cursos já não são cortadas** — os cartões usam uma capa mais alta (16:10) e mostram a **imagem inteira** (`object-contain`) sobre um fundo desfocado da própria imagem; o herói da página de curso usa o mesmo tratamento

### Quality

- **i18n:** bump 2.29.0; i18n: 37 chaves novas × 8 idiomas (`live.embed*` ×9, `nf.*` ×3, `shop.*` ×14, `pf.*` ×11) — **0 em falta**; textos de reparação do schema actualizados para v2.29

## [v2.28.0] — 2026-09-21

### Added

- **testes: página "Aulas" para o formador** — nova entrada na navegação (`instructor/lessons`) com selector de curso e gestão completa de aulas (adicionar, editar, reordenar, apagar) de **todos os tipos** (vídeo, texto, PDF, quiz, trabalho, **ao vivo**) sem passar pelo editor de curso; legendas VTT e sincronização de trabalhos incluídas
- **cursos: página "Ao vivo" para o formador** — nova entrada (`instructor/live`) com todas as aulas ao vivo dos próprios cursos divididas em **próximas** e **terminadas**; agendamento rápido (curso + título + data/hora + link Meet/Zoom/Teams/Jitsi), copiar link, editar, apagar e botão **"Avisar alunos"** que envia notificação in-app a todos os inscritos
- **cursos: página "Ao vivo" para o estudante** — nova entrada na navegação do estudante (`student/live`) com as aulas ao vivo dos cursos inscritos: **a decorrer agora** (destaque vermelho + botão de entrada directa), **próximas** (contagem decrescente + "Adicionar ao Google Calendar" + atalho para a sala de aula); actualiza o estado a cada 30 s
- **cursos:** notificações de aulas ao vivo apontam para a nova página do estudante (`link: student/live`)

### Changed

- **cursos:** 3 vistas novas em `/api/views` — `instructor_live` (aulas ao vivo do formador + nº de inscritos), `instructor_assignments` (trabalhos com contagens) e `student_live` (aulas ao vivo dos cursos inscritos, próximas + a decorrer)
- **cursos:** navegação — "Aulas", "Avaliações" e "Ao vivo" na nav do formador; "Ao vivo" na nav do estudante; rotas registadas no router

### Fixed

- **testes: página "Avaliações" para o formador** — nova entrada (`instructor/assessments`) com dois separadores: **Quizzes** (criar, editar, apagar com o builder completo — antes só no editor de curso ou no admin) e **Trabalhos** (todos os trabalhos dos próprios cursos com prazos e contagem de entregas pendentes, correcção directa)
- **testes:** dialogs de aula e correcção extraídos para componentes partilhados (`LessonDialogShared`, `GradingDialogShared`, `persistLesson`) — editor de curso, página Aulas e página Ao vivo partilham a mesma lógica
- **testes: `/api/data`** — a política de `lessons/quizzes/quiz_questions/assignments` resolve agora o curso por **`quiz_id`, `lesson_id` ou `id` da linha** quando não há `course_id` nos filtros; antes, o formador era bloqueado ("Sem permissão sobre este curso") ao editar perguntas de quizzes existentes
- **cursos:** regravar uma aula **ao vivo** ou **trabalho** sem tocar no campo de data **já não apaga** a data agendada (o valor gravado é mantido)

### Quality

- **i18n:** bump 2.28.0; i18n: 25 chaves novas × 8 idiomas (`n.*` ×2, `ls.*` ×5, `av.*` ×3, `live.*` ×15) — **0 em falta**; auditoria de uso limpa

## [v2.27.0] — 2026-09-21

### Added

- **android:** CORS — novo `src/proxy.ts` (proxy do Next 16) responde a preflights e autoriza as origens da app (`https://localhost`, `capacitor://localhost`, …) em `/api/*`

### Changed

- **pagamentos: 16 cosméticos novos** — segunda vaga de itens da loja com GIFs gerados (chuva Matrix, aurora, relâmpagos, galáxia, brilho de diamante, pôr do sol, pulso tóxico, chamas de fénix) além de peças CSS pastel/retrô; novas formas (tags arredondadas, molduras hexagonais) e cores de texto — 8 tags + 8 molduras, preços 300-700 pontos
- **contas:** sessão Bearer para a app — todas as rotas de API aceitam `Authorization: Bearer <sessão assinada>` (via `sessionFromRequest()`) além do cookie httpOnly; login/registo/OAuth/MFA devolvem a sessão assinada apenas a pedidos da app (`X-Carsai-App: 1`), incluindo o token de pré-sessão MFA para o 2.º passo
- **segurança:** interceptor global de fetch (`src/lib/app-fetch.ts`) reescreve pedidos relativos `/api/*` para a API de produção e injecta os headers de autenticação — cobre `api.*` e fetch directos; router corre em modo hash dentro do bundle (`src/store/app.ts`)
- **crachás:** schema v2.27 — 16 sementes de cosméticos (idempotentes, `where not exists` por nome); versão 2.27.0 (package.json, config.xml `22700`, desktop, rodapé, badge do wizard)

### Removed

- **android: app nativa completa (Android e Windows)** — a app deixou de ser um shell leve que carrega a URL do site. Agora **embute a UI inteira da plataforma** (export estático da mesma app React: todas as páginas, ecrãs e assets) e fala com a API de produção por HTTPS. Abertura instantânea, navegação local (`#/rota`), botão "voltar" do Android tratado nativamente, splash escondido automaticamente, sessão refrescada ao voltar ao foco; a app Windows carrega a mesma UI embutida. OAuth (Google/GitHub) funciona dentro da app através de uma ponte com janela nativa

### Fixed

- **contas: deploy da Vercel reparado** — removida a dependência `next-auth` (sem uso) cujo peer opcional (`nodemailer@^7`) conflituava com `nodemailer@10` e quebrava o `npm install` (ERESOLVE)

### Quality

- **android:** script `app:export` + `npm run cordova:build`/`cordova:release` geram agora o bundle completo da UI antes de empacotar o APK
- **segurança:** arquitectura do bundle da app — `NEXT_PUBLIC_APP_BUNDLE=1` comuta o `next.config.ts` para `output: export`; código server-only (rotas `/api`, páginas SSR `/b` `/c` `/t`, sitemap/robots, proxy CORS) é excluído do bundle em tempo de build por `scripts/build-app-export.mjs`; a rota catch-all gera só a raiz (navegação por hash)
- **android:** Electron `main.js` carrega o `app/index.html` embutido (fallback: modo remoto); `windows-build.yml` gera o bundle antes de empacotar; `android-build.yml` gera o export antes do `cordova prepare`; config.xml ganha preferências de splash/media

## [v2.26.0] — 2026-09-21

### Changed

- **pagamentos: Premium reformulado — benefícios em vez de acesso total** — a assinatura Premium já não desbloqueia todos os cursos pagos. Cada assinatura aprovada cria agora um grant (`prem_grants`) com **quota de cursos (por omissão 4, configurável 3-5 em Configurações → Pagamentos)**, um **cupão gerado automaticamente** (`PREM-XXXX-XXXX`, desconto 100%, N usos — por omissão 4) válido durante a assinatura, além do **estado VIP** (cosméticos/emblema). O VIP comprado na loja mantém o acesso total (`profiles.vip_source` = `shop` vs `premium`); VIP antigo (sem fonte) é tratado como loja
- **administração: limpar logs** — o admin pode apagar o registo de actividade (Admin → Logs, com filtro opcional "anterior a uma data") e as conversas do chatbot (Admin → CarsaiBot), por uma acção dedicada no servidor que **não depende** do RPC `exec_sql`
- **administração: cosméticos avançados** — tags e molduras de avatar suportam agora **formas** (pílula/arredondada/quadrada/hexágono/escudo/anel), **animações CSS** (brilho, pulsar, arco-íris, saltar, flutuar, brilhar — respeitando `prefers-reduced-motion`) e **GIFs animados** (`media_url`, carregados no formulário do admin ou embutidos em base64); 12 cosméticos novos semeados com GIFs gerados (arco-íris, ouro brilhante, neon pulsante, fogo, noite estrelada, ondas do oceano)
- **gamificação: ranking público** — (`/ranking`) — top 50 alunos por pontos com pódio, tags/molduras/GIFs equipados, coroa VIP e chamas de streak
- **certificados: página de verificação de certificados** — (`/verify`) — consulta pública por número de série; os QR codes dos certificados passam a apontar para ela
- **cursos: favoritos (wishlist)** — botão de coração na página do curso e secção "Favoritos" no painel do estudante
- **administração:** `/api/admin-db` — novas acções `clear_logs` e `apply_schema` (protegidas por MFA, registadas em activity_logs); `next.config.ts` passa a incluir `supabase/schema.sql` no bundle serverless (`outputFileTracingIncludes`)
- **pagamentos:** `grantPremium` (servidor) cria quota + cupão + VIP com notificação; o guard de inscrições consome a quota no servidor
- **desktop:** i18n — 62 chaves novas × 8 idiomas (1505 × 8, 0 em falta); versão 2.26.0 (package.json, config.xml, desktop, rodapé)

### Fixed

- **administração: reparar schema sem SQL Editor** — o gestor de base de dados ganha um cartão "Reparar schema" que reaplica o `supabase/schema.sql` no servidor (`SUPABASE_DB_URL` do ambiente, connection string colada pelo admin, ou Management API), resolvendo o erro *"A função exec_sql ainda não existe"* com um clique; o editor SQL também ganhou **fallback directo para PostgreSQL** quando o RPC não existe
- **actualizações:** mensagem de erro do editor SQL actualizada (v2.20 → v2.26) e passa a oferecer um atalho directo para o cartão de reparação

### Quality

- **cursos:** schema v2.26 (idempotente) — `prem_grants`, `course_wishlist`, `profiles.vip_source`, `shop_items.shape/animation/media_url/text_color` + sementes de cosméticos; 452 instruções validadas com pglast
