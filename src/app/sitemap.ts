// Carsai LMS — sitemap.xml (páginas SSR + páginas públicas do hash-router)
import type { MetadataRoute } from 'next'
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const now = new Date()

  // Páginas estáticas (o app usa hash-router — só / é indexável directamente)
  const entries: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'daily', priority: 1 },
  ]

  // Cursos publicados (quando o banco está configurado) → páginas SSR /c/[slug]
  try {
    const client = getAdminClient()
    if (client) {
      const { data } = await client.from('courses').select('slug, updated_at').eq('status', 'published').limit(500)
      for (const c of (data || []) as { slug?: string; updated_at?: string }[]) {
        if (!c.slug) continue
        entries.push({
          url: `${base}/c/${c.slug}`,
          lastModified: c.updated_at ? new Date(c.updated_at) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
        })
      }
    }
  } catch { /* banco indisponível — devolve só as estáticas */ }

  return entries
}
