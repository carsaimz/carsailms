// Carsai Academy — v2.115.0: publica META-INFO ONLY (regra: «site_settings ocupa
// 93% da BD (500 MB)» — causa: os binários viviam em partes base64 na tabela;
// ~360 MB × 1,33 (overhead base64) ≈ 480 MB = 96% da quota).
// ══════════════════════════════════════════════════════════════════════
// A partir de agora os FICHEIROS vivem nos GitHub Release Assets (grátis,
// fora da BD) — os workflows anexam os artefactos à release v X.Y.Z e chamam
// esta rota só com a META. /api/app-download serve o ficheiro em streaming
// directo do release asset (o repo é privado — o token GITHUB_TOKEN do
// servidor descarrega o asset; o visitante nunca vê o GitHub).
//
// Body JSON (um pedido por tipo, sem partes):
//   { kind, version, filename, size, tag, asset, asset_id? }
//     kind    → android | android_beta | windows | win_portable | linux | lin_deb
//     version → X.Y.Z (igual à tag sem «v»)
//     tag     → vX.Y.Z (tag da release onde o asset foi anexado)
//     asset   → nome do ficheiro NO RELEASE ASSET (ex.: CarsaiAcademy-v2.115.0-release.apk)
//     size    → bytes (para mostrar MB na página)
//     asset_id→ opcional (evita 1 lookup por descarga)
//
// Compat: `data`/`part`/`parts` (modo binário v2.110) é REJEITADO com 410 —
// nenhum workflow antigo pode voltar a encher a BD.
//
// Mapeamento (v2.113 — nomes antigos mantidos por compat):
//   android       → app_release_meta        (APK release assinado)
//   android_beta  → app_beta_meta           (APK beta = ex-debug)
//   windows       → app_desktop_win_meta    (Setup.exe instalável)
//   win_portable  → app_win_portable_meta   (Portable.exe)
//   linux         → app_desktop_lin_meta    (AppImage)
//   lin_deb       → app_lin_deb_meta        (.deb Debian/Ubuntu)
export const dynamic = 'force-dynamic'
// v2.116.2: a purga em lotes das partes legado pode demorar (o workflow espera
// até 60 s por tentativa) — dá tempo à função
export const maxDuration = 60
import { purgePartsMatching } from '@/lib/settings-purge'

const REPO = 'carsaimz/carsailms'
// v2.120.0: os ASSETS passam a viver na release do repo PÚBLICO carsaimz/
// carsailms-app (regra: «qualquer um iria baixar no GitHub ou site») — a meta
// continua a publicar-se aqui e o token pode ter acesso a QUALQUER um dos 2
// repos (os workflows usam o mesmo APP_GITHUB_TOKEN)
const ASSET_REPO = 'carsaimz/carsailms-app'

interface MetaBody {
  kind?: string
  version?: string
  filename?: string
  size?: number | string
  tag?: string
  asset?: string
  asset_id?: number | string
  // campos do modo antigo (rejeitados)
  data?: string
  part?: number | string
  parts?: number | string
}

const KEYS: Record<string, { meta: string; part: string }> = {
  android: { meta: 'app_release_meta', part: 'app_release_part_' },
  android_beta: { meta: 'app_beta_meta', part: 'app_beta_part_' },
  windows: { meta: 'app_desktop_win_meta', part: 'app_desktop_win_part_' },
  win_portable: { meta: 'app_win_portable_meta', part: 'app_win_portable_part_' },
  linux: { meta: 'app_desktop_lin_meta', part: 'app_desktop_lin_part_' },
  lin_deb: { meta: 'app_lin_deb_meta', part: 'app_lin_deb_part_' },
}

async function tokenHasRepoAccess(token: string): Promise<boolean> {
  for (const repo of [ASSET_REPO, REPO]) {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'User-Agent': 'CarsaiAcademy-Upload' },
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      })
      if (res.ok) return true
    } catch {
      // tenta o repo seguinte
    }
  }
  return false
}

