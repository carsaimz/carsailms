// Carsai LMS — v2.38: Slider (marquee) de logotipos
// Usado no herói (colaboradores, ao lado da linha divisória) e antes do
// rodapé (patrocinadores). Animação CSS pura — pausa ao pairar, sem JS.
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

export function LogoMarquee({ items, speedSec = 30, className = '', dark = false, testid }: {
  items: BrandLogo[]
  speedSec?: number
  className?: string
  dark?: boolean
  testid?: string
}) {
  const list = useMemo(() => (items || []).filter((i) => i.name || i.logo_base64), [items])
  if (list.length === 0) return null

  // duplicar a lista para o loop infinito ser perfeito (translateX(-50%))
  const loop = [...list, ...list]

  const Logo = ({ it }: { it: BrandLogo }) => {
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

  return (
    <div
      className={`relative overflow-hidden group ${className}`}
      data-testid={testid}
      style={{ maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)' }}
    >
      <div
        className="flex w-max items-center gap-3 pr-3 group-hover:[animation-play-state:paused]"
        style={{ animation: `carsai-marquee ${Math.max(10, speedSec)}s linear infinite` }}
      >
        {loop.map((it, i) => <Logo key={`${it.id}-${i}`} it={it} />)}
      </div>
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
