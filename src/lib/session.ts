// Carsai LMS — Sessões httpOnly assinadas (server)
import 'server-only'
import crypto from 'crypto'

const SECRET = process.env.AUTH_SECRET || 'carsai-lms-secret-2025'
export const SESSION_COOKIE = 'carsai_session'

export interface SessionPayload {
  u: string          // user id
  demo?: boolean     // modo demo
  t?: string         // supabase access_token (modo real)
  r?: string         // supabase refresh_token (modo real)
  exp: number        // expiração
}

function sign(data: string) {
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url')
}

export function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body)}`
}

export function decodeSession(raw: string | undefined | null): SessionPayload | null {
  if (!raw) return null
  const [body, sig] = raw.split('.')
  if (!body || !sig) return null
  try {
    if (sign(body) !== sig) return null
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionPayload
    if (payload.exp < Date.now()) return null
    return payload
  } catch { return null }
}

export const sessionCookieOptions = (maxAgeDays = 7) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: maxAgeDays * 86400,
})
