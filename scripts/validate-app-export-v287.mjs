#!/usr/bin/env node
/** v2.87.0 — valida o artefacto do export (.app-export-wp): watchdog sintaticamente
 *  correcto, fetch shim, chunk base, refs relativas, stylesheets e sem refs absolutas */
import { readFileSync, readdirSync, statSync, writeFileSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const DIR = process.argv[2] || '.app-export-wp'
const html = readFileSync(path.join(DIR, 'index.html'), 'utf8')
const ok = (name, cond) => {
  console.log(`${cond ? '✅' : '❌'} ${name}`)
  if (!cond) process.exitCode = 1
}

// 1. watchdog presente e sintaticamente válido
const m = html.match(/<script>\s*\(function\(\)\{\s*if\(window\.__carsaiHydrationWatchdog[\s\S]*?\}\)\(\);<\/script>/)
ok('watchdog injetado no index.html', !!m)
if (m) {
  const js = m[0].replace(/^<script>/, '').replace(/<\/script>$/, '')
  writeFileSync('/tmp/carsai-watchdog-check.js', js)
  const chk = spawnSync('node', ['--check', '/tmp/carsai-watchdog-check.js'])
  ok('watchdog: sintaxe JS válida (node --check)', chk.status === 0)
  if (chk.status !== 0) console.error(chk.stderr.toString())
}
ok('watchdog: marcador __carsaiHydrationWatchdog', html.includes('__carsaiHydrationWatchdog'))
ok('watchdog: botão «Abrir versão web»', html.includes('Abrir vers\u00e3o web'))
ok('watchdog: POST /api/errors', html.includes("'/api/errors'"))

// 2. fetch shim + chunk base
ok('fetch shim (API_BASE + Bearer)', html.includes('__carsaiAppApiBase'))
ok('TURBOPACK_CHUNK_BASE_PATH absoluto', html.includes('TURBOPACK_CHUNK_BASE_PATH'))
ok('shim antes do watchdog (ordem head)', html.indexOf('__carsaiAppApiBase') < html.indexOf('__carsaiHydrationWatchdog'))

// 3. refs relativas — zero (src|href)="/_next absolutos no html raiz
const absRefs = (html.match(/\b(src|href)="\/_next/g) || []).length
ok(`0 refs absolutas /_next no index.html (tem ${absRefs})`, absRefs === 0)

// 4. stylesheets ligados de forma relativa
const css = (html.match(/href="\.\/[^"]*\.css"/g) || []).length
ok(`stylesheets relativos no index.html (${css})`, css > 0)

// 5. verifica TODOS os html do export ( watchdog em todos os pontos de entrada)
let pages = 0, withWatchdog = 0
const walk = (d) => {
  for (const n of readdirSync(d)) {
    const p = path.join(d, n)
    if (statSync(p).isDirectory()) walk(p)
    else if (p.endsWith('.html')) {
      pages++
      if (readFileSync(p, 'utf8').includes('__carsaiHydrationWatchdog')) withWatchdog++
    }
  }
}
walk(DIR)
ok(`watchdog em todas as páginas (${withWatchdog}/${pages})`, pages > 0 && withWatchdog === pages)

rmSync('/tmp/carsai-watchdog-check.js', { force: true })
console.log(process.exitCode ? '❌ VALIDAÇÃO FALHOU' : '✅ VALIDAÇÃO COMPLETA')
