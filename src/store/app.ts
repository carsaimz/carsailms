// Carsai LMS — Store global (Zustand)
'use client'
import { create } from 'zustand'
import { api, type ProfileLite } from '@/lib/client'

export interface Route {
  path: string                          // ex: 'student/dashboard'
  params: Record<string, string>        // ex: { id: 'crs1' }
}

interface AppState {
  profile: ProfileLite | null
  sessionLoaded: boolean
  demoMode: boolean
  settings: Record<string, unknown>
  settingsLoaded: boolean
  route: Route
  navigate: (path: string, params?: Record<string, string>) => void
  loadSession: () => Promise<void>
  loadSettings: () => Promise<void>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
}

function parseHash(): Route {
  if (typeof window === 'undefined') return { path: 'home', params: {} }
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [pathPart, query] = hash.split('?')
  const params: Record<string, string> = {}
  if (query) {
    for (const [k, v] of new URLSearchParams(query)) params[k] = v
  }
  return { path: pathPart || 'home', params }
}

export const useApp = create<AppState>((set, get) => ({
  profile: null,
  sessionLoaded: false,
  demoMode: false,
  settings: {},
  settingsLoaded: false,
  route: { path: 'home', params: {} },

  navigate: (path, params = {}) => {
    const qs = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')
    window.location.hash = `/${path}${qs ? `?${qs}` : ''}`
  },

  loadSession: async () => {
    try {
      const res = await api.me()
      set({ profile: res.profile, demoMode: res.demoMode, sessionLoaded: true })
    } catch {
      set({ profile: null, sessionLoaded: true })
    }
  },

  refreshSession: async () => {
    try {
      const res = await api.me()
      set({ profile: res.profile, demoMode: res.demoMode })
    } catch { /* manter */ }
  },

  loadSettings: async () => {
    try {
      const res = await api.settings()
      set({ settings: res.settings || {}, settingsLoaded: true, demoMode: res.demoMode })
    } catch {
      set({ settingsLoaded: true })
    }
  },

  logout: async () => {
    await api.auth('logout', {})
    set({ profile: null })
    get().navigate('home')
  },
}))

// Listener global do hash
export function initHashRouter(onChange: (r: Route) => void) {
  const handler = () => {
    const r = parseHash()
    onChange(r)
    window.scrollTo({ top: 0 })
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', handler)
    handler()
  }
  return () => window.removeEventListener('hashchange', handler)
}
