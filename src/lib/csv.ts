// Carsai Academy — Exportação CSV (BOM UTF-8 para Excel, separador ; amigável para PT/Excel)
export function toCSV(rows: Record<string, unknown>[], cols: { key: string; label: string }[]): string {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const head = cols.map((c) => esc(c.label)).join(';')
  const body = rows.map((r) => cols.map((c) => esc(r[c.key])).join(';')).join('\n')
  return `\uFEFF${head}\n${body}`
}

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
