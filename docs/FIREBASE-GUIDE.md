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

## Quick questions

**Is this required for the APK?** No. The Capacitor APK works without
Firebase; FCM adds browser/PWA push today and native push later.

**Wasn't Firebase already in the wizard?** Wizard step 5 already saved these
same 4 variables since v1 — v2.93 adds the code that actually USES them
(lazy SDK, push service worker, status panel, guides).
