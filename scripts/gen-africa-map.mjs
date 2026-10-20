// Carsai LMS — v2.128: gerador do contorno de ÁFRICA (silhueta do certificado).
// Fonte: Natural Earth 110m geography-regions — feature «Continent: AFRICA»
// + ilha «MADAGASCAR» (curadoria NE, sem unir países).
// Douglas-Peucker 0.35° ( continent shape is smooth; 110m mainland = 2069 pts
// para um papel), plate carrée com cos(lat médio), y para baixo, máx 1000.
// Saída: src/lib/africa-map.ts (AFRICA_W/H, AFRICA_POLYGONS, MOZ_IN_AFRICA).
import fs from 'node:fs'

const gj = JSON.parse(fs.readFileSync('/tmp/ne110_regions.geojson', 'utf8'))
const afr = gj.features.find(f => f.properties.NAME === 'AFRICA' && f.properties.FEATURECLA === 'Continent')
const mad = gj.features.find(f => f.properties.NAME === 'MADAGASCAR')
if (!afr || !mad) { console.error('features não encontradas'); process.exit(1) }

function dp(pts, eps) {
  if (pts.length <= 4) return pts
  const keep = new Array(pts.length).fill(false)
  keep[0] = keep[pts.length - 1] = true
  const stack = [[0, pts.length - 1]]
  while (stack.length) {
    const [a, b] = stack.pop()
    const [ax, ay] = pts[a], [bx, by] = pts[b]
    const dx = bx - ax, dy = by - ay
    const len2 = dx * dx + dy * dy || 1e-12
    let imax = -1, dmax = 0
    for (let i = a + 1; i < b; i++) {
      const t = ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len2
      const px = ax + t * dx, py = ay + t * dy
      const d = Math.hypot(pts[i][0] - px, pts[i][1] - py)
      if (d > dmax) { dmax = d; imax = i }
    }
    if (dmax > eps && imax > 0) { keep[imax] = true; stack.push([a, imax], [imax, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
function area(ring) {
  let a = 0
  for (let i = 0; i < ring.length - 1; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1]
  return a / 2
}

// anéis exteriores (continente + madagascar), ordenados por área
const rings = []
for (const poly of afr.geometry.coordinates) rings.push({ src: 'AFR', ring: poly[0] })
for (const poly of mad.geometry.coordinates) rings.push({ src: 'MAD', ring: poly[0] })
const outer = rings
  .map(r => ({ ...r, ring: r.ring.map(([x, y]) => [x, y]) }))
  .map(r => ({ ...r, a: Math.abs(area(r.ring)) }))
  .sort((p, q) => q.a - p.a)
console.log('anéis exteriores:', outer.length, '| maiores:', outer.slice(0, 4).map(r => `${r.src}:${r.ring.length}pts/${r.a.toFixed(1)}°²`).join(' '))

// mantém continente + ilhas ≥ 0.9°² (Madagascar ~58°²; ilhéus fora)
const KEPT = outer.filter(r => r.a > 0.9).map(r => ({ ...r, ring: dp(r.ring, 0.35) }))
console.log('mantidos:', KEPT.length, '| pontos após DP:', KEPT.reduce((s, r) => s + r.ring.length, 0))

let lonMin = 180, lonMax = -180, latMin = 90, latMax = -90
for (const r of KEPT) for (const [x, y] of r.ring) {
  lonMin = Math.min(lonMin, x); lonMax = Math.max(lonMax, x)
  latMin = Math.min(latMin, y); latMax = Math.max(latMax, y)
}
const latMid = (latMin + latMax) / 2
const cosM = Math.cos(latMid * Math.PI / 180)
const wDeg = (lonMax - lonMin) * cosM, hDeg = latMax - latMin
const S = 1000 / Math.max(wDeg, hDeg)
const NX = (lon) => +(((lon - lonMin) * cosM * S)).toFixed(1)
const NY = (lat) => +(((latMax - lat) * S)).toFixed(1)
const AW = +(wDeg * S).toFixed(1), AH = +(hDeg * S).toFixed(1)
console.log('bbox:', lonMin.toFixed(2), lonMax.toFixed(2), '|', latMin.toFixed(2), latMax.toFixed(2), '| espaço:', AW, '×', AH)

const polys = KEPT.map(r => r.ring.map(([lon, lat]) => [NX(lon), NY(lat)]))
const pts = polys.reduce((s, p) => s + p.length, 0)
// Moçambique em ÁFRICA: centro do país ≈ (35.53E, −18.66S)
const MOZ = [NX(35.53), NY(-18.66)]

const out = `// Carsai LMS — v2.128: MAPA DE ÁFRICA (contorno normalizado) — complemento
// do mapa de Moçambique no papel do certificado (dono: «já que um lado tem
// mapa de Moçambique, outro lado coloque o de África»).
// fonte: Natural Earth 110m geography-regions — «Continent: AFRICA» + ilha
// MADAGASCAR → Douglas-Peucker 0.35° → plate carrée com cos(lat médio),
// escala máx = 1000 (y para baixo). Usado PELO PDF (certificate-pdf.ts) e
// pelo cartão HTML (cert-signatures.tsx).
// MOZ_IN_AFRICA: posição de Moçambique no mesmo espaço (estrela dourada).
export const AFRICA_W = ${AW}
export const AFRICA_H = ${AH}
export const AFRICA_POLYGONS: [number, number][][] = [
${polys.map(p => '  [' + p.map(([x, y]) => `[${x},${y}]`).join(',') + '],').join('\n')}
]
export const MOZ_IN_AFRICA: [number, number] = [${MOZ[0]}, ${MOZ[1]}]
`
fs.writeFileSync('src/lib/africa-map.ts', out)
console.log(`OK src/lib/africa-map.ts — ${polys.length} silhuetas, ${pts} pontos, MOZ em ${MOZ[0]},${MOZ[1]}`)
