// Diff stroke ops between two PDFs to isolate the medallion-introduced ops
import { readFileSync } from 'node:fs'
function streamOf(p) {
  const raw = readFileSync(p, 'latin1')
  const m = raw.match(/stream\r?\n([\s\S]*?)endstream/g) || []
  let all = ''
  for (const s of m) {
    const body = s.slice(s.indexOf('stream') + 7, s.lastIndexOf('endstream'))
    if (body.includes(' RG ') || body.includes(' rg ')) all += body + '\n'
  }
  return all.split('\n')
}
const a = streamOf('/tmp/clean.pdf')   // variant C (guilloche only)
const b = streamOf('/tmp/cert-variant.pdf') // variant E (medallions)
console.log('ops clean:', a.length, 'with-medallion:', b.length)
// ops present in b but not in a (exact line match)
const setA = new Set(a)
const only = b.filter((l) => !setA.has(l))
console.log('unique to medallion variant:', only.length)
for (const l of only.slice(0, 80)) console.log(l.slice(0, 160))
