import { timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'

/**
 * Autoriza execuções cron sem fail-open:
 * - Vercel/infraestrutura: Bearer CRON_SECRET configurado;
 * - execução manual: sessão Supabase actualmente válida de um administrador.
 *
 * A ausência de CRON_SECRET nunca abre a rota. O fallback admin mantém as
 * acções manuais existentes no painel sem expor a operação anonimamente.
 */
export async function cronAuthorized(req: Request): Promise<boolean> {
  const secret = String(process.env.CRON_SECRET || '').trim()
  const header = req.headers.get('authorization') || ''
  const expected = secret ? `Bearer ${secret}` : ''
  if (expected && header.length === expected.length) {
    const actualBytes = Buffer.from(header)
    const expectedBytes = Buffer.from(expected)
    if (timingSafeEqual(actualBytes, expectedBytes)) return true
  }

  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const user = await verifySupabaseToken(session.t)
  return user?.profile?.role === 'admin'
}
