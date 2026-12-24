// Carsai Academy — v2.11: API de gestão de base de dados (apenas administradores)
// Ações: tables (listar + contagens) | browse (registos paginados + pesquisa)
//        | delete (apagar registo) | delete_many (v2.167: apagar seleccionados)
//        | truncate (v2.167: esvaziar tabela) | export (CSV até 5000 linhas)
//        | update (v2.16: editar linha) | insert (v2.16: criar linha)
//        | sql (v2.20: editor SQL — v2.167: auto-reparação do RPC exec_sql,
//              assinaturas alternativas, fallback pg E Management API)
//        | sql_status (v2.167: diagnóstico do editor SQL)
//        | clear_logs (v2.26: limpar logs admin/chatbot) | backup (v2.24)
//        | apply_schema (v2.26: reaplica o schema sem SQL Editor)
// Usa o cliente service-role (ignora RLS) — acesso restrito a role=admin e
// limitado às tabelas da whitelist abaixo. Operações são registadas em activity_logs.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import { getAdminClient, verifySupabaseToken, DbNotConfiguredError, SUPABASE_URL, SUPABASE_ANON_KEY } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest, type SessionPayload } from '@/lib/session'
import { guardGlobal } from '@/lib/rate-limit'
import { normalizePostgresUrl, pgDirectHostIssue, pgConfig } from '@/lib/db-url'
import { getSupabaseAccessToken, getSupabaseDbUrl, getSupabaseProjectRef, getSupabaseSecretKey, getSupabaseSecretKeyCandidates } from '@/lib/env-supabase'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

// Whitelist de tabelas geríveis + chave primária. `readonly` bloqueia delete.
const TABLES: Record<string, { pk: string; readonly?: boolean }> = {
  profiles: { pk: 'id' },
  categories: { pk: 'id' },
  courses: { pk: 'id' },
  lessons: { pk: 'id' },
  quizzes: { pk: 'id' },
  quiz_questions: { pk: 'id' },
  quiz_attempts: { pk: 'id' },
  enrollments: { pk: 'id' },
  lesson_progress: { pk: 'id' },
  payments: { pk: 'id' },
  coupons: { pk: 'id' },
  invoices: { pk: 'id' },
  certificates: { pk: 'id' },
  reviews: { pk: 'id' },
  posts: { pk: 'id' },
  comments: { pk: 'id' },
  notifications: { pk: 'id' },
  conversations: { pk: 'id' },
  messages: { pk: 'id' },
  tickets: { pk: 'id' },
  ticket_replies: { pk: 'id' },
  assignments: { pk: 'id' },
  assignment_submissions: { pk: 'id' },
  activity_logs: { pk: 'id', readonly: true },
  chat_logs: { pk: 'id', readonly: true },
  points_ledger: { pk: 'id', readonly: true },
  study_streaks: { pk: 'user_id', readonly: true },
  user_points: { pk: 'user_id', readonly: true },
  password_resets: { pk: 'id', readonly: true },
  site_settings: { pk: 'key' },
  testimonials: { pk: 'id' },
  partners: { pk: 'id' },
  donations: { pk: 'id' },
  partner_applications: { pk: 'id' },
  badges: { pk: 'id' },
  user_badges: { pk: 'id' },
  question_bank: { pk: 'id' },
  // v2.26: benefícios premium (quota/cupão), favoritos e cosméticos
  prem_grants: { pk: 'id' },
  course_wishlist: { pk: 'id' },
  shop_items: { pk: 'id' },
  shop_purchases: { pk: 'id', readonly: true },
  user_cosmetics: { pk: 'id' },
}

const PAGE_SIZE = 25

// ── v2.24: MFA para operações administrativas sensíveis ──────────
// Com o 2FA (TOTP) activo, acções destrutivas/editor SQL exigem a verificação
// no login (AAL2). Cache de 5 min para não consultar o GoTrue a cada pedido.
const mfaEnrolledCache = new Map<string, { t: number; enrolled: boolean }>()

async function hasVerifiedMfa(uid: string): Promise<boolean> {
  const hit = mfaEnrolledCache.get(uid)
  if (hit && Date.now() - hit.t < 5 * 60_000) return hit.enrolled
  let enrolled = false
  const svc = getSupabaseSecretKey()
  if (SUPABASE_URL && svc) {
    try {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/admin/mfa/factors?user_id=${encodeURIComponent(uid)}`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${svc}` },
        cache: 'no-store',
      })
      if (r.ok) {
        const j = (await r.json()) as { factors?: { status?: string; verified?: boolean }[] }
        enrolled = (j.factors || []).some((f) => f.status === 'verified' || f.verified === true)
      }
    } catch { /* indisponível → assume sem MFA */ }
  }
  mfaEnrolledCache.set(uid, { t: Date.now(), enrolled })
  return enrolled
}

/** Ações que exigem AAL2 quando o utilizador tem MFA activo */
const MFA_SENSITIVE_ACTIONS = new Set(['sql', 'delete', 'delete_many', 'truncate', 'update', 'insert', 'backup', 'clear_logs', 'apply_schema'])

/** v2.26: tabelas de logs que o admin pode limpar */
const CLEARABLE_LOGS: Record<string, string> = {
  activity_logs: 'logs do admin',
  chat_logs: 'conversas do chatbot',
  password_resets: 'pedidos de recuperação de palavra-passe',
}

/** v2.20: divide um script SQL em instruções, respeitando strings, dollar-quotes
 *  ($$…$$ e $tag$…$tag$), identificadores "quotados" e comentários de linha e de bloco. */
export function splitSqlStatements(src: string): string[] {
  const out: string[] = []
  let cur = ''
  let i = 0
  const n = src.length
  let st: 'norm' | 'sq' | 'dq' | 'line' | 'block' = 'norm'
  let dollar: string | null = null
  while (i < n) {
    const c = src[i]
    const c2 = src.slice(i, i + 2)
    if (st === 'norm') {
      if (dollar) {
        if (src.startsWith(dollar, i)) { cur += dollar; i += dollar.length; dollar = null; continue }
        cur += c; i++; continue
      }
      if (c === "'") { st = 'sq'; cur += c; i++; continue }
      if (c === '"') { st = 'dq'; cur += c; i++; continue }
      if (c2 === '--') { st = 'line'; cur += c2; i += 2; continue }
      if (c2 === '/*') { st = 'block'; cur += c2; i += 2; continue }
      if (c === '$') {
        const m = /^\$[A-Za-z_]*\$/.exec(src.slice(i))
        if (m) { dollar = m[0]; cur += m[0]; i += m[0].length; continue }
      }
      if (c === ';') { out.push(cur); cur = ''; i++; continue }
      cur += c; i++; continue
    }
    if (st === 'sq') {
      if (c === "'") {
        if (src[i + 1] === "'") { cur += "''"; i += 2; continue }
        st = 'norm'; cur += c; i++; continue
      }
      cur += c; i++; continue
    }
    if (st === 'dq') {
      if (c === '"') { st = 'norm'; cur += c; i++; continue }
      cur += c; i++; continue
    }
    if (st === 'line') {
      if (c === '\n') { st = 'norm'; cur += c; i++; continue }
      cur += c; i++; continue
    }
    if (c2 === '*/') { st = 'norm'; cur += c2; i += 2; continue }
    cur += c; i++; continue
  }
  if (cur.trim()) out.push(cur)
  return out.map((s) => s.trim()).filter(Boolean)
}

