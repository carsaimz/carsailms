// Carsai Academy — v2.27: interceptor de fetch para a app nativa (Cordova/Electron)
// PT: Reescreve pedidos relativos '/api/…' para a API de produção e injecta os
//     headers de autenticação da app (Bearer). Cobre TUDO — api.*, fetch directos
//     e código futuro — com um único ponto de intervenção.
// EN: Rewrites relative '/api/…' requests to the production API and injects the
//     app auth headers (Bearer). Covers everything — api.*, direct fetches and
//     future code — with a single point of intervention.
'use client'
import { APP_BUNDLE, API_BASE, authHeaders } from './app-shell'

declare global {
  interface Window { __carsaiFetchPatched?: boolean }
}

if (APP_BUNDLE && typeof window !== 'undefined' && !window.__carsaiFetchPatched) {
  window.__carsaiFetchPatched = true
  const original = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const raw = typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url
    // apenas caminhos relativos da nossa API (URLs absolutas passam ilesas)
    if (raw.startsWith('/api/') || raw === '/api') {
      const headers = new Headers(
        init?.headers
        || (input instanceof Request ? input.headers : undefined)
        || undefined,
      )
      const auth = authHeaders()
      if (!headers.has('Authorization') && auth.Authorization) headers.set('Authorization', auth.Authorization)
      if (!headers.has('X-Carsai-App')) headers.set('X-Carsai-App', '1')
      return original(`${API_BASE}${raw}`, { ...init, headers })
    }
    return original(input as RequestInfo, init)
  }
}

export {}
