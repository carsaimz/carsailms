#!/usr/bin/env node
/**
 * 🤖 CarsaiBot — Bot de análise de código da Carsai Academy (bilingue PT/EN)
 * 🤖 CarsaiBot — Carsai Academy code-analysis bot (bilingual PT/EN)
 *
 * Uso / Usage:
 *   node scripts/carsai-bot.mjs          # relatório no terminal / terminal report
 *   node scripts/carsai-bot.mjs --md     # saída Markdown (para GitHub Actions summary)
 *   node scripts/carsai-bot.mjs --json   # saída JSON
 *   node scripts/carsai-bot.mjs --strict # exit 1 se houver achados críticos / exit 1 on critical findings
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, extname } from 'node:path'

const ROOT = process.cwd()
const MD = process.argv.includes('--md')
const JSON_OUT = process.argv.includes('--json')
const STRICT = process.argv.includes('--strict')

const SCAN_DIRS = ['src', 'scripts', 'supabase', 'capacitor']
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.css', '.sql'])
const SKIP_DIRS = new Set(['node_modules', '.next', 'android', 'dist', 'build', 'coverage', '.git', 'public'])

const SECRET_PATTERNS = [
  { re: /sk-[a-zA-Z0-9]{20,}/, name: 'OpenAI-style API key', pt: 'Chave de API estilo OpenAI', en: 'OpenAI-style API key' },
  { re: /gh[pousr]_[A-Za-z0-9]{30,}/, name: 'GitHub token', pt: 'Token do GitHub', en: 'GitHub token' },
  { re: /AKIA[0-9A-Z]{16}/, name: 'AWS access key', pt: 'Chave de acesso AWS', en: 'AWS access key' },
  { re: /AIza[0-9A-Za-z\-_]{30,}/, name: 'Google/Firebase key', pt: 'Chave Google/Firebase', en: 'Google/Firebase key' },
  { re: /xox[baprs]-[A-Za-z0-9\-]{10,}/, name: 'Slack token', pt: 'Token Slack', en: 'Slack token' },
  { re: /(?:service_role|SUPABASE_SERVICE_ROLE_KEY)\s*[:=]\s*['"]eyJ[A-Za-z0-9\-_.]{20,}['"]/, name: 'Hardcoded Supabase service role', pt: 'Service role Supabase em código', en: 'Hardcoded Supabase service role' },
  { re: /(?:password|passwd|secret)\s*[:=]\s*['"][^'"]{8,}['"]/i, name: 'Hardcoded password/secret literal', pt: 'Palavra-passe/segredo em texto', en: 'Hardcoded password/secret literal' },
]

const findings = { security: [], quality: [], a11y: [], style: [], info: [] }
const stats = { files: 0, lines: 0, byExt: {}, largest: [] }
const todos = []
const consoleLogs = []
const anys = []
const dangerously = []
const evals = []
const debuggers = []
const httpLinks = []
const bigFiles = []

function walk(dir) {
  let entries
  try { entries = readdirSync(dir) } catch { return }
  for (const entry of entries) {
    const full = join(dir, entry)
    let st
    try { st = statSync(full) } catch { continue }
    if (st.isDirectory()) { if (!SKIP_DIRS.has(entry) && !entry.startsWith('.')) walk(full) }
    else if (EXTS.has(extname(entry))) scanFile(full, st.size)
  }
}

function scanFile(path, size) {
  const rel = relative(ROOT, path).replaceAll('\\', '/')
  // ignora o próprio bot no auto-scan (falsos positivos) / skip the bot itself (false positives)
  if (rel === 'scripts/carsai-bot.mjs') return
  let content
  try { content = readFileSync(path, 'utf8') } catch { return }
  const lines = content.split('\n')
  stats.files++
  const ext = extname(path) || 'other'
  stats.byExt[ext] = (stats.byExt[ext] || 0) + lines.length
  stats.lines += lines.length
  if (lines.length > 800) bigFiles.push({ rel, lines: lines.length })

  lines.forEach((line, i) => {
    const n = i + 1
    const noComment = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '')

    // contexto: linha actual + 3 anteriores contêm "demo" (ex.: lista demoAccounts)
    // context: current + previous 3 lines contain "demo" (e.g. demoAccounts list)
    const ctx = lines.slice(Math.max(0, i - 3), i + 1).join(' ')
    const isDemoLine = /demo|dummy|example|placeholder|test123|xxxx|<[^>]*>|\$\{/i.test(ctx)
    // 1) Segurança / Security
    for (const p of SECRET_PATTERNS) {
      // ignora casos didácticos e contas demo intencionais / ignore dummy values and intentional demo accounts
      if (isDemoLine) continue
      if (p.re.test(noComment)) findings.security.push({ file: rel, line: n, rule: p })
    }
    if (!isDemoLine && /\beval\s*\(|new Function\s*\(/.test(noComment)) evals.push({ rel, n })
    if (/http:\/\/(?!localhost|127\.0\.0\.1)/.test(noComment)) httpLinks.push({ rel, n })

    // 2) Qualidade / Quality
    if (/\b(TODO|FIXME|HACK|XXX)\b/.test(line)) todos.push({ rel, n, tag: line.match(/\b(TODO|FIXME|HACK|XXX)\b/)[1] })
    if (/console\.log\(/.test(noComment) && !rel.includes('scripts/')) consoleLogs.push({ rel, n })
    if (/:\s*any\b/.test(noComment) && (ext === '.ts' || ext === '.tsx')) anys.push({ rel, n })

    // 3) Acessibilidade / Accessibility
    if (/<img(?![^>]*\balt=)[^>]*>/.test(noComment)) findings.a11y.push({ file: rel, line: n, rule: { name: 'img sem alt / img without alt' } })
    if (/<div[^>]*onClick(?!.*(role=|aria-| onKeyDown|onKeyUp))/i.test(noComment)) findings.a11y.push({ file: rel, line: n, rule: { name: 'div clicável sem role/aria / clickable div without role/aria' } })

    // 4) Estilo / Style
    if (/dangerouslySetInnerHTML/.test(noComment)) dangerously.push({ rel, n })
    if (/^\s*debugger\b/.test(line)) debuggers.push({ rel, n })
  })
}

SCAN_DIRS.forEach((d) => walk(join(ROOT, d)))

// ---------- Score ----------
let score = 100
score -= Math.min(40, findings.security.length * 10)      // crítico / critical
score -= Math.min(15, evals.length * 5)
score -= Math.min(10, findings.a11y.length)
score -= Math.min(8, bigFiles.length * 2)
score -= Math.min(8, Math.floor(consoleLogs.length / 5))
score -= Math.min(5, Math.floor(todos.length / 5))
score -= Math.min(5, Math.floor(anys.length / 10))
score -= Math.min(4, httpLinks.length)
score = Math.max(0, Math.round(score))
const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D'
const critical = findings.security.length + evals.length + debuggers.length

// ---------- Saída / Output ----------
const t = (pt, en) => (MD ? '' : '')
const T = {
  title: ['🤖 CarsaiBot — Relatório de Análise de Código', '🤖 CarsaiBot — Code Analysis Report'],
  score: ['Pontuação', 'Score'],
  files: ['Ficheiros', 'Files'],
  lines: ['Linhas', 'Lines'],
  security: ['🔒 Segurança (crítico)', '🔒 Security (critical)'],
  quality: ['🧹 Qualidade', '🧹 Quality'],
  a11y: ['♿ Acessibilidade', '♿ Accessibility'],
  style: ['🎨 Estilo', '🎨 Style'],
  none: ['Nenhum achado. Excelente! ✅', 'No findings. Excellent! ✅'],
  todos: ['Tarefas pendentes (TODO/FIXME)', 'Pending tasks (TODO/FIXME)'],
  consoleLogs: ['console.log em src/', 'console.log in src/'],
  anys: ['Uso de "any" (TypeScript)', 'Usage of "any" (TypeScript)'],
  dangerously: ['dangerouslySetInnerHTML (rever XSS)', 'dangerouslySetInnerHTML (review XSS)'],
  evals: ['eval()/new Function() (proibido)', 'eval()/new Function() (forbidden)'],
  debuggers: ['debugger statements', 'debugger statements'],
  httpLinks: ['Links http:// (usar https://)', 'http:// links (use https://)'],
  bigFiles: ['Ficheiros grandes (>800 linhas)', 'Large files (>800 lines)'],
  rules: ['Regra', 'Rule'],
  where: ['Local', 'Location'],
  total: ['Total', 'Total'],
  footer: ['Gerado automaticamente pelo CarsaiBot 🤖 — não responda a este relatório.', 'Generated automatically by CarsaiBot 🤖 — do not reply to this report.'],
}

const list = (arr, fmt) => (arr.length ? arr.slice(0, 20).map(fmt).join('\n') : `- ${t(...T.none)}${MD ? '' : ''}`)

let md = ''
let txt = ''
const head = (pt, en) => { md += `\n## ${pt}\n\n${en ? `_${en}_\n` : ''}` }

if (MD) {
  md += `# ${T.title[0]}\n# ${T.title[1]}\n`
  md += `\n> **${T.score[0]} / ${T.score[1]}: \`${score}/100\` — Nota/Grade: **${grade}**  |  Crítico/Critical: ${critical}\n`
  md += `\n| ${T.files[0]} / Files | ${T.lines[0]} / Lines | ${T.score[0]} / Score |\n|---|---|---|\n| ${stats.files} | ${stats.lines} | ${score}/100 (${grade}) |\n`

  md += `\n## ${T.security[0]} / ${T.security[1]}\n`
  md += findings.security.length
    ? findings.security.slice(0, 20).map((f) => `- ⚠️ \`${f.file}:${f.line}\` — ${f.rule.name}`).join('\n') + (findings.security.length > 20 ? `\n- … +${findings.security.length - 20}` : '')
    : `- ${T.none[0]}\n- ${T.none[1]}`

  md += `\n\n## ${T.evals[0]} / ${T.evals[1]}\n`
  md += evals.length ? evals.slice(0, 10).map((e) => `- ⚠️ \`${e.rel}:${e.n}\``).join('\n') : `- ${T.none[0]}\n- ${T.none[1]}`

  md += `\n\n## ${T.debuggers[0]} / ${T.debuggers[1]}\n`
  md += debuggers.length ? debuggers.slice(0, 10).map((e) => `- \`${e.rel}:${e.n}\``).join('\n') : `- ${T.none[0]}\n- ${T.none[1]}`

  md += `\n\n## ${T.a11y[0]} / ${T.a11y[1]}\n`
  md += findings.a11y.length
    ? findings.a11y.slice(0, 15).map((f) => `- \`${f.file}:${f.line}\` — ${f.rule.name}`).join('\n') + (findings.a11y.length > 15 ? `\n- … +${findings.a11y.length - 15}` : '')
    : `- ${T.none[0]}\n- ${T.none[1]}`

  md += `\n\n## ${T.quality[0]} / ${T.quality[1]}\n`
  md += `- ${T.todos[0]} / ${T.todos[1]}: **${todos.length}**\n`
  md += `- ${T.consoleLogs[0]} / ${T.consoleLogs[1]}: **${consoleLogs.length}**\n`
  md += `- ${T.anys[0]} / ${T.anys[1]}: **${anys.length}**\n`
  md += `- ${T.bigFiles[0]} / ${T.bigFiles[1]}: **${bigFiles.length}**${bigFiles.length ? ' → ' + bigFiles.slice(0, 5).map((b) => `\`${b.rel}\` (${b.lines})`).join(', ') : ''}\n`

  md += `\n## ${T.style[0]} / ${T.style[1]}\n`
  md += `- ${T.dangerously[0]} / ${T.dangerously[1]}: **${dangerously.length}**\n`
  md += `- ${T.httpLinks[0]} / ${T.httpLinks[1]}: **${httpLinks.length}**\n`

  md += `\n---\n_${T.footer[0]}_\n_${T.footer[1]}_\n`
  console.log(md)
} else if (JSON_OUT) {
  console.log(JSON.stringify({ score, grade, critical, stats, todos, consoleLogs, anys, dangerously, evals, debuggers, httpLinks, bigFiles, findings }, null, 2))
} else {
  txt += `${T.title[0]}\n${T.title[1]}\n${'='.repeat(50)}\n`
  txt += `${T.score[0]}/${T.score[1]}: ${score}/100 (${grade}) · ${T.files[0]}/${T.files[1]}: ${stats.files} · ${T.lines[0]}/${T.lines[1]}: ${stats.lines}\n`
  txt += `\n${T.security[0]} / ${T.security[1]}: ${findings.security.length}\n`
  txt += findings.security.slice(0, 10).map((f) => `  ⚠️ ${f.file}:${f.line} — ${f.rule.name}`).join('\n')
  txt += findings.security.length > 10 ? `\n  … +${findings.security.length - 10}` : ''
  txt += `\n\n${T.evals[0]} / ${T.evals[1]}: ${evals.length}\n${T.debuggers[0]} / ${T.debuggers[1]}: ${debuggers.length}\n`
  txt += `${T.a11y[0]} / ${T.a11y[1]}: ${findings.a11y.length}\n`
  findings.a11y.slice(0, 10).forEach((f) => { txt += `  ${f.file}:${f.line} — ${f.rule.name}\n` })
  txt += `\n${T.todos[0]} / ${T.todos[1]}: ${todos.length}\n`
  todos.slice(0, 10).forEach((x) => { txt += `  ${x.rel}:${x.n} [${x.tag}]\n` })
  txt += `\n${T.consoleLogs[0]} / ${T.consoleLogs[1]}: ${consoleLogs.length}\n`
  txt += `${T.anys[0]} / ${T.anys[1]}: ${anys.length}\n`
  txt += `${T.dangerously[0]} / ${T.dangerously[1]}: ${dangerously.length}\n`
  txt += `${T.httpLinks[0]} / ${T.httpLinks[1]}: ${httpLinks.length}\n`
  txt += `${T.bigFiles[0]} / ${T.bigFiles[1]}: ${bigFiles.length}\n`
  console.log(txt)
}

if (STRICT && critical > 0) {
  console.error(`\n❌ ${critical} achado(s) crítico(s) — falhar o build. / ${critical} critical finding(s) — failing build.`)
  process.exit(1)
}
