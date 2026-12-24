// Carsai Academy — v2.134: construtor de entradas do sitemap (partilhado pela rota
// /sitemap.xml). Extraído de src/app/sitemap.ts para a rota poder emitir XML
// com folha de estilo (leitura organizada no navegador) sem perder nenhuma URL.
import type { MetadataRoute } from 'next'
import { getAdminClient } from '@/lib/server-db'

export type SitemapEntry = MetadataRoute.Sitemap[number]

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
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
    { path: 'paths', freq: 'weekly', prio: 0.7 },
    { path: 'blog', freq: 'weekly', prio: 0.7 },
    { path: 'forum', freq: 'hourly', prio: 0.6 },
    { path: 'about', freq: 'monthly', prio: 0.6 },
    { path: 'faq', freq: 'monthly', prio: 0.6 },
    { path: 'contact', freq: 'monthly', prio: 0.5 },
    { path: 'testimonials', freq: 'weekly', prio: 0.6 },
    { path: 'partners', freq: 'weekly', prio: 0.6 },
    { path: 'donate', freq: 'weekly', prio: 0.6 },
    { path: 'premium', freq: 'weekly', prio: 0.7 },
    { path: 'ranking', freq: 'daily', prio: 0.6 },
    { path: 'verify', freq: 'monthly', prio: 0.4 },
    { path: 'tools', freq: 'monthly', prio: 0.5 },
    { path: 'docs', freq: 'weekly', prio: 0.6 },
    { path: 'status', freq: 'daily', prio: 0.4 },
    { path: 'press', freq: 'monthly', prio: 0.4 },
    { path: 'become-instructor', freq: 'monthly', prio: 0.5 },
    { path: 'download-app', freq: 'weekly', prio: 0.6 },
    { path: 'terms', freq: 'yearly', prio: 0.3 },
    { path: 'privacy', freq: 'yearly', prio: 0.3 },
    // v2.164 (EH): estrutura legal completa — DMCA + Política de Cookies
    { path: 'dmca', freq: 'yearly', prio: 0.3 },
    { path: 'cookies', freq: 'yearly', prio: 0.3 },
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
        // v2.37: a mesma página na forma de URL da aplicação (/course/<slug>)
        entries.push({
          url: `${base}/course/${c.slug}`,
          lastModified: c.updated_at ? new Date(c.updated_at) : now,
          changeFrequency: 'weekly',
          priority: 0.7,
          alternates: alternates(`${base}/course/${c.slug}`),
          ...(c.thumbnail_base64 && c.id ? { images: [`${base}/api/thumb/${c.id}`] } : {}),
        })
      }
      // v2.8: posts publicados → páginas SSR /b/[slug]
      const { data: posts } = await client.from('posts').select('id, slug, created_at, cover_base64').eq('status', 'published').limit(500)
      for (const p of (posts || []) as { id?: string; slug?: string; created_at?: string; cover_base64?: string | null }[]) {
        if (!p.slug) continue
        entries.push({
          url: `${base}/b/${p.slug}`,
          lastModified: p.created_at ? new Date(p.created_at) : now,
          changeFrequency: 'monthly',
          priority: 0.6,
          alternates: alternates(`${base}/b/${p.slug}`),
          ...(p.cover_base64 && p.id ? { images: [`${base}/api/cover/${p.id}`] } : {}),
        })
        // v2.37: forma de URL da aplicação (/post/<slug>)
        entries.push({
          url: `${base}/post/${p.slug}`,
          lastModified: p.created_at ? new Date(p.created_at) : now,
          changeFrequency: 'monthly',
          priority: 0.5,
          alternates: alternates(`${base}/post/${p.slug}`),
          ...(p.cover_base64 && p.id ? { images: [`${base}/api/cover/${p.id}`] } : {}),
        })
      }
      // v2.37: trilhas publicadas (/paths — catálogo único client-side)
      const { data: lps } = await client.from('learning_paths').select('slug').eq('status', 'published').limit(200)
      for (const lp of (lps || []) as { slug?: string }[]) {
        if (!lp.slug) continue
        const u = `${base}/path/${lp.slug}`
        entries.push({ url: u, lastModified: now, changeFrequency: 'weekly', priority: 0.6, alternates: alternates(u) })
      }
      // v2.133: tópicos visíveis do fórum → /forum/<id> (o índice /forum já está
      // nas estáticas; a leitura é pública, só publicar exige sessão). Regra da
      // lista: hidden falso OU nulo é visível → .neq(hidden, true), não .eq(false)
      const { data: threads } = await client.from('forum_threads').select('id, created_at').neq('hidden', true).limit(500)
      for (const th of (threads || []) as { id?: string; created_at?: string | null }[]) {
        if (!th.id) continue
        const u = `${base}/forum/${th.id}`
        entries.push({
          url: u,
          lastModified: th.created_at ? new Date(th.created_at) : now,
          changeFrequency: 'daily',
          priority: 0.5,
          alternates: alternates(u),
        })
      }
      // v2.133: perfis públicos — formadores /t/<id> (a página SSR filtra
      // role='instructor') e o seu /u/<username> quando tiverem @username
      const { data: profs } = await client.from('profiles').select('id, username, role').eq('role', 'instructor').limit(300)
      for (const pr of (profs || []) as { id?: string; username?: string | null }[]) {
        if (!pr.id) continue
        const ut = `${base}/t/${pr.id}`
        entries.push({ url: ut, lastModified: now, changeFrequency: 'weekly', priority: 0.5, alternates: alternates(ut) })
        if (pr.username) {
          const uu = `${base}/u/${encodeURIComponent(pr.username)}`
          entries.push({ url: uu, lastModified: now, changeFrequency: 'weekly', priority: 0.4, alternates: alternates(uu) })
        }
      }
    }
  } catch { /* banco indisponível — devolve só as estáticas */ }

  return entries
}
