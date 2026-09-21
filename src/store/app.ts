// Carsai LMS — Store global (Zustand) — router com History API (URLs reais: /courses, /admin, ...)
// Links antigos /#/rota são convertidos automaticamente para /rota (compatibilidade com QR codes e partilhas).
'use client'
import { create } from 'zustand'
import { api, type ProfileLite } from '@/lib/client'
import { APP_BUNDLE } from '@/lib/app-shell'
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
    return { path: path || 'home', params }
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
    try {
      const res = await api.me()
      set({ profile: res.profile, sessionLoaded: true })
      if (res.profile) void get().loadCosmetics()
      else set({ cosmetics: null })
    } catch {
      set({ profile: null, sessionLoaded: true })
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
    } catch { /* manter */ }
  },

  loadSettings: async () => {
    try {
      const res = await api.settings()
      set({ settings: res.settings || {}, settingsLoaded: true })
    } catch {
      set({ settingsLoaded: true })
    }
  },

  logout: async () => {
    await api.auth('logout', {})
    set({ profile: null, cosmetics: null })
    get().navigate('home')
  },
}))

// Listener global do router (History API: popstate para voltar/avançar + NAV_EVENT para pushState)
export function initRouter(onChange: (r: Route) => void) {
  const handler = () => {
    const r = parseLocation()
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

// Compatibilidade com código existente
export const initHashRouter = initRouter
