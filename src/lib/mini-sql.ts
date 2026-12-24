// Carsai Academy — v2.176 (ET): miniSQL — motor SQL LEVE (0 download, 0 dependência)
// para a área BASE DE DADOS do Laboratório. No navegador não há SQLite real
// (o WASM pesa ~1 MB e a regra do produto é: runtime pesado descarrega-se DENTRO
// da app e fica guardado no dispositivo — na app o SQLite real chega via
// `apk add sqlite` no terminal Alpine). O miniSQL cobre o essencial para aprender:
//   CREATE TABLE · INSERT INTO · SELECT (WHERE / ORDER BY / LIMIT) ·
//   UPDATE · DELETE · DROP TABLE · WHERE com AND/OR/NOT, LIKE, IS [NOT] NULL
// Mensagens de erro técnicas em inglês (convenção das ferramentas de dev).

export type SqlValue = string | number | null

export interface SqlTable {
  columns: string[]
  rows: SqlValue[][]
}

export type SqlResult =
  | { ok: true; kind: 'select'; columns: string[]; rows: SqlValue[][] }
  | { ok: true; kind: 'message'; message: string }
  | { ok: false; kind: 'error'; error: string }

// ── Tokenizer ────────────────────────────────────────────────────────────────
type TokType = 'id' | 'kw' | 'num' | 'str' | 'op' | 'punc'
interface Tok { t: TokType; v: string; pos: number }

const KEYWORDS = new Set([
  'CREATE', 'TABLE', 'INSERT', 'INTO', 'VALUES', 'SELECT', 'FROM', 'WHERE',
  'ORDER', 'BY', 'ASC', 'DESC', 'LIMIT', 'UPDATE', 'SET', 'DELETE', 'DROP',
  'AND', 'OR', 'NOT', 'LIKE', 'IS', 'NULL', 'IF', 'EXISTS',
])

const PUNCT = new Set([',', '(', ')', ';', '*'])

function tokenize(src: string): Tok[] {
  const toks: Tok[] = []
  let i = 0
  while (i < src.length) {
    const c = src[i]
    if (/\s/.test(c)) { i++; continue }
    // comentário de linha: -- até ao fim da linha
    if (c === '-' && src[i + 1] === '-') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    // string: '…' com escape '' (duas plicas = plica literal)
    if (c === "'") {
      let v = ''
      i++
      let closed = false
      while (i < src.length) {
        if (src[i] === "'") {
          if (src[i + 1] === "'") { v += "'"; i += 2; continue }
          i++; closed = true; break
        }
        v += src[i]; i++
      }
      if (!closed) throw new Error('syntax error: unterminated string literal')
      toks.push({ t: 'str', v, pos: i })
      continue
    }
    // número (inteiro ou decimal)
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let v = ''
      while (i < src.length && /[0-9.]/.test(src[i])) { v += src[i]; i++ }
      toks.push({ t: 'num', v, pos: i })
      continue
    }
    // identificador / palavra-chave
    if (/[A-Za-z_]/.test(c)) {
      let v = ''
      while (i < src.length && /[A-Za-z0-9_]/.test(src[i])) { v += src[i]; i++ }
      const up = v.toUpperCase()
      toks.push({ t: KEYWORDS.has(up) ? 'kw' : 'id', v: KEYWORDS.has(up) ? up : v, pos: i })
      continue
    }
    // operadores
    const two = src.slice(i, i + 2)
    if (two === '<=' || two === '>=' || two === '!=' || two === '<>' || two === '==') {
      toks.push({ t: 'op', v: two === '<>' ? '!=' : two === '==' ? '=' : two, pos: i })
      i += 2
      continue
    }
    if (c === '=' || c === '<' || c === '>') { toks.push({ t: 'op', v: c, pos: i }); i++; continue }
    if (PUNCT.has(c)) { toks.push({ t: 'punc', v: c, pos: i }); i++; continue }
    throw new Error(`syntax error: unexpected character "${c}"`)
  }
  return toks
}

// ── Parser + executor ────────────────────────────────────────────────────────
const normName = (s: string) => s.toLowerCase()

class Parser {
  private p = 0
  private toks: Tok[]
  constructor(toks: Tok[]) { this.toks = toks }