export async function POST(req: Request) {
  const auth = req.headers.get('authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '').trim()
  if (!token) return Response.json({ error: 'token ausente' }, { status: 401 })
  const ok = await tokenHasRepoAccess(token)
  if (!ok) return Response.json({ error: 'token sem acesso ao repositório' }, { status: 403 })

  let body: MetaBody
  try {
    body = (await req.json()) as MetaBody
  } catch {
    return Response.json({ error: 'JSON inválido' }, { status: 400 })
  }

  const cfg = KEYS[body.kind || '']
  if (!cfg) return Response.json({ error: 'kind inválido' }, { status: 400 })

  // v2.115: modo binário (partes base64) EXTINTO — protege a quota da BD
  if (body.data || body.part || body.parts) {
    return Response.json(
      { error: 'modo binário removido na v2.115.0 — anexe o ficheiro à GitHub Release (softprops) e chame esta rota só com {kind,version,filename,size,tag,asset}' },
      { status: 410 },
    )
  }

  const { version, filename, tag, asset } = body
  if (!version || !/^[0-9]+\.[0-9]+\.[0-9]+$/.test(version)) return Response.json({ error: 'version inválida' }, { status: 400 })
  if (!tag || !/^v[0-9]+\.[0-9]+\.[0-9]+$/.test(tag)) return Response.json({ error: 'tag inválida (esperado vX.Y.Z)' }, { status: 400 })
  if (!filename || !/\.(apk|exe|AppImage|deb)$/.test(filename)) return Response.json({ error: 'filename inválido (.apk/.exe/.AppImage/.deb)' }, { status: 400 })
  if (!asset || asset.length > 200) return Response.json({ error: 'asset inválido' }, { status: 400 })
  const size = Math.max(0, Math.round(Number(body.size) || 0))
  const assetId = Number(body.asset_id) || null

  try {
    // v2.116.1: SERVICE_ROLE em vez do cliente anon — o RLS bloqueia DELETE
    // anónimo e a auto-limpeza da v2.115 nunca apagou NADA (legacy_parts_removed:
    // 0 em todas as publicações). Com service_role a purga é REAL; se a env
    // SUPABASE_SERVICE_ROLE_KEY faltar, mantém-se o anon (comportamento antigo).
    const mod = await import('@/lib/server-db')
    const client = mod.getAdminClient() ?? mod.db()
    // v2.115 fix-3: guarda o token validado (com acesso ao repo) na BD —
    // /api/app-download usa-o para o streaming dos release assets. Necessário
    // porque a Vercel NÃO tem a env GITHUB_TOKEN (o vercel-env-sync nunca
    // chegou a correr) e não a podemos criar sem VERCEL_TOKEN. O token fica na
    // lista SENSITIVE (nunca sai pelo GET /api/settings; a BD já guarda
    // push_fcm_key/smtp_password no mesmo molde) e é REFRESCADO a cada
    // publicação dos workflows (APP_GITHUB_TOKEN).
    const tok = await client
      .from('site_settings')
      .upsert({ key: 'github_asset_token', value: token }, { onConflict: 'key' })
    if (tok.error) console.warn('[app-release-upload] github_asset_token:', tok.error.message)
    const value = {
      version,
      filename,
      size,
      tag,
      asset,
      ...(assetId ? { asset_id: assetId } : {}),
      source: 'github_release' as const,
      updated_at: new Date().toISOString(),
    }
    const up = await client
      .from('site_settings')
      .upsert({ key: cfg.meta, value }, { onConflict: 'key' })
    if (up.error) return Response.json({ error: up.error.message }, { status: 500 })
    // auto-limpeza: apaga as partes base64 LEGADO deste tipo (a BD encolhe na
    // hora, sem workflow extra — a primeira publicação v2.115 já limpa);
    // count exact → o requisito vê QUANTAS partes cada tipo tinha.
    // v2.116.2: em LOTES de 20 chaves — o DELETE único morria no
    // statement_timeout (~8 s) do pooler; e com SERVICE_ROLE (RLS bloqueava o
    // anon — legacy_parts_removed: 0 em todas as publicações até à v2.116.1).
    const purge = await purgePartsMatching(`${cfg.part}%`)
    if (purge.errors.length) console.warn(`[app-release-upload] purga ${cfg.part}*: ${purge.errors.join(' | ')}`)
    return Response.json({ ok: true, meta: cfg.meta, asset, tag, legacy_parts_removed: purge.deleted })
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : 'erro' }, { status: 500 })
  }
}
