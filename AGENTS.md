<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Carsai Academy — agent notes

Single Next.js 16 App Router app (`carsai-lms`, v3.0.0) with a React SPA inside it. Product language is **Portuguese (Mozambique)**; code comments and docs are Portuguese-first with English mirrors (`*.md` / `*.pt.md`).

## Architecture

- `src/app/[[...slug]]/page.tsx` is a catch-all that renders `AppRoot`; client-side routing lives in `src/store/app.ts` (Zustand + History API, legacy `/#/route` URLs redirect). Views are in `src/components/views/`, shared UI in `src/components/lms/` and `src/components/ui/`.
- Browser data access goes through `src/lib/client.ts` → API route handlers under `src/app/api/**`; most CRUD is centralized in `src/app/api/data/route.ts` (role policies, points, invoices, notifications) with feature-specific endpoints alongside it.
- Server data is Supabase-only (`src/lib/server-db.ts`). `db()` throws `DbNotConfiguredError` when Supabase is absent; routes return controlled empty states (no simulated production data). The README's "demo mode" is not an in-memory local database.
- Supabase env resolution is centralized in `src/lib/env-supabase.ts`: official Supabase↔Vercel names (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `POSTGRES_*`) take precedence over manual/legacy `NEXT_PUBLIC_SUPABASE_*` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_DB_URL`.
- Auth: signed `carsai_session` cookie (`src/lib/session.ts`, `AUTH_SECRET`); native builds send the same signed session as `Authorization: Bearer`. `src/proxy.ts` adds CORS for native app origins (`https://localhost`, `capacitor://localhost`, etc.).

## Build and native app modes

- Web build: `npm run build` (prebuild runs `scripts/gen-app-config.mjs` → `public/app-config.json`) produces standalone output; `npm run start` serves `.next/standalone/server.js` with Bun. `public/app-config.json` contains only public config (Supabase anon, Firebase IDs) and is regenerated at build; do not hand-edit.
- Native/Capacitor/Electron mode uses `NEXT_PUBLIC_APP_BUNDLE=1` static export (`npm run app:export`); the UI is bundled locally and calls production HTTPS API (`NEXT_PUBLIC_API_BASE`, default `https://carsailms.vercel.app`) with Bearer auth (`src/lib/app-shell.ts`).
- `next.config.ts` sets `typescript.ignoreBuildErrors: true`; **always run `npx tsc --noEmit` yourself**. CSP intentionally omits `script-src` due to admin-injected ad/integration scripts.
- CI (`.github/workflows/ci.yml`) uses Bun: `bun run lint`, `bunx tsc --noEmit`, `bun run build` with placeholder Supabase vars. ESLint is configured with many rules off and ignores `scripts/`, `desktop/`, `www/`.

## Editing conventions

- Every user-facing string must exist in all 8 dictionaries (`pt`, `en`, `es`, `fr`, `de`, `ar` RTL, `sw`, `zh`) under `src/lib/i18n/dict-*.ts`; PT is eager, others lazy. Note: `CONTRIBUTING.md` mentions `node scripts/i18n-audit.mjs` and PDF test suites that are not in the tree; `scripts/i18n-audit.py` still scans a stale `src/ui` path. Verify keys across the dict files directly or update the helper.
- Conventional Commits, typically scoped by version (`feat(v3.1.0): …`). Changelog is Keep a Changelog and must be updated in both `CHANGELOG.md` and `CHANGELOG.pt.md`.
- UI rule: buttons stack vertically (full-width, never side by side). Never add fake/simulated production data.
- Version bump: `node scripts/bump-version.mjs X.Y.Z` (updates package, Capacitor, desktop, footer, app config). Release/changelog helpers live in `scripts/` and `.github/workflows/release.yml`.
- Product docs to read before changing setup/deploy behavior: `README.md`, `CONTRIBUTING.md`, `INSTALLATION.md` (`INSTALACAO.md`), `docs/` (Firebase, Discord, backup guides), `supabase/schema.sql`.
