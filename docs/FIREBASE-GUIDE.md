# Firebase — Step-by-step guide (Carsai LMS)

> Versão PT: [docs/FIREBASE-GUIA.md](FIREBASE-GUIA.md)

Since **v2.93** the platform is **Firebase-ready**: the code, the push service
worker, the status panel and the variable names already exist. When you bring
the keys, just paste them — **no new code deploy required** (beyond a Vercel
redeploy so the variables take effect).

## Where Firebase is used

| Use | Status | Notes |
|-----|--------|-------|
| Push (FCM — browser/PWA) | Ready | `requestFcmToken()` + `/firebase-messaging-sw.js` generated with your keys |
| Firebase Analytics | Ready | `initFirebaseAnalytics()` — honours Do-Not-Track |
| Firebase Auth (Google login etc.) | Planned | Next batch, once keys are live in production |
| Manual scripts (gtag/Measurement) | Available since v2.44 | Admin → Settings → Analytics (paste snippets) |

## Step 1 — Create the project

1. Open <https://console.firebase.google.com> and click **Add project**.
2. Name it (e.g. `Carsai LMS`) and follow the wizard (Analytics may stay on).
3. On the project page, click the **`</>`** icon (Web) to register a
   **Web App** — nickname `carsailms` and register.

## Step 2 — Copy the keys

Firebase shows a `firebaseConfig` block with these values:

| Firebase key | Environment variable in Carsai LMS |
|--------------|-------------------------------------|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| *(browser push)* VAPID key | `NEXT_PUBLIC_FIREBASE_VAPID_KEY` |

The **VAPID** key lives in *Project settings → Cloud Messaging → Web Push
certificates* (only needed for browser/PWA push).

## Step 3 — Paste the keys

**Production (Vercel):**
1. Vercel → `carsailms` project → **Settings → Environment Variables**.
2. Add the 5 variables (Production + Preview + Development).
3. **Deployments → Redeploy** the latest deployment (variables only apply on redeploy).

**Local development:** create `.env.local` at the repo root with the same
`NEXT_PUBLIC_FIREBASE_...=value` lines and restart `npm run dev`.

> The **wizard** (step 5) and the *Admin → Settings → Firebase* panel always
> show the real client-side key status: green = present, amber = missing.

## Step 4 — Verify

1. Open production → *Admin → Settings → Firebase* — all chips green.
2. To test a push: Firebase Console → **Cloud Messaging** → create a test
   campaign for browsers using your browser's FCM token.
   (The per-user permission/token button ships in the next batch.)

## Security

- `NEXT_PUBLIC_*` keys are **public by design** — the Firebase SDK runs in the
  user's browser. This is normal and not a risk by itself.
- Data protection comes from **Firebase security rules** and our server
  (the keys alone grant no access to anything).
- Recommended: restrict the API key by domain in Google Cloud Console
  (*Credentials → Website restrictions*) to `carsailms.vercel.app` and your
  own domain.



## What's new in v2.95 — keys in the database (no redeploy)

The owner asked: «VAPID and other things we'll put via database». Done:

1. **Where to paste now:** Admin → Settings → Discord/Firebase tab →
   Firebase section. Six fields (`fb_apikey`, `fb_project_id`, `fb_sender_id`,
   `fb_app_id`, `fb_vapid`, `fb_storage_bucket`). Click **Save** and it works
   immediately — **no redeploy needed**.
2. **Env still works:** any empty DB field falls back to the matching
   `NEXT_PUBLIC_FIREBASE_*` (field by field). You can mix: everything in the DB
   and VAPID via env, or the other way around.
3. **Security:** Firebase web keys are PUBLIC by design (identifiers, not
   secrets) — that's why they can live in the DB and reach the browser. What
   never reaches the browser: `push_fcm_key` (FCM server key) and the
   `push_vapid_private` pair — both stay on the server secret list and also
   accept DB values (the admin saves them in Settings; the server picks them up).
4. **Where each value comes from** (Firebase console → Project settings):
   - API key, Project ID, Sender ID: **General** tab.
   - App ID: careful — `google-services.json` only carries **Android App IDs**
     (`…:android:…`). For browser push you need the App ID of a **Web app**:
     on the same page click the **Web (`</>`)** icon to register the web app
     and copy the `appId…:web:…`.
   - VAPID: **Cloud Messaging** → **Web Push certificates** → generate/copy
     the public key (`BB…` pair).
5. **APK:** `google-services.json` (project `carsai-lms`, apps `com.carsailms`
   + `com.carsaimz.lms`) is now at the **repo root**; `cap-android-patch.mjs`
   copies it into the build and wires the `google-services` Gradle plugin
   (4.4.2) whenever the `applicationId` matches — native FCM becomes
   plug-and-play for a future @capacitor-firebase/messaging.
6. **Social login = Supabase third-party OAuth** (owner decision: «only when
   activated»). Nothing to configure on the Carsai side: enable the provider in
   the **Supabase** console (Authentication → Providers) and its button shows
   up on the auth page by itself (Google, GitHub, Facebook, Apple, Microsoft,
   Discord, LinkedIn, GitLab, Bitbucket, Keycloak, X, Spotify, Twitch, WorkOS,
   Figma). Disable → the button disappears. The callback (token fragment →
   `/api/auth action=oauth`) has existed since v2.20 and is provider-agnostic.

## Quick questions


**Is this required for the APK?** No. The Capacitor APK works without
Firebase; FCM adds browser/PWA push today and native push later.

**Wasn't Firebase already in the wizard?** Wizard step 5 already saved these
same 4 variables since v1 — v2.93 adds the code that actually USES them
(lazy SDK, push service worker, status panel, guides).
