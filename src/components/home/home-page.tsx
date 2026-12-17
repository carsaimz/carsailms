'use client'

import React, { useEffect, useMemo, useRef } from 'react'
import { ArrowRight, Award, BookOpen, Check, Code2, ExternalLink, FlaskConical, GraduationCap, Play, Terminal, Trophy, Users, Zap } from 'lucide-react'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import type { CourseFull, HomePost, HomeStats } from './types'

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        node.dataset.revealed = 'true'
        observer.unobserve(node)
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`carsai-reveal ${className}`} style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}>{children}</div>
}

function DepthStage() {
  const stageRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    let frame = 0
    const paint = () => {
      frame = 0
      const rect = node.parentElement?.getBoundingClientRect()
      if (!rect) return
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height - window.innerHeight)))
      node.style.setProperty('--depth', progress.toFixed(3))
      node.style.setProperty('--pointer-x', `${((window.innerWidth / 2 - (window.innerWidth * 0.5)) / window.innerWidth) * -1}`)
    }
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(paint) }
    paint()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div ref={stageRef} className="carsai-depth-stage" aria-hidden="true">
      <div className="carsai-depth-grid" />
      <div className="carsai-depth-ring carsai-depth-ring-one" />
      <div className="carsai-depth-ring carsai-depth-ring-two" />
      <div className="carsai-depth-index">01 <span>/</span> 05</div>
      <div className="carsai-depth-image">
        <img src="/home/hero-stage.png" width={1024} height={1024} alt="" />
      </div>
      <div className="carsai-depth-terminal">
        <div className="carsai-window-bar"><i /><i /><i /><span>carsai-lab / lesson-01</span></div>
        <pre><code><span className="syntax-key">const</span> <span className="syntax-name">journey</span> = [</code>{'\n'}<code>  <span className="syntax-string">&quot;choose&quot;</span>,</code>{'\n'}<code>  <span className="syntax-string">&quot;learn&quot;</span>,</code>{'\n'}<code>  <span className="syntax-string">&quot;build&quot;</span>,</code>{'\n'}<code>  <span className="syntax-string">&quot;prove&quot;</span></code>{'\n'}<code>]</code></pre>
        <div className="carsai-terminal-status"><span /> execução concluída</div>
      </div>
      <div className="carsai-depth-tag carsai-depth-tag-code"><Code2 /> &lt;/&gt;</div>
      <div className="carsai-depth-tag carsai-depth-tag-book"><BookOpen /> conhecimento</div>
      <div className="carsai-depth-tag carsai-depth-tag-award"><Award /> certificado</div>
    </div>
  )
}

function Metric({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: number | null; label: string }) {
  return (
    <div className="carsai-metric">
      <Icon className="carsai-metric-icon" aria-hidden="true" />
      <strong>{value === null ? '—' : value.toLocaleString('pt-PT')}</strong>
      <span>{label}</span>
    </div>
  )
}

function CourseCard({ course, index, onOpen }: { course: CourseFull; index: number; onOpen: (id: string) => void }) {
  const level = course.level === 'beginner' ? 'Iniciante' : course.level === 'advanced' ? 'Avançado' : 'Intermédio'
  return (
    <article className="carsai-course-card">
      <div className="carsai-course-card-top">
        <span className="carsai-course-number">0{index + 1}</span>
        <span className="carsai-course-status">{course.is_free ? 'Acesso livre' : 'Com certificado'}</span>
      </div>
      <div className="carsai-course-code" aria-hidden="true"><Terminal /> <span>course/{course.slug || course.id}</span></div>
      <div className="carsai-course-card-body">
        <p className="carsai-kicker">{course.category_name || 'Formação digital'} · {level}</p>
        <h3>{course.title}</h3>
        <p className="carsai-course-description">{course.short_description || course.description || 'Aprende com aulas práticas e aplicação imediata.'}</p>
      </div>
      <div className="carsai-course-card-meta">
        <span><BookOpen /> {course.total_lessons || 0} aulas</span>
        <span><Users /> {course.instructor_name || 'Carsai'}</span>
      </div>
      <button className="carsai-card-link" onClick={() => onOpen(course.slug || course.id)}>
        Ver curso <ArrowRight aria-hidden="true" />
      </button>
    </article>
  )
}

