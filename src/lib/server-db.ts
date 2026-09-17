// Carsai LMS — Camada de dados do servidor (apenas Supabase real — produção)
import 'server-only'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import type { Profile } from './types'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export class DbNotConfiguredError extends Error {
  constructor() { super('DB_NOT_CONFIGURED: Supabase não configurado (defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY)') }
}

let adminClient: SupabaseClient | null = null

/** Cliente com service-role (apenas server, ignora RLS) */
export function getAdminClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  if (!adminClient) {
    adminClient = createClient(SUPABASE_URL, SERVICE_ROLE || SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }
  return adminClient
}

/** Cliente anónimo (server) para signInWithPassword */
export function getAnonClient(): SupabaseClient | null {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { autoRefreshToken: false, persistSession: false } })
}

/** Cliente de dados: Supabase real. Sem banco configurado lança DbNotConfiguredError
 *  — as APIs devolvem estado vazio controlado (sem dados falsos). */
export function db(): SupabaseClient {
  const admin = getAdminClient()
  if (admin) return admin
  throw new DbNotConfiguredError()
}

// ─── Autenticação ────────────────────────────────────────────────
export interface SessionUser { id: string; email: string; profile: Profile | null }

/** Cria a linha profiles em falta (auto-reparação) e devolve-a */
async function ensureProfileRow(
  admin: SupabaseClient,
  uid: string,
  email: string,
  metadata?: Record<string, unknown> | null,
): Promise<Profile | null> {
  const meta = (metadata || {}) as Record<string, unknown>
  const fullName = String(meta.full_name || meta.name || email.split('@')[0] || 'Utilizador')
  const { error } = await admin.from('profiles').upsert({
    id: uid, full_name: fullName, email, role: 'student', status: 'active',
  })
  if (error) return null
  const { data: created } = await admin.from('profiles').select('*').eq('id', uid).maybeSingle()
  return (created as unknown as Profile) || null
}

/** Verifica um access token do supabase-auth. Se a linha profiles não existir,
 *  cria-a automaticamente (auto-reparação — evita utilizadores "fantasma" sem perfil). */
export async function verifySupabaseToken(token: string): Promise<SessionUser | null> {
  const admin = getAdminClient()
  if (!admin) return null
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return null
  let profile = await admin.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  if (!profile.data) {
    await ensureProfileRow(admin, data.user.id, data.user.email || '', data.user.user_metadata)
    profile = await admin.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  }
  return { id: data.user.id, email: data.user.email || '', profile: (profile.data as unknown as Profile) || null }
}

export async function findProfileByEmail(email: string): Promise<Profile | null> {
  const { data } = await db().from('profiles').select('*').ilike('email', email).maybeSingle()
  return (data as unknown as Profile) || null
}

/** Cria utilizador admin no Supabase (usado pelo instalador/wizard) */
export async function createAdminUser(name: string, email: string, password: string) {
  const admin = getAdminClient()
  if (!admin) return { ok: false, error: 'Supabase não configurado' }
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { full_name: name },
  })
  if (error) return { ok: false, error: error.message }
  const uid = data.user!.id
  const { error: pErr } = await admin.from('profiles').upsert({
    id: uid, full_name: name, email, role: 'admin', status: 'active',
  })
  return { ok: !pErr, error: pErr?.message, uid }
}
