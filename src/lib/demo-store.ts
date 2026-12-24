// Carsai Academy — Armazenamento demo com API compatível com supabase-js (server-side)
// Usado automaticamente quando NEXT_PUBLIC_SUPABASE_URL não está configurado.
import fs from 'fs'
import path from 'path'
import { DEFAULT_SETTINGS, DEMO_USERS, DEMO_CATEGORIES, DEMO_COURSES, DEMO_LESSONS, DEMO_QUIZZES, DEMO_QUIZ_QUESTIONS, DEMO_ENROLLMENTS, DEMO_LESSON_PROGRESS, DEMO_PAYMENTS, DEMO_COUPONS, DEMO_CERTIFICATES, DEMO_REVIEWS, DEMO_POSTS, DEMO_COMMENTS, DEMO_NOTIFICATIONS, DEMO_CONVERSATIONS, DEMO_MESSAGES, DEMO_TICKETS, DEMO_TICKET_REPLIES, DEMO_LOGS, DEMO_ASSIGNMENTS, DEMO_ATTEMPTS } from './demo-data'

const DB_DIR = path.join(process.cwd(), 'db')
const DB_FILE = path.join(DB_DIR, 'demo.json')

type Row = Record<string, unknown>

interface DemoDB {
  profiles: Row[]; categories: Row[]; courses: Row[]; lessons: Row[]; quizzes: Row[]
  quiz_questions: Row[]; quiz_attempts: Row[]; enrollments: Row[]; lesson_progress: Row[]
  payments: Row[]; coupons: Row[]; certificates: Row[]; reviews: Row[]; posts: Row[]
  comments: Row[]; notifications: Row[]; conversations: Row[]; messages: Row[]
  tickets: Row[]; ticket_replies: Row[]; activity_logs: Row[]; assignments: Row[]
  assignment_submissions: Row[]; invoices: Row[]; api_tokens: Row[]; site_settings: Row[]
  testimonials: Row[]; partners: Row[]; donations: Row[]; partner_applications: Row[]
}

function seed(): DemoDB {
  return {
    profiles: DEMO_USERS as unknown as Row[],
    categories: DEMO_CATEGORIES as unknown as Row[],
    courses: DEMO_COURSES as unknown as Row[],
    lessons: DEMO_LESSONS as unknown as Row[],
    quizzes: DEMO_QUIZZES as unknown as Row[],
    quiz_questions: DEMO_QUIZ_QUESTIONS as unknown as Row[],
    quiz_attempts: DEMO_ATTEMPTS as unknown as Row[],
    enrollments: DEMO_ENROLLMENTS as unknown as Row[],
    lesson_progress: DEMO_LESSON_PROGRESS as unknown as Row[],
    payments: DEMO_PAYMENTS as unknown as Row[],
    coupons: DEMO_COUPONS as unknown as Row[],
    certificates: DEMO_CERTIFICATES as unknown as Row[],
    reviews: DEMO_REVIEWS as unknown as Row[],
    posts: DEMO_POSTS as unknown as Row[],
    comments: DEMO_COMMENTS as unknown as Row[],
    notifications: DEMO_NOTIFICATIONS as unknown as Row[],
    conversations: DEMO_CONVERSATIONS as unknown as Row[],
    messages: DEMO_MESSAGES as unknown as Row[],
    tickets: DEMO_TICKETS as unknown as Row[],
    ticket_replies: DEMO_TICKET_REPLIES as unknown as Row[],
    activity_logs: DEMO_LOGS as unknown as Row[],
    assignments: DEMO_ASSIGNMENTS as unknown as Row[],
    assignment_submissions: [],
    invoices: [],
    api_tokens: [],
    site_settings: Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value })),
    // sem conteúdo simulado — começa vazio como o banco real
    testimonials: [],
    partners: [],
    donations: [],
    partner_applications: [],
  }
}

let cache: DemoDB | null = null

export function loadDemo(): DemoDB {
  if (cache) return cache
  try {
    if (fs.existsSync(DB_FILE)) {
      cache = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
      return cache!
    }
  } catch { /* re-seed */ }
  cache = seed()
  persist()
  return cache
}

function persist() {
  if (!cache) return
  try {
    fs.mkdirSync(DB_DIR, { recursive: true })
    fs.writeFileSync(DB_FILE, JSON.stringify(cache))
  } catch { /* ignore */ }
}

