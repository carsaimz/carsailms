// Carsai LMS — v2.90 (Lote AI-2): importação de PROGRAMA com IA
// ROADMAP: "AI syllabus import (PDF/DOCX → course draft)".
// POST { course_id, filename?, mime?, data_b64? , text? }
//   1. extrai texto do ficheiro (PDF/DOCX/TXT/MD — src/lib/file-text.ts)
//      ou usa `text` directamente (colar)
//   2. pede à IA um programa em JSON estrito (módulos → aulas com resumo)
//   3. valida + limita (máx. 8 módulos × 12 aulas) e cria as AULAS no curso
//      (lesson_type 'text'; o curso permanece em rascunho — ninguém vê sem publicar)
//   4. actualiza título/descrição/nível do curso SÓ se o campo estiver vazio
// Acesso: formador DONO do curso ou admin. Sem IA → erro claro (nada é escrito).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { callProviderDetailed, getChatbotConfig, providerChain } from '@/lib/ai-provider'
import { extractFileText } from '@/lib/file-text'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX_TEXT_CHARS = 14_000
const MAX_MODULES = 8
const MAX_LESSONS_PER_MODULE = 12

interface DraftLesson { title: string; summary?: string }
interface DraftModule { name: string; lessons: DraftLesson[] }
interface DraftSyllabus { title?: string; description?: string; level?: string; modules: DraftModule[] }

function clampStr(v: unknown, max: number): string {
  return String(v || '').replace(/\s+/g, ' ').trim().slice(0, max)
}

