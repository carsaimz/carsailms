// Carsai LMS — Sessões httpOnly assinadas (server)
import 'server-only'
import crypto from 'crypto'

const SECRET = process.env.AUTH_SECRET
export const SESSION_COOKIE = 'carsai_session'
/** v2.24: cookie de pré-sessão (AAL1) à espera do código TOTP — vida útil curta */
export const MFA_COOKIE = 'carsai_mfa'

export interface SessionPayload {
  u: string          // user id
  t?: string         // supabase access_token
  r?: string         // supabase refresh_token
  exp: number        // expiração
  a2?: number        // v2.24: verificado MFA (TOTP) — timestamp do desafio
  k?: string         // v2.24: tipo de cookie ('mfa' = pré-sessão do 2.º passo)
  f?: string         // v2.24: factor_id TOTP em espera no 2.º passo
}

function sign(data: string) {
  if (!SECRET || SECRET.length < 32) throw new Error('AUTH_SECRET must be configured with at least 32 characters')
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url')
}

export function encodeSession(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${body}.${sign(body)}`
}

export function decodeSession(raw: string | undefined | null): SessionPayload | null {
  if (!raw) return null
  if (!SECRET || SECRET.length < 32) return null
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

/** v2.27 — app nativa (Cordova/Electron): a sessão pode chegar no header
 *  `Authorization: Bearer <sessão-assinada>` em vez do cookie (o WebView de
 *  outra origem não partilha cookies). Aceita o MESMO formato assinado. */
export function sessionFromAuthHeader(req: Request): SessionPayload | null {
  const h = req.headers.get('authorization') || ''
  if (!h.toLowerCase().startsWith('bearer ')) return null
  return decodeSession(h.slice(7).trim())
}

/** Lê a sessão Bearer do pedido actual via headers() (funciona dentro de
 *  helpers das route handlers, sem precisar do objecto req). */
export async function sessionFromRequest(): Promise<SessionPayload | null> {
  try {
    const { headers } = await import('next/headers')
    const h = await headers()
    const auth = h.get('authorization') || ''
    if (!auth.toLowerCase().startsWith('bearer ')) return null
    return decodeSession(auth.slice(7).trim())
  } catch { return null }
}

/** Pedido vem da app nativa? (o servidor só devolve a sessão assinada neste caso) */
export function isAppRequest(req: Request): boolean {
  return (req.headers.get('x-carsai-app') || '') === '1'
}
