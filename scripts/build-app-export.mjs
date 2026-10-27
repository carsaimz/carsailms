#!/usr/bin/env node
/**
 * 📦 Carsai LMS — v2.27: build de exportação da app nativa (Cordova/Electron)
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
 *
 * v2.86.2: o output fica com CAMINHOS RELATIVOS + shim de fetch com API_BASE —
 * sem isto a app abria SEM CSS e SEM cliques no WebView do Cordova
 * (https://localhost/www/…): /_next/… absoluto dava 404 e os pedidos /api/…
 * saíam para o origin local. O export passa a usar WEBPACK (o Turbopack pendura-
 * se em silêncio no export estático — HTML sem hidratação, zero cliques).
 * v2.87.0: WATCHDOG de hidratação — se a UI não arrancar em 7 s (WebView velho,
 * chunk falhado, qualquer motivo), mostra um banner com «Abrir versão web»
 * (navega para a plataforma online dentro da app — allowNavigation do
 * capacitor.config.ts) e reporta o incidente a /api/errors (o admin vê em
 * Gestão → erros). Garante que o utilizador NUNCA fica preso a um ecrã morto.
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

/**
 * v2.87.0 — WATCHDOG de hidratação (só no bundle nativo; o site web NUNCA o recebe).
 * ES5 puro (setas/template strings fora — compatibilidade com WebViews antigos).
 * Verifica a hidratação do React às 7 s e 20 s: se não houver fibras React nem
 * next-route-announcer, mostra um banner fixo com o botão «Abrir versão web»
 * (location → plataforma online, que fica dentro da app via allowNavigation) e
 * faz POST /api/errors (o shim do fetch encaminha para a API de produção) para
 * o dono receber o diagnóstico remoto (user-agent incluído pelo servidor).
 * Se a hidratação acontecer tarde, o banner é removido na verificação seguinte.
 */
const WATCHDOG = `<script>(function(){
if(window.__carsaiHydrationWatchdog)return;window.__carsaiHydrationWatchdog=1;
var SITE='${API_BASE}';
function hydrated(){try{if(document.querySelector('next-route-announcer'))return true;if(window.__next)return true;var b=document.body;if(b){for(var k in b){if(k.indexOf('__reactFiber')===0)return true}}}catch(e){}return false}
function clear(){var o=document.getElementById('carsai-watchdog');if(o&&o.parentNode)o.parentNode.removeChild(o)}
function show(n){
 if(hydrated()){clear();return}
 var off=false;try{off=navigator.onLine===false}catch(e){}
 clear();
 var d=document.createElement('div');d.id='carsai-watchdog';
 d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:2147483647;background:#1c1917;color:#fff;font-family:system-ui,sans-serif;padding:14px 16px;box-shadow:0 -6px 24px rgba(0,0,0,.45)';
 var msg=off?'⚠️ Sem ligação à internet / No internet connection':'⚠️ A app não arrancou neste dispositivo / App failed to start';
 var html='<div style="max-width:640px;margin:0 auto;display:flex;align-items:center;gap:12px;flex-wrap:wrap">'+'<span style="flex:1;min-width:220px;font-size:14px;line-height:1.45">'+msg+'</span>';
 if(!off)html+='<button id="carsai-wd-open" style="background:#dc2626;color:#fff;border:0;border-radius:999px;padding:10px 18px;font-size:14px;font-weight:700;cursor:pointer">Abrir versão web / Open web</button>';
 html+='</div>';d.innerHTML=html;
 if(document.body)document.body.appendChild(d);
 var b=document.getElementById('carsai-wd-open');if(b)b.onclick=function(){location.href=SITE};
 if(n===1){try{fetch('/api/errors',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:'app_no_hydration',path:'capacitor-export',stack:'watchdog v2.87: React não hidratou no WebView da app (reportado automaticamente)'})}).catch(function(){})}catch(e){}}
}
setTimeout(function(){show(1)},7000);setTimeout(function(){show(2)},20000);
})();</script>`

