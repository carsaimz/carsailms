// Carsai LMS — Agregador de dicionários
import type { Dict } from './dicts-types'
import { PT, EN, ES } from './dicts-1'
import { FR, DE, AR } from './dicts-2'
import { SW, ZH } from './dicts-3'

export const DICTS: Record<string, Dict> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, ar: AR, sw: SW, zh: ZH }
