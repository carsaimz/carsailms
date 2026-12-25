// Carsai Academy — v2.144.0 (AZ): HISTÓRICO ESCOLAR em PDF (GET autenticado).
// PT: documento PRIVADO do próprio membro — ao contrário do certificado
//     (público por serial), exige SESSÃO (cookie web ou Bearer da app nativa,
//     mesmo esquema do /api/export). Junta inscrições + cursos + certificados
//     do utilizador e gera o PDF com src/lib/transcript-pdf.ts (rótulos no
//     idioma pedido — ?lang=, fallback pt).
// EN: authenticated transcript PDF (GET). Private to the member — session
//     required (web cookie or native Bearer, same scheme as /api/export).
//     Joins enrolments + courses + certificates and renders the PDF.
import { NextRequest, NextResponse } from 'next/server'
import { guard } from '@/lib/rate-limit'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { db } from '@/lib/server-db'
import { buildTranscriptPdfUrl, type TranscriptRow } from '@/lib/transcript-pdf'
import { badgeNumber } from '@/lib/idbadge'

export const dynamic = 'force-dynamic'

interface Row { [k: string]: unknown }

export async function GET(req: NextRequest) {
  const limited = guard(req, 'transcript-pdf', 12, 60_000)
  if (limited) return limited

  const jar = req.cookies
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.u) return NextResponse.json({ error: 'Sessão necessária' }, { status: 401 })
  const uid = session.u
  const lang = req.nextUrl.searchParams.get('lang') || 'pt'

  try {
    const [profR, enrR, certR] = await Promise.all([
      db().from('profiles').select('full_name,email,created_at,username').eq('id', uid).maybeSingle(),
      db().from('enrollments').select('course_id,is_completed,enrolled_at').eq('user_id', uid).order('enrolled_at', { ascending: true }).limit(500),
      db().from('certificates').select('course_id,serial,issued_at,final_grade').eq('user_id', uid).limit(500),
    ])
    const prof = profR.data as Row | null
    if (!prof) return NextResponse.json({ error: 'Perfil não encontrado' }, { status: 404 })
    const enr = (enrR.data || []) as Row[]
    const certs = (certR.data || []) as Row[]

    // títulos dos cursos (lote — sem JOIN para não depender do PostgREST)
    const ids = [...new Set(enr.map((e) => String(e.course_id)).filter(Boolean))]
    const titles = new Map<string, string>()
    if (ids.length) {
      const cR = await db().from('courses').select('id,title').in('id', ids).limit(500)
      for (const c of (cR.data || []) as Row[]) titles.set(String(c.id), String(c.title || ''))
    }
    // certificados por curso (o MAIS RECENTE ganha — reemissão)
    const certBy = new Map<string, Row>()
    for (const c of certs) {
      const k = String(c.course_id || '')
      const prev = certBy.get(k)
      if (!prev || String(c.issued_at || '') > String(prev.issued_at || '')) certBy.set(k, c)
    }

    const df = new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' })
    const rows: TranscriptRow[] = enr.map((e) => {
      const cert = certBy.get(String(e.course_id))
      const grade = cert?.final_grade
      return {
        title: titles.get(String(e.course_id)) || '—',
        completed: !!e.is_completed,
        grade: grade == null ? null : Number(grade),
        certSerial: cert ? String(cert.serial || '') || null : null,
        issuedStr: cert?.issued_at ? df.format(new Date(String(cert.issued_at))) : null,
      }
    })

    const since = prof.created_at ? new Date(String(prof.created_at)) : null
    const origin = req.nextUrl.origin
    const handle = String(prof.username || '') || uid
    const url = await buildTranscriptPdfUrl({
      student: String(prof.full_name || ''),
      email: String(prof.email || ''),
      memberSinceStr: since ? df.format(since) : '—',
      memberNo: badgeNumber(uid),
      rows,
      profileUrl: `${origin}/u/${encodeURIComponent(handle)}`,
      issuedStr: df.format(new Date()),
      docNo: transcriptDocNo(uid),
      lang,
    })
    return new NextResponse(Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="carsai-academy-historico.pdf"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Falha ao gerar o histórico' }, { status: 500 })
  }
}

/** Número do documento — derivado do id do membro + mês (estável no mês). */
function transcriptDocNo(uid: string): string {
  const hex = uid.replace(/[^0-9a-zA-Z]/g, '').toUpperCase()
  const d = new Date()
  const ym = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}`
  return `HIST-${(hex.slice(0, 4) || '0000')}-${ym}`
}
