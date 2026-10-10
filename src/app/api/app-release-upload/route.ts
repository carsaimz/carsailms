// Carsai LMS — v2.113.0: TODOS OS TIPOS de instalador na plataforma (dono:
// «para arquivos de download (app), deve ter todos tipos — Android .apk release
// e beta (debug passa a beta), Linux .deb e AppImage, Windows .exe portátil e
// instalável»). Cada tipo tem o seu par meta/partes em site_settings:
//   android       → app_release_meta        (APK release assinado — usado pelo
//                                    verificador de actualização da app)
//   android_beta  → app_beta_meta           (APK beta = ex-debug, para testes)
//   windows       → app_desktop_win_meta    (Setup.exe instalável)
//   win_portable  → app_win_portable_meta   (Portable.exe sem instalação)
//   linux         → app_desktop_lin_meta    (AppImage)
//   lin_deb       → app_lin_deb_meta        (.deb Debian/Ubuntu)
// Os nomes antigos (android/windows/linux) mantêm-se para compatibilidade com
// os workflows já publicados.
export const dynamic = 'force-dynamic'

const REPO = 'carsaimz/carsailms'
const MAX_B64 = 4_000_000 // caracteres base64 por parte (~3 MB binário)

interface UploadBody {
  version?: string
  filename?: string
  size?: number
  part?: number
  parts?: number
  data?: string
}

async function tokenHasRepoAccess(token: string): Promise<boolean> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'User-Agent': 'CarsaiLMS-Upload' },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function POST(req: Request) {
  const auth = req.headers.get('authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '').trim()
  if (!token) return Response.json({ error: 'token ausente' }, { status: 401 })
  const ok = await tokenHasRepoAccess(token)
  if (!ok) return Response.json({ error: 'token sem acesso ao repositório' }, { status: 403 })

  let body: UploadBody
  try {
    body = (await req.json()) as UploadBody
  } catch {
    return Response.json({ error: 'JSON inválido' }, { status: 400 })
  }
  // v2.113: 6 tipos (os 3 antigos mantêm-se — android=APK release,
  // windows=Setup.exe, linux=AppImage)
  const kindRaw = (body as UploadBody & { kind?: string }).kind || 'android'
  const KEYS: Record<string, { meta: string; part: string }> = {
    android: { meta: 'app_release_meta', part: 'app_release_part_' },
    android_beta: { meta: 'app_beta_meta', part: 'app_beta_part_' },
    windows: { meta: 'app_desktop_win_meta', part: 'app_desktop_win_part_' },
    win_portable: { meta: 'app_win_portable_meta', part: 'app_win_portable_part_' },
    linux: { meta: 'app_desktop_lin_meta', part: 'app_desktop_lin_part_' },
    lin_deb: { meta: 'app_lin_deb_meta', part: 'app_lin_deb_part_' },
  }
  const cfg = KEYS[kindRaw]
  if (!cfg) return Response.json({ error: 'kind inválido' }, { status: 400 })
  const { meta: META_KEY, part: PART_PREFIX } = cfg

  const { version, filename, size, part, parts, data } = body
  if (!version || !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(version)) return Response.json({ error: 'version inválida' }, { status: 400 })
  // v2.110: aceita .apk (Android), .exe (instalador Windows), .AppImage e .deb (Linux)
  if (!filename || !/\.(apk|exe|AppImage|deb)$/.test(filename)) {
    return Response.json({ error: 'filename inválido (.apk/.exe/.AppImage/.deb)' }, { status: 400 })
  }
  const p = Number(part) || 0
  const n = Number(parts) || 0
  // v2.110: instaladores desktop (Electron ~80–150 MB) precisam de ~40–60 partes
  if (p < 1 || n < 1 || p > n || n > 90) return Response.json({ error: 'part/parts inválidos' }, { status: 400 })
  if (!data || data.length === 0) return Response.json({ error: 'data ausente' }, { status: 400 })
  if (!/^[A-Za-z0-9+/=]+$/.test(data)) return Response.json({ error: 'data não é base64' }, { status: 400 })
  // v2.109: canonicaliza o base64 (re-emite COM padding «=») — partes sem
  // padding partiam o atob na página de descarga (/download-app)
  const canon = Buffer.from(data, 'base64').toString('base64')
  if (canon.length > MAX_B64) return Response.json({ error: `parte demasiado grande (${canon.length} > ${MAX_B64})` }, { status: 413 })

  try {
    const client = (await import('@/lib/server-db')).db()
    const ins = await client
      .from('site_settings')
      .upsert({ key: `${PART_PREFIX}${p}`, value: { data: canon } }, { onConflict: 'key' })
    if (ins.error) return Response.json({ error: ins.error.message }, { status: 500 })
    if (p === n) {
      // última parte — grava a metainformação (torna a versão visível)
      const meta = await client
        .from('site_settings')
        .upsert(
          { key: META_KEY, value: { version, filename, size: Number(size) || 0, parts: n, updated_at: new Date().toISOString() } },
          { onConflict: 'key' },
        )
      if (meta.error) return Response.json({ error: meta.error.message }, { status: 500 })
      // limpa partes órfãs de uploads anteriores com mais partes
      // (v2.110: até 90 — instaladores desktop usam ~40–60)
      const orphanKeys: string[] = []
      for (let i = n + 1; i <= n + 90; i++) orphanKeys.push(`${PART_PREFIX}${i}`)
      await client.from('site_settings').delete().in('key', orphanKeys)
    }
    return Response.json({ ok: true, part: p, parts: n, final: p === n })
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'erro' }, { status: 500 })
  }
}
