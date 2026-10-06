// Carsai LMS — v2.104.0: PROXY de DOWNLOAD do APK (download direto na app —
// dono: «download direto de novas actualizações no app»).
// PT: O REPOSITÓRIO É PRIVADO — o URL do asset da release não abre num browser
//     sem token. Esta rota transmite o APK da última release (GitHub → Vercel →
//     dispositivo) com o token do LADO DO SERVIDOR (GITHUB_TOKEN, sincronizado
//     pelo vercel-env-sync a partir do segredo APP_GITHUB_TOKEN). O browser do
//     sistema descarrega com um toque e o utilizador instala.
//     ?v=x.y.z opcional — baixa uma versão específica (default: latest).
// EN: Private repo — the release asset URL needs auth. This route streams the
//     latest APK through the server with a server-side token.
export const dynamic = 'force-dynamic'

interface GhRelease {
  tag_name?: string
  assets?: { id: number; name: string; size: number; content_type: string }[]
}

const REPO = 'carsaimz/carsailms'

function ghHeaders(accept: string): Record<string, string> {
  const h: Record<string, string> = {
    Accept: accept,
    'User-Agent': 'CarsaiLMS-App',
  }
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return h
}

export async function GET(req: Request) {
  const token = process.env.GITHUB_TOKEN
  if (!token) {
    return Response.json(
      { error: 'GITHUB_TOKEN ausente na Vercel — corre o workflow vercel-env-sync' },
      { status: 503 },
    )
  }
  try {
    const want = new URL(req.url).searchParams.get('v')
    const relUrl = want
      ? `https://api.github.com/repos/${REPO}/releases/tags/v${encodeURIComponent(want)}`
      : `https://api.github.com/repos/${REPO}/releases/latest`
    const res = await fetch(relUrl, { headers: ghHeaders('application/vnd.github+json'), cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (!res.ok) return Response.json({ error: `github ${res.status}` }, { status: 502 })
    const rel = (await res.json()) as GhRelease
    const assets = rel.assets || []
    // preferimos o APK release assinado; fallback: debug (sempre existe)
    const apk =
      assets.find((a) => a.name.endsWith('-release.apk')) ||
      assets.find((a) => a.name.endsWith('-debug.apk'))
    if (!apk) return Response.json({ error: 'sem APK na release' }, { status: 404 })
    // Accept: application/octet-stream → GitHub devolve o BINÁRIO do asset
    const bin = await fetch(`https://api.github.com/repos/${REPO}/releases/assets/${apk.id}`, {
      headers: ghHeaders('application/octet-stream'),
      cache: 'no-store',
      signal: AbortSignal.timeout(120_000),
    })
    if (!bin.ok || !bin.body) return Response.json({ error: `asset github ${bin.status}` }, { status: 502 })
    return new Response(bin.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.android.package-archive',
        'Content-Length': String(apk.size),
        'Content-Disposition': `attachment; filename="${apk.name}"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'erro' }, { status: 500 })
  }
}
