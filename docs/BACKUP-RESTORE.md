# 💾 Backup & Restore — Carsai Academy

🌐 English · [🇵🇹 Português](BACKUP-RESTAURO.md)

> Operations runbook for platform data backups (v2.24+).

## 1. Export a backup (JSON)

**Panel:** `Admin → Database → Full backup → Export backup (JSON)`

- Downloads a `carsai-backup-YYYY-MM-DD-HHMM.json` file with **all manageable tables** from the database manager whitelist.
- Limit: **1000 rows per table** (the JSON sets `truncated: true` when a table was cut; `count` shows the real total).
- Every export is recorded in `activity_logs` (`db.backup` action).
- Recommendation: export **weekly** (or before any risky operation in the SQL Editor) and keep the file in a safe place (Google Drive, external disk, etc.).

> Note: the backup contains sensitive data (profiles, emails, base64 receipts). Store the file encrypted or in a confidential location.

## 2. What is included

Profiles, courses, lessons, quizzes, enrollments, progress, payments, coupons, invoices, certificates, reviews, blog, messages, notifications, gamification (points/badges/streak), site settings, among others — the same whitelist visible in `Admin → Database`.

**Not included** (managed outside the database):

- Auth users (Supabase `auth.users`) — *profiles* come in the backup, but login credentials do not.
- Supabase configuration (API keys, OAuth providers, SMTP).
- Storage files (if any).

## 3. Restore

### Scenario A — partial loss (specific table(s))

1. Open the backup JSON and locate the table (`tables.<name>.rows`).
2. Generate `INSERT`s from the rows (any JSON→SQL converter) and paste them into the **SQL Editor** (`Admin → Database → SQL Editor`) or the Supabase SQL Editor.
3. Respect primary keys (the backup carries the original IDs — the `INSERT`s must not omit `id`).

### Scenario B — total loss (new Supabase project)

1. Create the Supabase project and run the full `supabase/schema.sql` (creates tables + RLS + functions).
2. Recreate users: in Supabase, `Authentication → Users → Add user` (create the admin first; the rest can be recreated via `Admin → Bulk enrollment` or by asking users to register again).
3. Import each table's rows (Scenario A, table by table, starting with `profiles`, `categories`, `courses`, `lessons`).
4. Verify in the panel: counts in `Admin → Database`, public catalogue and login.

### Scenario C — active project (recommended, preventive)

Enable Supabase managed backups (**Settings → Add-ons → Point-in-Time / Daily backups**) — Pro plan. This manual runbook is the alternative on the free plan.

## 4. Post-restore checklist

- [ ] Admin login works and sees `Admin → Database` with correct counts
- [ ] Public catalogue (`/courses`) shows the courses
- [ ] A test enrollment appears in `enrollments`
- [ ] SMTP reconfigured in `Admin → Settings → Email` (the SMTP password is not in the backup — paste it again)
- [ ] Payment keys re-pasted (Stripe/PayPal/M-Pesa/e-Mola) — they are not in the backup either
