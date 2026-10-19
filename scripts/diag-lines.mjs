// Find long BEZIER/M-L segments (any op) in cert PDF content stream
import { readFileSync } from 'node:fs'
const raw = readFileSync('/home/z/my-project/scripts/.test-cert.pdf', 'latin1')
const m = raw.match(/stream\r?\n([\s\S]*?)endstream/g)
let all = ''
for (const s of m) {
  const body = s.slice(s.indexOf('stream') + 7, s.lastIndexOf('endstream'))
  if (body.includes(' RG ')) all += body + '\n'
}
let cur = null
for (const line of all.split('\n')) {
  const mm = line.match(/^(-?[\d.]+) (-?[\d.]+) m (.+)$/)
  if (mm) { cur = { x: +mm[1], y: +mm[2] }; continue }
  if (!cur) continue
  // curve segments: ... c1x c1y c2x c2y x y c
  if (/ c$/.test(line)) {
    const parts = line.slice(0, -2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < parts.length; i += 6) {
      const [c1x, c1y, c2x, c2y, x, y] = parts.slice(i, i + 6)
      const d = Math.hypot(x - cur.x, y - cur.y)
      if (d > 90) console.log(`LONG-C ${d.toFixed(0)}pt (${cur.x.toFixed(0)},${cur.y.toFixed(0)}) c1(${c1x.toFixed(0)},${c1y.toFixed(0)}) c2(${c2x.toFixed(0)},${c2y.toFixed(0)}) -> (${x.toFixed(0)},${y.toFixed(0)})`)
      cur.x = x; cur.y = y
    }
    continue
  }
  if (/ l$/.test(line)) {
    const parts = line.slice(0, -2).trim().split(/\s+/).map(Number)
    for (let i = 0; i < parts.length; i += 2) {
      const [x, y] = [parts[i], parts[i + 1]]
      const d = Math.hypot(x - cur.x, y - cur.y)
      if (d > 90) console.log(`LONG-L ${d.toFixed(0)}pt (${cur.x.toFixed(0)},${cur.y.toFixed(0)}) -> (${x.toFixed(0)},${y.toFixed(0)})`)
      cur.x = x; cur.y = y
    }
  }
}
