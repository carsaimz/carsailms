// Carsai LMS — v2.27: CORS para a app nativa (Cordova/Electron)
// A app embute a UI completa e chama a API de produção em HTTPS. As rotas
// /api/* recebem headers CORS quando o pedido vem das origens da app; a
// autenticação continua protegida pela sessão assinada (cookie httpOnly no
// site, header Authorization Bearer na app) e pelos limites de pedidos.
import { NextResponse, type NextRequest } from 'next/server'

/** Origens aceites da app nativa (WebView/Electron). Origin null é rejeitado:
 * não é uma origem da app actual e permitir wildcard exporia respostas a
 * documentos file:// ou iframes sandboxed. */
const APP_ORIGINS = new Set([
  'https://localhost',   // cordova-android ≥10 (WebViewAssetLoader)
  'http://localhost',
  'capacitor://localhost',
  'ionic://localhost',
])

function corsHeaders(origin: string): Record<string, string> {
  if (!APP_ORIGINS.has(origin)) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Carsai-App',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

export function proxy(req: NextRequest) {
  const origin = req.headers.get('origin') || ''
  const headers = corsHeaders(origin)

  // preflight → resposta directa (sem chegar às rotas)
  if (req.method === 'OPTIONS') {
    return new NextResponse(null, { status: headers['Access-Control-Allow-Origin'] ? 204 : 200, headers })
  }

  if (!Object.keys(headers).length) return NextResponse.next()
  const res = NextResponse.next()
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v)
  return res
}

export default proxy

export const config = {
  matcher: ['/api/:path*'],
}
