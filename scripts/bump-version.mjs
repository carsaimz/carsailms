#!/usr/bin/env node
/**
 * 📦 Carsai LMS — Version bump (bilingue / bilingual)
 * PT: Atualiza package.json + capacitor.config.ts (Capacitor/Android) +
 *     desktop/package.json + rodapé com a nova versão.
 * EN: Updates package.json + capacitor.config.ts (Capacitor/Android) +
 *     desktop/package.json + footer with the new version.
 * (v2.87.0: Cordova foi substituído por Capacitor — config.xml removido; o
 *  versionCode do Android é calculado no workflow a partir da versão.)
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

// capacitor.config.ts (Capacitor/Android) — version informativa
if (existsSync('capacitor.config.ts')) {
  let cc = readFileSync('capacitor.config.ts', 'utf8')
  cc = cc.replace(/ version: '[0-9.]*'/, ` version: '${ver}'`)
  writeFileSync('capacitor.config.ts', cc)
  touched.push('capacitor.config.ts')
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
