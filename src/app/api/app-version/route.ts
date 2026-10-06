// Carsai LMS — v2.104.0: VERIFICAÇÃO DE ATUALIZAÇÕES da APP (dono: «adicione
// verificação de atualização e download direto de novas actualizações no app
// (funcionalidades possíveis apenas no APP)»).
// PT: A app (Capacitor/WebView) consulta esta rota nas Configurações → Sobre.
//     A fonte da verdade é a ÚLTIMA VERSÃO PUBLICADA NA PRÓPRIA PLATAFORMA
//     (site_settings.app_release_meta — o workflow android-build publica o APK
//     em /api/app-release-upload a cada push para main). NADA de GitHub aqui:
//     o repositório é privado e os IPs partilhados da Vercel sofrem rate-limit
//     na API do GitHub sem token. O download abre a página /download-app,
//     que monta o APK no browser a partir das partes públicas.
// EN: In-app update check — reads the latest published APK metadata from the
//     platform's own DB (no GitHub, no rate limits).
export const dynamic = 'force-dynamic'

const META_KEY = 'app_release_meta'

interface ReleaseMeta {
  version?: string
  filename?: string
  size?: number
  parts?: number
  updated_at?: string
}

export async function GET(req: Request) {
  try {
    const client = (await import('@/lib/server-db')).db()
    const { data, error } = await client
      .from('site_settings')
      .select('value')
      .eq('key', META_KEY)
      .maybeSingle()
    if (error) return Response.json({ version: null, apk: null, reason: error.message }, { status: 200 })
    const meta = (data?.value ?? null) as ReleaseMeta | null
    if (!meta?.version) return Response.json({ version: null, apk: null, reason: 'sem APK publicado' }, { status: 200 })
    const origin = new URL(req.url).origin
    return Response.json(
      {
        version: meta.version,
        apk: `${origin}/download-app`,
        apk_name: meta.filename ?? null,
        apk_size: meta.size ?? null,
        published_at: meta.updated_at ?? null,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    return Response.json({ version: null, apk: null, reason: e instanceof Error ? e.message : 'erro' }, { status: 200 })
  }
}
