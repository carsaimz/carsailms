// Carsai Academy — Verificação pública de certificados por código (serial)
// Devolve apenas dados mínimos (nome, curso, data) — sem e-mails nem IDs pessoais.
import { NextRequest, NextResponse } from 'next/server'
import { db, DbNotConfiguredError } from '@/lib/server-db'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const limited = guard(req, 'verify', 60, 60_000)
  if (limited) return limited
  const serial = (req.nextUrl.searchParams.get('serial') || '').trim()
  if (!serial) return NextResponse.json({ error: 'Indique o código do certificado' }, { status: 400 })

  try {
    const { data } = await db()
      .from('certificates')
      .select('serial, issued_at, user_id, course_id')
      .eq('serial', serial)
      .maybeSingle()

    if (!data) return NextResponse.json({ found: false })

    // nome do aluno e título do curso (leitura mínima)
    const [{ data: profile }, { data: course }] = await Promise.all([
      db().from('profiles').select('full_name').eq('id', String(data.user_id)).maybeSingle(),
      db().from('courses').select('title').eq('id', String(data.course_id)).maybeSingle(),
    ])

    return NextResponse.json({
      found: true,
      serial: data.serial,
      student: (profile as { full_name?: string } | null)?.full_name || '—',
      course: (course as { title?: string } | null)?.title || '—',
      issued_at: data.issued_at,
    })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Erro na verificação' }, { status: 500 })
  }
}
