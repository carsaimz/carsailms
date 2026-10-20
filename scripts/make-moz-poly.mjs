#!/usr/bin/env python3
# Gera o polígono normalizado de Moçambique (0..1000, y para baixo) a partir do
# countries.geojson (datasets/geo-countries) — DP iterativo + projecção plate carrée
# com factor cos(lat médio). Saída: src/lib/moz-map.ts (usado pelo PDF e pelo HTML).
import json, math, sys

def dp_iter(points, eps):
    # Douglas-Peucker com pilha explícita (sem recursão)
    n = len(points)
    keep = [False] * n
    keep[0] = keep[-1] = True
    stack = [(0, n - 1)]
    while stack:
        a, b = stack.pop()
        if b <= a + 1:
            continue
        ax, ay = points[a]; bx, by = points[b]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1e-12
        dmax, idx = -1.0, -1
        for i in range(a + 1, b):
            px, py = points[i]
            d = abs(dx * (ay - py) - dy * (ax - px)) / L
            if d > dmax:
                dmax, idx = d, i
        if dmax > eps:
            keep[idx] = True
            stack.append((a, idx)); stack.append((idx, b))
    return [p for p, k in zip(points, keep) if k]

src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/countries.geojson'
g = json.load(open(src))
feat = [f for f in g['features'] if f['properties'].get('ISO3166-1-Alpha-3') == 'MOZ'][0]
polys = feat['geometry']['coordinates']
main = max(polys, key=lambda p: max(len(r) for r in p))
ring = max(main, key=len)
pts = [(p[0], p[1]) for p in ring]
# 1ª passada: amostragem por passado (mantém forma) — alvo ~400 pts antes do DP
stride = max(1, len(pts) // 400)
pts = pts[::stride]
if pts[-1] == pts[0]:
    pts = pts[:-1]  # fechar antes do DP estraga a linha base (a==b → perp=0)
simp = dp_iter(pts, 0.035)
lats = [p[1] for p in simp]
latmid = (min(lats) + max(lats)) / 2
k = math.cos(math.radians(latmid))
lonmin = min(p[0] for p in simp); latmax = max(lats)
proj = [((lon - lonmin) * k, (latmax - lat)) for lon, lat in simp]
m = max(max(x for x, _ in proj), max(y for _, y in proj))
norm = [(round(x / m * 1000, 1), round(y / m * 1000, 1)) for x, y in proj]
# remove último se fechar com o primeiro
if norm[0] == norm[-1]:
    norm = norm[:-1]
print('pts finais:', len(norm))
json.dump(norm, open('/tmp/moz-norm.json', 'w'))
# preview
xs = [x for x, _ in norm]; ys = [y for _, y in norm]
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(4, 5), constrained_layout=True)
ax.fill(xs + [xs[0]], ys + [ys[0]], color='#F6E7D7')
ax.plot(xs + [xs[0]], ys + [ys[0]], color='#F2D7B8', lw=2)
ax.set_aspect('equal'); ax.axis('off')
fig.savefig('/tmp/moz-preview2.png', dpi=70)
