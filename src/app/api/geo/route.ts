// Carsai Academy — v2.64 (Lote S-1): país do visitante para segmentação de anúncios.
// A Vercel injeta `x-vercel-ip-country` (ISO 2 letras) nos requests de produção;
// `cf-ipcountry` cobre Cloudflare. Sem header (dev/local) devolve '' — o
// AdSlot trata vazio como "país desconhecido" e só serve anúncios SEM filtro
// de país. Resposta mínima, sem cache.
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export function GET(req: NextRequest) {
  const h = req.headers
  const country = String(h.get('x-vercel-ip-country') || h.get('cf-ipcountry') || '').toUpperCase().slice(0, 2)
  return NextResponse.json(
    { country },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
