// Carsai Academy — v2.125.0: dados públicos de VERIFICAÇÃO de certificado (partilhados)
// PT: a lógica vivia DENTRO do case 'verify_certificate' de /api/views; a nova
//     rota GET /api/certificates/pdf (download DIRECTO do PDF — na app Android o
//     DownloadListener nativo entrega-o ao DownloadManager) precisava dos MESMOS
//     dados. Extraída para cá para as duas superfícies nunca divergirem.
// EN: Public certificate verification data, shared by /api/views
//     (verify_certificate) and the new GET /api/certificates/pdf route.
import { db } from '@/lib/server-db'

export interface CertVerifyData {
  serial: string
  issued_at: string
  student: string
  course: string
  course_slug: string | null
  kind: 'course' | 'path'
  category: string | null
  certificate_motif?: string | null
  workload: number | null
  final_grade: number | null
  instructor: string | null
  signatory: { name: string; role_title: string } | null
}

// v2.100: assinatura da DIREÇÃO — membro da equipa com cargo de director/
// secretário; sem membro adequado o fallback (CEO) vive no cliente.
function pickSignatory(rows: unknown[]): { name: string; role_title: string } | null {
  for (const r of rows as { name?: string; role_title?: string | null }[]) {
    const t = String(r.role_title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    if (r.name && /diret|director|secret/.test(t)) return { name: String(r.name), role_title: String(r.role_title || '') }
  }
  return null
}

/** Busca os dados públicos do certificado pelo serial (curso ou trilha). */
export async function fetchVerifyCertificate(serial: string): Promise<CertVerifyData | null> {
  // v2.125.1: db() guardado — sem BD configurado (ou em falha) o resultado é
  // null → a rota responde 404 «não encontrado» em vez de 500 sem corpo.
  let C: ReturnType<typeof db>
  try {
    C = db()
  } catch { return null }
  const teamQuery = () =>
    C.from('team_members').select('name, role_title').eq('is_active', true).order('sort_order', { ascending: true }).limit(50)
  // v2.126: SNAPSHOT do título (course_title/path_title) — gravado na EMISSÃO;
  // se a coluna ainda não existir na BD ao vivo (schema antigo), repete sem ela
  const snap = (row: unknown): string | null =>
    String((row as { course_title?: string | null; path_title?: string | null } | null)?.course_title
      ?? (row as { path_title?: string | null } | null)?.path_title
      ?? '') || null
  try {
    let r = await C.from('certificates')
      .select('serial, issued_at, user_id, course_id, course_title, final_grade')
      .eq('serial', serial)
      .maybeSingle()
    if (r.error) {
      r = await C.from('certificates')
        .select('serial, issued_at, user_id, course_id, course_title')
        .eq('serial', serial)
        .maybeSingle()
    }
    if (r.error) {
      r = await C.from('certificates')
        .select('serial, issued_at, user_id, course_id')
        .eq('serial', serial)
        .maybeSingle()
    }
    // v2.136 (AA): snapshot da nota gravada na emissão (se a coluna existir)
    const storedGrade = Number((r.data as unknown as { final_grade?: number | null } | null)?.final_grade)
    const cert = (r.data as unknown as { serial: string; issued_at: string; user_id: string; course_id: string } | null) || null
    if (!cert) {
      // v2.35: certificados de TRILHA (serial CARSP-…) — mesma verificação pública
      try {
        let pr = await C.from('path_certificates')
          .select('serial, issued_at, user_id, path_id, path_title')
          .eq('serial', serial)
          .maybeSingle()
        if (pr.error) {
          pr = await C.from('path_certificates')
            .select('serial, issued_at, user_id, path_id')
            .eq('serial', serial)
            .maybeSingle()
        }
        const pcert = (pr.data as unknown as { serial: string; issued_at: string; user_id: string; path_id: string } | null) || null
        if (!pcert) return null
        const [prr, ptr, teamR] = await Promise.all([
          C.from('profiles').select('full_name, avatar_base64').eq('id', pcert.user_id).maybeSingle(),
          C.from('learning_paths').select('title, slug').eq('id', pcert.path_id).maybeSingle(),
          teamQuery(),
        ])
        return {
          serial: pcert.serial,
          issued_at: pcert.issued_at,
          student: (prr.data as unknown as { full_name: string } | null)?.full_name || '—',
          // v2.126: título ao vivo → snapshot da emissão → '—'
          course: (ptr.data as unknown as { title: string } | null)?.title || snap(pcert) || '—',
          course_slug: (ptr.data as unknown as { slug: string } | null)?.slug || null,
          kind: 'path',
          category: null,
          workload: null,
          final_grade: null,
          instructor: null,
          signatory: pickSignatory((teamR.data as unknown as unknown[]) || []),
        }
      } catch { return null }
    }
    const [pr, cr, catR] = await Promise.all([
      C.from('profiles').select('full_name, avatar_base64').eq('id', cert.user_id).maybeSingle(),
      C.from('courses').select('title, slug, duration, show_grades_on_verify, instructor_id, category_id, certificate_motif').eq('id', cert.course_id).maybeSingle(),
      // v2.104: categorias — escolhem o ÍCONE DINÂMICO do fundo do certificado
      C.from('categories').select('id, name, slug'),
    ])
    const catRows = (catR.data as unknown as { id: string; name: string; slug: string | null }[] | null) || []
    const course = (cr.data as unknown as { title: string; slug: string | null; duration?: number | null; show_grades_on_verify?: boolean | null; instructor_id?: string | null; category_id?: string | null; certificate_motif?: string | null } | null) || null
    // v2.104: nome/slug da categoria (para o ícone dinâmico do PDF)
    const catRow = course?.category_id ? catRows.find((c) => String(c.id) === String(course.category_id)) : null
    const catName: string | null = catRow?.name || course?.category_id || null
    // v2.65 (T-5): dados do curso na verificação pública — carga horária
    // (horas declaradas) e nota final (média das MELHORES tentativas de
    // quiz do curso) APENAS quando o formador/admin activou o opt-in
    let workload: number | null = null
    let final_grade: number | null = null
    if (course) {
      const dur = Number(course.duration || 0)
      if (dur > 0) workload = dur
      if (course.show_grades_on_verify) {
        // v2.136 (AA): a SNAPSHOT ponderada gravada na emissão manda — a média
        // ao vivo (média simples das melhores tentativas) é só o fallback para
        // certificados emitidos antes da coluna existir.
        if (!isNaN(storedGrade) && storedGrade > 0) {
          final_grade = storedGrade
        } else {
          try {
            const qz = await C.from('quizzes').select('id').eq('course_id', cert.course_id)
            const qids = ((qz.data as unknown as { id: string }[]) || []).map((q) => q.id)
            if (qids.length) {
              const at = await C.from('quiz_attempts').select('quiz_id, score').eq('user_id', cert.user_id).in('quiz_id', qids)
              const best = new Map<string, number>()
              for (const a of ((at.data as unknown as { quiz_id: string; score: number }[]) || [])) {
                const s = Number(a.score || 0)
                if (!best.has(a.quiz_id) || s > (best.get(a.quiz_id) || 0)) best.set(a.quiz_id, s)
              }
              if (best.size) final_grade = Math.round((Array.from(best.values()).reduce((s, v) => s + v, 0) / best.size) * 10) / 10
            }
          } catch { /* nota é best-effort — nunca derruba a verificação */ }
        }
      }
    }
    // v2.100: formador (assinatura) + direção (assinatura/carimbo)
    const [ir, teamR] = await Promise.all([
      course?.instructor_id
        ? C.from('profiles').select('full_name').eq('id', course.instructor_id).maybeSingle()
        : Promise.resolve({ data: null } as { data: unknown }),
      teamQuery(),
    ])
    const instructor = (ir.data as unknown as { full_name: string } | null)?.full_name || null
    return {
      serial: cert.serial,
      issued_at: cert.issued_at,
      student: (pr.data as unknown as { full_name: string } | null)?.full_name || '—',
      // v2.126: título ao vivo → SNAPSHOT da emissão → '—' (regra: certificado
      // sem nome de curso quando o curso é apagado depois da emissão)
      course: course?.title || snap(cert) || '—',
      course_slug: course?.slug || null,
      kind: 'course',
      category: catName,
      // v2.116.3: motivo ESCOLHIDO pelo admin/formador (PDF e HTML usam)
      certificate_motif: course?.certificate_motif || null,
      workload,
      final_grade,
      instructor,
      signatory: pickSignatory((teamR.data as unknown as unknown[]) || []),
    }
  } catch { return null }
}
