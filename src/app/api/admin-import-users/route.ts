// Carsai Academy — v2.153 (BV): IMPORTAÇÃO DE UTILIZADORES POR CSV (apenas ADMIN).
// Padrão essencial dos LMS públicos (Moodle «Upload users», Open edX «Bulk
// create accounts»): o admin descarrega o modelo, preenche nome;e-mail;cargo
// (e turma opcional) e importa em massa. Cada linha cria a CONTA (auth +
// perfil) com palavra-passe temporária enviada por e-mail — sem instituição
// (a adesão institucional continua no /api/org-accounts, que mantém a sua
// lógica própria com cohort/turmas).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'

export const dynamic = 'force-dynamic'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const ROLES = new Set(['student', 'instructor', 'admin'])
const MAX_ROWS = 200

export interface ImportResult {
  email: string; name: string; role: string; cohort: string | null
  status: 'created' | 'exists' | 'failed'; detail?: string; temp_password?: string
}

/** Divide uma linha CSV respeitando aspas (o toCSV da plataforma escapa com "). */
function splitCsvLine(line: string, sep: string): string[] {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++ }
        else quoted = false
      } else cur += ch
    } else if (ch === '"') quoted = true
    else if (ch === sep) { out.push(cur.trim()); cur = '' }
    else cur += ch
  }
  out.push(cur.trim())
  return out
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'admin-import-users', 5, 60_000)
  if (limited) return limited
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  const user = session?.t ? await verifySupabaseToken(session.t) : null
  if (user?.profile?.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Supabase não configurado' }, { status: 503 })

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const raw = String(body.csv || '').replace(/^\uFEFF/, '').trim()
  if (!raw) return NextResponse.json({ error: 'CSV vazio' }, { status: 400 })

  const lines = raw.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return NextResponse.json({ error: 'CSV sem linhas de dados' }, { status: 400 })

  // separador: ; (padrão da plataforma) ou , — detectado pelo cabeçalho
  const header = lines[0].toLowerCase()
  const sep = (header.match(/;/g)?.length || 0) >= (header.match(/,/g)?.length || 0) ? ';' : ','
  const cols = splitCsvLine(lines[0], sep).map((c) => c.toLowerCase().replace(/[^a-z_]/g, ''))
  const iName = cols.findIndex((c) => c === 'name' || c === 'full_name' || c === 'nome')
  const iEmail = cols.findIndex((c) => c === 'email' || c === 'e_mail')
  const iRole = cols.findIndex((c) => c === 'role' || c === 'cargo')
  const iCohort = cols.findIndex((c) => c === 'cohort' || c === 'turma')
  if (iEmail < 0) return NextResponse.json({ error: 'Falta a coluna email no cabeçalho' }, { status: 400 })

  const smtp = await getSmtpConfig()
  const smtpOk = isSmtpConfigured(smtp)
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
  const results: ImportResult[] = []

  for (const line of lines.slice(1, 1 + MAX_ROWS)) {
    const cells = splitCsvLine(line, sep)
    const email = (cells[iEmail] || '').toLowerCase()
    const name = (iName >= 0 ? cells[iName] : '') || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
    const role = ROLES.has((iRole >= 0 ? cells[iRole] : '').toLowerCase()) ? (cells[iRole] || '').toLowerCase() : 'student'
    const cohort = (iCohort >= 0 ? cells[iCohort] : '') || null
    if (!EMAIL_RE.test(email)) { results.push({ email, name, role, cohort, status: 'failed', detail: 'E-mail inválido' }); continue }
    try {
      // perfil existente? → marcar como já existente (nunca duplicar)
      const pr = await admin.from('profiles').select('id').ilike('email', email).maybeSingle()
      if (pr.data) { results.push({ email, name, role, cohort, status: 'exists' }); continue }
      const tempPassword = 'Cs-' + Math.random().toString(36).slice(2, 10) + Math.floor(Math.random() * 90 + 10)
      const created = await admin.auth.admin.createUser({
        email, password: tempPassword, email_confirm: true, user_metadata: { full_name: name },
      })
      if (created.error || !created.data?.user) {
        results.push({ email, name, role, cohort, status: 'failed', detail: created.error?.message || 'Falha ao criar conta' })
        continue
      }
      await admin.from('profiles').upsert({ id: created.data.user.id, full_name: name, email, role, status: 'active' })
      if (smtpOk && smtp) {
        try {
          const html = brandedEmail(
            'A tua conta está pronta',
            `<p>Olá ${name},</p><p>A tua conta na <b>Carsai Academy</b> foi criada pela equipa da plataforma.</p><p><b>E-mail:</b> ${email}<br/><b>Palavra-passe temporária:</b> ${tempPassword}</p><p>Por segurança, redefine a palavra-passe após o primeiro acesso.</p><p><a href="${base}/auth?tab=login">Entrar na plataforma →</a></p>`,
            smtp, 'Carsai Academy',
          )
          await sendMail({ to: email, subject: 'Carsai Academy — a tua conta está pronta', html })
        } catch { /* e-mail opcional */ }
      }
      results.push({ email, name, role, cohort, status: 'created', temp_password: tempPassword })
    } catch (e) {
      results.push({ email, name, role, cohort, status: 'failed', detail: e instanceof Error ? e.message : 'Erro' })
    }
  }

  const created = results.filter((r) => r.status === 'created').length
  const exists = results.filter((r) => r.status === 'exists').length
  const failed = results.filter((r) => r.status === 'failed').length
  return NextResponse.json({ ok: true, results, summary: { created, exists, failed } })
}
