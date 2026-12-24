// Carsai Academy — Página SSR de post do blog para SEO (Google/social) em /b/[slug]
// Mesmo padrão da página de cursos /c/[slug]; JSON-LD Article + CTA para a app.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

interface PagePost {
  id: string
  title: string
  slug: string
  excerpt?: string | null
  content?: string | null
  cover_base64?: string | null
  thumbnail_base64?: string | null
  has_image?: boolean
  author_name?: string | null
  created_at?: string | null
}

async function getPost(slugOrId: string): Promise<PagePost | null> {
  const client = getAdminClient()
  if (!client) return null
  let { data } = await client
    .from('posts')
    .select('id, title, slug, excerpt, content, cover_base64, thumbnail_base64, author_id, status, created_at')
    .eq('slug', slugOrId)
    .eq('status', 'published')
    .maybeSingle()
  // fallback: aceita o id (links antigos) — canonical resolve para /b/[slug]
  if (!data && UUID_RE.test(slugOrId)) {
    const byId = await client
      .from('posts')
      .select('id, title, slug, excerpt, content, cover_base64, thumbnail_base64, author_id, status, created_at')
      .eq('id', slugOrId)
      .eq('status', 'published')
      .maybeSingle()
    data = byId.data
  }
  const post = data as Record<string, unknown> | null
  if (!post) return null
  let author_name: string | null = null
  try {
    if (post.author_id) {
      const { data: prof } = await client.from('profiles').select('full_name').eq('id', String(post.author_id)).maybeSingle()
      author_name = (prof as { full_name?: string } | null)?.full_name || null
    }
  } catch { /* ignore */ }
  const cover = (post.cover_base64 as string) || null
  const thumbnail = (post.thumbnail_base64 as string) || null
  return {
    id: String(post.id),
    title: String(post.title),
    slug: String(post.slug),
    excerpt: (post.excerpt as string) || null,
    content: (post.content as string) || null,
    cover_base64: cover,
    thumbnail_base64: thumbnail,
    has_image: Boolean(cover || thumbnail),
    author_name,
    created_at: (post.created_at as string) || null,
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: 'Artigo não encontrado — Carsai Academy' }
  const description = post.excerpt || post.content?.replace(/<[^>]*>/g, '').slice(0, 160) || 'Artigo do blog da Carsai Academy'
  return {
    title: `${post.title} — Blog Carsai Academy`,
    description,
    alternates: { canonical: `${BASE}/b/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      url: `${BASE}/b/${post.slug}`,
      siteName: 'Carsai Academy',
      type: 'article',
      publishedTime: post.created_at || undefined,
      // v2.37: capa REAL do post (servida por /api/cover) — prévia com imagem
      images: [{ url: `/api/cover/${post.id}`, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: 'summary_large_image', title: post.title, description },
  }
}

export default async function BlogLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const appUrl = `${BASE}/post?id=${post.id}`
  const plainText = (post.content || '').replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || plainText.slice(0, 300) || `Artigo: ${post.title}`,
    url: `${BASE}/b/${post.slug}`,
    datePublished: post.created_at || undefined,
    dateModified: post.created_at || undefined,
    author: post.author_name
      ? { '@type': 'Person', name: post.author_name }
      : { '@type': 'Organization', name: 'Carsai Mozambique' },
    publisher: {
      '@type': 'Organization',
      name: 'Carsai Mozambique',
      logo: { '@type': 'ImageObject', url: `${BASE}/icon.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE}/b/${post.slug}` },
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* v2.142 (AT): BreadcrumbList — Início → Blog → artigo (resultado enriquecido) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: BASE },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: `${BASE}/b/${post.slug}` },
        ],
      }) }} />
      <article className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">Carsai Academy — Blog</p>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            {post.author_name && <span>Por {post.author_name}</span>}
            {post.created_at && (
              <span>
                {new Date(post.created_at).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            )}
          </div>
          {post.excerpt && <p className="text-lg text-muted-foreground">{post.excerpt}</p>}
        </header>

        {/* v2.86.1: imagem de destaque do post (miniatura ou capa) servida por /api/cover — que agora também serve a miniatura */}
        {post.has_image && (
          <img
            src={`/api/cover/${post.id}`}
            alt={post.title}
            className="w-full aspect-video object-cover rounded-2xl border bg-secondary"
          />
        )}

        {post.content && (
          <section className="prose-sm max-w-none text-foreground/90 leading-relaxed whitespace-pre-line">
            {plainText.slice(0, 5000)}
          </section>
        )}

        <section className="rounded-2xl border bg-card p-6 space-y-3">
          <h2 className="font-semibold text-lg">Continua a aprender</h2>
          <p className="text-sm text-muted-foreground">
            Cursos online com certificado, pagamentos locais (M-Pesa, e-Mola, M-Kesh) e suporte em português na plataforma Carsai Academy.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={appUrl} className="inline-flex items-center rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 transition-colors">
              Ler na plataforma →
            </a>
            <a href={`${BASE}/courses`} className="inline-flex items-center rounded-xl border px-6 py-3 font-semibold hover:bg-secondary transition-colors">
              Ver cursos
            </a>
          </div>
        </section>

        <footer className="pt-6 border-t text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Carsai Mozambique — Aprende hoje, lidera amanhã.</p>
          <p className="mt-1">
            <a className="underline hover:text-foreground" href={`${BASE}/blog`}>Todos os artigos</a>
            {' · '}
            <a className="underline hover:text-foreground" href={BASE}>Página inicial</a>
          </p>
        </footer>
      </article>
    </main>
  )
}
