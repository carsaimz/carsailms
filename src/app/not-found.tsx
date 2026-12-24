// Carsai Academy — v2.153 (BV): 404 GLOBAL — página «não encontrado» ao nível da raiz
// (padrão oficial do App Router de Next.js: not-found.tsx apanha rotas sem
// correspondência e notFound()). Vive FORA do AppRoot (sem I18nProvider), por
// isso lê o idioma directamente de localStorage (carsai_lang) sobre DICTS —
// as mesmas 8 línguas da plataforma, sem provider.
'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
// v2.158 (DJ): dicts-client (LEVE) em vez do agregador ./dicts — o agregador
// punha os 8 dicionários (~1,7 MB) no bundle inicial do catch-all.
import { DICTS } from '@/lib/i18n/dicts-client'

function pick(key: string, fallback: string): string {
  try {
    const lang = localStorage.getItem('carsai_lang') || 'pt'
    const d = (DICTS as Record<string, Record<string, string>>)[lang] || (DICTS as Record<string, Record<string, string>>).pt
    return d[key] || (DICTS as Record<string, Record<string, string>>).pt[key] || fallback
  } catch { return fallback }
}

/** Tradução pós-montagem (localStorage só existe no cliente). */
function useErrText(key: string, fallback: string): string {
  const [txt, setTxt] = useState(fallback)
  useEffect(() => {
    setTxt(pick(key, fallback))
  }, [key, fallback])
  return txt
}

export default function NotFound() {
  const title = useErrText('err.404Title', 'Página não encontrada')
  const body = useErrText('err.404Body', 'O endereço que abriste não existe ou mudou de sítio. Verifica o link ou volta ao início para continuares a aprender.')
  const home = useErrText('err.goHome', 'Voltar ao início')
  const courses = useErrText('err.browseCourses', 'Ver cursos')

  // v2.161 (DV): RESGATE de links antigos — entre a v2.157 e a v2.160 a partilha
  // de posts construía «/n<slug>» (prefixo de rota morto). Esses links aterravam
  // aqui no 404; agora redireccionam UMA vez para o post certo (/post/<slug>).
  // Seguro: nenhuma rota real da plataforma começa por /n (cursos, blog, posts,
  // verify, u/, fórum… — nenhuma), e a regra só apanha UM segmento sem barra.
  useEffect(() => {
    try {
      const m = /^\/n([^/?#]+)$/.exec(window.location.pathname)
      if (m) window.location.replace(`/post/${m[1]}`)
    } catch { /* ignore — 404 normal */ }
  }, [])

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16" data-testid="not-found">
      <div className="max-w-md w-full text-center">
        <p className="text-7xl font-extrabold tracking-tight text-primary" aria-hidden="true">404</p>
        <h1 className="mt-4 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground leading-relaxed">{body}</p>
        {/* botões EMPILHADOS (regra permanente: botão abaixo do botão) */}
        <div className="mt-6 flex flex-col gap-2.5">
          <Link href="/" className="inline-flex items-center justify-center h-11 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
            {home}
          </Link>
          <Link href="/courses" className="inline-flex items-center justify-center h-11 rounded-lg border border-border font-medium hover:bg-secondary transition-colors">
            {courses}
          </Link>
        </div>
      </div>
    </div>
  )
}