// ── v2.167: o editor SQL resolve-se SOZINHO ──────────────────────────
// O RPC exec_sql vivia a depender de alguém colar um script no SQL Editor do
// Supabase. Agora: (1) a função é criada AUTOMATICAMENTE quando falta (via pg
// directo ou Management API); (2) as assinaturas alternativas são tentadas
// (query+max_rows / query / sql) porque scripts antigos criavam variantes;
// (3) sem service key, o editor segue por pg directo ou Management API em vez
// de bloquear tudo com SQL_NO_SERVICE_ROLE.
const EXEC_SQL_DDL = `create or replace function public.exec_sql(query text, max_rows int default 500)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  q text := btrim(coalesce(query, ''));
  cur refcursor;
  rec record;
  rows jsonb := '[]'::jsonb;
  n int := 0;
  lim int := greatest(coalesce(max_rows, 500), 1);
  first_word text;
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), '');
begin
  -- v2.186: guard tolerante — o service_role chega pelo GUC individual do
  -- PostgREST (request.jwt.claim.role); as vias pg directo/pooler e Management
  -- API correm como postgres (session_user). anon/authenticated continuam
  -- bloqueados: sem execute grant (REVOKE lá em baixo) e sem nenhum destes papéis.
  if coalesce(jwt_role, '') not in ('service_role', 'postgres')
     and coalesce(session_user, '') not in ('service_role', 'postgres') then
    raise exception 'exec_sql: apenas o serviço pode executar SQL (usa a chave de serviço)';
  end if;
  if q = '' then
    raise exception 'exec_sql: consulta vazia';
  end if;
  first_word := q;
  loop
    first_word := ltrim(first_word);
    exit when first_word = '';
    if left(first_word, 2) = '--' then
      if strpos(first_word, chr(10)) = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, chr(10)) + 1); end if;
    elsif left(first_word, 2) = '/*' then
      if strpos(first_word, '*/') = 0 then first_word := ''; else first_word := substr(first_word, strpos(first_word, '*/') + 2); end if;
    else
      exit;
    end if;
  end loop;
  first_word := lower(split_part(coalesce(first_word, ' '), ' ', 1));
  if first_word in ('select', 'with', 'table', 'values', 'show') then
    open cur for execute q;
    loop
      fetch cur into rec;
      exit when not found;
      rows := rows || to_jsonb(rec);
      n := n + 1;
      exit when n >= lim;
    end loop;
    close cur;
    return jsonb_build_object('kind', 'select', 'rows', rows, 'count', n, 'truncated', (n >= lim));
  else
    execute q;
    return jsonb_build_object('kind', 'exec', 'ok', true);
  end if;
exception
  when others then
    begin
      if cur%isopen then close cur; end if;
    exception when others then null;
    end;
    raise;
end;
$fn$;

revoke all on function public.exec_sql(text, integer) from public;
revoke all on function public.exec_sql(text, integer) from anon;
revoke all on function public.exec_sql(text, integer) from authenticated;
grant execute on function public.exec_sql(text, integer) to service_role;`

/** Assinaturas aceites do RPC exec_sql — scripts antigos criavam variantes */
const EXEC_SQL_SIGS = 3
const rpcSigCache = new Map<string, number>()

type RpcErr = { code?: string; message?: string; details?: string; hint?: string } | null
type RpcRes = { data: { kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean } | null; error: RpcErr }

function rpcExecSql(admin: NonNullable<ReturnType<typeof getAdminClient>>, query: string, sig: number): Promise<RpcRes> {
  if (sig === 1) return admin.rpc('exec_sql', { query }) as unknown as Promise<RpcRes>
  if (sig === 2) return admin.rpc('exec_sql', { sql: query }) as unknown as Promise<RpcRes>
  return admin.rpc('exec_sql', { query, max_rows: 500 }) as unknown as Promise<RpcRes>
}

/** A função falta de facto (não é o guard interno nem um erro de SQL do utilizador) */
function isMissingFnError(error: RpcErr): boolean {
  if (!error) return false
  const code = String(error.code || '')
  const msg = String(error.message || '')
  return code === 'PGRST202' || code === '42883' || /could not find the function|does not exist in the schema cache|function public\.exec_sql.*does not exist/i.test(msg)
}

/** Sonda barata: select 1 — diz se a via responde sem tocar em dados */
async function probePg(cs: string): Promise<boolean> {
  try {
    const pg = await import('pg')
    const client = new pg.Client(pgConfig(cs, 12000))
    await client.connect()
    await client.query('select 1')
    await client.end()
    return true
  } catch { return false }
}

/** Cria o RPC exec_sql pela primeira via disponível (pg directo → Management API).
 *  v2.184: token/ref do pedido entram como fallback quando o env não tem SUPABASE_ACCESS_TOKEN. */
async function provisionExecSql(bodyUrl?: string, bodyTok?: string, bodyRef?: string): Promise<'pg' | 'mgmt' | null> {
  const cs = normalizePostgresUrl(String(bodyUrl || getSupabaseDbUrl()).trim())
  if (cs && (await probePg(cs))) {
    try {
      const pg = await import('pg')
      const client = new pg.Client(pgConfig(cs, 15000))
      await client.connect()
      try { await client.query(EXEC_SQL_DDL); return 'pg' } finally { await client.end().catch(() => {}) }
    } catch { /* segue para a Management API */ }
  }
  const tok = getSupabaseAccessToken() || String(bodyTok || '').trim()
  const ref = getSupabaseProjectRef() || String(bodyRef || '').trim()
  if (tok && ref) {
    try {
      const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: EXEC_SQL_DDL }),
        cache: 'no-store',
      })
      if (r.ok) return 'mgmt'
    } catch { /* sem via */ }
  }
  return null
}

type Adm = NonNullable<ReturnType<typeof getAdminClient>>

