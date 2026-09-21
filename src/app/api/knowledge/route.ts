// Carsai LMS — v2.13: base de conhecimento próprio do CarsaiBot (RAG)
// GET    → estado: provedor de embeddings, chunks por curso, total
// POST   → action=index (reindexar curso(s)) | action=delete (remover chunks)
// Acesso: admin (tudo) / formador (apenas os próprios cursos)
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getEmbedding, getChatbotConfig, chunkText } from '@/lib/ai-provider'
import { extractText, getDocumentProxy } from 'unpdf'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// limite por execução para respeitar o orçamento de 60s da serverless
const MAX_CHUNKS_PER_RUN = 120

/** v2.18: extrai texto de PDF/TXT/MD (base64) para indexação no RAG */
async function extractFileText(name: string, mime: string, dataB64: string): Promise<{ text: string; error?: string }> {
  const clean = dataB64.includes(',') ? dataB64.split(',')[1] : dataB64
  const buf = Buffer.from(clean, 'base64')
  if (buf.length > 8 * 1024 * 1024) return { text: '', error: 'Ficheiro demasiado grande (máx. 8 MB)' }
  const isPdf = mime === 'application/pdf' || name.toLowerCase().endsWith('.pdf')
  if (isPdf) {
    try {
      const pdf = await getDocumentProxy(new Uint8Array(buf))
      const { text } = await extractText(pdf, { mergePages: true })
      const stripped = String(text || '').replace(/\s+\n/g, '\n').trim()
      if (!stripped || stripped.length < 40) return { text: '', error: 'PDF sem texto extraível (provavelmente digitalizado)' }
      return { text: stripped }
    } catch (e) {
      return { text: '', error: e instanceof Error ? `Falha ao ler PDF: ${e.message}` : 'Falha ao ler PDF' }
    }
  }
  // txt / md / outros texto-plano
  return { text: buf.toString('utf-8').trim() }
}

