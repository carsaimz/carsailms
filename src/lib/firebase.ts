// Carsai LMS — v2.93: Firebase PREPARADO (plug-and-play)
// ═══════════════════════════════════════════════════════════════
// PT: O dono traz as chaves → tudo funciona sem mais código. A configuração
//     vem de variáveis de ambiente NEXT_PUBLIC_FIREBASE_* (os MESMOS nomes que
//     o wizard Passo 5 e o painel Admin → Definições → Firebase mostram).
//     Nada disto corre se as chaves não estiverem presentes — a app funciona
//     normalmente sem Firebase (zero custo de bundle: import dinâmico).
// EN: v2.93: Firebase scaffolded (plug-and-play). Config comes from
//     NEXT_PUBLIC_FIREBASE_* env vars (same names as wizard step 5 and the
//     admin panel). Nothing runs without keys — dynamic imports keep the
//     bundle clean when Firebase is not configured.
// ═══════════════════════════════════════════════════════════════
// Onde colar as chaves (docs/FIREBASE-GUIA.md):
//   • Vercel → Settings → Environment Variables (+ redeploy)
//   • .env.local para desenvolvimento
//   • GitHub Actions (opcional) para builds da app

export interface FirebaseEnvStatus {
  apiKey: boolean
  projectId: boolean
  messagingSenderId: boolean
  appId: boolean
  vapidKey: boolean
}

/** Estado ACTUAL das variáveis no cliente (para o painel admin mostrar). */
export function firebaseEnvStatus(): FirebaseEnvStatus {
  const e = process.env
  return {
    apiKey: !!e.NEXT_PUBLIC_FIREBASE_API_KEY,
    projectId: !!e.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    messagingSenderId: !!e.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: !!e.NEXT_PUBLIC_FIREBASE_APP_ID,
    vapidKey: !!e.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
  }
}

/** Completo para arrancar a app (4 chaves base). O VAPID só é exigido para FCM web push. */
export function isFirebaseConfigured(): boolean {
  const s = firebaseEnvStatus()
  return s.apiKey && s.projectId && s.messagingSenderId && s.appId
}

/** App Firebase inicializada (lazy — só carrega o SDK se configurado). */
export async function getFirebaseApp(): Promise<import('firebase/app').FirebaseApp | null> {
  if (typeof window === 'undefined' || !isFirebaseConfigured()) return null
  try {
    const { initializeApp, getApps, getApp } = await import('firebase/app')
    return getApps().length ? getApp() : initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY as string,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || `${(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID as string || '')}.firebaseapp.com`,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID as string,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID as string,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID as string,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || undefined,
    })
  } catch (err) {
    console.warn('[firebase] init falhou (chaves inválidas?):', err)
    return null
  }
}

/**
 * Token FCM para notificações push do navegador/PWA (exige
 * NEXT_PUBLIC_FIREBASE_VAPID_KEY + permissão do utilizador).
 * Devolve null quando: sem chaves, browser sem suporte ou permissão negada.
 */
export async function requestFcmToken(): Promise<string | null> {
  if (typeof window === 'undefined' || !isFirebaseConfigured()) return null
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return null
  try {
    const app = await getFirebaseApp()
    if (!app) return null
    const { getMessaging, getToken, isSupported } = await import('firebase/messaging')
    if (!(await isSupported())) return null
    const swUrl = '/firebase-messaging-sw.js'
    const reg = await navigator.serviceWorker.register(swUrl).catch(() => null) ||
      (await navigator.serviceWorker.getRegistration(swUrl) || null)
    if (!reg) return null
    const perm = await Notification.requestPermission()
    if (perm !== 'granted') return null
    const vapid = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
    return await getToken(getMessaging(app), {
      vapidKey: vapid || undefined,
      serviceWorkerRegistration: reg,
    })
  } catch (err) {
    console.warn('[firebase] FCM token indisponível:', err)
    return null
  }
}

/**
 * Analytics do Firebase (opcional; respeita Do-Not-Track por cortesia).
 * Só corre no cliente, com chaves presentes e quando o browser suporta.
 */
export async function initFirebaseAnalytics(): Promise<boolean> {
  if (typeof window === 'undefined' || !isFirebaseConfigured()) return false
  try {
    if (navigator.doNotTrack === '1') return false
    const app = await getFirebaseApp()
    if (!app) return false
    const { getAnalytics, isSupported } = await import('firebase/analytics')
    if (!(await isSupported())) return false
    getAnalytics(app)
    return true
  } catch (err) {
    console.warn('[firebase] analytics indisponível:', err)
    return false
  }
}
