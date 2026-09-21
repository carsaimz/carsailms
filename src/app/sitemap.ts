// Carsai LMS — sitemap.xml (todas as páginas públicas com URLs reais + páginas SSR /c/[slug])
import type { MetadataRoute } from 'next'
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const now = new Date()
  // v2.9: hreflang — os 8 idiomas são servidos pela mesma página via ?lang= (client-side)
  const LANG_CODES = ['pt', 'en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']
  const alternates = (url: string) => ({
    languages: {
      'x-default': url,
      ...Object.fromEntries(LANG_CODES.map((l) => [l, `${url}?lang=${l}`])),
    },
  })

  // Páginas públicas (URLs reais — áreas autenticadas ficam fora via robots.ts)
  const publicPaths: { path: string; freq: MetadataRoute.Sitemap[number]['changeFrequency']; prio: number }[] = [
    { path: '', freq: 'daily', prio: 1 },
    { path: 'courses', freq: 'daily', prio: 0.9 },
    { path: 'blog', freq: 'weekly', prio: 0.7 },
    { path: 'about', freq: 'monthly', prio: 0.6 },
    { path: 'contact', freq: 'monthly', prio: 0.5 },
    { path: 'testimonials', freq: 'weekly', prio: 0.6 },
    { path: 'partners', freq: 'weekly', prio: 0.6 },
    { path: 'donate', freq: 'weekly', prio: 0.6 },
    { path: 'premium', freq: 'weekly', prio: 0.7 },
    { path: 'ranking', freq: 'daily', prio: 0.6 },
    { path: 'verify', freq: 'monthly', prio: 0.4 },
    { path: 'tools', freq: 'monthly', prio: 0.5 },
    { path: 'become-instructor', freq: 'monthly', prio: 0.5 },
    { path: 'terms', freq: 'yearly', prio: 0.3 },
    { path: 'privacy', freq: 'yearly', prio: 0.3 },
  ]

  const entries: MetadataRoute.Sitemap = publicPaths.map((p) => ({
    url: p.path ? `${base}/${p.path}` : base,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.prio,
    alternates: alternates(p.path ? `${base}/${p.path}` : base),
  }))

  // Cursos publicados (quando o banco está configurado) → páginas SSR /c/[slug]
  try {
    const client = getAdminClient()
    if (client) {
      // v2.21: com imagens (thumbnail servida por /api/thumb/[id] — Google Imagens)
      const { data } = await client.from('courses').select('id, slug, updated_at, thumbnail_base64').eq('status', 'published').limit(500)
      for (const c of (data || []) as { id?: string; slug?: string; updated_at?: string; thumbnail_base64?: string | null }[]) {
        if (!c.slug) continue
        entries.push({
          url: `${base}/c/${c.slug}`,
          lastModified: c.updated_at ? new Date(c.updated_at) : now,
          changeFrequency: 'weekly',
          priority: 0.8,
          alternates: alternates(`${base}/c/${c.slug}`),
          ...(c.thumbnail_base64 && c.id ? { images: [`${base}/api/thumb/${c.id}`] } : {}),
        })
      }
      // v2.8: posts publicados → páginas SSR /b/[slug]
      const { data: posts } = await client.from('posts').select('slug, created_at').eq('status', 'published').limit(500)
      for (const p of (posts || []) as { slug?: string; created_at?: string }[]) {
        if (!p.slug) continue
        entries.push({
          url: `${base}/b/${p.slug}`,
          lastModified: p.created_at ? new Date(p.created_at) : now,
          changeFrequency: 'monthly',
          priority: 0.6,
          alternates: alternates(`${base}/b/${p.slug}`),
        })
      }
    }
  } catch { /* banco indisponível — devolve só as estáticas */ }

  return entries
}
