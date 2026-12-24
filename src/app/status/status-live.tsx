'use client'
// Carsai Academy — v2.142.0 (AR): ilha cliente da página /status.
// Repete a verificação de saúde (/api/health, público) a cada 60 s e actualiza
// a latência da BD e o estado sem recarregar a página. Render inicial idêntico
// ao SSR (hidratação estável); a 1.ª actualização só acontece após o load.
import { useEffect, useRef, useState } from 'react'

export function StatusLive({ initialMs, initialOk, version, labels }: {
  initialMs: number
  initialOk: boolean
  version: string
  labels: { version: string; latency: string; down: string; operational: string; auto: string }
}) {
  const [ms, setMs] = useState(initialMs)
  const [ok, setOk] = useState(initialOk)
  const [checkedAt, setCheckedAt] = useState<Date | null>(null)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    let dead = false
    const check = async () => {
      try {
        const r = await fetch('/api/health', { cache: 'no-store' })
        const j = (await r.json()) as { ok?: boolean; db?: { ms?: number } }
        if (dead || !mounted.current) return
        setOk(!!j.ok)
        setMs(Number(j.db?.ms) || 0)
        setCheckedAt(new Date())
      } catch {
        if (dead || !mounted.current) return
        setOk(false)
        setCheckedAt(new Date())
      }
    }
    const id = window.setInterval(check, 60_000)
    return () => { dead = true; window.clearInterval(id) }
  }, [])

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
      <div className="flex items-center gap-2">
        <span className="text-sm text-stone-500">{labels.version}</span>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-sm font-semibold text-stone-700">v{version}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-stone-500">{labels.latency}</span>
        <span data-testid="status-live-ms" className={`text-sm font-semibold tabular-nums ${ok ? 'text-green-700' : 'text-amber-600'}`}>
          {ok ? `${ms} ms` : labels.down}
        </span>
        <span className={`text-xs ${ok ? 'text-green-600' : 'text-amber-600'}`}>({ok ? labels.operational : labels.down})</span>
      </div>
      {checkedAt && (
        <div className="sm:ml-auto text-xs text-stone-400">
          {checkedAt.toLocaleTimeString()}
        </div>
      )}
    </div>
  )
}
