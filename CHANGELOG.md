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