export function demoPasswordLogin(email: string) {
  const pw: Record<string, string> = {
    'admin@carsai.co.mz': 'admin123',
    'amina@carsai.co.mz': 'formador123',
    'joao@carsai.co.mz': 'formador123',
    'estudante@carsai.co.mz': 'estudante123',
    'fatima@exemplo.co.mz': 'estudante123',
    'paulo@exemplo.co.mz': 'estudante123',
  }
  return pw[email.toLowerCase()] || null
}

export function demoSignup(name: string, email: string): Profile {
  const db = loadDemo()
  const user: Profile = {
    id: 'u-' + Math.random().toString(36).slice(2, 10),
    full_name: name, email, role: 'student', status: 'active', created_at: new Date().toISOString(),
  }
  db.profiles.push(user as unknown as Row)
  persist()
  return user
}

export function persistDemo() {
  persist()
}

/** Repõe os dados demo originais (apaga o ficheiro persistido; o próximo load re-semeia) */
/** Restores the original demo data (deletes the persisted file; next load re-seeds) */
export function resetDemo() {
  try { fs.rmSync(DB_FILE, { force: true }) } catch { /* ignore */ }
}

import type { Profile } from './types'

// ─── Query builder compatível com supabase ───────────────────────
type Filter = { op: 'eq' | 'neq' | 'in' | 'gte' | 'lte' | 'like' | 'ilike' | 'is'; col: string; val: unknown } | { op: 'or'; val: string }

class DemoQuery {
  private filters: Filter[] = []
  private orderCol: string | null = null
  private orderAsc = true
  private limitN: number | null = null
  private rangeFrom: number | null = null
  private rangeTo: number | null = null
  private countMode = false
  private markSingle = false
  constructor(private table: string) {}

  select(_cols?: string, opts?: { count?: string }) { this.countMode = opts?.count === 'exact'; return this }
  eq(col: string, val: unknown) { this.filters.push({ op: 'eq', col, val }); return this }
  is(col: string, val: unknown) { this.filters.push({ op: 'is', col, val }); return this }
  neq(col: string, val: unknown) { this.filters.push({ op: 'neq', col, val }); return this }
  in(col: string, vals: unknown[]) { this.filters.push({ op: 'in', col, val: vals }); return this }
  gte(col: string, val: unknown) { this.filters.push({ op: 'gte', col, val }); return this }
  lte(col: string, val: unknown) { this.filters.push({ op: 'lte', col, val }); return this }
  like(col: string, val: string) { this.filters.push({ op: 'like', col, val }); return this }
  ilike(col: string, val: string) { this.filters.push({ op: 'ilike', col, val }); return this }
  or(expr: string) { this.filters.push({ op: 'or', val: expr }); return this }
  order(col: string, opts?: { ascending?: boolean }) { this.orderCol = col; this.orderAsc = opts?.ascending !== false; return this }
  limit(n: number) { this.limitN = n; return this }
  range(a: number, b: number) { this.rangeFrom = a; this.rangeTo = b; return this }
  single() { this.markSingle = true; return this }
  maybeSingle() { this.markSingle = true; return this }

  private applyFilters(rows: Row[]): Row[] {
    let out = [...rows]
    for (const f of this.filters) {
      if (f.op === 'or') {
        const parts = f.val.split(',').map((p) => p.trim())
        out = out.filter((r) => parts.some((p) => {
          const m = p.match(/^(\w+)\.(eq|ilike|is)\.(.*)$/)
          if (!m) return false
          const [, col, op, raw] = m
          const v = r[col]
          const rv = raw.replace(/^"|"$/g, '')
          if (op === 'eq') return v === rv
          if (op === 'is') return rv === 'null' ? (v === null || v === undefined) : v === rv
          return String(v ?? '').toLowerCase().includes(rv.toLowerCase())
        }))
      } else if (f.op === 'eq') out = out.filter((r) => (f.val === null || f.val === undefined) ? (r[f.col] === null || r[f.col] === undefined) : r[f.col] === f.val)
      else if (f.op === 'is') out = out.filter((r) => f.val === null ? (r[f.col] === null || r[f.col] === undefined) : r[f.col] === f.val)
      else if (f.op === 'neq') out = out.filter((r) => r[f.col] !== f.val)
      else if (f.op === 'in') out = out.filter((r) => (f.val as unknown[]).includes(r[f.col]))
      else if (f.op === 'gte') out = out.filter((r) => String(r[f.col]) >= String(f.val))
      else if (f.op === 'lte') out = out.filter((r) => String(r[f.col]) <= String(f.val))
      else if (f.op === 'like') out = out.filter((r) => String(r[f.col] ?? '').includes(String(f.val).replace(/%/g, '')))
      else if (f.op === 'ilike') out = out.filter((r) => String(r[f.col] ?? '').toLowerCase().includes(String(f.val).replace(/%/g, '').toLowerCase()))
    }
    if (this.orderCol) {
      out.sort((a, b) => {
        const av = a[this.orderCol!] as never, bv = b[this.orderCol!] as never
        if (av === bv) return 0
        const cmp = (av ?? '') > (bv ?? '') ? 1 : -1
        return this.orderAsc ? cmp : -cmp
      })
    }
    if (this.rangeFrom !== null) out = out.slice(this.rangeFrom, (this.rangeTo ?? out.length - 1) + 1)
    if (this.limitN !== null) out = out.slice(0, this.limitN)
    return out
  }

