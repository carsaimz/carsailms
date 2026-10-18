# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Learn today, lead tomorrow 🚀

**Plataforma de ensino online da Carsai Moçambique**

[![Version](https://img.shields.io/badge/version-2.122.0-E11D48?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/carsaimz/carsailms/releases)
[![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml)
[![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml)
[![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml)
[![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml)
[![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml)

[![Next.js](https://img.shields.io/badge/Next.js%2016-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![i18n](https://img.shields.io/badge/i18n-8%20idiomas-orange?style=flat-square)](./src/lib/i18n)

[🇬🇧 English](README.md) · 🇵🇹 **Português**

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS, CarsaiDev** e os restantes nomes relacionados **não são empresas** — são projectos independentes que fazem parte do projecto-mãe **Carsai Mozambique**, que também não é uma empresa registada. É um projecto pessoal, independente e sem fins lucrativos. 🇲🇿

---

## 📖 Sobre

Uma plataforma de ensino moderna e multi-plataforma: **Next.js 16 + TypeScript + Supabase + Capacitor**, com chatbot de IA multi-fornecedor, **8 idiomas**, pagamentos locais (M-Pesa, e-Mola, PayPal, Stripe), um APK Android leve **que se actualiza sozinho**, uma **aplicação Windows** — e todo o ciclo de vida (web, Android, Windows, releases) **gerado 100% nas GitHub Actions, sem precisar de PC**.

```
Produção    https://carsailms.vercel.app
Repositório carsaimz/carsailms (privado)
App ID      com.carsaimz.lms (Capacitor)
```

## ✨ Funcionalidades

| Área | Funcionalidades |
|------|-----------------|
| 🌍 **Público** | Home com **parallax no herói + reveal ao rolar + transições entre páginas + movimentos de entrada/saída: surgir (pop-in), pulo periódico (pular), giro lento (girar) e MÁQUINA DE ESCREVER no herói (escreve/apaga FRASES COMPLETAS rotativas ×8 idiomas — cada frase faz sentido sozinha) com a dança das 12 fontes a cada ⅓ s na pausa, **herói em ECRÃ INTEIRO (100svh) em todos os dispositivos com o logótipo da marca GRANDE a flutuar à direita no desktop** — animações correm SEMPRE (sem corte por reduced-motion; só GPU), **OG DINÂMICO em todas as URLs (v2.120 — links de curso/post/trilha/perfil/fórum partilham o título REAL + descrição + thumbnail/capa direto do banco; cada página tem título+descrição próprios, áreas autenticadas incluídas com noindex)**, **página de descarga /download-app com TODOS os tipos** — Android (APK **Release** assinado + **APK Beta**, ex-debug), Windows (**Instalador** .exe + **Portátil** .exe) e Linux (**AppImage** + **.deb**) — com os **ÍCONES OFICIAIS das plataformas** (cabeça actual do robô Android, logótipo de 4 painéis da Microsoft, o Tux verdadeiro) nas cores de marca — verde/azul/escuro (v2.119) — descarga SEMPRE por clique, sem auto-descarga (sistema do visitante só ganha selo «recomendado»), **botão «Voltar ao início» fixo no canto + link para a home no rodapé + logótipo TRANSPARENTE (sem caixa branca, amigo do modo escuro — v2.122)**, **CTA «Baixar aplicativo» — botão no herói + secção na home (cartões Android/Windows/Linux) — aparece SÓ no site (escondido dentro das apps)**, **seletor de idiomas em dropdown com bandeiras SVG** (idioma activo + bandeira), **header desktop enxuto — 5 essenciais (Início, Cursos, Trilhas, Premium, Ranking) + menu «Mais» com as outras 9 páginas** (todas continuam na sidebar), **modo de manutenção completo** (título próprio «Em manutenção» — chaves i18n `maint.*` sem colisão com MATERIAIS, v2.116.3; página em ecrã inteiro com contagem ao vivo, duração rápida/personalizada, mensagem própria, **login só para admin**, regresso automático ao expirar), **10 ferramentas de estudo** (gerador de palavras-passe, contador de texto, conversor de unidades), **aulas texto/HTML 100% responsivas** (embeds 16:9, código que quebra linhas, larguras fixas vencidas), **onda no rodapé + bolhas flutuantes + voltar ao topo**, **micro-interacções em todos os primitivos (v2.122): botões levantam ao passar o rato e encolhem ao clicar, cartões elevam com sombra suave, inputs acendem o contorno ao passar (tudo desligado com prefers-reduced-motion)**, anúncios 100% responsivos (imagens/GIF/vídeo/JS/HTML escalam sem estourar), catálogo filtrável, detalhe de curso por slug, perfis públicos de formadores, trilhas de aprendizagem, página premium, blog + comentários, fórum, testemunhos, parceiros, doações, ferramentas, FAQ, centro de documentação, página de verificação de certificados, PWA instalável, **camada de responsividade GLOBAL (v2.119): nada estica a página para os lados em nenhuma página — palavras compridas quebram, badges/botões/selects/cartões nunca estouram as linhas, gráficos e embeds ficam no ecrã, dialogs e JANELAS DE ANÚNCIOS compactam em ecrãs pequenos (≤480px) e os cabeçalhos de página quebram em vez de colidir** |
| 🎓 **Estudante** | Painel, sala de aula (vídeo YouTube/directo, texto rico, PDF, quizzes corrigidos automaticamente, **secção «Avaliações do curso» — teste periódico desbloqueia após certa aula, teste final só com o curso a 100%, exercícios soltos também aparecem (v2.117)**, trabalhos **com duração — abre em/encerra após o prazo, entrega bloqueada no ecrã e no servidor (v2.117)**, aulas ao vivo, **descrição da aula**), progressão sequencial de aulas, leitor offline, checkout (pagamento automático ou manual), pagamentos com recibo, **certificados (descarregar/guardar — imprimir fica para admin/formador)**, **limite de inscrições VIP lido do benefício configurado (`prem_quota_courses`)**, gamificação + loja, trilhas, referências, amigos e grupos, mensagens, calendário, apoio, notificações |
| 👨‍🏫 **Formador** | Painel de estatísticas, CRUD de cursos + editor, gestor de aulas, **construtor de quizzes com TIPOS de teste (v2.117) — exercício da aula (liga à aula), teste periódico (desbloqueia após certa aula) e teste final (curso 100%), com badges de tipo + avisos nas Avaliações**, **SELECTOR de curso do teste (v2.118): o formador atribui o teste a um dos SEUS cursos — os outros formadores nunca o veem (garantido no ecrã E no servidor); o admin pode atribuir a qualquer curso; o banco de perguntas é PARTILHADO para todos reutilizarem (apagar continua só do autor)**, trabalhos **com janela «abre em»** + correcção, estudantes **(pode revogar matrículas dos seus próprios cursos — v2.119)**, ganhos, levantamentos, avaliações, relatórios imprimíveis, inscrição em lote, verificação (formador/instituição), mensagens, notificações |
| 🛡️ **Admin** | Painel global + análises, utilizadores (papéis/suspensão/MFA), **revogação de matrícula (Admin → Alunos, v2.119): revoga a matrícula E apaga TODO o progresso do aluno naquele curso — aulas concluídas + tempo de estudo, dúvidas (perguntas & respostas), ANOTAÇÕES, avaliações de aulas, tentativas de testes, submissões de trabalhos e o certificado emitido — com confirmação explícita, contagem de registos apagados e registo no log de actividade (servidor valida admin/dono) — e o aluno recebe NOTIFICAÇÃO in-app sobre a revogação (v2.120: curso, quem revogou, o que foi apagado e como recorrer)**, aprovação de cursos e pagamentos, **facturas com PDF fiscal**, categorias, cupões, bolsas de mérito, trilhas, loja, anúncios, relatórios, gestor de base de dados **com editor SQL + backup completo** — connection strings com caracteres especiais na senha são normalizadas antes do driver `pg` (v2.121), o relatório do Reparar schema confirma `exec_sql` ✓/✗ e abrir uma ferramenta de estudo volta a página ao topo (v2.121), gamificação, configuração do chatbot, base de conhecimento, blog, comentários, moderação Q&A, notificações em massa, tickets, e-mail, registos, repórter de erros, equipa, logótipos de marca, configurações completas |
| 🏢 **Organização & Parceiro** | Áreas dedicadas: painel, membros, cursos, aulas, auditorias, comunicação, ganhos, configurações · Parceiro: painel, anúncios, blog, playbook (imprimível) |
| 📜 **Certificados** | **Gerador de PDF artesanal sem dependências** (A4 paisagem, tipos de letra próprios embebidos, WinAnsi): **MOLDURA TRIPLA ornamentada (v2.122) — linha laranja cheia por fora + ANEL DOURADO PONTILHADO clássico (setdash) + fio creme por dentro; cada canto ganha NÓ dourado, ROSETA (2 círculos + 4 pétalas) a ancorar o losango e SETA DUPLA; o meio das margens topo/fundo ganha losango laranja com pontos dourados**, cantos guilhoché com 4 medalhões, **ícones dinâmicos por tipo de curso + 11 motivos de sub-categoria** (Excel→planilha, Word→documento, Fotografia→câmera, Web/HTML→globo, IA→robô, Finanças→nota… — o título do curso afina o ícone, PDF e fallback HTML em paridade; **override manual por curso (v2.116.3)** — admin/formador escolhe qualquer um dos 18 motivos no editor («Automático» mantém a escolha inteligente)), desenhos espalhados, frase formal «Certificamos que …», **3 espaços de assinatura (Formador > Carsai Mozambique > Carsai LMS)** com carimbos circulares carregados de assets (`/brand/stamp-*.png`), código QR → `/verify/<serial>` público; certificados de curso e trilha em 6 idiomas |
| 📱 **App Android** | Capacitor (`com.carsaimz.lms`) com **UI completa embutida**, deep links (`carsailms://`), **push nativo (FCM — `@capacitor/push-notifications`): as notificações chegam mesmo com a app fechada** (token gravado em `push_tokens`; o toque abre o link interno com validação de deep link; `google-services.json` injectado do segredo `GOOGLE_SERVICES_JSON` quando existe — sem ele a app compila e comporta-se exactamente como antes), **on-resume** (`alwaysRetainTaskState` + última rota restaurada do localStorage) e **sessão offline-first** (perfil em cache 30 dias — abre logado sem internet) — para além do **auto-actualizador dentro da app, agora AUTOMÁTICO (v2.117)**: verifica `/api/app-version` **ao abrir (em segundo plano) e a cada 30 minutos** — a 1.ª detecção mostra um **diálogo** (baixar agora / abrir na web / mais tarde), as seguintes um **toast temporário** — e **descarrega a actualização DENTRO da app** (Android entrega o **APK RELEASE ASSINADO** ao DownloadManager nativo; **Electron guarda em Downloads e abre a pasta** — a web só abre quando o in-app não é possível) **publicado pelas GitHub Actions** (binários nos **GitHub Release Assets** — fora da base de dados; `/api/app-download` serve-os em **streaming pelo servidor** — a BD guarda só ~2 KB de meta por tipo) — e com **configuração LOCAL** (`public/app-config.json` cozido no build: valores públicos por design do Firebase/Supabase — a app arranca offline, sem tocar na BD) |
| 🤖 **Chatbot IA** | Widget flutuante com contexto da base de dados (cursos, inscrições, receita), memória de conversa, fornecedores: Z.ai/GLM (integrado), OpenAI, Groq, OpenRouter, Gemini, OpenAI-compatível personalizado |
| 💳 **Pagamentos** | Automáticos (Stripe, PayPal, M-Pesa, e-Mola) com aprovação instantânea; manuais (transferência + recibo) com aprovação do admin; subscrição premium; bolsas de mérito; cupões; facturas fiscais com imposto |
| ⚙️ **Sistema** | 8 idiomas (PT, EN, ES, FR, DE, AR-RTL, SW, ZH) — **2.724 chaves × 8, auditoria com 0 em falta + varredura de contaminação entre idiomas**, **anúncios intersticiais ritmados a cada 10 (visitante) / 15 (sessão iniciada) páginas — fecham só no ✕**, **14+ eventos de notificação automáticos** (pagamentos, aulas publicadas, trabalhos avaliados, instituições, parcerias, patrocínios, saques, KYC…), assistente de instalação que reutiliza credenciais `.env`/Vercel, modo demo sem Supabase, RLS Postgres, limitação de taxa distribuída, registos de actividade, repórter global de erros do cliente |

## 🚀 Início rápido

```bash
# 1. Instalar dependências
npm install          # ou bun install

# 2. Instalador interactivo (Supabase, admin, Firebase, Vercel)
npm run installer
# ou: node scripts/installer.mjs

# 3. Desenvolvimento
npm run dev          # http://localhost:3000

# 4. Deploy na Vercel (ou deixe as GitHub Actions fazerem)
npx vercel --prod
```

> [!TIP]
> **Modo demo:** sem qualquer configuração a app corre com dados demo e contas de teste. O `/wizard` guia a configuração real, preenche credenciais a partir de `.env.local` / variáveis Vercel e consegue aplicar o esquema da base de dados sem o SQL Editor do Supabase (`SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`).

## 🤖 CI/CD "sem PC" — tudo nas GitHub Actions

Todo o ciclo de vida do projecto corre na nuvem da GitHub. Não precisa do seu computador:

| Workflow | Estado | O que faz | Disparado por |
|----------|--------|-----------|---------------|
| `ci` | ![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg) | Lint + typecheck + build web | push main, PRs |
| `deploy-vercel` | ![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg) | Deploy de produção/preview na Vercel | push main, PRs |
| `android-build` | ![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg) | **APK Release assinado + APK Beta (ex-debug renomeado `-beta.apk`) + AAB**; anexa-os à **GitHub Release no hub PÚBLICO `carsaimz/carsailms-app`** (v2.120 — cross-repo via PAT, com a secção do CHANGELOG da versão no corpo) e **publica AS DUAS METAS na plataforma** (só metadados — os binários vivem nos Release Assets do hub, alimentando o auto-actualizador e a /download-app); injecta `google-services.json` do segredo `GOOGLE_SERVICES_JSON` quando existe (push nativo FCM) | **todo push em main**, tags, manual |
| `windows-build` | ![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg) | 🪟 **Instalador .exe (NSIS) + portátil** + 🐧 **Linux AppImage + .deb** — Electron; anexa-os à **GitHub Release no hub PÚBLICO** (v2.120 — cross-repo, CHANGELOG no corpo) e **publica as metas na plataforma** (só metadados) para a /download-app | **todo push para main**, tags, manual, release |
| `release-hub` (no **carsaimz/carsailms-app**) | ![release-hub](https://github.com/carsaimz/carsailms-app/actions/workflows/release-hub.yml/badge.svg) | 🚀 **HUB PÚBLICO de releases (v2.120)** — faz checkout do repo PRIVADO, constrói Android (Capacitor) + Windows (NSIS/Portátil) + Linux (AppImage/deb) e publica a release `vX.Y.Z` **com o CHANGELOG da versão no corpo**; registra as metas na plataforma. **Repo público = minutos grátis ilimitados — publica os binários das apps sozinho mesmo com a quota do repo privado esgotada** (auto-verificação a cada 2 h; APK assinado quando os segredos do keystore forem copiados para o hub, senão só beta) | **a cada 2 h (schedule)**, manual (`force`) |
| `smoke` | ![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg) | Testes de fumo em produção (versão no rodapé, páginas, APIs) | após deploy, diário |
| `uptime` | — | Monitor de disponibilidade com histórico | agendado |
| `vercel-env-sync` | — | Espelha segredos da GitHub em variáveis Vercel (quando existe `VERCEL_TOKEN`) | push, manual |
| `android-keystore` | — | Gera a keystore de assinatura (sem keytool local) | manual |
| `release` | — | Nova versão: bump + tag + GitHub Release | manual (input `x.y.z`) |
| `supabase-deploy` | — | Aplica `supabase/schema.sql` à base de dados | manual (confirmar YES) |
| `db-migrate` | — | 🧹 **Diagnóstico da base de dados** — lista as chaves + tamanhos de `site_settings` (nunca valores), verifica as 6 metas de release e as configurações do site; corre mesmo sem service-role (modo anónimo só-leitura). A purga em si é agora AUTOMÁTICA: o GET `/api/settings` cura-se sozinho (v2.116.2 — apagões em lotes de 20 chaves, em segundo plano via after(), header `X-Settings-Purge`) | manual (idempotente) |
| `code-analysis` | — | 🤖 **CarsaiBot** — análise de código com relatório no PR | PRs, push, semanal |
| `pr-management` | — | Etiquetas automáticas, tamanho, boas-vindas, detecção de conflitos | PRs |
| `contributors` | — | Gera `CONTRIBUTORS.md` a partir do histórico git | push main, mensal |
| `notifications` | — | 📧 E-mail em falhas e novas releases (segredos SMTP) | automático |
| `stale` | — | Arquiva issues/PRs inactivos | diário |

**Fluxo típico de release (tudo remoto):**

1. Bump de versão (`node scripts/bump-version.mjs x.y.z` — actualiza 6 ficheiros: `package.json`, `capacitor.config.ts`, `desktop/package.json`, `/api/health`, header-footer, `src/lib/version.ts`) + docs + push;
2. `deploy-vercel` publica a web em produção; o `smoke` valida logo a seguir; `/api/health` devolve a versão em produção;
3. `android-build` corre em **todo push**, constrói os APKs Release + Beta e publica-os (binários → releases do **hub público** com o CHANGELOG da versão) → a app oferece a actualização sozinha; o `windows-build` (desktop Windows + Linux) também corre em **todo push** e publica os instaladores para a /download-app. **v2.116.1/2: as publicações correm com o cliente SERVICE-ROLE** — o DELETE anónimo era bloqueado em silêncio pelo RLS (`legacy_parts_removed: 0` em todas as publicações), portanto a purga das partes legado agora acontece de verdade (apagões em lotes — o DELETE único de ~480 MB morria no statement_timeout do pooler); o GET `/api/settings` também se cura sozinho em segundo plano (lotes, progresso no header `X-Settings-Purge`).
   - **Hub público de releases (v2.120):** os binários vivem em **`carsaimz/carsailms-app`** (repo público — qualquer um descarrega directo das releases do GitHub ou pela página oficial), e o workflow `release-hub` do hub **constrói e publica sozinho a cada 2 h a partir do código privado** — repos públicos têm minutos grátis ilimitados, por isso uma versão nova recebe o seu APK/EXE/AppImage/deb mesmo com a quota mensal do repo privado esgotada (os workflows privados também publicam lá na próxima corrida com sucesso).
   - **Nota de infra anterior (resolvida na v2.120):** até 17-10 os **minutos mensais do GitHub Actions da conta estavam esgotados** (repo privado, plano free) — os workflows falhavam logo com **0 steps executados** e os binários ficavam em 2.116.1; o deploy web sempre continuou pela integração Git da Vercel.

### 🔑 Segredos necessários (Settings → Secrets → Actions)

| Segredo | Fim | Obrigatório? |
|---------|-----|--------------|
| `APP_GITHUB_TOKEN` | Autentica a publicação das metas de release (`/api/app-release-upload` valida-o contra a API da GitHub) | Sim (publicação Android) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID` (+ `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_VAPID_KEY`) | Cozidos na **configuração local** da app (`public/app-config.json`, gerado por `scripts/gen-app-config.mjs`) no build Android — só valores públicos por design (ids Firebase, Supabase anon) | Opcional (app arranca com config Firebase/Supabase local, offline) |
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Assinar release APK/AAB | Só release |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Deploy Vercel via Actions + sync de env | Opcional (a integração Git também faz deploy) |
| `SUPABASE_DB_URL` ou (`SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) | Aplicar esquema via wizard/Actions — sem SQL Editor | Opcional |
| `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` | Fornecedores do chatbot IA | Opcional (Z.ai integrado) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Notificações por e-mail | Opcional |

## 📱 App Android (Capacitor) com auto-actualização

O APK embute a **UI COMPLETA da plataforma** (export estático, `scripts/build-app-export.mjs` — mesmos ecrãs, dados via API de produção com sessão Bearer), com splash screen, deep links, **on-resume** (`android:alwaysRetainTaskState` + última rota restaurada — chega de «abrir do zero») e **sessão offline-first** (perfil/configurações em cache no localStorage: abre LOGADO sem internet).

**A app actualiza-se sozinha** (sem Play Store, sem login GitHub):

1. O `android-build` constrói o APK em **todo push** (release assinado quando os segredos do keystore existem — **a plataforma publica as versões release e beta**): os binários são anexados à **GitHub Release `v X.Y.Z`** (grátis, fora da base de dados — v2.115) e a `/api/app-release-upload` recebe **SÓ A META** `{version, filename, size, tag, asset}` (Bearer token validado contra a API da GitHub) → `app_release_meta` em `site_settings` (~2 KB por tipo); o modo binário antigo (partes base64) está **extinto** (HTTP 410) e cada publicação apaga as partes legado desse tipo (apagões REAIS desde a v2.116.1 — o service-role contorna o RLS que bloqueava o cliente anónimo);
2. A app verifica `/api/app-version` (lê a base de dados — zero GitHub, zero rate limits) e oferece **«Baixar atualização»** nas Configurações;
3. `/download-app` (página pública) liga a `/api/app-download?kind=…`, que **serve o ficheiro em STREAMING do release asset** com um token GitHub do servidor (env `GITHUB_TOKEN` ou o registado na BD pela rota de publicação — chave `github_asset_token`, sempre na lista SENSITIVE; **v2.120: os assets vivem no hub PÚBLICO `carsaimz/carsailms-app` — qualquer um também pode descarregar directo da página da release no GitHub; o streaming pelo servidor fica para rate-limit e métricas; o corpo nunca é carregado em memória**). **v2.115.1: as descargas usam EXCLUSIVAMENTE as GitHub Releases** — o caminho legado de montar base64 no browser saiu do código (a BD guarda só a meta, ~2 KB/tipo; tipo não publicado → 404 limpo);
4. Limpeza legado (v2.116.2): a purga das linhas `app_*_part_*` restantes é **automática, em lotes e cura-se sozinha** — cada instância dispara uma purga em segundo plano (chaves listadas, apagadas em lotes de 20 com o cliente service-role — a purga da v2.115 nunca chegou à BD: o db-migrate não tinha credenciais, o DELETE anónimo era bloqueado pelo RLS e o DELETE único de ~480 MB morria no statement_timeout do pooler; isso mantinha as leituras completas a falhar em silêncio e a página de configurações com defaults vazios). Atalho manual no SQL Editor: `DELETE FROM site_settings WHERE key LIKE 'app_%_part_%';` e depois `VACUUM (FULL, ANALYZE) site_settings;` para o dashboard mostrar o espaço libertado de imediato.

- Localmente (opcional): `npx cap add android` → `npx cap open android` (ver `capacitor.config.ts`).

## 🪟🐧 Apps desktop (Electron) — Windows + Linux

Um programa de desktop — shell Electron que carrega a plataforma web, com janela nativa, links externos no browser predefinido e instalador próprio. Windows entrega o `Setup.exe` NSIS (+ portátil); Linux entrega o `AppImage` (+ `.deb`).

- **Página de descarga com botões categorizados:** `/download-app` mostra cartões **Android / Windows / Linux** (versão, tamanho, 2 botões cada — instalador + portátil / AppImage + .deb, ×8 idiomas, nada descarrega automaticamente) — os ficheiros vivem nos **Release Assets do hub público (`carsaimz/carsailms-app`)** e são servidos em **streaming** pela `/api/app-download` (a BD guarda só metas);
- **Construir sem PC:** Actions → **`release-hub` no `carsaimz/carsailms-app`** (repo público — minutos ilimitados; também dispara sozinho a cada 2 h) → a release `vX.Y.Z` traz `CarsaiLMS-v*-release/beta.apk`, `CarsaiLMS-Setup-v*.exe`, `CarsaiLMS-Portable-v*.exe`, `CarsaiLMS-*.AppImage` e `.deb` com o changelog da versão — descarregar do GitHub ou da `/download-app`;
- Localmente (opcional): `cd desktop && npm install && npm run dist`.

## 📜 Certificados & facturas (PDF sem dependências)

- `src/lib/certificate-pdf.ts` desenha o certificado **byte a byte** (A4 paisagem 842×595): tipo de letra manuscrita própria embebida via `/FontFile2`, logo vectorial + QR, **moldura tripla ornamentada (v2.122 — linha laranja + anel dourado pontilhado + fio creme, rosetas de canto com nós dourados, setas duplas, losangos nos meios das margens — o cartão HTML espelha via `CertFrameOverlay`)**, cantos guilhoché com medalhões, ícones dinâmicos por tipo de curso **afinados por sub-categoria (18 motivos no total — v2.116) com override MANUAL por curso (`courses.certificate_motif` — v2.116.3)**, desenhos espalhados, marca de água e **carimbos circulares transparentes de `/brand/stamp-*.png`** (assets, como o logo — não na base de dados);
- Bloco de assinaturas **fixo no fundo, independente, com 3 espaços**: Formador > Carsai Mozambique > Carsai LMS; texto formal em 6 idiomas (PT/EN/ES/FR/DE/SW);
- Estudantes **descarregam/guardam** o certificado; imprimir fica para as funções admin/formador;
- Facturas fiscais usam o mesmo motor sem dependências (`src/lib/invoice-pdf.ts`, 21 testes de regressão);
- Testes: `node scripts/test-cert-pdf.mjs` · `node scripts/test-invoice-pdf.mjs`; auditoria i18n: `node scripts/i18n-audit.mjs` (2.724 chaves usadas, 0 em falta).

## 🗄️ Base de dados

30+ tabelas com Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `donations`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `push_tokens`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `learning_paths`, `learning_path_items`, `learning_path_enrollments`, `shop_items`, `user_cosmetics`, `tags`, `avatar_frames`, `ads`, `knowledge_files`, `merit_rules`, `brand_logos`, `rate_limits`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings` (só configurações leves + metas `app_*_meta` de release — binários vivem nos GitHub Release Assets; escritas limitadas a 600 KB)…

Importar: `supabase/schema.sql` — via **wizard (aplica sem SQL Editor)**, SQL Editor, CLI do instalador ou workflow `supabase-deploy`. O esquema é **idempotente** e seguro para reaplicar em cada actualização.

A ferramenta **Reparar schema** do admin e o fallback pg do editor SQL aceitam connection strings com **caracteres especiais na senha** (v2.121 — `#`, `@`, espaços e `%` solto são percent-encodados automaticamente, de forma idempotente, em `src/lib/db-url.ts`; uma senha crua como `pa#ss` falhava com `DB_ERROR: Invalid URL`), e o relatório da reparação **confirma se o RPC `exec_sql` ficou criado** (`exec_sql ✓/✗` — verificado directamente em `pg_proc` / Management API). O rótulo do botão de reparação não tem mais versão de schema antiga cravada — a versão aplicada que aparece no relatório é a real da fonte (GitHub/bundle).

## 🏗️ Arquitectura

```
src/
├── app/
│   ├── [[...slug]]/page.tsx   # SPA (router de histórico — funciona na Web, Vercel, APK & desktop)
│   └── api/                   # 37 grupos de rotas: auth · data · views · health · certificates/
│                              #   issue · chat · payments · app-version · app-release-upload ·
│                              #   app-download · installer · admin-db · errors · geo · cron …
├── components/
│   ├── views/                 # public · student · instructor · admin · organisation · partner ·
│   │                          #   paths · shop · forum · social · wizard · docs · tools…
│   ├── layout/                # header · footer (offcanvas) · chatbot · shells de área
│   ├── lms/                   # componentes partilhados (cartões, avatares, editor, reveal, cert-signatures)
│   └── app-root.tsx           # router SPA + guardas de papel + transições de página (v2.106)
├── lib/
│   ├── i18n/                  # 8 dicionários (2.724 chaves × 8) + script de auditoria
│   ├── certificate-pdf.ts     # motor de PDF de certificados sem dependências
│   ├── invoice-pdf.ts         # motor de PDF de facturas fiscais
│   ├── doc-labels.ts          # rótulos de certificado/factura ×6 idiomas
│   ├── server-db.ts           # Supabase (service role) ou shim demo
│   ├── payments.ts            # clientes Stripe · PayPal · M-Pesa · e-Mola
│   ├── session.ts             # sessões httpOnly assinadas
│   └── client.ts              # cliente API + utilitários
├── supabase/schema.sql        # esquema completo + RLS (idempotente)
├── capacitor.config.ts        # app Android (com.carsaimz.lms)
└── desktop/                   # app Electron (Windows)
public/brand/                  # assets de logo + carimbos (carimbos NÃO ficam na BD)
```

**Desempenho:** todas as animações (reveal, transições de página, parallax, ícones flutuantes, pop-in, pulo, giro, máquina de escrever) usam apenas `transform` + `opacity` (compositado na GPU), um `IntersectionObserver` partilhado, um listener de scroll passivo com rAF — o site continua rápido. Durações afinadas a **meia velocidade** (pedido do dono): transições 0,4s, reveals 0,72s, ícones flutuantes 9s, parallax mais suave. **v2.110: as animações correm SEMPRE** — os cortes por `prefers-reduced-motion` foram removidos a pedido do dono («não vejo animações sequer»), porque o Android dele reporta reduce e ficava tudo estático.

**Bandeiras dos idiomas:** SVG desenhado pela própria plataforma (`src/components/lms/lang-flag.tsx`) em vez de emoji de bandeira — renderização idêntica em todo o lado, incluindo Android/Windows que não têm emoji de bandeira.

Segurança: toda a operação passa pela API centralizada com políticas de papel (`/api/data`), sessões httpOnly HMAC, MFA TOTP para admins, limitação de taxa distribuída, saneamento de HTML e recibos base64 redimensionados no cliente.

## 🗂️ Documentação

| Ficheiro | Idioma | Conteúdo |
|----------|--------|----------|
| [README.md](README.md) | 🇬🇧 | Este documento em inglês |
| [CHANGELOG.md](CHANGELOG.md) | 🇬🇧 | Version history (EN) |
| [CHANGELOG.pt.md](CHANGELOG.pt.md) | 🇵🇹 | Histórico de versões (PT) |
| [ROADMAP.md](ROADMAP.md) | 🇬🇧 | Roadmap / TODO vivo (EN) |
| [ROADMAP.pt.md](ROADMAP.pt.md) | 🇵🇹 | Roadmap completo (PT) |
| [INSTALLATION.md](INSTALLATION.md) | 🇬🇧 | Full installation guide |
| [INSTALACAO.md](INSTALACAO.md) | 🇵🇹 | Guia de instalação completo |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 🇬🇧 | Contributing guide |
| [CONTRIBUTING.pt.md](CONTRIBUTING.pt.md) | 🇵🇹 | Guia de contribuição |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 🇬🇧 | Code of conduct |
| [CODE_OF_CONDUCT.pt.md](CODE_OF_CONDUCT.pt.md) | 🇵🇹 | Código de conduta |
| [docs/BACKUP-RESTORE.md](docs/BACKUP-RESTORE.md) | 🇬🇧 | Backup & restore runbook |
| [docs/BACKUP-RESTAURO.md](docs/BACKUP-RESTAURO.md) | 🇵🇹 | Runbook de backup e restauro |

---

<div align="center">

**Carsai Mozambique** · Construído por **CarsaiDev** · v2.113.0

*Um projecto independente — não é uma empresa. 🇲🇿*

</div>
