// Carsai LMS — v2.179: variáveis de ambiente do Supabase (única fonte da verdade)
//
// Regra Dourada das Variáveis de Ambiente:
//   • Só NEXT_PUBLIC_* viaja para o cliente. Segredos (service_role, JWT_SECRET,
//     SECRET_KEY) NUNCA entram no app-config nem no frontend.
//   • As credenciais de service_role (SUPABASE_SERVICE_ROLE_KEY) têm permissões de
//     administração — elas contornam RLS e só devem ser usadas no server-side.
//   • As chaves anónimas (SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY) são
//     públicas — podem ser embedadas no frontend, mas o RLS ainda se aplica.
//   • JWT_SECRET (SUPABASE_JWT_SECRET) é secreto — usado apenas no server-side
//     para validar tokens de auth (HS256).
//   • Se uma variável NEXT_PUBLIC_* não tiver o correspondente SUPABASE_*, o Next.js
//     usará o NEXT_PUBLIC_* automaticamente. Não redunde as duas formas a menos
//     que queira sobrescrever explicitamente.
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
import { normalizePostgresUrl } from './db-url'

const e = process.env

// ── URL da API Supabase ───────────────────────────────────────────────
