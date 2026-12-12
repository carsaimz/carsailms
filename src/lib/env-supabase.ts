// Carsai LMS — v2.179: variáveis de ambiente do Supabase (única fonte da verdade)
// Carrega, normaliza e valida TODAS as variáveis injetadas pela integração Supabase,
// para que o instalador, o wizard, o gerenciador de BD e as APIs nunca peçam
// URLs/connection strings coladas à mão — leem do ambiente.
//
// Variáveis lidas:
//   SUPABASE_URL               — URL da API REST (ex: https://ref.supabase.co)
//   NEXT_PUBLIC_SUPABASE_URL   — mesmo que acima, exposta ao cliente (Next.js)
//   SUPABASE_ANON_KEY          — chave anónima (pública, RLS aplica)
//   NEXT_PUBLIC_SUPABASE_ANON_KEY — mesmo que acima, exposta ao cliente
//   SUPABASE_SERVICE_ROLE_KEY  — chave de serviço (SECRETO — bypassa RLS, só server)
//   SUPABASE_PROJECT_REF       — ref do projeto (ex: abcdefghijklmnop)
//   SUPABASE_JWT_SECRET        — segredo para validar JWTs do Supabase Auth (SECRETO)
//   SUPABASE_PUBLISHABLE_KEY   — chave publicável (ex: Stripe)
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY — mesmo que acima, exposta ao cliente
//   SUPABASE_SECRET_KEY        — chave secreta (ex: Stripe secret) (SECRETO)
//   POSTGRES_DATABASE          — nome da base de dados Postgres
//   POSTGRES_POOLER_HOST       — host do connection pooler (porto 5432/6543)
//
// Regras:
//   • Só NEXT_PUBLIC_* viaja para o cliente. Segredos (service_role, JWT_SECRET,
//     SECRET_KEY) NUNCA entram no app-config nem no frontend.
//   • A connection string do Postgres é MONTADA a partir das partes individuais
//     (POSTGRES_POOLER_HOST + POSTGRES_DATABASE + SUPABASE_PROJECT_REF), sem
//     exigir que ninguém cole uma URL inteira.
//   • A função buildPostgresUrlFromParts() monta a connection string a partir das partes individuais.
//
// Reexports from server-db.ts for convenience:
export { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_JWT_SECRET } from './server-db'

// ── URL da API Supabase ───────────────────────────────────────────────
export const SUPABASE_URL =
  String(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')

// ── Chave anónima (pública) ───────────────────────────────────────────
export const SUPABASE_ANON_KEY =
  String(process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '')

// ── Chave de serviço (SECRETO, só server) ─────────────────────────────
export const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '')

// ── Ref do projeto ────────────────────────────────────────────────────
export const SUPABASE_PROJECT_REF = String(process.env.SUPABASE_PROJECT_REF || '')

// ── JWT Secret (SECRETO, só server) ───────────────────────────────────
export const SUPABASE_JWT_SECRET = String(process.env.SUPABASE_JWT_SECRET || '')

// ── Chaves publicáveis / secretas ─────────────────────────────────────
export const SUPABASE_PUBLISHABLE_KEY = String(
  process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ''
)
export const SUPABASE_SECRET_KEY = String(process.env.SUPABASE_SECRET_KEY || '')

// ── Postgres (partes individuais) ─────────────────────────────────────
export const POSTGRES_DATABASE = String(process.env.POSTGRES_DATABASE || '')
export const POSTGRES_POOLER_HOST = String(process.env.POSTGRES_POOLER_HOST || '')

// ── Derivados ─────────────────────────────────────────────────────────

/** Connection string do Postgres montada a partir das env vars individuais.
 *
 * Formatos suportados pelo Supabase:
 *   postgres://postgres.<ref>:<senha>@<pooler-host>:5432/<db>
 *   postgres://postgres.<ref>-pooler:<senha>@<pooler-host>:6543/<db>
 *
 * Se POSTGRES_DB_URL estiver definida, usa-se essa diretamente (fallback).
 * A senha não está nas variáveis listadas — ela deve vir de SUPABASE_DB_URL
 * ou ser injetada separadamente; esta função monta a estrutura (host/db).
 */
export function buildPostgresUrlFromEnv(password?: string): string {
  // 1) Se já há uma connection string completa, usa (normalizada)
  const direct = String(process.env.SUPABASE_DB_URL || '').trim()
  if (direct) return normalizePostgresUrl(direct)

  // 2) Monta a partir das partes individuais
  const host = POSTGRES_POOLER_HOST
  const db = POSTGRES_DATABASE
  const ref = SUPABASE_PROJECT_REF
  if (!host || !db || !ref) return ''

  const user = `postgres.${ref}`
  const pw = password ? `:${password}` : ''
  return `postgresql://${user}${pw}@${host}:5432/${db}`
}

/** Mesma coisa que buildPostgresUrlFromEnv, mas sem aceitar senha (alias para
 *  clareza no admin-db quando não se tem a senha nas env vars individuais). */
export function buildPostgresUrlFromParts(): string {
  return buildPostgresUrlFromEnv()
}

/** Indica se há credenciais suficientes para falar com o Supabase (API REST). */
export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

/** Indica se há service-role (operações administrativas, ignora RLS). */
export function isServiceRoleConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)
}

/** Indica se há JWT secret para validar tokens de auth. */
export function isJwtConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_JWT_SECRET)
}

/** Indica se há conexão direta ao Postgres (host + database + project ref). */
export function isPostgresConfigured(): boolean {
  return Boolean(POSTGRES_POOLER_HOST && POSTGRES_DATABASE && SUPABASE_PROJECT_REF)
}

/** Valores seguros para expor ao cliente (apenas públicos). */
export function publicSupabaseEnv() {
  return {
    supabaseUrl: SUPABASE_URL || null,
    anonKey: SUPABASE_ANON_KEY || null,
    publishableKey: SUPABASE_PUBLISHABLE_KEY || null,
    projectRef: SUPABASE_PROJECT_REF || null,
    serviceConfigured: isServiceRoleConfigured(),
    dbUrlConfigured: isPostgresConfigured() || Boolean(process.env.SUPABASE_DB_URL),
    jwtConfigured: isJwtConfigured(),
  }
}
