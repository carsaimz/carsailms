#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Carsai LMS — Marca a tag da versão actual e envia-a (v2.38)
// ─────────────────────────────────────────────────────────────────────────────
// Pedido do dono: "Após pushes, fazer tag (versão) para acionar workflows de
// build." — a tag v*.*.* dispara android-build e build-and-release no GitHub.
//
// USO:
//   node scripts/tag-release.mjs            # tag v<pacote.version> + push
//   node scripts/tag-release.mjs --dry      # só mostra o que faria
// ─────────────────────────────────────────────────────────────────────────────
import { readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dry = process.argv.includes('--dry')

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const version = pkg.version
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error(`Versão inválida no package.json: "${version}"`)
  process.exit(1)
}
const tag = `v${version}`

const sh = (cmd) => execSync(cmd, { cwd: root, encoding: 'utf8' }).trim()

const existing = (() => { try { return sh(`git rev-parse -q --verify refs/tags/${tag}`) } catch { return '' } })()
if (existing && !dry) {
  console.log(`↷ tag ${tag} já existe — nada a fazer`)
  process.exit(0)
}

const dirty = sh('git status --porcelain')
if (dirty) console.log('⚠️  Há alterações por commitar — a tag aponta para o último commit feito push.')

const head = sh('git rev-parse --short HEAD')
console.log(`🏷️  ${tag} → ${head}${dry ? ' (dry-run)' : ''}`)
if (dry) process.exit(0)

sh(`git tag -f ${tag} -m "Carsai LMS ${tag}"`)
sh(`git push origin ${tag} --force`)
console.log(`✅ Tag ${tag} enviada — workflows de build (android-build, build-and-release) acionados.`)
console.log('   Acompanha em: https://github.com/' + (() => {
  try { return sh('git remote get-url origin').replace(/.*github\.com[:/]/, '').replace(/\.git$/, '') } catch { return '<org>/<repo>' }
})() + '/actions')
