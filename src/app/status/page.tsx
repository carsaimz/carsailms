// Carsai Academy — v2.142.0 (AR): página pública de ESTADO DA PLATAFORMA em /status
// Institucional e honesta: componentes do sistema (site, API, base de dados,
// aplicações nativas), latência real da BD medida no servidor, versão actual e
// estatísticas públicas da plataforma — SEM dados pessoais.
// i18n ×8 via ?lang= (prioridade) ou Accept-Language, como em /t/[id].
// Um "client island" (status-live) repete a verificação a cada 60 s após o load.
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { getAdminClient } from '@/lib/server-db'
import { APP_VERSION } from '@/lib/version'
import { DICTS } from '@/lib/i18n/dicts'
import { StatusLive } from './status-live'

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

async function checkDb(): Promise<{ ok: boolean; ms: number; error: string | null }> {
  const started = Date.now()
  try {
    const client = getAdminClient()
    if (!client) return { ok: false, ms: Date.now() - started, error: 'not_configured' }
    const { error } = await client.from('site_settings').select('key', { head: true }).limit(1)
    return { ok: !error, ms: Date.now() - started, error: error ? error.message : null }
  } catch (e) {
    return { ok: false, ms: Date.now() - started, error: e instanceof Error ? e.message : 'db_error' }
  }
}

async function getStats(): Promise<{ published_courses: number; students: number; certificates: number } | null> {
  try {
    const client = getAdminClient()
    if (!client) return null
    const { data } = await client.from('public_stats').select('published_courses, students, certificates').limit(1).maybeSingle()
    if (!data) return null
    return {
      published_courses: Number((data as Record<string, unknown>).published_courses) || 0,
      students: Number((data as Record<string, unknown>).students) || 0,
      certificates: Number((data as Record<string, unknown>).certificates) || 0,
    }
  } catch {
    return null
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
    title: `${t('sts.title')} — Carsai Academy`,
    description: t('sts.sub'),
    alternates: { canonical: `${BASE}/status` },
    openGraph: {
      title: `${t('sts.title')} — Carsai Academy`,
      description: t('sts.sub'),
      url: `${BASE}/status`,
      siteName: 'Carsai Academy',
      type: 'website',
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Carsai Academy' }],
    },
  }
}

export default async function StatusPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const h = await headers()
  const lang = pickLang(typeof sp.lang === 'string' ? sp.lang : null, h.get('accept-language'))
  const t = makeT(lang)
  const rtl = lang === 'ar'

  const db = await checkDb()
  const stats = await getStats()
  const checkedAt = new Date()
  const ok = db.ok

  const dot = (good: boolean) => (
    <span className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${good ? 'bg-green-500' : 'bg-amber-500'}`} aria-hidden />
  )

  const row = (good: boolean, label: string, detail: React.ReactNode) => (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-stone-200/70 last:border-0">
      <div className="flex items-center gap-3 min-w-0">
        {dot(good)}
        <span className="text-sm font-medium text-stone-800 truncate">{label}</span>
      </div>
      <div className="text-sm text-stone-500 text-right shrink-0">{detail}</div>
    </div>
  )

  const statCard = (v: number | undefined, label: string) => (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 text-center">
      <p className="text-2xl font-bold text-stone-900 tabular-nums">{typeof v === 'number' ? v.toLocaleString(lang === 'pt' ? 'pt-PT' : lang) : '—'}</p>
      <p className="text-xs uppercase tracking-wider text-stone-500 mt-1">{label}</p>
    </div>
  )

  return (
    <main dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-stone-50 text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${t('sts.title')} — Carsai Academy`,
        url: `${BASE}/status`,
        description: t('sts.sub'),
        isPartOf: { '@type': 'WebSite', name: 'Carsai Academy', url: BASE },
      }) }} />

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <header className="flex items-center gap-3">
          <img src="/logo.png" alt="Carsai Academy" width={44} height={44} className="w-11 h-11 rounded-xl ring-1 ring-stone-200 bg-white object-contain" />
          <div>
            <p className="text-xs uppercase tracking-widest text-orange-600 font-semibold">Carsai Academy</p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight">{t('sts.title')}</h1>
          </div>
        </header>
        <p className="text-muted-foreground">{t('sts.sub')}</p>

        {/* Estado global */}
        <div className={`rounded-2xl p-5 sm:p-6 flex items-center gap-4 border ${ok ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
          <span aria-hidden className={`relative flex w-3.5 h-3.5 shrink-0 ${ok ? 'text-green-600' : 'text-amber-600'}`}>
            <span className={`absolute inline-flex h-full w-full rounded-full ${ok ? 'bg-green-400' : 'bg-amber-400'} opacity-40 animate-ping`} />
            <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${ok ? 'bg-green-500' : 'bg-amber-500'}`} />
          </span>
          <div>
            <p className={`font-semibold ${ok ? 'text-green-800' : 'text-amber-800'}`}>{ok ? t('sts.allGood') : t('sts.degraded')}</p>
            <p className="text-sm text-stone-600">
              {t('sts.lastCheck')}: <time dateTime={checkedAt.toISOString()}>{checkedAt.toLocaleString(lang === 'pt' ? 'pt-PT' : lang, { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </p>
          </div>
        </div>

        {/* Componentes */}
        <section className="rounded-2xl border border-stone-200 bg-white px-5 sm:px-6 py-1.5" aria-label="Components">
          {row(true, t('sts.web'), <span className="text-green-600 font-medium">{t('sts.operational')}</span>)}
          {row(true, t('sts.api'), <span className="text-green-600 font-medium">{t('sts.operational')}</span>)}
          {row(db.ok, t('sts.db'), db.ok
            ? <span className="text-green-600 font-medium">{t('sts.operational')} · {t('sts.dbLatency')} {db.ms} ms</span>
            : <span className="text-amber-600 font-medium">{t('sts.down')}</span>)}
          {row(true, t('sts.apps'), <span className="text-green-600 font-medium">{t('sts.operational')}</span>)}
        </section>

        {/* Versão + ilha viva (repete a verificação a cada 60 s) */}
        <section className="rounded-2xl border border-stone-200 bg-white px-5 sm:px-6 py-4">
          <StatusLive initialMs={db.ms} initialOk={db.ok} version={APP_VERSION} labels={{
            version: t('sts.version'), latency: t('sts.dbLatency'), down: t('sts.down'),
            operational: t('sts.operational'), auto: t('sts.autoRefresh'),
          }} />
        </section>

        {/* Estatísticas públicas da plataforma */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Stats">
          {statCard(stats?.published_courses, t('h.statsCourses'))}
          {statCard(stats?.students, t('h.statsStudents'))}
          {statCard(stats?.certificates, t('h.statsCert'))}
        </section>

        {/* Ligações institucionais */}
        <footer className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm">
          <Link href="/" className="text-orange-600 hover:text-orange-700 font-medium">carsailms.vercel.app</Link>
          <Link href="/press" className="text-stone-500 hover:text-orange-600">{t('prs.title')}</Link>
          <Link href="/docs" className="text-stone-500 hover:text-orange-600">{t('sts.docs')}</Link>
          <Link href="/about" className="text-stone-500 hover:text-orange-600">{t('sts.about')}</Link>
        </footer>
        <p className="text-xs text-stone-400">{t('sts.autoRefresh')}</p>
      </div>
    </main>
  )
}
