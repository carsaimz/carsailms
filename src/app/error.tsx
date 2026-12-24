// Carsai Academy — v2.153 (BV): BARRA DE ERRO DA RAIZ — padrão oficial do App Router
// (error.tsx deve ser CLIENT e recebe error + reset; o reset tenta renderizar
// de novo o segmento em vez de recarregar a página toda). Vive FORA do
// AppRoot (sem I18nProvider), por isso lê o idioma de localStorage (carsai_lang)
// sobre DICTS. O digest é o id que a Vercel mostra nos logs — mostrá-lo ajuda
// o suporte a encontrar o erro exacto.
// v2.158 (DJ): importa do dicts-client (LEVE — só pt eager + chunks por idioma)
// e NÃO do agregador ./dicts: isso punha os 8 dicionários (~1,7 MB) no bundle
// inicial de TODAS as páginas (o error boundary entra no grafo da raiz).
'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { DICTS } from '@/lib/i18n/dicts-client'

function pick(key: string, fallback: string): string {
  try {
    const lang = localStorage.getItem('carsai_lang') || 'pt'
    const d = (DICTS as Record<string, Record<string, string>>)[lang] || (DICTS as Record<string, Record<string, string>>).pt
    return d[key] || (DICTS as Record<string, Record<string, string>>).pt[key] || fallback
  } catch { return fallback }
}

export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [txt, setTxt] = useState({ title: 'Algo correu mal', body: 'Ocorreu um erro inesperado ao abrir esta página. Tenta de novo — se continuar, volta ao início.', again: 'Tentar de novo', home: 'Voltar ao início' })
  useEffect(() => {
    console.error('Carsai Academy — erro de renderização:', error)
    setTxt({ title: pick('err.errorTitle', txt.title), body: pick('err.errorBody', txt.body), again: pick('err.tryAgain', txt.again), home: pick('err.goHome', 'Voltar ao início') })
  }, [error])

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16" data-testid="root-error">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-600 text-2xl font-bold" aria-hidden="true">!</div>
        <h1 className="mt-4 text-2xl font-bold">{txt.title}</h1>
        <p className="mt-2 text-muted-foreground leading-relaxed">{txt.body}</p>
        {error?.digest ? <p className="mt-2 text-xs text-muted-foreground font-mono">#{error.digest}</p> : null}
        {/* botões EMPILHADOS (regra permanente: botão abaixo do botão) */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button type="button" onClick={reset} className="inline-flex items-center justify-center h-11 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            {txt.again}
          </button>
          <Link href="/" className="inline-flex items-center justify-center h-11 rounded-lg border border-border font-medium hover:bg-secondary transition-colors">
            {txt.home}
          </Link>
        </div>
      </div>
    </div>
  )
}
