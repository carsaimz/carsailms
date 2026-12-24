// Carsai Academy — Perfil público de formador em /t/[id] (v2.8, traduzido na v2.15)
// SEO: JSON-LD Person + lista de cursos publicados; CTA para a app.
// v2.15: textos traduzidos nos 8 idiomas — ?lang=xx tem prioridade, senão Accept-Language.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import { getAdminClient } from '@/lib/server-db'
import { DICTS } from '@/lib/i18n/dicts'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
const LANGS = Object.keys(DICTS)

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

function pickLang(param: string | null, accept: string | null): string {
  if (param && (DICTS as Record<string, unknown>)[param]) return param
  const a = (accept || '').toLowerCase()
  for (const l of LANGS) if (a.includes(l)) return l
  return 'pt'
}

/** t() server-side com interpolação simples {x} */
function makeT(lang: string) {
  const d = (DICTS as Record<string, Record<string, string>>)[lang] || DICTS.pt
  return (key: string, vars?: Record<string, string | number>) => {
    let s = d[key] || DICTS.pt[key] || key
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v))
    return s
  }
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

export async function generateMetadata({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const { id } = await params
  const sp = await searchParams
  const h = await headers()
  const lang = pickLang(typeof sp.lang === 'string' ? sp.lang : null, h.get('accept-language'))
  const t = makeT(lang)
  const trainer = await getTrainer(id)
  if (!trainer) return { title: `${t('tp.badge')} — Carsai Academy` }
  const description = trainer.bio?.slice(0, 160) || `${trainer.full_name} · Carsai Academy`
  return {
    title: `${trainer.full_name} — ${t('tp.badge')}`,
    description,
    alternates: { canonical: `${BASE}/t/${trainer.id}` },
    openGraph: {
      title: trainer.full_name,
      description,
      url: `${BASE}/t/${trainer.id}`,
      siteName: 'Carsai Academy',
      type: 'profile',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: trainer.full_name }],
    },
    twitter: { card: 'summary_large_image', title: trainer.full_name, description },
  }
}

export default async function TrainerLandingPage({ params, searchParams }: {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { id } = await params
  const sp = await searchParams
  const h = await headers()
  const lang = pickLang(typeof sp.lang === 'string' ? sp.lang : null, h.get('accept-language'))
  const t = makeT(lang)
  const trainer = await getTrainer(id)
  if (!trainer) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: trainer.full_name,
    description: trainer.bio || undefined,
    url: `${BASE}/t/${trainer.id}`,
    jobTitle: t('tp.badge').split('—').pop()?.trim() || 'Formador',
    worksFor: { '@type': 'Organization', name: 'Carsai Mozambique', sameAs: BASE },
    ...(trainer.courses.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: t('tp.coursesOf', { name: trainer.full_name }),
            itemListElement: trainer.courses.map((c) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Course', name: c.title, url: c.slug ? `${BASE}/c/${c.slug}` : `${BASE}/course?id=${c.id}` },
            })),
          },
        }
      : {}),
  }

  const levelKey: Record<string, string> = { beginner: 'lv.beginner', intermediate: 'lv.intermediate', advanced: 'lv.advanced' }
  const sinceMonth = trainer.created_at
    ? new Date(trainer.created_at).toLocaleDateString(lang === 'pt' ? 'pt-PT' : lang, { month: 'long', year: 'numeric' })
    : ''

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
            <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">{t('tp.badge')}</p>
            <h1 className="text-3xl font-bold">{trainer.full_name}</h1>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 text-sm">
              <span className="rounded-full border px-3 py-1">{t('tp.coursesCount', { n: trainer.courses.length })}</span>
              <span className="rounded-full border px-3 py-1">{t('tp.enrollments', { n: trainer.total_students })}</span>
              {trainer.created_at && (
                <span className="rounded-full border px-3 py-1">
                  {t('tp.since', { m: sinceMonth })}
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
          <h2 className="font-semibold text-lg">{t('tp.coursesOf', { name: trainer.full_name.split(' ')[0] })}</h2>
          {trainer.courses.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t('tp.noCourses')}</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {trainer.courses.map((c) => {
                const courseUrl = c.slug ? `${BASE}/c/${c.slug}` : `${BASE}/course?id=${c.id}`
                const priceLabel = c.is_free ? t('tp.free') : `${(c.discount_price ?? c.price).toLocaleString('pt-PT')} ${c.currency || 'MZN'}`
                return (
                  <a key={c.id} href={courseUrl} className="group rounded-2xl border bg-card p-5 space-y-2 hover:shadow-lg transition-shadow">
                    <h3 className="font-semibold group-hover:text-orange-600 transition-colors">{c.title}</h3>
                    {c.short_description && <p className="text-sm text-muted-foreground line-clamp-2">{c.short_description}</p>}
                    <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                      <span className="rounded-full bg-orange-600 text-white px-3 py-1 font-semibold">{priceLabel}</span>
                      <span className="rounded-full border px-3 py-1">{t(levelKey[c.level] || '') || c.level}</span>
                      <span className="rounded-full border px-3 py-1">{(c.language || 'pt').toUpperCase()}</span>
                    </div>
                  </a>
                )
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-card p-6 space-y-3">
          <h2 className="font-semibold text-lg">{t('tp.learnWith', { name: trainer.full_name.split(' ')[0] })}</h2>
          <p className="text-sm text-muted-foreground">
            {t('tp.ctaBody')}
          </p>
          <a href={`${BASE}/courses`} className="inline-flex items-center rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700 transition-colors">
            {t('tp.ctaButton')}
          </a>
        </section>

        <footer className="pt-6 border-t text-sm text-muted-foreground">
          <p>{t('tp.copyright', { y: new Date().getFullYear() })}</p>
          <p className="mt-1"><a className="underline hover:text-foreground" href={BASE}>{t('tp.home')}</a></p>
        </footer>
      </div>
    </main>
  )
}
