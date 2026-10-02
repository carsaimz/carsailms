// v2.76.2 — aplica flex-wrap às fileiras de botões detetadas por find-button-rows.mjs
// (no telemóvel, botões que não cabem lado a lado passam para a linha seguinte —
//  quando cabem, ficam lado a lado: exceção pedida pelo dono; no desktop nada muda)
// Exclusões: header h-16 de altura fixa (área logada) — quebra de linha aí cortaria o conteúdo.
import fs from 'fs'

const ROOT = '/home/z/my-project/'
const EXCLUDE = new Set([
  'src/components/layout/area-shell.tsx:219', // h-16 fixo + botões-ícone (cabem sempre)
  'src/components/layout/area-shell.tsx:234', // grupo de ações do header (ícones)
])

// executa o detetor como subprocesso para não duplicar a lógica
const { execSync } = await import('child_process')
const out = execSync('node /home/z/my-project/scripts/find-button-rows.mjs', { encoding: 'utf8' })
const targets = out.split('\n').slice(1).filter(Boolean).map((l) => {
  const [pos] = l.split('\t')
  const [file, line] = pos.split(':')
  return { file, line: Number(line) }
})

let applied = 0, skipped = 0
const byFile = new Map()
for (const t of targets) {
  const key = `${t.file}:${t.line}`
  if (EXCLUDE.has(key)) { skipped++; console.log('EXCLUÍDO', key); continue }
  if (!byFile.has(t.file)) byFile.set(t.file, [])
  byFile.get(t.file).push(t.line)
}

for (const [file, linesNo] of byFile) {
  const p = ROOT + file
  const lines = fs.readFileSync(p, 'utf8').split('\n')
  for (const n of linesNo) {
    const before = lines[n - 1]
    if (!/className="[^"]*"/.test(before)) { console.log('AVISO: padrão ausente', file, n); continue }
    lines[n - 1] = before.replace(/className="([^"]*)"/, 'className="$1 flex-wrap"')
    applied++
  }
  fs.writeFileSync(p, lines.join('\n'))
  console.log('OK', file, '(' + linesNo.length + ' linhas)')
}
console.log(`\nAPLICADO: ${applied} | EXCLUÍDO: ${skipped}`)
