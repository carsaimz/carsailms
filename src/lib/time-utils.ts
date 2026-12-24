// Carsai Academy — v2.157 (CQ + CW): utilitários de tempo puros
// - readMins: tempo de leitura estimado (200 palavras/min, mínimo 1) a partir
//   de HTML rico (as etiquetas são removidas antes de contar).
// - relParts: diferença até agora em unidades «humanas» — min/hora/dia até 30;
//   acima disso o chamador mostra a data absoluta.

export type RelUnit = 'now' | 'min' | 'h' | 'd' | 'abs'

export function relParts(iso: string | number | Date): { n: number; unit: RelUnit } {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return { n: 0, unit: 'abs' }
  const min = Math.floor((Date.now() - then) / 60000)
  if (min < 1) return { n: 0, unit: 'now' }
  if (min < 60) return { n: min, unit: 'min' }
  const h = Math.floor(min / 60)
  if (h < 24) return { n: h, unit: 'h' }
  const d = Math.floor(h / 24)
  if (d <= 30) return { n: d, unit: 'd' }
  return { n: 0, unit: 'abs' }
}

export function readMins(html?: string | null): number {
  if (!html) return 0
  try {
    const text = html
      .replace(/<[^>]*>/g, ' ')
      .replace(/&[a-z#0-9]+;/gi, ' ')
      .trim()
    if (!text) return 0
    return Math.max(1, Math.ceil(text.split(/\s+/).length / 200))
  } catch { return 0 }
}
