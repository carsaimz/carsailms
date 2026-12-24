// Carsai Academy — v2.184: resolução centralizada das variáveis do Supabase.
//
// REGRA (pedido do dono): variáveis OFICIAIS da integração Supabase↔Vercel
// SEMPRE primeiro; as manuais/legadas ficam como FALLBACK. A integração injeta
// o seu próprio conjunto de nomes (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
// SUPABASE_SECRET_KEY, SUPABASE_JWT_SECRET, SUPABASE_PROJECT_REF, POSTGRES_URL,
// POSTGRES_POOLER_HOST, POSTGRES_DATABASE…) que não coincide 1:1 com os nomes
// clássicos configurados à mão no passado (NEXT_PUBLIC_SUPABASE_URL,
// NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL).
// Este módulo aceita OS DOIS conjuntos nesta ordem: oficial → manual. Também
// deriva uma connection string Postgres das peças POSTGRES_* quando não há URL
// completo. Os booleans no /api/health deixam ver, em produção, quais nomes
// chegaram ao deployment (nunca os valores).

const s = (v: unknown): string => String(v ?? '').trim()

/** URL do projecto Supabase (https://<ref>.supabase.co) — oficial SUPABASE_URL primeiro */
export function getSupabaseUrl(): string {
  return s(process.env.SUPABASE_URL) || s(process.env.NEXT_PUBLIC_SUPABASE_URL)
}

/** Chave publishable/anónima — oficiais da integração primeiro, manuais depois */
export function getSupabasePublishableKey(): string {
  return s(process.env.SUPABASE_PUBLISHABLE_KEY)
    || s(process.env.SUPABASE_ANON_KEY)
    || s(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    || s(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
}

/** Chave secreta service_role — SUPABASE_SECRET_KEY (oficial) → SERVICE_ROLE_KEY (manual) */
export function getSupabaseSecretKey(): string {
  return s(process.env.SUPABASE_SECRET_KEY) || s(process.env.SUPABASE_SERVICE_ROLE_KEY)
}

/**
 * v2.186: TODAS as chaves secretas distintas configuradas, pela ordem oficial →
 * manual. O RPC exec_sql valida a claim role do JWT — se a chave manual colada
 * no passado não for realmente service_role (ex.: alguém colou a chave
 * publishable por engano), o guard da função rejeita-a; a API tenta então a
 * chave seguinte em vez de morrer no primeiro erro.
 */
export function getSupabaseSecretKeyCandidates(): string[] {
  const a = s(process.env.SUPABASE_SECRET_KEY)
  const b = s(process.env.SUPABASE_SERVICE_ROLE_KEY)
  const out: string[] = []
  if (a) out.push(a)
  if (b && b !== a) out.push(b)
  return out
}

/** Segredo JWT legado do Supabase Auth (p/ verificação local de tokens) */
export function getSupabaseJwtSecret(): string {
  return s(process.env.SUPABASE_JWT_SECRET)
}

/** Token de acesso à Management API (PAT manual — a integração não o injeta) */
export function getSupabaseAccessToken(): string {
  return s(process.env.SUPABASE_ACCESS_TOKEN)
}

/** Ref do projecto (20 caracteres) — env oficial, ou extraída do URL */
export function getSupabaseProjectRef(): string {
  const ref = s(process.env.SUPABASE_PROJECT_REF)
  if (ref) return ref
  const m = /^https:\/\/([a-z0-9]{20})\.supabase\.(?:co|in)/i.exec(getSupabaseUrl())
  return m ? m[1].toLowerCase() : ''
}

/**
 * Connection string Postgres para as vias SQL directas (editor SQL,
 * reparação de schema). Ordem oficial→manual: POSTGRES_URL /
 * POSTGRES_PRISMA_URL da integração (pooler, funciona em serverless) →
 * POSTGRES_URL_NON_POOLING → derivada das peças POSTGRES_* quando só elas
 * existem → SUPABASE_DB_URL manual/legado em ÚLTIMO lugar. Devolve a string
 * crua — os chamadores aplicam normalizePostgresUrl antes de a usar no `pg`.
 */
export function getSupabaseDbUrl(): string {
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
  const legacy = s(process.env.SUPABASE_DB_URL)
  if (legacy) return legacy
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

/**
 * v3.0.0: proveniência de cada chave resolvida — «oficial» (nomes injetados
 * pela integração Supabase↔Vercel: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY,
 * SUPABASE_SECRET_KEY, POSTGRES_*) ou «manual» (nomes clássicos colocados à
 * mão: NEXT_PUBLIC_SUPABASE_*, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_DB_URL).
 * Só rótulos — nunca valores. O wizard usa isto para mostrar DE ONDE veio
 * cada credencial que detectou no ambiente.
 */
export function supabaseEnvSources() {
  const official = 'oficial', manual = 'manual'
  return {
    url: s(process.env.SUPABASE_URL) ? official
      : s(process.env.NEXT_PUBLIC_SUPABASE_URL) ? manual : '',
    publishableKey: (s(process.env.SUPABASE_PUBLISHABLE_KEY) || s(process.env.SUPABASE_ANON_KEY) || s(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) ? official
      : s(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ? manual : '',
    secretKey: s(process.env.SUPABASE_SECRET_KEY) ? official
      : s(process.env.SUPABASE_SERVICE_ROLE_KEY) ? manual : '',
    dbUrl: (s(process.env.POSTGRES_URL) || s(process.env.POSTGRES_PRISMA_URL) || s(process.env.POSTGRES_URL_NON_POOLING) || (s(process.env.POSTGRES_POOLER_HOST) && s(process.env.POSTGRES_PASSWORD))) ? official
      : s(process.env.SUPABASE_DB_URL) ? manual : '',
  }
}