  peek(): Tok | undefined { return this.toks[this.p] }
  private next(): Tok {
    const t = this.toks[this.p]
    if (!t) throw new Error('syntax error: unexpected end of statement')
    this.p++
    return t
  }
  private isKw(v: string): boolean { const t = this.peek(); return !!t && t.t === 'kw' && t.v === v }
  private isPunc(v: string): boolean { const t = this.peek(); return !!t && t.t === 'punc' && t.v === v }
  private isOp(v: string): boolean { const t = this.peek(); return !!t && t.t === 'op' && t.v === v }
  private eatKw(v: string): void {
    if (!this.isKw(v)) throw new Error(`syntax error: expected ${v} near "${this.peek()?.v ?? 'fim'}"`)
    this.next()
  }
  private eatPunc(v: string): void {
    if (!this.isPunc(v)) throw new Error(`syntax error: expected "${v}" near "${this.peek()?.v ?? 'fim'}"`)
    this.next()
  }
  private ident(): string {
    const t = this.peek()
    if (!t || t.t !== 'id') throw new Error(`syntax error: expected identifier near "${t?.v ?? 'fim'}"`)
    this.next()
    return t.v
  }
  private literal(): SqlValue {
    const t = this.next()
    if (t.t === 'str') return t.v
    if (t.t === 'num') return Number(t.v)
    if (t.t === 'kw' && t.v === 'NULL') return null
    if (t.t === 'op' && t.v === '-') { // número negativo
      const n = this.next()
      if (n.t !== 'num') throw new Error('syntax error: expected number after "-"')
      return -Number(n.v)
    }
    throw new Error(`syntax error: expected value near "${t.v}"`)
  }

  atEnd(): boolean { return this.p >= this.toks.length }
  atStatementEnd(): boolean { return this.atEnd() || this.isPunc(';') }
  skipIfSemi(): void { if (this.isPunc(';')) this.next() }

  // CREATE TABLE nome (col [, col]*)
  parseCreate(): { name: string; columns: string[] } {
    this.eatKw('CREATE'); this.eatKw('TABLE')
    const name = normName(this.ident())
    this.eatPunc('(')
    const columns: string[] = []
    for (;;) {
      columns.push(normName(this.ident()))
      // tolera tipos/modificadores (INT, TEXT, PRIMARY KEY, NOT NULL…) até ',' ou ')'
      while (this.peek() && (this.peek()!.t === 'id' || (this.peek()!.t === 'kw' && this.peek()!.v !== 'NULL'))) this.next()
      if (this.isPunc(',')) { this.next(); continue }
      break
    }
    this.eatPunc(')')
    return { name, columns }
  }

  // INSERT INTO nome [(cols)] VALUES (v[,…]) [, (v,…)]*
  parseInsert(): { name: string; cols: string[] | null; rows: SqlValue[][] } {
    this.eatKw('INSERT'); this.eatKw('INTO')
    const name = normName(this.ident())
    let cols: string[] | null = null
    if (this.isPunc('(')) {
      this.next()
      cols = []
      for (;;) {
        cols.push(normName(this.ident()))
        if (this.isPunc(',')) { this.next(); continue }
        break
      }
      this.eatPunc(')')
    }
    this.eatKw('VALUES')
    const rows: SqlValue[][] = []
    for (;;) {
      this.eatPunc('(')
      const row: SqlValue[] = []
      for (;;) {
        row.push(this.literal())
        if (this.isPunc(',')) { this.next(); continue }
        break
      }
      this.eatPunc(')')
      rows.push(row)
      if (this.isPunc(',')) { this.next(); continue }
      break
    }
    return { name, cols, rows }
  }

  // SELECT cols|* FROM nome [WHERE expr] [ORDER BY col [ASC|DESC]] [LIMIT n]
  parseSelect(): { cols: string[] | '*'; from: string; where: Expr | null; order: { col: string; desc: boolean } | null; limit: number | null } {
    this.eatKw('SELECT')
    let cols: string[] | '*'
    if (this.isPunc('*')) { this.next(); cols = '*' }
    else {
      const list: string[] = []
      for (;;) {
        list.push(normName(this.ident()))
        if (this.isPunc(',')) { this.next(); continue }
        break
      }
      cols = list
    }
    this.eatKw('FROM')
    const from = normName(this.ident())
    let where: Expr | null = null
    let order: { col: string; desc: boolean } | null = null
    let limit: number | null = null
    if (this.isKw('WHERE')) { this.next(); where = this.parseOr() }
    if (this.isKw('ORDER')) {
      this.next(); this.eatKw('BY')
      const col = normName(this.ident())
      let desc = false
      if (this.isKw('DESC')) { this.next(); desc = true }
      else if (this.isKw('ASC')) this.next()
      order = { col, desc }
    }
    if (this.isKw('LIMIT')) {
      this.next()
      const t = this.next()
      if (t.t !== 'num') throw new Error('syntax error: expected number after LIMIT')
      limit = Number(t.v)
    }
    return { cols, from, where, order, limit }
  }

