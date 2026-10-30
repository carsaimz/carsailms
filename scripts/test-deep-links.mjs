// v2.158 (CZ): testes do parseDeepLink — https de produção + regressão dos esquemas
// Corre com: node scripts/test-deep-links.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'carsai-dl-'))
// só o parse é testado: corta o installDeepLinkHandler (importa @/store/app —
// alias do bundler, indisponível fora do Next) e substitui o import app-shell
const raw = readFileSync('src/lib/deep-links.ts', 'utf8')
const cut = raw.indexOf('export async function installDeepLinkHandler')
const trimmed = cut > 0 ? raw.slice(0, cut) : raw
const src = join(dir, 'deep-links.ts')
writeFileSync(src, trimmed.replace("import { APP_BUNDLE } from './app-shell'", 'const APP_BUNDLE = false'))
execSync(`npx tsc "${src}" --outDir "${dir}" --module esnext --target es2020 --moduleResolution node --skipLibCheck`, { cwd: process.cwd(), stdio: 'pipe' })

const { parseDeepLink } = await import(`file://${join(dir, 'deep-links.js')}`)

let pass = 0, fail = 0
const ok = (label, cond) => { if (cond) { pass++ } else { fail++; console.error(`FAIL: ${label}`) } }

// ── CZ: https de produção ──
ok('https course slug', parseDeepLink('https://carsailms.vercel.app/course/minha-aula') === 'course/minha-aula')
ok('https com query', parseDeepLink('https://carsailms.vercel.app/course/x?id=1&ref=ABC') === 'course/x?id=1&ref=ABC')
ok('https www', parseDeepLink('https://www.carsailms.vercel.app/courses') === 'courses')
ok('https barra dupla path', parseDeepLink('https://carsailms.vercel.app//courses') === 'courses')
ok('https raiz nua → null', parseDeepLink('https://carsailms.vercel.app') === null)
ok('https raiz slash → null', parseDeepLink('https://carsailms.vercel.app/') === null)
ok('fallback aninhado ?link=', parseDeepLink('https://carsailms.vercel.app/?link=carsailms%3A%2F%2Fcourse%2Fx') === 'course/x')
ok('fallback aninhado ?open=', parseDeepLink('https://carsailms.vercel.app/?open=carsailms://student/messages') === 'student/messages')
// segurança: origens estranhas NUNCA passam
ok('https evil → null', parseDeepLink('https://evil.com/course/x') === null)
ok('http evil → null', parseDeepLink('http://evil.com/x') === null)
ok('https evil subdomínio → null', parseDeepLink('https://carsailms.vercel.app.evil.com/x') === null)
ok('https caminho escape .. → null', parseDeepLink('https://carsailms.vercel.app/../admin') === null)
ok('https path :// → null', parseDeepLink('https://carsailms.vercel.app/x://y') === null)
ok('https hash ignorado', parseDeepLink('https://carsailms.vercel.app/courses#frag') === 'courses')

// ── regressão: esquemas originais ──
ok('carsailms course', parseDeepLink('carsailms://course/aula-1') === 'course/aula-1')
ok('carsailms query', parseDeepLink('carsailms://course/x?id=1') === 'course/x?id=1')
ok('carsailms open?route', parseDeepLink('carsailms://open?route=student%2Fmessages') === 'student/messages')
ok('web+carsailms', parseDeepLink('web+carsailms://ranking') === 'ranking')
ok('null → null', parseDeepLink(null) === null)
ok('vazio → null', parseDeepLink('') === null)
ok('esquema estranho → null', parseDeepLink('javascript:alert(1)') === null)
ok('duplo slash → null', parseDeepLink('carsailms:////evil.com') === null)
ok('pontinhos → null', parseDeepLink('carsailms://..%2fadmin') === null)

console.log(`deep-links: ${pass} ok, ${fail} fail`)
rmSync(dir, { recursive: true, force: true })
process.exit(fail ? 1 : 0)
