#!/usr/bin/env node
/**
 * 📦 Carsai LMS — Version bump (bilingue)
 * Atualiza package.json + capacitor.config.ts com a nova versão.
 * Updates package.json + capacitor.config.ts with the new version.
 *
 * Uso / Usage: node scripts/bump-version.mjs 2.1.0
 */
import { readFileSync, writeFileSync } from 'node:fs'

const version = process.argv[2]
if (!version || !/^\d+\.\d+\.\d+$/.test(version.replace(/^v/, ''))) {
  console.error('❌ Uso / Usage: node scripts/bump-version.mjs <x.y.z>')
  process.exit(1)
}
const ver = version.replace(/^v/, '')

// package.json
const pkgPath = 'package.json'
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
pkg.version = ver
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')

// capacitor.config.ts
const capPath = 'capacitor.config.ts'
const cap = readFileSync(capPath, 'utf8')
const capUpdated = cap.replace(/version:\s*'[^']*'/, `version: '${ver}'`)
writeFileSync(capPath, capUpdated)

console.log(`✅ Versão atualizada / Version updated: ${ver} (package.json + capacitor.config.ts)`)
