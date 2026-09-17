# 🎓 Carsai LMS v2.0

<div align="center">

**🇵🇹 [Português](#-português) · 🇬🇧 [English](#-english)**

![Plataforma de formação online da Carsai Mozambique — Learn today, lead tomorrow](https://img.shields.io/badge/Carsai%20LMS-v2.0-1c1917?style=for-the-badge&logo=graduationcap)

</div>

---

<!-- ══════════════════════════ PORTUGUÊS ══════════════════════════ -->

## 🇵🇹 Português

**Plataforma de formação online da Carsai Mozambique** — Aprende hoje, lidera amanhã.

Substituto moderno e multi-plataforma do sistema PHP original, construído com **Next.js 16 + TypeScript + Supabase + Capacitor**, com chatbot de IA multi-provedor, 8 idiomas, pagamentos locais (M-Pesa, e-Mola, M-Kesh, PayPal) e APK Android leve — **gerado 100% nos GitHub Actions, sem precisar de PC**.

```
Projeto: carsaimz/carsailms (privado)  ·  App ID: com.carsaimz.lms
Produção: https://carsailms.vercel.app
```

### ✨ Funcionalidades

| Área | Funcionalidades |
|------|----------------|
| **Público** | Home, catálogo com filtros, detalhe do curso, blog + comentários, sobre, contacto, termos, privacidade, virar formador, PWA instalável |
| **Estudante** | Dashboard com progresso, sala de aula (vídeo YouTube/Vimeo, texto rico, PDF, quizzes auto-corrigidos), pagamentos com comprovativo, certificados, mensagens, suporte por tickets, notificações |
| **Instrutor** | Dashboard com estatísticas, CRUD de cursos, gestor de aulas (reordenar), construtor de quizzes (escolha múltipla + resposta curta), alunos, ganhos, avaliações |
| **Admin** | Dashboard global, utilizadores (roles/suspensão), aprovação de cursos e pagamentos, categorias, cupons, certificados, blog, comentários, notificações broadcast, tickets, logs de actividade, configurações completas (incl. chatbot) |
| **Chatbot IA** | Widget flutuante com contexto do banco de dados (cursos, inscrições, receita), memória de conversa, provedores: Z.ai/GLM (integrado), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatível |
| **Sistema** | 8 idiomas (PT, EN, ES, FR, DE, AR-RTL, SW, ZH), wizard de instalação, modo demo automático sem Supabase, RLS no Postgres, imagens base64 redimensionadas, logs |

### 🚀 Arranque rápido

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

> **Modo demo:** sem configuração, a app corre com dados de demonstração e contas de teste (`admin@carsai.co.mz` / `admin123`). O wizard `/#/wizard` guia a configuração real.

### 🤖 CI/CD "Sem PC" — tudo no GitHub Actions

Todo o ciclo de vida do projecto corre na nuvem da GitHub. Não precisa de computador próprio:

| Workflow | O que faz / What it does | Dispara por / Triggered by |
|----------|--------------------------|----------------------------|
| `ci` | Lint + typecheck + build web | push main, PRs |
| `android-build` | **APK debug + APK release assinado + AAB (Play Store)** | tags `v*`, manual, release |
| `android-keystore` | Gera o keystore de assinatura (sem keytool local) | manual |
| `release` | Versão nova: bump + CHANGELOG bilingue + tag + GitHub Release | manual (input `x.y.z`) |
| `deploy-vercel` | Deploy produção/preview na Vercel | push main, PRs, manual |
| `supabase-deploy` | Aplica `supabase/schema.sql` na base de dados | manual (confirm SIM) |
| `code-analysis` | 🤖 **CarsaiBot** — análise de código com relatório no PR/summary | PRs, push, semanal |
| `pr-management` | Etiquetas automáticas, tamanho, boas-vindas, conflitos | PRs |
| `contributors` | Gera `CONTRIBUTORS.md` do histórico git | push main, mensal, manual |
| `notifications` | 📧 Email em falhas e novas releases (segredos SMTP) | automático |
| `stale` | Arquiva issues/PRs inactivos | diário |
| Dependabot | Actualiza dependências npm/Actions/Gradle | semanal |

**Fluxo típico de release (tudo remoto):**

1. **Actions → release → Run workflow** → introduza `2.1.0` → ✅ cria tag, CHANGELOG bilingue e a Release;
2. A tag dispara `android-build` → APK/AAB ficam anexados à release automaticamente;
3. `deploy-vercel` publica a web em produção no mesmo push;
4. Se algo falhar, recebe 📧 email (se os segredos SMTP estiverem configurados).

**Segredos necessários (Settings → Secrets → Actions):**

| Segredo | Para quê / Purpose | Obrigatório? |
|---------|--------------------|--------------|
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Assinar APK release/AAB | Só para release / Only for release |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Deploy Vercel via Actions | Opcional (ou use o instalador CLI) |
| `SUPABASE_DB_URL` ou `SUPABASE_ACCESS_TOKEN` | Importar schema via Actions | Opcional (SQL Editor também serve) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Notificações email | Opcional |

### 📱 APK Android (Capacitor)

O APK é um **shell leve** (`com.carsaimz.lms`) que carrega `carsailms.vercel.app` — pequeno, sempre actualizado e com splash screen + push notifications (Firebase opcional).

- **Gerar APK sem PC:** Actions → `android-build` → Run workflow → descarregue o artefacto;
- **Keystore de assinatura sem PC:** Actions → `android-keystore` → siga as instruções do summary;
- Localmente (opcional): `npx cap add android && npx cap sync android`.

### 🗄️ Base de dados

28 tabelas com Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings`, `categories`.

Importar: `supabase/schema.sql` (SQL Editor, wizard, instalador CLI ou workflow `supabase-deploy`).

### 🤖 Chatbot IA

Configurar em **Admin → Configurações → Chatbot**:

- **Provedor**: Z.ai (por defeito, sem chave), OpenAI, Groq, OpenRouter, Gemini, custom
- **Contexto automático**: catálogo de cursos, preços, inscrições, receita (admin), dados do utilizador
- **Fontes extra**: texto livre sobre empresa/FAQs + instruções do sistema
- **Memória**: 1h em localStorage para visitantes

### 🏗️ Arquitectura

```
src/
├── app/
│   ├── page.tsx              # SPA (hash router — funciona na Web, Vercel e APK)
│   └── api/                  # auth · data · views · settings · chat · installer
├── components/
│   ├── views/                # public · student · instructor · admin · wizard
│   ├── layout/               # header · footer · chatbot
│   └── lms/                  # componentes partilhados
├── lib/
│   ├── i18n/                 # 8 dicionários + provider
│   ├── server-db.ts          # Supabase (service role) ou demo shim
│   ├── session.ts            # sessões httpOnly assinadas
│   └── client.ts             # cliente de API + utils
└── supabase/schema.sql       # schema completo + RLS
```

Segurança: todas as operações passam pela API centralizada com políticas por role (`/api/data`), sessões httpOnly HMAC, sanitização de HTML, comprovativos base64 redimensionados no cliente.

### 🗂️ Documentação

| Ficheiro / File | Conteúdo / Content |
|-----------------|--------------------|
| [INSTALACAO.md](INSTALACAO.md) | 🇵🇹 + 🇬🇧 Instalação completa / full installation |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 🇵🇹 + 🇬🇧 Guia de contribuição / contributing guide |
| [CHANGELOG.md](CHANGELOG.md) | 🇵🇹 + 🇬🇧 Histórico de versões / version history |
| [CONTRIBUTORS.md](CONTRIBUTORS.md) | 🏆 Contribuidores / contributors |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 🇵🇹 + 🇬🇧 Código de conduta / code of conduct |

---

<!-- ══════════════════════════ ENGLISH ══════════════════════════ -->

## 🇬🇧 English

**Carsai Mozambique's online learning platform** — Learn today, lead tomorrow.

A modern, multi-platform replacement for the original PHP system, built with **Next.js 16 + TypeScript + Supabase + Capacitor**, featuring a multi-provider AI chatbot, 8 languages, local payments (M-Pesa, e-Mola, M-Kesh, PayPal) and a lightweight Android APK — **generated 100% on GitHub Actions, no PC needed**.

```
Repository: carsaimz/carsailms (private)  ·  App ID: com.carsaimz.lms
Production: https://carsailms.vercel.app
```

### ✨ Features

| Area | Features |
|------|----------|
| **Public** | Home, filterable catalogue, course detail, blog + comments, about, contact, terms, privacy, become an instructor, installable PWA |
| **Student** | Dashboard with progress, classroom (YouTube/Vimeo video, rich text, PDF, auto-graded quizzes), payments with receipt upload, certificates, messages, ticket support, notifications |
| **Instructor** | Stats dashboard, course CRUD, lesson manager (reorder), quiz builder (multiple choice + short answer), students, earnings, reviews |
| **Admin** | Global dashboard, users (roles/suspension), course & payment approval, categories, coupons, certificates, blog, comments, broadcast notifications, tickets, activity logs, full settings (incl. chatbot) |
| **AI Chatbot** | Floating widget with database context (courses, enrollments, revenue), conversation memory, providers: Z.ai/GLM (built-in), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatible |
| **System** | 8 languages (PT, EN, ES, FR, DE, AR-RTL, SW, ZH), installation wizard, automatic demo mode without Supabase, Postgres RLS, resized base64 images, activity logs |

### 🚀 Quick start

```bash
# 1. Install dependencies
npm install          # or bun install

# 2. Interactive installer (Supabase, admin, Firebase, Vercel)
npm run installer
# or: node scripts/installer.mjs

# 3. Development
npm run dev          # http://localhost:3000

# 4. Vercel deploy (or let GitHub Actions do it)
npx vercel --prod
```

> **Demo mode:** with zero configuration the app runs with demo data and test accounts (`admin@carsai.co.mz` / `admin123`). The `/#/wizard` wizard guides the real setup.

### 🤖 "No PC" CI/CD — everything on GitHub Actions

The whole project lifecycle runs on GitHub's cloud. You don't need your own computer:

| Workflow | What it does | Triggered by |
|----------|--------------|--------------|
| `ci` | Lint + typecheck + web build | push main, PRs |
| `android-build` | **Debug APK + signed release APK + AAB (Play Store)** | `v*` tags, manual, release |
| `android-keystore` | Generates the signing keystore (no local keytool) | manual |
| `release` | New version: bump + bilingual CHANGELOG + tag + GitHub Release | manual (input `x.y.z`) |
| `deploy-vercel` | Production/preview deploy to Vercel | push main, PRs, manual |
| `supabase-deploy` | Applies `supabase/schema.sql` to the database | manual (confirm YES) |
| `code-analysis` | 🤖 **CarsaiBot** — code analysis with PR/summary report | PRs, push, weekly |
| `pr-management` | Auto labels, size labels, welcome, conflict detection | PRs |
| `contributors` | Generates `CONTRIBUTORS.md` from git history | push main, monthly, manual |
| `notifications` | 📧 Email on failures and new releases (SMTP secrets) | automatic |
| `stale` | Archives inactive issues/PRs | daily |
| Dependabot | Updates npm/Actions/Gradle dependencies | weekly |

**Typical release flow (all remote):**

1. **Actions → release → Run workflow** → type `2.1.0` → ✅ creates the tag, bilingual CHANGELOG and the Release;
2. The tag triggers `android-build` → APK/AAB are automatically attached to the release;
3. `deploy-vercel` publishes the web to production on the same push;
4. If anything fails, you get a 📧 email (if SMTP secrets are configured).

**Required secrets (Settings → Secrets → Actions):**

| Secret | Purpose | Required? |
|--------|---------|-----------|
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Sign release APK/AAB | Release only |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel deploy via Actions | Optional (installer CLI works too) |
| `SUPABASE_DB_URL` or `SUPABASE_ACCESS_TOKEN` | Import schema via Actions | Optional (SQL Editor also works) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Email notifications | Optional |

### 📱 Android APK (Capacitor)

The APK is a **lightweight shell** (`com.carsaimz.lms`) loading `carsailms.vercel.app` — small, always up to date, with splash screen + push notifications (optional Firebase).

- **Build the APK without a PC:** Actions → `android-build` → Run workflow → download the artifact;
- **Signing keystore without a PC:** Actions → `android-keystore` → follow the summary instructions;
- Locally (optional): `npx cap add android && npx cap sync android`.

### 🗄️ Database

28 tables with Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings`, `categories`.

Import: `supabase/schema.sql` (SQL Editor, wizard, installer CLI or the `supabase-deploy` workflow).

### 🤖 AI Chatbot

Configure in **Admin → Settings → Chatbot**:

- **Provider**: Z.ai (default, no key), OpenAI, Groq, OpenRouter, Gemini, custom
- **Automatic context**: course catalogue, prices, enrollments, revenue (admin), user data
- **Extra sources**: free text about the company/FAQs + system instructions
- **Memory**: 1h in localStorage for visitors

### 🏗️ Architecture

```
src/
├── app/
│   ├── page.tsx              # SPA (hash router — works on Web, Vercel and APK)
│   └── api/                  # auth · data · views · settings · chat · installer
├── components/
│   ├── views/                # public · student · instructor · admin · wizard
│   ├── layout/               # header · footer · chatbot
│   └── lms/                  # shared components
├── lib/
│   ├── i18n/                 # 8 dictionaries + provider
│   ├── server-db.ts          # Supabase (service role) or demo shim
│   ├── session.ts            # signed httpOnly sessions
│   └── client.ts             # API client + utils
└── supabase/schema.sql       # full schema + RLS
```

Security: every operation goes through the centralised API with role policies (`/api/data`), HMAC httpOnly sessions, HTML sanitisation, client-side resized base64 receipts.

### 🗂️ Documentation

| File | Content |
|------|---------|
| [INSTALACAO.md](INSTALACAO.md) | 🇵🇹 + 🇬🇧 Full installation guide |
| [CONTRIBUTING.md](CONTRIBUTING.md) | 🇵🇹 + 🇬🇧 Contributing guide |
| [CHANGELOG.md](CHANGELOG.md) | 🇵🇹 + 🇬🇧 Version history |
| [CONTRIBUTORS.md](CONTRIBUTORS.md) | 🏆 Contributors |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | 🇵🇹 + 🇬🇧 Code of conduct |

---

**Carsai Mozambique** (carsaimz) · Desenvolvido por / Built by CarsaiDev · v2.0