  // UPDATE nome SET col=v[, col=v]* [WHERE expr]
  parseUpdate(): { name: string; sets: [string, SqlValue][]; where: Expr | null } {
    this.eatKw('UPDATE')
    const name = normName(this.ident())
    this.eatKw('SET')
    const sets: [string, SqlValue][] = []
    for (;;) {
      const col = normName(this.ident())
      if (!this.isOp('=')) throw new Error('syntax error: expected "=" in SET clause')
      this.next()
      sets.push([col, this.literal()])
      if (this.isPunc(',')) { this.next(); continue }
      break
    }
    let where: Expr | null = null
    if (this.isKw('WHERE')) { this.next(); where = this.parseOr() }
    return { name, sets, where }
  }

  // DELETE FROM nome [WHERE expr]
  parseDelete(): { name: string; where: Expr | null } {
    this.eatKw('DELETE'); this.eatKw('FROM')
    const name = normName(this.ident())
    let where: Expr | null = null
    if (this.isKw('WHERE')) { this.next(); where = this.parseOr() }
    return { name, where }
  }

  // DROP TABLE [IF EXISTS] nome
  parseDrop(): { name: string; ifExists: boolean } {
    this.eatKw('DROP'); this.eatKw('TABLE')
    let ifExists = false
    if (this.isKw('IF')) { this.next(); this.eatKw('EXISTS'); ifExists = true }
    const name = normName(this.ident())
    return { name, ifExists }
  }

  // ── expressões WHERE: OR < AND < NOT < comparação ──
  parseOr(): Expr {
    let left = this.parseAnd()
    while (this.isKw('OR')) { this.next(); left = { k: 'or', l: left, r: this.parseAnd() } }
    return left
  }
  private parseAnd(): Expr {
    let left = this.parseUnary()
    while (this.isKw('AND')) { this.next(); left = { k: 'and', l: left, r: this.parseUnary() } }
    return left
  }
  private parseUnary(): Expr {
    if (this.isKw('NOT')) { this.next(); return { k: 'not', x: this.parseUnary() } }
    if (this.isPunc('(')) {
      this.next()
      const e = this.parseOr()
      this.eatPunc(')')
      return e
    }
    return this.parseComparison()
  }
  private operand(): Operand {
    const t = this.peek()
    if (!t) throw new Error('syntax error: expected value or column')
    if (t.t === 'str' || t.t === 'num' || (t.t === 'kw' && t.v === 'NULL') || (t.t === 'op' && t.v === '-')) {
      // literal() consome o token (e o «-» antes do número, se houver) — sem duplo avanço
      return { k: 'lit', v: this.literal() }
    }
    if (t.t === 'id') { this.next(); return { k: 'col', name: normName(t.v) } }
    throw new Error(`syntax error: unexpected token "${t.v}" in condition`)
  }
  private parseComparison(): Expr {
    const left = this.operand()
    if (this.isKw('IS')) {
      this.next()
      const neg = this.isKw('NOT')
      if (neg) this.next()
      this.eatKw('NULL')
      return { k: 'isnull', x: left, neg }
    }
    if (this.isKw('LIKE')) {
      this.next()
      const right = this.operand()
      return { k: 'like', l: left, r: right, neg: false }
    }
    if (this.isKw('NOT')) {
      this.next()
      this.eatKw('LIKE')
      const right = this.operand()
      return { k: 'like', l: left, r: right, neg: true }
    }
    const t = this.next()
    if (t.t !== 'op') throw new Error(`syntax error: expected comparison operator near "${t.v}"`)
    const right = this.operand()
    return { k: 'cmp', op: t.v, l: left, r: right }
  }
}

type Operand = { k: 'lit'; v: SqlValue } | { k: 'col'; name: string }
type Expr =
  | { k: 'and'; l: Expr; r: Expr }
  | { k: 'or'; l: Expr; r: Expr }
  | { k: 'not'; x: Expr }
  | { k: 'isnull'; x: Operand; neg: boolean }
  | { k: 'like'; l: Operand; r: Operand; neg: boolean }
  | { k: 'cmp'; op: string; l: Operand; r: Operand }

const likeToRegExp = (pattern: string): RegExp => {
  const esc = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.')
  return new RegExp(`^${esc}$`, 'i')
}

