// Carsai Academy — v2.115.0: DESCARGA EM STREAMING do GitHub Release (dono:
// «site_settings ocupa 93% da BD de 500 MB — precisamos fazer algo»).
// ══════════════════════════════════════════════════════════════════════
// Antes (v2.104→v2.114): os binários viviam em partes base64 DENTRO da tabela
// site_settings (~480 MB) e a página /download-app montava o ficheiro no
// browser. Agora: a meta (app_*_meta) guarda {tag, asset, size} e ESTA rota
// faz proxy-streaming do release asset com o token do servidor (o repo é
// privado — o visitante nunca vê o GitHub; a Vercel transmite o corpo sem o
// carregar em memória). A BD fica com ~2 KB por tipo.
//
//   GET /api/app-download?kind=android            → ficheiro (attachment)
//   kind: android | android_beta | windows | win_portable | linux | lin_deb
// v2.156 (CO): VERSÕES ANTERIORES — `&tag=vX.Y.Z` descarrega a versão ESPECÍFICA:
//   GET /api/app-download?kind=linux&tag=v2.153.0   → AppImage da 2.153.0
//   A tag é validada (v?N.N.N) e o asset é resolvido DENTRO dessa release pelo
//   mesmo classificador de nomes do workflow do hub (release.apk / beta.apk /
//   Setup / Portable / AppImage / deb) — a meta na BD só se aplica à versão
//   corrente, pelo que no modo tag ela é ignorada (o nome vem do próprio asset).
//
// v2.115.1 (regra: «precisamos tirar para que só use releases»): o caminho
// legado (partes base64 em site_settings) foi REMOVIDO — sem meta completa
// (tipo nunca publicado no fluxo novo) devolve 404; sem token → 503.
// Rate limit simples por IP.
// v2.120.0 (regra: «Vamos escolher repo carsailms-app para assets de builds e
// CHANGELOG de cada versão (releases), assim qualquer um iria baixar no GitHub
// ou site»): os assets vivem agora na release do repo PÚBLICO carsaimz/
// carsailms-app — o download directo pelo GitHub também funciona (repo
// público); o streaming pelo servidor mantém-se para medir/limitar e para o
// botão «baixar» da app não mudar de comportamento.
export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { db } from '@/lib/server-db'
import { guard } from '@/lib/rate-limit'

const REPO = 'carsaimz/carsailms-app'

const KINDS: Record<string, { meta: string; mime: string }> = {
  android: { meta: 'app_release_meta', mime: 'application/vnd.android.package-archive' },
  android_beta: { meta: 'app_beta_meta', mime: 'application/vnd.android.package-archive' },
  windows: { meta: 'app_desktop_win_meta', mime: 'application/x-msdownload' },
  win_portable: { meta: 'app_win_portable_meta', mime: 'application/x-msdownload' },
  linux: { meta: 'app_desktop_lin_meta', mime: 'application/octet-stream' },
  lin_deb: { meta: 'app_lin_deb_meta', mime: 'application/vnd.debian.binary-package' },
}

interface ReleaseMeta {
  version?: string
  filename?: string
  size?: number
  tag?: string
  asset?: string
  asset_id?: number
  parts?: number
  source?: string
}

interface GhAsset {
  id: number
  name: string
  size: number
}

async function ghJson(path: string, token: string): Promise<{ ok: boolean; data: unknown; status: number }> {
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'CarsaiAcademy-Download',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(20_000),
    })
    const data = res.status === 204 ? null : await res.json().catch(() => null)
    return { ok: res.ok, data, status: res.status }
  } catch {
    return { ok: false, data: null, status: 0 }
  }
}

/** Resolve o asset na release da tag — por asset_id guardado na meta ou por nome. */
async function resolveAsset(tag: string, asset: string, assetId: number | null | undefined, token: string): Promise<GhAsset | null> {
  if (assetId) {
    const one = await ghJson(`/repos/${REPO}/releases/assets/${assetId}`, token)
    if (one.ok && one.data && typeof one.data === 'object' && 'name' in (one.data as GhAsset)) {
      const a = one.data as GhAsset
      return { id: a.id, name: a.name, size: a.size }
    }
    // id obsoleto (release recriada) — cai para a resolução por nome
  }
  const rel = await ghJson(`/repos/${REPO}/releases/tags/${encodeURIComponent(tag)}`, token)
  if (!rel.ok || !rel.data || typeof rel.data !== 'object') return null
  const assets = ((rel.data as { assets?: GhAsset[] }).assets || [])
  const found = assets.find((a) => a.name === asset) || assets.find((a) => a.name === asset.replace('-debug.apk', '-beta.apk'))
  return found ? { id: found.id, name: found.name, size: found.size } : null
}

