// Carsai Academy — Store global (Zustand) — router com History API (URLs reais: /courses, /admin, ...)
// Links antigos /#/rota são convertidos automaticamente para /rota (compatibilidade com QR codes e partilhas).
'use client'
import { create } from 'zustand'
import { api, type ProfileLite } from '@/lib/client'
import { APP_BUNDLE, whenIdle } from '@/lib/app-shell'
import { normSiteName } from '@/lib/utils'
import { setFirebaseDbConfig, setFirebaseLocalConfig } from '@/lib/firebase'
import { loadLocalAppConfig } from '@/lib/app-config'
import { noteAdPageView } from '@/lib/ad-pacing'
import type { MyCosmetics } from '@/lib/types'

export interface Route {
  path: string                          // ex: 'student/dashboard' (sem barra inicial; 'home' = /)
  params: Record<string, string>        // ex: { id: 'crs1' }
}

// Evento interno disparado após pushState (popstate só cobre voltar/avançar)
export const NAV_EVENT = 'carsai:navigate'

interface AppState {
  profile: ProfileLite | null
  sessionLoaded: boolean
  settings: Record<string, unknown>
  settingsLoaded: boolean
  route: Route
  // v2.18: cosméticos da loja (tag/moldura equipada) — carregados quando há sessão
  cosmetics: MyCosmetics | null
  navigate: (path: string, params?: Record<string, string>, opts?: { replace?: boolean }) => void
  loadSession: () => Promise<void>
  loadSettings: () => Promise<void>
  loadCosmetics: () => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

/** Constrói URL real a partir de path relativo ('courses', 'admin/users', 'home') + params */
export function urlFor(path: string, params: Record<string, string> = {}): string {
  const clean = path.replace(/^\/+|\/+$/g, '')
  const base = !clean || clean === 'home' ? '/' : `/${clean}`
  const qs = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
  return qs ? `${base}?${qs}` : base
}

/** Área inicial de acordo com o role da conta (admin/instructor/student) */
export function areaForRole(role?: string | null): string {
  if (role === 'admin') return 'admin/dashboard'
  if (role === 'instructor') return 'instructor/dashboard'
  return 'student/dashboard'
}

/** Prefixo de rotas permitidas para cada role (admin tem acesso a tudo) */
function rolePrefix(role?: string | null): string {
  if (role === 'admin') return 'admin/'
  if (role === 'instructor') return 'instructor/'
  return 'student/'
}

/** Redirect automático para a área da conta. Se `redirect` foi guardado (rota
 *  pretendida antes do login) e é compatível com o role, vai para lá. */
export function navigateToArea(role: string | null | undefined, redirect?: string): void {
  const { navigate } = useApp.getState()
  const target = redirect && redirect !== 'auth' && (redirect.startsWith(rolePrefix(role)) || redirect === 'profile')
    ? redirect
    : areaForRole(role)
  navigate(target, {}, { replace: true })
}

/** Converte links antigos /#/rota?id=... para URLs reais in-place (replaceState) */
function migrateLegacyHash(): void {
  if (typeof window === 'undefined') return
  const { hash, search } = window.location
  if (hash && hash.startsWith('#/')) {
    const target = hash.slice(1) // '/courses?id=5'
    const final = target.includes('?') || !search ? target : `${target}${search}`
    try {
      window.history.replaceState(null, '', final)
    } catch { /* ignore */ }
  }
}

// ─── v2.139 (AM): profundidade de histórico EMPURRADO nesta sessão ──────────
// O botão voltar nativo (@capacitor/app → backButton) usa-a para decidir entre
// «history.back()» (há navegação desta sessão para desfazer) e «navigate
// ('home')» (chegou por deep link em arranque a frio — não há para onde
// voltar). pushState conta; replaceState não; popstate (voltar) devolve.
let appHistoryDepth = 0
export function getAppHistoryDepth(): number { return appHistoryDepth }
function notePush(): void { appHistoryDepth++ }
function notePop(): void { appHistoryDepth = Math.max(0, appHistoryDepth - 1) }

function parseLocation(): Route {
  if (typeof window === 'undefined') return { path: 'home', params: {} }
  // v2.27 — modo app (Cordova/Electron): a UI vive em index.html local; a rota
  // viaja no fragmento (#/student/learn?x=1) para sobreviver a reload/abertura.
  if (APP_BUNDLE) {
    const hash = window.location.hash
    const raw = hash && hash.startsWith('#/') ? hash.slice(1) : ''
    const [p, q] = raw.split('?')
    const params: Record<string, string> = {}
    const qs = q || (p.includes('?') ? '' : window.location.search.replace(/^\?/, ''))
    if (qs) for (const [k, v] of new URLSearchParams(qs)) params[k] = v
    const path = p.replace(/^\/+|\/+$/g, '')
    if (!path && window.location.search) {
      for (const [k, v] of new URLSearchParams(window.location.search)) params[k] = v
    }
    if (path) return { path, params }
    // v2.139 (AN): arranque a frio é SEMPRE do zero (regra: «app sempre abre
    // onde parou da última vez, mesmo fechando por completo — fica parecendo
    // onresume»). O restauro localStorage da v2.108 sobrevivia à morte do
    // processo e repunha a última rota no cold start; pior: «ecoava» no botão
    // voltar — back chegava à entrada sem hash e o restauro repunha a MESMA
    // rota, parecendo que o voltar não fazia nada. Agora: cold start → home
    // (deep links entram pelo appUrlOpen/getLaunchUrl, não por aqui); em
    // processo, reload mantém o hash (#/rota) e restaura por aí; onresume
    // (processo vivo) nunca recarrega — o WebView preserva a página.
    return { path: 'home', params }
  }
  migrateLegacyHash()
  const clean = window.location.pathname.replace(/^\/+|\/+$/g, '')
  const params: Record<string, string> = {}
  if (window.location.search) {
    for (const [k, v] of new URLSearchParams(window.location.search)) params[k] = v
  }
  return { path: clean || 'home', params }
}

export const useApp = create<AppState>((set, get) => ({
  profile: null,
  sessionLoaded: false,
  settings: {},
  settingsLoaded: false,
  route: { path: 'home', params: {} },
  cosmetics: null,

  navigate: (path, params = {}, opts) => {
    if (typeof window === 'undefined') return
    const url = urlFor(path, params)
    // v2.139 (AM): pushState desta sessão conta para o voltar nativo (replace não)
    if (!opts?.replace) notePush()
    // v2.27 — modo app: rotas no fragmento (o WebView só serve index.html)
    if (APP_BUNDLE) {
      const hashUrl = url === '/' ? '#/' : `#${url}`
      if (opts?.replace) window.history.replaceState(null, '', hashUrl)
      else window.history.pushState(null, '', hashUrl)
      window.dispatchEvent(new Event(NAV_EVENT))
      return
    }
    if (opts?.replace) window.history.replaceState(null, '', url)
    else window.history.pushState(null, '', url)
    window.dispatchEvent(new Event(NAV_EVENT))
  },

  loadSession: async () => {
    // v2.94.0: 1) pinta já com a cache (se fresca); 2) revalida sempre em fundo
    // v2.108 (regra: «a sessão na app depende de dados móveis — sem internet, ao
    // entrar fica sem sessão»): a cache do perfil passou de sessionStorage (TTL
    // 10 min — morria com o processo da app e expirava rápido) para localStorage
    // com TTL de 30 DIAS: a UI arranca LOGADO mesmo offline; a rede revalida em
    // fundo e o falhanço de rede NUNCA desloga quem tem cache (só limpa quem
    // nunca teve). Padrão offline-first.
    const cached = readCache<ProfileLite | null>(BOOT_PROFILE_KEY, PROFILE_TTL)
    if (cached.hit) {
      set({ profile: cached.v, sessionLoaded: true })
      // v2.158 (DD): cosméticos são decoração — carregam ocioso, nunca
      // competem com o primeiro paint no telemóvel
      if (cached.v && !get().cosmetics) whenIdle(() => void get().loadCosmetics())
    }
    try {
      const res = await api.me()
      writeCache(BOOT_PROFILE_KEY, res.profile)
      // só substitui quando muda — evita re-render com objecto novo igual
      const same = JSON.stringify(get().profile) === JSON.stringify(res.profile ?? null)
      if (!same) set({ profile: res.profile })
      set({ sessionLoaded: true })
      if (res.profile) whenIdle(() => void get().loadCosmetics())
      else set({ cosmetics: null })
    } catch {
      // falha de rede (sem dados móveis): MANTÉM o perfil da cache — o
      // utilizador NÃO é deslogado por falta de internet; sem cache nenhuma,
      // visitante
      set({ sessionLoaded: true })
      if (!cached.hit) set({ profile: null, cosmetics: null })
    }
  },

  // v2.18: tag/moldura equipada + VIP (para sidebars, leaderboard e perfil)
  loadCosmetics: async () => {
    try {
      const r = await api.view<MyCosmetics>('my_cosmetics')
      set({ cosmetics: r.data || null })
    } catch { set({ cosmetics: null }) }
  },

  refreshSession: async () => {
    try {
      const res = await api.me()
      set({ profile: res.profile })
      writeCache(BOOT_PROFILE_KEY, res.profile)
    } catch { /* manter */ }
  },

  loadSettings: async () => {
    // v2.115: config LOCAL (public/app-config.json, gerado no build) — a app
    // arranca com Firebase SEM esperar pela BD (offline-friendly; resolução
    // BD → local → env fica no firebase.ts)
    void loadLocalAppConfig().then((c) => { if (c?.firebase) setFirebaseLocalConfig(c.firebase) })
    // v2.94.0: mesmos padrão cache+revalida do loadSession (10 min)
    // v2.108: settings também no localStorage — offline arranca com a última
    // configuração conhecida (TTL de frescura mantém-se 10 min; acima disso
    // revalida mas, sem rede, o valor antigo é melhor que ecrã vazio)
    const cached = readCache<Record<string, unknown>>(BOOT_SETTINGS_KEY, SETTINGS_TTL)
    if (cached.hit) {
      set({ settings: { ...(cached.v || {}), site_name: normSiteName((cached.v || {}).site_name) }, settingsLoaded: true })
      setFirebaseDbConfig(cached.v) // v2.95: FCM pode arrancar já com a config da cache
    }
    try {
      const res = await api.settings()
      writeCache(BOOT_SETTINGS_KEY, res.settings || {})
      set({ settings: { ...(res.settings || {}), site_name: normSiteName((res.settings || {}).site_name) }, settingsLoaded: true })
      setFirebaseDbConfig(res.settings) // v2.95: fb_* da BD (VAPID etc. sem redeploy)
    } catch {
      // v2.108: sem rede e cache expirada — usa o valor ANTIGO se existir
      if (!cached.hit) {
        const stale = readCache<Record<string, unknown>>(BOOT_SETTINGS_KEY, Number.MAX_SAFE_INTEGER)
        if (stale.hit) set({ settings: stale.v || {} })
      }
      set({ settingsLoaded: true })
    }
  },

  logout: async () => {
    await api.auth('logout', {})
    clearBootCache()
    set({ profile: null, cosmetics: null })
    get().navigate('home')
  },
}))

// Listener global do router (History API: popstate para voltar/avançar + NAV_EVENT para pushState)
export function initRouter(onChange: (r: Route) => void) {
  const handler = (e?: Event) => {
    // v2.139 (AM): voltar/avançar devolve uma unidade de profundidade de push
    if (e?.type === 'popstate') notePop()
    const r = parseLocation()
    // v2.108: PACING de intersticiais — cada mudança de página conta (10
    // páginas visitante / 15 sessão iniciada — ver src/lib/ad-pacing.ts)
    noteAdPageView()
    onChange(r)
    window.scrollTo({ top: 0 })
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('popstate', handler)
    window.addEventListener(NAV_EVENT, handler)
    handler()
  }
  return () => {
    window.removeEventListener('popstate', handler)
    window.removeEventListener(NAV_EVENT, handler)
  }
}

// ─── v2.94.0: cache de arranque (site «rápido» — pedido do produto) ───────────
// PT: O primeiro arranque espera pela API (cold start da Vercel + Supabase).
//     Nas visitas seguintes o perfil e as settings voltam da cache (TTL curto)
//     e a UI pinta INSTANTANEAMENTE; a rede revalida em fundo e corrige
//     qualquer alteração — padrão stale-while-revalidate.
// EN: First boot waits on the API (Vercel cold start + Supabase). Subsequent
//     visits restore profile/settings from cache (short TTL) and the UI paints
//     INSTANTLY; the network revalidates in the background.
// v2.108 (regra: «queria que persistisse localmente»): sessionStorage →
// LOCALSTORAGE — o perfil sobrevive à morte do processo da app (onresume) e
// continua válido offline dentro do TTL; o logout limpa tudo.
const BOOT_PROFILE_KEY = 'carsai:boot:v1:profile'
const BOOT_SETTINGS_KEY = 'carsai:boot:v1:settings'
const PROFILE_TTL = 30 * 24 * 60 * 60_000  // perfil: 30 dias (offline-first)
const SETTINGS_TTL = 10 * 60_000           // settings: 10 min (sempre revalidadas)

function readCache<T>(key: string, ttl: number): { hit: boolean; v: T | null } {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return { hit: false, v: null }
    const j = JSON.parse(raw) as { ts?: number; v?: T }
    if (!j || typeof j.ts !== 'number' || Date.now() - j.ts > ttl) return { hit: false, v: null }
    return { hit: true, v: (j.v ?? null) as T | null }
  } catch { return { hit: false, v: null } }
}

function writeCache(key: string, v: unknown): void {
  try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), v })) } catch { /* ignore */ }
}

function clearBootCache(): void {
  try {
    localStorage.removeItem(BOOT_PROFILE_KEY)
    localStorage.removeItem(BOOT_SETTINGS_KEY)
    // v2.139 (AN): a última rota deixou de ser persistida (cold start é sempre
    // do zero) — nada mais a esquecer aqui
  } catch { /* ignore */ }
}

// Compatibilidade com código existente
export const initHashRouter = initRouter
