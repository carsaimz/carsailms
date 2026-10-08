// Carsai LMS — v2.104.0: página pública de DOWNLOAD da app (dono: «download
// direto de novas actualizações no app»).
// PT: O APK publicado pelo workflow android-build vive em PARTES base64 na
//     tabela site_settings (leitura PÚBLICA por policy). Esta página busca as
//     partes por PostgREST (chave anónima — é pública por desenho), monta o
//     binário no browser e desencadeia a descarga. Feita para abrir no BROWSER
//     DO SISTEMA (fora da WebView): o ficheiro vai para as Descargas e o
//     utilizador instala com um toque.
// EN: Public page that assembles the APK from public base64 parts and triggers
//     the download in the system browser.
'use client'

import React, { useCallback, useEffect, useState } from 'react'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

interface ReleaseMeta { version?: string; filename?: string; size?: number; parts?: number; updated_at?: string }

function restHeaders(): HeadersInit {
  return { apikey: ANON, Authorization: `Bearer ${ANON}`, Accept: 'application/json' }
}

async function fetchMeta(): Promise<ReleaseMeta | null> {
  const url = `${SUPABASE_URL}/rest/v1/site_settings?select=value&key=eq.app_release_meta`
  const res = await fetch(url, { headers: restHeaders() })
  if (!res.ok) throw new Error(`meta ${res.status}`)
  const rows = (await res.json()) as { value?: ReleaseMeta }[]
  return rows?.[0]?.value ?? null
}

async function fetchPart(n: number): Promise<string> {
  const url = `${SUPABASE_URL}/rest/v1/site_settings?select=value&key=eq.app_release_part_${n}`
  const res = await fetch(url, { headers: restHeaders() })
  if (!res.ok) throw new Error(`parte ${n}: ${res.status}`)
  const rows = (await res.json()) as { value?: { data?: string } }[]
  const data = rows?.[0]?.value?.data
  if (!data) throw new Error(`parte ${n} vazia`)
  return data
}

function b64ToBytes(b64Raw: string): Uint8Array {
  // v2.109: o workflow dividia a string base64 em partes de comprimento
  // arbitrário — a ÚLTIMA parte chegava SEM padding («…AAA» em vez de «…AAA=»)
  // e o atob falhava («The string to be decoded is not correctly encoded»)
  // logo após «parte N/N». Normaliza: espaços fora, variante URL-safe e
  // padding reposto — decodifica também as partes já publicadas (sem
  // precisar de nova publicação do APK).
  let b64 = b64Raw.replace(/[\s\r\n]/g, '').replace(/-/g, '+').replace(/_/g, '/')
  const rem = b64.length % 4
  if (rem === 2) b64 += '=='
  else if (rem === 3) b64 += '='
  else if (rem === 1) throw new Error('parte corrompida (base64 inválido)')
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export default function DownloadAppPage() {
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'error'>('idle')
  const [progress, setProgress] = useState('')
  const [meta, setMeta] = useState<ReleaseMeta | null>(null)
  const [error, setError] = useState('')

  const download = useCallback(async () => {
    if (state === 'working') return
    setState('working')
    setError('')
    try {
      if (!SUPABASE_URL || !ANON) throw new Error('plataforma não configurada')
      setProgress('A localizar a versão mais recente…')
      const m = await fetchMeta()
      setMeta(m)
      if (!m?.version || !m.parts) throw new Error('nenhuma versão publicada ainda')
      const chunks: Uint8Array[] = []
      for (let i = 1; i <= m.parts; i++) {
        setProgress(`A descarregar… parte ${i}/${m.parts}`)
        chunks.push(b64ToBytes(await fetchPart(i)))
      }
      setProgress('A montar o ficheiro…')
      const total = chunks.reduce((s, c) => s + c.length, 0)
      const bytes = new Uint8Array(total)
      let off = 0
      for (const c of chunks) { bytes.set(c, off); off += c.length }
      const blob = new Blob([bytes], { type: 'application/vnd.android.package-archive' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = m.filename || `CarsaiLMS-v${m.version}.apk`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setProgress('')
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'erro inesperado')
      setState('error')
    }
  }, [state])

  // descarga automática ao abrir (o dono toca em «Baixar atualização» na app)
  useEffect(() => { download().catch(() => { /* estado de erro já tratado */ }) }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white dark:from-[#1c0f08] dark:to-[#0d0603] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-4">
        <img src="/brand/logo-print.jpg" alt="Carsai LMS" className="h-16 w-auto mx-auto" />
        <h1 className="text-2xl font-black text-[#431407] dark:text-orange-100">Atualização da app Carsai LMS</h1>
        {meta?.version && (
          <p className="text-sm text-[#78350f]/80 dark:text-orange-200/70">
            Versão mais recente: <strong>v{meta.version}</strong>
            {meta.size ? ` · ${(meta.size / 1048576).toFixed(1)} MB` : ''}
          </p>
        )}
        <button
          onClick={download}
          disabled={state === 'working'}
          className="w-full rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white font-bold px-6 py-3.5 text-base transition-colors"
          data-testid="download-app-btn"
        >
          {state === 'working' ? 'A preparar…' : state === 'done' ? 'Descarregar de novo' : 'Descarregar a aplicação (APK)'}
        </button>
        {progress && <p className="text-sm text-muted-foreground" data-testid="download-app-progress">{progress}</p>}
        {state === 'done' && (
          <p className="text-sm text-emerald-700 dark:text-emerald-400">
            ✅ Descarregado. Abra a notificação (ou a pasta <em>Descargas</em>) e toque em instalar.
            <br />
            <span className="text-xs opacity-70">Se o Android avisar, autorize «Instalar apps desconhecidas» para o seu navegador.</span>
          </p>
        )}
        {state === 'error' && (
          <p className="text-sm text-rose-600 dark:text-rose-400" data-testid="download-app-error">
            Não foi possível descarregar: {error}
          </p>
        )}
        <p className="text-xs text-muted-foreground pt-2">
          Carsai Mozambique · Carsai LMS — descarregamento seguro através da plataforma oficial
        </p>
      </div>
    </div>
  )
}
