// Carsai Academy — v2.136 (AD — roadmap): FEED RSS do blog em /feed.xml.
// Leitores de RSS e motores descobrem os artigos publicados sem JavaScript
// (o blog SPA não é rastreável por todos os leitores; o XML chega a tudo).
// Served como application/rss+xml; último post em primeiro lugar; até 50.
// <link rel="alternate" type="application/rss+xml"> fica no <head> do layout.
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

interface FeedPost {
  title?: string | null
  slug?: string | null
  excerpt?: string | null
  content?: string | null
  created_at?: string | null
  updated_at?: string | null
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

export async function GET(): Promise<Response> {
  let items = ''
  let lastBuild = new Date().toUTCString()
  try {
    const client = getAdminClient()
    if (client) {
      const { data } = await client
        .from('posts')
        .select('title, slug, excerpt, content, created_at, updated_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(50)
      for (const p of ((data || []) as FeedPost[])) {
        if (!p.slug || !p.title) continue
        const url = `${BASE}/b/${p.slug}`
        const when = p.created_at || p.updated_at || new Date().toISOString()
        const date = new Date(when)
        if (!isNaN(date.getTime()) && date > new Date(lastBuild)) lastBuild = date.toUTCString()
        // descrição: excerpt → texto limpo do conteúdo → título (nunca vazio)
        const plain = (p.excerpt || p.content || p.title).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300)
        items += `    <item>\n      <title>${esc(p.title)}</title>\n      <link>${esc(url)}</link>\n      <guid isPermaLink="true">${esc(url)}</guid>\n      <pubDate>${date.toUTCString()}</pubDate>\n      <description>${esc(plain)}</description>\n    </item>\n`
      }
    }
  } catch { /* feed degrada para o canal vazio — nunca 500 */ }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Carsai Academy — Blog</title>
    <link>${BASE}/blog</link>
    <atom:link href="${BASE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Artigos e novidades do blog da Carsai Academy</description>
    <language>pt</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <ttl>60</ttl>
${items}  </channel>
</rss>`

  return new Response(xml, {
    status: 200,
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=600, s-maxage=600, stale-while-revalidate=3600',
    },
  })
}
