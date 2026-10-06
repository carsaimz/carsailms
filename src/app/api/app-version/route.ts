// Carsai LMS — v2.104.0: VERIFICAÇÃO DE ATUALIZAÇÕES da APP (dono: «adicione
// verificação de atualização e download direto de novas actualizações no app
// (funcionalidades possíveis apenas no APP)»).
// PT: A app (Capacitor/WebView) consulta esta rota nas Configurações → Sobre.
//     A fonte da verdade é a ÚLTIMA RELEASE do GitHub (o workflow android-build
//     anexa os APK/AAB a cada release — v2.104 passou a anexar também nos
//     pushes para main). Devolvemos a versão e o URL DIRECTO do APK release
//     para a app descarregar e o utilizador instalar.
//     Repo público → a API do GitHub aceita pedidos sem token; se existir um
//     GITHUB_TOKEN no ambiente (Vercel), usamo-lo para evitar limites de rate.
// EN: In-app update check — the Android app asks this route; we proxy GitHub's
//     latest release and return the direct APK download URL.
export const dynamic = 'force-dynamic'

interface GhRelease {
  tag_name?: string
  name?: string
  published_at?: string
  html_url?: string
  assets?: { name: string; browser_download_url: string; size: number }[]
}

const REPO = 'carsaimz/carsailms'

export async function GET() {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'CarsaiLMS-App',
    }
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      return Response.json({ version: null, apk: null, reason: `github ${res.status}` }, { status: 200 })
    }
    const rel = (await res.json()) as GhRelease
    const version = (rel.tag_name || rel.name || '').replace(/^v/i, '') || null
    const assets = rel.assets || []
    // preferimos o APK release assinado; fallback: debug (sempre existe)
    const apk =
      assets.find((a) => a.name.endsWith('-release.apk'))?.browser_download_url ||
      assets.find((a) => a.name.endsWith('-debug.apk'))?.browser_download_url ||
      null
    const apkSize = assets.find((a) => a.name.endsWith('-release.apk'))?.size
      ?? assets.find((a) => a.name.endsWith('-debug.apk'))?.size
      ?? null
    return Response.json(
      {
        version,
        apk,
        apk_size: apkSize,
        published_at: rel.published_at || null,
        release_url: rel.html_url || null,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    // nunca derruba a app — devolve versão desconhecida
    return Response.json({ version: null, apk: null, reason: e instanceof Error ? e.message : 'erro' }, { status: 200 })
  }
}