type SqlPath =
  | { kind: 'rpc'; admin: Adm; sig: number; fixed?: 'pg' | 'mgmt' }
  | { kind: 'pg' }
  | { kind: 'mgmt' }
  | { kind: 'none'; reason: string }

/** v2.186: o guard interno da função exec_sql (ou grants danificados por
 *  scripts antigos) rejeitou a sonda — sinal para tentar a chave seguinte /
 *  reparar a função. */
function isGuardError(error: RpcErr): boolean {
  const msg = String(error?.message || '')
  return /apenas o serviço pode executar SQL|chave de serviço|permission denied|insufficient_privilege/i.test(msg)
}

// v2.186: cliente admin que de FACTO passa o guard do exec_sql. Podem coexistir
// DUAS chaves secretas (SUPABASE_SECRET_KEY oficial da integração +
// SUPABASE_SERVICE_ROLE_KEY manual colada no passado — às vezes com a chave
// errada dentro); a sonda tenta ambas pela ordem oficial → manual e memoriza a boa.
let rpcAdmin: Adm | null = null
let rpcAdminKey = ''

function adminWithKey(key: string): Adm {
  return createClient(SUPABASE_URL, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

type RpcResolve = {
  admin: Adm | null
  sig: number
  fixed?: 'pg' | 'mgmt'
  lastError: string
  sawMissing: boolean
  sawGuard: boolean
}

/** v2.186: resolve a via RPC por completo — TODAS as chaves secretas × TODAS as
 *  assinaturas, com (re)provisionamento quando a função falta OU o guard antigo
 *  rejeita (create or replace instala o guard tolerante). Nunca lança;
 *  admin:null significa «rpc indisponível» com diagnóstico em lastError. */
async function resolveRpcPath(bodyUrl?: string, bodyTok?: string, bodyRef?: string): Promise<RpcResolve> {
  const out: RpcResolve = { admin: null, sig: 0, lastError: '', sawMissing: false, sawGuard: false }
  const candidates = getSupabaseSecretKeyCandidates()
  if (!candidates.length || !SUPABASE_URL) return out
  const start = rpcSigCache.get(String(SUPABASE_URL)) ?? 0

  const attempt = async (): Promise<{ admin: Adm; sig: number } | null> => {
    for (const key of candidates) {
      const cli = rpcAdmin && rpcAdminKey === key ? rpcAdmin : adminWithKey(key)
      for (let a = 0; a < EXEC_SQL_SIGS; a++) {
        const sig = (start + a) % EXEC_SQL_SIGS
        const { error } = await rpcExecSql(cli, 'select 1 as ok', sig)
        if (!error) {
          rpcSigCache.set(String(SUPABASE_URL), sig)
          rpcAdmin = cli
          rpcAdminKey = key
          return { admin: cli, sig }
        }
        out.lastError = String(error.message || error.code || 'RPC exec_sql indisponível').slice(0, 200)
        if (isMissingFnError(error)) { out.sawMissing = true; break }
        if (isGuardError(error)) { out.sawGuard = true; break }
        // outro erro (chave inválida, rede, rate limit) — assinatura seguinte
      }
    }
    return null
  }

  const ok = await attempt()
  if (ok) return { ...out, admin: ok.admin, sig: ok.sig }

  // função em falta OU guard antigo/danificado → create or replace repara ambos
  if (out.sawMissing || out.sawGuard) {
    const fixed = await provisionExecSql(bodyUrl, bodyTok, bodyRef)
    if (fixed) {
      const again = await attempt()
      if (again) return { ...out, admin: again.admin, sig: again.sig, fixed }
    }
  }
  return out
}

/** v2.167: escolhe UMA via que funciona para TODAS as instruções do pedido —
 *  rpc (auto-reparado; v2.186 tenta todas as chaves secretas) → pg directo →
 *  Management API. v2.186: um erro do guard no rpc NÃO interrompe o pedido —
 *  cai para pg/mgmt em vez de devolver o texto do guard ao admin.
 *  v2.184: token/ref do pedido servem de fallback às variáveis oficiais. */
async function pickSqlPath(bodyUrl?: string, bodyTok?: string, bodyRef?: string): Promise<SqlPath> {
  const rpc = await resolveRpcPath(bodyUrl, bodyTok, bodyRef)
  if (rpc.admin) return { kind: 'rpc', admin: rpc.admin, sig: rpc.sig, ...(rpc.fixed ? { fixed: rpc.fixed } : {}) }
  const cs = normalizePostgresUrl(String(bodyUrl || getSupabaseDbUrl()).trim())
  if (cs && (await probePg(cs))) return { kind: 'pg' }
  const tok = getSupabaseAccessToken() || String(bodyTok || '').trim()
  const ref = getSupabaseProjectRef() || String(bodyRef || '').trim()
  if (tok && ref) return { kind: 'mgmt' }
  const causa = rpc.lastError ? `rpc: ${rpc.lastError}; ` : 'sem chave de serviço (SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY); '
  if (cs) return { kind: 'none', reason: `Nenhuma via SQL disponível — ${causa}pg: a connection string não respondeu (host directo do Supabase é só-IPv6 — usa o SESSION POOLER)`.slice(0, 300) }
  return { kind: 'none', reason: `Nenhuma via SQL disponível — ${causa}pg: sem POSTGRES_* da integração / SUPABASE_DB_URL; mgmt: sem SUPABASE_ACCESS_TOKEN + SUPABASE_PROJECT_REF`.slice(0, 300) }
}

/** Uma instrução pela Management API (formato devolve rows cru — normalizado).
 *  v2.184: token/ref do pedido entram como fallback ao env. */
async function mgmtExecOne(stmt: string, bodyTok?: string, bodyRef?: string): Promise<SqlResult> {
  const tok = getSupabaseAccessToken() || String(bodyTok || '').trim()
  const ref = getSupabaseProjectRef() || String(bodyRef || '').trim()
  try {
    const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: stmt }),
      cache: 'no-store',
    })
    if (!r.ok) {
      const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string }
      return { index: 0, sql: stmt, error: (j.message || j.error || `Management API HTTP ${r.status}`).slice(0, 200) }
    }
    const j = (await r.json()) as unknown[]
    if (Array.isArray(j)) return { index: 0, sql: stmt, kind: 'select', rows: (j as Row[]).slice(0, 500), count: j.length, truncated: j.length > 500 }
    return { index: 0, sql: stmt, ok: true }
  } catch (e) {
    return { index: 0, sql: stmt, error: (e instanceof Error ? e.message : 'Erro Management API').slice(0, 200) }
  }
}

async function getSessionUser(): Promise<{ user: NonNullable<Awaited<ReturnType<typeof verifySupabaseToken>>>; session: SessionPayload } | null> {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    if (su) return { user: su, session }
  }
  return null
}

