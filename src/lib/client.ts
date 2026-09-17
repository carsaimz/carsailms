// Carsai LMS — Cliente de API (browser)
'use client'

export interface Filter { op: 'eq' | 'neq' | 'in' | 'gte' | 'lte' | 'like' | 'ilike' | 'or'; col: string; val: unknown }

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await r.json().catch(() => ({ error: 'Resposta inválida' }))
  if (!r.ok) throw new Error((json as { error?: string }).error || `HTTP ${r.status}`)
  return json as T
}

export interface DataReq {
  op: 'select' | 'insert' | 'update' | 'upsert' | 'delete'
  table: string
  filters?: Filter[]
  payload?: Record<string, unknown>
  order?: { col: string; ascending?: boolean }
  limit?: number
  range?: [number, number]
  single?: boolean
  count?: boolean
}

export const api = {
  data: <T = unknown>(req: DataReq) => post<{ data: T; count?: number | null }>('/api/data', req),
  view: <T = unknown>(view: string, params: Record<string, unknown> = {}) =>
    post<{ data: T }>('/api/views', { view, params }),
  auth: (action: 'login' | 'register' | 'logout' | 'forgot' | 'reset', payload: Record<string, unknown>) =>
    post<{ profile?: ProfileLite; error?: string; message?: string; ok?: boolean }>('/api/auth', { action, ...payload }),
  me: async () => {
    const r = await fetch('/api/auth')
    return r.json() as Promise<{ profile: ProfileLite | null }>
  },
  settings: async () => {
    const r = await fetch('/api/settings')
    return r.json() as Promise<{ settings: Record<string, unknown>; notConfigured?: boolean }>
  },
  saveSettings: (settings: Record<string, unknown>) =>
    fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) }).then(async (r) => r.json()),
  chat: (messages: { role: 'user' | 'assistant'; content: string }[], page?: { route: string; params?: Record<string, string>; title?: string; excerpt?: string }) =>
    post<{ reply: string; provider?: string }>('/api/chat', { messages, page }),
  installer: (action: string, payload: Record<string, unknown> = {}) =>
    post<{ ok: boolean; error?: string; [key: string]: unknown }>('/api/installer', { action, ...payload }),
}

export interface ProfileLite {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'instructor' | 'student'
  avatar_base64?: string | null
  bio?: string | null
  phone?: string | null
  status?: string
  preferences?: Record<string, unknown>
}

export function fmtMoney(n: number, currency = 'MZN') {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0)
}

export function fmtDate(d?: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fmtDateTime(d?: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** Converte ficheiro para base64 redimensionando (máx 800px) */
export function fileToBase64(file: File, maxW = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'application/pdf') {
      const r = new FileReader()
      r.onload = () => resolve(r.result as string)
      r.onerror = reject
      r.readAsDataURL(file)
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const scale = Math.min(1, maxW / img.width)
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export function youtubeEmbed(url: string): string {
  if (!url) return ''
  if (url.includes('youtube.com/embed/')) return url
  if (url.includes('youtu.be/')) return `https://www.youtube.com/embed/${url.split('youtu.be/')[1]?.split('?')[0]}`
  const m = url.match(/[?&]v=([\w-]+)/)
  if (m) return `https://www.youtube.com/embed/${m[1]}`
  if (url.includes('vimeo.com/')) return `https://player.vimeo.com/video/${url.split('vimeo.com/')[1]?.split('?')[0]}`
  return url
}
