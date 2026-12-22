// Carsai LMS — Views compostas (joins calculados server-side)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { minWithdrawalAmount } from '@/lib/withdrawals'
import { ensureCalendarReminders } from '@/lib/calendar-reminders' // v2.51: lembretes do calendário
import { healCourseTypeColumn } from '@/lib/sql-heal' // v2.178: auto-reparação da coluna courses.course_type
import { fetchVerifyCertificate } from '@/lib/verify-cert' // v2.125: dados públicos do certificado (partilhados com /api/certificates/pdf)
import type { Profile, Course, Lesson, Enrollment, Payment, Post, Ticket, Review, Certificate, Conversation, Message, Quiz, QuizQuestion, ProfileCover } from '@/lib/types'
import type { AvatarFrame } from '@/components/lms/shared'

export const dynamic = 'force-dynamic'

type Row = Record<string, unknown>

// v2.22: cache em memória (por instância) para vistas públicas de convidados
// v2.36: alargada a mais vistas pesadas (detalhe do curso, perfis públicos, blog, stats, ranking)
// — apenas respostas de convidados (sem sessão), nunca dados pessoais
const gCache = new Map<string, { t: number; data: unknown }>()
const GUEST_CACHE_VIEWS = new Set(['courses_public', 'paths_public', 'course_detail', 'instructor_public', 'trainer_public', 'blog_list', 'public_stats', 'leaderboard', 'brand_logos_public'])
function gKey(view: string, params: Record<string, unknown>) {
  const p = params && Object.keys(params).length ? JSON.stringify(params) : ''
  return p ? `${view}:${p}` : view
}
function gCacheStore(view: string, uid: string | null, params: Record<string, unknown> | undefined, data: unknown) {
  if (uid || !GUEST_CACHE_VIEWS.has(view)) return
  gCache.set(gKey(view, params || {}), { t: Date.now(), data })
}

async function getSessionUser() {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return null
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    if (su) return su.profile
  }
  return null
}

export async function POST(req: NextRequest) {
  try {
    return await handleViews(req)
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ data: null, notConfigured: true })
    }
    throw e
  }
}