function LearningPath() {
  const steps = [
    { number: '01', title: 'Escolher', body: 'Encontra a formação certa para o teu próximo passo.', icon: BookOpen },
    { number: '02', title: 'Aprender', body: 'Aulas claras, materiais acessíveis e progresso guardado.', icon: GraduationCap },
    { number: '03', title: 'Praticar', body: 'Experimenta no Lab, escreve código e testa ideias.', icon: FlaskConical },
    { number: '04', title: 'Publicar', body: 'Transforma conhecimento num projecto que se pode ver.', icon: Zap },
    { number: '05', title: 'Provar', body: 'Mostra o que sabes com certificado e comunidade.', icon: Trophy },
  ]
  return (
    <section className="carsai-path-section" id="journey">
      <div className="carsai-section-shell">
        <Reveal className="carsai-section-heading">
          <div>
            <span className="carsai-kicker">A oficina Carsai</span>
            <h2>Aprender é construir.</h2>
          </div>
          <p>Uma sequência simples para sair da intenção e chegar a uma competência que se consegue demonstrar.</p>
        </Reveal>
        <div className="carsai-path-list">
          {steps.map((step, index) => (
            <Reveal key={step.number} delay={index * 70}>
              <div className="carsai-path-step">
                <span className="carsai-path-number">{step.number}</span>
                <div className="carsai-path-icon"><step.icon aria-hidden="true" /></div>
                <div className="carsai-path-copy"><h3>{step.title}</h3><p>{step.body}</p></div>
                <span className="carsai-path-arrow" aria-hidden="true">↗</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function LabPreview({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="carsai-lab-section">
      <div className="carsai-section-shell">
        <div className="carsai-lab-frame">
          <div className="carsai-lab-copy">
            <span className="carsai-kicker">Prática sem distância</span>
            <h2>O conhecimento ganha forma no Lab.</h2>
            <p>Editor, terminal e ferramentas num espaço feito para experimentar. Aprende uma ideia, executa-a e guarda o resultado.</p>
            <button className="carsai-action carsai-action-primary" onClick={onOpen}>Abrir o Laboratório <ArrowRight aria-hidden="true" /></button>
          </div>
          <div className="carsai-lab-console" aria-label="Pré-visualização do laboratório de código">
            <div className="carsai-window-bar"><i /><i /><i /><span>python / exercício-03</span></div>
            <div className="carsai-lab-editor">
              <div className="carsai-line-numbers">01<br />02<br />03<br />04<br />05<br />06</div>
              <pre><code><span className="syntax-key">def</span> <span className="syntax-name">next_step</span>(<span className="syntax-name">skill</span>):</code>{'\n'}<code>    <span className="syntax-key">return</span> <span className="syntax-string">f&quot;build: {'{'}skill{'}'}&quot;</span></code>{'\n'}<code></code>{'\n'}<code><span className="syntax-name">print</span>(<span className="syntax-name">next_step</span>(<span className="syntax-string">&quot;web&quot;</span>))</code>{'\n'}<code className="syntax-output">▸ build: web</code></pre>
            </div>
            <div className="carsai-console-footer"><span className="carsai-console-ok"><Check /> saída pronta</span><span>0.08s</span></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [courses, setCourses] = React.useState<CourseFull[] | null>(null)
  const [stats, setStats] = React.useState<HomeStats | null>(null)
  const [posts, setPosts] = React.useState<HomePost[] | null>(null)

  useEffect(() => {
    api.view<CourseFull[]>('courses_public').then((r) => setCourses(r.data || [])).catch(() => setCourses([]))
    api.view<HomeStats>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null))
    api.view<HomePost[]>('blog_list').then((r) => setPosts((r.data || []).slice(0, 3))).catch(() => setPosts([]))
  }, [])

  const featured = useMemo(() => {
    const list = courses || []
    const selected = list.filter((course) => course.is_featured)
    return (selected.length ? selected : list).slice(0, 3)
  }, [courses])
  const instructors = useMemo(() => new Set((courses || []).map((course) => course.instructor_name).filter(Boolean)).size, [courses])
  const dashboard = profile ? (profile.role === 'admin' ? 'admin/dashboard' : profile.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard') : ''

  return (
    <div className="carsai-home carsai-public-surface">
      <section className="carsai-home-hero">
        <DepthStage />
        <div className="carsai-home-hero-shell">
          <Reveal className="carsai-home-copy">
            <span className="carsai-kicker carsai-kicker-light">{t('h.eyebrow')}</span>
            <h1>Aprende a construir o teu próximo passo.</h1>
            <p>{t('h.sub')}</p>
            <div className="carsai-home-actions">
              <button className="carsai-action carsai-action-primary" onClick={() => navigate('courses')}>{t('h.cta1')} <ArrowRight aria-hidden="true" /></button>
              <button className="carsai-action carsai-action-quiet" onClick={() => navigate('lab')}><FlaskConical aria-hidden="true" /> Abrir o Lab</button>
              {profile && <button className="carsai-action carsai-action-quiet carsai-action-dashboard" onClick={() => navigate(dashboard)}>{t(profile.role === 'admin' ? 'h.goDashAdmin' : profile.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent')} <ArrowRight aria-hidden="true" /></button>}
              {!profile && <button className="carsai-action carsai-action-quiet" onClick={() => navigate('auth', { tab: 'register' })}>{t('h.cta2')}</button>}
            </div>
            <div className="carsai-hero-note"><span /> Cursos · prática · certificado <span className="carsai-hero-note-rule" /> Moçambique / PALOP</div>
          </Reveal>
        </div>
        <div className="carsai-scroll-cue"><span>desliza para explorar</span><i /></div>
      </section>

      <div className="carsai-ad-rail"><AdSlot placement="home_top" /><ExternalAdSlot placement="home_top" /></div>

      <section className="carsai-metrics-section" aria-label="Estatísticas da plataforma">
        <div className="carsai-section-shell carsai-metrics-grid">
          <Metric icon={BookOpen} value={stats?.published_courses ?? null} label={t('h.statsCourses')} />
          <Metric icon={Users} value={stats?.students ?? null} label={t('h.statsStudents')} />
          <Metric icon={GraduationCap} value={instructors || null} label={t('h.statsInstructors')} />
          <Metric icon={Award} value={stats?.certificates ?? null} label={t('h.statsCert')} />
        </div>
      </section>

      <LearningPath />

      <section className="carsai-courses-section">
        <div className="carsai-section-shell">
          <Reveal className="carsai-section-heading">
            <div><span className="carsai-kicker">{t('h.featuredSub')}</span><h2>{t('h.featured')}</h2></div>
            <button className="carsai-text-link" onClick={() => navigate('courses')}>{t('c.viewAll')} <ArrowRight aria-hidden="true" /></button>
          </Reveal>
          {!courses ? <div className="carsai-course-grid"><div className="carsai-skeleton" /><div className="carsai-skeleton" /><div className="carsai-skeleton" /></div> : featured.length ? (
            <div className="carsai-course-grid" data-testid="featured-courses">
              {featured.map((course, index) => <Reveal key={course.id} delay={index * 80}><CourseCard course={course} index={index} onOpen={(id) => navigate(`course/${id}`)} /></Reveal>)}
            </div>
          ) : <div className="carsai-empty-panel">Ainda não há cursos destacados. Explora o catálogo para encontrar o teu próximo passo.</div>}
        </div>
      </section>

      <LabPreview onOpen={() => navigate('lab')} />

      {posts && posts.length > 0 && (
        <section className="carsai-posts-section">
          <div className="carsai-section-shell">
            <Reveal className="carsai-section-heading"><div><span className="carsai-kicker">{t('h.postsSub')}</span><h2>{t('h.posts')}</h2></div><button className="carsai-text-link" onClick={() => navigate('blog')}>{t('h.morePosts')} <ArrowRight aria-hidden="true" /></button></Reveal>
            <div className="carsai-post-grid">
              {posts.map((post, index) => <Reveal key={post.id} delay={index * 70}><article className="carsai-post-card"><span className="carsai-post-number">0{index + 1}</span><p className="carsai-kicker">{post.author_name || 'Carsai editorial'}</p><h3>{post.title}</h3><p>{post.excerpt || post.content?.replace(/<[^>]+>/g, '').slice(0, 140)}</p><button className="carsai-text-link" onClick={() => navigate(`post/${post.slug || post.id}`)}>Ler artigo <ExternalLink aria-hidden="true" /></button></article></Reveal>)}
            </div>
          </div>
        </section>
      )}

      <section className="carsai-proof-section">
        <div className="carsai-section-shell">
          <Reveal className="carsai-section-heading"><div><span className="carsai-kicker">Uma plataforma com contexto</span><h2>{t('h.whyTitle')}</h2></div><p>Feita para aprender com clareza, praticar com intenção e levar o resultado contigo.</p></Reveal>
          <div className="carsai-proof-grid">
            {[{ icon: Play, title: t('h.why1t'), body: t('h.why1d') }, { icon: Award, title: t('h.why2t'), body: t('h.why2d') }, { icon: Code2, title: t('h.why3t'), body: t('h.why3d') }].map(({ icon: Icon, title, body }, index) => <Reveal key={title} delay={index * 80}><article className="carsai-proof-card"><span className="carsai-proof-index">0{index + 1}</span><Icon aria-hidden="true" /><h3>{title}</h3><p>{body}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      <div className="carsai-ad-rail carsai-ad-rail-bottom"><AdSlot placement="home_bottom" /><ExternalAdSlot placement="home_bottom" /></div>

      <section className="carsai-home-cta">
        <div className="carsai-section-shell carsai-home-cta-inner">
          <div><span className="carsai-kicker carsai-kicker-light">Carsai LMS</span><h2>{t('h.ctaTitle')}</h2><p>{t('h.ctaSub')}</p></div>
          <button className="carsai-action carsai-action-primary" onClick={() => navigate(profile ? dashboard : 'auth', profile ? undefined : { tab: 'register' })}>{profile ? 'Continuar percurso' : t('h.ctaBtn')} <ArrowRight aria-hidden="true" /></button>
        </div>
      </section>
    </div>
  )
}