/** caminhos server-only movidos à parte durante o build de export */
const MOVE_ASIDE = [
  'src/app/api',
  'src/app/b',
  'src/app/c',
  'src/app/t',
  'src/app/robots.ts',
  'src/app/sitemap.ts',
  // v2.134: sitemap/ads.txt passaram a route handlers próprios — continuam
  // server-only (força-dinâmico) e incompatíveis com output:export
  'src/app/sitemap.xml',
  'src/app/sitemap-style.xsl',
  'src/app/ads.txt',
  // v2.136: feed RSS do blog — handler server-only (force-dynamic), igual ao sitemap
  'src/app/feed.xml',
  // v2.142: /status e /press — páginas SSR institucionais (force-dynamic + headers
  // + base de dados) — incompatíveis com output:export; na app, o rodapé abre o
  // site online no navegador (links absolutos quando !isWebsite()).
  'src/app/status',
  'src/app/press',
  'src/proxy.ts',
  // v2.96.1: o SW do FCM é gerado DINAMICAMENTE no servidor (lê fb_* da BD) —
  // force-dynamic é incompatível com output:export («Failed to collect page data»);
  // na app nativa o push é FCM nativo (google-services Gradle, v2.95), o SW só
  // serve o site/PWA — onde a rota Vercel continua a servi-lo normalmente.
  'src/app/firebase-messaging-sw.js',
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

/**
 * v2.86.2 — FIX «app sem CSS e sem cliques» no WebView (Cordova/Electron)
 *
 * O cordova-android 10+ serve os assets por WebViewAssetLoader em
 * https://localhost/www/… (NÃO na raiz). O export Next gera caminhos ABSOLUTOS
 * (/_next/..., /logo.png), que aí resolvem para https://localhost/_next/… → 404
 * → o WebView abre o HTML pelado (sem CSS, sem JS, sem cliques) — o mesmo
 * sintoma que levou a v2.44 a desistir do export. Em vez disso:
 *   1. index.html: injeta window.TURBOPACK_CHUNK_BASE_PATH (ABSOLUTO, derivado
 *      de document.baseURI) ANTES de qualquer chunk — o runtime do Turbopack
 *      usa-o para os chunks preguiçosos (o default "​/_next/" é absoluto e 404);
 *   2. todas as refs (src|href)="​/…" viram relativas ("./…") — resolvem contra
 *      o documento, seja https://localhost/www/, file:// ou https://appassets.
 * O getAssetPrefix() do Next já se deriva do currentScript.src (contém /_next/)
 * e os chunks carregam por <script src> (zero import()), por isso é suficiente.
 */
function relativizeAssets(OUT, apiBase) {
  let htmlCount = 0, refs = 0
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = path.join(d, name)
      if (statSync(p).isDirectory()) { walk(p); continue }
      if (!p.endsWith('.html')) continue
      let s = readFileSync(p, 'utf8')
      const boot = `<script>window.TURBOPACK_CHUNK_BASE_PATH=new URL('./_next/',document.baseURI).href;</script>`
      if (!s.includes('TURBOPACK_CHUNK_BASE_PATH')) {
        s = s.replace(/<head([^>]*)>/i, (m) => `${m}${boot}`)
      }
      // v2.86.2: interceptor de fetch NATIVO, antes de qualquer chunk — o módulo
      // app-fetch.ts depende da ordem de execução dos módulos do bundler e nem
      // sempre corre a tempo (os pedidos /api/… saíam para o origin local → 404).
      // Repõe exactamente o mesmo contrato (API_BASE + Bearer + X-Carsai-App) e
      // marca __carsaiFetchPatched para o módulo embutido NÃO voltar a instalar.
      if (!s.includes('__carsaiAppApiBase')) {
        const shim = `<script>(function(){window.__carsaiAppApiBase='${apiBase}';if(window.__carsaiFetchPatched)return;window.__carsaiFetchPatched=!0;var o=window.fetch.bind(window);window.fetch=function(i,n){var r=typeof i==='string'?i:(i instanceof URL?i.toString():(i&&i.url)||'');if(r.indexOf('/api/')===0||r==='/api'){var h=new Headers((n&&n.headers)||(i instanceof Request?i.headers:void 0)||void 0);try{var s=window.localStorage.getItem('carsai_app_session');if(s&&s.length>10&&!h.has('Authorization'))h.set('Authorization','Bearer '+s)}catch(e){}h.has('X-Carsai-App')||h.set('X-Carsai-App','1');return o(window.__carsaiAppApiBase+r,Object.assign({},n,{headers:h}))}return o(i,n)}})();</script>`
        s = s.replace(/<head([^>]*)>/i, (m) => `${m}${shim}`)
      }
      // v2.87.0: watchdog de hidratação — injetado no FIM do <head> (o shim do
      // fetch tem de ficar antes; a verificação corre às 7 s/20 s com setTimeout)
      if (!s.includes('__carsaiHydrationWatchdog')) {
        s = s.replace(/<\/head>/i, (m) => `${WATCHDOG}${m}`)
      }
      s = s.replace(/\b(src|href)="\/(?!\/)([^"]*)"/gi, (_m, at, v) => { refs++; return `${at}="./${v}"` })
      writeFileSync(p, s)
      htmlCount++
    }
  }
  walk(OUT)
  console.log(`   🔗 Assets relativos: ${htmlCount} html, ${refs} refs → ./ ; TURBOPACK_CHUNK_BASE_PATH + fetch shim + watchdog (${apiBase}) injetados`)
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

    // v2.86.2: o export da app usa WEBPACK por omissão — o bootstrap do Turbopack
    // pendura-se em silêncio no export estático (o módulo arrancador 94553 nunca
    // corre: a promise dos otherChunks nunca resolve), deixando o HTML estático
    // SEM hidratação → «app sem estilização e sem cliques». O webpack hidrata
    // correctamente no mesmo export. Força Turbopack com APP_BUNDLER=turbopack.
    const bundler = process.env.APP_BUNDLER === 'turbopack' ? ['--turbopack'] : ['--webpack']
    // v2.115: cozinha a config LOCAL (public/app-config.json) ANTES do build —
    // a app nativa arranca com Firebase/Supabase SEM rede e SEM BD
    const genCfg = spawnSync('node', [path.join(ROOT, 'scripts', 'gen-app-config.mjs')], { cwd: ROOT, env, stdio: 'inherit', shell: process.platform === 'win32' })
    if (genCfg.status !== 0) console.warn('⚠️ gen-app-config falhou — segue com o placeholder')
    const build = spawnSync('npx', ['next', 'build', ...bundler], { cwd: ROOT, env, stdio: 'inherit', shell: process.platform === 'win32' })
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

    relativizeAssets(OUT, API_BASE)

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