  private exec() {
    const db = loadDemo()
    const rows = (db as unknown as Record<string, Row[]>)[this.table] || []
    const filtered = this.applyFilters(rows)
    return { data: filtered, count: this.countMode ? filtered.length : null, error: null as null }
  }

  then<T = unknown>(onFulfilled?: (value: unknown) => T) {
    const res = this.exec()
    let data: unknown = res.data
    if (this.markSingle) data = (res.data as Row[])[0] ?? null
    return Promise.resolve(onFulfilled ? onFulfilled({ data, error: null, count: res.count }) : { data, error: null, count: res.count })
  }
}

class DemoMutation {
  private singleRow = false
  private affected: Row[] = []
  constructor(private table: string, private payload: Row | Row[], private mode: 'insert' | 'update' | 'upsert' | 'delete', private filters: Filter[] = []) {}
  select() { return this }
  single() { this.singleRow = true; return this }
  eq(col: string, val: unknown) { this.filters.push({ op: 'eq', col, val }); return this }
  in(col: string, vals: unknown[]) { this.filters.push({ op: 'in', col, val: vals }); return this }

  private exec() {
    const db = loadDemo()
    const rows = (db as unknown as Record<string, Row[]>)[this.table]
    if (!rows) return { data: null, error: { message: 'Tabela não encontrada: ' + this.table } }
    const arr = Array.isArray(this.payload) ? this.payload : [this.payload]
    this.affected = []
    if (this.mode === 'insert' || this.mode === 'upsert') {
      for (const item of arr) {
        if (this.mode === 'upsert' && item.id) {
          const idx = rows.findIndex((r) => r.id === item.id)
          if (idx >= 0) { rows[idx] = { ...rows[idx], ...item }; this.affected.push(rows[idx]); continue }
        }
        const row: Row = { created_at: new Date().toISOString(), ...item }
        if (!row.id) row.id = 'x-' + Math.random().toString(36).slice(2, 12)
        rows.push(row)
        this.affected.push(row)
      }
    } else if (this.mode === 'update') {
      if (!this.filters.length) return { data: null, error: { message: 'Update sem filtros é proibido' } }
      for (const r of rows) {
        const match = this.filters.every((f) => f.op !== 'eq' || r[f.col] === f.val)
        if (match) { Object.assign(r, this.payload); this.affected.push(r) }
      }
    } else if (this.mode === 'delete') {
      if (!this.filters.length) return { data: null, error: { message: 'Delete sem filtros é proibido' } }
      for (const f of this.filters) {
        if (f.op === 'eq') {
          const idx = rows.findIndex((r) => r[f.col] === f.val)
          if (idx >= 0) { this.affected.push(rows[idx]); rows.splice(idx, 1) }
        }
      }
    }
    persist()
    const data = this.singleRow ? (this.affected[0] ?? null) : (this.affected.length ? this.affected : null)
    return { data, error: null }
  }

  then<T = unknown>(onFulfilled?: (value: unknown) => T) {
    return Promise.resolve(onFulfilled ? onFulfilled(this.exec()) : this.exec())
  }
}

export const demoClient = {
  from(table: string) {
    // devolve um builder com métodos de leitura E escrita (compatível com supabase-js)
    const q = new DemoQuery(table)
    const withMutations = q as unknown as DemoQuery & {
      insert: (p: Row | Row[]) => DemoMutation
      upsert: (p: Row | Row[]) => DemoMutation
      update: (p: Row | Row[]) => DemoMutation
      delete: () => DemoMutation
    }
    withMutations.insert = (p: Row | Row[]) => new DemoMutation(table, p, 'insert')
    withMutations.upsert = (p: Row | Row[]) => new DemoMutation(table, p, 'upsert')
    withMutations.update = (p: Row | Row[]) => new DemoMutation(table, p, 'update')
    withMutations.delete = () => new DemoMutation(table, {}, 'delete')
    return withMutations
  },
  __demo: true,
}
