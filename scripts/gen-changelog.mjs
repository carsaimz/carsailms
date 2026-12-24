#!/usr/bin/env node
/**
 * 📝 Carsai Academy — Gerador de CHANGELOG bilingue / Bilingual CHANGELOG generator
 * Recolhe commits desde a última tag e antecipa uma secção no CHANGELOG.md.
 * Collects commits since the last tag and prepends a section to CHANGELOG.md.
 *
 * Uso / Usage: node scripts/gen-changelog.mjs 2.1.0
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execSync } from 'node:child_process'

const version = (process.argv[2] || '').replace(/^v/, '')
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('❌ Uso / Usage: node scripts/gen-changelog.mjs <x.y.z>')
  process.exit(1)
}

let lastTag = ''
try { lastTag = execSync('git describe --tags --abbrev=0 2>/dev/null || true', { encoding: 'utf8' }).trim() } catch {}
const range = lastTag ? `${lastTag}..HEAD` : 'HEAD'

let raw = ''
try {
  raw = execSync(`git log ${range} --pretty=format:"%s|%h|%an"`, { encoding: 'utf8' })
} catch { raw = '' }

const cats = {
  feat: { pt: 'Novas funcionalidades', en: 'Features' },
  fix: { pt: 'Correcções', en: 'Bug fixes' },
  perf: { pt: 'Performance', en: 'Performance' },
  refactor: { pt: 'Refactorizações', en: 'Refactoring' },
  docs: { pt: 'Documentação', en: 'Documentation' },
  ci: { pt: 'CI/CD & Infra', en: 'CI/CD & Infra' },
  other: { pt: 'Outros', en: 'Other' },
}
const classify = (s) => {
  const p = s.toLowerCase()
  if (p.startsWith('feat')) return 'feat'
  if (p.startsWith('fix')) return 'fix'
  if (p.startsWith('perf')) return 'perf'
  if (p.startsWith('refactor')) return 'refactor'
  if (p.startsWith('docs')) return 'docs'
  if (p.startsWith('ci') || p.startsWith('chore') || p.startsWith('build')) return 'ci'
  return 'other'
}

const commits = raw.split('\n').filter(Boolean).map((l) => {
  const [subject, hash, author] = l.split('|')
  return { subject, hash, author, cat: classify(subject) }
}).filter((c) => !/^\d+a?\b|^merge/i.test(c.subject) || true)

// evita duplicar commits de release anteriores / avoid previous release commits
const clean = commits.filter((c) => !/^chore\(release\)/i.test(c.subject))

const date = new Date().toISOString().slice(0, 10)
let section = `\n## [v${version}] — ${date}\n\n`
for (const [key, label] of Object.entries(cats)) {
  const items = clean.filter((c) => c.cat === key)
  if (!items.length) continue
  section += `### ${label.pt} / ${label.en}\n`
  for (const c of items) section += `- ${c.subject} (\`${c.hash}\` — @${c.author})\n`
  section += '\n'
}
if (!clean.length) section += `_Nenhum commit desde a última tag / No commits since last tag._\n\n`

const FILE = 'CHANGELOG.md'
const header = `# 📝 Changelog — Carsai Academy\n\nTodas as alterações notáveis deste projecto são documentadas aqui (PT/EN).\nAll notable changes to this project are documented here (PT/EN).\n\nFormato baseado em / Format based on [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).\n`

let content = existsSync(FILE) ? readFileSync(FILE, 'utf8') : header
if (!content.startsWith('# 📝 Changelog')) content = header + content
const insertAt = content.indexOf('\n## ')
content = insertAt === -1
  ? content.trimEnd() + '\n' + section
  : content.slice(0, insertAt) + section + content.slice(insertAt + 1)
writeFileSync(FILE, content)
console.log(`✅ CHANGELOG.md actualizado para v${version} (${clean.length} commits). / CHANGELOG.md updated for v${version} (${clean.length} commits).`)
