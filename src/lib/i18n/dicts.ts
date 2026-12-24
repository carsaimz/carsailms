// Carsai Academy — Agregador de dicionários (SERVIDOR)
// + text-fixes: as correcções de texto do produto (números reais,
// «Certificado verificável», sem «milhares») valem também para as páginas SSR
// (/status, /t, /press, error/not-found) e para o chatbot, que leem deste
// registo — ver src/lib/i18n/text-fixes.ts.
import type { Dict } from './dicts-types'
import { PT, EN, ES } from './dicts-1'
import { FR, DE, AR } from './dicts-2'
import { SW, ZH } from './dicts-3'
import { applyTextFixes } from './text-fixes'

const RAW_DICTS: Record<string, Dict> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, ar: AR, sw: SW, zh: ZH }

export const DICTS: Record<string, Dict> = Object.fromEntries(
  Object.entries(RAW_DICTS).map(([lang, dict]) => [lang, applyTextFixes(lang, dict)]),
)
