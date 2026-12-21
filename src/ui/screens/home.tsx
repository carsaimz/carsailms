// Carsai LMS — aterragem editorial («atlas de aprendizagem»)
// Estrutura: hero assimétrico → fios numerados (destaques, trilhas, categorias,
// testemunhos) → banda de tinta com a voz da marca → blogue → chamada final.
'use client'
import React, { useEffect, useState } from 'react'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { Btn, Fio, Chip, Empty, Loading, CatDot, cx } from '@/ui/pieces'
import { CourseCard, CourseCover, CoursePrice, type CourseLite } from '@/ui/course-bits'
import { VOICE } from '@/ui/brand'
import { ArrowRight, Star } from 'lucide-react'

interface HomeStats {
  students?: number
  published_courses?: number
  certificates?: number
  instructors?: number
  enrollments?: number
  testimonials?: number
}
interface PathLite {
  id: string
  title: string
  slug?: string
  summary?: string | null
  courses_count?: number
  total_courses?: number
  level?: string | null
}
interface PostLite {
  id: string
  title: string
  slug?: string
  excerpt?: string | null
  published_at?: string | null
  created_at?: string
}
interface TestimonialLite {
  id: string
  quote?: string | null
  content?: string | null
  name?: string | null
  user_name?: string | null
  role?: string | null
  company?: string | null
}

