// Carsai Academy — v2.93: Firebase PREPARADO (plug-and-play)
// ═══════════════════════════════════════════════════════════════
// PT: As chaves vêm da configuração → tudo funciona sem mais código. A configuração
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

// ─── v2.95: configuração também na BASE DE DADOS (site_settings.fb_*) ──────
// Requisito: «Vapid e outras coisas vamos botar via banco de dados» —
// o Admin cola as chaves em Admin → Definições e fica a funcionar SEM redeploy.
// Ordem de resolução por campo: BD (fb_*) → env (NEXT_PUBLIC_FIREBASE_*).
export interface FirebaseCfg {
  apiKey: string
  projectId: string
  messagingSenderId: string
  appId: string
  vapidKey: string
  storageBucket: string
}

let dbCfg: Partial<FirebaseCfg> = {}

// v2.115: config LOCAL (public/app-config.json — gerado no build, viaja dentro
// do pacote da app). A app arranca com Firebase SEM rede e SEM tocar na BD.
let localCfg: Partial<FirebaseCfg> = {}

/** Chamado pelo store com o /app-config.json local (carregado uma vez). */
export function setFirebaseLocalConfig(c: Partial<FirebaseCfg> | null | undefined): void {
  if (!c || typeof c !== 'object') return
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  localCfg = {
    apiKey: str(c.apiKey),
    projectId: str(c.projectId),
    messagingSenderId: str(c.messagingSenderId),
    appId: str(c.appId),
    vapidKey: str(c.vapidKey),
    storageBucket: str(c.storageBucket),
  }
}

/** Chamado pelo store quando as settings chegam (e a cada revalidação). */
export function setFirebaseDbConfig(s: Record<string, unknown> | null | undefined): void {
  if (!s || typeof s !== 'object') return
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  dbCfg = {
    apiKey: str(s.fb_apikey),
    projectId: str(s.fb_project_id),
    messagingSenderId: str(s.fb_sender_id),
    appId: str(s.fb_app_id),
    vapidKey: str(s.fb_vapid),
    storageBucket: str(s.fb_storage_bucket),
  }
}

/** Config efectiva: BD → config local (app-config.json) → env (campo a campo). */
export function resolveFirebaseConfig(): FirebaseCfg {
  const e = process.env
  return {
    apiKey: dbCfg.apiKey || localCfg.apiKey || e.NEXT_PUBLIC_FIREBASE_API_KEY || '',
    projectId: dbCfg.projectId || localCfg.projectId || e.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
    messagingSenderId: dbCfg.messagingSenderId || localCfg.messagingSenderId || e.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: dbCfg.appId || localCfg.appId || e.NEXT_PUBLIC_FIREBASE_APP_ID || '',
    vapidKey: dbCfg.vapidKey || localCfg.vapidKey || e.NEXT_PUBLIC_FIREBASE_VAPID_KEY || '',
    storageBucket: dbCfg.storageBucket || localCfg.storageBucket || e.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  }
}

/** Completo para arrancar a app (4 chaves base). O VAPID só é exigido para FCM web push. */
export function isFirebaseConfigured(): boolean {
  const c = resolveFirebaseConfig()
  return !!(c.apiKey && c.projectId && c.messagingSenderId && c.appId)
}

/** App Firebase inicializada (lazy — só carrega o SDK se configurado). */
export async function getFirebaseApp(): Promise<import('firebase/app').FirebaseApp | null> {
  if (typeof window === 'undefined' || !isFirebaseConfigured()) return null
  const c = resolveFirebaseConfig()
  try {
    const { initializeApp, getApps, getApp } = await import('firebase/app')
    return getApps().length ? getApp() : initializeApp({
      apiKey: c.apiKey,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || `${c.projectId}.firebaseapp.com`,
      projectId: c.projectId,
      messagingSenderId: c.messagingSenderId,
      appId: c.appId,
      storageBucket: c.storageBucket || undefined,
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
    // v2.95: VAPID da BD (fb_vapid) com fallback para env — nunca mais redeploy
    const vapid = resolveFirebaseConfig().vapidKey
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