const cmpValues = (op: string, a: SqlValue, b: SqlValue): boolean => {
  if (a === null || b === null) return false // NULL compara com tudo → desconhecido → falso
  let x: number | string = a
  let y: number | string = b
  if (typeof a === 'number' && typeof b === 'string') { x = a; y = Number(b); if (Number.isNaN(y as number)) return false }
  if (typeof a === 'string' && typeof b === 'number') { y = b; x = Number(a); if (Number.isNaN(x as number)) return false }
  switch (op) {
    case '=': return x === y
    case '!=': return x !== y
    case '<': return x < y
    case '<=': return x <= y
    case '>': return x > y
    case '>=': return x >= y
    default: return false
  }
}

const evalOperand = (o: Operand, row: Record<string, SqlValue>): SqlValue =>
  o.k === 'lit' ? o.v : (o.name in row ? row[o.name] : null)

function evalExpr(e: Expr, row: Record<string, SqlValue>): boolean {
  switch (e.k) {
    case 'and': return evalExpr(e.l, row) && evalExpr(e.r, row)
    case 'or': return evalExpr(e.l, row) || evalExpr(e.r, row)
    case 'not': return !evalExpr(e.x, row)
    case 'isnull': return (evalOperand(e.x, row) === null) !== e.neg
    case 'like': {
      const v = evalOperand(e.l, row)
      const p = evalOperand(e.r, row)
      if (v === null || p === null || typeof p !== 'string') return false
      return likeToRegExp(p).test(String(v)) !== e.neg
    }
    case 'cmp': return cmpValues(e.op, evalOperand(e.l, row), evalOperand(e.r, row))
  }
}

// ── Motor ────────────────────────────────────────────────────────────────────
export class MiniSql {
  private tables = new Map<string, SqlTable>()

  /** Executa um script (vários comandos separados por «;») e devolve um resultado por comando. */
  run(script: string): SqlResult[] {
    const results: SqlResult[] = []
    let toks: Tok[]
    try {
      toks = tokenize(script)
    } catch (e) {
      return [{ ok: false, kind: 'error', error: e instanceof Error ? e.message : String(e) }]
    }
    const parser = new Parser(toks)
    while (!parser.atEnd()) {
      parser.skipIfSemi()
      if (parser.atEnd()) break
      try {
        results.push(this.execOne(parser))
      } catch (e) {
        results.push({ ok: false, kind: 'error', error: e instanceof Error ? e.message : String(e) })
        break // para no primeiro erro (comportamento previsível para aprender)
      }
      parser.skipIfSemi()
    }
    return results
  }

  private table(name: string): SqlTable {
    const t = this.tables.get(name)
    if (!t) throw new Error(`no such table: ${name}`)
    return t
  }

  private rowsAsObjects(t: SqlTable): Record<string, SqlValue>[] {
    return t.rows.map((r) => Object.fromEntries(t.columns.map((c, i) => [c, r[i] ?? null])))
  }