export async function GET(req: NextRequest) {
  const limited = guard(req, 'knowledge', 60, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  const profile = su?.profile
  if (!profile || (profile.role !== 'admin' && profile.role !== 'instructor')) {
    return NextResponse.json({ error: 'Apenas formadores e administradores' }, { status: 403 })
  }

  try {
    const [coursesRes, chunksRes, cfg] = await Promise.all([
      db().from('courses').select('id, title, status, instructor_id'),
      db().from('knowledge_chunks').select('course_id, emb_model'),
      getChatbotConfig(),
    ])
    type CourseRow = { id: string; title: string; status: string; instructor_id: string }
    const courses = ((coursesRes.data || []) as unknown as CourseRow[])
      .filter((c) => profile.role === 'admin' || c.instructor_id === profile.id)
    type ChunkRow = { course_id: string | null; emb_model: string | null; source: string; file_name: string | null }
    const chunks = ((chunksRes.data || []) as unknown as ChunkRow[])

    // testa a disponibilidade de embeddings com uma frase curta (barato)
    const test = await getEmbedding('teste de disponibilidade de embeddings', cfg)

    // v2.18: ficheiros indexados (PDF/TXT/MD)
    const fileMap = new Map<string, number>()
    for (const k of chunks) if (k.source === 'file' && k.file_name) fileMap.set(k.file_name, (fileMap.get(k.file_name) || 0) + 1)

    return NextResponse.json({
      embedding_ready: !!test,
      embed_dim: test?.length || 0,
      total_chunks: chunks.length,
      embedded_chunks: chunks.filter((k) => k.emb_model).length,
      pages_chunks: chunks.filter((k) => !k.course_id && k.source !== 'file').length,
      files: [...fileMap.entries()].map(([name, n]) => ({ name, chunks: n })),
      courses: courses.map((c) => ({
        id: c.id, title: c.title, status: c.status,
        chunks: chunks.filter((k) => k.course_id === c.id).length,
      })),
    })
  } catch {
    return NextResponse.json({ error: 'Base de dados indisponível' }, { status: 503 })
  }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'knowledge-write', 6, 10 * 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const su = await verifySupabaseToken(session.t)
  const profile = su?.profile
  if (!profile || (profile.role !== 'admin' && profile.role !== 'instructor')) {
    return NextResponse.json({ error: 'Apenas formadores e administradores' }, { status: 403 })
  }

  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Serviço de base de dados indisponível' }, { status: 503 })

  const body = await req.json().catch(() => ({}))
  const action = String((body as { action?: string }).action || '')
  const courseId = String((body as { course_id?: string }).course_id || '')
  const cfg = await getChatbotConfig()

  if (action === 'delete') {
    if (!courseId) return NextResponse.json({ error: 'course_id em falta' }, { status: 400 })
    const owned = await db().from('courses').select('id, instructor_id').eq('id', courseId).maybeSingle()
    const c = owned.data as unknown as { instructor_id: string } | null
    if (!c || (profile.role !== 'admin' && c.instructor_id !== profile.id)) {
      return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
    }
    const del = await admin.from('knowledge_chunks').delete().eq('course_id', courseId)
    if (del.error) return NextResponse.json({ error: 'Falha ao remover' }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (action === 'upload_file') {
    if (profile.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const fileName = String((body as { file_name?: string }).file_name || '').slice(0, 120)
    const mime = String((body as { mime?: string }).mime || '')
    const dataB64 = String((body as { data_base64?: string }).data_base64 || '')
    const label = String((body as { title?: string }).title || '') || fileName
    if (!fileName || !dataB64) return NextResponse.json({ error: 'file_name e data_base64 em falta' }, { status: 400 })

    const { text, error } = await extractFileText(fileName, mime, dataB64)
    if (error) return NextResponse.json({ error }, { status: 400 })
    if (!text || text.length < 40) return NextResponse.json({ error: 'Ficheiro sem conteúdo suficiente' }, { status: 400 })

    // re-indexação limpa do mesmo ficheiro
    await admin.from('knowledge_chunks').delete().eq('source', 'file').eq('file_name', fileName)

    const testVec = await getEmbedding('teste de disponibilidade de embeddings', cfg)
    const providerName = String(cfg?.chatbot_provider || 'zai')
    const embedModel = testVec
      ? String(cfg?.chatbot_embed_model || process.env.ZAI_EMBED_MODEL || (providerName === 'gemini' ? 'text-embedding-004' : 'text-embedding-3-small'))
      : null

    const parts = chunkText(text).slice(0, 60)
    const rows = parts.map((p, i) => ({
      course_id: null, lesson_id: null, source: 'file', file_name: fileName,
      title: parts.length > 1 ? `${label} (parte ${i + 1}/${parts.length})` : label,
      content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
    }))
    if (embedModel) {
      for (const row of rows) {
        const vec = await getEmbedding(`${row.title}\n${row.content}`, cfg)
        if (vec) { (row as { embedding?: number[] }).embedding = vec; (row as { emb_model?: string }).emb_model = embedModel }
      }
    }
    const ins = await admin.from('knowledge_chunks').insert(rows as never)
    if (ins.error) return NextResponse.json({ error: 'Falha ao guardar chunks' }, { status: 500 })
    return NextResponse.json({ ok: true, indexed: rows.length, embeddings_used: !!embedModel })
  }

  if (action === 'delete_file') {
    if (profile.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const fileName = String((body as { file_name?: string }).file_name || '')
    if (!fileName) return NextResponse.json({ error: 'file_name em falta' }, { status: 400 })
    const del = await admin.from('knowledge_chunks').delete().eq('source', 'file').eq('file_name', fileName)
    if (del.error) return NextResponse.json({ error: 'Falha ao remover' }, { status: 500 })
    return NextResponse.json({ ok: true })
  }

  if (action !== 'index') return NextResponse.json({ error: 'Acção desconhecida' }, { status: 400 })

  // ── indexar ──────────────────────────────────────────────────
  // cursos alvo: course_id (dono validado) | todos publicados do formador | todos publicados (admin)
  type Target = { id: string; title: string; description: string | null; short_description: string | null }
  let targets: Target[] = []
  if (courseId) {
    const r = await db().from('courses').select('id, title, description, short_description, instructor_id').eq('id', courseId).maybeSingle()
    const c = r.data as unknown as Target & { instructor_id: string } | null
    if (!c || (profile.role !== 'admin' && c.instructor_id !== profile.id)) {
      return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
    }
    targets = [c]
  } else {
    const r = await db().from('courses').select('id, title, description, short_description, instructor_id, status')
    const all = ((r.data || []) as unknown as (Target & { instructor_id: string; status: string })[])
      .filter((c) => c.status === 'published')
      .filter((c) => profile.role === 'admin' || c.instructor_id === profile.id)
    targets = all
  }
  if (!targets.length) return NextResponse.json({ error: 'Nenhum curso publicado para indexar' }, { status: 400 })

  // testa embeddings uma vez — se existir, todos os chunks levam vector
  const testVec = await getEmbedding('teste de disponibilidade de embeddings', cfg)
  const providerName = String(cfg?.chatbot_provider || 'zai')
  const embedModel = testVec
    ? String(cfg?.chatbot_embed_model || process.env.ZAI_EMBED_MODEL || (providerName === 'gemini' ? 'text-embedding-004' : 'text-embedding-3-small'))
    : null

  let indexedChunks = 0
  let capped = false
  let pagesIndexed = 0
  const perCourse: { course_id: string; title: string; chunks: number }[] = []

  type ChunkRowT = { course_id: string | null; lesson_id: string | null; source: 'lesson' | 'course' | 'page'; title: string; content: string; token_count: number; embedding?: number[]; emb_model?: string }

  for (const course of targets) {
    if (indexedChunks >= MAX_CHUNKS_PER_RUN) { capped = true; break }

    const lessonsRes = await db().from('lessons').select('id, title, description, content, lesson_type, status').eq('course_id', course.id)
    type LessonRow = { id: string; title: string; description: string | null; content: string | null; lesson_type: string; status: number }
    const lessons = ((lessonsRes.data || []) as unknown as LessonRow[]).filter((l) => l.status !== 0)

    // remove chunks antigos do curso (reindexação limpa)
    await admin.from('knowledge_chunks').delete().eq('course_id', course.id)

    const rows: ChunkRowT[] = []

    // chunk de contexto do curso (descrição/apresentação)
    const courseIntro = [course.title, course.short_description, course.description].filter(Boolean).join('\n\n')
    if (courseIntro && courseIntro.length >= 40) {
      chunkText(courseIntro).forEach((p, i, arr) => {
        rows.push({
          course_id: course.id, lesson_id: null, source: 'course',
          title: arr.length > 1 ? `${course.title} — apresentação (${i + 1}/${arr.length})` : `${course.title} — apresentação`,
          content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
        })
      })
    }

    // chunks das lições
    for (const l of lessons) {
      if (rows.length >= MAX_CHUNKS_PER_RUN) { capped = true; break }
      const lessonBody = [l.title, l.description, l.content].filter(Boolean).join('\n\n')
      if (!lessonBody || lessonBody.length < 40) continue
      const parts = chunkText(lessonBody).slice(0, 12)
      parts.forEach((p, pi) => {
        rows.push({
          course_id: course.id, lesson_id: l.id, source: 'lesson',
          title: parts.length > 1 ? `${l.title} (parte ${pi + 1}/${parts.length})` : l.title,
          content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
        })
      })
    }

    // embeddings (sequencial — orçamento limitado por execução)
    if (embedModel) {
      for (const row of rows) {
        const vec = await getEmbedding(`${row.title}\n${row.content}`, cfg)
        if (vec) { row.embedding = vec; row.emb_model = embedModel }
      }
    }

    const slice = rows.slice(0, Math.max(0, MAX_CHUNKS_PER_RUN - indexedChunks))
    if (slice.length) {
      const ins = await admin.from('knowledge_chunks').insert(slice as never)
      if (ins.error) return NextResponse.json({ error: 'Falha ao guardar chunks' }, { status: 500 })
    }
    indexedChunks += slice.length
    perCourse.push({ course_id: course.id, title: course.title, chunks: slice.length })
  }

  // ── v2.17: RAG institucional — páginas do site + blog (apenas admin, "Indexar tudo") ──
  if (!courseId && profile.role === 'admin' && indexedChunks < MAX_CHUNKS_PER_RUN) {
    // limpa chunks antigos de páginas
    await admin.from('knowledge_chunks').delete().eq('source', 'page').is('course_id', null)

    const stripHtml = (s: string) => s.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
    const pageRows: ChunkRowT[] = []

    // páginas institucionais (site_settings editáveis pelo admin)
    const st = await db().from('site_settings').select('key, value').in('key', ['site_name', 'site_tagline', 'site_description', 'terms_content', 'privacy_content', 'become_instructor_info'])
    type SettingRow = { key: string; value: unknown }
    const settingsMap = new Map(((st.data || []) as unknown as SettingRow[]).map((s) => [s.key, s.value]))
    const siteName = String(settingsMap.get('site_name') || 'Carsai LMS')
    const about = [settingsMap.get('site_tagline'), settingsMap.get('site_description')].map((v) => stripHtml(String(v || ''))).filter(Boolean).join(' ')
    if (about.length >= 40) {
      chunkText(`Sobre a plataforma ${siteName}. ${about}`).forEach((p, i, arr) => {
        pageRows.push({
          course_id: null, lesson_id: null, source: 'page',
          title: arr.length > 1 ? `${siteName} — sobre (${i + 1}/${arr.length})` : `${siteName} — sobre`,
          content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
        })
      })
    }
    const legalPages: [string, string][] = [
      ['terms_content', `${siteName} — termos e condições`],
      ['privacy_content', `${siteName} — política de privacidade`],
      ['become_instructor_info', `${siteName} — virar formador`],
    ]
    for (const [key, title] of legalPages) {
      const body = stripHtml(String(settingsMap.get(key) || ''))
      if (body.length < 40) continue
      chunkText(body).slice(0, 8).forEach((p, pi, arr) => {
        pageRows.push({
          course_id: null, lesson_id: null, source: 'page',
          title: arr.length > 1 ? `${title} (parte ${pi + 1}/${arr.length})` : title,
          content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
        })
      })
    }

    // artigos do blog publicados
    const postsRes = await db().from('posts').select('id, title, excerpt, content').eq('status', 'published')
    type PostRow = { id: string; title: string; excerpt: string | null; content: string | null }
    for (const post of ((postsRes.data || []) as unknown as PostRow[])) {
      if (pageRows.length >= MAX_CHUNKS_PER_RUN) { capped = true; break }
      const body = stripHtml([post.title, post.excerpt, post.content].filter(Boolean).join('\n\n'))
      if (body.length < 40) continue
      chunkText(body).slice(0, 8).forEach((p, pi, arr) => {
        pageRows.push({
          course_id: null, lesson_id: null, source: 'page',
          title: arr.length > 1 ? `${post.title} (parte ${pi + 1}/${arr.length})` : post.title,
          content: p.slice(0, 6000), token_count: Math.ceil(p.length / 4),
        })
      })
    }

    if (pageRows.length) {
      if (embedModel) {
        for (const row of pageRows) {
          const vec = await getEmbedding(`${row.title}\n${row.content}`, cfg)
          if (vec) { row.embedding = vec; row.emb_model = embedModel }
        }
      }
      const slicePages = pageRows.slice(0, Math.max(0, MAX_CHUNKS_PER_RUN - indexedChunks))
      if (slicePages.length) {
        const ins = await admin.from('knowledge_chunks').insert(slicePages as never)
        if (!ins.error) pagesIndexed = slicePages.length
      }
    }
  }

  return NextResponse.json({
    ok: true, indexed: indexedChunks, capped, per_course: perCourse,
    pages_indexed: pagesIndexed,
    embeddings_used: !!embedModel, embed_model: embedModel,
  })
}
