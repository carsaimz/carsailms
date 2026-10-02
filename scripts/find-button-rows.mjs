// v2.76.2 — deteta contentores flex (com gap) que contêm ≥2 <Button lado a lado
// e ainda NÃO têm flex-wrap/flex-col → candidatos a receber flex-wrap.
// Exclusões: overflow-x-auto (carrosséis), hidden (invisível no mobile),
// fileiras onde TODOS os botões são size="icon" (cabem sempre — exceção do dono), w-max.
import fs from 'fs'
import path from 'path'

const ROOT = '/home/z/my-project/src'
const files = []
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (e.name.endsWith('.tsx')) files.push(p)
  }
}
walk(ROOT)

const out = []
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i]
    if (!/^\s*</.test(L)) continue // linha de abertura de elemento
    if (/^\s*<Button/.test(L)) continue // o próprio botão não é contentor
    const cm = L.match(/className="([^"]*)"/)
    if (!cm) continue // só strings simples (template literals ficam de fora)
    const cls = cm[1]
    if (!/(^|\s)flex(\s|$)/.test(cls)) continue
    if (!/gap-/.test(cls)) continue
    if (/flex-wrap|flex-col|grid|overflow-x-auto|overflow-auto|w-max|(^|\s)hidden(\s|$)/.test(cls)) continue
    const baseIndent = L.match(/^\s*/)[0].length
    // bloco = linhas seguintes com indentação maior
    let block = L
    for (let j = i + 1; j < lines.length; j++) {
      const s = lines[j]
      if (s.trim() === '') { block += '\n' + s; continue }
      if (s.match(/^\s*/)[0].length <= baseIndent) break
      block += '\n' + s
    }
    const btns = (block.match(/<Button[\s>]/g) || []).length
    if (btns < 2) continue
    // exceção do dono: fileiras só de botões-ícone cabem sempre no mobile
    const iconOnly = (block.match(/<Button[\s>]/g) || []).length === (block.match(/size="icon"/g) || []).length
    if (iconOnly) continue
    out.push({ file: f.replace('/home/z/my-project/', ''), line: i + 1, cls, btns })
  }
}
console.log('TOTAL:', out.length)
for (const o of out) console.log(`${o.file}:${o.line}\t${o.btns}btn\t"${o.cls}"`)
