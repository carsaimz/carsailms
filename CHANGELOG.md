# Changelog — Carsai Academy

All notable changes to this project are documented here. The Portuguese mirror lives in [`CHANGELOG.pt.md`](CHANGELOG.pt.md).

## Format (since v2.156.0)

- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org): `type(scope): summary` — the **scope is the COMPONENT touched**, never the version (`feat(certificados): …`, `fix(ui): …`, `refactor(api): …`); the version goes in the commit body. Types in use: **feat**, **fix**, **refactor**, **perf**, **docs**, **test**, **build**, **ci**, **chore**. Breaking changes append `!` before the colon.
- **Changelog entries** use the [Keep a Changelog](https://keepachangelog.com) categories — **Added / Changed / Removed / Fixed / Security**, plus the project-specific **Quality** (tests, QA, tooling) — and every entry opens with its **component in bold** (`**certificados:** …`), so a reader can scan one component across all versions. The canonical components: badges, certificates, payments, quizzes, courses, ads & partners, android, desktop, i18n, admin, accounts, live, gamification, notifications, messaging, community, team, search, email, security, performance, updates, calendar, blog, docs & support, AI, accessibility, api/backend, navigation, ui, general.
- Entries before v2.156.0 were retro-tagged with their component and normalized into these categories from the original narrative format (one bullet per work item, heterogeneous subtitles, `feat:`/`fix:`/`chore:` prefixes).

## [Unreleased]

### Added

- **ui:** the v3.2.0 3D language now reaches the internal pages and dashboards — reusable `Page3DBackdrop`/`Page3DHero` primitives (palco 3D com grelha blueprint, cubo/anel/laje/pílula flutuantes e tilt existente) applied to public pages (courses, course detail, blog, post, about, contact, instructor, legal, auth, reset, premium, ranking, verify, FAQ, testimonials, partners, donate, paths, shop) and the student, instructor, admin, organisation, partner and shop dashboards; `AreaShell` gains an ambient backdrop. 100% CSS/GPU, no WebGL, and the existing mobile / `html.lite` / `prefers-reduced-motion` fallbacks freeze the shapes.
- **admin:** the install wizard speaks the official variables now. `/api/installer` falls back to the environment on `test_supabase` / `create_admin` / `seed_settings` when the wizard fields arrive empty — resolution official → manual via `env-supabase.ts` (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, POSTGRES_URL… before the classic NEXT_PUBLIC_*/SERVICE_ROLE names). New `supabaseEnvSources()` labels each detected credential «oficial» or «manual» (labels only, never values) and the wizard chips display it; `save_env` now MERGES into `.env.local` instead of overwriting it, so a partial save can no longer wipe the integration's POSTGRES_*/SUPABASE_* variables. The CLI installer (`scripts/installer.mjs`) follows the same contract: official-first prefills, the Postgres URI detected from POSTGRES_*/SUPABASE_DB_URL (ENTER to use), credentials saved under both official and manual names, and the admin step can run straight from the environment's official credentials.

### Changed

- **ui:** the redesign keeps merging into the original chrome — new `.carsai-card-lift` accent (hover lift with a primary-tinted shadow and border glow, `color-mix` over `--primary`/`--border`, frozen under `prefers-reduced-motion`) applied to CourseCard (every course grid in the platform), home post cards and the three download-app cards; the capulana dot texture now also backs the «Cursos em destaque» section (as «Porquê» already did); and the CTA panel's two generic white circles became the redesign's organic swooshes reading `--primary → --chart-1/--chart-2`. Zero new colors, zero font changes — every paint reads the theme variables.

### Fixed

- **i18n/ui:** the home page no longer repeats «Featured courses» — the ecosystem section now reads its own `h.ecosystem` heading across all 8 dictionaries (the featured-courses grid keeps `h.featured`), and `Page3DHero` action slots stack buttons vertically at full width.
- **admin:** the wizard's version badge is no longer a fossil — the web wizard showed a hardcoded «Carsai Academy v2.27.0» (frozen since v2.27) and the CLI banner printed «v2.0»; both now read the live version (`APP_VERSION` from `src/lib/version.ts` / package.json) and follow the frozen v3.0.0.

### Removed

- **general: the repo sheds its development scaffolding — 472 dead files, ~48 MB off the working tree.** `scripts/` keeps only the nine scripts the platform actually wires to: `gen-app-config.mjs` (prebuild), `build-app-export.mjs` + `cap-android-patch.mjs` (Android export), `bump-version.mjs` + `gen-changelog.mjs` (release workflow), `carsai-bot.mjs` (code analysis), `smoke.mjs` (smoke tests), `installer.mjs` (self-host CLI) and `carsai-discord-bot.mjs` (legacy community bot). Everything else went: ~380 one-off migration/i18n/doc scripts from past versions, the 5.4 MB `scripts/preview/` screenshot gallery, the `scripts/hub-release/` template and stray test artifacts (`.test-*.pdf`, `.qa-*.png`, JSON dumps, old i18n key batches). Also removed: the 32 MB `marketing/` folder (PDFs, videos, banners — zero references from app code or CI), the orphaned `tests/` sandbox runtime scripts, the unreferenced `assets/cosmetics/` GIFs, and two stale tracked files under `download/` (already gitignored; the migration SQL lives in `supabase/migracoes/`). Version untouched — still frozen at v3.0.0.

## [v3.0.0] — 2026-12-12

*The owner's verdict softened and a new contract was signed: «It's not as if the redesign was bad — it just needed some elements that had been omitted and authenticity. So you can reuse the redesign within the old, or the old within the new.» And, in the same breath: «Mude versão para v3.0.0 e, a partir de agora, nunca mude versão até eu dizer» — the version jumps the major line and then FREEZES. v3.0.0 is therefore the hybrid milestone: the redesign's capulana signature returns INSIDE the proven v2.178.0 chrome, with every paint reading the platform's own theme variables — the three failure modes of v2.185.x are banned by construction.*

### Added

- **ui: the capulana accent layer — redesign inside the original, palette-bound by construction.** New `src/styles/unique-design-3.css` (imported right after the Tailwind v4 imports) reintroduces the redesign's signature moves with three self-imposed rules that make the white-on-white impossible to repeat: (1) ZERO new colors — every gradient/texture reads `--primary`, `--chart-1`, `--chart-2` and the other theme variables, so the original oklch palette, the `data-theme` switcher and dark mode keep full control (the terra #c45830 / papel #fff7ed hex values that layered near-white over the base palette are banned); (2) ZERO font-family overrides — typography stays owned by the font picker (v2.79.0), the layer carries only shape; (3) ZERO global element selectors and ZERO redefinitions of classes the old components carry dormant — nothing is silently activated. The three accents, applied additively on the home page: `.carsai-swoosh` / `.carsai-swoosh-2` — the organic blobs, repainted in `--primary → --chart-1` and `--chart-2 → --primary`, tucked behind the dark hero's `relative` content (overflow-hidden clips the bleed); `.carsai-pattern-bg` — the capulana dot texture at 3% of the primary, on the «Porquê» section; `.carsai-reveal-text` — the shimmering gradient text (the hero caret's authentic #fb923c → #fb7185 idea, now theme-aware), on the download-app title, with a `prefers-reduced-motion` freeze. The old chrome is untouched: Header, Footer with its single static wave, AreaShell sidebar, asymmetric dark hero, and every panel/eyebrow/rule/display definition stay byte-identical.

### Changed

- **general: the version jumps to v3.0.0 — and freezes.** `scripts/bump-version.mjs` now carries a mechanical guard (`VERSION_FROZEN = '3.0.0'`): any bump attempt without the explicit `--unfreeze` flag refuses with the owner's words («nunca mude versão até eu dizer»). The freeze is the owner's contract, enforced by tooling rather than memory. package.json, capacitor.config.ts, desktop/package.json, version.ts, the health endpoint and both footer mentions now read 3.0.0.

## [v2.187.0] — 2026-12-12

*The verdict on the reintegrated redesign: the colors are almost all white or indistinguishable from the backgrounds; keep the ORIGINALS, change only structure — and keep the OLD header, sidebar, hero and the wavy footer, applied to the remaining areas too. Investigation traced both complaints to one mechanism: the redesign never replaced the base palette — it layered near-white tokens over it (#fdfbf7 page, #fff7ed cards) AND the reintroduced `unique-design.css` silently ACTIVATED dormant `carsai-*` classes that v2.178.0 components have carried unused since the beginning (9× `.carsai-display`, 4× `.carsai-heading`, 4× `.carsai-card`, `.carsai-btn-outline`, `.carsai-swoosh`…). Under v2.178.0 those classes matched no CSS rule (harmless no-ops); with the stylesheet back, student/instructor/admin/tools/lab cards suddenly painted pale #fff7ed over the #fdfbf7 page — the white-on-white in the remaining areas, exactly as reported.*

### Changed

- **ui: production returns to the v2.178.0 chrome — for real this time.** `app-root.tsx` and `globals.css` are restored byte-for-byte from `7ad0b9f` (v2.178.0): home renders `HomePage` again with its asymmetric dark hero (`bg-stone-950`), the public shell serves the proven `Header`/`Footer` on EVERY public page (no more per-route chrome switching), and the Carsai palette variables + `@theme` registrations leave the stylesheet. The compiled bundle confirms the restoration: zero references to `carsai-terra`/`carsai-papel`, the oklch palette minified intact (`--primary` → #e40014 red, paper background), 1097 unique selectors ≈ the v2.178.0 baseline, and the `.carsai-quill` editor styles preserved. The dormant classes go back to their v2.178.0 no-op state, so the remaining areas (student, instructor, admin, tools, lab…) recover their original colors without touching a single component.

### Removed

- **ui: the redesign chrome files leave the tree** — `public-landing.tsx`, `unique-header.tsx`, `unique-footer.tsx` and `unique-design.css` (unused after the revert; preserved in history on `redesign-wip` and the v2.185.x commits for the next, palette-faithful attempt).

## [v2.186.0] — 2026-12-12

*The SQL editor's two production blockers are gone. «DB_ERROR: self-signed certificate in certificate chain» — the `pg` driver merges connection-string params OVER the explicit options (`Object.assign` in connection-parameters.js), so any `?sslmode=require` erased our `rejectUnauthorized: false` and Node's TLS then rejected Supabase's CA-signed chain. And «exec_sql: apenas o serviço pode executar SQL» — the function's internal guard only accepted the JWT claim GUC, so pg-direct/Management-API contexts and stricter old variants got stuck; worse, that guard error short-circuited the whole SQL path even though the Postgres connection (official `POSTGRES_*`) was perfectly usable.*

### Fixed

- **api/backend: no connection string can re-enable certificate verification.** New `forceNoVerifyUrl` rewrites `sslmode=…` (except `disable` on localhost) to `sslmode=no-verify` before any `pg.Client` — the value pg-connection-string translates into `rejectUnauthorized: false` — and a single `pgConfig()` helper now feeds ALL five creation sites (SQL editor pg path, probes, exec_sql provisioning, apply_schema, installer test_db/apply, course-type heal). Idempotent; explicit ssl stays as belt-and-suspenders for strings without an sslmode.
- **api/backend: a guard rejection no longer kills the SQL request.** `pickSqlPath` falls through rpc → pg → Management API instead of returning the guard text; on guard/permission errors it tries EVERY distinct secret key (official `SUPABASE_SECRET_KEY` first, manual `SUPABASE_SERVICE_ROLE_KEY` after — the two can coexist since the Supabase↔Vercel integration), and when the deployed function lacks the tolerant guard it re-provisions (`create or replace`) through pg or the Management API and retries. `sql_status` reports the same resolution with real diagnostics instead of a bare «apenas o serviço…».

### Security

- **api/backend: the exec_sql guard keeps blocking anon/authenticated.** The relaxed guard accepts the service role from the PostgREST claim GUC (`request.jwt.claim.role`) OR `session_user in (service_role, postgres)` — the pg-direct/pooler/Management-API paths run as postgres — while the `REVOKE … FROM public/anon/authenticated` + `GRANT … TO service_role` hard gate and the admin-session API check stay exactly as they were. The tolerant DDL is synced across all three copies (route bootstrap, admin SQL snippet, `supabase/schema.sql`).

## [v2.185.1] — 2026-12-12

*THE root cause of the original redesign's «white on white» — found and fixed. Three broken braces in `unique-design.css` silently nested ~300 lines of the design system inside `.dark` (so in light mode the terracotta CTA card, the footer band, the dividers, the utilities… simply did not exist), and the Carsai palette was never registered as a Tailwind v4 theme, so every utility with an opacity modifier (`bg-carsai-terra/90`, `text-carsai-fg/60`, `border-carsai-terra/15`…) was never generated at all. Both repaired; every section visually verified in a real browser this time.*

### Fixed

- **ui: three broken braces un-nest the whole design system.** The `.dark` palette block and the `.carsai-btn-primary:hover` rule never closed in `unique-design.css`, and a hover declarations block was orphaned after the scrollbar rules with a stray `}` rebalancing the file at the end. In compiled CSS that turned `.bg-carsai-terra` into `.dark .carsai-btn-primary:hover .bg-carsai-terra` — the terracotta CTA card, the footer band and every utility defined after line 44 only existed in dark mode, which is precisely the «white on white» chaos reported when the redesign first shipped. The braces are repaired (balance verified programmatically) and the hover rule got its `transform`/`box-shadow`/`filter` back.
- **ui: the Carsai palette joins the Tailwind v4 theme.** The 13 `--color-carsai-*` entries in `@theme inline` make Tailwind generate the FULL utility set for the palette — every opacity modifier (`bg-carsai-terra/90`, `bg-carsai-terra/10`, `text-carsai-fg/60`, `border-carsai-terra/15`, `shadow-carsai-terra/20`, `from-carsai-terra/20`, `to-carsai-savana/10`, `selection:bg-carsai-terra/30`…) and the colors that had no hand-written class (`carsai-fg`, `carsai-ocre`, `carsai-couro`, `carsai-tinta`, `carsai-terra-dark`, `carsai-savana-light`, `carsai-azul-light`). White headings now sit on real terracotta, not on hope.

## [v2.185.0] — 2026-12-12

*The redesign returns to production — in stages, each one verified. Stage 1 brings back the Carsai CSS foundation (capulana palette classes + design tokens) and the design i18n keys, purely additive. Stage 2 lands the unique home with exactly ONE header and ONE footer, the language selector back in the chrome and a footer whose every link works. The remaining redesign pieces (migration of the other public pages, the unique area shells) return in later stages — one deploy at a time.*

### Added

- **ui: the Carsai design foundation is back.** `unique-design.css` (396 lines — `carsai-btn-*`, `carsai-card`, `carsai-badge-*`, `carsai-course-*`, the capulana pattern classes and the `--carsai-*` tokens for light and dark) returns from the redesign branch together with the `:root` variables its 45 `var(--carsai-*)` references need. Nothing existing is replaced: the only class overlap with the current stylesheet is `.carsai-display` — the later definition keeps winning, so every proven page renders unchanged.
- **i18n: the design dictionary keys return.** `nav.*`, `footer.*` and `landing.*` return to dict-pt/dict-en (74-line block), plus the two keys the sketch was missing (`landing.apiError`, `landing.noCourses`); the other six languages keep falling back to Portuguese exactly as before.

### Changed

- **navigation: the home wears the unique chrome — and only one of each.** The public shell renders `UniqueHeader`/`UniqueFooter` on `home` and keeps the proven `Header`/`Footer` on every other public page until they migrate. The landing itself is a pure content component now: the original sketch embedded a header+footer pair inside it, wrapped it in `UniquePublicLayout` (another pair) and let the public shell add the old pair — 3 headers and 3 footers stacked. Exactly one of each renders now.
- **navigation: the language selector survived the redesign.** `UniqueHeader` gains the 8-language switcher (dropdown on desktop, flag row in the mobile menu) that the proven header always had — losing it would have been a regression, not a design choice. The default route also serves the landing, as the sketch intended.

### Fixed

- **navigation: every link in the unique footer works.** The 15 footer links were `href="#"` placeholders; they now navigate to the real routes (courses, blog, testimonials, partners, the student area, the instructor area, terms/privacy/cookies/DMCA), and the social icons point to the real brand URLs instead of `#`.
- **navigation: mobile «Entrar» actually enters.** The mobile menu's login button only closed the menu; it now navigates to the auth page (and only shows when there is no session, like on desktop).
- **ui: the unique footer shows the real version.** The hardcoded `v2.178.0` marker reads `APP_VERSION` (2.185.0) like every other manifest.
- **ui: the «Plataforma» footer column renders as a column.** In the redesign sketch it was nested inside the brand column (valid JSX, wrong layout); it is a sibling column again.

## [v2.184.0] — 2026-12-12

*The database manager now accepts EVERY channel — and the OFFICIAL Supabase↔Vercel integration variables always take priority, with manual/legacy names demoted to fallback. The previous deployment (v2.183.0) was built BEFORE `SUPABASE_ACCESS_TOKEN` existed in Vercel — new variables only enter on a NEW deployment; that is why the editor reported not seeing them. This release ships already carrying them*

### Changed

- **api/backend: resolution order inverted (official first, manual as fallback).** `env-supabase.ts` now resolves the URL (`SUPABASE_URL` → `NEXT_PUBLIC_SUPABASE_URL`), publishable key (`SUPABASE_PUBLISHABLE_KEY` → `SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`), secret key (`SUPABASE_SECRET_KEY` → `SUPABASE_SERVICE_ROLE_KEY`) and the DB connection string (`POSTGRES_URL` → `POSTGRES_PRISMA_URL` → `POSTGRES_URL_NON_POOLING` → derived from `POSTGRES_*` parts → legacy `SUPABASE_DB_URL` LAST), honouring the owner's rule: official variables first, manual ones only when something is missing.

### Added

- **administration: the DB manager now accepts every connection channel.** New «Manual connection (fallback)» panel in the SQL editor with three optional fields — connection string (`postgres://…` **or PDO-style DSN** `pgsql:host=…;port=…;dbname=…;user=…;password=…`), `SUPABASE_ACCESS_TOKEN` (Management API) and `SUPABASE_PROJECT_REF` — fed into the `sql`, `sql_status` and `apply_schema` actions as fallback when the deployment lacks the matching variable (official env keeps priority; values are never echoed nor stored).
- **api/backend: PDO-style DSN accepted application-wide.** `normalizePostgresUrl` converts `pgsql:`/`postgresql:` in `key=value;…` format into a `postgresql://` URL before reaching `pg` — a connection string pasted from PHP/PDO now works in «Repair schema» and the editor.
- **administration: the SQL diagnostics report `access_token`** (boolean: does the env have SUPABASE_ACCESS_TOKEN?) alongside the existing booleans, so what is missing is visible at a glance.

## [v2.183.0] — 2026-12-12

*The Supabase↔Vercel integration variables are now read by the project. The integration injects its OWN set of names (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF, POSTGRES_URL / POSTGRES_POOLER_HOST / POSTGRES_DATABASE…) which never matched 1:1 the classic names the code always read (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL) — from now on ALL names are accepted, the Postgres connection string can be derived from the POSTGRES_* pieces and /api/health reports, as booleans, which variables reached the deployment*

### Added

- **api/backend: new central module `src/lib/env-supabase.ts`.** Single source of truth that resolves each Supabase variable accepting the classic names FIRST (for manual setups) and THEN the integration's: URL (`NEXT_PUBLIC_SUPABASE_URL` → `SUPABASE_URL`), publishable key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` → `SUPABASE_ANON_KEY` → `SUPABASE_PUBLISHABLE_KEY`), secret key (`SUPABASE_SERVICE_ROLE_KEY` → `SUPABASE_SECRET_KEY`), JWT secret (`SUPABASE_JWT_SECRET`), project ref (`SUPABASE_PROJECT_REF` → extracted from the URL when absent), Management API token and the DB connection string.
- **api/backend: `/api/health` gains the `env` block.** Returns ONLY booleans (`url`, `publishableKey`, `secretKey`, `jwtSecret`, `projectRef`, `dbUrl`, `accessToken`, `integrationPostgres`) so production can show, without exposing values, which variable names reached this deployment and whether the integration's POSTGRES_* pieces are present.

### Changed

- **api/backend: all consumers now read through the central module.** The data layer (server-db: admin/anon clients), distributed rate limiting, authentication (MFA/GoTrue service key), the «live» format auto-repair (sql-heal), the SQL editor and schema repair (admin-db: rpc → pg → Management API paths), the installer wizard (which now also reports `integrationPostgres`) and the download page.
- **api/backend: the DB connection string accepts the integration's pieces.** `SUPABASE_DB_URL` stays first (legacy) and gains the integration's alternatives in order: `POSTGRES_URL` → `POSTGRES_PRISMA_URL` → `POSTGRES_URL_NON_POOLING` → a string derived from `POSTGRES_POOLER_HOST`/`POSTGRES_HOST` + `POSTGRES_DATABASE` + `POSTGRES_USER` (or `postgres.<ref>`) + `POSTGRES_PASSWORD`. Wizard and SQL editor error messages now mention the integration variables too.

## [v2.182.0] — 2026-12-12

*Rollback: production returns to the exact code that was live and working until this morning (v2.178.0, commit 7ad0b9f). The redesign batches that finally reached production today carried four independent clusters of breakage that one fix-per-deploy could not exhaust: the Tailwind v4 imports had been swapped for v3 directives (unstyled site), the landing rendered its own header+footer inside the router's layout (three headers and three footers stacked), the redesign rewrote the theme tokens (white on white, the Carsai tones gone) and the authenticated area crashed into the «Algo correu mal» screen. The redesign is preserved untouched on the `redesign-wip` branch and can be repaired piece by piece and re-introduced incrementally — nothing is lost, production just stops being the experiment*

### Fixed

- **general: production is the v2.178.0 build again.** The whole tree was restored byte-for-byte to commit `7ad0b9f` (v2.178.0 — the build Vercel shipped on 8 Dec and users used without site-wide breakage), verified locally with a clean production build, and only the version marker moved to 2.182.0 so the deployment can be confirmed through `/api/health`. The literal v2.77.0 tag (2 Oct) was NOT used as the rollback target: it predates ~100 versions of work — the 32-bit APK install fix, live classes, payments and certificates hardening — and would have deleted all of it; v2.178.0 IS «the version from before» in every visible way (header, footer, tones, authenticated area).
- **ui: the stacked headers and footers are gone with the redesign shell.** In the rolled-back code the public pages render one single header and one footer (the classic `Header`/`Footer`), against the three of each the redesign produced — `app-root.tsx` wrapped every route in `UniquePublicLayout` (header+footer) while the redesigned landing ALSO rendered `UniqueHeader`+`UniqueFooter` inside it, on top of the global header.
- **ui: the Carsai tones are back.** The cream/terracotta palette, backgrounds and component styling of the previous design system return with the restored `globals.css`, which no longer carries the redesign's conflicting oklch theme rewrites that produced white elements over white backgrounds.
- **ui: the authenticated area opens again.** The «Algo correu mal» runtime crash on the logged-in area lived in the redesign's area shell and its never-shipped dependencies (`carsai-area-shell.tsx` and friends) — all of them leave production with the rollback; the authenticated shell is once again the one that worked on 8 Dec.

## [v2.178.0] — 2026-12-08

*Lote EV: live classes finally work on EVERY installation — on instances without SUPABASE_DB_URL or Management API credentials (this production instance's exact case) the `courses.course_type` column never existed, every course was saved as «standard» in silence and the whole v2.169 separation read as broken: scheduling always said «you have no live-type courses» even with a course created, the lesson dialog hid the live option and the catalog never showed the badge; the auto-repair now builds the column through the universal exec_sql RPC path with the service key and runs PROACTIVELY before the writes that need it*

### Fixed

- **live: the course format reaches the database on every installation.** The standard/live separation (v2.169) stores the type in `courses.course_type`; when the column was missing, the write fell back to `tolerantWrite` (v2.75), which dropped the field IN SILENCE after the auto-repair failed — and that repair (v2.169) only knew two DDL paths: direct Postgres (SUPABASE_DB_URL) and the Management API (SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF). This production instance has NEITHER (verified on /api/installer: `dbUrlConfigured: false`, `accessTokenConfigured: false`), so every course — including the ones created as «ao vivo» — landed as standard, the scheduling page answered «Ainda não tens cursos do tipo «ao vivo»», the editor hid the live option in the lesson dialog and the catalog never showed the violet badge. The repair gains the THIRD, universal path FIRST: the `exec_sql` Postgres function (SECURITY DEFINER, granted to service_role — created by the wizard/SQL editor since v2.167) called with the service key every installation has, trying the 3 historic argument signatures and only then falling back to pg → Management API. The DDL becomes a single DO block (plpgsql `execute` refuses multi-statement strings) and failures get a 60 s cooldown, so a broken instance is probed at most once per minute.
- **live: the column is repaired PROACTIVELY — no manual SQL needed.** The heal now runs (memoised after success, cheap) before any course insert/update that carries a format, and when the staff course list, the instructor «Ao vivo» page or the public catalog are read — so the first save after deploying lands the chosen format on the first attempt; a course opened in the editor, switched to «Ao vivo» and saved now sticks (the server still guards the swap: live requires zero fixed lessons, standard requires zero live ones).
- **live: the empty-state guidance matches reality** — «Ainda não tens cursos do tipo «ao vivo»» now tells the user to OPEN an existing course in the editor, pick the «Live» format and save (or create a new one), instead of only «create one» — updated in all 8 languages.

## [v2.177.0] — 2026-12-08

*Lote EU: the Android APK installs again on 32-bit phones — since v2.174 the release shipped the real-terminal proot binaries only in arm64-v8a, so Android rejected the whole APK on armeabi-v7a devices (INSTALL_FAILED_NO_MATCHING_ABIS, «App not installed» even after uninstalling the previous version); the fix ships the XCoder binaries in BOTH ABIs and matches the Alpine rootfs to the device's CPU*

### Fixed

- **android: the APK installs again on 32-bit (armeabi-v7a) phones.** Since v2.174 the release APK carried the real-terminal proot binaries ONLY in `lib/arm64-v8a/` — and Android refuses an APK whose native libraries match none of the device's ABIs (`INSTALL_FAILED_NO_MATCHING_ABIS`, shown as «App not installed»), even after uninstalling the previous version; that is exactly the last three releases (v2.174–v2.176, APK grown +4 MB) versus every release up to v2.173, which shipped no native libraries at all and installed on anything. The fix brings XCoder's proven arm32 binaries (`libproot.so`, `libproot-xed.so`, `libtalloc.so`) into `jniLibs/armeabi-v7a/` — same source and architecture as the arm64 set (carsaimz/xcoder) — so every Android phone, arm64 or armv7, matches the APK again. `useLegacyPackaging` keeps extracting the matched set into the `nativeLibraryDir`; `libproot32.so` stays arm64-only (it is the 32-bit loader used by the 64-bit proot, absent by design in XCoder's arm32 set).
- **android: the Alpine rootfs now follows the device's CPU.** The plugin picks the rootfs asset by the device's primary ABI (`Build.SUPPORTED_ABIS[0]`): `alpine.rootfs` (aarch64) on arm64 phones and the newly bundled `alpine-arm32.rootfs` (armv7, same XCoder build) on 32-bit phones — an aarch64 rootfs cannot run on an armv7 CPU. The install log records the chosen ABI → asset pair; on arm64 devices nothing changes.

### Quality

- **android: the plugin README documents the dual-ABI packaging** — jniLibs per ABI, rootfs per arch and why `libproot32.so` exists only in arm64 — so a future terminal change cannot silently drop an ABI again.

## [v2.176.0] — 2026-12-07

*Lote ET: the Lab answers 5 product points — the editor gets lean (one toolbar, mobile tab switch), the tools mirror the /tools catalog with 8 new utilities, the editor gains autocomplete + snippets + indent guides + colour chips from XCoder, and two new AREAS join the grid: PYTHON (real execution inside the app via apk) and DATABASE (miniSQL, 0 download)*

### Added

- **lab: the PYTHON area joins the grid.** CodeMirror python language with autocomplete + snippets and 3 guided examples (functions & lists, FizzBuzz, classes). On the web the bench states the product rule honestly — real Python (tens of MB) downloads INSIDE the app and stays saved on the device — while in the browser the code can be written, copied and downloaded as .py. Inside the app (real Alpine terminal installed) one tap runs «apk add python3» — apk downloads the runtime into the private rootfs that persists — and «Run script» pipes the editor's code to python3 through a quoted heredoc; the output streams live into the bench console.
- **lab: the DATABASE area joins the grid.** miniSQL (`src/lib/mini-sql.ts`) — a light SQL engine written for the Lab, 0 download: CREATE TABLE, INSERT INTO (multi-row, optional column list), SELECT with WHERE (AND/OR/NOT, LIKE, IS [NOT] NULL), ORDER BY (ASC/DESC), LIMIT, UPDATE, DELETE and DROP TABLE [IF EXISTS] — over two demo tables (estudantes, cursos, Mozambican data) seeded automatically plus 3 guided examples (basic SELECT, filtering with WHERE, INSERT/UPDATE/DELETE). Results render as scrollable tables, green messages and red errors; Ctrl+Enter runs. In the app the note points to the REAL SQLite via «apk add sqlite» in the Alpine terminal (downloaded inside the app, saved on the device). The engine ships with its own test suite (`scripts/test-mini-sql.mjs`).
- **lab: +8 new tools** (catalog now 13): SHA hashes (SHA-1/256/384/512 via WebCrypto, live), JWT decoder (header + payload + exp as a readable date), URL encode/decode, HTML entities encode/decode, line diff (LCS, +/- colour-coded), CSV⇄JSON (quoted cells safe), timestamp converter (unix s/ms ⇄ ISO + «now») and text-case converter (UPPER/lower/Title/camelCase/PascalCase/snake_case/kebab-case).

### Changed

- **lab: the editor gets LEAN** (product: «o editor é longo demais») — the two toolbars merge into ONE compact row (quick-insert + wrap toggle + font size A−/A+), and on mobile the editor and its output/preview switch by TABS (new SplitPanes component) instead of stacking two tall panes; pane heights drop to 22–24 rem on mobile (30 rem side-by-side on desktop). Applies to the Web, Programming, Python and Database benches.
- **lab: the tools mirror the /tools catalog** (product: «organize ferramentas assim como estão organizadas na página /tools») — the old 3-group inline grid becomes a 13-card catalog (coloured icon on top, name, description) that opens a centered detail view with the icon above the title and a «Todas as ferramentas» back button, exactly like the /tools page.
- **lab: the editor borrows MORE from XCoder** (`carsaimz/xcoder`) — explicit autocompletion (activate-on-typing, icons), per-language SNIPPETS (html5/table/form/linkcss/script/img · flex/grid/center/media/radius/shadow · fn/arrow/for/forof/ifelse/log/qs/listener/class/try/fetch · def/class/for/ifmain/with/try/print · sel/selo/ins/upd/del/ct), LOCAL WORD completions harvested from the current document (inspired by XCoder's `localWordCompletions.ts`), INDENT GUIDES (`indentGuides.ts`) and CSS colour CHIPS (`colorChip.ts`/`colorView.ts`) — the native language completions (HTML tags, CSS properties, JS keywords) keep working alongside; the basicSetup autocompletion is switched off so the configured one is the only one.
- **i18n: 51 new keys × 8 languages** (`lab.ed.*`, `lab.py.*`, `lab.db.*`, `lab.tool.*`, `lab.area.python.*`, `lab.area.db.*`, `ex.py.*`, `ex.sql.*` plus descriptions for the 5 original tools) — audit 0 missing.

### Quality

- tsc 0; eslint clean on every touched file; i18n audit 0 missing (51 new keys × 8); mail 1289/1289; deep-links 23/23; PDF suites OK (cert, idcard, invoice, transcript); miniSQL suite all green; production build OK — the Lab keeps its own lazy chunk. Headless-browser smoke test on the production build: 6-area grid, CodeMirror editor, autocomplete popup (native + snippets), colour chips, mobile pane switcher, Python gate, miniSQL result tables, 13-tool catalog, hash tool (SHA-256 verified against node crypto) and the simulated terminal (neofetch) — no console errors.

## [v2.175.0] — 2026-12-07

*Lote ES: the Lab is organized by AREAS (Web development, Programming, Terminal & Linux, Tools), lives inside the student AND instructor areas (`student/lab` + `instructor/lab`), the editor borrows features from XCoder (quick-insert bar, Ctrl+Enter/Ctrl+S, search panel, line wrap, font size, scroll past end), and the automatic product announcements retire — the blog is written by humans again*

### Added

- **lab: the Practice Lab is organized into 4 AREAS.** The Lab opens on an area grid (Desenvolvimento Web / Programação / Terminal & Linux / Ferramentas) and drills into the chosen bench with a back button. The NEW Programming area runs pure JavaScript with the console captured into a dark output pane inside the sandboxed iframe (3 guided exercises: recursion — factorial, arrays — filter/map/reduce, classes and objects). The Web area gains 2 examples (responsive flexbox gallery, form with validation) for 5 total. The tools bench is grouped by theme: Dados (JSON, Base64, UUID) · Texto e busca (regex) · Design (cores). New i18n `lab.areas.*`, `lab.area.*`, `lab.prog.*`, `ex.flex`/`ex.form`/`ex.fatorial`/`ex.arrays`/`ex.classes`, `lab.tools.g.*` — 27 keys × 8 languages.
- **lab: the editor borrows features from XCoder** (`carsaimz/xcoder`, `src/cm/*`): a mobile quick-insert bar (Tab, `{}`, `()`, `[]`, `<>`, `</>`, quotes, `;`, `:`, `=`, `=>`) that inserts at the cursor with paired-cursor placement, Ctrl+Enter runs the bench and Ctrl+S downloads the file (keymap), the search panel (Ctrl+F, docked at the top), a line-wrap toggle, editor font size A−/A+ (11–18 px) and scroll-past-end.

### Changed

- **navigation: the Lab lives INSIDE the student AND instructor areas.** New area-scoped routes `student/lab` and `instructor/lab` render the Lab inside each AreaShell — the area sidebar stays visible and the RoleGuard keeps the roles separate (admin passes everywhere) — while `/lab` remains public and deep-linkable. The student sidebar entry now points to `student/lab`; the instructor area gains its own «Laboratório» entry (Ensino group).
- **announcements: the automatic product announcements retire** (product request: «não precisa lançar anúncios sempre, eu mesmo faço isso no blog») — the daily `announce.yml` workflow and the `product-announce` entry in the vercel.json crons are removed; the route stays available as a MANUAL tool (curl with CRON_SECRET or an admin session). Release communications return to being written by humans — a ready-to-paste blog snippet ships with this release.

### Quality

- tsc 0; eslint clean on every touched file; i18n audit 0 missing (27 new `lab.*` keys × 8 languages); mail templates 1289/1289; deep-links 23/23; PDF suites OK; production build OK with the Lab still in its own lazy chunk (240 KB, loaded only when the Lab opens).

## [v2.174.0] — 2026-12-07

*Lote ER: the Lab gains a REAL Alpine Linux terminal inside the Android app — the XCoder proot architecture (binaries in the nativeLibraryDir, private-storage rootfs, optional one-tap install), the simulated mode stays for everyone on every device; the Lab announcement refreshes blog + in-app + email; compliance copy fixes*

### Added

- **android: the REAL Alpine Linux terminal — a local Capacitor plugin (`carsai-capacitor-alpine-terminal`).** The same architecture as XCoder (`carsaimz/xcoder`), proven in production: the proot binaries travel as jniLibs (`libproot-xed.so` main binary + `libproot.so`/`libproot32.so` static loaders + `libtalloc.so`), so Android extracts them into the **nativeLibraryDir** — the only place an app targeting SDK 29+ may execute code; the Alpine rootfs (arm64, ~4 MB tar.gz asset) is extracted into the app's **PRIVATE storage** by a dependency-free Java tar extractor (ustar + GNU long names + symlinks via `Os.symlink` + path-traversal hardening); **proot** (ptrace, no root) links the rootfs with the essential binds (/dev, /proc, /sys, home → app storage, /dev/shm) and `libtalloc.so.2` resolves through a symlink into the native library dir (SELinux evaluates the REAL file, which lives in the lib dir). Plugin actions: `status` / `install` / `uninstall` / `start` / `write` / `stop`; events: `progress` (install stages), `output` (streamed UTF-8 with partial-char buffering), `exit` (code). DNS (1.1.1.1 + Google), MOTD, welcome file and linkerconfig are written at install; the guest boot script (adapted from XCoder's, without axs/bash) sets PATH/HOME/TERM and hands over to an interactive `/bin/sh`.
- **lab: the Terminal bench gains a mode switch — Simulado ⇄ Real.** Inside the app the terminal shows three states: on the web, an invitation card with a «Get the Android app» CTA (→ /download-app); not installed, a one-tap INSTALL card with a progress bar (copy → extract → configure → libs) and the device arch; installed, the REAL session — streamed output with auto-scroll, line input with local echo, stop and clear buttons, «exit» support, and reconnection to a live session via `status()`. On the browser only the simulated mode exists, as before. New i18n `lab.rt.*` ×17 across the 8 languages.
- **android: jniLibs extraction patch.** `cap-android-patch.mjs` now injects `packagingOptions { jniLibs { useLegacyPackaging = true } }` into the app build.gradle — without it the .so files stay inside the APK and `nativeLibraryDir` receives nothing, which would make proot unexecutable.

### Changed

- **blog/email: the Lab announcement grows the real terminal.** `product-announce` now UPDATES the existing post (stable slug) when the version changes — v2.174.0 re-fires all three channels: a new «Terminal Alpine Linux REAL — dentro da app» content section on the blog, a new in-app message, and a new email bullet (`lb_li4`, ×8 languages) announcing the real terminal with one-tap install.
- **i18n: compliance copy fixes.** «Certificado reconhecido» becomes «Certificado verificável» (`h.why2t` ×8 languages) and the «milhares de estudantes» promise becomes the honest «join the students already learning here» (`h.ctaSub` ×8) — aligned with the Terms and the v2.168 truth-in-numbers pass.

### Quality

- tsc 0; eslint clean on every touched file; i18n audit 0 missing (`lab.rt.*` ×17 ×8 languages); mail templates 1289/1289 checks (the new `lb_li4` included); deep-links 23/23; PDF suites OK; production build OK with the Lab still in its own lazy chunk and the native plugin isolated from the web bundle.


## [v2.173.0] — 2026-12-07

*Lote EQ: the platform drops the seasonal disguises and grows up — the secret themes are GONE, the whole platform wears a new institutional design layer (academic paper light / technological ink dark, serif display headings, blueprint grids, premium panels), the landing becomes an institutional page, everything gets more responsive, and a brand-new PRACTICE LAB ships (CodeMirror editor + simulated Alpine terminal + everyday tools), announced on the blog, in-app and by email*

### Added

- **lab: the PRACTICE LAB — a safe space to experiment what students learn.** Three benches, 100% client-side (nothing ever reaches the server): ① CODE EDITOR — CodeMirror 6 with HTML/CSS/JS syntax highlighting, autocompletion, fold gutter and light/dark themes, live preview in a sandboxed iframe with error capture, three ready-made examples (greeting, counter, digital clock), auto-run with 700 ms debounce, manual run/reset, and a «download .html» export of the experiment; ② TERMINAL — a SIMULATED Alpine Linux 3.21 (ash/busybox) with an in-memory file system (~30 commands: ls, cd, cat, head/tail, echo, touch, mkdir, rm, cp, mv, wc, grep, apk add/search/info/remove with a package list, uname, date, whoami, ps, free, df, uptime, history, neofetch with the Alpine ASCII art, clear, arrow-key history navigation) so students can practice the command line without fear; ③ TOOLS — JSON formatter/minifier with error messages, regex tester with live matches, Base64 encoder/decoder with auto-detection, colour converter (HEX↔RGB↔HSL with a picker), UUID v4 generator via Web Crypto, all with copy buttons.
- **lab: the CodeMirror stack lands in its OWN chunk.** The editor component is lazy inside the (already lazy) Lab view — the main platform bundle does not grow a byte; the editor (~400 KB with the five @codemirror/* packages) only downloads when someone opens the Lab.
- **lab: entry points everywhere.** A new public route `/lab` (deep-linkable), a sidebar entry for students (Formação → Laboratório), a card in the public header «Mais» menu and the public sidebar, and a NEW banner at the top of the tools page.
- **api/backend: product-news announcement pipeline.** New admin/cron route `POST /api/cron/product-announce` (CRON_SECRET or admin session) that announces a product milestone in three channels with per-version idempotency in site_settings: publishes the blog post (stable slug, created only if missing, author = first admin), sends the in-app notification to every active account (cap 2000, chunks of 500) and fans out emails in EACH USER'S language using a new 8-language mail template — it respects `preferences.email_off`, runs in resumable batches of 250 per invocation (serverless + SMTP safe) and stores an offset so repeated runs finish the list without duplicating anyone. New workflow `announce.yml` (manual dispatch) pulls CRON_SECRET from the Vercel envs (never printed) and drives the route.
- **email: new 8-language template for the Lab announcement** (subject, title, three feature bullets, closing, CTA) in pt/en/es/fr/de/ar/sw/zh.

### Changed

- **ui: the «Carsai Academy» design layer — a unique institutional + technological identity.** The base palette leaves the neutral greys: light mode wears ACADEMIC PAPER (a warm near-white) and dark mode wears TECHNOLOGICAL INK (a deep blue-tinted dark) — cards and popovers follow; the global radius rises to 0.75 rem so corners feel softer platform-wide. New CSS-only utilities used across pages: `.carsai-display` (serif display headings using the Lora/Merriweather already bundled), `.carsai-eyebrow` (letterspaced kicker with a brand dash), `.carsai-rule` (double academic rule), `.carsai-panel` (premium surface with a gradient hairline border and a tinted elevation shadow), `.carsai-panel-ink` (dark institutional panel for CTAs), `.carsai-blueprint` (subtle radial-masked blueprint grid), `.carsai-halo` (brand glow), `.carsai-stat-num` (tabular lining numerals), `.carsai-chip` (institutional pill) and `.carsai-navlink` (header nav with a growing brand underline on hover/active).
- **ui: the landing becomes an institutional page.** The hero gains the blueprint grid + brand halo over the fluid backdrop and an institutional kicker above the animated headline, whose size is now fluid (`clamp`) instead of fixed breakpoints; the stats band is rebuilt as an academic band (vertical hairline dividers on desktop, serif tabular numerals, uppercase micro-labels); «Featured» and «Posts» get kicker + serif title + rule headers; the «Why» cards become numbered premium panels (01/02/03 with a floating icon badge); the app-download box and the closing CTA leave the orange gradient blob for the ink panel with the blueprint grid and institutional chips.
- **ui: buttons, cards, badges and inputs refined.** Buttons default to `rounded-lg` with a semibold label and a layered primary-tinted shadow (bigger lift on hover); the `lg` size grows to 44 px; cards use `rounded-2xl`; badges become pills; inputs and textareas round up to match. The header gains the brand hairline (a 3 px gradient bar) above the glass bar, and the nav uses the growing-underline states.
- **ui: responsive rhythm everywhere.** New fluid section paddings (`.carsai-section` / `.carsai-section-tight` scale with the viewport), fluid hero and section headline sizes (`clamp`), tighter card gaps on phones, and the existing ≥44 px touch targets kept — the platform now reads as premium from 320 px to 4K.

### Removed

- **ui: the SECRET SEASONAL THEMES are gone — all of them.** The owner decided the platform should have a consistent identity the whole year: the seasonal engine (`seasonal.ts` with the Hijri/Um-al-Qura date gates), the overlay component (snowfall, snow ground, frost vignette, snow frames, Ramadan/Eid stars and lanterns), the admin toggle and its three i18n keys per language, and the `seasonal_themes` site setting all leave the codebase. The landing sections no longer carry the frost classes. The logo stays untouched (it has been the owner's custom version since v2.170).

### Quality

- tsc 0; eslint clean on every touched file (1 pre-existing warning elsewhere); i18n audit 0 missing (new keys: `n.lab`, `lab.*` ×34 and `h.eyebrow` across the 8 languages); deep-links 23/23; mail templates 1289/1289 (the new template included); PDF suites OK (cert 112/112, idcard, invoice, transcript 27/27); production build OK with CodeMirror verified in its own lazy chunk.
## [v2.172.0] — 2026-12-06

*Lote EP: real THEMED FRAMES — complete snow rings around every card and button, chunky snow caps with icicles, whole landing sections framed; the lone corner snowflake is gone*

### Changed

- **ui: cards wear a COMPLETE snow frame.** The lone corner snowflake and the thin cap the owner read as «a snowflake and a line on top» are gone. Every card now gets a real FRAME: a 6 px snow ring around the whole card (CSS mask «content-box xor» technique — it follows any border-radius: rounded-xl cards, rounded-3xl boxes and pill shapes alike) textured with frost grain and a white→icy-blue gradient, plus a chunky SNOW CAP resting on the top edge — a snow bank with a wavy outlined silhouette and FIVE ICICLES of different lengths hanging 4–12 px inside the card. The ice-blue border and the frosty glow stay. All of it is pure CSS/SVG (one snow-cap SVG and one mini cap shared through CSS variables), pointer-events-none, and `overflow-hidden` cards keep the ring and the icicles.
- **ui: buttons get their own miniature frame.** Every button wears a 3 px frost ring (same mask technique, follows `rounded-md` and `rounded-full` alike) plus a tiny snow cap with three short icicles on its top edge, over the existing frosty halo. Ghost buttons included — the frame is what makes the season visible on every action.
- **ui: whole SECTIONS are framed.** The three full-width home bands (stats, «Why», sponsors strip) receive the wide snow shelf with icicles along their top edge, and the two highlighted home boxes — the app-download box and the orange CTA box — get the full frame treatment (7 px frost ring + snow cap with icicles; inside the clipped CTA box the icicles hang from the ceiling). Five landing sections now carry the season, marked with the dedicated `.carsai-frost` / `.carsai-snow-top` classes, so the decoration stays scoped and switches off when the theme ends.

### Quality

- tsc 0; eslint clean on the touched files (1 pre-existing warning elsewhere); i18n audit 0 missing (no new keys); deep-links 23/23; mail templates 1289/1289; production build OK; the full frame set verified in an isolated browser preview in light AND dark mode (cards, all button variants incl. pill and icon, full-width band, rounded box, overflow-hidden CTA).

## [v2.171.0] — 2026-12-04

*Lote EO: winter settles into the page — snowfall density nearly doubles (54 flakes on desktop, cut by CSS on mobile), the bottom of the SCREEN gains accumulated snow drifts, the window wears a subtle frost vignette and the card snow cap gets a finer, wavier silhouette*

### Changed

- **ui: the snow gains density and a GROUND.** The three depth layers go from 34 to 54 particles on desktop (24 far, 18 mid, 12 near) — each layer now lives in its own div and, on screens ≤640 px, CSS itself hides part of the flakes per layer (`display:none` via `:nth-child`), no JavaScript, so phones don't turn into a blizzard. The bottom edge of the screen grows a SNOW GROUND: two rows of white drifts (a strong front row, a softer back row) over a continuous base, with a light-blue halo on top — it reads as accumulated snow on the bottom of the window, in light and dark mode. The screen edges get a FROST VIGNETTE (a very subtle radial gradient, center untouched) — nearly invisible in light mode, an icy veil in dark. Everything stays inside the same pointer-events-none overlay, 100% CSS/SVG with zero dependencies, and `prefers-reduced-motion` still switches it all off.
- **ui: the card snow cap gets finer and wavier.** The snow strip on top of each card goes from one compact row to two rows of drifts with visible gaps (7 px/4.5 px bumps over 30/21 px tiles on a 5 px base): the silhouette now reads as settled snow, not a white bar.

### Quality

- tsc 0; eslint clean on the touched file; i18n audit 0 missing (no new keys); deep-links 23/23; production build OK; snow ground, vignette and cap verified in an isolated browser preview (light + dark) and the full snow re-verified on the production site.
## [v2.170.0] — 2026-12-04

*Lote EN: the Christmas theme finally looks like winter — the snowfall is rebuilt with real crystals in three depth layers, cards earn a snow cap with an icy frame and buttons a frost sheen, and the logo stops wearing the hat*

### Fixed

- **ui: the snowfall becomes SNOW.** The previous theme drew ~30 plain white dots that read as bubbles, not flakes. The new snowfall has three depth layers — far (small, slow, blurred, almost transparent), mid (soft flakes with a diffuse edge plus the first small crystals) and near (big six-arm dendrite crystals that rotate while they fall, next to crisp fast flakes) — every particle sways with its own rhythm and carries an icy halo that keeps it visible on light AND dark backgrounds. 34 particles, still 100% CSS/SVG with zero dependencies, still pointer-events-none and safe with `prefers-reduced-motion`.
- **ui: cards and buttons dress for Christmas.** While the Christmas theme is active a body class switches on the frost layer: every card gains an ice-blue border, an inner frost glow and a SNOW CAP — a strip of accumulated snow with a lumpy top edge resting on the card — plus a snowflake perched on the corner; buttons gain a white top reflection and a frosty halo. Cards that clip their corners (`overflow-hidden`) keep the inner frost and the icy border. The selectors target the shadcn `data-slot` primitives, so no component class was touched.

### Removed

- **ui: the Santa hat is off the logo.** The hat the previous version drew over the logotype didn't fit the mark — the product will get its own themed logo; the Christmas decoration lives in the snowfall and the frosty frames instead. The admin Settings description no longer promises the hat (reworded ×8 languages).

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (1 key reworded ×8); deep-links 23/23; production build OK; the frame set verified in an isolated browser preview (light + dark background, `overflow-hidden` included).
## [v2.169.0] — 2026-12-04

*Lote EM: courses split into two CLEAR types — standard (fixed lessons, no live) and live (scheduled sessions only) with a recurring agenda generator; secret seasonal themes dress the site up on global dates (Christmas Dec 1–31 with snow and a Santa hat on the logo, New Year, Ramadan, Eid al-Fitr and Eid al-Adha); the separation is enforced on the server, explained everywhere courses appear, and the new column heals itself on first write*

### Added

- **courses: two course TYPES with clear rules.** `courses.course_type` separates the formats the product asked for: **standard** (default — every existing course included) has FIXED lessons (video, text, PDF, quiz, assignment) and students progress at their own pace — live lessons are refused; the new **live** type has ONLY scheduled live lessons: every lesson is a session with a set date and time, the curriculum IS the agenda (sorted by date), progress counts the sessions attended (no sequential locks, no drip) and course completion works as before. The choice locks once a course has lessons (formats are lesson-incompatible) and the editor explains both options on sight.
- **courses: recurring agenda generator.** Live-course editors gain «Recurring agenda»: weekdays, one time, duration, number of sessions — the platform generates the «Session N» lessons with the right dates (up to 60), so «Mon/Wed at 18:00, 8 sessions» is one click. The instructor's Ao vivo page and the lessons page now open sessions natively for live courses (new sessions are refused for standard courses — the picker only offers live ones).
- **courses: the type is visible and explained EVERYWHERE courses appear.** Violet «Live» badge on course cards (catalog, homepage picks, my courses, instructor list, admin management), a live banner on the course detail with the NEXT SESSION date (or «no sessions scheduled»), the curriculum shows each session's date/time in violet, the classroom header names the type with a one-line explanation, the catalog gains a Format filter (all / standard / live, persisted with the other filters), the instructor's course list and the lessons-page course picker mark live courses, and the admin edit dialog gains the type selector (transitions validated on the server).
- **ui: secret seasonal themes.** The site dresses up automatically on global dates, with no switch in sight: **Christmas, December 1–31** (discreet falling snow + a Santa hat on the logo — the extra the product asked for), **New Year, January 1** (confetti), **Ramadan** (twinkling golden stars, crescent, floating lanterns), **Eid al-Fitr** (Shawwal 1–3) and **Eid al-Adha** (Dhu al-Hijjah 10–12) with golden sparkles and a crescent. 100% CSS/SVG (zero dependencies, zero images), pointer-events-none, never announced, respects `prefers-reduced-motion`, re-checked every 30 minutes; the Islamic calendar follows Umm al-Qura through Intl with a 2026–2030 fallback table (±1 day). The admin can switch everything off in Settings → «Seasonal themes» (on by default).

### Changed

- **api/backend: the course-type column heals itself.** The first course write that carries `course_type` creates the column on the spot through the SQL editor's own paths (direct pg → Management API), so the separation works on the very first deploy without waiting for «Repair schema»; `supabase/schema.sql` ships the column + CHECK for fresh installs and the migration is idempotent.

### Fixed

- **courses: live courses are exempt from the sequence gates.** The server refused to complete a lesson whose predecessors (by sort_order) weren't complete and applied drip windows by position — both gates now skip live-type courses (sessions are gated by their own date/time; students mark the sessions they attended, in any order), and the enrollment progress recalculation counts ALL lessons of a live course — the v2.161 rule that excluded `lesson_type = live` would have made 100% unreachable there.

### Quality

- tsc 0; eslint clean on touched files (1 pre-existing warning); i18n audit 0 missing (42 new keys ×8 — `cty.*` course-type strings + `set.seasonal*`; the `ct.*` prefix stayed with the contact form); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf 112/112 + invoice-pdf green; production build OK.
## [v2.168.0] — 2026-11-29

*Lote EL: the public numbers tell the truth — the homepage reads the same real database stats as the About page (the fixed «100%» becomes the real certificates-issued count), «certificado reconhecido» becomes «certificado verificável» in line with the Terms, the unverifiable «thousands of students» promises leave the public copy, and the regexes the previous push mangled are restored*

### Changed

- **ui: the homepage stats share the About page's source.** The hero's numbers come now from the same `public_stats` view the Sobre page and `/status` use: courses = published courses, students = registered students, certificates issued = the REAL total (the 4th card used to print a fixed «100%» — today it shows 1, because 1 is the truth). The «instructors» card counts DISTINCT instructor names over the FULL published list — which required the cap to go: the homepage fetched only the first 6 courses (`slice(0, 6)`) to derive its numbers, so the featured picks and every derived count saw just those 6; the cap is gone and the featured section chooses over ALL published courses.
- **general: a product-text corrections layer over the dictionaries.** New `src/lib/i18n/text-fixes.ts` applies the platform's copy rules to all 8 languages at the three read paths — the eager PT and its fallback, every lazy language chunk on entry, and the server aggregator that feeds the SSR pages, `/status`, error/not-found and the chatbot. The 8 `dict-*.ts` stay untouched, so the corrections survive a dictionary regeneration by the translation pipeline — when the pipeline bakes the new texts in, emptying `TEXT_FIXES` is enough.
- **certificates: «Certificado reconhecido» → «Certificado verificável».** The homepage's why-card says now what the Terms already promise: every certificate carries a unique public verification code (`/verify/<serial>`) and proves course completion without being an academic degree or a regulated professional credential — «recognised» claimed more than the Terms support. Reworded in all 8 languages through the corrections layer, matching the wording the platform already uses on the About page, the press kit, the docs and the welcome e-mail.
- **general: the unverifiable claims leave the public copy.** «Join thousands of Mozambican students» (homepage CTA) and «reach thousands of students…» (become an instructor) invited nobody to verify a number that doesn't exist — both now speak of the community without inventing scale ×8 languages; the demo-data welcome post lost its «capacitar milhares de moçambicanos» too.

### Fixed

- **push:** the dependabot bump to web-push 4.0.0 (pure ESM, no default export) broke the build at both call sites — the imports are named now (`generateVAPIDKeys` / `sendNotification`).
- **courses/ui:** the video-preview detection and the post-content splitter had lost their regex escapes in the previous push (`https?:\\/\\/`, `youtube\\.com`, `split(/<\\/p>/i)`) — a SyntaxError that breaks the build; the correct regexes are back (`https?:\/\/`, `youtube\.com`, `<\/p>`), mp4/data-URL previews render as `<video>` again and posts split into `</p>` paragraphs again.

### Quality

- tsc 0; eslint clean on touched files (one pre-existing warning outside the change); i18n audit 0 missing (3 rewritten keys ×8 via the corrections layer, no new keys); deep-links 23/23; production build OK.

## [v2.167.0] — 2026-11-17

*Lote EK: the DATA toolbox is complete — table truncation and delete-by-SELECTION — the SQL editor now fixes ITSELF (creates the missing exec_sql, tries alternate signatures and runs over pg or the Management API when the RPC won't), the area sidebar becomes FIXED with its own scroll and collapses to icons only, the site suggests the APP on some visits, inactivity emails switch to «every 7 days», donations CONVERT currencies to MZN, and the player resumes the lesson where the student left off*

### Added

- **admin: table truncation.** New «Truncate table» button in the database tool (non-readonly tables): deletes ALL rows with a real count (e.g. old notifications), with its own confirmation and stacked buttons; `site_settings` is excluded for safety (truncating it would break login, theme and payments) and every operation lands in the activity logs.
- **admin: delete by selection.** The row browser gained a selection column: a checkbox per row, «select all» per page, live counter, and the red «Delete selected (N)» button removes them in bulk (up to 300 at a time) with confirmation — selected rows stay highlighted and the selection clears when switching tables.
- **admin: SQL editor diagnostics.** A status strip shows, on open, what exists: the `exec_sql` function (✓ / ✗ / created just now), service key, direct pg connection and Management API — the admin sees the CAUSE instead of guessing errors; every execution response names the path it used (`rpc` / `pg` / `mgmt`).
- **ui: the site suggests the app (on some visits).** New «use the platform in the app» dialog: shows ~4 s after the page opens, on ~50% of eligible visits and at most 1× per 72 h (never inside the app, never on the download page); lists the advantages (offline lessons, push notifications, faster and lighter, free for Android and desktop) and stacks three buttons — «Open the app» (deep link `carsailms://open`, with a download hint if nothing opens), «Download the app» and «Continue in the browser» (which silences it for 7 days).
- **courses: resume the lesson where you stopped.** The player stores the video position per lesson (~5 s throttle) and on reopen jumps straight back (from 15 s on), with a quiet «Resumed from 12:34» note; the 95% completion clears the record by itself.
- **api/backend: exchange rates vs MZN (`/api/fx`).** Rates against the MZN from a free source (open.er-api.com) with a 12 h server cache and an embedded reference table as a fallback — the response always names its source, and the UI tags converted values with «≈».

### Changed

- **email: inactivity «every 7 days».** Re-engagement no longer fires once per threshold (7/14/30/60/90) — it is now a FIXED cadence: while an account stays away, it receives an email every 7 days of inactivity (7, 14, 21, 28 … up to 90), in each user's language with the day count in the subject; returning resets the counter to zero (and old stamps migrate automatically). The settings panel shows the new cadence and the thresholds field is gone.
- **community: donation currency chosen by the donor.** The donation form gained a currency selector (MZN, USD, EUR, ZAR, GBP, BRL — default MZN): the amount is stored in the chosen currency, the form shows the live «≈ MZN equivalent», and the quick-amount buttons stay MZN-only.
- **community: donation totals in MZN.** The raised total on the public page and the confirmed total in the donations panel now sum every donation CONVERTED to MZN (≈) — donations in another currency used to enter the sum as the raw number as if it were MZN; each card/list shows the original amount + the MZN equivalent.
- **ui: area sidebar FIXED with independent scroll.** On desktop the whole window no longer scrolls: the header stays on top, the sidebar has its OWN scroll (independent of the content) and only the main content scrolls. A button on the bar itself collapses it to ICONS-ONLY mode (fixed width, centred icons with hover tooltips, separators instead of group headers) — the choice persists across sessions; on mobile everything stays as it was (offcanvas).
- **admin: the SQL editor fixes ITSELF.** When the `exec_sql` RPC is missing, the first query CREATES it automatically through the first available path (direct pg connection or Management API) and carries on; older scripts with different signatures (`query` / `query+max_rows` / `sql`) are recognised and the working signature is remembered; without a service key, the editor no longer blocks with «SQL_NO_SERVICE_ROLE» — it runs over direct pg or the Management API, and every statement returns its real error when something fails.

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (41 new keys `db.*`/`ap.*`/`n.*`/`dn.approx`/`set.inactWeekly`/`st.resumedAt` ×8; `set.inactTh`/`set.inactHint` retired ×8); deep-links 23/23; mail-basic 1289/1289; cert-pdf, idcard-pdf (112/112) and invoice-pdf green; production build OK.

## [v2.166.0] — 2026-11-14

*Lote EJ: the chatbot becomes MULTI-PROVIDER — a provider list in the database with one PRIORITY and automatic fallback, per-provider tests, z.ai as a plain database provider with no environment variables — and the server GGUF brain retires after being unreliable in production*

### Added

- **AI: multi-provider chatbot with priority + fallback.** The provider config moved from a single «provider + key» pair to a **list** in the database (`site_settings.chatbot_providers`): each entry = one provider (Z.ai, OpenAI, Groq, OpenRouter, Google Gemini or any OpenAI-compatible custom endpoint) with a name, endpoint, API key, model and an active toggle. Every kind brings its **default endpoint and model** (both editable). One provider is the **priority** (`chatbot_active_provider`): the chat streams through it first and, when it fails, the other active providers with a key filled in answer in list order (**fallback**). A per-provider timeout (45 s) plus a global time budget keep the chat responsive even when several providers fail; the provider that actually answered names the footer («Powered by CarsaiBot · …»), the chat logs and the Discord bot (which follows the same chain). The admin editor (Settings → Chatbot) stacks every action vertically: test / set as priority / move up / move down / remove, with an add-provider picker.
- **AI: a test for every provider.** Each provider card has its own test button showing real latency and the real error (missing key, HTTP status, empty answer); the diagnostic box tests all configured providers in batch (priority first) and «working» only appears after a real answer. The chat-test endpoint accepts a provider id to test one entry in place.
- **general: automatic migration.** On first read, a database that still has the old single «provider + key» config seeds the new list from it (the retired «local» provider is not migrated) — nothing to redo by hand.

### Changed

- **AI: z.ai is now a plain database provider.** Base URL (`https://api.z.ai/api/paas/v4`) + API key stored in the database like every other provider (default model `glm-4.5-flash`); the environment-variable chain (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) left the chat, the AI routes (quiz generation, Q&A suggestions, syllabus import, content generation), the moderation and the embeddings — everything follows the same priority → fallback chain. The key-less built-in SDK stays only as the zero-config fallback for z.ai.
- **security: provider API keys are stripped for non-admin users.** The provider list carries the keys inside its JSON — the settings GET now removes them for non-admin clients (a `has_key` flag remains); the admin editor keeps them editable.

### Removed

- **AI: the server GGUF brain retires.** The «local» provider (LFM2.5-230M via `node-llama-cpp`) left the platform — in the serverless runtime it answered with long delays or not at all. The dependency, the serverless tracing config for it, the chatbot UI fields, the diagnostic attempts and the widget engine label are gone; `@wllama/wllama` had already left in v2.164 — the platform runs AI through the configured providers only.

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (13 new `ad.prov*` keys, 4 rewritten and the `ad.local*` trio retired ×8); deep-links 23/23; mail-basic 1289/1289; production build OK.

## [v2.165.0] — 2026-11-14

*Lote EI: the server-side brain actually LOADS in the serverless runtime — the missing tracing file fixed, CPU-only binaries, and an honest error with the real reason when the configured provider fails*

### Fixed

- **AI: the local GGUF now loads in the serverless runtime.** The chatbot's server brain died on import with `ENOENT …/llama/binariesGithubRelease.json` — the package reads that JSON at TOP-LEVEL on import and the file was missing from the function tracing (only `dist/**` and the CPU binary travelled), so every local-model call collapsed into the misleading «No AI provider is configured» and the connection test reported «working» merely from the idle status. The file is now traced into all six routes that can reach the local provider (`/api/chat`, `/api/chat-test`, `/api/qa-suggest`, `/api/quiz-gen`, `/api/syllabus-import`, `/api/discord/interactions`) through a shared trace list — verified in the built trace files (JSON + the native addon + its shared libraries present, ≈41 MB per function).
- **AI: CPU-only on the server, no build attempts.** `getLlama({ gpu: false, build: 'never' })` — the CUDA/Vulkan probe is skipped entirely (no GPU in the serverless) and a missing prebuilt binary now yields a clear error instead of the runtime trying to compile llama.cpp inside the lambda (impossible).
- **AI: the connection test reports success only after a real generation.** The status probe no longer counts as «working» while the model is merely idle — the panel's working target now reflects an actual answer from the model.
- **ui: honest chatbot error when the configured provider fails.** The chat stream carries the real failure reason (`no_provider:<reason>`) and the widget shows it translated in all 8 languages (new key `cb.providerFail`) instead of the generic «No AI provider is configured» message — the admin sees the actual cause directly in the chat.

### Quality

- tsc 0; eslint clean on touched files; i18n audit 0 missing (1 new key ×8); deep-links 23/23; mail-basic 1289/1289; the `node-llama-cpp` import verified against the real package (89 exports); production build OK with the six-route tracing confirmed in the `.nft.json` files.

## [v2.164.0] — 2026-11-14

*Lote EG–EH: the chatbot's brain moves to the SERVER — LFM2.5-230M runs in the backend with no external AI API and no user downloads — and the legal structure is complete: DMCA + Cookie Policy pages join Terms and Privacy*

### Added

- **AI: EG — the bot's brain runs on the server.** A new «local» provider for the chatbot: llama.cpp native (`node-llama-cpp` 3.22.3) executes the GGUF (LFM2.5-230M Heretic, Q4_K_M, ≈146 MB) inside the backend — **no external AI API and nothing for the user to download**. The admin sets the model source in Settings → Chatbot (empty = the official LFM2.5-230M Heretic Q4_K_M; any other HuggingFace «repo:quant» or a direct https URL to a `.gguf` also works); the model downloads ONCE to the server tmp cache (skips when the file already matches the remote size), stays while the instance is warm, and generation is guarded by construction: one answer at a time per instance (internal queue), max_tokens 240, temperature 0.1 + top_k 50 (Liquid AI's LFM2.5 recommendation), 4k context and a 50 s generation timeout. Streaming reaches the widget token by token through the same SSE path, the widget footer names the engine («IA local · servidor»), and the same brain serves the Discord bot (`/lms chat`) and the AI-assisted generation routes (quiz generation, Q&A suggestions, syllabus import) when the provider is local. The chatbot diagnostic gained two local attempts: the model status (idle/downloading/loading/ready/error with progress and the resolved source) and a real minimal generation that also warms the instance. The native binaries travel as the CPU linux-x64 build ONLY — the CUDA/Vulkan/ARM variants stay out of the serverless bundles (≈40 MB per affected function) — and the AI moderation on `/api/data` deliberately skips the local provider (a 230M model is not a content moderator, and the data route does not carry the binaries).
- **docs & support: EH — DMCA and Cookie Policy complete the legal structure.** Two new public pages following the General-Legal template structure: `/dmca` (8 sections: copyright commitment, designated agent, elements of a valid notice, post-notice handling, counter-notice, repeat infringers, 512(f) false-notice liability, contact) and `/cookies` (6 sections: what cookies are, essential vs preference storage, third-party services, advertising and tracking, browser control, changes and contact) — both admin-overridable like Terms/Privacy (`site_settings.dmca_content`/`cookies_content`), in all 8 languages, linked from the footer, listed in the sitemap, and known to the CarsaiBot: questions about copyright/DMCA or cookies now map to these pages and the bot answers from them under the usual clickable-link rules.

### Changed

- **AI: the on-device mode is retired.** The v2.163 wllama path left completely — the widget lost the Cpu toggle, the download progress and the no-provider local offer; the widget talks to `/api/chat` only and the footer shows the engine the server actually used. The admin-side settings gained the conditional fields: with the local provider the API key, base URL and cloud model fields step aside for the single model-source input.

### Removed

- **repo: `@wllama/wllama` left the dependency surface** together with the CDN wasm reference, `src/lib/local-ai.ts` and the `/api/chat-context` endpoint (built for the on-device mode and unused since); the only llama.cpp in the platform is now the server-side native build.

### Quality

- **tests:** tsc 0; eslint clean on touched files (the single pre-existing OAuth warning untouched); i18n audit 0 missing (3 admin strings + 32 legal strings ×8 languages; the 6 `cb.local*` strings retired ×8); chatbot-engine suite 38/38; **the server brain verified end-to-end on real CPU** — the GGUF resolves and downloads via the HF «repo:quant» resolver (146 MB), the model mounts in ~1 s with a 4k context and a grounded multilingual prompt answers correctly at ≈50 chunks/s with the exact parameters the server uses; production build OK with the llama tracing confined to the CPU linux-x64 binary.

## [v2.163.0] — 2026-11-14

*Lote EE–EF: the CarsaiBot gains an on-device brain — LFM2.5-230M runs in the browser with zero server load — and the design goes premium: three.js is gone, the hero wears fluid gradients, decorative animations are out*

### Added

- **AI: EE — the bot gains an on-device brain, LFM2.5-230M.** A lightweight local model (LFM2.5-230M Heretic, quantisation Q4_K_M) is the chatbot's fallback brain, and it **runs 100% on the user's device**, inside the browser/WebView, through llama.cpp compiled to WebAssembly (`@wllama/wllama` 3.13.0) — the server never generates a token. A new `/api/chat-context` endpoint returns only the COMPACT context (user data, RAG excerpts, the real institutional pages, real-time tools, the LINKS and handoff rules, the page the user is on), sized for a 230M model's 4k context. The GGUF (`mradermacher/LFM2.5-230M-heretic`, Q4_K_M, ≈146 MB) downloads ONCE from the HuggingFace CDN and stays in the browser's cache (wllama CacheManager) — it never touches the repository (GitHub blocks files >100 MB, and the repo is the product) and never loads on the server. Generation follows Liquid AI's own recommendation (temperature 0.1, top_k 50), `cache_prompt` reuses the system prompt between turns, answers stream token by token, and the download can be aborted. The toggle is the Cpu button in the widget header; when the cloud has no provider the widget OFFERS the local brain with one stacked button («Ativar IA local») and re-sends the pending question automatically once the model is ready. The mode persists across visits, the model unloads when the widget closes, and honest messages cover unsupported devices and failed starts (6 new strings ×8 languages). The escalation detector (ED) also runs in local mode — ask for a human locally and the team still hears about it.
- **ui: EF — a premium fluid design replaces three.js.** The 3D hero swarm (`three` + `@types/three`, the `hero-scene` component) is GONE — in its place a pure-CSS `FluidBackdrop`: three brand gradient blobs (ember tone on the dark hero, a light tone ready for bright surfaces) with a fine film-grain overlay à la Linear/Vercel. No `filter:blur`, no JavaScript — the softness comes from the radial gradients themselves; blobs drift only on desktop (≥1024px) and stand perfectly still on mobile, lite mode and `prefers-reduced-motion`. The parallax scroll layer, the floating category icons, the rising bubbles, the spinning guilloché and the pop-in stars all left with it — the hero is now one fluid wash of brand colour with the real content on top.

### Changed

- **ui: EF — decorative animations are out, loading feedback stays.** The scroll reveal system (content sliding in/out of every page) is retired — elements are simply THERE when the screen reaches them; the hero logo stops floating; `framer-motion` and `tailwindcss-animate` leave the dependencies (nothing used them anymore). Kept, because they mean something: the typewriter caret, the pop-in on tabs/bars, skeletons, spinners and every hover/focus micro-feedback. Pages now feel firm and fast — the premium look carries the design instead of the movement.
- **android/desktop: EE — the local brain ships in the same UI.** The widget footer names the engine honestly («IA local · LFM2.5-230M» vs the cloud engine), and the whole local flow works unchanged inside the Android WebView and the Electron desktop shell — the WASM sandbox needs no permissions, no keys, no network after the one download.

### Removed

- **repo: the interrupted-session leftovers are gone.** Two stalled sessions had left debris in the working tree: the v2.13 rule-engine (`carsai-brain.ts`, 710 unused lines), the resurrected transformers.js path (`on-device-ai.ts`, unused since v2.37), a stray Prisma schema + `db.ts` importing `@prisma/client` — which was never a dependency (tsc only survived it because the file was force-excluded from tsconfig), a `test_brain.ts` for the dead engine, and the legacy `config.xml`-era clutter stayed put where the build tooling still reads it. All dead files deleted; the tsconfig exclusion is no longer needed.
- **ci: the broken, redundant workflow is gone.** `build-and-release.yml` had invalid YAML (`branches: ain]` — GitHub never accepted it, it never ran) and duplicated the real pipeline: the web deploy belongs to Vercel, the signed APK/AAB/desktop builds live in the hub repository. Removed.

### Fixed

- **navigation: the route collision that broke local builds is fixed for good.** The same interrupted session had accidentally committed `src/app/page.tsx` and `src/app/sitemap.ts` — the first collides with the optional catch-all `[[...slug]]` (Next 16 refuses two owners of «/»), the second with the explicit `sitemap.xml/route`. v2.162 shipped because those files stayed untracked and Vercel never saw them; every LOCAL build needed the «sit out during build» workaround noted in that release. Both files are now deleted from the repository — Turbopack builds cleanly with no workarounds.
- **AI: EE — the widget actually compiles again.** The interrupted session left `chatbot-widget.tsx` importing `@/lib/local-ai` — a module that never existed — and the merge of the dependabot bumps had left the npm lockfile stale against `package.json` (three/framer-motion still pinned, wllama missing). The module now ships (wllama wrapper with progress, abort, streaming and unload) and both lockfiles (`package-lock.json`, `bun.lock`) are regenerated in sync.

### Quality

- **tests:** tsc 0; eslint clean on touched files (the single pre-existing OAuth warning untouched); i18n audit 0 missing (6 new keys ×8); deep-links 23/23; mail-basic 1,289; chatbot-engine 38; idcard PDFs 112/112; certificate + invoice PDF suites green; **production build OK with no workarounds** — the route conflicts are gone from the repo itself.

## [v2.162.0] — 2026-11-03

*Lote EA–ED: the CarsaiBot reads real pages, answers with clickable links and escalates to humans — and the knowledge-base file list finally shows the attached files*

### Added

- **AI: EA — the bot reads the REAL pages.** Ask about the terms («como funcionam os termos?») and the CarsaiBot now answers with the EXACT text the page shows: the question is mapped to the institutional page and the content the view renders (the same `site_settings` source) enters the system prompt — terms, privacy, about/contact, become-instructor, the support/ticket flow and the app download page; intent detection works in all 8 languages (accent-insensitive, false-positive safe), the fetched text is cached for 10 minutes and the prompt orders the bot to say WHERE to click and to close with a clickable link to the page. Nothing needs to be indexed first — it works even if «Indexar tudo» was never run.
- **AI: EC — every answer carries clickable links.** A mandatory LINKS rule now ships in the system prompt of BOTH channels (site widget and Discord): whenever the bot mentions a page, course, path, post or resource it writes a full Markdown link `[Clique aqui](URL)` with the real domain — never a bare `/route`, never `localhost`, never an invented address. The widget already renders Markdown links as orange underlined anchors opening in a new tab.
- **AI: ED — when the bot can't help, the team hears about it.** Two detectors, both quiet: the user explicitly asks for a human («falar com o suporte», «talk to a human», «转人工», frustration phrases — accents optional) or the bot's own reply admits it can't help. The team then gets (1) an in-app bell for every admin («CarsaiBot precisou de ajuda humana», with the question and the route, linking to the tickets area) and (2) the branded support email in Portuguese (the platform's convention for team mail) with who, where, when and what was asked — while the bot answers with an empathetic handoff pointing to the support ticket. Rate-limited to one alert per user per 30 minutes; runs on the site widget and on Discord; never blocks the chat (dynamic import, silent failures).

### Fixed

- **AI: EB — the knowledge-base file list was ALWAYS empty.** The admin KB screen has had an attached-files card (PDF/TXT/MD) with remove buttons since v2.18 — but the GET endpoint selected only `course_id, emb_model`, so the `source='file'`/`file_name` filter matched nothing and `files` never came back. The report «deveria listar arquivos anexados (podendo remover também)» was the missing half of an already-shipped feature; the select now carries both fields, uploads appear with their chunk counts and removal works end to end. The same blind spot kept the `pages_chunks` counter wrong — it counts correctly now.

### Quality

- **tests:** new `test-chatbot-engine.mjs` — **38 checks** over the shared engine (escalation detection in 8 languages including accentless typing, the «falar com **o** suporte» article trap and false positives like «quero falar com o instrutor»; the handoff reply-scan; the LINKS/handoff guidance; the page-content reading with stubbed settings, including the 10-minute cache and negative intents); tsc 0; eslint clean on touched files; i18n audit 0 missing (no new keys); mail-basic 1,289; deep-links 23/23; cert + invoice + idcard PDF suites green; production build OK.

## [v2.161.0] — 2026-11-02

*Lote DV–DZ: live classes independent · push always on · important notifications (email + Discord) · design/responsiveness pass · legacy link rescue*

### Added

- **email: DY — scheduling a live class now emails every enrolled student.** The branded email goes out in each student's language (course, lesson title, date and time, CTA to the Live page) when the instructor creates a live lesson with a future date or changes its date — re-saves with the same date never re-send. Respects the «email off» preference, stays silent without SMTP, capped at 300 recipients per live.
- **discord: DY — the community hears about live classes too.** A scheduled live on a published course posts «Aula ao vivo agendada» with the course, the date (UTC) and the course link; new toggle «Lives agendadas» in Settings → Discord (on by default for new installs). Same transition guard as email: only new dates announce.
- **email: DY — path certificates gained their branded email.** Course certificates have emailed the student since the beginning; the PATH certificate (fee-based, issued from the path page) now sends the same kind of email with the path title and the verification code.
- **ui: DX — 44px touch targets on touch screens.** On `pointer: coarse` devices (phones/tablets) buttons, inputs, selects and textareas get the platform-standard minimum touch height; desktop is pixel-identical. Switches gain a larger invisible hit area.
- **ui: DX — the course catalogue enters with animation.** Catalogue cards now use the same IntersectionObserver reveal with a small stagger as the home page; the «load more» batch animates in when it arrives.

### Changed

- **android: DW — push notifications are ALWAYS ON.** Push doesn't need user permission — it is enabled by default and cannot be disabled. The server fan-out (`sendPushAll`) no longer reads the old `push_off` preference: every registered device receives push (multichannel events, weekly digests, calendar reminders, admin sends, release announcements). The Settings row became a static «Always on» badge (the email preference keeps its switch), and the profile push card auto-subscribes the device — no enable/disable buttons anymore; if the browser blocks notifications it says so honestly. The browser's one-time permission prompt (web only) is the OS's, not the platform's.
- **classroom: DV — live classes leave the lessons list.** The curriculum, sequential progression, prev/next, drip scheduling, module progress and the quiz gates now count ONLY normal lessons; live lessons are accessed independently. The sidebar gains a stacked «Ao vivo» shortcut with the number of scheduled lives, leading to the Live page (countdown, Google Calendar, Jitsi room). A live lesson still opens directly when navigated from the Live page — the unlock guard no longer bounces it to the first open lesson.

### Fixed

- **api/backend: DV — 100% progress was unreachable in courses with live lessons.** The server-side enrollment recalculation counted live lessons in the total while the classroom (correctly) never requires completing them; now the total excludes `lesson_type = 'live'`, so the final test gate, the completion emails and the certificate request work as expected.
- **navigation: DZ — legacy `/n<slug>` shared links are rescued.** Links shared between v2.157 and v2.160 carried the dead `/n<slug>` prefix and landed on the 404; the not-found page now redirects that exact shape to the real post (`/nbem-vindo` → `/post/bem-vindo`). Every link already in the wild starts working.

### Quality

- **tests:** `test-mail-basic` grew to **1,289 checks** (the 2 new email events ×8 languages: key parity, non-empty fields, placeholder consistency); i18n audit 0 missing (5 new keys ×8); tsc 0; eslint clean on touched files (1 pre-existing warning); deep-links 23/23; cert + invoice + idcard PDF suites green; production build OK.

## [v2.160.0] — 2026-10-31

*Lote DU: shared links carry the real route and the real origin — `/post/<slug>` instead of the dead `/n<slug>`, and `siteOrigin()` instead of the WebView's localhost*

### Fixed

- **navigation: DU — the shared link is the REAL link.** The report: «se o link verdadeiro é /post/bem-vindo, o link partilhado fica /nbem-vindo e via app vira https://localhost/nbem-vindo». Two faults in one line. (1) The post share built `/n<slug>` — a stale route prefix that leads nowhere; the post's JSON-LD `mainEntityOfPage` pointed to the same dead address. Both now build `/post/<slug>`, the route that actually exists. (2) Every shared URL used `window.location.origin`, which inside the native WebView (Android Capacitor, Electron) is `localhost`, not production. The new `siteOrigin()` (in `app-shell.ts`) returns the production API base inside the app bundle, production on local dev, the current origin on the real site, and `NEXT_PUBLIC_SITE_URL` on the server — and every share/QR point now goes through it: post share + post JSON-LD, course share (`/c/<slug>`), certificate share, the QR inside «my certificates», the printable/print-page QRs and the PDF preview QRs (course and path), the web PDF generator (`cert-download`), the member card share + its QR (`/u/<handle>`), the certificate design preview, and the Discord interactions endpoint shown in admin settings. The OAuth web branch is untouched (the app has its own InAppBrowser flow).

### Quality

- **tests:** tsc 0; eslint clean on touched files (the single warning is the pre-existing OAuth `location.assign`, untouched); i18n untouched (no new strings); production build OK.

## [v2.159.0] — 2026-10-31

*Lote DK–DT: automatic emails for 4 more specific actions · the END of duplicate notification emails · Discord grows — public announcements for learning paths and store materials, `/lms trilhas` + `/lms materiais`, weekly courses counter*

### Added

- **email: DK — the inviter receives the «invite accepted» email.** When someone signs up with a referral code, the inviter earned +50 points and got the in-app bell — but no email. Now `notifyReferralBonus` (called from the signup route right after the bonus) sends the branded email in the inviter's language: who joined, the +50 points and the link to the referrals page. Silent when SMTP is off; respects the «email off» preference; never blocks the signup.
- **email: DL — the instructor receives the student's new question.** A new `lesson_qa` row emails the course instructor (in their language): who asked, in which course, with a direct link to the lesson. The bell existed since v2.50 (`qaNotifyInstructor`) — the email was the missing half. Self-questions skip; the student's «answer received» email keeps its own path.
- **email: DM — the student receives the graded assignment with the result.** When a submission is graded (status or grade present, transition-guarded so re-saves don't re-send), the student gets a branded email with the work title, the grade and the link to their assignments page — replacing the generic fan-out copy with a real milestone email.
- **email: DN — the institution owner receives the join request.** A pending `institution_members` insert (never a self-owned or owner-role row) emails the institution's owner: the candidate's name, the institution and the link to the members manager. The bell existed; the email now matches it.
- **notifications: DQ — Discord announces published learning paths.** The public family grows (v2.101 rule kept): a `learning_paths` row reaching `published` (insert or update transition — re-publishes never repeat) posts an embed with the description, the number of courses in the path, the level and the sequential note, linking to the paths area. Toggle «Trilhas publicadas» in Settings → Discord, translated ×8; ON by default for new installs.
- **notifications: DR — Discord announces store materials.** A `materials` row reaching `approved` (same transition guard) posts the store news: title, description, price (or 🆓) and type, linking to the materials area. Toggle «Materiais aprovados na loja» translated ×8; ON by default for new installs.
- **discord: DS — the weekly digest counts courses published in the week.** `collectPlatformWeeklyStats` gains `weekCourses` (published courses created in the last 7 days); the field lands in the Discord digest embed AND in the team's weekly email.
- **discord: DT — `/lms trilhas` + `/lms materiais`.** Two new public subcommands: the latest 5 published paths (level, sequential note, short description) and the latest 5 approved store materials (price or free); the help embed and the admin's step-by-step guide (step 6) list them, translated ×8. The interactions endpoint picks them up automatically (generic dispatch).

### Changed

- **email: DP — notification emails respect the «email off» preference.** The preference that kept users out of fan-out emails since v2.136 (AE) now ALSO governs the branded per-event emails: all 40 contact lookups inside `notifyDataEvent` go through `getNotifContact`, which returns null when `preferences.email_off` is set. Pure transactionals (password reset, welcome) don't pass there and always flow.

### Fixed

- **email: DO — the END of duplicate notification emails.** About a dozen events delivered TWO emails to the same person: the branded one from `notifyDataEvent` AND the generic fan-out copy triggered by the in-app bell (`emailOn` considered those tables «uncovered»): enrollments (student AND instructor), certificates (both), messages (throttled branded + always-generic bell), withdrawals, graded assignments, KYC decisions, institution join/decision, materials moderation, material purchases, partner ads, partnership activation, team linking and path enrollments. Tables that own a branded email are now excluded from the generic fan-out (`NOTIF_BRANDED` set in `emailOn`) — ONE email per event; the bell and the push keep flowing exactly as before.

### Quality

- **tests:** new `scripts/test-mail-basic.mjs` — **1,193 checks**: the 8 languages carry exactly the same keys, every entry has non-empty subject/title/body/cta, placeholders are consistent per event across languages, the 4 new events carry their variables (`name`/`subject`/`grade`), and no broken braces survive; i18n audit **0 missing** (4 new keys ×8 + `dis.step6` rewritten ×8); tsc 0; eslint clean on touched files (1 pre-existing warning); cert + invoice PDF suites pass; production build OK.

## [v2.158.0] — 2026-10-30

*Lote CZ–DJ: the app opens shared https links on the RIGHT page (verified Android App Links) · the whole platform gets LIGHTER on mobile — initial JS drops 3.18 → 1.72 MB (−46%) with per-area lazy chunks and per-language dictionaries · lite mode toggle · boot failsafe · read-cache dedupe*

### Added

- **android: DA — verified Android App Links.** `/.well-known/assetlinks.json` is now served on the site with the SHA-256 fingerprint of the real release signing certificate (extracted from the published APK; the keystore lives in the hub's secrets, stable until 2053), and the https intent-filter flips to `android:autoVerify="true"` in the Capacitor patch — Android verifies the association and opens `https://carsailms.vercel.app/…` DIRECTLY in the app, no chooser. The custom `carsailms://` scheme keeps working unchanged.
- **ui: DI — Lite mode.** A toggle in the appearance dialog («Modo leve») turns off heavy animations and effects platform-wide: the three.js hero scene unloads live, CSS transitions/animations collapse to instant, spinners keep spinning (progress must stay visible). The preference is applied by the theme-init script before first paint (no flash), stored on the device, and translated ×8 — made for phones on slow networks.

### Changed

- **i18n: DJ — dictionaries per language.** All 8 languages (~1.7 MB of translations) shipped in EVERY page's initial JavaScript. Now only PT (the fallback) is eager; the other 7 live in their own chunks and load on demand (saved language, `?lang=` or the profile preference), with the UI re-rendering when the chunk arrives — server pages (`/status?lang=de`, `/press`, `/t/[id]`) keep the full dictionaries for SSR. The root error/not-found boundaries read the live record (already registered in a normal session) and fall back to PT. **Initial JS: 3.18 → 1.72 MB (−46%)**, verified on the served HTML.
- **performance: DB — lazy route chunks per area.** The app root imported EVERY view eagerly (~29k lines: admin 5.7k, student, instructor, organisation, partner, …), so a phone downloaded all of it before painting the landing. Public landing/auth and maintenance stay eager; every area becomes a `React.lazy` chunk behind a single `<Loading/>` Suspense fallback; the sidebar NAV constants moved to a light `views/nav-config.tsx` module (importing them from the view files re-pulled the whole area).
- **performance: DC — the 11-family font stylesheet stops blocking first paint.** The Google Fonts CSS (11 families — the product's font picker) loaded as a blocking `<link rel=stylesheet>`; now it preloads and swaps via `media="print"` → `all` on load, with a `<noscript>` fallback.
- **performance: DG — read cache dedupes identical view calls.** Mounting a page fired the SAME `api.view` 2–4× (stats widgets, lists, counters) — redundant trips on mobile data. Identical calls within 8 s now share one promise (in-flight or resolved); ANY mutation or auth change clears the cache, so nothing goes stale. Errors are never cached.
- **performance: DE — 30 s pollers skip ticks while the page is hidden.** The header and area-shell notification pollers (and any future 30 s interval) check `document.hidden` before each tick — no battery or data wasted in the background; the next tick after returning to the app refreshes.
- **performance: DD — non-critical boot work runs at idle.** Native push (FCM) registration and cosmetics loading move to `requestIdleCallback` (1.5 s fallback) — they no longer compete with the first paint on phones. Deep-link handlers stay early (feature correctness).
- **performance: DH — Google Fonts served cache-first by the service worker.** The fonts CSS + woff2 files get their own SW cache (`carsai-fonts-v1`): the second visit is instant even on a cold page load, and text renders offline. Cleared with the other caches on activation.

### Fixed

- **deep links: CZ — shared https links now open the app on the RIGHT page.** The report: «Clicando link e abrindo no app, não vai diretamente naquela página». The parser only accepted the custom `carsailms://` schemes and REJECTED `https://carsailms.vercel.app/course/x?id=1`, so `appUrlOpen`/`getLaunchUrl` parsed to null and a link opened in the app landed on the home screen. The production origin is now on a closed allow-list and converts to the internal route (pathname + query, including the nested `?link=carsailms://…` fallback); any other origin is still rejected; cold-start navigation uses `replace` so the native back button lands home instead of replaying the link. 23 new parser checks cover the https forms and the old guards (`scripts/test-deep-links.mjs`).
- **boot: DF — the startup overlay can never wall the app.** The full-screen boot overlay waited on `sessionLoaded` with no ceiling — a hung DB/network meant a covered page forever. A 10 s failsafe fades it out regardless; the UI stays reactive and paints the session when the answer finally arrives.

### Quality

- **i18n:** audit **0 missing** (4 new keys ×8: `th.lite`, `th.liteHint`); the audit script knows the per-language dictionary modules.
- **tests:** `test-deep-links` 23/23 (https allow-list, nested fallback, evil origins, `..` escapes, legacy schemes); cert + invoice PDF suites pass; id-card PDF 112/112; tsc 0; eslint clean on touched files (1 pre-existing warning); production build OK — initial JS measured 3.18 → 1.72 MB on the served HTML, per-area chunks (admin 1.7 MB, student, instructor…) load on demand.

## [v2.157.0] — 2026-10-30

*Lote CP–CY: the «Recommended» badge stops crushing the download header · blog reading time, relative dates, sharing, copy-code, JSON-LD · the catalogue remembers your filters · skip-to-content + lazy images · arrow-key download tabs*

### Added

- **blog: CQ — estimated reading time.** Blog cards and the post page show the estimated reading time next to the comments count and the date («6 min read»): words of the rich text ÷ 200, minimum 1, tags stripped before counting. A quick way to decide «do I read this now or save it?» — honest, computed locally, no extra requests.
- **blog: CW — relative dates with real `<time>` tags.** «3 d ago» replaces the raw date on cards, the post header and every comment (up to 30 days; beyond that, the absolute date returns). Hovering shows the full date; the machine-readable `dateTime` attribute stays for search engines and readers.
- **blog: CR — share the post, WhatsApp-first.** A stacked «Share» button under the post title: on phones the Web Share API opens the native sheet (WhatsApp right there); on desktop it copies the link AND opens WhatsApp Web with the localised message ready («Worth reading: {title} on Carsai Academy! See here: {url}»). Cancellations stay silent — same pattern as the course and certificate sharing.
- **blog: CT — «Copy code» button on code blocks.** Posts that embed `<pre>` code blocks (rich content) gain a small copy button in the corner of each block: one tap puts the exact code on the clipboard (the button itself is excluded from the copy), flashes «Copied» and quietly returns. Logical `inset-inline-end` positioning keeps it correct in RTL Arabic too.
- **courses: CV — the catalogue remembers your filters.** Search, level and sort on the course catalogue are stored locally and restored on the next visit (the category already lived in the URL, `?cat=`, and stays shareable). A «Clear filters» button appears whenever anything is active — restored or chosen — so a remembered search can never trap a visitor.
- **seo: CY — JSON-LD Article on every post.** The post detail page injects a `schema.org/Article` block into the head (headline, author, dates, canonical `/n<slug>` URL, publisher) while the post is open and removes it when the route changes — search engines get structured data even though the app is a SPA.
- **accessibility: CS — skip-to-content link.** The first focusable element of EVERY page (public and area shells) is a translated «Skip to content» link, invisible until keyboard focus, that jumps straight to the main content (`#carsai-main`) — keyboard and screen-reader users no longer tab through the whole header on every page.

### Changed

- **performance: CU — images below the fold load lazily.** Course cards (`CourseThumb`) and blog cards (`B64Image`) now render with `loading="lazy"` + `decoding="async"`; everything above the fold (hero, first cards, post cover) stays eager so the LCP is untouched. The brand-marquee and ad images already were lazy.

### Fixed

- **updates: CP — the «Recommended» badge no longer wraps the name/version letter by letter.** On the download page, the long «Recommended for your system» pill had `shrink-0 nowrap` while the name/version block could shrink freely — with the badge present, the block collapsed to one character per line (the exact report: «nome, versão e outras coisas dão wrap letra a letra»). The badge text is compact now («Recommended», full sentence kept as tooltip), the row wraps (`flex-wrap`), and the text block has a minimum width — the badge drops to its own line instead of crushing anything, on every width and language.

### Quality

- **i18n:** audit **0 missing** (10 new keys ×8 languages: `bl.minRead`, `bl.share`, `bl.shareText`, `bl.relNow`, `bl.relMin`, `bl.relH`, `bl.relD`, `c.skipContent`, `c.copyCode`, `co.clearFilters`; the download page's inline strings gain the compact badge label ×8 with the long sentence as tooltip); tsc 0; eslint clean on touched files (1 pre-existing warning); cert + invoice PDF tests pass; production build OK.

## [v2.156.0] — 2026-10-30

*Lote CB–CO: the footer wave is back (only the ripples died) · heavy animations desktop-only · interactive three.js hero · the download page becomes TABS with previous versions · a fully component-based changelog*

### Added

- **ui: CB — the WAVY SHAPE of the footer boundary is back.** The earlier «remove the small ripples from the footer» was executed too literally: the whole wave was deleted and the footer became a flat, hard edge. Now a SINGLE soft static wave (page-colour cut-out, SVG fill only — no animation, no teeth, no orange layer) crowns the dark footer again on both directions, exactly the boundary shape that was meant to stay; the small animated ripples stay gone as requested. Zero cost: one SVG path.
- **ui: CC — heavy decorative animations now run on DESKTOP only.** The infinite decorative loops (rising bubbles, floats, hop, spin, breathe, wiggle) stop below 1024px — on the phone they render STATIC (battery/GPU savings on the Android app) and the parallax of the home hero stops listening to scroll entirely, clearing its transforms live if the screen class changes. Light animations (page transitions, reveal-on-scroll, micro-interactions) run everywhere as always; the brand marquee turns into a scrollable row on mobile so no logo is lost without the loop (`data-marquee` hook in the CSS).
- **ui: CD — interactive three.js scene in the hero (desktop).** The home hero gains a floating swarm of brand-coloured shapes (icosahedron, torus, box, octahedron, torus knot — orange/rose/bone palette) that REACTS to the pointer: the group steers gently towards the cursor and the shapes tilt, on top of the existing content (pointer-events-none, everything stays clickable). three.js loads through a DYNAMIC import decided by `matchMedia('(min-width: 1024px)')` — the phone bundle never downloads it — and the scene is engineered as a background: alpha renderer, DPR capped at 1.75, primitive geometries only, total pause when the hero leaves the screen (IntersectionObserver) or the tab hides, a single static frame under `prefers-reduced-motion`, and a full `dispose()` on unmount. If WebGL is unavailable the hero simply stays as it was.
- **community: CF — search inside the lesson Q&A.** Panels with more than 3 questions gain a search field (accent-insensitive, same technique as the FAQ) covering question, answer and asker name without reloading; the counter shows «found/total» while filtering and an honest «No question matches your search» replaces the list when nothing matches.
- **certificates: CG — add the certificate to LinkedIn.** Every card in «My certificates» gains a stacked «Add to LinkedIn» button that opens LinkedIn's certification form ALREADY FILLED (course title, organisation and the public verification link `/verify/<serial>`, issue month/year) — one tap and the certificate lives on the profile too.
- **courses: CH — share the course, WhatsApp-first.** The course page gains a stacked «Share this course» button: the Web Share API opens the native sheet on phones (WhatsApp right there), the desktop copies the link and opens WhatsApp Web with the localised message ready («I'm taking {course} on Carsai Academy! Check it out: {url}»). Cancellations stay silent.
- **quizzes: CI — «My grades», the student's own report card.** The gradebook was the instructor's; the student had no single place with THEIR results. The new «My grades» page (nav entry included) lists the BEST result per test, grouped by course, with the test type (final/periodic/exercise chips), the passing minimum, the number of attempts, the last submission date and a green/amber pass state; each course block carries a «Continue learning» shortcut. Backed by the new `my_grades` view (best score + tries per quiz from `quiz_attempts` 'graded', honest empty list when there are none).
- **ui: CJ — global banner written by the admin.** Settings gains a banner editor (message + optional «show until» date): the message appears at the TOP of every public page and every authenticated area, with a dismiss button whose choice is stored per-message in localStorage (a NEW message reappears, an expired one never shows). SSR-safe — no ghost banner on first paint.
- **quizzes: CK — printable quiz sheet with the answer key.** The quiz builder gains a «Printable sheet» button that opens a print window with the CURRENT editor state (no need to save first): numbered questions, A–D options when they exist, dotted answer lines for short answers, name/class/date fields, and the ANSWER KEY in its own page-broken section at the end — classrooms offline can take the test on paper.
- **updates: CN+CO — the download page becomes TABS, each tab with its system info and space for PREVIOUS VERSIONS.** The three side-by-side system cards give way to a tab bar (Android / Windows / Linux, official icons, the recommended-system dot) and a per-tab panel: current version («latest»), the platform's download buttons (stacked, as always), a «How to install» note specific to that system, and a **Previous versions** section listing the last releases that carry a file for that platform (up to 5, version + date + size, stacked download buttons). The backend backs it: `/api/app-version` now returns `releases` (last 8 hub releases with assets classified by kind, 5-min server cache, empty on any failure so nothing breaks) and `/api/app-download` accepts `&tag=vX.Y.Z` to stream a SPECIFIC version's file (strict tag validation, asset resolved inside that release by the same name classifier as the hub workflow).

### Fixed

- **i18n: CL — the grades keys collided with the study-groups keys.** The new «My grades» strings were baptised `gr.*` — the SAME prefix the study-groups page has used since v2.55 (`gr.title`, `gr.empty`). JavaScript object literals keep the LAST duplicate, so the groups page would have shown «My grades» as its title while the duplicate keys also broke the TypeScript build (TS1117 ×16). The grades keys moved to their own `mg.*` namespace across the 3 dictionaries (×8 languages) and the page.
- **docs: CM — the corrupted v2.30.0 header of this changelog (the heading was duplicated on a single line) is fixed by the rewrite below.**

### Quality

- **docs: CM — the ENTIRE changelog rewritten in the component-based format (both languages, 160 versions).** Every entry now opens with its COMPONENT in bold (`**certificados:** …`) and lives under the Keep a Changelog categories Added/Changed/Removed/Fixed/Security/Quality; the heterogeneous old subtitles (Features/Novidades/Technical/Verificação/Correcções…) are normalised, the `feat:`/`fix:`/`chore:` bullet prefixes are gone, and the Format note documents the new commit convention: `type(scope): summary` with the scope being the COMPONENT touched (`feat(certificados): …`), never the version. Retro-tagging classified each of the ~900 historical entries with a keyword map of 30 canonical components (badges, certificates, payments, quizzes, courses, android, desktop, i18n, admin, accounts, live, gamification, notifications, messaging, community, team, search, email, security, performance, updates, calendar, blog, docs & support, AI, accessibility, api/backend, navigation, ui, general).
- **i18n:** i18n audit **0 missing** (30 new keys ×8 languages for the download page, grades, banner, QA search, LinkedIn, share and printable sheet); tsc 0; eslint clean on touched files; production build OK.


## [v2.155.0] — 2026-10-30

*Lote CA: referral code field on signup*

### Added

- **accounts: CA — Type the invite in, not just click it.** — Account creation gains an **optional «Referral code» field**. Until now a referral only worked through the inviter's link (`/auth?tab=register&ref=CRS-XXXXXX`) — if a friend dictated the code over the phone, on WhatsApp or on paper, there was nowhere to enter it. The field sits below the password (stacked layout, as always), accepts the code exactly as shared (`CRS-XXXXXX`, uppercased automatically, non-code characters filtered), and comes **pre-filled when the visitor arrives via an invite link**. While typing, a debounce (600 ms) validates the code in real time: «Checking the code…» → **«Invite applied: Ana»** in green when it exists (the inviter's first name comes back from the server) or a calm amber «Code not found — double-check with whoever shared it» when it doesn't. The bonus rules are unchanged: whoever shared the code earns **+50 points** and the new student starts with **+20** — exactly as if the link had been clicked.
- **accounts: New `check-ref` action on `/api/auth`** — backing the live validation. It answers only whether a code exists and the inviter's FIRST name (no e-mail, no profile details). Anti-enumeration: `CRS-` codes have ~10⁹ combinations and the action is rate-limited to **12 requests/minute/IP** on top of the global auth ceiling (30/5 min) — probing codes is impractical. An empty or missing code answers `{ valid: false }` without touching the database; the whole response is wrapped in try/catch so a legacy schema can never break the signup page.

### Quality

- **i18n:** i18n audit **0 missing** (4 new keys ×8 languages: `au.refField`, `au.refHint`, `au.refChecking`, `au.refBad`; the label reuses the existing `c.optional`); tsc 0; eslint clean on touched files (1 pre-existing warning); production build OK.

## [v2.154.0] — 2026-10-30

*Lote BX–BZ: at-risk students panel · share the certificate (WhatsApp-first) · students CSV export*

### Added

- **courses: BX — «Students needing attention» for instructors.** — The instructor's Students page gains a panel **above the table** that surfaces students at real risk of dropping out, computed ONLY from real signals — no guessing: **«Never started»** = enrolled ≥14 days with 0 completed lessons; **«Stalled»** = had completed lessons but none in the last 21 days; **«Slow»** = enrolled ≥7 days with progress below 25% and no completed lessons. The new `instructor_at_risk` view crosses active enrollments with `lesson_progress` (the last completion IS the last activity — nothing else is assumed), sorts by severity and caps at 50. Each row shows the student, the course, lessons done/total, a progress bar, the days-inactive counter and a colour-coded risk chip; the **«Message»** button opens a conversation with the student in the instructor chat (deep-link `instructor/messages?c=`) — the text is always written by the instructor, nothing is ever sent automatically.
- **certificates: BY — Share the certificate, WhatsApp-first.** — Every card in «My certificates» gains a stacked **Share** button (below «Download certificate», per the standing rule). WhatsApp is the number-one channel in Mozambique and the PALOP, so: when the device offers the **Web Share API** (every modern phone) the native sheet opens with the text and the verification link — WhatsApp is right there; on the desktop the link is **copied and WhatsApp Web opens with the message ready** (`wa.me`). The shared text is localised ×8 («Concluí «{course}» na Carsai Academy! Confirma aqui: {url}») and the link points at the public verification page `/verify/<serial>` — anyone who receives it can confirm the certificate is real. Cancellations stay silent (same behaviour as the member card share).
- **courses: BZ — Students table CSV export.** — The instructor Students page gains an **«Export CSV»** button below the title (stacked, as always) exporting the exact rows on screen — name, e-mail, course, progress, status, enrollment date — with the same BOM + `;` Excel-friendly format used across the platform.

### Quality

- **i18n:** i18n audit **0 missing** (12 new keys ×8 languages); tsc 0; eslint clean on touched files; build OK.

## [v2.153.0] — 2026-10-30

*Lote BU–BW: category descriptions · essentials from public LMS projects · professional history*

### Added

- **courses: BU — Category descriptions, writable at last.** — The category management form only took a NAME while the list below read `c.description` — a field nobody could ever fill. The form gains an optional description textarea (max 500 chars) that now ships in the insert/update payload, and the public course catalog shows the ACTIVE category's description as a caption line under the filters whenever a category is picked.
- **courses: BV — Global error pages, the Next.js official way.** — The app had NO root `not-found.tsx`, `error.tsx` or `global-error.tsx` — dead links fell into the raw platform fallback and a render crash showed the hosting provider's error page. Now a branded **404** carries stacked «Back home» / «Browse courses» buttons, an **error boundary** offers «Try again» (`reset()`), shows the digest for support and logs the error, and a minimal bilingual **global-error** renders its own `html`/`body` when the root layout itself fails. All three read the visitor's language from `carsai_lang` across the 8 languages without the I18nProvider (`global-error` stays bilingual PT/EN static — it loads when everything else has failed).
- **accounts: BV — Password strength meter on signup** — (zxcvbn-inspired, dependency-free — `src/lib/pwd-strength.ts`, ported from the ideas of Dropbox's MIT-licensed estimator). While typing in the register tab a 4-segment colour bar + translated label («Very weak» → «Strong») + up to two improvement hints (length ≥8/≥12, upper/lower mix, digit, symbol, common passwords, sequences, repeats) guide the choice; the common-password list includes real leak tops plus Mozambique-specific guesses. Login stays untouched.
- **admin: BV — Users import by CSV** — (the Moodle «Upload users» essential, adapted). The admin Users page gains **«Import CSV» stacked under «Export CSV»**: download the template (`full_name;email;role;cohort`), pick a file or paste the CSV, and import. The new admin-only `/api/admin-import-users` creates each account (auth user + profile, role validated, default `student`) with a temporary password e-mailed to the person, marks existing accounts «Already existed» (never duplicates), reports per-row status (created / existed / failed) with a summary, honours quoted CSV fields with `;` or `,` separators, is rate-limited and caps at 200 rows.
- **i18n: BW — Professional history: conventional commits + Keep a Changelog.** — Commits follow `type(scope): summary` (feat / fix / refactor / perf / docs / test / build / ci / chore, scope usually the version); both changelogs open with the format note and entries now use **Added / Changed / Removed / Fixed / Quality** categories (v2.152 reformatted as the showcase — older entries keep their narrative format). The new **CONTRIBUTING.md** documents both conventions bilingually, plus the standing project rules (i18n ×8, stacked buttons, validation suite).

### Quality

- **badges:** i18n audit **0 missing** (33 new keys ×8 languages); tsc 0; eslint 0 errors (1 pre-existing warning); `test-cert-pdf` / `test-idcard-pdf` (112) / `test-invoice-pdf` / `test-transcript-pdf` (27) all green; build OK (404 page prerendered).

## [v2.152.0] — 2026-10-30

*Lote BS–BT: the noturno BACK ships in the PDF · pick WHO goes on the badge sheet · a flat footer*

### Added

- **badges: BS — The noturno badge download now carries its BACK side.** — The HTML noturno template always rendered a second face (usage notes, issue/member-since date, member number, contact), but the PDF download produced the FRONT only. In `layout: 'card'` the noturno PDF now comes with **2 pages per member (front + back)**, faithfully mirroring the HTML back: orange header band with the institution name, «Issued»/«Member since» row with the date in orange, the member number in mono, the three numbered usage notes (wrapped manually — `wrapTxt` — since the HTML wraps automatically), and the contact footer above the divider. The A4 3×3 sheet stays front-only (it exists for cutting); other templates keep 1 page per member. No «validity» anywhere (removed in v2.151).
- **badges: BT — Pick WHO goes on the badge sheet.** — The badge dialog's A4 sheet and print took every active member, no questions asked. The dialog now has **member selection**: a checkbox in the corner of every card, a «Who goes on the sheet» block with a live «N / M · selected» counter, and stacked full-width «Select all» / «Clear» buttons (always stacked, per the standing rule). Everything is selected by default; the sheet PDF and the print job carry ONLY the picked members (unselected cards fade to 40% opacity and a `print-hide` rule keeps them out of the paper — the checkbox itself never prints); the per-card single download stays available regardless.

### Removed

- **gamification: Footer waves.** — The public footer's decorative top waves — the page-colour cut-out plus the slow animated orange layer (`carsai-wave-x`, 18s loop) — are gone per the product's request («tire pequenas ondulações no footer»): the footer now starts as a clean flat dark surface, and the orphaned keyframes left the CSS.

### Quality

- **badges:** `test-idcard-pdf` extended to **112 checks** (new: noturno card = exactly 2 pages both with the card-size MediaBox, all three usage notes present, «EMITIDO» on the back, no «VALIDADE», contact in the footer, back exists even without notes (optional labels), azul card still 1 page, noturno A4 sheet still front-only, 2 members = 4 pages, no text outside the card on the back); cert/invoice PDF suites green; tsc 0; eslint clean (1 pre-existing warning); i18n 0 missing (4 new keys ×8); build OK. Visual QA: the noturno front+back card rendered to PNG and inspected — the back mirrors the HTML layout with nothing overlapping.

## [v2.151.0] — 2026-10-30

*Lote BR: the badge download IS the badge · a logo on every template · no more "20261"*

- **BR — The single-badge download is now THE SIZE OF THE CARD.** Downloading one badge (per-row on Users, per-member on Team, the wallet card, the badge dialog) used to produce an **A4 sheet with the card parked in the top-left corner** — the exact complaint: «o documento é muito grande e o crachá só fica no cantinho». The generator gained a `layout: 'card'` mode: the PDF page IS the badge (54×85 mm MediaBox, `153.07×240.94 pt`) with the art filling the whole page — **no sheet header, no generation date, no «Página 1/1», just the badge**, as requested («sem data ou algo do tipo, só crachá»). The A4 3×3 grid (sheet mode) stays for the printable Team grid where cutting guides matter.
- **BR — Every template now draws the logo.** «azul», «coral» and «quartz» only showed the institution logo in some surfaces: azul had a decorative pill instead of a logo (HTML + PDF), coral printed a hardcoded letter «C» box (HTML), quartz had text only (HTML + PDF). All 7 templates now render the real brand logo in the HTML cards AND the PDF — azul's waves carry a centred logo, coral's petrol header shows the logo beside the name, quartz gains a logo next to the institution name. Bonus fidelity: badge logos switched from object-**cover** (which cropped wide logos) to object-**contain**, matching the HTML `InstLogo` behaviour — and the full-size preview's brand logo now survives into every download.
- **BR — The unnamed template got its name back (both pickers).** The badge picker showed the raw key «coral» and the certificate picker the raw key «maputo» (the DEFAULT certificate design!) because `set.id_coral` and `set.cd_maputo` were missing from every dictionary — added ×8 languages (Coral (editorial) / Maputo (Moçambique)…). All 7 badge templates and 8 certificate designs now show proper localised names everywhere.
- **BR — Badge validity is GONE.** The «Validade» row printed an incomprehensible «20261» — a string-concat bug (`String(year) + 1` glued the digits instead of adding). Per the product's preference («melhor se não tivesse validade… indefinida/vitalícia»), the validity row was **removed from every role and template**: the badge is lifetime while the account exists. Students now print No. / Cohort (when they have one) / Issued / Contact; everyone else No. / Member since / Contact. The noturno template's back side shows the issue date (students) or «Member since» (other roles) where Validity used to sit.
- **Quality** — `test-idcard-pdf` extended to **99 checks** (new: card-mode MediaBox is the card size for all 7 designs, no page number/sheet header/generation date in card mode, «VALIDADE» absent everywhere, the logo is actually DRAWN in azul and quartz — the `Do` operator with a logo-only XObject); cert/invoice PDF suites green; tsc 0; eslint clean (1 pre-existing warning); i18n 0 missing (2 new keys ×8); build OK. Visual QA: all 7 card PDFs and the azul/quartz sheets rendered to PNG and inspected — logos land correctly, nothing overlaps, cards fill the page.

## [v2.150.0] — 2026-10-30

*Lote BP–BQ: the Team page becomes the members' home · a specific cargo on the badge · account ↔ member association*

- **BP — The Team page is now THE members' management page.** The product settled the architecture: the **Users page follows the ACCOUNT role** (student, instructor, admin) and the **Team page serves the project MEMBERS**. The badge-template strip and the all-accounts badge dialog left the Users page for the Team page — which now carries the design strip (7 templates, thumbnails, full-size preview per design, instant persistence to `site_settings.idcard_design`), a «ID cards» button opening the printable grid with ONLY the ACTIVE team members, and a full-width «Download» button on each member card (stacked below the content, as always; inactive members can't download). The Users page keeps the per-row badge download — each account is still a platform member and its badge follows the ACCOUNT role — and gains a role filter (All / Students / Instructors / Admins with live counts).
- **BP — A specific cargo for project members, on the badge.** `BadgeMember` gains `cargo` (fed from `team_members.role_title`); when present, the badge's role pill shows the REAL cargo — e.g. «Coordenadora Pedagógica» — instead of the generic «Project team» label, while the violet role tone keeps the function identifiable at a glance. The full-size preview demonstrates the rule: switching to «Project team» now shows a sample specific cargo (`set.previewCargo` ×8). The PDF generator flows the cargo through untouched — preview == download.
- **BP — An account can be linked to a team member.** `team_members.user_id` (mirroring `partners.user_id`): the Team edit dialog gains a «Conta associada» picker over all accounts (`users_lite`, with a "no linked account" option), the member card shows the linked account beside its contacts, and the badge falls back to the linked account's e-mail when the member has none. The schema ships idempotent (`alter table team_members add column if not exists user_id`) plus a standalone migration file under `supabase/migracoes/`; the column is whitelisted in the data API's payload filter and the tolerant-write fallback keeps older schemas safe.
- **BQ — The association is announced, inside and out.** Linking an account fires an in-app bell + push notification («Fazes parte da equipa do projecto 🎉», with the cargo) and a `team_now` e-mail ×8 languages pointing to the About page — only on insert or when the linked account actually CHANGES (no spam on unrelated edits). On the public About page, a member with a linked account gains a «public profile» shortcut that opens `/u/<username>` next to the social icons (resolved via a best-effort profiles lookup).
- **Quality** — `test-idcard-pdf` extended to **78 checks** (new: a specific cargo prints on the pill, the generic «Project team» label survives without cargo, the violet tone stays with a specific cargo); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) green; tsc 0; eslint clean on touched files (1 pre-existing warning); i18n 0 missing (2 new keys ×8); build OK.

## [v2.149.0] — 2026-10-29

*Lote BM–BN: badges change CONTENT by role · the brand logo reaches the previews · buttons stacked, as always*

- **BM — The badge's information now differs by role.** v2.148 gave the badges role COLOURS; role-specific INFORMATION is required as well — the cohort line belongs to the student alone. The info rows are now decided by ONE shared function (`badgeRowsFor` in `idcard-designs.ts`) used by BOTH the HTML components and the PDF generator: **students** print No. / **Cohort (only when they have one)** / Issued / Contact / Validity; **instructors, institution owners and the project team** print No. / **Member since** / Contact / Validity — the cohort line NEVER prints for them even if the record carries one. The «noturno» template shows the cohort as the small line under the role pill (students only) and picks «Issued» vs «Member since» for its second row; every other template re-flows its grid/rows to keep four rows filled (a student without a cohort now shows Validity instead of a hole). New translated label `orgAcc.bSince` ×8 («Membro desde» / «Member since» / «Miembro desde» / «Membre depuis» / «Mitglied seit» / «عضو منذ» / «Mwanachama tangu» / «加入于»).
- **BO — The logo finally appears in the badge previews.** Previews and platform-issued badges only looked at `settings.logo_base64` — EMPTY unless an admin uploads a custom logo — so the full-size preview, the admin badge dialog and the digital member card all showed the initials box instead of the Carsai logo («Não vejo logo nas crachás (prévias)»). The new `useBrandLogo` hook resolves the REAL brand (custom upload → transparent `/logo.png`, fetched once, cached module-wide) and feeds the preview dialog, the admin Users strip/dialog/per-row downloads and the wallet card; the HTML cards keep the alpha chroma-key and PDFs now embed the transparent logo with a real SMask even with no upload.
- **BN — Buttons stacked, as always.** The badge surfaces still had buttons side by side: the badge dialog's «Download PDF» + «Print» shared one row, the wallet card's Share / Download / Print trio shared another, the full-size preview's role switcher was a horizontal chip row, and the Users page header put «ID cards» + «Export CSV» beside the search. All are now VERTICAL stacks — full-width buttons one below the other, the search on its own row, and the badge-template strip's button below its title.
- **Quality** — `test-idcard-pdf` extended to **75 checks** (new: an instructor never prints «TURMA» even with a cohort, prints «MEMBRO DESDE» + contact + validity and never «EMITIDO»; a student without a cohort prints «EMITIDO» and never «MEMBRO DESDE»; grafite/quartz honour the rule); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) green; tsc 0; eslint clean on touched files; i18n 0 missing (1 new key + 1 reworded key ×8); build OK. Visual QA: azul/noturno/quartz/vinho sheets rendered with a 4-member role mix (student with and without cohort, instructor, project team) and inspected — each role shows its own information set, nothing overflows.

## [v2.148.0] — 2026-10-29

*Lote BK–BL: templates live on the management pages · badges differ by role · no more ghost "Turma"*

- **BK — The design pickers left Settings for good.** The certificate-frame and badge-template choosers used to live in Admin → Settings → Overview — sandwiched between payment-method/fee/withdrawal settings, exactly where the product complained they didn't belong ("why are they in payment methods instead of something like visual?"). They now live ONLY where the work happens: **certificate designs on the Certificates management page** (the strip was already there — it now also carries the «View full size» preview eye per design) and **badge templates on the Users management page** — a new visible strip with real thumbnails, per-design preview dialog, and on-the-spot persistence to `site_settings.idcard_design`, next to the existing «ID cards» dialog button. Both Settings blocks were removed outright (no orphan "Visual" tab needed). The Settings→Overview preview states moved with their pickers.
- **BL — Badges differ by role, at last.** Every one of the 7 badge templates now renders a **role pill** whose colour identifies the member's function across BOTH the HTML components and the downloaded PDF (shared palette in `idcard-designs.ts`): **student = blue** (#2563EB), **instructor/manager = teal** (#0D9488), **institution owner = amber** (#B45309), **project team (admin) = violet** (#7C3AED). The teal template tints its skewed role band with the role tone; the others swap the plain role text for a filled pill (white text on the role colour, centred or left-aligned to match each template). Admins' badges and member cards now say **«Equipa do projecto»** (project team) instead of the generic admin/student labels — new key `orgAcc.roleTeam` ×8 languages, reused by the self-service member card (`my-card`). The full-size preview dialog gained **role switcher buttons** (student/instructor/project team) so admins can SEE the colour difference before picking a template.
- **«Turma» only when it exists.** The cohort line on badges showed «Turma: —» for everyone outside institution-managed cohorts, prompting "what is turma, are there classes on the platform?". The field now appears ONLY when the member actually has a cohort (institution student accounts keep it); grids/rows re-flow to fill the gap on all 7 HTML templates and in the PDF. The preview sample member ships without a cohort. Bonus consistency fix: the HTML card labels (N.º/Turma/Emitido/Contacto/Validade/Matrícula) were hardcoded Portuguese — they now use the same translated labels the PDF always used (all 8 languages).
- **Quality** — `test-idcard-pdf` extended to **66 checks** (new: role-pill colours asserted per tone in the PDF stream, «TURMA» label absent without cohort and present with it, teal role-band tone, all 7 designs still green); `test-cert-pdf`, `test-invoice-pdf`, `test-transcript-pdf` (27) all green; tsc 0; eslint clean on every touched file; i18n audit 0 missing (1 new key + 2 reworded keys ×8); build OK. Visual QA: azul/teal/quartz sheets rendered to PNG and inspected — pills readable on all three, teal band takes the violet/blue tones cleanly.

## [v2.147.0] — 2026-10-29

*Lote BH–BJ: document fidelity + logos without white boxes + badges within reach*

- **BH — The certificate PDF is now what the preview shows.** The downloaded certificate had real geometry bugs the picker thumbnails didn't: the «Maputo» inner coral line only drew the TOP and RIGHT edges and simply stopped mid-air at the bottom-right corner (the product complaint: lines that "seem to go from one point to another end halfway"). The inner rectangle is now CLOSED on all four margins. The **QR code shrank from 70 pt to 52 pt** and moved to the bottom-left column next to the issue date/serial — it no longer stomped the closing formula ("E, para constar aos devidos fins…"), which it overlapped on every design, and no longer floats over the watermark. The QR caption is margin-aligned (centering it under the small QR pushed it off the page edge). The header **logo is now the transparent PNG** (`/logo.png`; the print JPG remains only as a fallback) instead of a white-boxed JPEG.
- **BI — Logo transparency everywhere, dark design finally gets its logo.** The «Noite dourada» (dark) and «Ondas» designs used to OMIT the logo entirely because the JPEG was born for white paper — a white box on dark paper was worse. Now the palette carries a white variant (`/brand/logo-white.png`, transparent) drawn with a real PDF `/SMask`: noite shows the white logo, ondas shows the colour one, and no design ships a white rectangle behind the brand. **Uploaded logos get chroma-keyed**: the new `src/lib/logo-alpha.ts` processes the institution logo in the browser — near-white pixels become transparent with a soft feather (colour-distance keyed, so light yellows survive) — feeding both the HTML cards (the `bg-white/90` chip is gone from every badge header) and the badge PDF (new `logoAlpha` input embedded with SMask, preferred over the flattened JPEG).
- **BJ — Badge downloads within reach (and users ↔ members tied together).** The template picker and download existed but only inside the badge dialog. Now there are FOUR entry points sharing one implementation (`downloadBadgePdfOne`): ① a **per-row ID-card button on the admin Users table** — every user IS a platform member, one click downloads that person's card (crachá) in the platform-chosen template without opening any dialog; ② a **per-row download on the institution members page** for active members (the `institution_members.user_id` link ties accounts to members); ③ the member's **own digital card dialog** gained «Download» (PDF, A4, one card, platform branding) next to Share and Print; ④ the existing dialog keeps the grid + picker. Bonus fix: an **admin's badge no longer says "Student"** — the role mapper now knows `admin`. The my-card dialog now carries the real platform brand (site name + logo from settings) instead of a hardcoded constant.
- **Picker thumbnails = exact PDF geometry.** `CertDesignThumb` was a loose CSS approximation (the «diagonal» thumb showed full-height bands while the PDF cuts them at 200 pt with an eco at the bottom-left). Every certificate thumbnail is now an **SVG with the exact coordinates of the PDF frame functions** (same viewBox 841.89×595.28, same colours, same curves) — the selector shows precisely what gets downloaded.
- **Quality** — `test-cert-pdf` updated and green: night/waves now assert the white/colour logo (`cm /ImLogo Do Q`), Maputo asserts the closed coral rectangle, the QR caption asserts its new margin-aligned position, `/SMask` count is now 3 (logo + 2 stamps); `test-idcard-pdf` 60/60, `test-invoice-pdf` and `test-transcript-pdf` (27) untouched and green; tsc 0, eslint 0 errors (1 pre-existing warning), i18n 0 missing (reused keys — no new strings), build OK. Visual QA: all 8 certificate designs re-rendered to PNG and inspected (frames complete, QR balanced, logos blending on dark and light papers).

## [v2.146.0] — 2026-10-29

*Lote BF–BG: bigger document catalogue — 8 certificate designs · 7 badge templates (incl. Maputo + Coral)*

- **Maputo is the new default frame** — `DEFAULT_CERT_DESIGN` moved from «aurora» to the new **«Maputo»** (commit e3c4cb5): an editorial terracotta/petrol frame with a Mozambican signature — petrol bar on the base, terracotta edge + coral fillet on the left, corner geometry, thin coral inner line, sand-tinted maps; honoured by the browser PDF, server route, previews and print (platforms with `certificate_design` saved keep their choice).
- **Per-member badge download** (commit 0334108): every card in the badge dialog grid now has its own **«Download»** button producing a one-card A4 PDF (`cracha-<nome>.pdf`) through the same dependency-free generator; keys `orgAcc.badgeDownload`/`badgeDownloadOk` ×8.
- **BF — Two new certificate designs (catalogue reaches 8)**: the platform frame catalogue gains the two looks admins asked for most. **«Classic»** — the formal diploma of always: double frame (2.4 pt navy outline + 0.8 pt gold fillet), navy/gold double diamonds on the four corners and gold diamonds closing the middle of each margin, navy ink with gold accents, both maps (Mozambique + Africa) in their own warm-grey tint, watermark and logo kept. **«Capulana»** — Mozambican identity on paper: top and bottom bands of alternating terracotta/brown triangles over cream (capulana-fabric grammar, 42 pt, golden fillet on the inner edge), dark-brown ink with terracotta accents, both maps kept. Both work everywhere at once — in-browser PDF (cert-download reads the store), server route (reads site_settings), «View full size» preview and print; the per-course motif keeps applying on top.
- **BG — Two new badge templates (catalogue reaches 7)**: the ID-card catalogue grows in the same spirit. **«Coral»** — petrol header with coral tile, coral-ringed photo, coral footer band — rendered in the HTML components and mirrored in the A4 PDF. **«Wine»** — classic institutional: burgundy header band with logo + site, gold gradient hairline, centred photo with gold ring, name/role centred, data rows with dotted separators, white footer with burgundy rule. **«Quartz»** — modern minimal: dark left bar with an orange tip, photo in the top-right corner, left-aligned typography with an orange rule over the name, hairline data rows, quiet centred footer. Both render in the THREE surfaces with one implementation each: the HTML components (badge dialog, institution area, digital member card, full-size preview) and the A4 3×3 PDF generator (new geometry mirrored: wine header + gold fillet, dotted separators via PDF dash arrays, quartz side bar + corner photo with centred initials at the new 244 px axis). The pickers (admin members page, admin certificates page, Settings → Overview) are catalog-driven — they picked up the new entries with zero code, grids re-balanced for 7/6 items.
- **Quality** — `test-cert-pdf` extended to all 8 designs (frame signatures, map counts, anti-overflow invariants) 100% PASS; `test-idcard-pdf` extended to all 7 templates — 60/60 checks (A4 portrait, 9-per-page pagination, JPEG photos, initials fallback, no text outside the page) including the two new templates; i18n +7 keys ×8 languages (`set.cd_maputo`, `set.cd_classico`, `set.cd_capulana`, `set.id_coral`, `set.id_vinho`, `set.id_quartz`, `orgAcc.badgeDownload`/`badgeDownloadOk`); README PT+EN (catalogue sizes), ROADMAP PT+EN (Lote BF–BG), CHANGELOG ×2 — tsc 0, eslint 0 errors (1 pre-existing warning), i18n 0 missing, build OK.

## [v2.145.0] — 2026-10-29

*Lote BB–BE: grouped sidebars · complete activity audit · complete automatic e-mails · badge/certificate download + template picker on the members pages*

- **BB — Sidebars grouped by category**: the five area sidebars (student, instructor, admin, organisation, partner) now render their items GROUPED under section headers — `AreaNavItem` gained an optional `group` (i18n key) and `AreaShell` renders one section per consecutive group with a small uppercase label (items without a group keep the old flat look for small areas). The admin sidebar (~48 pages) is organised in 9 sections (Main, Users, Courses & content, Certificates & merit, Community, Finance, Partnerships & store, Support & communication, System); the student area in 5 (Main, Learning, Community, Rewards, Account & system); instructor in 6 (Main, Teaching, Students, Finance, Community, Account); organisation and partner follow the same pattern. 16 new `navg.*` keys ×8 languages. Active-item highlight, the mobile offcanvas and the footer actions are untouched.
- **BC — Complete activity logs**: every IMPORTANT mutation through the generic `/api/data` route now lands in `activity_logs` automatically — a universal `logMutation` hook fires after each successful insert/upsert/update/delete for a 40-table whitelist (courses, lessons, quizzes, enrolments, payments, certificates, profiles, categories, coupons, shop, materials, learning paths, site settings, team, KYC, institutions, withdrawals, tickets…). High-frequency tables (lesson heartbeats, messages, notification reads, streaks, ratings) stay OUT by design. The detail line shows the row identity (title/name/serial) and, on updates, the status transition (`pending → published`) or the changed fields (max 6). Account creation is logged at signup (`account.created`). The admin Logs page gains a free-text search, action-family chips (courses., payments., …), a live counter and CSV export — the audit is now complete AND navigable.
- **BD — Complete automatic e-mails**: 19 new notification events join the transactional flow, all translated ×8 languages in the new dependency-free `src/lib/mail-basic.ts` (subject/title/body/CTA per event): question answered (student), identity verification approved/declined, institution membership approved/declined, seller material approved/declined, material purchase heads-up (seller) + ready-to-download (buyer), partner ad approved/declined, partnership activated, learning-path enrolment confirmed, badge unlocked, support ticket resolved, account role changed (with the role name localised), account suspended/reactivated, and course completed congratulations. Plus: e-mails the flow was missing entirely — **accounts created by the admin now get the welcome e-mail**, user replies on a ticket reach the support team's inbox, and the **public contact form finally delivers the message**: the form now opens an anonymous ticket (visitors without a session can contact the platform) and posts the message body as the first ticket reply — previously the body was silently discarded. All guarded by the existing SMTP switches and per-user e-mail preference.
- **BE — Download + template choice on the members pages (badges AND certificates)**: the badge dialog (institution area) gains a **template picker with real thumbnails** (session-local there) and a **«Download PDF»** button producing a REAL A4 sheet — 3×3 grid of 54×85 mm cards per page through the new dependency-free `src/lib/idcard-pdf.ts`, which mirrors the four HTML templates faithfully (same waves via bezier sampling, same palettes with pre-blended opacities, circular photo clipped with `W n`, initials fallback, cover-crop photos, translated labels). Avatar JPEGs embed directly; PNGs convert via canvas in the browser. On the **admin members page (Utilizadores)** a new «ID cards» button opens the SAME dialog branded with the platform identity, and the template choice there is PERSISTED to the platform (`site_settings.idcard_design`). On **admin Certificates** a template strip with the five certificate designs saves `site_settings.certificate_design` on the spot, and every issued certificate row gains a **PDF** button (the same public attachment route the student uses — native shells download via the DownloadListener). New `scripts/test-idcard-pdf.mjs`: 36 checks (A4 portrait, pagination 9/page, the four designs, real JPEG embedding, off-page invariants, initials-only fallback) — 100% PASS.
- i18n: 28 new keys ×8 languages (navg.*, orgAcc.b*/badges*, ad.logsSearch). README (EN+PT) updated (grouped sidebars, audit, e-mails, badge/certificate download); ROADMAP (EN+PT) gained the Lote BB–BE section. tsc 0; ESLint 0 errors (1 pre-existing warning); i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; test-transcript-pdf 100% (27); test-idcard-pdf 100% (36, new); production build OK.

## [v2.144.0] — 2026-10-29

*Lote AY–BA: digital member card · academic transcript PDF · full-size design previews*

- **AY — Digital member card («My member card»)**: every member now has a personal ID card on their dashboard (student and instructor). It uses the SAME four badge templates the institution area prints (the admin-picked `site_settings.idcard_design`), rendered from the profile in memory: photo or initials, full name, role, badge number (`MZ-XXX-XXXX`, now a shared `src/lib/idbadge.ts` module used by client and server), member-since and validity. The dialog shows the card at full size plus a **QR code linking to the public profile** (`/u/<username>`), with **Share** (Web Share API, clipboard fallback) and **Print** (dedicated pass — the card alone on paper at 54×85 mm). `ProfileLite` now carries `created_at` (the auth API already returned the full row).
- **AZ — Academic transcript PDF (self-service, private)**: the student Certificates page gains **«Transcript (PDF)»** — after the shared document-language picker it downloads a paginated A4 transcript listing EVERY enrolment: course, status (completed / in progress), final grade (`16,5/20` format), certificate serial and issue date, plus a summary block (completed / in progress / certificates) with the public-profile QR. Unlike certificates (public by serial) this document is PRIVATE: the new `GET /api/transcript/pdf` requires a session (web cookie or native Bearer, same scheme as /api/export), joins enrolments + courses + certificates server-side (latest certificate wins per course) and renders through the new dependency-free `src/lib/transcript-pdf.ts` (same hand-rolled core as invoice/certificate, WinAnsi, labels ×6 Latin languages in doc-labels, watermark + logo, orange brand rule, repeated table header on every page, «Page X/Y» footer). Downloads are always authenticated fetches (blob → object URL on web, data-URL → native Downloads in the apps). New `scripts/test-transcript-pdf.mjs`: 27 checks (pagination 22+28+10, repeated header, translated labels, grade formatting, off-page invariants, empty state, watermark, QR-only URL) — 100% PASS.
- **BA — Full-size design previews in Settings**: every certificate design and badge template in Configurações → Visão geral now has a **«View full size»** action. Certificate designs preview the REAL PDF built in the browser with sample data (the design being previewed — what you see is what you print) inside the dialog, with a sample-PDF download; badge templates render the REAL card components with a sample member. No more choosing blind from thumbnails.
- i18n: 20 new keys ×8 languages (mc.*, st.transcript*, set.preview*). README (EN+PT) updated (member card + transcript bullet); ROADMAP (EN+PT) gained the Lote AY–BA section. tsc 0; ESLint 0 errors (2 pre-existing warnings); i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; test-transcript-pdf 100% (27 checks); production build OK (`/api/transcript/pdf` present).

## [v2.143.0] — 2026-10-28

*Lote AU–AX: marketing shelved · hero with fixed space · 5 certificate designs · member ID cards (badges)*

- **AU — Marketing folder removed from the repository (user request: «deixe de lado a parte de marketing, pode até apagar»)**: the whole `marketing/` folder (banners, posters, both documentation PDFs and the committed HTML sources), the `make-banners.py` / `make-brand.py` / `make-posters.py` / `brand_css.py` / `doc_kit.py` / `doc_part1-3.py` / `doc-diagrams.py` / `make-doc-plataforma.py` / `make-doc-tecnica.py` regeneration scripts and the leftover video files were deleted (~32 MB out of the repo). The README (EN+PT) no longer advertises the kit; the public /press media kit page remains a platform feature (it lives in the app, not in the folder). The repo is the product again — no marketing cargo.
- **AV — Hero with FIXED space for the rotating phrases**: the landing h1 no longer changes height while the typewriter erases a phrase or a shorter one comes in. An invisible sizer span (same width, font-size, weight and leading as the real heading) measures ALL phrases × the ACTIVE display font (the fonts dance every ⅓ s and each one wraps differently) and pins the h1 `min-height` to the maximum — re-measured on font change and on window resize (the text-4xl→text-6xl breakpoint), never during typing. «Só deixe espaço que cabe» — space for the longest phrase, permanently reserved.
- **AW — Certificate DESIGNS (frames) — admin picks one for the whole platform**: five frame designs now exist behind the same body layout (name, course box, chips, signatures, stamps, QR, side maps all unchanged): **aurora** (the current modern rounded orange ring — the default), **esmeralda** (green gradient diagonal stripes on the top-left and bottom-right corners + navy bottom bar, emerald accents and light-green course box), **noite** (near-black paper with double gold waves top and bottom, rows of gold dots, a gold medal with red ribbons top-right — light ink, gold maps, the watermark and JPEG logo suppressed, QR on a white plate for scannability), **ondas** (shallow blue wave bands top and bottom + a gold laurel medal on the left margin — the Mozambique map yields its place to the medal) and **diagonal** (navy/gray/blue geometric blocks on the right edge with a bottom-left echo + a serrated crown badge bottom-right that replaces the round seal; the Africa map yields to the blocks). The admin picks the design in **Configurações → Visão geral → «Desenho do certificado»** with CSS mini-previews of each frame; the choice is stored in `site_settings.certificate_design` and honoured EVERYWHERE: the in-browser PDF generator reads it from the loaded settings, the server download route (`/api/certificates/pdf`) reads it straight from the database, and the print page (which previews the real PDF) follows automatically. The per-course motif selector stays as it was — this new choice is platform-wide. The test suite now generates all five designs and asserts body integrity, off-page invariants and per-design signatures (100% PASS).
- **AX — Member ID cards (crachás) with 4 templates — same «admin picks» model**: the institution area's student-accounts panel gains **«Crachás»**: a printable dialog renders an ID card (54×85 mm badge ratio) for every ACTIVE member — institution name + logo (or initials), photo (avatar or initials fallback), full name, role (student/instructor/owner), cohort, badge number (`MZ-XXX-XXXX`, stable from the member id), issue date and validity — in one of four templates inspired by professional badge designs: **azul** (blue waves, circular photo, two-column data grid, blue footer), **teal** (teal header with logo, diagonal-cut name and role bands), **grafite** (dark graphite header with the photo inside, orange waves at the base, matrícula/validity rows) and **noturno** (black card with orange waves — plus a BACK side with validity and three numbered instructions: wear it visibly, report loss immediately, return it when leaving). The admin picks the platform template in **Configurações → «Crachás de membros»** (with mini-previews; `site_settings.idcard_design`), and the institution prints via a dedicated `print-idcards` CSS pass (only the card grid hits the paper, exact 54×85 mm with colour-exact printing).
- Housekeeping: the legacy untracked `src/app/page.tsx` (a Sep-era duplicate of the catch-all root) and `src/app/sitemap.ts` (duplicate of the tracked `sitemap.xml/route.ts`) were removed — they collided with the real routes and broke `next build` locally; the eslint config now ignores `scripts/**` (local-only utility scripts, including one legacy file with a broken encoding). `tsconfig` excludes the untracked `src/lib/db.ts` Prisma leftover from the type check.
- i18n: 22 new keys ×8 languages (set.certDesign*, set.cd_*, set.idcard*, set.id_*, orgAcc.badges*, orgAcc.badgeBack*, orgAcc.roleStudent). README (EN+PT) updated (marketing bullet removed, certificate-design + badge features added); ROADMAP (EN+PT) gained the Lote AU–AX section. tsc 0; ESLint 0 errors (1 pre-existing warning); i18n 0 missing; test-cert-pdf 100% (now covering the 5 designs); test-invoice-pdf 100%; production build OK.

## [v2.142.0] — 2026-10-28

### Added

- **payments: Institutional hero & site description (user request: professional tone, no pricing/payment talk)** — : the landing hero and every site description now speak the platform's real ambition — global education rooted in Mozambique and the PALOP community. The new headline «Formação de excelência, de Moçambique para o mundo» rotates through institutional phrases (knowledge that crosses borders · the digital school of the PALOP community · technology serving education); the subtitle replaces the old price/payment pitch with the institutional presentation (certified courses, qualified instructors, technology built for Mozambique, the PALOP community and the world). The third "why" card traded «Local payments» for **«Feita para África, aberta ao mundo»** (Globe icon) — payments remain documented where they belong (payments pages, docs, FAQ), never in the institutional pitch. The footer description, `layout.tsx` metadata (title/description/OG/Twitter/keywords now include PALOP) and `manifest.json` follow the same voice. All copy ×8 languages; the course-detail bullet that reused the payments label now uses the new «Works on mobile and desktop» key.
- **docs & support:** Footer gains «Platform status» (Support) and «Press» (Platform) links to the two new real routes; both pages ship canonical + OG metadata.

### Changed

- **certificates: AR — Public status page (`/status`)** — : a real SSR route — the institutional trust signal every serious platform has. Overall status banner (operational/degraded with a pulsing dot), the four system components (website & web app, API, database with the server-measured latency in ms, native apps), the current version and the platform's public statistics (courses, students, certificates) from the `public_stats` view. A tiny client island re-runs the public `/api/health` check every 60 seconds without reloading (stable hydration, first update only after load). Fully public, no personal data, ×8 languages via `?lang=`/Accept-Language, linked from the footer's Support column and listed in the sitemap.
- **certificates: AS — Press & media kit (`/press`)** — : the official brand page for journalists, partners and institutions — the institutional boilerplate (short, quotable, and long) in all 8 languages, a fact sheet (8 languages, QR-verifiable certificates, full offline mode + native Android app, Mozambique/PALOP focus with global reach, dedicated instructor & institution areas), downloadable official assets (logo, white/black variants, OG banner, 512 icon) with one click, the official colour palette (Laranja Carsai #F97316, Vermelho #DC2626, Noite #0C0A09, Branco) with usage rules, and the press contact e-mail read from the live settings. Linked from the footer's Platform column and listed in the sitemap.

### Removed

- **courses: AT — Structured data (SEO)** — : `FAQPage` JSON-LD is now injected on the public FAQ with the 21 questions/answers of the active language (updated live on language change, removed on unmount) — FAQ answers become eligible for rich results; `BreadcrumbList` JSON-LD (Início → Cursos/Blog → item) added to the SSR course and blog pages alongside the existing Course/Article markup.

### Quality

- **payments:** i18n: 40 new keys ×8 languages (sts.*, prs.*, n.status, n.press, co.mobile) + updated hero/description keys. README (EN+PT) updated; ROADMAP (EN+PT) gained the Lote AR–AT section. tsc 0; ESLint 0 errors (4 pre-existing warnings); i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK (/status and /press present).

## [v2.141.0] — 2026-10-28

### Added

- **certificates: NEW — Complete platform documentation** — (`marketing/carsailms-documentacao-completa.pdf`, A4, 28 pages, 26 chapters): the explanatory, detailed user guide the technical doc never aimed to be — every page and every flow of the platform, written from a full code audit (three parallel research passes over all views, i18n dicts and API routes): account creation and login with 2FA/recovery codes; every public page; catalog + course detail; enrolment and ALL payment paths (M-Pesa/e-Mola push, Stripe/PayPal redirect, manual proof, coupons, VIP/quota/merit rules); the classroom (all six lesson types, sandboxed HTML reader, offline saves, drip locks, Q&A, notebook, study-time heartbeats); tests/assignments/rubrics; certificates (fee rules, 80% quiz average, weighted grade, serial + public QR verification); gamification (exact point values, streak milestones, weekly challenges, podiums); student dashboard/offline/apps; the full instructor journey (KYC step-by-step, course editor field by field, lesson types, syllabus import, AI import, duplication/backup, quiz builder + question bank, gradebook, bulk enrolment, reports/CSV); earnings & withdrawals (exact commission table, minimums, methods, request flow); the institution area; a complete admin tour (all 45 panels + the 8 settings tabs); internals summary; FAQ; an error-message decoder table and a glossary. Two brand-style flow diagrams (student journey, payment cycle), a clickable TOC with bookmarks, roman/arabic page numbering, cover in the same «Aurora» identity, and `pdf_qa` PASS (fonts embedded, no overflow, consistent page size).

### Changed

- **quizzes: Brand system v2 «Aurora» (banners ×3, rebuilt from scratch)** — : all three banners were redesigned with a proper product-marketing language instead of the old flat glow — deep neutral canvas with aurora gradient fields (orange/rose/violet/blue), fine noise texture and masked gridlines; **Sora** display + Inter body typography; glass cards with layered shadows; and a **CSS-drawn phone mockup showing the real app UI** (greeting, streak pill, course cards with progress, bottom nav). The OG link banner (1200×628) pairs the headline «Aprende hoje, lidera amanhã.» with two floating feature chips beside the phone; the square (1080×1080) adds a stats band (8 idiomas · 3 tipos de teste · 24/7 · QR) with chips flanking the phone; the story (1080×1920) stacks the phone between three glass feature rows, stats and a **real scannable QR code** (qrcode lib) pointing to the platform. All rendered at 2× via Playwright; HTML sources committed under `marketing/_src/brand/`.
- **quizzes: Posters A4 ×2 (rebuilt, vector PDF + PNG @2x)** — : same «Aurora» system at print size (794×1123, exact A4). «Para estudantes»: hero with phone mockup, 2×2 glass feature grid, stats band, «Começa em 3 passos» and a CTA band with the real QR. «Para formadores e instituições»: the revenue split as a first-class visual (a 75/25 gradient bar «Tu — 75% · Plataforma 25%», verified instructor), editor/autograding/gradebook/local-payout feature grid and publish-in-3-steps. Both PDFs are true single-page vectors (html2poster, `pdf_qa` geometry verified 794×1123).

### Removed

- **live: Videos removed** — : the two narrated MP4 commercials and their HTML frame sources were deleted from `marketing/` (files, `make-videos.py`, `_src/video-frames`) — the kit keeps only assets that meet the bar; nothing links to them anymore.

### Quality

- **messaging: Regeneration pipeline committed** — : `scripts/brand_css.py` (shared design tokens + phone mockup + icons), `scripts/make-brand.py` (QR + 3 banners), `scripts/make-posters.py` (2 posters), `scripts/doc-diagrams.py` + `scripts/doc_kit.py` + `scripts/doc_part1-3.py` + `scripts/make-doc-plataforma.py` (the documentation). `marketing/README.md` rewritten as the kit's index with official messages and build commands.
- **desktop:** No application code changed — the six package versions align via bump to keep web/app/desktop in lockstep.

## [v2.140.0] — 2026-10-27

### Added

- **badges: AO — Instructor gradebook (students × quizzes matrix)** — : a new «Gradebook» page in the instructor area (Instructor → Students → Gradebook) turns the flat students list into a real assessment overview. Pick a course and get the full matrix: one row per enrolled student, one column per quiz (kind labelled: lesson exercise / periodic / final), each cell showing the student's BEST score with colour (green = passed the quiz minimum, amber = below it, — = no attempt), plus overall progress bar, accumulated study time (the v2.59 viewing heartbeat, summed server-side from `lesson_progress.time_spent`) and a badge when the course certificate is already issued. The first column is sticky for wide cohorts, the table scrolls horizontally on mobile, and a legend explains the colours. «Export CSV» downloads the same view (name, e-mail, progress %, study minutes, per-quiz scores, attempts, certificate serial) with the platform's UTF-8-BOM `;`-separated convention that opens cleanly in Excel. The data comes from a new server view `instructor_gradebook` (instructor-scoped: it only ever returns courses owned by the caller; admin can audit via `instructor_id`).

### Changed

- **courses: AP — Drip content (scheduled lesson release)** — : courses can now release lessons gradually instead of all at once. Both the instructor editor and the admin course dialog gain **«Scheduled release (days)»** (`courses.drip_days`, 0 = off, the default — nothing changes for existing courses). With N days set, lesson #2 opens N days after the student's ENROLMENT, lesson #3 after 2×N, and so on (the first lesson opens immediately). Enforcement is layered: the **server refuses** to mark a still-closed lesson complete (clear message with the unlock date, staff exempt); the **classroom locks** the sidebar rows with the unlock date as tooltip, replaces the player content with a «Lesson still locked — available from {date}» card, hides «Mark complete» and blocks «Next lesson» until the date arrives. The schema migration is idempotent (`drip_days integer not null default 0` + 0–365 check) and lands with the usual «Repair schema» flow.

### Quality

- **payments:** i18n: 14 new keys ×8 languages (gb.*, co.drip*, st.drip*). README (EN+PT) updated (instructor bullet + course settings); ROADMAP (EN+PT) gained the Lote AO–AP section. tsc 0; ESLint 0 errors (4 pre-existing warnings); i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.139.0] — 2026-10-27

### Changed

- **android: AM — Android back button works (exit at root, back elsewhere)** — : the back handler was Cordova-era code (`deviceready` + `backbutton` DOM events) that never fires under Capacitor — the hardware back fell to the WebView default and felt dead: "it doesn't go back and it doesn't close the app". The app now registers a **deterministic Capacitor `backButton` listener** (`@capacitor/app`, imported on demand): at the root (home/auth) it **exits the app**; with in-session navigation to undo it calls `history.back()` (the router's popstate updates the screen); when the app was cold-started by a deep link (no in-session history) it first returns home — the next back exits. A push-depth counter (`pushState` counts, `replaceState` doesn't, `popstate` returns one) drives the decision. Bonus: the session now revalidates on `appStateChange` (resume), still offline-first.

### Fixed

- **courses: AL — HTML lessons render in a sandboxed iframe (the page can never break again)** — : the inline renderer (`dangerouslySetInnerHTML`) trusted lesson HTML to be well-formed — one unclosed `<div>` swallowed the rest of the page, a pasted `<style>` leaked rules over the whole app, and wide tables still escaped the CSS containment on some content. Lesson text/HTML content now renders inside a **sandboxed `srcDoc` iframe**: malformed markup is auto-closed at the iframe's `</body>` (it physically cannot reach the app page), the inner document has its own viewport + bulletproof responsive CSS (tables in scroll wrappers, images/embeds/videos capped at 100%, `overflow-x` hidden, long words broken), scripts are doubly dead (sanitizer + sandbox without `allow-scripts`), links open in a new tab via `<base target="_blank">`, the height auto-syncs (ResizeObserver + late image loads + short polling + window resize) and the theme (dark mode + look) is mirrored live through resolved CSS variables. Regular `RichContent` remains for short snippets (descriptions, feedback) that can't break the layout.
- **android: AN — Cold start always starts from zero** — : since v2.108 the app saved the last route in localStorage and restored it on boot "to survive process death" — exactly the reported bug: "the app always opens where it stopped, even fully closed, as if onDestroy never happened". The cold-start restore is GONE: a full close now opens the home screen; deep links still land on their target (`appUrlOpen`/`getLaunchUrl`); in-process reloads keep the current route through the URL hash; and a live resume (process alive) never reloads at all — the WebView preserves the page. The same localStorage restore was also the hidden echo inside the back button: going back reached the history entry without a hash and the restore re-applied the SAME route, so the button looked dead — both bugs were one mechanism, both are gone.

### Quality

- **payments:** i18n: no new keys (internal behaviour only). README (EN+PT) updated (student-area bullet: isolated lesson rendering; app notes: back button + fresh cold start). ROADMAP (EN+PT) gained the Lote AL–AN section. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.138.0] — 2026-10-26

### Added

- **admin: AG — 2FA recovery codes** — : the two-factor login now has a way back when the phone is not around. Settings → Security (2FA card) gains **«Recovery codes»**: ten single-use `XXXX-XXXX` codes generated server-side (`crypto.randomBytes`), stored ONLY as SHA-256 hashes in `profiles.preferences.mfa_recovery` (the plaintext leaves the server exactly once), shown in a copy-all dialog with a "shown only once" warning. The login's second step gains a **«No phone? Use a recovery code»** toggle: the input switches to the XXXX-XXXX format, the server normalises (dashes/spaces/case-insensitive), matches the SHA-256 hash against unused codes and marks it used (`used_at`) before issuing the session — a code can never be spent twice. `mfa_status` now reports `recovery_left`, the settings show "X of 10 codes still available", and regenerating replaces every previous hash (a fresh batch invalidates stolen or forgotten ones).
- **accounts: AI — Log out on all devices** — : Settings → Account gains the classic security action: after a danger confirmation it calls GoTrue **`POST /auth/v1/logout?scope=global`** with the user's access token, revoking EVERY refresh token of the account (phone, computer and app), then clears the local session cookie and the native app's stored session. Other devices fall back to the login screen on their next session check.
- **admin: AJ — Change password without e-mail** — : Settings → Account gains **«Change password»** (current + new + repeat). The server verifies the CURRENT password with a real `signInWithPassword` (like the e-mail reset flow), sets the new one via the admin API, and signs out the OTHER sessions (`logout?scope=others`) while keeping this one alive. A wrong current password returns a clear translated error (WRONG_PASSWORD), never a generic failure.
- **accounts: AK — What's new for everyone** — : Settings → About gains a **«What's new»** row + dialog listing the changelog of the latest platform versions (version, date, title, body from `/api/app-version`, up to 10 entries). Previously the changelog was only visible inside the app's update card (installed apps) — now every user on every surface can read what changed.

### Changed

- **certificates: AH — Export my data (self-service portability)** — : Settings → Account → **«Export my data»** downloads a complete JSON file of everything the platform stores about the signed-in account: profile + preferences, enrollments, learning-path enrollments, lesson progress, quiz attempts, course + path certificates, assignment submissions, payments, withdrawals, points, notifications (last 500), posts, forum threads/replies, comments, reviews, wishlist, materials and institution memberships. Each table is pulled best-effort (one failing/renamed table never breaks the file), the rate limit is 5 exports/hour, `mfa_recovery` hashes are stripped from the export (secrets never leave the account even as hashes), and the file downloads as an attachment (`carsailms-meus-dados-YYYY-MM-DD.json`) via blob — working on the web and inside the native apps.

### Quality

- **payments:** i18n: 29 new keys ×8 languages (au.mfaRec*, mfa.rec*, st.pwd*/logoutAll*/export*/whatsNew*). README (EN+PT) gained the «Account & security» bullet; ROADMAP (EN+PT) gained the Lote AG–AK section. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.137.0] — 2026-10-26

### Added

- **payments: SPA login no longer leaks visitor ads into the new session** — : password, 2FA and OAuth sign-ins happen without a page reload, so ad-network scripts injected in the visitor state (that is exactly who ad networks target) kept running afterwards — a VIP who signed in kept seeing ads until closing the tab. Now, when any third-party snippet was already injected during this page load, opening a session reloads the page; the fresh load re-evaluates the audience with the session active, so premium/admin sessions start clean. The app restores the current route after the reload.

### Changed

- **payments: Ad/snippet audience made airtight (premium VIP and admin never see ads)** — : the legacy **Analytics & integrations** box (`custom_head_html`, the field that existed long before the Monetization tab — where early Monetag experiments typically stayed) used to be injected unconditionally on every page for EVERYONE. It now shares the exact monetization audience rule: waits for session + cosmetics store, and never injects for admins or premium (VIP) accounts (`vip_until` in the future). Verification `<meta>`/`<link>` tags keep being served server-side for crawlers, unchanged.
- **ads & partners: Injection dedupe** — : the settings store revalidates in the background and replaces the settings object, which re-triggered the injection effects — the SAME snippet could run twice on one page load (duplicated Monetag/GA). Every head/inline snippet injection is now deduplicated per page load, shared by the analytics box, the ad-network box, the dedicated JS field and the named integrations.

### Fixed

- **courses: HTML lessons (and blog posts) fully responsive — tables first** — : each `<table>` in lesson/post HTML gets a scroll-safe wrapper using a depth-tracking parser instead of the old blind regex: nested tables, malformed markup (missing `</table>`) and `<table>` inside comments no longer produce stray closing divs that broke the page layout. A CSS repair along the way: the rule `.rich-html img[width], .rich-html imgeight]` contained an invalid selector that silently discarded the whole rule (invalid selectors invalidate the entire comma list). On small screens (≤640px) table cells stop forcing `white-space: nowrap`, inline `min-width` (pasted from Word/Notion) is neutralised, and fixed table widths yield to the container — the page never scrolls sideways because of a lesson table. Blog posts containing tables are no longer cut in half by the in-feed ad paragraph splitter (tables render whole, single block), and external ad slots plus internal HTML ads inherit the same containment.

### Quality

- **payments:** i18n: no new keys (internal behaviour only). README (EN+PT) updated (monetization bullets + student-area bullet). tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.136.0] — 2026-10-26

### Added

- **accounts: AC — New-version announcement (cron)** — : daily `/api/cron/release-announce` (04:40 UTC, added to vercel.json) compares the hub-published release meta (`app_release_meta`) against the stored `release_announced_version`; on a new version every active account (suspended excluded) gets ONE in-app notification (batched inserts, cap 2000) + push via `sendPushAll` (cap 500, VAPID/FCM, per-user push-off respected) pointing to /download-app. Deliberately no email — a version notice is light, not transactional. Repeats are impossible: the announced version is stored, so same-day reruns, partial failures and redeploys never double-notify.

### Changed

- **certificates: AA — Certificate final grade weighted by test kind** — (promised since v2.116, delivered now): when a certificate is issued, the weighted average of the BEST attempts is stored on the certificate itself (`certificates.final_grade` column, idempotent) — lesson exercise ×1, periodic ×2, final ×3, so a final test weighs as much as three exercises. The public verification page, the PDF and the student's certificate card show the stored snapshot (the previous live simple average remains as fallback for older certificates); courses without quizzes store no grade and the emission never fails because of it (best-effort). The eligibility rule is unchanged (ALL tests + simple average above 80%).
- **ads & partners: AD — Blog RSS feed (`/feed.xml`)** — : RSS 2.0 with the latest 50 published posts (title, link, description, pubDate, self atom link), served as `application/rss+xml` with a 10-minute cache; discovered by `<link rel="alternate" type="application/rss+xml">` in every page's head. Server-only handler excluded from the native-app static export (same treatment as sitemap/ads.txt — export re-tested, 6.7 MB OK).
- **accounts: AE — Per-user notification preferences** — : Settings (all areas) → Notifications card with two switches — notification email and push — stored in `profiles.preferences` (`email_off`/`push_off`) and honoured SERVER-SIDE at every chokepoint: the multichannel mailer fan-out, `sendPushAll` (web push + FCM), the weekly digest and the inactivity cron. The in-app bell stays always on and transactional email (password recovery, welcome) is never affected.
- **payments: AF — Security headers** — : every web response now carries `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` and `Permissions-Policy: camera=(), geolocation=(), microphone=(self)` (the bot's speech-to-text keeps working). Deliberately WITHOUT a `script-src` CSP — it would break the monetization script injection (Monetag/AdSense/integrations).

### Fixed

- **certificates: AB — Live certificate-motif preview in the editor** — : a shared `CertMotifPreview` renders a mini certificate (double frame, gold dashed ring, corner rosettes, the chosen motif's icon, course title placeholder) under the motif Select in BOTH the instructor and the admin course editor — what you see is what gets printed; «Automatic» is flagged when no fixed motif is selected. Same motif list/art as the real PDF (no new dependencies).

### Quality

- **certificates:** i18n: 8 new keys ×8 languages (preview + notification preferences). README (EN+PT) updated — the Portuguese version also gained the Monetization and Notifications feature bullets that only existed in English. ROADMAP (EN+PT) gained the Lote AA–AF section. Schema: `certificates.final_grade` (idempotent). tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK; app export OK.

## [v2.135.0] — 2026-10-23

### Added

- **payments: More monetization fields (Admin → Settings → Monetization)** — the tab now has dedicated boxes beyond the network snippet: extra **HTML tags** (meta/link/HTML, served server-side in the raw HTML like the network verification tags) and a free-form **JS script** box for ad SDKs the snippet does not cover. A new **Integrations** list registers named integrations (Unity Ads, AppLovin MAX, LevelPlay or any other): name + code + enable switch, each active integration's code runs on the site and in the app. All of it keeps the same audience rule: never for premium (VIP) accounts nor administrators.
- **payments: Ads at specific page points** — instead of the network's default pattern (e.g. Monetag injecting its units anywhere on the page), each ad can now be bound to an exact point: home after the hero, home footer, course catalogue top, course detail top, end of lesson in the classroom and forum top. Each point has a type (HTML, JS or sandboxed iframe rendered via `srcdoc`), an enable switch and its code, rendered by a new `ExternalAdSlot` component mounted exactly at those spots; points without configuration render nothing (no empty space), and premium/admin never trigger them.
- **android: Inactivity emails** — a new daily cron (`/api/cron/inactivity`, 03:20 UTC, added to vercel.json) sends re-engagement emails in the recipient's own language to accounts inactive for 7/14/30/60/90 days (thresholds configurable in Admin → Settings → Email → Inactivity). Activity is measured by a lightweight heartbeat: `GET /api/auth` records `preferences.last_seen_at` in the background (1 h throttle, `after()`, never delays the response; the Android app's refresh path records it too). Anti-spam: each threshold notifies **once per inactivity window** (the highest reached threshold wins — no 7+14+30 cascade on the same day), the record lives in `preferences.inactivity_notified`, and signing in again clears it so the count restarts. Suspended accounts and administrators are excluded, the run is capped at 150 emails/day, and without SMTP the cron answers `smtp_not_configured` instead of failing silently. Off by default.

### Quality

- **payments:** i18n: 27 new keys ×8 languages (advanced monetization + inactivity). README updated with the new monetization fields/specific points and the inactivity emails. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.134.0] — 2026-10-23

### Added

- **search: Sitemap.xml now opens as an organised table** — the sitemap was always valid XML with the right `application/xml` content type, but opening it in a browser showed one long unformatted wall of text. The route (rebuilt as a handler from the same entry builder, one shared source) now declares an XSL stylesheet: browsers render URL, last modification, change frequency and priority in a clean branded table with entry counts, while crawlers keep receiving exactly the same XML they did before. `robots.txt` also gains the missing `Sitemap:` directive (the static file shadowed the dynamic one and had no sitemap line nor the protected paths), so search engines can discover the sitemap on their own.
- **payments: Monetization section (Admin → Settings → Monetization)** — a new tab integrates external monetization platforms without touching code. The ad-network box accepts the exact snippet each platform gives (Monetag, AdSense, any other): verification `<meta>`/`<link>` tags are now served **server-side, in the raw HTML of every page** — crawler-based site verification previously failed because scripts were only injected client-side, in the browser, invisible to verification bots (the reported "couldn't verify the site"). Scripts still execute client-side on top of the server-served tags. An `ads.txt` box publishes its content at `/ads.txt` on the domain. AdMob fields (app ID, banner unit, interstitial unit) for the Android app are read live from `/api/settings` — no redeploy. **Ads never reach premium (VIP) accounts or administrators** on site or app: the ad script injection waits for the session and the shop cosmetics before deciding, and the internal partner ad slots now also skip administrators. The existing «Analytics & integrations» box (custom head HTML) gains the same server-side meta/link treatment.
- **badges: Important notifications now arrive in-app, by push and by email simultaneously** — every automatic notification (direct messages, course published/updated, new lesson, enrollment receipts, certificates, payments, graded work, institution membership, materials, ads, partnerships, donations, withdrawals, KYC) keeps writing the bell notification immediately and additionally dispatches Web Push (VAPID) + FCM (Android) plus a branded email in the recipient's own language, in the background right after the response (never delaying the action that triggered it). Large fan-outs are capped (push 500 recipients, email 60 per event) and the global `notifications_email_enabled` switch also governs these automatic emails. High-frequency, low-stakes events (comments, reviews, quiz results, badges, new submissions) stay in-app + push so inboxes don't fill up; the admin manual broadcast keeps its own per-channel toggles as before.

### Quality

- **payments:** i18n: 15 new keys ×8 languages (Monetization tab). README updated with the sitemap stylesheet, the Monetization section and the multi-channel notifications. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.133.1] — 2026-10-22

### Changed

- **payments: Readable errors instead of JSON parse noise** — saving the site settings (payment methods included) hit a response that was not JSON and the browser surfaced the raw parse error «Unexpected token 'A', "An error o"… is not valid JSON», with no clue about the real problem. Every settings/session call now reads the body as text first and only then tries to parse: a gateway/function failure shows the actual server text (or the HTTP code), and the friendly error path already used by the rest of the API client (v2.59) now also covers `me()`, `settings()` and `saveSettings()`.
- **api/backend: Settings save is now one atomic batch** — the PUT /api/settings handler was writing the whole configuration KEY BY KEY (dozens of sequential queries per save). A slow round-trip chain could exhaust the function time budget; when that happened the platform returned a plain-text error — which the client then failed to parse (the very symptom reported). The handler now validates the size limits as before and writes everything in a single upsert: orders of magnitude faster, atomic (all keys saved or none), with an automatic chunked fallback if a huge payload ever needs it. Partial saves of half the configuration are no longer possible.

### Quality

- **payments:** No database or UI changes; the payment methods editor keeps working exactly the same. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.133.0] — 2026-10-22

### Added

- **courses: Course update notices** — saving a published course now sends an in-app notification («Course updated») to the administration and to every enrolled student, with a direct link to the classroom; the instructor who saves is not notified about their own action. A 10-minute throttle per course keeps repeated saves from generating repeated notices (same pattern as the «new lesson published» fan-out). Approving a new course keeps its public announcement to all users.

### Changed

- **courses: Course edits keep the course live** — in the /api/data route, every save made by the owner of a course whose status was already «published» was forced back to «pending» (the server rewrote `status: published` → `pending` on each update), silently pulling the course out of the public catalogue after any edit until an administrator approved it again. The server now reads the current status before writing: an already published course stays published when edited; only the FIRST publication (draft/pending/rejected) still goes to pending for administrator approval. Deliberately unpublishing (saving as draft) and the whole first-approval flow remain unchanged.
- **courses: Sitemap completed** — /sitemap.xml already existed and was referenced in robots.txt, but community content was missing: it now also lists the forum index (/forum), every visible forum topic (/forum/<id>), the trainer profile pages (/t/<id>, matching the SSR page's role filter) with their public /u/<username> profiles, and the app download page (/download-app). Static pages, courses, posts and learning paths remain as before, all with hreflang alternates for the 8 languages.

### Quality

- **payments:** i18n: new key `in.courseUpdated` ×8 languages (course updated toast). README updated with the full sitemap coverage and the new course edit behaviour. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.132.0] — 2026-10-22

### Changed

- **quizzes: Admin: the test builder now has «Test type» and «Lesson»** — the admin only managed course/title/passing score; it now loads the lessons of all courses and receives the same selectors as the instructor: type (lesson exercise, periodic, final), the attached lesson (exercise) and «available after lesson» (periodic). Saving syncs the lesson link like the instructor does: detaches the test from any previous lesson and, for exercises, turns the chosen lesson into a quiz lesson; opening an existing test restores the saved type and lesson.

### Fixed

- **courses: Fixed the «Cannot coerce the result to a single JSON object» error when saving a test** — in the /api/data route, EVERY update operation ended with `.select().single()`: when the update matched 0 rows (e.g., the step that detaches the previous lesson of a brand-new test with no lesson yet), PostgREST returned the PGRST116 error and the whole save aborted. Updates now use `.maybeSingle()`: 0 rows returns `data: null` without error (the update still applies), 1 row returns the row, multiple rows still fail as before. The fix is global — it covers every screen and table making conditional updates (deleting a test also performed this update and could fail the same way).

### Quality

- **payments:** i18n: no new keys (reuses existing qz.kind/qz.lesson/qz.lessonPick/qz.afterLesson ×8 languages). tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.131.1] — 2026-10-22

### Changed

- **general:** A sweep of the whole codebase confirms no other Select in the project is left without a trigger.

### Fixed

- **courses: Fixed: the test builder dropdowns did not open** — in the test creation/editing dialog (under Assessments), the fields «Test course», «Test type», «Lesson» and «Available after lesson» showed only the label and the hint line, with no clickable control: the four Select components were missing `SelectTrigger`, the element that opens the options list in Radix UI — the list never appeared and nothing could be chosen (course, type or lesson). Each field now has the visible trigger with the current selection and its own placeholders («Pick the test course», «Pick a lesson (optional)», «Right away»).

### Quality

- **payments:** i18n: 1 new key (`qz.lessonPick`) × 8 languages. tsc 0; ESLint 0 errors; i18n 0 missing; test-cert-pdf 100%; test-invoice-pdf 100%; production build OK.

## [v2.131.0] — 2026-10-22

### Removed

- **courses: HIGIENE DE WORDING (regra permanente aplicada a fundo)** — atribuições do estilo «(dono: «…»)» e «pedido do dono» removidas de TODOS os comentários do código (84 ficheiros) e das entradas v2.130.0/v2.128.0 dos dois CHANGELOGs; usos legítimos da palavra como cargo (dono do curso/instituição/grupo, chaves dn.donors) mantidos. Commits e changelogs futuros mantêm wording objectivo.

### Fixed

- **badges: RESPONSIVIDADE GLOBAL (reforço na base)** — Badge (min-w-0 + max-w-full), Button (min-w-0 + max-w-full), Card (min-w-0) e CardTitle (min-w-0 + break-words): texto longo em badges/botões/cards nunca estica grelhas, linhas nem diálogos em ecrãs pequenos. Varredura completa de confirmação: tabelas dentro de contentores de scroll, TabsList com wrap, SelectTrigger/SelectContent limitados ao ecrã, diálogos com w-[calc(100%-2rem)] + max-h dvh + scroll, sidebar w-72 max-w-[85vw], intersticial de anúncios max-w-lg com conteúdo max-h-[68vh] e vídeo max-h-[70vh], sem larguras fixas fora de contentores de scroll.

### Quality

- **certificates: CERTIFICADO MODERNO (PDF + cartões HTML em paridade)** — moldura minimalista ARREDONDADA: anel laranja 2.2pt + filete dourado 0.7pt com cantos em Bézier (sai o guilhoché tracejado e os cantos gravados com losango); QUARTOS-DE-DISCO muito claros nos dois cantos superiores como acento geométrico; BARRA DE GRADIENTE laranja→dourado (30 segmentos, zero dependências) sob o nome da plataforma; subtítulo numa «pill» arredondada; caixa do curso com cantos arredondados; carga horária e nota final em CHIPS dourados; contorno suave arredondado em volta do QR. Mantidos: mapas de Moçambique e de África de lado, marca d'água do logo, carimbos oficiais, selo, secção de assinaturas, frase formal e QR de verificação. Cartões HTML do curso e da trilha em paridade; test-cert-pdf v2.131 valida anel, discos, gradiente (início/fim exactos), pill, chips e os invariantes de Bézier/linha dentro da página.
- **payments:** Validação: tsc 0; ESLint 0 erros (4 warnings antigos); i18n 0 em falta; test-cert-pdf 100% (v2.131); test-invoice-pdf 100%; build de produção OK.

## [v2.130.0] — 2026-10-21

### Changed

- **i18n: CHANGELOG dentro do app** — a rota /api/app-version passa a devolver `changelog` (as últimas 3 entradas de CHANGELOG.md, que viaja no bundle serverless via outputFileTracingIncludes); a página /download-app ganhou a secção «Novidades da versão» (8 idiomas) e o diálogo de actualização das Configurações (app instalada) mostra as novidades por baixo do botão de download.
- **quizzes: IA de testes lê o curso inteiro** — /api/quiz-gen aceita `course_id`: carrega a descrição do curso e TODAS as aulas (título + descrição, até 80) e monta o contexto para o provedor IA, com instruções para basear cada pergunta nesse material real, distribuídas pelas aulas. O construtor de testes envia o curso automaticamente (o diálogo indica «A IA vai ler a descrição do curso…»); o tema/foco continua opcional.
- **certificates: REGRA DOS TESTES PARA O CERTIFICADO** — quando o curso tem testes (quizzes), o estudante tem de os fazer TODOS e ter média (melhores tentativas) acima de 80% (8 valores em 10); cursos sem testes mantêm a elegibilidade normal. Aplicado no SERVIDOR em 3 pontos: checkout da taxa (bloqueia ANTES de pagar), emissão grátis via /api/data e defesa extra na aprovação do pagamento (ensureCertificateForPayment) — a emissão manual pelo staff continua permitida por decisão. A UI do estudante mostra o requisito no cartão do certificado (média actual, testes em falta X/Y), desactiva o botão enquanto não cumprir e passa a emitir automaticamente (curso sem taxa) quando a regra fica cumprida DEPOIS da conclusão das aulas.
- **api/backend: README do repo de app (carsailms-app) simplificado** — reescrito via API para um formato enxuto focado na app.

### Quality

- **payments:** i18n: 4 chaves novas × 8 idiomas (upd.whatsNew, cert.testsReq, cert.testsMissing, cert.testsAvg, qb.aiCtx). tsc 0; ESLint 0 erros; i18n 0 em falta; test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.129.1] — 2026-10-21

### Changed

- **certificates: Termo 9 (Certificados) e FAQ «Recebo certificado no final?»** — passa a informar que o certificado, embora emitido automaticamente quando o estudante conclui as aulas obrigatórias e atinge a pontuação mínima, só fica disponível para download em PDF após o pagamento de uma taxa definida. Texto actualizado nas 8 línguas.
- **payments: Mensagem de demonstração** — (conversa exemplo do modo demo) alinhada com a mesma política: sem necessidade de documentos; disponibilidade após o pagamento da taxa definida.
- **certificates: README (EN + PT)** — a secção Certificados passa a mencionar a emissão na conclusão e a disponibilização após pagamento da taxa (referência ao Termo 9).

### Removed

- **i18n: Termo 13 (Lei Aplicável e Resolução de Disputas)** — o foro deixa de ser fixado na Cidade de Maputo: as disputas, não resolvidas por diálogo com o suporte, ficam submetidas aos tribunais competentes do distrito ou da província onde o utilizador residir, ou seja, o foro mais próximo da sua localidade. Texto actualizado nas 8 línguas (pt/en/es/fr/de/ar/sw/zh); na tradução árabe corrigidos dois erros pré-existentes na mesma frase («قوانيم»→«قوانين», «الحقوغير»→«الحقوق غير») e na chinesa foi removida a palavra inglesa «competent» que tinha ficado no meio da frase.

### Quality

- **updates: bun.lock** — concluída a actualização iniciada na v2.129.0: lockfile alinhado com o package.json (saída de @prisma/client e prisma; eslint 10.13.0).
- **payments:** Sem alterações de código, ecrãs ou fluxos: tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.129.0] — 2026-10-20

### Removed

- **api/backend: Prisma removido (código morto do scaffold)** — src/lib/db.ts e prisma/ (schema sqlite) não tinham NENHUM importador no projeto (a persistência usa Supabase + PostgreSQL directo via db-url): saíram as dependências @prisma/client e prisma, o postinstall «prisma generate», os scripts db:*, o passo «Gerar cliente Prisma» do CI e as entradas do dependabot/labeler — instalação mais leve na Vercel/CI/hub e fim do risco documentado «prisma 7 quebra o generate/schema».

### Fixed

- **android: Dependências actualizadas dentro da faixa semver** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 e eslint 10.13.0 (actualização de ferramenta; o erro de parsing do ESLint já resolvido na 2.128.1 com a renomeação do script python). Os majors conhecidos continuam ignorados com motivo registado no dependabot.yml (Capacitor 8 — peer conflict no npm install que já quebrou CI/Vercel na v2.117/v2.118; lucide-react 1.x — removeu ícones de marca; recharts 3 — muda a API do chart.tsx; react-day-picker 10 — muda ClassNames; react-resizable-panels 4; TypeScript 7 — não suportado pelo ts-eslint).
- **payments: ROADMAP (PT + EN) a zero itens abertos** — varredura completa: Linux AppImage/deb ×4 e «Reportar»/denúncias ×4 marcados como ENTREGUES com evidência (v2.84.0 e v2.61–2.63; re-verificado em /api/app-version); moderação IA do Q&A e importação de sílabas com IA creditadas à v2.90.0; checklist operacional da era v2.51–2.62 encerrada (deploy automático, schema reparado, builds via hub); «Legendas automáticas por IA» e «App iOS» ficam na nova secção «Fila futura (não programado)» SEM caixas abertas; as acções que dependem de credenciais do utilizador (SMTP real, pagamentos live, provedor IA, WebCal, pacote da loja) estão resumidas como «Operacional (fora do código)».

### Quality

- **payments: Sem alterações visíveis na aplicação** — : nenhum ecrã, texto ou fluxo mudou; tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.128.1] — 2026-10-20

### Changed

- **certificates: Fim do polyfill `buffer` no bundle inicial do navegador** — os relatos anteriores de «Module …/next/dist/compiled/buffer/index.js [app-client] … module factory is not available» vinham da cadeia de imports estáticos que arrastava o gerador de PDF para a aplicação inteira: os editores de cursos importavam apenas a LISTA de motivos (`CERT_MOTIFS`) e, com ela, `certificate-pdf` → `pdf-core` → `qrcode` (que exige o polyfill `buffer` do Next). A lista vive agora em `src/lib/cert-motifs.ts` (módulo mínimo, sem dependências) e o gerador de PDF passou a carregar SOB DEMANDA (import dinâmico) nos pontos de uso: factura (pré-visualização + descarga), certificado no navegador (`cert-download.ts`) e QR codes (certificados de cursos e trilhas). O `qrcode`, o `pdf-core` e a fonte manuscrita (~4 MB) saem do arranque e carregam só quando um PDF/QR é gerado de facto.

### Removed

- **courses: Service Worker: caches v3 → v4** — os caches `carsai-*-v3` não mudavam de nome desde a v2.72 e o `activate` só apaga caches com OUTRO nome: acumulavam HTML e chunks de dezenas de versões. HTML antigo servido pelo SW referenciava chunks que a Vercel já podou — a origem dos erros «module factory is not available» e «Encountered a script tag while rendering React component» relatados em versões anteriores (dois sintomas do mesmo desvio entre cache e deploy). A virada para v4 força a limpeza total no primeiro carregamento após esta actualização; as navegações deixam de casar por caminho sem query (`ignoreSearch` removido — /t/abc?lang=pt e /t/abc?lang=de são HTML diferentes).
- **general: Lint: script Python com extensão .mjs renomeado** — `scripts/make-moz-poly.mjs` (shebang python3, gerador do polígono normalizado de Moçambique) passou a `make-moz-poly.py`; o ESLint já não tenta parseá-lo como JavaScript (1 erro de parsing eliminado).

### Quality

- **payments: Sem alterações visíveis** — : nenhum ecrã, texto ou fluxo mudou; tsc 0; ESLint 0 erros; i18n 0 em falta (8 idiomas); test-cert-pdf 100%; test-invoice-pdf 100%; build de produção OK.

## [v2.128.0] — 2026-10-20

### Added

- **android: Paridade no cartão HTML** — novo componente `AfricaMapWatermark` (SVG) na margem direita do cartão de pré-visualização, mesmo desenho/cores do papel; o mapa MZ continua à esquerda. O desenho dos dois mapas no PDF passou por um helper genérico (`mapSideOps`) que aceita uma ou mais silhuetas por mapa.

### Changed

- **certificates: Mapa de ÁFRICA na margem direita do papel** — O certificado ganhou a silhueta do continente (com Madagascar) na margem direita, em paridade com o mapa de Moçambique da esquerda: mesma tinta clara (preenchimento creme ~7% + contorno `#F2D7B8`) e **estrela dourada marcando Moçambique** dentro do continente (a estrela da esquerda marca Maputo). Os dois mapas ficam centrados no mesmo eixo horizontal, sem colidir com o selo, o QR nem as assinaturas.
- **gamification: Fonte de dados nova: `src/lib/africa-map.ts`** — contorno gerado a partir do Natural Earth 110m (feição «Continent: AFRICA» + ilha MADAGASCAR), Douglas-Peucker 0,35° (117 pontos), projecção plate carrée com cos(lat médio) no mesmo espaço normalizado do mapa MZ (máx. 1000, y para baixo). O gerador fica em `scripts/gen-africa-map.mjs` (reprodutível).
- **payments: Painel admin (página inicial/analíticas)** — nos gráficos de barras de receita e matrículas, os rótulos «MM/AA» passam a alternar quando há mais de 8 meses (fim da sobreposição de rótulos em ecrãs estreitos); a responsividade do card «Cursos populares» tinha entrado na v2.124.1 e foi revista — sem outras ocorrências na página.

### Quality

- **quizzes: Nota sobre erro de build reportado (versões anteriores)** — o «Expression expected» em `cert-signatures.tsx` vinha de um comentário que continha `*/` no meio do texto (`-scale-*/`), fechando o comentário antes do fim; o comentário fora reescrito antes do lançamento da v2.127.0 e a versão publicada compila sem erro — nenhuma acção adicional foi necessária.
- **quizzes: Testes** — : `scripts/test-cert-pdf.mjs` actualizado — dois mapas preenchidos, dois contornos, duas estrelas douradas e o mapa de África verificado na margem direita (x > 650); tsc 0; eslint 0; i18n 0 em falta (8 idiomas); build de produção OK.

## [v2.127.0] — 2026-10-20

### Added

- **payments: Carimbos OFICIAIS de volta** — os carimbos circulares oficiais (assets `/brand/stamp-carsaimz.png` e `/brand/stamp-lms.png` de v2.103, com texto em arco, aro duplo e a arte original) substituem os carimbos vectoriais da v2.126 (mantido o desenho original de v2.103). Voltam semi-transparentes sobre as duas assinaturas de direcão, sem inclinação, exactamente como os originais. **Fim do problema do servidorless:** o `sharp` nunca entrava no bundle da Vercel e os PNG saíam invisíveis — agora existe um **decodificador PNG em JavaScript puro** em `pdf-core.ts` (chunks + zlib via `DecompressionStream` + des-filtro Paeth), que corre igual no navegador, no serverless e nos testes, sem dependências nativas.

### Changed

- **general: Marca d'água do logo de volta ao fundo** — o logo preto-e-branco volta ao centro do papel (tinha saído na v2.126); paridade no cartão HTML.
- **ui: Mapa de Moçambique DE LADO** — a silhueta do país sai do centro e fica de pé na margem esquerda, muito clara, com a **estrela dourada em Maputo**; o cartão HTML recebe o mesmo mapa em SVG na mesma posição.
- **general: Moldura clássica elegante** — régua laranja 2,5 pt + filete dourado 0,9 pt + **linha fina tracejada** (textura guilhoché discreta dos diplomas clássicos) + **cantos gravados** (L duplo dourado/laranja com losango âncora). O mesmo desenho no cartão HTML (paridade).
- **accounts:** O mapa de motivos por categoria (`certMotifFor`) mantém-se para os seletores de motivo dos editores; o papel limpo deixa de desenhar medalhões.

### Removed

- **gamification: Fim dos símbolos/círculos** — removidos do papel e do cartão: bandas capulana de peixes e flores, sol-nascentes dos cantos, colunas de losangos, grelha de pontos, medalhões/insígnias da categoria, rabiscos (estrelinhas e losangos). O papel fica limpo, com o **nome do estudante como herói** (modelos modernos analisados: menos ornamento, mais espaço branco).

### Fixed

- **quizzes: Testes** — : `scripts/test-cert-pdf.mjs` reescrito para a v2.127 — carimbos PNG com `/SMask` ×2, marca d'água `ImMark` de volta, 4 cantos gravados, mapa lateral (contorno único), ausência total de capulana/círculos/rabiscos/tinta vectorial, **novo invariante de LINHAS** (nenhum ponto m/l fora da página — apanhou e corrigiu um bug de sinal nos braços dos cantos), anti-raios Bézier mantido, pypdf/pdftoppm OK. tsc 0; eslint 0; i18n 0 em falta; build OK.

## [v2.126.0] — 2026-10-20

### Changed

- **certificates: Carimbos que faltavam: REPARADO a fundo.** — Os carimbos circulares (Carsai Mozambique + Carsai Academy) não apareciam no PDF descarregado nas apps: em produção (serverless) o import dinâmico do `sharp` nunca entrava no bundle e a falha era silenciosa. Agora os carimbos são **100% vectoriais**, desenhados directamente no PDF (anéis duplos, texto em arco «CARSAI MOZAMBIQUE / CERTIFICADO OFICIAL» e «CARSAI ACADEMY / VERIFICADO», estrelas laterais, tinta vermelha semi-transparente, inclinados sobre as assinaturas como um carimbo real). Sem rede, sem `sharp`, sem dependência de assets — o mesmo desenho no navegador e no servidor. Arte central: **silhueta do mapa de Moçambique** no carimbo Carsai Mozambique e **barrete de formatura** no carimbo Carsai Academy.
- **certificates: Mapa de Moçambique como marca de água central** — contorno vectorial do país (fonte aberta, 215 pontos) em tom creme muito claro no fundo do certificado, com **estrela dourada em Maputo**; substitui a marca d'água preto-e-branco do logo (que continua no cabeçalho). O cartão HTML de pré-visualização recebeu o **mesmo mapa em SVG** (polígono partilhado em `src/lib/moz-map.ts`) — paridade total.
- **courses: Ícones da categoria de volta ao fundo** — para além dos dois medalhões que ladeiam o QR, o fundo volta a espalhar o ícone dinâmico da categoria do curso (programação, idiomas/marketing, design, informática, trilhas, etc.) em quatro medalhões claros nas laterais, como nas versões anteriores.

### Removed

- **certificates: Nome do curso garantido no papel (snapshot na emissão)** — se um curso ou trilha for apagado depois de o certificado ser emitido, o PDF e a página de verificação pública passam a mostrar o **título guardado no momento da emissão** (novas colunas `certificates.course_title` / `path_certificates.path_title` no schema; a emissão grava-o automaticamente; a leitura aceita bases antigas sem a coluna e cai para o título ao vivo → snapshot → «—»). Antes, apagar o curso deixava o certificado com «—» no lugar do nome. Em bases existentes, as colunas são criadas pelo botão **Reparar schema** (Ferramenta de BD) ou pelo schema atualizado.
- **ui: Rodapé limpo** — removidas as palavras dos dois cantos do rodapé do PDF («Carsai Academy · documento oficial · verificação digital» e «Carsai Mozambique · CarsaiDev»); no cartão HTML a barra de rodapé saiu e a dica de verificação passou para baixo do código QR. A banda capulana fica sozinha na margem.

### Quality

- **courses:** `scripts/test-cert-pdf.mjs` 100%: dois carimbos vectoriais (`/GSs gs` ×2), texto em arco por caractere, tinta vermelha ≥16 traços, rotação −7°/+6°, mapa preenchido + estrela de Maputo, medalhões laterais, rodapé extinto (`documento oficial`/`CarsaiDev` ausentes), invariante anti-raios (Bézier fora da página = 0, regex agora ignora `cm`); pypdf 1 página A4 paisagem nas variantes curso/trilha/EN; render poppler sem erros de sintaxe.
- **i18n:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta; build de produção OK.

## [v2.125.1] — 2026-10-20

### Fixed

- **certificates: Certificado: «Descarregar» na app devolvia `{"error":"Erro ao gerar o certificado"}` — REPARADO** — . A causa: o gerador do PDF (`certificate-pdf.ts`, `pdf-core.ts`, `doc-labels.ts`) estava marcado com a directiva `'use client'`; a rota de servidor `GET /api/certificates/pdf` (caminho de download das apps) recebia, em vez do código, referências de cliente vazias — qualquer chamada lançava erro e devolvia 500. No navegador o defeito era mascarado porque o PDF é gerado na própria página. A directiva foi removida dos três módulos partilhados; a rota passa a executar o gerador real.
- **updates: Paridade de arte no PDF do servidor** — : sem canvas no Node, os carimbos circulares (Carsai MZ + Carsai Academy) ficavam de fora do PDF descarregado nas apps. Agora os PNG são decodificados com **sharp** (RGB + alfa embutidos como `/FlateDecode` + `/SMask`, mesmo resultado de transparência do navegador) e os carimbos entram em todas as versões do PDF.
- **api/backend: Diagnóstico** — : a falha de geração fica registada nos logs do servidor (`console.error`) — antes um 500 genérico era indistinguível da causa.
- **certificates: Verificação pública mais resistente** — : com a base de dados indisponível/mal configurada, a rota responde **404** controlado («Certificado não encontrado») em vez de 500 sem corpo (o cliente de BD é agora obtido dentro do bloco protegido).

### Quality

- **certificates:** Percurso ponta a ponta validado em produção local (build standalone + REST simulado): `200 OK`, `Content-Disposition: attachment; filename="certificado-<serial>.pdf"`, PDF A4 paisagem com nome do curso, estudante, motivo da categoria, carimbos, QR e assinaturas (pypdf/pdftoppm).
- **i18n:** `scripts/test-cert-pdf.mjs` actualizado: carimbos agora esperados também em Node (checks `/ImStampMz`+`/ImStampLms`, `/SMask`, `/FlateDecode` ×3+) — 100%; tsc 0; eslint 0; auditoria i18n 0 em falta.

## [v2.125.0] — 2026-10-19

### Added

- **certificates: Certificado: download na app Android REPARADO** — o PDF era gerado no navegador como data-URL e a WebView do Android ignorava o clique (nada acontecia). Agora as apps descarregam pela nova rota pública `GET /api/certificates/pdf?serial=…&kind=…&lang=…` (o MESMO PDF, como resposta HTTPS «attachment»): o **DownloadListener nativo** (v2.124.0) entrega ao **DownloadManager** — progresso nas notificações e ficheiro guardado na pasta **Downloads/Carsai Academy/Certificados** do sistema (subpasta nova no patch da MainActivity; os restantes downloads continuam na raiz de Downloads).
- **certificates: Certificado: ARTE CAPULANA MOÇAMBICANA** — (fim dos traços finos) — a moldura em traço fino deu lugar a desenhos SÓLIDOS preenchidos: **bandas capulana contínuas** topo/fundo com **peixes** e **flores de 8 pétalas** alternados (laranja/terracota/dourado) e pontos dourados, **SOL-NASCENTE** com 12 raios sólidos nos 4 cantos, colunas de losangos cheios nas laterais, flor maior no meio do topo e peixe terracota sobre ondas no meio do fundo; os medalhões da categoria ganharam insígnia (disco creme + anel laranja + pontos dourados). O mesmo desenho entrou no cartão HTML (paridade total).

### Changed

- **certificates: Certificado: pré-visualização em branco na app reparada** — a WebView do Android não tem leitor de PDF embutido e o preview em `<iframe>` aparecia vazio (o certificado parecia «sem nome nem curso»); na app o preview passa a ser o cartão HTML completo (nome do estudante, **nome do curso/trilha**, carga, nota, QR, assinaturas e carimbos) — o preview em PDF real continua no site e no desktop.
- **android: Download por plataforma decidido num só sítio** — (`downloadCertPdfSmart`): app Android recente → rota HTTPS (DownloadManager); app Android antiga (≤ 2.123.0, sem listener nativo) → o mesmo URL abre no browser do sistema; desktop (Electron) → guarda em ~/Downloads; no navegador web o PDF continua a ser gerado localmente (custo zero no servidor). A página pública de impressão passa a usar o mesmo caminho (4 botões de download unificados).
- **certificates:** Toast de confirmação do certificado nas apps distinto do do site, em **8 idiomas**, indicando a pasta final (Downloads/Carsai Academy/Certificados).

### Fixed

- **certificates: Correcção de um defecto antigo de renderização** — : o helper de arcos do fundo do certificado emitia pontos de controlo de Bézier em coordenadas locais em vez de absolutas — nos motivos «louros», «megafone», «microfone» e «globo» disparavam **linhas diagonais gigantes** da medalha até aos cantos da página. Agora são arcos circulares verdadeiros (tangentes de Bézier corretas) e o teste ganhou um invariante que proíbe qualquer ponto de Bézier fora da página.

### Quality

- **courses:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta (1 chave `pc.certAppDl` nova × 8 idiomas); `scripts/test-cert-pdf.mjs` 100% (novos checks: bandas capulana, sol-nascente, insígnia, rodapé acima da banda, invariante anti-raios; pypdf 1 página paisagem nas variantes curso/trilha e EN).

## [v2.124.1] — 2026-10-19

### Fixed

- **courses: Analíticas — «Cursos mais populares» responsivo no telemóvel** — : o título do curso era um item flex com `truncate` sem `min-w-0` — o CSS não encolhe um item flex abaixo do seu conteúdo, por isso um título comprido empurrava a linha (e o número de alunos) para fora do card, com scroll horizontal. Agora o título encolhe e corta com «…» e a contagem fica fixa à direita.
- **badges: Mesmo correctivo nos cartões de populares do painel admin e do formador** — (mesmo padrão de barra de progresso) e em **Pagamentos por método** (nome do método longo deixava de empurrar o badge).
- **payments: Notas de gráfico vazio** — (activity/receita sem registos no período) já não transbordam com totais longos — `break-words` nas linhas secundárias.
- **navigation:** Restante página de analíticas revista: cabeçalho com quebra, KPIs em grelha 2→6 colunas, gráficos em contentor responsivo e eixos com rótulos curtos (DD/MM, MM/AA) — sem outras ocorrências do padrão problemático.

### Quality

- **general:** tsc 0 erros; eslint 0 erros; build OK.

## [v2.124.0] — 2026-10-19

### Added

- **android: «Baixar agora» na app Android voltou a funcionar** — : a WebView do Capacitor ignora respostas de download (não tem DownloadListener) — o botão mostrava «Download iniciado» e nada acontecia. A MainActivity da app regista agora um listener que entrega o APK ao **DownloadManager do Android**: progresso na barra de notificações, ficheiro na pasta Downloads (Android 10+) e o **instalador do APK abre automaticamente** quando a descarga termina (nova permissão `REQUEST_INSTALL_PACKAGES` no manifest).

### Changed

- **notifications: Apps já instaladas (≤ 2.123.0) também baixam de verdade** — : nessas versões o download de actualizações passa a abrir no **browser do sistema** (o Chrome mostra o progresso e a notificação de conclusão) em vez de falhar em silêncio — a versão da shell decide o caminho automaticamente ao tocar em «Baixar agora» (diálogo de actualização e Configurações → Sobre).
- **i18n:** Mensagem de confirmação do download revista em 8 idiomas: indica agora onde acompanhar o progresso (notificações do sistema) e o passo final (confirmar a instalação).

### Quality

- **android:** tsc 0 erros; eslint 0 erros; auditoria i18n 0 em falta (1 chave `upd.downloadStartedApp` nova × 8 idiomas); patch Android validado em dry-run local — MainActivity com DownloadListener gerada e idempotente, `REQUEST_INSTALL_PACKAGES` injectado no manifest.

## [v2.123.0] — 2026-10-19

### Added

- **admin: Bootstrap do exec_sql SEM ligação postgres** — : novo botão **«Copiar SQL do exec_sql»** (no cartão «Reparar schema» e na linha do editor SQL com a função em falta) copia o bloco EXACTO `CREATE FUNCTION public.exec_sql` do `supabase/schema.sql` para colar no SQL Editor do painel do Supabase — cria a função sem qualquer ligação postgres, desfazendo o impasse «a função não existe → reparar → ligação falha».

### Changed

- **desktop: Instalador (wizard)** — : `test_db` e `apply_schema` devolvem a orientação do session pooler quando o host directo não responde — o assistente mostra a explicação completa em vez do erro crú.
- **android: README e documentação orientados a VISITANTES** — : README (EN+PT) reescrito para quem vem baixar — sobre a plataforma, descargas (web/Android/Windows/Linux + auto-actualização), funcionalidades, idiomas, auto-hospedagem e links de documentação; changelog e roadmap passam a descrever apenas o que foi alterado; log de trabalho interno deixa de ser publicado (`.gitignore`).

### Removed

- **quizzes: Pesquisa em tabelas com colunas jsonb** — : a pesquisa de registos deixou de falhar com `operator does not exist: jsonb ~~* unknown` — os tipos reais das colunas vêm da definição OpenAPI do PostgREST (cache de 10 min); tabelas com colunas jsonb (ex.: `site_settings`) são pesquisadas por varredura em memória das 2 000 linhas mais recentes (texto + jsonb numa só passagem, com nota visível), e qualquer erro inesperado de ilike cai na mesma varredura em vez de devolver erro.

### Fixed

- **admin: Ferramenta de base de dados — falha de ligação postgres fica EXPLICADA** — : connection strings que apontam ao host directo `db.<ref>.supabase.co` deixam de devolver um `DB_ERROR: getaddrinfo ENOTFOUND …` crú — as ligações directas do Supabase são apenas IPv6 e o ambiente serverless só resolve IPv4. A reparação agora explica o caso e orienta para a connection string do **SESSION POOLER** (painel do Supabase → Connect → Session pooler; porta 5432, utilizador `postgres.<ref>`); quando `SUPABASE_ACCESS_TOKEN` + `SUPABASE_PROJECT_REF` estão configurados, a reparação passa AUTOMATICAMENTE para a Management API quando o host directo não responde. O fallback pg do editor SQL também passou a mostrar a falha de ligação real (`SQL_PG_FAIL:`) em vez de a mascarar como «função em falta».
- **accounts: Gerador de palavras-passe corrigido** — : o botão de regenerar calculava a senha nova e descartava-a (falta do `setPw`) — agora substitui de facto a palavra-passe apresentada.

### Quality

- **quizzes:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (5 chaves `db.*` novas × 8 idiomas); 19/19 testes da normalização de connection strings passam (incluindo a detecção do host directo só-IPv6); paridade do snippet `exec_sql` com o `schema.sql` confirmada byte a byte.

## [v2.122.0] — 2026-10-19

### Added

- **badges: Micro-animações em TODOS os botões, cartões e campos** — : os primitivos da plataforma ganharam vida — **botões** levantam ao passar o rato (sombra crescida + brilho suave) e ENCOLHEM ao clicar (escala 97%); variantes `ghost` encolhem sem levantar; **cartões** elevam 2px com sombra difusa e borda que acorda; **inputs/areas de texto** acendem o contorno ao passar o rato e fazem a transição do anel de foco sem «saltos» de layout; **badges** dentro de links respondem ao rato. Tudo desligado automaticamente com `prefers-reduced-motion` (acessibilidade) e novos utilitários `.carsai-press`/`.carsai-press-sm` no globals.css para elementos avulsos.
- **certificates: Moldura do certificado REPAGINADA — dourado clássico, rosetas e setas duplas** — : o PDF (e o cartão HTML de fallback, com paridade) saiu da moldura simples para uma **moldura TRIPLA** — linha laranja cheia por fora, **anel dourado pontilhado** (clássico de diploma, desenhado com `setdash`) e fio creme por dentro. Os cantos ganharam **nó dourado no vértice, ROSETA** (2 círculos concêntricos + 4 pétalas douradas a ancorar o losango) e **SETA DUPLA** (dois chevrons, laranja + dourado); os **meios das margens** (topo/fundo) ganharam losango laranja com pontos dourados — a moldura deixa de ser «vazia» entre os cantos. Paleta enriquecida com dourado `#C9962E`/`#EDD9A3` em harmonia com o laranja/creme. O cartão HTML (fallback sem iframe) recebe o mesmo desenho via novo componente `CertFrameOverlay` (student + trilhas), com o selo reacomodado para não colidir com a roseta.

### Fixed

- **updates: Página de download com botão «Voltar ao início» e logo SEM FUNDO** — : a página de download é standalone (fora do header/footer do site) — agora tem um **botão fixo «Voltar ao início»** no canto superior (funciona em RTL/árabe) e o **rodapé ganhou link para a home**. O logótipo trocou o JPG de caixa branca por um **PNG transparente** novo (`/brand/logo.png`, gerado do logo oficial por `scripts/make-transparent-logo.py` com «unmixing» sobre branco — o vermelho fica opaco, o fundo desaparece e as bordas anti-aliased ficam suaves); no modo escuro o logo deixa de ter o rectângulo branco à volta.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 1 chave `home` nova apenas nos dicionários inline ×8 da página de download, fora do alcance da auditoria); 100% dos checks do PDF passam (`node scripts/test-cert-pdf.mjs`) com a nova moldura renderizada e verificada visualmente (A4 paisagem, sem colisões).

## [v2.121.0] — 2026-10-18

### Added

- **admin: O relatório da reparação confirma o `exec_sql`** — : a cadeia inteira era esta — a reparação falhava no «Invalid URL» → o RPC `exec_sql` nunca era criado → o editor SQL continuava a avisar. Agora, além da reparação funcionar com a senha especial, o relatório termina com **exec_sql ✓/✗** (verificação directa em `pg_proc` — ou Management API) e o log de actividade guarda o estado. Com a função criada, o editor SQL volta a funcionar sem re-import manual.

### Changed

- **admin: O botão «Reparar schema» já não diz «v2.34»** — : o rótulo e as mensagens tinham a versão cravada desde a v2.26 — o schema real já vai em 2.75. O rótulo ficou «Aplicar schema» e a versão REAL aplicada aparece no relatório da execução (fonte GitHub/bundle · v2.x) e no cartão (schema_info), sempre actualizada.
- **navigation: Scroll ao abrir ferramentas** — : abrir/fechar uma ferramenta em **/tools** é só estado local — o ecrã ficava onde o clique aconteceu (fundo da grelha, junto ao rodapé) e era preciso rolar à mão. Agora a página volta ao topo ao abrir a ferramenta e também ao voltar para «Todas as ferramentas».

### Quality

- **quizzes: Connection string com `#` na senha já não rebenta** — : sim, era isso — o parser de URL do `pg` trata `#`, `?`, espaços e `%` soltos como estrutura do URL e partia a string. Nova lib `src/lib/db-url.ts`: sempre que o URL tem credenciais, user+password são percent-encodados (regra do ÚLTIMO `@` — a senha pode conter `@`), com host e query intactos; idempotente (não codifica duas vezes, senhas já com `%XX` ficam intactas). Ligado a TODOS os pontos que ligam ao Postgres: **Reparar schema** (Admin → Base de dados), **editor SQL** (fallback pg) e **wizard de instalação** (testar ligação + aplicar schema). Validado com o parser real do `pg`: sem normalizar devolve «Invalid URL», normalizado a senha chega intacta (16 testes em `scripts/test-db-url.mjs`).
- **quizzes:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (sem chaves novas — 3 chaves `db.*` reescritas × 8 idiomas); 16/16 testes de connection string passam (`node scripts/test-db-url.mjs`, incluindo a prova com o parser real do `pg`).

## [v2.120.0] — 2026-10-18

### Changed

- **certificates: Imagem OG dinâmica em TODAS as páginas** — : a SPA inteira (rota catch-all) ganhou `generateMetadata` com resolução no banco (`src/lib/route-meta.ts`) — partilhar `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/u/<username>` ou `/forum/<id>` mostra o título REAL, a descrição e a **thumbnail/capa** do conteúdo (`/api/thumb`, `/api/cover`); as páginas públicas (cursos, blog, trilhas, fórum, verificar certificado, premium, ranking, ferramentas, etc.) têm título+descrição próprios; as **áreas autenticadas** (aluno, formador, admin, organização, parceiro, perfil) também têm título+descrição e ficam `noindex,nofollow`; a página de download ganhou metadata própria (server layout). Canónicos inteligentes: curso→`/c/<slug>`, post→`/b/<slug>` (as páginas SSR de SEO continuam a fonte canónica).

### Removed

- **certificates: Revogação de matrícula AVISA o estudante** — : ao revogar (Admin/Formador → Alunos), o aluno recebe **notificação in-app** — título «Matrícula revogada», com o nome do curso, quem revogou, a lista do que foi apagado (aulas, dúvidas, anotações, testes, trabalhos, certificado) e o caminho para recorrer. Best-effort: nunca bloqueia a operação de revogação.
- **payments: HUB PÚBLICO DE RELEASES — carsaimz/carsailms-app** — : o repo público `carsailms-app` foi limpo (conteúdo antigo do protótipo nativo preservado na branch `legacy/v1.1.1`; 16 releases/tags de debug removidas) e virou o hub oficial de distribuição: os binários (APK/EXE/AppImage/deb) vivem nas **Releases** com o **CHANGELOG da própria versão** no corpo. NOVO workflow `release-hub` no hub — faz checkout do repo privado, constrói Android (Capacitor) + Windows (NSIS/Portable) + Linux (AppImage/deb) e publica SOZINHO (schedule a cada 2 h + manual; **minutos ilimitados por ser público — resolve o bloqueio de quota que parava os binários desde 13-10**). Os workflows do repo privado (android-build/windows-build) agora também publicam no hub (cross-repo com PAT, secção do CHANGELOG no corpo). `/api/app-download` e `/api/app-release-upload` apontam para o hub: o streaming pelo servidor mantém-se E o download directo pelo GitHub também funciona (repo público). Para o APK release ASSINADO no hub, colam-se os segredos `ANDROID_KEYSTORE`/`ANDROID_KEYSTORE_PASSWORD` no hub (o GitHub nunca expõe valores); sem eles, o hub publica o APK beta e os workflows do repo privado continuam a produzir o release assinado quando a quota repuser.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta; hub validado com a publicação dos binários 2.119.0 (fecha o gap 2.117→2.119 das apps) e depois 2.120.0.

## [v2.119.0] — 2026-10-18

### Changed

- **android: Ícones oficiais na página de download** — : os desenhos caseiros deram lugar aos traçados oficiais — a **cabeça do robô Android** actual, o **logotipo de 4 painéis da Microsoft** e o **Tux verdadeiro** — cada cartão com a cor de marca (verde `#3DDC84`, azul `#0078D4`, Tux escuro), mantendo o tema laranja da página.

### Removed

- **certificates: Revogar matrícula com limpeza TOTAL do progresso** — : nova acção **Revogar matrícula** na tabela de alunos (Admin → **Alunos** — atalho novo no menu do admin; formadores mantêm a tabela dos próprios cursos). O servidor (`/api/data`, op `revoke_enrollment`) apaga a matrícula **E** todo o progresso do aluno naquele curso: aulas concluídas + tempo de estudo (`lesson_progress`), **dúvidas** (`lesson_qa`), **anotações** (`lesson_notes`), avaliações rápidas das aulas (`lesson_ratings`), tentativas de testes (`quiz_attempts`), submissões de trabalhos (`assignment_submissions`) e o **certificado** emitido. Confirmação explícita em modal (vermelho, com a lista do que será apagado), toast com o total de registos removidos e registo no log de actividade. Permissão validada no servidor: admin OU dono do curso.

### Fixed

- **badges: Responsividade GLOBAL** — : camada de defesa aplicada a toda a plataforma — nada estica a página para os lados (`overflow-x: clip` no html/body; a decoração com blur de largura fixa incluída), palavras compridas (emails, URLs) quebram em vez de abrirem scroll, gráficos Recharts e embeds ficam presos ao ecrã, **badges** nunca transbordam a linha/cartão, **botões** com texto comprido quebram em vez de estourar, **selectors** cortam o valor comprido (o popup continua completo), e em ecrãs pequenos (≤480px) **dialogs e janelas de anúncios** compactam (padding/raio) com rodapés de botões em duas linhas. Os cabeçalhos de página «título + acções» passam a quebrar para a linha seguinte em vez de colidir.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.789 usadas × 8 idiomas — 7 chaves novas `rv.*` × 8).
- **payments:** Nota de infra: os binários (APK/EXE) continuam em 2.116.1 enquanto a quota mensal de minutos do GitHub Actions não repuser (repo privado, plano free — workflows falham com 0 steps). O deploy web segue normal pela integração Git da Vercel.

## [v2.118.0] — 2026-10-17

### Added

- **quizzes: Avaliações privadas por formador** — : o criador de testes ganhou **selector de curso** — o formador escolhe entre os SEUS cursos (antes ia sempre para o 1.º curso, sem avisar; o admin ia para o 1.º curso da PLATAFORMA, que podia ser de outro formador — era aí que «o meu teste aparecia ao outro»). O admin atribui a avaliação a qualquer curso/instrutor. Sem curso escolhido, o teste não grava.
- **community: Banco de perguntas PARTILHADO** — : as perguntas guardadas no banco passam a ser visíveis e reutilizáveis por TODOS os formadores (antes cada um só via as suas); apagar/editar continua exclusivo do autor (botão de apagar só aparece nas próprias perguntas; servidor mantém a regra). Aviso novo no diálogo do banco explica a partilha.

### Changed

- **quizzes: Privacidade também no SERVIDOR** — (`/api/data`): o select de `quizzes`/`quiz_questions` para formadores (não-admin) fica restrito aos cursos que ele **possui ou nos quais está inscrito** (o player continua a funcionar para formador-estudante); admin e estudantes não mudam. Além disso, criar/mover teste ou aula para um curso alheio via API é recusado (o destino do `payload.course_id` tem de ser do próprio formador).

### Fixed

- **quizzes:** Correcção associada: ao mover um teste de curso, o update usa o curso ORIGINAL da linha (antes o filtro `course_id=novo` não encontrava a linha e a mudança silenciava-se); trocar de curso no criador limpa a aula ligada (aulas pertencem ao curso anterior).

### Quality

- **courses:** tsc 0 erros; eslint 0 erros (4 warnings pré-existentes); build OK; auditoria i18n 0 em falta (2.782 usadas × 8 idiomas — 5 chaves novas `qz.course*`/`qb.sharedHint`/`qb.notYours` × 8).
- **payments:** Nota de infra: os binários (APK/EXE) continuam em 2.116.1 — o GitHub Actions da conta está parado por **limite mensal de minutos** (repo privado, plano free): os workflows são acionados mas falham com 0 steps. Quando a quota repuser (ou com billing activo/repo público), o próximo push publica as apps.

## [v2.117.0] — 2026-10-17

### Added

- **badges: Tipos de teste — avaliações completas (roadmap)** — : novo campo `quizzes.kind` — **exercício da aula** (fica como quiz DA aula escolhida, tipo passa a «quiz»), **teste periódico** (desbloqueia após concluírem certa aula — `after_lesson_id` — ou logo no início) e **teste final** (só abre com o curso 100% concluído). O player do estudante ganha a secção **«Avaliações do curso»** na lista de aulas, com estado (melhor nota, bloqueado com motivo, concluído) — nenhum teste fica mais invisível: exercícios sem aula também aparecem lá. O criador de testes nas Avaliações (e no backup/import do curso) recebe o tipo + a aula; a lista mostra badges de tipo e aviso quando o exercício está fora das aulas.
- **courses: Duração dos trabalhos** — : novo campo `assignments.opens_at` («Abre em» no diálogo da aula, com fallback pré-preenchido; export/import do curso leva a janela). Janela completa no painel do estudante: **ainda não aberto** (banner + sem formulário), **aberto** e **encerrado** (banner + sem entrega) — bloqueado no cliente E validado no servidor em `/api/data` (insert e reentrega de `assignment_submissions`); a página Trabalhos e as Avaliações do formador mostram o estado da janela.
- **android: Verificação de actualizações AUTOMÁTICA nas apps** — : novo vigia global (`app-update-watcher`) — verifica 8 s após abrir e depois **a cada 30 minutos**; 1.ª detecção → **diálogo** com «Baixar agora» / «Abrir na web» / «Mais tarde»; detecções seguintes → **toast temporário**. A versão da shell vem do próprio binário (Electron injecta `window.__CARSAI_SHELL__`; Android usa `@capacitor/app`), compara com `/api/app-version`.
- **android: Download da nova versão DENTRO do app** — : o download passa por âncora para `/api/app-download?kind=…` — **Electron**: novo handler `will-download` guarda o instalador em Downloads e abre a pasta no fim (sem sair da app); **Android**: o DownloadListener nativo entrega ao DownloadManager com notificação do sistema; **fallback explícito** «Abrir na web» (também nas Configurações → Actualização) para quando a plataforma não permite.

### Quality

- **i18n:** tsc 0 erros; eslint 0 erros; build OK; test-cert-pdf TODOS os checks; auditoria i18n 0 em falta (2.779 usadas × 8 idiomas — 24 chaves novas `qz.*`/`asg.opens*`/`upd.*` × 8).
- **quizzes:** Schema idempotente: `quizzes.kind` + `after_lesson_id` (constraint com os 3 tipos) + `assignments.opens_at` (Reparar schema aplica sozinho).

## [v2.116.3] — 2026-10-13

### Added

- **certificates: Motivo do certificado ESCOLHIDO pelo admin/formador (roadmap — override por curso)** — : novo campo `courses.certificate_motif` — Select «Motivo do certificado» no editor do formador e no diálogo de cursos do admin, com «Automático (categoria e título)» + os 18 motivos COM o mesmo ícone lucide do PDF (MOTIF_ICON exportado). A escolha fixa vale para o PDF e para o cartão HTML (paridade total): `certMotifFor(category, kind, course, override)` aceita o override; `verify_certificate` devolve `certificate_motif`; a API de dados aceita o campo novo.
- **certificates:** Schema idempotente: `alter table courses add column if not exists certificate_motif text not null default ''` + constraint com os 18 ids válidos (Reparar schema aplica sozinho).

### Fixed

- **quizzes: Página de manutenção mostrava «Materiais»** — : as chaves i18n da manutenção viviam sob o prefixo `mt.*` — o MESMO do módulo MATERIAIS — e `mt.title` = «Materiais» ganhava como título. Correcção: namespace PRÓPRIO `maint.*` (título novo «Em manutenção», 8 idiomas) em `maintenance.tsx` e nos avisos de login bloqueado; chaves antigas removidas dos dicionários (varredura completa 8/8).

### Quality

- **courses:** tsc 0 erros; eslint 0 erros (1 warning pré-existente); build OK; test-cert-pdf TODOS os checks (100/100); sanity do override: manual ganha, ''/inválido = automático, trilha mantém rota; auditoria i18n 0 em falta (2.745 usadas × 8 idiomas).

## [v2.116.2] — 2026-10-13

### Changed

- **payments:** O site cura-se sozinho nas visitas seguintes ao deploy (a 1.ª instância que receber um GET /api/settings apaga tudo em segundo plano). Atalho manual equivalente no SQL Editor do Supabase, se quiser ver o espaço libertado já: `DELETE FROM site_settings WHERE key LIKE 'app_%_part_%'; VACUUM (FULL, ANALYZE) site_settings;`

### Fixed

- **community: A purga v2.116.1 não apagou nada — porquê e o fix definitivo** — : o DELETE único de ~480 MB morria em silêncio (o pooler partilhado do Supabase cancela statements longos, statement_timeout ~8 s; e a função tinha maxDuration 10 s). Nova **purga em LOTES de 20 chaves** (`src/lib/settings-purge.ts`): lista as chaves (só a coluna key — os valores TOAST nunca são lidos) e apaga em statements pequenos que cabem no timeout, com SERVICE_ROLE.
- **payments: Purga em SEGUNDO PLANO** — (`after()` do next/server): a resposta do GET `/api/settings` nunca fica refém da purga; `maxDuration = 60` nas rotas de settings e de publicação.
- **api/backend: Estado observável** — : o GET `/api/settings` devolve o header `X-Settings-Purge` (state/found/deleted/errors — só contagens, nunca valores) e cada publicação dos workflows continua a devolver `legacy_parts_removed` com números REAIS.
- **updates:** A auto-limpeza da `/api/app-release-upload` usa a mesma purga em lotes (por tipo).

### Quality

- **i18n:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta. Sem schema novo.

## [v2.116.1] — 2026-10-13

### Changed

- **payments:** Depois do deploy, as configurações em falta têm de ser **repostas em Admin → Definições** (números, métodos de pagamento, preço do VIP, redes sociais, Firebase/Discord) — ou restauradas de um **backup do Supabase**, se existir (Database → Backups). A purga liberta o espaço na hora (para o dashboard reflectir de imediato: `VACUUM (FULL, ANALYZE) site_settings;` no SQL Editor).

### Fixed

- **general: site_settings «vazio» no site — CAUSA RAIZ encontrada e curada** — :
  - **A purga da v2.115 NUNCA chegou à BD**: o workflow db-migrate falhou sempre (sem `SUPABASE_SERVICE_ROLE_KEY`/`VERCEL_TOKEN` nos segredos do repo) e a auto-limpeza da `/api/app-release-upload` usava o cliente ANON — o RLS do Supabase bloqueia DELETE anónimo; `legacy_parts_removed: 0` em TODAS as publicações (confirmado nos logs do android-build de hoje). A tabela continuava com ~480 MB de partes base64.
  - **Efeito em cadeia**: com a tabela gigante, o `select('*')` do GET `/api/settings` falhava/estourava o tempo limite em silêncio → o site recebia SÓ os defaults («vazio» em números, métodos de pagamento, VIP, redes sociais…). Pior: um Guardar no Admin → Definições com o form vazio **sobrescreveu as configurações reais com defaults** (inventário confirmado por leituras filtradas: as 65 linhas EXISTEM, mas com valores por omissão — contact_phone/whatsapp vazio, payment_methods [], prem_enabled false, installed false, redes sociais vazias).
- **general: PURGA REAL (v2.116.1)** — :
  - GET `/api/settings` ganhou **cura própria**: a 1.ª leitura de cada instância conta as partes `app_%_part_%` (count head — não lê os valores TOAST, rápido mesmo com 480 MB) e, se houver, APAGA com o cliente **SERVICE_ROLE** (contorna RLS). O site cura-se sozinho na primeira visita após o deploy — sem acção manual.
  - `/api/app-release-upload` publica agora com **SERVICE_ROLE** (upserts + limpeza) — `legacy_parts_removed` passa a reportar números REAIS em cada publicação dos workflows.
  - GET `/api/settings` deixou de engolir erros: falhas do select vão para os logs da Vercel (`console.error`).
- **desktop: Protecção da bandeira `installed`** — : o PUT `/api/settings` ignora-a — a bandeira do instalador nunca mais é rebentada por um Guardar do form do admin.
- **api/backend: db-migrate em modo DIAGNÓSTICO** — : sem service_role no repo, o workflow corre só-leitura com a ANON key (lista chaves + tamanhos em bytes, verifica as 6 metas e as configurações do site — valores nunca aparecem nos logs).

### Quality

- **i18n:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (mensagens de servidor, sem chaves novas). Sem schema novo. Purga verificada no ar após o deploy (logs `[settings] purga legado` + `legacy_parts_removed` > 0).

## [v2.116.0] — 2026-10-13

### Added

- **certificates: VARIAÇÕES DE MOTIVO POR SUB-CATEGORIA NO CERTIFICADO** — (roadmap — «Próximo») — além dos motivos largos por categoria (v2.104), o TÍTULO do curso agora afina o ícone do fundo para 11 desenhos vectoriais NOVOS (mesmo traço claro BG_ICON, nunca atrapalha a leitura):
  - Excel/planilha/base de dados → **planilha** (grelha 3×3) · Word/processador/texto → **documento** (página + dobra) · PowerPoint/apresentação → **apresentação** (quadro + suporte) · Fotografia/câmera → **câmera** (corpo + objectiva + flash) · Vídeo/cinema → **play** (ecrã + triângulo) · Áudio/podcast/rádio → **microfone** (cabeça + garra + base) · Sites/HTML/CSS/SEO → **globo** (meridiano + equador) · Mobile/aplicativos/Android/iOS → **telemóvel** · IA/ChatGPT/robôs/automação → **robô** · Redes/servidor/nuvem/segurança → **nós ligados** · Finanças/contabilidade/impostos → **nota** (nota + moeda central).
  - Ordem de resolução: sub-categoria (categoria + título do curso) PRIMEIRO; sem sinal, mantém os motivos largos da v2.104 (código/megafone/maleta/paleta/monitor/louros; trilha continua sempre ROTA). Falsos positivos tratados: «negócios» não casa «ios», «Programação Web» mantém o código (o «web» solto saiu do globo), «contexto» não casa «texto».
  - **Paridade total PDF ↔ fallback HTML**: `certMotifFor(category, kind, course?)` com 3.º parâmetro; `CertCategoryBackground` aceita `course` e os 11 ícones têm equivalente lucide (Table, FileText, Presentation, Camera, Clapperboard, Mic, Globe, Smartphone, Bot, Network, Banknote) — cartão de impressão do estudante e da trilha passam o título.
- **quizzes: TESTES** — : test-cert-pdf.mjs +11 asserts de mapeamento (sub-categorias e casos-largo) + um 2.º PDF de regressão (Informática + «Excel do Zero ao Avançado» → grelha da planilha nos medalhões).

### Quality

- **payments:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; test-cert-pdf 100/100 verdes · 0 falhas; test-invoice-pdf verde; auditoria i18n 2.724 usadas / 0 em falta (motivo é visual — sem chaves novas). Sem schema novo.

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

- **payments: CONFIGURAÇÃO LOCAL DA APP** — `public/app-config.json` GERADO no build (scripts/gen-app-config.mjs, hook prebuild + build de export da app) cozinha as env NEXT_PUBLIC_* num JSON estático que viaja DENTRO do pacote: na app (Capacitor) é servido do DISCO e a app arranca com Firebase/Supabase configurados SEM rede e SEM tocar na BD. Resolução em runtime: BD (fb_*) → ficheiro local → env (src/lib/app-config.ts + setFirebaseLocalConfig no store). ⚠️ Só valores PÚBLICOS por design (ids Firebase, Supabase URL + anon, VAPID pública) — segredos (service_role, SMTP, pagamentos, FCM server) continuam SÓ no servidor; encriptar chaves no cliente não as esconde (viajam dentro do APK).
- **android: CONFIG LOCAL NO BUILD ANDROID** — o export da UI recebe NEXT_PUBLIC_SUPABASE_URL/ANON + NEXT_PUBLIC_FIREBASE_* dos segredos do repo (SUPABASE_URL, SUPABASE_ANON_KEY, FIREBASE_API_KEY, FIREBASE_PROJECT_ID, etc.), para o app-config.json do APK sair completo.

### Changed

- **android: SITE_SETTINGS ESTAVA EM 93% DA QUOTA (500 MB)** — a causa: os binários da app (APK release + beta, Setup.exe, Portable, AppImage, .deb ≈ 360 MB) viviam em PARTES BASE64 dentro de site_settings (×1,33 de overhead ≈ 480 MB). Solução completa:
  - **Ficheiros → GitHub Release Assets** (grátis, fora da BD): os workflows android-build e desktop-build (windows/linux) já anexam os artefactos à release v X.Y.Z e agora mandam para a plataforma SÓ A META {version, filename, size, tag, asset} — a BD passa de ~480 MB para ~2 KB por tipo.
  - **/api/app-download?kind=… REESCRITA** — proxy em STREAMING do release asset (Accept: application/octet-stream + token GITHUB_TOKEN do servidor; o corpo nunca é carregado em memória): o visitante descarrega directo, sem ver o GitHub (repo privado). Resolve o asset por asset_id guardado na meta (com fallback por nome na tag). Metas antigas (partes) continuam a funcionar por fallback para /download-app.
  - **/api/app-release-upload REESCRITA** — aceita só a meta; modo binário (data/parts) devolve 410 para NENHUM workflow antigo voltar a encher a BD; cada publicação APAGA as partes legado do próprio tipo (auto-limpeza).
  - **/download-app** — o clique abre /api/app-download (descarga nativa do browser, streaming, sem montar nada em JS); fallback base64 mantido para metas antigas; APK debug passa a «-beta.apk» TAMBÉM na GitHub Release (renome antes do attach).
  - **GUARDA 600 KB** em todas as escritas de site_settings (PUT /api/settings, /api/admin-db update/insert, /api/data) — valores maiores devolvem 413 «use GitHub Releases/Storage» — a escombreira nunca mais volta.
  - **Workflow db-migrate (manual)** — varredura final: conta e APAGA todas as linhas app_*_part_* com service_role, lista as chaves restantes (só nomes, valores nunca nos logs) e verifica as 6 metas; idempotente.
- **quizzes: Nota** — o Postgres reutiliza o espaço libertado automaticamente (a BD deixa de crescer); para o dashboard mostrar o tamanho reduzido de imediato, rode no SQL Editor: `VACUUM (FULL, ANALYZE) site_settings;`

### Quality

- **certificates:** tsc 0 erros; eslint (ficheiros tocados) 0 erros; build OK; auditoria i18n 2.724 usadas / 0 em falta (sem chaves novas — página de descarga usa strings inline ×8); certificado + factura PDF verdes; YAML dos 3 workflows validado + heredocs python compilados e executados com servidor stub (payload meta-only confirmado). Sem schema novo.

## [v2.114.0] — 2026-10-11

### Added

- **ads & partners: CTA «BAIXAR APLICATIVO» SÓ NO SITE** — novo botão no herói (testid hero-appdl) + secção nova na página inicial com 3 cartões (Android / Windows / Linux) que descrevem os 6 tipos reais de descarga e levam a /download-app; escondido DENTRO das apps (detecção nova isWebsite() em app-shell: bundle da app NEXT_PUBLIC_APP_BUNDLE=1, Capacitor.isNativePlatform() e user-agent Electron) — quem já tem a app não vê publicidade à descarga; render só após o mount (zero desvio de hidratação).
- **android: PUSH NATIVO (FCM) NA APP ANDROID** — o canal nativo verdadeiro chegou: plugin @capacitor/push-notifications no build Android, pedido de permissão + registo na arranque da app, token FCM gravado em push_tokens (provider 'fcm', action register_push existente) com retry 5× enquanto a sessão carrega, e toque na notificação abre o link interno com a validação parseDeepLink (mesma protecção anti-URL-externa dos deep links). O servidor JÁ enviava por FCM HTTP v1/legacy — agora as apps nativas finalmente recebem MESMO COM A APP FECHADA (o Google Play services acorda o listener; não é preciso ler a base de dados nem manter a app aberta). google-services.json entra via segredo novo GOOGLE_SERVICES_JSON (passo novo no android-build; sem o segredo o build compila igual e nada muda — o patch v2.87 só liga o plugin gradle quando o ficheiro existe).
- **payments: HIGIENE ESLINT** — 3 erros da regra react-hooks v7 em código OAuth/pagamento corrigidos (setState diferido no effect do AuthPage; window.location.href → window.location.assign no redirect OAuth e no checkout premium); ficheiros tocados: 0 erros / 1 aviso pré-existente (redirect externo Supabase).
- **android: LIMPEZA** — ficheiros não rastreados alheios ao repo removidos (duplicado antigo da rota / que conflitava com [[...slug]], experimentos stt/tts/carsai-brain nunca commitados, config.xml/www Cordova, build-and-release.yml nunca activo) — build local volta a ficar determinístico.

### Quality

- **android:** tsc 0 erros; eslint (ficheiros tocados) 0 erros / 1 aviso pré-existente; build OK; auditoria i18n 2.724 usadas / 0 em falta (7 chaves novas ×8: h.appBtn + appdl.*). Sem schema novo. Android + desktop builds disparam em TODO push; o passo google-services.json só actua com o segredo definido.

## [v2.113.0] — 2026-10-11

### Added

- **ads & partners: ANÚNCIOS 100% RESPONSIVOS** — imagens/GIF escalam para a largura do slot com altura proporcional, teto de 420 px e object-contain (nada distorcido nem cortado); vídeos com altura proporcional e teto de 70vh; anúncios JS e HTML vivem em hosts responsivos novos (.carsai-ad-host / .carsai-ad-html) que prendem iframes (16:9), imagens, tabelas e qualquer largura fixa inline; texto rico herda as contenções .rich-html (tabelas com scroll); intersticial com corpo rolável (max-h 68vh) em ecrãs baixos.
- **android: DESCARGAS: TODOS OS TIPOS** — /download-app mostra agora 6 ficheiros em 3 cartões: Android (APK Release assinado + APK Beta = o ex-debug, renomeado CarsaiAcademy-vVER-beta.apk), Windows (Instalador .exe + Portátil .exe) e Linux (AppImage + pacote .deb); NENHUMA descarga automática — o cartão do sistema do visitante só ganha o selo «recomendado» e a descarga começa SEMPRE por clique; /api/app-version anuncia os 6 tipos (android_beta, windows_portable, linux_deb novos) e os 3 workflows publicam os pares completos (android+android_beta, windows+win_portable, linux+lin_deb) com fallback seguro por ficheiro.

### Quality

- **payments:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (página de descarga usa i18n inline próprio ×8); testes cert + invoice verdes; YAML dos 3 workflows validado + loops de publicação simulados (2 ficheiros por plataforma). Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.112.0] — 2026-10-10

### Added

- **i18n: HERÓI: FRASES COMPLETAS A RODAR** — a máquina de escrever agora apaga e reescreve a FRASE INTEIRA: nova chave `h.phrases` ×8 idiomas com frases autónomas (pt «Estuda online ao teu ritmo», «Aprende de qualquer lugar», «Ensino de qualidade para todos»…), a 1.ª é o título; a dança de fontes a ⅓ s mantém-se durante a pausa.
- **courses: HERÓI EM ECRÃ INTEIRO + LOGÓTIPO GRANDE** — o herói cobre agora 100 svh/vh em TODOS os dispositivos com conteúdo centrado na vertical; no desktop (lg+) o espaço vazio à direita passa a ter o LOGÓTIPO da marca GRANDE (w-52/w-60) com brilho e flutuação suave (carsai-float); limpeza: bloco de bolhas duplicado removido.
- **courses: AULAS TEXTO/HTML 100% RESPONSIVAS** — novo endurecimento CSS do .rich-html: larguras fixas INLINE de conteúdo colado vencidas por max-width, embeds de vídeo com aspect-ratio 16:9 (width 100%, altura proporcional em qualquer ecrã), código `pre` passa a QUEBRAR linhas (nada de scroll horizontal), listas com recuo adaptável, margem p-4 no telemóvel.

### Quality

- **payments:** tsc 0 erros; eslint 0 erros (fix: PasswordTool deixou de aceder a ref em render — lazy init do useState); build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — h.hlWords substituída por h.phrases, contagem líquida igual); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.111.0] — 2026-10-09

### Added

- **i18n: MODO MANUTENÇÃO COMPLETO** — novo interruptor nas Configurações do admin: página de manutenção em ecrã inteiro para TODOS os visitantes (bolhas a subir + chave inglesa a mexer + CONTAGEM DECRESSENTE em tempo real até à hora de fim), duração configurável (botões rápidos 30 min/1 h/2 h/4 h/8 h/24 h + data/hora personalizada), mensagem personalizada opcional, **login bloqueado para não-admin** durante a manutenção (login e 2.ª etapa 2FA); o admin navega normalmente e vê uma barra discreta com «Terminar agora»; ao expirar, o site volta sozinho (sem redeploy). Chaves i18n mt.* ×8.
- **i18n: +3 FERRAMENTAS** — Gerador de palavras-passe (tamanho 6-40, maiúsculas/números/símbolos, medidor de força, copiar), Contador de texto (palavras, caracteres, frases, parágrafos, tempo de leitura em tempo real) e Conversor de unidades (comprimento/peso/volume/temperatura, conversão instantânea ×8 idiomas). 10 ferramentas no catálogo.
- **payments: CHARTS COM SELECTOR DE TIPO** — nas Analíticas do admin: Actividade (área/linha/barras), Receita (barras/linha/área/pizza) e Utilizadores por perfil (pizza/barras) com selector visual de ícones; mesma paleta, ChartGuard mantido.
- **navigation: ANIMAÇÕES + ÍCONES + FLOATING + ONDA** — bolhas a subir no fundo do herói (carsai-rise) e na página de manutenção; ONDA no topo do rodapé (recorte do fundo + camada laranja a ondular devagar); RESPIRAR (carsai-breathe) nos ícones de secção/títulos de ferramenta; MEXER (carsai-wiggle) nos ícones das ferramentas ao passar e na chave inglesa; botão flutuante «voltar ao topo» nas páginas públicas. Tudo só transform/opacity (GPU), SEM cortes reduced-motion.
- **navigation: ÍCONE EM CIMA DO TÍTULO** — SectionTitle (todas as páginas públicas), cabeçalho das ferramentas e estados vazios agora empilham ícone sobre o título, centrado.
- **badges: RESPONSIVIDADE DOS CARTÕES** — CourseCard com categorias/badges truncados e meta em linha flex-wrap; selectores e inputs dos cartões a w-full com min-w-0 (nada de overflow em ecrãs pequenos).

### Quality

- **payments:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.717 usadas / 0 em falta (varredura completa ×8 — 51 chaves novas: mt.*, set.maint*, an.chart_*, tl.pw*/tl.word*/tl.units*); testes cert + invoice verdes. Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.110.1] — 2026-10-09

### Fixed

- **payments: HEADER PÚBLICO MAIS LIMPO NO DESKTOP** — a barra de navegação desktop passou de 14 botões para **5 essenciais** (Início, Cursos, Trilhas, Premium, Ranking) + um menu **«Mais»** que agrupa as outras 9 páginas (Fórum, Verificar, Ferramentas, Testemunhos, Parceiros, Doar, FAQ, Sobre, Contacto) com ícones; a página activa dentro do menu deixa o «Mais» destacado. NADA foi retirado: todas as opções continuam na sidebar offcanvas pública (e o menu móvel não muda — já era só hambúrguer). Nova chave i18n `n.more` ×8 idiomas (pt/en/es/fr/de/sw/ar/zh).

### Quality

- **android:** tsc 0 erros; eslint 0 erros; build OK; auditoria i18n 2.687 usadas, 0 em falta (varredura completa ×8). Sem schema novo. Android + desktop builds disparam em TODO push.

## [v2.110.0] — 2026-10-08

### Fixed

- **android: PÁGINA DE DESCARGA COM BOTÕES CATEGORIZADOS (Android, Windows e Linux)** — a página `/download-app` foi redesenhada com 3 cartões (Android 🤖 APK, Windows 🪟 Setup.exe, Linux 🐧 AppImage), cada um com versão, tamanho, botão próprio e progresso por partes; a descarga automática ao abrir segue o sistema do visitante (Android recebe o APK release — fluxo do verificador de actualizações mantido). Ícones SVG próprios (emoji de plataformas não renderiza em Android/Windows); textos ×8 idiomas inline (pt/en/es/fr/de/sw/ar/zh, RTL em árabe).
- **courses: ANDROID: BUILD RELEASE ASSINADO REPARADO** — o workflow nunca passava `CARSAI_SIGNING=1` ao patch, a signingConfig não era injetada, o `assembleRelease` produzia `app-release-unsigned.apk` e o `cp` de `app-release.apk` falhava («No such file or directory»), saltando Attach + Publish do APK. Agora: `CARSAI_SIGNING=1` quando os segredos do keystore existem + passo robusto que mostra o conteúdo do diretório e falha com mensagem clara se o APK assinado não for produzido (nunca publicar unsigned). O passo de publicação dá preferência ao `-release.apk` (só cai para debug se não houver release).
- **android: WINDOWS E LINUX PUBLICADOS NA PLATAFORMA** — o workflow `desktop-build` passou a correr em TODO push para main (além de tags), anexa os instaladores à release E publica na própria plataforma: Windows publica o `Setup.exe` (partes base64 em `app_desktop_win_meta`/`app_desktop_win_part_N`), Linux publica o `AppImage` (`app_desktop_lin_meta`/`app_desktop_lin_part_N`) — o repo é privado, o asset da release não abre sem login. `/api/app-release-upload` generalizada com `kind` (android/windows/linux, cap 90 partes, limpeza de órfãos alargada); `/api/app-version` devolve também `windows` e `linux`.
- **android: ANIMAÇÕES SEMPRE VISÍVEIS + NOVAS ENTRADAS/SAÍDAS** — causa raiz: o Android reporta `prefers-reduced-motion: reduce` e TODAS as animações estavam desligadas nesse caso. Removidos os guards de reduced-motion das animações da marca (entrada de página, reveal ao rolar, flutuação, parallax, marquee, cosmetics) — correm SEMPRE, só transform+opacity na GPU. NOVAS animações: SURGIR escalonado (carsai-pop) nos ícones e estrelinhas do herói; PULO periódico (carsai-float-hop) em 3 ícones; GIRO lento (carsai-spin) nos círculos concêntricos e numa estrelinha; MÁQUINA DE ESCREVER no texto destacado do herói (escreve/apaga ciclicamente a frase do título + palavras novas ×8 idiomas — nova chave `h.hlWords`) com cursor a piscar; a dança de FONTE a cada ⅓ s (v2.109) mantém-se durante a pausa da frase.
- **quizzes: CI: cota de artefactos nunca mais falha o run** — upload-artifact com `continue-on-error` (artefactos são descartáveis; as releases guardam os ficheiros) + limpeza 24 h → 6 h e retenção 7 → 3 dias; `res/cap` + `res/android` (fontes dos ícones/splash da marca usados a cada build) restaurados na v2.109 e o patch do Android fica à prova de fontes em falta (mantém o ícone stock + aviso, em vez de quebrar o AAPT).

### Quality

- **payments:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.686 usadas, 0 em falta (varredura completa ×8). Android + desktop builds disparam em TODO push. Sem schema novo.

## [v2.109.0] — 2026-10-08

### Fixed

- **android: DOWNLOAD DO APK REPARADO** — causa raiz: o workflow dividia a string base64 em partes de tamanho arbitrário e a ÚLTIMA parte chegava SEM padding «=» (o `atob` rejeita). Corrigido em 3 níveis: (1) `/download-app` normaliza o base64 (espaços fora, variante URL-safe, padding reposto) — decodifica TAMBÉM as partes já publicadas, sem precisar de nova publicação; (2) o workflow arredonda o tamanho de cada parte a MÚLTIPLO de 4; (3) `/api/app-release-upload` canonicaliza (re-emite com padding) antes de gravar.
- **navigation: ANIMAÇÕES 2× MAIS LENTAS** — transição de páginas 0,2 s → 0,4 s; reveal ao rolar 0,36 s → 0,72 s; ícones flutuantes 4,5 s → 9 s (e durações individuais 14-20 s); parallax do herói reduzido a metade (0,08/0,16/0,22/0,10, deriva lateral ±0,05/−0,04).
- **android: IDIOMAS: DROPDOWN + BANDEIRAS** — a grelha de 8 idiomas na sidebar pública passou a um DROPDOWN que mostra o idioma activo com a bandeira; bandeiras SVG PRÓPRIAS (`lang-flag.tsx`) nos 8 idiomas — em vez de emoji de bandeira, que não renderiza em Android/Windows — usadas também no selector de idiomas das áreas (o ícone de globo deu lugar à bandeira do idioma activo) e nas Configurações.
- **payments: TEXTO DESTACADO DO HERÓI TROCA DE FONTE A CADA ⅓ SEGUNDO** — cicla pelas 12 fontes da plataforma (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora, Fira Code, JetBrains Mono, Roboto Mono + SignatureFont das assinaturas) com escrita directa no DOM (zero re-render), intervalo limpo no unmount.
- **quizzes: IMAGENS NÃO USADAS REMOVIDAS** — varredura do repo: removidos 55 ficheiros — `res/` inteiro (22 imagens da era Cordova: splashes, mipmaps, launchers), `assets/` inteiro (ícones/splash de capacitor-assets nunca usados pelo pipeline + GIFs cosmetics que vivem embutidos na BD), `www/icon.png` (output obsoleto — o export regenera `www/`), `public/logo.svg` + `public/icon-192.svg` + `public/icon-512.svg` (marca antiga substituída), 13 artefactos `.qa-*` dos testes PDF (gitignore alargado para `scripts/.qa-*`). Mantidos TODOS os usados: `public/**` (manifest, metadata, marca), `src/app/icon.png`/`apple-icon.png` (convenção Next), `desktop/icon.*` (electron-builder), `android/app/src/main/res/**` (build do APK).

### Quality

- **payments:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); auditoria i18n 2.685 usadas, 0 em falta (varredura completa ×8). Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

## [v2.108.0] — 2026-10-08

### Changed

- **performance: VELOCIDADE DOS MOVIMENTOS** — : transição de páginas 0,32 s → 0,2 s; reveal ao rolar 0,55 s → 0,36 s; flutuação dos ícones 7 s → 4,5 s; parallax do herói MAIS RÁPIDO (camadas 0,10/0,22/0,30/0,14 → 0,16/0,32/0,44/0,20; deriva lateral ±0,06/−0,05 → ±0,10/−0,08) — tudo continua só transform/opacity na GPU, reduced-motion desliga.
- **quizzes: DESCRIÇÃO DA AULA** — : novo campo «Descrição da aula» no diálogo de aula (todos os tipos — vídeo, texto, PDF, quiz, trabalho, ao vivo), resumo curto que o aluno vê no player por baixo do título; chaves `in.lessonDesc`/`in.lessonDescPh` ×8.
- **certificates: MAIS NOTIFICAÇÕES** — : 14 novos eventos no sino — pagamento aprovado → aluno; nova aula publicada → todos os inscritos do curso (fan-out em lotes, throttle 10 min/curso para importações); trabalho avaliado → aluno; inscrição de curso/trilha → recibo ao aluno; certificado pronto → aluno; distintivo desbloqueado; pedido de adesão à instituição → dono; adesão aprovada/recusada → membro; material aprovado → vendedor; compra de material → vendedor e comprador; anúncio aprovado/rejeitado → parceiro; parceria activa → conta associada; candidatura de parceria → admins; doação/patrocínio pendente → admins; saque aprovado/recusado → formador; verificação KYC → utilizador.
- **android: APP COM ON RESUME** — : manifest Android ganha `android:alwaysRetainTaskState="true"` + `launchMode="singleTask"` (patch CI idempotente) e a app restaura a ÚLTIMA ROTA do localStorage quando o processo é recriado (a rota vive no hash `#/rota`, que se perdia) — reabrir continua onde estava.
- **android: SESSÃO PERSISTENTE OFFLINE** — : cache do perfil/settings passou de sessionStorage (TTL 10 min, morria com o processo) para LOCALSTORAGE — perfil 30 dias, arranque LOGADO mesmo sem rede (padrão offline-first); falha de rede NUNCA desloga quem tem cache; logout limpa tudo.
- **ads & partners: INTERSTICIAL SÓ FECHA NO ✕** — : o fecho pelo fundo/qualquer clique foi REMOVIDO — só o botão ✕ fecha (o diálogo de denúncia nunca mais encerra o anúncio por acidente).
- **courses: RITMO DAS INTERSTICIAIS** — : novo módulo `ad-pacing.ts` — cada mudança de página conta; intersticial abre quando o contador atinge 10 páginas (visitante) ou 15 (sessão iniciada); VIP continua sem anúncios (nunca busca); banner/nativo não-intrusivos mantêm-se; cap diário por anúncio só quando o admin define `frequency_cap > 0`; trava de concorrência entre colocações na mesma página.
- **payments: LIMITE VIP = BENEFÍCIO** — : o fallback do VIP sem quota activa lê `prem_quota_courses` das configurações (o MESMO campo dos benefícios Premium; omissão = 1) — no servidor (guard de inscrições) e no cliente (cartão «Premium activo»/checkout mostram as inscrições restantes segundo o benefício).

### Quality

- **payments:** tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes; auditoria i18n 2.685 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

## [v2.107.0] — 2026-10-07

### Added

- **payments: LIMITE VIP APLICADO** — : o VIP da loja/admin/legado SALTAVA toda a verificação e podia inscrever-se ilimitadamente — agora TODOS os VIPs respeitam a quota (grant activo consome quota; sem grant, FALLBACK de 1 inscrição directa no total, contando cursos pagos sem pagamento aprovado); aplicado no SERVIDOR (guard /api/data) e no cliente (cartão «Premium activo» só aparece quando AINDA há inscrições, quota recarregada após cada inscrição, checkout deixa de prometer acesso grátis com limite esgotado); nova chave `st.vipLimitReached` ×8 e `st.premiumIncludedHint` ×8 com {n} restantes.

### Changed

- **payments: RESPONSIVIDADE Meus Pagamentos** — : células da grelha podem encolher (`min-w-0`), SelectTrigger `w-full`, botões de métodos automáticos com `truncate`, linha do cupão `flex-wrap` — nada sai mais do cartão.
- **ui:** As camadas do herói movem-se TAMBÉM PARA OS LADOS: `data-parallax-x` — brilho laranja +0.06, brilho rosa −0.06, desenhos −0.05; mesmo listener único + rAF, só GPU.

### Fixed

- **payments: SEM SCROLL HORIZONTAL** — : `overflow-x: clip` no html+body — corta TODO o scroll horizontal sem criar scroll-container (sticky continua a funcionar); CULPRITO REAL corrigido — SelectTrigger era `w-fit`: títulos de cursos longos esticavam a grelha para FORA do cartão (Meus Pagamentos); grelhas com `[&>*]:min-w-0`, triggers `w-full`, linha do cupão `flex-wrap`; a animação de página deixou o fill-mode `both` (o transform persistente criava containing-block que desfocava elementos FIXED como o offcanvas).
- **courses: TEXTOS NO IDIOMA ERRADO** — : 5 valores trocados corrigidos — `dis.step7` PT estava EM ESPANHOL, FR estava EM ÁRABE, SW estava EM CHINÊS; `dis.ev.courses` FR (árabe) e SW (chinês); + 2 homóglifos INVISÍVEIS encontrados por varredura de escritas (٪ árabe e а cirílico no SW); nova varredura anti-contaminação entre as 8 secções = 0 restantes.

### Quality

- **payments:** tsc 0; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice verdes (21/21); i18n 2.683 usadas, 0 em falta; README ×2 actualizado (REGRA PERMANENTE); docs 4/4 idempotentes; SEM schema novo.

## [v2.106.0] — 2026-10-07

### Changed

- **ads & partners: Transições entre páginas** — o router SPA monta cada vista num contentor `key={rota}` com a animação `.carsai-page-in` (fade + subir, 0,32 s, SÓ transform/opacity = GPU): navegar entre páginas tem agora uma entrada suave, em TODO o site (público, áreas student/instructor/admin/organização/parceiro, wizard).
- **performance: Parallax suave no herói** — as 4 camadas decorativas (gradiente radial, brilho laranja, brilho rosa, desenhos) deslizam a velocidades diferentes (0,10/0,22/0,30/0,14) enquanto se rola: PROFUNDIDADE sem peso — UM listener passivo com requestAnimationFrame (máx. 1 escrita por frame), ZERO setState/re-render, desligado em `prefers-reduced-motion`.
- **badges: README.md + README.pt.md REESCRITOS por completo** — reflectem TUDO o que existe hoje (Capacitor `com.carsaimz.lms`, auto-actualizador da app com `/api/app-version` + `/download-app`, 15 workflows, 2.682 chaves i18n × 8, motores de PDF de certificados/facturas, áreas de organização/parceiro, fórum, leitor offline) e RETIRAM o que já não faz parte (Cordova → Capacitor, contagem antiga «1430 keys», enquadramento «v2.25», badges/fluxos desactualados).
- **updates: REGRA PERMANENTE** — a partir de agora TODA a release actualiza o README.

### Quality

- **payments:** tsc 0 erros; eslint 0 erros (1 aviso pré-existente); build OK; testes cert + invoice intactos (21/21); auditoria i18n 2.682 usadas, 0 em falta. Android build dispara em TODO push (herdado da v2.104). Sem schema novo.

## [v2.105.0] — 2026-10-07

### Added

- **live: Animações de scroll** — novo componente `Reveal` (IO partilhado único): os textos aparecem ao entrar no ecrã e desaparecem ao sair, em DIREÇÕES diferentes (esquerda/direita/cima/baixo/zoom), com escadinha de atrasos no herói.

### Changed

- **courses:** Aplicado no herói (logo ↓, título ←, subtítulo →, CTAs ↑), estatísticas, cursos em destaque, posts, «Porquê», CTA final, e nas páginas Cursos, Blog e Sobre (hero, missão/visão/valores, estatísticas, 6 razões, CTA).
- **performance: Desempenho guardado** — só `transform`+`opacity` (GPU), UM IntersectionObserver para todo o site, durações ≤550 ms, `prefers-reduced-motion` desliga tudo.
- **gamification:** Desenhos espalhados por diferentes lados/lugares: grelhas de pontos, círculos concêntricos (guilhoché leve), rabiscos ondulados, estrelinhas de 4 pontas e cruzinhas.
- **ui:** Ícones de categorias (GraduationCap, Code2, Palette, Briefcase, Monitor, BookOpen, Trophy, Globe) em flutuação lenta, tamanho REDUZIDO (w-4/w-5), discretos e `pointer-events-none`.
- **ui: Mais ícones, menores e espalhados** — 2 medalhões pequenos (r=13, escala ½ via matriz `cm`) ANINHADOS no centro dos arcos guilhoché das laterais, com o MESMO motivo dinâmico da categoria.
- **general:** Fallback HTML em paridade: medalhões principais w-20→w-16, medalhões pequenos laterais, 6 estrelinhas + 6 losangos espelhados.

### Removed

- **badges: Badge do herói removido** — «🇲🇿 Plataforma de formação online de Moçambique» saiu do topo da página inicial; chave morta `h.badge` eliminada dos 8 idiomas.

### Quality

- **courses: Rabiscos novos** — 8 estrelinhas/losangos espelhados nos vazios laterais (topo 52/190/206/418/432/452), nos tons claríssimos de fundo; zero colisões (QA visual pdftoppm em curso e trilha).
- **payments:** test-cert-pdf.mjs +8 checks v2.105 (matriz ½ ×2, medalhões pequenos 57.00/810.89, rabiscos em 4 eixos) — todos verdes; invoice 21/21 intacto.
- **android:** i18n: 2.682 usadas, 0 em falta; tsc 0; eslint 0 erros (1 aviso pré-existente); build OK. Android build dispara em TODO push (v2.104).

## [v2.104.0] — 2026-10-07

Certificate review done — and the next level: richer background, more formal wording, restricted printing and the first feature EXCLUSIVE to the installed app.

### Added

- **certificates: Rich certificate background** — («Pode adicionar mais detalhes no fundo»): ultra-light dot grid on the top/bottom bands, guilloche medallions (concentric arcs) on the side edges and TWO mirrored medallions carrying the course category icon — vector, light tints that never disturb reading.
- **courses: Dynamic icons by course type** — : Programming/dev → code `< / >`; Marketing/sales → megaphone; Business/finance → briefcase; Design/art → palette; Excel/Word/IT → monitor; LEARNING PATHS → route with flag; no category → laurel with star. The mapping (`certMotifFor`) is shared by the PDF and the HTML fallback (lucide) — one language for both.
- **certificates: Formal closing formula** — : «E, para constar aos devidos fins, se lavrou o presente certificado.» — ×6 document languages (EN «In witness whereof…», FR «…pour valoir ce que de droit», ES/DE/SW equivalents) + ×8 in the HTML fallback.
- **android: In-app update check + direct download** — (installed app only): new Settings section «Atualização da aplicação» — asks the latest GitHub release via the new `/api/app-version` route, semver-compares with the installed version and opens the release APK in the system browser (InAppBrowser `_system`) for a one-tap install. ×8 languages.
- **android: Android build ALWAYS** — («Sempre acione build android»): `android-build.yml` now runs on EVERY push to main and attaches the APK/AAB to the GitHub Release (tag created on the spot, marked «latest») — the app downloads updates from it; broken trigger `branches: ain]` fixed to `[main]` + concurrency.

### Changed

- **certificates: More formal certificate wording** — : «Certifica-se de que» → «Certificamos que» (institutional voice); «concluiu com sucesso o curso» → «concluiu com aproveitamento o curso» (classic Lusophone certificate phrase); Title-Case subtitles; QR hint and footer in document register. doc-labels ×6 + i18n ×8 (HTML fallback matches).
- **certificates: Printing restricted to decision makers** — : the PRINT button disappears for students on the certificate (course/path) and invoice pages — students download and keep; admin and instructor keep printing.

### Quality

- **payments:** `test-cert-pdf.mjs`: +13 checks (motif mapping ×8, closing formula at y=245.28, dot grid ≥150, guilloche ≥6, left/right medallions, route motif on paths, code motif with category «Programação», formal PT/EN connectors + old ones extinct, pypdf «Certificamos que») — all green; invoice 21/21 intact.
- **i18n:** tsc 0 · eslint 0 errors (1 pre-existing warning) · build OK · i18n audit 2.683 used, 0 missing.

## [v2.103.0] — 2026-10-06

### Added

- **updates: Circular STAMPS from assets** — ("carimbo circular com logo no meio … guardar nos assets, assim como logo, e preparar as rotas/URLs para pegar carimbo"): two new baked assets built from the uploaded images — `/brand/stamp-lms.png` (double ring, "CARSAI ACADEMY" top arc, "VERIFICADO" bottom arc, the C-mark in the centre) and `/brand/stamp-carsaimz.png` ("CARSAI MOZAMBIQUE" + stars + CarsaiMz logo) — transparent red, stamped over the direction signatures (75 % alpha in the PDF via /SMask, opacity-75 in HTML); swapping a stamp = replacing the file in assets
- **team: Third signature: Carsai Mozambique** — the signatures section now has THREE columns in the fixed order: **Formador > Carsai Mozambique > Carsai Academy**; the parent project signs with CEO "Carimo S. Mpinda" as "Diretor Geral · Carsai Mozambique"; the platform column keeps the team director/secretary (or the CEO fallback) as "… · Carsai Academy"
- **certificates: Rich corner ornaments** — ("nos cantos, uns gráficos/desenhos ou setas, símbolos ou listras"): every corner of the certificate now has a double L-bracket, three diagonal stripes (the outer chord linking the bracket tips), a filled diamond and a chevron ARROW pointing to the centre — all vector, subtle orange, nothing collides

### Changed

- **certificates: Authenticity seal moved & shrunk** — the big rosette left the middle band and now sits TINY in the TOP-RIGHT corner, both in the PDF (r=16) and the HTML fallback card (w-10); the date/serial/QR band moved up to fill the space
- **certificates: Signatures are a fixed bottom section** — a divider now separates the signatures area at the bottom of the certificate; NOTHING else is joined to it; the HTML card mirrors it with a border-top section
- **badges: i18n complete sweep of dynamic keys** — a raw "nf.type.message" badge; every dynamic family was audited against the dictionaries and the gaps closed ×8 languages: `nf.type.message/comment/review/assignment/live` (types actually inserted by the platform), `s.archived`, `lty.multiple_choice/short_answer`; badge renderers also gained a humanized fallback so any future unknown type shows "Message"-style text instead of the raw key

### Fixed

- **payments: Invoice issuer is always "Carsai Academy"** — the invoice header pulled the organisation name from the database (which now read "Carsai Mozambique"); the invoice is a PLATFORM document, so the issuer is hardcoded to "Carsai Academy" in the PDF and the HTML card (address/NIF still come from settings; proven by a test variant where the org says "Carsai Mozambique" and the paper still reads "Carsai Academy")

### Quality

- **certificates:** `scripts/stamps-v2103.py` bakes the circular stamps (PIL: per-character arc text, rings, normalised 50 %-alpha uploads → solid red on transparent); `certificate-pdf.ts` loads both stamps with alpha; tests assert the seal coordinates moved, 4 corner chevrons, filled diamonds, the 3 signature captions (PT + EN + member variant) and the invoice issuer override — all green; i18n audit 2,675 used keys, 0 missing

## [v2.102.0] — 2026-10-06

### Changed

- **certificates: Certificate now reads as one sentence** — the body of the certificate is the continuous phrase "**Certifica-se de que [Student] concluiu com sucesso o curso [Course]**" (PT); the old two-line body ("for completing all lessons… with completion verified by the platform") and the "Awarded to" label are gone. The sentence opens above the big student name, a translated connector links the name to the highlighted course box ("concluiu com sucesso o curso"), and the course/trailing phrase completes it — the same reading flow in all 6 document languages (EN: "This is to certify that … successfully completed the course"; DE keeps German word order with "dass … hat:"; ES/FR/SW adapted)
- **courses:** The HTML fallback card (WebView without PDF viewer) mirrors the same sentence structure (new keys `pc.printCertifies`, `pc.printCompletedCourse`, `pc.printCompletedPath` ×8 languages, including Arabic and Chinese; the 3 retired keys were removed)

### Quality

- **certificates:** `doc-labels.ts`: `awardedTo`/`bodyCourse`/`bodyPath` replaced by `certifiesThat`/`completedCourse`/`completedPath` (×6); the certificate PDF lost the body-wrap block and the course box moved down 24 pt (top 266–300)
- **general:** Tests: `test-cert-pdf.mjs` extended with sentence checks (PT + EN present, old wording extinct, position invariants y=404.28/343.28/295.28, path connector) and pypdf text extraction of the sentence — all green
- **i18n:** i18n: 3 new keys ×8 languages + 3 dead keys removed ×8 (per-language unique anchors, idempotent); audit 2,675 used keys, 0 missing

## [v2.101.0] — 2026-10-06

### Added

- **certificates: WYSIWYG documents** — the certificate page and the invoice page now render the SAME PDF that the download button produces (embedded viewer); what you see is byte-for-byte what you download and print, so stamps/positions never differ from the downloaded file. Print now prints the PDF itself (identical positions); browsers/WebViews without an inline PDF viewer keep the HTML card as fallback (`navigator.pdfViewerEnabled`)
- **certificates: Modern certificate redesign** — centred logo ABOVE the platform name, thin frame with orange corner accents, the course inside a highlighted box with a side accent bar, and a vector AUTHENTICITY SEAL (scalloped rosette + round check, drawn by hand — zero images) between the serial and the QR; the HTML fallback card mirrors the new design (SVG seal)
- **certificates: Translated downloads** — every certificate/invoice download now ASKS THE LANGUAGE first (shared picker with the 6 Latin-script languages: Português, English, Español, Français, Deutsch, Kiswahili — native names); the fixed labels of the PDF are translated per language (title, subtitle, body, "Issued on", "Serial", QR hint, captions, fiscal labels of the invoice), names and course titles keep the original; decimal separator follows the language (85.5 / 85,5); the preview follows the chosen language too
- **certificates: Discord = public channel only** — NO in-platform message ever reaches Discord anymore: private/group messages, forum topics and every individual event (payments, enrolments, individual certificates, quizzes, tickets, withdrawals, new members…) were removed from the mirror; only PUBLIC announcements remain (course approved/published, blog posts, staff announcements, weekly digest)

### Changed

- **certificates: Course approval is public news** — when an admin approves a course, the announcement "course X was added and approved with success" goes to the community channel AND to every user's notification bell (public fan-out, guarded by state transition so edits don't repeat it); the certificate-issuance Discord message (individual) was removed — the student still gets the in-app notification
- **admin:** Discord settings panel now lists only the 4 public events and explains the policy

### Quality

- **certificates:** `src/lib/doc-labels.ts`: label packs per document language (certificate + invoice); geometry of the invoice is UNTOUCHED (the 14 coordinate invariants still pass, proven with a translated variant rendered at the same positions)
- **community:** `pdf-core.ts`: new `sealOps`/`circlePath` — Bézier circles in POSTFIX order (the first attempt used SVG-style prefix `C`/args and poppler rejected it — caught by visual QA); letter-spaced titles via PDF `Tc`
- **courses:** i18n: 4 new keys ×8 languages (document-language dialog ×3 + Discord public note) + refreshed values for `dis.ev.courses` and `dis.step7`; audit 0 missing
- **payments:** Tests: `test-cert-pdf.mjs` 18 checks (incl. logo-above-name coordinates, seal segments, EN translation) and `test-invoice-pdf.mjs` 21 checks (incl. EN variant at the same coordinates) — all green

## [v2.100.0] — 2026-10-06

### Added

- **certificates: Brand identity on every document (certificate, invoice, …)** — instead of the site URL, documents now show the platform NAME + LOGO; since the QR code already authenticates, the URL verification instructions were removed from the paper ("read the QR code" hint only)
- **certificates: Certificate signatures** — dedicated signature places for the TRAINER and the DIRECTION; names are rendered with a HANDWRITING font (Dancing Script, SIL OFL, embedded subset in the PDF); the direction signatory is a team member with a director/secretary role when available, otherwise the CEO "Carimo S. Mpinda" signs as "Diretor Geral"
- **general: Platform STAMP** — the logo is stamped over the signature area, semi-transparent (real alpha via PDF /SMask in browsers)
- **certificates: Black & white WATERMARK** — a very light grayscale logo is drawn in the background of certificates and invoices (baked pixels, prints faithfully)
- **certificates: Direct certificate PDF download** — download buttons no longer open the print page: the PDF is generated in-browser and downloaded straight away, with the SERIAL as filename (`certificado-<serial>.pdf`); A4 landscape layout mirrors the on-screen card (brand band, vector QR, verify data, signatures)

### Fixed

- **certificates:** Certificate print pages (course + path): header shows logo + name (no URL), the serial line lost the raw link, footer now explains the QR; buttons stacked by design; manual "Print" kept as a secondary action

### Quality

- **certificates:** Hand-rolled PDF core shared by invoice + certificate (`src/lib/pdf-core.ts`): binary assembler with byte-exact xref, JPEG passthrough (/DCTDecode) for brand images, canvas-based transparency (/SMask) for the stamp, vector QR (drawn as rectangles), TrueType embedding (/FontFile2) with a WinAnsi widths table; latin-1 encoding audited (accents verified with pypdf)
- **updates:** New brand assets under `public/brand/` (header logo, white band logo, B&W watermark) + handwriting subset at `public/fonts/signature.ttf`; tsconfig gains `allowImportingTsExtensions` so node tests can import the TS chain directly
- **certificates:** i18n: 3 new keys ×8 languages (verify-by-QR hint, certificate download toasts); audit 0 missing

## [v2.99.0] — 2026-10-06

### Added

- **badges: Invoices and payments split by TYPE** — the admin area gains a new filter (All types / Enrollment / Certificate / Premium) and every row/page/invoice shows a type badge; "invoice" now means any document issued by the platform
- **badges: Type shown on the invoice** — on screen (badge next to PAID) and in the downloaded PDF ("Tipo:" line in the details block)
- **certificates: Approving a certificate payment now issues the certificate IMMEDIATELY** — manual admin approval follows the full server-side flow (the old one did a bare update that skipped certificates, coupon counting, earnings split and the fiscal invoice)
- **certificates: Manual certificate issuing** — new "Eligible" tab in Admin › Certificates: students with a completed course plus the fee status (Paid/Pending/Unpaid) and an "Issue" button — works without payment on purpose
- **certificates: Certificates announced on Discord** — when issued (via approved payment or manually) the webhook receives the student's name and the course/path; the student still gets the in-app notification (email/push when enabled)

### Fixed

- **payments: Invoice PDF: date, "DETAILS" and "PAID" no longer print stacked** — the right column (number/date/stamp) was positioned off the left block's height and the PAID stamp fell inside the CLIENTE/DETAILS band; the right column now has a fixed position and the rule + band always start below both columns (verified with coordinate invariants + pypdf)
- **payments: Invoice buttons stacked** — "Download PDF" and "Print" now sit one above the other (design rule: buttons with multi-word text are never side by side)

### Quality

- **certificates:** New routes: POST /api/payments/approve (staff — full flow) and POST /api/certificates/issue (staff — validates completion, payment not required); certificates_eligible view
- **android:** Chat: Enter inserts a newline (no longer sends — sending is button-only) and the chat window now has a constrained height with fixed header/footer (on mobile the input used to disappear off-screen); i18n 11 keys ×8 (audit 2.669, 0 missing)

## [v2.98.0] — 2026-10-06

### Fixed

- **courses:** ADMIN MENU: the «Team» option (team_members management) showed «Testimonials» — it reused the tm.title key, which belongs to the TESTIMONIALS module (both entries displayed the same label since the team page was added). The page body already had its own team.adminTitle keys; now the menu has its own ad.team key ×8 languages
- **admin:** Q&A MODERATION PAGE STUCK LOADING FOREVER — a v2.91 double-wrap bug: api.view() already returns the response BODY { data: [...], stats: {...} }, but the client read «r.data.data» (= undefined) → setRows(undefined) → <Loading> forever. Fixed in 3 places (qa_moderation in admin.tsx; category_champions in public.tsx and gamification.tsx — those two silently hid the champions podium since the same bug), all with defensive Array.isArray handling of both shapes
- **payments:** INVOICE: real «Download PDF» button added — generates a true PDF in the browser with ZERO new dependencies (hand-built PDF 1.4: catalog/page/content-stream/xref, Helvetica/Helvetica-Bold/Courier, WinAnsi encoding, fixed Portuguese fiscal labels, green PAID stamp); in the native app it saves to the device via cordova-plugin-file (same path as chat attachments)
- **badges:** INVOICE: the print button returned BLANK paper (2 empty pages) — the v2.63 global print rule «body * { visibility: hidden }» applied to EVERY page in print, so any page without a data-print-target printed nothing. Now the blanket hiding only applies when a target is chosen; the student invoice got its own target (student_invoice) with BLACK text on paper (in dark theme white text was invisible on the un-printed dark background), the PAID badge keeps white-on-green via print-color-adjust, and all print buttons (invoice + partner monthly/invoice) clean the target on afterprint so it never stays stuck on the body
- **courses:** i18n: 4 new keys ×8 languages (ad.team, inv.downloadPdf, inv.downloaded, inv.savedDevice) — audit clean: 2,656 keys, 0 missing; lesson logged: per-language anchors must be UNIQUE inside each dict file (3 languages per file) or insertion duplicates

## [v2.97.1] — 2026-10-06

### Fixed

- **payments:** APK WORKFLOW FIXED — the Gradle error «android.defaultConfig.versionCode is set to 0, but it should be a positive integer»: when the android-build workflow runs on a BRANCH (manual "Run workflow" or right after the release workflow), GITHUB_REF_NAME was the branch name («main») and the old awk converted text to 0, or `git describe` failed on the shallow checkout (fetch-depth=1) → 0.0.0 → CAP_VERSION_CODE=0 → the patch wrote versionCode 0 → Gradle refuses at configure time. NOW: the version always comes from package.json (kept in sync by bump-version.mjs), the tag is only used when the ref IS a tag, X.Y.Z sanitization is mandatory (a stray 0.0.0 is rejected too), and versionCode is computed with node and guaranteed >= 1 (fallback 10000)
- **android:** Defense in depth in cap-android-patch.mjs: it NEVER writes versionCode <= 0 — if CAP_VERSION_CODE arrives empty/0 it derives the code from the X.Y.Z version (major*10000+minor*100+patch, same formula as the workflow), and if even that is missing it keeps the template's versionCode 1 with an honest warning (0 would break the Gradle configure phase)
- **desktop:** windows-build.yml (both jobs) had the same disease — stale hardcoded versions 2.27.0/2.84.0 in the else branch and the 0.0.0 fallback: now gets the same package.json + sanitization treatment, so desktop artifacts never carry a wrong version either
- **notifications:** Verified locally: 6 trigger scenarios simulated (dispatch on branch, workflow_run with describe failing, 0.0.0 arriving anyway, tag push, empty ref) — all produce a valid version + positive versionCode; the patch script was exercised with 3 scenarios (vcode=0 derives, empty keeps template, normal path)
- **android:** Artifact storage quota FIXED: 9.7 GB of old build artifacts (30-day retention, ~120 items) had exhausted GitHub's quota — the APK upload failed with «Artifact storage quota has been hit» even though Gradle compiled fine (the real build error seen earlier was already dead). All old artifacts deleted (release downloads are release ASSETS and never count toward the quota), retention cut to 7 days, and both build workflows (android + windows/linux) now wipe artifacts older than 24 h before compiling; "Attach to Release" also moved BEFORE the artifact upload so a full quota can never block delivery again
- **android:** No app code changes, no schema, no i18n — the site/PWA are untouched

## [v2.97.0] — 2026-10-06

### Added

- **accounts:** FCM HTTP v1 (service account) added — the CURRENT Google path for new projects (the legacy server-key API is shut off for projects like carsai-lms): paste the service-account JSON in the Firebase tab and native-app push tokens (push_tokens provider=fcm) receive real push via https://fcm.googleapis.com/v1/projects/<id>/messages:send, authenticated with a JWT RS256 signed in-process (node:crypto, no new dependencies) with an OAuth2 access-token cache (1 h)
- **admin:** fcm_service_account stored in site_settings, added to the SENSITIVE list (contains a private key — never leaves the server, admins only)
- **i18n:** i18n: 3 new keys ×8 languages (set.pushSaLabel/set.pushSaHint/set.pushFcmLegacyNote) — audit clean: 2,653 keys, 0 missing

### Changed

- **admin:** PUSH IS NOW CONFIGURABLE IN 2 CLICKS — answered in the panel: the answer was that the SERVER-side keys were never pasted (the google-services.json only teaches the APP to RECEIVE; the server needs its own keys to SEND) AND the push settings block was buried in the middle of the huge "Overview" tab since v2.35. The whole push block (VAPID public/private + one-click generator + FCM key) MOVED into the Firebase tab — one obvious home for everything push

### Fixed

- **android:** Status/hints fixed: the notifications composer now considers push "configured" when VAPID public OR service account OR legacy key exists (previously only the legacy key counted); sending order is VAPID (browsers) + service account v1 (Android), legacy key as fallback

## [v2.96.1] — 2026-10-06

### Fixed

- **android:** APK/desktop export build broke since v2.93: the dynamic /firebase-messaging-sw.js route (reads Firebase keys from the DB on the server) uses force-dynamic, which is incompatible with the static export (output: export) used by build-app-export.mjs — «Failed to collect page data for /firebase-messaging-sw.js». The route is now in the script's MOVE_ASIDE server-only list (moved aside during the export build, restored afterwards, same pattern as /api, /b, /c, /t, robots, sitemap, proxy). The web/PWA site keeps serving the SW normally from Vercel; the native app uses NATIVE FCM (google-services Gradle plugin since v2.95), so nothing is lost
- **updates:** Verified locally: node scripts/build-app-export.mjs passes end-to-end again (exit 0, UI complete, relative assets + fetch shim + watchdog injected)

## [v2.96.0] — 2026-10-06

### Fixed

- **badges:** Firebase FINALLY visible: it had its own TAB in Admin → Settings (report: «I don't see anything about firebase in the settings, I only see tabs: Overview / Payment methods / Email / AI Chatbot / Discord»). The Firebase panel was buried at the BOTTOM of the Discord tab since v2.95 — now there is a dedicated «Firebase» tab (flame icon, label in all 8 languages) with the 6 database fields (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket), origin badges (DB/env/missing), the step-by-step guide AND its own Save button (it previously depended on the Discord tab's Save, easy to miss)
- **ads & partners:** i18n: 1 new key ×8 languages (ad.tabFirebase) — audit clean: 2,650 keys, 0 missing

## [v2.95.0] — 2026-10-06

### Added

- **ads & partners:** i18n: 11 new keys ×8 languages (au.ssoWith + ad.fbFApi/fbFProject/fbFSender/fbFApp/fbFVapid/fbFBucket/fbViaDb/fbViaEnv/fbWebNote/fbDbHint) — audit clean: 2,649 keys, 0 missing

### Changed

- **notifications:** FCM legacy server key also read from the database (site_settings.push_fcm_key — stays in the SENSITIVE list, never leaves the server) with FCM_SERVER_KEY env fallback (src/lib/push-send.ts); the VAPID web-push pair was already DB-based since v2.35
- **accounts:** Social login is now GENERIC: /api/auth?providers=1 returns EVERY provider activated in the Supabase console and the auth page renders a button for each automatically — Google, GitHub, Facebook, Apple, Microsoft, Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS, Figma (closed safe-list; unknown keys never pass). Activate in Supabase → button appears; deactivate → disappears; zero deploys. The callback flows (web fragment → /api/auth action=oauth; native InAppBrowser bridge) were already provider-agnostic
- **badges:** Admin Firebase panel rewritten: inputs for all 6 database fields, per-field origin badges (DB / env / missing) and an honest note that the WEB App ID comes from a Web app in the Firebase console (google-services.json only carries Android apps)

### Fixed

- **admin:** Firebase configuration now lives in the DATABASE: new fields in Admin → Settings → Discord/Firebase (fb_apikey, fb_project_id, fb_sender_id, fb_app_id, fb_vapid, fb_storage_bucket) are saved to site_settings with the regular Save button and work WITHOUT redeploy; the NEXT_PUBLIC_FIREBASE_* env vars remain as per-field fallback — new src/lib/firebase.ts resolver (BD first, env after) shared by the client SDK and the dynamic /firebase-messaging-sw.js

### Quality

- **android:** google-services.json committed to the repo root (project carsai-lms — apps com.carsailms + com.carsaimz.lms); cap-android-patch.mjs copies it into the Android build and wires the google-services Gradle plugin (4.4.2) ONLY when the APK applicationId matches a package in the JSON (idempotent, defensive) — native FCM is now plug-and-play for the next APK

## [v2.94.0] — 2026-10-05

### Added

- **i18n:** Full-page BOOT OVERLAY until the database is ready: brand logo (object-contain, never stretched) + translated text (boot.loading ×8 languages) + spinner; fades out in 300 ms as soon as the session check finishes; after 4 s on a slow network the message switches to boot.slow — new src/components/boot-overlay.tsx
- **android:** Deep links `carsailms://`: the Android package now registers the custom scheme (intent-filter injected by cap-android-patch.mjs into AndroidManifest.xml, idempotent) AND https://carsailms.vercel.app; in-app navigation is handled by the new src/lib/deep-links.ts (strict route parser: 13/13 security tests — rejects embedded external URLs and double-slash tricks), with @capacitor/app v7 listening to appUrlOpen/getLaunchUrl; PWA/web side registers `web+carsailms` in the manifest (protocol_handlers → /?link=%s) and parses ?link= on boot
- **android:** Permissions clarified: sending documents/images needs NO Android permission — the chat paperclip opens the system document picker (SAF); the only future permission will be notifications, once Firebase keys are added (panel already prepared in v2.93)

### Changed

- **accounts:** FASTER startup: boot cache in sessionStorage — profile + settings are restored instantly on return visits (10-minute TTL) while the network revalidates in the background (stale-while-revalidate); first-ever boot still needs the API roundtrip, every other one paints immediately; logout clears the cache
- **android:** Downloads that actually work in the app: chat attachments (images + documents, DM and groups) now download on the APK via cordova-plugin-file (WebView ignores the download attribute for data-URLs) and show «saved to device»; on the browser the normal <a download> path is kept — shared helper src/lib/download-file.ts

### Fixed

- **android:** Splash image FIXED (stretched vertically): the launcher foreground had the logo filling the WHOLE 1024px canvas, outside the adaptive-icon safe zone (66/108) — on Android 12+ the system splash crops/scales it into the icon circle (looks stretched). Now the foreground is regenerated with the logo at 58% centred (scripts/gen_splash_v294.py, sources preserved as assets/*-source.png), splash-port.png (1080×1920) and splash-land.png (1920×1080) give each orientation the right proportions, and the plugin scaleType changed CENTER_CROP → FIT_CENTER (no distortion, letterboxed on the brand background)

## [v2.93.0] — 2026-10-04

### Added

- **badges:** Social profiles are now CLICKABLE everywhere someone's profile appears: forum (topic list, topic page and every reply), blog post comments, course reviews, lesson Q&A, direct chat (conversation list, header, admin moderation), group chat, friends/requests/search and group members — new shared `ProfileLink` component navigates to `/u/<username>` (or `/u/<id>` when the member has no username yet); opens the public social profile (friend button, badges, courses)
- **admin:** Firebase PREPARED (plug-and-play): new `src/lib/firebase.ts` (lazy SDK — loads ONLY when keys exist, zero bundle cost otherwise), FCM token helper, analytics helper honouring Do-Not-Track, `/firebase-messaging-sw.js` generated dynamically with the keys injected server-side; Admin → Settings → Firebase panel shows live key status (green/amber) + 4-step activation guide; full guides docs/FIREBASE-GUIA.md (PT) + docs/FIREBASE-GUIDE.md (EN); same `NEXT_PUBLIC_FIREBASE_*` names the wizard (step 5) already saves; `firebase` v12 dependency added (dynamic import)
- **i18n:** i18n: 11 new keys ×8 languages (u.viewProfile + admin.fb.*) = 88 insertions; automated audit: 0 missing keys across 2,640 keys ×8 languages

### Changed

- **accounts:** Views now return `author_username` / `user_username` / `other_username` / `sender_username` (forum ×2, post comments, reviews, Q&A, conversations, chat search, messages) so profile links can use clean @username URLs with automatic id fallback
- **android:** Toasts never clipped at the top anymore: the Sonner toaster now offsets by `env(safe-area-inset-*)` on all edges (desktop `offset` + `mobileOffset` for <600px) — in the Android app (edge-to-edge status bar) the toast top no longer hides behind the status bar

### Fixed

- **courses:** Commenter avatars FIXED on posts: blog post comments and course reviews showed only a letter circle — now they show the real `avatar_base64` via `UserAvatar` (views `post_detail` and `course_detail` now join commenter/reviewer username + avatar)

## [v2.92.0] — 2026-10-04

### Added

- **community:** Forum rich text (Quill 2): the topic content field is now a full editor (headers, bold/italic/underline/strike, ordered/bullet lists, blockquote, code block, links, clear formatting) — new shared components RichTextEditor/RichTextView (src/components/lms/rich-text.tsx)

### Changed

- **community:** Safe rendering: topic HTML is sanitized with DOMPurify on the client (plain-text fallback before hydration); pasted images are discarded (no base64 blobs); list previews convert HTML → plain text (src/lib/rich-text.ts, also used by the Discord mirror so no tags leak into Discord)
- **i18n:** API: forum topic body limit raised 8 000 → 20 000 chars to accommodate HTML (client-side check with a translated message, forum.bodyTooLong ×8 languages)
- **community:** Forum page margins: horizontal padding on the list and topic pages (px-3 sm:px-6) — content no longer touches the screen edges
- **general:** Replies stay plain text on purpose (simpler, safer); can gain the same editor later if wanted

## [v2.91.1] — 2026-10-04

### Fixed

- **i18n:** Forum i18n: missing `forum.empty` key added in all 8 languages (it rendered as the raw key on the empty list); full audit of every key used in code (2,628) across all 8 languages now reports zero gaps — new reusable script scripts/i18n-audit.mjs
- **android:** Forum mobile responsiveness: category chips scroll horizontally on phones (no more 3 wrapped rows), topic/reply action buttons move to a bottom row on small screens (no more squeezed titles), compact icon-only back button, adaptive paddings/typography, full-width primary buttons, scrollable new-topic dialog on short screens
- **general:** CI fix: reverted the eslint 10.11.0 bump (dependabot) back to 9.39.5 — eslint-plugin-react still crashes under ESLint 10 (context.getFilename removed) and broke the «bun run lint» quality job; `npm run lint` is green again (0 errors, 4 pre-existing warnings)
- **i18n:** Housekeeping: generated scripts/tmp-i18n/ dict copies untracked and gitignored

## [v2.91.0] — 2026-10-03

### Added

- **courses: Offline mode completed (PDFs)** — : the pending "full offline reading mode" item is now closed — PDF lessons can be saved to the device (IndexedDB, `src/lib/offline-pdf.ts`: max 10 PDFs, 30 MB each, oldest evicted) via a new "Save offline" button next to the PDF lesson (web/PWA; the native APK keeps its own Cordova save). The Offline reader page (student/offline) now lists saved PDFs with size/date, opens them in an embedded viewer (blob URL) or in a new tab, plus the v2.72 text lessons — one combined counter. Works with the v2.51 service worker offline shell.
- **android:** i18n: 61 new keys × 8 languages (488 insertions, script-verified): `forum.*` (43), `dis.step1..7/stepsTitle/verifiedNote/ev.forum`, `off.pdfTitle/textTitle/pdfOpen/pdfTooBig`, `qa.report`, `qaMod.userFilter/userFlag`, `n.forum`. Header navigation + footer + mobile sidebar now include **Forum**.

### Changed

- **admin: Discord bot — ready to activate, documented** — : nothing was missing in the app itself (built-in bot since v2.85/v2.86), so this release ships a compact **step-by-step activation guide inside Admin → Settings → Discord** (7 steps + honest note about Discord verification: works in your own server unverified; verification is only required for public bots in 100+ servers) plus complete guides in the repo: `docs/DISCORD-BOT-GUIA.md` (PT) and `docs/DISCORD-BOT-GUIDE.md` (EN) — application creation, invite URL (scopes + minimal permissions), credentials, command registration, webhook events, troubleshooting table (incl. 403/404 and 50240) and security notes.

### Fixed

- **badges: Community forum (complete)** — : new public page `/forum` (guests can read; sign-in to post/reply). 5 fixed categories (general / courses & lessons / questions / suggestions / off-topic), search (title/body/author), thread cards with author avatar/role badge, reply count and last-activity ordering (pinned first). Thread page with replies, reply box, author can delete own content. **Moderation**: admin can pin 🔒 / lock / hide / unhide / delete inline (list + detail); hidden topics stay visible to their author with the reason. **User reports**: any signed-in user can report a topic or reply (spam / offensive / other + note) — the content is hidden with `mod_source='user_report'` + reason, and admins revert from the forum itself. Schema: new tables `forum_threads` + `forum_replies` with a trigger that keeps `replies_count` and `last_activity_at` exact on insert/delete (idempotent — run "Repair schema" once after deploy). New views `forum_threads_list` + `forum_thread_detail` (fine-grained visibility rules server-side). Discord: new mirror event **forum** (new topics) in the webhook events list.
- **badges: Better Q&A moderation (human loop)** — : students can now REPORT a classmate's question directly in the lesson Q&A (flag button → same report dialog as the forum) — it is hidden with `mod_source='user_report'` and a short reason. The admin moderation page gains a "Reported" tab with count and a "Reported by a user" badge. **Bug fix**: the view behind the admin Q&A page only ever returned VISIBLE questions, so the "AI-flagged" (v2.90) and "Hidden" tabs showed a count but an EMPTY list since their introduction — the admin page now requests `status=all` and all tabs populate for the first time.

### Quality

- **general:** Validation: tsc 0; eslint — exactly the 49 pre-existing errors (baseline unchanged); build OK.

## [v2.90.0] — 2026-10-03

### Added

- **courses: AI moderation of the Q&A** — ("flag sensitive content before the instructor sees it"): every student question in a lesson is ALWAYS saved first, then classified by the platform's configured AI provider (Settings → Chatbot chain with env fallback). Clearly improper content (hate, harassment/bullying, sexual, violence, illegal/fraud, spam) is auto-hidden with `hidden=true` + `mod_source='ai'` + a short reason saved in `mod_reason` (written in Portuguese, prefixed by category like "[spam] …"). Everything else stays visible; if the AI is unavailable or times out (12 s cap) the question simply stays visible — honest fallback, content never lost. The admin moderation page gains an "AI-flagged" tab with the count and shows the AI reason under flagged rows; the INSTRUCTOR (course owner) gets a "Show flagged" toggle in the course Q&A card: hidden/flagged questions appear dimmed with the reason and a "Show again" button. Schema: `lesson_qa.mod_source` + `mod_reason` (idempotent — run "Repair schema" once after deploy).
- **courses: AI syllabus import (PDF/DOCX → course draft)** — : new "Import syllabus with AI" button in My Courses — upload a PDF, DOCX, TXT or MD file (or paste text, min. 80 chars) and the AI structures it into modules → lessons (max 8 × 12) with one-line summaries, creating the draft course's lessons server-side (text lessons, course stays in draft until reviewed and published). Only EMPTY course fields are filled from the AI proposal (title/description/level) — the owner's content is never overwritten. If the AI fails or is not configured, nothing is written and the empty placeholder draft is cleaned up. New route `/api/syllabus-import` (owner/admin only, rate-limited 6/5 min, 45 s AI cap) + shared file extractor `src/lib/file-text.ts` (PDF via unpdf as before, DOCX via mammoth — the knowledge-base RAG now also accepts DOCX as a bonus).
- **i18n:** i18n: 16 new keys × 8 languages (128 insertions, script-verified): `qaMod.aiFilter/aiFlag`, `qa.aiBadge/aiShowFlagged/aiHideFlagged/aiFlag/aiUnhide`, `in.aiImport*` (×9).

### Quality

- **general:** Validation: tsc 0; eslint — only the 3 pre-existing errors (baseline shifted +29 lines, same code); build OK.

## [v2.89.1] — 2026-10-03

### Changed

- **i18n:** No application code, schema or i18n changes in this version — documentation/version maintenance only.

### Fixed

- **ads & partners: Audit of the two "pending" ROADMAP items against PRODUCTION: both were already delivered** — they had been carried forward release after release by the docs scripts. (1) The ad «Reportar» button + denúncias management page shipped in v2.61–v2.63 (table `ad_reports`, reasons, admin section with filters + deactivate/delete/dismiss + partner notification) and its visibility bug was fixed in v2.84.0 (dialog z-index + always-visible section); (2) Linux desktop packaging shipped in v2.84.0 — the `desktop-build` workflow has a full Linux job and the releases v2.87.2, v2.88.0 and v2.89.0 ALL carry `CarsaiAcademy-x86_64.AppImage` (103 MB) + `CarsaiAcademy-amd64.deb` (71 MB), verified via the GitHub API. Both items are now marked done in the ROADMAP.

### Quality

- **android: APK/AAB reruns 2.47–2.86.1: the backlog was already complete** — an audit of all 43 releases shows every tag from v2.40 onward has its APK, EXCEPT **v2.84.0** (the storage-incident victim: the builds SUCCEEDED but the uploads failed, so the release has zero assets). A re-run of both workflows (android-build + desktop-build) for v2.84.0 was triggered **via the API — no push needed** (run attempt 2); when it completes, the v2.84.0 release gains its APK/AAB + exe + AppImage/deb. v2.39.0 and v2.1.0 predate the APK-by-release policy and stay as they are.

## [v2.89.0] — 2026-10-03

### Changed

- **accounts: Social profile name/text rendered almost vertically (one letter per line)** — root cause proven in a real browser at phone width: the header row is `flex flex-wrap`, and the text column used `flex-1` (flex-basis **0**). Flex-wrap line-packing only considers BASE sizes, so avatar (80px) + action buttons (161px) fit on ONE line and the text column inherited just the leftover — measured **13px wide × 252px tall (9 lines)** for "CarsaiDev". Giving the column `min-w-[10rem]` makes the buttons wrap to the next line instead (validated live: 13px → 190px, 9 lines → 1). Applied to the public profile (/u/…) AND the ProfileIdentityCard (own profile in all areas — same pattern).
- **payments: Admin dashboard charts "only show some numbers"** — two stacked causes: (a) the API built month buckets ONLY from months that HAVE data (`Object.entries(...).slice(-6)`), so with no recent payments the revenue/enrollment mini-bars were empty or showed misleading scattered months; now it returns CONTIGUOUS months ending at the current one (6 → auto-extends to 12 when history exists, same policy as analytics v2.88.0); (b) with tiny values the CSS bars had 0px height (only the "0k"/count labels were visible) — bars now get `minHeight: 3px` when > 0, month labels show MM/YY (was MM only), small values print as raw numbers instead of "0k", and when a window is truly empty the card shows the honest dashed note with the historical total ("No records in this period — Total revenue: 0 MZN").
- **community: Trainer document window (KYC review) not responsive / too wide** — inline document images used `max-h-80 w-auto` with NO `max-w-full`, so a wide scanned document grew to its intrinsic width and overflowed the dialog on phones; now capped to the dialog width.

### Fixed

- **accounts: Users page search bar too long on phones** — fixed `w-64` (256px, ~70% of the screen) now `w-44 sm:w-64` (same on the Instructors page, which shared the pattern).
- **live:** Validation: fix mechanism proven live on the production page via style injection before coding; tsc 0; eslint — only pre-existing errors (baseline via git stash); build OK.

## [v2.88.0] — 2026-10-03

### Removed

- **gamification: Silent 1000-row cap removed (server, `views` API):** — the shared `all()` helper fetched `select('*')` without pagination — hosted Supabase/PostgREST truncates at 1000 rows per request WITHOUT any error, and physical (heap) order puts the OLDEST rows first, so once a table grew past 1000 rows the analytics would silently lose all recent records (KPIs capped, charts empty). `all()` now paginates with `.range()` up to 5,000 rows/table and keeps the resilience contract (error → whatever was fetched, missing table → empty list).

### Fixed

- **courses: "Enrollment & revenue charts show nothing" — the charts were working, the WINDOWS were empty.** — Production audit (public stats API) showed a young platform: total enrollments can fit in a few rows, so the fixed "last 30 days" / "last 6 months" windows genuinely hold zero events and the charts drew a flat zero line / no bars — indistinguishable from a broken chart. Three changes turn "looks broken" into "explains itself":
  - **Auto-extending windows (server):** when the 30-day window is all zeros but the platform HAS history, the activity series switches to MONTHLY buckets since the first event (max 12 months) and the card title changes to "Activity — full history (monthly)". Same idea for revenue: if the 6-month window is all zeros but approved payments exist, it extends to 12 months ("Revenue by month (12 months)"). New fields `series_window` / `revenue_window` tell the UI which title to use.
  - **Honest empty state (UI):** when a chart's period truly has no records (and no history to extend to), the chart area now shows a clear dashed note — "No records in this period — historical totals remain in the cards above" — with the historical totals (users · enrollments, or total revenue), instead of a silent blank box with axes.
  - **Tiny data made visible:** bars got `minPointSize={3}` (even a small payment shows a sliver) and the monthly activity series draws r=3 dots on each point, so 1-3 events read clearly at chart scale; X-axis label density adapts (every point when ≤ 15 buckets).
- **i18n:** i18n: 3 new keys × 8 languages (`an.activityAll`, `an.revenue12`, `an.noDataPeriod`) = 24 insertions. Auth chain re-verified end-to-end (app Bearer header → `sessionFromRequest` → admin check) — no changes needed; chart rendering fixes from v2.87.1 (ResizeObserver polyfill + ChartGuard) remain.

## [v2.87.2] — 2026-10-03

### Changed

- **android: Splash screen showed the Capacitor logo instead of the Carsai brand** — the Capacitor 7 Android template ships `splash.png` in 11 drawable variants (`drawable/`, `drawable-land-mdpi…xxxhdpi/`, `drawable-port-mdpi…xxxhdpi/`) and Android ALWAYS picks the most specific qualifier — on a phone held in portrait that is `drawable-port-*/`, so replacing only `drawable/splash.png` (v2.87.0) left the stock Capacitor splash on screen. The patch now overwrites ALL variants (validated locally: 11/11 hashes equal to the brand 2732×2732 splash, launcher icons 5/5 densities + adaptive foreground/background already brand).
- **android: Sidebar drawer went under the status bar** — the header already honoured `env(safe-area-inset-top)`, but both off-canvas sidebars (public right drawer and admin/mobile left drawer) did not, so their first rows were drawn behind the translucent status bar on edge-to-edge Android. Both now add `pt-[env(safe-area-inset-top)]` + `pb-[env(safe-area-inset-bottom)]`; the admin drawer's close button moves down accordingly (`top-[calc(env(safe-area-inset-top)+12px)]`). No visual change on desktop browsers (insets are 0).

## [v2.87.1] — 2026-10-03

### Added

- **i18n:** New keys in all 8 languages: `an.chartsFail`, `an.chartsFailHint`, `dis.botNotInGuild`.

### Fixed

- **android: Admin analytics: charts not rendering on some devices** — recharts' `ResponsiveContainer` calls `new ResizeObserver(...)` with no guard; on older Android WebViews (Chrome < 64) and embedded browsers it throws inside a `useEffect` and the analytics charts die silently.
  - Tiny ES5 `ResizeObserver` polyfill (≈25 lines) injected `beforeInteractive` in the root layout — installs itself ONLY when the API is missing, delivers initial + changed sizes, and drives `ResponsiveContainer` exactly like the native API (verified in a real Chromium run with the polyfill forced).
  - New `ChartGuard` error boundary wraps all three admin charts — if a chart ever fails on an unknown device, the page keeps working and shows a polite "charts unavailable" note instead of dying silently.
  - Chart animations disabled (`isAnimationActive={false}`): background tabs / slow WebViews throttle `requestAnimationFrame`, which could leave animated charts permanently invisible; charts now draw instantly.
- **admin: Discord registration with server scope now explains 403/404** — : when `discord_guild_id` is set but the bot is not in that server (or the ID is wrong), the panel shows a clear message ("invite the bot via OAuth2 → URL Generator and double-check the ID") instead of a raw Discord error.

## [v2.87.0] — 2026-10-03

**The Android app was rebuilt from scratch on Capacitor** (Cordova's official successor, maintained by Ionic), after 3 generations of Cordova APKs (v2.27–v2.43 and v2.84–v2.86.2) opened "without styling and without clicks".

### Changed

- **android: REAL app:** — the APK still bundles the complete UI (webpack static export, 5.5 MB) and fetches data from the production API with a Bearer session (`carsai_app_session`); it is not a website webview.
- **ads & partners: Native plugins kept** — through Capacitor's Cordova compatibility layer: statusbar (theme sync), device, network-information, inappbrowser (OAuth/ad links) and file (offline PDF) + `@capacitor/splash-screen`.
- **android: 🛟 Hydration watchdog (ultimate safety net):** — if the UI fails to boot within 7 s on a device (old WebView, failed chunk, whatever), a banner appears with an **«Abrir versão web / Open web»** button that opens the online platform INSIDE the app (`allowNavigation`), and the incident is reported to `/api/errors` — the owner can now SEE in the admin panel when any device fails to hydrate (with its user-agent). If hydration arrives late, the banner removes itself.
- **android: Observability for the original problem:** — watchdog reports (`app_no_hydration`) land in the admin error management with the WebView user-agent — no more blind debugging.

### Removed

- **android:** `config.xml` (Cordova) removed; `bump-version.mjs` updates `capacitor.config.ts`; the `android-build` workflow rewritten (`cap add android` → patch → `cap sync` → gradle assembleDebug/assembleRelease/bundleRelease).

### Fixed

- **android: Why Capacitor:** — Cordova's WebViewAssetLoader serves the app under `https://localhost/www/…` — any slip in export paths (absolute `/_next/…`) made ALL assets 404 and opened bare HTML. Capacitor serves assets from its own local server **at the root** of `https://localhost` with correct MIME types and relative paths — the entire bug class is gone.
- **desktop:** Desktop (Windows/Linux Electron) uses the same fixed export — no changes needed.

### Quality

- **android: Brand adaptive icons** — (foreground/background, 5 densities) + dark `#1c1917` splash; version/versionCode injected into build.gradle on CI; release signing via gradle (`CARSAI_*`, same keystore secrets).

## [v2.86.2] — 2026-10-03

### Changed

- **android:** THREE chained causes, all reproduced and validated in a Cordova WebView simulation (served under `https://localhost/www/`, matching cordova-android 10+ WebViewAssetLoader):
- **courses:** (2) **Data 404** — `/api/…` requests went to the local origin (the `app-fetch` interceptor depends on module execution order and didn't always run in time); a NATIVE fetch shim (API_BASE + Bearer from `carsai_app_session` + `X-Carsai-App`) is now injected into `<head>` BEFORE any chunk
- **security:** VALIDATION under `/www/`: 4 stylesheets (747 rules), themed background applied, React hydrated, hash navigation working, fetch shim active (production CORS already allows `https://localhost`)
- **android:** `config.xml` gained `<allow-navigation href="https://localhost/*" />` — WebView internal navigations never leave the app
- **desktop:** Bonus: Electron (Windows/Linux) uses the SAME export — desktops get the real working app too

### Fixed

- **android:** (1) **CSS and JS 404** — the Next export emits ABSOLUTE paths (`/_next/…`, `/logo.png`), but Cordova serves assets under `https://localhost/www/…` (not the root): the WebView opened naked HTML, no stylesheets, no JavaScript. The export now rewrites ALL `(src|href)="/…"` refs to relative (`./…`) and injects an absolute `TURBOPACK_CHUNK_BASE_PATH` derived from `document.baseURI` — resolves correctly under `localhost/www`, `file://` and Electron
- **courses:** (3) **Dead hydration (zero clicks)** — with Turbopack, the static export's bootstrap module (94553) never ran (the otherChunks promise never resolved, silently): the HTML stayed static forever — not a single click responded. The app export now uses **WEBPACK** (`next build --webpack`), which hydrates correctly: validated with React fibers on the DOM, `window.next` present and real clicks navigating (`#/auth?tab=login`, email input)

## [v2.86.1] — 2026-10-03

### Changed

- **admin:** ROOT CAUSE: the admin editor saves the post image into the `thumbnail_base64` column, but the HOME, the POST page itself (SPA) and the SSR `/b/[slug]` page only read `cover_base64` (a column no editor fills) — only the blog list, which already read the thumbnail first, showed the image while the others fell back to the gradient
- **blog:** Home (latest articles section) and the post page now render `thumbnail_base64 || cover_base64`; the `Post` type gained official `thumbnail_base64`/`category` fields (fewer casts)
- **community:** `/api/cover/[id]` (social/OG shares) now FALLS BACK to the thumbnail when there is no cover — WhatsApp/Facebook/X/Twitter previews get their image back
- **blog:** SSR `/b/[slug]` page (SEO) gained the article's featured image (`<img>` served by `/api/cover` with caching) when the post has one
- **gamification:** Discord rejects a bulk overwrite (PUT) that would remove the app's Entry Point command (type 4): «You cannot remove this app's Entry Point command in a bulk update operation» — even with a perfectly correct Application ID and Token
- **blog:** «Register /lms commands» now FETCHES the existing commands and PRESERVES the type-4 one(s) in the PUT payload (writable fields only, read-only ones stripped); if the PUT still fails, it falls back to individual POST per command (which deletes NOTHING)
- **gamification:** Result: apps created on the Discord portal with an Entry Point command can register `/lms` + `/chat` without wiping anything

## [v2.86.0] — 2026-10-03

### Added

- **courses:** New shared engine `src/lib/chatbot-engine.ts`: the chatbot brain (admin panel config, database context, RAG over indexed lessons, real-time tools — FX, weather, Wikipedia — and the full provider chain) was extracted from the /api/chat route and now feeds BOTH the on-site widget AND the Discord commands
- **certificates:** NEW INTERNAL notification layer (panel bell), independent of SMTP: new direct message (recipient), new comment on the article (author), new review (instructor), new enrollment (instructor), certificate issued (instructor), course published (instructor), article published (author), assignment submitted and quiz completed (instructor) — the actor never self-notifies
- **quizzes:** NEW automatic emails (existing red/white template, in each user's language): message received (capped at 1 per conversation/10 min), article comment, course review, enrollment and course completion for the INSTRUCTOR, course approved/published, article published, withdrawal decision (approved/paid/rejected) and assignments/quizzes for the instructor
- **courses:** TEAM emails (PT): course submitted for approval, pending partner article, new withdrawal request and ad report
- **quizzes:** 4 NEW Discord events (18 total): **Blog comments**, **Direct messages** (opt-in), **Assignment submissions** and **Quiz results** — plus mirrors of withdrawal decisions and courses awaiting approval (enriched «courses» event); admin checkboxes went from 14 to 18

### Changed

- **messaging:** Direct `/chat mensagem:…` command (root) and `/lms chat mensagem:…` subcommand — the answer arrives as a «🤖 CarsaiBot» embed via follow-up (never blows the Discord 3 s deadline); answers truncated at ~1 900 chars with a notice
- **admin:** In-memory usage cap: 10 questions per user every 5 minutes (abuse protection); every conversation is logged to chat_logs (route «discord:/chat») for the admin panel
- **admin:** «Register /lms commands» now registers BOTH commands (PUT with [LMS_COMMAND, CHAT_COMMAND]); an admin who already has the built-in bot only needs to click «Register commands» again to gain /chat
- **messaging:** VALIDATED: real engine test (Z.ai reply through callChatProvider) + Ed25519-signed interactions — /chat and /lms chat → deferred {type:5} (8/8 tests)
- **courses:** TRANSITIONS without repeats: the data API captures the state BEFORE the update (courses/posts/withdrawals) and notifications only fire when the state really changes (e.g. course published NOW, withdrawal approved NOW)
- **certificates:** Weekly PLATFORM digest also by EMAIL to the team (on top of Discord): students, enrollments and certificates of the week, approved revenue and top student — sent by the digest cron on Mondays

## [v2.85.0] — 2026-10-03

### Added

- **certificates:** New events toggleable in Admin → Settings → Discord: **New sign-ups** (accounts created, including via /api/auth), **Published courses** (with instructor and price), **Course reviews** (⭐ + comment), **Support tickets** (priority in colour), **Ad reports** (reason + ad), **Ads awaiting approval**, **Withdrawal requests** (amount + method) and **Weekly platform digest** (students, enrollments, certificates and weekly revenue + top student — sent by the digest cron on Mondays)

### Changed

- **admin:** The bot no longer needs its own script/hosting: commands now answer DIRECTLY from the site through the interactions endpoint `/api/discord/interactions` — the admin pastes Application ID + Public key + Bot token in Admin → Settings → Discord, clicks «Register /lms commands» and pastes the endpoint in the Discord portal; every request signature is verified with Ed25519 (`crypto.verify`, SPKI built from the 32-byte hex key)
- **certificates:** Commands (all under the `/lms` prefix): `ajuda` · `stats` · `cursos [busca]` · `top` · `verificar <serial>` · `anuncio <mensagem>` (restricted to the configured staff Discord IDs) · `suporte` (contacts + community invite)
- **community:** DEFERRED responses (`type:5` + follow-up via `after()`): Discord gets «thinking…» within the 3 s deadline and the real embed follows — no serverless timeouts; the legacy `!carsai` bot (scripts/carsai-discord-bot.mjs) still works but is no longer needed
- **admin:** «Register /lms commands» button in the admin (PUT to Discord API v10; guild scope = instant when the server ID is set, otherwise global ~1 h); readable errors (invalid token, not configured); the bot token is stored as a secret (`SENSITIVE` — never leaves the server; env fallbacks `DISCORD_APP_ID`/`DISCORD_BOT_TOKEN`/`DISCORD_PUBLIC_KEY`)
- **ads & partners:** VALIDATED with real signature tests: signed PING → `{type:1}` (the exact handshake the Discord portal does when saving the endpoint), missing/bad signature → 401, `/lms ajuda` and `/lms anuncio` → deferred `{type:5}`; register without session → 403
- **certificates:** Notifications are also RICHER: enrollments show the student name and course, certificates keep the verifiable serial, all with a direct link to the right admin/site page

## [v2.84.0] — 2026-10-02

### Added

- **admin:** The report INSERT error is now CHECKED server-side: it used to return `ok:true` even when the write failed (e.g. missing table on a DB without the new schema) — «Report sent» with nothing saved; it now returns 500 with instructions (Settings → Repair schema)

### Changed

- **ads & partners:** ROOT CAUSE found in production: the report dialog (overlay and content at `z-50`) opened BEHIND the interstitial (`z-[60]`) — the user tapped «Reportar», the dialog DID open but INVISIBLE behind the ad; it looked like a dead button. Dialog and overlay now use `z-[70]` (DialogContent gained an `overlayClassName` prop to raise both together)
- **ads & partners:** The «Ad reports» section (admin/ads) is now ALWAYS visible — it used to render only when reports already existed; with zero reports it shows the empty state, which made the reports page look missing
- **ads & partners:** `supabase/schema.sql`: RLS policies for `ad_reports` (the table lived WITHOUT policies — only the service key could touch it): public inserts reports; admin views/updates/deletes; partners see reports on their own ads — defence in depth, idempotent
- **performance:** `fontRows` (appearance screen) got `Array.isArray` guards — with a stale Turbopack dev cache it crashed with undefined FONTS/customs; not reproducible with a clean cache, now bulletproof anyway
- **api/backend:** The anti-flash `themeInit` script and the 2 JSON-LD blocks moved from raw `<script>` to `next/script` (`strategy="beforeInteractive"`) — removes the «Encountered a script tag while rendering React component» hydration warning
- **api/backend:** LOCALLY VALIDATED: export generated (5.2 MB), served statically, app boots with CSS (4 stylesheets) and the v2.83 card layer intact, fetch interceptor active (`window.__carsaiFetchPatched`) and API base baked into the chunks
- **desktop:** `desktop/package.json`: Linux target (AppImage + .deb x64, Education category, `icon.png` 512×512 generated from the .ico) + `dist:linux` script

### Quality

- **android:** The APK again embeds the ENTIRE UI (static export, like v2.27–2.43) instead of redirecting to the site: `scripts/build-app-export.mjs` restored from v2.43 + step in `android-build.yml` before `cordova build` — the WebView serves the app locally and data comes from the production API (HTTPS) with Bearer session (v2.27 infrastructure: CORS in `src/proxy.ts` for app origins, `app-fetch` intercepts every fetch, `NEXT_PUBLIC_API_BASE` baked into the bundle)
- **android:** The next APK (from tag v2.84.0 on) is a REAL build with database via the site API
- **desktop:** `windows-build.yml` → `desktop-build`: NEW Linux job (ubuntu) producing `CarsaiAcademy-<version>-x86_64.AppImage` and `CarsaiAcademy-<version>-amd64.deb`, with artifact upload and Release attachment like Windows

## [v2.83.0] — 2026-10-02

### Added

- **ui:** The layer covers: cards (`bg-card`), dropdowns/popovers/selects/command (`bg-popover`) and DIALOGS/SHEETS (new rule binding `dialog-content`/`alert-dialog-content`/`sheet-content` to the solid `--popover` layer — glass dialogs become near-opaque so text stays readable)

### Changed

- **gamification:** environments apply everywhere — they now cover cards, dark mode and the other surfaces
- **navigation:** ROOT CAUSE: the original DARK look blocks set `--card` EQUAL to `--background` (e.g. dark Ocean = rgb(32,32,44) for both) — cards vanished into the page; light looks differed by only ~3% white. Now EACH of the 38 environments (+ Classic) has its own SURFACE LAYER derived from its own background via `color-mix` (brighter in light mode, LIFTED ~12% in dark) with a touch of its identity hue (`--look-hue`) — cards always stand out from the page, in BOTH modes
- **general:** SIGNATURE glow/shadow on cards in BOTH modes (v2.82.0 only had dark): each environment gets a soft glow in its hue; strong signatures kept (neon cyan+pink, cyberpunk yellow, bling/obsidian gold, aurora, legacy, moon, tomyris, dusk, ember, sakura, mocha, matcha, sandstone, glass-dark)
- **accounts:** AUTHENTICITY preserved: OLED keeps PURE BLACK/PURE WHITE cards with blue ring; dark Neon = plum card with pink glow + cyan ring; glass/glass-dark keep translucent cards; Classic stays SUBTLE (3% brand red touch) because it is everyone's default
- **courses:** v2.82.1 lesson respected: ALL light rules use `:root:not(.dark)[data-look=…]` — authentic dark palettes untouched

### Fixed

- **ui:** Browser-verified: 9 environments measured via computed styles (ocean/neon/cream/classic/nord/legacy/oled/cyberpunk/glass × light and dark) — resolved `--card` distinct from background in ALL; screenshots of dark Neon, dark Ocean and light Cream confirm the visual identity

## [v2.82.1] — 2026-10-02

### Changed

- **general:** caught by the computed-style check in production (dark bodyFg should be rgb(10,255,200), was dark) — saved choices were never affected, only presentation

### Fixed

- **accounts:** hotfix for the v2.82.0 identity CSS: the LIGHT mode rules used `:root[data-look=…]`, which has the SAME specificity as `.dark[data-look=…]` (0,2,0) and came LATER in the file — in dark mode the light values won: **dark Neon lost its cyan text** (became dark magenta) and **dark OLED** received the light variant's black text (unreadable on black). Light rules now use `:root:not(.dark)[data-look=…]` (11 rules: cream, forest, cherry, sand, lavender, slate, light OLED, light neon + light glows/glass), keeping the authentic dark palettes intact

## [v2.82.0] — 2026-10-02

### Added

- **ads & partners:** a Settings page for the authenticated areas — new **"Settings"** page for student, instructor and partner (`student/settings`, `instructor/settings`, `partner/settings`; admin and organisation already had theirs): **Appearance** section (light/dark/system mode + summary of current choices + button opening the full themes & fonts screen), **Language** (all 8 languages), **Account** (profile, notifications, log out) and **About** (app version, terms, privacy, FAQ). A "Settings" item was also added to the account menu (avatar) of ALL areas
- **ui:** every environment carries a real visual identity — new CSS section "environment visual identity": the 6 environments that only changed the background (cream, forest, cherry, sand, lavender, slate) now have TEXT, BORDERS and PRIMARY in the environment's colour (light AND dark); light OLED got its own identity; light Neon is no longer gray (magenta-graphite text, pinkish borders, neon-pink primary); generic white borders replaced by tinted ones (candy, coffee, carbon in dark); and cards now carry a signature SHADOW/GLOW — neon pink/cyan, cyberpunk yellow, bling gold, aurora teal, legacy lavender, moon/tomyris/dusk/ember/sakura/mocha/matcha/sandstone with their own halo, and glass/glass-dark with translucent blurred cards (backdrop-blur)
- **i18n:** i18n: 8 new keys (st.hint/appearance/appearanceHint/account/accountHint/languageHint/about/version) ×8 languages

### Changed

- **accounts:** the sun/moon button in the header (public site and authenticated areas) no longer has a dropdown and opens the "Customize appearance" screen IMMEDIATELY (mode, 38 environments, accent, fonts)
- **api/backend:** "Repair schema" NOT required (no schema change)

## [v2.81.1] — 2026-10-02

### Added

- **i18n:** no new i18n keys (reuses th.customize/th.title already translated ×8). "Repair schema" NOT required

### Changed

- **search:** owner: **"Instead of putting accent colors and themes in that dropdown window, put only the option that opens the themes and fonts screen"** — the header menu no longer lists mode (light/dark/system), the 10 accent colors and the 38 environments (crammed into a 15rem window); it now has **a single option, "Customize appearance"**, which opens the full themes & fonts screen where all of that lives with room and search
- **desktop:** measured at 375px: internal scroll 632→341px (zero overflow), mode cards 3×98px side by side, environments in 2 columns, accents in 5 clean columns; desktop untouched (672px, 3 environment columns, visible labels)

### Fixed

- **android:** owner: **"The themes screen isn't responsive for smaller screens"** — the real cause was the min-content of the font previews (single-line text): it forced the dialog's grid to ~584px and **nothing would shrink** on a phone (mode/theme cards cut off-screen, 632px of internal horizontal scroll inside a 341px dialog). Fixed with `min-w-0` on the grid item; smaller mobile padding (p-4), max height in `dvh` (browser bar) and accent labels only from `sm` up (on phones 5 columns of ~50px squeezed each name to 2–3 letters)

## [v2.81.0] — 2026-10-02

### Changed

- **gamification: "select some fonts and themes VIP-only (at least 2 can be free)"** — 10 environments become VIP EXCLUSIVE (**Aurora**, **Nord**, **Glass Dark**, **Moon**, **Obsidian**, **Neon**, **Cyberpunk**, **Bling**, **Blossom**, **Legacy**) and 4 fonts (**Montserrat**, **Merriweather**, **Fira Code**, **JetBrains Mono**); the other **28 environments** and **8 fonts** (including System default and custom ones) stay FREE for everyone
- **payments:** selectors show crown + golden «VIP» chip on exclusive items; non-VIP clicks open the **"Become a VIP"** dialog — the button leads to the premium page
- **gamification:** same rule as the shop: VIP state = valid `vip_until` (my_cosmetics); if VIP expires, saved exclusive choices automatically return to the free defaults (with a notice) when the appearance screen opens
- **live:** header quick shortcut: clicking a VIP theme as non-VIP opens the full customization screen, where the chips and CTA live
- **i18n:** i18n: 6 keys (th.vipCta/vipCtaHint/vipLookLockHint/vipFontLockHint/vipResetToast/fontSubVip) ×8 languages

### Fixed

- **accounts:** oled/ocean/neon/sunset/mint appeared DUPLICATED in the environment list (old entry + authentic one from v2.80.0, 43 cards with repeated keys) — now 38 unique environments

## [v2.80.0] — 2026-10-02

### Changed

- **badges: font manager ported from xcoder** — the «Font» section now mirrors the xcoder font manager: searchable list, live preview in the font itself ("AaBbCc 123 — The quick…"), subtitles (default/built-in/custom/applied), applied-target badges (Site/Editor), target dialog on pick (whole site / content editors only / both — port of chooseApplyTarget), per-target resets, ADD your own font (.ttf/.otf/.woff/.woff2 → stored in IndexedDB with @font-face) and DELETE with automatic restore of the targets that used it
- **quizzes:** UPGRADE: OLED, Ocean, Neon, Sunset and Mint environments now use the AUTHENTIC palettes from `preInstalled.js` (they were our approximations from v2.18/2.43/2.47)
- **performance:** +3 mono fonts from the xcoder bundle (Fira Code, JetBrains Mono, Roboto Mono) — 12 built-ins total; great as the content-editor font
- **search:** search box also in the ENVIRONMENTS grid (with 38, needed — port of the xcoder themeSetting searchBar)
- **ui:** architecture: editor font via `data-editor-font` on `<html>` (textarea + contenteditable); custom fonts in `src/lib/custom-fonts.ts` (IndexedDB → blob URL → injected @font-face); anti-flash script extended to both fonts (site and editors)

### Quality

- **general: "Pegou só 6? Porque não todos?" (Only 6? Why not all?)** — ALL themes from carsaimz/xcoder are now in the site: +17 new environments (**Acode Dark**, **Acode Light**, **Glass**, **Glass Dark**, **Bump**, **Bling**, **Moon**, **Atticus**, **Tomyris**, **Menes**, **Obsidian**, **Ember**, **Dusk**, **Carbon**, **Sandstone**, **Blossom**, **Legacy**) — 38 environments total

## [v2.79.0] — 2026-10-02

### Added

- **ui:** NEW «Customize appearance» SCREEN, opened from the theme selector in the header — brings into one place: mode (light/dark/system), theme (now 21 themes as cards with name and dual light/dark swatch), accent colour (10) and TEXT FONT (9 options, each rendered in its own font)
- **ui:** MORE FONTS: 8 new families via Google Fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather and Lora) + "System default"; applies to the WHOLE site (letters, menus, buttons) and is saved on the device
- **i18n:** i18n: 10 new keys (`th.customize`, `th.customizeHint`, `th.font`, `th.fontDefault`, `th.fontHint` + 6 names `th.look_xcoder/aurora/nord/matcha/mocha/sakura`) × 8 languages = 80 entries

### Changed

- **general: "Let's add more fonts and a theme customization screen (whole visual), from text color, font, etc. (I'd like you to study Acode or carsaimz/xcoder and take the themes from there)"** —
- **general:** XCODER THEMES: we studied Acode and **carsaimz/xcoder** (its fork) and ported 6 complete themes from `preInstalled.js` — **Xcoder** (deep indigo with purple accent), **Aurora** (luminous teal), **Nord**, **Matcha**, **Mocha** and **Sakura** — palettes faithful to xcoder; in light mode each has an equivalent light companion. They are COMPLETE themes: they change background, cards, borders, TEXT COLOR and accent ("whole visual")
- **ui:** architecture: `data-font` and `data-look` on `<html>`; Tailwind's `--font-sans` now feeds from `--font-app` (it previously pointed to `--font-geist-sans`, a template variable that NEVER existed — now there is a real system stack by default); the layout's anti-flash script also applies the saved look and font before hydration
- **api/backend:** no schema change; "Repair schema" is NOT needed

## [v2.78.0] — 2026-10-02

### Added

- **payments:** simplification: the 3 side-by-side selects (course / category / path) leave the form; category and path remain VALID on old coupons already created (the server still enforces them), but new ones can no longer be created here
- **payments:** the coupon card now ALWAYS shows its type: "General (all courses)", the course title or the legacy category/path label — the owner sees at a glance what each coupon is for
- **payments:** i18n: 4 new keys (`ad.couponType` / `ad.couponTypeGeneral` / `ad.couponTypeCourse` / `ad.couponPickCourse`) × 8 languages = 32 entries

### Changed

- **payments: "Coupons must be 2 types: general and course-specific"** — the admin coupon form now has a "Coupon type" selector with 2 options: **General (all courses)** — valid for any purchase — and **Specific course** — picking this type reveals the course selector and the coupon only works for that course (required)
- **payments:** the server already enforced the correct validation (unrestricted coupon = valid everywhere; with `course_id` = only for that course) — no API or schema change

## [v2.77.0] — 2026-10-02

### Added

- **courses: "It should be possible to edit slugs (posts and courses)"** — new "Public address (slug)" field in the course editor (instructor), in the admin course edit dialog and in the posts dialog (admin); it previews the public link (`/c/…` or `/b/…`) and warns that changing the slug changes the shared link
- **i18n:** i18n: 3 new keys (`sl.label` / `sl.ph` / `sl.hint`) × 8 languages = 24 entries

### Changed

- **api/backend:** the server already normalizes and guarantees uniqueness (`ensureUniqueSlug` from v2.7, now also applied to the edited value, excluding the row's own id); empty field = generated from the title
- **api/backend:** no schema change; "Repair schema" is NOT needed

### Fixed

- **courses:** related fix: the course editor and the posts dialog used to REGENERATE the slug on every save (title + random suffix) — the public link `/c/[slug]` and `/b/[slug]` changed by itself on every "Save"; now the form's slug is preserved and the state syncs with the server's FINAL slug (which only suffixes -2/-3 on collision)

## [v2.76.3] — 2026-10-02

### Added

- **i18n:** no schema change and no new i18n keys; "Repair schema" is NOT needed

### Changed

- **accounts:** the PUBLIC SITE keeps its search untouched (sidebar with `buttonless` CommandPalette in header-footer) — only authenticated areas lose the button
- **general:** in logged-in areas the ⌘K and `/` shortcuts no longer open the palette (no mounted instance; on the public site they keep working)

### Removed

- **ads & partners:** change: **"Remove the search button in authenticated areas"** — the search button (magnifier / ⌘K) in the logged-in areas header (student, instructor, admin, organisation, partner) has been REMOVED; the header now keeps theme · language · notifications · profile

## [v2.76.2] — 2026-10-02

### Added

- **i18n:** no schema change and no new i18n keys; "Repair schema" is NOT needed

### Changed

- **notifications:** improvement: **"Improve responsiveness on the notifications page (instead of buttons aligning horizontally, they should align vertically, one on top of the other)"** — on phones the notifications page header stacks: title on top and the buttons ("Only unread", "Delete read", "Mark all as read") one per line at full width; from `sm:` up they return to a horizontal row; the details dialog stacks too ("Open link" / "Close")
- **desktop:** improvement: **"buttons everywhere that are 1 in front of another should become 1 on top of/under another (unless they are small enough to fit both on smaller screen widths)"** — 46 button rows across 17 files gained `flex-wrap` (found by scripts/find-button-rows.mjs): when buttons FIT side by side they stay as they are (the requested exception — e.g. icon buttons); when they DON'T fit a small screen they move to the next line instead of overflowing; on desktop NOTHING changes (flex-wrap only acts when space runs out)

### Fixed

- **ui:** deliberate exclusions: the logged-in area header (fixed `h-16` height — a line break there would clip content and its buttons are icons that always fit) and rows made only of icon buttons

## [v2.76.1] — 2026-10-01

### Added

- **docs & support: dynamic audit extended** — `scripts/dynamic-key-audit.ts` now generates candidates from `DOCS_TABS` + `TOUR_STEPS` in `docs.tsx` (composite `docs.*` family: section × index); a new section without translations gets caught every batch again — this hole can never reopen

### Changed

- **i18n:** audit: **all 238 keys of the /docs hub verified across the 8 languages** (`scripts/audit-docs-keys.py`) — these 4 were the ONLY ones missing; zero dead keys in the dict
- **api/backend:** no schema change; "Reparar schema" is NOT needed

### Fixed

- **certificates: "There are still keys without translations: docs.courses.t1/b1, docs.courses.t2/b2"** — the `courses` tab of the docs hub declares 2 sections (`DOCS_TABS`), but the 4 keys `docs.courses.t1/b1/t2/b2` were never created in the dictionaries → the UI showed the raw key; 4 keys × 8 languages = **32 entries added** (t1: what each guide shows · b1: category, workload, lessons, students, rating, price, instructor, level and certificate · t2: how to use it · b2: open, expand the card, "View course" and search)

## [v2.76.0] — 2026-10-01

### Removed

- **gamification: "the minimize (–) button doesn't work"** — minimize was REMOVED per the owner's request ("just make it close the window for good, like the X button"): the «–» now CLOSES the window entirely (same as the FAB's X); before, if the window had never been dragged, height came from the h-[28rem] class and «–» only hid the content (an empty shell of the same size — it seemed broken); dead `minimized` state removed

### Fixed

- **courses: "Whenever I click 'Marcar como concluída' in any lesson I get: duplicate key value violates unique constraint lesson_progress_lesson_id_user_id_key"** — the /api/data upsert had NO conflict target, so PostgREST used the primary key (id) and attempted an INSERT; since the heartbeat already creates the progress row when the lesson opens, the unique index (lesson_id, user_id) was violated EVERY time; the upsert now conflicts on (lesson_id, user_id) — per-table default on the server (UPSERT_CONFLICTS) + explicit conflict sent by the client; clicking again on a completed lesson no longer fails either (it refreshes completed_at) and gamification stays idempotent (add_points is once per user+lesson)
- **i18n:** no schema change and no new i18n keys (100% server + widget fix); "Reparar schema" is NOT needed for this version

## [v2.75.1] — 2026-10-01

### Removed

- **navigation: "FAB drags now, but the window doesn't even appear"** — v2.74 added `relative` to the window container that already had `fixed`; in Tailwind v4 `.relative` is emitted AFTER `.fixed` in the compiled CSS and, with equal specificity, `position: relative` WON — the window stopped being fixed to the viewport and fell into the page flow (after the footer, outside the viewport). `relative` removed: `position: fixed` is already a positioned element and anchors the absolute children (resize grips) anyway — verified against the real utility order in the Tailwind v4 source

### Fixed

- **ui:** resize grips now ALWAYS clamp (dragging the left grip inwards could save negative width/height to `localStorage` — invalid CSS and corrupted state)
- **ui:** cancelled gesture (`pointercancel`) also ends button/window/grip drags — no stuck listeners

## [v2.75.0] — 2026-10-01

### Changed

- **accounts: self-healing writes (defense in depth)** — if any insert/update/upsert includes a column that does not exist yet in the DB, `/api/data` retries the write WITHOUT that column instead of blocking the user (warning in the server log); the original payload is never mutated; once the schema is applied, the field persists normally again — no app write can ever be blocked by schema drift again

### Fixed

- **courses: trainer could not add a lesson (request: "column subtitles does not exist in lessons")** — the code sends `subtitles` (captions: array of {lang,label,src}) but the column never existed in the Supabase `lessons` table → PostgREST returned PGRST204 and the lesson was not saved; `supabase/schema.sql` now creates the column (`subtitles jsonb`, plus `is_preview`, `scheduled_at`, `live_url`, `module_name` for safety, all idempotent) and the "Schema version" marker moved to 2.75 — **APPLY "Reparar schema" in the admin panel (Database) or run `download/carsai-lms-migracao-subtitles-aulas.sql` in the SQL Editor to enable captions**
- **admin: column drift audit (kept in the repo)** — `scripts/audit-schema-columns.py` cross-checks the columns accepted by `/api/data` (63 tables) against the REAL columns in `schema.sql` (create + alters); the first run caught exactly this bug; now reports 0 missing and runs every release, like the dynamic key audit
- **courses:** standalone migration `supabase/migracoes/2026-10-01-adiciona-subtitles-aulas.sql` (idempotent) + copy at `download/carsai-lms-migracao-subtitles-aulas.sql`; no new i18n keys (100% server-side fix)

## [v2.74.0] — 2026-10-01

### Added

- **general:** 2 new quick suggestions showcasing the tools — "What's the weather in Maputo?" and "What is the dollar rate in meticais?"

### Changed

- **gamification: draggable floating button (request: "button should be draggable, it ends up covering other buttons")** — drag with mouse or touch (pointer events); on release it snaps to the nearest vertical edge (magnet) so it never covers content; position is saved on the device (`localStorage`); a short tap still opens/closes
- **android: free-floating chat window (request: "window should be dragged, minimized and maximized freely")** — drag by the header (also works minimized), resize via the 2 corner grips (min 280×320), minimize button (collapses to the title bar) and maximize (fills the screen), position/size saved; on mobile it works the same (change position and size); position auto-repositions on rotation/resize; input auto-focus only on mouse devices
- **live: real-time tools (public data, no API key)** — daily exchange rates USD/EUR/GBP/ZAR/BRL → MZN (open.er-api.com), current weather for any city with today's max/min (Open-Meteo + Open-Meteo/Nominatim/OSM geocoding, Maputo default), general knowledge (Wikipedia PT with DuckDuckGo Instant Answer fallback); triggered by intent in the question, run in parallel with timeouts and never break the chat; the bot cites the source and states the data is live
- **i18n:** i18n — +6 `cb.*` keys × 8 languages (48 entries); i18n-check 0 missing (3088 PT keys); key-usage-check 0 missing; no schema change

## [v2.73.0] — 2026-10-01

### Changed

- **admin: "Unread only" filter** — in the notification inbox (student, trainer and admin) — toggles the list to show only unread items, with a dedicated "All caught up" empty state; label hidden on very narrow screens to avoid breaking the header
- **i18n:** i18n — +7 keys × 8 languages (56 entries); i18n-check 0 missing (3082 PT keys); key-usage-check 0 missing; dynamic audit 0 missing

### Fixed

- **payments: dynamic keys without translation (request: "there are still keys without translations, e.g. nf.type.friend_request")** — new audit script `scripts/dynamic-key-audit.ts` cross-checks ALL dynamic t(`…`) families against the REAL values emitted by the code; 5 missing keys fixed × 8 languages (40 entries): `nf.type.friend_request`, `nf.type.friend_accepted` and `nf.type.group` (social module notifications), `r.partner` (partner conversations) and `s.confirmed` (confirmed payments/donations — were showing the raw key in reports)
- **badges:** social notification badges now have their own COLOR — friend requests (sky blue) and groups (indigo) instead of the neutral style

## [v2.72.0] — 2026-10-01

### Added

- **courses: offline reading mode (backlog item)** — TEXT lessons can now be saved on the device: "Save offline" button on the lesson (green when saved, tap again to remove); new "Offline reading" page in the student area listing saved lessons (course, title, date), count, content reader and removal; stored in `localStorage` (max 20 lessons, quota-protected); amber "No connection" banner on the area headers whenever the device goes offline, pointing to the saved lessons; /offline.html now mentions saved lessons

### Changed

- **i18n:** i18n — +11 `off.*` keys × 8 languages (88 entries); i18n-check 0 missing (3075 PT keys)

### Fixed

- **android: preview images "still appearing" (clarified and handled)** — exhaustive check: the environment and the repository have ZERO images (the download folder only has README + SQL); what persisted was the SERVICE WORKER cache on the phone (v2 caches holding old pages); caches v2 → **v3**: on the next visit ALL old cached pages are automatically purged (old GitHub tags ≤ v2.50 still show them if opened — that's git history, not live files)

### Quality

- **community:** sw.js — `SHELL_CACHE`/`STATIC_CACHE` v2 → v3 (activation deletes old versions); comment updated
- **courses:** `student.tsx` exports `readOfflineLessons`/`writeOfflineLessons`/`OfflineLesson` (shared with the new view); `app-root` registers the `student/offline` route + "Offline reading" item in the student sidebar; `area-shell` gains an online/offline detector
- **android:** bump 2.72.0 (android-versionCode 27200) — no schema changes

## [v2.71.0] — 2026-10-01

### Fixed

- **courses: tables stretched the page (request: "text/HTML lessons with something like a table end up stretching the page")** — `RichContent` (lessons, assignment descriptions, materials, public previews) now wraps every `<table>` in a `.table-wrap` with `overflow-x: auto` and `max-width: 100%`: the table scrolls WITHIN its block (horizontal scroll) instead of pushing the whole layout; images/videos capped at 100%, iframes `max-width: 100%`, cells `overflow-wrap: break-word`
- **badges: missing `nf.type.error` key (request: "the keys issue is still ongoing, I saw some keys with nf.*")** — earnings-withdrawal REJECTED notifications use the `error` type, which had no dictionary entry: the badge showed raw "nf.type.error"; added ×8 languages (PT "Erro", EN/ES "Error", FR "Erreur", DE "Fehler", AR "خطأ", SW "Hitilafu", ZH "错误") and the student panel gained a proper red badge for the type

### Quality

- **i18n:** i18n audit re-verified — `i18n-check` 0 missing (3064 PT keys) and `key-usage-check` 0 missing (2463 static usages + 95 dynamic); dynamic families (`s.*`, `r.*`, `shop.kind_*`, `th.look_*`, `wd.kind_*`, `st.*`, `lv.*`, `lty.*`, `nf.type.*`) all covered
- **android:** bump 2.71.0 (android-versionCode 27100) — no schema changes

## [v2.70.0] — 2026-10-01

### Changed

- **general: status bar follows the theme** — the native bridge (`native-bridge.tsx`) applies `styleLightContent()` + `#1c1917` background on the dark theme and `styleDefault()` + `#ffffff` on light, reacting to theme switches (MutationObserver on the `<html>` `.dark` class)

### Fixed

- **android: root cause (native)** — config.xml had NO StatusBar preferences at all; the cordova-plugin-statusbar plugin defaults to `overlaysWebView=true`, so the WebView drew content BEHIND the status bar (on Android 15/SDK 35, edge-to-edge) and the header appeared cut off
- **android: new native preferences** — `StatusBarOverlaysWebView=false` (the WebView now starts BELOW the status bar) + `StatusBarBackgroundColor=#1c1917` (dark theme background) + `StatusBarStyle=lightcontent` (light icons); takes effect on the next APK build (Actions)
- **android: web fix (defense-in-depth, IMMEDIATE effect without a new APK)** — `viewportFit: "cover"` in the web platform viewport + `pt-[env(safe-area-inset-top)]` on BOTH headers (public and authenticated areas); on edge-to-edge/notch devices the header gets the real status-bar breathing room; on desktop browsers the inset is 0 (layout unchanged) — since the app loads the production web platform, the fix reaches existing APKs with the deploy

### Quality

- **i18n:** no schema changes, no new i18n keys (visual fix)
- **android:** bump 2.70.0 (android-versionCode 27000)

## [v2.69.0] — 2026-09-30

### Added

- **certificates: per-course enrollment/progress export (X-1, roadmap request)** — new `instructor_course_students` op (only the course owner or admin) returns the per-student list: name, email, enrollment date, progress, completion + date, quiz attempts, best score and issued certificate (serial); each course in the Instructor report now has a per-row "CSV" button with a spinner that downloads `carsai-<course>-students.csv` (UTF-8 BOM, `;`)
- **i18n: documentation search (X-2)** — the /docs hub gains a search box scanning ALL titles and bodies of the 97 sections in the active language, accent-insensitive (same technique as the FAQ); results show a snippet, section number and source guide; clicking opens the guide page and smooth-scrolls to the section; every section now has an anchor (`docs-sec-<guide>-<n>`) — also works via hash (`#docs-sec-…`) for deep links
- **ads & partners: partner playbook PDF (X-5)** — a new "Playbook (PDF)" card on the partner dashboard opens a printable page with the 12 sections of the partner guide (ads best practices) generated from the official documentation ×8 languages, with generation date and "Print / Save as PDF" (`@media print` hides the app chrome)

### Changed

- **courses: documentation tip in the panel (X-3)** — an instructor with NO courses sees a welcome card on the dashboard with a direct shortcut to the "Create your first course" tutorial (section 5 of the instructor guide, opened by anchor); dismissible ("Don't show again" kept in localStorage)

### Fixed

- **badges: i18n key audit (request: "check keys, mainly in notifications")** — new checker `scripts/key-usage-check.ts` crosses EVERY `t('…')` key used in code against the dictionary; found and fixed the missing ones: `nf.type.digest/ads/totp/profiles/mention/calendar` (badges of the newer notification types were rendering raw text, e.g. "nf.type.digest") and `ads.format` (admin ads export CSV header); a dynamic-family audit (`s.*`, `r.*`, `shop.kind_*`, `th.look_*`, `wd.kind_*`, `st.*`, `lv.*`, `lty.*`) confirmed 100% coverage

### Quality

- **courses:** `/api/views` — `instructor_course_students` op with ownership validation (the instructor's own course; admins can query via `instructor_id`), unknown course returns an empty list (no data leak)
- **courses:** i18n — +27 keys × 8 languages (216 new): notification types ×6, `ads.format`, docs search ×2, instructor tip ×4, playbook ×5, per-course CSV ×9; i18n-check 0 missing (3063 PT keys)
- **android:** bump 2.69.0 (android-versionCode 26900) — no schema changes

## [v2.68.0] — 2026-09-30

### Added

- **admin: project team management (W-2)** — new `team_members` table (name, role, bio, photo, e-mail, website, LinkedIn, GitHub, X, Instagram, order, visible) with RLS (public read, admin write); new "Project team" card in the admin (CRUD with photo upload and social links); new TEAM section on the About page with avatar/initials cards and social buttons — hidden when empty
- **certificates: searchable FAQ (W-3)** — new public /faq page with 21 questions across 7 categories (account & access, courses & learning, payments & VIP, certificates, community, partners & sponsorship, apps/security/support): accent-insensitive client search, category chips with counts, accordion answers, support CTA; footer + sidebar navigation, sitemap and SEO meta

### Changed

- **badges: interstitial close timer (W-1)** — the full-screen interstitial now has a COUNTDOWN: the close button (and closing by tapping the backdrop) only appears at the end; a "Close in {n}s" chip shows the remaining seconds; the duration is per-ad (`ads.close_after`, default 10 s, 0 = immediate, 5–15 s recommended) with a "Seconds until close" field in the admin AND partner editors; countdown badge is `aria-live` for screen readers
- **courses: EXHAUSTIVE DOCUMENTATION (request: "complete information about the platform, each area, each feature, each tool, complete instructions/tutorials for everything users need to know")** — the guides grow from 72 to 97 sections: platform +5 (student area, instructor area, institutions/sponsors/partners, FAQ & support, team & transparency), student +4 (calendar/WebCal tutorial, notebook/Q&A/ratings tutorial, podium/challenges/goals, profile/VIP/preferences), instructor +5 (syllabi & modules tutorial, backup & duplication tutorial, assignments & rubrics, per-lesson reports, materials sales), institutional +2 (organisation setup tutorial, class challenges), sponsor +2 (become-a-sponsor tutorial, recognition & reports), partner +2 (application→first-ad tutorial, interstitial duration & best practices), donations +1 (donating step by step), tools +1 (recommended study flow), features +3 (FAQ, team & transparency, news & versions) — every multi-line body renders as numbered tutorial steps

### Removed

- **community:** repo hygiene — accidental log files `3111`/`3222` removed from git and the legacy local `upload/` folder (old PHP backup with images) cleaned; the repository itself has ZERO preview images (verified across main and all remote branches)

### Fixed

- **accounts: AuthPage declarations repaired** — three corrupted `useState` declarations (`const ode, setMode]`, `const faStep`, `const faCode`) were breaking the build; restored to `const [mode, setMode]`, `const [mfaStep, setMfaStep]`, `const [mfaCode, setMfaCode]`

### Quality

- **ads & partners:** schema v2.68 — `ads.close_after` integer (default 10, check 0–60) + `team_members` table with RLS; applied via "Repair schema" after deploy (fetches the repo SQL)
- **ads & partners:** `/api/data` — `team_members` whitelisted (writes admin-only) and `close_after` added to the `ads` column whitelist
- **ui:** AdSlot — `closeIn` countdown state (1 s interval) gates the X button and the backdrop click; editors persist `close_after` (clamped 0–60)
- **ads & partners:** i18n — +87 keys × 8 languages (docs sections ×50 + team ×16 + FAQ ×20 + ads timer ×3...); FAQ content lives in `src/lib/i18n/faq-data.ts` (per-language objects, fallback to PT); i18n-check 0 missing
- **android:** bump 2.68.0 (android-versionCode 26800)

## [v2.67.0] — 2026-09-30

### Added

- **ads & partners: partner monthly report by e-mail (V-1)** — the `partner-ad-report` cron gains `?mode=monthly` (1st of each month, 07:30 UTC): window = the COMPLETE previous month (bounded gte+lte), SMTP e-mail with the full month TABLE (ad, impressions, clicks, CTR + TOTAL + simulated CPM 50 MT value), internal notification with its own dedupe and Web Push; new "Monthly (month summary only)" preference in `user_prefs.ad_report_freq` (daily = everything · weekly = weekly+monthly · monthly = monthly only · off = nothing); new vercel.json entry
- **badges: per-course guide in /docs (V-4)** — new "Course guide" tab in the documentation: a LIVE list generated from the catalogue (`courses_public`), with an expandable card per course (full description, instructor, level, workload, lesson count, students, rating, price/free and a "Certificate with public verification" badge) and a "View course" button; 2 static sections explain the guide + requirements/certificate
- **certificates: DEEP DOCUMENTATION (request: "each area, each resource, each benefit, each tool, each feature, tutorials or instructions for each user type")** — the 9 existing guides grow from 3-4 to 5-10 sections each (52 sections total): numbered tutorial steps for creating an account, enrolling, reaching the certificate, creating the first course (instructor), organisation accounts and bulk enrolment, becoming a sponsor, partner plans/formats/targeting/A-B/moderation; TOOL-by-TOOL documentation (Pomodoro, flashcards, notes, checklist, converter+calculator, certificate verification); VIP benefits, transparent donations, messages/groups, gamification, apps, languages/security; multi-line bodies render as numbered steps via a new `DocsBody` component

### Changed

- **ads & partners: category targeting with visual multi-select (V-2)** — besides chips, the partner AND admin editors gain a grid of category CHECKBOXES (2 columns, scrollable, obvious checked state); the server `ad_stats` now returns `target_categories` per ad and the partner RANKING shows each ad's target categories (per-category preview); the admin also sees categories on each ad card
- **ads & partners: A/B significance in the admin too (V-3)** — `abSignificance` exported from the partner view and reused by `AdsAdmin`: every ad with variants shows the letters A/B/C… with CTR, winner crown and the green/gray significance dot (p < 0.05, minimum 100 impressions per variant — same formula as the partner); the admin is no longer blind to the test's conclusions
- **ads & partners: documentation guided tour (V-5)** — on the first visit to the /docs hub, a 5-step tour highlights the main cards (platform → student → instructor → partner → features) with an orange ring + floating card ("Step n of 5") and Next/Skip buttons; stored in `localStorage` (`docs_tour_done`)

### Quality

- **api/backend:** `/api/data` — `ad_stats` now returns `target_categories` in the select and in `perAd`
- **ads & partners:** cron `partner-ad-report` — `monthly` mode with bounded window (`buildPartnerReport` gains `untilDay` with lte) + HTML table in the monthly e-mail; no new schema this batch (no "Repair schema" needed)
- **courses:** i18n — +98 keys × 8 languages (repFreqMonthly + docs.courses ×10 + tour ×9 + new sections of the 9 guides ×78); `\n` bodies become numbered steps; i18n-check 0 missing (2949 PT keys)
- **android:** bump 2.67.0 (android-versionCode 26700)

## [v2.66.0] — 2026-09-30

### Added

- **ads & partners: monthly report as CSV (U-2)** — next to "Print / Save PDF", the monthly report card gains a "CSV" button exporting the chosen month's daily series (day, impressions, clicks, CTR) plus a TOTAL row to `carsai-ads-mensal-<YYYY-MM>.csv` (BOM + ';' like the other exports)
- **courses: targeting by page/course category (U-3)** — new `ads.target_categories` column (comma-separated category names, case-insensitive, empty = all pages); AdSlot accepts a `category` prop — the catalogue (`courses_top`, `courses_between`) passes the active category filter and the blog (`blog_top`, `blog_between_posts`) the selected category; a page WITHOUT a category never serves category-restricted ads; the partner AND admin editors gain a "Categories" field with clickable chips of the existing categories; the segmented preview gains a 4th dimension (page category) and the admin CSV export includes the categories column
- **ads & partners: full documentation section (/docs)** — new public Documentation hub with 9 complete guides by audience: Overview (public), Student, Instructor, Institutional, Sponsor, Partner (ads), Donations, Study tools and Features — everything the platform offers; sticky sidebar navigation, deep links (`/docs?tab=student`, `/docs?tab=partner`, …), numbered sections per guide (3-4 each), contact/donate CTA at the end; linked from the footer (Platform column) and the sitemap; SEO meta for /docs

### Changed

- **badges: A/B significance report (U-1)** — the partner ranking now shows, per variant B…E, whether its CTR difference versus creative A is statistically significant: two-tailed z-test with pooled proportion (p < 0.05), only pronounced when BOTH variants have ≥ 100 impressions (below that the badge stays hidden to avoid reading noise); green "A/B: significant" / muted "A/B: not significant" badges next to the variant letter and the winner crown
- **ads & partners: native app preview (U-4)** — the partner and admin ad editors gain a Browser/Native app toggle above the preview: "Native app" renders the creative (and its A/B variants) inside a phone frame with an Android status bar, exactly as the APK shows it; hint text switches accordingly
- **certificates: grade also on the course certificate PDF (U-5)** — the printable course certificate (`/certificate/course/<serial>`) now shows the course WORKLOAD and the student's FINAL GRADE when the instructor's `show_grades_on_verify` opt-in is active (same data source as the public verification page)

### Quality

- **ads & partners:** schema v2.66 (idempotent, via "Reparar schema"): `ads.target_categories` (text, default ''); header carries `-- Schema version: 2.66`
- **ads & partners:** `/api/data` — `ads` ALLOWED widened (`target_categories`); `matchesTargeting` gains a `category` parameter (5th) and `matchesSim` a 5th dimension ('*' skips, empty = page without category)
- **docs & support:** footer link + sitemap entry + STATIC_META for `/docs`; new `DocsPage` component (`src/components/views/docs.tsx`) wired in the router (`case 'docs'`)
- **badges:** i18n — +95 keys × 8 languages (U badges/fields ×10 + docs hub/cards/sections ×85); i18n-check 0 missing (2851 PT keys)
- **android:** bump 2.66.0 (android-versionCode 26600)

## [v2.65.0] — 2026-09-30

### Added

- **ads & partners: ad targeting by device/platform (T-1)** — new `ads.target_device` column (empty = all devices, `native` = Android app only via Cordova, `web` = browser only); the AdSlot detects the platform and only serves matching ads; the partner and admin editors gain a "Device" selector in the targeting section
- **payments: monthly partner report in PDF (T-2)** — new card in Partner → Ads: pick any of the last 6 months and get a printable summary (`/api/data` `ad_stats` now accepts `payload.month = 'YYYY-MM'` and returns the month's daily series, totals and per-ad ranking from the `ad_stats_daily` buckets) — daily chart (impressions + clicks), totals with CTR, per-ad table and the simulated value (CPM 50 MT); "Print / Save PDF" prints ONLY the report area (shared `body[data-print-target]` print CSS with the invoice)
- **ads & partners: segmented preview (T-3)** — before submitting, the partner/admin can simulate "what a visitor sees": pick a language (any of the 8 or ANY), a country (2 letters, empty = unknown) and a device (any/native/web); the simulation mirrors the AdSlot rules (new exported `matchesSim`) and shows a green "This visitor WOULD see the ad" or amber "would NOT see" verdict
- **certificates: public certificate verification with course data (T-5)** — when the instructor/admin enables the new opt-in ("Show workload and grade on public verification" in both course editors), `/verify/<serial>` now also shows the course WORKLOAD (declared hours) and the student's FINAL GRADE (average of the BEST quiz attempt per quiz); without the opt-in the page stays as before — nothing leaks
- **ads & partners: ad targeting by language/country (S-1, as requested)** — new `ads.target_langs`/`ads.target_countries` columns (comma-separated lists; EMPTY = serve everyone); AdSlot compares them against the interface language and the visitor's country (new `/api/geo` reads `x-vercel-ip-country`/`cf-ipcountry`, cached per session) and only serves matching ads — unknown country only sees ads WITHOUT a country filter; both the partner and admin editors gain an "Ad targeting" section with the two fields and hints
- **ads & partners: interstitial frequency cap (S-2, as requested)** — new `ads.frequency_cap` column (default 3, 0 = unlimited): at most N interstitials per user/day, counted on-device per ad+day — an AdSense-style breather; "Interstitial daily cap" field in the partner/admin editor

### Changed

- **ads & partners: frequency cap now also for banner/native (T-4)** — `ads.frequency_cap` now applies to the ad's OWN format: banner and native count impressions/day on-device (`ad_fmt_<id>_<date>`) and stop being served when the cap is reached; the interstitial keeps its session+daily gating; idempotent normalisation converts legacy default 3 on banner/native ads to 0 (no limit) and the column default becomes 0 — the daily cap is now opt-in in the editor (labels/hints updated ×8)
- **ads & partners: CSV export of statistics (S-3, as requested)** — partner: "Export CSV" button on the stats card (daily series with impressions/clicks/CTR per day) and on the ranking (one row per ad + A/B… variant rows); admin: "Export CSV" button on the management page downloads the ENTIRE ad list (placement, format, status, impressions, clicks, CTR, goal, variants, winner, targeting); files use UTF-8 BOM and `;` (PT-Excel friendly)
- **ads & partners: A/B testing with more variants (S-4, as requested)** — creative B expanded to UP TO 4 VARIANTS (B…E), each with its own content, link and WEIGHT, plus a relative weight for creative A (`ads.ab_weight`): distribution follows the weight sum (e.g. A=2, B=1 serves A 2× more); per-variant tracking (`variant_stats`) supports indexes 0–19; the ranking shows rows with A/B/C… letters and the "Declare winner" button sets `ads.winner_variant` — AdSlot then ALWAYS serves the winner (clearable)
- **certificates: course certificate with QR in the PDF (S-5, as requested)** — the course certificate "Download PDF" button no longer prints the whole page and opens the dedicated view `/certificate/course/<serial>` (A4 landscape, CARSAI ACADEMY header, name, course, date, serial and a verifiable QR pointing to `/verify/<serial>`), same as the path certificate; public route

### Removed

- **community:** repo hygiene confirmed — the 12 stale `dependabot/*` branches that still carried the 38 old preview images (deleted from main in v2.51) no longer exist; main and every remaining branch have ZERO preview images

### Quality

- **courses:** schema v2.65 (idempotent, via "Reparar schema"): `ads.target_device` (check in ('','native','web')), `courses.show_grades_on_verify` (boolean, default false), `frequency_cap` normalisation + default 0; schema.sql header now carries `-- Schema version: 2.65`
- **courses:** `/api/data` — `ads` ALLOWED widened (`target_device`), `courses` ALLOWED widened (`show_grades_on_verify`); `ad_stats` gains optional `month` response block (series/totals/perAd for the chosen month)
- **certificates:** `/api/views` `verify_certificate` — course branch now returns `workload` and `final_grade` (grade computed only when opted in, best-attempt average, fail-safe)
- **i18n:** i18n — +22 keys × 8 languages (device targeting, segmented preview, monthly report, verification data) + 2 updated values (freqCap/freqCapHint); i18n-check 0 missing (2756 PT keys)
- **android:** bump 2.65.0 (android-versionCode 26500)
- **ads & partners:** schema v2.64 (idempotent, via "Reparar schema"): `ads.target_langs`, `ads.target_countries`, `ads.frequency_cap` (check ≥0), `ads.ab_weight` (check ≥1), `ads.winner_variant`; schema.sql header now carries `-- Schema version: 2.64`
- **api/backend:** new `/api/geo` endpoint (visitor country from Vercel headers; empty when no header is present — honest degraded behaviour)
- **ads & partners:** `/api/data` — `ads` ALLOWED columns widened (target_langs/target_countries/frequency_cap/ab_weight/winner_variant); `ad_impression`/`ad_click` accept variants 0–19; `ad_stats.perAd` returns `winner_variant` and up to 20 variant rows
- **certificates:** i18n — +22 keys × 8 languages (targeting, cap, CSV, multi A/B, course certificate); i18n-check 0 missing (2734 PT keys)
- **android:** bump 2.64.0 (android-versionCode 26400)

## [v2.63.0] — 2026-09-29

### Added

- **payments: simulated campaign receipt/invoice (R-2)** — new partner card with a per-ad summary (impressions, clicks, CTR and simulated value = impressions ÷ 1000 × reference CPM 50 MZN) for the selected period; "Print / Save PDF" button with dedicated print CSS (only the receipt area goes to the PDF); clear note: simulated document, the platform charges NOTHING
- **ads & partners: A/B creative testing (R-3)** — new `ads.variants` column: the partner and admin editors accept a creative B (content + optional link); AdSlot alternates 50/50 between A and B on each serve and tracking records the shown variant into `ads.variant_stats` (server-only writes); the partner ranking shows A/B rows with impressions, clicks and CTR per variant for comparison

### Changed

- **ads & partners: partner report preference (R-1)** — the partner now picks the report frequency in Partner → Ads: Daily (and weekly), Weekly only or Off; stored in `user_prefs.ad_report_freq` and honoured by the `/api/cron/partner-ad-report` cron (no row = previous behaviour — compatible); the cron response now counts `skipped_prefs`
- **ads & partners: ads in the native app (R-5)** — ad links open in the system browser via the Cordova InAppBrowser when running inside the app (`openAdLink`), keeping `window.open` on the web

### Fixed

- **ads & partners: admin report filters and pagination (R-4)** — Admin → Ads: filter by status (all/open/resolved) and by reason (inappropriate/misleading/spam/other) + a counter with the filter total + "Show N more" (20-per-page via the paginated `ad_reports_list` with `count: 'exact'`)
- **admin: "Reparar schema" now fetches the schema from the REPO (as requested)** — `apply_schema` first tries the GitHub `supabase/schema.sql` (main branch; optional token via `GITHUB_TOKEN`; `SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH` configurable) and only falls back to the deploy bundle — the applied schema can no longer be stale; the response and the Admin → DB card show the SOURCE and VERSION applied ("From the repository (GitHub) · v2.63"), and the new `schema_info` op reports the state without writing anything
- **api/backend: analytics charts no longer vanish (requested "não vejo gráficos")** — the `analytics` op used `Promise.all` over 10 tables: ONE missing table (partial schema) killed ALL the charts; now each query fails in isolation (`.catch(() => [])`) and the page shows the real cause when it truly fails
- **ads & partners: ad reporting and moderation were broken (filtered payload)** — the special ops `ad_report`/`ad_report_action`/`ad_stats` read the payload AFTER the ALLOWED filter: `ad_id`, `reason`, `report_id`, `action` and `period` were stripped (reporting always answered 400 "ad_id e reason válidos são necessários" and the ranking period filter was ignored); they now read the raw payload
- **admin: prefs upsert no longer clobbers the digest** — the `user_prefs` upsert only writes the preferences present in the request (saving the report frequency no longer resets the weekly digest) and SELECT now returns only the caller's own prefs

### Quality

- **ads & partners:** schema (idempotent, via "Reparar schema" — now fed from the repo): `ads.variants` + `ads.variant_stats` (jsonb), `user_prefs.ad_report_freq` (daily/weekly/off check); schema.sql header now carries `-- Schema version: 2.63`
- **i18n:** i18n — +27 keys × 8 languages (A/B, receipt, preference, filters, schema source); i18n-check 0 missing
- **android:** bump 2.63.0 (android-versionCode 26300)

## [v2.62.0] — 2026-09-29

### Added

- **ads & partners: daily/weekly report to the partner (Q-2)** — new cron `/api/cron/partner-ad-report` (daily 05:00 UTC, weekly Mondays 06:00 UTC with `?mode=weekly`): impressions, clicks, CTR, top 3 ads and goal-reached alerts per period, delivered as an in-app notification (deduped per partner+period), Web Push best-effort and email via SMTP (honest `smtp_not_configured` otherwise); `?preview=<userId>` lets the admin preview one partner's report without writing
- **badges: campaign goal and simulated budget (Q-3)** — new `ads.impressions_goal` column: optional per-ad impression goal in the partner AND admin editors; once reached, the ad stops being served automatically (rotation skips it); the partner list shows the progress (x/goal), a "Goal reached" / "Campaign ended" badge and an alert banner listing ended campaigns; the simulated-budget note explains goal × estimated CPM with nothing charged
- **ads & partners: partner ad ranking (Q-4)** — new ranking card in Partner → Ads: per-ad impressions, clicks and CTR, sortable by any column, with a period filter (7 days / 30 days / all time); the server `ad_stats` op now returns `perAd` rows and honours `payload.period` using the daily buckets

### Changed

- **ads & partners: ads flow smoke test (Q-5)** — `scripts/ads-smoke.mjs <deploy>` checks health + public pages, and with `SMOKE_EMAIL/SMOKE_PASSWORD` runs the API flow end-to-end: create → (admin) approve → appears with the right placement → impression tracking → report → cleanup; exits non-zero on failure (CI-ready)
- **courses: adaptive ad slots (margins inside and outside)** — banner slots now have inner padding (`p-3 sm:p-4`) so text/HTML never touches or gets cut by the borders, and every banner/native slot carries a default outer margin (`my-5`) so ads never visually merge with the surrounding sections, anywhere they appear (home, courses, blog, dashboards); the banner preview mirrors the same inner padding

### Fixed

- **badges: moderation actions on ad reports (Q-1)** — each open report in Admin → Ads now offers direct actions: Deactivate ad, Delete ad or Dismiss; every action is audited on the report (status/action/resolved_at/resolved_by) and the partner author is automatically notified (in-app notification with per-report dedupe + email when SMTP is active); resolved reports stay visible with a badge

### Quality

- **ads & partners:** schema (idempotent, via "Repair schema"): `ads.impressions_goal`, `ad_reports.status/action/resolved_at/resolved_by` + index on status
- **ads & partners:** new /api/data op `ad_report_action` (admin): deactivate/delete/dismiss with audit + partner notification; `ad_reports_list` now returns ad state and author
- **i18n:** i18n — +25 keys × 8 languages (goal/campaign/ranking/report-action strings); i18n-check 0 missing
- **ads & partners:** vercel.json — two new crons (partner-ad-report daily + weekly)
- **android:** bump 2.62.0 (android-versionCode 26200)

## [v2.61.0] — 2026-09-29

### Added

- **ads & partners: ad statistics for partners** — new `ad_stats_daily` table (per-ad/per-day bucket) fed by the existing tracking; the partner panel gains an "Ad statistics" card with totals (impressions, clicks, ads), CTR and a 14-day bar chart (violet impressions, amber clicks, per-day tooltip); the admin sees the same series across ALL ads
- **courses: copy enrollments when duplicating a course** — the v2.60 "coming soon" checkbox is now live (opt-in): new `copy_enrollments` server op (validates ownership of BOTH courses, skips existing pairs, progress starts at zero); the dialog summary now shows "· n enrollments" and the toast confirms "{n} enrollment(s) copied"
- **ads & partners: ad content reporting (AdSense pattern)** — a discreet "Report" footer on banner, native and interstitial opens a dialog with a reason (inappropriate/misleading/spam/other) + optional note; new `ad_reports` table (session optional, note ≤300); the admin sees recent reports at the top of ad management with ad, reason and note

### Changed

- **ads & partners: weighted rotation and scheduling** — AdSlot no longer picks the highest `priority` only: weighted random by weight (higher priority = shown more often, ties uniform, AdSense-style, re-drawn on every load); the partner (and admin) editor exposes rotation weight and an optional campaign period (start/end — empty always runs), with period and weight shown in the partner's ad list
- **ads & partners: real-context ad preview** — shared `AdPreview` component: renders the actual content in the chosen format (banner strip, native in-feed card, interstitial as a mini overlay with dark backdrop); JS does NOT execute in preview (code is shown); available in both the partner and admin editors

### Fixed

- **api/backend: error 42710 when repairing/applying the schema** — the 13 `alter table … add constraint … check` statements in `schema.sql` were not idempotent (e.g. `shop_items_stock_check`); each now runs inside a `DO $$ … $$` block that checks `pg_constraint` first — repairing the schema NEVER fails with "constraint already exists" again, whether via direct p.sql, the SQL Editor or the Management API
- **ads & partners: ad placement labels were hardcoded in PT** — `AD_PLACEMENTS` now uses i18n keys (`ads.place*`); admin and partner selects/lists follow the active language

### Quality

- **security:** schema (idempotent, via "Repair schema"): new tables `ad_stats_daily` (pk ad_id+day) and `ad_reports` (RLS on, server-only access); 13 constraints wrapped in idempotent DO blocks
- **courses:** new /api/data ops: `ad_stats` (14-day series + totals + CTR), `ad_report`, `ad_reports_list` and `copy_enrollments`; tracking now also writes the daily bucket
- **courses:** i18n — +33 keys × 8 languages (ads.place*/stats*/report*/priorityHint/periodHint/previewHint, co.copyEnrollments/enrollCopied/enrollShort); i18n-check 0 missing
- **android:** bump 2.61.0 (android-versionCode 26100)

## [v2.60.0] — 2026-09-29

### Added

- **quizzes: duplicate-course progress feedback** — the duplicate action runs inside a progress dialog (curso → módulos → aulas → quizzes) with real per-phase counts, determinate progress, a "Copy done · n lessons" summary and auto-close; lessons now copy BEFORE quizzes (quiz_id relinked via a title→new-id map); a disabled "Copy enrollments (coming soon)" checkbox marks the future option
- **courses: reorder whole modules** — module headers get a drag handle: drop header A on header B and every lesson moves together (instant UI + new server op `reorder_modules` that recomputes sort_order per module, unmoduled lessons stay last, idempotent)
- **search: podium history by category** — the public podium-history section gains a category filter (deep-link `?cat=<id>` supported) and every in-app category podium card links to its public history
- **courses: new placements** — `blog_between_posts` (after every 4 posts), `blog_in_post` (between paragraphs, after the 2nd and 5th) and `courses_between` (full-width slot after every 9 course cards); the admin editor exposes format + all 10 placements
- **payments: VIP sees NO ads** — AdSlot renders nothing when the session is VIP (any placement, including interstitials); "No ads (clean experience)" added as the FIRST premium benefit
- **payments: partner plans match the new capabilities** — free: banner × blog slots; basic: + native + post-paragraph/courses-top/home-top; premium: + interstitial + dashboards/home-mid/bottom; the partner editor disables out-of-plan options with a tooltip and shows an "Included in your plan" card; partner ads still go to moderation (created_by + status pending)

### Changed

- **admin: message attachments (DM + groups)** — a paperclip in the composer accepts images or files (pdf/office/zip/txt/csv); images are downscaled client-side (max edge 1280 px, JPEG 0.75) and sent as data-URLs (zero storage infra, ~1.5 MB guard with a clear toast); bubbles render image thumbnails (max-h-56, tap to open/download) and 📄 file chips with name + size + download; the server validates every attachment (`data:` prefix, ≤1.9 MB, name/type/size caps) and only allows an empty body when an attachment is present; conversation previews show "📎 name"
- **messaging: reply with quote (DM + groups)** — hover any bubble → "Reply"; quoted bar above the composer (sender + snippet, cancellable); the sent bubble carries the quote box (border-left, sender + 90-char snippet or 📎) and clicking it smooth-scrolls to the original message with an amber highlight; the server verifies the quoted message belongs to the SAME conversation/group
- **ads & partners: ad formats** — ads gain a `format` column: `banner` (horizontal strip, default/legacy), `native` (in-feed card "Sponsored content", clickable with click tracking) and `interstitial` (full-screen overlay that auto-opens ~2.5 s after entering an area, once per session per placement, close via X/backdrop); the inner content renderer (html/js/text/image/video) is unchanged
- **ads & partners: real ad tracking** — `ad_impression` / `ad_click` server ops (session-optional, sanity-clamped) — the impressions/clicks columns were never incremented before

### Quality

- **ads & partners:** schema (idempotent, via "Repair schema"): `messages`/`group_messages` + `reply_to` (self-FK) + `attachment_url/name/type/size`; `ads.format` + `ads_format_check`; `ads_placement_check` extended with the 3 new placements
- **courses:** i18n — +33 keys × 8 languages (ads.*, msgs.*, co.dup*/reorderModulesHint, pod.*, prem.bNoAds, pt.*); i18n-check 0 missing
- **android:** bump 2.60.0 (android-versionCode 26000)

## [v2.59.0] — 2026-09-28

### Added

- **badges: messages: unread counts + search** — every conversation shows a WhatsApp-green badge with the number of unread received messages (`conversations_full` now returns `unread`); opening a chat (or receiving while it is open) marks messages as read via a NEW server-controlled `messages.update` path that forces `sender != me`, `read_at IS NULL` and membership of the conversation — the client cannot mark anything else; a search box above the list filters contacts and, from 2 characters, queries the server (`chat_search`: full-text over the messages of MY conversations, top 30) with clickable results that jump to the conversation; with an open chat the bubble stream filters to matching messages with an "n shown" chip
- **courses: per-lesson stats: real watch time + drop-off** — the player sends a 30 s heartbeat (only while the tab is VISIBLE) that upserts `lesson_progress.time_spent` (new int column, seconds, applied via "Repair schema" after deploy); instructor reports now show per lesson: Started, Completions, Drop-off % and Avg. time (also in the CSV export), sorted by started
- **gamification: public podium history** — the PUBLIC ranking page gains a "Podium history" section (hidden until the first closed period): period selector with ALL closed months + annual periods (marked "year") and per-category cards with the 3 medallists and their points; reuses the public `category_champions` view — zero schema changes

### Changed

- **admin: the repair card now shows the report** — "Schema repaired (N OK · M already existed · K failed — first error)" instead of a blind success
- **api/backend:** `client.ts` no longer swallows non-JSON responses — it now shows the HTTP status or the actual body snippet (HTML stripped) instead of the generic "Invalid response"
- **courses: complete modules** — lesson rows in the editor are now DRAGGABLE: drop onto a module header to move the lesson into that module, drop onto the dashed "no module" zone to remove it (instant UI update + toast); module headers show the summed duration ("4 · 95 min"); the player curriculum shows per-module progress ("2/5") next to each module header

### Fixed

- **admin: the admin repair-schema action executed the ~750 KB `schema.sql` as ONE `client.query()`** — any failure (failed pg connect, invalid statement, Vercel timeout) escaped the handler and Next returned a plain-text error page, so the browser could only show "Invalid response" with no clue why
- **admin: statement-level execution** — the SQL is now split into statements (dollar-quoted `$$` blocks, strings and comments respected), executed one by one with a full report: applied / skipped ("already exists" errors are ignored — the repair is idempotent) / failed with the first 5 real errors; connect timeout of 15 s and a `try/catch` that ALWAYS answers JSON with the real cause (`DB_ERROR: …`)
- **api/backend: Management API path** — gets the same per-statement treatment (400-statement safety cap for Vercel time budgets)

### Quality

- **api/backend:** schema — one new column only: `lesson_progress.time_spent int not null default 0` (+ `alter table … add column if not exists` for existing databases); run "Repair schema" ONCE after the deploy
- **courses:** i18n — +11 keys × 8 languages (msg.searchPh/searchResults/searchNone/filterOn, c.clear, rp.started/abandon/timeAvg, in.moduleMoved/noModule, rank.podHistory); i18n-check 0 missing
- **android:** bump 2.59.0 (`android-versionCode` 25900)

## [v2.58.0] — 2026-09-28

### Added

- **admin: three distinct pages instead of one student-flavoured component** — `student/messages` renders `StudentMessages`, `instructor/messages` renders `InstructorMessages` and `admin/messages` renders `AdminMessages`; all three share a new WhatsApp-style core (`src/components/messages/chat-core.tsx`) but keep their own identity (test ids, role-aware headings and contact rules validated server-side)
- **admin: groups live inside Messages** — a second tab lists your Social study groups (`my_groups`) with gradient group avatars; open a group to chat (`group_messages`), tap the header to see the member sheet (owner/role labels), add members (search candidates with the same server rules as Social), remove members or leave the group; "New group" creates one in place (`group.create` — instructor/admin/VIP rules intact, VIP error surfaced)

### Changed

- **android: WhatsApp-style layout** — conversation list with avatars, last-message preview and timestamps; chat pane with bubbles (sender name inside group bubbles), HH:MM time in each bubble, day separators (Today / Yesterday / date), mobile back button, auto-scroll and polling (DM 4 s · groups 5 s · moderation 6 s); deep-links kept: `?c=<conversation>` and now `?g=<group>`
- **admin: admin moderation as a third tab** — admins now chat AND moderate from the same page: the moderation tab lists ALL conversations (`conversations_admin`), opens them read-only with per-message delete on hover and a delete-conversation button in the header (same powers the old `MessagesAdmin` page had, now one tab away)
- **badges: click any row in Admin → Notifications → Sent** — to open a details dialog: type badge, title, FULL message (pre-wrapped), recipient (name + e-mail or "all"), sender, deep-link target, channel status with timestamps (in-app always ✓, e-mail/Push with sent time or "not sent") and the exact sent date; rows gain a chevron and hover state

### Quality

- **messaging:** zero schema changes — groups reuse `study_groups` / `group_members` / `group_messages` / `group_candidates` and their social ops; moderation reuses `conversations_admin`
- **i18n:** i18n — +20 keys × 8 languages (msg.tabChats/tabGroups/tabModeration, msg.emptyChats/emptyGroups/selectChat/selectGroup, msg.newGroup/groupName/groupDesc/groupCreated/viewMembers, msg.today/yesterday, nf.detMessage/detSentBy/detChannels/detApp/detNotSent/detSentAt); i18n-check 0 missing
- **android:** bump 2.58.0 (`android-versionCode` 25800)

## [v2.57.0] — 2026-09-28

### Added

- **quizzes: duplicate a course in one click (Z-1)** — a "Duplicate course" button on every course card in My Courses copies the whole course (meta, thumbnail, price, level, language) into a NEW DRAFT plus all lessons in order (modules, subtitles, embedded PDFs, free/preview flags), quizzes with questions and assignments with rubrics/deadlines — reusing the Y-4 backup mechanics server-side, no file needed; the unique free-preview flag is respected (persistLesson's single-preview pass); the copy stays a draft until the owner reviews and publishes it

### Changed

- **courses: admins can now START conversations** — since v2.19 the server rejected admins ("the admin moderates, never initiates") and the contact view had no admin branch, so the site owner (who often IS the instructor) faced an empty list plus the STUDENT empty-state text demanding a course enrollment; `chat_contacts` now returns every other user for admins (capped at 300) and `/api/data` trusts the moderation team to message anyone
- **i18n:** i18n — +6 keys × 8 languages (chat.newConv, chat.newConvInstructor, chat.emptyContactsAdmin, in.duplicate/dupOk/dupEmpty/copyTag) + updated chat.emptyContactsInstructor text ×8; i18n-check 0 missing, usage audit 0 used-not-defined

### Fixed

- **admin: the new-conversation dialog title said "Talk to the instructor" for EVERY role** — now role-aware: students see "Talk to the instructor", instructors see "Talk to my students", admins see "New conversation"
- **courses: clearer instructor empty state** — "No contacts yet — students enrolled in your courses and your friends appear here" replaces the enrollment-gated wording; students and friends were already the eligible contacts, the copy just read like a wall

### Quality

- **android:** bump 2.57.0 (`android-versionCode` 25700)

## [v2.56.0] — 2026-09-28

### Added

- **courses: cohort weekly challenges (Y-3)** — a "Weekly cohort challenge" card in the institution area: lessons completed since Monday 00:00 UTC by the institution's ACTIVE student members, aggregated per cohort (cohort label from the sub-accounts feature) with rank, medals, progress bars, active member counts and each cohort's weekly leader — computed server-side in the new `cohort_challenge` view (owner sees their own institution, admin can pass an institution)
- **quizzes: course backup in JSON (Y-4)** — the course editor gains "JSON backup" and "Import backup": export downloads lessons (content, video URL, modules, subtitles, preview/free flags), quizzes with questions and assignments with rubrics/deadlines in one file (embedded PDFs excluded for weight); import recreates quizzes → lessons (modules and quiz links preserved via title mapping) → assignments into the CURRENT course — duplicate courses and share between instructors

### Changed

- **courses: modules in the LMS (Y-1, closes X-4)** — lessons gain a free-label `module_name` ("Module 1 — Fundamentals"): the course editor groups the list under module headers (visual only, sort order untouched), the lesson dialog gets a "Module" field, the student player shows module headers in the curriculum, and syllabus import now APPLIES headings — "Module 3: Databases" names a module that groups the lessons that follow, with the draft showing "{n} lessons in {m} modules"
- **badges: ANNUAL category podium (Y-2)** — besides the monthly podium, `?mode=annual` closes the PREVIOUS YEAR (Jan–Dec) into `category_champions` with period 'YYYY' (never collides with months), a dedicated `cat_champ_year` badge for the 1st place and its own notifications; runs on the Jan 1 cron plus a manual "Close previous year" button in Admin → Achievements; the podium period selector labels year entries with a "year" suffix

### Fixed

- **courses: `is_preview` was silently dropped on save** — the lessons payload whitelist in `/api/data` was missing `is_preview` (since v2.40), so the chosen free preview flag never persisted; now whitelisted (together with `module_name`)

### Quality

- **badges:** schema v2.56 — `lessons.module_name text` + `cat_champ_year` badge seed (idempotent); the annual podium reuses `category_champions` with period_ym='YYYY'
- **api/backend:** vercel.json — new monthly cron entry `/api/cron/category-champions?mode=annual` on Jan 1 (0 9 1 1 *)
- **courses:** i18n — +20 keys × 8 languages (in.module*, in.syllabusGrouped/Modules2, in.backup*/import*, pod.year/closeYearBtn/yearAlreadyClosed/yearClosedToast, orgAcc.challenge*/noChallenge/activeShort/lessonsShort, c.refresh); i18n-check 0 missing
- **android:** bump 2.56.0 (`android-versionCode` 25600)

## [v2.55.0] — 2026-09-27

### Added

- **accounts: WebCal token revocation (X-1)** — a "WebCal calendar" card in the profile (all areas) with "Copy WebCal URL" and "Generate new token": the new `/api/ics?reset=1` mode rotates the token server-side (session required — token holders cannot rotate it), copies the new URL and warns that the old one stops working; confirmation dialog before revoking
- **admin: digest preview (X-2)** — a "Preview digest" card in Admin → Email: search a user by name/email and see EXACTLY the digest they would receive this week (student and instructor sections, current preference shown); the new `?preview=<userId>` mode of the weekly-digest cron reuses the same composition functions as the real send (extracted into shared helpers) but never notifies, pushes or emails; requires a real admin session even when CRON_SECRET is unset

### Changed

- **courses: ⌘K searches the notebook (X-3)** — the command palette now also looks inside the user's own lesson notes (server-side `user_id` filter + ilike, only 2+ chars, silent on failure) and shows up to 6 hits with a snippet; clicking jumps straight to the lesson
- **courses: syllabus module headings (X-4, partial)** — lines that are ONLY a numbered module heading ("Module 1", "Unidad 2", "Capítulo 3"…) are detected and excluded from lesson import; the draft shows "{m} module headings ignored" and any heading with real text ("Module 3: Databases") stays as a lesson — full grouping awaits a modules feature in the LMS
- **courses: instructor calendar in the subscription (X-5)** — the .ics/WebCal feed now includes the live lessons and assignment deadlines of the courses the user TEACHES (union with enrollments; pure students see no difference), so an instructor subscribes once and gets their whole schedule in Google/Apple/Outlook

### Quality

- **courses:** API — `/api/ics` gains `?reset=1` (session-only token rotation via `crypto.randomUUID`) and unions taught courses into the feed; weekly-digest cron refactored into `composeStudentDigest`/`composeInstructorDigest` (send and preview share the exact same item text) with a strictly-admin preview branch; no schema changes — **no "Repair schema" needed for this version**
- **courses:** i18n — +15 keys × 8 languages (pf.webcal*, cp.notes, ad.digestPreview*/digestStud/digestInstr, in.syllabusModules); i18n-check 0 missing, usage audit 0 used-not-defined
- **android:** bump 2.55.0 (`android-versionCode` 25500)

## [v2.54.0] — 2026-09-26

### Added

- **courses: notebook export (W-3)** — the student notebook gains MD and CSV buttons that download every note of the course (lesson title + date + content; CSV with BOM so Excel opens accents correctly)
- **accounts: digest preference (W-4)** — a new "Automatic digest" card in the profile (all areas): Weekly / Monthly / Off, stored in `user_prefs` (one row per user, own-row upsert, server-validated); the weekly cron serves those who chose weekly, the new monthly run (`?mode=monthly`, 1st at 09:00) serves monthly and "off" never receives — no choice means weekly (compatible with all existing accounts)

### Changed

- **courses: WebCal calendar subscription (W-1)** — besides the .ics download, a "Copy WebCal URL" button in the student calendar returns the personal-token subscription URL (`/api/ics?token=…`): paste it into Google/Apple Calendar and deadlines plus live lessons sync on their own, no external credentials; the token is DB-generated (uuid), handed only to its owner (`/api/ics?info=1`) and revocable by clearing the `user_prefs` row
- **payments: syllabus import without AI (W-2)** — an "Import syllabus" button in the course editor: paste the plan (one lesson per line), local cleanup strips numbering (1., 1.2) and bullets (-, •), the draft shows "{n} lessons detected" and "Create {n} lessons" saves them all in order (text lessons, reorderable like any other)

### Quality

- **admin:** schema v2.54 — `user_prefs` table (user_id PK, `ics_token` uuid default gen_random_uuid() unique, `digest_freq` weekly/monthly/off with check, owner RLS) — **RE-APPLY THE SCHEMA** (Admin → Database → "Repair schema")
- **accounts:** API — `/api/ics` with three modes (v2.52 authenticated download, `?info=1` returns token/URL, `?token=…` sessionless subscription validated against the DB); `/api/data` with `user_prefs` (upsert/update/delete on the own row only; `ics_token` NEVER accepted from the client); weekly-digest cron with `mode` (weekly/monthly), 30-day window and month dedupe on the monthly run; vercel.json with the new monthly cron
- **i18n:** i18n — +14 keys × 8 languages (cal.webcal*, pf.digest*, in.syllabus*); i18n-check 0 missing
- **android:** bump 2.54.0 (`android-versionCode` 25400)

## [v2.53.0] — 2026-09-26

### Added

- **courses: instructor weekly digest (V-1)** — the Mondays 08:00 cron now also builds a digest for each INSTRUCTOR: new enrollments of the week, unanswered questions (with excerpt, accumulated) and 👍/👎 ratings received on their courses; delivered as an internal notification with its own dedupe key (`idigest_…`), best-effort push and email only with active SMTP; an instructor who also studies receives BOTH digests; the API response now carries `instructors_notified`/`instructors_emailed` and the admin manual button shows a second toast with instructor numbers
- **courses: weekly study goal (V-2)** — the student sets how many lessons to complete per week (1–70) and the dashboard shows this week's progress (since Monday 00:00) on a bar, with "🎉 Weekly goal reached!" on completion; new card next to the study heatmap; stored in `study_goals` (one row per user, own-row upsert, server-validated)

### Changed

- **admin: discount bundles in the shop (V-3)** — the admin creates bundles of 2+ cosmetics (non-VIP) for a single price below the sum; the student sees a "Bundles" section with included items (owned ones struck through), the savings and the buy button — the server only charges for MISSING items (bundle price stays), with rollback on failure; the purchase enters the ledger and notifies; full management (create/edit/enable/disable/delete) in the shop manager
- **certificates: automatic milestone gifts (V-3)** — shop items can be marked with `gift_trigger`: `first_certificate` (fired by a TRIGGER on the `certificates` table — catches every issuance path) and `streak_30` (inside `touch_streak`, next to the 100-point bonus); the item enters the inventory FREE, idempotently, with a "🎁 Gift unlocked!" notification
- **quizzes: instructor reports as PDF (V-4)** — a "PDF version" button on the reports opens `/reports/print`: a printable page without the app chrome (CARSAI ACADEMY header, 4-number summary and the 3 tables — retention by course with satisfaction, quizzes, most-completed lessons — as bordered tables); "Print / Save PDF" opens the browser dialog and the existing `@media print` handles the rest

### Quality

- **certificates:** schema v2.53 — `study_goals` table (user_id PK, target 1–70, owner RLS), `shop_bundles` table (item_ids jsonb, price ≥ 0, public read/admin write RLS), `shop_items.gift_trigger` column + partial index, `grant_milestone_gift` RPC (idempotent), `touch_streak` re-emitted with the 30-day gift and `trg_cert_gift` trigger on `certificates` — **RE-APPLY THE SCHEMA** (Admin → Database → "Repair schema"; a single application also absorbs v2.51+v2.52 if still pending)
- **admin:** API — new views `study_week` ({target, done, week_start}) and `shop_bundles` (with detailed items and savings); `/api/data` with `study_goals` (own-row upsert/update/delete, 1–70 validation) and `shop_bundles` (admin write, item_ids must be a list, `gift_trigger` added to `shop_items`); `/api/shop` with `purchase_bundle` (charges only missing items, rollback, single ledger deduction); client `api.shopBundle()`
- **courses:** weekly-digest cron — instructor pass (cap 100 instructors, enrollments/questions/ratings of the last 7 days, 12-item cap)
- **ads & partners:** i18n — +22 keys × 8 languages (ad.digestInstrOk, wg.*, shop.bundle*, rp.print*); i18n-check 0 missing and usage audit 0 used-not-defined
- **android:** bump 2.53.0 (`android-versionCode` 25300)

## [v2.52.0] — 2026-09-26

### Changed

- **courses: export calendar as .ics (U-1)** — "Add to calendar (.ics)" button on the student calendar: the server generates an iCalendar file (RFC 5545) with assignment deadlines and live lessons of enrolled courses (−35 d → +210 d window), 1-hour alarm and deep-link to the lesson/assignment; opens in Google Calendar, Apple Calendar and Outlook with no external credentials
- **badges: quick lesson rating (U-3)** — 👍/👎 in the player (between content and Q&A): the enrolled student votes, a 2nd click on the same button REMOVES the vote and clicking the other one SWITCHES it (one row per lesson/user, server-validated); satisfaction (% of 👍) shows in the instructor reports — per lesson (green badge) and per course (in the course row), included in the CSV exports; lessons with only votes now enter the top-lessons list
- **courses: study heatmap (U-4)** — card on the student dashboard with the last 35 days in a GitHub-style grid (7 rows × 5 weeks, orange in 4 intensities), "{n} active days in the last 35" and legend; computed server-side from completed lessons (`lesson_progress.completed_at`)
- **admin: push on the weekly digest (U-2)** — besides the in-app notification and email, the weekly digest now also goes out via push (Web Push VAPID + legacy FCM) right after the notification, with the 1st item as body and a deep-link to the dashboard; best-effort (push failure never blocks the digest); `pushed` count in the API response

### Quality

- **courses:** schema v2.52 — `lesson_ratings` table (value ±1, unique(lesson_id,user_id) constraint, lesson/course/user indexes, RLS with owner policies) — **RE-APPLY THE SCHEMA** (Admin → Database → "Repair schema"; a single run also absorbs the pending v2.51 schema if not applied yet)
- **courses:** API — new `lesson_ratings_summary` view ({up, down, mine}), `study_heatmap` view (35 days), `instructor_reports` with `satisfaction`/`ratings_count`/`ratings_up`/`ratings_down`, `/api/data` policies for `lesson_ratings` (insert requires enrolment, update/delete own row only), new `/api/ics` route (authenticated text/calendar)
- **notifications:** weekly digest sends push (`pushed` count in the JSON)
- **i18n:** i18n — +10 keys × 8 languages (cal.exportIcs*, lr.*, hm.*, rp.thSatisfaction); i18n-check 0 missing and usage audit 0 used-not-defined
- **android:** bump 2.52.0 (`android-versionCode` 25200)

## [v2.51.0] — 2026-09-26

### Added

- **courses: institutional sub-accounts per cohort (B-1)** — the institution owner (or admin) creates STUDENT accounts individually or in bulk (temporary password or setup link, invite email when SMTP is on), groups them by cohort, activates/suspends, resends invites and deletes — continuing the v2.22 bulk enrolment; new "Student accounts" panel in the organisation area

### Changed

- **android: PWA offline shell (T-1)** — service worker caching previously visited pages (stale-while-revalidate with 3 s timeout), cache-first for immutable statics, `/offline.html` fallback page for offline navigation; `/api/` is never cached; registered site-wide (skips the Cordova app); installable as an app
- **courses: Q&A moderation (T-2)** — the admin sees and moderates ALL questions across the platform at `admin/qa`: tabs all/unanswered/answered/hidden (with counts), search by question/student/course/lesson, hide/show without deleting (`hidden` column), single and BULK delete (checkbox selection)
- **certificates: path certificate PDF (T-3)** — dedicated print page `certificate/path/<serial>` (landscape A4, orange frame, QR + serial + verification URL) opened by the "Download PDF" button on the path certificate card; `window.print()` no longer prints the whole page
- **courses: calendar notifications (T-4)** — automatic reminders for live lessons and assignment deadlines: hourly cron `/api/cron/calendar-reminders` (+ trigger when the calendar opens) creates "Today: …" and "1 hour left: …" idempotently (unique `notifications.dedupe_key` index) and sends push (VAPID/FCM); "Run calendar reminders now" admin button for instant testing
- **courses: weekly digest (T-5)** — Mondays 08:00 cron `/api/cron/weekly-digest`: week's deadlines, live lessons, newly published lessons and streak-at-risk warning; ALWAYS delivered as an in-app notification (ISO-week dedupe) and the email only goes out with SMTP configured (honest `smtp_not_configured` status); "Generate and send the weekly digest now" admin button
- **badges: shop inventory and seasonal collections (B-2)** — limited stock ("{n} left"/"Sold out" badges, purchase blocked with 409 `sold_out`), seasonal collections with a deadline ("Until {date}" badge, 410 `season_over` when over) and collection label with its own shop filter; all configurable in the shop manager (stock ∞ by default)
- **badges: monthly category badges (B-3)** — monthly podium per category: day-1 cron `/api/cron/category-champions` (or "Close previous month" admin button, idempotent) crowns each category's top 3 (completed lessons ×10 + certificates ×100) with gold/silver/bronze medals, notifies winners and grants the `cat_champ` badge to 1st place; podium with per-period history on the achievements page
- **courses: CarsaiBot answer suggestions in Q&A (B-5)** — on the "Student questions" card, the instructor requests an answer suggestion generated from course materials (RAG via `knowledge_chunks` + AI) and approves it by editing before publishing

### Fixed

- **accounts: 5 TypeScript errors from the T batch repaired** — (the previous session committed without validating): `getSmtpConfig()` argument removed, `rank` in podium sorting, `t()` without params (`.replace('{n}', …)` pattern), `src` prop on the podium `B64Image` and `qaMod.confirmBulk` interpolation
- **i18n: the i18n audit script only saw the 1st key per line** — the regex used `.exec()` instead of a global scan, hiding keys used inside ternaries (`t('a') : t('b')`); with the bug fixed, 65 missing keys were detected and ALL added

### Quality

- **badges:** schema v2.51 — `lesson_qa.hidden` + index, `notifications.dedupe_key` + partial unique index, `shop_items.stock_total/limited_until/collection` + constraint and index, `institution_members.member_role` now allows 'student' + `cohort` column + index, `category_champions` table + `cat_champ` badge — **RE-APPLY THE SCHEMA** (Admin → Database → "Repair schema")
- **courses:** API — new views `qa_moderation` (admin), `category_champions` (per-period history) and `shop_stock`; extracted `src/lib/push-send.ts` (VAPID + FCM) and `src/lib/calendar-reminders.ts`; routes `/api/org-accounts` and `/api/qa-suggest` (RAG + AI); `/api/data` accepts `hidden` on `lesson_qa` (admin/course owner, without touching answered_at)
- **community: 38 old preview images removed from the repository** — (download/*.png) — no longer useful
- **ads & partners:** i18n — +70 keys × 8 languages (orgAcc.*, qaMod.*, qa.suggest*, pc.print*, pod.*, shop.*, ad.cron*/digest*, gm.ptsShort); i18n-check 0 missing and usage audit 0 used-but-undefined
- **android:** bump 2.51.0 (`android-versionCode` 25100)

## [v2.50.0] — 2026-09-26

### Added

- **courses: per-lesson Q&A** — the classroom gains a "Lesson Q&A" panel: enrolled students ask, the course owner (or admin) answers from the lesson manager ("Student questions" card with an unanswered counter); questions are visible to the lesson community, answered ones in green, pending ones highlighted in amber; automatic notifications to the instructor (new question) and the student (answer published); authors can delete their own unanswered question (new `lesson_qa` table)
- **courses: student notebook** — a "Notebook" panel in the classroom with PRIVATE per-lesson notes: autosave (1.2 s debounce) + Save button, "Saved" indicator, and **search across all course notes** with a jump straight to the lesson (new `lesson_notes` table, owner-only reads/writes enforced by RLS and the API)
- **courses: student calendar** — new `student/calendar` page with a month view (prev/next navigation, weeks starting Monday): assignment due dates (orange dot) and live lessons (pink dot), today highlighted, day list jumps straight to the lesson/assignment (reuses `assignments` deadlines + `lessons.scheduled_at`)
- **quizzes: instructor reports** — new `instructor/reports` page: summary (courses/students/enrollments/completions), **per-course retention** (completion rate + average progress + average rating), **quiz results** (average score, pass rate, attempts) and **most-completed lessons** (top 15) — all with **CSV export** (BOM + `;`, opens directly in Excel)
- **certificates: coupons for PATHS** — coupons no longer apply to courses only: the admin can restrict a coupon to a path (new selector in the coupon manager) and students apply the code when requesting the path certificate (discount validated and applied SERVER-SIDE; a 100% coupon issues the certificate instantly with a 0 MT payment approved automatically)
- **courses: ranking by category** — `/ranking` gains a "Ranking by category" section: pick a category and see the top 50 with its own score (100 × completed courses + 10 × completed lessons), next to the global points ranking

### Changed

- **certificates: QR-code certificates → `/verify/<serial>`** — certificate QRs (course AND path) now point to the clean deep link `/verify/<serial>`, which runs verification automatically (the old `/verify?serial=` still works); issued path certificates now show a QR on the card too
- **courses: unified global search** — the header search (⌘K / Ctrl+K or the magnifier) now really searches: **courses + paths + blog posts + LESSONS by title and content** (via `knowledge_chunks`, with a snippet of the match), grouped, with a 300 ms debounce; lessons open in the classroom
- **courses: "next course" recommendation** — when the dashboard has no course in progress, a card shows "Next in path: X" (first un-enrolled course of the active path) or "Recommended for you" (best rated from the last course's category → featured → newest), with level, real duration and price

### Fixed

- **i18n: 7 keys from v2.47 had wrong values in FR/DE/AR/SW/ZH** — (`st.lessonDone`, `st.globalProgress`, `st.globalProgressHint`, `th.look_sand/lavender/mint/slate`) — the v2.47 script restarted its language index per file and wrote PT/EN/ES into the French/German/Arabic/Swahili/Chinese sections (e.g. French showed "Areia" instead of "Sable"); every value has been restored to the correct translation; i18n-check 0 missing across all 8 languages and usage audit: 0 used-but-undefined keys

### Quality

- **payments:** schema v2.50 — new `lesson_qa` and `lesson_notes` tables (RLS: Q&A public-read/author-insert/course-owner answer; notes owner-only) + `coupons.path_id` column — **RE-APPLY THE SCHEMA** (Admin → Database → "Repair schema") to enable Q&A, the notebook and path coupons
- **payments:** API — server-side policies for `lesson_qa` (insert = enrolled; answer = course owner/admin; delete = author while unanswered or admin) and `lesson_notes` (owner-only); automatic Q&A notifications; new views: `lesson_qa_list`, `student_calendar`, `instructor_reports`, `global_search`, `next_course_rec`, `leaderboard_category`; `validateCoupon` accepts paths; `/api/coupon` validates path coupons (base = `path_cert_fee`)
- **payments:** i18n — +85 keys × 8 languages (qa.*, notes.*, cal.*, rec.*, cert.coupon*, rp.*, cp.*, rank.*, ad.coupon*, n.calendar); fixed the 7 v2.47 keys; i18n-check 0 missing
- **android:** bump 2.50.0 (`android-versionCode` 25000)

## [v2.49.0] — 2026-09-25

### Added

- **courses: instructors declare course workload too** — the instructor course form gains a "Workload (hours)" field (previously admin-only); the value ships in the payload and feeds the duration/workload shown platform-wide (v2.48)
- **certificates: old roadmap CLOSED and NEW roadmap generated** — (pt + en) — every item implementable without the owner's credentials shipped; obsolete ones closed with a note (periodic schema, real Supabase, initial content, FX rate, player); remaining **owner actions** (SMTP, real payments, own AI key, Android icons, recovery test); new **Batch S** proposed (per-lesson Q&A, student notebook, calendar, instructor reports, QR certificates, path coupons) + idea backlog

### Changed

- **AI: improved video player** — closes the last open item of the old roadmap: direct video gets its own control bar with **±10 s skip**, **0.75×–2× speed** (applied to the element and re-applied on load), **PiP mini-window** and **fullscreen**; YouTube keeps its native controls and captions; accessible (title + aria-label)

### Quality

- **i18n:** i18n — 4 new keys × 8 languages (`st.skipBack`, `st.skipFwd`, `st.pip`, `st.fullscreen`); i18n-check 0 missing
- **android:** bump 2.49.0 (`android-versionCode` 24900); no schema — nothing to re-apply

## [v2.48.0] — 2026-09-25

### Changed

- **courses: duration ≠ workload — both concepts now exist and are shown separately** — DURATION is the real content time, COMPUTED from the sum of lessons (minutes → "2h 30min"), so it is identical on the path, the card and the course page (they cannot disagree anymore); WORKLOAD is the total effort declared by the instructor/admin (hours — lessons + exercises + assignments), the existing field now with the correct label
- **courses: course page** — shows "Duration: 2h 30min" (computed from lessons) and, when hours were declared, also "Workload: Xh" with its own icon
- **courses: path detail** — shows "Duration: X" (real sum of every lesson's minutes on the path) + "Workload: Xh" (sum of declared hours); path STEPS show each course's real duration (fallback: declared hours when no measured lessons)
- **courses: admin editor** — the field is now labelled "Workload (hours)"; instructors never set course duration (admin only), lessons stay in minutes

### Fixed

- **courses: course durations on the learning path didn't match the course page (owner report — "there's a course with only 8 mins")** — the same `courses.duration` field was read THREE different ways: the admin editor said "(min)", the course page displayed "h" and the path treated the number as MINUTES — an 8-hour course showed as "8 min" on the path; durations no longer depend on that ambiguous field (see "New")

### Quality

- **courses:** `paths_public` view computes `lesson_min` per course and `total_lesson_min` per path (server-side sum of `lessons.duration`)
- **courses:** shared helper `fmtMin` (minutes → "45 min" / "2h 30min") used on the path and the course page
- **i18n:** i18n — 2 new keys × 8 languages (`co.workload`, `co.workloadHours`); i18n-check 0 missing
- **android:** bump 2.48.0 (`android-versionCode` 24800); no schema changes — nothing to re-apply

## [v2.47.0] — 2026-09-25

### Added

- **courses: GLOBAL progress on the dashboard** — new bar with the % of lessons completed across ALL enrolled courses ("X of Y lessons completed")
- **badges: Achievements page with filters** — the badge catalogue gains All / Earned / Locked tabs with counts

### Changed

- **quizzes: classroom: auto-advance + clear state** — after marking a lesson complete (or finishing the video/quiz), the platform jumps straight to the next unlocked lesson; when a lesson is already complete, a green "Lesson complete" chip appears in place of the button (the button used to simply vanish)
- **general: +5 accent colours (Rose, Gold, Teal, Sky, Magenta) and +4 looks (Sand, Lavender, Mint, Slate)** — the theme picker now has 10 accents and 15 looks, all with light and dark variants
- **courses:** The remaining batch R items had already shipped in earlier versions: path enrolment button visible on mobile (v2.45), password reset email + admin sets password (v2.43), instructors page with stats (v2.43), blog thumbnail + category with filters (v2.43)

### Removed

- **ads & partners: "Continue" button at the TOP of the student dashboard** — the "Continue where you left off" card moved to the first position (it used to sit after the ad and favourites, out of sight on mobile); the duplicated suggestion card was removed

### Fixed

- **courses: learning path detail image "too big and wide, breaks responsiveness" (owner report)** — the root cause was NOT the image: pages are flex items of the route wrapper; with `mx-auto`, auto margins disable stretch and the width becomes `fit-content` — a single line with unbreakable text (the truncated step titles in the path steps, min-content 416px) was enough to widen the WHOLE page to 450px on a 390px screen (horizontal scroll + stretched 418px image); the route wrapper now forces `w-full` on every page (verified on the live site: scrollWidth 450 → 390)

### Quality

- **i18n:** i18n — 7 new keys × 8 languages (`st.lessonDone`, `st.globalProgress`, `st.globalProgressHint`, `th.look_sand`, `th.look_lavender`, `th.look_mint`, `th.look_slate`); i18n-check 0 missing
- **android:** bump 2.47.0 (`android-versionCode` 24700)

## [v2.46.1] — 2026-09-25

### Fixed

- **payments: "MFA_HTTP_404: 404 page not found" when enabling 2FA (owner report)** — root cause: the Supabase project's Auth service (GoTrue) does NOT have the MFA routes (older build), so the activation call hit the Go router's 404 ("404 page not found" plain text — a Kong/Vercel 404 looks different); the platform now detects this exact case server-side and shows a CLEAR, translated message in all 8 languages ("2FA unavailable on this Supabase project — restart the project in the Supabase dashboard and try again") instead of the raw code, in the admin settings (enable/verify/disable) and in the login 2FA step; login, payments and everything else are unaffected

### Quality

- **i18n:** `mfaErrFrom` maps a router-level 404 (non-JSON body "404 page not found") to the stable code `MFA_UNAVAILABLE`; per-factor JSON 404s (e.g. unknown factor on verify) keep their real message; i18n key `mfa.unavailable` added to pt/en/es/fr/de/ar/sw/zh; bump 2.46.1 (versionCode 24610)

## [v2.46.0] — 2026-09-25

### Added

- **payments: free courses now ALSO go through checkout** — on the course page, the enrol button of a free course no longer enrols directly: it takes you to the checkout, which shows ONLY the message "this course is free — just confirm your enrolment" with a confirm button; no payment methods, no phone, no proof upload; shop VIP / Premium quota / 100% scholarship keep their own checkout screen
- **payments: a 100% coupon turns the checkout into a free enrolment — with a 0 invoice** — when a coupon brings the price down to 0 in the checkout, the payment methods disappear and a confirm screen appears with the coupon summary and the TOTAL 0 MZN; on confirm, the SERVER creates the enrolment, an APPROVED 0 MZN payment and ISSUES THE INVOICE at 0; the same behaviour reaches the My payments page ("100% coupon — free enrolment" card)
- **courses: instant site-wide translation of Portuguese content** — Google translation is no longer limited to the blog: while a language ≠ PT is selected, EVERY text that remains in Portuguese (posts, course/path titles and descriptions, DB data, untranslated keys, hardcoded text) is translated in real time; the OFFICIAL dictionary strings of the active language are skipped (never re-translated); new BATCH mode (1 request per ~24 texts — previously 1 per text) with per-text fallback; session cache, automatic restore in PT

### Fixed

- **payments: automatic checkout ignored the coupon (charged the full price)** — the coupon was applied in the checkout summary but Stripe/PayPal/M-Pesa/e-Mola received the amount WITHOUT the discount; the coupon is now validated and applied SERVER-side when creating the payment (the client never decides the price); exhausted/invalid coupon rejected on the server
- **payments: coupon usage counter was never incremented** — a coupon with max_uses never ran out; `uses` now increments when a payment with a coupon is approved (automatic/manual flow) and on the free enrolment by 100% coupon
- **payments: the pending amount of the manual flow ignored the coupon** — the admin saw the full price on payments created with a coupon applied; the pending value now reflects the discount
- **general: the "Carsai Mozambique" brand came out as "Msumbiji" from Google translation** — after each instant translation, variants returned by Google (Msumbiji/Mosambique/莫桑比克/موزمبيق…) are restored to "Carsai Mozambique"

### Quality

- **payments:** new `/api/payments/zero-enroll` route — ZERO-price enrolment validated on the server (free course OR 100% coupon; idempotent; creates an approved 0 MZN payment + invoice via `issue_invoice`); VIP/quota/scholarship keep going through the enrolments insert, whose `/api/data` guard validates the benefit and CONSUMES the quota server-side
- **courses:** eslint — `react-hooks/set-state-in-effect` on the course page: the merit scholarship is now DERIVED (paid course + session + not enrolled) instead of a synchronous `setMerit(null)` in the effect
- **payments:** i18n — 3 new keys × 8 languages (`ck.freeInfo`, `ck.couponFree`, `ck.couponFreeTitle`); i18n-check 0 missing
- **android:** bump 2.46.0 (`android-versionCode` 24600)

## [v2.45.0] — 2026-09-24

### Added

- **courses: INSTANT translation of manual content with Google Translate — no reload** — posts and manually-written texts (blog list + post page, course title/description, path description) get the `carsai-mt` class; choosing a non-PT language translates ONLY those text nodes in real time via Google's public translate endpoint (same engine as the old widget), preserving HTML, with per-node cache and automatic restore on PT; the platform dictionary is NOT touched (official translations keep priority); silent failure keeps the original text
- **ads & partners: sponsors section now uses a FIXED GRID instead of a slider** — 4 columns on mobile ("4×4"), 6 on tablet, 8 on desktop, centered; the collaborator slider in the hero only starts when there are MORE than 6 logos

### Fixed

- **courses: clicking a learning path with a slug opened "path not found"** — the cards navigate to `/path/<slug>` (e.g. `nova-trilha`, auto-generated from the title) but `PathDetailPage` searched the path by ID ONLY, so every path WITH a slug fell into "not found"; the lookup now accepts slug OR id — in the detail resolution, in the student-progress match and in the enrollment (which now resolves the REAL id before inserting)
- **ads & partners: sponsor/collaborator logos appeared TWICE with only one entry** — the marquee duplicates the list for the infinite loop, so a single logo showed 2×; lists are now DEDUPED (by id and name) and small lists (≤6) render as a static row WITHOUT duplication or animation
- **i18n: "Visão" mistranslated as "View/Look" in 5 languages of the About page** — the v2.44 AI batch picked the WRONG SENSE of "Visão": FR 'Vue', DE 'Ansicht', AR 'عرض', SW 'Angalia', ZH '查看' → now FR 'Vision', DE 'Vision', AR 'الرؤية', SW 'Maono', ZH '愿景'
- **i18n: the brand "Carsai Mozambique" was being translated** — the brand must NEVER change: SW 'Carsai Msumbiji' → 'Carsai Mozambique' (also in f.projectNote, lt.b7, lt.b12 and ab.text/ab.title), DE 'Carsai Mosambique' → 'Carsai Mozambique', ZH 'Carsai 莫桑比克' → 'Carsai Mozambique', AR 'كارسي موزمبيق' → 'Carsai Mozambique' (generic country references stay in the local language — only the BRAND is fixed)

### Quality

- **ads & partners:** i18n — 2 keys used but never defined (shown raw to users) added to the 8 languages: `ad.achievements` (admin nav + achievements page) and `r.instructors` (instructors stats card); new audit script `scripts/i18n_usage_audit.mjs` (used-vs-defined, per-language gaps, unused keys — 0 missing now); i18n-check 0/0
- **android:** bump 2.45.0 (`android-versionCode` 24500)

## [v2.44.1] — 2026-09-23

### Fixed

- **quizzes: smoke test failed once after the v2.44.0 deploy (race condition)** — the production smoke runs right after `deploy-vercel` completes, but Vercel CDN propagation still served the OLD footer version for ~1–3 min; the script treated "different version" as a real mismatch on the FIRST attempt and skipped all 16 retries (run 35867352461: `rodapé não mostra v2.44.0` at deploy+14s; the re-run passed). Now the "real difference" verdict only fires AFTER a 180s propagation grace window (`SMOKE_GRACE_SECS`); within the window it keeps retrying with a clearer log (`tentativa 1/16: v2.44.0 — a aguardar 30s…`); genuine mismatches (e.g. forgotten footer bump) still fail fast after the grace period instead of burning 8 minutes

### Quality

- **general:** smoke — new `SMOKE_GRACE_SECS` env (default 180s) declared in `smoke.yml`; all three paths tested locally against production (match → pass, within grace → retries, after grace → fast-fail)
- **android:** bump 2.44.1 (`android-versionCode` 24410)

## [v2.44.0] — 2026-09-23

### Added

- **admin: third-party scripts managed by the ADMIN, no HTML editing** — Admin → Settings → new "Analytics & integrations" block: paste the snippet (Google Analytics/GA4, Google Tag Manager, Firebase, Facebook Pixel…) and it is injected into the header of ALL pages at runtime (`site_settings.custom_head_html`, injected by `analytics-scripts.tsx` with real script execution); active immediately on reload — no redeploy, no HTML edits; on-screen warning to paste trusted code only

### Changed

- **i18n: +2,500 translations applied across 7 languages (owner request — "keys without translations")** — full audit of keys whose value equalled PT: 336 in ES, 736 in FR, 728 in DE, 711 in AR, 716 in SW, 712 in ZH and 43 in EN were translated (AI-assisted, preserving placeholders/HTML/brand names); keys that only existed via the `...PT` spread were inserted as explicit overrides (+640); placeholders verified: 0 mismatches across the 8 languages
- **android: the native app no longer needs the export build** — the "Build full UI bundle" step is gone from android-build and windows-build (faster builds), `build-app-export.mjs` is marked as DEPRECATED, and the `cordova:build`/`cordova:release` npm scripts run Cordova directly

### Fixed

- **android: the APP (Android/Windows) loaded WITHOUT CSS and WITHOUT data** — the bundled static export (v2.27–v2.43) did not hold up inside the WebView: stylesheets and API calls failed on open. The app loads the production WEB PLATFORM again (carsailms.vercel.app): the opening shell (logo + progress bar + offline detection with "Try again") redirects to the site, and the UI always runs the LATEST version with CSS and data guaranteed; the Electron (Windows) app now loads the web platform directly
- **android: the SPLASH logo did not fit the circle and had a white background** — Android 12+ masks the splash icon into a CIRCLE and the APK used the ic_launcher (square, white background, full-bleed artwork): the logo got cropped inside a white circle; new `res/android/splash_icon.png` with a TRANSPARENT background and the logo at 62% of the canvas (safe inside the circular mask) over the splash's own dark background (#1c1917); the opening shell icon is now transparent too
- **i18n: the About page did not translate — Swahili/FR/DE/AR/ZH showed PORTUGUESE TEXT** — the page uses `ab.*` keys that were NEVER explicitly defined in the FR/DE/AR/SW/ZH dictionaries: they fell through to the `...PT` fallback and showed Portuguese (English worked because EN had the keys); all languages now have all 27 About-page keys translated
- **general: LATENT BUG: translations defined BEFORE the `...PT` spread in the FR/DE/AR/SW/ZH dictionaries were overridden by PT at runtime** — the object read `{ 'cert…': 'Certificat…', …, ...PT }`: in JS the later spread WINS and silently reverted hundreds of explicit translations to PT text; the spread moved to the START of each object (`{ ...PT, 'cert…': 'Certificat…', … }`) and existing translations work again (PT-identical keys in FR: 750 → 46)
- **quizzes: CI lint failing since the dependabot eslint 10 upgrade** — `eslint-plugin-react` (7.37.5, via eslint-config-next) does not support eslint 10 yet (`contextOrFilename.getFilename is not a function`); eslint back to ^9.7.0 (compatible) and lint passes locally and in CI again

### Quality

- **ads & partners:** i18n — 4 new keys (ad.analytics*) × 8 languages; i18n-check 0 missing; dictionary infrastructure fix (`...PT` spread moved to the top of FR/DE/AR/SW/ZH)
- **notifications:** workflows — `workflow_run` branch filter verified in every file; CI logs confirmed via the remote token on every push (part of the release flow)
- **android:** bump 2.44.0 (`android-versionCode` 24400)

## [v2.43.0] — 2026-09-23

### Added

- **admin: admin can reset any user's password** — new key button on each user row (Admin → Users) opens a dialog that sets a new password server-side via Supabase admin API; every change is written to the audit log
- **admin: password-reset e-mail now tells the truth** — the "forgot password" flow sent the e-mail fire-and-forget, so with SMTP unconfigured the user waited forever for an e-mail that never came; the server now awaits the send and reports `mailConfigured/mailSent`, and the UI warns when the mail system is not configured
- **gamification: 5 immersive NEW themes that affect the whole environment incl. TEXTS** — Néon (cyan glow on deep space), Cyberpunk (electric yellow on graphite), Pôr-do-sol, Candy and Café join the ambient picker; unlike the previous looks, these also override foreground/card text colors in light AND dark mode
- **payments: dedicated Instructors admin page with full statistics** — Admin → Instructors: per-instructor cards with courses (published/total), lessons, students, completions, revenue (approved payments) and rating (reviews) + platform totals; new `admin_instructors` view
- **badges: posts now have thumbnail and category** — new `thumbnail_base64` + `category` columns (schema v2.43); the admin post editor gets a thumbnail upload + category field with suggestions; the public blog shows the thumbnail, a category badge and category filter chips
- **badges: achievements get their own pages everywhere** — NEW dedicated "Conquistas" page for STUDENTS and INSTRUCTORS (nav item) showing the full badge catalogue with real icons/shapes, collection progress %, points/rank/streak; the gamification page no longer piles badges (banner links to the new page); the ADMIN gets a dedicated Achievements page (catalogue CRUD + manual award moved there, gamification keeps stats/leaderboard)

### Changed

- **badges: +10 new badges and badge shapes** — Lenda (5000 pts), Semana em Chamas (7-day streak), Imparável (30-day), Dedicado (5 courses), Maratonista (10 courses), Caminheiro (first path), Trilha Vencida (path completed), Crítico Construtivo, Borboleta Social, Pontaria Perfeita; the streak/courses/path ones are AUTO-AWARDED by `check_badges` (extended); badges gained a `shape` column (circle/square/hexagon/shield) and the icon map grew +10 icons (zap, rocket, target, route, map, heart, users, clock, thumbs-up, lightbulb, book)

### Fixed

- **courses: "Continue course" opened the FIRST lesson instead of where you stopped** — the classroom always selected `lessons[0]` when loading; it now picks the FIRST UNCOMPLETED lesson (falls back to the first when everything is done), so refresh and re-entry land exactly where you left off
- **courses: "Mark as completed" returned "Sem permissão" while the completion WAS saved** — the client tried to UPDATE `enrollments` directly after marking the lesson, but the API guard only allows ADMIN updates on that table → the student saw an error toast, the UI stayed stale ("everything messed up") and only a page refresh revealed the saved completion; the lesson IS saved first (that's why it appeared completed after refresh)
- **courses: course progress stayed 0% everywhere except the classroom** — same root cause: the enrollment progress was recalculated BY THE CLIENT with a query that was always denied; the recalculation now happens SERVER-SIDE (`/api/data` recalculates progress/is_completed/status right after every completed lesson_progress write), so the dashboard, my courses and course page all reflect it immediately
- **courses: no visible enroll button on learning paths** — the CTA only rendered for `role === 'student'`: admins/instructors viewing the page saw NO action at all (and students could miss it on mobile if testing another role); any signed-in user can now enroll, guests still see "create account"

### Quality

- **badges:** schema v2.43 — posts.thumbnail_base64/category, badges.shape, 10 new badge seeds, `check_badges` extended (streaks, completed courses, learning paths, points_5000) — **re-applying the schema is required for the new badges/posts fields**
- **i18n:** i18n — 37 new keys × 8 languages; i18n-check 0 missing; the insertion script had the same "first anchor" bug as v2.41 and was fixed with Nth-occurrence anchoring (scripts/i18n_v243.py)
- **android:** bump 2.43.0 (`android-versionCode` 24300)

## [v2.42.1] — 2026-09-23

### Fixed

- **badges: medals showed NO icon — the raw text appeared instead ("star …")** — the database stores the badge icon as a Lucide NAME (`star`, `play`, `trophy`…), and the gamification page mapped it correctly, but the profile collections section and the public profile /u/ rendered the raw STRING as text: the chip literally read "star Primeiros Passos"; the map now lives in a single place (`shared.tsx` → `BADGE_ICONS` + `<BadgeIcon>`, fallback to the award icon for unknown names) and is used by the profile collections, the public profile (which now also GAINED the icon next to each badge) and the gamification page

### Quality

- **badges:** gamification imports `BADGE_ICONS` from shared (local duplicate removed); admin badge editor already offered exactly the supported icon names; i18n — no changes
- **android:** bump 2.42.1 (`android-versionCode` 24210)

## [v2.42.0] — 2026-09-23

### Changed

- **admin: admin can grant/remove VIP** — new crown button on each user row (Admin → Users) opens a dialog with duration (7/30/90/180/365 days, cumulative if VIP is already active) and removal; writes `vip_source='admin'` to distinguish from shop/subscription VIP; VIP users show a crown in the list
- **payments: styled confirmation modals (owner request — "SweetAlerts or modals")** — the browser's NATIVE dialogs (ugly, English, system-looking) are replaced by a platform-styled modal with translated buttons; 30+ delete/danger confirmations converted (courses, lessons, paths, posts, coupons, users, materials, sponsors, ads, institutions, submissions…) + the 3 native `prompt()` (withdrawal notes / material rejection) become modals with a text field; new shared module `lms/confirm.tsx` (`askConfirm`/`askPrompt` with queue) mounted at app-root

### Fixed

- **courses: shop purchases did NOT deduct points** — root cause in the database: the `points_ledger_action_check` constraint (closed list of actions) never included `shop`/`shop_grant`/`referral`/`path_enroll`; the `add_points` RPC violated the CHECK, the route swallowed the error and the purchase continued with the item for FREE; the constraint now accepts every action used by the app (schema v2.42 — **re-applying the schema is mandatory**) and the route checks the RPC result: if the deduction fails, the purchase aborts without delivering the item
- **android: round frames became rectangles/"banners"** — the frame ring stretched inside flex/grid parents WITHOUT alignment: group messages (stretched vertically), the instructor public profile on mobile (`flex-col` → stretched horizontally like a cover) and the ranking podium; `UserAvatar` now has its own intrinsic size (`w-fit h-fit`) that no layout can stretch, and the message/profile flex parents got explicit alignment
- **accounts: equipping a tag/frame sometimes did not show** — there were TWO sources of truth: avatars read the old `user_cosmetics.equipped` flag while the shop and `my_cosmetics` read the `profiles.equipped_tag_id/equipped_frame_id/equipped_cover_id` columns; when they diverged (old rows, manual grants), the avatar showed no cosmetic; the server maps (frames and covers in ALL views) now read the profiles columns FIRST — the same source as the shop — with a fallback to the old flag

### Quality

- **certificates:** schema v2.42 — `points_ledger_action_check` recreated with `lesson, quiz, enrollment, course, certificate, review, streak, challenge, manual, shop, shop_grant, referral, path_enroll` (662 statements parsed with pglast, 24 jsonb values OK); the shop route checks `ded.error` before registering the purchase
- **accounts:** server — `equippedKindMap(kind)` unifies the tag/frame/cover maps read from profiles columns (flag fallback); `equippedCoverMap` now uses the same source
- **ads & partners:** i18n — 9 new keys × 8 languages (`ad.vip*`); i18n-check 0 missing; scripts/migrate_confirm_v242.py (confirm migration, kept as a record)
- **android:** bump 2.42.0 (`android-versionCode` 24200)

## [v2.41.0] — 2026-09-23

### Changed

- **courses: "see more" buttons on the home page** — the "Featured courses" and "Latest posts" sections had a "View all" button that ONLY appeared on screens ≥640px (`hidden sm:flex`): on mobile those sections had no way to reach the full catalogue; each section now has a centered button below the grid — **"Explore courses"** opens the full course list and **"Read more posts"** opens the blog; on desktop the discreet header button remains (no duplication)

### Quality

- **courses:** i18n — 1 new key × 8 languages (`h.morePosts`); the courses button reuses `h.cta1` ("Explore courses"); i18n-check 0 missing
- **android:** bump 2.41.0 (`android-versionCode` 24100)

## [v2.40.0] — 2026-09-23

### Added

- **admin: profile cover/banner** — new `cover` item kind in the shop (4 starter gradient covers: Aurora, Oceano, Forest and Galaxy; admins can create more with an image/GIF or a two-tone gradient); buy with points and equip like tags/frames; **regular users pick/buy covers IN THE SHOP**, while **active VIPs, verified instructors and admins can upload their OWN image or GIF** (up to 1.5 MB — images get resized, GIFs keep their animation) right from profile editing; the cover shows on the identity card of every area's profile and on the public profile /u/ (falling back to the usual soft gradient); enforced SERVER-side by a SQL trigger — only VIP/verified/admin can set `cover_url`
- **courses: related courses section below the course** — up to 4 cards of published courses sharing the SAME PATH (learning_path_items, first) or the SAME CATEGORY (then), computed server-side inside course_detail; clicking opens the course like any other grid
- **badges: separate "Free" switch in the lesson editor** — instructor and admin now have TWO independent switches: "Preview lesson" (single per course, open to visitors) and "Free" (informational mark, unlimited per course); independent PREVIEW and Free badges in the lesson lists

### Fixed

- **courses: all free lessons became previews** — the preview is now the lesson flagged `is_preview` (new column, one per course) and, when none is flagged, the FIRST lesson of the course; free lessons no longer become automatically watchable by visitors; migration: courses with EXACTLY one free lesson keep the instructor's intent (that lesson becomes the chosen preview)
- **badges: course details page overflowed on mobile** — the grid used `grid lg:grid-cols-3` WITHOUT a base `grid-cols-1`: on mobile the implicit track grew to the curriculum's min-content (number + icon + badge + duration, all unshrinkable ≈ 457px) and the whole page got horizontal scroll (measured: 489px document on a 390px screen); fixed with `grid-cols-1` (minmax(0,1fr)) + `min-w-0` on the columns + `flex-wrap` curriculum rows; the public profile /u/ also gained `px-4` (content used to touch the screen edges) and `min-w-0`
- **gamification: hero images did not fill the circle** — the round logos used `object-contain` with padding: solid-background logos appeared as "squares inside circles"; now `object-cover` with no padding fills the circle completely
- **accounts: equipping one cosmetic unequipped the other kinds** — `equip` cleared the `equipped` flag of ALL the user's items (equipping a tag wiped the frame from chats/groups); it now unequips only items of the SAME kind

### Quality

- **courses:** schema v2.40 — `lessons.is_preview` (boolean, with single-preview migration), `shop_items.kind` now accepts `cover`, `profiles.equipped_cover_id` + `profiles.cover_url`, `enforce_cover_upload` trigger (blocks `cover_url` for non-VIP/non-verified except admin), 4 starter shop covers; 660 statements parsed with pglast and 24 jsonb values validated (0 errors)
- **accounts:** server — `equippedCoverMap()` + `resolveCover()` in /api/views (the equipped shop cover follows the public profile), `my_cosmetics` returns `equipped_cover_id` + `cover_url` (VIP/verified only), /api/shop equips/unequips covers
- **i18n:** i18n — 11 new keys × 8 languages (`co.related`, `co.freeSwitch`, `shop.kind_cover`, `pf.cover*`); i18n-check 0 missing
- **android:** bump 2.40.0 (`android-versionCode` 24000)

## [v2.39.3] — 2026-09-23

### Changed

- **courses: equipped avatar frames now follow the avatar EVERYWHERE** — the shop frame only appeared in the header, sidebars and profile; the server now returns `frame` in every view that carries avatars and the client passes it at every spot: conversations and chat contacts, direct messages (student and admin), friend requests and list, @username search, public profile /u/, groups (messages, members and candidates), course page (instructor), public instructor pages (/t/ and instructor_public) and assignment submissions; the chatbot avatar and the areas' topbar avatar now also carry the user's own frame
- **ads & partners: collaborator/sponsor logos are now ROUND** — in the hero and the strip before the footer, logos live inside a perfect circle (square with object-contain, like avatars) and name-only entries become fully rounded pills

### Fixed

- **accounts: Security tab showed a bare "MFA_FAILED"** — GoTrue (Supabase Auth) errors were flattened into a blind code whenever the response lacked the expected fields; the server now extracts the REAL cause (HTTP status + message, tolerant of non-JSON bodies) and the client translates the known cases: **MFA_DISABLED** ("2FA is not enabled in your Supabase project — Authentication → Factors → TOTP"), **MFA_NETWORK** (cannot reach the auth server) and expired session (401/403) — everything else shows the actual detail instead of "MFA_FAILED"

### Quality

- **accounts:** shared `AvatarFrame` type (shared.tsx) used by `UserAvatar`, the server and the clients; `equippedFrameMap()` helper in /api/views resolves each user's equipped frame (user_cosmetics × shop_items) with a silent fallback when the shop is not configured
- **i18n:** i18n — 3 new keys × 8 languages (`mfa.notEnabled`, `mfa.network`, `mfa.sessionOld`); i18n-check 0 missing
- **android:** bump 2.39.3 (`android-versionCode` 23903)

## [v2.39.2] — 2026-09-23

### Fixed

- **certificates: schema.sql failed to apply — `invalid input syntax for type json` at the Discord line** — the v2.38 settings block inserted bare SQL strings (`''` and `payments,enrollments,…`) into the `site_settings.value` column, which is **`jsonb`** (an empty string is not valid JSON; the editor stopped at the first error, but `discord_events` would have failed next); fixed to proper JSON literals — `'""'` for empty strings and `'"payments,enrollments,certificates,posts,donations"'` for the events list, matching the convention the app already uses when reading (supabase-js returns parsed JSON); 24/24 jsonb values validated and 650 statements parse cleanly
- **api/backend:** permanent validator **`scripts/validate_schema_json.py`** — walks every insert into jsonb columns of the schema and validates each literal as JSON (catches this class of error before deploy)

## [v2.39.1] — 2026-09-23

### Fixed

- **android: config.xml was invalid XML — the real cause of the failed Android builds** — the header comment contained `--` (illegal inside XML comments; "Parsing config.xml failed") and the v2.36 `config-file` used the `android:` prefix **without declaring `xmlns:android`** ("unbound prefix"); both fixed — `cordova platform add android@14` parses cleanly now (the error had been invisible because cordova-cli 12 on Node 22 crashed before printing it)
- **android: legacy Capacitor workflow retired** — `build-and-release.yml` (pre-v2.25 era) duplicated android-build with the obsolete Capacitor flow and failed on release permissions ("Resource not accessible by integration"); removed — android-build.yml is the maintained pipeline
- **search: smoke workflow** — corrupted `branches` filter fixed to `[main]` and version-check retries doubled to 16×30 s (8 min) so slower Vercel deploys don't fail the check

## [v2.39.0] — 2026-09-23

### Added

- **badges: public profiles with @username** — every account now has a **public @username** (`/u/<username>`): profile card with avatar, bio, badges (VIP crown, verified badge), member-since date and friend count; the profile page shows **enrolled courses with progress — visible to accepted friends** (or the owner/admin), with a clear lock note for everyone else; usernames are auto-generated for existing accounts (name-derived, deduplicated) and editable in **Profile → @username** (3–24 chars, unique, validated on the server)
- **courses: friendships** — add a friend by **@username or name search** (`Student → Friends`), the other side **accepts/declines**; friends can **see each other's enrolled courses**, **chat directly** (the DM contact list now includes friends — previously only instructors of enrolled courses) and **mention each other in groups**; requests can be re-sent after a decline and a mutual request auto-accepts
- **courses: study groups with full audit** — new `student/groups` and `instructor/groups` pages: **instructors create groups and add their students** (enrolled in their courses — enforced on the server) **and friends**; **students can only create groups with VIP** and can **only add friends**; admins can do everything; every mutation (create, update, add/remove member, leave, message deletion) is written to a **`group_audit` trail visible to the group owner and admins** (actor, target, timestamp, details)
- **accounts: @mentions** — typing `@username` in **group chats and direct messages** highlights the mention and **sends the mentioned person a notification** (only real usernames resolve; group mentions only notify actual members); group chat messages and DMs render mentions highlighted
- **android: chatbot voice is now 100% native** — the server TTS/STT (which failed without an AI provider and burned tokens) was removed: **reading answers aloud uses `window.speechSynthesis`** (system voices, offline, zero tokens, voice matched to the widget language) and **the microphone uses the Web Speech API** (`SpeechRecognition` in Chrome/Edge/Safari) **or the native plugin in the APK**; buttons are hidden when the browser offers no support

### Fixed

- **android: mobile card text wrapping** — small icon cards (points, stats) squeezed text **letter-by-letter or cut it with "…"** on phones: `StatCard` (used on 6 dashboards) now **stacks the icon above the text on mobile** and wraps by words (`break-words`) — no more per-character wrapping or truncation
- **desktop: Windows build workflow** — electron-builder could not detect the repository ("Cannot detect repository by .git/config"): `desktop/package.json` now carries `repository` + `author`, and the workflow builds with `--publish never` (artifacts are attached by the release step)
- **android: Android build workflow** — the runner-installed **cordova CLI 12 crashed on Node 22** (`The "code" argument must be of type number … ERR_UNHANDLED_ERROR`, masking the real error): the workflow now uses **the project's own cordova 13** (dependabot-managed devDependency), which fixes the string exit-code bug and surfaces real build errors

### Quality

- **accounts:** schema v2.39 (idempotent) — `profiles.username` (+ unique case-insensitive index + backfill for existing users + signup trigger sets a unique fallback), `friendships` (pending/accepted/declined, unique pair in both directions, RLS), `study_groups` / `group_members` / `group_messages` / `group_audit` with RLS
- **accounts:** new **`/api/social`** endpoint — `username.set`, `friend.request/respond/remove`, `group.create/update/delete/add_member/remove_member/leave/message/delete_message` with **all business rules validated server-side**; DM inserts via `/api/data` now trigger **@mention notifications**; `/api/views` gains 9 social views (`my_friends`, `friend_requests`, `users_lookup`, `public_profile`, `my_groups`, `group_detail`, `group_messages`, `group_audit`, `group_candidates`); `chat_contacts` includes accepted friends
- **accounts:** SEO — `/u/<username>` pages get a proper title with `noindex` (personal data)
- **i18n: 70 new i18n keys × 8 languages** — (`fr.*`, `u.*`, `gr.*`, `pr.username*`, `n.friends`, `n.groups`) — 0 missing
- **android:** bump 2.39.0 (`android-versionCode` 23900)

## [v2.38.0] — 2026-09-23

### Added

- **courses: preview lesson per course** — every course can mark **one lesson as a preview** ("Aula prévia"): on the course page the preview row is highlighted and **any visitor — even without an account — can watch it in a dialog** (YouTube/Vimeo embed, direct video, or rich text) with an "Enrol now" call to action; the instructor and admin lesson editors get a dedicated **"Preview lesson"** switch and **enforce a single preview per course** (marking one automatically unmarks the others)
- **admin: collaborator logo slider in the hero** — new **brand_logos** table + admin page **Admin → Collaboration** where logos are uploaded **as base64** (name, link, order, active); the home hero keeps the **divider line** and now shows a **CSS marquee** of collaborator logos right beside it (pauses on hover, falls back to names when there is no image)
- **ads & partners: sponsor slider before the footer** — the same Collaboration page manages **sponsors**; an elegant marquee strip appears **before the footer on Home and About** (only when there are active sponsors)
- **accounts: recipient picker with checkboxes** — custom recipients in **notifications** and **email** are no longer typed by hand: a **searchable checklist of users** (name, email, role, select all/none, live counter) is now the picker; notifications get a new `custom` target (server resolves up to 500 users) and the email composer keeps an optional free-email field for external addresses
- **accounts: users can manage their notifications** — every notification card now has **"mark as read"** and **"delete"** buttons (no modal needed), plus a **"Delete read"** bulk action; the API gains `delete` and `delete_read` actions scoped to the owner
- **certificates: Discord integration** — new `src/lib/discord.ts` mirrors platform events to the community server via **webhook**: approved payments, enrollments, certificates, published posts, approved donations and staff announcements (each toggleable); **Admin → Settings → Discord** holds the **public invite link** (shows a Discord icon in the footer when set), the webhook (stored server-side only) and a **"Send test"** button (`/api/discord`)
- **certificates: Discord bot** — `scripts/carsai-discord-bot.mjs` (discord.js, standalone) answers `!carsai ajuda/stats/cursos/top/cert` with **public platform data** (stats, course search, leaderboard, certificate verification)
- **android: release tags** — `scripts/tag-release.mjs` tags the current version (`v2.38.0`) and pushes it **after every deploy**, automatically triggering `android-build` and `build-and-release` workflows

### Fixed

- **i18n: cross-language i18n contamination** — a full audit found and fixed **text in the wrong language**: **pt had 11 fee texts in Spanish** (exactly the reported "taxa → tasa": cm.*, ky.*, ins.*, wd.*), **sw had 15 texts in Chinese**, **fr had 14 in Arabic**, **de 1 in Arabic**; the **15 fee texts were rewritten in all 8 languages** with the current scheme (25/30% · institution 15/20+10 · materials 15%) — en/es/de also carried **stale 20/25% rates** and are now consistent

### Quality

- **ads & partners:** schema v2.38 (idempotent) — `brand_logos` table (kind collab/sponsor, base64, order, active) with public read + admin write RLS, and `discord_*` settings seeds
- **performance:** `/api/views` — new public `brand_logos_public` view (guest-cache included); `/api/data` whitelist gains `brand_logos`
- **notifications:** `/api/notifications` — `custom` target (`user_ids[]`), `delete`/`delete_read` actions; `notifyDataEvent` mirrors events to Discord **before** the SMTP gate (works without SMTP)
- **ads & partners: 52 new i18n keys × 8 languages** — (col.*, dis.*, nf.*, h.collabs/h.sponsors, co.previewSwitch, em.extraEmails) + **15 fee keys rewritten × 8** — 2164 keys, 0 missing
- **android:** bump 2.38.0 (`android-versionCode` 23800)

## [v2.37.0] — 2026-09-22

### Added

- **admin: on-device AI removed** — the "On-device AI" panel (transformers.js, ~100–350 MB downloads that never finished and were never used) was **removed entirely** (`src/lib/on-device-ai.ts` deleted, widget UI simplified, `cb.od*` keys removed from all 8 dictionaries)
- **quizzes: env-based provider fallback chain** — if the provider configured in the admin panel fails, the bot **automatically** tries any provider with an environment key, in order: `ZAI_BASE_URL` → `OPENROUTER_API_KEY` → `GROQ_API_KEY` → `OPENAI_API_KEY` → `GEMINI_API_KEY`; the same applies to assisted quiz generation and to **Admin → Chatbot → Test** (now shows the env chain)
- **courses: slug-based URLs** — courses, posts, paths and categories now use **slugs instead of ids**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>` and `/courses?cat=<slug>`; cards (catalogue, paths, blog, instructor) and student shortcuts navigate by slug; the old `/course?id=…` formats keep working (QR codes and shares stay valid)
- **courses: per-page SEO** — every public URL now has its **own title, description and image** (`generateMetadata` on the catch-all): browser tab, Google and social previews; **courses** with the real thumbnail (`/api/thumb/[id]`) and canonical to `/c/<slug>`; **posts** with **excerpt and real cover** (new route `/api/cover/[id]`) and canonical to `/b/<slug>`; authenticated areas get `noindex`

### Changed

- **courses:** sitemap.xml updated — includes `/course/<slug>`, `/post/<slug>` and `/path/<slug>` (besides `/c/*` and `/b/*`), posts with cover and published paths
- **messaging:** chatbot widget simplified — the footer shows the **real engine** (GLM, Groq, OpenRouter, Gemini, …); server errors travel as codes (`no_provider`) and are translated on the client
- **i18n:** admin hints rewritten in 8 languages — they explain the env fallback chain and that **only the AI answers** (CarsaiBrain is context)
- **ads & partners: 1 new + 10 removed + 2 rewritten i18n keys × 8 languages** — (`cb.noProvider`, `cb.od*` out, `ad.aiHint`/`ad.providerHint`) — 2112 keys, 0 missing
- **android:** bump 2.37.0 (`android-versionCode` 23700)

### Fixed

- **courses: NAVIGATION RESTORED (critical)** — since v2.35 **every page stayed stuck on the home view** (the URL changed but the view didn't): the component that replaced the router bootstrap in v2.35 **lost the `initRouter` call and the session/settings loading**. All restored (`initRouter` + `loadSession` + `loadSettings` + OAuth callback) — URLs like `/courses`, `/blog`, `/student/*`, `/admin/*` render the right pages again and the session loads
- **AI: hero logo** — the hero tile used `/logo.svg`, which was the **third-party z.ai logo**; it now uses `/logo.png` (the official CARSAI ACADEMY mark, black/red) and `logo.svg` was replaced with an **own vector mark** (C + graduation cap)
- **courses: Chatbot really uses AI** — the CarsaiBot **always answers via AI**; **CarsaiBrain no longer answers** — it is now only a **context source** (catalogue, gamification, current page, RAG lesson excerpts) in the AI's system prompt. With no provider available the widget shows a **clear, translated error message** (`cb.noProvider`) — no more fake local answers

## [v2.36.0] — 2026-09-22

### Added

- **courses: assignment rubrics** — instructors can attach an optional **rubric** (up to 10 criteria, each with a max score) to any assignment, directly in the lesson editor; the total of the rubric is shown while editing
- **quizzes: grading by criteria** — when an assignment has a rubric, the grading dialog switches to **per-criterion score inputs** and the **grade is computed automatically** (sum of points ÷ rubric total → 0–100%); the awarded points are stored as a snapshot on the submission
- **quizzes: rubric breakdown for students** — graded submissions show the **points per criterion** (label, `score/max` and a mini progress bar) right below the final grade in the lesson panel
- **courses: PDF lessons downloadable on the web** — a **"Download PDF"** button appears on PDF lessons (data-URL download, works in every browser)
- **courses: PDF lessons offline in the Android app** — with `cordova-plugin-file`, the native app replaces the download with **"Save to device"**: the PDF is written to the app storage and stays **available offline** (state per lesson, error handling included)
- **android: CarsaiBot voice in the native app** — the APK now uses **native speech recognition** (`cordova-plugin-speechrecognition`) with the system recognizer in the widget's language (pt-PT, en-US, es-ES, fr-FR, de-DE, ar-SA, sw-KE, zh-CN); the mic button appears as soon as the plugin bridge is ready, with the WebView `MediaRecorder` path kept as fallback for web/PWA
- **courses: guest cache widened** — the 60 s in-memory cache for guests now covers **8 public views**: courses catalog, learning paths, **course detail, public instructor/trainer profiles, blog list, public stats and the leaderboard** (cache keys are parameter-aware; only responses without a session are ever cached)

### Quality

- **courses:** schema v2.36 (idempotent) — `assignments.rubric` (jsonb) + `assignment_submissions.rubric_scores` (jsonb) and indexes for the large listings: `activity_logs(created_at desc)`, `lesson_progress(user_id)`, `lesson_progress(course_id)`, `enrollments(student_id)`
- **api/backend:** `/api/data` whitelist — `rubric` on assignments and `rubric_scores` on submissions (payload sanitised)
- **android:** `config.xml` — `cordova-plugin-file@^8.1.3` + `cordova-plugin-speechrecognition@^1.2.0` and `RECORD_AUDIO`/`MODIFY_AUDIO_SETTINGS` permissions via `config-file`
- **i18n: 14 new i18n keys × 8 languages** — (asg.rubric*, pdf.*) — **2121 keys, 0 missing**
- **android:** bump 2.36.0 (`android-versionCode` 23600)

## [v2.35.0] — 2026-09-22

### Added

- **certificates: Learning path certificates** — when a student completes **every published course** of a path, a golden **"Path certificate available"** card appears on *My paths*; the request supports **auto providers** (Stripe/PayPal with USD equivalent, M-Pesa/e-Mola) and **manual methods**, the certificate is issued **server-side when the payment is approved** (fee `path_cert_fee` = 250 MT, admin-editable, `0` = free with validated instant issue)
- **certificates: path certificates are publicly verifiable** — serials start with `CARSP-…` and the `/verify` page now checks both tables and shows the **kind** (course or path)
- **android: real push notifications (Web Push / VAPID)** — the browser asks permission, registers the `/sw.js` service worker and stores the subscription server-side; staff sending notifications with "push" enabled now reach **real system notifications** (expired subscriptions with 404/410 are cleaned automatically); the legacy FCM path keeps working for native apps
- **ads & partners: "Enable push" card on every profile** — student, instructor, admin, organisation and partner profiles now include a push opt-in card (state, unsupported browser hint, disable option)
- **admin: client error monitoring** — a global hook reports `window.onerror` / `unhandledrejection` (rate-limited, silent) to `/api/errors`; the admin gets a new **Admin → Errors** page with status filters, stack preview, "mark as fixed" and delete
- **api/backend: uptime monitoring in CI** — new `uptime.yml` workflow pings `/api/health` every 15 minutes (3 attempts); on failure it opens/updates a 🚨 issue and **closes it automatically on recovery** — no external credentials needed
- **api/backend: `/api/health`** — public health endpoint returning version, DB latency and status (used by the uptime monitor and any external checker)

### Changed

- **certificates:** admin Settings gains a **"Push notifications"** block — VAPID public/private keys with a **"Generate VAPID keys"** button (no terminal needed), optional FCM server key, plus the **path certificate fee** field in the certificates block
- **certificates:** collections on profile pages now show **path certificates** in a separate section with verify shortcut

### Quality

- **certificates:** schema v2.35 (idempotent) — `path_certificates` table + RLS, `payments.path_id`, `push_tokens.keys` (jsonb), `error_reports` table + RLS (insert only via service role), seeded `path_cert_fee` = 250
- **certificates:** `/api/data` — path certificate validation on payment insert (enrollment + 100% completion of every published course), free-issue policy for `path_certificates`, admin-only `error_reports`
- **certificates:** `/api/views` — `paths_student` now returns `path_cert_serial`/`path_cert_issued_at`; `verify_certificate` falls back to path certificates
- **notifications:** `web-push` dependency + `@types/web-push`; `register_push` accepts Web Push subscriptions (`endpoint` + `keys`); notifications fan-out sends via **Web Push and FCM**
- **i18n: 49 new i18n keys × 8 languages** — (pc.*, push.*, er.*, set.push*, set.pathCertFee*, verify.kind*) — **2107 keys, 0 missing**
- **android:** bump 2.35.0 (`android-versionCode` 23500); bump script now also updates the version reported by `/api/health`

## [v2.34.0] — 2026-09-22

### Added

- **certificates: Tools page redesigned as a catalog** — every tool now has a **name, description and icon** card; besides Pomodoro, Flashcards, Notes and Certificate verification, **3 new tools** arrive: **MZN↔USD converter** (uses the platform's official rate), **Grade calculator** (weighted average + grade needed on the final) and **Study checklist** (tasks with deadlines and progress)
- **certificates: Complete KYC** — instructor verification now collects: **ID document** (national ID, Passport, Driver's License or other) with **front and back**, **certificate/diploma + institution**, **CV**, **passport-type photo** and **nationality** (number, birth date and profession included); everything converted to base64
- **admin: Zip-free KYC review** — the admin sees **all documents rendered inline** in a review dialog (images and PDFs, CV included), with optional per-document download; the table shows identity, attached documents and status
- **courses: Institution area `/organisation/*`** — a full administrative area for the owner: **Dashboard** (members, courses, students, revenue, join requests, recent enrollments), **Members** (approve/remove), **Member courses** (with filters), **Lessons** (curriculum audit), **Audit** (member activity), **Communication** (notifications to members and to students of institution courses), **Earnings** (institution share) and **Settings** (name, description, contacts, logo) — all with its own teal shell
- **payments: Partner area `/partner/*`** — accounts linked to partners get their own authority: **Dashboard** with plan and stats (impressions, clicks), **Ads** with **Free (1) / Basic (5) / Premium (15)** plans enforced server-side, **moderation** (ads start pending, admin approves/activates), pause/reactivation of approved ads, and **Blog** (posts as drafts published by the admin); the admin links the account and picks the plan under **Admin → Partners**
- **ads & partners: Per-area profile** — every area now owns its `/profile`: **`/student/profile`, `/instructor/profile`, `/admin/profile`, `/organisation/profile` and `/partner/profile`**; the legacy `/profile` redirects to the account's area

### Changed

- **navigation: "commission" renamed to "fee"** — across the platform (fees page, earnings, withdrawals, verification, institutions) — avoids confusion
- **courses: course fees adjusted to 25–30%** —: **25% verified / 30% unverified** for independent instructors; institution instructors keep the total at **25/30%** (15/20% platform + 10% institution)
- **general: materials fee = 15%** — the seller receives **85%** of each approved sale (independent or institution)
- **admin:** fees become **admin-editable** (Settings → Fees) and are read from the database by the split engine (`fee_*` with the values above as fallback)
- **team:** fix — creating an institution **did not create the owner row** in `institution_members`; from v2.34 the creator becomes an active owner (with an `owner_id` fallback for legacy institutions)

### Quality

- **payments:** schema v2.34 (idempotent) — 15 new columns on `kyc_submissions` (id_type, id_number, nationality, birth_date, profession, id_front/back, cert, cv, photo — base64 + name), relaxed `doc_type` constraint, seeded `fee_*` settings, `partners.user_id/plan/contact_email`, `ads.created_by/status` (default `approved` for existing rows)
- **admin:** `/api/file` now serves **every KYC document** by field (`doc`, `id_front`, `id_back`, `cert`, `cv`, `photo`) with owner/admin permission
- **payments:** `/api/data` — new policies: partner ads with plan limits and moderation, partner posts (drafts), institution owners can **notify members and students of member courses**; column whitelists updated (kyc, ads, partners)
- **courses:** new `/api/views` — `org_overview`, `org_courses`, `org_lessons`, `org_activity`, `org_earnings`, `org_people`, `partner_overview`, `users_lite`; org views resolve the institution via active membership **or** `owner_id` (legacy)
- **courses:** fee engine (`feePcts`) with server-side settings — `recordSplit` now takes `kind` (course vs material) to apply the 25–30% or the flat 15%
- **i18n: 192 new i18n keys × 8 languages** — (tl.*, ky.*, org.*, pt.*, ins.*, set.fee*, n.*) + **15 terminology updates × 8**; **2058 keys, 0 missing**
- **android:** bump 2.34.0 (`android-versionCode` 23400)

## [v2.33.0] — 2026-09-22

### Added

- **certificates: paid certificates (250 MT)** — completing a course no longer auto-issues a certificate: a golden **"Certificate available"** card appears on the classroom page with the platform fee (**`cert_fee` = 250 MT**, configurable, `0` = free); the request dialog supports **auto providers** (Stripe/PayPal with USD equivalent, M-Pesa/e-Mola push) and **manual methods** (method + reference + proof); the certificate is issued **server-side when the payment is approved** and the student is notified
- **certificates: fixed silent certificate bug** — the old client-side auto-issue was blocked by the RLS policy `cert_admin` (students could never insert certificates, failures were swallowed); issuance now happens on the server (payment approval for paid, validated insert for free)
- **gamification: withdrawal minimum by verification** — **2 500 MT for verified** instructors and **5 000 MT for unverified** (replaces the single 50 MT setting); enforced server-side on the request and shown on the withdrawals page
- **payments: MZN→USD automatic conversion** — each manual payment method can now declare its **currency** (MZN/USD/ZAR/EUR); when a USD-charging method is selected the checkout shows the **USD equivalent** (`usd_mzn_rate`, admin-configurable, default 64); Stripe/PayPal amounts are now **converted server-side** (previously the MZN price was charged as raw USD — also fixed for Premium)
- **ui: brand logo in the hero (black/red)** — the landing hero now shows the Carsai mark on a black tile with a **red glow**, plus a soft red ambient light in the background
- **courses: "Latest posts" section on the home page** — the 3 most recent blog posts appear **below the featured courses** (cover, title, excerpt, author/date) with a "View all" shortcut to the blog

### Changed

- **payments: Premium page responsiveness** — fixed the root cause of horizontal page stretch: `SelectTrigger` now caps at `max-w-full` with truncating value, dropdown items **wrap** long text (name + account number), the popup never exceeds the available screen width, and the Premium page shows the method **name only** in the select with the account details in a wrapping hint below
- **certificates:** admin Settings gains a **"Certificates, withdrawals & currency"** block (certificate fee, USD rate, withdrawal minimums per verification) and each payment method row now has a **currency selector**

### Quality

- **certificates:** schema v2.33 (idempotent) — `payments.pay_kind` (`course`/`premium`/`certificate`) + settings seeds `wd_min_verified=2500`, `wd_min_unverified=5000`, `cert_fee=250`, `usd_mzn_rate=64`
- **certificates:** `/api/payments/checkout` — new `kind: 'certificate'` (validates 100% completion, no duplicate certificate, server-side fee + USD conversion for Stripe/PayPal); course/premium checkout converts with the admin rate server-side
- **certificates:** `/api/data` — certificate payments validate completion/duplicate/fee on insert (client cannot set the amount); approval hooks issue the certificate and notify; free certificates (`cert_fee=0`) are issued through a validated server-side insert
- **i18n:** new i18n keys ×8 languages — `cert.*` (10), `ck.usd*` (3), `h.posts*` (2), `set.certWd*/certFee*/usdRate*/wdMin*` (8); **1866 keys, 0 missing**
- **android:** bump 2.33.0 (`android-versionCode` 23300)

## [v2.32.0] — 2026-09-22

### Added

- **badges: withdrawals (payouts)** — instructors now have a dedicated **`/instructor/withdrawals`** page where they can request their **net earnings**: balance cards (available / in review / withdrawn), **payment methods manager** (M-Pesa, e-Mola, mKesh as **auto** wallet methods; bank transfer / other as **manual**), default method, withdrawal request dialog (amount ≤ available, minimum configurable) and full **history** with status badges (pending → approved → paid, or rejected)
- **admin: withdrawal approval flow (admin)** — new **`/admin/withdrawals`** page: pending queue with totals, filter tabs by status, and one-click actions — **Approve**, **Reject with reason** (amount returns to the instructor's balance) or **Mark as paid with reference**; every decision **notifies the instructor** in-app
- **courses: clarified commission model** — the platform fee (20% verified / 25% unverified independent; 10%+10% institution) is **deducted before credit**: the instructor **only sees and can withdraw the net share**. The Earnings page now leads with **"Available to withdraw"**, shows net per enrollment (gross as faded reference), and the splits table highlights the instructor's share
- **navigation: institution commissions are withdrawable** — the owner of an institution can withdraw the institution's 10% share through the same withdrawals page (shown as a separate line on the balance)

### Quality

- **admin:** schema v2.32 (idempotent) — new tables `payout_methods` (kind auto/manual, holder, account, default) and `withdrawals` (amount, method snapshot, status pending/approved/paid/rejected, admin_note, reference, reviewed_by/at, paid_at) with RLS; setting `wd_min_amount=50` seeded
- **admin:** `/api/data` — server-side validation on withdrawal insert (own payout method, minimum amount, **available balance** computed from `earnings_ledger` minus reserved withdrawals); status changes are **admin-only** with a whitelisted payload and in-app notification; `payout_methods` are owner-managed
- **api/backend:** new shared lib `src/lib/withdrawals.ts` (balance computation + minimum + kind labels) used by both `/api/data` and `/api/views`; new views `wd_overview` (balance + methods + history in one call) and `withdrawals_admin`
- **i18n:** new i18n keys ×8 languages — `wd.*` (66) + **fixed missing `c.approve`/`c.reject`** used by moderation since v2.31; schema-repair button/done strings bumped to v2.32; **1843 keys, 0 missing**
- **android:** bump 2.32.0 (`android-versionCode` 23200)

## [v2.31.0] — 2026-09-22

### Added

- **payments: materials marketplace (paid materials in MT)** — institutions and instructors can submit paid materials (books, manuals, slides, exercises, other) for sale in **Meticais (MZN)**: `/student/materials` catalog with search/type filters, manual checkout (M-Pesa/e-Mola/transfer) with proof upload, admin approval, and **secure download** unlocked after approval (`/api/file` endpoint — file bytes never ship in listings); instructors manage their materials in `/instructor/materials` (sales, pending purchases, revenue); admins moderate everything in `/admin/materials` (materials + purchases tabs)
- **badges: instructor verification (KYC)** — instructors submit an ID, certificate or degree (bachelor/master/PhD/professional) in `/instructor/verification`; admins review in `/admin/verifications` and **approval stamps the profile as verified** (badge + notification); the blue **Verified badge** shows next to the instructor's name on course pages, public instructor profiles (with institution), profiles and dashboards
- **api/backend: unverified-instructor limitations** — platform fee of **25%** instead of 20% (see commissions), **free materials only** on the marketplace (server-enforced), and a visible "Unverified" state until KYC is approved
- **admin: institutions** — instructors can **create an institution** (becoming its owner) or **request to join** an existing one (`/instructor/institution`); the owner approves join requests and manages members; institutions can be **verified/suspended by the admin** (`/admin/institutions`); the public instructor profile shows the institution's name
- **courses: revenue split (commissions)** — every approved paid enrollment *and* approved material sale now records an **earnings ledger** entry (`earnings_ledger` table, idempotent) with the exact split:
  - **independent instructor**: platform **20%** (verified) / **25%** (unverified) — instructor keeps the rest
  - **institution instructor**: platform **10%** (+5% if unverified) and the **institution 10%** — the remaining 80%/75% is received by the institution, which pays the instructor
  - the instructor's Earnings page shows **net earnings** after commissions + personal rate card; admins get a full **Commissions** report (`/admin/commissions`)
- **gamification: more shop filters** — new **shape** filter (pill/rounded/square/hexagon/shield/ring), **GIF-only** toggle, **price range** (min–max points), **newest** sort and a **"Clear filters"** shortcut whenever any filter is active
- **courses: keyboard shortcuts** — press **?** for the shortcuts help dialog; single keys navigate: **d** (your area dashboard), **c** (courses), **m** (materials), **l** (live), **n** (notifications), **p** (profile), **/** or **Ctrl+K** (search); keys are ignored while typing or with a dialog open; the command palette gains Materials/Verification entries

### Changed

- **payments: Premium benefits updated** — each subscription now grants **1 course of choice** + an automatically generated coupon with **5 uses at 50% off** (previously 3–5 courses + 3–5 uses at 100%); defaults are seeded in the schema and remain configurable in Settings (new "Coupon discount" field)
- **ui: table polish** — table headers now have a highlighted background with soft **zebra rows** and hover highlight (on top of v2.30's min-width cells and clear borders)

### Quality

- **payments:** schema v2.31 (idempotent) — new tables `institutions`, `institution_members`, `kyc_submissions`, `materials`, `material_purchases`, `earnings_ledger`; `profiles.verified/verified_at/verification_doc`; RLS policies for all of them; premium settings upserted (`prem_quota_courses=1`, `prem_coupon_uses=5`, `prem_coupon_discount=50`)
- **admin:** `/api/data` policies for the six new tables (materials enforce server-side price, unverified sellers, pending status and never return `file_base64`; KYC approval writes the verification onto the profile and notifies the instructor); `/api/file` secure download endpoint (buyer-with-approved-purchase / seller / admin for materials; owner/admin for KYC docs)
- **general:** new views — `materials_market`, `my_materials`, `my_material_purchases`, `materials_admin`, `my_kyc`, `kyc_admin`, `institutions_public`, `my_institution`, `earnings_full`; `instructor_public` now returns `verified` + `institution`
- **payments:** new i18n keys ×8 languages — `mt.*` (75), `ky.*` (42), `ins.*` (41), `cm.*` (20), `shop.shape*/gifOnly/priceMin/priceMax/sortNewest/clearFilters` (6), `sc.*` (11), `set.premCouponDiscount`; premium strings updated (`prem.bCoupon` with `{d}%`); **1775 keys, 0 missing**
- **android:** bump 2.31.0 (`android-versionCode` 23100); removed a stray untracked `src/app/page.tsx` that conflicted with the optional catch-all route and broke `next build`

## [v2.30.0] — 2026-09-21

### Added

- **ads & partners: rich-text editor for announcements** — choosing **Text** or **HTML** in the ads manager now opens the **QuillJS** editor (headings, colours, lists, links, images, alignment) instead of a plain textarea; the preview and the public ad slot render the formatted result, and legacy plain-text ads keep working
- **accounts: profile pages are now different per area** — same route, three distinct experiences:
  - **Student**: points, enrolled courses with progress (continue button), certificates, cosmetics with equip/unequip, collections (certificates + badges), edit form
  - **Instructor**: teaching stats (courses, students, total earnings, average rating), **"Teaching"** list with the instructor's own courses (students/lessons/rating/status + manage), **recent enrollments** feed, collections, cosmetics, edit form
  - **Admin**: platform-at-a-glance stats (users, published courses, revenue, open tickets) on top of personal points, a **9-shortcut administration grid** (users, courses, payments, coupons, notifications, chatbot, database, logs, settings), a **security card** pointing to MFA, plus cosmetics and edit form
  - shared building blocks live in `src/components/lms/profile-shared.tsx` (identity card with equipped frame/tag/VIP and rank, cosmetics section, collections, edit card, `useProfileCore()` data hook)

### Fixed

- **courses: tables render as proper tables again** — a global `overflow-wrap: anywhere` on cells allowed table columns to shrink until text wrapped **every 1–2 letters** (vertical text in the Lessons/Students tables); cells now have a **minimum width** (5.5rem, 7.5rem for the first column), break only words longer than the column, and wide tables scroll horizontally inside their card; **clear borders** on every cell (rows *and* columns) for a proper grid look
- **accounts: "Limpar conversas" / "Limpar registos" no longer fail with `DELETE requires a WHERE clause`** — the clear action always sends a WHERE filter now (zero-UUID exclusion when no date is chosen); affects chatbot conversations and activity logs
- **quizzes: AI question generation says "no provider configured" even with a provider set** — root cause: the shared AI chain used `gpt-4o-mini` as default model for **every** provider, but that model does not exist on **Groq or OpenRouter**, so the request failed silently with HTTP 404 and the app reported "no provider"; each provider now has its **own default model** (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) applied to the chat, the quiz generator, the chatbot test and content generation; missing-key/missing-URL cases are detected up front and the error now **states the real reason** (e.g. `groq: HTTP 401 — invalid API key`) in the quiz generator; the panel API key is also tried against Z.ai's public API as a last step
- **android: tabs no longer break the page on mobile** — tab strips now **wrap into rows** (a few per line) instead of growing past the screen edge
- **badges: missing translations for dynamic keys** — `nf.type.shop` (and `referral`, `gamification`) showed the raw key in notification badges; `ads.kind_html`/`ads.kind_js` showed raw keys in the ads list; all now translated in 8 languages + coloured badges for shop/gamification/referral types

### Quality

- **courses:** new i18n keys ×8 languages — `pf.adminStats/adminTools/teaching/recentEnroll/security/mfaHint/avgRating`, `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` — **0 missing**; dynamic-key audit added (all `t(\`…${…}\`)` expansions verified against the dictionaries)
- **android:** bump 2.30.0 (`android-versionCode` 23000)

## [v2.29.0] — 2026-09-21

### Added

- **courses: native Jitsi embed for live classes** — every live lesson gets its own Jitsi room embedded in the platform (`src/components/lms/jitsi.tsx`): the instructor's "Live" page gains an **"Open room"** button, students join from the **"Ao vivo"** page and from the lesson room with **"Join (embedded)"**; `meet.jit.si` links are embedded too, Meet/Zoom/Teams keep opening externally; localised UI, no watermark, external-window fallback when the script can't load. With **no external link set**, an automatic private room (`CarsaiAcademy-<lessonId>`) is created for the lesson
- **badges: notification details modal** — clicking a notification now opens a modal with the type badge, title, full message and received date instead of navigating instantly; a dedicated **"Open attached link"** button opens external links in a new window and navigates internally for platform links; unread notifications are marked as read when opened
- **gamification: shop tabs with unique cosmetics + filters** — the catalogue is now split into **Tags / Frames / VIP tabs** (each showing only its own items, counts in the tab labels) with a filter bar per tab: **search**, **category**, **rarity**, **sort** (price ↑/↓, rarity) and toggles for **animated only**, **owned only** and **affordable with current points**
- **badges: rich profile page** — the profile now shows identity with equipped frame/tag/VIP + ranking position, stat cards (points, enrolled, completed, certificates, cosmetics), a **"My cosmetics"** section with purchased items and equip/unequip buttons, the **enrolled courses list** with progress bars and in-progress/completed states, and a **"Collections"** section (certificates with serial + verify link, earned badges); editing form moved to an "Edit profile" card
- **admin: cosmetic categories** — new `category` field on shop items (admin-editable, e.g. "Neon", "Luxury", "Seasons") that powers the shop category filter; seeded cosmetics got matching categories via idempotent schema updates

### Fixed

- **courses: course thumbnails are no longer cropped** — cards use a taller 16:10 cover and render the **full image** (`object-contain`) over a blurred backdrop of the same image; the course-detail hero uses the same treatment

### Quality

- **courses:** `CourseThumb` shared component (blurred backdrop + contained image); used by the course card and the detail hero
- **api/backend:** schema v2.29 — `shop_items.category` column + category seeding (idempotent); `/api/data` ALLOWED list updated
- **i18n:** bump 2.29.0; i18n: 37 new keys × 8 languages (`live.embed*` ×9, `nf.*` ×3, `shop.*` ×14, `pf.*` ×11) — **0 missing**; schema-repair strings updated to v2.29

## [v2.28.0] — 2026-09-21

### Added

- **quizzes: instructor "Lessons" page** — new nav entry (`instructor/lessons`) with a course picker and full lesson management (add, edit, reorder, delete) of **all types** (video, text, PDF, quiz, assignment, **live**) without going through the course editor; VTT subtitles and assignment syncing included
- **quizzes: instructor "Assessments" page** — new nav entry (`instructor/assessments`) with two tabs: **Quizzes** (create, edit, delete with the full builder — previously only inside the course editor or the admin area) and **Assignments** (all assignments of your own courses with due dates and pending submission counts, one-click grading)
- **courses: instructor "Live" page** — new nav entry (`instructor/live`) with every live lesson of your own courses split into **upcoming** and **finished**; quick scheduling (course + title + date/time + Meet/Zoom/Teams/Jitsi link), copy link, edit, delete and a **"Notify students"** button that sends an in-app notification to every enrolled student
- **courses: student "Live" page** — new entry in the student nav (`student/live`) with the live lessons of enrolled courses: **happening now** (red highlight + direct join button), **upcoming** (countdown + "Add to Google Calendar" + shortcut to the lesson room); state refreshes every 30 s
- **live:** live-class notifications now point to the new student page (`link: student/live`)

### Fixed

- **quizzes: `/api/data`** — the `lessons/quizzes/quiz_questions/assignments` policy now resolves the course through **`quiz_id`, `lesson_id` or the row's `id`** when there is no `course_id` in the filters; instructors used to be blocked ("Sem permissão sobre este curso") when editing existing quiz questions
- **courses:** re-saving a **live** or **assignment** lesson without touching the date field **no longer wipes** the scheduled date (the stored value is kept)

### Quality

- **courses:** 3 new views in `/api/views` — `instructor_live` (instructor live lessons + enrolled count), `instructor_assignments` (assignments with submission counts) and `student_live` (live lessons of enrolled courses, upcoming + happening)
- **courses:** lesson and grading dialogs extracted into shared components (`LessonDialogShared`, `GradingDialogShared`, `persistLesson`) — the course editor, the Lessons page and the Live page share the same logic
- **courses:** navigation — "Lessons", "Assessments" and "Live" in the instructor nav; "Live" in the student nav; routes registered in the router
- **i18n:** bump 2.28.0; i18n: 25 new keys × 8 languages (`n.*` ×2, `ls.*` ×5, `av.*` ×3, `live.*` ×15) — **0 missing**; usage audit clean

## [v2.27.0] — 2026-09-21

### Added

- **android: complete native app (Android & Windows)** — the app is no longer a light shell that loads the site URL. It now **bundles the whole platform UI** (static export of the same React app: every page, screen and asset) and talks to the production API over HTTPS. Instant start, local navigation (`#/route`), Android back button handled natively, splash auto-hide, session refresh on resume; the Windows app loads the same bundled UI. OAuth (Google/GitHub) works inside the app through an InAppBrowser bridge
- **gamification: 16 new cosmetics** — second wave of shop items with generated GIFs (Matrix rain, aurora, lightning, galaxy, diamond sparkle, sunset, toxic pulse, phoenix flames) plus pastel/retro CSS pieces; new shapes (rounded tags, hexagon frames) and text colours — 8 tags + 8 frames, prices 300-700 points
- **android:** `app:export` script + `npm run cordova:build`/`cordova:release` now build the full UI bundle before packaging the APK

### Fixed

- **accounts: Vercel deploy fixed** — removed the unused `next-auth` dependency whose optional peer (`nodemailer@^7`) conflicted with `nodemailer@10` and broke `npm install` (ERESOLVE)

### Quality

- **security:** app-bundle architecture — `NEXT_PUBLIC_APP_BUNDLE=1` switches `next.config.ts` to `output: export`; server-only code (`/api`, SSR pages `/b` `/c` `/t`, sitemap/robots, CORS proxy) is excluded from the bundle at build time by `scripts/build-app-export.mjs`; the catch-all route prerenders only `/` (hash navigation)
- **accounts:** Bearer session for the app — all API routes accept `Authorization: Bearer <signed session>` (via `sessionFromRequest()`) in addition to the httpOnly cookie; login/register/OAuth/MFA responses return the signed session string only to app requests (`X-Carsai-App: 1`), including the MFA pre-session token for the second step
- **android:** CORS — new `src/proxy.ts` (Next 16 proxy) answers preflights and allows the app origins (`https://localhost`, `capacitor://localhost`, …) on `/api/*`
- **accounts:** global fetch interceptor (`src/lib/app-fetch.ts`) rewrites relative `/api/*` calls to the production API and injects the auth headers — covers `api.*` and direct fetches alike; router runs in hash mode inside the bundle (`src/store/app.ts`)
- **android:** Electron `main.js` loads the bundled `app/index.html` (fallback: remote mode); `windows-build.yml` builds the bundle before packaging; `android-build.yml` builds the export before `cordova prepare`; config.xml gains splash/media preferences
- **badges:** schema v2.27 — 16 cosmetic seeds (idempotent, `where not exists` by name); version 2.27.0 (package.json, config.xml `22700`, desktop, footer, wizard badge)

## [v2.26.0] — 2026-09-21

### Added

- **badges: Premium rework — benefits instead of full access** — a premium subscription no longer unlocks every paid course. Each approved subscription now creates a grant (`prem_grants`) with a **course quota (default 4, configurable 3-5 in Settings → Payments)**, an **automatically generated coupon** (`PREM-XXXX-XXXX`, 100% off, N uses — default 4) valid for the subscription period, plus the **VIP status** (cosmetics/badge). Shop-bought VIP keeps full access (`profiles.vip_source` = `shop` vs `premium`); legacy VIP (no source) is treated as shop
- **admin: clear logs** — admin can now wipe the activity log (Admin → Logs, with an optional "before date" filter) and the chatbot conversations (Admin → CarsaiBot), via a dedicated server action that does **not** depend on the `exec_sql` RPC
- **api/backend: schema repair without SQL Editor** — the Database manager gains a "Repair schema" card that re-applies `supabase/schema.sql` server-side (`SUPABASE_DB_URL` env, or a pasted connection string, or the Management API), fixing the *"A função exec_sql ainda não existe"* error with one click; the SQL editor also gained a **direct PostgreSQL fallback** when the RPC is missing
- **admin: advanced cosmetics** — tags and avatar frames now support **shapes** (pill/rounded/square/hexagon/shield/ring), **CSS animations** (shine, pulse, rainbow, bounce, float, glow — respecting `prefers-reduced-motion`) and **animated GIFs** (`media_url`, uploaded in the admin form or embedded as base64); 12 new cosmetics seeded with generated GIFs (rainbow, gold shimmer, neon pulse, fire, starry night, ocean waves)
- **gamification: public ranking page** — (`/ranking`) — top 50 students by points with podium, equipped tags/frames/GIFs, VIP crown and streak flames
- **certificates: certificate verification page** — (`/verify`) — public check by serial number; certificate QR codes now point to it
- **courses: favourites (wishlist)** — heart button on the course page and a "Favourites" section on the student dashboard

### Fixed

- **messaging:** SQL editor error message updated (v2.20 → v2.26) and now offers a direct link to the repair card

### Quality

- **courses:** schema v2.26 (idempotent) — `prem_grants`, `course_wishlist`, `profiles.vip_source`, `shop_items.shape/animation/media_url/text_color` + cosmetic seeds; 452 statements validated with pglast
- **admin:** `/api/admin-db` — new `clear_logs` and `apply_schema` actions (MFA-protected, activity-logged); `next.config.ts` ships `supabase/schema.sql` inside the serverless bundle (`outputFileTracingIncludes`)
- **payments:** `grantPremium` (server) creates quota + coupon + VIP with notification; enrollment guard consumes the quota server-side
- **desktop:** i18n — 62 new keys × 8 languages (1505 × 8, 0 missing); version 2.26.0 (package.json, config.xml, desktop, footer)
