// Carsai Academy — camada de dados: hooks de leitura/escrita sobre o cliente API
// existente (mesma base de backend; interface nova por cima).
'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, fmtDate, fmtDateTime, fmtMoney, fmtNum, type Filter } from '@/lib/client'

export { fmtDate, fmtDateTime, fmtMoney, fmtNum }

/** Leitura de view (GET /api/views) com estado — a base de quase todos os ecrãs. */
export function useView<T = unknown>(view: string | null, params: Record<string, unknown> = {}, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(!!view)
  const [error, setError] = useState('')
  const [ver, setVer] = useState(0)
  const key = JSON.stringify([view, params])
  const keyRef = useRef(key)
  keyRef.current = key
  useEffect(() => {
    if (!view) { setData(null); setLoading(false); setError(''); return }
    let alive = true
    setLoading(true)
    setError('')
    const [v, p] = JSON.parse(keyRef.current) as [string, Record<string, unknown>]
    api.view<T>(v, p)
      .then((r) => { if (alive) { setData(r.data as T); setLoading(false) } })
      .catch((e: Error) => { if (alive) { setError(e.message || 'erro'); setLoading(false) } })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, key, ver, ...deps])
  const reload = useCallback(() => setVer((v) => v + 1), [])
  return { data, loading, error, reload, setData }
}

/** Leitura de tabela via /api/data select (filtros, ordem, paginação). */
export function useTable<T = Record<string, unknown>>(
  table: string | null,
  opts: { filters?: Filter[]; order?: { col: string; ascending?: boolean }; limit?: number; range?: [number, number]; count?: boolean } = {},
  deps: unknown[] = [],
) {
  const [rows, setRows] = useState<T[]>([])
  const [count, setCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(!!table)
  const [error, setError] = useState('')
  const [ver, setVer] = useState(0)
  const key = JSON.stringify([table, opts])
  const keyRef = useRef(key)
  keyRef.current = key
  useEffect(() => {
    if (!table) { setRows([]); setLoading(false); return }
    let alive = true
    setLoading(true)
    setError('')
    const [t, o] = JSON.parse(keyRef.current) as [string, typeof opts]
    api.data<T>({ op: 'select', table: t, ...o })
      .then((r) => { if (alive) { setRows((r.data as T[]) || []); setCount(r.count ?? null); setLoading(false) } })
      .catch((e: Error) => { if (alive) { setError(e.message || 'erro'); setLoading(false) } })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, key, ver, ...deps])
  const reload = useCallback(() => setVer((v) => v + 1), [])
  return { rows, count, loading, error, reload, setRows }
}

/** Acção assíncrona com estado de ocupação — para botões e mutações. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true)
    try { return await fn() } finally { setBusy(false) }
  }, [])
  return { busy, run }
}

/** chamada select pontual (fora de hooks) */
export async function selectRows<T = Record<string, unknown>>(
  table: string,
  opts: { filters?: Filter[]; order?: { col: string; ascending?: boolean }; limit?: number; range?: [number, number]; count?: boolean } = {},
): Promise<{ rows: T[]; count: number | null }> {
  const r = await api.data<T>({ op: 'select', table, ...opts })
  return { rows: (r.data as T[]) || [], count: r.count ?? null }
}

export async function insertRow(table: string, payload: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const r = await api.data({ op: 'insert', table, payload })
  return (r.data as Record<string, unknown>[] | null)?.[0] ?? null
}

export async function updateRows(table: string, filters: Filter[], payload: Record<string, unknown>): Promise<void> {
  await api.data({ op: 'update', table, filters, payload })
}

export async function deleteRows(table: string, filters: Filter[]): Promise<void> {
  await api.data({ op: 'delete', table, filters })
}

/** query string do router (route.params) — atalho legível */
export function qget(params: Record<string, string>, key: string): string {
  return params?.[key] || ''
}
