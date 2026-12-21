'use client'

import React, { useEffect, useMemo } from 'react'
import { ArrowRight, Award, BookOpen, Check, Code2, ExternalLink, FlaskConical, GraduationCap, Play, Terminal, Trophy, Users, Zap } from 'lucide-react'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { CourseThumb } from '@/components/lms/shared'
import { SponsorsStrip } from './sponsors'
import type { CourseFull, HomePost, HomeStats } from './types'

function Metric({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: number | null; label: string }) {
  return <div className="carsai-metric"><Icon className="carsai-metric-icon" aria-hidden="true" /><strong>{value === null ? '—' : value.toLocaleString('pt-PT')}</strong><span>{label}</span></div>
}

function EditorialThumb({ src, alt, seed, loading = 'lazy' }: { src?: string | null; alt: string; seed: string; loading?: 'lazy' | 'eager' }) {
  return src ? <img src={src} alt={alt} loading={loading} decoding="async" className="carsai-editorial-thumb" /> : <div className="carsai-editorial-thumb carsai-thumb-fallback" aria-label={alt}><span>carsai / {seed.slice(0, 8)}</span></div>
}

function HomeAmbientMesh() {
  const meshRef = React.useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mesh = meshRef.current
    const host = mesh?.closest<HTMLElement>('.carsai-home-hero')
    if (!mesh || !host || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let targetX = 0
    let targetY = 0
    const render = () => {
      frame = 0
      mesh.style.setProperty('--mesh-x', `${targetX}px`)
      mesh.style.setProperty('--mesh-y', `${targetY}px`)
    }
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 28
      targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 22
      if (!frame) frame = window.requestAnimationFrame(render)
    }
    const onLeave = () => {
      targetX = 0
      targetY = 0
      if (!frame) frame = window.requestAnimationFrame(render)
    }
    host.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerleave', onLeave, { passive: true })
    return () => {
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return <div ref={meshRef} className="carsai-home-ambient" aria-hidden="true" />
}

function CourseCard({ course, index, onOpen }: { course: CourseFull; index: number; onOpen: (id: string) => void }) {
  const level = course.level === 'beginner' ? 'Iniciante' : course.level === 'advanced' ? 'Avançado' : 'Intermédio'
  return <article className="carsai-course-card">
    <div className="carsai-course-thumb"><CourseThumb src={course.thumbnail_base64} alt={course.title} seed={course.id} loading="lazy" /></div>
    <div className="carsai-course-card-top"><span className="carsai-course-number">0{index + 1}</span><span className="carsai-course-status">{course.is_free ? 'Acesso livre' : 'Com certificado'}</span></div>
    <div className="carsai-course-card-body"><p className="carsai-kicker">{course.category_name || 'Formação digital'} · {level}</p><h3>{course.title}</h3><p className="carsai-course-description">{course.short_description || course.description || 'Aprende com aulas práticas e aplicação imediata.'}</p></div>
    <div className="carsai-course-card-meta"><span><BookOpen /> {course.total_lessons || 0} aulas</span><span><Users /> {course.instructor_name || 'Carsai'}</span></div>
    <button className="carsai-card-link" onClick={() => onOpen(course.slug || course.id)}>Ver curso <ArrowRight aria-hidden="true" /></button>
  </article>
}

function LearningPath() {
  const steps = [{ number: '01', title: 'Escolher', body: 'Encontra a formação certa para o teu próximo passo.', icon: BookOpen }, { number: '02', title: 'Aprender', body: 'Aulas claras, materiais acessíveis e progresso guardado.', icon: GraduationCap }, { number: '03', title: 'Praticar', body: 'Experimenta no Lab, escreve código e testa ideias.', icon: FlaskConical }, { number: '04', title: 'Publicar', body: 'Transforma conhecimento num projecto que se pode ver.', icon: Zap }, { number: '05', title: 'Provar', body: 'Mostra o que sabes com certificado e comunidade.', icon: Trophy }]
  return <section className="carsai-path-section" id="journey"><div className="carsai-section-shell"><div className="carsai-section-heading"><div><span className="carsai-kicker">A oficina Carsai</span><h2>Aprender é construir.</h2></div><p>Uma sequência simples para sair da intenção e chegar a uma competência demonstrável.</p></div><div className="carsai-path-list">{steps.map((step) => <div key={step.number} className="carsai-path-step"><span className="carsai-path-number">{step.number}</span><div className="carsai-path-icon"><step.icon aria-hidden="true" /></div><div className="carsai-path-copy"><h3>{step.title}</h3><p>{step.body}</p></div><span className="carsai-path-arrow" aria-hidden="true">↗</span></div>)}</div></div></section>
}

function LabPreview({ onOpen }: { onOpen: () => void }) {
  return <section className="carsai-lab-section"><div className="carsai-section-shell"><div className="carsai-lab-frame"><div className="carsai-lab-copy"><span className="carsai-kicker">Prática sem distância</span><h2>O conhecimento ganha forma no Lab.</h2><p>Editor, terminal e ferramentas num espaço feito para experimentar. Aprende uma ideia, executa-a e guarda o resultado.</p><button className="carsai-action carsai-action-primary" onClick={onOpen}>Abrir o Laboratório <ArrowRight aria-hidden="true" /></button></div><div className="carsai-lab-console" aria-label="Pré-visualização do laboratório de código"><div className="carsai-window-bar"><i /><i /><i /><span>python / exercício-03</span></div><div className="carsai-lab-editor"><div className="carsai-line-numbers">01<br />02<br />03<br />04<br />05<br />06</div><pre><code><span className="syntax-key">def</span> <span className="syntax-name">next_step</span>(<span className="syntax-name">skill</span>):</code>{'\n'}<code>    <span className="syntax-key">return</span> <span className="syntax-string">f"build: {'{'}skill{'}'}"</span></code>{'\n'}<code>{' '}</code>{'\n'}<code><span className="syntax-name">print</span>(<span className="syntax-name">next_step</span>(<span className="syntax-string">"web"</span>))</code>{'\n'}<code className="syntax-output">▸ build: web</code></pre></div><div className="carsai-console-footer"><span className="carsai-console-ok"><Check /> saída pronta</span><span>0.08s</span></div></div></div></div></section>
}

export function HomePage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [courses, setCourses] = React.useState<CourseFull[] | null>(null)
  const [stats, setStats] = React.useState<HomeStats | null>(null)
  const [posts, setPosts] = React.useState<HomePost[] | null>(null)
  useEffect(() => { api.view<CourseFull[]>('courses_public').then((r) => setCourses(r.data || [])).catch(() => setCourses([])); api.view<HomeStats>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null)); api.view<HomePost[]>('blog_list').then((r) => setPosts((r.data || []).slice(0, 3))).catch(() => setPosts([])) }, [])
  const featured = useMemo(() => { const list = courses || []; const selected = list.filter((course) => course.is_featured); return (selected.length ? selected : list).slice(0, 3) }, [courses])
  const instructors = useMemo(() => new Set((courses || []).map((course) => course.instructor_name).filter(Boolean)).size, [courses])
  const dashboard = profile ? (profile.role === 'admin' ? 'admin/dashboard' : profile.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard') : ''
  return <div className="carsai-home carsai-public-surface">
    <section className="carsai-home-hero"><HomeAmbientMesh /><div className="carsai-home-hero-shell"><div className="carsai-home-copy"><span className="carsai-kicker">{t('h.eyebrow')}</span><h1>Aprende a construir o teu próximo passo.</h1><p>{t('h.sub')}</p><div className="carsai-home-actions"><button className="carsai-action carsai-action-primary" onClick={() => navigate('courses')}>{t('h.cta1')} <ArrowRight aria-hidden="true" /></button><button className="carsai-action carsai-action-quiet" onClick={() => navigate('lab')}><FlaskConical aria-hidden="true" /> Abrir o Lab</button>{profile ? <button className="carsai-action carsai-action-quiet" onClick={() => navigate(dashboard)}>{t(profile.role === 'admin' ? 'h.goDashAdmin' : profile.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent')} <ArrowRight aria-hidden="true" /></button> : <button className="carsai-action carsai-action-quiet" onClick={() => navigate('auth', { tab: 'register' })}>{t('h.cta2')}</button>}</div><div className="carsai-hero-note"><span /> Cursos · prática · certificado <span className="carsai-hero-note-rule" /> Moçambique / PALOP</div></div><div className="carsai-hero-object" aria-hidden="true"><div className="carsai-hero-object-mark"><img className="carsai-hero-3d-logo" src="/brand/logo-3d.png" alt="" /><span>build / learn</span></div><div className="carsai-hero-object-line" /></div></div></section>
    <div className="carsai-ad-rail"><AdSlot placement="home_top" /><ExternalAdSlot placement="home_top" /></div>
    <section className="carsai-metrics-section" aria-label="Estatísticas da plataforma"><div className="carsai-section-shell carsai-metrics-grid"><Metric icon={BookOpen} value={stats?.published_courses ?? null} label={t('h.statsCourses')} /><Metric icon={Users} value={stats?.students ?? null} label={t('h.statsStudents')} /><Metric icon={GraduationCap} value={instructors || null} label={t('h.statsInstructors')} /><Metric icon={Award} value={stats?.certificates ?? null} label={t('h.statsCert')} /></div></section>
    <LearningPath />
    <section className="carsai-courses-section"><div className="carsai-section-shell"><div className="carsai-section-heading"><div><span className="carsai-kicker">{t('h.featuredSub')}</span><h2>{t('h.featured')}</h2></div><button className="carsai-text-link" onClick={() => navigate('courses')}>{t('c.viewAll')} <ArrowRight aria-hidden="true" /></button></div>{!courses ? <div className="carsai-course-grid"><div className="carsai-skeleton" /><div className="carsai-skeleton" /><div className="carsai-skeleton" /></div> : featured.length ? <div className="carsai-course-grid" data-testid="featured-courses">{featured.map((course, index) => <CourseCard key={course.id} course={course} index={index} onOpen={(id) => navigate(`course/${id}`)} />)}</div> : <div className="carsai-empty-panel">Ainda não há cursos destacados. Explora o catálogo para encontrar o teu próximo passo.</div>}</div></section>
    <LabPreview onOpen={() => navigate('lab')} />
    {posts && posts.length > 0 && <section className="carsai-posts-section"><div className="carsai-section-shell"><div className="carsai-section-heading"><div><span className="carsai-kicker">{t('h.postsSub')}</span><h2>{t('h.posts')}</h2></div><button className="carsai-text-link" onClick={() => navigate('blog')}>{t('h.morePosts')} <ArrowRight aria-hidden="true" /></button></div><div className="carsai-post-grid">{posts.map((post, index) => <article key={post.id} className="carsai-post-card"><EditorialThumb src={post.thumbnail_base64 || post.cover_base64} alt={post.title} seed={post.id} /><span className="carsai-post-number">0{index + 1}</span><p className="carsai-kicker">{post.author_name || 'Carsai editorial'}</p><h3>{post.title}</h3><p>{post.excerpt || post.content?.replace(/<[^>]+>/g, '').slice(0, 140)}</p><button className="carsai-text-link" onClick={() => navigate(`post/${post.slug || post.id}`)}>Ler artigo <ExternalLink aria-hidden="true" /></button></article>)}</div></div></section>}
    <section className="carsai-proof-section"><div className="carsai-section-shell"><div className="carsai-section-heading"><div><span className="carsai-kicker">Uma plataforma com contexto</span><h2>{t('h.whyTitle')}</h2></div><p>Feita para aprender com clareza, praticar com intenção e levar o resultado contigo.</p></div><div className="carsai-proof-grid">{[{ icon: Play, title: t('h.why1t'), body: t('h.why1d') }, { icon: Award, title: t('h.why2t'), body: t('h.why2d') }, { icon: Code2, title: t('h.why3t'), body: t('h.why3d') }].map(({ icon: Icon, title, body }, index) => <article key={title} className="carsai-proof-card"><span className="carsai-proof-index">0{index + 1}</span><Icon aria-hidden="true" /><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
    <SponsorsStrip />
    <div className="carsai-ad-rail carsai-ad-rail-bottom"><AdSlot placement="home_bottom" /><ExternalAdSlot placement="home_bottom" /></div>
    <section className="carsai-home-cta"><div className="carsai-section-shell carsai-home-cta-inner"><div><span className="carsai-kicker">Carsai LMS</span><h2>{t('h.ctaTitle')}</h2><p>{t('h.ctaSub')}</p></div><button className="carsai-action carsai-action-primary" onClick={() => navigate(profile ? dashboard : 'auth', profile ? undefined : { tab: 'register' })}>{profile ? 'Continuar percurso' : t('h.ctaBtn')} <ArrowRight aria-hidden="true" /></button></div></section>
  </div>
}
