// Carsai Academy — v2.134: /sitemap.xml com FOLHA DE ESTILO — o XML continua
// 100 % válido para crawlers, mas no navegador aparece como tabela organizada
// (URL, última modificação, frequência, prioridade) em vez de «texto
// desorganizado». Antes a rota era a convenção sitemap.ts do Next (XML cru,
// sem stylesheet); agora é um route handler que serializa as MESMAS entradas
// (src/lib/sitemap-entries.ts) e adiciona a instrução xml-stylesheet.
import { buildSitemapEntries } from '@/lib/sitemap-entries'

export const dynamic = 'force-dynamic'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Serializa uma entrada para as linhas <url>…</url> (mesma forma que o Next emitia). */
function entryToXml(e: Awaited<ReturnType<typeof buildSitemapEntries>>[number]): string {
  const lines: string[] = ['<url>', `<loc>${esc(String(e.url))}</loc>`]
  if (e.lastModified) {
    const d = new Date(e.lastModified as unknown as string)
    if (!Number.isNaN(d.getTime())) lines.push(`<lastmod>${d.toISOString()}</lastmod>`)
  }
  if (e.changeFrequency) lines.push(`<changefreq>${String(e.changeFrequency)}</changefreq>`)
  if (e.priority != null) lines.push(`<priority>${Number(e.priority).toFixed(1)}</priority>`)
  const langs = (e.alternates as { languages?: Record<string, string> } | undefined)?.languages
  if (langs) {
    for (const [hreflang, href] of Object.entries(langs)) {
      lines.push(`<xhtml:link rel="alternate" hreflang="${esc(hreflang)}" href="${esc(String(href))}" />`)
    }
  }
  const images = (e as { images?: readonly string[] }).images
  if (images) {
    for (const img of images) lines.push(`<image:image><image:loc>${esc(String(img))}</image:loc></image:image>`)
  }
  lines.push('</url>')
  return lines.join('\n')
}

export async function GET(): Promise<Response> {
  const entries = await buildSitemapEntries().catch(() => [])
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?xml-stylesheet type="text/xsl" href="/sitemap-style.xsl"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map(entryToXml),
    '</urlset>',
  ].join('\n')
  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  })
}
