// Carsai LMS — v2.104.0: VERIFICAÇÃO DE ATUALIZAÇÕES da APP (regra: «adicione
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
// v2.110: também devolve WINDOWS (Setup.exe) e LINUX (AppImage) — a página
//     /download-app mostra os 3 sistemas com botões categorizados (dono:
//     «todos app com botões categorizados (Android, Windows e Linux)»).
// v2.113: TODOS OS TIPOS (regra: «deve ter todos tipos») — + android_beta
//     (ex-debug), windows_portable e linux_deb.
export const dynamic = 'force-dynamic'

import type { SupabaseClient } from '@supabase/supabase-js'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

// v2.130: «novidades» — o CHANGELOG.md (PT, mesmas entradas dos dois ficheiros)
// viaja no bundle serverless (outputFileTracingIncludes no next.config.ts) e é
// devolvido como `changelog` (últimas 3 entradas) para /download-app e para o
// diálogo de actualização das Configurações mostrarem O QUE MUDOU.
export interface ChangelogEntry { version: string; date: string; title: string; body: string }

function parseChangelog(md: string, max = 3): ChangelogEntry[] {
  const out: ChangelogEntry[] = []
  const lines = md.split('\n')
  let cur: ChangelogEntry | null = null
  let bodyLines: string[] = []
  const push = () => {
    if (cur) {
      cur.body = bodyLines.join('\n').trim().slice(0, 1200)
      out.push(cur)
    }
    bodyLines = []
  }
  for (const ln of lines) {
    const m = /^##\s*\[v([^\]]+)\]\s*[—\-–]\s*(.+)$/.exec(ln.trim())
    if (m) {
      push()
      cur = { version: m[1].trim(), date: m[2].trim(), title: '', body: '' }
      continue
    }
    if (!cur) continue
    const t = /^###\s+(.+)$/.exec(ln.trim())
    if (t && !cur.title) { cur.title = t[1].trim(); continue }
    if (/^##\s/.test(ln)) { push(); cur = null; continue }
    if (/^[-*]\s|^\d+\.\s/.test(ln.trim())) {
      bodyLines.push(ln.trim().replace(/^[-*]\s+/, '').replace(/\*\*/g, ''))
      if (bodyLines.length >= 8) { push(); cur = null }
    }
  }
  push()
  return out.slice(0, max)
}

async function readChangelog(): Promise<ChangelogEntry[]> {
  try {
    const md = await readFile(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8')
    return parseChangelog(md)
  } catch { return [] }
}

const META_KEY = 'app_release_meta'
const BETA_KEY = 'app_beta_meta'
const WIN_KEY = 'app_desktop_win_meta'
const WINP_KEY = 'app_win_portable_meta'
const LIN_KEY = 'app_desktop_lin_meta'
const LINDEB_KEY = 'app_lin_deb_meta'

interface ReleaseMeta {
  version?: string
  filename?: string
  size?: number
  parts?: number
  updated_at?: string
}

async function readMeta(client: SupabaseClient, key: string): Promise<ReleaseMeta | null> {
  const { data, error } = await client.from('site_settings').select('value').eq('key', key).maybeSingle()
  if (error) return null
  return (data?.value ?? null) as ReleaseMeta | null
}

export async function GET(req: Request) {
  try {
    const client = (await import('@/lib/server-db')).db()
    const meta = await readMeta(client, META_KEY)
    const beta = await readMeta(client, BETA_KEY)
    const win = await readMeta(client, WIN_KEY)
    const winp = await readMeta(client, WINP_KEY)
    const lin = await readMeta(client, LIN_KEY)
    const lindeb = await readMeta(client, LINDEB_KEY)
    if (!meta?.version) return Response.json({ version: null, apk: null, reason: 'sem APK publicado' }, { status: 200 })
    const changelog = await readChangelog()
    const origin = new URL(req.url).origin
    const dl = `${origin}/download-app`
    const shaped = (m: ReleaseMeta | null) =>
      m?.version
        ? { version: m.version, name: m.filename ?? null, size: m.size ?? null, published_at: m.updated_at ?? null, download: dl }
        : null
    return Response.json(
      {
        version: meta.version,
        apk: dl,
        apk_name: meta.filename ?? null,
        apk_size: meta.size ?? null,
        published_at: meta.updated_at ?? null,
        // v2.110: plataformas extra (null enquanto não houver publicação)
        // v2.113: todos os 6 tipos
        windows: shaped(win),
        linux: shaped(lin),
        android_beta: shaped(beta),
        windows_portable: shaped(winp),
        linux_deb: shaped(lindeb),
        // v2.130: últimas entradas do CHANGELOG (novidades no app / página de download)
        changelog,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (e) {
    return Response.json({ version: null, apk: null, reason: e instanceof Error ? e.message : 'erro' }, { status: 200 })
  }
}