export function HomePage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [courses, setCourses] = useState<CourseLite[] | null>(null)
  const [stats, setStats] = useState<HomeStats | null>(null)
  const [paths, setPaths] = useState<PathLite[] | null>(null)
  const [posts, setPosts] = useState<PostLite[] | null>(null)
  const [voices, setVoices] = useState<TestimonialLite[] | null>(null)
  // frases institucionais oficiais (h.phrases: «A|B|C») — rotação a cada 4 s
  const phrases = (t('h.phrases', '') || '').split('|').filter(Boolean)
  const [phraseIdx, setPhraseIdx] = useState(0)
  useEffect(() => {
    if (phrases.length < 2) return
    const id = window.setInterval(() => setPhraseIdx((i) => (i + 1) % phrases.length), 4000)
    return () => window.clearInterval(id)
  }, [phrases.length])

  useEffect(() => {
    api.view<{ data: CourseLite[] }>('courses_public').then((r) => setCourses((r.data as unknown as CourseLite[]) || [])).catch(() => setCourses([]))
    api.view<HomeStats>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null))
    api.view<PathLite[]>('paths_public').then((r) => setPaths(r.data || [])).catch(() => setPaths([]))
    api.view<PostLite[]>('blog_list').then((r) => setPosts(r.data || [])).catch(() => setPosts([]))
    api.data<TestimonialLite[]>({ op: 'select', table: 'testimonials', filters: [{ op: 'eq', col: 'approved', val: true }], order: { col: 'created_at', ascending: false }, limit: 3 })
      .then((r) => setVoices((r.data as TestimonialLite[]) || [])).catch(() => setVoices([]))
  }, [])

  const featured = (courses || []).filter((c) => c.is_featured).slice(0, 3)
  const latest = (courses || []).slice(0, 6)
  const cats = Array.from(new Set((courses || []).map((c) => c.category_name).filter(Boolean))) as string[]

  return (
    <>
      {/* ─── hero: mensagem à esquerda, palco à direita (7/5) ─── */}
      <section className="hero">
        <div className="wrap split">
          <div>
            <div className="hero-kicker">
              <span className="bar" />
              <span className="t-meta">{t('h.eyebrow') || 'Plataforma académica de Moçambique'}</span>
            </div>
            <h1 className="t-display">{t('h.title') || 'Formação de excelência, de Moçambique para o mundo'}</h1>
            <p className="t-lead" style={{ maxWidth: 480, marginTop: 20 }}>
              {t('h.sub') || 'A plataforma de aprendizagem online da Carsai Mozambique: cursos com certificado, formadores qualificados e tecnologia pensada para Moçambique, a comunidade PALOP e o mundo.'}
            </p>
            {phrases.length > 0 && (
              <p className="t-meta" key={phraseIdx} style={{ marginTop: 14, color: 'var(--coral-ink)', animation: 'fadeIn 400ms ease' }}>
                {phrases[phraseIdx % phrases.length]}
              </p>
            )}
            <div className="hero-cta">
              <Btn v="coral" lg onClick={() => navigate('courses')} icon={<ArrowRight size={16} />}>{t('h.cta1') || 'Explorar cursos'}</Btn>
              <Btn v="out" lg onClick={() => navigate('auth', { tab: 'register' })}>{t('h.cta2') || 'Criar conta grátis'}</Btn>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric"><b>{stats?.students ?? (courses || []).length}</b><span>{t('h.mStudents') || 'estudantes'}</span></div>
              <div className="hero-metric"><b>{stats?.published_courses ?? (courses || []).length}</b><span>{t('h.mCourses') || 'cursos'}</span></div>
              <div className="hero-metric"><b>{stats?.certificates ?? '—'}</b><span>{t('h.mCerts') || 'certificados'}</span></div>
              <div className="hero-metric"><b>{stats?.instructors ?? '—'}</b><span>{t('h.mInstructors') || 'formadores'}</span></div>
            </div>
          </div>
          <div className="hero-stage" style={{ minHeight: 420 }}>
            {/* palco abstracto: trama editorial em SVG (sem fotografia genérica) */}
            <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden="true">
              <rect width="400" height="420" fill="var(--paper-sunken)" />
              <circle cx="330" cy="120" r="150" fill="none" stroke="#F06A4E" strokeWidth="22" strokeDasharray="255 140" transform="rotate(120 330 120)" opacity="0.9" />
              <circle cx="330" cy="120" r="108" fill="none" stroke="#7C8F52" strokeWidth="18" strokeDasharray="200 120" transform="rotate(200 330 120)" opacity="0.8" />
              <circle cx="330" cy="120" r="72" fill="none" stroke="#8B7DB8" strokeWidth="16" strokeDasharray="140 100" transform="rotate(300 330 120)" opacity="0.8" />
              <path d="M0 420 L0 300 L60 300 L60 240 L120 240 L120 180 L180 180 L180 120 L240 120" fill="none" stroke="#201D19" strokeWidth="2" opacity="0.35" />
              <path d="M0 420 L0 340 L40 340 L40 300 L80 300 L80 260 L120 260" fill="none" stroke="#201D19" strokeWidth="2" opacity="0.2" />
            </svg>
            <div className="hero-stage-note">
              <div className="t-meta" style={{ marginBottom: 6, color: 'var(--coral-ink)' }}>{VOICE.next}</div>
              <div className="row" style={{ gap: 10 }}>
                <span className="seal small" style={{ transform: 'rotate(-8deg)' }}>100%</span>
                <p className="t-small" style={{ margin: 0 }}>{t('h.note') || 'Avança ao teu ritmo: aulas curtas, prática guiada e um selo de conclusão em cada curso.'}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 01 destaques ─── */}
      <section className="band-tight">
        <div className="wrap">
          <Fio idx="01" title={t('h.featured') || 'Em destaque'}
            side={<Btn v="ghost" sm onClick={() => navigate('courses')}>{t('c.seeAll') || 'Ver tudo'} →</Btn>} />
          {!courses ? <Loading /> : featured.length === 0
            ? <Empty title={t('h.emptyFeatured') || 'Ainda sem destaques'} body={t('h.emptyFeaturedHint') || 'Os cursos marcados como destaque aparecem primeiro aqui.'} />
            : (
              <div className="grid grid-3">
                {featured.map((c) => <CourseCard key={c.id} course={c} />)}
              </div>
            )}
        </div>
      </section>

      {/* ─── 02 porquê (cartões oficiais h.why1-3) ─── */}
      <section className="band-tight">
        <div className="wrap">
          <Fio idx="02" title={t('h.whyTitle') || 'Porquê o Carsai LMS?'} />
          <div className="grid grid-3">
            {[
              { t: t('h.why1t') || 'Aprende ao teu ritmo', d: t('h.why1d') || '' },
              { t: t('h.why2t') || 'Certificado verificável', d: t('h.why2d') || '' },
              { t: t('h.why3t') || 'Feita para África, aberta ao mundo', d: t('h.why3d') || '' },
            ].map((w) => (
              <div key={w.t} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <h3 className="t-h3">{w.t}</h3>
                <p className="t-small" style={{ color: 'var(--ink-soft)', margin: 0 }}>{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 03 trilhas ─── */}
      {paths && paths.length > 0 && (
        <section className="band-tight">
          <div className="wrap">
            <Fio idx="03" title={t('h.pathsTitle') || 'Trilhas de aprendizagem'}
              side={<Btn v="ghost" sm onClick={() => navigate('paths')}>{t('c.seeAll') || 'Ver tudo'} →</Btn>} />
            <div className="grid grid-3">
              {paths.slice(0, 3).map((p) => (
                <a key={p.id} href={urlFor(`path/${p.slug || p.id}`)} onClick={(e) => { e.preventDefault(); navigate(`path/${p.slug || p.id}`) }}
                  className="card card-hov card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="row-between">
                    <span className="chip chip-lav">{p.courses_count ?? p.total_courses ?? 0} {t('c.courses') || 'cursos'}</span>
                    {p.level && <span className="t-tiny">{p.level}</span>}
                  </div>
                  <h3 className="t-h3">{p.title}</h3>
                  {p.summary && <p className="t-small" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.summary}</p>}
                  <span className="btn-link" style={{ marginTop: 'auto', fontSize: '0.85rem' }}>{t('c.open') || 'Abrir trilha'} →</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── banda de tinta: a voz ─── */}
      <section style={{ background: 'var(--surface-ink)', color: 'var(--on-ink)', margin: 'clamp(32px,6vw,72px) 0' }}>
        <div className="wrap band-tight" style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <p className="t-quote" style={{ flex: 1, minWidth: 260, color: 'var(--on-ink)' }}>
            «{t('h.quote') || 'Uma plataforma de formação feita em Moçambique, para quem aprende fazendo.'}»
          </p>
          <Btn v="on-ink" onClick={() => navigate('courses')}>{t('h.quoteCta') || 'Começar agora'}</Btn>
        </div>
      </section>

      {/* ─── 03 categorias ─── */}
      {cats.length > 0 && (
        <section className="band-tight">
          <div className="wrap">
            <Fio idx="04" title={t('h.categories') || 'Explora por área'} />
            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              {cats.slice(0, 12).map((c) => (
                <Chip key={c} onClick={() => navigate(`courses?cat=${encodeURIComponent(c)}`)}>
                  <CatDot name={c} />{c}
                </Chip>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 04 vozes ─── */}
      {voices && voices.length > 0 && (
        <section className="band-tight">
          <div className="wrap">
            <Fio idx="05" title={t('h.voices') || 'Quem aprendeu, recomenda'}
              side={<Btn v="ghost" sm onClick={() => navigate('testimonials')}>{t('c.seeAll') || 'Ver tudo'} →</Btn>} />
            <div className="grid grid-3">
              {voices.map((v) => (
                <figure key={v.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, margin: 0 }}>
                  <span style={{ color: 'var(--amber)', display: 'flex', gap: 2 }}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}</span>
                  <blockquote className="t-quote" style={{ fontSize: '1.02rem', margin: 0 }}>«{(v.quote || v.content || '').slice(0, 220)}»</blockquote>
                  <figcaption className="t-small" style={{ marginTop: 'auto' }}>
                    <b style={{ color: 'var(--ink)' }}>{v.name || v.user_name || '—'}</b>
                    {v.role && <> · {v.role}{v.company ? `, ${v.company}` : ''}</>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── 05 novidades ─── */}
      {posts && posts.length > 0 && (
        <section className="band-tight">
          <div className="wrap">
            <Fio idx="06" title={t('h.blog') || 'Do blogue'}
              side={<Btn v="ghost" sm onClick={() => navigate('blog')}>{t('c.seeAll') || 'Ver tudo'} →</Btn>} />
            <div>
              {posts.slice(0, 4).map((p) => (
                <a key={p.id} href={urlFor(`post/${p.id}`)} onClick={(e) => { e.preventDefault(); navigate(`post/${p.id}`) }} className="list-row" style={{ cursor: 'pointer' }}>
                  <div className="grow">
                    <div className="list-title">{p.title}</div>
                    {p.excerpt && <div className="t-small" style={{ marginTop: 4 }}>{p.excerpt.slice(0, 140)}</div>}
                  </div>
                  <span className="t-tiny nowrap">{(p.published_at || p.created_at || '').slice(0, 10)}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── chamada final ─── */}
      <section className="band-tight" style={{ paddingBottom: 'clamp(56px, 8vw, 96px)' }}>
        <div className="wrap">
          <div className="panel" style={{ padding: 'clamp(28px, 5vw, 48px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <h2 className="t-h2">{t('h.ctaTitle') || 'Pronto para começar a sua jornada?'}</h2>
              <p className="t-body mt-1" style={{ maxWidth: 460 }}>{t('h.ctaSub') || 'Crie a sua conta gratuita e junte-se aos estudantes que já aprendem aqui.'}</p>
            </div>
            <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
              <Btn v="ink" lg onClick={() => navigate('auth', { tab: 'register' })}>{t('h.cta2') || 'Criar conta grátis'}</Btn>
              <Btn v="out" lg onClick={() => navigate('courses')}>{t('h.cta1') || 'Explorar cursos'}</Btn>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
