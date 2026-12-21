// Carsai Academy — página pública de ESTADO DA PLATAFORMA (/status)
// Institucional e honesta: componentes do sistema, latência real da BD medida
// no servidor, versão actual e estatísticas públicas — sem dados pessoais.
// i18n ×8 via ?lang= (prioridade) ou Accept-Language; ilha cliente repete a
// verificação a cada 60 s.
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
    <span aria-hidden style={{ width: 10, height: 10, borderRadius: 999, background: good ? 'var(--olive)' : 'var(--amber)', display: 'inline-block', flex: 'none' }} />
  )

  const row = (good: boolean, label: string, detail: React.ReactNode) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        {dot(good)}
        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{label}</span>
      </div>
      <div style={{ fontSize: '0.85rem', color: 'var(--ink-mute)', textAlign: 'right', flex: 'none' }}>{detail}</div>
    </div>
  )

  const statCard = (v: number | undefined, label: string) => (
    <div className="card card-pad" style={{ textAlign: 'center' }}>
      <p className="stat-num" style={{ fontSize: '1.6rem' }}>{typeof v === 'number' ? v.toLocaleString(lang === 'pt' ? 'pt-PT' : lang) : '—'}</p>
      <p className="t-meta" style={{ marginTop: 6 }}>{label}</p>
    </div>
  )

  return (
    <main dir={rtl ? 'rtl' : 'ltr'} style={{ minHeight: '100vh', background: 'var(--paper)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${t('sts.title')} — Carsai Academy`,
        url: `${BASE}/status`,
        description: t('sts.sub'),
        isPartOf: { '@type': 'WebSite', name: 'Carsai Academy', url: BASE },
      }) }} />

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '48px 16px 64px' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <svg width="44" height="44" viewBox="0 0 100 100" fill="none" aria-hidden="true">
            <g stroke="#F06A4E" strokeWidth="11.6"><path d="M 75.84 64.92 A 29.84 29.84 0 0 1 35.08 75.84" /><path d="M 30.56 77.76 A 33.89 33.89 0 0 1 30.56 22.24" /><path d="M 31.03 17.15 A 37.94 37.94 0 0 1 82.85 31.03" /></g>
          </svg>
          <div>
            <p className="t-meta" style={{ color: 'var(--coral-ink)' }}>Carsai Academy</p>
            <h1 style={{ fontFamily: 'var(--serif)', fontSize: '1.8rem', margin: 0 }}>{t('sts.title')}</h1>
          </div>
        </header>
        <p style={{ color: 'var(--ink-mute)', marginBottom: 20 }}>{t('sts.sub')}</p>

        {/* Estado global */}
        <div className="callout" style={{ borderLeftColor: ok ? 'var(--olive)' : 'var(--amber)', background: ok ? 'var(--olive-tint)' : 'var(--amber-tint)', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <p style={{ fontWeight: 700, color: ok ? 'var(--olive-deep)' : 'var(--amber)' }}>{ok ? t('sts.allGood') : t('sts.degraded')}</p>
            <p style={{ fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
              {t('sts.lastCheck')}: <time dateTime={checkedAt.toISOString()}>{checkedAt.toLocaleString(lang === 'pt' ? 'pt-PT' : lang, { dateStyle: 'medium', timeStyle: 'short' })}</time>
            </p>
          </div>
        </div>

        {/* Componentes */}
        <section className="panel" aria-label="Components">
          <div className="panel-body-tight" style={{ padding: '4px 20px' }}>
            {row(true, t('sts.web'), <span style={{ color: 'var(--olive-deep)', fontWeight: 600 }}>{t('sts.operational')}</span>)}
            {row(true, t('sts.api'), <span style={{ color: 'var(--olive-deep)', fontWeight: 600 }}>{t('sts.operational')}</span>)}
            {row(db.ok, t('sts.db'), db.ok
              ? <span style={{ color: 'var(--olive-deep)', fontWeight: 600 }}>{t('sts.operational')} · {t('sts.dbLatency')} {db.ms} ms</span>
              : <span style={{ color: 'var(--amber)', fontWeight: 600 }}>{t('sts.down')}</span>)}
            {row(true, t('sts.apps'), <span style={{ color: 'var(--olive-deep)', fontWeight: 600 }}>{t('sts.operational')}</span>)}
          </div>
        </section>

        {/* Versão + ilha viva */}
        <section className="panel" style={{ marginTop: 20 }}>
          <div className="panel-body-tight">
            <StatusLive initialMs={db.ms} initialOk={db.ok} version={APP_VERSION} labels={{
              version: t('sts.version'), latency: t('sts.dbLatency'), down: t('sts.down'),
              operational: t('sts.operational'), auto: t('sts.autoRefresh'),
            }} />
          </div>
        </section>

        {/* Estatísticas públicas */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginTop: 20 }} aria-label="Stats">
          {statCard(stats?.published_courses, t('h.statsCourses'))}
          {statCard(stats?.students, t('h.statsStudents'))}
          {statCard(stats?.certificates, t('h.statsCert'))}
        </section>

        <footer style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 24px', marginTop: 32, fontSize: '0.88rem', alignItems: 'center' }}>
          <Link href="/" style={{ color: 'var(--coral-ink)', fontWeight: 700 }}>carsailms.vercel.app</Link>
          <Link href="/press" style={{ color: 'var(--ink-mute)' }}>{t('prs.title')}</Link>
          <Link href="/docs" style={{ color: 'var(--ink-mute)' }}>{t('sts.docs')}</Link>
          <Link href="/about" style={{ color: 'var(--ink-mute)' }}>{t('sts.about')}</Link>
        </footer>
        <p className="t-tiny" style={{ marginTop: 12 }}>{t('sts.autoRefresh')}</p>
      </div>
    </main>
  )
}
