// Carsai Academy — v2.37: capa pública dos posts do blog (URL estável para OG/previews)
// Mesmo padrão de /api/thumb/[id] (cursos): a capa vive em base64 no banco e esta
// rota serve-a como imagem HTTP com cache para partilhas sociais e motores de busca.
// v2.86.1: fallback para thumbnail_base64 — o editor grava a imagem na MINIATURA e
// quase nenhum post tem cover_base64, por isso as partilhas sociais saíam sem imagem.
import { NextRequest, NextResponse } from 'next/server'
import { getAdminClient, DbNotConfiguredError } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params
    if (!/^[0-9a-f-]{16,40}$/i.test(id)) return new NextResponse('Not found', { status: 404 })
    const client = getAdminClient()
    if (!client) return new NextResponse('Not configured', { status: 503 })
    const { data } = await client.from('posts').select('cover_base64, thumbnail_base64').eq('id', id).maybeSingle()
    const row = (data as { cover_base64?: string | null; thumbnail_base64?: string | null } | null) || null
    const b64 = row?.cover_base64 || row?.thumbnail_base64 || null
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
