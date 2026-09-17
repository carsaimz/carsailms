// Carsai LMS — Camada de dados do servidor (Supabase real ou modo demo)
import 'server-only'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { demoClient, demoPasswordLogin, demoSignup, loadDemo } from './demo-store'
import type { Profile } from './types'

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

/** Modo demo (dados falsos) é OPT-IN via variável de ambiente — por omissão tudo vem do banco real.
 *  Active DEMO_MODE=1 apenas em desenvolvimento local sem Supabase. */
export const isDemoMode = () =>
  (process.env.DEMO_MODE === '1' || process.env.NEXT_PUBLIC_DEMO_MODE === '1') && (!SUPABASE_URL || !SUPABASE_ANON_KEY)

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

/** Cliente de dados: supabase real (ou demo shim apenas se DEMO_MODE=1).
 *  Sem banco configurado lança DbNotConfiguredError — as APIs devolvem estado vazio controlado. */
export function db(): SupabaseClient {
  const admin = getAdminClient()
  if (admin) return admin
  if (isDemoMode()) return demoClient as unknown as SupabaseClient
  throw new DbNotConfiguredError()
}

// ─── Autenticação ────────────────────────────────────────────────
export interface SessionUser { id: string; email: string; profile: Profile | null }

export async function demoLogin(email: string, password: string): Promise<SessionUser | null> {
  const expected = demoPasswordLogin(email)
  if (!expected || expected !== password) return null
  const users = loadDemo().profiles
  const profile = users.find((u) => (u as unknown as Profile).email.toLowerCase() === email.toLowerCase()) as unknown as Profile
  return { id: profile.id, email: profile.email, profile }
}

export async function demoRegister(name: string, email: string, _password: string): Promise<SessionUser> {
  const profile = demoSignup(name, email)
  return { id: profile.id, email: profile.email, profile }
}

/** Verifica um access token do supabase-auth (modo real) */
export async function verifySupabaseToken(token: string): Promise<SessionUser | null> {
  const admin = getAdminClient()
  if (!admin) return null
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return null
  const { data: profile } = await admin.from('profiles').select('*').eq('id', data.user.id).maybeSingle()
  return { id: data.user.id, email: data.user.email || '', profile: (profile as unknown as Profile) || null }
}

export async function findProfileByEmail(email: string): Promise<Profile | null> {
  const { data } = await db().from('profiles').select('*').ilike('email', email).maybeSingle()
  return (data as unknown as Profile) || null
}

/** Cria utilizador admin no Supabase real (usado pelo instalador/wizard) */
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
