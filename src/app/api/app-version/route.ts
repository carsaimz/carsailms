// Carsai LMS — v2.104.0: VERIFICAÇÃO DE ATUALIZAÇÕES da APP (dono: «adicione
// verificação de atualização e download direto de novas actualizações no app
// (funcionalidades possíveis apenas no APP)»).
// PT: A app (Capacitor/WebView) consulta esta rota nas Configurações → Sobre.
//     A fonte da verdade é a ÚLTIMA RELEASE do GitHub (o workflow android-build
//     anexa os APK/AAB a cada release — v2.104 passou a anexar também nos
//     pushes para main). O REPOSITÓRIO É PRIVADO: a leitura da API e o
//     DOWNLOAD do APK precisam de token — por isso o download vai pela rota
//     proxy /api/app-download (token do LADO DO SERVIDOR, via GITHUB_TOKEN na
//     Vercel; sincronizada pelo workflow vercel-env-sync a partir do segredo
//     GitHub APP_GITHUB_TOKEN). Sem token no ambiente, devolve version:null —
//     a app mostra «não foi possível verificar» e nada parte.
// EN: In-app update check — proxies GitHub's latest release; the APK itself is
//     streamed by /api/app-download (server-side token, private repo).
export const dynamic = 'force-dynamic'

interface GhRelease {
  tag_name?: string
  name?: string
  published_at?: string
  html_url?: string
  assets?: { name: string; browser_download_url: string; size: number }[]
}

const REPO = 'carsaimz/carsailms'

function ghHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'CarsaiLMS-App',
  }
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return h
}

export async function GET(req: Request) {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: ghHeaders(),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      // 404 sem token (repo privado) ou rate limit — a app trata como «sem versão»
      return Response.json({ version: null, apk: null, reason: `github ${res.status}` }, { status: 200 })
    }
    const rel = (await res.json()) as GhRelease
    const version = (rel.tag_name || rel.name || '').replace(/^v/i, '') || null
    const assets = rel.assets || []
    // preferimos o APK release assinado; fallback: debug (sempre existe)
    const apkName =
      assets.find((a) => a.name.endsWith('-release.apk'))?.name ||
      assets.find((a) => a.name.endsWith('-debug.apk'))?.name ||
      null
    const apkSize = assets.find((a) => a.name === apkName)?.size ?? null
    // o APK é servido PELA NOSSA proxy (repo privado exige token server-side)
    const origin = new URL(req.url).origin
    const apk = apkName ? `${origin}/api/app-download` : null
    return Response.json(
      {
        version,
        apk,
        apk_name: apkName,
        apk_size: apkSize,
        published_at: rel.published_at || null,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    // nunca derruba a app — devolve versão desconhecida
    return Response.json({ version: null, apk: null, reason: e instanceof Error ? e.message : 'erro' }, { status: 200 })
  }
}
