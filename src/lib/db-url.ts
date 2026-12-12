// Carsai LMS — v2.121: normalização de connection strings Postgres
//
// PROBLEMA (regra: «Quando colo connection string vem "DB_ERROR: Invalid URL",
// será que porque há símbolo # na senha de DB contida na string?»): o parser
// de URLs do `pg` parte a string em delimitadores estruturais — `#` inicia o
// fragmento, espaços/`<`/`|` são ilegais, `%ZZ` (percentagem solta) rebenta o
// decodeURIComponent do pg-connection-string. O dashboard do Supabase mostra
// a senha CRUA — com # @ : espaços é suposto o utilizador codificá-la à mão,
// mas ninguém lê esse aviso → «DB_ERROR: Invalid URL» no Reparar schema.
//
// SOLUÇÃO: sempre que o URL tem credenciais, user+password são recodificados
// (percent-encoding) antes de chegarem ao `pg`. O host e a query passam
// intactos. IDEMPOTENTE: strings já codificadas (senha do painel já com %XX)
// ficam exactamente iguais — correr duas vezes dá o mesmo resultado.

/** Caracteres crus que partem uma secção userinfo de URL (o `%` é tratado à parte) */
const RAW_SPECIALS = /[#?@/[\]\\ "'<>^`{}|]/g

/**
 * v2.184: aceita DSN estilo PDO/ADO.NET — `pgsql:host=…;port=…;dbname=…;
 * user=…;password=…` (o formato que o PHP/`PDO` e várias ferramentas mostram).
 * O parser do `pg` só entende URL → convertemos para
 * `postgresql://user:pass@host:port/dbname?sslmode=require`. Aceita também
 * `postgres:`/`postgresql:` no mesmo formato chave=valor. Devolve null se a
 * string não parecer um DSN desse estilo.
 */
export function pdoDsnToUrl(raw: string): string | null {
  const dsn = String(raw || '').trim()
  // DSN PDO: esquema sem «://» seguido de pares chave=valor separados por ;
  if (!/^pgsql:|^postgres(?:ql)?:[^/]/i.test(dsn) || !dsn.includes('=')) return null
  const pairs: Record<string, string> = {}
  for (const part of dsn.replace(/^[a-z]+:/i, '').split(';')) {
    const eq = part.indexOf('=')
    if (eq <= 0) continue
    const k = part.slice(0, eq).trim().toLowerCase()
    const v = part.slice(eq + 1).trim()
    if (k && v) pairs[k] = v
  }
  const host = pairs.host || pairs.server || pairs.hostname || ''
  if (!host) return null
  const port = pairs.port || '5432'
  const dbname = pairs.dbname || pairs.database || pairs.db || 'postgres'
  const user = pairs.user || pairs.username || pairs.uid || ''
  const pass = pairs.password || pairs.pwd || ''
  const auth = user ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@` : ''
  const ssl = pairs.sslmode || pairs.ssl || 'require'
  return `postgresql://${auth}${host}:${port}/${dbname}?sslmode=${encodeURIComponent(ssl)}`
}

/**
 * Codifica a parte user/password de um URL.
 *  · sem `%` → string crua: encodeURIComponent no total (caso comum — senha
 *    colada do dashboard do Supabase com # @ : espaços…)
 *  · com `%XX` → assume-se que já veio codificada: preserva as sequências
 *    existentes, codifica apenas caracteres crus e escapa um `%` solto
 */
function encodeUserInfo(part: string): string {
  if (!part) return part
  if (!part.includes('%')) return encodeURIComponent(part)
  return part
    .replace(/%(?![0-9a-fA-F]{2})/g, '%25')
    .replace(RAW_SPECIALS, (c) => encodeURIComponent(c))
}

/**
 * Normaliza uma connection string Postgres para o parser do `pg`.
 *  · strings sem esquema postgres:// ou postgresql:// passam intactas
 *  · sem credenciais (sem @) → intacta
 *  · com credenciais → user+password recodificados (regra do ÚLTIMO `@`,
 *    igual à do WHATWG: a senha pode conter `@`); host e query intactos
 * Nunca lança — em último caso devolve a string original.
 */
export function normalizePostgresUrl(raw: string): string {
  try {
    let cs = String(raw || '').trim()
    // v2.184: DSN estilo PDO (`pgsql:host=…;dbname=…`) → URL antes de tudo
    const fromDsn = pdoDsnToUrl(cs)
    if (fromDsn) cs = fromDsn
    if (!/^postgres(?:ql)?:\/\//i.test(cs)) return cs
    const schemeEnd = cs.indexOf('://') + 3
    const qIdx = cs.indexOf('?', schemeEnd)
    const authority = cs.slice(schemeEnd, qIdx === -1 ? cs.length : qIdx)
    const query = qIdx === -1 ? '' : cs.slice(qIdx)
    const at = authority.lastIndexOf('@')
    if (at === -1) return cs // sem credenciais — nada a codificar
    const userinfo = authority.slice(0, at)
    const host = authority.slice(at + 1)
    if (!host) return cs // sem host — não é utilizável; devolve como veio
    const ci = userinfo.indexOf(':')
    const enc = ci === -1
      ? encodeUserInfo(userinfo)
      : `${encodeUserInfo(userinfo.slice(0, ci))}:${encodeUserInfo(userinfo.slice(ci + 1))}`
    return `${cs.slice(0, schemeEnd)}${enc}@${host}${query}`
  } catch {
    return String(raw || '')
  }
}

/** Config ssl do pg.Client a partir de uma connection string normalizada */
export function pgSslFor(cs: string): false | { rejectUnauthorized: false } {
  return cs.includes('localhost') || cs.includes('127.0.0.1')
    ? false
    : { rejectUnauthorized: false }
}

/**
 * v2.123: detecta falha de ligação ao host DIRECTO do Supabase (db.<ref>.supabase.co).
 * As ligações directas são apenas IPv6 em projectos sem o add-on IPv4 — e o Node em
 * serverless (Vercel) só resolve IPv4 → «getaddrinfo ENOTFOUND db.xxx.supabase.co».
 * Nesses casos a saída é a connection string do SESSION POOLER (aws-0-<região>.
 * pooler.supabase.com:5432, utilizador postgres.<ref>) ou a Management API.
 * Devolve 'POOLER' quando a mensagem aponta para esse cenário, null caso contrário.
 */
export function pgDirectHostIssue(msg: string): 'POOLER' | null {
  const m = /getaddrinfo\s+\S+\s+([a-z0-9.-]+)/i.exec(String(msg || ''))
  if (m && /^db\.[a-z0-9]{10,}\.supabase\.co$/i.test(m[1])) return 'POOLER'
  return null
}
