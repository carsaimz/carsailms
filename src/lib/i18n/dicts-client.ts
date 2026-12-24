// Carsai Academy — v2.158 (DJ): registo de dicionários do CLIENTE — módulo LEVE
// e SEM import() dinâmico (de propósito!). O error.tsx e o not-found.tsx
// (boundaries da raiz, montados em TODAS as páginas) importam daqui: se
// referenciassem os chunks dos idiomas, o Next passaria a pré-carregar os
// ~1,7 MB de dicionários em TODA a página. Os LOADERS vivem em dicts-loaders.
// Num pedido normal, o provider já registou o idioma do utilizador neste
// record — os boundaries leem DICTS[lang] e, se o chunk ainda não chegou,
// mostram o fallback pt.
// + text-fixes: correcções de texto do produto (números reais,
// «Certificado verificável», sem «milhares») aplicadas ao PT eager e ao
// fallback exportado — ver src/lib/i18n/text-fixes.ts.
import { PT } from './dict-pt'
import { applyTextFixes } from './text-fixes'
import type { Dict } from './dicts-types'

/** Idiomas com dicionário (pt eager + 7 chunks lazy). */
export const DICT_LANGS = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh'] as const

/** DICTS vivo: pt sempre presente; os restantes entram quando o chunk chega
 *  (ver dicts-loaders.ts). As páginas do SERVIDOR usam o agregador ./dicts. */
const PT_FIXED = applyTextFixes('pt', PT)
export const DICTS: Record<string, Dict> = { pt: PT_FIXED }

export { PT_FIXED as PT }

/** O idioma é suportado? (eager, lazy ou já registrado) */
export function hasDict(lang: string): boolean {
  return (DICT_LANGS as readonly string[]).includes(lang)
}
