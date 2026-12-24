# 🗺️ Carsai Academy — ROADMAP

🌐 English · [🇵🇹 Português (completo)](ROADMAP.pt.md)

> **This file is the living TODO of the project.** Whenever items are completed, new items are added.
> The Portuguese version keeps the **full per-version detail**; this English version summarises the history and keeps the open TODO fully translated.

- **Production:** https://carsailms.vercel.app
- **Repository:** https://github.com/carsaimz/carsailms (private)
- **Android package:** `com.carsaimz.lms`
- **Stack:** Next.js + React · Supabase · Firebase · Vercel · Capacitor (Android) · Electron (Windows) · CarsaiBot (AI)

> [!IMPORTANT]
> **Carsai Mozambique, Carsai Academy, CarsaiDev** are **not companies** — they are independent projects that are part of the main project **Carsai Mozambique** (also not a registered company).

---

## ✅ Completed

### v2.178.0 — 2026-12-08 (Lote EV — live classes finally work on every installation: on instances without SUPABASE_DB_URL/Management API credentials the courses.course_type column never existed and every course was saved as «standard» in silence — scheduling said «you have no live-type courses», the lesson dialog hid the live option; the auto-repair now creates the column via the universal exec_sql RPC path with the service key and runs proactively before the writes and reads that need it)
- [x] **EV — the repair gains the RPC path**: `exec_sql` (SECURITY DEFINER, granted to service_role, created by the wizard/SQL editor since v2.167) becomes the FIRST DDL path of the course-type auto-repair — it needs nothing but the service key every installation has; the 3 historic signatures are tried (query / sql / query+max_rows), pg and the Management API stay as fallbacks, the DDL is one DO block (plpgsql `execute` refuses multi-statement strings) and failures get a 60 s cooldown.
- [x] **EV — the heal runs proactively**: before any course insert/update carrying a format and on the reads that render it (staff course list, instructor «Ao vivo» page, public catalog) — memoised after success, so the first save after deploying lands the chosen format without a failed write and without manual SQL; the editor swap to «Ao vivo» (allowed with zero lessons) now sticks.
- [x] **EV — honest guidance**: the «no live courses» empty state now tells the user to open an existing course, pick the «Live» format and save (or create a new one) — all 8 languages.
### v2.177.0 — 2026-12-08 (Lote EU — the Android APK installs again on 32-bit phones: the real-terminal proot binaries now ship in BOTH ABIs (arm64-v8a + armeabi-v7a, straight from XCoder) and the Alpine rootfs follows the device's CPU — since v2.174 the APK carried arm64-only libs and Android rejected it on armeabi-v7a devices with INSTALL_FAILED_NO_MATCHING_ABIS)
- [x] **EU — jniLibs in two ABIs**: XCoder's proven arm32 binaries (`libproot.so`, `libproot-xed.so`, `libtalloc.so`) join `jniLibs/armeabi-v7a/` beside the existing arm64-v8a set — the v2.174–v2.176 releases shipped `lib/arm64-v8a/` alone, so Android refused the whole APK on 32-bit phones («App not installed» even after uninstalling, exactly the owner's report about the last three versions); with both ABIs any Android phone (arm64 or armv7) matches the APK again. `libproot32.so` stays arm64-only by design (32-bit loader used by the 64-bit proot).
- [x] **EU — rootfs per CPU**: the plugin picks the rootfs asset by the device's primary ABI (`Build.SUPPORTED_ABIS[0]`) — `alpine.rootfs` (aarch64) on arm64, the newly bundled `alpine-arm32.rootfs` (armv7, same XCoder build) on 32-bit — because an aarch64 rootfs cannot run on an armv7 CPU; the install log records the chosen pair and arm64 devices behave exactly as before.
- [x] **EU — documentation**: the plugin README now documents the dual-ABI packaging (jniLibs per ABI, rootfs per arch, why `libproot32.so` is arm64-only) so no future terminal change silently drops an ABI again.
### v2.176.0 — 2026-12-07 (Lote ET — the Lab answers 5 product points: a leaner editor with one toolbar and a mobile tab switch, tools that mirror the /tools catalog with 8 new utilities (13 total), autocomplete + snippets + indent guides + colour chips from XCoder, and two new AREAS — PYTHON (real, in-app via apk) and DATABASE (miniSQL, 0 download))
- [x] **ET — the editor gets LEAN**: the two toolbars merge into ONE compact row (quick-insert + wrap + font size); on mobile the editor and its output/preview switch by TABS (SplitPanes) instead of stacking; heights 22–24 rem on mobile, 30 rem side-by-side on desktop — applies to Web, Programming, Python and Database benches
- [x] **ET — the tools mirror /tools**: a 13-card catalog (coloured icon, name, description) opening a centered detail view with the icon above the title and a back button; +8 tools — SHA hashes (WebCrypto), JWT decoder, URL encode/decode, HTML entities, line diff (LCS), CSV⇄JSON, timestamp converter, text-case converter
- [x] **ET — the editor borrows MORE from XCoder**: explicit autocompletion, per-language snippets (html/css/js/python/sql), local word completions from the document, indent guides and CSS colour chips — native language completions keep working; basicSetup autocompletion off to avoid duplicates
- [x] **ET — the PYTHON area**: CodeMirror python lang + autocomplete + 3 examples (functions & lists, FizzBuzz, classes); web = honest gate («real Python downloads inside the app and stays on the device»); in-app = one tap «apk add python3» + «Run script» piping the editor's code via a quoted heredoc, output streamed live
- [x] **ET — the DATABASE area**: miniSQL (src/lib/mini-sql.ts) — light engine, 0 download: CREATE/INSERT (multi-row, column list)/SELECT (WHERE with AND/OR/NOT, LIKE, IS [NOT] NULL/ORDER BY/LIMIT)/UPDATE/DELETE/DROP [IF EXISTS] over demo tables (estudantes, cursos) + 3 guided examples; tables/messages/errors rendered; own test suite (scripts/test-mini-sql.mjs); in-app note: real SQLite via «apk add sqlite»
- [x] **ET — i18n**: 51 new keys × 8 languages (0 missing)
- [x] **Quality** — tsc 0; eslint clean; mail 1289/1289; deep-links 23/23; PDF suites OK; miniSQL suite green; build OK (Lab in its own lazy chunk); headless smoke test passed with no console errors

### v2.175.0 — 2026-12-07 (Lote ES — the Lab organized by AREAS with a back-to-areas grid, a new Programming area with console output, Web +2 examples, tools grouped by theme, the editor borrows features from XCoder, the Lab lives inside the student AND instructor areas, automatic announcements retire in favour of hand-written blog posts)
- [x] **ES — the Lab opens on an AREA GRID**: Desenvolvimento Web / Programação / Terminal & Linux / Ferramentas with a drill-in + back button; the new Programming area runs pure JavaScript with the console captured into a dark output pane (recursion, arrays, classes); Web examples 3→5 (responsive flexbox gallery, form with validation); the tools bench groups Dados / Texto e busca / Design; `lab.areas.*` + `lab.area.*` + `lab.prog.*` + `ex.*` + `lab.tools.g.*` ×27 ×8 languages
- [x] **ES — XCoder-inspired editor features**: mobile quick-insert bar with paired-cursor placement (Tab, {}, (), [], <>, </>, quotes, ;, :, =, =>), Ctrl+Enter runs, Ctrl+S downloads, search panel (Ctrl+F), line-wrap toggle, font size A−/A+ (11–18 px), scroll-past-end
- [x] **ES — the Lab inside BOTH areas**: new `student/lab` + `instructor/lab` routes inside each AreaShell (RoleGuard per role, admin passes everywhere); `/lab` stays public and deep-linkable; the instructor sidebar gains its own «Laboratório» entry
- [x] **ES — announcements become manual**: the daily `announce.yml` workflow and the vercel.json `product-announce` cron entry are removed; the route stays as a manual tool; a ready-to-paste blog snippet ships with the release
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; mail 1289/1289; deep-links 23/23; PDF suites OK; build OK (Lab in its own 240 KB lazy chunk)

### v2.174.0 — 2026-12-07 (Lote ER — the Lab gains a REAL Alpine Linux terminal inside the Android app: XCoder's proot architecture with the binaries in the nativeLibraryDir and the rootfs in private storage, optional one-tap install; the simulated mode stays for everyone; the Lab announcement refreshes blog + in-app + email; compliance copy fixes)
- [x] **ER — the REAL Alpine terminal ships as a local Capacitor plugin** (`native/capacitor-alpine-terminal`): proot binaries as jniLibs → nativeLibraryDir (the only executable location at targetSdk 29+), Alpine arm64 rootfs (~4 MB asset) extracted to the app's private storage by a dependency-free Java tar extractor (ustar + GNU long names + symlinks + anti-traversal), proot with the essential binds and `libtalloc.so.2` via symlink into the lib dir; actions status/install/uninstall/start/write/stop, events progress/output/exit; DNS + MOTD + welcome written at install; boot script adapted from XCoder
- [x] **ER — the Lab terminal gains a Simulado ⇄ Real switch**: web shows an invitation card (→ /download-app); in-app shows a one-tap install card with progress and then the REAL session (streamed output, line input with local echo, stop/clear/exit, session reconnection); `lab.rt.*` ×17 ×8 languages
- [x] **ER — useLegacyPackaging patch** so the jniLibs land in the nativeLibraryDir (without it the .so stays inside the APK and proot cannot run)
- [x] **ER — the announcement refreshes**: `product-announce` updates the existing post (stable slug) and re-fires in-app + email with the real-terminal content (`lb_li4` ×8)
- [x] **ER — compliance copy**: «certificado verificável» replaces «certificado reconhecido» in the home «Why» cards (×8) and the «milhares de estudantes» CTA promise becomes «join the students already learning here» (×8)
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; mail 1289/1289; deep-links 23/23; PDF suites OK; build OK

### v2.173.0 — 2026-12-07 (Lote EQ — the secret themes are gone, the platform wears the new «Carsai Academy» institutional design, the landing becomes an institutional page, and the PRACTICE LAB ships: CodeMirror editor + simulated Alpine terminal + tools, announced on blog, in-app and email)
- [x] **EQ — seasonal themes removed**: the engine (`seasonal.ts`), the overlay (snowfall, snow ground, frost vignette, snow frames, Ramadan/Eid decorations), the admin toggle, the `seasonal_themes` setting and the three i18n keys per language leave the codebase — one consistent identity the whole year
- [x] **EQ — «Carsai Academy» design layer**: light = academic paper, dark = technological ink, radius 0.75 rem; new CSS-only utilities (`.carsai-display` serif headings, `.carsai-eyebrow`, `.carsai-rule`, `.carsai-panel` with gradient hairline, `.carsai-panel-ink`, `.carsai-blueprint` grid, `.carsai-halo`, `.carsai-stat-num`, `.carsai-chip`, `.carsai-navlink`); buttons/cards/badges/inputs refined (rounded-lg + semibold + layered primary shadow, rounded-2xl cards, pill badges); header gains the brand hairline
- [x] **EQ — institutional landing**: blueprint grid + halo in the hero, institutional kicker, fluid `clamp` headline, academic stats band (hairline dividers, serif tabular numerals), kicker+rule section headers, numbered «Why» panels, ink CTA panel with blueprint; fluid section paddings and phone-tuned gaps
- [x] **EQ — the PRACTICE LAB (`/lab`)**: CodeMirror 6 editor (own lazy chunk, ~0 cost to the main bundle) with live sandboxed preview, auto-run, 3 examples and .html export; simulated Alpine Linux terminal with an in-memory FS and ~30 commands (incl. apk and neofetch); tools bench (JSON, regex, Base64, colours, UUID); entries in the header «Mais» menu, public sidebar, student sidebar and a banner on the tools page
- [x] **EQ — product-news pipeline**: `POST /api/cron/product-announce` (idempotent per version) publishes the blog post, sends the in-app notice and fans out emails per user language (`preferences.email_off` respected, resumable 250-email batches); new `announce.yml` workflow drives it with the CRON_SECRET from Vercel envs; new 8-language mail template
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing (n.lab + lab.* ×34 + h.eyebrow ×8 languages); deep-links 23/23; mail 1289/1289; PDF suites OK; build OK with CodeMirror verified in its own chunk

### v2.172.0 — 2026-12-06 (Lote EP — real themed frames: complete snow rings around every card and button, chunky snow caps with icicles, whole landing sections framed; the lone corner snowflake is gone)
- [x] **EP — cards in full snow frames**: a 6 px snow ring around the whole card (CSS mask «content-box xor», follows any border-radius) with frost grain and a white→icy-blue gradient, plus a chunky snow cap on the top edge with a wavy outlined silhouette and five icicles of different lengths hanging inside; the lone corner snowflake and the thin cap are gone; pure CSS/SVG shared via CSS variables, `overflow-hidden` cards keep ring + icicles
- [x] **EP — buttons framed in miniature**: a 3 px frost ring (rounded-md and rounded-full alike) + a tiny snow cap with three short icicles on every button, ghost included
- [x] **EP — sections framed**: the three full-width home bands (stats, «Why», sponsors) wear the wide snow shelf with icicles; the app-download box and the orange CTA box get the full frame (7 px ring + cap; icicles hang from the ceiling inside the clipped CTA); dedicated `.carsai-frost` / `.carsai-snow-top` classes keep the decoration scoped
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; deep-links 23/23; mail 1289/1289; build OK; frames verified in an isolated preview (light + dark, all button variants, band, boxes, overflow-hidden)

### v2.171.0 — 2026-12-04 (Lote EO — winter settles in: snowfall up to ~54 flakes with responsive density, ACCUMULATED SNOW GROUND on the bottom of the screen, frost vignette on the edges, finer wavier card snow cap)
- [x] **EO — denser snow + ground + frost**: the three depth layers go from 34 to 54 particles on desktop (24 far / 18 mid / 12 near), each layer in its own div so CSS cuts density on mobile (≤640 px) without JavaScript; the bottom of the screen gains accumulated snow (two rows of drifts over a continuous base with a light-blue halo) and the window edges a subtle frost vignette (center untouched) — all pointer-events-none, 100% CSS, `prefers-reduced-motion` respected
- [x] **EO — card snow cap refined**: from one compact row to two rows of drifts with visible gaps (7/4.5 px bumps over a 5 px base) — a settled-snow silhouette, not a white bar
- [x] **Quality** — tsc 0; eslint clean; i18n 0 missing; deep-links 23/23; production build OK; isolated browser preview (light + dark) and re-verification on the production site

### v2.170.0 — 2026-12-04 (Lote EN — the Christmas theme finally looks like snow: real dendrite crystals in three depth layers, snow-capped cards with frosty frames, frost-sheen buttons; the Santa hat leaves the logo)
- [x] **EN — the snowfall becomes snow**: three depth layers — far (small, slow, blurred), mid (soft flakes + first small crystals), near (big six-arm dendrite crystals rotating as they fall + crisp fast flakes); per-flake sway and icy halos visible on light AND dark backgrounds; 34 particles, still 100% CSS/SVG, still `prefers-reduced-motion`-safe
- [x] **EN — snow-framed UI**: while Christmas is active a body class turns on the frost layer — cards get an ice-blue border, inner frost glow, a lumpy SNOW CAP resting on the top edge and a corner snowflake; buttons get a white top reflection + frosty halo; `overflow-hidden` cards keep the frost; selectors target the shadcn `data-slot` primitives (no component class touched)
- [x] **EN — the hat leaves the logo**: nothing is drawn over the logotype anymore (the product will get its own themed logo); the admin Settings description no longer promises the hat (reworded ×8)
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (1 key reworded ×8); deep-links 23/23; production build OK; frames verified in an isolated browser preview

### v2.169.0 — 2026-12-04 (Lote EM — courses split into two clear types: standard (fixed lessons, no live) and live (scheduled sessions only) with a recurring agenda generator; secret seasonal themes dress the site up on global dates — Christmas Dec 1–31 with snow and a Santa hat on the logo, New Year, Ramadan and the two Eids; server-enforced separation, the type explained everywhere, and a self-healing column)
- [x] **EM — two course TYPES**: `courses.course_type` — **standard** (default/legacy) = fixed lessons (video/text/pdf/quiz/assignment), own pace, live lessons REFUSED; **live** = only scheduled live lessons, the curriculum IS the agenda (by date), progress counts sessions attended (no sequential locks, no drip); the choice locks once lessons exist and the editor shows both options with explanations
- [x] **EM — recurring agenda generator**: weekdays + time + duration + count → «Session N» lessons with the right dates (≤60) in one click; the Ao vivo page and the lessons page create sessions natively, the course picker only offers live courses for NEW sessions (legacy live lessons stay editable)
- [x] **EM — the type explained EVERYWHERE**: violet «Live» badge on course cards (catalog/home/my courses/instructor/admin), live banner on the detail with the NEXT SESSION date, curriculum rows show each session's date/time, classroom header explains the format, catalog Format filter (all/standard/live, persisted), instructor course list + lessons picker mark live courses, admin edit dialog type selector
- [x] **EM — secret seasonal themes**: Christmas Dec 1–31 (snow + Santa hat on the logo), New Year Jan 1 (confetti), Ramadan (stars, crescent, lanterns), Eid al-Fitr + Eid al-Adha (sparkles + crescent) — 100% CSS/SVG, pointer-events-none, `prefers-reduced-motion` respected, re-checked every 30 min, Umm al-Qura via Intl with a 2026–2030 fallback (±1 day); admin switch in Settings (default ON)
- [x] **EM — server enforcement + self-healing column**: /api/data refuses live lessons in standard courses, non-scheduled lessons in live courses, type switches with incompatible lessons, and live courses are exempt from the sequential-completion and drip gates (sessions gate by their own date/time; the progress recalc counts ALL their lessons); the first `course_type` write creates the column via pg/Management API, `supabase/schema.sql` ships it idempotently
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (42 new keys ×8, `cty.*` + `set.seasonal*`); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf green; production build OK

### v2.168.0 — 2026-11-29 (Lote EL — the public numbers tell the truth: homepage stats share the About page's real database counts via public_stats, «certificado verificável» replaces «certificado reconhecido» per the Terms, the «thousands of students» claims leave the copy, the mangled video-preview regexes restored)
- [x] **EL — homepage stats = the About page's stats**: courses / students / certificates issued read the same `public_stats` view the Sobre page and /status use — the 4th card printed a fixed «100%» (now the real total: today 1); the instructors card counts DISTINCT names over the FULL published list, which required lifting the 6-course cap (`slice(0, 6)`) the homepage fetched to derive its numbers — the featured section now chooses over ALL published courses
- [x] **EL — product-text corrections layer**: new `src/lib/i18n/text-fixes.ts` applies the platform's copy rules to all 8 languages at the three read paths (eager PT + its fallback, every lazy chunk on entry, the server aggregator feeding SSR pages, /status, error/not-found and the chatbot); the 8 dicts stay intact so the corrections survive dictionary regeneration — empty `TEXT_FIXES` once the pipeline bakes the texts in
- [x] **EL — «certificado verificável», not «reconhecido»**: the homepage why-card aligns with the Terms (unique public verification code at `/verify/<serial>`; not an academic degree nor a regulated professional credential) and with the wording already used on the About page, press kit, docs and welcome e-mail — reworded ×8 via the layer
- [x] **EL — no unverifiable promises**: «join thousands of Mozambican students» (homepage CTA) and «reach thousands of students» (become an instructor) reworded to speak of the community without inventing scale ×8; the demo-data welcome post lost its «capacitar milhares de moçambicanos»
- [x] **EL — the mangled regexes restored**: the previous push had lost the escapes in the video-preview detection and the post-content splitter (`https?:\\/\\/`, `youtube\\.com`, `split(/<\\/p>/i)` — build SyntaxError); the correct regexes are back, mp4/data-URL previews render as `<video>` again
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (3 rewritten keys ×8 via the layer, no new keys); deep-links 23/23; production build OK

### v2.167.0 — 2026-11-17 (Lote EK — complete DATA toolbox: truncate tables + delete by selection; SELF-HEALING SQL editor; FIXED collapsible sidebar; APP suggestion on the site; every-7-days inactivity emails; donations convert to MZN; player resumes the lesson)
- [x] **EK — truncate tables**: new «Truncate table» button in the database tool (non-readonly) deletes ALL rows with a real count (e.g. notifications), own confirmation with stacked buttons; `site_settings` blocked for safety; everything lands in the activity logs
- [x] **EK — delete by SELECTION**: selection column in the row browser (checkbox per row + select page + live counter + highlighted rows), «Delete selected (N)» button removes in bulk (≤300 at a time) via the new `delete_many` action with stacked confirmation
- [x] **EK — the SQL editor fixes ITSELF**: when the `exec_sql` RPC is missing, the 1st query CREATES it automatically (direct pg → Management API) and carries on; alternate signatures (`query+max_rows` / `query` / `sql`) tried and the good one remembered; without a service key the editor no longer blocks — runs over pg or Management API; new `sql_status` action feeds a diagnostics strip (exec_sql / service key / pg / Management API) and each execution response names the path used (`rpc`/`pg`/`mgmt`) — the end of blind «SQL_MISSING_FN»
- [x] **EK — area sidebar FIXED + icons-only**: on desktop the whole page no longer scrolls — header fixed on top, sidebar with its OWN scroll and only the main content scrolls; a button on the bar collapses to ICONS-ONLY mode (68 px, centred icons with tooltips, separators instead of group headers), choice persisted in localStorage; mobile keeps the offcanvas
- [x] **EK — the site suggests the APP (on some visits)**: dialog ~4 s after opening, ~50% of eligible visits, max 1× per 72 h, never inside the app nor on the download page; advantages on sight (offline, push, faster, free) and STACKED buttons open (deep link `carsailms://open` + download hint) / download / continue in the browser (silences 7 days)
- [x] **EK — inactivity emails «every 7 days»**: the daily cron switched from once-per-threshold notices (7/14/30/60/90) to a FIXED cadence every 7 days of inactivity (up to 90), in each user's language; returning resets the count (heartbeat clears the new `inactivity_last_email` marker and migrates legacy stamps); the thresholds field left Settings and the text explains the cadence
- [x] **EK — donations in ANY currency converted to MZN**: currency selector on the form (MZN/USD/EUR/ZAR/GBP/BRL, amount stored in the chosen currency + live «≈ MZN»); new `/api/fx` route (open.er-api.com, 12 h cache, embedded fallback table); the public raised total and the admin confirmed total sum every donation CONVERTED to MZN (≈) — foreign currencies used to be summed as if they were MZN
- [x] **EK — player resumes the lesson**: video position stored per lesson (~5 s throttle), automatic resume on reopen (≥15 s), quiet «Resumed from 12:34» note, cleanup at 95% completion
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (41 new keys ×8, `set.inactTh`/`set.inactHint` retired ×8); deep-links 23/23; mail-basic 1289/1289; cert-pdf + idcard-pdf (112/112) + invoice-pdf green; production build OK

