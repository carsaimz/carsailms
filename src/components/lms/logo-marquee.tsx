// Carsai Academy — v2.38: Slider (marquee) de logotipos · v2.45: grelha fixa
// Usado no herói (colaboradores, ao lado da linha divisória) e antes do
// rodapé (patrocinadores). Animação CSS pura — pausa ao pairar, sem JS.
// v2.45 (pedido do produto): listas PEQUENAS nunca duplicam nem deslizam — o slider
// só arranca quando há logotipos de sobra (staticBelow); os PATROCINADORES deixam
// de usar slider e passam a grelha FIXA em colunas (4 no mobile, 8 no desktop).
// Se não houver logotipos activos, mostra só os nomes (nunca fica vazio).
'use client'
import { useMemo } from 'react'

export interface BrandLogo {
  id: string
  kind?: string
  name: string
  logo_base64?: string | null
  link_url?: string | null
}

/** Remove duplicados por id (e por nome, para dados antigos sem id único). */
function uniq(list: BrandLogo[]): BrandLogo[] {
  const seenId = new Set<string>()
  const seenName = new Set<string>()
  const out: BrandLogo[] = []
  for (const it of list) {
    const keyId = it.id || ''
    const keyName = (it.name || '').trim().toLowerCase()
    if (keyId && seenId.has(keyId)) continue
    if (keyName && seenName.has(keyName)) continue
    if (keyId) seenId.add(keyId)
    if (keyName) seenName.add(keyName)
    out.push(it)
  }
  return out
}

/** Tile individual de logótipo (círculo ou pílula com o nome). */
export function LogoTile({ it, dark = false }: { it: BrandLogo; dark?: boolean }) {
  // v2.39.3: logos REDONDOS (como os avatares noutros locais) — quadrado perfeito
  // v2.40: a imagem PREENCHE o círculo (object-cover, sem padding) — antes
  // com object-contain os logos ficavam "quadrados dentro de círculos"
  const inner = it.logo_base64
    ? <img src={it.logo_base64} alt={it.name || 'logo'} className={`h-full w-full object-cover ${dark ? 'opacity-80' : 'opacity-75'}`} loading="lazy" />
    : <span className={`text-xs font-semibold tracking-wide whitespace-nowrap ${dark ? 'text-stone-300' : 'text-muted-foreground'}`}>{it.name}</span>
  const box = it.logo_base64 ? (
    <div className={`flex items-center justify-center h-12 w-12 overflow-hidden rounded-full border shrink-0 transition-opacity hover:opacity-100 ${dark ? 'border-white/10 bg-white/5' : 'bg-card border'}`}>
      {inner}
    </div>
  ) : (
    <div className={`flex items-center justify-center h-12 px-5 rounded-full border shrink-0 transition-opacity hover:opacity-100 ${dark ? 'border-white/10 bg-white/5' : 'bg-card border'}`}>
      {inner}
    </div>
  )
  return it.link_url
    ? <a href={it.link_url} target="_blank" rel="noopener noreferrer" title={it.name}>{box}</a>
    : <div title={it.name}>{box}</div>
}

export function LogoMarquee({ items, speedSec = 30, className = '', dark = false, testid, staticBelow = 6 }: {
  items: BrandLogo[]
  speedSec?: number
  className?: string
  dark?: boolean
  testid?: string
  /** v2.45: com ≤ staticBelow logotipos, mostra fila estática SEM duplicar (fim do "logo 2×") */
  staticBelow?: number
}) {
  const list = useMemo(() => uniq((items || []).filter((i) => i.name || i.logo_base64)), [items])
  if (list.length === 0) return null

  // v2.45: poucos logotipos → fila estática (wrap), sem loop e SEM duplicação
  if (list.length <= staticBelow) {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${className}`} data-testid={testid}>
        {list.map((it) => <LogoTile key={it.id || it.name} it={it} dark={dark} />)}
      </div>
    )
  }

  // duplicar a lista para o loop infinito ser perfeito (translateX(-50%))
  const loop = [...list, ...list]

  return (
    <div
      className={`relative overflow-hidden group ${className}`}
      data-testid={testid}
      // v2.156 (CC): marca para o CSS — no mobile o loop pára e a fila vira rolável
      data-marquee=""
      style={{ maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}
    >
      <div
        className="flex w-max items-center gap-3 pr-3 group-hover:[animation-play-state:paused]"
        style={{ animation: `carsai-marquee ${Math.max(10, speedSec)}s linear infinite` }}
      >
        {loop.map((it, i) => <LogoTile key={`${it.id}-${i}`} it={it} dark={dark} />)}
      </div>
    </div>
  )
}

/** v2.45 (pedido do produto): PATROCINADORES em grelha FIXA — sem slider.
 *  4 colunas no mobile ("4x4"), 6 no tablet e 8 no desktop; sempre centrado. */
export function LogoGrid({ items, className = '', testid }: {
  items: BrandLogo[]
  className?: string
  testid?: string
}) {
  const list = useMemo(() => uniq((items || []).filter((i) => i.name || i.logo_base64)), [items])
  if (list.length === 0) return null
  return (
    <div className={`grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3 justify-items-center ${className}`} data-testid={testid}>
      {list.map((it) => <LogoTile key={it.id || it.name} it={it} />)}
    </div>
  )
}

/** Carrega os logotipos activos (brand_logos_public) — devolve [] se falhar. */
export async function fetchBrandLogos(kind: 'collab' | 'sponsor'): Promise<BrandLogo[]> {
  try {
    const r = await fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ view: 'brand_logos_public', params: {} }),
    })
    const j = await r.json() as { data?: BrandLogo[] }
    return (j.data || []).filter((l) => (l.kind || 'collab') === kind)
  } catch {
    return []
  }
}
