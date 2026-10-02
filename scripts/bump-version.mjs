#!/usr/bin/env node
/**
 * 📦 Carsai LMS — Version bump (bilingue / bilingual)
 * PT: Atualiza package.json + config.xml (Cordova) + desktop/package.json + rodapé com a nova versão.
 * EN: Updates package.json + config.xml (Cordova) + desktop/package.json + footer with the new version.
 * (v2.25: Capacitor foi substituído por Cordova — capacitor.config.ts já não existe)
 *
 * Uso / Usage: node scripts/bump-version.mjs 2.1.0
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const version = process.argv[2]
if (!version || !/^\d+\.\d+\.\d+$/.test(version.replace(/^v/, ''))) {
  console.error('❌ Uso / Usage: node scripts/bump-version.mjs <x.y.z>')
  process.exit(1)
}
const ver = version.replace(/^v/, '')
const touched = []

// package.json
const pkgPath = 'package.json'
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.version = ver
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
touched.push('package.json')

// config.xml (Cordova) — version + android-versionCode
if (existsSync('config.xml')) {
  let cx = readFileSync('config.xml', 'utf8')
  cx = cx.replace(/ version="[0-9.]*"/, ` version="${ver}"`)
  const parts = ver.split('.').map((n) => parseInt(n, 10))
  const vcode = parts[0] * 10000 + parts[1] * 100 + parts[2]
  cx = cx.replace(/ android-versionCode="[0-9]*"/, ` android-versionCode="${vcode}"`)
  writeFileSync('config.xml', cx)
  touched.push('config.xml')
}

// desktop/package.json (Electron/Windows)
if (existsSync('desktop/package.json')) {
  const dp = JSON.parse(readFileSync('desktop/package.json', 'utf8'))
  dp.version = ver
  writeFileSync('desktop/package.json', JSON.stringify(dp, null, 2) + '\n')
  touched.push('desktop/package.json')
}

// rodapé público (header-footer.tsx) — versão visível no site
const hfPath = 'src/components/layout/header-footer.tsx'
if (existsSync(hfPath)) {
  const hf = readFileSync(hfPath, 'utf8')
  const hfUpdated = hf.replace(/Carsai LMS v[0-9.]+/g, `Carsai LMS v${ver}`)
  writeFileSync(hfPath, hfUpdated)
  touched.push('footer')
}

// v2.82.0: src/lib/version.ts — fonte única da versão para a app (Configurações → Sobre)
const verlibPath = 'src/lib/version.ts'
if (existsSync(verlibPath)) {
  const vl = readFileSync(verlibPath, 'utf8')
  writeFileSync(verlibPath, vl.replace(/export const APP_VERSION = '[0-9.]+'/g, `export const APP_VERSION = '${ver}'`))
  touched.push('version.ts')
}

// v2.35: /api/health — versão reportada ao monitor de uptime
const healthPath = 'src/app/api/health/route.ts'
if (existsSync(healthPath)) {
  const h = readFileSync(healthPath, 'utf8')
  const hUpdated = h.replace(/const APP_VERSION = '[0-9.]+'/g, `const APP_VERSION = '${ver}'`)
  writeFileSync(healthPath, hUpdated)
  touched.push('health')
}

// sidebar pública (versão no fundo da offcanvas) — usa o mesmo literal do rodapé
console.log(`✅ Versão atualizada / Version updated: ${ver} (${touched.join(' + ')})`)