function parseSyllabus(raw: string): DraftSyllabus | null {
  if (!raw) return null
  const m = raw.match(/\{[\s\S]*\}/)
  if (!m) return null
  try {
    const j = JSON.parse(m[0]) as Record<string, unknown>
    const modulesRaw = Array.isArray(j.modules) ? (j.modules as Record<string, unknown>[]) : []
    const modules: DraftModule[] = []
    for (const mm of modulesRaw.slice(0, MAX_MODULES)) {
      const name = clampStr(mm.name, 120)
      if (!name) continue
      const lessonsRaw = Array.isArray(mm.lessons) ? (mm.lessons as Record<string, unknown>[]) : []
      const lessons: DraftLesson[] = []
      for (const ll of lessonsRaw.slice(0, MAX_LESSONS_PER_MODULE)) {
        const title = clampStr(ll.title, 160)
        if (!title) continue
        lessons.push({ title, summary: clampStr(ll.summary || ll.description, 300) })
      }
      if (lessons.length) modules.push({ name, lessons })
    }
    if (!modules.length) return null
    const level = String(j.level || '').toLowerCase()
    return {
      title: clampStr(j.title, 160) || undefined,
      description: clampStr(j.description, 600) || undefined,
      level: ['beginner', 'intermediate', 'advanced'].includes(level) ? level : undefined,
      modules,
    }
  } catch { return null }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'syllabus-import', 6, 5 * 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  const user = session?.t ? await verifySupabaseToken(session.t) : null
  const uid = user?.id || ''
  const isAdmin = user?.profile?.role === 'admin'
  if (!uid) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const courseId = String(body.course_id || '')
  if (!courseId) return NextResponse.json({ error: 'course_id em falta' }, { status: 400 })

  const client = db()
  const cr = await client.from('courses').select('id, instructor_id, title, status').eq('id', courseId).maybeSingle()
  const course = cr.data as unknown as { id: string; instructor_id: string; title: string; status: string } | null
  if (!course) return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })
  if (!isAdmin && course.instructor_id !== uid) return NextResponse.json({ error: 'Só o formador do curso pode importar' }, { status: 403 })

  // 1) texto de entrada: colado ou extraído do ficheiro
  const suppliedText = String(body.text || '')
  if (suppliedText.length > MAX_TEXT_CHARS * 4) {
    return NextResponse.json({ error: 'Texto demasiado grande — máximo permitido antes da importação' }, { status: 413 })
  }
  let text = suppliedText.trim()
  if (!text) {
    const filename = String(body.filename || '').slice(0, 120)
    const mime = String(body.mime || '')
    const dataB64 = String(body.data_b64 || '')
    if (!dataB64) return NextResponse.json({ error: 'Envia um ficheiro (data_b64) ou texto (text)' }, { status: 400 })
    const ex = await extractFileText(filename, mime, dataB64)
    if (ex.error || !ex.text) return NextResponse.json({ error: ex.error || 'Não consegui extrair texto do ficheiro' }, { status: 400 })
    text = ex.text
  }
  text = text.replace(/\s+\n/g, '\n').trim()
  if (text.length < 80) return NextResponse.json({ error: 'Texto demasiado curto para gerar um programa (mín. 80 caracteres)' }, { status: 400 })
  const truncated = text.slice(0, MAX_TEXT_CHARS)

  // 2) IA → programa em JSON (fallback honesto: SEM IA nada é escrito)
  const cfg = await getChatbotConfig()
  // v2.166 (EJ): IA disponível = provedor com chave (ou z.ai sem chave via SDK)
  const hasCfg = providerChain(cfg as Record<string, any>).some((e) => e.api_key || (e.kind === 'zai' && !e.api_key))
  if (!hasCfg) return NextResponse.json({ error: 'IA não configurada — adiciona um provedor em Definições › Chatbot' }, { status: 503 })
  const messages = [
    {
      role: 'system' as const,
      content:
        'Converte o PROGRAMA/apontamentos seguintes numa estrutura de curso. Responde APENAS com JSON válido, sem qualquer texto fora do JSON, neste formato exacto: {"title": string, "description": string, "level": "beginner"|"intermediate"|"advanced", "modules": [{"name": string, "lessons": [{"title": string, "summary": string}]}]}. Regras: máximo 8 módulos; máximo 12 aulas por módulo; título do curso e nomes de módulo com máx. 120 caracteres; títulos de aula com máx. 160; summary com máx. 280 e descreve em 1 frase o que a aula ensina; títulos curtos e claros em PORTUGUÊS de Moçambique; cada aula é um tópico pequeno e ensinável; nada de aulas vazias.',
    },
    { role: 'user' as const, content: `Título actual do curso: ${course.title}\n\nPROGRAMA/APONTAMENTOS:\n${truncated}` },
  ]
  const raced = await Promise.race([
    callProviderDetailed(cfg, messages),
    new Promise<{ text: null; error: string }>((resolve) => setTimeout(() => resolve({ text: null, error: 'timeout' }), 45_000)),
  ])
  if (!raced.text) return NextResponse.json({ error: `IA sem resposta (${raced.error || 'sem detalhe'}) — tenta novamente` }, { status: 502 })
  const syllabus = parseSyllabus(raced.text)
  if (!syllabus) return NextResponse.json({ error: 'A IA devolveu um programa inválido — tenta novamente' }, { status: 502 })

  // 3) cria as aulas (curso permanece em rascunho; módulos = etiquetas module_name)
  const totalLessons = syllabus.modules.reduce((n, m) => n + m.lessons.length, 0)
  if (!totalLessons) return NextResponse.json({ error: 'O programa gerado não tem aulas' }, { status: 502 })
  const existing = await client.from('lessons').select('id, sort_order').eq('course_id', courseId).limit(1)
  const baseOrder = existing.data && existing.data.length
    ? Math.max(...((existing.data as unknown as { sort_order?: number }[]).map((l) => Number(l.sort_order) || 0)))
    : 0
  let order = baseOrder
  let created = 0
  for (const m of syllabus.modules) {
    for (const l of m.lessons) {
      order += 1
      const ins = await client.from('lessons').insert({
        course_id: courseId,
        title: l.title,
        description: '',
        lesson_type: 'text',
        content: l.summary || '',
        video_url: '',
        pdf_base64: null,
        quiz_id: null,
        duration: 10,
        is_free: false,
        is_preview: false,
        sort_order: order,
        status: 1,
        subtitles: null,
        scheduled_at: null,
        live_url: null,
        module_name: m.name,
      } as never)
      if (!ins.error) created += 1
    }
  }

  // 4) meta do curso — só preenche o que está VAZIO (nunca pisa conteúdo do produto)
  const upd: Record<string, unknown> = {}
  if (syllabus.title && (!course.title || course.title.length < 3)) upd.title = syllabus.title
  if (syllabus.description) upd.description = syllabus.description
  if (syllabus.level) upd.level = syllabus.level
  if (Object.keys(upd).length) {
    await client.from('courses').update(upd).eq('id', courseId)
  }

  return NextResponse.json({ ok: true, created, modules: syllabus.modules.length, lessons: created, title: upd.title || course.title })
}
