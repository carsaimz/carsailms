// Carsai Academy — v2.158 (DJ): carregadores dos dicionários por idioma.
// IMPORTANTE: só o I18nProvider (src/lib/i18n) importa este módulo — os
// boundaries da raiz (error/not-found) NÃO o importam, senão o Next
// pré-carregaria os 7 chunks de idiomas em todas as páginas.
// + text-fixes: cada chunk entra no registo JÁ com as correcções de texto
// aplicadas (mesma regra do PT eager em dicts-client e do agregador ./dicts).
import { DICTS, PT } from './dicts-client'
import { applyTextFixes } from './text-fixes'
import type { Dict } from './dicts-types'

const LOADERS: Record<string, () => Promise<Dict>> = {
  en: () => import('./dict-en').then((m) => m.EN),
  es: () => import('./dict-es').then((m) => m.ES),
  fr: () => import('./dict-fr').then((m) => m.FR),
  de: () => import('./dict-de').then((m) => m.DE),
  ar: () => import('./dict-ar').then((m) => m.AR),
  sw: () => import('./dict-sw').then((m) => m.SW),
  zh: () => import('./dict-zh').then((m) => m.ZH),
}

let pending: Record<string, Promise<Dict>> = {}
/** Garante o dicionário do idioma: devolve o Dict (resolvido) e registra-o. */
export function ensureDict(lang: string): Promise<Dict> {
  if (DICTS[lang]) return Promise.resolve(DICTS[lang])
  const loader = LOADERS[lang]
  if (!loader) return Promise.resolve(PT)
  pending[lang] ??= loader().then((d) => {
    const fixed = applyTextFixes(lang, d)
    DICTS[lang] = fixed
    delete pending[lang]
    return fixed
  })
  return pending[lang]
}

// Arranque o mais cedo possível — a localStorage já é legível (theme-init corre
// beforeInteractive); o import do idioma guardado arranca EM PARALELO com o
// render/hidratação em vez de esperar pelo primeiro effect do provider.
// v2.158 (DJ): dentro de um CALLBACK (setTimeout 0) — a chamada a import() no
// corpo do módulo fazia o Turbopack marcar os chunks dos idiomas como
// «first-load» e emitir <script> para TODOS (1,7 MB em toda a página!).
if (typeof window !== 'undefined') {
  window.setTimeout(() => {
    try {
      const urlLang = new URLSearchParams(window.location.search).get('lang') || ''
      const saved = localStorage.getItem('carsai_lang') || ''
      const want = urlLang && LOADERS[urlLang] ? urlLang : saved
      if (want && want !== 'pt' && LOADERS[want]) void ensureDict(want)
    } catch { /* ignore */ }
  }, 0)
}
