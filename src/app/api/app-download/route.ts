// Carsai LMS — v2.104.0: /api/app-download agora REDIRECIONA para a página
// /download-app — o APK vive em partes base64 (site_settings, leitura pública)
// e a página monta-o no browser do sistema (sem o limite de 4,5 MB de resposta
// das serverless da Vercel; o APK tem ~7 MB).
export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const url = new URL('/download-app', req.url)
  return Response.redirect(url.toString(), 302)
}
