// Carsai Academy — Página SSR de curso para SEO (Google/social) em /c/[slug]
// Content-server renderizado com dados do banco; CTA leva à app (hash-router).
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

interface PageCourse {
  id: string
  title: string
  slug: string
  short_description?: string | null
  description?: string | null
  price: number
  discount_price?: number | null
  currency: string
  level: string
  language: string
  is_free: boolean
  thumbnail_base64?: string | null
  instructor_id?: string | null
  instructor_name?: string | null
  category_name?: string | null
  total_students?: number
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function getCourse(slugOrId: string): Promise<PageCourse | null> {
  const client = getAdminClient()
  if (!client) return null
  let { data } = await client
    .from('courses')
    .select('id, title, slug, short_description, description, price, discount_price, currency, level, language, is_free, thumbnail_base64, instructor_id, status')
    .eq('slug', slugOrId)
    .eq('status', 'published')
    .maybeSingle()
  // fallback v2.7: slug vazio/legado — aceita também o id do curso (canonical resolve para /c/[slug])
  if (!data && UUID_RE.test(slugOrId)) {
    const byId = await client
      .from('courses')
      .select('id, title, slug, short_description, description, price, discount_price, currency, level, language, is_free, thumbnail_base64, instructor_id, status')
      .eq('id', slugOrId)
      .eq('status', 'published')
      .maybeSingle()
    data = byId.data
  }
  const course = data as Record<string, unknown> | null
  if (!course) return null
  // nome do instrutor e total de alunos (opcional, tolerante a falhas)
  let instructor_name: string | null = null
  let total_students = 0
  try {
    if (course.instructor_id) {
      const { data: prof } = await client.from('profiles').select('full_name').eq('id', String(course.instructor_id)).maybeSingle()
      instructor_name = (prof as { full_name?: string } | null)?.full_name || null
    }
  } catch { /* ignore */ }
  try {
    const { count } = await client.from('enrollments').select('*', { count: 'exact', head: true }).eq('course_id', String(course.id))
    total_students = count ?? 0
  } catch { /* ignore */ }
  return {
    id: String(course.id),
    title: String(course.title),
    slug: String(course.slug),
    short_description: (course.short_description as string) || null,
    description: (course.description as string) || null,
    price: Number(course.price) || 0,
    discount_price: (course.discount_price as number) ?? null,
    currency: String(course.currency || 'MZN'),
    level: String(course.level || 'beginner'),
    language: String(course.language || 'pt'),
    is_free: !!course.is_free,
    thumbnail_base64: (course.thumbnail_base64 as string) || null,
    instructor_id: (course.instructor_id as string) || null,
    instructor_name,
    category_name: null,
    total_students,
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourse(slug)
  if (!course) return { title: 'Curso não encontrado — Carsai Academy' }
  const description = course.short_description || course.description?.slice(0, 160) || 'Curso online da Carsai Academy'
  return {
    title: `${course.title} — Carsai Academy`,
    description,
    alternates: { canonical: `${BASE}/c/${course.slug}` },
    openGraph: {
      title: course.title,
      description,
      url: `${BASE}/c/${course.slug}`,
      siteName: 'Carsai Academy',
      type: 'website',
      // v2.37: thumbnail REAL do curso (servida por /api/thumb) — prévia social com a capa
      images: [{ url: `/api/thumb/${course.id}`, width: 1200, height: 630, alt: course.title }],
    },
    twitter: { card: 'summary_large_image', title: course.title, description },
  }
}

export default async function CourseLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = await getCourse(slug)
  if (!course) notFound()

  const priceLabel = course.is_free
    ? 'Gratuito'
    : `${(course.discount_price ?? course.price).toLocaleString('pt-PT')} ${course.currency}`
  const appUrl = `${BASE}/course?id=${course.id}`
  const levelLabel = ({ beginner: 'Iniciante', intermediate: 'Intermédio', advanced: 'Avançado' } as Record<string, string>)[course.level] || course.level

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.short_description || course.description?.slice(0, 300) || `Curso online: ${course.title}`,
    url: `${BASE}/c/${course.slug}`,
    provider: { '@type': 'Organization', name: 'Carsai Mozambique', sameAs: BASE },
    inLanguage: course.language,
    educationalLevel: course.level,
    offers: {
      '@type': 'Offer',
      price: course.is_free ? 0 : (course.discount_price ?? course.price),
      priceCurrency: course.currency,
      availability: 'https://schema.org/InStock',
      url: appUrl,
    },
    ...(course.instructor_name ? { instructor: { '@type': 'Person', name: course.instructor_name } } : {}),
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* v2.142 (AT): BreadcrumbList — Início → Cursos → curso (resultado enriquecido) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: BASE },
          { '@type': 'ListItem', position: 2, name: 'Cursos', item: `${BASE}/courses` },
          { '@type': 'ListItem', position: 3, name: course.title, item: `${BASE}/c/${course.slug}` },
        ],
      }) }} />
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <header className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">Carsai Academy — Curso online</p>
          <h1 className="text-3xl sm:text-4xl font-bold leading-tight">{course.title}</h1>
          {course.short_description && <p className="text-lg text-muted-foreground">{course.short_description}</p>}
        </header>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-orange-600 text-white px-4 py-1.5 font-semibold">{priceLabel}</span>
          <span className="rounded-full border px-3 py-1.5">Nível: {levelLabel}</span>
          <span className="rounded-full border px-3 py-1.5">Idioma: {course.language.toUpperCase()}</span>
          {course.instructor_name && course.instructor_id && (
            <a href={`${BASE}/t/${course.instructor_id}`} className="rounded-full border px-3 py-1.5 hover:bg-secondary transition-colors">
              Formador: {course.instructor_name}
            </a>
          )}
          {(course.total_students ?? 0) > 0 && <span className="rounded-full border px-3 py-1.5">{course.total_students} alunos</span>}
        </div>

        {course.description && (
          <section className="prose-sm max-w-none text-foreground/90 leading-relaxed whitespace-pre-line">
            {course.description.slice(0, 5000)}
          </section>
        )}

        <section className="rounded-2xl border bg-card p-6 space-y-3">
          <h2 className="font-semibold text-lg">Inscreva-se neste curso</h2>
          <p className="text-sm text-muted-foreground">
            Inscrições, aulas, quizzes e certificado na plataforma Carsai Academy. Pagamentos locais: M-Pesa, e-Mola, M-Kesh e transferência.
          </p>
          <a href={appUrl} className="inline-flex items-center rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 transition-colors">
            Ver curso na plataforma →
          </a>
        </section>

        <footer className="pt-6 border-t text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Carsai Mozambique — Aprende hoje, lidera amanhã.</p>
          <p className="mt-1"><a className="underline hover:text-foreground" href={BASE}>Página inicial</a></p>
        </footer>
      </div>
    </main>
  )
}
