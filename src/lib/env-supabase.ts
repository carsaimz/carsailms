// Carsai LMS — v2.183: resolução centralizada das variáveis do Supabase.
//
// A integração oficial Supabase↔Vercel injeta o SEU PRÓPRIO conjunto de nomes
// (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY,
// SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF, POSTGRES_URL,
// POSTGRES_POOLER_HOST, POSTGRES_DATABASE…), que não coincide 1:1 com os
// nomes clássicos que o projeto sempre leu (NEXT_PUBLIC_SUPABASE_URL,
// NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL).
// Este módulo aceita OS DOIS conjuntos — primeiro o clássico (que continua a
// funcionar para quem configura à mão), depois os da integração — e deriva
// uma connection string Postgres das peças POSTGRES_* quando não há
// SUPABASE_DB_URL. Os booleans no /api/health deixam ver, em produção, quais
// nomes chegaram ao deployment (nunca os valores).

const s = (v: unknown): string => String(v ?? '').trim()

/** URL do projecto Supabase (https://<ref>.supabase.co) */
export function getSupabaseUrl(): string {
  return s(process.env.NEXT_PUBLIC_SUPABASE_URL) || s(process.env.SUPABASE_URL)
}

/** Chave publishable/anónima — aceita os 4 nomes conhecidos */
export function getSupabasePublishableKey(): string {
  return s(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    || s(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    || s(process.env.SUPABASE_ANON_KEY)
    || s(process.env.SUPABASE_PUBLISHABLE_KEY)
}

/** Chave secreta service_role — nome clássico ou SUPABASE_SECRET_KEY da integração */
export function getSupabaseSecretKey(): string {
  return s(process.env.SUPABASE_SERVICE_ROLE_KEY) || s(process.env.SUPABASE_SECRET_KEY)
}

/** Segredo JWT legado do Supabase Auth (p/ verificação local de tokens) */
export function getSupabaseJwtSecret(): string {
  return s(process.env.SUPABASE_JWT_SECRET)
}

/** Token de acesso à Management API (PAT manual — a integração não o injeta) */
export function getSupabaseAccessToken(): string {
  return s(process.env.SUPABASE_ACCESS_TOKEN)
}

/** Ref do projecto (20 caracteres) — env, ou extraída do URL */
export function getSupabaseProjectRef(): string {
  const ref = s(process.env.SUPABASE_PROJECT_REF)
  if (ref) return ref
  const m = /^https:\/\/([a-z0-9]{20})\.supabase\.(?:co|in)/i.exec(getSupabaseUrl())
  return m ? m[1].toLowerCase() : ''
}

/**
 * Connection string Postgres para as vias SQL directas (editor SQL,
 * reparação de schema). Ordem: SUPABASE_DB_URL legado → POSTGRES_URL /
 * POSTGRES_PRISMA_URL da integração (pooler, funciona em serverless) →
 * POSTGRES_URL_NON_POOLING → derivada das peças POSTGRES_* quando só elas
 * existem. Devolve a string crua — os chamadores aplicam
 * normalizePostgresUrl antes de a usar no `pg`.
 */
export function getSupabaseDbUrl(): string {
  const legacy = s(process.env.SUPABASE_DB_URL)
  if (legacy) return legacy
  for (const name of ['POSTGRES_URL', 'POSTGRES_PRISMA_URL', 'POSTGRES_URL_NON_POOLING']) {
    const v = s(process.env[name])
    if (v) return v
  }
  const host = s(process.env.POSTGRES_POOLER_HOST) || s(process.env.POSTGRES_HOST)
  const dbname = s(process.env.POSTGRES_DATABASE) || 'postgres'
  const user = s(process.env.POSTGRES_USER) || (getSupabaseProjectRef() ? `postgres.${getSupabaseProjectRef()}` : '')
  const pass = s(process.env.POSTGRES_PASSWORD)
  if (host && user && pass) {
    return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}/${dbname}?sslmode=require`
  }
  return ''
}

/** A integração injetou as variáveis POSTGRES_*? (diagnóstico) */
export function hasIntegrationPostgres(): boolean {
  return !!(s(process.env.POSTGRES_URL) || s(process.env.POSTGRES_POOLER_HOST) || s(process.env.POSTGRES_HOST))
}

/** Estado (APENAS booleans — nunca valores) das variáveis, para /api/health */
export function supabaseEnvStatus() {
  return {
    url: !!getSupabaseUrl(),
    publishableKey: !!getSupabasePublishableKey(),
    secretKey: !!getSupabaseSecretKey(),
    jwtSecret: !!getSupabaseJwtSecret(),
    projectRef: !!getSupabaseProjectRef(),
    dbUrl: !!getSupabaseDbUrl(),
    accessToken: !!getSupabaseAccessToken(),
    integrationPostgres: hasIntegrationPostgres(),
  }
}
