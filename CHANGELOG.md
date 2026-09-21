## [v2.27.0] — 2026-09-21

### Features
- feat: **complete native app (Android & Windows)** — the app is no longer a light shell that loads the site URL. It now **bundles the whole platform UI** (static export of the same React app: every page, screen and asset) and talks to the production API over HTTPS. Instant start, local navigation (`#/route`), Android back button handled natively, splash auto-hide, session refresh on resume; the Windows app loads the same bundled UI. OAuth (Google/GitHub) works inside the app through an InAppBrowser bridge
- feat: **16 new cosmetics** — second wave of shop items with generated GIFs (Matrix rain, aurora, lightning, galaxy, diamond sparkle, sunset, toxic pulse, phoenix flames) plus pastel/retro CSS pieces; new shapes (rounded tags, hexagon frames) and text colours — 8 tags + 8 frames, prices 300-700 points
- feat: `app:export` script + `npm run cordova:build`/`cordova:release` now build the full UI bundle before packaging the APK

### Fixes
- fix: **Vercel deploy fixed** — removed the unused `next-auth` dependency whose optional peer (`nodemailer@^7`) conflicted with `nodemailer@10` and broke `npm install` (ERESOLVE)

### Technical
- chore: app-bundle architecture — `NEXT_PUBLIC_APP_BUNDLE=1` switches `next.config.ts` to `output: export`; server-only code (`/api`, SSR pages `/b` `/c` `/t`, sitemap/robots, CORS proxy) is excluded from the bundle at build time by `scripts/build-app-export.mjs`; the catch-all route prerenders only `/` (hash navigation)
- chore: Bearer session for the app — all API routes accept `Authorization: Bearer <signed session>` (via `sessionFromRequest()`) in addition to the httpOnly cookie; login/register/OAuth/MFA responses return the signed session string only to app requests (`X-Carsai-App: 1`), including the MFA pre-session token for the second step
- chore: CORS — new `src/proxy.ts` (Next 16 proxy) answers preflights and allows the app origins (`https://localhost`, `capacitor://localhost`, …) on `/api/*`
- chore: global fetch interceptor (`src/lib/app-fetch.ts`) rewrites relative `/api/*` calls to the production API and injects the auth headers — covers `api.*` and direct fetches alike; router runs in hash mode inside the bundle (`src/store/app.ts`)
- chore: Electron `main.js` loads the bundled `app/index.html` (fallback: remote mode); `windows-build.yml` builds the bundle before packaging; `android-build.yml` builds the export before `cordova prepare`; config.xml gains splash/media preferences
- chore: schema v2.27 — 16 cosmetic seeds (idempotent, `where not exists` by name); version 2.27.0 (package.json, config.xml `22700`, desktop, footer, wizard badge)

## [v2.26.0] — 2026-09-21

### Features
- feat: **Premium rework — benefits instead of full access** — a premium subscription no longer unlocks every paid course. Each approved subscription now creates a grant (`prem_grants`) with a **course quota (default 4, configurable 3-5 in Settings → Payments)**, an **automatically generated coupon** (`PREM-XXXX-XXXX`, 100% off, N uses — default 4) valid for the subscription period, plus the **VIP status** (cosmetics/badge). Shop-bought VIP keeps full access (`profiles.vip_source` = `shop` vs `premium`); legacy VIP (no source) is treated as shop
- feat: **clear logs** — admin can now wipe the activity log (Admin → Logs, with an optional "before date" filter) and the chatbot conversations (Admin → CarsaiBot), via a dedicated server action that does **not** depend on the `exec_sql` RPC
- feat: **schema repair without SQL Editor** — the Database manager gains a "Repair schema" card that re-applies `supabase/schema.sql` server-side (`SUPABASE_DB_URL` env, or a pasted connection string, or the Management API), fixing the *"A função exec_sql ainda não existe"* error with one click; the SQL editor also gained a **direct PostgreSQL fallback** when the RPC is missing
- feat: **advanced cosmetics** — tags and avatar frames now support **shapes** (pill/rounded/square/hexagon/shield/ring), **CSS animations** (shine, pulse, rainbow, bounce, float, glow — respecting `prefers-reduced-motion`) and **animated GIFs** (`media_url`, uploaded in the admin form or embedded as base64); 12 new cosmetics seeded with generated GIFs (rainbow, gold shimmer, neon pulse, fire, starry night, ocean waves)
- feat: **public ranking page** (`/ranking`) — top 50 students by points with podium, equipped tags/frames/GIFs, VIP crown and streak flames
- feat: **certificate verification page** (`/verify`) — public check by serial number; certificate QR codes now point to it
- feat: **favourites (wishlist)** — heart button on the course page and a "Favourites" section on the student dashboard

### Fixes
- fix: SQL editor error message updated (v2.20 → v2.26) and now offers a direct link to the repair card

### Technical
- chore: schema v2.26 (idempotent) — `prem_grants`, `course_wishlist`, `profiles.vip_source`, `shop_items.shape/animation/media_url/text_color` + cosmetic seeds; 452 statements validated with pglast
- chore: `/api/admin-db` — new `clear_logs` and `apply_schema` actions (MFA-protected, activity-logged); `next.config.ts` ships `supabase/schema.sql` inside the serverless bundle (`outputFileTracingIncludes`)
- chore: `grantPremium` (server) creates quota + coupon + VIP with notification; enrollment guard consumes the quota server-side
- chore: i18n — 62 new keys × 8 languages (1505 × 8, 0 missing); version 2.26.0 (package.json, config.xml, desktop, footer)
