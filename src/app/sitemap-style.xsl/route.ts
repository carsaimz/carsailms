// Carsai Academy — v2.134: folha de estilo do sitemap — servida pelo route handler
// para GARANTIR o Content-Type text/xsl (a Vercel pode servir ficheiros .xsl
// de /public como octet-stream, e o navegador ignora a stylesheet se o MIME
// não estiver certo — o sitemap voltaria a parecer «texto desorganizado»).
export const dynamic = 'force-dynamic'

const XSL = `<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml" exclude-result-prefixes="image xhtml">
<xsl:output method="html" encoding="UTF-8" indent="yes"/>
<xsl:template match="/">
<html lang="pt">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Sitemap — Carsai Academy</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; margin: 0; background: #f7f6f3; color: #1c1917; }
  header { background: linear-gradient(135deg, #f97316, #e11d48); color: #fff; padding: 28px 20px; }
  header h1 { margin: 0 0 4px; font-size: 22px; }
  header p { margin: 0; opacity: .92; font-size: 13px; }
  main { max-width: 1100px; margin: 0 auto; padding: 20px; }
  .cards { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
  .card { background: #fff; border: 1px solid #e7e5e4; border-radius: 12px; padding: 10px 16px; font-size: 13px; }
  .card b { display: block; font-size: 18px; color: #ea580c; }
  table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e7e5e4; border-radius: 12px; overflow: hidden; font-size: 13px; }
  th { text-align: left; background: #1c1917; color: #fff; padding: 10px 12px; font-weight: 600; }
  td { padding: 9px 12px; border-top: 1px solid #efeeec; vertical-align: top; word-break: break-all; }
  tr:hover td { background: #fff7ed; }
  a { color: #ea580c; text-decoration: none; }
  a:hover { text-decoration: underline; }
  .muted { color: #78716c; }
  footer { max-width: 1100px; margin: 0 auto; padding: 0 20px 30px; font-size: 12px; color: #78716c; }
</style>
</head>
<body>
<header>
  <h1>Sitemap — Carsai Academy</h1>
  <p>XML válido para motores de busca — esta vista é só para leitura humana.</p>
</header>
<main>
  <div class="cards">
    <div class="card"><b><xsl:value-of select="count(s:urlset/s:url)"/></b> URLs</div>
    <div class="card"><b><xsl:value-of select="count(s:urlset/s:url/image:image)"/></b> imagens</div>
    <div class="card"><b><xsl:value-of select="count(s:urlset/s:url/xhtml:link)"/></b> alternâncias de idioma</div>
  </div>
  <table>
    <thead><tr><th>URL</th><th>Última modificação</th><th>Frequência</th><th>Prioridade</th></tr></thead>
    <tbody>
      <xsl:for-each select="s:urlset/s:url">
      <tr>
        <td><a href="{s:loc}"><xsl:value-of select="s:loc"/></a></td>
        <td class="muted"><xsl:value-of select="s:lastmod"/></td>
        <td class="muted"><xsl:value-of select="s:changefreq"/></td>
        <td class="muted"><xsl:value-of select="s:priority"/></td>
      </tr>
      </xsl:for-each>
    </tbody>
  </table>
</main>
<footer>carsailms.vercel.app — robots.txt aponta para <a href="/sitemap.xml">/sitemap.xml</a>.</footer>
</body>
</html>
</xsl:template>
</xsl:stylesheet>`

export async function GET(): Promise<Response> {
  return new Response(XSL, {
    headers: {
      'Content-Type': 'text/xsl; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  })
}