async function handleViews(req: NextRequest) {
  const { view, params = {} } = await req.json().catch(() => ({ view: null, params: {} }))
  if (!view) return NextResponse.json({ error: 'View não especificada' }, { status: 400 })
  const user = await getSessionUser()
  const role = user?.role || 'guest'
  const isAdmin = role === 'admin'
  const isStaff = isAdmin || role === 'instructor'
  const uid = user?.id || null
  const C = db()
   
  // v2.10: resiliente — tabela em falta devolve lista vazia em vez de derrubar a view com 500
  // v2.88: PAGINADO — o PostgREST alojado corta em silêncio a 1000 linhas/pedido
  // (sem erro!), o que escondia os registos RECENTES das séries/analíticas quando
  // uma tabela crescia (as primeiras 1000 linhas são as mais antigas). Agora pagina
  // por .range() até 5000 linhas/tabela; erro na 1ª página → [] como antes.
  const all = async (t: string): Promise<Row[]> => {
    try {
      const PAGE = 1000, MAX_ROWS = 5000
      const out: Row[] = []
      for (let from = 0; from < MAX_ROWS; from += PAGE) {
        const { data, error } = await C.from(t).select('*').range(from, from + PAGE - 1)
        if (error) break
        const chunk = (data || []) as Row[]
        out.push(...chunk)
        if (chunk.length < PAGE) break
      }
      return out
    } catch { return [] }
  }

  // v2.34: instituição da sessão — via membro activo OU via instituições de que
  // sou dono (fallback para criadores sem linha em institution_members)
  const resolveMyInstId = async (membersPreloaded?: Row[]): Promise<string | null> => {
    const members = membersPreloaded || await all('institution_members')
    const mine = (members as unknown as Row[]).find((m) => m.user_id === uid && m.status === 'active')
    if (mine) return String(mine.institution_id)
    const insts = await all('institutions')
    const owned = (insts as unknown as Row[]).find((i) => i.owner_id === uid)
    return owned ? String(owned.id) : null
  }

  // v2.39.3: moldura equipada POR UTILIZADOR (loja v2.18) — para o avatar levar a
  // moldura a TODOS os locais: conversas, contactos, amigos, grupos, perfis e
  // páginas públicas. Map<user_id, frame>; devolve mapa vazio se a loja falhar.
  // v2.42: item equipado por utilizador, lido das colunas de profiles
  // (equipped_tag_id/equipped_frame_id/equipped_cover_id) — a MESMA fonte que
  // my_cosmetics e a loja usam. Fallback à flag antiga user_cosmetics.equipped
  // para linhas históricas onde as colunas nunca chegaram a ser escritas.
  // Isto corrige "equipo e às vezes não aparece equipado": antes os mapas liam
  // SÓ a flag (user_cosmetics) enquanto a loja lia as colunas — quando as duas
  // fontes divergiam, o avatar ficava sem moldura/capa embora a loja
  // mostrasse "equipado".
  const equippedKindMap = async (kind: 'frame' | 'cover' | 'tag'): Promise<Map<string, AvatarFrame>> => {
    const m = new Map<string, AvatarFrame>()
    try {
      const [profiles, items, cos] = await Promise.all([
        C.from('profiles').select(`id, equipped_${kind}_id`).limit(20000),
        all('shop_items'),
        all('user_cosmetics'),
      ])
      const byId = new Map((items as unknown as Row[]).map((i) => [String(i.id), i]))
      const frameOf = (it: Row | undefined): AvatarFrame | null => {
        if (!it || it.kind !== kind) return null
        if (kind === 'cover') return { media_url: (it.media_url as string) || null, color_from: String(it.color_from || '#f97316'), color_to: String(it.color_to || '#e11d48') }
        return { color_from: String(it.color_from || '#f97316'), color_to: String(it.color_to || '#e11d48'), shape: (it.shape as string) || null, animation: (it.animation as string) || null, media_url: (it.media_url as string) || null }
      }
      // 1) fonte da verdade: colunas de profiles
      for (const p of ((profiles.data || []) as unknown as Row[])) {
        const fid = p[`equipped_${kind}_id`] as string | null
        if (!fid) continue
        const f = frameOf(byId.get(String(fid)))
        if (f) m.set(String(p.id), f)
      }
      // 2) fallback: flag antiga, só para quem ainda não tem coluna preenchida
      for (const c of (cos as unknown as Row[])) {
        if (!c.equipped || m.has(String(c.user_id))) continue
        const f = frameOf(byId.get(String(c.item_id)))
        if (f) m.set(String(c.user_id), f)
      }
    } catch { /* loja não configurada — sem molduras */ }
    return m
  }
  const equippedFrameMap = async (): Promise<Map<string, AvatarFrame>> => equippedKindMap('frame')

  // v2.40: capa (banner) de perfil equipada da loja — v2.42: usa a mesma fonte
  // (colunas de profiles) que my_cosmetics/loja, com fallback à flag antiga
  const equippedCoverMap = async (): Promise<Map<string, ProfileCover>> => equippedKindMap('cover') as unknown as Map<string, ProfileCover>

  /** v2.40: capa efectiva de um perfil — upload próprio (VIP/verificado) tem
   *  prioridade; senão a capa equipada da loja; null = gradiente por omissão */
  const resolveCover = (prof: Row, coverMap: Map<string, ProfileCover>): ProfileCover | null => {
    const canUpload = !!prof.verified || prof.role === 'admin' || (prof.vip_until ? new Date(String(prof.vip_until)).getTime() > Date.now() : false)
    if (canUpload && prof.cover_url) return { media_url: String(prof.cover_url), color_from: '#f97316', color_to: '#e11d48' }
    return coverMap.get(String(prof.id)) || null
  }

  try {
    // v2.22: cache TTL curta para vistas públicas de convidados (v2.36: alargada)
    // — apenas quando NÃO há sessão, para nunca servir dados pessoais obsoletos
    if (!uid && GUEST_CACHE_VIEWS.has(view)) {
      const hit = gCache.get(gKey(view, params))
      if (hit && Date.now() - hit.t < 60_000) return NextResponse.json({ data: hit.data })
    }
    switch (view) {
      // ─── Catálogo público ─────────────────────────────────────
      // v2.38: logotipos activos de colaboradores (kind=collab → herói)
      // e patrocinadores (kind=sponsor → antes do rodapé)
      case 'brand_logos_public': {
        const rows = await all('brand_logos')
        const data = rows
          .filter((r) => r.is_active)
          .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
          .map((r) => ({ id: r.id, kind: r.kind, name: r.name, logo_base64: r.logo_base64, link_url: r.link_url }))
        gCacheStore('brand_logos_public', uid, params, data)
        return NextResponse.json({ data })
      }

      case 'courses_public': {
        // v2.178 (EM): a catálogo mostra o formato (crachá/filtro «ao vivo») —
        // garante a coluna (auto-reparação, memoizada + cooldown de falha)
        await healCourseTypeColumn()
        const [courses, profiles, cats, enrollments, lessons, reviews] = await Promise.all([
          all('courses'), all('profiles'), all('categories'), all('enrollments'), all('lessons'), all('reviews'),
        ])
        const data = (courses as unknown as Course[])
          .filter((c) => c.status === 'published')
          .map((c) => {
            const enr = enrollments.filter((e) => e.course_id === c.id)
            const ls = lessons.filter((l) => l.course_id === c.id)
            const rv = reviews.filter((r) => r.course_id === c.id)
            return {
              ...c,
              instructor_name: profiles.find((p) => p.id === c.instructor_id)?.full_name || '',
              category_name: cats.find((k) => k.id === c.category_id)?.name || '',
              total_students: enr.length,
              total_lessons: ls.length,
              rating: rv.length ? Math.round((rv.reduce((s, r) => s + (r.rating as number), 0) / rv.length) * 10) / 10 : 0,
              reviews_count: rv.length,
            }
          })
          .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || (b.created_at > a.created_at ? 1 : -1))
        gCacheStore('courses_public', uid, params, data)
        return NextResponse.json({ data })
      }

      case 'course_detail': {
        const [courses, profiles, cats, lessons, reviews, quizzes, enrollments] = await Promise.all([
          all('courses'), all('profiles'), all('categories'), all('lessons'), all('reviews'), all('quizzes'), all('enrollments'),
        ])
        const fm = await equippedFrameMap()
        const course = (courses as unknown as Course[]).find((c) => c.id === params.id || c.slug === params.id)
        if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
        // v2.93: avaliador com avatar + username (perfil social clicável)
        const rv = (reviews as unknown as Review[]).filter((r) => r.course_id === course.id)
          .map((r) => {
            const u = profiles.find((p) => p.id === r.user_id)
            return { ...r, user_name: u?.full_name || 'Anónimo', user_avatar: (u?.avatar_base64 as string | null) || null, user_username: (u?.username as string | null) || null }
          })
        const courseInstructor = profiles.find((p) => p.id === course.instructor_id) as Row | undefined
        // v2.40: cursos relacionados — primeiro os da MESMA TRILHA (learning_path_items),
        // depois da MESMA CATEGORIA; dedupe e máximo 4, publicados, sem o actual
        let pathItems: Row[] = []
        try { pathItems = await all('learning_path_items') } catch { /* sem trilhas */ }
        const myPaths = new Set(pathItems.filter((p) => p.course_id === course.id).map((p) => String(p.path_id)))
        const published = (courses as unknown as Course[]).filter((c) => c.status === 'published' && c.id !== course.id)
        const samePath = published.filter((c) => myPaths.size > 0 && pathItems.some((p) => p.course_id === c.id && myPaths.has(String(p.path_id))))
        const sameCat = published.filter((c) => c.category_id && c.category_id === course.category_id)
        const seenRel = new Set<string>()
        const related = [...samePath, ...sameCat]
          .filter((c) => !seenRel.has(c.id) && seenRel.add(c.id))
          .slice(0, 4)
          .map((c) => {
            const rvR = (reviews as unknown as Review[]).filter((r) => r.course_id === c.id)
            return {
              ...c,
              instructor_name: profiles.find((p) => p.id === c.instructor_id)?.full_name || '',
              category_name: cats.find((k) => k.id === c.category_id)?.name || '',
              total_students: enrollments.filter((e) => e.course_id === c.id).length,
              total_lessons: (lessons as unknown as Lesson[]).filter((l) => l.course_id === c.id).length,
              rating: rvR.length ? Math.round((rvR.reduce((s, r) => s + r.rating, 0) / rvR.length) * 10) / 10 : 0,
            }
          })
        const data = {
          ...course,
          instructor: courseInstructor ? { ...courseInstructor, frame: fm.get(String(courseInstructor.id)) || null } : null,
          category_name: cats.find((k) => k.id === course.category_id)?.name || '',
          lessons: (lessons as unknown as Lesson[]).filter((l) => l.course_id === course.id).sort((a, b) => a.sort_order - b.sort_order),
          reviews: rv,
          rating: rv.length ? Math.round((rv.reduce((s, r) => s + r.rating, 0) / rv.length) * 10) / 10 : 0,
          total_students: enrollments.filter((e) => e.course_id === course.id).length,
          quizzes: (quizzes as unknown as Quiz[]).filter((q) => q.course_id === course.id),
          enrolled: uid ? enrollments.some((e) => e.course_id === course.id && e.student_id === uid) : false,
          related,
        }
        gCacheStore('course_detail', uid, params, data)
        return NextResponse.json({ data })
      }

      // v2.25: perfil público do formador (clicar no nome nas informações do curso)
      case 'instructor_public': {
        const [profiles, courses, cats, enrollments, lessons, reviews] = await Promise.all([
          all('profiles'), all('courses'), all('categories'), all('enrollments'), all('lessons'), all('reviews'),
        ])
        const fm = await equippedFrameMap()
        const prof = (profiles as unknown as Row[]).find((p) => p.id === params.id)
        if (!prof) return NextResponse.json({ error: 'Formador não encontrado' }, { status: 404 })
        // apenas campos públicos do perfil (v2.31: verificação + instituição)
        const profVerified = Boolean(prof.verified)
        let institutionInfo: { name: string; verified: boolean } | null = null
        try {
          const mem = await C.from('institution_members').select('institution_id').eq('user_id', String(prof.id)).eq('status', 'active').limit(1)
          const instId = ((mem.data || []) as unknown as { institution_id: string }[])[0]?.institution_id
          if (instId) {
            const ir = await C.from('institutions').select('name, verified, status').eq('id', instId).maybeSingle()
            const inst = ir.data as unknown as { name: string; verified: boolean; status: string } | null
            if (inst && inst.status === 'active') institutionInfo = { name: inst.name, verified: Boolean(inst.verified) }
          }
        } catch { /* tabelas v2.31 podem não existir ainda */ }
        const instructor = {
          id: prof.id, full_name: prof.full_name, bio: prof.bio || '',
          avatar_base64: prof.avatar_base64 || null, role: prof.role,
          frame: fm.get(String(prof.id)) || null,
          verified: profVerified, verification_doc: profVerified ? String(prof.verification_doc || '') : '',
          institution: institutionInfo,
          created_at: prof.created_at,
        }
        const mine = (courses as unknown as Course[])
          .filter((c) => c.instructor_id === prof.id && c.status === 'published')
          .map((c) => {
            const enr = enrollments.filter((e) => e.course_id === c.id)
            const ls = lessons.filter((l) => l.course_id === c.id)
            const rv = reviews.filter((r) => r.course_id === c.id)
            return {
              ...c,
              category_name: cats.find((k) => k.id === c.category_id)?.name || '',
              total_students: enr.length,
              total_lessons: ls.length,
              rating: rv.length ? Math.round((rv.reduce((s, r) => s + (r.rating as number), 0) / rv.length) * 10) / 10 : 0,
              reviews_count: rv.length,
            }
          })
          .sort((a, b) => (b.created_at > a.created_at ? 1 : -1))
        const data = {
          instructor,
          courses: mine,
          total_courses: mine.length,
          total_students: mine.reduce((s, c) => s + c.total_students, 0),
          total_lessons: mine.reduce((s, c) => s + c.total_lessons, 0),
          rating: (() => {
            const all = mine.filter((c) => c.reviews_count > 0)
            if (!all.length) return 0
            const w = all.reduce((s, c) => s + (c.rating * c.reviews_count), 0)
            const n = all.reduce((s, c) => s + c.reviews_count, 0)
            return Math.round((w / n) * 10) / 10
          })(),
        }
        gCacheStore('instructor_public', uid, params, data)
        return NextResponse.json({ data })
      }

      case 'blog_list': {
        const [posts, profiles, comments] = await Promise.all([all('posts'), all('profiles'), all('comments')])
        const data = (posts as unknown as Post[])
          .filter((p) => p.status === 'published')
          .map((p) => ({ ...p, author_name: profiles.find((pr) => pr.id === p.author_id)?.full_name || '', comments_count: comments.filter((c) => c.post_id === p.id).length }))
          .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        gCacheStore('blog_list', uid, params, data)
        return NextResponse.json({ data })
      }

      case 'post_detail': {
        const [posts, profiles, comments] = await Promise.all([all('posts'), all('profiles'), all('comments')])
        const post = (posts as unknown as Post[]).find((p) => p.id === params.id || p.slug === params.id)
        if (!post) return NextResponse.json({ error: 'Post não encontrado' }, { status: 404 })
        const data = {
          ...post,
          author_name: profiles.find((pr) => pr.id === post.author_id)?.full_name || '',
          // v2.93: comentador com avatar + username (perfil social clicável)
          comments: comments.filter((c) => c.post_id === post.id).map((c) => {
            const u = profiles.find((pr) => pr.id === c.user_id)
            return { ...c, user_name: u?.full_name || 'Anónimo', user_avatar: (u?.avatar_base64 as string | null) || null, user_username: (u?.username as string | null) || null }
          }),
        }
        return NextResponse.json({ data })
      }

      // ─── v2.91: Fórum da comunidade ───────────────────────────
      // Lista de tópicos. Regra de visibilidade: ocultos visíveis ao admin
      // e ao PRÓPRIO autor (status=hidden lista SÓ os ocultos — só admin).
      // Ordenação: fixados primeiro, depois actividade recente.
      case 'forum_threads_list': {
        const [threads, profiles] = await Promise.all([all('forum_threads'), all('profiles')])
        const cat = String(params.category || '')
        const q = String(params.q || '').toLowerCase()
        const showHidden = String(params.status || '') === 'hidden'
        let rows = threads
        if (showHidden) {
          if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
          rows = rows.filter((r) => !!r.hidden)
        } else {
          rows = rows.filter((r) => !r.hidden || isAdmin || String(r.author_id) === uid)
        }
        if (cat) rows = rows.filter((r) => String(r.category) === cat)
        const data = rows.map((r) => {
          const a = (profiles as unknown as Row[]).find((p) => p.id === r.author_id)
          return {
            id: r.id, category: r.category, title: r.title, body: r.body,
            pinned: !!r.pinned, locked: !!r.locked, hidden: !!r.hidden,
            mod_source: r.mod_source || null, mod_reason: r.mod_reason || null,
            replies_count: Number(r.replies_count || 0),
            last_activity_at: r.last_activity_at, created_at: r.created_at,
            author_id: r.author_id,
            author_name: String(a?.full_name || '') || 'Membro',
            author_role: String(a?.role || 'student'),
            author_avatar: (a?.avatar_base64 as string | null) || null,
            author_username: (a?.username as string | null) || null,
            is_mine: !!uid && String(r.author_id) === uid,
          }
        })
        const filtered = q
          ? data.filter((d) => String(d.title).toLowerCase().includes(q) || String(d.body).toLowerCase().includes(q) || String(d.author_name).toLowerCase().includes(q))
          : data
        filtered.sort((a, b) => (Number(b.pinned) - Number(a.pinned)) || String(b.last_activity_at || '').localeCompare(String(a.last_activity_at || '')))
        return NextResponse.json({ data: filtered.slice(0, 200) })
      }

      // Detalhe dum tópico + respostas. Oculto: só admin/autor; respostas
      // ocultas: só admin (a do próprio aparece para o requisito da resposta).
      case 'forum_thread_detail': {
        const [threads, replies, profiles] = await Promise.all([all('forum_threads'), all('forum_replies'), all('profiles')])
        const th = threads.find((r) => r.id === String(params.id || ''))
        if (!th) return NextResponse.json({ error: 'Tópico não encontrado' }, { status: 404 })
        const mine = !!uid && String(th.author_id) === uid
        if (!!th.hidden && !isAdmin && !mine) return NextResponse.json({ error: 'Tópico não encontrado' }, { status: 404 })
        const prof = (p: Row | undefined) => ({
          author_name: String(p?.full_name || '') || 'Membro',
          author_role: String(p?.role || 'student'),
          author_avatar: (p?.avatar_base64 as string | null) || null,
          author_username: (p?.username as string | null) || null,
        })
        const thread = {
          id: th.id, category: th.category, title: th.title, body: th.body,
          pinned: !!th.pinned, locked: !!th.locked, hidden: !!th.hidden,
          mod_source: th.mod_source || null, mod_reason: th.mod_reason || null,
          created_at: th.created_at, author_id: th.author_id,
          ...prof((profiles as unknown as Row[]).find((p) => p.id === th.author_id)),
          is_mine: mine,
        }
        const data = (replies as unknown as Row[])
          .filter((r) => String(r.thread_id) === String(th.id))
          .filter((r) => !r.hidden || isAdmin || String(r.author_id) === uid)
          .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
          .map((r) => ({
            id: r.id, body: r.body, hidden: !!r.hidden,
            mod_source: r.mod_source || null, mod_reason: r.mod_reason || null,
            created_at: r.created_at, author_id: r.author_id,
            ...prof((profiles as unknown as Row[]).find((x) => x.id === r.author_id)),
            is_mine: !!uid && String(r.author_id) === uid,
          }))
        return NextResponse.json({ data: { thread, replies: data } })
      }


      // ─── Estudante ────────────────────────────────────────────
      case 'student_dashboard': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [enrollments, courses, certs, pays, lessons, lp] = await Promise.all([
          all('enrollments'), all('courses'), all('certificates'), all('payments'), all('lessons'), all('lesson_progress'),
        ])
        const mine = (enrollments as unknown as Enrollment[]).filter((e) => e.student_id === uid)
        const data = {
          enrolled: mine.length,
          completed: mine.filter((e) => e.is_completed).length,
          certificates: certs.filter((c) => c.user_id === uid).length,
          pending_payments: (pays as unknown as Payment[]).filter((p) => p.user_id === uid && p.status === 'pending').length,
          avg_progress: mine.length ? Math.round(mine.reduce((s, e) => s + e.progress, 0) / mine.length) : 0,
          courses: mine.map((e) => {
            const c = (courses as unknown as Course[]).find((x) => x.id === e.course_id)
            const total = (lessons as unknown as Lesson[]).filter((l) => l.course_id === e.course_id).length
            const done = lp.filter((l) => l.user_id === uid && l.course_id === e.course_id && l.is_completed).length
            return { ...e, course_title: c?.title, thumbnail_base64: c?.thumbnail_base64, level: c?.level, total_lessons: total, completed_lessons: done }
          }).sort((a, b) => (a.created_at < b.created_at ? 1 : -1)),
        }
        return NextResponse.json({ data })
      }

      case 'course_learn': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [courses, lessons, lp, quizzes, enrollments] = await Promise.all([
          all('courses'), all('lessons'), all('lesson_progress'), all('quizzes'), all('enrollments'),
        ])
        const course = (courses as unknown as Course[]).find((c) => c.id === params.course_id)
        if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
        const enr = (enrollments as unknown as Enrollment[]).find((e) => e.course_id === course.id && e.student_id === uid)
        if (!enr && role === 'student') return NextResponse.json({ error: 'Não inscrito', needEnroll: true }, { status: 403 })
        const done = new Set(lp.filter((l) => l.user_id === uid && l.course_id === course.id && l.is_completed).map((l) => l.lesson_id as string))
        const data = {
          course, enrollment: enr || null,
          lessons: (lessons as unknown as Lesson[]).filter((l) => l.course_id === course.id).sort((a, b) => a.sort_order - b.sort_order).map((lesson) => {
            const { pdf_base64: _pdf, ...safeLesson } = lesson
            return { ...safeLesson, has_pdf: Boolean(_pdf) }
          }),
          completed: [...done],
        }
        return NextResponse.json({ data })
      }

      case 'quiz_with_questions': {
        const [quizzes, questions, attempts] = await Promise.all([all('quizzes'), all('quiz_questions'), all('quiz_attempts')])
        const quiz = (quizzes as unknown as Quiz[]).find((q) => q.id === params.quiz_id)
        if (!quiz) return NextResponse.json({ error: 'Quiz não encontrado' }, { status: 404 })
        const data = {
          quiz,
          questions: (questions as unknown as QuizQuestion[]).filter((q) => q.quiz_id === quiz.id).sort((a, b) => a.sort_order - b.sort_order),
          attempts: uid ? (attempts as unknown as Row[]).filter((a) => a.quiz_id === quiz.id && a.user_id === uid) : [],
        }
        return NextResponse.json({ data })
      }

      case 'my_certificates': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        // v2.104: course_category (nome da categoria) — ícone dinâmico do certificado
        const [certs, courses, profiles, cats] = await Promise.all([all('certificates'), all('courses'), all('profiles'), all('categories')])
        const data = (certs as unknown as Certificate[]).filter((c) => c.user_id === uid || isStaff)
          .map((c) => {
            // v2.126: título ao vivo → SNAPSHOT da emissão (course_title) → ''
            const crs = courses.find((x) => x.id === c.course_id)
            const cat = crs ? cats.find((k) => String(k.id) === String(crs.category_id)) : null
            return { ...c, course_title: crs?.title || (c as unknown as { course_title?: string }).course_title || '', student_name: profiles.find((p) => p.id === c.user_id)?.full_name || '', course_category: (cat?.name as string | undefined) || (crs?.category_id as string | undefined) || null }
          })
        return NextResponse.json({ data })
      }

      // ─── v2.156 (CI): AS MINHAS NOTAS — melhor resultado do estudante por teste ──
      // Uma linha por teste respondido (quiz_attempts 'graded'): melhor score, n.º de
      // tentativas, último envio, tipo de teste e mínimo para passar — o boletim do
      // ALUNO (o do formador é o gradebook). Sem tentativas → lista vazia honesta.
      case 'my_grades': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [attempts, quizzes, courses] = await Promise.all([all('quiz_attempts'), all('quizzes'), all('courses')])
        type Best = { score: number; at: string; tries: number }
        const best = new Map<string, Best>()
        for (const a of (attempts as unknown as Row[])) {
          if (String(a.user_id || '') !== uid || String(a.status || '') !== 'graded') continue
          const qid = String(a.quiz_id || '')
          if (!qid) continue
          const score = Number(a.score || 0)
          const prev = best.get(qid)
          if (!prev) best.set(qid, { score, at: String(a.created_at || ''), tries: 1 })
          else { prev.tries += 1; if (score > prev.score) { prev.score = score; prev.at = String(a.created_at || '') } }
        }
        const data = Array.from(best.entries()).map(([quiz_id, v]) => {
          const q = (quizzes as unknown as Row[]).find((x) => String(x.id) === quiz_id)
          const c = q ? (courses as unknown as Row[]).find((k) => String(k.id) === String(q.course_id)) : null
          return {
            quiz_id,
            quiz_title: String(q?.title || ''),
            kind: String(q?.kind || 'exercise'),
            passing_score: Number(q?.passing_score || 0),
            course_id: String(q?.course_id || ''),
            course_title: String(c?.title || ''),
            best: v.score,
            tries: v.tries,
            last_at: v.at,
          }
        }).filter((r) => r.quiz_title)
          .sort((a, b) => (a.course_title === b.course_title ? b.last_at.localeCompare(a.last_at) : a.course_title.localeCompare(b.course_title)))
        return NextResponse.json({ data })
      }

      // ─── v2.21: Trabalhos (assignments) ─────────────────────────
      // detalhe para o estudante: trabalho da aula + a minha entrega
      case 'assignment_for_lesson': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [asgs, subs] = await Promise.all([all('assignments'), all('assignment_submissions')])
        const asg = (asgs as unknown as Row[]).find((a) => a.lesson_id === params.lesson_id) || null
        const my = asg ? (subs as unknown as Row[]).find((s) => s.assignment_id === asg.id && s.user_id === uid) || null : null
        const submission = my ? (({ file_base64: _file, ...rest }) => ({ ...rest, has_file: Boolean(_file), file_name: (my as Row).file_name || null }))(my) : null
        return NextResponse.json({ data: { assignment: asg, submission } })
      }

      // página "Trabalhos" do estudante: tudo o que tem pendente/entregue nos cursos inscritos
      case 'my_assignments': {
        if (!uid) return NextResponse.json({ data: [] })
        const [asgs, subs, enrollments, courses, lessons] = await Promise.all([
          all('assignments'), all('assignment_submissions'), all('enrollments'), all('courses'), all('lessons'),
        ])
        const myCourses = (enrollments as unknown as Row[]).filter((e) => e.student_id === uid).map((e) => String(e.course_id))
        const data = (asgs as unknown as Row[])
          .filter((a) => myCourses.includes(String(a.course_id)) && a.lesson_id)
          .map((a): Row => {
            const s = (subs as unknown as Row[]).find((x) => x.assignment_id === a.id && x.user_id === uid)
            return {
              ...a,
              course_title: courses.find((c) => c.id === a.course_id)?.title || '',
              lesson_status: lessons.find((l) => l.id === a.lesson_id)?.status ?? 1,
              my_status: s ? (s.status === 'graded' ? 'graded' : 'submitted') : 'none',
              my_grade: s?.grade ?? null,
              my_feedback: s?.feedback ?? null,
              my_submission_id: s?.id ?? null,
              my_submitted_at: s?.created_at ?? null,
            }
          })
          .sort((a, b) => (String(a.due_date || '9') > String(b.due_date || '9') ? 1 : -1))
        return NextResponse.json({ data })
      }

      // v2.24: sugestões proactivas — prazos de trabalhos + aulas ao vivo nos próximos 7 dias
      case 'student_deadlines': {
        if (!uid) return NextResponse.json({ data: [] })
        // v2.51: garante os lembretes "Hoje" / "Falta 1 hora" quando o estudante abre a app
        ensureCalendarReminders(uid, new URL(req.url).origin).catch(() => { /* nunca bloqueia a resposta */ })
        const [asgs, enrollments, courses, lessons] = await Promise.all([
          all('assignments'), all('enrollments'), all('courses'), all('lessons'),
        ])
        const now = Date.now()
        const horizon = now + 7 * 86400000
        const myCourses = new Set((enrollments as unknown as Row[]).filter((e) => e.student_id === uid).map((e) => String(e.course_id)))
        const data: Row[] = []
        for (const a of asgs as unknown as Row[]) {
          const due = a.due_date ? new Date(String(a.due_date)).getTime() : 0
          if (!due || due < now || due > horizon || !myCourses.has(String(a.course_id))) continue
          data.push({ kind: 'assignment', title: String(a.title || ''), course_title: courses.find((c) => c.id === a.course_id)?.title || '', course_id: a.course_id, lesson_id: a.lesson_id, at: a.due_date })
        }
        for (const l of lessons as unknown as Row[]) {
          const at = l.scheduled_at ? new Date(String(l.scheduled_at)).getTime() : 0
          if (!at || at < now || at > horizon || !myCourses.has(String(l.course_id))) continue
          data.push({ kind: 'live', title: String(l.title || ''), course_title: courses.find((c) => c.id === l.course_id)?.title || '', course_id: l.course_id, lesson_id: l.id, at: l.scheduled_at })
        }
        data.sort((x, y) => String(x.at).localeCompare(String(y.at)))
        return NextResponse.json({ data: data.slice(0, 3) })
      }

      // ── v2.50 — S-1: Q&A por aula (autenticado) ───────────────
      // params.lesson_id → dúvidas da aula; params.course_id → todas as do
      // curso (painel do formador). Sem resposta primeiro, depois mais novas.
      case 'lesson_qa_list': {
        if (!uid) return NextResponse.json({ data: [] })
        const [qas, profiles, lessons] = await Promise.all([all('lesson_qa'), all('profiles'), all('lessons')])
        // v2.90: include_hidden=1 → formador DONO do curso (ou admin) também vê as
        // ocultas/sinalizadas pela IA (badges + reverter); alunos continuam a ver só as visíveis
        let canModerate = isAdmin
        if (params.include_hidden === '1' && !canModerate) {
          const cr = await db().from('courses').select('instructor_id').eq('id', String(params.course_id || '')).maybeSingle()
          canModerate = (cr.data as unknown as { instructor_id?: string } | null)?.instructor_id === uid
        }
        // v2.51: dúvidas ocultadas pela moderação não aparecem nas aulas nem no gestor
        let rows = (qas as unknown as Row[]).filter((r) => (canModerate && params.include_hidden === '1') || !r.hidden)
        if (params.lesson_id) rows = rows.filter((r) => String(r.lesson_id) === String(params.lesson_id))
        else if (params.course_id) rows = rows.filter((r) => String(r.course_id) === String(params.course_id))
        else return NextResponse.json({ data: [] })
        const data = rows.map((r) => {
          const author = (profiles as unknown as Row[]).find((p) => p.id === r.user_id)
          const answerer = r.answered_by ? (profiles as unknown as Row[]).find((p) => p.id === r.answered_by) : null
          return {
            id: r.id,
            lesson_id: r.lesson_id,
            course_id: r.course_id,
            lesson_title: (lessons as unknown as Row[]).find((l) => l.id === r.lesson_id)?.title || '',
            question: r.question,
            answer: r.answer || null,
            answered_at: r.answered_at || null,
            created_at: r.created_at,
            // v2.90: moderação IA — presentes quando include_hidden=1 (dono/admin)
            hidden: !!r.hidden,
            mod_source: r.mod_source || null,
            mod_reason: r.mod_reason || null,
            user_id: r.user_id,
            user_name: author?.full_name || 'Estudante',
            user_avatar: author?.avatar_base64 || null,
            user_username: (author?.username as string | null) || null,
            answered_by_name: answerer?.full_name || null,
          }
        })
        data.sort((a, b) => {
          if (!!a.answer !== !!b.answer) return a.answer ? 1 : -1
          if (!!a.hidden !== !!b.hidden) return a.hidden ? 1 : -1
          return String(b.created_at).localeCompare(String(a.created_at))
        })
        return NextResponse.json({ data: data.slice(0, 200) })
      }

      // ── v2.50 — S-3: calendário do estudante (janela ampla) ───
      // Igual ao student_deadlines mas devolve TUDO numa janela de datas
      // (por omissão −35 d a +210 d) para a grelha mensal filtrar no cliente.
      case 'student_calendar': {
        if (!uid) return NextResponse.json({ data: [] })
        // v2.51: lembretes do calendário gerados de forma idempotente ao abrir o calendário
        ensureCalendarReminders(uid, new URL(req.url).origin).catch(() => { /* nunca bloqueia a resposta */ })
        const now = Date.now()
        const from = params.from ? new Date(String(params.from)).getTime() : now - 35 * 86400000
        const to = params.to ? new Date(String(params.to)).getTime() : now + 210 * 86400000
        const [asgs, enrollments, courses, lessons] = await Promise.all([
          all('assignments'), all('enrollments'), all('courses'), all('lessons'),
        ])
        const myCourses = new Set((enrollments as unknown as Row[]).filter((e) => e.student_id === uid).map((e) => String(e.course_id)))
        const data: Row[] = []
        for (const a of asgs as unknown as Row[]) {
          const due = a.due_date ? new Date(String(a.due_date)).getTime() : 0
          if (!due || due < from || due > to || !myCourses.has(String(a.course_id))) continue
          data.push({ kind: 'assignment', title: String(a.title || ''), course_title: (courses as unknown as Row[]).find((c) => c.id === a.course_id)?.title || '', course_id: a.course_id, lesson_id: a.lesson_id, at: a.due_date })
        }
        for (const l of lessons as unknown as Row[]) {
          const at = l.scheduled_at ? new Date(String(l.scheduled_at)).getTime() : 0
          if (!at || at < from || at > to || !myCourses.has(String(l.course_id))) continue
          data.push({ kind: 'live', title: String(l.title || ''), course_title: (courses as unknown as Row[]).find((c) => c.id === l.course_id)?.title || '', course_id: l.course_id, lesson_id: l.id, at: l.scheduled_at })
        }
        data.sort((x, y) => String(x.at).localeCompare(String(y.at)))
        return NextResponse.json({ data })
      }

      // ── v2.50 — S-4: relatórios do formador (dono ou admin) ──
      case 'instructor_reports': {
        const who = isAdmin && params.instructor_id ? String(params.instructor_id) : uid
        if (!who || !isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [courses, enrollments, reviews, quizzes, attempts, progress, lessons, ratings] = await Promise.all([
          all('courses'), all('enrollments'), all('reviews'), all('quizzes'), all('quiz_attempts'), all('lesson_progress'), all('lessons'),
          all('lesson_ratings'), // v2.52 — U-3: satisfação 👍/👎 por aula
        ])
        const myCourses = (courses as unknown as Row[]).filter((c) => String(c.instructor_id) === who)
        const myIds = new Set(myCourses.map((c) => String(c.id)))
        const perCourse = myCourses.map((c) => {
          const en = (enrollments as unknown as Row[]).filter((e) => String(e.course_id) === String(c.id))
          const completed = en.filter((e) => e.is_completed || Number(e.progress || 0) >= 100).length
          const avgProgress = en.length ? Math.round(en.reduce((s, e) => s + Number(e.progress || 0), 0) / en.length) : 0
          const rv = (reviews as unknown as Row[]).filter((r) => String(r.course_id) === String(c.id))
          const avgRating = rv.length ? Math.round((rv.reduce((s, r) => s + Number(r.rating || 0), 0) / rv.length) * 10) / 10 : null
          // v2.52 — U-3: satisfação do curso = % de 👍 sobre todos os votos das aulas do curso
          const rt = (ratings as unknown as Row[]).filter((r) => String(r.course_id) === String(c.id))
          const satisfaction = rt.length ? Math.round((rt.filter((r) => Number(r.value) === 1).length / rt.length) * 100) : null
          return {
            course_id: c.id, title: String(c.title || ''), status: String(c.status || ''),
            enrollments: en.length, completed, completion_rate: en.length ? Math.round((completed / en.length) * 100) : 0,
            avg_progress: avgProgress, avg_rating: avgRating, reviews_count: rv.length,
            ratings_count: rt.length, satisfaction,
          }
        }).sort((a, b) => b.enrollments - a.enrollments)
        const myQuizzes = (quizzes as unknown as Row[]).filter((qz) => qz.course_id && myIds.has(String(qz.course_id)))
        const perQuiz = myQuizzes.map((qz) => {
          const at = (attempts as unknown as Row[]).filter((a) => String(a.quiz_id) === String(qz.id))
          const scores = at.map((a) => Number(a.score || 0))
          const pass = Number(qz.passing_score || 70)
          return {
            quiz_id: qz.id, title: String(qz.title || ''), lesson_id: qz.lesson_id || null,
            course_id: qz.course_id,
            course_title: String(myCourses.find((c) => String(c.id) === String(qz.course_id))?.title || ''),
            attempts: at.length,
            avg_score: at.length ? Math.round((scores.reduce((s, x) => s + x, 0) / at.length) * 10) / 10 : null,
            pass_rate: at.length ? Math.round((scores.filter((s) => s >= pass).length / at.length) * 100) : null,
          }
        }).sort((a, b) => b.attempts - a.attempts).slice(0, 30)
        const myLessons = (lessons as unknown as Row[]).filter((l) => l.course_id && myIds.has(String(l.course_id)))
        const perLesson = myLessons.map((l) => {
          // v2.59 (N-2): tempo real de visualização (time_spent, segundos) e abandono
          const pset = (progress as unknown as Row[]).filter((p) => String(p.lesson_id) === String(l.id))
          const started = pset.length
          const done = pset.filter((p) => p.is_completed).length
          const secs = pset.reduce((s, p) => s + Number(p.time_spent || 0), 0)
          // v2.52 — U-3: votos 👍/👎 da aula → satisfação (%, null sem votos)
          const lr = (ratings as unknown as Row[]).filter((r) => String(r.lesson_id) === String(l.id))
          const up = lr.filter((r) => Number(r.value) === 1).length
          const down = lr.length - up
          return {
            lesson_id: l.id, title: String(l.title || ''), course_id: l.course_id,
            course_title: String(myCourses.find((c) => String(c.id) === String(l.course_id))?.title || ''),
            started,
            completions: done,
            time_total_min: Math.round(secs / 60),
            time_avg_min: started ? Math.round(secs / started / 60) : null,
            abandon: started ? Math.round(((started - done) / started) * 100) : null,
            ratings_up: up, ratings_down: down,
            satisfaction: lr.length ? Math.round((up / lr.length) * 100) : null,
          }
        }).filter((l) => l.started > 0 || l.ratings_up + l.ratings_down > 0).sort((a, b) => b.started - a.started).slice(0, 15)
        const allEn = (enrollments as unknown as Row[]).filter((e) => myIds.has(String(e.course_id)))
        const summary = {
          courses: myCourses.length,
          students: new Set(allEn.map((e) => String(e.student_id))).size,
          enrollments: allEn.length,
          completed: allEn.filter((e) => e.is_completed || Number(e.progress || 0) >= 100).length,
        }
        return NextResponse.json({ data: { summary, perCourse, perQuiz, perLesson } })
      }

      // ── v2.69 — X-1 (2.ª geração): exportação de matrículas/progresso POR CURSO ──
      // params.course_id → lista por aluno: progresso, conclusão, quizzes e certificado
      case 'instructor_course_students': {
        const who = isAdmin && params.instructor_id ? String(params.instructor_id) : uid
        if (!who || !isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const courseId = String(params.course_id || '')
        if (!courseId) return NextResponse.json({ data: [] })
        const [courses, enrollments, profiles, quizzes, attempts, certificates] = await Promise.all([
          all('courses'), all('enrollments'), all('profiles'), all('quizzes'), all('quiz_attempts'), all('certificates'),
        ])
        const course = (courses as unknown as Row[]).find((c) => String(c.id) === courseId && String(c.instructor_id) === who)
        if (!course) return NextResponse.json({ data: [] })
        const quizIds = new Set((quizzes as unknown as Row[]).filter((qz) => String(qz.course_id) === courseId).map((qz) => String(qz.id)))
        const rows = (enrollments as unknown as Row[])
          .filter((e) => String(e.course_id) === courseId)
          .map((e) => {
            const st = (profiles as unknown as Row[]).find((p) => String(p.id) === String(e.student_id))
            const at = (attempts as unknown as Row[]).filter((a) => String(a.user_id) === String(e.student_id) && quizIds.has(String(a.quiz_id)))
            const scores = at.map((a) => Number(a.score || 0))
            const cert = (certificates as unknown as Row[]).find((c) => String(c.user_id) === String(e.student_id) && String(c.course_id) === courseId)
            return {
              student: String(st?.full_name || st?.name || st?.email || ''),
              email: String(st?.email || ''),
              enrolled_at: e.created_at ? String(e.created_at).slice(0, 10) : '',
              progress: Number(e.progress || 0),
              completed: Boolean(e.is_completed || Number(e.progress || 0) >= 100),
              completed_at: e.completed_at ? String(e.completed_at).slice(0, 10) : '',
              quiz_attempts: at.length,
              best_score: scores.length ? Math.max(...scores) : null,
              certificate: cert ? String(cert.serial || '') : '',
            }
          })
          .sort((a, b) => b.progress - a.progress || a.student.localeCompare(b.student))
        return NextResponse.json({ data: rows })
      }

      // ── v2.140 (AO): BOLETIM DE NOTAS (gradebook) — matriz alunos × testes ──
      // params.course_id → { course, quizzes: [{id,title,kind,passing}], students: [
      //   { id, name, email, progress, completed, time_spent, attempts, best: {quizId: score}, certificate } ] }
      // Melhor resultado por teste (como no certificado) + tempo total de estudo
      // (soma de lesson_progress.time_spent, heartbeat v2.59) + serial do certificado.
      case 'instructor_gradebook': {
        const who = isAdmin && params.instructor_id ? String(params.instructor_id) : uid
        if (!who || !isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const courseId = String(params.course_id || '')
        if (!courseId) return NextResponse.json({ data: null })
        const [courses, quizzes, attempts, enrollments, profiles, certificates, lp] = await Promise.all([
          all('courses'), all('quizzes'), all('quiz_attempts'), all('enrollments'), all('profiles'), all('certificates'), all('lesson_progress'),
        ])
        const course = (courses as unknown as Row[]).find((c) => String(c.id) === courseId && String(c.instructor_id) === who)
        if (!course) return NextResponse.json({ data: null })
        const qRows = (quizzes as unknown as Row[])
          .filter((q) => String(q.course_id) === courseId)
          .map((q) => ({ id: String(q.id), title: String(q.title || 'Quiz'), kind: String(q.kind || 'exercise'), passing: Number(q.passing_score || 70) }))
        const qIds = new Set(qRows.map((q) => q.id))
        const students = (enrollments as unknown as Row[])
          .filter((e) => String(e.course_id) === courseId)
          .map((e) => {
            const st = (profiles as unknown as Row[]).find((p) => String(p.id) === String(e.student_id))
            const best: Record<string, number> = {}
            let attemptsN = 0
            for (const a of (attempts as unknown as Row[])) {
              if (String(a.user_id) !== String(e.student_id) || !qIds.has(String(a.quiz_id))) continue
              attemptsN++
              const sc = Number(a.score || 0)
              best[String(a.quiz_id)] = Math.max(Number(best[String(a.quiz_id)] ?? 0), sc)
            }
            const timeTotal = ((lp as unknown as Row[]) as { user_id: string; course_id: string; time_spent?: number | null }[])
              .filter((r) => String(r.user_id) === String(e.student_id) && String(r.course_id) === courseId)
              .reduce((sum, r) => sum + Number(r.time_spent || 0), 0)
            const cert = (certificates as unknown as Row[]).find((c) => String(c.user_id) === String(e.student_id) && String(c.course_id) === courseId)
            return {
              id: String(e.student_id),
              name: String(st?.full_name || st?.email || '—'),
              email: String(st?.email || ''),
              progress: Number(e.progress || 0),
              completed: Boolean(e.is_completed || Number(e.progress || 0) >= 100),
              time_spent: timeTotal,
              attempts: attemptsN,
              best,
              certificate: cert ? String(cert.serial || '') : '',
            }
          })
          .sort((a, b) => b.progress - a.progress || a.name.localeCompare(b.name))
        return NextResponse.json({
          data: {
            course: { id: String(course.id), title: String(course.title || ''), drip_days: Number(course.drip_days || 0) },
            quizzes: qRows,
            students,
          },
        })
      }

      // ── v2.52 — U-3: avaliação rápida por aula — resumo para o player ──
      // params.lesson_id → { up, down, mine } (mine: 1 | -1 | null)
      case 'lesson_ratings_summary': {
        if (!uid) return NextResponse.json({ data: { up: 0, down: 0, mine: null } })
        const lid = String(params.lesson_id || '')
        if (!lid) return NextResponse.json({ data: { up: 0, down: 0, mine: null } })
        const rows = await all('lesson_ratings')
        const lr = (rows as unknown as Row[]).filter((r) => String(r.lesson_id) === lid)
        const mine = lr.find((r) => String(r.user_id) === String(uid))
        return NextResponse.json({
          data: {
            up: lr.filter((r) => Number(r.value) === 1).length,
            down: lr.filter((r) => Number(r.value) === -1).length,
            mine: mine ? Number(mine.value) : null,
          },
        })
      }

      // ── v2.52 — U-4: mapa de calor de estudo (estilo GitHub) ──
      // Últimos 35 dias: nº de aulas concluídas por dia (lesson_progress.is_completed).
      // Devolve { days: [{date:'YYYY-MM-DD',count}], active_days, total }
      case 'study_heatmap': {
        if (!uid) return NextResponse.json({ data: { days: [], active_days: 0, total: 0 } })
        const now = Date.now()
        const start = new Date(new Date(now).setHours(0, 0, 0, 0)).getTime() - 34 * 86400000
        const rows = await all('lesson_progress')
        const byDay = new Map<string, number>()
        let total = 0
        for (const p of rows as unknown as Row[]) {
          if (String(p.user_id || p.student_id || '') !== String(uid) || !p.is_completed) continue
          const at = p.completed_at ? new Date(String(p.completed_at)).getTime() : 0
          if (!at || at < start || at > now) continue
          const d = new Date(at)
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          byDay.set(key, (byDay.get(key) || 0) + 1)
          total++
        }
        const days: { date: string; count: number }[] = []
        let active = 0
        for (let i = 0; i <= 34; i++) {
          const d = new Date(start + i * 86400000)
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          const count = byDay.get(key) || 0
          if (count > 0) active++
          days.push({ date: key, count })
        }
        return NextResponse.json({ data: { days, active_days: active, total } })
      }

      // ── v2.53 (Lote V-2): meta semanal de estudo ──────────────────────
      // target = objectivo de aulas por semana definido pelo estudante
      // (0 = sem meta); done = aulas concluídas desde a 2.ª-feira 00:00 local.
      case 'study_week': {
        if (!uid) return NextResponse.json({ data: { target: 0, done: 0, week_start: '' } })
        const now = new Date()
        const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        monday.setDate(monday.getDate() - ((monday.getDay() || 7) - 1))
        monday.setHours(0, 0, 0, 0)
        const weekStartTs = monday.getTime()
        const [goalRows, prog] = await Promise.all([
          db().from('study_goals').select('weekly_target').eq('user_id', uid).maybeSingle(),
          all('lesson_progress'),
        ])
        let done = 0
        for (const p of prog as unknown as Row[]) {
          if (String(p.user_id || '') !== String(uid) || !p.is_completed) continue
          const at = p.completed_at ? new Date(String(p.completed_at)).getTime() : 0
          if (at >= weekStartTs && at <= Date.now()) done++
        }
        const target = Number((goalRows.data as unknown as { weekly_target: number } | null)?.weekly_target || 0)
        const key = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`
        return NextResponse.json({ data: { target, done, week_start: key } })
      }

      // ── v2.50 — Backlog: pesquisa global (cursos, trilhas, posts, aulas) ──
      case 'global_search': {
        const q = String(params.q || '').trim()
        if (q.length < 2) return NextResponse.json({ data: { courses: [], paths: [], posts: [], lessons: [] } })
        const like = `%${q.replace(/[%_,()]/g, ' ')}%`
        const [courses, paths, posts, lessons, chunks] = await Promise.all([
          C.from('courses').select('id, title, slug, short_description, thumbnail_base64, price, is_free, level, status').ilike('title', like).eq('status', 'published').limit(6),
          C.from('learning_paths').select('id, title, slug, short_description, status').ilike('title', like).eq('status', 'published').limit(4),
          C.from('posts').select('id, title, slug, excerpt, status').ilike('title', like).eq('status', 'published').limit(4),
          C.from('lessons').select('id, title, course_id, courses!inner(id, title, status)').ilike('title', like).eq('courses.status', 'published').limit(6),
          C.from('knowledge_chunks').select('lesson_id, title, content, course_id, courses!inner(id, status)').ilike('content', like).eq('courses.status', 'published').limit(8),
        ])
        const pubCourses = ((courses.data || []) as unknown as Row[])
        const lessonHits: Row[] = []
        const seenLessons = new Set<string>()
        for (const l of ((lessons.data || []) as unknown as Row[])) {
          const cid = l.course_id && typeof l.course_id === 'object' ? String((l.course_id as Row).id) : String(l.course_id)
          const ctitle = l.courses && typeof l.courses === 'object' ? String((l.courses as Row).title || '') : ''
          seenLessons.add(String(l.id))
          lessonHits.push({ lesson_id: l.id, title: l.title, course_id: cid, course_title: ctitle, snippet: '' })
        }
        for (const ch of ((chunks.data || []) as unknown as Row[])) {
          const lid = ch.lesson_id ? String(ch.lesson_id) : ''
          if (lid && seenLessons.has(lid)) continue
          const cs = ch.courses as Row | null
          if (cs && String(cs.status) !== 'published') continue
          if (lid) seenLessons.add(lid)
          const content = String(ch.content || '')
          const idx = content.toLowerCase().indexOf(q.toLowerCase())
          lessonHits.push({
            lesson_id: lid, title: String(ch.title || content.slice(0, 60)),
            course_id: ch.course_id || (cs ? cs.id : null),
            course_title: '',
            snippet: content.slice(Math.max(0, idx - 40), Math.max(0, idx - 40) + 140),
          })
          if (lessonHits.length >= 8) break
        }
        const data = {
          courses: pubCourses.map((c) => ({ id: c.id, title: c.title, slug: c.slug, short_description: c.short_description, thumbnail_base64: c.thumbnail_base64, price: c.price, is_free: c.is_free, level: c.level })),
          paths: ((paths.data || []) as unknown as Row[]).map((p) => ({ id: p.id, title: p.title, slug: p.slug, short_description: p.short_description })),
          posts: ((posts.data || []) as unknown as Row[]).map((p) => ({ id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt })),
          lessons: lessonHits,
        }
        return NextResponse.json({ data })
      }

      // ── v2.50 — Backlog: recomendação "próximo curso" ─────────
      // 1.º curso por abrir da trilha activa → melhor curso da categoria
      // do último curso inscrito → em destaque → mais recente.
      case 'next_course_rec': {
        if (!uid) return NextResponse.json({ data: null })
        const [enrollments, pathEn, pathItems, courses, reviews, lessons] = await Promise.all([
          all('enrollments'), C.from('learning_path_enrollments').select('id, path_id, enrolled_at').eq('user_id', uid),
          all('learning_path_items'), all('courses'), all('reviews'), all('lessons'),
        ])
        const myCourses = new Set((enrollments as unknown as Row[]).filter((e) => String(e.student_id) === uid).map((e) => String(e.course_id)))
        const published = (courses as unknown as Row[]).filter((c) => String(c.status) === 'published')
        const lessonMinOf = (courseId: string) => (lessons as unknown as Row[]).filter((l) => String(l.course_id) === courseId).reduce((s, l) => s + Number(l.duration || 0), 0)
        const withMeta = (c: Row, source: string, pathTitle: string | null = null) => ({
          id: c.id, title: c.title, slug: c.slug, short_description: c.short_description,
          thumbnail_base64: c.thumbnail_base64, price: c.price, discount_price: c.discount_price,
          is_free: c.is_free, level: c.level, lesson_min: lessonMinOf(String(c.id)),
          source, path_title: pathTitle,
        })
        // 1) trilha activa — primeiro curso da ordem ainda não inscrito
        const myPaths = ((pathEn.data || []) as unknown as Row[])
          .sort((a, b) => String(b.enrolled_at).localeCompare(String(a.enrolled_at)))
        for (const pe of myPaths) {
          const items = (pathItems as unknown as Row[]).filter((i) => String(i.path_id) === String(pe.path_id)).sort((a, b) => Number(a.position || 0) - Number(b.position || 0))
          for (const it of items) {
            const c = published.find((x) => String(x.id) === String(it.course_id) && !myCourses.has(String(x.id)))
            if (c) {
              let pathTitle: string | null = null
              try {
                const r = await C.from('learning_paths').select('title').eq('id', String(pe.path_id)).maybeSingle()
                const t = String(((r.data || null) as Row | null)?.title || '')
                pathTitle = t || null
              } catch { /* opcional */ }
              return NextResponse.json({ data: withMeta(c, 'path', pathTitle) })
            }
          }
        }
        // 2) categoria do último curso inscrito — melhor avaliado que ainda não fez
        const lastEn = (enrollments as unknown as Row[]).filter((e) => String(e.student_id) === uid)
          .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))[0]
        const lastCourse = lastEn ? published.find((c) => String(c.id) === String(lastEn.course_id)) : null
        if (lastCourse?.category_id) {
          const sameCat = published.filter((c) => String(c.category_id) === String(lastCourse.category_id) && !myCourses.has(String(c.id)))
          const rated = sameCat.map((c) => {
            const rv = (reviews as unknown as Row[]).filter((r) => String(r.course_id) === String(c.id))
            return { c, avg: rv.length ? rv.reduce((s, r) => s + Number(r.rating || 0), 0) / rv.length : 0, n: rv.length }
          }).sort((a, b) => (b.avg - a.avg) || (b.n - a.n))
          if (rated.length && rated[0].avg > 0) return NextResponse.json({ data: withMeta(rated[0].c, 'category') })
          if (sameCat.length) return NextResponse.json({ data: withMeta(sameCat[0], 'category') })
        }
        // 3) em destaque → 4) mais recente
        const featured = published.filter((c) => c.is_featured && !myCourses.has(String(c.id)))
        if (featured.length) return NextResponse.json({ data: withMeta(featured[0], 'featured') })
        const newest = published.filter((c) => !myCourses.has(String(c.id))).sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
        if (newest.length) return NextResponse.json({ data: withMeta(newest[0], 'new') })
        return NextResponse.json({ data: null })
      }

      // ── v2.50 — Backlog: ranking por categoria ────────────────
      // Pontos na categoria = 100 × cursos concluídos + 10 × aulas concluídas.
      case 'leaderboard_category': {
        const catId = String(params.category_id || '')
        if (!catId) return NextResponse.json({ data: [] })
        const [courses, enrollments, progress, profiles, cats] = await Promise.all([
          all('courses'), all('enrollments'), all('lesson_progress'), all('profiles'), all('categories'),
        ])
        const catCourses = (courses as unknown as Row[]).filter((c) => String(c.category_id) === catId && String(c.status) === 'published')
        const ids = new Set(catCourses.map((c) => String(c.id)))
        const byUser = new Map<string, { lessons: number; courses: number }>()
        for (const p of (progress as unknown as Row[])) {
          if (!p.is_completed || !ids.has(String(p.course_id))) continue
          const k = String(p.user_id)
          const row = byUser.get(k) || { lessons: 0, courses: 0 }
          row.lessons += 1
          byUser.set(k, row)
        }
        for (const e of (enrollments as unknown as Row[])) {
          if (!(e.is_completed || Number(e.progress || 0) >= 100) || !ids.has(String(e.course_id))) continue
          const k = String(e.student_id)
          const row = byUser.get(k) || { lessons: 0, courses: 0 }
          row.courses += 1
          byUser.set(k, row)
        }
        const data = [...byUser.entries()]
          .map(([userId, v]) => {
            const pr = (profiles as unknown as Row[]).find((p) => p.id === userId)
            return {
              user_id: userId,
              full_name: pr?.full_name || 'Anónimo',
              avatar_base64: pr?.avatar_base64 || null,
              completed_courses: v.courses,
              completed_lessons: v.lessons,
              score: v.courses * 100 + v.lessons * 10,
            }
          })
          .filter((r) => r.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 50)
        const catTitle = (cats as unknown as Row[]).find((c) => String(c.id) === catId)?.name || null
        return NextResponse.json({ data, category: catTitle })
      }

      // contadores por curso (lista de aulas do editor: badge de entregas)
      case 'assignments_for_course': {
        const courseId = String(params.course_id || '')
        if (!courseId || !isStaff) return NextResponse.json({ data: [] })
        const [asgs, subs] = await Promise.all([all('assignments'), all('assignment_submissions')])
        const data = (asgs as unknown as Row[])
          .filter((a) => a.course_id === courseId)
          .map((a) => {
            const ss = (subs as unknown as Row[]).filter((x) => x.assignment_id === a.id)
            // v2.117: opens_at — janela de entrega do trabalho (para o editor da aula)
            return { id: a.id, lesson_id: a.lesson_id, due_date: a.due_date, opens_at: a.opens_at, submissions_count: ss.length, pending_count: ss.filter((s) => s.status === 'submitted').length }
          })
        return NextResponse.json({ data })
      }

      // correcção (formador dono / admin): entregas de um trabalho com nome e avatar
      case 'assignment_submissions_list': {
        const asgId = String(params.assignment_id || '')
        if (!asgId || !isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [asgs, subs, profiles] = await Promise.all([all('assignments'), all('assignment_submissions'), all('profiles')])
        const fm = await equippedFrameMap()
        const asg = (asgs as unknown as Row[]).find((a) => a.id === asgId)
        if (!asg) return NextResponse.json({ error: 'Trabalho não encontrado' }, { status: 404 })
        if (!isAdmin) {
          const { data: own } = await C.from('courses').select('id').eq('id', String(asg.course_id)).eq('instructor_id', uid as string).limit(1)
          if (!own || own.length === 0) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        }
        const data = (subs as unknown as Row[])
          .filter((s) => s.assignment_id === asgId)
          .map((s): Row => {
            const p = profiles.find((x) => x.id === s.user_id)
            const { file_base64: _file, ...safe } = s
            return { ...safe, has_file: Boolean(_file), file_name: s.file_name || null, user_name: p?.full_name || '—', avatar_base64: p?.avatar_base64 || null, user_email: p?.email || '', frame: fm.get(String(s.user_id)) || null }
          })
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data: { assignment: asg, submissions: data } })
      }

      // ─── Mensagens ────────────────────────────────────────────
      // v2.19: cada um vê apenas as próprias conversas (admin usa conversations_admin)
      case 'conversations_full': {
        if (!uid) return NextResponse.json({ data: [] })
        const [convs, profiles, msgs] = await Promise.all([all('conversations'), all('profiles'), all('messages')])
        const fm = await equippedFrameMap()
        let list = (convs as unknown as Conversation[])
        list = list.filter((c) => c.participant1 === uid || c.participant2 === uid)
        // v2.59 (N-1): contador de NÃO LIDAS por conversa (recebidas e sem read_at)
        const data = list.map((c) => {
          const otherId = c.participant1 === uid ? c.participant2 : c.participant1
          const other = profiles.find((p) => p.id === otherId)
          const mine = msgs.filter((m) => m.conversation_id === c.id)
          const last = mine.sort((a, b) => (String((a as Row).created_at) < String((b as Row).created_at) ? 1 : -1))[0]
          const unread = mine.filter((m) => (m as Row).sender_id !== uid && !(m as Row).read_at).length
          // v2.60 (Lote O): prévia com anexo (📎 nome) quando o corpo está vazio
          const lastBody = String((last as Row | undefined)?.body || '').trim()
          const lastAtt = String((last as Row | undefined)?.attachment_name || '')
          return { ...c, other_id: otherId, other_name: other?.full_name || 'Utilizador', other_avatar: (other as Row | undefined)?.avatar_base64 || null, other_role: other?.role || '', other_username: (other?.username as string | null) || null, other_frame: fm.get(String(otherId)) || null, last_message: lastBody || (lastAtt ? `📎 ${lastAtt}` : ''), last_at: (last as Row | undefined)?.created_at || c.updated_at, unread }
        }).sort((a, b) => (a.last_at < b.last_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── v2.59 (N-1): pesquisa de mensagens nas MINHAS conversas ───
      case 'chat_search': {
        if (!uid) return NextResponse.json({ data: [] })
        const q0 = String(params.q || '').trim().toLowerCase()
        if (q0.length < 2) return NextResponse.json({ data: [] })
        const [msgs, convs, profiles] = await Promise.all([all('messages'), all('conversations'), all('profiles')])
        const mine = (convs as Row[]).filter((c) => c.participant1 === uid || c.participant2 === uid)
        const mineIds = new Set(mine.map((c) => String(c.id)))
        const fm = await equippedFrameMap()
        const data = (msgs as Row[])
          .filter((m) => mineIds.has(String(m.conversation_id)) && String((m as Row).body || '').toLowerCase().includes(q0))
          .sort((a, b) => (String((a as Row).created_at) < String((b as Row).created_at) ? 1 : -1))
          .slice(0, 30)
          .map((m) => {
            const conv = mine.find((c) => String(c.id) === String(m.conversation_id))
            const otherId = String(conv?.participant1) === uid ? conv?.participant2 : conv?.participant1
            const other = profiles.find((p) => p.id === otherId)
            // v2.60: resultados de pesquisa mostram 📎 nome quando só há anexo
            const sBody = String((m as Row).body || '').trim()
            const sAtt = String((m as Row).attachment_name || '')
            return {
              id: m.id, conversation_id: m.conversation_id, body: sBody || (sAtt ? `📎 ${sAtt}` : ''), created_at: (m as Row).created_at,
              sender_id: (m as Row).sender_id, sender_name: (profiles.find((p) => p.id === (m as Row).sender_id) as Row | undefined)?.full_name || '',
              other_id: otherId, other_name: (other as Row | undefined)?.full_name || 'Utilizador',
              other_avatar: (other as Row | undefined)?.avatar_base64 || null, other_username: (other?.username as string | null) || null, other_frame: fm.get(String(otherId)) || null,
            }
          })
        return NextResponse.json({ data })
      }

      // v2.19: moderação — admin vê TODAS as conversas com os dois participantes
      case 'conversations_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [convs, profiles, msgs] = await Promise.all([all('conversations'), all('profiles'), all('messages')])
        const data = (convs as unknown as Row[]).map((c) => {
          const p1 = profiles.find((p) => p.id === c.participant1)
          const p2 = profiles.find((p) => p.id === c.participant2)
          const mset = msgs.filter((m) => m.conversation_id === c.id).sort((a, b) => (String((a as Row).created_at) > String((b as Row).created_at) ? 1 : -1))
          const last = mset[mset.length - 1]
          // v2.60: prévia com anexo (📎 nome) quando o corpo está vazio
          const lastBody = String((last as Row | undefined)?.body || '').trim()
          const lastAtt = String((last as Row | undefined)?.attachment_name || '')
          return { ...c, p1_name: p1?.full_name || '—', p2_name: p2?.full_name || '—', p1_role: p1?.role || '', p2_role: p2?.role || '', msg_count: mset.length, last_message: last ? (lastBody || (lastAtt ? `📎 ${lastAtt}` : '')) : '', last_at: (last as Row | undefined)?.created_at || c.updated_at }
        }).sort((a, b) => (String(a.last_at) < String(b.last_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // v2.19: contactos elegíveis para NOVA conversa (elegibilidade também validada no /api/data)
      case 'chat_contacts': {
        if (!uid) return NextResponse.json({ data: [] })
        const [enrollments, courses, profiles] = await Promise.all([all('enrollments'), all('courses'), all('profiles')])
        const fm = await equippedFrameMap()
        let ids: string[] = []
        if (role === 'student') {
          const myCourses = enrollments.filter((e) => e.student_id === uid).map((e) => String(e.course_id))
          ids = [...new Set(courses.filter((c) => myCourses.includes(String(c.id))).map((c) => String(c.instructor_id)))]
        } else if (role === 'instructor') {
          const myCourses = courses.filter((c) => String(c.instructor_id) === uid).map((c) => String(c.id))
          ids = [...new Set(enrollments.filter((e) => myCourses.includes(String(e.course_id))).map((e) => String(e.student_id)))]
        } else if (role === 'admin') {
          // v2.57: a administração também inicia conversas — lista todos os outros utilizadores
          // (o site pode ser pequeno: sem a lista, o requisito-formador ficava sem ninguém para contactar)
          ids = profiles.map((p) => String(p.id)).filter((id) => id !== uid).slice(0, 300)
        }
        // v2.39: AMIGOS aceites também são contactos de conversa directa
        try {
          const fr = await all('friendships')
          const friendIds = fr
            .filter((f) => f.status === 'accepted' && (f.requester_id === uid || f.addressee_id === uid))
            .map((f) => String(f.requester_id === uid ? f.addressee_id : f.requester_id))
          ids = [...new Set([...ids, ...friendIds])]
        } catch { /* tabela v2.39 pode não existir ainda */ }
        const data = profiles
          .filter((p) => ids.includes(String(p.id)))
          .map((p) => ({ id: p.id, full_name: p.full_name, avatar_base64: p.avatar_base64, role: p.role, frame: fm.get(String(p.id)) || null }))
          .sort((a, b) => String(a.full_name).localeCompare(String(b.full_name)))
        return NextResponse.json({ data })
      }

      // ─── v2.39: social — amizades, @username e grupos ─────────
      case 'my_friends': {
        if (!uid) return NextResponse.json({ data: [] })
        let fr: Row[] = []
        try { fr = await all('friendships') } catch { return NextResponse.json({ data: [] }) }
        const mine = fr.filter((f) => f.status === 'accepted' && (f.requester_id === uid || f.addressee_id === uid))
        const [profiles, fm] = await Promise.all([all('profiles'), equippedFrameMap()])
        const data = mine.map((f) => {
          const fid = String(f.requester_id === uid ? f.addressee_id : f.requester_id)
          const p = profiles.find((x) => x.id === fid) as Row | undefined
          return {
            fid: f.id,
            id: fid,
            full_name: p?.full_name || '',
            username: p?.username || null,
            avatar_base64: p?.avatar_base64 || null,
            bio: p?.bio || '',
            role: p?.role || 'student',
            vip: !!p?.vip_until && new Date(String(p.vip_until)).getTime() > Date.now(),
            frame: fm.get(fid) || null,
          }
        }).sort((a, b) => String(a.full_name).localeCompare(String(b.full_name)))
        return NextResponse.json({ data })
      }

      case 'friend_requests': {
        if (!uid) return NextResponse.json({ data: { in: [], out: [] } })
        let fr: Row[] = []
        try { fr = await all('friendships') } catch { return NextResponse.json({ data: { in: [], out: [] } }) }
        const [profiles, fm] = await Promise.all([all('profiles'), equippedFrameMap()])
        const slim = (f: Row, otherId: string) => {
          const p = profiles.find((x) => x.id === otherId) as Row | undefined
          return {
            fid: f.id, id: otherId,
            full_name: p?.full_name || '', username: p?.username || null,
            avatar_base64: p?.avatar_base64 || null, role: p?.role || 'student',
            frame: fm.get(String(otherId)) || null,
            created_at: f.created_at,
          }
        }
        const data = {
          in: fr.filter((f) => f.status === 'pending' && f.addressee_id === uid).map((f) => slim(f, String(f.requester_id))),
          out: fr.filter((f) => f.status === 'pending' && f.requester_id === uid).map((f) => slim(f, String(f.addressee_id))),
        }
        return NextResponse.json({ data })
      }

      case 'users_lookup': {
        // procura por @username ou nome — usada em amizades e menções
        if (!uid) return NextResponse.json({ data: [] })
        const q = String(params.q || '').trim().replace(/^@/, '').toLowerCase()
        if (q.length < 2) return NextResponse.json({ data: [] })
        const profiles = await all('profiles')
        const fm = await equippedFrameMap()
        const data = profiles
          .filter((p) => p.id !== uid && p.status !== 'suspended')
          .filter((p) => {
            const un = String(p.username || '').toLowerCase()
            const fn = String(p.full_name || '').toLowerCase()
            return un.includes(q) || fn.includes(q)
          })
          .slice(0, 20)
          .map((p) => ({ id: p.id, full_name: p.full_name, username: p.username || null, avatar_base64: p.avatar_base64 || null, role: p.role, frame: fm.get(String(p.id)) || null }))
        return NextResponse.json({ data })
      }

      case 'public_profile': {
        // perfil público por @username (ou id) — /u/<username>
        const profiles = await all('profiles')
        const key = String(params.u || '').trim().toLowerCase()
        const prof = profiles.find((p) => (p.username && String(p.username).toLowerCase() === key) || p.id === params.u) as Row | undefined
        if (!prof) return NextResponse.json({ error: 'Perfil não encontrado' }, { status: 404 })
        let friendships: Row[] = []
        try { friendships = await all('friendships') } catch { /* tabela nova */ }
        const pair = friendships.find((f) =>
          (f.requester_id === prof.id && f.addressee_id === uid) || (f.requester_id === uid && f.addressee_id === prof.id))
        let friendState: string = 'none'
        if (uid && uid === prof.id) friendState = 'self'
        else if (pair && pair.status === 'accepted') friendState = 'friends'
        else if (pair && pair.status === 'pending') friendState = pair.requester_id === uid ? 'pending_out' : 'pending_in'
        // cursos inscritos: visíveis a si próprio, a amigos aceites e ao admin
        const canSeeCourses = friendState === 'self' || friendState === 'friends' || isAdmin
        let courses: unknown = null
        if (canSeeCourses) {
          const [enrollments, coursesT] = await Promise.all([all('enrollments'), all('courses')])
          courses = enrollments
            .filter((e) => e.student_id === prof.id)
            .map((e) => {
              const c = coursesT.find((x) => x.id === e.course_id) as Row | undefined
              return {
                course_id: e.course_id,
                slug: c?.slug || null,
                title: c?.title || '',
                thumbnail_base64: c?.thumbnail_base64 || null,
                progress: e.progress ?? 0,
                is_completed: !!e.is_completed,
              }
            })
            .sort((a, b) => Number(b.progress) - Number(a.progress))
        }
        // emblemas (loja/mérito)
        let badges: unknown = []
        try {
          const [ub, bt] = await Promise.all([all('user_badges'), all('badges')])
          badges = ub.filter((x) => x.user_id === prof.id).map((x) => {
            const b = bt.find((y) => y.id === x.badge_id) as Row | undefined
            return { name: b?.name || '', icon: b?.icon || 'Award', awarded_at: x.awarded_at }
          })
        } catch { /* sem emblemas */ }
        const friendsCount = friendships.filter((f) => f.status === 'accepted' && (f.requester_id === prof.id || f.addressee_id === prof.id)).length
        const fm = await equippedFrameMap()
        const cm = await equippedCoverMap()
        const data = {
          id: prof.id,
          full_name: prof.full_name,
          username: prof.username || null,
          bio: prof.bio || '',
          avatar_base64: prof.avatar_base64 || null,
          frame: fm.get(String(prof.id)) || null,
          cover: resolveCover(prof, cm),
          role: prof.role,
          verified: !!prof.verified,
          vip: !!prof.vip_until && new Date(String(prof.vip_until)).getTime() > Date.now(),
          created_at: prof.created_at,
          badges, friends_count: friendsCount,
          friend_state: friendState,
          courses_visible: canSeeCourses,
          courses,
        }
        return NextResponse.json({ data })
      }

      case 'my_groups': {
        if (!uid) return NextResponse.json({ data: [] })
        let members: Row[] = []
        let groups: Row[] = []
        let msgs: Row[] = []
        try {
          [members, groups, msgs] = await Promise.all([all('group_members'), all('study_groups'), all('group_messages')])
        } catch { return NextResponse.json({ data: [] }) }
        const profiles = await all('profiles')
        const mine = members.filter((m) => m.user_id === uid)
        const data = mine.map((m) => {
          const g = groups.find((x) => x.id === m.group_id) as Row | undefined
          if (!g) return null
          const gm = members.filter((x) => x.group_id === g.id)
          const gmsgs = msgs.filter((x) => x.group_id === g.id).sort((a, b) => String(a.created_at) < String(b.created_at) ? 1 : -1)
          const last = gmsgs[0] as Row | undefined
          const owner = profiles.find((p) => p.id === g.owner_id) as Row | undefined
          return {
            id: g.id, name: g.name, description: g.description || '',
            course_id: g.course_id || null,
            owner_id: g.owner_id,
            owner_name: owner?.full_name || '',
            my_role: m.role || 'member',
            members_count: gm.length,
            // v2.60: prévia com anexo (📎 nome)
            last_message: last ? {
              body: String(last.body || '').trim().slice(0, 140) || (last.attachment_name ? `📎 ${String(last.attachment_name)}` : ''),
              created_at: last.created_at, user_id: last.user_id,
            } : null,
            created_at: g.created_at,
          }
        }).filter(Boolean)
          .sort((a, b) => {
            const la = (a as Record<string, unknown>).last_message as Record<string, unknown> | null
            const lb = (b as Record<string, unknown>).last_message as Record<string, unknown> | null
            return String(lb?.created_at || '') < String(la?.created_at || '') ? -1 : 1
          })
        return NextResponse.json({ data })
      }

      case 'group_detail': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        let members: Row[] = []
        let groups: Row[] = []
        try { [members, groups] = await Promise.all([all('group_members'), all('study_groups')]) } catch { return NextResponse.json({ error: 'Sem permissão' }, { status: 403 }) }
        const g = groups.find((x) => x.id === params.group_id) as Row | undefined
        if (!g) return NextResponse.json({ error: 'Grupo não encontrado' }, { status: 404 })
        const mine = members.find((m) => m.group_id === g.id && m.user_id === uid) as Row | undefined
        if (!mine && !isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [profiles, fm] = await Promise.all([all('profiles'), equippedFrameMap()])
        const data = {
          id: g.id, name: g.name, description: g.description || '', course_id: g.course_id || null,
          owner_id: g.owner_id, created_at: g.created_at,
          my_role: mine?.role || (isAdmin ? 'admin' : null),
          members: members.filter((m) => m.group_id === g.id).map((m) => {
            const p = profiles.find((x) => x.id === m.user_id) as Row | undefined
            return {
              id: m.user_id, group_role: m.role || 'member', added_by: m.added_by || null, joined_at: m.created_at,
              full_name: p?.full_name || '', username: p?.username || null,
              avatar_base64: p?.avatar_base64 || null, role: p?.role || 'student',
              frame: fm.get(String(m.user_id)) || null,
            }
          }),
        }
        return NextResponse.json({ data })
      }

      case 'group_messages': {
        if (!uid) return NextResponse.json({ data: [] })
        let members: Row[] = []
        try { members = await all('group_members') } catch { return NextResponse.json({ data: [] }) }
        if (!isAdmin && !members.some((m) => m.group_id === params.group_id && m.user_id === uid)) {
          return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        }
        let msgs: Row[] = []
        try { msgs = await all('group_messages') } catch { return NextResponse.json({ data: [] }) }
        const [profiles, fm] = await Promise.all([all('profiles'), equippedFrameMap()])
        const data = msgs
          .filter((m) => m.group_id === params.group_id)
          .sort((a, b) => String(a.created_at) < String(b.created_at) ? -1 : 1)
          .slice(-150)
          .map((m) => {
            const p = profiles.find((x) => x.id === m.user_id) as Row | undefined
            return {
              id: m.id, body: m.body, user_id: m.user_id, created_at: m.created_at,
              // v2.60 (Lote O): citação + anexos
              reply_to: m.reply_to || null,
              attachment_url: m.attachment_url || null, attachment_name: m.attachment_name || null,
              attachment_type: m.attachment_type || null, attachment_size: m.attachment_size ?? null,
              user_name: p?.full_name || '', username: p?.username || null, avatar_base64: p?.avatar_base64 || null,
              frame: fm.get(String(m.user_id)) || null,
            }
          })
        return NextResponse.json({ data })
      }

      case 'group_audit': {
        // auditoria completa — dono do grupo ou admin
        if (!uid) return NextResponse.json({ data: [] })
        let groups: Row[] = []
        try { groups = await all('study_groups') } catch { return NextResponse.json({ data: [] }) }
        const g = groups.find((x) => x.id === params.group_id) as Row | undefined
        if (!g || (g.owner_id !== uid && !isAdmin)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        let rows: Row[] = []
        try { rows = await all('group_audit') } catch { return NextResponse.json({ data: [] }) }
        const profiles = await all('profiles')
        const data = rows
          .filter((r) => r.group_id === params.group_id)
          .sort((a, b) => String(a.created_at) > String(b.created_at) ? -1 : 1)
          .slice(0, 120)
          .map((r) => {
            const a = profiles.find((x) => x.id === r.actor_id) as Row | undefined
            const t = profiles.find((x) => x.id === r.target_user_id) as Row | undefined
            return {
              id: r.id, action: r.action, details: r.details || '', created_at: r.created_at,
              actor_name: a?.full_name || '', actor_username: a?.username || null,
              target_name: t?.full_name || '',
            }
          })
        return NextResponse.json({ data })
      }

      case 'group_candidates': {
        // quem o requisito pode adicionar: formador → seus estudantes (+ amigos);
        // estudante VIP → amigos; admin → todos
        if (!uid) return NextResponse.json({ data: [] })
        let groups: Row[] = []
        let members: Row[] = []
        try { [groups, members] = await Promise.all([all('study_groups'), all('group_members')]) } catch { return NextResponse.json({ data: [] }) }
        const g = groups.find((x) => x.id === params.group_id) as Row | undefined
        if (!g) return NextResponse.json({ error: 'Grupo não encontrado' }, { status: 404 })
        const mine = members.find((m) => m.group_id === g.id && m.user_id === uid) as Row | undefined
        if (!mine || (mine.role !== 'owner' && mine.role !== 'admin' && !isAdmin)) {
          return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        }
        const ownerId = String(g.owner_id)
        const profiles = await all('profiles')
        let friendships: Row[] = []
        try { friendships = await all('friendships') } catch { /* tabela v2.39 */ }
        const existingIds = new Set(members.filter((m) => m.group_id === g.id).map((m) => String(m.user_id)))
        const friendsOf = (who: string) => new Set(friendships
          .filter((f) => f.status === 'accepted' && (f.requester_id === who || f.addressee_id === who))
          .map((f) => String(f.requester_id === who ? f.addressee_id : f.requester_id)))
        let pool: Row[] = []
        const fm = await equippedFrameMap()
        if (isAdmin) {
          pool = profiles.filter((p) => p.id !== uid && p.status !== 'suspended')
        } else {
          const friendSet = friendsOf(uid)
          const ownerProfile = profiles.find((p) => p.id === ownerId) as Row | undefined
          const ownerIsInstructor = ownerProfile?.role === 'instructor'
          const base = profiles.filter((p) => p.status !== 'suspended')
          if (ownerIsInstructor) {
            const [enrollments, courses] = await Promise.all([all('enrollments'), all('courses')])
            const myCourses = courses.filter((c) => String(c.instructor_id) === ownerId).map((c) => String(c.id))
            const studentIds = new Set(enrollments.filter((e) => myCourses.includes(String(e.course_id))).map((e) => String(e.student_id)))
            pool = base.filter((p) => studentIds.has(String(p.id)) || friendSet.has(String(p.id)))
          } else {
            pool = base.filter((p) => friendSet.has(String(p.id)))
          }
        }
        const q = String(params.q || '').trim().toLowerCase()
        const data = pool
          .filter((p) => !existingIds.has(String(p.id)) && p.id !== ownerId)
          .filter((p) => !q || String(p.full_name).toLowerCase().includes(q) || String(p.username || '').toLowerCase().includes(q))
          .slice(0, 50)
          .map((p) => ({ id: p.id, full_name: p.full_name, username: p.username || null, avatar_base64: p.avatar_base64 || null, role: p.role, frame: fm.get(String(p.id)) || null }))
        return NextResponse.json({ data })
      }

      case 'messages_full': {
        if (!uid) return NextResponse.json({ data: [] })
        // v2.19: apenas participantes (ou admin em auditoria) leem a conversa
        const convs = await all('conversations')
        const conv = convs.find((c) => c.id === params.conversation_id) as Row | undefined
        if (!conv || (conv.participant1 !== uid && conv.participant2 !== uid && !isAdmin)) {
          return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        }
        const [msgs, profiles] = await Promise.all([all('messages'), all('profiles')])
        const fm = await equippedFrameMap()
        const data = (msgs as unknown as Message[])
          .filter((m) => m.conversation_id === params.conversation_id)
          .map((m) => {
            const sender = profiles.find((p) => p.id === m.sender_id)
            return { ...m, sender_name: sender?.full_name || '', sender_avatar: (sender as Row | undefined)?.avatar_base64 || null, sender_username: (sender?.username as string | null) || null, sender_frame: fm.get(String(m.sender_id)) || null }
          })
          .sort((a, b) => (a.created_at > b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── Suporte ──────────────────────────────────────────────
      case 'tickets_full': {
        const [tickets, profiles] = await Promise.all([all('tickets'), all('profiles')])
        let list = tickets as unknown as Ticket[]
        if (!isStaff) list = list.filter((t) => t.user_id === uid)
        const data = list.map((t) => ({ ...t, user_name: profiles.find((p) => p.id === t.user_id)?.full_name || '' }))
          .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'ticket_detail': {
        const [tickets, replies, profiles] = await Promise.all([all('tickets'), all('ticket_replies'), all('profiles')])
        const t = (tickets as unknown as Ticket[]).find((x) => x.id === params.id)
        if (!t) return NextResponse.json({ error: 'Ticket não encontrado' }, { status: 404 })
        if (!isStaff && t.user_id !== uid) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const data = {
          ...t, user_name: profiles.find((p) => p.id === t.user_id)?.full_name || '',
          replies: (replies as Record<string, unknown>[])
            .filter((r) => r.ticket_id === t.id)
            .map((r) => ({ ...r, user_name: profiles.find((p) => p.id === r.user_id)?.full_name || '' }))
            .sort((a, b) => (String((a as Record<string, unknown>).created_at) > String((b as Record<string, unknown>).created_at) ? 1 : -1)),
        }
        return NextResponse.json({ data })
      }

      // ─── Instrutor ────────────────────────────────────────────
      case 'instructor_dashboard': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [courses, enrollments, reviews, pays, profiles] = await Promise.all([all('courses'), all('enrollments'), all('reviews'), all('payments'), all('profiles')])
        const myCourses = isAdmin ? (courses as unknown as Course[]) : (courses as unknown as Course[]).filter((c) => c.instructor_id === uid)
        const ids = myCourses.map((c) => c.id)
        const enr = (enrollments as unknown as Enrollment[]).filter((e) => ids.includes(e.course_id))
        const rv = (reviews as unknown as Review[]).filter((r) => ids.includes(r.course_id))
        const byMonth: Record<string, number> = {}
        enr.forEach((e) => { const k = String(e.created_at).slice(0, 7); byMonth[k] = (byMonth[k] || 0) + 1 })
        const data = {
          total_courses: myCourses.length,
          total_students: new Set(enr.map((e) => e.student_id)).size,
          total_earnings: myCourses.reduce((s, c) => s + enr.filter((e) => e.course_id === c.id).length * (c.discount_price || c.price), 0),
          avg_rating: rv.length ? Math.round((rv.reduce((s, r) => s + r.rating, 0) / rv.length) * 10) / 10 : 0,
          enrollments_by_month: Object.entries(byMonth).sort().map(([month, count]) => ({ month, count })),
          students_by_course: myCourses.map((c) => ({ title: c.title, students: enr.filter((e) => e.course_id === c.id).length })),
          recent: enr.slice(-8).reverse().map((e) => ({ ...e, student_name: profiles.find((p) => p.id === e.student_id)?.full_name || '', course_title: myCourses.find((c) => c.id === e.course_id)?.title || '' })),
        }
        return NextResponse.json({ data })
      }

      case 'instructor_courses': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        // v2.178 (EM): o editor e a página «Ao vivo» dependem de courses.course_type —
        // garante a coluna antes de listar (auto-reparação, memoizada + cooldown)
        await healCourseTypeColumn()
        const [courses, lessons, enrollments, reviews, cats] = await Promise.all([all('courses'), all('lessons'), all('enrollments'), all('reviews'), all('categories')])
        const list = isAdmin ? (courses as unknown as Course[]) : (courses as unknown as Course[]).filter((c) => c.instructor_id === uid)
        const data = list.map((c) => ({
          ...c, category_name: cats.find((k) => k.id === c.category_id)?.name || '',
          total_lessons: lessons.filter((l) => l.course_id === c.id).length,
          total_students: enrollments.filter((e) => e.course_id === c.id).length,
          rating: (() => { const rv = reviews.filter((r) => r.course_id === c.id); return rv.length ? Math.round((rv.reduce((s, r) => s + Number(r.rating || 0), 0) / rv.length) * 10) / 10 : 0 })(),
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'course_lessons_admin': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [lessons, quizzes] = await Promise.all([all('lessons'), all('quizzes')])
        const data = (lessons as unknown as Lesson[])
          .filter((l) => l.course_id === params.course_id)
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((l) => ({ ...l, quiz_title: quizzes.find((q) => q.id === l.quiz_id)?.title || null }))
        return NextResponse.json({ data })
      }

      // v2.28: aulas ao vivo do formador (todas as datas) — gestão na página "Ao vivo"
      case 'instructor_live': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        // v2.178 (EM): as novas sessões só entram em cursos do tipo «live» —
        // garante a coluna antes de listar (auto-reparação, memoizada + cooldown)
        await healCourseTypeColumn()
        const [courses, lessons, enrollments] = await Promise.all([all('courses'), all('lessons'), all('enrollments')])
        const myCourses = (courses as unknown as Row[]).filter((c) => isAdmin || c.instructor_id === uid)
        const ids = myCourses.map((c) => String(c.id))
        const data = (lessons as unknown as Row[])
          .filter((l) => l.lesson_type === 'live' && ids.includes(String(l.course_id)))
          .map((l) => ({
            id: l.id, course_id: l.course_id, course_title: myCourses.find((c) => c.id === l.course_id)?.title || '',
            title: l.title, scheduled_at: l.scheduled_at, live_url: l.live_url, duration: l.duration || 60,
            students: enrollments.filter((e) => e.course_id === l.course_id).length,
          }))
          .sort((a, b) => String(a.scheduled_at || '9').localeCompare(String(b.scheduled_at || '9')))
        return NextResponse.json({ data })
      }

      // v2.28: trabalhos do formador (todas as disciplinas) com contagens de entregas
      case 'instructor_assignments': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [courses, asgs, subs, lessons] = await Promise.all([all('courses'), all('assignments'), all('assignment_submissions'), all('lessons')])
        const myCourses = (courses as unknown as Row[]).filter((c) => isAdmin || c.instructor_id === uid)
        const ids = myCourses.map((c) => String(c.id))
        const data = (asgs as unknown as Row[])
          .filter((a) => ids.includes(String(a.course_id)))
          .map((a) => {
            const ss = (subs as unknown as Row[]).filter((x) => x.assignment_id === a.id)
            return {
              id: a.id, course_id: a.course_id, course_title: myCourses.find((c) => c.id === a.course_id)?.title || '',
              lesson_id: a.lesson_id, title: a.title, due_date: a.due_date, opens_at: a.opens_at,
              lesson_title: lessons.find((l) => l.id === a.lesson_id)?.title || '',
              submissions_count: ss.length, pending_count: ss.filter((s) => s.status === 'submitted').length,
            }
          })
          .sort((a, b) => String(a.due_date || '9').localeCompare(String(b.due_date || '9')))
        return NextResponse.json({ data })
      }

      // v2.28: aulas ao vivo dos cursos em que o aluno está inscrito (próximas + a decorrer)
      case 'student_live': {
        if (!uid) return NextResponse.json({ data: [] })
        const [enrollments, lessons, courses] = await Promise.all([all('enrollments'), all('lessons'), all('courses')])
        const myCourses = new Set((enrollments as unknown as Row[]).filter((e) => e.student_id === uid).map((e) => String(e.course_id)))
        const from = Date.now() - 2 * 86400000
        const to = Date.now() + 90 * 86400000
        const data = (lessons as unknown as Row[])
          .filter((l) => l.lesson_type === 'live' && myCourses.has(String(l.course_id)))
          .map((l) => {
            const at = l.scheduled_at ? new Date(String(l.scheduled_at)).getTime() : 0
            return {
              id: l.id, course_id: l.course_id, course_title: courses.find((c) => c.id === l.course_id)?.title || '',
              title: l.title, scheduled_at: l.scheduled_at, live_url: l.live_url, duration: l.duration || 60,
              state: !at ? 'unscheduled' : at < from || at > to ? 'past' : at > Date.now() ? 'upcoming' : 'ongoing',
            }
          })
          .filter((l) => l.state === 'upcoming' || l.state === 'ongoing')
          .sort((a, b) => String(a.scheduled_at || '9').localeCompare(String(b.scheduled_at || '9')))
        return NextResponse.json({ data })
      }

      case 'course_students': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [enrollments, profiles, courses] = await Promise.all([all('enrollments'), all('profiles'), all('courses')])
        let enr = enrollments as unknown as Enrollment[]
        if (!isAdmin) {
          const ids = (courses as unknown as Course[]).filter((c) => c.instructor_id === uid).map((c) => c.id)
          enr = enr.filter((e) => ids.includes(e.course_id))
        }
        const data = enr.map((e) => ({
          ...e, student_name: profiles.find((p) => p.id === e.student_id)?.full_name || '',
          student_email: profiles.find((p) => p.id === e.student_id)?.email || '',
          course_title: courses.find((c) => c.id === e.course_id)?.title || '',
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── v2.154 (BX): alunos em risco de abandono — só sinais reais ──────
      // PT: matrículas ACTIVAS sem conclusão, cruzadas com lesson_progress:
      //  · «nunca começou» — ≥14 dias desde a matrícula e 0 aulas concluídas
      //  · «parou» — chegou a concluir aulas mas ≥21 dias desde a última
      //  · «devagar» — ≥7 dias de matrícula, progresso <25% e nenhuma aula
      // Nenhuma suposição: a «última actividade» é a última conclusão de aula
      // (lesson_progress.completed_at) — sem heartbeat, sem palpite.
      // EN: active non-completed enrollments crossed with lesson_progress;
      // three risk classes (never started / stalled / slow), no guessing.
      case 'instructor_at_risk': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [courses, enrollments, progress, lessons, profiles] = await Promise.all([
          all('courses'), all('enrollments'), all('lesson_progress'), all('lessons'), all('profiles'),
        ])
        let myCourses = courses as unknown as Course[]
        if (!isAdmin) myCourses = myCourses.filter((c) => c.instructor_id === uid)
        else if (params.instructor_id) myCourses = myCourses.filter((c) => c.instructor_id === String(params.instructor_id))
        const courseIds = new Set(myCourses.map((c) => c.id))
        const totalByCourse = new Map<string, number>()
        for (const l of lessons as unknown as Row[]) {
          const cid = String((l as { course_id?: string }).course_id || '')
          if (courseIds.has(cid)) totalByCourse.set(cid, (totalByCourse.get(cid) || 0) + 1)
        }
        // aulas concluídas por (aluno, curso) + última conclusão
        const done = new Map<string, number>()
        const lastAt = new Map<string, string>()
        for (const p of progress as unknown as Row[]) {
          const cid = String((p as { course_id?: string }).course_id || '')
          const u = String((p as { user_id?: string }).user_id || '')
          if (!courseIds.has(cid) || !u) continue
          const key = `${u}|${cid}`
          if ((p as { is_completed?: boolean }).is_completed) {
            done.set(key, (done.get(key) || 0) + 1)
            const ca = String((p as { completed_at?: string | null }).completed_at || '')
            if (ca && ca > (lastAt.get(key) || '')) lastAt.set(key, ca)
          }
        }
        const DAY = 86_400_000
        const now = Date.now()
        type RiskRow = {
          student_id: string; student_name: string; student_email: string
          course_id: string; course_title: string; progress: number
          completed_lessons: number; total_lessons: number
          enrolled_at: string; last_activity: string | null
          days_inactive: number; risk: 'never_started' | 'stalled' | 'slow'
        }
        const rows: RiskRow[] = []
        for (const e of enrollments as unknown as Enrollment[]) {
          if (!courseIds.has(e.course_id) || e.is_completed || e.status !== 'active') continue
          const key = `${e.student_id}|${e.course_id}`
          const completed = done.get(key) || 0
          const last = lastAt.get(key) || null
          const daysEnrolled = Math.floor((now - new Date(e.created_at).getTime()) / DAY)
          const daysInactive = last ? Math.floor((now - new Date(last).getTime()) / DAY) : daysEnrolled
          let risk: RiskRow['risk'] | null = null
          if (daysEnrolled >= 14 && completed === 0) risk = 'never_started'
          else if (last && daysInactive >= 21 && e.progress < 100) risk = 'stalled'
          else if (daysEnrolled >= 7 && e.progress < 25 && completed === 0) risk = 'slow'
          if (!risk) continue
          const prof = (profiles as unknown as Row[]).find((p) => p.id === e.student_id)
          rows.push({
            student_id: e.student_id,
            student_name: String(prof?.full_name || ''),
            student_email: String(prof?.email || ''),
            course_id: e.course_id,
            course_title: String(myCourses.find((c) => c.id === e.course_id)?.title || ''),
            progress: Number(e.progress || 0),
            completed_lessons: completed,
            total_lessons: totalByCourse.get(e.course_id) || 0,
            enrolled_at: e.created_at,
            last_activity: last,
            days_inactive: daysInactive,
            risk,
          })
        }
        const sev = { never_started: 0, stalled: 1, slow: 2 }
        rows.sort((a, b) => (sev[a.risk] - sev[b.risk]) || (b.days_inactive - a.days_inactive))
        return NextResponse.json({ data: rows.slice(0, 50) })
      }

      case 'quiz_attempts_full': {
        if (!uid || !isStaff) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [attempts, quizzes, profiles, lessons] = await Promise.all([all('quiz_attempts'), all('quizzes'), all('profiles'), all('lessons')])
        let list = attempts as unknown as Row[]
        if (!isAdmin) {
          const courses = await all('courses')
          const ids = courses.filter((c) => c.instructor_id === uid).map((c) => c.id)
          list = list.filter((a) => ids.includes(String(quizzes.find((q) => q.id === a.quiz_id)?.course_id)))
        }
        const data = list.map((a) => ({
          ...a, user_name: profiles.find((p) => p.id === a.user_id)?.full_name || '',
          quiz_title: quizzes.find((q) => q.id === a.quiz_id)?.title || '',
          lesson_title: lessons.find((l) => l.id === (a as { lesson_id?: string }).lesson_id)?.title || '',
        })).sort((a, b) => (String((a as Record<string, unknown>).created_at) < String((b as Record<string, unknown>).created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── Admin ────────────────────────────────────────────────
      case 'admin_dashboard': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [profiles, courses, enrollments, pays, tickets, posts, reviews, lessons] = await Promise.all([
          all('profiles'), all('courses'), all('enrollments'), all('payments'), all('tickets'), all('posts'), all('reviews'), all('lessons'),
        ])
        const approved = (pays as unknown as Payment[]).filter((p) => p.status === 'approved')
        const byMonth: Record<string, number> = {}
        approved.forEach((p) => { const k = String(p.created_at).slice(0, 7); byMonth[k] = (byMonth[k] || 0) + p.amount })
        const enrByMonth: Record<string, number> = {}
        ;(enrollments as unknown as Enrollment[]).forEach((e) => { const k = String(e.created_at).slice(0, 7); enrByMonth[k] = (enrByMonth[k] || 0) + 1 })
        // v2.89: janelas MENSAIS CONTÍNUAS terminando no mês corrente (antes: só os meses
        // COM dados — buracos/ordem enganosa e «c.noData» com a barra vazia). Se os 6
        // meses estão a zero mas existe histórico, estende para 12 — igual às analíticas.
        const dashMonthKeys = (span: number): string[] => {
          const a: string[] = []
          for (let i = span - 1; i >= 0; i--) {
            const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i)
            a.push(d.toISOString().slice(0, 7))
          }
          return a
        }
        let revenue_by_month = dashMonthKeys(6).map((k) => ({ month: k, amount: byMonth[k] || 0 }))
        if (approved.length > 0 && revenue_by_month.every((m) => !m.amount)) revenue_by_month = dashMonthKeys(12).map((k) => ({ month: k, amount: byMonth[k] || 0 }))
        let enrollments_by_month = dashMonthKeys(6).map((k) => ({ month: k, count: enrByMonth[k] || 0 }))
        if (enrollments.length > 0 && enrollments_by_month.every((m) => !m.count)) enrollments_by_month = dashMonthKeys(12).map((k) => ({ month: k, count: enrByMonth[k] || 0 }))
        const data = {
          total_users: profiles.length,
          total_students: profiles.filter((p) => p.role === 'student').length,
          total_instructors: profiles.filter((p) => p.role === 'instructor').length,
          total_courses: courses.length,
          published_courses: courses.filter((c) => c.status === 'published').length,
          total_enrollments: enrollments.length,
          total_revenue: approved.reduce((s, p) => s + p.amount, 0),
          pending_payments: pays.filter((p) => p.status === 'pending').length,
          open_tickets: tickets.filter((t) => t.status !== 'closed').length,
          total_posts: posts.filter((p) => p.status === 'published').length,
          revenue_by_month, enrollments_by_month,
          top_courses: (courses as unknown as Course[]).map((c) => ({ title: c.title, students: enrollments.filter((e) => e.course_id === c.id).length })).sort((a, b) => b.students - a.students).slice(0, 5),
        }
        return NextResponse.json({ data })
      }

      case 'users_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [profiles, enrollments, courses] = await Promise.all([all('profiles'), all('enrollments'), all('courses')])
        const data = profiles.map((p) => ({
          ...p,
          enrollments: enrollments.filter((e) => e.student_id === p.id).length,
          courses: courses.filter((c) => c.instructor_id === p.id).length,
        })).sort((a, b) => (String((a as Record<string, unknown>).created_at) < String((b as Record<string, unknown>).created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // v2.43: página dedicada de FORMADORES — estatísticas completas por formador
      // (cursos, publicados, alunos, receita aprovada, média de avaliações, conclusões)
      case 'admin_instructors': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [profiles, courses, enrollments, pays, reviews, lessons] = await Promise.all([
          all('profiles'), all('courses'), all('enrollments'), all('payments'), all('reviews'), all('lessons'),
        ])
        const data = (profiles as unknown as Row[])
          .filter((p) => p.role === 'instructor')
          .map((p) => {
            const myCourses = (courses as unknown as Row[]).filter((c) => c.instructor_id === p.id)
            const myIds = new Set(myCourses.map((c) => String(c.id)))
            const myEnr = (enrollments as unknown as Row[]).filter((e) => myIds.has(String(e.course_id)))
            const myPays = (pays as unknown as Row[]).filter((x) => myIds.has(String(x.course_id)) && x.status === 'approved')
            const myReviews = (reviews as unknown as Row[]).filter((r) => myIds.has(String(r.course_id)))
            const rating = myReviews.length ? Math.round((myReviews.reduce((s, r) => s + Number(r.rating || 0), 0) / myReviews.length) * 10) / 10 : 0
            return {
              id: p.id, full_name: p.full_name, email: p.email, username: p.username || null,
              avatar_base64: p.avatar_base64 || null, verified: p.verified || false, status: p.status || 'active',
              created_at: p.created_at,
              courses_total: myCourses.length,
              courses_published: myCourses.filter((c) => c.status === 'published').length,
              lessons_total: (lessons as unknown as Row[]).filter((l) => myIds.has(String(l.course_id))).length,
              students_total: myEnr.length,
              students_completed: myEnr.filter((e) => e.is_completed).length,
              revenue_total: myPays.reduce((s, x) => s + Number(x.amount || 0), 0),
              reviews_count: myReviews.length,
              rating,
            }
          })
          .sort((a, b) => b.students_total - a.students_total)
        return NextResponse.json({ data })
      }

      case 'payments_full': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [pays, profiles, courses] = await Promise.all([all('payments'), all('profiles'), all('courses')])
        const list = isAdmin ? pays : (pays as unknown as Payment[]).filter((p) => courses.find((c) => c.id === p.course_id)?.instructor_id === uid)
        const data = (list as unknown as Payment[]).map((p) => ({
          ...p, user_name: profiles.find((pr) => pr.id === p.user_id)?.full_name || '',
          course_title: courses.find((c) => c.id === p.course_id)?.title || '',
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      // v2.12: cupões + relatório de uso (pagamentos que usaram cupom)
      case 'coupons_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        // v2.50 — S-6: cupões também de trilha — devolve path_title
        const [coupons, pays, profiles, courses, cats, paths] = await Promise.all([all('coupons'), all('payments'), all('profiles'), all('courses'), all('categories'), all('learning_paths')])
        const used = (pays as unknown as Record<string, unknown>[]).filter((p) => p.coupon_code)
        const usage = used
          .map((p) => ({
            id: p.id, coupon_code: p.coupon_code, amount: p.amount, currency: p.currency,
            status: p.status, created_at: p.created_at,
            user_name: (profiles.find((pr) => pr.id === p.user_id) as Record<string, unknown> | undefined)?.full_name || '',
            course_title: (courses.find((c) => c.id === p.course_id) as Record<string, unknown> | undefined)?.title || '',
          }))
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
          .slice(0, 100)
        const data = (coupons as unknown as Record<string, unknown>[]).map((cp) => ({
          ...cp,
          course_title: cp.course_id ? (courses.find((c) => c.id === cp.course_id) as Record<string, unknown> | undefined)?.title || '' : '',
          category_name: cp.category_id ? (cats.find((c) => c.id === cp.category_id) as Record<string, unknown> | undefined)?.name || '' : '',
          path_title: cp.path_id ? (paths.find((p) => p.id === cp.path_id) as Record<string, unknown> | undefined)?.title || '' : '',
        })) as Record<string, unknown>[]
        data.sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data: { coupons: data, usage, stats: { total_uses: used.length, approved: used.filter((p) => p.status === 'approved').length } } })
      }

      case 'courses_admin': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [courses, profiles, cats, enrollments, lessons] = await Promise.all([all('courses'), all('profiles'), all('categories'), all('enrollments'), all('lessons')])
        const list = isAdmin ? courses : (courses as unknown as Course[]).filter((c) => c.instructor_id === uid)
        const data = (list as unknown as Course[]).map((c) => ({
          ...c, instructor_name: profiles.find((p) => p.id === c.instructor_id)?.full_name || '',
          category_name: cats.find((k) => k.id === c.category_id)?.name || '',
          total_students: enrollments.filter((e) => e.course_id === c.id).length,
          total_lessons: lessons.filter((l) => l.course_id === c.id).length,
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'reviews_full': {
        const [reviews, profiles, courses] = await Promise.all([all('reviews'), all('profiles'), all('courses')])
        let list = reviews as unknown as Review[]
        if (!isStaff) list = list.filter((r) => r.user_id === uid)
        const data = list.map((r) => ({
          ...r, user_name: profiles.find((p) => p.id === r.user_id)?.full_name || '',
          course_title: courses.find((c) => c.id === r.course_id)?.title || '',
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'posts_admin': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [posts, profiles, comments] = await Promise.all([all('posts'), all('profiles'), all('comments')])
        const list = isAdmin ? posts : (posts as unknown as Post[]).filter((p) => p.author_id === uid)
        const data = (list as unknown as Post[]).map((p) => ({
          ...p, author_name: profiles.find((pr) => pr.id === p.author_id)?.full_name || '',
          comments_count: comments.filter((c) => c.post_id === p.id).length,
        })).sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'comments_admin': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [comments, profiles, posts] = await Promise.all([all('comments'), all('profiles'), all('posts')])
        const data = comments.map((c) => ({
          ...c, user_name: profiles.find((p) => p.id === c.user_id)?.full_name || '',
          post_title: posts.find((p) => p.id === c.post_id)?.title || '',
        })).sort((a, b) => (String((a as Record<string, unknown>).created_at) < String((b as Record<string, unknown>).created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      case 'certificates_admin': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [certs, profiles, courses] = await Promise.all([all('certificates'), all('profiles'), all('courses')])
        const data = (certs as unknown as Certificate[]).map((c) => ({
          ...c, student_name: profiles.find((p) => p.id === c.user_id)?.full_name || '',
          course_title: courses.find((x) => x.id === c.course_id)?.title || '',
        })).sort((a, b) => (a.issued_at < b.issued_at ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── v2.99: ELEGÍVEIS para certificado (emissão manual do admin) ───
      // O Regra: «mostrar estudantes elegíveis com curso concluído, pago ou não».
      // Só entram inscrições CONCLUÍDAS sem certificado ainda emitido; o estado
      // de pagamento da taxa (pago/pendente/não pago) é apenas informativo —
      // emitir SEM pagamento é permitido de propósito (rota /api/certificates/issue).
      case 'certificates_eligible': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [enrollments, profiles, courses, certs, pays] = await Promise.all([
          all('enrollments'), all('profiles'), all('courses'), all('certificates'), all('payments'),
        ])
        const certKeys = new Set((certs as unknown as Row[]).map((c) => `${String(c.user_id)}|${String(c.course_id)}`))
        const certPays = (pays as unknown as Row[]).filter((p) => String(p.pay_kind || '') === 'certificate')
        const rows = (enrollments as unknown as Row[])
          .filter((e) => e.is_completed || Number(e.progress || 0) >= 100)
          .filter((e) => !certKeys.has(`${String(e.student_id)}|${String(e.course_id)}`))
          .filter((e) => courses.find((c) => String(c.id) === String(e.course_id))) // curso ainda existe
          .map((e) => {
            const st = (profiles as unknown as Row[]).find((p) => String(p.id) === String(e.student_id))
            const course = (courses as unknown as Row[]).find((c) => String(c.id) === String(e.course_id))
            const related = certPays.filter((p) => String(p.user_id) === String(e.student_id) && String(p.course_id) === String(e.course_id))
            const pay_status = related.some((p) => String(p.status) === 'approved') ? 'paid'
              : related.some((p) => String(p.status) === 'pending') ? 'pending' : 'unpaid'
            return {
              user_id: String(e.student_id), course_id: String(e.course_id),
              student_name: String(st?.full_name || st?.email || '—'),
              email: String(st?.email || ''),
              course_title: String(course?.title || '—'),
              progress: Number(e.progress || 0),
              completed_at: e.completed_at ? String(e.completed_at).slice(0, 10) : '',
              pay_status,
            }
          })
          .sort((a, b) => a.course_title.localeCompare(b.course_title) || a.student_name.localeCompare(b.student_name))
        return NextResponse.json({ data: rows })
      }

      case 'logs_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const logs = await all('activity_logs')
        return NextResponse.json({ data: logs.sort((a, b) => (String((a as Record<string, unknown>).created_at) < String((b as Record<string, unknown>).created_at) ? 1 : -1)).slice(0, 200) })
      }

      case 'notifications_for_me': {
        // v2.19: apenas as próprias + globais (o que a equipa enviou fica em notifications_admin_sent)
        const notifs = await all('notifications')
        const data = notifs.filter((n) => n.user_id === uid || n.user_id === null)
          .sort((a, b) => (String((a as Row).created_at) < String((b as Row).created_at) ? 1 : -1)).slice(0, 100)
        return NextResponse.json({ data })
      }

      // v2.19: admin — tudo o que foi enviado por qualquer membro da equipa (auditoria)
      case 'notifications_admin_sent': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [notifs, profiles] = await Promise.all([all('notifications'), all('profiles')])
        const data = notifs.filter((n) => n.created_by)
          .map((n) => ({
            ...n,
            creator_name: profiles.find((p) => p.id === n.created_by)?.full_name || '—',
            recipient_name: n.user_id ? (profiles.find((p) => p.id === n.user_id)?.full_name || '—') : '—',
            recipient_email: n.user_id ? (profiles.find((p) => p.id === n.user_id)?.email || '') : '',
          }))
          .sort((a, b) => (String((a as Row).created_at) < String((b as Row).created_at) ? 1 : -1)).slice(0, 200)
        return NextResponse.json({ data })
      }

      // ─── Estatísticas públicas reais (página Sobre) ───────────
      case 'public_stats': {
        const [courses, profiles, certs, enrollments, testimonials] = await Promise.all([
          all('courses'), all('profiles'), all('certificates'), all('enrollments'), all('testimonials'),
        ])
        const data = {
          published_courses: courses.filter((c) => c.status === 'published').length,
          students: profiles.filter((p) => p.role === 'student').length,
          instructors: profiles.filter((p) => p.role === 'instructor').length,
          certificates: certs.length,
          enrollments: enrollments.length,
          testimonials: testimonials.filter((x) => x.status === 'approved').length,
        }
        gCacheStore('public_stats', uid, params, data)
        return NextResponse.json({ data })
      }

      // ─── Gamificação (v2.8) ───────────────────────────────────
      case 'leaderboard': {
        // público: top alunos por pontos (sem dados sensíveis); v2.9: streak 🔥; v2.18: cosméticos + VIP
        const [up, profiles, ub, badges, streaks, cosmetics, items] = await Promise.all([
          all('user_points'), all('profiles'), all('user_badges'), all('badges'), all('study_streaks'),
          all('user_cosmetics'), all('shop_items'),
        ])
        const itemById = new Map((items as unknown as { id: string; kind: string; name: string; icon: string; color_from: string; color_to: string; shape?: string | null; animation?: string | null; media_url?: string | null; text_color?: string | null }[]).map((i) => [i.id, i]))
        const data = (up as unknown as { user_id: string; points: number; updated_at?: string }[])
          .map((p) => {
            const pr = (profiles as unknown as Profile[]).find((x) => x.id === p.user_id)
            const myBadges = (ub as unknown as { user_id: string; badge_id: string }[]).filter((b) => b.user_id === p.user_id)
            const streak = (streaks as unknown as { user_id: string; current_streak: number }[]).find((s) => s.user_id === p.user_id)
            const eq = (cosmetics as unknown as { user_id: string; item_id: string; equipped: boolean }[]).filter((c) => c.user_id === p.user_id && c.equipped)
            const tag = eq.map((c) => itemById.get(c.item_id)).find((i) => i?.kind === 'tag') || null
            const frame = eq.map((c) => itemById.get(c.item_id)).find((i) => i?.kind === 'frame') || null
            const vipUntil = pr?.vip_until ? new Date(pr.vip_until) : null
            return {
              user_id: p.user_id,
              points: p.points || 0,
              updated_at: p.updated_at,
              full_name: pr?.full_name || 'Anónimo',
              avatar_base64: pr?.avatar_base64 || null,
              streak: streak?.current_streak || 0,
              is_vip: !!vipUntil && vipUntil > new Date(),
              tag: tag ? { name: tag.name, icon: tag.icon, color_from: tag.color_from, color_to: tag.color_to, shape: tag.shape, animation: tag.animation, media_url: tag.media_url, text_color: tag.text_color } : null,
              frame: frame ? { color_from: frame.color_from, color_to: frame.color_to, shape: frame.shape, animation: frame.animation, media_url: frame.media_url } : null,
              badges: myBadges.map((b) => {
                const def = (badges as unknown as { id: string; name: string; icon: string }[]).find((x) => x.id === b.badge_id)
                return def ? { name: def.name, icon: def.icon } : null
              }).filter(Boolean),
            }
          })
          .filter((r) => r.full_name !== 'Anónimo' || r.points > 0)
          .sort((a, b) => b.points - a.points)
          .slice(0, 50)
        gCacheStore('leaderboard', uid, params, data)
        return NextResponse.json({ data })
      }

      // v2.18: itens possuídos + equipados pelo utilizador (loja de cosméticos)
      case 'my_cosmetics': {
        if (!uid) return NextResponse.json({ data: null }, { status: 401 })
        const [owned, items, profileRow] = await Promise.all([
          all('user_cosmetics'), all('shop_items'),
          C.from('profiles').select('equipped_tag_id, equipped_frame_id, equipped_cover_id, cover_url, vip_until, vip_source, verified, role').eq('id', uid).maybeSingle(),
        ])
        const pr = (profileRow.data || null) as unknown as { equipped_tag_id: string | null; equipped_frame_id: string | null; equipped_cover_id: string | null; cover_url: string | null; vip_until: string | null; vip_source: string | null; verified: boolean | null; role: string } | null
        const itemIds = new Set((owned as unknown as { user_id: string; item_id: string }[]).filter((o) => o.user_id === uid).map((o) => o.item_id))
        const mine = (items as unknown as Row[]).filter((i) => itemIds.has(String(i.id)))
        return NextResponse.json({
          data: {
            items: mine,
            equipped_tag_id: pr?.equipped_tag_id || null,
            equipped_frame_id: pr?.equipped_frame_id || null,
            equipped_cover_id: pr?.equipped_cover_id || null,
            // v2.40: capa própria só existe para VIP activo / verificado / admin
            cover_url: pr && (!!pr.verified || pr.role === 'admin' || (pr.vip_until ? new Date(pr.vip_until).getTime() > Date.now() : false)) ? (pr.cover_url || null) : null,
            vip_until: pr?.vip_until || null,
            vip_source: pr?.vip_source || null,
          },
        })
      }

      case 'my_gamification': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const [up, ub, badges, ledger, streaks] = await Promise.all([
          all('user_points'), all('user_badges'), all('badges'), all('points_ledger'), all('study_streaks'),
        ])
        const myPoints = (up as unknown as { user_id: string; points: number }[]).find((p) => p.user_id === uid)?.points || 0
        const rank = (up as unknown as { user_id: string; points: number }[]).filter((p) => p.points > myPoints).length + 1
        const myStreak = (streaks as unknown as { user_id: string; current_streak: number; longest_streak: number; last_study_date: string | null }[]).find((s) => s.user_id === uid) || null
        const data = {
          points: myPoints,
          rank,
          total_ranked: up.length,
          streak: myStreak ? { current: myStreak.current_streak, longest: myStreak.longest_streak, last: myStreak.last_study_date } : { current: 0, longest: 0, last: null },
          badges: (ub as unknown as { user_id: string; badge_id: string; awarded_at: string }[])
            .filter((b) => b.user_id === uid)
            .map((b) => {
              const def = (badges as unknown as { id: string; code: string; name: string; description: string; icon: string; points_required: number }[]).find((x) => x.id === b.badge_id)
              return def ? { ...def, awarded_at: b.awarded_at } : null
            }).filter(Boolean),
          all_badges: badges,
          recent: (ledger as unknown as { user_id: string; action: string; ref_id: string | null; points: number; created_at: string }[])
            .filter((l) => l.user_id === uid)
            .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
            .slice(0, 15),
        }
        return NextResponse.json({ data })
      }

      case 'gamification_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [up, profiles, ub, badges, ledger, streaks] = await Promise.all([
          all('user_points'), all('profiles'), all('user_badges'), all('badges'), all('points_ledger'), all('study_streaks'),
        ])
        const totalPoints = (up as unknown as { points: number }[]).reduce((s, p) => s + (p.points || 0), 0)
        const activeStreaks = (streaks as unknown as { current_streak: number }[]).filter((s) => s.current_streak > 0)
        const data = {
          total_awarded: totalPoints,
          users_with_points: up.length,
          active_streaks: activeStreaks.length,
          best_streak: activeStreaks.reduce((m, s) => Math.max(m, s.current_streak), 0),
          badge_defs: badges,
          awards: (ub as unknown as { user_id: string; badge_id: string; awarded_at: string }[])
            .sort((a, b) => (a.awarded_at < b.awarded_at ? 1 : -1))
            .slice(0, 100)
            .map((b) => ({
              ...b,
              user_name: (profiles as unknown as Profile[]).find((x) => x.id === b.user_id)?.full_name || '—',
              badge_name: (badges as unknown as { id: string; name: string }[]).find((x) => x.id === b.badge_id)?.name || '—',
            })),
          top: (up as unknown as { user_id: string; points: number }[])
            .sort((a, b) => b.points - a.points).slice(0, 10)
            .map((p) => ({ ...p, full_name: (profiles as unknown as Profile[]).find((x) => x.id === p.user_id)?.full_name || '—' })),
          recent_ledger: (ledger as unknown as { user_id: string; action: string; points: number; created_at: string }[])
            .sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 50)
            .map((l) => ({ ...l, user_name: (profiles as unknown as Profile[]).find((x) => x.id === l.user_id)?.full_name || '—' })),
        }
        return NextResponse.json({ data })
      }

      // ─── v2.10: desafios semanais do utilizador ──────────────
      case 'my_challenges': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        // reclama bónus pendentes (idempotente — o RPC só atribui se cumprido e não reclamado)
        try { await C.rpc('claim_challenges', { p_user: uid }) } catch { /* segue com o progresso */ }
        const now = new Date()
        const mondayOffset = (now.getUTCDay() + 6) % 7 // 0 = segunda
        const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - mondayOffset))
        const weekEnd = new Date(weekStart.getTime() + 7 * 86400000)
        const weekRef = weekStart.toISOString().slice(0, 10)
        const { data: mine } = await C.from('points_ledger')
          .select('action, ref_id, points, created_at')
          .eq('user_id', uid)
          .gte('created_at', weekStart.toISOString())
        const rows = (mine || []) as { action: string; ref_id: string | null; points: number; created_at: string }[]
        const defs = [
          { id: 'lessons_3', action: 'lesson', target: 3, reward: 50 },
          { id: 'lessons_5', action: 'lesson', target: 5, reward: 80 },
          { id: 'quizzes_2', action: 'quiz', target: 2, reward: 40 },
        ]
        const challenges = defs.map((d) => {
          const progress = rows.filter((r) => r.action === d.action).length
          const claimed = rows.some((r) => r.action === 'challenge' && r.ref_id === `${d.id}:${weekRef}`)
          return { ...d, progress: Math.min(progress, d.target), completed: progress >= d.target, claimed }
        })
        return NextResponse.json({
          data: {
            week_start: weekStart.toISOString(), resets_at: weekEnd.toISOString(), challenges,
          },
        })
      }

      // ─── v2.10: painel de conversas do CarsaiBot (admin) ─────
      case 'chat_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const { data: logs } = await C.from('chat_logs').select('*').order('created_at', { ascending: false }).limit(200)
        const rows = (logs || []) as Row[]
        const profiles = await all('profiles')
        const prof = (p: unknown) => {
          const r = p as { user_id?: string | null }
          if (!r?.user_id) return null
          return (profiles as unknown as Profile[]).find((x) => x.id === r.user_id) || null
        }
        const dayStart = new Date(); dayStart.setUTCHours(0, 0, 0, 0)
        const weekAgo = new Date(Date.now() - 7 * 86400000)
        const data = {
          total: rows.length,
          today: rows.filter((r) => new Date(String(r.created_at)) >= dayStart).length,
          last7: rows.filter((r) => new Date(String(r.created_at)) >= weekAgo).length,
          unanswered: rows.filter((r) => !r.reply || !String(r.reply).trim()).length,
          conversations: rows.slice(0, 100).map((r) => ({
            id: r.id, question: r.question, reply: r.reply, provider: r.provider,
            page_route: r.page_route, created_at: r.created_at,
            user_name: prof(r)?.full_name || null,
            user_email: prof(r)?.email || null,
          })),
        }
        return NextResponse.json({ data })
      }

      // ─── v2.11: analíticas avançadas da plataforma (admin) ───
      case 'analytics': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        // v2.63: .catch(() => []) por consulta — uma tabela em falta (schema
        // antigo/parcial) já NÃO derruba TODOS os gráficos da página
        const [profiles, enrollments, payments, courses, lessonProg, quizAtt, certs, chats, streaks, donations] = await Promise.all([
          all('profiles'), all('enrollments'), all('payments'), all('courses'), all('lesson_progress'),
          all('quiz_attempts'), all('certificates'), all('chat_logs'), all('study_streaks'), all('donations'),
        ].map((p) => p.catch(() => [] as Record<string, unknown>[])))
        const prof = profiles as unknown as { created_at?: string; role?: string; status?: string }[]
        const enr = enrollments as unknown as { created_at?: string; course_id?: string; is_completed?: boolean }[]
        const pay = payments as unknown as { created_at?: string; amount?: number | string; status?: string; method?: string; currency?: string }[]
        const prog = lessonProg as unknown as { is_completed?: boolean; completed_at?: string | null; created_at?: string }[]
        const att = quizAtt as unknown as { score?: number | string; created_at?: string }[]
        const cert = certs as unknown as { issued_at?: string; created_at?: string }[]
        const chat = chats as unknown as { created_at?: string }[]
        const strk = streaks as unknown as { current_streak?: number }[]
        const don = donations as unknown as { amount?: number | string; status?: string; currency?: string }[]

        const utcDay = (d: Date) => d.toISOString().slice(0, 10)
        const sameDay = (iso: string | undefined | null, day: string) => !!iso && utcDay(new Date(iso)) === day
        const days: string[] = []
        for (let i = 29; i >= 0; i--) {
          const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - i)
          days.push(utcDay(d))
        }
        const series = days.map((day) => ({
          date: day.slice(8, 10) + '/' + day.slice(5, 7),
          users: prof.filter((u) => sameDay(u.created_at, day)).length,
          enrollments: enr.filter((e) => sameDay(e.created_at, day)).length,
          lessons: prog.filter((l) => l.is_completed && sameDay(l.completed_at || l.created_at, day)).length,
        }))

        // v2.88: plataforma jovem — se os últimos 30 dias estão VAZIOS mas existe
        // histórico, o gráfico desenhava uma linha plana a zero («não mostra nada»).
        // Nesse caso passamos a série para buckets MENSAIS desde o 1.º evento
        // (máx. 12 meses) — o gráfico passa a contar a história real da plataforma.
        const seriesEmpty = series.every((d) => !d.users && !d.enrollments && !d.lessons)
        let finalSeries = series
        let seriesWindow: '30d' | 'all' = '30d'
        if (seriesEmpty && (prof.length > 0 || enr.length > 0)) {
          const stamps = [...prof, ...enr]
            .map((r) => (r.created_at ? new Date(String(r.created_at)).getTime() : NaN))
            .filter((n) => !isNaN(n))
          const start = new Date(stamps.length ? Math.min(...stamps) : Date.now())
          start.setUTCDate(1); start.setUTCHours(0, 0, 0, 0)
          const span = Math.min(12, Math.max(1, Math.round((Date.now() - start.getTime()) / (30.5 * 86400000)) + 1))
          const inMonth = (iso: string | undefined | null, key: string) =>
            !!iso && utcDay(new Date(iso)).slice(0, 7) === key
          const mKeys: string[] = []
          for (let i = span - 1; i >= 0; i--) {
            const d = new Date(); d.setUTCDate(1); d.setUTCHours(0, 0, 0, 0); d.setUTCMonth(d.getUTCMonth() - i)
            mKeys.push(d.toISOString().slice(0, 7))
          }
          finalSeries = mKeys.map((k) => ({
            date: k.slice(5, 7) + '/' + k.slice(2, 4),
            users: prof.filter((u) => inMonth(u.created_at, k)).length,
            enrollments: enr.filter((e) => inMonth(e.created_at, k)).length,
            lessons: prog.filter((l) => l.is_completed && inMonth(l.completed_at || l.created_at, k)).length,
          }))
          seriesWindow = 'all'
        }

        // receita dos últimos meses (pagamentos aprovados)
        // v2.88: se os 6 meses estão a zero MAS há pagamentos aprovados mais antigos,
        // estende para 12 meses — senão o gráfico de receita parecia partido.
        const approved = pay.filter((p) => p.status === 'approved')
        const monthList = (span: number): { key: string; label: string }[] => {
          const arr: { key: string; label: string }[] = []
          for (let i = span - 1; i >= 0; i--) {
            const d = new Date(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - i)
            arr.push({ key: d.toISOString().slice(0, 7), label: d.toISOString().slice(5, 7) + '/' + d.toISOString().slice(2, 4) })
          }
          return arr
        }
        const buildRevenue = (span: number) =>
          monthList(span).map((m) => ({
            month: m.label,
            amount: approved.filter((p) => p.created_at && utcDay(new Date(p.created_at)).slice(0, 7) === m.key)
              .reduce((s, p) => s + Number(p.amount || 0), 0),
          }))
        let revenueWindow: '6m' | '12m' = '6m'
        let revenueByMonth = buildRevenue(6)
        if (approved.length > 0 && revenueByMonth.every((m) => !m.amount)) {
          revenueByMonth = buildRevenue(12)
          revenueWindow = '12m'
        }

        const roles = { student: 0, instructor: 0, admin: 0 }
        for (const u of prof) {
          const r = String(u.role || 'student')
          if (r === 'admin') roles.admin++
          else if (r === 'instructor') roles.instructor++
          else roles.student++
        }
        const rolePie = [
          { name: 'student', value: roles.student },
          { name: 'instructor', value: roles.instructor },
          { name: 'admin', value: roles.admin },
        ].filter((r) => r.value > 0)

        // top cursos por inscrições
        const courseCount = new Map<string, number>()
        for (const e of enr) courseCount.set(String(e.course_id), (courseCount.get(String(e.course_id)) || 0) + 1)
        const courses_ = courses as unknown as { id: string; title: string }[]
        const topCourses = courses_
          .map((c) => ({ title: c.title, students: courseCount.get(c.id) || 0 }))
          .sort((a, b) => b.students - a.students).slice(0, 10)

        // pagamentos por método (aprovados)
        const methodCount = new Map<string, number>()
        for (const p of approved) methodCount.set(String(p.method || '—'), (methodCount.get(String(p.method || '—')) || 0) + 1)
        const payMethods = [...methodCount.entries()].map(([method, count]) => ({ method, count })).sort((a, b) => b.count - a.count)

        const scored = att.filter((a) => a.score !== null && a.score !== undefined && a.score !== '')
        const data = {
          total_users: prof.length,
          new_users_30: prof.filter((u) => days.some((d) => sameDay(u.created_at, d))).length,
          total_enrollments: enr.length,
          enrollments_30: enr.filter((e) => days.some((d) => sameDay(e.created_at, d))).length,
          completed_courses: enr.filter((e) => e.is_completed).length,
          total_revenue: Math.round(approved.reduce((s, p) => s + Number(p.amount || 0), 0) * 100) / 100,
          revenue_currency: approved[0]?.currency || 'MZN',
          certificates: cert.length,
          active_streaks: strk.filter((s) => Number(s.current_streak || 0) > 0).length,
          published_courses: (courses as unknown as { status?: string }[]).filter((c) => c.status === 'published').length,
          total_courses: courses_.length,
          quiz_attempts: att.length,
          quiz_avg_score: scored.length ? Math.round(scored.reduce((s, a) => s + Number(a.score || 0), 0) / scored.length) : 0,
          chat_messages_7d: chat.filter((c) => c.created_at && new Date(c.created_at) >= new Date(Date.now() - 7 * 86400000)).length,
          donations_total: Math.round(don.filter((d) => d.status === 'confirmed').reduce((s, d) => s + Number(d.amount || 0), 0) * 100) / 100,
          series: finalSeries, series_window: seriesWindow,
          revenue_by_month: revenueByMonth, revenue_window: revenueWindow,
          users_by_role: rolePie, top_courses: topCourses, pay_methods: payMethods,
        }
        return NextResponse.json({ data })
      }

      // ─── Perfil público de formador (SSR /t/[id] e app) ───────
      case 'trainer_public': {
        const pid = String(params.id || '')
        const [fm, profRes] = await Promise.all([equippedFrameMap(), C.from('profiles').select('id, full_name, bio, avatar_base64, role, created_at').eq('id', pid).eq('role', 'instructor').maybeSingle()])
        const prof = profRes.data as Record<string, unknown> | null
        const trainer: Record<string, unknown> | null = prof ? { ...prof, frame: fm.get(String(prof.id)) || null } : null
        if (!trainer) return NextResponse.json({ error: 'Formador não encontrado' }, { status: 404 })
        const { data: crs } = await C.from('courses').select('id, title, slug, short_description, price, discount_price, currency, is_free, thumbnail_base64, level, language, created_at').eq('instructor_id', pid).eq('status', 'published').order('created_at', { ascending: false })
        const courses = (crs || []) as { id: string }[]
        let total_students = 0
        try {
          if (courses.length) {
            const { count } = await C.from('enrollments').select('*', { count: 'exact', head: true }).in('course_id', courses.map((c) => c.id))
            total_students = count ?? 0
          }
        } catch { /* ignore */ }
        return NextResponse.json({
          data: {
            trainer: {
              id: trainer.id, full_name: trainer.full_name, bio: trainer.bio,
              avatar_base64: trainer.avatar_base64, created_at: trainer.created_at,
              frame: (trainer.frame as AvatarFrame) || null,
            },
            courses,
            total_students,
            total_courses: courses.length,
          },
        })
      }

      // ─── v2.17: Trilhas de aprendizagem ─────────────────────────
      case 'paths_public': {
        // v2.48: duração REAL (soma das aulas) além da carga horária declarada
        const [paths, items, courses, profiles, lpe, lessons] = await Promise.all([
          all('learning_paths'), all('learning_path_items'), all('courses'), all('profiles'),
          all('learning_path_enrollments'), all('lessons'),
        ])
        // v2.48: minutos reais de conteúdo de um curso (soma de lessons.duration)
        const lessonMinOf = (courseId: string) => (lessons as Row[])
          .filter((l) => String(l.course_id) === courseId)
          .reduce((s, l) => s + Number(l.duration || 0), 0)
        const data = (paths as Row[])
          .filter((p) => p.status === 'published')
          .map((p): Row => {
            const its = (items as Row[])
              .filter((i) => i.path_id === p.id)
              .sort((a, b) => Number(a.position || 0) - Number(b.position || 0))
            const cs = its
              .map((i) => courses.find((c) => c.id === i.course_id))
              .filter((c): c is Row => !!c && c.status === 'published')
            const total_duration = cs.reduce((s, c) => s + Number(c.duration || 0), 0)
            const total_lesson_min = cs.reduce((s, c) => s + lessonMinOf(String(c.id)), 0)
            const prices = cs.map((c) => Number(c.is_free ? 0 : (c.discount_price ?? c.price ?? 0)))
            const from_price = prices.length ? Math.min(...prices) : 0
            const all_free = cs.length > 0 && cs.every((c) => !!c.is_free)
            return {
              ...p,
              n_courses: cs.length,
              total_duration,
              total_lesson_min,
              students: lpe.filter((e) => e.path_id === p.id).length,
              from_price,
              all_free,
              courses: cs.map((c) => ({
                id: c.id, title: c.title, slug: c.slug, price: c.price, discount_price: c.discount_price,
                is_free: c.is_free, currency: c.currency, level: c.level, thumbnail_base64: c.thumbnail_base64,
                duration: c.duration,
                lesson_min: lessonMinOf(String(c.id)),
                instructor_name: (profiles as Row[]).find((pp) => pp.id === c.instructor_id)?.full_name || '',
              })),
            }
          })
          .filter((p) => Number(p.n_courses) > 0)
          .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || String(a.title).localeCompare(String(b.title)))
        gCacheStore('paths_public', uid, params, data)
        return NextResponse.json({ data })
      }

      // trilhas do estudante com progresso (cursos concluídos / cursos da trilha)
      case 'paths_student': {
        if (!uid) return NextResponse.json({ data: [] })
        const [paths, items, courses, enrollments, lpe] = await Promise.all([
          all('learning_paths'), all('learning_path_items'), all('courses'), all('enrollments'),
          all('learning_path_enrollments'),
        ])
        // v2.35: certificados de trilha próprios (serial quando já emitido)
        let myPathCerts: Row[] = []
        try {
          const pc = await C.from('path_certificates').select('path_id, serial, issued_at').eq('user_id', uid)
          myPathCerts = (pc.data as unknown as Row[]) || []
        } catch { /* tabela em falta (schema antigo) — segue sem certificados */ }
        const myEnr = (enrollments as Row[]).filter((e) => e.student_id === uid)
        const data = (lpe as Row[])
          .filter((e) => e.user_id === uid)
          .map((e): Row | null => {
            const p = (paths as Row[]).find((pp) => pp.id === e.path_id)
            if (!p) return null
            const its = (items as Row[])
              .filter((i) => i.path_id === p.id)
              .sort((a, b) => Number(a.position || 0) - Number(b.position || 0))
            const cs = its
              .map((i) => courses.find((c) => c.id === i.course_id))
              .filter((c): c is Row => !!c && c.status === 'published')
            const completedIds = new Set(
              cs.filter((c) => myEnr.some((m) => m.course_id === c.id && m.is_completed)).map((c) => c.id),
            )
            const enrolledIds = new Set(myEnr.filter((m) => cs.some((c) => c.id === m.course_id)).map((m) => m.course_id))
            const n = cs.length
            const completed = completedIds.size
            const next = cs.find((c) => !completedIds.has(c.id)) || null
            // v2.22: pré-requisitos rígidos — curso bloqueado até concluir os anteriores
            let allPrevDone = true
            const coursesWithLock = cs.map((c) => {
              const isDone = completedIds.has(c.id)
              const locked = !!p.sequential && !allPrevDone && !isDone
              allPrevDone = allPrevDone && isDone
              return {
                id: c.id, title: c.title, thumbnail_base64: c.thumbnail_base64, duration: c.duration,
                is_free: c.is_free, currency: c.currency, price: c.price, discount_price: c.discount_price,
                enrolled: enrolledIds.has(c.id), completed: isDone, locked,
              }
            })
            return {
              ...p,
              n_courses: n,
              completed,
              progress: n ? Math.round((completed / n) * 100) : 0,
              next_course: next ? { id: next.id, title: next.title } : null,
              // v2.35: certificado da trilha (serial quando emitido)
              path_cert_serial: myPathCerts.find((pc) => pc.path_id === p.id)?.serial || null,
              path_cert_issued_at: myPathCerts.find((pc) => pc.path_id === p.id)?.issued_at || null,
              courses: coursesWithLock,
            }
          })
          .filter((p): p is Row => p !== null)
        return NextResponse.json({ data })
      }

      // ─── v2.22: Factura (dono da conta ou admin) ───────────────
      case 'invoice_full': {
        if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
        const invId = String(params.id || '')
        const payId = String(params.payment_id || '')
        let inv: Row | null = null
        if (invId) {
          const r = await C.from('invoices').select('*').eq('id', invId).maybeSingle()
          inv = (r.data as unknown as Row) || null
        } else if (payId) {
          const r = await C.from('invoices').select('*').eq('payment_id', payId).maybeSingle()
          inv = (r.data as unknown as Row) || null
        }
        if (!inv) return NextResponse.json({ error: 'Factura não encontrada' }, { status: 404 })
        if (!isAdmin && String(inv.user_id || '') !== uid) {
          return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        }
        let payment: Row | null = null
        let donation: Row | null = null
        let course_title = ''
        if (inv.payment_id) {
          const r = await C.from('payments').select('*').eq('id', String(inv.payment_id)).maybeSingle()
          payment = (r.data as unknown as Row) || null
          if (payment?.course_id) {
            const c = await C.from('courses').select('title').eq('id', String(payment.course_id)).maybeSingle()
            course_title = String((c.data as unknown as { title?: string } | null)?.title || '')
          }
        } else if (inv.donation_id) {
          const r = await C.from('donations').select('*').eq('id', String(inv.donation_id)).maybeSingle()
          donation = (r.data as unknown as Row) || null
        }
        // dados actuais da organização (fallback do snapshot)
        const s = await C.from('site_settings').select('key, value').in('key', ['bill_org_name', 'bill_nif', 'bill_address', 'bill_footer_note', 'site_name'])
        const sMap: Record<string, string> = {}
        for (const row of (s.data || []) as { key: string; value: unknown }[]) sMap[row.key] = typeof row.value === 'string' ? row.value : JSON.stringify(row.value ?? '').replace(/^"|"$/g, '')
        const meta = (inv.invoice_meta as Record<string, unknown> | null) || {}
        return NextResponse.json({
          data: {
            invoice: inv,
            payment,
            donation,
            course_title,
            org: {
              name: String(meta.org_name || sMap.bill_org_name || sMap.site_name || 'Carsai LMS'),
              nif: String(meta.org_nif || sMap.bill_nif || ''),
              address: String(meta.org_address || sMap.bill_address || ''),
              footer_note: String(meta.footer_note || sMap.bill_footer_note || ''),
            },
          },
        })
      }

      // v2.26: benefícios Premium activos do utilizador (quota + cupão)
      case 'prem_my_grant': {
        if (!uid) return NextResponse.json({ data: null })
        try {
          const g = await C.from('prem_grants')
            .select('*')
            .eq('user_id', uid)
            .eq('status', 'active')
            .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()
          return NextResponse.json({ data: g.data || null })
        } catch { return NextResponse.json({ data: null }) }
      }

      // v2.26: verificação pública de certificado por número de série
      // v2.125: lógica EXTRAÍDA para src/lib/verify-cert.ts — a mesma fonte
      // alimenta a nova rota GET /api/certificates/pdf (download directo)
      case 'verify_certificate': {
        const serial = String(params.serial || '').trim()
        if (!serial) return NextResponse.json({ data: null })
        const cert = await fetchVerifyCertificate(serial)
        return NextResponse.json({ data: cert })
      }

      // v2.26: favoritos do utilizador (com dados do curso)
      case 'wishlist_mine': {
        if (!uid) return NextResponse.json({ data: [] })
        try {
          const w = await C.from('course_wishlist').select('*').eq('user_id', uid).order('created_at', { ascending: false })
          const rows = (w.data || []) as unknown as { id: string; course_id: string; created_at: string }[]
          if (!rows.length) return NextResponse.json({ data: [] })
          const ids = rows.map((r) => r.course_id)
          const crs = await C.from('courses').select('id, title, slug, price, discount_price, currency, is_free, thumbnail_base64, short_description').in('id', ids)
          const byId = new Map(((crs.data || []) as unknown as Row[]).map((c) => [String(c.id), c]))
          return NextResponse.json({ data: rows.map((r) => ({ ...r, course: byId.get(r.course_id) || null })) })
        } catch { return NextResponse.json({ data: [] }) }
      }

      // ─── v2.31: Marketplace de materiais · KYC · Instituições · Comissões ───

      // catálogo de materiais publicados (com estado da compra do utilizador)
      case 'materials_market': {
        const [mats, profiles, insts, purchases] = await Promise.all([
          all('materials'), all('profiles'), all('institutions'), all('material_purchases'),
        ])
        const pub = (mats as unknown as Row[]).filter((m) => m.status === 'published')
        const data = pub.map((m): Row => {
          const seller = profiles.find((p) => p.id === m.seller_id) as Row | undefined
          const inst = insts.find((i) => i.id === m.institution_id) as Row | undefined
          const buy = uid ? (purchases as unknown as Row[]).find((p) => p.material_id === m.id && p.buyer_id === uid) : null
          const { file_base64: _file, ...rest } = m
          return {
            ...rest,
            seller_name: String(seller?.full_name || ''),
            seller_verified: Boolean(seller?.verified),
            institution_name: inst ? String(inst.name) : null,
            my_purchase_id: buy ? String(buy.id) : null,
            my_purchase_status: buy ? String(buy.status) : null,
          }
        }).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // materiais do formador (todos os estados) + resumo de vendas
      case 'my_materials': {
        if (!isStaff) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [mats, purchases, insts] = await Promise.all([all('materials'), all('material_purchases'), all('institutions')])
        const mine = (mats as unknown as Row[]).filter((m) => m.seller_id === uid)
        const data = mine.map((m): Row => {
          const { file_base64: _file, ...rest } = m
          const buys = (purchases as unknown as Row[]).filter((p) => p.material_id === m.id)
          return {
            ...rest,
            institution_name: String((insts.find((i) => i.id === m.institution_id) as Row | undefined)?.name || '') || null,
            purchases_pending: buys.filter((b) => b.status === 'pending').length,
            purchases_approved: buys.filter((b) => b.status === 'approved').length,
            revenue: buys.filter((b) => b.status === 'approved').reduce((s, b) => s + Number(b.amount || 0), 0),
          }
        }).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // compras do estudante (descarregáveis quando aprovadas)
      case 'my_material_purchases': {
        if (!uid) return NextResponse.json({ data: [] })
        const [purchases, mats] = await Promise.all([all('material_purchases'), all('materials')])
        const mine = (purchases as unknown as Row[]).filter((p) => p.buyer_id === uid)
        const data = mine.map((p): Row => {
          const m = mats.find((mm) => mm.id === p.material_id) as Row | undefined
          const { proof_base64: _proof, ...rest } = p
          return {
            ...rest,
            material_title: String(m?.title || '—'),
            material_type: m?.material_type || 'other',
            material_cover: m?.cover_base64 || null,
            file_name: m?.file_name || null,
            has_file: Boolean(m?.file_base64),
          }
        }).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // moderação: materiais pendentes + pedidos de compra (admin)
      case 'materials_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [mats, profiles, purchases, insts] = await Promise.all([all('materials'), all('profiles'), all('material_purchases'), all('institutions')])
        const strip = (m: Row) => { const { file_base64: _f, ...rest } = m; return rest }
        const data = {
          materials: (mats as unknown as Row[]).map((m): Row => {
            const seller = profiles.find((p) => p.id === m.seller_id) as Row | undefined
            return {
              ...strip(m),
              seller_name: String(seller?.full_name || ''),
              seller_verified: Boolean(seller?.verified),
              institution_name: String((insts.find((i) => i.id === m.institution_id) as Row | undefined)?.name || '') || null,
            }
          }).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1)),
          purchases: (purchases as unknown as Row[]).map((p): Row => {
            const { proof_base64: _p, ...rest } = p
            const m = mats.find((mm) => mm.id === p.material_id) as Row | undefined
            const buyer = profiles.find((pr) => pr.id === p.buyer_id) as Row | undefined
            return {
              ...rest,
              material_title: String(m?.title || '—'),
              buyer_name: String(buyer?.full_name || ''),
              buyer_email: String(buyer?.email || ''),
              has_proof: Boolean(p.proof_base64),
            }
          }).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1)),
        }
        return NextResponse.json({ data })
      }

      // verificação KYC — minhas submissões (formador)
      case 'my_kyc': {
        if (!uid) return NextResponse.json({ data: [] })
        const subs = await all('kyc_submissions')
        const data = (subs as unknown as Row[]).filter((s) => s.user_id === uid)
          .map((s): Row => {
            const { doc_base64: _d, id_front_base64: _if, id_back_base64: _ib, cert_base64: _c, cv_base64: _cv, photo_base64: _ph, ...rest } = s
            return {
              ...rest, has_doc: true,
              has_id_front: Boolean(s.id_front_base64 || s.doc_base64), has_id_back: Boolean(s.id_back_base64),
              has_cert: Boolean(s.cert_base64 || (s.doc_type && s.doc_type !== 'bi' && s.doc_base64)),
              has_cv: Boolean(s.cv_base64), has_photo: Boolean(s.photo_base64),
            }
          })
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // verificação KYC — fila de revisão (admin)
      case 'kyc_admin': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [subs, profiles] = await Promise.all([all('kyc_submissions'), all('profiles')])
        const data = (subs as unknown as Row[])
          .map((s): Row => {
            const { doc_base64: _d, id_front_base64: _if, id_back_base64: _ib, cert_base64: _c, cv_base64: _cv, photo_base64: _ph, ...rest } = s
            const u = profiles.find((p) => p.id === s.user_id) as Row | undefined
            return {
              ...rest, has_doc: Boolean(s.doc_base64),
              has_id_front: Boolean(s.id_front_base64 || s.doc_base64), has_id_back: Boolean(s.id_back_base64),
              has_cert: Boolean(s.cert_base64 || (s.doc_type && s.doc_type !== 'bi' && s.doc_base64)),
              has_cv: Boolean(s.cv_base64), has_photo: Boolean(s.photo_base64),
              user_email: String(u?.email || ''), user_role: String(u?.role || ''), user_verified: Boolean(u?.verified),
            }
          })
          .sort((a, b) => {
            const rank = (s: Row) => (s.status === 'pending' ? 0 : 1)
            return rank(a) - rank(b) || (String(a.created_at) < String(b.created_at) ? 1 : -1)
          })
        return NextResponse.json({ data })
      }

      // instituições públicas (para pedir entrada) + contagem de membros
      case 'institutions_public': {
        const [insts, members] = await Promise.all([all('institutions'), all('institution_members')])
        const data = (insts as unknown as Row[])
          .filter((i) => i.status === 'active')
          .map((i): Row => {
            const { logo_base64: _logo, ...rest } = i
            const mem = (members as unknown as Row[]).filter((m) => m.institution_id === i.id && m.status === 'active')
            return { ...rest, members_count: mem.length, my_membership: uid ? (members as unknown as Row[]).find((m) => m.institution_id === i.id && m.user_id === uid) || null : null }
          })
          .sort((a, b) => Number(b.verified) - Number(a.verified) || Number(b.members_count) - Number(a.members_count))
        return NextResponse.json({ data })
      }

      // a minha instituição — dono vê pedidos; membro vê a instituição e colegas
      case 'my_institution': {
        if (!uid) return NextResponse.json({ data: null })
        const [members, insts, profiles] = await Promise.all([all('institution_members'), all('institutions'), all('profiles')])
        const my = (members as unknown as Row[]).find((m) => m.user_id === uid && (m.status === 'active' || m.status === 'pending'))
        if (!my) return NextResponse.json({ data: null })
        const inst = insts.find((i) => i.id === my.institution_id) as Row | undefined
        if (!inst) return NextResponse.json({ data: null })
        const stripLogo = (i: Row) => { const { logo_base64: _l, ...rest } = i; return rest }
        const mems = (members as unknown as Row[]).filter((m) => m.institution_id === inst.id)
        const data = {
          institution: { ...stripLogo(inst), members_count: mems.filter((m) => m.status === 'active').length },
          me: my,
          isOwner: inst.owner_id === uid || isAdmin,
          members: mems
            .filter((m) => m.status === 'active')
            .map((m) => {
              const u = profiles.find((p) => p.id === m.user_id) as Row | undefined
              return { ...m, user_name: String(u?.full_name || ''), user_email: String(u?.email || ''), user_verified: Boolean(u?.verified) }
            }),
          requests: mems
            .filter((m) => m.status === 'pending')
            .map((m) => {
              const u = profiles.find((p) => p.id === m.user_id) as Row | undefined
              return { ...m, user_name: String(u?.full_name || ''), user_email: String(u?.email || ''), user_verified: Boolean(u?.verified) }
            }),
          members_total: mems.filter((m) => m.status === 'active').length,
        }
        return NextResponse.json({ data })
      }

      // v2.32: saques — saldo líquido + métodos + histórico do formador numa resposta
      case 'wd_overview': {
        if (!uid) return NextResponse.json({ data: null })
        const [methods, wds, led] = await Promise.all([
          all('payout_methods'), all('withdrawals'), all('earnings_ledger'),
        ])
        const myMethods = (methods as unknown as Row[])
          .filter((m) => m.user_id === uid)
          .sort((a, b) => Number(b.is_default) - Number(a.is_default) || String(a.created_at).localeCompare(String(b.created_at)))
        const myWds = (wds as unknown as Row[])
          .filter((w) => w.user_id === uid)
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        // saldo — mesma regra de src/lib/withdrawals.ts (líquido creditado − reservas)
        const insts = await all('institutions')
        const myInstIds = new Set((insts as unknown as Row[]).filter((i) => i.owner_id === uid).map((i) => String(i.id)))
        let instructorTotal = 0
        let institutionTotal = 0
        for (const l of led as unknown as Row[]) {
          if (l.instructor_id === uid) instructorTotal += Number(l.instructor_amount || 0)
          if (l.instructor_id !== uid && l.institution_id && myInstIds.has(String(l.institution_id))) {
            // instituições de que sou dono → a quota da instituição é minha
            institutionTotal += Number(l.institution_amount || 0)
          }
        }
        let reserved = 0
        let paidTotal = 0
        for (const w of myWds) {
          if (w.status === 'rejected') continue
          if (w.status === 'paid') paidTotal += Number(w.amount || 0)
          else reserved += Number(w.amount || 0)
        }
        // v2.33: mínimo de saque por verificação — 2.500 MT verificado · 5.000 MT não verificado
        const minAmount = await minWithdrawalAmount(uid)
        const netTotal = instructorTotal + institutionTotal
        const data = {
          summary: {
            net_total: Math.round(netTotal * 100) / 100,
            instructor_total: Math.round(instructorTotal * 100) / 100,
            institution_total: Math.round(institutionTotal * 100) / 100,
            reserved: Math.round(reserved * 100) / 100,
            paid_total: Math.round(paidTotal * 100) / 100,
            available: Math.max(0, Math.round((netTotal - reserved - paidTotal) * 100) / 100),
            min_amount: minAmount,
            currency: 'MZN',
          },
          methods: myMethods,
          withdrawals: myWds,
        }
        return NextResponse.json({ data })
      }

      // v2.32: saques — admin vê todos os pedidos com o nome do formador
      case 'withdrawals_admin': {
        if (!isAdmin) return NextResponse.json({ data: [] })
        const [wds, profiles] = await Promise.all([all('withdrawals'), all('profiles')])
        const data = (wds as unknown as Row[])
          .map((w): Row => {
            const u = (profiles as unknown as Row[]).find((p) => p.id === w.user_id)
            return { ...w, user_name: String(u?.full_name || '—'), user_email: String(u?.email || '') }
          })
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // comissões — formador: próprias + da instituição (regra); admin: tudo
      case 'earnings_full': {
        const led = await all('earnings_ledger')
        const [courses, mats, insts, profiles] = await Promise.all([all('courses'), all('materials'), all('institutions'), all('profiles')])
        let list = led as unknown as Row[]
        if (!isAdmin) {
          const ownInst = (await Promise.resolve(all('institution_members'))).filter((m) => m.user_id === uid && m.status === 'active') as unknown as Row[]
          const instIds = new Set(ownInst.map((m) => String(m.institution_id)))
          list = list.filter((l) => l.instructor_id === uid || (l.institution_id && instIds.has(String(l.institution_id))))
        }
        const data = list.map((l): Row => ({
          ...l,
          course_title: l.course_id ? String((courses.find((c) => c.id === l.course_id) as Row | undefined)?.title || '—') : null,
          material_title: l.material_id ? String((mats.find((m) => m.id === l.material_id) as Row | undefined)?.title || '—') : null,
          instructor_name: String((profiles.find((p) => p.id === l.instructor_id) as Row | undefined)?.full_name || ''),
          institution_name: l.institution_id ? String((insts.find((i) => i.id === l.institution_id) as Row | undefined)?.name || '') : null,
        })).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── v2.34: ÁREA DA INSTITUIÇÃO (/organisation/*) ───
      // Painel da instituição — estatísticas + pedidos + actividade recente
      case 'org_overview': {
        if (!uid) return NextResponse.json({ data: null })
        const [members, insts, profiles, courses, enrollments, led] = await Promise.all([
          all('institution_members'), all('institutions'), all('profiles'), all('courses'), all('enrollments'), all('earnings_ledger'),
        ])
        // v2.34: instituição da sessão — membro activo OU dono sem linha de membros (legado)
        const myInstId = await resolveMyInstId(members)
        const inst = myInstId ? insts.find((i) => i.id === myInstId) as Row | undefined : undefined
        if (!inst) return NextResponse.json({ data: null })
        const isOwner = inst.owner_id === uid || isAdmin
        const mems = (members as unknown as Row[]).filter((m) => m.institution_id === inst.id)
        const active = mems.filter((m) => m.status === 'active')
        const requests = mems.filter((m) => m.status === 'pending')
        const memberIds = new Set(active.map((m) => String(m.user_id)))
        const instCourses = (courses as unknown as Row[]).filter((c) => memberIds.has(String(c.instructor_id)))
        const courseIds = new Set(instCourses.map((c) => String(c.id)))
        const instEnrollments = (enrollments as unknown as Row[]).filter((e) => courseIds.has(String(e.course_id)))
        const instLedger = (led as unknown as Row[]).filter((l) => String(l.institution_id) === String(inst.id))
        const meRow = (members as unknown as Row[]).find((m) => m.user_id === uid) || null
        const data = {
          institution: { id: inst.id, name: inst.name, description: inst.description, website: inst.website, contact_email: inst.contact_email, verified: inst.verified, status: inst.status, logo_base64: inst.logo_base64 },
          me: meRow,
          isOwner,
          stats: {
            members: active.length,
            requests: requests.length,
            courses: instCourses.length,
            published: instCourses.filter((c) => c.status === 'published').length,
            students: new Set(instEnrollments.map((e) => String(e.student_id))).size,
            enrollments: instEnrollments.length,
            completed: instEnrollments.filter((e) => e.is_completed).length,
            gross: instLedger.reduce((s, l) => s + Number(l.gross_amount || 0), 0),
            institution_amount: instLedger.reduce((s, l) => s + Number(l.institution_amount || 0), 0),
          },
          requests_list: requests.map((m) => {
            const u = profiles.find((p) => p.id === m.user_id) as Row | undefined
            return { ...m, user_name: String(u?.full_name || ''), user_email: String(u?.email || ''), user_verified: Boolean(u?.verified) }
          }),
          recent_enrollments: instEnrollments
            .sort((a, b) => (String(a.enrolled_at || a.created_at || '') < String(b.enrolled_at || b.created_at || '') ? 1 : -1))
            .slice(0, 8)
            .map((e) => {
              const c = courses.find((x) => x.id === e.course_id) as Row | undefined
              const u = profiles.find((p) => p.id === e.student_id) as Row | undefined
              return { id: e.id, course_title: String(c?.title || '—'), student_name: String(u?.full_name || ''), enrolled_at: e.enrolled_at || e.created_at }
            }),
        }
        return NextResponse.json({ data })
      }

      // cursos dos formadores membros (com contagem de aulas/alunos)
      case 'org_courses': {
        if (!uid) return NextResponse.json({ data: [] })
        const [members, courses, enrollments, lessons, profiles] = await Promise.all([
          all('institution_members'), all('courses'), all('enrollments'), all('lessons'), all('profiles'),
        ])
        // v2.34: instituição da sessão — membro activo OU dono sem linha de membros (legado)
        const myInst = await resolveMyInstId(members)
        if (!myInst) return NextResponse.json({ data: [] })
        const active = (members as unknown as Row[]).filter((m) => m.institution_id === myInst && m.status === 'active')
        const memberIds = new Set(active.map((m) => String(m.user_id)))
        const data = (courses as unknown as Row[])
          .filter((c) => memberIds.has(String(c.instructor_id)))
          .map((c): Row => {
            const u = profiles.find((p) => p.id === c.instructor_id) as Row | undefined
            const cid = String(c.id)
            return {
              id: cid, title: c.title, status: c.status, price: c.price, currency: c.currency, level: c.level, thumbnail_base64: c.thumbnail_base64,
              instructor_id: c.instructor_id, instructor_name: String(u?.full_name || ''), instructor_verified: Boolean(u?.verified),
              students: (enrollments as unknown as Row[]).filter((e) => String(e.course_id) === cid).length,
              lessons: (lessons as unknown as Row[]).filter((l) => String(l.course_id) === cid).length,
              created_at: c.created_at,
            }
          })
          .sort((a, b) => Number(b.students) - Number(a.students))
        return NextResponse.json({ data })
      }

      // aulas dos cursos dos membros (auditoria curricular)
      case 'org_lessons': {
        if (!uid) return NextResponse.json({ data: [] })
        const [members, courses, lessons] = await Promise.all([all('institution_members'), all('courses'), all('lessons')])
        // v2.34: instituição da sessão — membro activo OU dono sem linha de membros (legado)
        const myInst = await resolveMyInstId(members)
        if (!myInst) return NextResponse.json({ data: [] })
        const active = (members as unknown as Row[]).filter((m) => m.institution_id === myInst && m.status === 'active')
        const memberIds = new Set(active.map((m) => String(m.user_id)))
        const memberCourses = new Set((courses as unknown as Row[]).filter((c) => memberIds.has(String(c.instructor_id))).map((c) => String(c.id)))
        const courseTitle = new Map((courses as unknown as Row[]).map((c) => [String(c.id), String(c.title)]))
        const data = (lessons as unknown as Row[])
          .filter((l) => memberCourses.has(String(l.course_id)))
          .map((l) => ({ id: l.id, title: l.title, course_id: l.course_id, course_title: courseTitle.get(String(l.course_id)) || '—', kind: l.kind, status: l.status, is_free_preview: l.is_free_preview, created_at: l.created_at }))
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
          .slice(0, 200)
        return NextResponse.json({ data })
      }

      // auditoria — actividade dos membros (activity_logs filtrado)
      case 'org_activity': {
        if (!uid) return NextResponse.json({ data: [] })
        const [members, logs] = await Promise.all([all('institution_members'), all('activity_logs')])
        // v2.34: instituição da sessão — membro activo OU dono sem linha de membros (legado)
        const myInst = await resolveMyInstId(members)
        if (!myInst) return NextResponse.json({ data: [] })
        const active = (members as unknown as Row[]).filter((m) => m.institution_id === myInst && m.status === 'active')
        const memberIds = new Set(active.map((m) => String(m.user_id)))
        const data = (logs as unknown as Row[])
          .filter((l) => memberIds.has(String(l.user_id)))
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
          .slice(0, 150)
        return NextResponse.json({ data })
      }

      // repartição de receitas da instituição (quota da instituição)
      case 'org_earnings': {
        if (!uid) return NextResponse.json({ data: [] })
        const members = await all('institution_members')
        const myInst = await resolveMyInstId(members)
        if (!myInst) return NextResponse.json({ data: [] })
        const [led, courses, mats, profiles] = await Promise.all([all('earnings_ledger'), all('courses'), all('materials'), all('profiles')])
        const data = (led as unknown as Row[])
          .filter((l) => String(l.institution_id) === String(myInst))
          .map((l): Row => ({
            ...l,
            course_title: l.course_id ? String((courses.find((c) => c.id === l.course_id) as Row | undefined)?.title || '—') : null,
            material_title: l.material_id ? String((mats.find((m) => m.id === l.material_id) as Row | undefined)?.title || '—') : null,
            instructor_name: String((profiles.find((p) => p.id === l.instructor_id) as Row | undefined)?.full_name || ''),
          }))
          .sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        return NextResponse.json({ data })
      }

      // ─── v2.34: ÁREA DO PARCEIRO (/partner/*) ───
      // painel do parceiro — plano, anúncios, posts, estatísticas
      case 'partner_overview': {
        if (!uid) return NextResponse.json({ data: null })
        const [partners, ads, posts] = await Promise.all([all('partners'), all('ads'), all('posts')])
        const partner = (partners as unknown as Row[]).find((p) => p.user_id === uid && p.status === 'active')
        if (!partner) return NextResponse.json({ data: null })
        const myAds = (ads as unknown as Row[]).filter((a) => a.created_by === uid).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        const myPosts = (posts as unknown as Row[]).filter((p) => p.author_id === uid).sort((a, b) => (String(a.created_at) < String(b.created_at) ? 1 : -1))
        const plan = String(partner.plan || 'free')
        const limit = plan === 'premium' ? 15 : plan === 'basic' ? 5 : 1
        const data = {
          partner: { id: partner.id, name: partner.name, kind: partner.kind, website: partner.website, description: partner.description, logo_base64: partner.logo_base64, plan },
          plan_limit: limit,
          stats: {
            ads_total: myAds.length,
            ads_active: myAds.filter((a) => a.is_active && a.status === 'approved').length,
            ads_pending: myAds.filter((a) => a.status === 'pending').length,
            impressions: myAds.reduce((s, a) => s + Number(a.impressions || 0), 0),
            clicks: myAds.reduce((s, a) => s + Number(a.clicks || 0), 0),
            posts_total: myPosts.length,
            posts_published: myPosts.filter((p) => p.status === 'published').length,
          },
          ads: myAds,
          posts: myPosts,
        }
        return NextResponse.json({ data })
      }

      // pessoas da instituição — membros + alunos dos cursos dos membros (comunicação)
      case 'org_people': {
        if (!uid) return NextResponse.json({ data: null })
        const [members, courses, enrollments, profiles] = await Promise.all([
          all('institution_members'), all('courses'), all('enrollments'), all('profiles'),
        ])
        const myInst = await resolveMyInstId(members)
        if (!myInst) return NextResponse.json({ data: null })
        const active = (members as unknown as Row[]).filter((m) => m.institution_id === myInst && m.status === 'active')
        const memberIds = active.map((m) => String(m.user_id))
        const memberCourses = (courses as unknown as Row[]).filter((c) => memberIds.includes(String(c.instructor_id)))
        const courseIds = memberCourses.map((c) => String(c.id))
        const students = new Map<string, { id: string; name: string; email: string; courses: number }>()
        if (courseIds.length) {
          for (const e of enrollments as unknown as Row[]) {
            if (!courseIds.includes(String(e.course_id))) continue
            const sid = String(e.student_id)
            const u = (profiles as unknown as Row[]).find((p) => p.id === sid)
            const prev = students.get(sid)
            students.set(sid, { id: sid, name: String(u?.full_name || ''), email: String(u?.email || ''), courses: (prev?.courses || 0) + 1 })
          }
        }
        const data = {
          members: active.map((m) => {
            const u = (profiles as unknown as Row[]).find((p) => p.id === m.user_id)
            return { id: String(m.user_id), name: String(u?.full_name || ''), email: String(u?.email || ''), member_role: m.member_role }
          }),
          students: [...students.values()],
          courses: memberCourses.map((c) => ({ id: String(c.id), title: String(c.title) })),
        }
        return NextResponse.json({ data })
      }

      // lista leve de perfis (admin associa contas às parceiras)
      case 'users_lite': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const profiles = await all('profiles')
        const data = (profiles as unknown as Row[])
          .map((p) => ({ id: p.id, full_name: p.full_name, email: p.email, role: p.role }))
          .sort((a, b) => String(a.full_name).localeCompare(String(b.full_name)))
        return NextResponse.json({ data })
      }

      // ── v2.51 — T-2: moderação do Q&A (admin) ─────────────────
      // TODAS as dúvidas da plataforma com nomes de autor/aula/curso;
      // params.status: unanswered | answered | hidden | '' (todas) e
      // params.q: pesquisa no texto da pergunta/nome do autor.
      case 'qa_moderation': {
        if (!isAdmin) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const [qas, profiles, lessons, courses] = await Promise.all([
          all('lesson_qa'), all('profiles'), all('lessons'), all('courses'),
        ])
        const status = String(params.status || '')
        const q = String(params.q || '').toLowerCase()
        let rows = qas as unknown as Row[]
        // v2.90: filtro «ai» — sinalizadas pela moderação automática
        // v2.91: filtro «user» — denunciadas por utilizadores (botão Denunciar)
        if (status === 'ai') rows = rows.filter((r) => !!r.hidden && r.mod_source === 'ai')
        else if (status === 'user') rows = rows.filter((r) => !!r.hidden && r.mod_source === 'user_report')
        else if (status === 'hidden') rows = rows.filter((r) => !!r.hidden)
        else if (status === 'unanswered') rows = rows.filter((r) => !r.hidden && !r.answer)
        else if (status === 'answered') rows = rows.filter((r) => !r.hidden && !!r.answer)
        // v2.91: «all» = TODAS (visíveis + ocultas) — o admin modera tudo;
        // sem status devolve só visíveis (compatível com chamadas antigas)
        else if (status === 'all') rows = rows
        else rows = rows.filter((r) => !r.hidden)
        const data = rows.map((r) => {
          const author = (profiles as unknown as Row[]).find((p) => p.id === r.user_id)
          const answerer = r.answered_by ? (profiles as unknown as Row[]).find((p) => p.id === r.answered_by) : null
          return {
            id: r.id,
            question: r.question,
            answer: r.answer || null,
            hidden: !!r.hidden,
            // v2.90: moderação IA
            mod_source: r.mod_source || null,
            mod_reason: r.mod_reason || null,
            created_at: r.created_at,
            answered_at: r.answered_at || null,
            lesson_id: r.lesson_id,
            course_id: r.course_id,
            lesson_title: ((lessons as unknown as Row[]).find((l) => l.id === r.lesson_id) as Row | undefined)?.title || '',
            course_title: ((courses as unknown as Row[]).find((c) => c.id === r.course_id) as Row | undefined)?.title || '',
            user_id: r.user_id,
            user_name: author?.full_name || 'Estudante',
            user_email: author?.email || '',
            answered_by_name: answerer?.full_name || null,
          }
        })
        const filtered = q
          ? data.filter((d) => String(d.question).toLowerCase().includes(q) || String(d.user_name).toLowerCase().includes(q) || String(d.course_title).toLowerCase().includes(q))
          : data
        filtered.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
        return NextResponse.json({ data: filtered.slice(0, 500), stats: { total: rows.length, hidden: (qas as unknown as Row[]).filter((r) => !!r.hidden).length, ai_flagged: (qas as unknown as Row[]).filter((r) => !!r.hidden && r.mod_source === 'ai').length, user_reported: (qas as unknown as Row[]).filter((r) => !!r.hidden && r.mod_source === 'user_report').length } })
      }

      // ── v2.51 — B-4: pódio mensal por categoria ───────────────
      // params.period: 'YYYY-MM' (por omissão o último mês fechado).
      // Devolve campeões + nomes das categorias/utilizadores.
      case 'category_champions': {
        const { data: rows } = await db().from('category_champions')
          .select('id, period_ym, category_id, user_id, rank, points, lessons_done, courses_done, awarded_at')
          .order('period_ym', { ascending: false })
          .limit(400)
        let list = ((rows || []) as unknown as Row[])
        const periods = [...new Set(list.map((r) => String(r.period_ym)))].sort().reverse()
        const period = params.period ? String(params.period) : (periods[0] || '')
        if (period) list = list.filter((r) => String(r.period_ym) === period)
        const [profiles, categories] = await Promise.all([all('profiles'), all('categories')])
        const data = list.map((r) => {
          const u = (profiles as unknown as Row[]).find((p) => p.id === r.user_id)
          const c = (categories as unknown as Row[]).find((x) => String(x.id) === String(r.category_id))
          return {
            ...r,
            user_name: u?.full_name || '—',
            user_avatar: u?.avatar_base64 || null,
            category_name: c?.name || '',
            category_icon: c?.icon || 'tag',
          }
        })
        return NextResponse.json({ data: data.sort((a, b) => String(a.category_name).localeCompare(String(b.category_name)) || (Number((a as unknown as Row).rank) - Number((b as unknown as Row).rank))), periods })
      }

      // ── v2.51 — B-1: sub-contas institucionais (dono da instituição) ──
      // Lista dos membros ESTUDANTE criados pela instituição, com turma,
      // estado e nome. o requisito vê apenas a SUA instituição (admin: params.institution_id).
      case 'org_accounts': {
        if (!uid) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const { data: insts } = await db().from('institutions').select('id, name, slug')
        const instList = ((insts || []) as unknown as Row[])
        let instId = ''
        if (isAdmin && params.institution_id) instId = String(params.institution_id)
        else {
          const mine = instList.find((i) => String(i.owner_id) === uid)
          if (!mine) return NextResponse.json({ error: 'Sem instituição própria' }, { status: 403 })
          instId = String(mine.id)
        }
        const { data: members } = await db().from('institution_members')
          .select('id, user_id, member_role, status, cohort, joined_at')
          .eq('institution_id', instId)
          .order('created_at', { ascending: false })
          .limit(500)
        const memberList = ((members || []) as unknown as Row[])
        const profileIds = [...new Set(memberList.map((m) => String(m.user_id)))]
        const { data: profiles } = profileIds.length
          ? await db().from('profiles').select('id, full_name, email, avatar_base64, created_at, last_login').in('id', profileIds)
          : { data: [] }
        const data = memberList.map((m) => {
          const p = ((profiles || []) as unknown as Row[]).find((x) => String(x.id) === String(m.user_id))
          return {
            id: m.id,
            user_id: m.user_id,
            member_role: m.member_role,
            status: m.status,
            cohort: m.cohort || '',
            joined_at: m.joined_at,
            full_name: p?.full_name || '—',
            email: p?.email || '—',
            avatar_base64: p?.avatar_base64 || null,
            last_login: p?.last_login || null,
          }
        })
        return NextResponse.json({ data, institution: { id: instId, name: String(instList.find((i) => String(i.id) === instId)?.name || '') } })
      }

      // ── v2.56 — Y-3: desafio semanal entre turmas (cohort) ──
      // Aulas concluídas desde a 2.ª-feira 00:00 (UTC) pelos estudantes
      // ACTIVOS da instituição, agregados por turma (cohort). Devolve a
      // classificação da semana com membro activo e líder de cada turma.
      // o requisito vê a SUA instituição (admin pode passar institution_id).
      case 'cohort_challenge': {
        if (!uid) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
        const { data: insts } = await db().from('institutions').select('id, name')
        let instId = ''
        if (isAdmin && params.institution_id) instId = String(params.institution_id)
        else {
          const mine = ((insts || []) as unknown as Row[]).find((i) => String(i.owner_id) === uid)
          if (!mine) return NextResponse.json({ error: 'Sem instituição própria' }, { status: 403 })
          instId = String(mine.id)
        }
        // 2.ª-feira 00:00 da semana corrente (UTC) — igual ao critério da meta semanal
        const now = new Date()
        const dow = (now.getUTCDay() + 6) % 7 // segunda = 0
        const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - dow))
        const [membersRes, progress] = await Promise.all([
          db().from('institution_members').select('user_id, cohort').eq('institution_id', instId).eq('member_role', 'student').eq('status', 'active').limit(1000),
          db().from('lesson_progress').select('user_id, lesson_id').eq('is_completed', true).gte('completed_at', weekStart.toISOString()).limit(5000),
        ])
        const members = ((membersRes.data || []) as unknown as { user_id: string; cohort: string | null }[])
        const ids = [...new Set(members.map((m) => String(m.user_id)))]
        const idSet = new Set(ids)
        const doneCount = new Map<string, number>()
        for (const p of ((progress.data || []) as { user_id: string; lesson_id: string }[])) {
          if (idSet.has(String(p.user_id))) doneCount.set(String(p.user_id), (doneCount.get(String(p.user_id)) || 0) + 1)
        }
        // agregação por turma ('' = sem turma)
        const byCohort = new Map<string, { lessons: number; active: number; leader: string; leader_name: string; leader_lessons: number }>()
        const profiles = ids.length ? await db().from('profiles').select('id, full_name').in('id', ids) : { data: [] as unknown[] }
        const nameOf = new Map<string, string>(((profiles.data || []) as unknown as Row[]).map((p) => [String(p.id), String(p.full_name || '—')]))
        for (const m of members) {
          const key = m.cohort || ''
          const done = doneCount.get(String(m.user_id)) || 0
          const cur = byCohort.get(key) || { lessons: 0, active: 0, leader: '', leader_name: '—', leader_lessons: 0 }
          if (done > 0) { cur.active++; cur.lessons += done }
          if (done > cur.leader_lessons) { cur.leader = String(m.user_id); cur.leader_name = nameOf.get(String(m.user_id)) || '—'; cur.leader_lessons = done }
          byCohort.set(key, cur)
        }
        const data = [...byCohort.entries()]
          .map(([cohort, v]) => ({ cohort: cohort || '', label: cohort || '', lessons: v.lessons, active_members: v.active, leader_name: v.leader_name, leader_lessons: v.leader_lessons }))
          .sort((a, b) => b.lessons - a.lessons || a.label.localeCompare(b.label))
        return NextResponse.json({ data, week_start: weekStart.toISOString() })
      }

      // ── v2.51 — B-2: inventário da loja (vendidos por item) ──
      // Apenas contagens agregadas por item — nada de dados pessoais.
      case 'shop_stock': {
        const { data, error } = await db().from('shop_purchases').select('item_id')
        if (error) return NextResponse.json({ data: [] })
        const counts = new Map<string, number>()
        for (const p of ((data || []) as { item_id: string }[])) {
          counts.set(String(p.item_id), (counts.get(String(p.item_id)) || 0) + 1)
        }
        return NextResponse.json({ data: [...counts.entries()].map(([item_id, sold]) => ({ item_id, sold })) })
      }

      // ── v2.53 (Lote V-3): pacotes de cosméticos activos, com detalhe
      // dos itens incluídos e poupança face à compra individual ──────────
      case 'shop_bundles': {
        const rows = await db().from('shop_bundles').select('*').eq('is_active', true).order('price_points', { ascending: true })
        const bundles = ((rows.data || []) as unknown as Row[])
        const itemIds = [...new Set(bundles.flatMap((b) => (Array.isArray(b.item_ids) ? (b.item_ids as unknown[]).map(String) : [])))]
        const { data: its } = itemIds.length
          ? await db().from('shop_items').select('id, name, icon, kind, rarity, price_points').in('id', itemIds)
          : { data: [] as unknown[] }
        const itemMap = new Map<string, Row>(((its || []) as unknown as Row[]).map((i) => [String(i.id), i]))
        const data = bundles.map((b) => {
          const list = ((Array.isArray(b.item_ids) ? (b.item_ids as unknown[]) : []).map(String).map((id) => itemMap.get(id)).filter(Boolean)) as Row[]
          const total = list.reduce((s, i) => s + Number(i.price_points || 0), 0)
          const price = Number(b.price_points || 0)
          return {
            id: String(b.id),
            name: String(b.name || ''),
            description: (b.description as string) || '',
            icon: (b.icon as string) || '📦',
            price_points: price,
            items_total: total,
            savings: Math.max(0, total - price),
            items: list.map((i) => ({ id: String(i.id), name: String(i.name || ''), icon: (i.icon as string) || '', kind: String(i.kind || ''), rarity: String(i.rarity || 'common') })),
          }
        })
        return NextResponse.json({ data })
      }

      default:
        return NextResponse.json({ error: 'View desconhecida: ' + view }, { status: 404 })
    }
  } catch (e) {
    if (e instanceof DbNotConfiguredError) throw e
    const msg = e instanceof Error ? e.message : 'Erro no servidor'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
