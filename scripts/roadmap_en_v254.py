#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# v2.54: ROADMAP.md (EN) — secção v2.54 no Concluído + secção pendente zerada (Lote X)
p = 'ROADMAP.md'
src = open(p, encoding='utf-8').read()

sec = """### v2.54 — Lote W complete: WebCal, AI-free syllabus import, notebook export, digest preference (2026-09-26)
- [x] **WebCal subscription (W-1)**: "Copy WebCal URL" in the calendar — personal-token URL (`/api/ics?token=…`) so Google/Apple Calendar sync on their own; DB-generated token handed only to its owner (`?info=1`), revocable in `user_prefs`
- [x] **AI-free syllabus import (W-2)**: paste the plan (1 lesson/line) → numbering and bullets stripped → draft with "{n} lessons detected" → create the lessons in order
- [x] **Notebook export (W-3)**: MD/CSV buttons in the student notebook — every note of the course with lesson title and date (CSV with BOM)
- [x] **Digest preference (W-4)**: "Automatic digest" card in the profile with Weekly/Monthly/Off stored in `user_prefs`; weekly cron serves 'weekly', the new monthly run (1st, `?mode=monthly`) serves 'monthly', 'off' never receives
- [x] Hygiene: schema v2.54 (`user_prefs` with `ics_token` + `digest_freq`, owner RLS), /api/ics ×3 modes, /api/data user_prefs, monthly cron in vercel.json, +14 i18n keys ×8 languages — i18n-check 0 missing

"""

anchor1 = "### v2.53 — Lote V complete: instructor digest, weekly study goal, shop bundles & gifts, PDF reports (2026-09-26)"
assert src.count(anchor1) == 1, 'âncora v2.53 não encontrada'
src = src.replace(anchor1, sec + anchor1)

lines = src.split('\n')
i = next(i for i, l in enumerate(lines) if l.startswith('## 🔜 Next up'))
j = next(i for i, l in enumerate(lines) if l.startswith('## 🧭 Principles'))
new_pending = """## 🔜 Next up (v2.54 roadmap)

> **Lote W DELIVERED in v2.54**: WebCal, AI-free syllabus import, notebook export, digest preference — see "Completed".
> **Deploy status**: production is still 2.50.0 — the GitHub storage incident keeps the GitHub→Vercel webhooks down (v2.51–v2.54 pushed but not deployed). When the webhook recovers OR the owner runs a manual Redeploy, ALL FOUR versions land at once.
> Cron note: real frequency depends on the Vercel plan (Hobby throttles); for immediate tests use the manual admin buttons.

### 🔑 Owner actions (need your credentials/device)
- [ ] **Deploy 2.51–2.54**: Vercel (phone browser) → Deployments → Redeploy of the latest commit — brings all four versions together
- [ ] **Re-apply the schema** (Admin → Database → "Repair schema") ONCE AFTER the deploy — a single run creates everything pending from v2.51 to v2.54, including `user_prefs` (WebCal + digest)
- [ ] **Test WebCal**: student calendar → "Copy WebCal URL" → Google Calendar → "Other calendars" → "From URL"
- [ ] **Create the first shop bundle + gift items** (Admin → Shop) — v2.53
- [ ] Paste SMTP credentials in Settings → Email + "Test SMTP" — unlocks transactional emails and BOTH weekly digests (now with a Weekly/Monthly/Off preference per user)
- [ ] Enable real payment credentials: Stripe (sk_live), PayPal, M-Pesa Vodacom, e-Mola in Settings → Payments
- [ ] (Optional) own AI provider in Settings → Chatbot or env `ZAI_BASE_URL`/`ZAI_API_KEY` on Vercel
- [ ] Actions reruns (android-build/windows-build) for APK/AAB 2.47–2.54 once the GitHub storage incident ends — via UI/API, NO new push
- [ ] Test password recovery end-to-end with real SMTP
- [ ] (Future) iOS app (Cordova) when an Apple Developer account exists

### 📦 Lote X — proposal for the next release
- [ ] **WebCal token revoke/reset** — "generate new token" button in the profile (invalidates the old URL)
- [ ] **Digest preview** — the admin previews one user's digest before sending
- [ ] **Notebook global search** — ⌘K also searches inside notes
- [ ] **Syllabus modules** — "Module X" lines group lessons (when the LMS gains modules)
- [ ] **Instructor calendar subscription** — instructors also subscribe to their courses' schedule

### 🧪 Backlog for the next phase (prioritised ideas)
- [ ] AI auto-captions for direct videos (needs an AI provider)
- [ ] AI moderation of the Q&A (flag sensitive content before the instructor sees it)
- [ ] Full offline reading mode in the PWA (lesson PDFs and text cached)
- [ ] AI syllabus import (PDF/DOCX → course draft)
- [ ] ANNUAL category podium (besides monthly) and cohort challenges

---

"""
lines[i:j] = new_pending.split('\n')
open(p, 'w', encoding='utf-8').write('\n'.join(lines))
print('ROADMAP.md actualizado: v2.54 no Concluído + pendente zerada (Lote X)')
