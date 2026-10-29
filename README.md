# 🎓 Carsai LMS

<div align="center">

<img src="public/logo.png" alt="Carsai LMS" width="72" />

# Learn today, lead tomorrow 🚀

**Carsai Mozambique's online learning platform**

[![Version](https://img.shields.io/badge/version-2.149.0-E11D48?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/carsaimz/carsailms-app/releases)
[![Web](https://img.shields.io/badge/web-carsailms.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://carsailms.vercel.app)
[![Downloads](https://img.shields.io/badge/download-all%20platforms-10B981?style=for-the-badge&logo=github&logoColor=white)](https://carsailms.vercel.app/download-app)
[![i18n](https://img.shields.io/badge/i18n-8%20languages-orange?style=for-the-badge)](#-languages)

🌐 **English** · [🇵🇹 Português](README.pt.md)

</div>

> [!IMPORTANT]
> **Carsai Mozambique, Carsai LMS and CarsaiDev are not companies** — they are independent, personal, non-profit-first projects that are part of the main project **Carsai Mozambique**. 🇲🇿

---

## 📖 About

Carsai LMS is the digital school by Carsai Mozambique — quality education from Mozambique to the PALOP community and the world: online courses with video, rich-text and PDF lessons, auto-graded tests, assignments, gamification, local payments (M-Pesa, e-Mola, PayPal, Stripe), an AI assistant, **8 languages** — plus a lightweight **Android app that updates itself**, **Windows** and **Linux** desktop apps, and a full public website with a public [platform status page](https://carsailms.vercel.app/status) and a [press & media kit](https://carsailms.vercel.app/press).

| | |
|---|---|
| 🌐 **Website** | https://carsailms.vercel.app |
| 📥 **Download page** | https://carsailms.vercel.app/download-app |
| 📦 **App releases (GitHub)** | https://github.com/carsaimz/carsailms-app/releases |
| 📱 **App ID** | `com.carsaimz.lms` (Capacitor) |
| 📊 **Platform status** | https://carsailms.vercel.app/status |
| 📰 **Press & media kit** | https://carsailms.vercel.app/press |

## 📥 Download

Everything is free. Pick your platform — or get it from the in-site **download page**, which recommends the right file for your device. The download page and the in-app update dialog (Settings → Update) also show the **what's new** notes of each published version (changelog):

| Platform | File | Where |
|----------|------|-------|
| 🤖 **Android** (release) | `CarsaiLMS-v*-release.apk` — signed | [Download page](https://carsailms.vercel.app/download-app) · [GitHub Releases](https://github.com/carsaimz/carsailms-app/releases) |
| 🤖 **Android** (beta) | `CarsaiLMS-v*-beta.apk` — newest features first | same as above |
| 🪟 **Windows** | `CarsaiLMS-Setup-v*.exe` (installer) · `CarsaiLMS-Portable-v*.exe` (portable) | same as above |
| 🐧 **Linux** | `CarsaiLMS-*-x86_64.AppImage` · `.deb` | same as above |
| 💻 **No install needed** | the whole platform runs in the browser | https://carsailms.vercel.app |

**The Android app updates itself** — when a new version is published, the app offers the update inside the app (download now / later); the APK is downloaded by Android's Download Manager with a progress notification, and the installer opens automatically when it finishes. From v2.124.0, in-app downloads work inside the app; on earlier versions the download opens in your browser instead. No Play Store, no GitHub login. Every release carries its own changelog on the [releases page](https://github.com/carsaimz/carsailms-app/releases). **Native navigation behaviour** (v2.139.0): the hardware back button navigates back through the app's screens and **exits the app at the home screen**; closing the app completely always reopens it **fresh at the home screen** (no resume-from-last-screen on cold start), while reopening it from the recents view keeps exactly where you were; deep links (`carsailms://`) keep landing on their target.

> On Android, allow installing apps from the Carsai LMS app (unknown sources) the first time — the APK is signed by Carsai Mozambique.

## ✨ What's inside

- **Public site** — home with animated hero, course catalogue, course detail, learning paths, instructor profiles, blog, forum, testimonials, partners, donate, FAQ, docs center, public certificate verification (`/verify/<serial>`), installable PWA, interstitial ads (closable), fully responsive in every language direction (including RTL Arabic). SEO included: `robots.txt` (with the `Sitemap:` directive) plus a dynamic `sitemap.xml` built from the database — home, catalogue, paths, blog, forum index and every visible forum topic, course pages `/c/[slug]`, posts `/b/[slug]`, trainer profiles `/t/[id]`, public member profiles `/u/[username]` and the app download page — each with `hreflang` alternates for the 8 languages and per-page OG metadata. The sitemap ships with a stylesheet, so opening it in a browser shows an organised table instead of raw XML text. The blog ships an **RSS feed** at `/feed.xml` (RSS 2.0, latest 50 posts) discovered automatically through the page head. Every response also carries the **security headers** (`nosniff`, `SAMEORIGIN`, strict referrer, restrictive permissions policy).
- **Student area** — dashboard, classroom (YouTube/direct video, rich text, PDF lessons, live lessons), sequential progression, auto-graded quizzes, periodic + final tests, assignments with deadline windows, offline lesson reader, checkout flow, payments with receipt, certificates download, gamification (points, badges, shop, streaks), learning paths, referrals, friends & groups, messages, calendar, support, notifications. HTML lesson content can never break the layout: text/HTML lessons render inside a **sandboxed iframe** (own viewport + responsive CSS — tables scroll in wrappers, images/embeds capped at 100% — so malformed markup, pasted `<style>` blocks, unclosed divs and fixed widths stay physically trapped inside the frame), blog posts keep the scroll-safe table wrappers, fixed widths and `nowrap` cells give in on mobile, and posts with tables are no longer split mid-table by in-feed ads.
- **Instructor area** — course creator + editor (editing a published course keeps it live: it never drops back to pending, and admins plus enrolled students receive an in-app notification that the course was updated), lesson manager, quiz builder with test kinds (lesson exercise / periodic test / final test) and course picker, AI test generation that reads the course description and every lesson's title/description to ground each question in the real content, shared question bank, assignments with grading, student list with enrollment management, **gradebook** (students × quizzes matrix: best score per test colour-coded against the minimum, study time, certificate status, CSV export), earnings and withdrawals, reviews, printable reports, bulk enrollment, instructor verification. Courses can release lessons gradually with **drip content** («Scheduled release (days)»: lesson #2 opens N days after enrolment, #3 after 2×N — enforced server-side and shown with the unlock date in the classroom).
- **Badges change CONTENT by role · brand logo in the previews · stacked buttons (v2.149)** — the badge's info rows are now decided by one shared function used by the HTML cards AND the PDF: **students** print No. / **Cohort (only when they have one)** / Issued / Contact / Validity, while **instructors, owners and the project team** print No. / **Member since** / Contact / Validity — the cohort line never prints for them (new «Member since» label ×8 languages). The **brand logo finally reaches the previews and platform badges**: a new `useBrandLogo` hook resolves custom upload → transparent `/logo.png` (cached once), feeding the full-size preview, the admin badge dialog/downloads and the digital member card — PDFs embed the transparent logo with SMask even with no upload. And per the standing rule, the badge surfaces' action buttons are **stacked vertically** (dialog actions, wallet card, preview role switcher, Users header) instead of side by side.
- **Templates on the management pages · badges differ by role (v2.148)** — the certificate-frame and badge-template pickers **left Settings** (they used to sit between payment methods and fees) and live only where the work happens: **certificate designs on the Certificates management page**, **badge templates on the Users management page** (visible strip with real thumbnails, «View full size» preview per design, on-the-spot persistence). Every badge now carries a **role pill** whose colour identifies the member's function in both the HTML card and the downloaded PDF — **student = blue, instructor = teal, institution owner = amber, project team (admin) = violet** — and admins' badges/member cards say **«Project team»** instead of a generic label. The badge preview dialog gained **role switcher buttons** to see the colour difference before choosing. The cohort («Turma») row only prints **when the member actually has one**, and card labels are translated in all 8 languages (they were hardcoded Portuguese).
- **Grouped sidebars & complete audit trail** — all five area sidebars (student, instructor, admin, institution, partner) organise their items under category headers (Main, Learning/Teaching, Students, Community, Rewards, Finance, Account & system…) instead of one long list — the admin's ~48 pages sit in 9 tidy sections. Every important mutation through the data API lands in `activity_logs` automatically (40-table whitelist: courses, lessons, quizzes, enrolments, payments, certificates, profiles, settings, KYC, tickets… with row identity + status transitions/changed fields in the detail; high-frequency noise excluded by design), account creation is logged at signup, and the admin Logs page gains free-text search, action-family chips and CSV export.
- **Complete automatic e-mails** — 19 more notification events send branded e-mail in each recipient's language (question answered, identity verification result, institution membership result, material approved/declined + purchase flow, partner ad result, partnership activated, learning-path enrolment, badge unlocked, ticket resolved, account role/status changes, course completed) via the compact ×8-language `mail-basic` module; admin-created accounts receive the welcome e-mail, user replies on tickets reach the support inbox, and the **public contact form finally delivers its message** (anonymous ticket + the body as first reply — previously the text was silently discarded).
- **Badges & certificates — download + template choice on the members pages** — the badge dialog gains an in-dialog **template picker** (real thumbnails) and **«Download PDF»**: a real A4 sheet with a 3×3 grid of 54×85 mm cards mirroring the SIX HTML templates (waves via bezier sampling, pre-blended colours, circular photo clipping, initials fallback), built by the dependency-free `idcard-pdf` generator. The **admin members page (Users)** opens the same dialog with the platform brand and PERSISTS the template choice platform-wide; the **admin Certificates page** gains a seven-design template strip (saves `certificate_design` on the spot) and a **PDF** button on every issued certificate (same public attachment route as the student's download).
- **Document fidelity + badges within reach (v2.147)** — the certificate PDF now matches the picker exactly: **thumbnails are SVGs with the exact PDF frame coordinates**, the «Maputo» inner coral line closes on all four margins (it used to stop mid-air), the **QR shrank to 52 pt** and sits at the bottom-left next to the issue date (it used to overlap the closing formula on every design), and the **logo is the transparent PNG** — the dark «Golden night» design finally shows the white logo and «Blue waves» the colour one, no white boxes on any paper. Uploaded logos get **chroma-keyed to transparency** (soft feather) in the HTML cards and the badge PDF (`logo-alpha` module). **Four download entry points, one implementation**: a per-row ID-card button on the admin **Users** table (every user is a member), a per-row download on the institution **members page** for active members, a **«Download»** button on the member's own digital card dialog, and the badge dialog grid + picker — an admin's badge no longer says «Student».
- **Member card & academic transcript** — every member has a digital ID card on their dashboard («My member card»): the admin-picked badge template with photo/initials, name, role, badge number, member-since and validity, a **QR to the public profile** (`/u/<username>`), share (Web Share/clipboard) and a single-card print pass (54×85 mm). The Certificates page gains **«Transcript (PDF)»**: a session-protected document (language picker like certificates) listing every enrolment — status, final grade, certificate serial, issue date — with a summary block and the profile QR; native apps save it straight to Downloads. The catalogue grew to **7 certificate designs** (new: «Classic» formal double navy/gold frame with corner diamonds; «Capulana» with Mozambican triangle-pattern bands) and **6 badge templates** (new: «Wine» classic institutional header with gold hairline; «Quartz» minimal left-bar layout). Every certificate design and badge template has a **«View full size»** action on its management page (Certificates / Users): a real in-browser PDF with sample data for certificate frames, and the real badge components with role switcher for card templates — WYSIWYG before choosing.
- **Admin area** — global analytics, users with roles/suspension/2FA, enrollment revocation that wipes all student progress and notifies the student, course & payment approval, fiscal invoices (PDF), categories, coupons, merit scholarships, learning paths, shop, ads, reports, database manager with SQL editor + full backup + schema repair, gamification config, AI chatbot config, knowledge base, blog & comments moderation, broadcast notifications, tickets, email, logs, full site settings (maintenance mode included).
- **Monetization (Admin → Settings → Monetization)** — integrate external ad networks (Monetag, AdSense, AdMob and any other) without touching code: paste the network's snippet in the ad-network box (verification `<meta>`/`<link>` tags are served **server-side** in the raw HTML so crawler-based site verification passes; scripts execute in the browser), add extra **HTML tags** (also served server-side) and a dedicated **JS script** field, register named **integrations** (Unity Ads, AppLovin MAX, LevelPlay — name + code + enable switch), publish an `ads.txt` at the domain root, and configure AdMob app/banner/interstitial IDs for the Android app (read live from `/api/settings`, no redeploy). **Specific-point ads**: instead of the network's default pattern of injecting anywhere, each ad can be bound to an exact page point (home after hero / home footer, course catalogue top, course detail top, end of lesson in the classroom, forum top) as HTML, JS or a sandboxed iframe — unconfigured points stay clean with no empty space. Ads never reach premium (VIP) accounts or administrators — neither on the site nor in the app. Internal partner ads follow the same rule. The legacy **Analytics & integrations** box (`custom_head_html`) follows the exact same audience rule, and when third-party scripts already ran while browsing as a visitor, signing in (password, 2FA or OAuth) reloads the page so a premium (VIP) or admin session never inherits them.
- **Notifications** — important events (payments, certificates, enrollments, course published/updated, graded work, withdrawals, KYC, institution/partner status, direct messages and more) are delivered **in-app, by push and by email simultaneously**: the bell notification is written immediately, while Web Push (VAPID), FCM (Android) and branded email in the recipient's language go out in the background right after the response. High-frequency events (comments, reviews, quiz results, badges, new submissions) stay in-app + push to protect inboxes, and admins can still broadcast to everyone with per-channel toggles. **Inactivity emails**: a daily cron (03:20 UTC) sends re-engagement emails in each user's language to accounts inactive for 7/14/30/60/90 days (thresholds configurable); a lightweight heartbeat records `last_seen` per account, each threshold notifies once per inactivity window and signing in again resets the count — enabled by the admin in Settings → Email (requires active SMTP, administrators never receive them). **Per-user preferences**: in Settings → Notifications every account can switch the notification email and push channels off (the in-app bell always stays on; transactional email like password recovery is never affected) — the server honours these choices in every fan-out (multichannel notifications, digests, inactivity). **New-version announcement**: when a release is published, a daily cron notifies every active account once (in-app + push) pointing to the download page.
- **Account & security (Settings)** — every signed-in area gets self-service account tools: **change password** without leaving the account (the current password is verified server-side and the other sessions are signed out), **log out on all devices** (revokes every session's refresh tokens — phone, computer and app), **export my data** as a JSON file (profile, enrollments, progress, quiz attempts, certificates, payments, points, notifications and contributions — 2FA secrets never leave the account), and **2FA recovery codes**: ten single-use `XXXX-XXXX` codes generated server-side and stored only as SHA-256 hashes, shown once, usable at the login's second step when the authenticator app is unavailable (the login screen has a "no phone? use a recovery code" toggle), with a live "X of 10 left" counter and one-click regeneration. The **What's new** dialog in Settings → About shows the changelog of the latest platform versions to everyone — not only inside the app update flow.
- **Organisation & partner areas** — dashboards, members, courses, audits, communication, earnings, ads, blog and printable playbook.
- **Certificates** — handmade zero-dependency PDF generator (A4 landscape) in a modern minimalist design: rounded orange ring + inner gold hairline (Bézier corners), soft quarter-disc accents on the top corners, an orange-to-gold gradient bar under the platform name, the subtitle in a rounded pill, a rounded course box, gold chips for workload/final grade and a soft rounded outline around the QR, the B&W **logo watermark** centred on the paper, the **Mozambique map** silhouette standing on the left margin (gold star on Maputo) with the **Africa map** on the right margin (gold star on Mozambique), and the **official circular rubber stamps** (Carsai Mozambique + Carsai LMS, semi-transparent) crossing the direction signatures, 3 signature slots, QR code → public verification page. Server-side stamp embedding uses a pure-JS PNG decoder (no native dependencies). The course/path title is **snapshotted at issue time**, so deleting the course later never blanks the paper. In the Android app the PDF downloads through the system download manager (notification progress, saved to `Downloads/Carsai LMS/Certificates`); on the web it is generated on-device. Course + path certificates in 6 document languages. Certificates are issued automatically on course completion and become available after payment of the defined certificate fee (see Terms, item 9). Courses with tests additionally require completing ALL tests with an average above 8/10 (80%); courses without tests have no such requirement. The **final grade is weighted by test kind** (lesson exercise ×1, periodic ×2, final ×3) and snapshotted on the certificate at issue time — verification page, PDF and the student card show that stored grade. The course editor (instructor and admin) has a **live preview of the certificate motif** — the frame, ring, rosettes and the chosen background drawing render exactly as printed. The admin picks the **platform-wide frame design** on the Certificates management page (editorial terracotta/petrol «Maputo» — the default, modern «Aurora», «Emerald» green diagonals, «Golden night» on dark paper, «Blue waves» with a laurel medal, «Geometric diagonal», formal «Classic» diploma, Mozambican «Capulana» — 8 frames, mini-previews included) and every certificate, browser and server, switches immediately.
- **AI assistant** — floating chatbot with platform context and conversation memory; multi-provider (Z.ai/GLM built-in, OpenAI, Groq, OpenRouter, Gemini, custom).
- **Payments** — automatic (Stripe, PayPal, M-Pesa, e-Mola) with instant approval, or manual bank transfer with receipt upload and admin approval; premium subscription; merit scholarships; coupons; fiscal invoices.
- **Study tools** — free online utilities: password generator, text counter, unit converter and more (`/tools`).

## 🌍 Languages

The whole platform — site, apps and certificate documents — is translated into **8 languages**:
🇵🇹 Português · 🇬🇧 English · 🇪🇸 Español · 🇫🇷 Français · 🇩🇪 Deutsch · 🇸🇦 العربية (RTL) · 🇰🇪 Kiswahili · 🇨🇳 中文

The language picker lives in the header; the Android/desktop apps follow the same dictionaries.

## 💻 Run locally (self-hosting)

```bash
npm install          # install dependencies
npm run dev          # http://localhost:3000
```

The interactive installer (`npm run installer`) configures Supabase, the first admin account, Firebase push and Vercel — and can apply the database schema without touching the SQL Editor. Zero configuration? The app boots in **demo mode** with test data.

Full self-hosting guide: **[INSTALLATION.md](INSTALLATION.md)** ([PT](INSTALACAO.md)).

## 📚 Documentation

| Document | What's in it |
|----------|--------------|
| [INSTALLATION.md](INSTALLATION.md) · [PT](INSTALACAO.md) | self-hosting from zero (Supabase, admin, Firebase, Vercel) |
| [docs/FIREBASE-GUIDE.md](docs/FIREBASE-GUIDE.md) · [PT](docs/FIREBASE-GUIA.md) | push notifications (FCM) setup |
| [docs/DISCORD-BOT-GUIDE.md](docs/DISCORD-BOT-GUIDE.md) · [PT](docs/DISCORD-BOT-GUIA.md) | Discord integration |
| [docs/BACKUP-RESTORE.md](docs/BACKUP-RESTORE.md) · [PT](docs/BACKUP-RESTAURO.md) | database backup & restore |
| [CHANGELOG.md](CHANGELOG.md) · [PT](CHANGELOG.pt.md) | every version, in detail |
| [ROADMAP.md](ROADMAP.md) · [PT](ROADMAP.pt.md) | what's done and what's next |
| [Releases](https://github.com/carsaimz/carsailms-app/releases) | app binaries + per-version changelog |

## 🛟 Links

- 🌐 Platform: **https://carsailms.vercel.app**
- 📥 Downloads: **https://carsailms.vercel.app/download-app**
- 📦 Releases: **https://github.com/carsaimz/carsailms-app/releases**

---

© Carsai Mozambique — independent personal project. Built with Next.js, TypeScript, Supabase and Capacitor.