  private execOne(parser: Parser): SqlResult {
    const head = parser.peek()
    if (!head) throw new Error('syntax error: empty statement')
    if (head.t === 'kw' && head.v === 'CREATE') {
      const { name, columns } = parser.parseCreate()
      if (this.tables.has(name)) throw new Error(`table already exists: ${name}`)
      this.tables.set(name, { columns, rows: [] })
      return { ok: true, kind: 'message', message: `table created: ${name}` }
    }
    if (head.t === 'kw' && head.v === 'DROP') {
      const { name, ifExists } = parser.parseDrop()
      if (!this.tables.has(name)) {
        if (ifExists) return { ok: true, kind: 'message', message: `no table to drop: ${name}` }
        throw new Error(`no such table: ${name}`)
      }
      this.tables.delete(name)
      return { ok: true, kind: 'message', message: `table dropped: ${name}` }
    }
    if (head.t === 'kw' && head.v === 'INSERT') {
      const { name, cols, rows } = parser.parseInsert()
      const t = this.table(name)
      for (const row of rows) {
        let values: SqlValue[]
        if (cols) {
          for (const c of cols) if (!t.columns.includes(c)) throw new Error(`unknown column: ${c}`)
          if (cols.length !== row.length) throw new Error(`column/value count mismatch (${cols.length} columns, ${row.length} values)`)
          values = t.columns.map((c) => row[cols.indexOf(c)] ?? null)
        } else {
          if (row.length !== t.columns.length) throw new Error(`column/value count mismatch (${t.columns.length} columns, ${row.length} values)`)
          values = row
        }
        t.rows.push(values)
      }
      const n = rows.length
      return { ok: true, kind: 'message', message: `${n} row${n === 1 ? '' : 's'} inserted into ${name}` }
    }
    if (head.t === 'kw' && head.v === 'UPDATE') {
      const { name, sets, where } = parser.parseUpdate()
      const t = this.table(name)
      for (const [c] of sets) if (!t.columns.includes(c)) throw new Error(`unknown column: ${c}`)
      const setIdx = new Map(sets.map(([c, v]) => [t.columns.indexOf(c), v]))
      let changes = 0
      const objs = this.rowsAsObjects(t)
      t.rows = t.rows.map((row, i) => {
        if (where && !evalExpr(where, objs[i])) return row
        changes++
        return t.columns.map((_, ci) => (setIdx.has(ci) ? setIdx.get(ci)! : row[ci] ?? null))
      })
      return { ok: true, kind: 'message', message: `${changes} row${changes === 1 ? '' : 's'} updated in ${name}` }
    }
    if (head.t === 'kw' && head.v === 'DELETE') {
      const { name, where } = parser.parseDelete()
      const t = this.table(name)
      const objs = this.rowsAsObjects(t)
      const before = t.rows.length
      if (where) t.rows = t.rows.filter((_, i) => !evalExpr(where, objs[i]))
      else t.rows = []
      const removed = before - t.rows.length
      return { ok: true, kind: 'message', message: `${removed} row${removed === 1 ? '' : 's'} deleted from ${name}` }
    }
    if (head.t === 'kw' && head.v === 'SELECT') {
      const { cols, from, where, order, limit } = parser.parseSelect()
      const t = this.table(from)
      for (const c of (cols === '*' ? [] : cols)) if (!t.columns.includes(c)) throw new Error(`unknown column: ${c}`)
      let objs = this.rowsAsObjects(t)
      if (where) objs = objs.filter((r) => evalExpr(where, r))
      if (order) {
        const { col, desc } = order
        if (!t.columns.includes(col)) throw new Error(`unknown column: ${col}`)
        objs = [...objs].sort((a, b) => {
          const va = a[col], vb = b[col]
          if (va === null) return 1
          if (vb === null) return -1
          const r = typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'pt')
          return desc ? -r : r
        })
      }
      if (limit !== null) objs = objs.slice(0, limit)
      const outCols = cols === '*' ? t.columns : cols
      const rows = objs.map((r) => outCols.map((c) => r[c] ?? null))
      return { ok: true, kind: 'select', columns: outCols, rows }
    }
    throw new Error(`syntax error: unexpected "${head.v}" — esperava CREATE, INSERT, SELECT, UPDATE, DELETE ou DROP`)
  }

  /** Lista das tabelas existentes (nome + colunas) — para o painel de esquema. */
  schema(): { name: string; columns: string[]; rows: number }[] {
    return [...this.tables.entries()].map(([name, t]) => ({ name, columns: t.columns, rows: t.rows.length }))
  }
}

// ── Dados de demonstração (Moçambique) ───────────────────────────────────────
export const SQL_SEED = `CREATE TABLE estudantes (id INT, nome TEXT, cidade TEXT, nota REAL);
INSERT INTO estudantes VALUES
  (1, 'Amina', 'Maputo', 16.5), (2, 'Chico', 'Beira', 12), (3, 'Zita', 'Nampula', 18),
  (4, 'Abel', 'Matola', 9.5), (5, 'Lurdes', 'Maputo', 14), (6, 'Mário', 'Tete', 11),
  (7, 'Alzira', 'Pemba', 17), (8, 'Jorge', 'Maputo', 8);
CREATE TABLE cursos (id INT, titulo TEXT, area TEXT, horas INT);
INSERT INTO cursos VALUES
  (1, 'HTML & CSS', 'Web', 24), (2, 'JavaScript básico', 'Programação', 32),
  (3, 'Excel para escritório', 'Dados', 16), (4, 'Linux essencial', 'Terminal', 20);`

export const SQL_EX_BASICS = `SELECT * FROM cursos;
SELECT nome, nota FROM estudantes WHERE nota >= 15 ORDER BY nota DESC;
SELECT * FROM estudantes LIMIT 3;`

export const SQL_EX_WHERE = `SELECT nome, cidade FROM estudantes WHERE cidade = 'Maputo' AND nota > 10;
SELECT * FROM estudantes WHERE nome LIKE 'A%';
SELECT * FROM cursos WHERE area <> 'Web' OR horas <= 16;`

export const SQL_EX_CRUD = `INSERT INTO estudantes VALUES (9, 'Sofia', 'Quelimane', 16);
UPDATE estudantes SET nota = 18 WHERE nome = 'Sofia';
SELECT nome, nota FROM estudantes WHERE id = 9;
DELETE FROM estudantes WHERE id = 9;
SELECT * FROM estudantes;`