function disposition(filename: string): string {
  const clean = filename.replace(/["\\\r\n]/g, '_')
  return `attachment; filename="${clean}"; filename*=UTF-8''${encodeURIComponent(clean)}`
}

// v2.156 (CO): classificador de assets por NOME (mesmos padrões do workflow do
// hub e da /api/app-version) — usado no modo tag para achar o ficheiro do kind
function assetKind(name: string): string | null {
  if (/-release\.apk$/i.test(name)) return 'android'
  if (/-beta\.apk$/i.test(name)) return 'android_beta'
  if (/-release\.aab$/i.test(name)) return 'android_aab'
  if (/-Setup-.*\.exe$/i.test(name)) return 'windows'
  if (/-Portable-.*\.exe$/i.test(name)) return 'win_portable'
  if (/\.AppImage$/i.test(name)) return 'linux'
  if (/-amd64\.deb$/i.test(name)) return 'lin_deb'
  return null
}

/** v2.156 (CO): resolve o asset do KIND dentro da release TAG (versões anteriores). */
async function resolveTagAsset(tag: string, kind: string, token: string): Promise<GhAsset | null> {
  const rel = await ghJson(`/repos/${REPO}/releases/tags/${encodeURIComponent(tag)}`, token)
  if (!rel.ok || !rel.data || typeof rel.data !== 'object') return null
  const assets = ((rel.data as { assets?: GhAsset[] }).assets || [])
  const found = assets.find((a) => assetKind(a.name) === kind)
  return found ? { id: found.id, name: found.name, size: found.size } : null
}

export async function GET(req: NextRequest) {
  // 10/min/IP — descargas são pesadas; guard barato antes de tocar na BD
  const limited = guard(req, 'app_download', 10, 60_000)
  if (limited) return limited

  const kind = req.nextUrl.searchParams.get('kind') || 'android'
  const cfg = KINDS[kind]
  if (!cfg) return Response.json({ error: 'kind inválido' }, { status: 400 })

  // v2.156 (CO): modo VERSÃO ESPECÍFICA — `&tag=v2.153.0` ignora a meta corrente
  // e resolve o asset DENTRO da release pedida (validação estrita da tag)
  const tag = (req.nextUrl.searchParams.get('tag') || '').trim()
  const tagMode = /^v\d+\.\d+\.\d+$/.test(tag)

  let meta: ReleaseMeta | null = null
  try {
    const { data } = await db().from('site_settings').select('value').eq('key', cfg.meta).maybeSingle()
    meta = (data?.value ?? null) as ReleaseMeta | null
  } catch {
    return Response.json({ error: 'base de dados indisponível' }, { status: 503 })
  }

  // v2.115.1: sem meta completa → tipo nunca publicado no fluxo novo (o legado
  // base64 foi purgado da BD e o caminho removido — SÓ GitHub Releases)
  if (!meta?.tag || !meta?.asset) {
    if (!tagMode) {
      return Response.json(
        { error: 'nenhuma versão publicada para este tipo — aguarde a próxima publicação' },
        { status: 404 },
      )
    }
    meta = null // no modo tag a meta nem é precisa — o nome vem do asset
  }

  const client = db()
  // v2.115 fix-3: token do ambiente (GITHUB_TOKEN, se existir) OU guardado na
  // BD ('github_asset_token' — escrito pela /api/app-release-upload a cada
  // publicação; na lista SENSITIVE, nunca sai do servidor). A Vercel não tem
  // a env GITHUB_TOKEN — o fallback da BD é o caminho normal.
  let token = process.env.GITHUB_TOKEN || ''
  if (!token) {
    try {
      const { data } = await client.from('site_settings').select('value').eq('key', 'github_asset_token').maybeSingle()
      token = String((data?.value as unknown as string) || '')
    } catch { token = '' }
  }
  if (!token) return Response.json({ error: 'servidor sem token GitHub — publique uma versão para o registar' }, { status: 503 })

  // v2.156 (CO): no modo tag o asset vem da RELEASE PEDIDA (não da meta corrente)
  const asset = tagMode
    ? await resolveTagAsset(tag, kind, token)
    : await resolveAsset(meta!.tag as string, meta!.asset as string, meta!.asset_id, token)
  if (!asset) {
    return Response.json(
      { error: tagMode
        ? `nenhum ficheiro deste tipo na versão ${tag} — escolhe outra versão`
        : `asset ${meta!.asset} não encontrado na release ${meta!.tag} — aguarde a próxima publicação` },
      { status: 404 },
    )
  }

  // streaming: Accept: application/octet-stream devolve o BINÁRIO (redirect
  // seguido automaticamente para o URL assinado) — o corpo NUNCA é carregado
  // em memória, passa direto do GitHub para o visitante
  let upstream: Response
  try {
    upstream = await fetch(`https://api.github.com/repos/${REPO}/releases/assets/${asset.id}`, {
      headers: { Accept: 'application/octet-stream', Authorization: `Bearer ${token}`, 'User-Agent': 'CarsaiAcademy-Download' },
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(120_000),
    })
  } catch {
    return Response.json({ error: 'falha ao contactar o GitHub' }, { status: 502 })
  }
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: `GitHub devolveu ${upstream.status}` }, { status: 502 })
  }

  // v2.156 (CO): no modo tag a meta pode não existir — o nome vem sempre do asset
  const filename = (tagMode ? '' : meta?.filename) || asset.name
  const size = upstream.headers.get('content-length') || String(asset.size || (tagMode ? 0 : meta?.size) || '')
  const headers: Record<string, string> = {
    'Content-Type': cfg.mime,
    'Content-Disposition': disposition(filename),
    'Cache-Control': 'no-store',
  }
  if (size) headers['Content-Length'] = size
  return new Response(upstream.body, { status: 200, headers })
}
