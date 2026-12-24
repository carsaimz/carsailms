// Carsai Academy — v2.115: CONFIGURAÇÃO LOCAL da app (regra: «arquivo para algumas
// configurações locais… pelo menos Firebase e outros dados que podem ser
// processados localmente»).
// ══════════════════════════════════════════════════════════════════════
// public/app-config.json é GERADO no build (scripts/gen-app-config.mjs) a
// partir das env NEXT_PUBLIC_* e viaja DENTRO do pacote:
//   • na app (Capacitor/Electron) o ficheiro é servido do DISCO — a app
//     arranca com Firebase/Supabase configurados SEM rede e SEM tocar na BD;
//   • no site é servido pelo CDN (mesma ordem de resolução).
// Resolução final da config Firebase (src/lib/firebase.ts):
//   BD (site_settings.fb_*) → ESTE ficheiro → env NEXT_PUBLIC_FIREBASE_*
// ⚠️ Só valores públicos por design (ids Firebase, Supabase URL+anon, VAPID
//    pública) — segredos NUNCA entram aqui (vivem só no servidor).

export interface LocalAppConfig {
  generated_at?: string
  supabase?: { url?: string; anonKey?: string }
  firebase?: {
    apiKey?: string
    projectId?: string
    messagingSenderId?: string
    appId?: string
    storageBucket?: string
    vapidKey?: string
  }
}

let cache: Promise<LocalAppConfig | null> | null = null

/** Carrega /app-config.json (uma vez por sessão; falha silenciosa = sem ficheiro). */
export function loadLocalAppConfig(): Promise<LocalAppConfig | null> {
  if (typeof window === 'undefined') return Promise.resolve(null)
  cache ??= fetch('/app-config.json', { cache: 'force-cache' })
    .then((r) => (r.ok ? (r.json() as Promise<LocalAppConfig>) : null))
    .catch(() => null)
  return cache
}
