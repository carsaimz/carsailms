# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Learn today, lead tomorrow 🚀

**Carsai Mozambique's online learning platform**

[![Version](https://img.shields.io/badge/version-2.25.0-E11D48?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/carsaimz/carsailms/releases)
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
[![i18n](https://img.shields.io/badge/i18n-8%20languages-orange?style=flat-square)](./src/lib/i18n)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](./CONTRIBUTING.md)

🌐 **English** · [🇵🇹 Português](README.pt.md)

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS, CarsaiDev** and the other related names **are not companies** — they are independent projects that are part of the main project **Carsai Mozambique**, which is also not a registered company. It is a personal, independent, non-profit-first project. 🇲🇿

---

## 📖 About

A modern, multi-platform replacement for the original PHP system: **Next.js 16 + TypeScript + Supabase + Cordova**, with a multi-provider AI chatbot, **8 languages**, local payments (M-Pesa, e-Mola, PayPal, Stripe), a lightweight Android APK and a **Windows desktop app** — **generated 100% on GitHub Actions, no PC needed**.

```
Production  https://carsailms.vercel.app
Repository  carsaimz/carsailms (private)
App ID      com.carsaimz.lms
```

## ✨ Features

| Area | Features |
|------|----------|
| 🌍 **Public** | Home, filterable catalogue, course detail, **public instructor profiles** (v2.25), learning paths, premium page, blog + comments, testimonials, partners, donate, tools, blog, become an instructor, installable PWA |
| 🎓 **Student** | Dashboard with progress, classroom (YouTube/direct video, rich text, PDF, auto-graded quizzes, assignments, live lessons), **sequential lesson progression + auto-completed videos** (v2.25), **checkout flow** (automatic or manual payment) (v2.25), payments with receipt, certificates, gamification, shop, paths, referrals, messages, support, notifications |
| 👨‍🏫 **Instructor** | Stats dashboard, course CRUD, lesson manager (reorder), quiz builder, assignments + grading, students, earnings, reviews, bulk enrollment, messages, notifications |
| 🛡️ **Admin** | Global dashboard + analytics, users (roles/suspension/MFA), course & payment approval, invoices, categories, coupons, merit scholarships, paths, shop, ads, reports, database manager **with SQL editor + full backup**, gamification, chatbot config, knowledge base, blog, comments, broadcast notifications, tickets, email, logs, full settings |
| 🤖 **AI Chatbot** | Floating widget with database context (courses, enrollments, revenue), conversation memory, providers: Z.ai/GLM (built-in), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatible |
| 💳 **Payments** | Automatic (Stripe, PayPal, M-Pesa, e-Mola) with instant approval; manual (bank transfer + receipt) with admin approval; premium subscription; merit scholarships; coupons; fiscal invoices with tax |
| ⚙️ **System** | 8 languages (PT, EN, ES, FR, DE, AR-RTL, SW, ZH) with 1430 keys × 8, installation wizard **that reuses `.env`/Vercel credentials** (v2.25), demo mode without Supabase, Postgres RLS, distributed rate limiting, activity logs |

## 🚀 Quick start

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

> [!TIP]
> **Demo mode:** with zero configuration the app runs with demo data and test accounts. The `/wizard` guides the real setup — **v2.25 prefills credentials from `.env.local` / Vercel environment variables** and can apply the database schema without the Supabase SQL Editor (`SUPABASE_DB_URL` or `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`).

## 🤖 "No PC" CI/CD — everything on GitHub Actions

The whole project lifecycle runs on GitHub's cloud. You don't need your own computer:

| Workflow | Status | What it does | Triggered by |
|----------|--------|--------------|--------------|
| `ci` | ![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg) | Lint + typecheck + web build | push main, PRs |
| `deploy-vercel` | ![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg) | Production/preview deploy to Vercel | push main, PRs |
| `smoke` | ![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg) | Production smoke tests (footer version, pages, APIs) | after deploy, daily |
| `android-build` | ![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg) | **Debug APK + signed release APK + AAB (Play Store)** — Cordova | `v*` tags, manual, release |
| `windows-build` | ![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg) | 🪟 **Windows .exe installer (NSIS) + portable** — Electron | `v*` tags, manual, release |
| `android-keystore` | — | Generates the signing keystore (no local keytool) | manual |
| `release` | — | New version: bump + tag + GitHub Release | manual (input `x.y.z`) |
| `supabase-deploy` | — | Applies `supabase/schema.sql` to the database | manual (confirm YES) |
| `code-analysis` | — | 🤖 **CarsaiBot** — code analysis with PR report | PRs, push, weekly |
| `pr-management` | — | Auto labels, size labels, welcome, conflict detection | PRs |
| `contributors` | — | Generates `CONTRIBUTORS.md` from git history | push main, monthly |
| `notifications` | — | 📧 Email on failures and new releases (SMTP secrets) | automatic |
| `stale` | — | Archives inactive issues/PRs | daily |

**Typical release flow (all remote):**

1. **Actions → release → Run workflow** → type `2.25.0` → ✅ creates the tag and the Release;
2. The tag triggers `android-build` (APK/AAB) **and `windows-build` (.exe)** → artifacts attached automatically;
3. `deploy-vercel` publishes the web to production; `smoke` validates it right after.

### 🔑 Required secrets (Settings → Secrets → Actions)

| Secret | Purpose | Required? |
|--------|---------|-----------|
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Sign release APK/AAB | Release only |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel deploy via Actions | Optional (installer CLI works too) |
| `SUPABASE_DB_URL` or (`SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) | Apply schema via wizard/Actions — no SQL Editor | Optional |
| `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` | AI chatbot providers | Optional (Z.ai built-in) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Email notifications | Optional |

## 📱 Android APK (Cordova)

> [!NOTE]
> **v2.25 switched from Capacitor to Cordova** — more native plugins and a broader ecosystem. The `config.xml` at the repo root defines the app (`com.carsaimz.lms`), plugins and icons.

The APK is a **lightweight shell** that loads `carsailms.vercel.app` — small, always up to date, with splash screen and offline fallback.

- **Build the APK without a PC:** Actions → `android-build` → Run workflow → download the artifact;
- **Signing keystore without a PC:** Actions → `android-keystore` → follow the summary instructions;
- Locally (optional): `npm run cordova:add` → `npm run cordova:build` (or `cordova:release` for signed).

## 🪟 Windows app (Electron)

New in **v2.25**: a Windows desktop program — an Electron shell that loads the web platform, with native window, external links in the default browser and a proper installer.

- **Build without a PC:** Actions → `windows-build` → Run workflow → download `CarsaiLMS-Setup-v*.exe` (installer) or `CarsaiLMS-Portable-v*.exe`;
- Locally (optional): `cd desktop && npm install && npm run dist`.

## 🗄️ Database

30+ tables with Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `donations`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `push_tokens`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `learning_paths`, `learning_path_items`, `learning_path_enrollments`, `shop_items`, `user_cosmetics`, `tags`, `avatar_frames`, `ads`, `knowledge_files`, `merit_rules`, `rate_limits`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings`, `categories`…

Import: `supabase/schema.sql` — via the **wizard (v2.25 applies it without SQL Editor)**, the SQL Editor, the installer CLI or the `supabase-deploy` workflow. The schema is **idempotent** and safe to re-import on every update.

## 🏗️ Architecture

```
src/
├── app/
│   ├── [[...slug]]/page.tsx   # SPA (history router — works on Web, Vercel, APK & desktop)
│   └── api/                   # auth · data · views · settings · chat · payments · installer · admin-db
├── components/
│   ├── views/                 # public · student · instructor · admin · wizard · paths · shop…
│   ├── layout/                # header · footer (offcanvas) · chatbot · area shells
│   └── lms/                   # shared components (cards, avatars, editor)
├── lib/
│   ├── i18n/                  # 8 dictionaries (1430 keys × 8) + provider
│   ├── server-db.ts           # Supabase (service role) or demo shim
│   ├── payments.ts            # Stripe · PayPal · M-Pesa · e-Mola clients
│   ├── session.ts             # signed httpOnly sessions
│   └── client.ts              # API client + utils
├── supabase/schema.sql        # full schema + RLS (idempotent)
├── config.xml                 # Cordova app (Android)
└── desktop/                   # Electron app (Windows)
```

Security: every operation goes through the centralised API with role policies (`/api/data`), HMAC httpOnly sessions, TOTP MFA for admins, distributed rate limiting, HTML sanitisation and client-side resized base64 receipts.

## 🗂️ Documentation

| File | Language | Content |
|------|----------|---------|
| [README.pt.md](README.pt.md) | 🇵🇹 | Este documento em português |
| [CHANGELOG.md](CHANGELOG.md) | 🇬🇧 | Version history (EN) |
| [CHANGELOG.pt.md](CHANGELOG.pt.md) | 🇵🇹 | Histórico de versões (PT) |
| [ROADMAP.md](ROADMAP.md) | 🇬🇧 | Roadmap / living TODO (EN) |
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

**Carsai Mozambique** · Built by **CarsaiDev** · v2.25.0

*An independent project — not a company. 🇲🇿*

</div>
