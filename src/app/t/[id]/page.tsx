// Carsai LMS — Perfil público de formador em /t/[id] (v2.8)
// SEO: JSON-LD Person + lista de cursos publicados; CTA para a app.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAdminClient } from '@/lib/server-db'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'

interface PageCourse {
  id: string
  title: string
  slug?: string | null
  short_description?: string | null
  price: number
  discount_price?: number | null
  currency: string
  level: string
  language: string
  is_free: boolean
}

interface PageTrainer {
  id: string
  full_name: string
  bio?: string | null
  avatar_base64?: string | null
  created_at?: string | null
  courses: PageCourse[]
  total_students: number
}

async function getTrainer(id: string): Promise<PageTrainer | null> {
  const client = getAdminClient()
  if (!client) return null
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!UUID_RE.test(id)) return null
  const { data: prof } = await client
    .from('profiles')
    .select('id, full_name, bio, avatar_base64, created_at, role')
    .eq('id', id)
    .eq('role', 'instructor')
    .maybeSingle()
  const trainer = prof as Record<string, unknown> | null
  if (!trainer) return null
  const { data: crs } = await client
    .from('courses')
    .select('id, title, slug, short_description, price, discount_price, currency, level, language, is_free')
    .eq('instructor_id', id)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(50)
  const courses = (crs || []) as PageCourse[]
  let total_students = 0
  try {
    if (courses.length) {
      const { count } = await client
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .in('course_id', courses.map((c) => c.id))
      total_students = count ?? 0
    }
  } catch { /* ignore */ }
  return {
    id: String(trainer.id),
    full_name: String(trainer.full_name || 'Formador'),
    bio: (trainer.bio as string) || null,
    avatar_base64: (trainer.avatar_base64 as string) || null,
    created_at: (trainer.created_at as string) || null,
    courses,
    total_students,
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const trainer = await getTrainer(id)
  if (!trainer) return { title: 'Formador não encontrado — Carsai LMS' }
  const description = trainer.bio?.slice(0, 160) || `${trainer.full_name} ensina ${trainer.courses.length} curso(s) na Carsai LMS.`
  return {
    title: `${trainer.full_name} — Formador na Carsai LMS`,
    description,
    alternates: { canonical: `${BASE}/t/${trainer.id}` },
    openGraph: {
      title: trainer.full_name,
      description,
      url: `${BASE}/t/${trainer.id}`,
      siteName: 'Carsai LMS',
      type: 'profile',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: trainer.full_name }],
    },
    twitter: { card: 'summary_large_image', title: trainer.full_name, description },
  }
}

export default async function TrainerLandingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const trainer = await getTrainer(id)
  if (!trainer) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: trainer.full_name,
    description: trainer.bio || undefined,
    url: `${BASE}/t/${trainer.id}`,
    jobTitle: 'Formador',
    worksFor: { '@type': 'Organization', name: 'Carsai Mozambique', sameAs: BASE },
    ...(trainer.courses.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `Cursos de ${trainer.full_name}`,
            itemListElement: trainer.courses.map((c) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Course', name: c.title, url: c.slug ? `${BASE}/c/${c.slug}` : `${BASE}/course?id=${c.id}` },
            })),
          },
        }
      : {}),
  }

  const levelLabel = ({ beginner: 'Iniciante', intermediate: 'Intermédio', advanced: 'Avançado' } as Record<string, string>)

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        <header className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          {trainer.avatar_base64 ? (
            <img src={trainer.avatar_base64} alt={trainer.full_name} className="w-24 h-24 rounded-2xl object-cover border" />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 text-white font-bold text-3xl flex items-center justify-center uppercase">
              {trainer.full_name.charAt(0)}
            </div>
          )}
          <div className="space-y-2 flex-1">
            <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">Carsai LMS — Formador</p>
            <h1 className="text-3xl font-bold">{trainer.full_name}</h1>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 text-sm">
              <span className="rounded-full border px-3 py-1">{trainer.courses.length} cursos publicados</span>
              <span className="rounded-full border px-3 py-1">{trainer.total_students} inscrições</span>
              {trainer.created_at && (
                <span className="rounded-full border px-3 py-1">
                  Na plataforma desde {new Date(trainer.created_at).toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </header>

        {trainer.bio && (
          <section className="prose-sm max-w-none text-foreground/90 leading-relaxed whitespace-pre-line">
            {trainer.bio.slice(0, 3000)}
          </section>
        )}

        <section className="space-y-4">
          <h2 className="font-semibold text-lg">Cursos de {trainer.full_name.split(' ')[0]}</h2>
          {trainer.courses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ainda sem cursos publicados — volta em breve.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {trainer.courses.map((c) => {
                const courseUrl = c.slug ? `${BASE}/c/${c.slug}` : `${BASE}/course?id=${c.id}`
                const priceLabel = c.is_free ? 'Gratuito' : `${(c.discount_price ?? c.price).toLocaleString('pt-PT')} ${c.currency || 'MZN'}`
                return (
                  <a key={c.id} href={courseUrl} className="group rounded-2xl border bg-card p-5 space-y-2 hover:shadow-lg transition-shadow">
                    <h3 className="font-semibold group-hover:text-orange-600 transition-colors">{c.title}</h3>
                    {c.short_description && <p className="text-sm text-muted-foreground line-clamp-2">{c.short_description}</p>}
                    <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                      <span className="rounded-full bg-orange-600 text-white px-3 py-1 font-semibold">{priceLabel}</span>
                      <span className="rounded-full border px-3 py-1">{levelLabel[c.level] || c.level}</span>
                      <span className="rounded-full border px-3 py-1">{(c.language || 'pt').toUpperCase()}</span>
                    </div>
                  </a>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-6 space-y-3">
          <h2 className="font-semibold text-lg">Aprende com {trainer.full_name.split(' ')[0]}</h2>
          <p className="text-sm text-muted-foreground">
            Inscreve-te na plataforma para acessos às aulas, quizzes, certificado e apoio directo do formador.
          </p>
          <a href={`${BASE}/courses`} className="inline-flex items-center rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 transition-colors">
            Explorar todos os cursos →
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