### v2.166.0 — 2026-11-14 (Lote EJ — the chatbot becomes MULTI-PROVIDER: provider list in the DB with priority + fallback and per-provider tests, z.ai as a plain DB provider, the server GGUF brain retires)
- [x] **EJ — MULTI-PROVIDER structure**: the provider config is now a LIST in the database (`site_settings.chatbot_providers`): entries of Z.ai, OpenAI, Groq, OpenRouter, Google Gemini or any OpenAI-compatible custom endpoint, each with name, endpoint, API key, model and active toggle; every kind brings its DEFAULT endpoint and model (editable); ONE provider is the PRIORITY (`chatbot_active_provider`) — the chat answers through it first and, when it fails, the other ACTIVE providers with a key filled in answer in list order (fallback); per-provider timeout (45 s) + global time budget keep the chat responsive; the provider that answered names the widget footer, the chat logs and the Discord bot (same chain); the admin editor stacks all actions vertically (test / priority / up / down / remove) with an add-provider picker
- [x] **EJ — a test for EVERY provider**: per-card test button with real latency and the real error (missing key, HTTP status, empty answer); the diagnostic box tests all configured providers in batch (priority first) and only says «working» after a real answer; the chat-test endpoint accepts a provider id for isolated tests
- [x] **EJ — z.ai becomes a normal provider**: base URL (`https://api.z.ai/api/paas/v4`) + key in the DATABASE like the others (default model `glm-4.5-flash`); the environment-variable chain (`ZAI_*`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`) left the chat, the AI routes, the moderation and the embeddings; the key-less built-in SDK stays only as the zero-config fallback for z.ai
- [x] **EJ — the server GGUF brain retires**: the «local» provider (LFM2.5-230M via node-llama-cpp) left the platform after being unreliable in production — long delays or no answer; the dependency, its serverless tracing config, the chatbot UI fields, the diagnostic attempts and the widget engine label are gone
- [x] **EJ — settings privacy**: the API keys travel INSIDE the provider-list JSON — the settings GET strips them for non-admin clients (`has_key` flag only); automatic migration seeds the new list from the legacy single provider+key on first read (the «local» provider is not migrated)
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (13 new `ad.prov*` keys + 4 rewritten + `ad.local*` retired ×8); deep-links 23/23; mail-basic 1289/1289; production build OK

### v2.165.0 — 2026-11-14 (Lote EI — the server brain actually LOADS: the missing tracing file fixed, CPU-only binaries, honest errors when the configured provider fails)
- [x] **EI — the local GGUF loads in the serverless runtime (the ENOENT fix)**: the production probe showed `Failed to load external module node-llama-cpp… ENOENT …/llama/binariesGithubRelease.json` — the package's dist reads that JSON at TOP-LEVEL on import and the file was not in the serverless tracing (only `dist/**` and the CPU binary travelled), so EVERY import died: the chat fell into «No AI provider is configured» even with the model configured, and the connection test only showed the real failure on the deep attempt. The file now travels with all six routes that can reach the local provider (`chat`, `chat-test`, `qa-suggest`, `quiz-gen`, `syllabus-import`, `discord/interactions`) via a shared trace list — verified in the built `.nft.json` (JSON + `llama-addon.node` + the `.so` set present, ≈41 MB per function)
- [x] **EI — CPU-only on the server**: `getLlama({ gpu: false, build: 'never' })` — skips the CUDA/Vulkan probe entirely (no GPU in the serverless) and refuses to compile llama.cpp inside the lambda (impossible) — a missing prebuilt binary now yields a clear error instead of a doomed build attempt
- [x] **EI — honest error when the configured provider fails**: the chat stream carries the REAL failure reason (`no_provider:<reason>`) and the widget shows it translated in all 8 languages (new key `cb.providerFail`) instead of the misleading «No AI provider is configured» — the admin sees the actual cause (e.g. the ENOENT) directly in the chat
- [x] **EI — the connection test only reports success after a REAL generation**: the status probe no longer counts as «working» while the model is merely idle — the panel's «working via» now reflects an actual answer from the model
- [x] **Quality** — tsc 0; eslint clean on touched files; i18n audit 0 missing (1 new key ×8); deep-links 23/23; mail-basic 1289/1289; the `node-llama-cpp` import verified against the real package; build OK with the six-route tracing confirmed in the `.nft.json` files

### v2.164.0 — 2026-11-14 (Lote EG–EH — the bot's brain moves to the SERVER: LFM2.5-230M runs in the backend with no external AI API and no user downloads; the legal structure completes with DMCA + Cookie Policy)
- [x] **EG — the chatbot's brain runs on the SERVER**: a new «local» provider — llama.cpp native (`node-llama-cpp` 3.22.3) executes the GGUF (LFM2.5-230M Heretic, Q4_K_M, ≈146 MB) inside the backend; NO external AI API and NOTHING for the user to download; the admin sets the model source in Settings → Chatbot (empty = the official LFM2.5-230M Heretic Q4_K_M, or any HuggingFace «repo:quant» / direct https .gguf URL); the model downloads ONCE to the server tmp cache (skips when the file already matches the remote size), stays while the instance is warm; generation is guarded by construction — one answer at a time per instance (internal queue), max_tokens 240, temperature 0.1 + top_k 50 (Liquid AI's recommendation), 4k context, 50 s generation timeout; streaming reaches the widget through the same SSE path, the footer names the engine («IA local · servidor»), and the same brain serves the Discord bot and the AI-assisted generation routes (quiz-gen, qa-suggest, syllabus-import) when the provider is local; the chatbot diagnostic gained two local attempts (model status with progress + a real minimal generation that warms the instance); binaries travel as the CPU linux-x64 build ONLY (CUDA/Vulkan/ARM stay out of the serverless bundles, ≈40 MB per affected function); AI moderation on `/api/data` deliberately skips the local provider
- [x] **EG — the on-device mode is retired**: the v2.163 wllama path left completely — the Cpu toggle, the download progress and the no-provider local offer are gone from the widget; `@wllama/wllama`, `src/lib/local-ai.ts` and `/api/chat-context` are deleted; the widget talks to `/api/chat` only
- [x] **EH — DMCA page (`/dmca`)**: 8 sections following the General-Legal template structure — copyright commitment, designated agent (contact e-mail + support ticket), elements of a valid notice (work identification, exact URL, contact details, good-faith statement, perjury-accurate statement, signature), post-notice handling (removal/disabling + notification to the content owner + repeat-infringer record), counter-notice (elements + restoration in 10-14 business days unless court action), repeat infringers (account termination), 512(f) false-notice liability, contact; admin-overridable via `site_settings.dmca_content`, in 8 languages
- [x] **EH — Cookie Policy page (`/cookies`)**: 6 sections — what cookies are (incl. localStorage), essential vs preference categories, third-party services (Google Fonts, Firebase, payment processors, temporary Google translation), advertising/tracking honesty (no own tracking cookies), browser control, changes and contact; admin-overridable via `site_settings.cookies_content`, in 8 languages
- [x] **EH — the legal pages are everywhere they belong**: footer links (stacked list), sitemap entries, and the CarsaiBot now reads them — questions about copyright/DMCA or cookies map to the new pages and the bot answers from them under the clickable-link rules
- [x] **Quality** — tsc 0; eslint clean on touched files (1 pre-existing warning); i18n audit 0 missing (3 admin strings + 32 legal strings ×8; 6 `cb.local*` strings retired ×8); chatbot-engine 38/38; the server brain verified END-TO-END on real CPU — the GGUF resolves/downloads via the HF «repo:quant» resolver (146 MB), mounts in ~1 s with a 4k context, a grounded multilingual prompt answers correctly at ≈50 chunks/s with the exact server parameters; production build OK with the llama tracing confined to the CPU linux-x64 binary

### v2.163.0 — 2026-11-14 (Lote EE–EF — the bot gains an on-device brain (LFM2.5-230M, zero server load) and the design goes premium: three.js out, fluid gradients in, decorative animations retired)
- [x] **EE — the CarsaiBot runs LFM2.5-230M ON THE DEVICE**: llama.cpp compiled to WebAssembly (`@wllama/wllama` 3.13.0) runs the GGUF (`mradermacher/LFM2.5-230M-heretic`, Q4_K_M, ≈146 MB, multilingual incl. pt/ar/zh) entirely in the browser/WebView — the server NEVER generates a token; the new `/api/chat-context` endpoint returns only the compact context (user data + RAG + institutional pages + tools + LINKS/handoff rules + the current page) sized to 4k; the model downloads once from the HuggingFace CDN and is cached by the browser (never in the repo — GitHub blocks >100 MB; never on the server); Liquid AI's own generation settings (temperature 0.1, top_k 50), `cache_prompt` between turns, streaming answers, abortable download; the Cpu button in the widget header toggles it, a no-cloud install gets an automatic offer with ONE stacked button and the pending question re-sends itself when the model is ready; the mode persists, the model unloads on close, escalation to humans (ED) works locally too; graceful messages for unsupported devices / failed starts (6 strings ×8)
- [x] **EF — premium fluid design, three.js retired**: the 3D hero swarm (three + @types/three + hero-scene.tsx) is deleted — the new pure-CSS `FluidBackdrop` (3 brand gradient blobs + film grain à la Linear/Vercel, ember + light tones) replaces it with ZERO JavaScript and no `filter:blur`; blobs drift only on ≥1024px, static on mobile/lite/reduced-motion; the parallax layer, floating icons, rising bubbles, spinning guilloché and pop-in stars left with the scene
- [x] **EF — «Remover animações desnecessárias (só deixar de carregamentos)»**: the scroll-reveal system (enter/exit on every page) is retired — content is simply there; the hero logo stops floating; `framer-motion` and `tailwindcss-animate` leave the dependencies; kept on purpose: typewriter caret, pop-in on tabs/bars, skeletons, spinners, hover/focus micro-feedback
- [x] **repo cleanup — the interrupted-session debris is gone**: the dead v2.13 rule engine (`carsai-brain.ts`), the unused transformers.js path (`on-device-ai.ts`), the stray Prisma schema + `db.ts` (importing a dependency that never existed, force-hidden from tsc until now), `test_brain.ts`, the broken `build-and-release.yml` (invalid YAML, duplicated Vercel/hub work), and — the real fix — `src/app/page.tsx` + `src/app/sitemap.ts`, accidentally committed route collisions that broke every local build with Next 16/Turbopack (v2.162 only shipped because they stayed untracked); local builds now need NO workarounds; the missing `local-ai.ts` module finally written; both lockfiles regenerated in sync
- [x] **Quality** — tsc 0; eslint clean on touched files (1 pre-existing warning); i18n audit 0 missing (6 keys ×8); deep-links 23/23; mail-basic 1,289; chatbot-engine 38; idcard 112/112; cert + invoice PDFs green; production build OK with no workarounds

### v2.162.0 — 2026-11-03 (Lote EA–ED — the CarsaiBot reads real pages, links click, escalation to humans)
- [x] **EA — the bot reads the REAL pages**: a question about the terms/privacy/about/become-instructor/support/apps is mapped to the institutional page and the EXACT text the page renders (the same `site_settings` source) enters the system prompt with orders to say WHERE to click and close with a `[Clique aqui](URL)` link; intent detection ×8 languages, accent-insensitive and false-positive safe («sobre o meu curso» no longer trips it), 10-minute cache, works even with the knowledge index never built
- [x] **EB — the knowledge-base file list finally lists the attached files**: the GET endpoint selected only `course_id, emb_model`, so the `source='file'`/`file_name` filter never matched and `files` always came back empty — the remove buttons existed since v2.18 with nothing to remove; the select now carries both fields (and `pages_chunks` counts correctly too)
- [x] **EC — clickable links, the Markdown standard**: a mandatory LINKS rule in the system prompt of BOTH channels (site widget + Discord) — every mention of a page/course/path/post/resource becomes a full `[Clique aqui](URL)` with the real domain, never a bare `/route`, never localhost, never invented URLs; the widget renders them as orange anchors opening in a new tab
- [x] **ED — escalation to admin/support**: BOTH were built — the question asking for a human (×8 languages, accents optional, frustration phrases included) or a reply that admits it can't help triggers (1) an in-app bell to every admin with the question + route linking to the tickets area and (2) the branded PT support email (who/where/when/what), while the bot answers with the empathetic handoff and the ticket steps; rate-limited 1 alert/30 min per user, dynamic import so it can never block or break the chat, runs on the widget and on Discord
- [x] **Quality** — new `test-chatbot-engine.mjs` with **38 checks** (escalation ×8 languages incl. accentless typing and the «falar com o suporte» article trap, false positives like «quero falar com o instrutor», handoff reply-scan, guidance strings, page reading with stubbed settings + cache + negative intents); tsc 0; eslint clean on touched files; i18n 0 missing (no new keys); mail-basic 1,289; deep-links 23/23; cert + invoice + idcard PDFs green; production build OK (the untracked legacy `src/app/page.tsx` + `src/app/sitemap.ts` must sit out during local builds with Next 16/Turbopack — restored after, Vercel never sees them)

### v2.161.0 — 2026-11-02 (Lote DV–DZ — live classes independent, push always on, important notifications, design pass)
- [x] **DV — live classes LEAVE the lessons list, accessed independently**: the classroom curriculum, the sequential progression, prev/next, drip scheduling, module progress and the quiz gates now count ONLY normal lessons — a scheduled live never blocks the 100% or the final test again; the live lesson still opens DIRECTLY when navigated from the Live page (the deep-link unlock no longer bounces it away), the sidebar gains an «Ao vivo» shortcut (stacked, with the number of scheduled lives) leading to the independent Live page (countdown + Google Calendar + Jitsi room), and the SERVER progress recalculation excludes live lessons from the total — without it 100% was unreachable for courses with lives
- [x] **DW — push notifications are ALWAYS ON**: the server fan-out (`sendPushAll`) no longer reads any preference — every registered device receives push (multichannel events, digests, reminders, admin send, release announcements); the Settings «Push» switch became a static «Always on» row (the email preference stays as it was); the profile PushCard auto-subscribes the device (no button, no «disable» — the browser's own one-time prompt is the OS, not the platform) and shows an honest state when the browser blocks it
- [x] **DY — important notifications for email AND Discord**: scheduling a LIVE CLASS now emails every enrolled student in their own language (branded «live class scheduled» with course, title and date — insert or date change, re-saves never re-send, respects «email off», 300-recipient ceiling) AND posts the public announcement on Discord («Aula ao vivo agendada» with course + date, published courses only, new toggle «Lives agendadas» in Settings → Discord, on by default for new installs); a PATH certificate being issued now sends the branded email that course certificates have had since the beginning
- [x] **DX — design/responsiveness/buttons/animations pass**: on touch screens (pointer: coarse) buttons, inputs, selects and textareas gain the 44px touch-target minimum (desktop unchanged); the course catalogue cards now enter with the same animated reveal + stagger as the home (the «load more» batch animates in)
- [x] **DZ — legacy shared links rescued**: links shared between v2.157–v2.160 pointed to the dead `/n<slug>` prefix; the 404 page now redirects that exact shape to the real post (`/n/bem-vindo` → nothing, but `/nbem-vindo` → `/post/bem-vindo`) — every link already out in the wild starts working
- [x] **Quality** — tsc 0; eslint clean on touched files (1 pre-existing warning); i18n audit 0 missing (5 new keys ×8); `test-mail-basic` grew to **1,289 checks** (the 2 new email events ×8 with parity, variables and placeholders); deep-links 23/23; cert + invoice + idcard PDFs green; build OK

### v2.160.0 — 2026-10-31 (Lote DU — shared links carry the real route and the real origin)
- [x] **DU — the shared link is the REAL link** (the report: «se o link verdadeiro é /post/bem-vindo, o link partilhado fica /nbem-vindo e via app vira https://localhost/nbem-vindo»): two faults in one line — the share of posts built `/n<slug>` (a stale route prefix that leads nowhere; the post's JSON-LD `mainEntityOfPage` pointed to the same dead address) and every shared URL used `window.location.origin`, which inside the WebView (Android Capacitor / Electron) is `localhost`, not production. The fix is `siteOrigin()` in `app-shell.ts` — app bundle → the production API base, local dev → production, the real site → the current origin, SSR → `NEXT_PUBLIC_SITE_URL` — and EVERY share/QR point switched to it: post share + post JSON-LD (`/post/<slug>`), course share (`/c/<slug>`), certificate share + the QR inside «my certificates» + the printable/print-page QRs + the PDF preview QRs (course and path), the web PDF generator (`cert-download`), the member card share + its QR (`/u/<handle>`), the certificate design preview, and the Discord interactions endpoint shown in admin settings; the OAuth web branch stays untouched (its origin is the site's own; the app has its own InAppBrowser flow)
- [x] **Quality** — tsc 0; eslint clean on touched files (the single warning is the pre-existing OAuth `location.assign`, untouched); i18n untouched (no new strings); build OK

### v2.159.0 — 2026-10-31 (Lote DK–DT — notifications: specific-action emails + no duplicates + Discord news)
- [x] **DK — the inviter receives the «invite accepted» email** — +50 points came with the bell but never an email; `notifyReferralBonus` fires from the signup route right after the bonus, branded in the inviter's language (who joined, +50, link to the referrals page), silent without SMTP, never blocks the signup
- [x] **DL — the instructor receives the student's new question** — `lesson_qa:insert` emails the course instructor (asker, course, link to the lesson); the bell existed since v2.50, the email was the missing half; self-questions skip
- [x] **DM — the student receives the graded assignment with the result** — branded email with title + grade + link on the graded transition (re-saves never re-send), replacing the generic fan-out copy
- [x] **DN — the institution owner receives the join request** — pending `institution_members` insert emails the owner (candidate, institution, link to the members manager); the bell existed, the email now matches it
- [x] **DO — the END of duplicate notification emails** — ~a dozen events delivered TWO emails to the same person (the branded one + the generic bell copy): enrollments, certificates, messages, withdrawals, graded assignments, KYC, institution members, materials, purchases, ads, partners, team, path enrollments; tables that own a branded email are now excluded from the generic fan-out — ONE email per event, bell + push unchanged
- [x] **DP — notification emails respect «email off»** — the v2.136 preference now also governs the branded per-event emails (all 40 contact lookups in `notifyDataEvent` go through `getNotifContact`); password reset and welcome always flow
- [x] **DQ — Discord announces published learning paths** — public family grows (v2.101 rule kept): `published` transition posts the embed (description, courses count, level, sequential note) with a toggle in Settings → Discord ×8, ON by default for new installs
- [x] **DR — Discord announces store materials** — `approved` transition posts the store news (title, description, price/free, type) with its toggle ×8, ON by default for new installs
- [x] **DS — the weekly digest counts courses published in the week** — `weekCourses` lands in the Discord embed AND the team's weekly email
- [x] **DT — `/lms trilhas` + `/lms materiais`** — two new public bot subcommands (latest 5 published paths / latest 5 approved materials), help embed + step 6 guide updated ×8, picked up automatically by the interactions endpoint
- [x] **Quality** — new `test-mail-basic` (1,193 checks: key parity ×8, non-empty fields, placeholder consistency, new-event variables, no broken braces); i18n audit 0 missing (4 keys ×8 + step6 rewritten ×8); tsc 0; eslint clean on touched files; cert + invoice PDF pass; build OK

### v2.158.0 — 2026-10-30 (Lote CZ–DJ)
- [x] **CZ — shared https links open the app on the RIGHT page** — `parseDeepLink` only accepted the custom `carsailms://` schemes and rejected the production origin, so a link opened in the app (`appUrlOpen`/`getLaunchUrl`) parsed to null and landed on home (the user's report); the production URL now converts to the internal route (pathname + query, nested `?link=` fallback), origins outside the closed allow-list stay rejected, cold-start navigates with `replace` (back button lands home, not replaying the link); 23 parser checks in `scripts/test-deep-links.mjs`
- [x] **DA — verified Android App Links** — `/.well-known/assetlinks.json` serves the SHA-256 fingerprint extracted from the published signed APK (stable keystore in the hub secrets, valid to 2053) and the https intent-filter becomes `autoVerify="true"` in `cap-android-patch.mjs` — Android opens `carsailms.vercel.app` links directly in the app, no chooser
- [x] **DB — lazy route chunks per area** — the app root imported ~29k lines of views eagerly (admin 5.7k, student, instructor, organisation, partner, …); public landing/auth + maintenance stay eager, every area becomes a `React.lazy` chunk behind one `<Loading/>` Suspense fallback, and the sidebar NAV constants moved to the light `views/nav-config.tsx` (importing them from the view files re-pulled each area)
- [x] **DJ — dictionaries per language (the big one)** — all 8 languages (~1.7 MB) shipped in every page's initial JS; now only PT is eager, the other 7 load on demand via per-language chunks with a live record + re-render, server pages keep the full aggregator for SSR, root error/not-found boundaries read the live record and fall back to PT; the module-scope early start runs inside a callback (a bare `import()` call at module scope made Turbopack emit the chunks as first-load scripts) — **initial JS 3.18 → 1.72 MB (−46%)**, measured on the served HTML
- [x] **DC — the 11-family font stylesheet stops blocking first paint** — preload + `media="print"` → `all` swap on load, `<noscript>` fallback
- [x] **DD — non-critical boot work at idle** — native push (FCM) registration and cosmetics load via `requestIdleCallback` (1.5 s fallback); deep-link handlers stay early
- [x] **DE — 30 s pollers skip ticks while the page is hidden** — `document.hidden` guard in the header and area-shell notification pollers (battery + data)
- [x] **DF — boot overlay failsafe** — 10 s ceiling fades the full-screen overlay even if the DB never answers; the UI stays reactive
- [x] **DG — read cache for `api.view`** — identical calls within 8 s share one promise (in-flight dedupe included); any mutation or auth change clears it; errors never cached
- [x] **DH — Google Fonts cache-first in the service worker** — own `carsai-fonts-v1` cache for the CSS + woff2 (instant repeat visits, offline text), cleared on activation
- [x] **DI — Lite mode** — appearance-dialog toggle that turns off heavy animations platform-wide (three.js hero unloads live, CSS transitions collapse, spinners keep spinning), applied by theme-init before first paint, stored on the device, translated ×8
- [x] **Quality** — `test-deep-links` 23/23; cert + invoice PDF pass; id-card PDF 112/112; i18n audit 0 missing (4 new keys ×8; the audit script knows the per-language dict modules); tsc 0; eslint clean on touched files; build OK with the bundle measured before/after

### v2.157.0 — 2026-10-30 (Lote CP–CY)
- [x] **CP — the «Recommended» badge stops crushing the download header** — the long badge had `shrink-0 nowrap` while the name/version block shrank freely, so with the badge present the text collapsed to one character per line (the user's exact report); compact badge label ×8 (full sentence kept as tooltip), `flex-wrap` row, minimum width on the text block — the badge now drops to its own line instead of crushing anything
- [x] **CQ — estimated reading time on the blog** — words ÷ 200 (min 1), tags stripped, shown on cards and the post header
- [x] **CR — share the post (WhatsApp-first)** — Web Share API on phones; desktop copies the link and opens WhatsApp Web with the localised message; same pattern as course/certificate sharing
- [x] **CS — skip-to-content link** — first focusable element of every shell, translated ×8, jumps to `#carsai-main`
- [x] **CT — «Copy code» button on `<pre>` blocks in posts** — clone-based copy (button excluded), «Copied» flash, logical positioning for RTL
- [x] **CU — lazy below-fold images** — `loading="lazy"` + `decoding="async"` on `CourseThumb` and `B64Image` grids; above-fold stays eager (LCP untouched)
- [x] **CV — the catalogue remembers search, level and sort** — localStorage restore + «Clear filters» button whenever anything is active (category stays in the URL)
- [x] **CW — relative dates with `<time>` tags** — «há 3 d» up to 30 days on cards, post header and comments; absolute date on hover/after; machine-readable `dateTime`
- [x] **CX — arrow-key navigation on the download tabs** — WAI-ARIA tabs pattern: ←/→ (RTL-aware), Home/End, roving `tabIndex`
- [x] **CY — JSON-LD Article on post pages** — schema.org block injected while the post is open, removed on route change; SPA-proof structured data

### v2.156.0 — 2026-10-30 (Lote CB–CO)
- [x] **CB — The wavy footer boundary is back** — «remove the small ripples» had been executed too literally and the whole wave died; a SINGLE soft static wave (page-colour cut-out, SVG fill only — no animation, no teeth, no orange layer) crowns the dark footer again; the small animated ripples stay gone as requested
- [x] **CC — Heavy decorative animations run on DESKTOP only** — the infinite loops (bubbles, floats, hop, spin, breathe, wiggle) stop below 1024px and the hero parallax stops listening to scroll on phones (transforms cleared live); light animations run everywhere; the brand marquee becomes a scrollable row on mobile (`data-marquee` hook)
- [x] **CD — Interactive three.js scene in the hero (desktop)** — a floating swarm of brand-coloured primitives reacting to the pointer (group steers, shapes tilt), loaded by DYNAMIC import gated by `matchMedia('(min-width: 1024px)')` so the phone bundle never downloads three.js; alpha renderer, DPR ≤1.75, primitive geometries, IntersectionObserver + visibilitychange pause, single static frame under reduced-motion, full dispose on unmount
- [x] **CF — Search inside the lesson Q&A** — accent-insensitive filter over question/answer/asker on panels with >3 questions, «found/total» counter and an honest empty state
- [x] **CG — Add the certificate to LinkedIn** — stacked button on every «My certificates» card opening LinkedIn's certification form pre-filled (title, org, `/verify/<serial>`, issue month/year)
- [x] **CH — Share the course, WhatsApp-first** — stacked button on the course page: Web Share API on phones, copy + WhatsApp Web with a localised message on desktop; cancellations silent
- [x] **CI — «My grades», the student's own report card** — new page + nav entry listing the BEST result per test grouped by course (type chips, passing minimum, attempts, last submission, pass state, per-course «Continue learning»); backed by the new `my_grades` view (best score + tries from `quiz_attempts` 'graded')
- [x] **CJ — Global banner written by the admin** — Settings editor (message + optional «show until»); the banner tops every public page and authenticated area, dismiss stored per-message in localStorage, expired messages never show; SSR-safe
- [x] **CK — Printable quiz sheet with the answer key** — the quiz builder prints its CURRENT state: numbered questions, A–D options, dotted answer lines, name/class/date fields and the answer key on its own page-broken section
- [x] **CL — Grades i18n keys renamed `gr.*` → `mg.*`** — the new grades strings collided with the study-groups namespace (`gr.title`/`gr.empty` since v2.55; last-duplicate-wins would break the groups page and TS1117 ×16 broke the build); renamed in the 3 dictionaries ×8 languages and in the page
- [x] **CM — The ENTIRE changelog rewritten component-first** — 160 versions ×2 languages: every entry opens with its component in bold (`**certificados:** …`) under Added/Changed/Removed/Fixed/Security/Quality; heterogeneous old subtitles normalised, `feat:`/`fix:`/`chore:` prefixes stripped, the corrupted v2.30.0 duplicated header fixed, and the Format note documents the new commit convention (`type(scope)` = COMPONENT, never the version); retro-tagging used a 30-component keyword map
- [x] **CN+CO — Tabbed download page with previous versions** — the 3 side-by-side cards became a tab bar (Android/Windows/Linux, recommended dot) + a per-tab panel: current version, stacked downloads, a «How to install» note and a **Previous versions** section (last 5 releases carrying a file for that platform, version+date+size, stacked buttons); `/api/app-version` now returns `releases` (last 8 hub releases, assets classified by kind, 5-min cache, empty on failure) and `/api/app-download` accepts `&tag=vX.Y.Z` (strict validation, asset resolved inside the release by the hub's name classifier)

### v2.155.0 — 2026-10-30 (Lote CA)
- [x] **Referral code field on signup** — account creation gains an optional «Referral code» field below the password (stacked, as always): an invite can now be TYPED in (`CRS-XXXXXX`, auto-uppercased, invalid characters filtered) when the friend dictated it over the phone or WhatsApp instead of sharing the link, and it arrives pre-filled when the visitor comes through an invite link; a 600 ms debounce validates it live — green «Invite applied: Ana» with the inviter's first name, or a calm amber «Code not found — double-check with whoever shared it»; bonus rules unchanged (+50 inviter / +20 new student); backed by the new rate-limited `check-ref` action on `/api/auth` (12 req/min/IP, answers only «exists? + first name», try/catch so a legacy schema never breaks signup); i18n ×8 (`au.refField`, `au.refHint`, `au.refChecking`, `au.refBad`)

### v2.154.0 — 2026-10-30 (Lote BX–BZ)
- [x] **«Students needing attention» panel for instructors** — the Students page surfaces students at real risk of dropping out above the table, computed ONLY from real signals: «Never started» (enrolled ≥14 days, 0 completed lessons), «Stalled» (no completed lesson in ≥21 days) and «Slow» (≥7 days enrolled, progress <25%); the new `instructor_at_risk` view crosses active enrollments with `lesson_progress` (last completion = last activity, nothing assumed), sorts by severity, caps at 50; every row carries a colour-coded risk chip, a days-inactive counter and a «Message» button that opens the instructor chat deep-linked to the student — the text is always the instructor's own
- [x] **Share the certificate, WhatsApp-first** — every card in «My certificates» gains a stacked Share button: the Web Share API opens the native sheet on phones (WhatsApp right there), the desktop copies the link and opens WhatsApp Web with the message ready (`wa.me`); the localised text (×8) carries the public verification link `/verify/<serial>` so anyone can confirm the certificate
- [x] **Students table CSV export** — an «Export CSV» button below the title exports the exact rows on screen (name, e-mail, course, progress, status, enrollment date) in the platform's BOM + `;` Excel-friendly format

### v2.153.0 — 2026-10-30 (Lote BU–BW)
- [x] **Category descriptions** — the category management form only took a NAME while the list read `c.description` (a field nobody could write); the form gains an optional description (≤500 chars) that ships in the insert/update payload, and the public course catalog shows the active category's description as a caption under the filters whenever that category is picked
- [x] **Essentials grabbed from public GitHub projects** — researched the public LMS/tooling ecosystem (Open edX, Moodle, Next.js official examples, Dropbox zxcvbn) and ported three dependency-free essentials: (a) the Next.js official ERROR PAGES at the root — a branded 404 with stacked «Back home» / «Browse courses», an error boundary with «Try again» (`reset()`) + digest for support, and a minimal bilingual global-error that renders its own html/body — all reading the visitor's language from `carsai_lang` ×8 without the provider; (b) a zxcvbn-INSPIRED PASSWORD STRENGTH METER on signup (`src/lib/pwd-strength.ts` — 4-segment colour bar, translated label ×8, improvement hints, common-password list with leak tops + Mozambique-specific guesses); (c) the Moodle «UPLOAD USERS» pattern — CSV import on the admin Users page («Import CSV» stacked under «Export CSV», template download, file or paste, new admin-only `/api/admin-import-users` creating auth user + profile with an e-mailed temporary password, duplicates marked «Already existed», per-row results + summary, quoted fields, `;`/`,` detection, rate-limited, ≤200 rows)
- [x] **Professional history (conventional commits + Keep a Changelog)** — commits follow `type(scope): summary` (feat / fix / refactor / perf / docs / test / build / ci / chore, scope usually the version); both changelogs open with the format note and entries use **Added / Changed / Removed / Fixed / Quality** categories (v2.152 reformatted as the showcase — older entries keep their narrative format); the new CONTRIBUTING.md documents both conventions bilingually along with the standing rules (i18n ×8, stacked buttons, validation suite)

### v2.152.0 — 2026-10-30 (Lote BS–BT)
- [x] **The noturno BACK ships in the badge PDF** — in card layout the noturno download now comes with 2 pages per member (front + back), mirroring the HTML back face: orange header band, «Issued»/«Member since» + date, member number, the three numbered usage notes (manual wrapping via `wrapTxt`) and the contact footer; the A4 sheet stays front-only and the other templates keep 1 page
- [x] **Pick WHO goes on the badge sheet** — the badge dialog gains member selection for the A4 sheet and print: a checkbox per card, a live «N / M · selected» counter and stacked «Select all» / «Clear» buttons; all selected by default, the sheet PDF and the print job carry ONLY the picked members (unselected cards fade and `print-hide` keeps them off the paper; the checkbox itself never prints)
- [x] **Footer waves removed** — the public footer's decorative top waves (page-colour cut-out + animated orange layer) are gone per the product's request; the footer starts flat and the orphaned `carsai-wave-x` keyframes left the CSS

### v2.151.0 — 2026-10-30 (Lote BR)
- [x] **The single-badge download IS the badge** — new `layout: 'card'` in the badge PDF generator: the page is the card itself (54×85 mm) with no sheet header, no generation date and no page number — «just the badge»; the A4 3×3 grid remains for the printable Team sheet
- [x] **A logo on every template** — azul (was a decorative pill), coral (was a hardcoded «C» box) and quartz (was text-only) now draw the brand logo in HTML and PDF; badge logos switched to object-contain (no more cropping of wide logos)
- [x] **Unnamed templates named** — `set.id_coral` and `set.cd_maputo` (the DEFAULT certificate design!) added ×8 languages; both pickers show localised names for every design
- [x] **Badge validity removed** — the row printed «20261» (string+number concat bug); per the product's choice the badge is lifetime while the account exists; noturno's back shows the issue/member-since date instead

### v2.148.0 — 2026-10-29 (Lote BK–BL)
- [x] **Templates left Settings for the management pages** — the certificate-design and badge-template pickers were removed from Admin → Settings → Overview (they sat between payment methods and fees, the product's exact complaint) and now live only on the management pages: certificate designs on the Certificates page (strip gained a per-design «View full size» preview), badge templates as a visible strip on the Users page with real thumbnails, full-size previews and on-the-spot persistence (`site_settings.idcard_design`)
- [x] **Badges differ by role** — a role pill with its own tone in all 7 templates, shared by HTML and PDF: student blue #2563EB, instructor/manager teal #0D9488, institution owner amber #B45309, project team (admin) violet #7C3AED; teal tints its skewed role band; admins say «Project team» on badges and member cards (new `orgAcc.roleTeam` ×8); the full-size preview gained role switcher buttons
- [x] **«Turma» only when it exists** — the cohort row no longer prints «Turma: —» for members without a cohort on all 7 HTML templates and the PDF; preview sample ships without one; bonus: HTML card labels are now translated ×8 (were hardcoded Portuguese)
- [x] **Quality** — test-idcard-pdf 66/66 (role-pill tones, cohort presence/absence, teal band tone), cert/invoice/transcript green, tsc 0, eslint clean, i18n 0 missing, build OK, azul/teal/quartz sheets visually inspected via pdftoppm

### v2.129.0 — 2026-10-20
- [x] **ROADMAP at zero** — full sweep of pending items: shipped work ticked with evidence (Linux AppImage/deb; ad "Reportar"/reports), AI Q&A moderation and AI syllabus import credited to v2.90.0, the v2.51–2.62-era operations checklist closed (deploys automatic in production, schema repaired, android/desktop builds via the hub) and third-party-dependent ideas moved to the "Future queue" with no open checkboxes
- [x] **Dependencies updated within semver range** — react/react-dom 19.3.1, @radix-ui/react-dialog 1.3.1, @radix-ui/react-collapsible 1.2.1, @hookform/resolvers 5.9.2, @reactuses/core 6.6.0, @tanstack/react-query 5.104.5, dompurify 3.4.17, framer-motion 14.4.0, nodemailer 10.1.7, unpdf 1.9.1, zod 4.6.7 and eslint 10.13.0 — known majors stay ignored with reasons on record (Capacitor 8, lucide-react 1.x, recharts 3, react-day-picker 10, react-resizable-panels 4, TypeScript 7; see dependabot.yml)
- [x] **Prisma removed (dead code)** — src/lib/db.ts and prisma/ had NO importers at all (the project uses Supabase + direct PostgreSQL via db-url); @prisma/client, the prisma CLI, the «prisma generate» postinstall, db:* scripts, the CI step and the dependabot/labeler entries are gone — lighter installs and no more "prisma 7 breaks generate" risk


### v2.123.0 — 2026-10-19
- **Feito** — ferramenta de BD: orientação do SESSION POOLER (e fallback automático à Management API) quando o host directo só-IPv6 não responde; botão «Copiar SQL do exec_sql» como bootstrap sem ligação postgres; pesquisa em colunas jsonb por varredura (fim do erro `jsonb ~~* unknown`); gerador de palavras-passe volta a gerar; README (EN+PT) reescrito para visitantes e changelogs factuais; log de trabalho interno fora do repositório.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.122.0 — 2026-10-19
- **Feito** — página de download com botão «Voltar ao início» (RTL-aware) + link home no rodapé e logo transparente novo (`/brand/logo.png`); micro-animações nos primitivos (botões levantam/encolhem, cartões elevam com sombra, inputs acendem o contorno — tudo com `prefers-reduced-motion`); moldura do certificado repaginada: moldura TRIPLA com anel dourado pontilhado, rosetas de canto, setas duplas e losangos nos meios das margens (PDF + cartão HTML em paridade).
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.121.0 — 2026-10-18
- **Feito** — connection strings com caracteres especiais (`#` `@` espaços `%` solto) normalizadas antes do `pg` — Reparar schema, editor SQL e wizard deixam de dar «Invalid URL»; botão «Reparar schema» sem «v2.34» cravado (a versão real aplicada aparece no relatório); relatório de reparação confirma `exec_sql` ✓/✗; /tools volta ao topo ao abrir/fechar ferramenta.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.120.0 — 2026-10-18
- **Feito** — OG dinâmico em toda a SPA (cursos/posts/trilhas/perfis/fórum com thumbnail e descrição reais; áreas autenticadas com título próprio + noindex; download com metadata); revogação de matrícula notifica o estudante in-app; hub público de releases `carsaimz/carsailms-app` — assets + CHANGELOG por versão nas releases, workflow auto-construtor (2 h + manual) resolve a quota do Actions do repo privado.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.119.0 — 2026-10-18
- **Feito** — revogar matrícula (admin/formador do curso) com limpeza TOTAL do progresso do aluno no curso (dúvidas, anotações, testes, trabalhos, certificado — tudo); ícones oficiais Android/Windows/Tux com cores de marca na página de download; responsividade global (overflow, badges, botões, selects, cards, dialogs, janelas de ads).
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.118.0 — 2026-10-17
- **Feito** — avaliações privadas por formador: selector de curso no criador de testes (formador = cursos dele; admin = todos, atribuindo ao instrutor), privacidade no servidor (select de quizzes restrito a cursos próprios ∪ inscritos), banco de perguntas partilhado para reutilização (apagar só o autor) e fix do update ao mover teste de curso.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.117.0 — 2026-10-17
- **Feito** — tipos de teste (exercício da aula / periódico com desbloqueio por aula / final com curso 100%) com secção «Avaliações do curso» no player; duração dos trabalhos (`opens_at` → prazo, inactivo fora da janela no cliente e no servidor); verificação automática de actualizações nas apps (ao abrir + cada 30 min, diálogo + toast) com download DENTRO do app (Electron guarda em Downloads; Android via DownloadManager) e fallback web.
- **Próximo** — média dos testes a contar para a nota do certificado (peso por tipo); push nativo quando há release nova; pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA).

### v2.116.3 — 2026-10-13
- **Feito** — página de manutenção com título próprio «Em manutenção» (chaves i18n `maint.*` — antes colidiam com MATERIAIS `mt.*` e mostravam «Materiais»); motivo do certificado ESCOLHIDO pelo admin/formador por curso (roadmap): `courses.certificate_motif` + Select com 18 motivos no editor do formador e no admin, paridade PDF↔HTML, schema idempotente.
- **Próximo** — pré-visualização ao vivo do motivo no editor; IA auto-legendas para vídeos directos (precisa de provedor de IA); moderação IA do Q&A.

### v2.116.2 — 2026-10-13
- **Feito** — purga definitiva das partes base64 legado: DELETE em lotes de 20 chaves (o DELETE único de ~480 MB morria no statement_timeout ~8 s do pooler), segundo plano via after(), maxDuration 60, header X-Settings-Purge observável; publicações usam a mesma purga em lotes.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso); repor configurações do site (números/pagamentos/VIP) em Admin → Definições.

### v2.116.1 — 2026-10-13
- **Feito** — cura do «site_settings vazio»: purga REAL das ~480 MB de partes base64 (service_role contorna o RLS que bloqueava o DELETE anónimo — a purga da v2.115 nunca chegou à BD), cura própria no GET /api/settings, SERVICE_ROLE nas publicações, bandeira `installed` protegida do form do admin, db-migrate em modo diagnóstico (anon, só-leitura).
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso); repor configurações do site (números/pagamentos/VIP) em Admin → Definições.

### v2.116.0 — 2026-10-13
- **Feito** — variações de motivo por sub-categoria no certificado: 11 desenhos vectoriais novos (planilha, documento, apresentação, câmera, vídeo, microfone, globo, telemóvel, robô, redes, finanças) escolhidos pela categoria + TÍTULO do curso; paridade PDF ↔ HTML; testes 100/100.
- **Próximo** — escolha manual do motivo do certificado pelo admin (override por curso).

### v2.115.1 — 2026-10-13
- **Feito** — caminho legado base64 das descargas REMOVIDO do código: as descargas usam EXCLUSIVAMENTE os GitHub Release Assets via `/api/app-download` (streaming com token do servidor; tipo não publicado → 404); `site_settings` fica só com metas (~2 KB/tipo) — a purga dos ~480 MB foi confirmada na v2.115 (1.444 bytes / 65 chaves).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.115.0 — 2026-10-11
- **Feito** — BD enxuta: ficheiros da app movidos para GitHub Release Assets (meta-only na BD, /api/app-download em streaming com token do servidor, guarda 600 KB nas escritas de site_settings, db-migrate para purgar as partes base64 ~480 MB); config local public/app-config.json (Firebase/Supabase públicos por design, gerado no build, arranque offline na app).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.114.0 — 2026-10-11
- **Feito** — CTA «baixar aplicativo» só no site (botão no herói + secção com Android/Windows/Linux → /download-app; escondido dentro das apps via isWebsite); push NATIVO FCM na app Android (plugin, registo de token com retry, tap→navegação validada, google-services.json via segredo GOOGLE_SERVICES_JSON); 3 fixes react-hooks v7 (OAuth/pagamento); limpeza de ficheiros não rastreados alheios.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.113.0 — 2026-10-11
- **Feito** — anúncios 100% responsivos (imagens/GIF/vídeo escalados, JS/HTML em hosts com max-width !important, iframes 16:9, intersticial rolável); /download-app com TODOS os tipos (APK release + beta ex-debug, Windows instalável + portátil, Linux AppImage + .deb), descarga SEMPRE por clique (fim da auto-descarga, só selo «recomendado»), app-version com 6 tipos, workflows publicam os pares completos.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.112.0 — 2026-10-10
- **Feito** — herói com frases COMPLETAS a rodar (h.phrases ×8, fim do «Learn skills that online»); herói em ecrã inteiro (100svh/vh) centrado, com logótipo grande a flutuar à direita no desktop; aulas texto/HTML responsivas (larguras inline vencidas, embeds 16:9, código que quebra linhas, listas adaptáveis, margem mobile); fix PasswordTool (sem ref em render).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.111.0 — 2026-10-09
- **Feito** — modo manutenção completo (página com contagem decrescente, duração rápida/personalizada, mensagem própria, login só para admin, retorno automático ao expirar); +3 ferramentas (palavras-passe, contador de texto, conversor de unidades — 10 no total); gráficos com selector de tipo (área/linha/barras/pizza) nas analíticas; bolhas flutuantes no fundo + onda no rodapé + respirar/mexer nos ícones + voltar ao topo; ícone SEMPRE em cima do título (SectionTitle/ferramentas/vazios); cartões mais responsivos (badges truncados, flex-wrap, min-w-0).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.110.1 — 2026-10-09
- **Feito** — header público desktop enxuto: 14 botões → 5 essenciais + menu «Mais» (9 páginas restantes com ícones, activo destacado); nada removido — tudo continua na sidebar pública; nova chave `n.more` ×8 idiomas.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.110.0 — 2026-10-08
- **Feito** — página de descarga com botões categorizados Android/Windows/Linux (release apenas no Android; auto-descarga pelo sistema do visitante; ×8 idiomas); build release do Android assinado de facto (CARSAI_SIGNING + cp robusto — fim do «cp: cannot stat»); Windows (Setup.exe) e Linux (AppImage) publicados na plataforma a cada push (partes base64 ×kind) e expostos em /api/app-version; animações SEMPRE visíveis (guards reduced-motion removidos — o Android reportava reduce) + novas entradas/saídas: surgir, pular, girar e máquina de escrever (escrever/apagar) no texto destacado com fonte a mudar a cada ⅓ s na pausa.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.109.0 — 2026-10-08
- **Feito** — download do APK reparado (base64 tolerante a padding em falta + partes múltiplas de 4 + canonicalização no servidor — fim do «Failed to execute 'atob'»); animações 2× mais lentas (transições 0,4 s, reveal 0,72 s, flutuação 9 s, parallax a metade); idiomas em dropdown com bandeiras SVG próprias (sidebar pública, áreas e configurações — fim do globo 🌍); texto destacado do herói troca de fonte a cada ⅓ s (12 fontes da plataforma); 55 imagens não usadas removidas (res/ Cordova, assets/ capacitor-assets, www/, SVGs antigos, artefactos .qa-*).
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.108.0 — 2026-10-08
- **Feito** — movimentos mais rápidos (páginas 0,2 s, reveal 0,36 s, float 4,5 s, parallax ×1,6); campo descrição da aula; 14 eventos novos de notificação (instituições, docência, parcerias, patrocínios, aprendizado); app com on-resume (alwaysRetainTaskState + última rota restaurada) e sessão offline-first (perfil 30 dias em localStorage); intersticial fecha SÓ no ✕ e passa a ritmar-se a cada 10 páginas (visitante) / 15 (sessão); limite VIP lido do benefício `prem_quota_courses`.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.107.0 — 2026-10-07
- **Feito** — sem scroll horizontal (`overflow-x: clip` + grelhas `min-w-0` + SelectTrigger `w-full`); textos no idioma errado corrigidos (5 valores + 2 homóglifos; varredura = 0); LIMITE VIP aplicado a TODOS os VIPs no servidor e no cliente (sem grant = 1 inscrição directa; cartão/checkout respeitam o limite); responsividade do Meus Pagamentos; parallax com movimento lateral (`data-parallax-x`); README ×2 actualizado.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.106.0 — 2026-10-07
- **Feito** — transições entre páginas (contentor `key={rota}` + `.carsai-page-in`, só GPU) em todo o site; parallax suave no herói (4 camadas a velocidades diferentes, rAF passivo, sem re-render, reduced-motion desliga); README EN+PT reescritos por completo (Capacitor, self-updater, 15 workflows, 2.682 chaves — retirado Cordova/«1430 keys»/v2.25); REGRA PERMANENTE: README actualizado em toda a release.
- **Próximo** — variações de motivo por sub-categoria no certificado.

### v2.105.0 — 2026-10-07
- **Feito** — badge do herói removido; animações de aparecer/desaparecer ao rolar (direções diferentes, IO partilhado, GPU-only); desenhos e ícones pequenos espalhados no herói; certificado com medalhões pequenos aninhados nos guilhochés + rabiscos espelhados; `h.badge` morta removida ×8; QA visual sem colisões.
- **Próximo** — animações de página-a-página (transições de rota); parallax suave no herói; variações de motivo por sub-categoria.

### v2.104.0 — 2026-10-07

**Certificate level 2 + the 1st APP-ONLY feature**.

- Rich background: soft dots + side guilloche + 2 medallions with the category's DYNAMIC ICON (code/megaphone/briefcase/palette/monitor; path = route; default = laurel) — `certMotifFor` shared PDF↔HTML, light tints that never disturb.
- Formal wording: «Certificamos que … concluiu com aproveitamento o curso …» + closing formula (doc-labels ×6, i18n ×8).
- PRINT only for admin/instructor (course/path certificate + invoice); students download and keep.
- APP: update check + direct APK download (Settings → new route `/api/app-version` → GitHub «latest» release → system browser).
- Android: build on EVERY push→main, APK/AAB attached to the Release (updater feed); broken `branches: ain]` fixed.
- i18n: +pc.printClosing ×8, +st.up* ×7 ×8, formal connectors — audit 2.683 used, 0 missing. No schema change.

### v2.103.0 — 2026-10-06
- Shipped: invoice issuer fixed to "Carsai Academy" (was pulling the org name from the DB), circular stamps baked into assets from the uploaded stamp sources (stamp-lms + stamp-carsaimz, stamped over the direction signatures), third signature column Carsai Mozambique (Formador > Carsai Mozambique > Carsai Academy), rich corner ornaments (brackets + stripes + diamonds + chevron arrows), tiny seal in the top-right corner, signatures as a fixed bottom-only section
- Under the hood: stamps-v2103.py (arc text, rings, alpha normalisation), i18n complete dynamic-key sweep (nf.type.message/comment/review/assignment/live, s.archived, lty.multiple_choice/short_answer ×8) + humanized badge fallback (audit 0 missing), tests extended (seal coordinates, chevrons, 3 captions, invoice issuer override)
### v2.102.0 — 2026-10-06
- Shipped: certificate reads as ONE sentence — «Certifica-se de que [Student] concluiu com sucesso o curso [Course]» (owner's wording); old two-line body and "Awarded to" removed; same sentence structure in the HTML fallback card and in all 6 document languages (DE word order respected)
- Under the hood: doc-labels certifiesThat/completedCourse/completedPath (×6), course box moved down 24 pt, i18n 3 keys ×8 + 3 dead keys removed ×8 (audit 0 missing), cert PDF test extended with sentence + position invariants
### v2.101.0 — 2026-10-06
- Shipped: WYSIWYG certificate/invoice pages (the page shows the very PDF that gets downloaded; print = the same file), modern certificate (logo above the name, corner accents, highlighted course box, vector authenticity seal), downloads ask the LANGUAGE (6 Latin-script languages, translated labels, decimal separator per language), Discord reduced to PUBLIC announcements only
- Course approval is now public news: Discord announcement + fan-out notification to every user («course X was added and approved with success»); individual certificate messages removed from Discord (in-app stays)
- Under the hood: doc-labels.ts per-language packs, sealOps/circlePath vector seal (postfix Bézier), invoice geometry untouched (14 invariants + EN variant), i18n 4 keys ×8 + 2 value refreshes (audit 0 missing)
### v2.100.0 — 2026-10-06
- Shipped: brand identity on every document (name + logo instead of URL), certificate signatures (trainer + direction) with handwriting font, transparent platform stamp, B&W watermark, direct certificate PDF download with serial filename (A4 landscape, vector QR)
- Removed URL verification instructions from documents (QR is the authenticator); print kept as secondary action; buttons stacked per the standing rule
- Under the hood: shared hand-rolled PDF core (binary assembler, JPEG passthrough, /SMask transparency, vector QR, TrueType embedding), brand assets + handwriting subset, i18n 3 keys ×8 (audit 0 missing)
### v2.99.0 — 2026-10-06
- Invoices/payments split by type (enrollment/certificate/premium) with filter and badges
- Invoice PDF: date/DETAILS/PAID unstacked + "Tipo:" line
- Approving a certificate payment → certificate issued immediately
- Manual certificate issuing (eligible = completed course, paid or not)
- Discord notified with student name and course/path on every issuance
- Invoice buttons stacked; chat with Enter = newline and always-visible input

### v2.98.0 — 2026-10-06
- [x] Admin menu: Team option got its own ad.team key (was showing «Testimonials» via tm.title)
- [x] Q&A moderation loads again (v2.91 double-wrap r.data.data fixed ×3, incl. hidden champions podium in public/gamification)
- [x] Invoice: real Download PDF button (zero-dependency PDF 1.4 generator, native app saves to device)
- [x] Invoice prints correctly now (print CSS scoped to data-print-target; black-on-white in dark theme; afterprint cleanup everywhere)

### v2.97.1 — 2026-10-06
- [x] APK workflow: version always from package.json + mandatory X.Y.Z sanitization + versionCode guaranteed positive (the «versionCode is set to 0» Gradle error is dead)
- [x] cap-android-patch.mjs never writes versionCode <= 0 — derives from X.Y.Z or keeps the template's 1
- [x] windows-build.yml (both jobs): stale hardcoded versions replaced by the same package.json + sanitization logic
- [x] 6 trigger scenarios + 3 patch scenarios verified locally; site/PWA untouched
- [x] Artifact quota fixed: 9.7 GB of old artifacts purged, retention 30→7 days, workflows self-clean >24 h before building, release attach runs before upload

### v2.97.0 — 2026-10-06
- [x] Push settings (VAPID + generator + FCM keys) moved into the Firebase tab — no longer buried in the Overview tab
- [x] FCM HTTP v1 via service-account JSON (JWT RS256 in-process + OAuth2 token cache) — the current path for new Firebase projects; legacy key demoted to fallback
- [x] Push status now counts VAPID / service account / legacy key; SENSITIVE list guards the service account
- [x] 3 i18n keys ×8 languages, audit 0 missing

### v2.96.1 — 2026-10-06
- [x] Export build fixed: /firebase-messaging-sw.js added to MOVE_ASIDE (force-dynamic × output: export); verified end-to-end locally

### v2.96.0 — 2026-10-06
- [x] Firebase gets its own TAB in Admin → Settings (was buried at the bottom of the Discord tab): 6 DB fields + origin badges + steps + dedicated Save button
- [x] 1 i18n key ×8 languages (ad.tabFirebase), audit 0 missing

### v2.95.0 — 2026-10-06
- [x] Firebase web config in the DATABASE (site_settings.fb_*): admin inputs + origin badges (DB/env/missing), works without redeploy, env fallback per field; shared resolver for SDK client + messaging SW
- [x] FCM server key from the DB too (push_fcm_key, secret, never leaves the server) with FCM_SERVER_KEY fallback
- [x] Generic social login: every provider activated in Supabase gets a button automatically (closed safe-list of 15; nothing to deploy)
- [x] google-services.json in the repo (carsai-lms, com.carsailms + com.carsaimz.lms) + google-services Gradle plugin wired by cap-android-patch.mjs when the package matches
- [x] 11 i18n keys ×8 languages (au.ssoWith + ad.fb*), audit 0 missing

### v2.94.0 — 2026-10-05
- [x] Full-page boot overlay until the DB responds (logo + spinner + boot.loading ×8, boot.slow after 4 s, 300 ms fade-out)
- [x] Instant repeat boots via sessionStorage cache (profile + settings, 10 min TTL, background revalidate)
- [x] Deep links carsailms:// (Android intent-filter + @capacitor/app + strict parser 13/13; web+carsailms + ?link= fallback)
- [x] Chat attachments download on the APK via cordova-plugin-file («saved to device»)
- [x] Splash/launcher icon fixed: logo inside the adaptive safe zone (58%), port/land splash variants, FIT_CENTER

### v2.93.0 — 2026-10-04
- [x] Clickable social profiles everywhere (forum, blog comments, reviews, Q&A, chat, groups, friends) via shared ProfileLink → /u/<username|id>
- [x] Commenter avatar fix on posts (blog comments + course reviews now show real avatars)
- [x] Toasts safe-area offset (never clipped behind the Android/iPhone status bar)
- [x] Firebase plug-and-play (lazy SDK + FCM service worker + admin status panel + guides PT/EN) — keys pending from the owner

### v2.92.0 — 2026-10-04
- [x] Forum rich text with Quill 2 (topic content field): toolbar with headers/lists/links/quote/code, safe DOMPurify rendering, pasted images discarded, HTML→text previews + Discord mirror, API body limit 8 000 → 20 000 (forum.bodyTooLong ×8)
- [x] Forum page margins (px-3 sm:px-6 on list + topic pages)

### v2.91.1 — 2026-10-04
- [x] Forum i18n: missing `forum.empty` fixed in all 8 languages — full audit of 2,628 keys used in code × 8 languages with zero gaps (scripts/i18n-audit.mjs)
- [x] Forum mobile responsiveness: horizontal-scroll category chips, topic/reply actions on a bottom row, compact back button, adaptive paddings/typography, full-width primary buttons
- [x] CI: lint green again — eslint reverted 10.11.0 → 9.39.5 (eslint-plugin-react incompatible with ESLint 10; dependabot bump had broken the quality job)

### v2.91.0 — 2026-10-03
- [x] **Community forum (complete)**: public /forum with 5 categories, search, replies, author self-delete; admin moderation (pin/lock/hide/delete) inline; user reports hide content with mod_source='user_report' + reason; new tables forum_threads/forum_replies with replies_count/last_activity trigger (run "Repair schema" once); views forum_threads_list/forum_thread_detail; Discord mirror event «forum» for new topics
- [x] **Offline mode completed — PDFs**: save lesson PDFs to the device (IndexedDB, max 10 × 30 MB) from the lesson viewer; Offline reader lists text lessons (v2.72) + PDFs with embedded blob-URL viewer; closes the "Full offline reading mode for lesson PDFs and text in the PWA" backlog item
- [x] **Better Q&A moderation**: students can report classmates' questions (hidden with mod_source='user_report'); admin "Reported" tab + badge; FIXED: admin Q&A tabs (AI-flagged/Hidden) showed counts but empty lists since v2.51/v2.90 — the page now requests status=all and populates
- [x] **Discord bot ready to activate (documented)**: 7-step guide inside Admin → Settings → Discord + docs/DISCORD-BOT-GUIA.md (PT) / DISCORD-BOT-GUIDE.md (EN); verification explained honestly (works unverified in your own server; needed only for public bots 100+ servers)
- [x] i18n: 61 keys × 8 languages; Forum added to header/footer/mobile navigation

### v2.90.0 — 2026-10-03
- [x] AI moderation of the Q&A — sensitive questions auto-hidden with reason (mod_source/mod_reason), AI-flagged tab in admin, owner toggle + revert in the course Q&A card; honest fallback when AI is unavailable
- [x] AI syllabus import (PDF/DOCX/TXT/MD or pasted text → draft course with modules/lessons) — /api/syllabus-import + shared file-text lib (DOCX via mammoth, also added to the knowledge RAG)
- [x] i18n: 16 keys × 8 languages for both features
- (future, unscheduled) AI auto-captions for direct videos — needs a transcription provider (see the "Future queue" at the end)
- [x] Full offline reading mode for lesson PDFs and text in the PWA — closed in v2.91.0 (text v2.72 + PDFs via IndexedDB)

### v2.89.1 — 2026-10-03
- [x] ROADMAP truth-up: "Reportar" + denúncias page (shipped v2.61–v2.63, visibility fix v2.84.0) and Linux AppImage/deb (shipped v2.84.0) were ALREADY in production — verified via GitHub releases API; marked done
- [x] APK/AAB reruns 2.47–2.86.1 closed: all 43 releases audited — every tag ≥ v2.40 has APK except v2.84.0 (storage incident) → re-run triggered via API (no push)
- [x] Re-run result confirmed: v2.84.0 release now has 5 assets (debug APK + Setup/Portable exe + AppImage + deb) after attempt 2 SUCCESS — storage-incident gap is zero

### v2.89.0 — 2026-10-03
- [x] Social profile vertical text (flex-basis 0 squeeze) — min-w on text column, public + own profile
- [x] Admin dashboard: contiguous month windows + auto-extend + min bar height + honest empty notes
- [x] Users/Instructors search bar responsive width; KYC document dialog no longer overflows
- [x] Linux desktop packaging (Electron AppImage/deb) — SHIPPED in v2.84.0 (AppImage/deb published every release by the hub; re-verified in v2.89.1 and via /api/app-version)
- [x] Announcement "Reportar" button + denúncias management page — SHIPPED in v2.61 (reports) and v2.62–2.63 (moderation actions/filters)

### v2.88.0 — 2026-10-03
- [x] Admin analytics: auto-extending windows (monthly history / 12-month revenue) + honest empty state + visible tiny data
- [x] Views API: paginate `all()` — removes silent PostgREST 1000-row cap (analytics correctness as data grows)
- [x] Linux desktop packaging (Electron AppImage/deb) — SHIPPED in v2.84.0 (AppImage/deb published every release by the hub; re-verified in v2.89.1 and via /api/app-version)
- [x] Announcement "Reportar" button + denúncias management page — SHIPPED in v2.61 (reports) and v2.62–2.63 (moderation actions/filters)

### v2.87.2 — 2026-10-03
- [x] Android splash: brand image in ALL 11 drawable variants (was: Capacitor logo on portrait devices)
- [x] Android edge-to-edge: sidebar drawers respect status bar/navigation bar insets (public + admin)
- [x] Linux desktop packaging (Electron AppImage/deb) — SHIPPED in v2.84.0 (AppImage/deb published every release by the hub; re-verified in v2.89.1 and via /api/app-version)
- [x] Announcement "Reportar" button + denúncias management page — SHIPPED in v2.61 (reports) and v2.62–2.63 (moderation actions/filters)

### v2.87.1 — 2026-10-03
- [x] Admin analytics: ResizeObserver polyfill + ChartGuard + no-animation charts (charts render on old Android WebViews)
- [x] Discord register: clear message when the bot is not in the configured guild (403/404)
- [x] Linux desktop packaging (Electron AppImage/deb) — SHIPPED in v2.84.0 (AppImage/deb published every release by the hub; re-verified in v2.89.1 and via /api/app-version)
- [x] Announcement "Reportar" button + denúncias management page — SHIPPED in v2.61 (reports) and v2.62–2.63 (moderation actions/filters)

### v2.87.0
- Android app rebuilt on **Capacitor 7.6.9** (local server at the root of https://localhost — ends the WebViewAssetLoader asset-404 era that left the app "without CSS and without clicks" in v2.27–v2.43 and v2.84–v2.86.2)
- Complete bundled UI (webpack export, 5.5 MB) + production API data with Bearer session; native plugins (statusbar/device/network/inappbrowser/file + splash-screen) via the compatibility layer
- 🛟 **Hydration watchdog** in APKs: UI not booted at 7 s → in-app "Open web version" button + automatic report to /api/errors (remote diagnosis in the admin, with user-agent)
- Brand adaptive icons (5 densities) + dark splash; release signing via gradle with the same keystore secrets; android-build workflow rewritten (cap add → patch → cap sync → gradle)

### v2.86.2 — Real Android app: CSS + data + clicks working ✅
- Export with relative paths + fetch shim (API_BASE/Bearer) + WEBPACK instead of Turbopack — the Cordova WebView (`localhost/www`) now loads styles, hydrates React and navigates on click; validated in a `/www/` simulation

### v2.86.1 — Post thumbnail everywhere + Discord registration without error 50240 ✅
- Home, post page (SPA) and SSR `/b/[slug]` show the post thumbnail/cover; social shares have their image again (`/api/cover` → thumbnail fallback)
- «Register /lms commands» preserves the Discord Entry Point command (type 4) and has an individual POST fallback — error 50240 solved

### v2.86.0 — AI on Discord (/chat) + notifications/emails for every area ✅
- The SAME CarsaiBot as the site answers on Discord via `/chat` and `/lms chat` (shared engine, lesson RAG, real-time tools, 10/5 min cap)
- Internal notifications + automatic emails for instructor/partner/team (messages, comments, reviews, enrollments, certificates, courses, articles, assignments, quizzes, withdrawals); 18 Discord events; weekly digest also by email

### v2.85.0 — Discord v2: built-in bot + /lms + 8 new events ✅
- /lms commands answer from the site itself (Ed25519 interactions endpoint; deferred replies) — no external server; «Register /lms commands» button in the admin
- 14 notification types: + sign-ups, courses, reviews, tickets, reports, ads, withdrawals and weekly digest

### v2.84.0 — Reports + real APK + Linux ✅
- Report dialog now shows above the interstitial (z-[70]); insert error checked; Reports section always visible in admin; ad_reports RLS policies
- APK embeds the full UI again (static export + production API with Bearer) — real build, not a shell
- Linux: AppImage + .deb produced by the desktop-build workflow

### v2.83.0 — environment card layer ✅
- All 38 environments (+ Classic) get their own surface on cards/popovers/dialogs in BOTH modes — cards are lifted and tinted with the environment hue (root cause was --card = --background on dark looks); signature glows now exist in light mode too

### v2.82.1 — hotfix: dark palettes of environments preserved ✅
- Light identity rules now use :not(.dark) — dark Neon is back to its authentic cyan text and dark OLED no longer gets black-on-black text

### v2.82.0 — direct theme click, Settings pages and environment identity ✅
- Theme button opens the "Customize appearance" screen directly (no dropdown); new "Settings" page in student/instructor/partner (appearance + language + account + about) and an item in every area's account menu
- Environments now have their own visual identity: text/borders/primary in each environment's colour (cream, forest, cherry, sand, lavender, slate, light OLED, light neon) + signature card shadows/glows (neon, cyberpunk, bling, aurora, legacy, glass…) — no longer "all the same with a different background"

### v2.81.1 — theme dropdown reduced to a single option + responsive appearance screen ✅
- Header theme menu now has ONE option ("Customize appearance") — accent colors and environments no longer crammed into the dropdown
- Customization screen now mobile responsive: horizontal scroll eliminated (632→341px at 375px), mode/themes/accents/fonts all fit on screen; desktop untouched

### v2.81.0 — VIP: exclusive themes and fonts ✅
- 10 VIP environments (Aurora, Nord, Glass Dark, Moon, Obsidian, Neon, Cyberpunk, Bling, Blossom, Legacy) + 4 VIP fonts (Montserrat, Merriweather, Fira Code, JetBrains Mono) — 28 environments and 8 fonts stay free
- Crown + VIP chip in the selectors; non-VIP sees the "Become a VIP" dialog (→ premium page); expired VIP automatically restores the free choices
- Fixed duplication of oled/ocean/neon/sunset/mint in the environment list (38 unique)

### v2.80.0 — All xcoder themes + font manager (full logic) ✅
- +17 environments from carsaimz/xcoder (Acode Dark/Light, Glass, Glass Dark, Bump, Bling, Moon, Atticus, Tomyris, Menes, Obsidian, Ember, Dusk, Carbon, Sandstone, Blossom, Legacy) — 38 total; OLED/Ocean/Neon/Sunset/Mint with authentic palettes
- «Font» section = port of the xcoder fontManager: search, live preview, badges, target dialog (site/editors/both), add your own font (.ttf/.otf/.woff → IndexedDB) and delete with restore
- +3 mono fonts (Fira Code, JetBrains Mono, Roboto Mono) and environment search

### v2.79.0 — «Customize appearance» screen: fonts + 6 themes from xcoder/Acode (2026-10-02)
- [x] New full appearance screen in the theme selector: mode + 21 themes + 10 accents + 9 fonts — with cards and previews
- [x] 6 complete themes ported from carsaimz/xcoder (Acode fork): Xcoder, Aurora, Nord, Matcha, Mocha, Sakura (authentic darks + light companions) — they change background, cards, borders and text color
- [x] 8 new fonts (Inter, Roboto, Poppins, Montserrat, Nunito, Open Sans, Merriweather, Lora) applied site-wide and saved on the device; fix: the template's `--font-geist-sans` never existed — now there is a real system stack
- [x] Anti-flash: look and font applied before hydration; i18n 10 keys × 8 languages; bump 2.79.0 (27900); no schema change

### v2.78.0 — Coupons in 2 types: general and course-specific (2026-10-02)
- [x] "Coupon type" selector with 2 options: **General (all courses)** and **Specific course** (with a required course picker)
- [x] Simplified form: category/path selects leave the creation flow (old coupons with those restrictions remain valid on the server)
- [x] Coupon card always shows its type — "General", the course or the legacy label (category/path)
- [x] i18n: `ad.couponType*` + `ad.couponPickCourse` × 8 languages (32 entries); bump 2.78.0 (27800); no schema change

### v2.77.0 — Editable slugs for courses and posts (2026-10-02)
- [x] "Public address (slug)" field in the course editor (instructor), in the admin course edit dialog and in the posts dialog — with `/c/…` / `/b/…` preview and a warning that the shared link changes
- [x] No longer regenerates the slug on every save (before: title + random suffix on each save → the public link changed by itself); state syncs with the server's final slug
- [x] Server normalizes and guarantees uniqueness (suffix -2/-3 only on collision, excluding the row's own id); empty = generated from the title
- [x] i18n: `sl.label`/`sl.ph`/`sl.hint` × 8 languages (24 entries); bump 2.77.0 (27700); no schema change

### v2.76.3 — Search removed from authenticated areas (2026-10-02)
- [x] Search button (magnifier/⌘K) removed from the logged-in areas header (owner's request); header keeps theme · language · notifications · profile
- [x] Public site keeps its search untouched (offcanvas + `buttonless` CommandPalette); ⌘K and `/` shortcuts keep working there
- [x] bump 2.76.3 (27603); no schema change; no new i18n

### v2.76.2 — Buttons stack on phones: notifications + whole app (2026-10-02)
- [x] **Notifications page**: on mobile, title on top and buttons one per line (full width) — "Only unread", "Delete read", "Mark all as read"; from `sm:` they return to horizontal; details dialog likewise
- [x] **Whole app**: 46 button rows across 17 files with `flex-wrap` — fit = side by side (owner's exception); don't fit = move to the next line; desktop untouched (permanent detector scripts/find-button-rows.mjs)
- [x] Fixed-height `h-16` header and icon-only rows deliberately untouched (h-16 would clip wrapped content; icons always fit)
- [x] bump 2.76.2 (27602); no schema change; no new i18n

### v2.76.1 — Untranslated keys in the "Course guide" tab (2026-10-01)
- [x] **"docs.courses.t1/b1, t2/b2 without translations"**: the 2 sections of the courses tab never had dictionary entries → 4 keys × 8 languages = 32 entries created (what the guide shows + how to use it, with the page's real steps)
- [x] **Full verification**: all 238 keys of the /docs hub cross-checked in the 8 languages — no other missing (script scripts/audit-docs-keys.py)
- [x] **dynamic-key-audit now covers the docs.*** family (DOCS_TABS × indexes + tour + statics) — the hole cannot reopen
- [x] bump 2.76.1 (27601); no schema change

### v2.76.0 — "Mark as completed" works again + CarsaiBot «–» closes the window (2026-10-01)
- [x] **"duplicate key … lesson_progress_lesson_id_user_id_key" when marking completed (any lesson)**: the heartbeat creates the progress row when the lesson opens, but the /api/data upsert had no conflict target (PostgREST used the PK id → INSERT → violated the unique index (lesson_id,user_id)); it now conflicts on (lesson_id,user_id) — UPSERT_CONFLICTS on the server + body.conflict from the client; re-completing updates the row without error and gamification stays idempotent
- [x] **Chatbot «–» now CLOSES the window for good (owner's request, same as X)**: minimize removed — with a never-dragged window the height came from the h-[28rem] class and «–» left an empty shell (seemed broken)
- [x] bump 2.76.0 (27600); no schema change; no new i18n keys

### v2.75.1 — Hotfix: CarsaiBot window did not appear (fixed vs relative in Tailwind v4) (2026-10-01)
- [x] **"Fab drags now, but window doesn't appear"**: v2.74 put `fixed` AND `relative` on the same container; in Tailwind v4 `.relative` is emitted after `.fixed` → `position:relative` won and the window fell into the page flow (invisible); `relative` removed (fixed already anchors absolute children)
- [x] Resize always clamped (prevents saving negative w/h) + pointercancel ends drags
- [x] bump 2.75.1 (27501); no schema change

### v2.75 — Critical fix: missing subtitles column in DB + self-healing writes (2026-10-01)
- [x] **Trainer could not add a lesson (request: "column subtitles does not exist in lessons")**: the `subtitles jsonb` column (captions {lang,label,src}) was never created in Supabase → PGRST204 blocked ALL lesson creation/editing; schema.sql fixed (create + idempotent alters for subtitles/is_preview/scheduled_at/live_url/module_name) and "Schema version" marker → 2.75 — apply "Reparar schema" in the admin panel OR run download/carsai-lms-migracao-subtitles-aulas.sql
- [x] **Self-healing writes (defense in depth)**: if an insert/update/upsert includes a column missing in the DB, /api/data retries WITHOUT it instead of blocking (server log warning; original payload intact) — schema drift can never block users again
- [x] **Permanent column drift audit**: scripts/audit-schema-columns.py cross-checks /api/data ALLOWED (63 tables) against the real schema.sql (create + alters); first run caught this bug; now 0 missing
- [x] bump 2.75.0 (27500); NEW SCHEMA — "Reparar schema" needed for captions to persist (lessons can already be created without it, thanks to self-healing)

### v2.74 — Lote B: repositionable CarsaiBot + real-time tools (2026-10-01)
- [x] **Draggable floating button (request: "button covers other buttons on mobile")**: mouse+touch pointer events, edge magnet, persisted position, short tap still toggles
- [x] **Free chat window (request: "dragged, minimized and maximized freely")**: drag by header, 2 resize grips (min 280×320), minimize/maximize, persisted position+size; works on mobile; reclamped on rotation/resize
- [x] **Real-time tools with public APIs (no key)**: FX → MZN (open.er-api.com), weather by city (Open-Meteo + Nominatim), general knowledge (Wikipedia PT → DuckDuckGo fallback); intent-triggered, parallel, with timeouts, never break the chat; bot cites the source
- [x] 2 new quick suggestions (weather in Maputo / dollar in meticais); +6 cb.* keys ×8; i18n-check 0 missing (3088 PT)
- [x] bump 2.74.0 (27400); no schema change

### v2.73 — Lote A (1st of the 3rd generation): full dynamic key audit + social notifications (2026-10-01)
- [x] **Dynamic keys without translation (request: "there are still keys without translations, e.g. nf.type.friend_request")**: new permanent script `scripts/dynamic-key-audit.ts` cross-checks ALL dynamic t(`…`) families (nf.type/lty/mt.type_/shop.shape_/rarity_/kind_/anim_/wd.kind_/r./s./st./lv.) against the REAL values emitted by the code; 5 missing keys fixed ×8 languages: `nf.type.friend_request`, `nf.type.friend_accepted`, `nf.type.group` (social module), `r.partner` (partner conversations), `s.confirmed` (confirmed payments/donations)
- [x] **Social badges with own color**: friend requests (sky blue) and groups (indigo) in the notification panel
- [x] **"Unread only" filter** in the inbox (student/trainer/admin) with a dedicated "All caught up" empty state
- [x] i18n: +7 keys × 8 languages (56 entries); i18n-check 0 missing (3082 PT); key-usage-check 0 missing; dynamic audit 0 missing
- [x] bump 2.73.0 (27300); no schema change

### v2.72 — Lote Z (último da 2.ª geração): leitura offline na PWA + limpeza forçada de cache antigo (2026-10-01)
- [x] **Modo leitura offline (backlog)**: aulas de TEXTO guardáveis no dispositivo — botão «Guardar offline» na aula (student.tsx, localStorage `carsai-offline-lessons`, máx. 20 aulas com guarda de tamanho); nova página «Leitura offline» na área do estudante (student/offline) com lista, contagem, leitor do conteúdo guardado e remoção; faixa âmbar «Sem ligação» no cabeçalho das áreas a apontar para as aulas guardadas; offline.html menciona as aulas guardadas
- [x] **Cache do service worker v2 → v3**: ao actualizar, TODAS as páginas antigas em cache são APAGADAS no dispositivo (resposta à queixa "as imagens preview ainda aparecem": o que persistia era a cache PWA no telemóvel, não o repositório nem o ambiente — ambos verificados limpos, zero imagens)
- [x] i18n: +11 chaves `off.*` × 8 línguas (0 em falta)
- [x] bump 2.72.0 (27200); sem schema novo

### v2.71 — Lote Y (2nd generation): tables in lessons stop stretching the page + ongoing nf.* key audit (2026-10-01)
- [x] **Tables in text/HTML lessons (request: "when they have something like a table it ends up stretching the page")**: RichContent now wraps every `<table>` in a `.table-wrap` with horizontal scroll (`max-width: 100%`) — the table scrolls WITHIN its block instead of pushing the layout; images/videos/iframes capped at 100% width, word-breaking cells; applies to lessons, assignment descriptions, materials and public previews
- [x] **Missing nf.* keys (request: "the keys issue is still ongoing, I saw some with nf.*")**: full notification audit — the `error` type (rejected withdrawals) had no dictionary entry and rendered raw ("nf.type.error"); added `nf.type.error` ×8 languages + its own red badge in the student panel; static check (key-usage-check): 2463 unique usages, 0 missing; 95 dynamic `t(\`…\`)` usages with families covered
- [x] bump 2.71.0 (27100); no new schema

### v2.70 — App: header no longer cut off by the status bar (2026-10-01)
- [x] **Root cause fixed (request: "app cuts the header, header only shows a little, as if it were behind the status bar")**: config.xml had no StatusBar preferences — the plugin defaults to `overlaysWebView=true` and the WebView drew BEHIND the status bar (edge-to-edge on Android 15/SDK 35); now `StatusBarOverlaysWebView=false` + `#1c1917` background + light icons — the WebView starts BELOW the bar
- [x] **Immediate web fix (no new APK needed)**: `viewportFit: "cover"` + `pt-[env(safe-area-inset-top)]` on both headers (public and areas) — since the app loads the web platform, the deploy already fixes existing APKs; desktop unchanged (inset 0)
- [x] **Status bar follows the theme**: native bridge applies light icons/dark background on the dark theme and dark icons/light background on light (reacts to theme switches)
- [x] bump 2.70.0 (27000); no new schema, no new i18n keys

### v2.69 — Lote X (2nd generation) complete: per-course student CSV, documentation search, panel tutorial tip, partner playbook PDF and i18n KEY AUDIT (2026-09-30)
- [x] **Per-course enrolment/progress export (X-1)**: new `instructor_course_students` op (owner/admin only) with student, email, enrolment, progress, completion, quizzes, best score and certificate (serial); per-course "CSV" button in the instructor report
- [x] **Documentation search (X-2)**: /docs hub with accent-insensitive search across ALL titles and bodies of the 97 sections (active language); clickable results scroll to the section; `docs-sec-<guide>-<n>` anchors with hash deep-linking
- [x] **Documentation widgets on the dashboard (X-3)**: instructors with no courses see a welcome card shortcutting to the "Create your first course" tutorial (opened by anchor); dismissible (localStorage)
- [x] **Dynamic course sitemap (X-4)**: already live since v2.8/v2.21 — `/sitemap.xml` includes every published course (`/c/<slug>` + `/course/<slug>`) with images and hreflang; item closed in this pass
- [x] **Partner playbook PDF (X-5)**: a "Playbook (PDF)" card on the partner dashboard opens a printable page with the 12 partner-guide sections ×8 languages, generation date and "Save as PDF"
- [x] **i18n key audit (request: "check keys, mainly in notifications")**: new `scripts/key-usage-check.ts` crosses every `t('…')` key used in code with the dictionary — found and fixed `nf.type.digest/ads/totp/profiles/mention/calendar` (notification badges rendered raw text) and `ads.format`; dynamic families (s.*, r.*, shop.kind_*, th.look_*, wd.kind_*, st.*, lv.*, lty.*) 100% covered; +27 keys ×8 (3063 PT, 0 missing)
- [x] bump 2.69.0 (26900), no schema changes

### v2.68 — Lote W (2nd generation) complete: interstitial duration, project team, searchable FAQ and exhaustive documentation (2026-09-30)
- [x] **Interstitial duration (W-1)**: the close button (and backdrop) only appears at the END of the countdown — "Close in {n}s" chip with `aria-live`; per-ad `ads.close_after` (default 10 s, 0 = immediate, 10–15 s recommended); "Seconds until close" field in the admin AND partner editors
- [x] **Project team (W-2)**: `team_members` table (name, role, bio, photo, e-mail, website, LinkedIn, GitHub, X, Instagram, order, visible) with RLS; admin CRUD ("Project team") with photo upload; TEAM section on the About page with cards and social buttons (hidden when empty)
- [x] **Searchable FAQ (W-3)**: public /faq page with 21 questions × 7 categories (account, courses, payments/VIP, certificates, community, partners, apps/security/support); accent-insensitive search in the active language, chips with counts, accordion, support CTA; footer + sidebar + sitemap + SEO meta
- [x] **Exhaustive documentation**: 72 → 97 sections — platform +5, student +4, instructor +5, institutional +2, sponsor +2, partner +2, donations +1, tools +1, features +3; full tutorials (calendar/WebCal, notebook/Q&A, syllabi/modules, backup/duplication, organisation, sponsor, first ad, donating, study flow) with numbered steps
- [x] **FIX AuthPage**: three corrupted `useState` declarations (`const ode, setMode]`, `const faStep`, `const faCode`) restored — the build passes again
- [x] **Hygiene**: accidental logs `3111`/`3222` removed from git; legacy local `upload/` folder cleaned — repository with ZERO preview images (verified across all branches)
- [x] i18n: +87 keys × 8 languages (docs ×50, team ×17, FAQ ×16, ads ×3, n.faq) + FAQ content in `faq-data.ts` — 0 missing

### v2.67 — Lote V (2nd generation) complete: monthly report by e-mail, category checkboxes, A/B in the admin, per-course guide and documentation tour + DEEP documentation with tutorials (2026-09-30)
- [x] **Monthly partner report by e-mail (V-1)**: `?mode=monthly` cron (1st, 07:30 UTC) covering the complete previous month; SMTP e-mail with the full month table (per ad + TOTAL + simulated CPM 50 MT value); new "Monthly (month summary only)" preference in the partner panel
- [x] **Visual multi-select for categories (V-2)**: checkbox grid in the partner AND admin editors (besides the chips); `ad_stats` returns `target_categories` and the partner/admin RANKING shows each ad's target categories
- [x] **A/B significance in the admin (V-3)**: significance badges (p < 0.05, ≥ 100 impressions per variant) now appear in the admin view — letters, CTR, winner crown and green/gray dot per variant
- [x] **Per-course guide in /docs (V-4)**: new tab with a LIVE catalogue list — expandable card per course (description, instructor, level, workload, lessons, students, rating, price, verifiable certificate) + "View course" button
- [x] **Guided documentation tour (V-5)**: 5 steps with card highlight on the hub (platform → student → instructor → partner → features), floating card and Skip; stored in localStorage
- [x] **Deep documentation**: the 9 guides grow to 5-10 sections (52 total) with step-by-step tutorials (create account, enrol, certificate, create a course, organisation, sponsor, partner plans/formats/targeting/A-B/moderation); every TOOL documented; VIP benefits, donations, messages, gamification, apps, security; multi-line bodies become numbered steps (`DocsBody`)
- [x] i18n: +98 keys × 8 languages — 0 missing (2949 PT keys)

### v2.65 — Lote T complete: device targeting, monthly partner report, segmented preview, banner/native cap and public verification with course data (2026-09-30)
- [x] **Device targeting (T-1)**: `ads.target_device` (empty = all, `native` = Android app only via Cordova, `web` = browser only); the AdSlot detects the platform and filters; "Device" selector in the partner and admin editors
- [x] **Monthly partner report in PDF (T-2)**: card with a picker for the last 6 months; `ad_stats` accepts `payload.month` and returns the month's daily series + totals + per-ad ranking (`ad_stats_daily`); daily chart + CTR + simulated value (CPM 50 MT); "Print / Save PDF" prints only the report area
- [x] **Segmented preview (T-3)**: before submitting, partner/admin simulate what a visitor sees (language/country/device, with ANY); new `matchesSim` mirrors the AdSlot rules; green "WOULD see" / amber "would NOT" verdict
- [x] **Frequency cap for banner/native too (T-4)**: `frequency_cap` now applies to the ad's own format — banner/native count impressions/day on-device and leave the rotation at the cap; interstitial keeps session+daily gating; normalisation: legacy default (3) of banner/native → 0 and the column default becomes 0 (opt-in)
- [x] **Public verification with course data (T-5)**: opt-in "Show workload and grade on public verification" in both course editors (instructor + admin); `/verify/<serial>` shows the workload (declared hours) and the final grade (best-attempt quiz average) only when opted in
- [x] **Repo without preview images**: the 12 old dependabot branches that still carried the 38 images no longer exist — main and all remaining branches have ZERO preview images
- [x] i18n: 22 new keys × 8 languages + 2 updated values (freqCap) — 0 missing (2756 PT keys)

### v2.64 — Lote S complete: ad targeting, interstitial cap, CSV export, multi-variant A/B and course certificate with QR (2026-09-29)
- [x] **Ad targeting by language/country (S-1)**: `ads.target_langs`/`target_countries` (empty = everyone); AdSlot cross-checks the interface language and the visitor's country (`/api/geo` → `x-vercel-ip-country`, session-cached); unknown country only sees ads without a country filter; fields in the partner and admin editors
- [x] **Interstitial frequency cap (S-2)**: `ads.frequency_cap` (default 3, 0 = unlimited) — at most N per user/day, counted on-device per ad+day (AdSense-style breather); field in the editor
- [x] **CSV export (S-3)**: partner exports the daily series and the ranking (with variants); admin exports the full ad list (impressions, clicks, CTR, goal, winner, targeting); UTF-8 BOM + `;` for Excel
- [x] **Multi-variant A/B (S-4)**: up to 4 variants (B…E) with content/link/weight + creative A weight; distribution follows the weight sum; per-variant tracking 0–19; ranking with A/B/C… letters and "Declare winner" (AdSlot then always serves the winner, clearable)
- [x] **Course certificate with QR in the PDF (S-5)**: "Download PDF" opens `/certificate/course/<serial>` (A4 landscape, verifiable QR → `/verify/<serial>`) instead of printing the whole page; public route
- [x] i18n: 22 new keys × 8 languages — 0 missing (2734 PT keys)

### v2.63 — Lote R complete + Repair schema fetches from the repo + analytics charts fixed (2026-09-29)
- [x] **Repair schema fetches from the REPO**: `apply_schema` now tries the GitHub `supabase/schema.sql` FIRST (main branch; optional `GITHUB_TOKEN`; `SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH` configurable) and only falls back to the deploy bundle — the applied schema can no longer be stale; the response and the Admin → DB card show the SOURCE and VERSION ("From the repository (GitHub) · v2.63") and the new `schema_info` op reports the state without writing
- [x] **Analytics charts fixed ("não vejo gráficos")**: the `analytics` op used `Promise.all` over 10 tables — ONE missing table killed ALL charts; now each query fails in isolation and the page shows the real cause
- [x] **Partner report preference (R-1)**: Daily (and weekly) / Weekly only / Off in `user_prefs.ad_report_freq`, honoured by the cron (compatible without a row) + `skipped_prefs` counter
- [x] **Simulated receipt/invoice (R-2)**: per ad (impressions, clicks, CTR, simulated value = impressions ÷ 1000 × 50 MZN CPM) with "Print / Save PDF" (dedicated print CSS); clear note: NOTHING is charged
- [x] **A/B creative testing (R-3)**: creative B (content + link) in the partner/admin editors; AdSlot alternates 50/50; per-variant counts in `ads.variant_stats` (server-only); ranking with A/B rows (per-variant CTR)
- [x] **Report filters/pagination (R-4)**: status (all/open/resolved) × reason + counter + "Show more" (20 per page, `count: 'exact'`)
- [x] **Ads in the native app (R-5)**: links open in the system browser via the Cordova InAppBrowser (`openAdLink`)
- [x] **Silent fixes**: the `ad_report`/`ad_report_action`/`ad_stats` ops read the payload AFTER the ALLOWED filter — `ad_id`/`reason`/`report_id`/`action`/`period` were stripped (reporting always answered 400; the ranking period filter was ignored); the `user_prefs` upsert only writes what comes in the request (no longer clobbers the digest) and SELECT returns only the caller's rows
- [x] i18n: 27 new keys × 8 languages — 0 missing


### v2.60 — Lote O complete + AdSense-like ads (formats + new placements + VIP exemption) + partner plans (2026-09-29)
- [x] **Message attachments (DM + groups)**: paperclip in the composer accepts images and files (pdf/office/zip/txt/csv); images are downscaled client-side (max edge 1280 px, JPEG 0.75) and sent as data-URLs (zero storage infra, ~1.5 MB guard with a clear toast); bubbles render image thumbnails (open/download) and 📄 file chips with name + size + download; the server validates everything (`data:` prefix, ≤1.9 MB, name/type/size caps) and only allows an empty body WITH an attachment; list previews show "📎 name"
- [x] **Reply with quote (DM + groups)**: "Reply" on bubble hover; quoted bar above the composer (sender + snippet, cancellable); the sent bubble carries the quote box (sender + 90-char snippet or 📎) and clicking it smooth-scrolls to the original with an amber highlight; the server confirms the quoted message belongs to the SAME conversation/group
- [x] **Course duplication with progress feedback**: step dialog (course → modules → lessons → quizzes), real per-phase counts, determinate progress when the total is known, "Copy done · n lessons" summary and auto-close; lessons now copy BEFORE quizzes (quiz_id relinked via title→new-id map); disabled "Copy enrollments (coming soon)" checkbox
- [x] **Reorder whole modules**: module headers get a drag handle — drop A onto B and ALL its lessons move together (instant UI + new `reorder_modules` server op recomputing `sort_order` per module; unmoduled lessons stay last; idempotent)
- [x] **Podium history by category**: category filter in the public section (deep-link `?cat=<id>` supported) and every in-app category podium card links to its public history
- [x] **AdSense-like ads — formats**: new `format` column — `banner` (horizontal strip, default/legacy), `native` (in-feed card "Sponsored content", clickable) and `interstitial` (full-screen overlay opening ~2.5 s after entering an area, once per session per placement, close via X/backdrop); the content engine (html/js/text/image/video) is unchanged
- [x] **New ad placements**: `blog_between_posts` (every 4 posts), `blog_in_post` (between paragraphs, after the 2nd and 5th) and `courses_between` (full-width slot every 9 course cards); the admin editor exposes format + all 10 placements
- [x] **VIP sees NO ads**: AdSlot renders nothing for VIP in ALL placements and formats (including interstitials); "No ads (clean experience)" is now the FIRST premium benefit
- [x] **Real ad tracking**: `ad_impression`/`ad_click` server ops (session-optional, sanity-clamped) — the impressions/clicks columns were never incremented before
- [x] **Partner plans aligned with formats**: free (banner × blog slots), basic (+native, +post-paragraph/courses_top/home_top), premium (+interstitial, +dashboards/home_mid/home_bottom); out-of-plan options disabled with a tooltip and an "Included in your plan" card; partner ads still go to moderation (created_by + pending)
- [x] Hygiene: +33 i18n keys × 8 languages — i18n-check 0 missing; idempotent schema: `reply_to` + attachments (messages/group_messages), `ads.format` + own constraint and 3 new placements — run Repair schema 1× after the deploy

### v2.59 — Lote N: unread + search in messages · per-lesson watch time · full modules · podium history + FIX "Repair schema" (2026-09-28)
- [x] **FIX "Repair schema" returned "Invalid response"**: the ~750 KB `schema.sql` ran as ONE `client.query()` — any failure (connect, SQL, Vercel timeout) escaped the handler → plain-text error in the browser; it now executes STATEMENT BY STATEMENT (dollar-quoted `$$` blocks respected), ignores "already exists" (idempotent repair), returns a report (applied/skipped/failed + first 5 errors) and ALWAYS answers JSON with the real cause; the repair card shows the report and `client.ts` no longer swallows non-JSON responses (shows the HTTP status or the real body)
- [x] **Messages: unread counts + search**: WhatsApp-green badge per conversation with unread received messages (`conversations_full.unread`); opening a chat (or receiving while open) marks them read via a server-controlled `messages.update` path (forces sender ≠ me, `read_at IS NULL` and membership); debounced search — filters contacts and, from 2 characters, `chat_search` (full-text over MY conversations, top 30) with clickable results; an open chat filters its bubbles with an "n shown" chip
- [x] **Per-lesson stats**: a 30 s player heartbeat (only while the tab is visible) adds to `lesson_progress.time_spent` (new column, seconds — "Repair schema" creates it); instructor reports show per lesson: Started, Completions, Drop-off % and Avg. time (also in the CSV)
- [x] **Full modules**: lessons are DRAGGABLE in the editor — drop on a module header to move, drop on the "no module" zone to remove (toast + instant UI); summed duration in the header ("4 · 95 min"); per-module progress in the player ("2/5")
- [x] **PUBLIC podium history**: a section on the ranking page with a selector of ALL closed periods (months + years) and per-category cards with the 3 medallists; reuses the public `category_champions` view — zero schema changes

### v2.58 — Lote M: every area gets its OWN messages page (WhatsApp style, with groups) + notification details (2026-09-28)
- [x] **Three distinct messages pages**: `student/messages` → `StudentMessages`, `instructor/messages` → `InstructorMessages`, `admin/messages` → `AdminMessages` — a shared WhatsApp-style core (`chat-core.tsx`) with per-area identity (test ids, role-aware headings, server-validated contact rules); the old "universally student" page is gone
- [x] **WhatsApp-style layout**: list with avatars/last-message/timestamps, bubbles with HH:MM time and sender names inside groups, day separators (Today / Yesterday / date), mobile back button, auto-scroll and polling (4/5/6 s); deep-links `?c=<conversation>` and now `?g=<group>` kept
- [x] **Groups inside Messages**: a "Groups" tab lists your Social study groups — chat, member sheet (add via search / remove / leave) and "New group" right there (instructor/admin/VIP rules intact, VIP error surfaced); ZERO schema changes (reuses `study_groups`/`group_members`/`group_messages`/`group_candidates`)
- [x] **Moderation as a 3rd tab (admin)**: every conversation (`conversations_admin`) read-only with per-message delete on hover and a delete-conversation button — the old `MessagesAdmin` powers now one tab away; the admin chats AND moderates on the same page
- [x] **Read the details of a sent notification (admin)**: clicking a Sent row opens a dialog with the FULL message, recipient (name/e-mail or everyone), sender, deep-link target, channel status with timestamps (in-app/email/push or "not sent") and the exact sent date
- [x] Hygiene: +20 i18n keys × 8 languages — i18n-check 0 missing; NO schema changes (nothing to repair in this version)

### v2.57 — role-aware messages (owner bug) + one-click course duplication (2026-09-28)
- [x] **Fix: the messages page is no longer "universally student"**: the new-conversation dialog had the hardcoded title "Talk to the instructor" for EVERY role — students now see "Talk to the instructor", instructors see "Talk to my students" and admins see "New conversation"
- [x] **Admins can now START conversations**: since v2.19 the server rejected admins and the contacts view had no admin branch — the owner (who often IS the instructor) saw an empty list topped by the STUDENT empty-state text demanding a course enrollment; `chat_contacts` now lists every user for admins (capped at 300) and `/api/data` lets the moderation team message anyone; the instructor empty state was rewritten without the enrollment-gate wording
- [x] **One-click course duplication (Z-1)**: a button on every "My Courses" card — copies meta, thumbnail, price, level and language into a NEW DRAFT plus every lesson in order (modules, subtitles, embedded PDFs, free/preview flags), quizzes with questions and assignments with rubrics/deadlines; reuses the Y-4 JSON backup mechanics server-side; the single free-preview flag is respected
- [x] Hygiene: +6 i18n keys ×8 languages + updated instructor empty-state text ×8 — i18n-check 0 missing, usage audit 0; NO schema changes (nothing to repair in this version)

### v2.56 — Lote Y complete: modules in the LMS, annual podium, cohort challenges, course backup as JSON (2026-09-28)
- [x] **Modules in the LMS (Y-1, completes X-4)**: lessons gain a "Module" field (free label) — the editor groups the list under module headers (visual only; playback order untouched), the student player shows the headers in the curriculum and syllabus import now APPLIES headings: "Module 3: Databases" names the module grouping the lessons that follow, with the draft showing "{n} lessons in {m} modules"
- [x] **ANNUAL category podium (Y-2)**: besides the monthly one — a January-to-December race closed with `?mode=annual` (period 'YYYY', dedicated `cat_champ_year` badge for the 1st place, own notifications); Jan 1 cron + manual "Close previous year" button in the admin; the podium period selector labels years
- [x] **Cohort weekly challenges (Y-3)**: a "Weekly cohort challenge" card in the institution area — lessons completed since Monday per cohort (sub-account cohorts) with ranking, medals, bars, active members and each cohort's weekly leader; computed server-side (owner sees their institution, admin can query another)
- [x] **Course backup as JSON (Y-4)**: "JSON backup" and "Import backup" buttons in the editor — exports lessons (content, video, modules, subtitles, preview/free flags), quizzes with questions and assignments with rubrics/deadlines into one file; import recreates everything into the CURRENT course (quizzes → lessons with modules and links → assignments) — duplicate courses and share between instructors
- [x] FIX: the single-preview flag (`is_preview`) was silently dropped on save since v2.40 (missing from the `/api/data` whitelist) — the chosen preview persists again
- [x] Hygiene: schema v2.56 (`lessons.module_name` + `cat_champ_year` badge), annual cron in vercel.json, +20 i18n keys ×8 languages — i18n-check 0 missing

### v2.55 — Lote X complete: WebCal token revocation, digest preview, ⌘K in notes, syllabus modules, instructor calendar (2026-09-27)
- [x] **WebCal token revocation (X-1)**: a "WebCal calendar" card in the profile (all areas) — "Copy WebCal URL" and "Generate new token" (`/api/ics?reset=1`, rotation requires a session; token holders cannot rotate it); confirmation dialog before revoking and a warning that the old URL dies
- [x] **Digest preview (X-2)**: a "Preview digest" card in Admin → Email — search the user and see EXACTLY the digest they would receive (student + instructor, with the current preference); the `?preview=` mode reuses the SAME composition functions as the real send (refactored into shared helpers) and never sends anything; requires a real admin session even without CRON_SECRET
- [x] **⌘K searches the notebook (X-3)**: the global search also finds what is INSIDE the user's own notes (server-side `user_id` filter + ilike) with a snippet and a straight jump to the lesson
- [x] **Syllabus module headings (X-4, partial)**: lines that are ONLY "Module 1" / "Unidad 2" / "Capítulo 3" no longer become lessons — the draft shows "{m} module headings ignored"; a heading with real text ("Module 3: Databases") stays as a lesson; full grouping awaits modules in the LMS (Lote Y)
- [x] **Instructor calendar in the subscription (X-5)**: the .ics/WebCal feed also includes live lessons and deadlines of the courses the user TEACHES (union with enrollments) — an instructor subscribes once and gets the whole schedule in Google/Apple/Outlook
- [x] Hygiene: NO schema changes (nothing to repair in this version), +15 i18n keys ×8 languages — i18n-check 0 missing, usage audit 0

### v2.54 — Lote W complete: WebCal, AI-free syllabus import, notebook export, digest preference (2026-09-26)
- [x] **WebCal subscription (W-1)**: "Copy WebCal URL" in the calendar — personal-token URL (`/api/ics?token=…`) so Google/Apple Calendar sync on their own; DB-generated token handed only to its owner (`?info=1`), revocable in `user_prefs`
- [x] **AI-free syllabus import (W-2)**: paste the plan (1 lesson/line) → numbering and bullets stripped → draft with "{n} lessons detected" → create the lessons in order
- [x] **Notebook export (W-3)**: MD/CSV buttons in the student notebook — every note of the course with lesson title and date (CSV with BOM)
- [x] **Digest preference (W-4)**: "Automatic digest" card in the profile with Weekly/Monthly/Off stored in `user_prefs`; weekly cron serves 'weekly', the new monthly run (1st, `?mode=monthly`) serves 'monthly', 'off' never receives
- [x] Hygiene: schema v2.54 (`user_prefs` with `ics_token` + `digest_freq`, owner RLS), /api/ics ×3 modes, /api/data user_prefs, monthly cron in vercel.json, +14 i18n keys ×8 languages — i18n-check 0 missing

### v2.53 — Lote V complete: instructor digest, weekly study goal, shop bundles & gifts, PDF reports (2026-09-26)
- [x] **Instructor weekly digest (V-1)**: the Monday cron now also builds a summary for each instructor — new enrollments of the week, unanswered questions (with excerpt) and 👍/👎 ratings received; internal notification with its own dedupe key (`idigest_…`), best-effort push and email only with SMTP; an instructor who also studies gets both digests; the admin manual button shows instructor numbers in a 2nd toast
- [x] **Weekly study goal (V-2)**: the student sets how many lessons to complete per week (1–70) and the dashboard shows this week's progress (since Monday 00:00) with a bar and celebration on completion; `study_goals` table (own-row upsert, server-side validation)
- [x] **Discount bundles in the shop (V-3)**: admin creates bundles of 2+ non-VIP cosmetics for a single price below the sum; "Bundles" section in the shop with included items (owned ones struck through) and savings; the server only charges for missing items (rollback on failure); full CRUD in the shop manager
- [x] **Automatic milestone gifts (V-3)**: items with `gift_trigger` enter the inventory FREE — `first_certificate` via a TRIGGER on `certificates` (catches every issuance path) and `streak_30` inside `touch_streak`; idempotent, with a "🎁 Gift unlocked!" notification
- [x] **Instructor reports as PDF (V-4)**: a "PDF version" button opens `/reports/print` — a printable page with the CARSAI ACADEMY header, 4-number summary and the 3 tables (retention with satisfaction, quizzes, lessons); "Print / Save PDF" uses the browser dialog
- [x] Hygiene: schema v2.53 (`study_goals`, `shop_bundles`, `gift_trigger`, `grant_milestone_gift` RPC, `trg_cert_gift` trigger), `study_week`/`shop_bundles` views, `purchase_bundle` on `/api/shop`, +22 i18n keys ×8 languages — i18n-check 0 missing, usage audit 0

### v2.52 — Lote U complete: calendar .ics, 👍/👎 lesson rating, study heatmap, push on the weekly digest (2026-09-26)
- [x] **Export the calendar as .ics (U-1)**: "Add to calendar (.ics)" button on the student calendar — the server generates an iCalendar file (RFC 5545) with assignment deadlines and live lessons of enrolled courses (−35 d → +210 d), 1-hour alarm and deep-link to the lesson/assignment; opens in Google/Apple/Outlook with no external credentials
- [x] **Quick lesson rating (U-3)**: 👍/👎 in the player (between content and Q&A) — a 2nd click removes the vote, clicking the other one switches it (one row per lesson/user, server-validated with mandatory enrolment); satisfaction (% of 👍) in the instructor reports per lesson and per course, included in the CSVs
- [x] **Study heatmap (U-4)**: card on the student dashboard with the last 35 days in a GitHub-style grid (4 orange intensities), "{n} active days in the last 35" and legend — computed server-side from `lesson_progress.completed_at` (`study_heatmap` view)
- [x] **Push on the weekly digest (U-2)**: the weekly summary also goes out via push (VAPID + FCM) right after the in-app notification — best-effort, with a `pushed` count in the response
- [x] Hygiene: schema v2.52 (`lesson_ratings` with unique(lesson_id,user_id) + owner RLS), `lesson_ratings_summary`/`study_heatmap` views, `/api/ics` route, +10 i18n keys ×8 languages — i18n-check 0 missing, usage audit 0

### v2.51 — Lote T complete + backlog: PWA offline, Q&A moderation, path-certificate PDF, calendar reminders, weekly digest, institutional sub-accounts, shop inventory, monthly podium, CarsaiBot in Q&A (2026-09-26)
- [x] **PWA offline shell (T-1)**: service worker caching visited pages (3 s SWR) + `/offline.html` fallback; cache-first statics; `/api/` never cached; registered site-wide (skips Cordova)
- [x] **Q&A moderation (T-2)**: `admin/qa` with tabs (all/unanswered/answered/hidden), search, hide/show (`hidden` column), single and bulk delete
- [x] **Path certificate PDF (T-3)**: dedicated print page `certificate/path/<serial>` (landscape A4, QR + serial + verification URL)
- [x] **Calendar notifications (T-4)**: hourly cron + lazy trigger when the calendar opens + admin manual button; idempotent "Today" / "1 hour left" (`dedupe_key`) with push
- [x] **Weekly digest (T-5)**: Mondays 08:00 cron + admin manual button; always an in-app notification (ISO-week dedupe), email only with SMTP (honest `smtp_not_configured` status)
- [x] **Institutional sub-accounts (B-1)**: create students single/bulk, cohort grouping, activate/suspend, resend invite, delete — new "Student accounts" panel in the organisation area
- [x] **Shop inventory (B-2)**: limited stock (left/sold out, 409), seasonal collections with deadline (410) and collection filter
- [x] **Monthly category badges (B-3)**: top-3 podium per category (day-1 cron + "Close previous month" button), winner notifications, `cat_champ` badge for 1st place
- [x] **CarsaiBot in Q&A (B-5)**: answer suggestion via course-material RAG (`knowledge_chunks` + AI), approved by the instructor before publishing
- [x] **Hygiene and quality**: 38 preview images removed from the repo; i18n auditor fixed (it only scanned the 1st key per line) and 65 missing keys detected + added ×8 languages; 5 TypeScript errors from the batch repaired

### v2.50 — Batch S complete + partial backlog + translation audit (2026-09-26)
- [x] **Per-lesson Q&A**: "Lesson Q&A" panel in the classroom (enrolled student asks, course owner/admin answers in the lesson manager), unanswered highlighted, automatic two-way notifications, authors can delete their own unanswered question (new `lesson_qa` table)
- [x] **Student notebook**: private per-lesson notes with autosave + search across course notes with a jump to the lesson (new `lesson_notes` table, owner-only)
- [x] **Student calendar**: month view at `student/calendar` with assignment deadlines and live lessons, today highlighted, day list with direct jump
- [x] **Instructor reports**: `instructor/reports` with per-course retention, quiz results and most-completed lessons — all exportable as CSV
- [x] **QR certificates → `/verify/<serial>`**: clean deep link in course and path certificate QRs; issued path certificates now show a QR on the card too
- [x] **Path coupons**: path-restricted coupon in the admin, applied to the path certificate with a server-validated discount; 100% issues instantly
- [x] **Unified global search**: ⌘K searches courses, paths, posts and lessons (title + content via `knowledge_chunks`) with snippets
- [x] **"Next course" recommendation**: dashboard card when no course is in progress (path → category → featured)
- [x] **Ranking by category**: top 50 per category on `/ranking` (100 × courses + 10 × lessons completed)
- [x] **Translations audited**: 7 keys from v2.47 that carried PT/EN/ES values in the FR/DE/AR/SW/ZH sections restored to the correct translations; i18n-check 0 missing ×8 languages; usage audit: 0 used-but-undefined keys

### v2.49 — instructor-declared workload + improved player (closes the old roadmap) (2026-09-25)
- [x] **Workload by the instructor**: the instructor course form gains a "Workload (hours)" field (previously admin-only; sent in the payload and used platform-wide)
- [x] **Improved video player (closes the last P2 item)**: direct video gets its own control bar — ±10 s skip, 0.75×–2× speed (applied to the element), PiP mini-window and fullscreen; YouTube keeps its native controls; i18n +4 keys ×8

### v2.48 — real course duration + workload (owner report: "path duration doesn't match the course page — there's a course with only 8 mins") (2026-09-25)
- [x] **Root cause**: the `courses.duration` field was read THREE ways — admin editor "(min)", course page "h", path treated it as minutes → an 8 h course appeared as "8 min"
- [x] **Duration ≠ workload**: DURATION = real content time, computed from the sum of lessons (identical everywhere); WORKLOAD = declared hours by instructor/admin (existing field, label corrected to "Workload (hours)")
- [x] Course page: "Duration" computed from lessons + separate "Workload: Xh"; path: real duration per course and total, + total workload; `paths_public` view returns `lesson_min`/`total_lesson_min`
- [x] Theme (owner decision): the look not changing text colour was deemed acceptable — "we can leave it as is" (no change)

### v2.47 — batch R complete: global responsiveness, continue on top, global progress, auto-advance, +9 themes, achievements filters (2026-09-25)
- [x] **Learning path detail image broke responsiveness (owner report)** — root cause: pages as flex items with `mx-auto` get `fit-content` width (min-content 450px > 390px screen); the route wrapper now forces `w-full` on ALL pages (scrollWidth 450→390, verified in production)
- [x] **"Continue" at the top of the student dashboard** (R-1) + **global progress** across all enrolments (R-3)
- [x] **Classroom**: auto-advance to the next lesson after completing + "Lesson complete" chip in the done state (R-2; the false "No permission" on completion was already fixed in v2.43 with server-side recalculation)
- [x] **+5 accents (Rose/Gold/Teal/Sky/Magenta) + 4 looks (Sand/Lavender/Mint/Slate)** with light/dark variants (R-6)
- [x] **Achievements: All/Earned/Locked tabs** with counts (R-9)
- [x] Batch R items shipped earlier: path enrolment button on mobile (R-4, v2.45), password reset email + admin sets password (R-5, v2.43), instructors page with stats (R-7, v2.43), blog thumbnail+category (R-8, v2.43)

### v2.40 — profile covers (shop + VIP upload), related courses, true single preview, course page responsiveness (2026-09-23)
- [x] **Profile cover/banner**: new `cover` kind in the shop (4 starter gradient covers + admin creation with image/GIF or gradient); **regular users pick/buy in the shop**; **active VIPs, verified instructors and admins upload their own image or GIF** (up to 1.5 MB, GIF keeps animation) from profile editing; cover on the identity card (all areas) and the public profile /u/; enforced by SQL trigger (`enforce_cover_upload`)
- [x] **Related courses below the course**: up to 4 cards — same PATH first, then same CATEGORY — computed server-side in course_detail
- [x] **True single preview**: lesson flagged `is_preview` in the editor (own switch, now separate from "Free") or, when unflagged, the FIRST lesson; free lessons stopped becoming automatic previews; migration preserves courses with a single free lesson
- [x] **Course page responsiveness**: base `grid-cols-1` + `min-w-0` columns + `flex-wrap` curriculum — no more horizontal scroll on phones (489px→390px); public profile /u/ with its own side padding
- [x] **Hero logos fill the circle**: `object-cover` with no padding (no more "squares inside circles")
- [x] **Fix**: equipping one cosmetic unequipped the other kinds (tag/frame/cover wiped each other) — now same-kind only

### v2.39 — public profiles/@username, friendships, study groups with audit, native chatbot voice, mobile card fix (2026-09-23)
- [x] **Public profiles `/u/<username>`**: avatar, bio, badges, member-since, friends count; enrolled courses visible to **accepted friends** (privacy lock note otherwise); @username editable in Profile (server-validated, auto-generated for existing accounts)
- [x] **Friendships**: add by @username/name search, accept/decline, re-request after decline, mutual auto-accept; friends chat directly (DM contacts now include friends) and can mention each other in groups
- [x] **Study groups with full audit**: instructor groups (adds own students + friends, server-enforced), students need **VIP** to create and can add **friends only**; chat with polling, member management, and a `group_audit` trail for owner/admin (create/update/add/remove/leave/message-delete)
- [x] **@mentions**: `@username` in group chats and DMs highlights + notifies the mentioned person (membership-checked on the server)
- [x] **Chatbot voice 100% native**: TTS via `speechSynthesis` (system voices, no tokens), STT via Web Speech API / cordova plugin; server `/api/tts` + `/api/stt` removed
- [x] **Mobile stat-card fix**: icon stacks above the text, word wrapping instead of letter-by-letter/ellipsis (StatCard across 6 dashboards)
- [x] **CI fixes**: Windows build — repository+author in desktop/package.json + `--publish never`; Android build — project-local cordova 13 (Node 22 exit-code fix)


### v2.38 — preview lessons, collaborator/sponsor sliders, recipient checklist, notification management, Discord, i18n language fixes (2026-09-23)
- [x] **Preview lesson per course**: one lesson marked as free preview, watchable by any visitor in a dialog (single-preview enforced in the editors)
- [x] **Collaborator slider in the hero** (beside the divider) + **sponsor slider before the footer** on Home/About — logos managed as base64 in Admin → Collaboration
- [x] **Recipient checklist** for notifications and email (searchable user list, select all/none) replacing manual typing
- [x] **Users delete / mark-read notifications** (per item + "delete read")
- [x] **Discord integration**: event mirror via webhook (payments, enrollments, certificates, posts, donations, announcements), public invite in the footer, test button and a standalone bot (`!carsai` commands)
- [x] **Release tags**: `tag-release.mjs` tags & pushes `v*` after deploys to trigger the build workflows
- [x] **i18n language fixes**: pt Spanish leftovers, sw Chinese leftovers, fr/de Arabic leftovers + stale 20/25% rates rewritten in all 8 languages (2164 keys, 0 missing)


### v2.37 — navigation restored, brand logo, AI without local fallback, slug URLs, per-page SEO (2026-09-22)
- [x] **Critical navigation fix**: since v2.35 every page stayed stuck on home (URL changed, view didn't) — `initRouter` + session/settings restored on the right component
- [x] **Hero logo fixed**: `/logo.svg` was the z.ai logo — the hero now uses the official CARSAI ACADEMY mark (`/logo.png`) and the SVG becomes an own vector mark
- [x] **Chatbot 100% AI**: CarsaiBrain no longer answers — context only; with no provider a clear translated error is shown
- [x] **On-device AI removed** (downloads that never finished): module, UI and i18n keys deleted
- [x] **Env provider chain**: automatic fallback ZAI_BASE_URL → OPENROUTER → GROQ → OPENAI → GEMINI (chat, quizzes and admin diagnostics)
- [x] **Slug URLs**: `/course/<slug>`, `/post/<slug>`, `/path/<slug>`, `/courses?cat=<slug>` (cards and shortcuts use slugs; `?id=` still works)
- [x] **Per-page SEO**: title/description/image per URL, real course OG (`/api/thumb`) and posts with excerpt + cover (`/api/cover` new), canonicals, noindex areas, sitemap updated
- [x] i18n: 1 new + 10 removed + 2 rewritten × 8 languages — 2112 keys, 0 missing

### v2.36 — assignment rubrics, offline PDFs + native voice (APK), wider guest cache (2026-09-22)
- [x] **Assignment rubrics**: optional rubric in the lesson editor (up to 10 criteria with max points) — grading dialog switches to per-criterion points and **computes the grade automatically** (0–100%)
- [x] **Rubric breakdown for students**: graded submissions show points per criterion (`score/max` + mini bars) below the final grade
- [x] **PDF lessons downloadable on the web** ("Download PDF" button) — and **offline in the Android app** via `cordova-plugin-file` ("Save to device", per-lesson state)
- [x] **CarsaiBot voice in the native app**: native speech recognition (`cordova-plugin-speechrecognition`) in the widget language; WebView path kept as fallback
- [x] **Guest cache widened** to 8 public views (catalog, paths, course detail, public profiles, blog, stats, ranking) with parameter-aware keys
- [x] **Indexes for large listings**: activity logs, lesson progress, enrollments
- [x] i18n: 14 new keys × 8 languages — 2121 keys, 0 missing

### v2.35 — path certificates, real push (Web Push/VAPID), monitoring (2026-09-22)
- [x] **Path certificates**: complete every published course of a path → golden card on *My paths* → paid request (auto + manual, fee `path_cert_fee` 250 MT, 0 = free) issued **server-side on approval**; serials `CARSP-…` verifiable at `/verify` with the **kind** (course/path) shown
- [x] **Real push notifications**: Web Push with VAPID — permission, `/sw.js` service worker, server-stored subscriptions, expired subs cleaned (404/410); admin generates keys with one button (no terminal); legacy FCM kept for native apps
- [x] **"Enable push" card** on all five per-area profiles
- [x] **Client error monitoring**: global `onerror`/`unhandledrejection` hook → `/api/errors` (rate-limited, silent) → **Admin → Errors** panel (filters, stack, mark fixed, delete)
- [x] **Uptime monitoring**: `uptime.yml` pings `/api/health` every 15 min, opens/updates a 🚨 issue on failure and auto-closes on recovery; `/api/health` reports version + DB latency
- [x] i18n: 49 new keys × 8 languages — 2107 keys, 0 missing

### v2.34 — tools, complete KYC, fees 25–30% + materials 15%, /organisation and /partner areas, per-area profile (2026-09-22)
- [x] **Tool catalog**: name, description and icon per tool + 3 new — **MZN↔USD converter** (platform rate), **Grade calculator** (weighted average + final grade) and **Study checklist** (deadlines & progress)
- [x] **Complete KYC**: national ID/Passport/Driver's License (front + back), certificate + institution, **CV**, **passport photo**, nationality — everything base64
- [x] **Inline KYC review**: the admin sees ALL documents rendered (images + PDFs, CV included), no zip
- [x] **`/organisation/*` area**: dashboard, members, courses, lessons, audit, communication/notifications, earnings, settings and profile — own teal shell
- [x] **`/partner/*` area**: ads with Free/Basic/Premium plans (1/5/15 active, enforced server-side) + moderation, draft blog, stats; admin links account + plan
- [x] **Per-area profile**: `student/profile`, `instructor/profile`, `admin/profile`, `organisation/profile`, `partner/profile` (`/profile` redirects)
- [x] **Fees (formerly "commissions")**: courses **25% verified / 30% unverified** (institution: 15/20% + 10%, total 25/30%) · **materials 15%** — admin-editable
- [x] i18n: 192 new keys + 15 updates × 8 languages — 2058 keys, 0 missing

### v2.33 — paid certificates, withdrawal minimums by verification, USD conversion, hero logo, latest posts (2026-09-22)
- [x] **Paid certificates (250 MT)**: completing a course shows a "Certificate available" card (fee configurable, 0 = free); request via auto providers or manual methods; **issued server-side on payment approval** + notification — also fixed the silent RLS bug that prevented all client-side certificate issuance / certificado pago com emissão no servidor
- [x] **Withdrawal minimum by verification**: **2 500 MT (verified) / 5 000 MT (unverified)** — enforced on the server and shown on the withdrawals page / mínimo de saque 2 500/5 000 MT por verificação
- [x] **MZN→USD automatic conversion**: per-method currency (MZN/USD/ZAR/EUR), USD equivalent shown at checkout and in Premium, admin-configurable rate (`usd_mzn_rate`); Stripe/PayPal amounts now converted **server-side** (fixed raw-USD charging bug) / conversão MZN→USD no checkout
- [x] **Premium page responsiveness**: Select triggers capped + items wrap long names (name + account number) + popup never exceeds screen width / página Premium deixa de esticar lateralmente
- [x] **Hero logo (black/red)**: brand mark with red glow on the landing hero / logótipo no herói (preto/vermelho)
- [x] **"Latest posts" section**: 3 newest blog posts below the featured courses / últimos posts abaixo dos cursos em destaque
- [x] i18n: 23 new keys × 8 languages — 1866 keys, 0 missing

### v2.32 — withdrawals (payouts) with admin approval, net-only earnings view (2026-09-22)
- [x] **Withdrawals page (`/instructor/withdrawals`)**: available/in-review/withdrawn balance cards, **payment methods manager** (M-Pesa/e-Mola/mKesh = auto wallets; bank/other = manual), default method, request dialog with minimum + available guard, full history with statuses / página de saques com métodos de pagamento e histórico
- [x] **Admin withdrawal management (`/admin/withdrawals`)**: pending queue with totals, status filter tabs, Approve / Reject with reason (amount returns to balance) / Mark as paid with reference — the instructor is notified on every decision / gestão de saques pelo admin com notificações
- [x] **Net-only earnings (owner clarification)**: platform fee (20/25% independent · 10+10% institution) is deducted before credit — the instructor only sees and can withdraw the net share; Earnings page leads with "Available to withdraw" and shows net per enrollment / o formador só vê e levanta o líquido
- [x] **Institution commissions withdrawable**: the institution owner can withdraw the institution's 10% share on the same page / comissões da instituição levantáveis pelo dono
- [x] i18n: 68 new keys × 8 languages (`wd.*` + fixed missing `c.approve`/`c.reject`) — 1843 keys, 0 missing

### v2.31 — materials marketplace (MT), KYC verification, institutions, commissions, shop filters, shortcuts, Premium update (2026-09-22)
- [x] **Materials marketplace in Meticais (MT)**: institutions and instructors submit books/manuals/slides/exercises for sale (MZN); students buy with M-Pesa/e-Mola/transfer proof; admin approves; secure downloads (`/api/file`) unlock after approval / marketplace de materiais com pagamento manual em Meticais
- [x] **Instructor verification (KYC)**: submit ID/certificate/degree → admin review → **Verified badge** everywhere + notification; unverified limitations: 25% fee, free materials only / verificação de formadores com selo e limitações para não verificados
- [x] **Institutions**: create (owner) or request to join; owner approves members; admin verifies/suspends institutions; public instructor profile shows the institution / instituições com dono, pedidos de entrada, verificação pelo admin
- [x] **Revenue split (commissions)**: earnings ledger on every approved payment/material sale — independent 20%/25% (verified/unverified); institution instructors: platform 10% (+5% if unverified) + institution 10%, which pays the instructor; instructor net earnings + admin Commissions report / repartição de receitas no earnings_ledger com relatório
- [x] **More shop filters**: shape (pill/rounded/square/hexagon/shield/ring), GIF-only, price range, newest sort, clear-filters / mais filtros na loja
- [x] **Keyboard shortcuts**: ? opens the help dialog; d/c/m/l/n/p navigate; / or Ctrl+K searches — typing-safe / atalhos de teclado globais
- [x] **Premium updated**: 1 course of choice + coupon with 5 uses at 50% off (configurable) / benefícios Premium: 1 curso + cupão 5 usos a 50%
- [x] **Table polish**: highlighted header, zebra rows, hover / cabeçalho destacado + zebra
- [x] i18n: 203 new keys × 8 languages (materials/KYC/institutions/commissions/shortcuts/filters) — 1775 keys, 0 missing

### v2.30 — proper tables, log-clearing fix, AI provider diagnosis, mobile tabs, QuillJS ads, profile per area, i18n gaps (2026-09-21)
- [x] **Tables render as proper tables**: cells have a minimum width (no more text wrapped every 1–2 letters), wide tables scroll horizontally in their card and every cell has a clear border (rows and columns)
- [x] **"Clear conversations"/"Clear activity logs" fixed**: the clear action always sends a WHERE filter — PostgREST's "DELETE requires a WHERE clause" is gone
- [x] **AI provider fix + diagnosis**: per-provider default models (Groq → `llama-3.3-70b-versatile`, OpenRouter → `openai/gpt-4o-mini`, …) — "no provider configured" even with a provider set is fixed; quiz-generation errors now state the real reason (HTTP status); panel key tried on Z.ai public API as fallback
- [x] **Tabs wrap on mobile**: tab strips break into rows instead of overflowing the screen
- [x] **QuillJS for ads**: Text and HTML announcement kinds use the rich editor; preview and public slot render formatted content; legacy plain-text ads still work
- [x] **Profile per area**: student (courses/progress/cosmetics/collections), instructor (teaching stats, own courses, recent enrollments) and admin (platform stats, 9 admin shortcuts, security card) — shared blocks in `profile-shared.tsx`
- [x] **i18n gaps closed**: `nf.type.shop/referral/gamification`, `ads.kind_html/kind_js` translated ×8; coloured badges per notification type

### v2.29 — Jitsi embed, notification details modal, shop tabs + filters, rich profile, thumbnail fix (2026-09-21)
- [x] **Native Jitsi embed**: every live lesson has an embedded Jitsi room — instructor "Open room" button, students join embedded from the Live page and the lesson room; automatic private room when no external link is set; Meet/Zoom/Teams keep opening externally
- [x] **Notification details modal**: click opens a modal (type, title, full message, received date) with an "Open attached link" button (external → new window, internal → navigate); opening marks the notification as read
- [x] **Shop tabs with unique cosmetics + filters**: Tags / Frames / VIP tabs with per-tab filter bar — search, category, rarity, sort (price ↑/↓, rarity), animated-only, owned-only, affordable-only
- [x] **Rich profile page**: identity with equipped cosmetics + VIP + rank, stat cards, "My cosmetics" with equip/unequip, enrolled courses with progress and in-progress/completed states, "Collections" (certificates + verify, badges)
- [x] **Cosmetic categories**: new `category` field on shop items powering the shop filter; seeded items categorised (idempotent)
- [x] **Course thumbnails no longer cropped**: taller 16:10 cover with the full image (object-contain) over a blurred backdrop of the same image (cards + course detail hero)
- [x] i18n: 37 new keys × 8 languages — 0 missing; schema v2.29 (shop_items.category)

### v2.28 — Instructor: Lessons, Assessments & Live pages + student Live page (2026-09-21)
- [x] **Instructor "Lessons" page**: direct lesson management per course (add/edit/reorder/delete, all types incl. live) without the course editor / dedicated cross-course lessons page
- [x] **Instructor "Assessments" page**: Quizzes tab (full builder) and Assignments tab (due dates, pending submissions, one-click grading) / instructor assessments hub
- [x] **Instructor "Live" page**: quick scheduling, upcoming/finished, copy link, edit and "Notify students" (in-app notification to every enrolled student) / live-classes manager with student notifications
- [x] **Student "Live" page**: live lessons of enrolled courses — happening now with direct join, upcoming with countdown and Google Calendar / student live page
- [x] **Permission fixes**: instructors can now edit existing quiz questions (course resolved by quiz_id/lesson_id/id in the `/api/data` policy); scheduled dates no longer wiped when re-saving unchanged lessons
- [x] i18n: 25 new keys × 8 languages — 0 missing

### v2.25 — Enrollment checkout, public instructor profiles, lesson progression, Cordova + Windows app (2026-09-21)
- [x] **Enrollment checkout**: "Enroll" on a paid course leads to a checkout page (order summary + coupon/scholarship + total); automatic methods go straight to the provider and return approved/cancelled; manual methods stay pending until the receipt is sent
- [x] **Public instructor profile**: clicking the instructor's name on a course or card opens a public page with bio, avatar, stats and published courses (`instructor_public` view)
- [x] **Sequential lesson progression**: padlocks in the list, "Next" blocked until the current lesson is completed, deep-links corrected and **server-side validation** on `lesson_progress`
- [x] **Video auto-complete at 100%**: YouTube (postMessage infoDelivery) and direct videos (timeupdate)
- [x] **Wizard with environment**: prefills credentials from `.env`/Vercel, detection chips and server-side "Apply schema" (`SUPABASE_DB_URL` or Management API) — no SQL Editor
- [x] **Public sidebar with icons + more options**: icons on every entry, terms/privacy added, visible version
- [x] **Windows app (Electron)**: NSIS installer + portable build in the `windows-build` workflow
- [x] **Capacitor → Cordova**: config.xml, native plugins, density icons, android-build workflow rewritten
- [x] **Overflow/responsiveness**: global overflow-wrap, horizontally scrolling tables, rich content capped to cards
- [x] **Bilingual docs split**: README/CHANGELOG/ROADMAP/CONTRIBUTING/CONDUCT/INSTALLATION/BACKUP as `*.md` (EN) + `*.pt.md` (PT); new README with badges
- [x] **Project note**: footer and docs make it clear that Carsai Mozambique/LMS/CarsaiDev are not companies — an independent project
- [x] i18n: 29 new keys × 8 languages — 1430 × 8, 0 missing

### History (condensed) — full detail in [ROADMAP.pt.md](ROADMAP.pt.md)

| Version | Highlights |
|---------|-----------|
| v2.24 | Admin TOTP MFA (enrollment, login second step, AAL2 enforcement), distributed rate limiting (`rate_limit_hit` RPC), full JSON backup + restore runbook, first-review badge, deadline suggestions, production smoke tests in CI |
| v2.23 | Premium subscription (monthly/yearly, automatic + manual checkout), merit scholarships (server-side rules), paid-course enrollment guard, tax-inclusive invoices |
| v2.22 | Institutional bulk enrollment (instant accounts + access links), rigid path prerequisites (server-enforced), fiscal invoices (INV-AAAA-######), guest view caching |
| v2.21 | Assignments (student submissions + instructor grading + grades in certificates), live lessons (scheduling, countdown, calendar), CSV import for users/courses/lessons |
| v2.20 | SQL editor in the admin DB manager, Google + GitHub OAuth, logged-in CTA replacements, raw i18n key fixed |
| v2.19 | Notifications in every area (send + email in the recipient's language + FCM-ready push), enrollment-based messaging + admin moderation, critical delete fix |
| v2.18 | Automatic payments (Stripe, PayPal, M-Pesa, e-Mola), points shop (tags/frames/VIP), base64 ads, knowledge-base file RAG, PDF reports, dark theme improvements |
| v2.16–2.17 | Area-restricted shells with avatars, role-restricted areas, offcanvas public sidebar with account block |
| v2.14–2.15 | CarsaiBrain v2, on-device AI, referrals, header rework; public pages with shared header/footer |
| v2.12–2.13 | Coupons end-to-end, AI quiz generation, chatbot panel; own AI with course RAG, TTS/STT voice, description generator |
| v2.10–2.11 | Weekly challenges, improved player, pagination; per-area shells + analytics + DB manager |
| v2.8–2.9 | Gamification, blog SSR, instructor profiles; question bank, daily streak, CarsaiBot with streaming |
| v2.4–2.7 | Deployment, settings, security, SEO, SMTP email, real URLs, password recovery, guaranteed slugs |
| v2.0–2.3 | Rewrite of the legacy PHP+MySQL system on Next.js + Supabase, 8 languages, wizard, demo mode |

---

### v2.26 — Premium by quota/coupon, log clearing, schema repair, advanced cosmetics, ranking, certificate verification, favourites (2026-09-21)

- ✅ **Premium reworked**: the subscription no longer unlocks all paid courses — it now creates a grant with a **course quota (3-5, configurable)** + an **auto-generated coupon (3-5 uses, 100% off)** + cosmetic VIP status; shop VIP keeps full access (`vip_source` distinguishes)
- ✅ **Log clearing**: Admin → Logs (optional date filter) and Admin → CarsaiBot wipe records via a dedicated server action (no `exec_sql` dependency)
- ✅ **Schema repair without SQL Editor**: "Repair schema" card in the Database manager re-applies schema.sql; SQL editor gained a direct PostgreSQL fallback
- ✅ **Advanced cosmetics**: shapes, CSS animations and animated GIFs; 12 new seeded items
- ✅ **Public ranking** (`/ranking`) · **certificate verification** (`/verify`) · **favourites** (wishlist)

### v2.27 — Complete native app (bundled UI) + second wave of cosmetics (2026-09-21)

- ✅ **Complete native app**: Android/Windows no longer load the site URL — they **bundle the entire platform UI** (static export) and talk to the production API (Bearer session); Android back button, splash, session refresh on resume and in-app OAuth via native window bridge
- ✅ **Deploy fix**: unused `next-auth` removed — its optional `nodemailer@^7` peer conflicted with `nodemailer@10` (ERESOLVE) and blocked every Vercel deploy
- ✅ **16 new cosmetics**: Matrix/aurora/lightning/galaxy/diamond/sunset/toxic/phoenix GIFs + pastel/retro CSS items (8 tags + 8 frames)

## 🔜 Current state (v2.174.0) — 🧪 TESTING PHASE

> **The TODO is EMPTY — the roadmap is CLEARED and the project is in the TESTING phase** (the decision when the roadmap was closed: clear every queued item at once and move to the testing phase). Every engineering item ever queued shipped through v2.164.0 — feature lotes, stability, performance, deep links, notifications (Discord + automatic emails for specific actions), the shared-link fixes, live classes as an independent surface, the push-always-on pass, the CarsaiBot upgrades (real-page reading, clickable links, human escalation) and now the SERVER-SIDE AI brain (LFM2.5-230M runs in the backend with no external API, zero user downloads) and the COMPLETE legal structure (DMCA + Cookie Policy); the two remaining ideas need external credentials and stay parked in the Future queue below (AI auto-captions → a transcription provider; iOS app → an Apple Developer account). **From here on, releases come from TEST FINDINGS** — bugs, regressions, device reports and production feedback — not from a TODO queue.
> **Lote ER (v2.174.0 — the Lab gains a REAL Alpine Linux terminal inside the Android app via XCoder's proot architecture: binaries in the nativeLibraryDir, rootfs in private storage, one-tap optional install; Simulado ⇄ Real switch; announcement refreshed on blog + in-app + email; compliance copy fixes)**
> **Lote EQ (v2.173.0 — the secret themes retire, the «Carsai Academy» institutional redesign lands (paper/ink palettes, serif display, blueprint grids, premium panels, refined primitives, fluid responsiveness), the landing becomes institutional, and the PRACTICE LAB opens: CodeMirror editor + simulated Alpine terminal + tools — announced on blog, in-app and email via the new idempotent pipeline)**
> **Lote EL (v2.168.0 — the public numbers tell the truth: homepage stats share the About page's real counts via public_stats, «certificado verificável» per the Terms, no more «thousands of students» claims, the mangled regexes restored)**
> **Lote EK (v2.167.0 — complete data toolbox: truncate tables + delete by selection; self-healing SQL editor; fixed collapsible sidebar; app suggestion on the site; 7-day inactivity cadence; donations convert to MZN; player resumes lessons)**
> **Lote EJ (v2.166.0 — the chatbot becomes multi-provider: provider list in the DB with priority + fallback and per-provider tests, z.ai as a plain DB provider, the server GGUF brain retires)**
> **Lote EI (v2.165.0 — the server brain actually loads: the missing tracing file fixed, CPU-only binaries, honest errors when the configured provider fails)**
> **Lote EG–EH (v2.164.0 — the bot's brain moved to the server: LFM2.5-230M runs in the backend with no external AI API and no user downloads; the legal structure completes with the DMCA and Cookie Policy pages ×8 languages)**
> **Lote EE–EF (v2.163.0 — LFM2.5-230M heretic runs on the device via wllama with zero server load, the premium fluid backdrop replaces three.js, decorative animations retired, the interrupted-session debris cleaned and the route collisions fixed for good)**
> **Lote EA–ED (v2.162.0 — the CarsaiBot reads real pages ×8 languages, the knowledge-base file list fixed, mandatory clickable-link rule, escalation to admins/support with bell + branded email)**
> **Lote DV–DZ (v2.161.0 — live classes out of the lessons list with independent access, push always on, live-class emails + Discord announcements, path-certificate email, 44px touch targets, animated catalogue, legacy `/n` link rescue)**
> **Lote AA–AF (v2.136.0)**, **Lote AG–AK (v2.138.0)**, **Lote AL–AN (v2.139.0)**, **Lote AO–AP (v2.140.0)**, **Lote AQ (v2.141.0)**, **Lote AR–AT (v2.142.0)**, **Lote AU–AX (v2.143.0)** , **Lote AY–BA (v2.144.0)**, **Lote BB–BE (v2.145.0)**, **Lote BF–BG (v2.146.0)**, **Lote BH–BJ (v2.147.0)**, **Lote BK–BL (v2.148.0)**, **Lote BM–BN (v2.149.0)** **Lote BP–BQ (v2.150.0)**, **Lote BR–BT (v2.151–v2.152)** and **Lote BU–BW (v2.153.0)**, **Lote BX–BZ (v2.154.0)**, **Lote CA (v2.155.0)**, **Lote CB–CO (v2.156.0)**, **Lote CP–CY (v2.157.0)** and **Lote CZ–DJ (v2.158.0 — deep links + App Links + the mobile lightness pass)** and **Lote DK–DT (v2.159.0 — automatic emails for specific actions, the end of duplicate notification emails, Discord public announcements for paths/materials)** — autonomous/stability batches, the brand-kit rebuild (now archived — the repo is the product again), the institutional presence, document customisation, member identity, platform ergonomics + audit + e-mail coverage, a WIDER document catalogue, document FIDELITY (the certificate PDF matches the picker exactly — closed frames, smaller QR, transparent logos with a white variant on the dark design), and now the MEMBER ORGANISATION: the Team page is the project members' home (specific cargo on the badge, accounts linked to members, badge templates + downloads living there) while the Users page follows the account role.
> **Operational (outside code, once credentials exist)**: real SMTP in Settings → Email (unlocks transactional email, digests and the end-to-end password-recovery test); real payment credentials (Stripe, PayPal, M-Pesa Vodacom, e-Mola) in Settings → Payments; own AI provider in Settings → Chatbot (the server-side local GGUF needs no credentials at all) or env `ZAI_BASE_URL`/`ZAI_API_KEY` on Vercel; create the first shop bundle + gift items; test WebCal in Google Calendar.

### 📦 Lote BP–BQ — the Team page becomes the members' home, a specific cargo on the badge, accounts linked to members — completed in v2.150.0 ✔️ (requests: «para membros do projecto, deve haver cargo específico… na página de utilizadores vamos seguir o cargo da conta (estudante, formador, admin), depois, vamos colocar na página Equipa, para apenas membros. E como disse antes, podemos associar uma conta ao membro (team)»)
- [x] **BP — Team = members' home, Users = accounts**: the badge-template strip and the all-accounts badge dialog LEFT the Users page for the Team page, which now carries the design strip (7 templates, thumbnails, full-size preview per design, instant persistence to `site_settings.idcard_design`), a «ID cards» button opening the printable grid with ONLY the ACTIVE team members, and a full-width stacked «Download» button on each member card (inactive members can't download); the Users page keeps the per-row badge download (the badge follows the ACCOUNT role) and gains a role filter with live counts (All / Students / Instructors / Admins)
- [x] **BP — Specific cargo on the badge**: `BadgeMember.cargo` fed from `team_members.role_title` — the badge's role pill shows the REAL cargo («Coordenadora Pedagógica») instead of the generic «Project team» label, with the violet tone keeping the function identifiable; the full-size preview's team switcher shows a sample cargo (`set.previewCargo` ×8); the PDF flows the cargo through untouched (preview == download)
- [x] **BP — Account ↔ member association**: `team_members.user_id` (mirroring `partners.user_id`) with an idempotent schema change + standalone migration file under `supabase/migracoes/`; the Team edit dialog gains a «Conta associada» picker over all accounts (`users_lite`), the member card shows the linked account, and the badge falls back to the linked account's e-mail when the member has none
- [x] **BQ — The association is announced**: linking an account fires an in-app bell + push notification (with the cargo) and a `team_now` e-mail ×8 languages pointing to the About page — only on insert or when the linked account actually changes; the public About page gains a «public profile» shortcut (`/u/<username>`) for members with linked accounts
- [x] **Quality**: `test-idcard-pdf` extended to 78 checks (specific cargo prints on the pill, the generic label survives without cargo, the violet tone stays); cert/invoice/transcript green; tsc 0, eslint clean on touched files, i18n 0 missing (2 new keys ×8), build OK

### 📦 Lote BM–BN — badge content by role, brand logo in the previews, stacked buttons — completed in v2.149.0 ✔️ (requests: «deve haver diferença de informações no crachá dependendo de cargo (membro do projecto, instrutor e estudante, algo como turma só pertence ao estudante)», «como sempre, botão abaixo do botão e não em linha» and «não vejo logo nas crachás (prévias)»)
- [x] **BM — Badge info differs by role**: the info rows come from ONE shared function (`badgeRowsFor` in idcard-designs.ts) used by the HTML cards AND the PDF — students print No. / Cohort (only when they have one) / Issued / Contact / Validity; instructors, owners and the project team print No. / **Member since** / Contact / Validity, and the cohort line NEVER prints for them even with a cohort on the record; «noturno» shows the cohort under the role pill (students) and picks Issued vs Member since; every other template keeps its grid/rows full (a student without a cohort shows Validity in the slot); new translated label `orgAcc.bSince` ×8
- [x] **BO — The brand logo reaches the previews**: previews and platform badges only read `settings.logo_base64` (empty without an upload) so they showed the initials box — the new `useBrandLogo` hook (src/components/lms/brand-logo.ts) resolves custom upload → transparent `/logo.png` (fetched once, cached) and feeds the full-size preview dialog, the admin Users strip/dialog/per-row downloads and the digital member card; PDFs embed the transparent logo with SMask even with no upload
- [x] **BN — Buttons stacked, as always**: badge dialog «Download PDF» + «Print» stacked full-width; wallet card Share/Download/Print stacked; the full-size preview's role switcher became a vertical stack; the admin Users header buttons stacked with the search on its own row and the badge-template strip's button below its title
- [x] **Quality**: `test-idcard-pdf` extended to 75 checks (instructor never prints «TURMA» even with a cohort, prints «MEMBRO DESDE» + contact + validity and never «EMITIDO»; student without a cohort prints «EMITIDO» and never «MEMBRO DESDE»; grafite/quartz honour the rule); cert/invoice/transcript green; tsc 0, eslint clean on touched files, i18n 0 missing (1 new + 1 reworded key ×8), build OK; azul/noturno/quartz/vinho sheets rendered with a 4-role mix and inspected via pdftoppm

### 📦 Lote BK–BL — templates on the management pages, role-differentiated badges — completed in v2.148.0 ✔️ (requests: «os modelos não precisavam estarem nas configurações, mas sim, nas páginas de gerenciamento (se for nas configurações, porque estão nos métodos de pagamento ao invés de algo como visual?)» and «deve haver diferença entre crachá dos membros de projecto, instructores e estudantes (e o que é isso de turma, tem turmas na plataforma?)»)
- [x] **BK — The pickers left Settings**: the «Certificate design» and «Member ID cards» blocks (Settings → Overview, between payment methods and fees) were REMOVED; the choice lives only on the management pages — certificate designs on the Certificates page (strip gained a per-design «View full size» eye) and badge templates as a NEW visible strip on the admin Users page (real thumbnails, full-size preview per template, on-the-spot persistence to `site_settings.idcard_design`, the «ID cards» button right beside)
- [x] **BL — Badges differ by role**: a role pill with its own tone in all 7 templates — student blue #2563EB, instructor/manager teal #0D9488, institution owner amber #B45309, project team (admin) violet #7C3AED — shared by the HTML cards and the PDF (`BADGE_ROLE_TONES` in idcard-designs.ts); teal tints its skewed role band with the role tone; admins say «Project team» (`orgAcc.roleTeam` ×8) on badges and the member card; the full-size preview gained role switcher buttons (student/instructor/team) to see the colour difference before choosing
- [x] **«Turma» only when it exists**: the cohort row vanished from badges of members without a cohort (it printed «Turma: —» for everyone outside institution cohorts) — grid/rows re-flow on all 7 HTML templates and in the PDF; the preview sample member ships without one; bonus: HTML card labels are now translated ×8 (N.º/Turma/Emitido/Contacto/Validade/Matrícula were hardcoded Portuguese)
- [x] **Quality**: `test-idcard-pdf` extended to 66 checks (pill colours per tone in the PDF stream, «TURMA» absent/present with cohort, teal band tone, all 7 templates green); cert/invoice/transcript green; tsc 0, eslint clean on touched files, i18n 0 missing (1 new + 2 reworded keys ×8), build OK; azul/teal/quartz sheets rendered and inspected via pdftoppm

### 📦 Lote BH–BJ — document fidelity, transparent logos, badges within reach — completed in v2.147.0 ✔️ (product feedback: the downloaded certificate differed from the picker previews («as linhas … acabam pela metade»), the QR was too big and overlapped the closing formula, the logo had a white box on coloured papers, the dark design showed no logo, and the badge template picker + download were not discoverable — «Deveria ter botão de download no perfil de cada um e na página de gestão de membros»)
- [x] **BH — The PDF is what the preview shows**: «Maputo»'s inner coral line CLOSED on all four margins (it drew only top+right and stopped mid-air at the bottom-right corner); the **QR shrank 70 → 52 pt** and moved to the bottom-left column beside the issue date/serial — it no longer stomped the closing formula (which it overlapped on EVERY design) nor floated over the watermark; the QR caption is margin-aligned (centered under the small QR it left the page); the header logo is the **transparent PNG** (`/logo.png`, JPG only as fallback)
- [x] **BI — Logo transparency everywhere**: the palette gains a white variant (`/brand/logo-white.png`) — «Golden night» finally draws the (white) logo and «Blue waves» the colour one, both with real PDF `/SMask`; uploaded institution logos get **chroma-keyed to transparency** in the browser (`src/lib/logo-alpha.ts`, colour-distance keyed with a soft feather), feeding the HTML badge cards (the `bg-white/90` chip is gone from every header) and the badge PDF (new `logoAlpha` input preferred over the flattened JPEG)
- [x] **BJ — Badge downloads within reach**: four entry points share ONE implementation (`downloadBadgePdfOne`) — a per-row ID-card button on the admin **Users** table (every user is a platform member), a per-row download on the institution **members page** for active members (the `institution_members.user_id` link), a **«Download»** button on the member's own digital-card dialog (with the real platform brand from settings), and the existing badge dialog grid + picker; bonus: an admin's badge no longer says «Student» (`memberRoleLabel` knows `admin`)
- [x] **Picker thumbnails = exact PDF geometry**: every certificate thumbnail is an SVG carrying the EXACT coordinates/colours/curves of the PDF frame functions (viewBox 841.89×595.28) — the «diagonal» thumb no longer shows full-height bands the PDF never draws
- [x] **Quality**: `test-cert-pdf` updated (night/waves assert `cm /ImLogo Do Q`, Maputo asserts the closed rectangle, QR caption position, `/SMask` ×3) — green; `test-idcard-pdf` 60/60, invoice + transcript green; tsc 0, eslint 0 errors, i18n 0 missing (reused keys), build OK; all 8 designs visually re-rendered and inspected via pdftoppm

### 📦 Lote BF–BG — a wider document catalogue — 8 certificate designs, 7 badge templates — completed in v2.146.0 ✔️ (follow-up to the pasted-models batch: «como são muitos modelos, pode fazer alguns ou todos» + the OWNER'S own commits 0334108/e3c4cb5: «tentei fazer umas coisinhas nas crachás e certificados», rebased and integrated)
- [x] **Maputo is the new default frame**: `DEFAULT_CERT_DESIGN` moved to «maputo» — editorial terracotta/petrol with a Mozambican signature (petrol base bar, terracotta edge + coral fillet, corner geometry, sand-tinted maps); platforms with `certificate_design` saved keep their choice; the historical aurora test checks now pin `design: 'aurora'` explicitly
- [x] **BF — Two new certificate designs (catalogue reaches 8)**: «Classic» — the formal diploma of always: double frame (2.4 pt navy outline + 0.8 pt gold fillet), navy/gold double diamonds on the four corners, gold diamonds closing each margin middle, navy ink with gold accents, both maps with their own warm-grey tint, watermark + logo kept; «Capulana» — Mozambican identity: top/bottom bands of alternating terracotta/brown triangles over cream (42 pt, golden inner fillet), dark-brown ink with terracotta accents, both maps kept. Both honoured at once by the browser PDF, the server route, the «View full size» preview and print — the per-course motif still applies on top
- [x] **Per-member badge download**: every card in the badge dialog grid carries its own «Download» button (one-card A4 PDF, `cracha-<nome>.pdf`, same generator); `orgAcc.badgeDownload`/`badgeDownloadOk` ×8
- [x] **BG — Two new badge templates (catalogue reaches 7)**: «Wine» — classic institutional: burgundy header band with logo + site, gold-gradient hairline, centred photo with gold ring, dotted data separators, white footer with a burgundy rule; «Quartz» — modern minimal: dark left bar with an orange tip, top-right photo, left-aligned typography with an orange rule, hairline rows; plus **«Coral»** — petrol header with coral tile + coral footer, mirrored in HTML and PDF. One implementation per surface: HTML components (dialog, institution area, member card, preview) and the A4 3×3 PDF generator (dotted separators via PDF dash arrays, corner-photo initials centred on the new 244 px axis)
- [x] **Pickers stayed catalog-driven**: admin members page, admin certificates page and Settings → Overview picked up the new entries with zero extra code (grids re-balanced for 8/7); `test-cert-pdf` covers all 8 designs and `test-idcard-pdf` all 7 (60/60); i18n +7 keys ×8

### 📦 Lote BB–BE — navigation, audit, e-mail coverage and self-serve documents — completed in v2.145.0 ✔️ (requests: «organize sidebars by category», «complete activity logs for every important action», «more complete automatic e-mails (every kind of notice, account creation, support, contact form/ticket)», «download + choose the badge template on the members page (admin), same for certificates»)
- [x] **BB — Sidebars grouped by category**: all five area sidebars render items under category headers (student: Main/Learning/Community/Rewards/Account; instructor: Main/Teaching/Students/Finance/Community/Account; admin: 9 sections for ~48 pages; organisation + partner alike) — `AreaNavItem.group` + section renderer in `AreaShell`; 16 `navg.*` keys ×8; active highlight and mobile offcanvas untouched
- [x] **BC — Complete activity logs**: universal `logMutation` hook on `/api/data` logs every important mutation for a 40-table whitelist (identity + status transitions/changed fields in the detail; heartbeats/messages/reads/streaks excluded by design); `account.created` logged at signup; admin Logs page gains free-text search, action-family chips, live counter and CSV export
- [x] **BD — Complete automatic e-mails**: 19 new events ×8 languages in the dependency-free `src/lib/mail-basic.ts` (question answered, KYC result, institution membership result, material approved/declined + purchase heads-up/ready, ad result, partnership activated, path enrolment, badge unlocked, ticket resolved, role changed (localised role name), account suspended/reactivated, course completed); admin-created accounts get the welcome e-mail; user ticket replies reach the support inbox; the public contact form now opens an ANONYMOUS ticket (visitors without session can write) and posts the message body as the first reply — the body used to be silently discarded
- [x] **BE — Download + template choice on the members pages**: badge dialog gains a template picker (real thumbnails; session-local in the institution area) + «Download PDF» producing a real A4 3×3 sheet of 54×85 mm cards through the new dependency-free `src/lib/idcard-pdf.ts` (faithful mirrors of the 4 HTML templates: bezier-sampled waves, pre-blended opacities, circular photo clipping via `W n`, cover-crop, initials fallback, translated labels); the admin members page (Users) opens the same dialog with the platform brand and PERSISTS `site_settings.idcard_design`; the admin Certificates page gains a 5-design template strip (saves `certificate_design` on the spot) and a PDF button per issued certificate (the same public attachment route); new `scripts/test-idcard-pdf.mjs` = 36 checks 100% PASS

### 📦 Lote AR–AT — institutional presence, completed in v2.142.0 ✔️ (user brief: «professional and institutional, global with Mozambique/PALOP focus, no pricing/payments»)
- [x] **Institutional hero & site description**: headline «Formação de excelência, de Moçambique para o mundo» + rotating institutional phrases + subtitle without any price/payment mention; the third "why" card became «Feita para África, aberta ao mundo» (Globe); footer description, layout metadata (keywords now include PALOP) and manifest follow the same voice — all ×8 languages
- [x] **AR — Public status page (`/status`)**: real SSR route with overall status banner, the 4 system components (web, API, database + server-measured latency, native apps), version, public platform stats and a 60-second live re-check client island; footer link + sitemap
- [x] **AS — Press & media kit (`/press`)**: institutional boilerplate (short + long) ×8, fact sheet, one-click official asset downloads (logo, white/black, OG, icon), official palette with usage rules, press contact from live settings; footer link + sitemap
- [x] **AT — Structured data**: `FAQPage` JSON-LD injected on the public FAQ (21 Q/A of the active language, live on language change) + `BreadcrumbList` on the SSR course and blog pages

### 📦 Batch AU–AX — marketing shelved, fixed hero, certificate designs and member badges — completed in v2.143.0 ✔️ (requests: «set marketing aside (you may even delete it)», «fixed space for the animated hero words», the pasted frame/badge models with an admin choice)
- [x] **AU — Marketing archived**: the whole `marketing/` folder (~32 MB: banners, posters, both documentation PDFs and the HTML sources), the 9 regeneration scripts and the video leftovers left the repository; the README (EN+PT) no longer advertises the kit (the public /press page remains — it is a platform feature, not a folder)
- [x] **AV — Hero with fixed space**: an invisible sizer (same box/size/leading as the h1) measures ALL rotating phrases × the active font (the fonts dance every ⅓ s) and pins the heading's `min-height` to the maximum — re-measured on font change and on resize; the erase phase and shorter phrases never shrink the hero again
- [x] **AW — Certificate designs (frames) with a platform-wide choice**: 5 frames behind the same body (aurora — the current paper and default; esmeralda — green gradient diagonals + navy bar; golden night — dark paper with gold waves/dots and a medal, light ink, QR on a white plate; blue waves — shallow blue bands + a laurel medal on the left; geometric diagonal — right-edge blocks + a serrated crown badge); the admin picks one in Settings → Overview with CSS mini-previews (`site_settings.certificate_design`) and EVERY PDF (browser and server) switches immediately — the per-course motif stays; the test suite now covers all 5 designs (body integrity, off-page invariants, per-design signatures)
- [x] **AX — Member ID cards with 4 templates**: the institution's accounts panel gains «ID cards» — a printable dialog (exact 54×85 mm, colour-exact) with one card per active member (institution name/logo, photo or initials, name, role, cohort, badge number `MZ-XXX-XXXX`, issue date, validity) in the «Blue» (waves + data grid), «Teal» (header + diagonal bands), «Graphite» (photo in the dark header + orange waves) and «Night» (black/orange with an instructed BACK) templates; the admin picks the platform template in Settings → «Member ID cards» (`site_settings.idcard_design`), with mini-previews
- [x] **Housekeeping**: the untracked legacy `src/app/page.tsx` (a duplicate of the root the catch-all already serves) and `src/app/sitemap.ts` (duplicate of the committed sitemap) removed — they collided with the real routes and broke local `next build`; eslint ignores `scripts/**`; `tsconfig` excludes the legacy `src/lib/db.ts` (Prisma)

### 📦 Batch AY–BA — member identity: digital card, private transcript, full-size previews — completed in v2.144.0 ✔️
- [x] **AY — Digital member card**: a personal card on the student AND instructor dashboards using the SAME admin-picked badge template (`site_settings.idcard_design`) — photo/initials, name, role, badge number (`MZ-XXX-XXXX` via the new shared `src/lib/idbadge.ts`), member-since, validity; the dialog adds a QR to the public profile (`/u/<username>`), Share (Web Share/clipboard) and a dedicated single-card print pass (54×85 mm); `ProfileLite` gains `created_at`
- [x] **AZ — Academic transcript PDF (private, self-service)**: «Transcript (PDF)» on the Certificates page (with the shared language picker) downloads a paginated A4 document with EVERY enrolment — course, status, final grade (`16,5/20`), certificate serial, issue date — plus a summary block (completed/in-progress/certificates) and the public-profile QR; the new `GET /api/transcript/pdf` is SESSION-PROTECTED (web cookie or native Bearer, /api/export scheme), joins enrolments+courses+certificates server-side (latest cert wins) and renders through the dependency-free `src/lib/transcript-pdf.ts` (hand-rolled core, WinAnsi, labels ×6 Latin languages, watermark+logo, repeated table header, «Page X/Y»); downloads are always authenticated (blob→object URL on web, data-URL→native Downloads in apps); `scripts/test-transcript-pdf.mjs` = 27 checks 100% (pagination 22+28+10, repeated header, translated labels, off-page invariants, empty state, QR-only URL)
- [x] **BA — Full-size design previews**: every certificate design and badge template in Settings → Overview gains «View full size» — certificate frames preview the REAL in-browser PDF with sample data (WYSIWYG, with a sample download) and badge templates render the REAL card components with a sample member; no more choosing blind from thumbnails

### 📦 Lote AQ — brand kit v2 + complete documentation, completed in v2.141.0 ✔️ (user verdict: «materials are mediocre»)
- [x] **Video commercials removed**: both narrated MP4s and their HTML frame sources deleted from `marketing/` (plus `make-videos.py`) — the kit keeps only assets that meet the bar
- [x] **Banners ×3 rebuilt («Aurora» system)**: aurora gradient fields + noise + masked gridlines, Sora/Inter typography, glass cards, CSS-drawn phone mockup with the real app UI, floating feature chips, stats bands and a REAL scannable QR; OG 1200×628 / square 1080×1080 / story 1080×1920, all @2× via Playwright, sources committed in `marketing/_src/brand/`
- [x] **Posters A4 ×2 rebuilt**: students (hero + phone, 2×2 glass features, stats, 3 steps, CTA + QR) and instructors (75/25 revenue-split bar as the hero visual, feature grid, publish-in-3-steps); exact 794×1123 vector PDFs via html2poster + PNG @2×
- [x] **Complete platform documentation** (`marketing/carsailms-documentacao-completa.pdf`, 28 pages, 26 chapters): the detailed user guide covering every page and flow — account/2FA, public pages, catalog, payments (all paths), classroom (6 lesson types, offline, drip), tests/rubrics, certificates + QR verification, gamification (exact values), student area/offline/apps, the full instructor journey (KYC, editor, quizzes, gradebook, bulk enrol, reports), earnings & withdrawals (exact commissions), institution area, admin tour (45 panels + 8 settings tabs), internals, FAQ, error-message decoder, glossary — with brand-styled flow diagrams, clickable TOC, bookmarks and `pdf_qa` PASS
- [x] **Regeneration pipeline committed**: brand_css.py / make-brand.py / make-posters.py / doc-diagrams.py / doc_kit.py / doc_part1–3.py / make-doc-plataforma.py; `marketing/README.md` rewritten as the kit index

### 📦 Lote AO–AP — autonomous batch, completed in v2.140.0 ✔️ (teaching quality: assessment overview + paced release)
- [x] **AO — Instructor gradebook (students × quizzes matrix)**: new «Gradebook» page in the instructor area (after Students in the sidebar) — pick a course and see one row per enrolled student, one column per quiz (kind labelled), each cell with the BEST score colour-coded against the quiz minimum (green passed / amber below / — no attempt), plus progress, accumulated study time (sum of the v2.59 viewing heartbeats) and a badge when the certificate is issued; sticky first column, horizontal scroll on mobile, colour legend, and CSV export (name, e-mail, progress, study minutes, per-quiz scores, attempts, certificate serial); served by the new instructor-scoped view `instructor_gradebook`
- [x] **AP — Drip content (scheduled lesson release)**: course-level «Scheduled release (days)» (`courses.drip_days`, 0 = off/default) in BOTH the instructor editor and the admin dialog — with N days, lesson #2 opens N days after enrolment, #3 after 2×N (first lesson opens immediately); enforced server-side (completing a still-closed lesson is refused with the unlock date, staff exempt) and in the classroom (sidebar rows locked with the date as tooltip, player shows a «Lesson still locked — available from {date}» card, «Mark complete» hidden, «Next lesson» blocked); idempotent schema (drip_days 0–365 check) via «Repair schema»

### 📦 Lote AL–AN — stability batch, completed in v2.139.0 ✔️ (report: HTML lessons breaking the page · back button dead · cold start resuming)
- [x] **AL — HTML lessons in a sandboxed iframe**: text/HTML lesson content renders inside a `srcDoc` iframe with its own viewport and bulletproof responsive CSS — malformed markup (unclosed divs, pasted `<style>`, fixed widths, wide tables) is physically trapped inside the frame and can never reach the app page again; scripts doubly dead (sanitizer + sandbox without allow-scripts), links open in a new tab, height auto-syncs (ResizeObserver + late loads + polling) and the theme (dark/look) mirrors live; `RichContent` remains for short snippets
- [x] **AM — Android back button**: replaces the dead Cordova-era handler (`deviceready`/`backbutton` never fire under Capacitor) with a deterministic `@capacitor/app` `backButton` listener — exit at root (home/auth), `history.back()` when in-session navigation exists (popstate updates the screen), navigate home first when cold-started by a deep link; push-depth counter (pushState counts, replace doesn't, popstate returns) drives the decision; session revalidates on appStateChange (resume)
- [x] **AN — Cold start always fresh**: removes the v2.108 localStorage last-route restore that survived process death (the reported «app always opens where it stopped, even fully closed») AND was the hidden echo making back look dead (back reached the hashless entry and the restore re-applied the same route); deep links still land via appUrlOpen/getLaunchUrl, in-process reloads keep the route through the URL hash, live resume never reloads

### 📦 Lote AG–AK — autonomous batch, completed in v2.138.0 ✔️ (account security & self-service)
- [x] **AG — 2FA recovery codes**: ten single-use `XXXX-XXXX` backup codes for the two-factor login — generated server-side, stored ONLY as SHA-256 hashes in the profile (never exported), shown once in a copy-all dialog; the login's second step gains a «no phone? use a recovery code» toggle that accepts the code instead of the 6-digit TOTP; each use is marked (used_at), the settings show «X of 10 left» and codes can be regenerated anytime (the new batch replaces all previous hashes)
- [x] **AH — Export my data**: Settings → Account → «Export my data» downloads a complete JSON (profile + preferences, enrollments, path enrollments, lesson progress, quiz attempts, certificates, payments, withdrawals, points, notifications, posts/threads/replies/comments/reviews, wishlist, materials, institution memberships) — per-table best-effort (one failing table never breaks the file), rate-limited 5/hour, `mfa_recovery` secrets are stripped, delivered as an attachment via blob download (works on web and in the app)
- [x] **AI — Log out on all devices**: Settings → Account action that calls GoTrue `logout?scope=global` with the user's token (revokes EVERY refresh token of the account — phone, computer and app), clears the local session cookie + the native app's stored session; other devices fall back to the login screen on their next session check
- [x] **AJ — Change password (self-service)**: Settings → Account dialog (current + new + repeat); the server verifies the current password with a real `signInWithPassword`, sets the new one via the admin API and signs out the OTHER sessions (`logout?scope=others`) keeping this one alive; wrong current password returns a clear translated error
- [x] **AK — What's new for everyone**: Settings → About gains a «What's new» row + dialog listing the changelog of the latest versions (version, date, title, body from `/api/app-version`) — previously the changelog was only visible inside the app's update flow

### 📦 Lote AA–AF — autonomous batch, completed in v2.136.0 ✔️
- [x] **AA — Certificate final grade weighted by quiz type** (promised since v2.116, delivered now): when a certificate is issued, the weighted average of the BEST attempts is stored on the certificate itself (`certificates.final_grade`, snapshot) — exercise ×1, periodic ×2, final ×3; the public verification, the PDF and the student card show the stored grade (the live simple average remains as fallback for older certificates); courses without quizzes keep no grade
- [x] **AB — Live certificate-motif preview in the editor**: shared `CertMotifPreview` (double frame, gold dashed ring, corner rosettes, the chosen motif's icon) under the motif Select in BOTH the instructor and the admin course editor — what you see is what gets printed; «Automatic» is flagged when no fixed motif is chosen
- [x] **AC — New-version announcement (cron)**: daily `/api/cron/release-announce` (04:40 UTC) compares the hub-published release meta against `release_announced_version`; on a new version every active account gets ONE in-app notification + push (VAPID/FCM, push-off preference respected) pointing to /download-app; deliberately no email (light notice, not a transaction); repeats impossible (announced version stored)
- [x] **AD — Blog RSS feed (`/feed.xml`)**: RSS 2.0 with the latest 50 published posts (title, link, description, pubDate), `application/rss+xml` + 10-min cache; discovered via `<link rel="alternate">` in every page's head; server-only handler (excluded from the app export like the sitemap)
- [x] **AE — Per-user notification preferences**: Settings (all areas) → Notifications — two switches (notification email / push) stored in `profiles.preferences` (`email_off`/`push_off`) and honoured SERVER-SIDE at every chokepoint: mailer fan-out, `sendPushAll` (web push + FCM), weekly digest and the inactivity cron; the in-app bell stays always on and transactional email (password recovery) is never affected
- [x] **AF — Security headers**: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` and `Permissions-Policy` (camera/geolocation denied, microphone kept for the bot's STT) on every web route — deliberately WITHOUT a script-src CSP, which would break the monetization script injection (Monetag/AdSense/Unity)

### 📦 Lote P — completed in v2.61.0 ✔️
- [x] **Ad stats for partners** — `ad_stats_daily` table + panel card with totals, CTR and a 14-day chart; the admin sees all ads
- [x] **Ad rotation & scheduling** — weight-based random rotation (priority) in AdSlot + editable campaign period (start/end) shown in the partner list
- [x] **Ad preview** — shared `AdPreview` in the partner and admin editors (banner/native/interstitial in real context; JS does not execute)
- [x] **Copy enrollments when duplicating a course** — `copy_enrollments` op (opt-in, validates both owners, skips existing, zero progress) + summary/toast with count
- [x] **Ad content reporting** — "Report" footer on all 3 formats + `ad_reports` table + admin moderation list; as a bonus, the 13 schema `add constraint` statements became idempotent (fixes the 42710 "shop_items_stock_check" error) and placement labels moved to i18n

### 📦 Lote Q — completed in v2.62.0 ✔️
- [x] **Report-driven moderation actions** — Deactivate/Delete/Dismiss straight from the admin reports list, audited on the report (status/action/resolved_at/resolved_by) with automatic partner notification (in-app dedupe + email via SMTP); resolved reports keep a badge
- [x] **Daily/weekly partner digest** — cron `/api/cron/partner-ad-report` (daily 05:00 UTC; weekly Mondays 06:00 UTC): impressions, clicks, CTR, top 3 ads and goal alerts via in-app notification + best-effort push + SMTP email (`?preview=<userId>` lets the admin preview without writing)
- [x] **Campaign goal and simulated budget** — optional `ads.impressions_goal` (partner AND admin editors); once reached the ad stops being served (rotation skips it); list shows x/goal progress, "Goal reached"/"Campaign ended" badges, an ended-campaign alert and a simulated-budget note (goal × estimated CPM, nothing charged)
- [x] **Partner ad leaderboard** — per-ad table (impressions, clicks, CTR) sortable by any column with a filterable period (7/30/all); the `ad_stats` op returns `perAd` and honours `payload.period` via daily buckets
- [x] **Ads flow smoke test** — `scripts/ads-smoke.mjs <deploy>`: health + public pages always; with `SMOKE_EMAIL/SMOKE_PASSWORD` runs create → (admin) approve → appears in placement → tracking → report → cleanup, CI-ready exit code
- [x] **Adaptive ads (user request)** — margins INSIDE (banner padding `p-3 sm:p-4`: text/HTML never touches or gets cut by borders) and OUTSIDE (default `my-5` on banner/native: ads never visually merge with neighbouring sections on home, courses, blog and dashboards); the preview mirrors the padding

### 📦 Lote R — completed in v2.63.0 ✔️
- [x] **Partner report preference** — Daily (and weekly) / Weekly only / Off in `user_prefs.ad_report_freq`; the `/api/cron/partner-ad-report` cron honours it (compatible without a row) and counts `skipped_prefs`
- [x] **Simulated campaign receipt/invoice** — partner card with per-ad values + total, simulated value (impressions ÷ 1000 × 50 MZN CPM) and "Print / Save PDF" with dedicated print CSS; clear note: NOTHING is charged
- [x] **A/B creative testing** — creative B (content + link) in the partner/admin editors; AdSlot alternates 50/50; per-variant counts in `ads.variant_stats`; ranking with A/B rows and per-variant CTR
- [x] **Admin report filters/pagination** — status (all/open/resolved) × reason (4) + filter counter + "Show more" (20 per page)
- [x] **Ads in the native app** — ad links open in the system browser via the Cordova InAppBrowser; interstitial/report/tracking already work in the app screens

### 📦 Lote S — completed in v2.64.0 ✔️
- [x] **Ad targeting by language/country** — `target_langs`/`target_countries` on the ad, cross-checked with the interface language and the visitor's country via `/api/geo`
- [x] **Interstitial frequency cap** — at most N per user/day (`frequency_cap`, default 3, counted on-device)
- [x] **CSV export of statistics** — partner (daily series + ranking with variants) and admin (full list)
- [x] **A/B with more variants** — up to 4 variants with configurable weights and a declarable winner
- [x] **Certificates with QR in the PDF** — `/certificate/course/<serial>` with verifiable QR

### 📦 Lote T — completed in v2.65.0 ✔️
- [x] **Device/platform targeting** — ads served only in the native app (Cordova) or only in the browser (`ads.target_device`)
- [x] **Monthly partner report in PDF** — printable month summary with a daily chart, totals, ranking and simulated value (beyond email/notification)
- [x] **Segmented preview** — admin/partner simulate "what an MZ visitor sees in en" before approving (`matchesSim`)
- [x] **Frequency cap for banner/native too** — per-user/day limit per ad beyond the interstitial (on-device counting)
- [x] **Public certificate verification with course data** — `/verify/<serial>` shows workload and final grade (instructor opt-in)

### 📦 Lote U — completed in v2.66.0 ✔️ + /docs documentation
- [x] **A/B testing with significance report** — per-variant badge in the partner ranking: two-tailed z-test (p < 0.05), minimum 100 impressions per variant before pronouncing
- [x] **Monthly report CSV export** — "CSV" button on the monthly report card: the month's daily series + a TOTAL row
- [x] **Course/page category targeting** — `ads.target_categories` (comma-separated names); AdSlot receives the page category (catalogue and blog); partner/admin editor with category chips; segmented simulation gains the 4th dimension
- [x] **In-app campaign preview** — Browser/Native app toggle in the editor: Android phone frame with status bar
- [x] **Grade also on the certificate PDF** — `/certificate/course/<serial>` shows workload and final grade when the opt-in is active
- [x] **Full documentation (/docs)** — public hub with 9 guides (public, student, instructor, institutional, sponsor, partner, donations, tools, features), sidebar, deep links, footer + sitemap; content ×8 languages

### 📦 Lote X (2nd generation, after the v2.68 Lote W) — delivered in v2.69.0 ✔️
- [x] **Per-course enrolment/progress export (instructor)** — CSV per course with student, progress, quizzes and issued certificate
- [x] **Searchable documentation FAQ** — client-side search on the /docs hub (titles and bodies) and per-section anchors
- [x] **Documentation widgets on the dashboard** — context tip cards linked to the docs: a new instructor sees the course tutorial on first access
- [x] **Dynamic course sitemap** — /sitemap.xml includes every catalogue course (per-course guide SEO) — live since v2.8/v2.21
- [x] **Partner playbook PDF** — ad best-practices guide generated from docs.partner

### 🧭 Future queue (unscheduled — no date commitment)
- Lab: JOIN and aggregates (COUNT/AVG) in miniSQL; multiple ORDER BY columns
- Lab: rainbow brackets + sticky scroll (XCoder parity); a real Python/SQL REPL experience in the browser is deliberately NOT planned (heavy runtimes download inside the app only)
- AI auto-captions for direct videos — needs a transcription provider
- iOS app (Cordova) — once an Apple Developer account exists

*(Already shipped earlier: AI moderation of the Q&A and AI syllabus import — v2.90.0; full offline reading mode — v2.91.0.)*


---


## 🧭 Principles
1. **Database only** — no simulated content in production; honest empty states.
2. **No PC** — everything actionable via UI (wizard/admin) or GitHub Actions.
3. **Mobile-first** — every new feature must work in the Android app.
4. **i18n always** — every new string lands in all 8 languages.
5. **Accessibility** — contrast checked in both theme modes.
