# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Learn today, lead tomorrow 🚀

**Carsai Mozambique's online learning platform**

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
[![i18n](https://img.shields.io/badge/i18n-8%20languages-orange?style=flat-square)](./src/lib/i18n)

🌐 **English** · [🇵🇹 Português](README.pt.md)

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS, CarsaiDev** and the other related names **are not companies** — they are independent projects that are part of the main project **Carsai Mozambique**, which is also not a registered company. It is a personal, independent, non-profit-first project. 🇲🇿

---

## 📖 About

A modern, multi-platform learning platform: **Next.js 16 + TypeScript + Supabase + Capacitor**, with a multi-provider AI chatbot, **8 languages**, local payments (M-Pesa, e-Mola, PayPal, Stripe), a lightweight Android APK **that updates itself**, a **Windows desktop app** — and the whole lifecycle (web, Android, Windows, releases) **generated 100% on GitHub Actions, no PC needed**.

```
Production  https://carsailms.vercel.app
Repository  carsaimz/carsailms (private)
App ID      com.carsaimz.lms (Capacitor)
```

## ✨ Features

| Area | Features |
|------|----------|
| 🌍 **Public** | Home with **hero parallax + scroll reveal + page transitions + entrance/exit motion: pop-in (surgir), periodic hop (pular), slow spin (girar) and a TYPEWRITER on the hero (types/erases COMPLETE rotating sentences ×8 languages — each sentence makes sense on its own) with the 12-font dance every ⅓ s during the pause, **FULL-SCREEN hero (100svh) on every device with the brand logo floating BIG on the desktop right side** — animations run ALWAYS (no reduced-motion kill; GPU-only), **DYNAMIC OG on every URL (v2.120 — course/post/path/profile/forum links share the REAL title + description + thumbnail/cover straight from the database; every page has its own title+description, authenticated areas included with noindex)**, **download page /download-app with ALL flavors** — Android (signed **Release APK** + **Beta APK**, ex-debug), Windows (**Installer** .exe + **Portable** .exe) and Linux (**AppImage** + **.deb**) — with the **OFFICIAL platform icons** (current Android robot head, Microsoft 4-pane logo, the real Tux) in their brand colours — green/blue/dark (v2.119) — download ALWAYS by click, no auto-download (visitor OS only gets a “recommended” badge), **«Back to home» button pinned top-corner + home link in the footer + TRANSPARENT brand logo (no white box, dark-mode friendly — v2.122)**, **«Get the app» CTA — hero button + home section (Android/Windows/Linux cards) — shown ONLY on the website (hidden inside the apps)**, **language picker as a dropdown with SVG flags** (active language + flag), **compact desktop header — 5 essentials (Home, Courses, Paths, Premium, Ranking) + a «More» dropdown with the other 9 pages** (all pages remain in the sidebar), **full maintenance mode** (own «Under maintenance» title — `maint.*` i18n keys, no collision with Materials, v2.116.3; fullscreen page with live countdown, quick/custom duration, custom message, **admin-only login**, auto-return on expiry), **10 study tools** (password generator, text counter, unit converter), **fully responsive text/HTML lessons** (16:9 embeds, line-wrapping code, inline widths overridden), **footer wave + floating bubbles + back-to-top**, **micro-interactions on every primitive (v2.122): buttons lift on hover and shrink on click, cards elevate with a soft shadow, inputs light up their outline on hover (all off under prefers-reduced-motion)**, fully responsive ads (images/GIF/video/JS/HTML scale without overflow), filterable catalogue, course detail by slug, public instructor profiles, learning paths, premium page, blog + comments, forum, testimonials, partners, donate, tools, FAQ, docs center, verify certificate page, installable PWA, **global responsiveness layer (v2.119): nothing overflows sideways on any page — long words wrap, badges/buttons/selects/cards never burst their lines, charts & embeds stay on-screen, dialogs and AD WINDOWS compact on small screens (≤480px) and page headers wrap instead of colliding** |
| 🎓 **Student** | Dashboard, classroom (YouTube/direct video, rich text, PDF, auto-graded quizzes, **course assessments section — periodic tests unlock after a chosen lesson, final test unlocks at 100% course completion, loose exercises also show up (v2.117)**, assignments **with duration windows — opens at / closed after the deadline, submissions blocked in UI and on the server (v2.117)**, live lessons, **lesson descriptions**), sequential lesson progression, offline lesson reader, checkout flow (automatic or manual payment), payments with receipt, **certificates (download/save — printing is admin/instructor only)**, **VIP enrolment limit taken from the configured benefit (`prem_quota_courses`)**, gamification + shop, paths, referrals, friends & groups, messages, calendar, support, notifications |
| 👨‍🏫 **Instructor** | Stats dashboard, course CRUD + editor, lesson manager, **quiz builder with test KINDS (v2.117) — lesson exercise (attaches to a lesson), periodic test (unlock after a chosen lesson) and final test (course 100%), with type badges + warnings in Assessments**, **test course PICKER (v2.118): the instructor assigns the test to one of HIS courses — other instructors never see it (enforced in the UI and on the server); the admin can attribute it to any course; the question bank is SHARED so everyone can reuse questions (delete stays author-only)**, assignments **with open-at windows** + grading, students **(can revoke enrollments of their own courses — v2.119)**, earnings, withdrawals, reviews, printable reports, bulk enrollment, verification (formador/instituição), messages, notifications |
| 🛡️ **Admin** | Global dashboard + analytics, users (roles/suspension/MFA), **enrollment revocation (Admin → Students, v2.119): revokes the enrollment AND wipes ALL the student's progress in that course — completed lessons + study time, Q&A (questions & answers), NOTES, lesson ratings, quiz attempts, assignment submissions and the issued certificate — with an explicit confirmation, a deleted-records count and an activity-log entry (server enforces admin/owner) — and the student is notified in-app about the revocation (v2.120: course, who revoked, what was erased and how to appeal)**, course & payment approval, **invoices with fiscal PDF**, categories, coupons, merit scholarships, paths, shop, ads, reports, database manager **with SQL editor + full backup** — connection strings with special chars in the password are normalized before the `pg` driver (v2.121), the repair-schema report confirms `exec_sql` ✓/✗, and opening a study tool scrolls the page back to the top (v2.121), gamification, chatbot config, knowledge base, blog, comments, Q&A moderation, broadcast notifications, tickets, email, logs, error reporter, team, brand logos, full settings |
| 🏢 **Organisation & Partner** | Dedicated areas: dashboard, members, courses, lessons, audits, communication, earnings, settings · Partner: dashboard, ads, blog, playbook (printable) |
| 📜 **Certificates** | **Handmade zero-dependency PDF generator** (A4 landscape, custom fonts embedded, WinAnsi): **TRIPLE ornamental frame (v2.122) — solid orange outer line + classic gold DOTTED ring (setdash) + inner cream hairline; every corner gains a gold NODE, a ROSETTE (2 circles + 4 petals) anchoring the diamond and a DOUBLE ARROW; the middle of the top/bottom edges gains an orange diamond with gold dots**, guilloché corners with 4 medalions, **dynamic icons by course type + 11 sub-category motifs** (Excel→spreadsheet, Word→document, Photography→camera, Web/HTML→globe, AI→robot, Finance→banknote… — the course title refines the icon, PDF and HTML fallback in parity; **manual per-course override (v2.116.3)** — admin/instructor picks any of the 18 motifs in the editors («Automatic» keeps the smart choice)), scattered drawings, formal sentence «Certificamos que …», **3 signature slots (Formador > Carsai Mozambique > Carsai LMS)** with circular stamps loaded from assets (`/brand/stamp-*.png`), QR code → public `/verify/<serial>`; course + path certificates in 6 languages |
| 📱 **Android app** | Capacitor (`com.carsaimz.lms`) with **full embedded UI**, deep links (`carsailms://`), **native push (FCM — `@capacitor/push-notifications`): notifications arrive even with the app closed** (token saved in `push_tokens`; tapping opens the internal link through deep-link validation; `google-services.json` is injected from the `GOOGLE_SERVICES_JSON` secret when present — without it the app builds and behaves exactly as before), **on-resume** (`alwaysRetainTaskState` + last route restored from localStorage) and **offline-first session** (profile cached 30 days — opens logged in without internet) — plus the **in-app self-updater, now AUTOMATIC (v2.117)**: checks `/api/app-version` **on open (background) and every 30 minutes** — first detection shows a **dialog** (download now / open website / later), later ones a **temporary toast** — and **downloads the update INSIDE the app** (Android hands the **signed RELEASE APK** to the native DownloadManager; **Electron saves it to Downloads and opens the folder** — web is only opened when in-app download is not possible) **published by GitHub Actions** (binaries in **GitHub Release Assets** — outside the database; `/api/app-download` serves them in **server-side streaming** — the DB keeps only ~2 KB metadata per type) — plus the **local boot config** (`public/app-config.json` baked at build time: public-by-design Firebase/Supabase values — the app boots offline without touching the DB) |
| 🤖 **AI Chatbot** | Floating widget with database context (courses, enrollments, revenue), conversation memory, providers: Z.ai/GLM (built-in), OpenAI, Groq, OpenRouter, Gemini, custom OpenAI-compatible |
| 💳 **Payments** | Automatic (Stripe, PayPal, M-Pesa, e-Mola) with instant approval; manual (bank transfer + receipt) with admin approval; premium subscription; merit scholarships; coupons; fiscal invoices with tax |
| ⚙️ **System** | 8 languages (PT, EN, ES, FR, DE, AR-RTL, SW, ZH) — **2,724 keys × 8, audit with 0 missing + cross-language contamination scan**, **interstitial ads paced every 10 (visitor) / 15 (logged-in) pages — close only via ✕**, **14+ automatic notification events** (payments, lessons published, assignments graded, institutions, partnerships, sponsorships, withdrawals, KYC…), installation wizard that reuses `.env`/Vercel credentials, demo mode without Supabase, Postgres RLS, distributed rate limiting, activity logs, global client error reporter |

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
> **Demo mode:** with zero configuration the app runs with demo data and test accounts. The `/wizard` guides the real setup and prefills credentials from `.env.local` / Vercel environment variables, and can apply the database schema without the Supabase SQL Editor (`SUPABASE_DB_URL` or `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`).

## 🤖 "No PC" CI/CD — everything on GitHub Actions

The whole project lifecycle runs on GitHub's cloud. You don't need your own computer:

| Workflow | Status | What it does | Triggered by |
|----------|--------|--------------|--------------|
| `ci` | ![CI](https://github.com/carsaimz/carsailms/actions/workflows/ci.yml/badge.svg) | Lint + typecheck + web build | push main, PRs |
| `deploy-vercel` | ![Deploy](https://github.com/carsaimz/carsailms/actions/workflows/deploy-vercel.yml/badge.svg) | Production/preview deploy to Vercel | push main, PRs |
| `android-build` | ![Android](https://github.com/carsaimz/carsailms/actions/workflows/android-build.yml/badge.svg) | **Signed release APK + Beta APK (ex-debug, renamed `-beta.apk`) + AAB** (`CARSAI_SIGNING` auto-enabled when the keystore secrets exist), attaches them to the **GitHub Release on the PUBLIC hub `carsaimz/carsailms-app`** (v2.120 — cross-repo via PAT, with the version's CHANGELOG section as the release body) and **publishes BOTH metas to the platform** (metadata only — binaries live in hub Release Assets, feeding the self-updater and /download-app); injects `google-services.json` from the `GOOGLE_SERVICES_JSON` secret when present (native FCM push) | **every push to main**, tags, manual |
| `windows-build` | ![Windows](https://github.com/carsaimz/carsailms/actions/workflows/windows-build.yml/badge.svg) | 🪟 **Windows .exe installer (NSIS) + portable** + 🐧 **Linux AppImage + .deb** — Electron; attaches them to the **GitHub Release on the PUBLIC hub** (v2.120 — cross-repo, CHANGELOG section in the body) and **publishes their metas to the platform** (metadata only) for /download-app | **every push to main**, tags, manual, release |
| `release-hub` (in **carsaimz/carsailms-app**) | ![release-hub](https://github.com/carsaimz/carsailms-app/actions/workflows/release-hub.yml/badge.svg) | 🚀 **PUBLIC release hub (v2.120)** — checks out the PRIVATE source repo, builds Android (Capacitor) + Windows (NSIS/Portable) + Linux (AppImage/deb) and publishes the `vX.Y.Z` release **with the per-version CHANGELOG in the body**; registers the metas on the platform. **Public repo = unlimited free Actions minutes — publishes the app binaries autonomously even when the private repo's quota is exhausted** (scheduled self-check every 2 h; signed APK when the keystore secrets are copied to the hub, beta-only otherwise) | **every 2 h (schedule)**, manual (`force`) |
| `smoke` | ![Smoke](https://github.com/carsaimz/carsailms/actions/workflows/smoke.yml/badge.svg) | Production smoke tests (footer version, pages, APIs) | after deploy, daily |
| `uptime` | — | Availability monitor with history | scheduled |
| `vercel-env-sync` | — | Mirrors GitHub secrets into Vercel env vars (when `VERCEL_TOKEN` exists) | push, manual |
| `android-keystore` | — | Generates the signing keystore (no local keytool) | manual |
| `release` | — | New version: bump + tag + GitHub Release | manual (input `x.y.z`) |
| `supabase-deploy` | — | Applies `supabase/schema.sql` to the database | manual (confirm YES) |
| `db-migrate` | — | 🧹 **Database diagnostics** — lists `site_settings` keys + sizes (never values), verifies the 6 release metas and the site config keys; runs even without service-role (anon read-only mode). The actual purge is now AUTOMATIC: GET `/api/settings` self-heals (v2.116.2 — batched deletes of 20 keys, background via after(), header `X-Settings-Purge`) | manual (idempotent) |
| `code-analysis` | — | 🤖 **CarsaiBot** — code analysis with PR report | PRs, push, weekly |
| `pr-management` | — | Auto labels, size labels, welcome, conflict detection | PRs |
| `contributors` | — | Generates `CONTRIBUTORS.md` from git history | push main, monthly |
| `notifications` | — | 📧 Email on failures and new releases (SMTP secrets) | automatic |
| `stale` | — | Archives inactive issues/PRs | daily |

**Typical release flow (all remote):**

1. Version bump (`node scripts/bump-version.mjs x.y.z` — updates 6 files: `package.json`, `capacitor.config.ts`, `desktop/package.json`, `/api/health`, header-footer, `src/lib/version.ts`) + docs + push;
2. `deploy-vercel` publishes the web to production; `smoke` validates it right after; `/api/health` returns the live version;
3. `android-build` runs **on every push**, builds the Release + Beta APKs and publishes their metadata (binaries → the **public hub releases** with the per-version CHANGELOG) → the app offers the update by itself; `windows-build` (Windows + Linux desktop) also runs **on every push** and publishes the installer metadata for /download-app. **v2.116.1/2: publishes run with the SERVICE-ROLE client** — the anon DELETE was silently blocked by RLS (`legacy_parts_removed: 0` on every publish), so the legacy parts purge now actually happens (batched deletes — the single ~480 MB statement died in the pooler statement_timeout); GET `/api/settings` also self-heals in the background (batched deletes, progress in the `X-Settings-Purge` header).
   - **Public release hub (v2.120):** the binaries live at **`carsaimz/carsailms-app`** (public repo — anyone can download straight from the GitHub releases or from the official page), and the hub's `release-hub` workflow **builds and publishes them autonomously every 2 h from the private source** — public repos have unlimited free Actions minutes, so a new version gets its APK/EXE/AppImage/deb even while the private repo's monthly quota is exhausted (the private workflows also publish there on their next successful run).
   - **Previous infra note (resolved in v2.120):** until 17-10 the account's **GitHub Actions monthly minutes were exhausted** (private repo, free plan) — workflows failed instantly with **0 steps executed** and the binaries stayed on 2.116.1; web deploys always continued via the Vercel Git integration.

### 🔑 Required secrets (Settings → Secrets → Actions)

| Secret | Purpose | Required? |
|--------|---------|-----------|
| `APP_GITHUB_TOKEN` | Authenticates release metadata publishing (`/api/app-release-upload` validates it against the GitHub API) | Yes (Android publishing) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID` (+ `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_VAPID_KEY`) | Baked into the app's **local config** (`public/app-config.json`, generated by `scripts/gen-app-config.mjs`) on the Android build — public-by-design values only (ids Firebase, Supabase anon) | Optional (app boots with local Firebase/Supabase config, offline) |
| `ANDROID_KEYSTORE` + `ANDROID_KEYSTORE_PASSWORD` (+ `ANDROID_KEYSTORE_ALIAS`) | Sign release APK/AAB | Release only |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | Vercel deploy via Actions + env sync | Optional (Git integration deploys too) |
| `SUPABASE_DB_URL` or (`SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF`) | Apply schema via wizard/Actions — no SQL Editor | Optional |
| `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` | AI chatbot providers | Optional (Z.ai built-in) |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_TO` | Email notifications | Optional |

## 📱 Android app (Capacitor) with self-updater

The APK embeds the **COMPLETE platform UI** (static export, `scripts/build-app-export.mjs` — same screens, data via the production API with Bearer session), with splash screen, deep links, **on-resume** (`android:alwaysRetainTaskState` + last route restored — no more «opens from zero») and an **offline-first session** (profile/settings cached in localStorage: it opens LOGGED IN without internet).

**The app updates itself** (no Play Store needed, no GitHub login needed):

1. `android-build` builds the APK on **every push** (signed release when the keystore secrets exist — **the platform publishes the release and beta builds**): binaries are attached to the **GitHub Release `v X.Y.Z`** (free, outside the database — v2.115) and `/api/app-release-upload` receives **metadata only** `{version, filename, size, tag, asset}` (Bearer token validated against the GitHub API) → `app_release_meta` in `site_settings` (~2 KB per type); the old binary mode (base64 chunks) is **extinct** (HTTP 410) and every publish deletes that kind's legacy parts (real deletes since v2.116.1 — service-role bypasses the RLS that blocked the anon client);
2. The app checks `/api/app-version` (reads the database — zero GitHub, zero rate limits) and offers **«Baixar atualização»** in Settings;
3. `/download-app` (public page) links `/api/app-download?kind=…`, which **streams the file from the GitHub Release asset** using a server-side GitHub token (env `GITHUB_TOKEN` or the one registered in the DB by the publish route — key `github_asset_token`, always in the SENSITIVE list; **v2.120: assets live in the PUBLIC hub `carsaimz/carsailms-app` — anyone can download directly from the GitHub release page too; the server streaming stays for rate-limit and metrics; the body is never buffered in memory**). **v2.115.1: downloads use GitHub Releases EXCLUSIVELY** — the legacy in-browser base64 assembly path was removed from the code (the DB only stores metadata, ~2 KB/type; unpublished kind → clean HTTP 404);
4. Legacy cleanup (v2.116.2): the purge of leftover `app_*_part_*` rows is **automatic, batched and self-healing** — each server instance kicks a background purge (keys listed, deleted in batches of 20 with the service-role client — the v2.115 purge never reached the DB: db-migrate lacked credentials, the anon DELETE was blocked by RLS and the single ~480 MB statement died in the pooler statement_timeout; that kept full reads failing silently and the settings page showing empty defaults). Manual shortcut in the SQL Editor: `DELETE FROM site_settings WHERE key LIKE 'app_%_part_%';` then `VACUUM (FULL, ANALYZE) site_settings;` to reflect the freed space instantly.

- Locally (optional): `npx cap add android` → `npx cap open android` (see `capacitor.config.ts`).

## 🪟🐧 Desktop apps (Electron) — Windows + Linux

A desktop program — an Electron shell that loads the web platform, with native window, external links in the default browser and a proper installer. Windows ships the NSIS `Setup.exe` (+ portable); Linux ships the `AppImage` (+ `.deb`).

- **Download page with categorized buttons:** `/download-app` shows **Android / Windows / Linux** cards (version, size, 2 buttons each — installer + portable / AppImage + .deb, ×8 languages, nothing auto-downloads) — files live in the **public hub's Release Assets (`carsaimz/carsailms-app`)** and are served in **streaming** by `/api/app-download` (the database keeps only metadata);
- **Build without a PC:** Actions → **`release-hub` in `carsaimz/carsailms-app`** (public repo — unlimited minutes; also fires every 2 h by itself) → the `vX.Y.Z` release carries `CarsaiLMS-v*-release/beta.apk`, `CarsaiLMS-Setup-v*.exe`, `CarsaiLMS-Portable-v*.exe`, `CarsaiLMS-*.AppImage` and `.deb` with the version's changelog — download from GitHub or from `/download-app`;
- Locally (optional): `cd desktop && npm install && npm run dist`.

## 📜 Certificates & invoices (PDF without dependencies)

- `src/lib/certificate-pdf.ts` draws the certificate **byte by byte** (A4 landscape 842×595): custom handwriting font embedded via `/FontFile2`, vector logo + QR, **triple ornamental frame (v2.122 — orange line + gold dotted ring + cream hairline, corner rosettes with gold nodes, double arrows, mid-edge diamonds — HTML fallback mirrors it via `CertFrameOverlay`)**, guilloché corners with medalions, dynamic icons per course type **refined by sub-category (18 motifs total — v2.116) with MANUAL per-course override (`courses.certificate_motif` — v2.116.3)**, scattered drawings, watermark and **transparent circular stamps from `/brand/stamp-*.png`** (assets, like the logo — not the database);
- Signature block is **fixed at the bottom, independent, with 3 slots**: Formador > Carsai Mozambique > Carsai LMS; formal wording in 6 languages (PT/EN/ES/FR/DE/SW);
- Students **download/save** their certificate; printing stays for admin/instructor roles;
- Fiscal invoices use the same zero-dependency engine (`src/lib/invoice-pdf.ts`, 21 regression tests);
- Tests: `node scripts/test-cert-pdf.mjs` · `node scripts/test-invoice-pdf.mjs`; i18n audit: `node scripts/i18n-audit.mjs` (2,724 used keys, 0 missing).

## 🗄️ Database

30+ tables with Row Level Security: `profiles`, `courses`, `lessons`, `quizzes`, `quiz_questions`, `quiz_attempts`, `enrollments`, `lesson_progress`, `payments`, `donations`, `coupons`, `invoices`, `certificates`, `reviews`, `posts`, `comments`, `notifications`, `push_tokens`, `conversations`, `messages`, `tickets`, `ticket_replies`, `assignments`, `assignment_submissions`, `learning_paths`, `learning_path_items`, `learning_path_enrollments`, `shop_items`, `user_cosmetics`, `tags`, `avatar_frames`, `ads`, `knowledge_files`, `merit_rules`, `brand_logos`, `rate_limits`, `activity_logs`, `ai_conversations`, `ai_messages`, `api_tokens`, `site_settings` (lightweight settings only + `app_*_meta` release metadata — binaries live in GitHub Release Assets; writes capped at 600 KB)…

Import: `supabase/schema.sql` — via the **wizard (applies it without SQL Editor)**, the SQL Editor, the installer CLI or the `supabase-deploy` workflow. The schema is **idempotent** and safe to re-import on every update.

The admin **Repair schema** tool and the SQL editor's direct-pg fallback accept connection strings with **special characters in the password** (v2.121 — `#`, `@`, spaces, stray `%` are percent-encoded automatically, idempotently, in `src/lib/db-url.ts`; a raw password like `pa#ss` used to fail with `DB_ERROR: Invalid URL`), and the repair report **confirms whether the `exec_sql` RPC ended up created** (`exec_sql ✓/✗` — checked directly in `pg_proc` / Management API). The repair button label no longer hard-codes an old schema version — the applied version shown in the report is the real one from the source (GitHub/bundle).

## 🏗️ Architecture

```
src/
├── app/
│   ├── [[...slug]]/page.tsx   # SPA (history router — works on Web, Vercel, APK & desktop)
│   └── api/                   # 37 route groups: auth · data · views · health · certificates/
│                              #   issue · chat · payments · app-version · app-release-upload ·
│                              #   app-download · installer · admin-db · errors · geo · cron …
├── components/
│   ├── views/                 # public · student · instructor · admin · organisation · partner ·
│   │                          #   paths · shop · forum · social · wizard · docs · tools…
│   ├── layout/                # header · footer (offcanvas) · chatbot · area shells
│   ├── lms/                   # shared components (cards, avatars, editor, reveal, cert-signatures)
│   └── app-root.tsx           # SPA router + role guards + page transitions (v2.106)
├── lib/
│   ├── i18n/                  # 8 dictionaries (2,724 keys × 8) + audit script
│   ├── certificate-pdf.ts     # zero-dependency certificate PDF engine
│   ├── invoice-pdf.ts         # fiscal invoice PDF engine
│   ├── doc-labels.ts          # certificate/invoice labels ×6 languages
│   ├── server-db.ts           # Supabase (service role) or demo shim
│   ├── payments.ts            # Stripe · PayPal · M-Pesa · e-Mola clients
│   ├── session.ts             # signed httpOnly sessions
│   └── client.ts              # API client + utils
├── supabase/schema.sql        # full schema + RLS (idempotent)
├── capacitor.config.ts        # Android app (com.carsaimz.lms)
└── desktop/                   # Electron app (Windows)
public/brand/                  # logo + stamp assets (stamps are NOT stored in the DB)
```

**Performance & accessibility:** every animation (reveal, page transitions, parallax, floating icons) uses only `transform` + `opacity` (GPU-composited), one shared `IntersectionObserver`, one rAF-throttled passive scroll listener, and everything is disabled under `prefers-reduced-motion` — the site stays fast. Durations are tuned at **half speed** (owner's request): 0.4s page transitions, 0.72s reveals, 9s floating icons, gentler parallax.

**Language flags:** SVG flags drawn by the platform (`src/components/lms/lang-flag.tsx`) instead of emoji flags — identical rendering everywhere, including Android/Windows which don't ship flag emoji.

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

**Carsai Mozambique** · Built by **CarsaiDev** · v2.113.0

*An independent project — not a company. 🇲🇿*

</div>
