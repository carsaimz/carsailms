# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Aprende hoje, lidera amanhã 🚀

**Plataforma de formação online da Carsai Mozambique**

[![Versão](https://img.shields.io/badge/vers%C3%A3o-2.25.0-E11D48?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/carsaimz/carsailms/releases)
[![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml)
[![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml)
[![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml)
[![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml)
[![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg)](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml)

[![Next.js](https://img.shields.io/badge/Next.js%2016-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Cordova](https://img.shields.io/badge/Cordova-E8E8E8?style=flat-square&logo=apache&logoColor=black)](https://cordova.apache.org)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
[![i18n](https://img.shields.io/badge/i18n-8%20idiomas-orange?style=flat-square)](./src/lib/i18n)
[![PRs](https://img.shields.io/badge/PRs-bem--vindos-brightgreen?style=flat-square)](./CONTRIBUTING.pt.md)

🇵🇹 **Português** · [🌐 English](README.md)

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS, CarsaiDev** e os restantes nomes relacionados **não são empresas** — são projectos que fazem parte do projecto principal **Carsai Mozambique**, que também não é uma empresa registada. É um projecto independente. 🇲🇿

---

## 📖 Sobre

Substituto moderno e multi-plataforma do sistema PHP original: **Next.js 16 + TypeScript + Supabase + Cordova**, com chatbot de IA multi-provedor, **8 idiomas**, pagamentos locais (M-Pesa, e-Mola, PayPal, Stripe), APK Android leve e **aplicação Windows** — **gerados 100% nos GitHub Actions, sem precisar de PC**.

```
Produção     https://carsailms.vercel.app
Repositório  carsaimz/carsailms (privado)
App ID       com.carsaimz.lms
```

## ✨ Funcionalidades

| Área | Funcionalidades |
|------|----------------|
| 🌍 **Público** | Home, catálogo com filtros, detalhe do curso, **perfil público do formador** (v2.25), trilhas de aprendizagem, página Premium, blog + comentários, testemunhos, parceiros, doações, ferramentas, virar formador, PWA instalável |
| 🎓 **Estudante** | Dashboard com progresso, sala de aula (vídeo YouTube/directo, texto rico, PDF, quizzes auto-corrigidos, trabalhos, aulas ao vivo), **progressão sequencial de aulas + vídeo concluído automaticamente** (v2.25), **checkout de matrícula** (pagamento automático ou manual) (v2.25), pagamentos com comprovativo, certificados, gamificação, loja, trilhas, referências, mensagens, suporte, notificações |
| 👨‍🏫 **Formador** | Dashboard com estatísticas, CRUD de cursos, gestor de aulas (reordenar), construtor de quizzes, trabalhos + correcção, alunos, ganhos, avaliações, matrícula em lote, mensagens, notificações |
| 🛡️ **Admin** | Dashboard global + analytics, utilizadores (papéis/suspensão/MFA), aprovação de cursos e pagamentos, facturas, categorias, cupons, bolsas por mérito, trilhas, loja, anúncios, relatórios, gestor de base de dados **com editor SQL + backup completo**, gamificação, chatbot, base de conhecimento, blog, comentários, notificações broadcast, tickets, e-mail, logs, configurações completas |
| 🤖 **Chatbot IA** | Widget flutuante com contexto da base de dados (cursos, inscrições, receita), memória de conversa, provedores: Z.ai/GLM (integrado), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatível |
| 💳 **Pagamentos** | Automáticos (Stripe, PayPal, M-Pesa, e-Mola) com aprovação instantânea; manuais (transferência + comprovativo) com aprovação no admin; assinatura Premium; bolsas por mérito; cupons; facturas fiscais com imposto |
| ⚙️ **Sistema** | 8 idiomas (PT, EN, ES, FR, DE, AR-RTL, SW, ZH) com 1430 chaves × 8, wizard de instalação **que reutiliza credenciais do `.env`/Vercel** (v2.25), modo demo sem Supabase, RLS no Postgres, rate limiting distribuído, logs de actividade |

## 🚀 Arranque rápido

```bash
# 1. Instalar dependências
npm install          # ou bun install

# 2. Instalador interactivo (Supabase, admin, Firebase, Vercel)
npm run installer
# ou: node scripts/installer.mjs

# 3. Desenvolvimento
npm run dev          # http://localhost:3000

# 4. Deploy Vercel (ou deixe o GitHub Actions fazer)
npx vercel --prod
```

> [!TIP]
> **Modo demo:** sem configuração, a app corre com dados de demonstração. O `/wizard` guia a configuração real — **a v2.25 preenche as credenciais a partir do `.env.local` / variáveis da Vercel** e aplica o schema da base de dados sem SQL Editor (`SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`).

## 🤖 CI/CD "Sem PC" — tudo no GitHub Actions

Todo o ciclo de vida do projecto corre na nuvem da GitHub. Não precisa de computador próprio:

| Workflow | Estado | O que faz | Dispara por |
|----------|--------|-----------|-------------|
| `ci` | ![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg) | Lint + typecheck + build web | push main, PRs |
| `deploy-vercel` | ![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg) | Deploy produção/preview na Vercel | push main, PRs |
| `smoke` | ![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg) | Testes de produção (versão do rodapé, páginas, APIs) | pós-deploy, diário |
| `android-build` | ![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg) | **APK debug + APK release assinado + AAB (Play Store)** — Cordova | tags `v*`, manual, release |
| `windows-build` | ![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg) | 🪟 **Instalador .exe (NSIS) + portátil para Windows** — Electron | tags `v*`, manual, release |
| `android-keystore` | — | Gera o keystore de assinatura (sem keytool local) | manual |
| `release` | — | Versão nova: bump + tag + GitHub Release | manual (input `x.y.z`) |
| `supabase-deploy` | — | Aplica `supabase/schema.sql` na base de dados | manual (confirmar SIM) |
| `code-analysis` | — | 🤖 **CarsaiBot** — análise de código com relatório no PR | PRs, push, semanal |
| `pr-management` | — | Etiquetas automáticas, tamanho, boas-vindas, conflitos | PRs |
| `contributors` | — | Gera `CONTRIBUTORS.md` do histórico git | push main, mensal |
| `notifications` | — | 📧 Email em falhas e novas releases (segredos SMTP) | automático |
| `stale` | — | Arquiva issues/PRs inactivos | diário |

**Fluxo típico de release (tudo remoto):**

1. **Actions → release → Run workflow** → introduza `2.25.0` → ✅ cria a tag e a Release;
2. A tag dispara `android-build` (APK/AAB) **e `windows-build` (.exe)** → artefactos anexados automaticamente;
3. O `deploy-vercel` publica a web em produção; o `smoke` valida logo a seguir.

### 🔑 Segredos necessários (Settings → Secrets → Actions)

| Segredo | Para quê | Obrigatório? |
|---------|----------|--------------|
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Assinar APK release/AAB | Só para release |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Deploy Vercel via Actions | Opcional (instalador CLI também serve) |
| `SUPABASE_DB_URL` ou (`SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) | Aplicar schema via wizard/Actions — sem SQL Editor | Opcional |
| `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` | Provedores do chatbot IA | Opcional (Z.ai integrado) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Notificações email | Opcional |

## 📱 APK Android (Cordova)

> [!NOTE]
> **A v2.25 trocou o Capacitor pelo Cordova** — mais plugins nativos e ecossistema maior. O `config.xml` na raiz do projecto define a app (`com.carsaimz.lms`), plugins e ícones.

O APK é um **shell leve** que carrega `carsailms.vercel.app` — pequeno, sempre actualizado, com splash screen e fallback offline.

- **Gerar APK sem PC:** Actions → `android-build` → Run workflow → descarregue o artefacto;
- **Keystore de assinatura sem PC:** Actions → `android-keystore` → siga as instruções do summary;
- Localmente (opcional): `npm run cordova:add` → `npm run cordova:build` (ou `cordova:release` para assinado).

## 🪟 Aplicação Windows (Electron)

Novo na **v2.25**: programa Windows — shell Electron que carrega a plataforma web, com janela nativa, links externos no browser e instalador próprio.

- **Gerar sem PC:** Actions → `windows-build` → Run workflow → descarregue `CarsaiLMS-Setup-v*.exe` (instalador) ou `CarsaiLMS-Portable-v*.exe`;
- Localmente (opcional): `cd desktop && npm install && npm run dist`.

## 🗄️ Base de dados

30+ tabelas com Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `donations`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `push_tokens`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `learning_paths`, `learning_path_items`, `learning_path_enrollments`, `shop_items`, `user_cosmetics`, `tags`, `avatar_frames`, `ads`, `knowledge_files`, `merit_rules`, `rate_limits`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings`, `categories`…

Importar: `supabase/schema.sql` — pelo **wizard (a v2.25 aplica sem SQL Editor)**, pelo SQL Editor, pelo instalador CLI ou pelo workflow `supabase-deploy`. O schema é **idempotente** — pode ser re-importado a cada actualização.

## 🏗️ Arquitectura

```
src/
├── app/
│   ├── [[...slug]]/page.tsx   # SPA (router de história — funciona na Web, Vercel, APK e desktop)
│   └── api/                   # auth · data · views · settings · chat · payments · installer · admin-db
├── components/
│   ├── views/                 # public · student · instructor · admin · wizard · paths · shop…
│   ├── layout/                # header · footer (offcanvas) · chatbot · shells de área
│   └── lms/                   # componentes partilhados (cards, avatares, editor)
├── lib/
│   ├── i18n/                  # 8 dicionários (1430 chaves × 8) + provider
│   ├── server-db.ts           # Supabase (service role) ou demo shim
│   ├── payments.ts            # clientes Stripe · PayPal · M-Pesa · e-Mola
│   ├── session.ts             # sessões httpOnly assinadas
│   └── client.ts              # cliente de API + utils
├── supabase/schema.sql        # schema completo + RLS (idempotente)
├── config.xml                 # app Cordova (Android)
└── desktop/                   # app Electron (Windows)
```

Segurança: todas as operações passam pela API centralizada com políticas por papel (`/api/data`), sessões httpOnly HMAC, MFA/TOTP para admins, rate limiting distribuído, sanitização de HTML e comprovativos base64 redimensionados no cliente.

## 🗂️ Documentação

| Ficheiro | Idioma | Conteúdo |
|----------|--------|----------|
| [README.md](README.md) | 🇬🇧 | This document in English |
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

**Carsai Mozambique** · Desenvolvido por **CarsaiDev** · v2.25.0

*Um projecto independente — não é uma empresa. 🇲🇿*

</div>
