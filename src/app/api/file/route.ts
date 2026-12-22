// Carsai LMS — v2.31: descarrego seguro de ficheiros (materiais e documentos KYC)
// O file_base64 nunca sai em listagens — só por aqui, com permissão verificada:
//  · material → comprador com compra aprovada, vendedor, ou admin
//  · kyc      → dono da submissão ou admin (revisão)
//  · assignment → autor da entrega, formador do curso, ou admin
//  · lesson   → estudante matriculado, formador do curso, ou admin
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, DbNotConfiguredError } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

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
  const limited = guard(req, 'file', 60, 60_000)
  if (limited) return limited
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
    const { kind, id, field: rawField } = await req.json().catch(() => ({ kind: '', id: '' }))
    if (!kind || !id) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })
    const isAdmin = user.role === 'admin'
    const uid = user.id

    if (kind === 'material') {
      const mr = await db().from('materials').select('id, title, file_base64, file_name, seller_id, status').eq('id', String(id)).maybeSingle()
      const m = mr.data as unknown as { id: string; title: string; file_base64: string | null; file_name: string | null; seller_id: string; status: string } | null
      if (!m) return NextResponse.json({ error: 'Material não encontrado' }, { status: 404 })
      let allowed = isAdmin || m.seller_id === uid
      if (!allowed) {
        const pr = await db().from('material_purchases').select('id').eq('material_id', m.id).eq('buyer_id', uid).eq('status', 'approved').limit(1)
        allowed = !!((pr.data as unknown as { id: string }[]) || []).length
      }
      if (!allowed) return NextResponse.json({ error: 'Compra o material para descarregar' }, { status: 403 })
      if (!m.file_base64) return NextResponse.json({ error: 'Este material não tem ficheiro anexado' }, { status: 404 })
      return NextResponse.json({ file_base64: m.file_base64, file_name: m.file_name || `${m.title}.pdf`, title: m.title })
    }

    if (kind === 'kyc') {
      const field = String(rawField || 'doc').replace(/[^a-z_]/g, '')
      // v2.34: todos os documentos do KYC ficam em colunas base64 próprias —
      // o admin revê TUDO inline (BI frente/verso, certificado, CV, foto), sem zip.
      const FIELDS: Record<string, string> = {
        doc: 'doc_base64', id_front: 'id_front_base64', id_back: 'id_back_base64',
        cert: 'cert_base64', cv: 'cv_base64', photo: 'photo_base64',
      }
      const col = FIELDS[field] || 'doc_base64'
      const nameCol = col.replace('_base64', '_name')
      const kr = await db().from('kyc_submissions').select(`id, ${col}, ${nameCol}, user_id`).eq('id', String(id)).maybeSingle()
      const k = kr.data as unknown as Record<string, string | null> | null
      if (!k) return NextResponse.json({ error: 'Submissão não encontrada' }, { status: 404 })
      if (!isAdmin && k.user_id !== uid) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
      const b64 = k[col] as string | null
      if (!b64) return NextResponse.json({ error: 'Este documento não foi anexado' }, { status: 404 })
      return NextResponse.json({ file_base64: b64, file_name: (k[nameCol] as string) || 'documento.pdf' })
    }

    if (kind === 'assignment') {
      const sr = await db().from('assignment_submissions').select('id, assignment_id, user_id, file_base64, file_name').eq('id', String(id)).maybeSingle()
      const s = sr.data as unknown as { id: string; assignment_id: string; user_id: string; file_base64: string | null; file_name?: string | null } | null
      if (!s) return NextResponse.json({ error: 'Entrega não encontrada' }, { status: 404 })
      const ar = await db().from('assignments').select('id, course_id, title').eq('id', s.assignment_id).maybeSingle()
      const a = ar.data as unknown as { id: string; course_id: string; title: string } | null
      if (!a) return NextResponse.json({ error: 'Trabalho não encontrado' }, { status: 404 })
      let allowed = isAdmin || s.user_id === uid
      if (!allowed) {
        const cr = await db().from('courses').select('instructor_id').eq('id', a.course_id).maybeSingle()
        allowed = (cr.data as unknown as { instructor_id?: string } | null)?.instructor_id === uid
      }
      if (!allowed) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
      if (!s.file_base64) return NextResponse.json({ error: 'Esta entrega não tem anexo' }, { status: 404 })
      return NextResponse.json({ file_base64: s.file_base64, file_name: s.file_name || `${a.title}.bin`, title: a.title })
    }

    if (kind === 'lesson') {
      const lr = await db().from('lessons').select('id, course_id, title, pdf_base64').eq('id', String(id)).maybeSingle()
      const lesson = lr.data as unknown as { id: string; course_id: string; title: string; pdf_base64: string | null } | null
      if (!lesson) return NextResponse.json({ error: 'Aula não encontrada' }, { status: 404 })
      let allowed = isAdmin
      const cr = await db().from('courses').select('instructor_id').eq('id', lesson.course_id).maybeSingle()
      if (!allowed) allowed = (cr.data as unknown as { instructor_id?: string } | null)?.instructor_id === uid
      if (!allowed) {
        const er = await db().from('enrollments').select('id').eq('course_id', lesson.course_id).eq('student_id', uid).limit(1)
        allowed = !!((er.data as unknown as { id: string }[]) || []).length
      }
      if (!allowed) return NextResponse.json({ error: 'Sem acesso a esta aula' }, { status: 403 })
      if (!lesson.pdf_base64) return NextResponse.json({ error: 'Esta aula não tem PDF' }, { status: 404 })
      return NextResponse.json({ file_base64: lesson.pdf_base64, file_name: `${lesson.title}.pdf`, title: lesson.title })
    }

    return NextResponse.json({ error: 'Tipo desconhecido' }, { status: 400 })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
    throw e
  }
}
