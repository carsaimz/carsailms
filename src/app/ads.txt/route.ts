// Carsai Academy — v2.134: /ads.txt servido a partir do conteúdo definido pelo
// admin em Admin → Configurações → Monetização (site_settings.ads_ads_txt).
// As redes de monetização (AdSense, Monetag, etc.) verificam a posse do site
// lendo ESTE ficheiro no domínio — crawlers não executam JavaScript, por isso
// a resposta é gerada no servidor a cada pedido (conteúdo novo sem redeploy).
import { NextRequest } from 'next/server'
import { db } from '@/lib/server-db'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const TXT_HEADERS: Record<string, string> = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'public, max-age=1800',
}

export async function GET(req: NextRequest): Promise<Response> {
  const limited = guard(req, 'ads_txt', 60, 60_000)
  if (limited) return limited
  try {
    const { data } = await db().from('site_settings').select('key, value').eq('key', 'ads_ads_txt').maybeSingle()
    const v = String((data as { value?: unknown } | null)?.value ?? '').trim()
    return new Response(v ? `${v}\n` : '', { headers: TXT_HEADERS })
  } catch {
    return new Response('', { headers: TXT_HEADERS })
  }
}
