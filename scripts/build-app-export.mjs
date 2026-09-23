#!/usr/bin/env node
/**
 * 📦 Carsai LMS — v2.27: build de exportação da app nativa (Cordova/Electron)
 *
 * ⚠️ DESCONTINUADO desde a v2.44 — já não é usado pelos workflows android-build
 * e windows-build nem pelos scripts npm cordova:build/cordova:release: no
 * WebView/Cordova o export abria SEM CSS e SEM dados; as apps nativas passaram
 * a carregar a plataforma web de produção (carsailms.vercel.app). Mantido
 * apenas para uso manual/experimental.
 *
 * PT: A app nativa já NÃO é um "shell leve" que carrega a URL do site — embute
 *     a UI COMPLETA da plataforma (mesmo React, mesmos ecrãs, fiel ao site).
 *     Este script:
 *       1. exclui temporariamente o que é server-only (rotas /api, páginas SSR
 *          de SEO /b /c /t, sitemap/robots, proxy CORS) — na app os dados vão
 *          para a API de produção via HTTPS (NEXT_PUBLIC_API_BASE) com sessão
 *          Bearer;
 *       2. corre `next build` em modo export estático (NEXT_PUBLIC_APP_BUNDLE=1);
 *       3. copia o resultado (out/) para a pasta de destino.
 *
 * EN: The native app is no longer a light shell loading the site URL — it
 *     bundles the COMPLETE UI (same React, same screens, faithful to the site).
 *
 * Uso / Usage:
 *   node scripts/build-app-export.mjs            → copia para www/ (Cordova)
 *   node scripts/build-app-export.mjs desktop/app → copia para desktop/app
 *   API_BASE=https://meu-site.example node ...   → outra API de destino
 */
import { existsSync, mkdirSync, rmSync, renameSync, cpSync, readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname || '.', '..')
const TMP = path.join(ROOT, '.app-build-tmp')
const args = process.argv.slice(2)
const target = args[0] || 'www'
const TARGET_DIR = path.isAbsolute(target) ? target : path.join(ROOT, target)

const API_BASE = process.env.API_BASE || 'https://carsailms.vercel.app'

/** caminhos server-only movidos à parte durante o build de export */
const MOVE_ASIDE = [
  'src/app/api',
  'src/app/b',
  'src/app/c',
  'src/app/t',
  'src/app/robots.ts',
  'src/app/sitemap.ts',
  'src/proxy.ts',
]

/** variante do catch-all para export estático (só a raiz; navegação via hash) */
const CATCH_ALL = path.join(ROOT, 'src/app/[[...slug]]/page.tsx')
const PAGE_WEB = `import AppRoot from '@/components/app-root'

// Rota catch-all opcional: serve TODAS as URLs reais (/courses, /admin, /student/..., ...)
// sem quebrar as rotas específicas /c/[slug] (Next dá prioridade às rotas estáticas/dinâmicas).
export default function Page() {
  return <AppRoot />
}
`
const PAGE_APP = `import AppRoot from '@/components/app-root'

// v2.27 — build de export da app nativa: só a raiz é gerada; a navegação corre
// no fragmento (#/rota) dentro do WebView local. No site, tudo sob pedido.
export const dynamicParams = false
export function generateStaticParams() {
  return [{ slug: [] }]
}
export default function Page() {
  return <AppRoot />
}
`

function moveAside() {
  rmSync(TMP, { recursive: true, force: true })
  mkdirSync(TMP, { recursive: true })
  for (const rel of MOVE_ASIDE) {
    const src = path.join(ROOT, rel)
    if (!existsSync(src)) continue
    renameSync(src, path.join(TMP, rel.replace(/[\\/]/g, '__')))
  }
}

function restore() {
  for (const rel of MOVE_ASIDE) {
    const dst = path.join(ROOT, rel)
    const src = path.join(TMP, rel.replace(/[\\/]/g, '__'))
    if (existsSync(src) && !existsSync(dst)) renameSync(src, dst)
  }
  rmSync(TMP, { recursive: true, force: true })
}

function dirSize(dir) {
  let total = 0
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name)
    const st = statSync(p)
    total += st.isDirectory() ? dirSize(p) : st.size
  }
  return total
}

async function main() {
  let pageSwapped = false
  try {
    console.log(`🚀 Export da app nativa (UI completa) — API: ${API_BASE}`)
    moveAside()

    // troca do catch-all (web → variante de export)
    if (existsSync(CATCH_ALL)) {
      const cur = readFileSync(CATCH_ALL, 'utf8')
      if (!cur.includes('dynamicParams = false')) {
        writeFileSync(CATCH_ALL, PAGE_APP)
        pageSwapped = true
      }
    }

    const env = {
      ...process.env,
      NEXT_PUBLIC_APP_BUNDLE: '1',
      NEXT_PUBLIC_API_BASE: API_BASE,
      NEXT_TELEMETRY_DISABLED: '1',
    }

    const build = spawnSync('npx', ['next', 'build'], { cwd: ROOT, env, stdio: 'inherit', shell: process.platform === 'win32' })
    if (build.status !== 0) {
      console.error('❌ next build (export) falhou')
      process.exitCode = build.status || 1
      return
    }

    const OUT = path.join(ROOT, 'out')
    if (!existsSync(path.join(OUT, 'index.html'))) {
      console.error('❌ out/index.html não foi gerado — export inválido')
      process.exitCode = 1
      return
    }

    rmSync(TARGET_DIR, { recursive: true, force: true })
    mkdirSync(TARGET_DIR, { recursive: true })
    cpSync(OUT, TARGET_DIR, { recursive: true })
    const mb = dirSize(TARGET_DIR) / (1024 * 1024)
    console.log(`✅ App completa exportada para ${path.relative(ROOT, TARGET_DIR)} (${mb.toFixed(1)} MB)`)
    console.log('   UI embutida: todas as páginas/rotas + assets. Dados: API de produção (Bearer).')
  } catch (err) {
    console.error('❌', err)
    process.exitCode = 1
  } finally {
    if (pageSwapped) writeFileSync(CATCH_ALL, PAGE_WEB)
    restore()
    console.log('♻️  Ficheiros server-only restaurados')
  }
}

main()
