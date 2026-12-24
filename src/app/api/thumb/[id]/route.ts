// Carsai Academy — v2.21: miniatura pública do curso (URL estável para sitemap/OG)
// As thumbnails vivem em base64 no banco; esta rota serve-as como imagem HTTP
// com cache para os motores de busca (sitemap <image:loc>) e partilhas sociais.
import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient, DbNotConfiguredError } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    if (!/^[0-9a-f-]{16,40}$/i.test(id)) return new NextResponse('Not found', { status: 404 })
    const client = getAdminClient()
    if (!client) return new NextResponse('Not configured', { status: 503 })
    const { data } = await client.from('courses').select('thumbnail_base64').eq('id', id).maybeSingle()
    const b64 = (data as { thumbnail_base64?: string | null } | null)?.thumbnail_base64
    if (!b64 || !b64.startsWith('data:image/')) return new NextResponse('Not found', { status: 404 })
    const match = b64.match(/^data:(image\/[a-z+]+);base64,([\s\S]+)$/)
    if (!match) return new NextResponse('Not found', { status: 404 })
    const buf = Buffer.from(match[2], 'base64')
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': match[1],
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      },
    })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) return new NextResponse('Not configured', { status: 503 })
    return new NextResponse('Error', { status: 500 })
  }
}