async function logActivity(userId: string | null, name: string, action: string, details: string) {
  try {
    getAdminClient()?.from('activity_logs').insert({ user_id: userId, user_name: name, action, details, created_at: new Date().toISOString() } as never).then(() => {})
  } catch { /* ignore */ }
}

/** Descobre colunas de uma tabela a partir de uma linha de amostra */
async function columnsOf(admin: NonNullable<ReturnType<typeof getAdminClient>>, table: string): Promise<string[]> {
  const { data } = await admin.from(table).select('*').limit(1)
  const row = (data || [])[0] as Row | undefined
  return row ? Object.keys(row) : []
}

/** v2.123: tipos REAIS das colunas via OpenAPI do PostgREST (cache 10 min).
 *  A amostra antiga confundia jsonb com texto — um valor escalar JSON volta como
 *  string em JS e o ilike rebentava com «operator does not exist: jsonb ~~* unknown». */
const colTypesCache = new Map<string, { t: number; types: Record<string, string> }>()
async function columnTypesOf(table: string): Promise<Record<string, string>> {
  const hit = colTypesCache.get(table)
  if (hit && Date.now() - hit.t < 10 * 60_000) return hit.types
  const svc = getSupabaseSecretKey()
  if (!SUPABASE_URL || !svc) return hit?.types || {}
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/`, {
      headers: { apikey: svc, Authorization: `Bearer ${svc}` },
      cache: 'no-store',
    })
    if (!r.ok) return hit?.types || {}
    const spec = (await r.json()) as { definitions?: Record<string, { properties?: Record<string, { format?: string }> }> }
    const props = spec.definitions?.[table]?.properties || {}
    const types: Record<string, string> = {}
    for (const [k, v] of Object.entries(props)) types[k] = String(v.format || '')
    colTypesCache.set(table, { t: Date.now(), types })
    return types
  } catch {
    return hit?.types || {}
  }
}

type SqlResult = { index: number; sql: string; kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean; error?: string }

// v2.63: fonte do schema para 'apply_schema'/'schema_info' — PRIMEIRO o repo
// (GitHub main, sempre a versão mais recente; o bundle do deploy pode ficar
// velho), fallback para o schema.sql embarcado. Repo privado funciona com
// GITHUB_TOKEN/GH_TOKEN; SCHEMA_URL/SCHEMA_REPO/SCHEMA_BRANCH permitem
// apontar para outra fonte. Validação de conteúdo evita aplicar um 404/HTML.
type SchemaSource = {
  sql: string
  origin: 'github' | 'custom_url' | 'bundled'
  version: string | null
  bytes: number
  repo_status: number | null
  repo_error: string | null
}
function parseSchemaVersion(sql: string): string | null {
  const m = /--\s*Schema version:\s*([0-9][\w.]*)/i.exec(sql)
  return m ? m[1] : null
}
async function loadSchemaSource(): Promise<SchemaSource> {
  const fs = await import('fs')
  const path = await import('path')
  const sqlPath = path.join(process.cwd(), 'supabase', 'schema.sql')
  const bundled = fs.existsSync(sqlPath) ? fs.readFileSync(sqlPath, 'utf8') : ''
  const bundledInfo = { ok: !!bundled, version: parseSchemaVersion(bundled), bytes: bundled.length }
  void bundledInfo
  const useCustom = !!String(process.env.SCHEMA_URL || '').trim()
  const url = String(process.env.SCHEMA_URL || '').trim() ||
    `https://raw.githubusercontent.com/${String(process.env.SCHEMA_REPO || 'carsaimz/carsailms')}/${String(process.env.SCHEMA_BRANCH || 'main')}/supabase/schema.sql`
  const ctl = new AbortController()
  const to = setTimeout(() => ctl.abort(), 12_000)
  try {
    const tok = String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim()
    const r = await fetch(url, {
      signal: ctl.signal,
      cache: 'no-store',
      headers: {
        'User-Agent': 'carsai-lms-schema',
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
      },
    })
    if (!r.ok) {
      return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: r.status, repo_error: `HTTP ${r.status}${r.status === 404 && !tok ? ' — repo privado: defina GITHUB_TOKEN nas env vars' : ''}` }
    }
    const txt = await r.text()
    if (txt.length < 1000 || !/create\s+table/i.test(txt)) {
      return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: r.status, repo_error: 'conteúdo inválido (não parece SQL do schema)' }
    }
    return { sql: txt, origin: useCustom ? 'custom_url' : 'github', version: parseSchemaVersion(txt), bytes: txt.length, repo_status: r.status, repo_error: null }
  } catch (e) {
    return { sql: bundled, origin: 'bundled', version: parseSchemaVersion(bundled), bytes: bundled.length, repo_status: null, repo_error: String((e as Error).message || e).slice(0, 120) }
  } finally { clearTimeout(to) }
}

export async function POST(req: NextRequest) {
  const limited = await guardGlobal(req, 'admin-db', 90, 60_000)
  if (limited) return limited
  try {
    return await handle(req)
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
    }
    throw e
  }
}

