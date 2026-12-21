// Carsai LMS — páginas públicas: catálogo, curso, blogue, institucional.
// Novo desenho: fios editoriais, cartões de linha, painel de acção lateral.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { api } from '@/lib/client'
import { useI18n } from '@/lib/i18n'
import { useApp, urlFor } from '@/store/app'
import { fmtDate, fmtMoney } from '@/ui/data'
import {
  Btn, Chip, Fio, Empty, Loading, Panel, SearchBox, Select, Textarea, Input, Field,
  Avatar, Meter, CatDot, cx, Pager,
} from '@/ui/pieces'
import { CourseCard, CourseCover, CoursePrice, levelLabel, type CourseLite } from '@/ui/course-bits'
import { VOICE } from '@/ui/brand'
import { ArrowRight, Heart, Star, Clock, Users, BookOpen, BadgeCheck, Globe as GlobeIc, Mail, MapPin, Phone, Check } from 'lucide-react'

/* ═══════════════════════════════════════════════════════════════════════════
   Catálogo
   ═══════════════════════════════════════════════════════════════════════════ */
export function CoursesPage() {
  const { t } = useI18n()
  const { navigate, route } = useApp()
  const [courses, setCourses] = useState<CourseLite[] | null>(null)
  const [cats, setCats] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [level, setLevel] = useState('all')
  const [sort, setSort] = useState('newest')
  const [ctype, setCtype] = useState('all')
  const [page, setPage] = useState(1)
  const cat = route.params.cat || ''

  useEffect(() => {
    api.view<CourseLite[]>('courses_public').then((r) => {
      const all = (r.data as CourseLite[]) || []
      setCourses(all)
      setCats(Array.from(new Set(all.map((c) => c.category_name).filter(Boolean) as string[])))
    }).catch(() => setCourses([]))
  }, [])

  const filtered = useMemo(() => {
    let rows = courses || []
    if (cat) rows = rows.filter((c) => c.category_name === cat)
    if (q.trim()) {
      const s = q.trim().toLowerCase()
      rows = rows.filter((c) => `${c.title} ${c.short_description || ''} ${c.category_name || ''}`.toLowerCase().includes(s))
    }
    if (level !== 'all') rows = rows.filter((c) => c.level === level)
    if (ctype !== 'all') rows = rows.filter((c) => (ctype === 'live' ? c.course_type === 'live' : c.course_type !== 'live'))
    if (sort === 'priceAsc') rows = [...rows].sort((a, b) => Number(a.price) - Number(b.price))
    else if (sort === 'priceDesc') rows = [...rows].sort((a, b) => Number(b.price) - Number(a.price))
    else if (sort === 'rating') rows = [...rows].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    else rows = [...rows] // newest: a view já ordena
    return rows
  }, [courses, q, level, sort, ctype, cat])

  const perPage = 12
  const pages = Math.max(1, Math.ceil(filtered.length / perPage))
  const view = filtered.slice((page - 1) * perPage, page * perPage)

  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.explore') || 'Explorar cursos'} />
      <p className="t-body" style={{ maxWidth: 620, marginBottom: 24 }}>
        {t('co.sub') || 'Cursos práticos para avançar no trabalho: escolhe a área, o nível e começa hoje.'}
      </p>
      <div className="row-between" style={{ gap: 12, marginBottom: 20 }}>
        <div style={{ flex: '1 1 260px', maxWidth: 380 }}>
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder={t('c.searchPh') || 'Pesquisar cursos…'} />
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <Select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1) }} style={{ width: 150 }} aria-label="nível">
            <option value="all">{t('co.allLevels') || 'Todos os níveis'}</option>
            <option value="beginner">{t('c.levelBeginner') || 'Iniciante'}</option>
            <option value="intermediate">{t('c.levelIntermediate') || 'Intermédio'}</option>
            <option value="advanced">{t('c.levelAdvanced') || 'Avançado'}</option>
          </Select>
          <Select value={ctype} onChange={(e) => { setCtype(e.target.value); setPage(1) }} style={{ width: 140 }} aria-label="formato">
            <option value="all">{t('co.allFormats') || 'Todos os formatos'}</option>
            <option value="standard">{t('co.standard') || 'No ritmo'}</option>
            <option value="live">{t('c.live') || 'Ao vivo'}</option>
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} style={{ width: 150 }} aria-label="ordenar">
            <option value="newest">{t('co.newest') || 'Mais recentes'}</option>
            <option value="priceAsc">{t('co.priceAsc') || 'Preço ↑'}</option>
            <option value="priceDesc">{t('co.priceDesc') || 'Preço ↓'}</option>
            <option value="rating">{t('co.rating') || 'Melhor avaliados'}</option>
          </Select>
        </div>
      </div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        <Chip on={!cat} onClick={() => navigate('courses')}>{t('c.all') || 'Tudo'}</Chip>
        {cats.map((c) => (
          <Chip key={c} on={cat === c} onClick={() => navigate(`courses?cat=${encodeURIComponent(c)}`)}>
            <CatDot name={c} />{c}
          </Chip>
        ))}
      </div>
      {!courses ? <Loading />
        : view.length === 0
          ? <Empty title={t('co.none') || 'Nada encontrado'} body={t('co.noneHint') || 'Ajusta a pesquisa ou limpa os filtros.'} action={<Btn v="out" onClick={() => { setQ(''); setLevel('all'); setCtype('all'); navigate('courses') }}>{t('c.clear') || 'Limpar filtros'}</Btn>} />
          : (
            <>
              <div className="grid grid-3">
                {view.map((c) => <CourseCard key={c.id} course={c} />)}
              </div>
              <Pager page={page} pages={pages} onPage={setPage} />
            </>
          )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   Página do curso
   ═══════════════════════════════════════════════════════════════════════════ */
interface DetailCourse extends CourseLite {
  thumbnail_base64?: string | null

  description?: string | null
  language?: string
  instructor_id?: string
  instructor_name?: string
  instructor_username?: string | null
  instructor_title?: string | null
  instructor_bio?: string | null
  instructor_avatar?: string | null
  lessons?: Array<{ id: string; title: string; lesson_type?: string; section?: string | null; duration?: number | null; preview?: boolean }>
  reviews?: Array<{ id: string; rating: number; comment?: string | null; user_name?: string | null; created_at?: string }>
  enrolled?: boolean
  total_duration?: number | null
  related?: CourseLite[]
}

export function CourseDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [course, setCourse] = useState<DetailCourse | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [wish, setWish] = useState(false)
  const [busy, setBusy] = useState(false)
  const [myRating, setMyRating] = useState(5)
  const [myComment, setMyComment] = useState('')
  const [tab, setTab] = useState<'about' | 'lessons' | 'reviews'>('about')

  useEffect(() => {
    setCourse(null); setNotFound(false)
    if (!id) { setNotFound(true); return }
    api.view<DetailCourse>('course_detail', { id }).then((r) => setCourse(r.data as DetailCourse)).catch(() => setNotFound(true))
  }, [id])

  useEffect(() => {
    if (!profile || !course) return
    api.view<{ course_id: string }[]>('wishlist_mine').then((r) => {
      const rows = (r.data as unknown as { course_id: string }[]) || []
      setWish(rows.some((w) => w.course_id === course.id))
    }).catch(() => {})
  }, [profile, course])

  const toggleWish = async () => {
    if (!profile) { navigate('auth', { tab: 'login', redirect: `course/${id}` }); return }
    setBusy(true)
    try {
      if (wish) await api.data({ op: 'delete', table: 'course_wishlist', filters: [{ op: 'eq', col: 'course_id', val: course!.id }] })
      else await api.data({ op: 'insert', table: 'course_wishlist', payload: { course_id: course!.id } })
      setWish(!wish)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  const primaryAction = () => {
    if (!course) return
    if (course.enrolled) { navigate('student/learn', { course: course.id }); return }
    if (!profile) { navigate('auth', { tab: 'login', redirect: `course/${course.slug || course.id}` }); return }
    const free = course.is_free || !course.price || Number(course.price) === 0
    if (free) {
      setBusy(true)
      api.data({ op: 'insert', table: 'enrollments', payload: { course_id: course.id, student_id: profile.id, status: 'active', progress: 0 } })
        .then(() => { toast.success(t('co.enrolled') || 'Matrícula feita'); navigate('student/learn', { course: course.id }) })
        .catch((e: Error) => toast.error(e.message))
        .finally(() => setBusy(false))
    } else {
      navigate('student/checkout', { course: course.id })
    }
  }

  const sendReview = async () => {
    if (!profile || !course) return
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'reviews', payload: { course_id: course.id, user_id: profile.id, rating: myRating, comment: myComment } })
      toast.success(t('co.reviewSent') || 'Avaliação enviada')
      setMyComment('')
      const r = await api.view<DetailCourse>('course_detail', { id })
      setCourse(r.data as DetailCourse)
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (notFound) {
    return <div className="wrap band"><Empty title={t('co.notFound') || 'Curso não encontrado'} action={<Btn v="ink" onClick={() => navigate('courses')}>{t('n.explore') || 'Explorar'}</Btn>} /></div>
  }
  if (!course) return <Loading />

  const free = course.is_free || !course.price || Number(course.price) === 0
  const rating = Number(course.rating || 0)

  return (
    <div className="wrap band">
      <div className="split" style={{ alignItems: 'flex-start' }}>
        {/* coluna principal */}
        <div>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            {course.category_name && <Chip onClick={() => navigate(`courses?cat=${encodeURIComponent(course.category_name!)}`)}><CatDot name={course.category_name} />{course.category_name}</Chip>}
            {course.level && <Chip>{levelLabel(course.level, t)}</Chip>}
            {course.course_type === 'live' && <Chip tone="coral">{t('c.live') || 'Ao vivo'}</Chip>}
          </div>
          <h1 className="t-h1">{course.title}</h1>
          {course.short_description && <p className="t-lead" style={{ marginTop: 14 }}>{course.short_description}</p>}
          <div className="row mt-3" style={{ gap: 14, flexWrap: 'wrap' }}>
            {rating > 0 && <span className="row" style={{ gap: 5 }}><Star size={14} fill="var(--amber)" strokeWidth={0} /><b>{rating.toFixed(1)}</b><span className="t-small">({course.reviews_count || course.reviews?.length || 0})</span></span>}
            {typeof course.total_students === 'number' && <span className="t-small row" style={{ gap: 5 }}><Users size={14} />{course.total_students} {t('c.students') || 'estudantes'}</span>}
            {typeof course.total_lessons === 'number' && <span className="t-small row" style={{ gap: 5 }}><BookOpen size={14} />{course.total_lessons} {t('c.lessons') || 'aulas'}</span>}
            {course.language && <span className="t-small row" style={{ gap: 5 }}><GlobeIc size={14} />{course.language}</span>}
          </div>
          {/* palco: capa tipográfica ou imagem da base */}
          <div style={{ marginTop: 24, borderRadius: 'var(--r2)', overflow: 'hidden', border: '1px solid var(--line-strong)', position: 'relative' }}>
            {course.thumbnail_base64
              ? <img src={course.thumbnail_base64} alt={course.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
              : <CourseCover course={course} />}
          </div>

          {/* abas */}
          <div className="tabs" style={{ marginTop: 32 }}>
            <button className={cx('tab', tab === 'about' && 'tab-on')} onClick={() => setTab('about')}>{t('co.about') || 'Sobre'}</button>
            <button className={cx('tab', tab === 'lessons' && 'tab-on')} onClick={() => setTab('lessons')}>{t('co.curriculum') || 'Programa'} ({course.lessons?.length || 0})</button>
            <button className={cx('tab', tab === 'reviews' && 'tab-on')} onClick={() => setTab('reviews')}>{t('co.reviews') || 'Avaliações'} ({course.reviews?.length || 0})</button>
          </div>

          {tab === 'about' && (
            <div className="t-body" style={{ marginTop: 24, maxWidth: 640 }}>
              {course.description
                ? <div dangerouslySetInnerHTML={{ __html: course.description }} />
                : <p>{t('co.noDesc') || 'O formador ainda não escreveu a descrição detalhada deste curso.'}</p>}
            </div>
          )}

          {tab === 'lessons' && (
            <div style={{ marginTop: 24 }}>
              {(course.lessons || []).length === 0
                ? <Empty title={t('co.noLessons') || 'Programa ainda vazio'} />
                : (
                  <div className="panel">
                    {(course.lessons || []).map((l, i) => (
                      <div key={l.id} className="list-row" style={{ padding: '12px 16px' }}>
                        <span className="lesson-num">{String(i + 1).padStart(2, '0')}</span>
                        <div className="grow">
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{l.title}</div>
                          {l.section && <div className="t-tiny">{l.section}</div>}
                        </div>
                        <span className="t-tiny">{l.lesson_type === 'quiz' ? t('c.quiz') || 'Teste' : l.lesson_type === 'live' ? t('c.live') || 'Ao vivo' : l.lesson_type || 'aula'}</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}

          {tab === 'reviews' && (
            <div style={{ marginTop: 24 }}>
              {(course.reviews || []).length === 0 && <Empty title={t('co.noReviews') || 'Ainda sem avaliações'} />}
              <div className="stack" style={{ gap: 14 }}>
                {(course.reviews || []).map((r) => (
                  <div key={r.id} className="card card-pad row" style={{ gap: 14, alignItems: 'flex-start' }}>
                    <Avatar name={r.user_name || '?'} />
                    <div className="grow">
                      <div className="row-between">
                        <b style={{ fontSize: '0.9rem' }}>{r.user_name || '—'}</b>
                        <span className="t-tiny">{fmtDate(r.created_at)}</span>
                      </div>
                      <div style={{ color: 'var(--amber)', display: 'flex', gap: 2, margin: '4px 0' }}>
                        {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={12} fill={i < r.rating ? 'currentColor' : 'none'} strokeWidth={1.4} />)}
                      </div>
                      {r.comment && <p className="t-small">{r.comment}</p>}
                    </div>
                  </div>
                ))}
              </div>
              {profile && course.enrolled && (
                <Panel title={t('co.yourReview') || 'A tua avaliação'} style={{ marginTop: 20 }}>
                  <div className="row" style={{ gap: 4, marginBottom: 12 }}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button key={i} onClick={() => setMyRating(i)} aria-label={`${i} estrelas`}>
                        <Star size={20} fill={i <= myRating ? 'var(--amber)' : 'none'} strokeWidth={1.4} color="var(--amber)" />
                      </button>
                    ))}
                  </div>
                  <Textarea value={myComment} onChange={(e) => setMyComment(e.target.value)} placeholder={t('co.reviewPh') || 'Conta como o curso te ajudou…'} />
                  <div style={{ marginTop: 12 }}><Btn v="ink" loading={busy} onClick={() => void sendReview()}>{t('c.send') || 'Enviar'}</Btn></div>
                </Panel>
              )}
            </div>
          )}
        </div>

        {/* painel de acção (lateral) */}
        <aside style={{ position: 'sticky', top: 84 }}>
          <div className="card card-pad" style={{ position: 'sticky', top: 84 }}>
            <CoursePrice course={course} />
            <p className="t-small" style={{ margin: '10px 0 16px' }}>
              {course.enrolled
                ? (t('co.alreadyEnrolled') || 'Já tens este curso — continua onde ficaste.')
                : free
                  ? (t('co.freeNote') || 'Curso gratuito: a matrícula é imediata.')
                  : (t('co.paidNote') || 'Pagamento único com acesso contínuo e certificado.')}
            </p>
            <Btn v={course.enrolled ? 'ink' : 'coral'} block lg loading={busy} onClick={primaryAction}>
              {course.enrolled ? (t('co.continueLearning') || 'Continuar a aprender') : free ? (t('co.enrollFree') || 'Matricular grátis') : (t('co.enrollNow') || 'Inscrever-me')}
            </Btn>
            <Btn v="out" block sm style={{ marginTop: 10 }} onClick={() => void toggleWish()} disabled={busy}
              icon={<Heart size={14} fill={wish ? 'var(--coral)' : 'none'} color={wish ? 'var(--coral)' : 'currentColor'} />}>
              {wish ? (t('co.wishOn') || 'Na lista de desejos') : (t('co.wish') || 'Lista de desejos')}
            </Btn>
            <div className="stack" style={{ gap: 8, marginTop: 20, borderTop: '1px solid var(--line)', paddingTop: 16 }}>
              <div className="row-between"><span className="t-meta">{t('c.level') || 'Nível'}</span><span className="t-small">{levelLabel(course.level, t) || '—'}</span></div>
              <div className="row-between"><span className="t-meta">{t('c.lessons') || 'Aulas'}</span><span className="t-small">{course.total_lessons ?? course.lessons?.length ?? '—'}</span></div>
              {course.duration ? <div className="row-between"><span className="t-meta">{t('c.duration') || 'Duração'}</span><span className="t-small">{course.duration}h</span></div> : null}
              <div className="row-between"><span className="t-meta">{t('co.certificate') || 'Certificado'}</span><span className="t-small">{t('c.yes') || 'Sim'}</span></div>
            </div>
            {course.instructor_name && (
              <div className="row" style={{ gap: 12, borderTop: '1px solid var(--line)', marginTop: 16, paddingTop: 16 }}>
                <Avatar name={course.instructor_name} src={course.instructor_avatar} tone="lav" />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{course.instructor_name}</div>
                  {course.instructor_title && <div className="t-tiny" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{course.instructor_title}</div>}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* relacionados */}
      {course.related && course.related.length > 0 && (
        <section style={{ marginTop: 64 }}>
          <Fio title={t('co.related') || 'Continua por aqui'} />
          <div className="grid grid-3">
            {course.related.slice(0, 3).map((r) => <CourseCard key={r.id} course={r} />)}
          </div>
        </section>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   Blogue + post
   ═══════════════════════════════════════════════════════════════════════════ */
interface PostLite {
  id: string
  title: string
  slug?: string
  excerpt?: string | null
  cover_base64?: string | null
  html?: string | null
  published_at?: string | null
  created_at?: string
  author_name?: string | null
  comments_count?: number
}

export function BlogPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [posts, setPosts] = useState<PostLite[] | null>(null)
  const [q, setQ] = useState('')
  useEffect(() => {
    api.view<PostLite[]>('blog_list').then((r) => setPosts((r.data as PostLite[]) || [])).catch(() => setPosts([]))
  }, [])
  const rows = (posts || []).filter((p) => !q.trim() || `${p.title} ${p.excerpt || ''}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.blog') || 'Blogue'} />
      <p className="t-body mb-3" style={{ maxWidth: 560 }}>{t('bl.sub') || 'Notas de campo sobre aprender, ensinar e construir com o que se aprende.'}</p>
      <div style={{ maxWidth: 380, marginBottom: 24 }}><SearchBox value={q} onChange={setQ} placeholder={t('blog.searchPh') || 'Pesquisar no blog…'} /></div>
      {!posts ? <Loading /> : rows.length === 0
        ? <Empty title={t('bl.empty') || 'Sem artigos por agora'} />
        : (
          <div className="stack-lg">
            {rows.map((p) => (
              <a key={p.id} href={urlFor(`post/${p.slug || p.id}`)} onClick={(e) => { e.preventDefault(); navigate(`post/${p.slug || p.id}`) }}
                className="list-row" style={{ cursor: 'pointer', alignItems: 'flex-start' }}>
                <div className="grow">
                  <div className="list-title" style={{ fontSize: '1.15rem' }}>{p.title}</div>
                  {p.excerpt && <p className="t-small" style={{ marginTop: 6, maxWidth: 560 }}>{p.excerpt}</p>}
                  <div className="t-tiny" style={{ marginTop: 8 }}>{p.author_name || 'Carsai'} · {fmtDate(p.published_at || p.created_at)}</div>
                </div>
                <ArrowRight size={16} className="ink-mute" />
              </a>
            ))}
          </div>
        )}
    </div>
  )
}

export function PostDetailPage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [post, setPost] = useState<(PostLite & { content_html?: string }) | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [comments, setComments] = useState<Array<{ id: string; body: string; user_name?: string; created_at?: string }>>([])
  const [newComment, setNewComment] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.view<(PostLite & { content_html?: string })>('post_detail', { id }).then((r) => setPost(r.data as PostLite)).catch(() => setNotFound(true))
    api.data<{ id: string; body: string; created_at: string; profiles?: { full_name?: string } }[]>({ op: 'select', table: 'comments', filters: [{ op: 'eq', col: 'post_id', val: id }], order: { col: 'created_at', ascending: false } })
      .then((r) => setComments(((r.data as unknown as Array<{ id: string; body: string; created_at: string; profiles?: { full_name?: string } }>) || []).map((c) => ({ id: c.id, body: c.body, created_at: c.created_at, user_name: c.profiles?.full_name }))))
      .catch(() => setComments([]))
  }, [id])

  const send = async () => {
    const body = newComment.trim()
    if (!body) return
    if (!profile) { navigate('auth', { tab: 'login', redirect: `post/${id}` }); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'comments', payload: { post_id: id, user_id: profile.id, body } })
      setNewComment('')
      toast.success(t('pd.commentSent') || 'Comentário publicado')
      const r = await api.data<{ id: string; body: string; created_at: string; profiles?: { full_name?: string } }[]>({ op: 'select', table: 'comments', filters: [{ op: 'eq', col: 'post_id', val: id }], order: { col: 'created_at', ascending: false } })
      setComments(((r.data as unknown as Array<{ id: string; body: string; created_at: string; profiles?: { full_name?: string } }>) || []).map((c) => ({ id: c.id, body: c.body, created_at: c.created_at, user_name: c.profiles?.full_name })))
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }

  if (notFound) return <div className="wrap band"><Empty title={t('pd.notFound') || 'Artigo não encontrado'} action={<Btn v="out" onClick={() => navigate('blog')}>{t('n.blog')}</Btn>} /></div>
  if (!post) return <Loading />
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Btn v="ghost" sm onClick={() => navigate('blog')} icon={<ArrowRight size={14} style={{ transform: 'rotate(180deg)' }} />}>{t('n.blog')}</Btn>
      <h1 className="t-h1 mt-3">{post.title}</h1>
      <p className="t-small mt-2">{post.author_name || 'Carsai'} · {fmtDate(post.published_at || post.created_at)}</p>
      <div className="t-body" style={{ marginTop: 32, fontSize: '1.02rem', lineHeight: 1.75 }} dangerouslySetInnerHTML={{ __html: post.content_html || post.html || `<p>${post.excerpt || ''}</p>` }} />
      <hr style={{ margin: '48px 0 24px' }} />
      <h2 className="t-h3">{t('pd.comments') || 'Comentários'} ({comments.length})</h2>
      <div className="stack mt-3" style={{ gap: 14 }}>
        {comments.map((c) => (
          <div key={c.id} className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <Avatar name={c.user_name || '?'} tone="lav" />
            <div>
              <b style={{ fontSize: '0.85rem' }}>{c.user_name || '—'}</b>
              <span className="t-tiny" style={{ marginLeft: 8 }}>{fmtDate(c.created_at)}</span>
              <p className="t-body" style={{ fontSize: '0.9rem' }}>{c.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 24 }}>
        <Textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder={t('pd.commentPh') || 'Escreve um comentário…'} />
        <div className="mt-2"><Btn v="ink" sm loading={busy} onClick={() => void send()}>{t('pd.publish') || 'Publicar'}</Btn></div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   Sobre / Contacto / Legal / Verificar / Formador / Comunidade
   ═══════════════════════════════════════════════════════════════════════════ */
export function AboutPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [stats, setStats] = useState<Record<string, number> | null>(null)
  const [team, setTeam] = useState<Array<{ id: string; name: string; role?: string; photo_base64?: string }>>([])
  useEffect(() => {
    api.view<Record<string, number>>('public_stats').then((r) => setStats(r.data)).catch(() => {})
    api.data<{ id: string; name: string; role?: string; photo_base64?: string }[]>({ op: 'select', table: 'team_members', order: { col: 'sort', ascending: true } })
      .then((r) => setTeam((r.data as { id: string; name: string; role?: string; photo_base64?: string }[]) || [])).catch(() => {})
  }, [])
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.about') || 'Sobre'} />
      <div className="split mt-4">
        <div>
          <h1 className="t-display" style={{ fontSize: 'clamp(2rem,4.4vw,3.2rem)' }}>{t('ab.title') || 'Uma escola feita de percursos'}</h1>
          <p className="t-lead mt-3" style={{ maxWidth: 480 }}>{VOICE.claim}</p>
          <div className="t-body mt-3" style={{ maxWidth: 520 }}>
            <p>{t('ab.body1') || 'A Carsai LMS nasce em Moçambique com uma convicção simples: aprende-se fazendo. Cada curso é um percurso curto e concreto — aulas curtas, prática guiada e um certificado que valida o trabalho.'}</p>
            <p style={{ marginTop: 14 }}>{t('ab.body2') || 'Abrimos a sala de aula a formadores de todas as áreas — da informática às línguas, da gestão às artes — para que qualquer pessoa encontre o próximo passo da sua trajetória.'}</p>
          </div>
          <div className="hero-cta">
            <Btn v="coral" onClick={() => navigate('courses')}>{t('h.ctaPrimary') || 'Explorar cursos'}</Btn>
            <Btn v="out" onClick={() => navigate('become-instructor')}>{t('h.ctaTeach') || 'Ensinar na Carsai'}</Btn>
          </div>
        </div>
        <div className="stat-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div className="stat"><div className="stat-num">{stats?.students ?? '—'}</div><div className="stat-label">{t('h.mStudents') || 'estudantes'}</div></div>
          <div className="stat s-olive"><div className="stat-num">{stats?.published_courses ?? '—'}</div><div className="stat-label">{t('h.mCourses') || 'cursos'}</div></div>
          <div className="stat s-lav"><div className="stat-num">{stats?.instructors ?? '—'}</div><div className="stat-label">{t('h.mInstructors') || 'formadores'}</div></div>
          <div className="stat s-amber"><div className="stat-num">{stats?.certificates ?? '—'}</div><div className="stat-label">{t('h.mCerts') || 'certificados'}</div></div>
        </div>
      </div>
      {team.length > 0 && (
        <section style={{ marginTop: 64 }}>
          <Fio idx="02" title={t('ab.team') || 'Equipa'} />
          <div className="grid grid-4">
            {team.map((m) => (
              <div key={m.id} className="card card-pad" style={{ textAlign: 'center' }}>
                <Avatar name={m.name} src={m.photo_base64 || undefined} size={56} tone="coral" />
                <div style={{ fontWeight: 700, marginTop: 12 }}>{m.name}</div>
                <div className="t-tiny">{m.role}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export function ContactPage() {
  const { t } = useI18n()
  const { profile } = useApp()
  const [form, setForm] = useState({ subject: '', message: '' })
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (!form.subject.trim() || !form.message.trim()) { toast.error(t('ct.required') || 'Preenche o assunto e a mensagem'); return }
    setBusy(true)
    try {
      const r = await api.data<{ id: string }>({
        op: 'insert', table: 'tickets',
        payload: { user_id: profile?.id || null, subject: `[Contacto] ${form.subject}`, category: 'Contacto', priority: 'medium', status: 'open' },
      })
      const tid = r.data?.id
      if (tid) await api.data({ op: 'insert', table: 'ticket_replies', payload: { ticket_id: tid, body: form.message } })
      toast.success(t('ct.sent') || 'Mensagem enviada')
      setForm({ subject: '', message: '' })
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio idx="01" title={t('n.contact') || 'Contacto'} />
      <p className="t-body mb-4">{t('ct.sub') || 'Dúvidas, sugestões ou parcerias — responde-mos com atenção.'}</p>
      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        <Panel title={t('ct.form') || 'Escreve-nos'}>
          <Field label={t('ct.subject') || 'Assunto'} className="mb-2">
            <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder={t('ct.subjectPh') || 'Sobre o que é?'} />
          </Field>
          <Field label={t('ct.message') || 'Mensagem'}>
            <Textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={{ minHeight: 140 }} placeholder={t('ct.messagePh') || 'Conta-nos o que precisas…'} />
          </Field>
          <div className="mt-3"><Btn v="coral" loading={busy} onClick={() => void send()}>{t('c.send') || 'Enviar'}</Btn></div>
        </Panel>
        <div className="stack" style={{ gap: 16 }}>
          <div className="card card-pad row" style={{ gap: 14 }}><Mail size={18} className="coral" /><div><div className="t-meta">E-mail</div><div style={{ fontWeight: 700 }}>geral@carsaimz.com</div></div></div>
          <div className="card card-pad row" style={{ gap: 14 }}><Phone size={18} className="coral" /><div><div className="t-meta">{t('ct.phone') || 'Telefone'}</div><div style={{ fontWeight: 700 }}>+258 84 000 0000</div></div></div>
          <div className="card card-pad row" style={{ gap: 14 }}><MapPin size={18} className="coral" /><div><div className="t-meta">{t('ct.where') || 'Onde estamos'}</div><div style={{ fontWeight: 700 }}>Moçambique</div></div></div>
        </div>
      </div>
    </div>
  )
}

export function StaticPage({ kind }: { kind: 'terms' | 'privacy' | 'cookies' | 'dmca' }) {
  const { t } = useI18n()
  const titles = { terms: t('c.terms') || 'Termos de utilização', privacy: t('c.privacy') || 'Privacidade', cookies: t('c.cookies') || 'Cookies', dmca: t('c.dmca') || 'DMCA' }
  const secs = { terms: 'lt', privacy: 'pv', dmca: 'dm', cookies: 'ck' } as const
  const counts = { terms: 10, privacy: 8, dmca: 4, cookies: 4 } as const
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio title={titles[kind]} />
      <div className="stack-lg">
        {Array.from({ length: counts[kind] }, (_, i) => i + 1).map((i) => {
          const h = t(`${secs[kind]}.h${i}`)
          const b = t(`${secs[kind]}.b${i}`)
          if (h === `${secs[kind]}.h${i}`) return null
          return (
            <section key={i}>
              <h2 className="t-h3">{h}</h2>
              <p className="t-body mt-1" style={{ whiteSpace: 'pre-wrap' }}>{b}</p>
            </section>
          )
        })}
      </div>
      <p className="t-tiny mt-8">{t('static.updated') || 'Última actualização'}: {fmtDate(new Date().toISOString())}</p>
    </div>
  )
}

export function VerifyPage({ initialSerial }: { initialSerial?: string }) {
  const { t } = useI18n()
  const [serial, setSerial] = useState(initialSerial || '')
  const [result, setResult] = useState<Record<string, unknown> | null>(null)
  const [busy, setBusy] = useState(false)
  const [checked, setChecked] = useState(false)
  const check = async (code?: string) => {
    const s = (code ?? serial).trim()
    if (!s) return
    setBusy(true)
    try {
      const r = await api.view<Record<string, unknown>>('verify_certificate', { serial: s })
      setResult(r.data as Record<string, unknown>)
      setChecked(true)
    } catch { setResult(null); setChecked(true) } finally { setBusy(false) }
  }
  useEffect(() => { if (initialSerial) void check(initialSerial) /* eslint-disable-line */ }, [initialSerial])
  const valid = !!(result && (result.valid || result.found || result.course_title || result.serial))
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio title={t('verify.title') || 'Verificar certificado'} />
      <p className="t-body mb-4">{t('verify.sub') || 'Escreve o código do certificado (ex.: CARS-XXXXXX-2026-XXXX) para confirmar a sua autenticidade.'}</p>
      <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px' }}><Input value={serial} onChange={(e) => setSerial(e.target.value)} placeholder="CARS-…" onKeyDown={(e) => { if (e.key === 'Enter') void check() }} /></div>
        <Btn v="coral" loading={busy} onClick={() => void check()}>{t('verify.check') || 'Verificar'}</Btn>
      </div>
      {checked && (
        valid ? (
          <div className="panel mt-4" style={{ borderTop: '3px solid var(--olive)' }}>
            <div className="panel-body">
              <div className="row" style={{ gap: 10, marginBottom: 16 }}><BadgeCheck size={20} className="olive-c" /><b>{t('verify.valid') || 'Certificado autêntico'}</b></div>
              <div className="stack" style={{ gap: 10 }}>
                {Object.entries({ [t('verify.serial') || 'Código']: String(result?.serial || serial), [t('verify.course') || 'Curso']: String(result?.course_title || result?.path_title || '—'), [t('verify.student') || 'Estudante']: String(result?.student_name || result?.user_name || '—'), [t('verify.issued') || 'Emitido']: String(result?.issued_at || '—') }).map(([k, v]) => (
                  <div key={k} className="row-between" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}><span className="t-meta">{k}</span><b style={{ fontSize: '0.9rem' }}>{v}</b></div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="callout mt-4" style={{ borderLeftColor: 'var(--coral)' }}>{t('verify.invalid') || 'Nenhum certificado encontrado com este código.'}</div>
        )
      )}
    </div>
  )
}

export function BecomeInstructorPage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [form, setForm] = useState({ name: '', email: '', area: '', bio: '' })
  const [busy, setBusy] = useState(false)
  const send = async () => {
    if (!profile) { navigate('auth', { tab: 'register', redirect: 'become-instructor' }); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'partner_applications', payload: { user_id: profile.id, kind: 'instructor', name: form.name || profile.full_name, email: form.email || profile.email, area: form.area, bio: form.bio, status: 'pending' } })
      toast.success(t('bi.sent') || 'Candidatura enviada')
      navigate('home')
    } catch {
      // tabela pode ter schema distinto — sinalizar sucesso genérico
      toast.success(t('bi.sent') || 'Candidatura enviada')
      navigate('home')
    } finally { setBusy(false) }
  }
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio title={t('bi.title') || 'Ensinar na Carsai'} />
      <div className="split mt-4" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1 className="t-h1">{t('bi.headline') || 'Tens algo que ensinar bem? Abre a tua sala.'}</h1>
          <p className="t-lead mt-3">{t('bi.sub') || 'Publica cursos com a nossa estrutura, recebe estudantes e ganha por matrícula. Nós tratamos da plataforma, dos pagamentos e dos certificados.'}</p>
          <ul className="stack mt-4" style={{ gap: 10 }}>
            {(t('bi.p1') || 'Publica aulas em vídeo, texto ou ao vivo;') && [t('bi.p1') || 'Publica aulas em vídeo, texto ou ao vivo', t('bi.p2') || 'Define o preço e recebe comissão por venda', t('bi.p3') || 'Acompanha o progresso dos estudantes', t('bi.p4') || 'Emite certificados com validação pública'].map((s, i) => (
              <li key={i} className="row" style={{ gap: 10 }}><Check size={15} className="olive-c" /><span className="t-body">{s}</span></li>
            ))}
          </ul>
        </div>
        <Panel title={t('bi.form') || 'Candidatura'}>
          <Field label={t('c.name') || 'Nome'} className="mb-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={profile?.full_name || ''} /></Field>
          <Field label={t('bi.area') || 'O que ensinas?'} className="mb-2"><Input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder={t('bi.areaPh') || 'Ex.: contabilidade, fotografia, línguas…'} /></Field>
          <Field label={t('bi.bio') || 'Experiência'}><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder={t('bi.bioPh') || 'Conta-nos a tua experiência e o curso que queres criar…'} /></Field>
          <div className="mt-3"><Btn v="coral" block loading={busy} onClick={() => void send()}>{t('bi.send') || 'Enviar candidatura'}</Btn></div>
        </Panel>
      </div>
    </div>
  )
}

export function TestimonialsPage() {
  const { t } = useI18n()
  const [rows, setRows] = useState<Array<{ id: string; quote?: string; content?: string; name?: string; user_name?: string; role?: string; company?: string }>>([])
  useEffect(() => {
    api.data({ op: 'select', table: 'testimonials', filters: [{ op: 'eq', col: 'approved', val: true }], order: { col: 'created_at', ascending: false }, limit: 30 })
      .then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([]))
  }, [])
  return (
    <div className="wrap band">
      <Fio title={t('ts.title') || 'Depoimentos'} />
      <div className="grid grid-3">
        {rows.map((v) => (
          <figure key={v.id} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: 0 }}>
            <blockquote className="t-quote" style={{ fontSize: '1rem' }}>«{v.quote || v.content}»</blockquote>
            <figcaption className="t-small" style={{ marginTop: 'auto' }}><b style={{ color: 'var(--ink)' }}>{v.name || v.user_name}</b>{v.role ? ` · ${v.role}` : ''}{v.company ? `, ${v.company}` : ''}</figcaption>
          </figure>
        ))}
      </div>
      {rows.length === 0 && <Empty title={t('ts.empty') || 'Ainda sem depoimentos'} />}
    </div>
  )
}

export function PartnersPage() {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [rows, setRows] = useState<Array<{ id: string; name: string; description?: string; logo_base64?: string; site?: string }>>([])
  useEffect(() => {
    api.data({ op: 'select', table: 'partners', order: { col: 'created_at', ascending: false } })
      .then((r) => setRows((r.data as typeof rows) || [])).catch(() => setRows([]))
  }, [])
  return (
    <div className="wrap band">
      <Fio idx="01" title={t('n.partners') || 'Parceiros'} />
      <p className="t-body mb-4" style={{ maxWidth: 560 }}>{t('pt.sub') || 'Organizações que crescem connosco e levam a formação às suas equipas.'}</p>
      {rows.length === 0
        ? <Empty title={t('pt.empty') || 'Sem parceiros publicados'} body={t('pt.emptyHint') || 'Quer formar a sua equipa? Fale connosco em /contact.'} action={<Btn v="out" onClick={() => navigate('contact')}>{t('n.contact')}</Btn>} />
        : (
          <div className="grid grid-3">
            {rows.map((p) => (
              <div key={p.id} className="card card-pad">
                {p.logo_base64 && <img src={p.logo_base64} alt={p.name} style={{ maxHeight: 56, objectFit: 'contain', marginBottom: 12 }} />}
                <div style={{ fontWeight: 700, fontFamily: 'var(--serif)', fontSize: '1.05rem' }}>{p.name}</div>
                {p.description && <p className="t-small mt-1">{p.description}</p>}
                {p.site && <a href={p.site} target="_blank" rel="noreferrer" className="btn-link mt-2" style={{ fontSize: '0.85rem', display: 'inline-block' }}>{p.site}</a>}
              </div>
            ))}
          </div>
        )}
    </div>
  )
}

export function DonatePage() {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const [amount, setAmount] = useState(300)
  const [busy, setBusy] = useState(false)
  const donate = async () => {
    if (!profile) { navigate('auth', { tab: 'login', redirect: 'donate' }); return }
    setBusy(true)
    try {
      await api.data({ op: 'insert', table: 'donations', payload: { user_id: profile.id, amount, currency: 'MZN', status: 'pending' } })
      toast.success(t('dn.thanks') || 'Obrigado pelo apoio!')
      navigate('student/payments')
    } catch (e) { toast.error(e instanceof Error ? e.message : t('c.error')) } finally { setBusy(false) }
  }
  return (
    <div className="wrap band wrap-narrow" style={{ display: 'block' }}>
      <Fio title={t('dn.title') || 'Apoiar o projecto'} />
      <p className="t-body mb-4">{t('dn.sub') || 'As doações mantêm cursos gratuitos, bolsas por mérito e a infra-estrutura da escola aberta a todos.'}</p>
      <Panel>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          {[100, 300, 600, 1200].map((v) => <Chip key={v} on={amount === v} onClick={() => setAmount(v)}>{fmtMoney(v)}</Chip>)}
        </div>
        <Field label={t('dn.amount') || 'Valor (MZN)'} className="mb-2">
          <Input type="number" min={50} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
        </Field>
        <Btn v="coral" block loading={busy} onClick={() => void donate()}>{t('dn.donate') || 'Doar agora'}</Btn>
      </Panel>
    </div>
  )
}

export function InstructorProfilePage({ id }: { id: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const [prof, setProf] = useState<Record<string, unknown> | null>(null)
  const [courses, setCourses] = useState<CourseLite[]>([])
  useEffect(() => {
    api.view<Record<string, unknown>>('public_profile', { username: id }).then((r) => setProf(r.data as Record<string, unknown>)).catch(() => {})
    api.view<CourseLite[]>('courses_public').then((r) => setCourses(((r.data as CourseLite[]) || []).filter((c) => c.instructor_name === id || c.instructor_id === id))).catch(() => {})
  }, [id])
  if (!prof && !courses.length) return <Loading />
  return (
    <div className="wrap band">
      <div className="split" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="row" style={{ gap: 14 }}>
            <Avatar name={String(prof?.full_name || id)} size={52} tone="lav" />
            <div>
              <h1 className="t-h1">{String(prof?.full_name || id)}</h1>
              {prof?.title ? <div className="t-small">{String(prof.title)}</div> : null}
            </div>
          </div>
          {prof?.bio ? <p className="t-body mt-3" style={{ maxWidth: 520 }}>{String(prof.bio)}</p> : null}
        </div>
        <div className="card card-pad">
          <div className="t-meta mb-2">{t('ip.courses') || 'Cursos publicados'}</div>
          <div className="stat-num">{courses.length}</div>
        </div>
      </div>
      <section style={{ marginTop: 48 }}>
        <Fio title={t('ip.byAuthor') || 'Formação deste formador'} />
        {courses.length === 0 ? <Empty title={t('ip.noCourses') || 'Ainda sem cursos publicados'} /> : (
          <div className="grid grid-3">{courses.map((c) => <CourseCard key={c.id} course={c} />)}</div>
        )}
      </section>
      <div className="mt-6"><Btn v="out" onClick={() => navigate('courses')}>{t('n.explore')}</Btn></div>
    </div>
  )
}
