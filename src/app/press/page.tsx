// Carsai Academy — v2.142.0 (AS): IMPRENSA & MEDIA KIT em /press
// Página institucional para jornalistas, parceiros e instituições: boilerplate
// oficial (curto e longo) ×8 idiomas, ficha técnica, downloads da marca
// (logótipos, banner social, ícone, carimbos) e paleta de cores oficial.
// i18n ×8 via ?lang= (prioridade) ou Accept-Language, como em /t/[id].
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { getAdminClient } from '@/lib/server-db'
import { DICTS } from '@/lib/i18n/dicts'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
const LANGS = Object.keys(DICTS)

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

async function getContactEmail(): Promise<string> {
  try {
    const client = getAdminClient()
    if (!client) return 'carsaimozambique@gmail.com'
    const { data } = await client.from('site_settings').select('value').eq('key', 'contact_email').maybeSingle()
    const v = (data as { value?: string } | null)?.value
    return (typeof v === 'string' && v.includes('@')) ? v : 'carsaimozambique@gmail.com'
  } catch {
    return 'carsaimozambique@gmail.com'
  }
}

export async function generateMetadata({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}): Promise<Metadata> {
  const sp = await searchParams
  const h = await headers()
  const lang = pickLang(typeof sp.lang === 'string' ? sp.lang : null, h.get('accept-language'))
  const t = makeT(lang)
  return {
    title: `${t('prs.title')} — Carsai Academy`,
    description: t('prs.boilerShort'),
    alternates: { canonical: `${BASE}/press` },
    openGraph: {
      title: `${t('prs.title')} — Carsai Academy`,
      description: t('prs.boilerShort'),
      url: `${BASE}/press`,
      siteName: 'Carsai Academy',
      type: 'website',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Carsai Academy' }],
    },
  }
}

const ASSETS = [
  { file: '/logo.png', key: 'prs.logo', note: 'PNG · fundo transparente' },
  { file: '/logo-white.png', key: 'prs.logo', note: 'PNG · fundos escuros' },
  { file: '/logo-black.png', key: 'prs.logo', note: 'PNG · fundos claros' },
  { file: '/og.png', key: 'prs.title', note: '1200 × 630' },
  { file: '/icon-512.png', key: 'prs.logo', note: '512 × 512' },
] as const

const PALETTE = [
  { hex: '#F97316', name: 'Laranja Carsai', dark: false },
  { hex: '#DC2626', name: 'Vermelho', dark: false },
  { hex: '#0C0A09', name: 'Noite', dark: true },
  { hex: '#FFFFFF', name: 'Branco', dark: false },
]

export default async function PressPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const h = await headers()
  const lang = pickLang(typeof sp.lang === 'string' ? sp.lang : null, h.get('accept-language'))
  const t = makeT(lang)
  const rtl = lang === 'ar'
  const email = await getContactEmail()

  const facts = ['prs.f1', 'prs.f2', 'prs.f3', 'prs.f4', 'prs.f5'].map((k) => t(k))

  return (
    <main dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-stone-50 text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: `${t('prs.title')} — Carsai Academy`,
        url: `${BASE}/press`,
        description: t('prs.sub'),
        isPartOf: { '@type': 'WebSite', name: 'Carsai Academy', url: BASE },
      }) }} />

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        <header className="flex items-center gap-3">
          <img src="/logo.png" alt="Carsai Academy" width={44} height={44} className="w-11 h-11 rounded-xl ring-1 ring-stone-200 bg-white object-contain" />
          <div>
            <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">Carsai Academy</p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{t('prs.title')}</h1>
          </div>
        </header>
        <p className="text-muted-foreground">{t('prs.sub')}</p>

        {/* Boilerplate oficial */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold">{t('sts.about')}</h2>
          <blockquote className="border-s-4 border-orange-500 ps-4 text-stone-800 font-medium leading-relaxed">
            {t('prs.boilerShort')}
          </blockquote>
          <p className="text-stone-600 leading-relaxed">{t('prs.boilerLong')}</p>
        </section>

        {/* Ficha técnica */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{t('prs.facts')}</h2>
          <ul className="space-y-2.5">
            {facts.map((f, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-stone-700">
                <svg className="w-4 h-4 mt-0.5 text-green-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Downloads da marca */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{t('prs.logo')}</h2>
          <ul className="grid sm:grid-cols-2 gap-3">
            {ASSETS.map((a) => (
              <li key={a.file}>
                <a href={a.file} download
                  className="flex items-center gap-3 rounded-xl border border-stone-200 hover:border-orange-400 hover:bg-orange-50/50 transition-colors px-4 py-3 group">
                          <img src={a.file} alt="" width={40} height={40} className="w-10 h-10 rounded-lg object-contain ring-1 ring-stone-200 bg-white shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-stone-800 truncate group-hover:text-orange-700">{a.file.split('/').pop()}</span>
                    <span className="block text-xs text-stone-500">{t(a.key)} · {a.note}</span>
                  </span>
                  <svg className="w-4 h-4 ms-auto text-stone-400 group-hover:text-orange-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Paleta oficial */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">{t('prs.palette')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PALETTE.map((c) => (
              <div key={c.hex} className="rounded-xl border border-stone-200 overflow-hidden">
                <div className="h-16" style={{ background: c.hex, boxShadow: c.hex === '#FFFFFF' ? 'inset 0 0 0 1px #e7e5e4' : undefined }} aria-hidden />
                <div className="px-3 py-2">
                  <p className="text-xs font-semibold text-stone-800">{c.name}</p>
                  <p className="text-xs text-stone-500 font-mono">{c.hex}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5">
            <h3 className="text-sm font-semibold mb-1">{t('prs.usage')}</h3>
            <p className="text-sm text-stone-600 leading-relaxed">{t('prs.usageText')}</p>
          </div>
        </section>

        {/* Contacto */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
          <h2 className="text-lg font-semibold mb-2">{t('prs.contact')}</h2>
          <p className="text-sm text-stone-600">
            <a href={`mailto:${email}`} className="text-orange-600 hover:text-orange-700 font-medium">{email}</a>
            {' · '}
            <Link href="/contact" className="text-stone-500 hover:text-orange-600">{t('n.contact')}</Link>
          </p>
        </section>

        <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm">
          <Link href="/" className="text-orange-600 hover:text-orange-700 font-medium">carsailms.vercel.app</Link>
          <Link href="/status" className="text-stone-500 hover:text-orange-600">{t('sts.title')}</Link>
          <Link href="/docs" className="text-stone-500 hover:text-orange-600">{t('sts.docs')}</Link>
        </footer>
      </div>
    </main>
  )
}