async function handle(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as {
    action?: string; table?: string; page?: number; search?: string; id?: string; ids?: string[]; payload?: Row; query?: string; before?: string; db_url?: string
    /* v3.0.0: canal Management API do DB Manager — o editor SQL aceita um
       token de acesso + project ref próprios (modo API do gestor de BD) */
    access_token?: string; project_ref?: string
  }
  const su = await getSessionUser()
  if (!su || su.user.profile?.role !== 'admin') return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  const user = su.user.profile!
  // v2.24: com 2FA activo, operações sensíveis exigem verificação no login (AAL2)
  if (MFA_SENSITIVE_ACTIONS.has(String(body.action)) && !su.session.a2 && (await hasVerifiedMfa(user.id))) {
    return NextResponse.json({ error: 'MFA_REQUIRED' }, { status: 403 })
  }
  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })

  const T = String(body.table || '')

  switch (body.action) {
    // ── Lista de tabelas + contagem de registos ────────────────
    case 'tables': {
      const list = await Promise.all(Object.entries(TABLES).map(async ([name, cfg]) => {
        try {
          const { count, error } = await admin.from(name).select('*', { count: 'exact', head: true })
          return { name, count: error ? -1 : (count ?? 0), readonly: !!cfg.readonly, pk: cfg.pk }
        } catch {
          return { name, count: -1, readonly: !!cfg.readonly, pk: cfg.pk }
        }
      }))
      return NextResponse.json({ data: list })
    }

    // ── Registos paginados com pesquisa ────────────────────────
    case 'browse': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      const page = Math.max(0, Number(body.page || 0))
      const search = String(body.search || '').trim()

      let cols = await columnsOf(admin, T)
      let q = admin.from(T).select('*', { count: 'exact' })
      // v2.123: tipos reais (OpenAPI) — texto suporta ilike; jsonb NÃO (varre em JS)
      const types = await columnTypesOf(T)
      const TEXTY = new Set(['character varying', 'text', 'character'])
      const textCols = Object.keys(types).filter((c) => !c.endsWith('_base64') && TEXTY.has(types[c]))
      const hasJsonb = Object.values(types).some((f) => f === 'jsonb' || f === 'json')
      // varredura em memória: jsonb não suporta ilike no PostgREST — cobre texto E jsonb
      const scanSearch = async (): Promise<NextResponse> => {
        const scan = await admin.from(T).select('*').order(cfg.pk, { ascending: false }).limit(2000)
        const needle = search.toLowerCase()
        const all = ((scan.data || []) as Row[]).filter((r) =>
          Object.values(r).some((v) => v != null && JSON.stringify(v).toLowerCase().includes(needle))
        )
        const outCols = cols.length ? cols : (all.length ? Object.keys(all[0] as Row) : [])
        const nScanned = ((scan.data || []) as Row[]).length
        return NextResponse.json({ data: { rows: all.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE), count: all.length, columns: outCols, page, page_size: PAGE_SIZE, ...(nScanned >= 2000 ? { scanned: nScanned } : {}) } })
      }
      if (search) {
        const safe = search.replace(/[,()%]/g, '')
        if (Object.keys(types).length) {
          if (hasJsonb) return await scanSearch()
          if (!textCols.length) return NextResponse.json({ data: { rows: [], count: 0, columns: cols, page, page_size: PAGE_SIZE } })
          q = q.or(textCols.map((c) => `${c}.ilike.%${safe}%`).join(','))
        } else {
          // OpenAPI indisponível → heurística por amostra (só colunas de texto curtas)
          const sample = await admin.from(T).select('*').limit(20)
          const rows = (sample.data || []) as Row[]
          if (rows.length) {
            const allCols = Object.keys(rows[0] as Row)
            const uuidish = /^[0-9a-f]{8}-[0-9a-f]{4}/i
            const searchable = allCols.filter((c) => {
              if (c.endsWith('_base64')) return false
              const val = rows.find((r) => r[c] !== null && r[c] !== undefined)?.[c]
              if (typeof val !== 'string') return false
              if (uuidish.test(val)) return false
              return val.length <= 500
            })
            if (searchable.length) {
              q = q.or(searchable.map((c) => `${c}.ilike.%${safe}%`).join(','))
            } else {
              return NextResponse.json({ data: { rows: [], count: 0, columns: cols, page, page_size: PAGE_SIZE } })
            }
          }
        }
        if (!cols.length) cols = await columnsOf(admin, T)
      }
      q = q.order(cfg.pk, { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1)
      const { data, count, error } = await q
      if (error) {
        // v2.123: rede de segurança — se o ilike ainda topar um tipo exótico, refaz por varredura
        if (/~~\*|jsonb/i.test(String(error.message))) return await scanSearch()
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
      return NextResponse.json({ data: { rows: (data || []) as Row[], count: count ?? 0, columns: cols, page, page_size: PAGE_SIZE } })
    }

    // ── Apagar registo (tabelas não readonly) ──────────────────
    case 'delete': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const id = String(body.id || '')
      if (!id) return NextResponse.json({ error: 'ID em falta' }, { status: 400 })
      const { error } = await admin.from(T).delete().eq(cfg.pk, id)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_deleted', `${T}[${cfg.pk}=${id}]`)
      return NextResponse.json({ data: { ok: true } })
    }

    // ── v2.16: editar linha (tabelas não readonly; pk imutável) ─
    case 'update': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const id = String(body.id || '')
      if (!id) return NextResponse.json({ error: 'ID em falta' }, { status: 400 })
      const payload = body.payload
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Object.keys(payload).length) {
        return NextResponse.json({ error: 'Sem alterações' }, { status: 400 })
      }
      // a chave primária nunca é editável; colunas desconhecidas (não presentes na amostra) são ignoradas
      const known = new Set(await columnsOf(admin, T))
      const clean = Object.fromEntries(
        Object.entries(payload).filter(([k, v]) => k !== cfg.pk && known.has(k) && v !== undefined)
      )
      if (!Object.keys(clean).length) return NextResponse.json({ error: 'Sem alterações' }, { status: 400 })
      // v2.115: site_settings não é escombreira (esteve em 93% da quota de 500 MB)
      if (T === 'site_settings' && JSON.stringify(clean).length > 600_000) {
        return NextResponse.json({ error: 'Valor demasiado grande para site_settings (>600 KB) — use GitHub Releases/Storage' }, { status: 413 })
      }
      const { error } = await admin.from(T).update(clean as never).eq(cfg.pk, id)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_updated', `${T}[${cfg.pk}=${id}] campos: ${Object.keys(clean).join(', ')}`)
      return NextResponse.json({ data: { ok: true } })
    }

    // ── v2.16: criar linha (tabelas não readonly) ───────────────
    case 'insert': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const payload = body.payload
      if (!payload || typeof payload !== 'object' || Array.isArray(payload) || !Object.keys(payload).length) {
        return NextResponse.json({ error: 'Sem dados' }, { status: 400 })
      }
      const known = new Set(await columnsOf(admin, T))
      const clean = Object.fromEntries(
        Object.entries(payload).filter(([k, v]) => k !== 'created_at' && k !== 'updated_at' && v !== undefined && (!known.size || known.has(k)))
      )
      if (!Object.keys(clean).length) return NextResponse.json({ error: 'Sem dados' }, { status: 400 })
      // v2.115: site_settings não é escombreira — valores >600 KB nunca entram
      if (T === 'site_settings' && JSON.stringify(clean).length > 600_000) {
        return NextResponse.json({ error: 'Valor demasiado grande para site_settings (>600 KB) — use GitHub Releases/Storage' }, { status: 413 })
      }
      const { data, error } = await admin.from(T).insert(clean as never).select().single()
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.row_inserted', `${T}[${cfg.pk}=${String((data as Row)?.[cfg.pk] ?? '')}]`)
      return NextResponse.json({ data })
    }

    // ── v2.167: apagar VÁRIOS registos (selecção no browser) ──
    case 'delete_many': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      const ids = (Array.isArray(body.ids) ? body.ids : []).map((x) => String(x || '').trim()).filter(Boolean)
      if (!ids.length) return NextResponse.json({ error: 'Nenhum registo seleccionado' }, { status: 400 })
      if (ids.length > 300) return NextResponse.json({ error: 'Máximo 300 registos por vez' }, { status: 400 })
      const { count, error } = await admin.from(T).delete({ count: 'exact' }).in(cfg.pk, ids)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.rows_deleted', `${T}: ${count ?? ids.length} registo(s) por selecção`)
      return NextResponse.json({ data: { ok: true, deleted: count ?? ids.length } })
    }

    // ── v2.167: esvaziar uma tabela (ex.: notifications) ───────
    // site_settings fica DE FORA — esvaziá-la quebraria o login, o tema e o
    // pagamento da plataforma inteira; para isso existe o editor SQL.
    case 'truncate': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      if (cfg.readonly) return NextResponse.json({ error: 'Tabela só de leitura' }, { status: 403 })
      if (T === 'site_settings') return NextResponse.json({ error: 'TRUNCATE_BLOCKED' }, { status: 403 })
      // PostgREST exige um WHERE no delete — o UUID zero cobre as chaves uuid;
      // para a pk textual de site_settings nunca chega aqui (bloqueada acima)
      const zero = cfg.pk === 'key' ? '__carsai_never__' : '00000000-0000-0000-0000-000000000000'
      const { count, error } = await admin.from(T).delete({ count: 'exact' }).neq(cfg.pk, zero)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      await logActivity(user.id, user.full_name, 'db.table_truncated', `${T} esvaziada — ${count ?? 0} registo(s) apagado(s)`)
      return NextResponse.json({ data: { ok: true, deleted: count ?? 0 } })
    }

    // ── Exportação CSV (até 5000 linhas) ───────────────────────
    case 'export': {
      const cfg = TABLES[T]
      if (!cfg) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
      const { data, error } = await admin.from(T).select('*').order(cfg.pk, { ascending: false }).limit(5000)
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      const rows = (data || []) as Row[]
      const columns = rows.length ? Object.keys(rows[0] as Row) : await columnsOf(admin, T)
      return NextResponse.json({ data: { rows, columns } })
    }

    // ── v2.20: Editor SQL — v2.167: resolve-se SOZINHO ───────────
    // Uma via que funciona (rpc auto-reparado → pg directo → Management API)
    // executa TODAS as instruções do pedido; a resposta diz qual foi usada.
    case 'sql': {
      const limitedSql = await guardGlobal(req, 'admin-sql', 15, 60_000)
      if (limitedSql) return limitedSql
      const raw = String(body.query || '')
      if (!raw.trim()) return NextResponse.json({ error: 'Consulta vazia' }, { status: 400 })
      const stmts = splitSqlStatements(raw)
      if (!stmts.length) return NextResponse.json({ error: 'Consulta vazia' }, { status: 400 })
      const capped = stmts.length > 100
      const list = capped ? stmts.slice(0, 100) : stmts

      const path = await pickSqlPath(body.db_url, body.access_token, body.project_ref)
      if (path.kind === 'none') {
        return NextResponse.json({ data: { results: [{ index: 0, sql: list[0] || raw.slice(0, 120), error: path.reason }], total: stmts.length, capped, via: 'none' } })
      }

      const results: SqlResult[] = []
      const via = path.kind === 'rpc' ? 'rpc' : path.kind
      if (path.kind === 'rpc') {
        for (let idx = 0; idx < list.length; idx++) {
          const s = list[idx]
          const { data, error } = await rpcExecSql(path.admin, s, path.sig)
          if (error) {
            results.push({ index: idx, sql: s, error: String(error.message || 'Erro SQL').slice(0, 220) })
            break // para no primeiro erro (como o editor do Supabase)
          }
          const r = (data || {}) as { kind?: string; rows?: Row[]; count?: number; truncated?: boolean; ok?: boolean }
          results.push({ index: idx, sql: s, kind: r.kind, rows: r.rows, count: r.count, truncated: r.truncated, ok: r.ok })
        }
      } else if (path.kind === 'pg') {
        try {
          const pg = await import('pg')
          const cs = normalizePostgresUrl(String(body.db_url || getSupabaseDbUrl()).trim())
          const client = new pg.Client(pgConfig(cs, 15000))
          await client.connect()
          for (let idx = 0; idx < list.length; idx++) {
            const s = list[idx]
            try {
              const r = await client.query(s)
              if (r.command === 'SELECT') {
                const rows = (r.rows || []) as Row[]
                results.push({ index: idx, sql: s, kind: 'select', rows: rows.slice(0, 500), count: rows.length, truncated: rows.length > 500 })
              } else {
                results.push({ index: idx, sql: s, ok: true, count: r.rowCount ?? undefined })
              }
            } catch (e) {
              results.push({ index: idx, sql: s, error: e instanceof Error ? e.message.slice(0, 220) : 'Erro SQL' })
              break
            }
          }
          await client.end().catch(() => {})
        } catch (e) {
          results.push({ index: 0, sql: list[0] || '', error: `SQL_PG_FAIL:${(e instanceof Error ? e.message : String(e)).slice(0, 200)}` })
        }
      } else {
        for (let idx = 0; idx < list.length; idx++) {
          const r = await mgmtExecOne(list[idx], body.access_token, body.project_ref)
          results.push({ ...r, index: idx })
          if (r.error) break
        }
      }
      await logActivity(user.id, user.full_name, 'db.sql_exec', `${list.length} instrução(ões) via ${via}: ${raw.replace(/\s+/g, ' ').slice(0, 140)}`)
      return NextResponse.json({ data: { results, total: stmts.length, capped, via, ...(path.kind === 'rpc' && path.fixed ? { auto_fixed: path.fixed } : {}) } })
    }

    // ── v2.167: diagnóstico do editor SQL — o que existe e o que falta ──
    // Sonda cada via (rpc com auto-reparação incluída, pg, mgmt) e devolve o
    // estado; o editor mostra isto em vez de o admin adivinhar erros.
    case 'sql_status': {
      const svc = !!getSupabaseSecretKey()
      const dbUrlSet = !!(getSupabaseDbUrl() || String(body.db_url || '').trim())
      // v2.184: token/ref do painel entram como fallback ao env (oficial primeiro)
      const tok = getSupabaseAccessToken() || String(body.access_token || '').trim()
      const ref = getSupabaseProjectRef() || String(body.project_ref || '').trim()
      const hasMgmt = !!tok && !!ref
      let exec_sql: 'ok' | 'missing' | 'fixed' | 'unavailable' = 'unavailable'
      let rpc_error: string | null = null
      let fixed_via: string | null = null
      let pg_ok: boolean | null = null
      let mgmt_ok: boolean | null = null
      if (svc) {
        // v2.186: a MESMA resolução do pedido real — todas as chaves secretas ×
        // assinaturas + reparação quando a função falta OU o guard antigo rejeita
        const rpc = await resolveRpcPath(body.db_url, body.access_token, body.project_ref)
        if (rpc.admin) {
          exec_sql = rpc.fixed ? 'fixed' : 'ok'
          if (rpc.fixed) fixed_via = rpc.fixed
        } else if (rpc.sawMissing || rpc.sawGuard) {
          exec_sql = 'missing'
          if (rpc.lastError) rpc_error = rpc.lastError
        } else {
          exec_sql = 'unavailable'
          if (rpc.lastError) rpc_error = rpc.lastError
        }
      }
      const cs = normalizePostgresUrl(String(body.db_url || getSupabaseDbUrl()).trim())
      if (cs) pg_ok = await probePg(cs)
      if (hasMgmt) {
        try {
          const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: 'select 1' }),
            cache: 'no-store',
          })
          mgmt_ok = r.ok
        } catch { mgmt_ok = false }
      }
      return NextResponse.json({ data: { service_role: svc, db_url: dbUrlSet, mgmt: hasMgmt, access_token: !!getSupabaseAccessToken(), exec_sql, fixed_via, rpc_error, pg_ok, mgmt_ok } })
    }

    // ── v2.26: limpar logs (admin, chatbot, recuperações) ───────
    case 'clear_logs': {
      const table = String(body.table || '')
      if (!CLEARABLE_LOGS[table]) return NextResponse.json({ error: 'Tabela não pode ser limpa por aqui' }, { status: 403 })
      let del = admin.from(table).delete({ count: 'exact' })
      const before = String(body.before || '').trim()
      if (before) {
        const d = new Date(before)
        if (isNaN(d.getTime())) return NextResponse.json({ error: 'Data inválida' }, { status: 400 })
        del = del.lt('created_at', d.toISOString())
      } else {
        // v2.30: o PostgREST exige sempre uma cláusula WHERE no DELETE —
        // sem filtro de data, exclui apenas o UUID zero (apaga tudo menos isto)
        del = del.neq('id', '00000000-0000-0000-0000-000000000000')
      }
      const { count, error } = await del
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      // deixa um único registo de auditoria (a própria limpeza)
      await logActivity(user.id, user.full_name, 'logs.cleared', `${CLEARABLE_LOGS[table]} — ${count ?? 0} registo(s) apagado(s)${before ? ` (antes de ${before.slice(0, 10)})` : ''}`)
      return NextResponse.json({ data: { ok: true, deleted: count ?? 0 } })
    }

    // ── v2.63: estado do schema (o que o "Reparar schema" vai aplicar) ──
    // versão do bundle vs versão no repo GitHub — sem escrever nada na BD
    case 'schema_info': {
      const src = await loadSchemaSource()
      return NextResponse.json({ data: {
        bundled_version: parseSchemaVersion(await (async () => { const fs = await import('fs'); const path = await import('path'); const p = path.join(process.cwd(), 'supabase', 'schema.sql'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '' })()),
        apply_source: src.origin,
        apply_version: src.version,
        apply_bytes: src.bytes,
        repo_status: src.repo_status,
        repo_error: src.repo_error,
        github_token_set: !!String(process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '').trim(),
      } })
    }

    // ── v2.26: reaplicar o schema (repara exec_sql em falta sem SQL Editor) ──
    // v2.59: o schema.sql cresceu para ~750 KB — executado como UM client.query()
    // qualquer excepção (connect falhado, SQL inválido, timeout do Vercel) rebentava
    // fora do try/catch e o Next devolvia texto puro → o browser mostrava
    // "Resposta inválida". Agora: divisão em instruções, execução sequencial com
    // relatório, erros "already exists" ignorados (reparação idempotente) e SEMPRE
    // uma resposta JSON com a causa real.
    // v2.63: o SQL vem PRIMEIRO do repo (GitHub main — sempre actual, mesmo que
    // o bundle do deploy esteja velho) com fallback para o bundle; a resposta
    // indica a fonte e a versão ("-- Schema version: X") do que foi aplicado.
    case 'apply_schema': {
      const src = await loadSchemaSource()
      const sql = src.sql
      if (!sql) return NextResponse.json({ error: 'schema.sql não encontrado (repo indisponível e bundle vazio)' }, { status: 500 })
      const repoMeta = { schema_source: src.origin, schema_version: src.version, schema_bytes: src.bytes, repo_status: src.repo_status, repo_error: src.repo_error }
      const viaBody = String(body.db_url || '').trim()
      const viaEnv = getSupabaseDbUrl().trim()
      // v2.184: token/ref do painel como fallback ao env oficial (nunca ecoados)
      const viaMgmt = (getSupabaseAccessToken() || String(body.access_token || '').trim())
      const ref = (getSupabaseProjectRef() || String(body.project_ref || '').trim())
      // dividir em instruções fora de blocos $$ / aspas / comentários
      const splitSql = (src: string): string[] => {
        const out: string[] = []
        let cur = ''
        let inS = false
        let dollar: string | null = null
        for (let i = 0; i < src.length; i++) {
          const ch = src[i]
          const two = src.slice(i, i + 2)
          if (!inS && !dollar && two === '--') { const nl = src.indexOf('\n', i); cur += src.slice(i, nl === -1 ? src.length : nl); i = nl === -1 ? src.length : nl; continue }
          if (!inS && !dollar && two === '/*') { const end = src.indexOf('*/', i + 2); i = end === -1 ? src.length : end + 1; continue }
          if (!inS && !dollar && ch === "'" ) { inS = true; cur += ch; continue }
          if (inS) { if (ch === "'" && src[i + 1] === "'") { cur += "''"; i++; continue } if (ch === "'") inS = false; cur += ch; continue }
          if (!dollar && ch === '$') {
            const m = /^(\$[A-Za-z0-9_]*\$)/.exec(src.slice(i))
            if (m) { dollar = m[1]; cur += m[1]; i += m[1].length - 1; continue }
          }
          if (dollar) {
            if (src.startsWith(dollar, i)) { cur += dollar; i += dollar.length - 1; dollar = null; continue }
            cur += ch; continue
          }
          if (ch === ';') { if (cur.trim()) out.push(cur.trim()); cur = ''; continue }
          cur += ch
        }
        if (cur.trim()) out.push(cur.trim())
        return out
      }
      const IGNORE = new Set(['42P07', '42710', '42701', '42P06', '42723', '23505', '42P16'])
      const statements = splitSql(sql)
      const runStatements = async (
        exec: (stmt: string) => Promise<void>,
      ): Promise<{ applied: number; skipped: number; failed: number; errors: string[] }> => {
        let applied = 0; let skipped = 0; let failed = 0
        const errors: string[] = []
        for (const stmt of statements) {
          try { await exec(stmt); applied++ }
          catch (err) {
            const e = err as { code?: string; message?: string }
            const code = String(e.code || '')
            const msg = String(e.message || err)
            if (IGNORE.has(code) || /already exists/i.test(msg)) { skipped++; continue }
            failed++
            if (errors.length < 5) errors.push(`${code || 'SQL'}: ${msg.slice(0, 160)}`)
          }
        }
        return { applied, skipped, failed, errors }
      }
      try {
        if (viaBody || viaEnv) {
          // v2.121: normaliza a connection string (senha com #, @, espaços já não
          // rebenta com «DB_ERROR: Invalid URL») e verifica se o exec_sql ficou criado
          const cs = normalizePostgresUrl(viaBody || viaEnv)
          const pg = await import('pg')
          const client = new pg.Client(pgConfig(cs, 15000))
          try {
            await client.connect()
            const rep = await runStatements((stmt) => client.query(stmt))
            let execSqlOk: boolean | null = null
            try {
              const chk = await client.query("select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname = 'exec_sql' and n.nspname = 'public' limit 1")
              execSqlOk = (chk.rowCount ?? 0) > 0
            } catch { execSqlOk = null }
            await logActivity(user.id, user.full_name, 'db.schema_applied', `schema reaplicado por instruções (${viaBody ? 'db_url do pedido' : 'env'}; fonte ${src.origin} ${src.version || '?'}): ${rep.applied} ok, ${rep.skipped} já existiam, ${rep.failed} falharam, exec_sql ${execSqlOk === null ? '?' : execSqlOk ? 'criado' : 'AUSENTE'}`)
            return NextResponse.json({ data: { ok: rep.failed === 0, via: viaBody ? 'db_url' : 'env', statements: statements.length, exec_sql_ok: execSqlOk, ...repoMeta, ...rep } })
          } catch (err) {
            // v2.123: o host DIRECTO do Supabase (db.<ref>.supabase.co) é apenas IPv6
            // em projectos sem add-on IPv4 — a Vercel só resolve IPv4 → «getaddrinfo
            // ENOTFOUND». Sem Management API configurada, devolve a orientação do
            // session pooler em vez de um DB_ERROR crú; com ela, segue para o caminho mgmt.
            const msg = err instanceof Error ? err.message : String(err)
            if (!(viaMgmt && ref)) {
              if (pgDirectHostIssue(msg)) {
                return NextResponse.json({ error: `PG_POOLER_NEEDED:${msg.slice(0, 200)}`, ...repoMeta }, { status: 502 })
              }
              return NextResponse.json({ error: `DB_ERROR: ${msg.slice(0, 220)}`, ...repoMeta }, { status: 500 })
            }
            // a ligação pg falhou ANTES de aplicar qualquer instrução (connect é o
            // 1.º passo) — o schema ainda não foi tocado; a Management API assume
          } finally { await client.end().catch(() => {}) }
        }
        if (viaMgmt && ref) {
          // a Management API aceita apenas UMA instrução por pedido neste endpoint —
          // enviar por blocos (limitado: erros de "already exists" contam como ignorados)
          let applied = 0; let skipped = 0; let failed = 0
          const errors: string[] = []
          const list = statements.slice(0, 400) // tecto de segurança de tempo do Vercel
          for (const stmt of list) {
            try {
              const r = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${viaMgmt}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: stmt }),
              })
              if (!r.ok) {
                const j = (await r.json().catch(() => ({}))) as { message?: string; error?: string }
                throw Object.assign(new Error(j.message || j.error || `Management API HTTP ${r.status}`), { code: '' })
              }
              applied++
            } catch (err) {
              const msg = String((err as Error).message || err)
              if (/already exists/i.test(msg)) { skipped++; continue }
              failed++
              if (errors.length < 5) errors.push(msg.slice(0, 160))
            }
          }
          // v2.121: confirma se o exec_sql ficou criado (o requisito pergunta «SQL diz
          // que a função exec_sql não existe» — agora o relatório mostra o estado)
          let execSqlOk: boolean | null = null
          try {
            const chk = await fetch(`https://api.supabase.com/v1/projects/${encodeURIComponent(ref)}/database/query`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${viaMgmt}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ query: "select count(*)::int as n from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proname = 'exec_sql' and n.nspname = 'public'" }),
            })
            if (chk.ok) {
              const j = (await chk.json()) as { n?: number }[]
              execSqlOk = Array.isArray(j) && Number(j[0]?.n) > 0
            }
          } catch { execSqlOk = null }
          await logActivity(user.id, user.full_name, 'db.schema_applied', `schema reaplicado via Management API (fonte ${src.origin} ${src.version || '?'}): ${applied} ok, ${skipped} já existiam, ${failed} falharam, exec_sql ${execSqlOk === null ? '?' : execSqlOk ? 'criado' : 'AUSENTE'}`)
          return NextResponse.json({ data: { ok: failed === 0, via: 'management_api', statements: list.length, exec_sql_ok: execSqlOk, ...repoMeta, applied, skipped, failed, errors } })
        }
        return NextResponse.json({ error: 'NO_DB_SOURCE' }, { status: 400 })
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        return NextResponse.json({ error: `DB_ERROR: ${msg.slice(0, 220)}` }, { status: 500 })
      }
    }


    // ── v2.24: Backup completo em JSON (todas as tabelas geríveis) ──
    case 'backup': {
      const MAX_ROWS = 1000
      const tables: Record<string, { count: number; truncated: boolean; rows: Row[] }> = {}
      for (const [name, cfg] of Object.entries(TABLES)) {
        try {
          const { count } = await admin.from(name).select('*', { count: 'exact', head: true })
          const total = count ?? 0
          const { data, error } = await admin.from(name).select('*').order(cfg.pk, { ascending: false }).limit(MAX_ROWS)
          tables[name] = { count: total, truncated: total > MAX_ROWS, rows: (error ? [] : (data || [])) as Row[] }
        } catch {
          tables[name] = { count: -1, truncated: false, rows: [] }
        }
      }
      await logActivity(user.id, user.full_name, 'db.backup', `backup JSON de ${Object.keys(TABLES).length} tabelas`)
      return NextResponse.json({
        data: {
          generated_at: new Date().toISOString(),
          app: 'carsai-lms',
          version: process.env.npm_package_version || '2.24.0',
          max_rows_per_table: MAX_ROWS,
          tables,
        },
      })
    }

    default:
      return NextResponse.json({ error: 'Ação desconhecida' }, { status: 400 })
  }
}
