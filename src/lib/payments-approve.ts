// Carsai Academy — v2.18: aprovação automática de pagamentos (server-side)
// Partilhado entre /api/payments/confirm e /api/payments/webhook/[provider].
// v2.23: pagamentos com prem_plan activam a assinatura Premium.
// v2.26: Premium já não desbloqueia todos os cursos — cria um prem_grant com
//        quota de cursos à escolha + cupão gerado automaticamente + estado VIP.
// v2.31: benefícios ajustados pelregra — 1 curso à escolha + cupão com 5 usos
//        a 50% de desconto; repartição de receitas (comissões) no earnings_ledger:
//        independentes 20% (verificado) / 25% (não verificado); membros de
//        instituição: plataforma 10% (+5% se não verificado) · instituição 10%.
import 'server-only'
import { db } from '@/lib/server-db'
import { notifyDataEvent } from '@/lib/mailer'
// v2.99 emitia anúncio no Discord com o nome do estudante em cada certificado;
// v2.101 (regra): o Discord deixa de receber eventos INDIVIDUAIS — só notícias
// públicas. A notificação IN-APP do estudante mantém-se (isso é interno).

type Row = Record<string, unknown>

const PREM_MONTHS: Record<string, number> = { monthly: 1, yearly: 12 }

function premMonths(plan: string): number {
  return PREM_MONTHS[plan] || 0
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** código de cupão legível: PREM-AB12-CD34 */
function genCouponCode(): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (n: number) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
  return `PREM-${pick(4)}-${pick(4)}`
}

/** v2.26 (ajustado em v2.31): benefícios da assinatura — 1 curso à escolha +
 *  cupão com 5 usos a 50% de desconto (configurável) + VIP cosmético.
 *  Valores lidos de site_settings: prem_quota_courses / prem_coupon_uses /
 *  prem_coupon_discount (padrão 1 / 5 / 50 — pedido do produto). */
export async function grantPremium(userId: string, plan: string, paymentId?: string | null): Promise<boolean> {
  const months = premMonths(plan)
  if (!months) return false
  const client = db()

  // configuração dos benefícios (padrão dregra: 1 curso · cupão 5 usos · 50%)
  let quota = 1
  let couponUses = 5
  let discountPct = 50
  try {
    const s = await client.from('site_settings').select('key, value').in('key', ['prem_quota_courses', 'prem_coupon_uses', 'prem_coupon_discount'])
    for (const row of (s.data || []) as { key: string; value: unknown }[]) {
      const n = Number(row.value)
      if (!isNaN(n) && n > 0) {
        if (row.key === 'prem_quota_courses') quota = Math.round(n)
        if (row.key === 'prem_coupon_uses') couponUses = Math.round(n)
        if (row.key === 'prem_coupon_discount') discountPct = Math.min(100, Math.round(n))
      }
    }
  } catch { /* usa os padrão */ }

  const until = new Date()
  until.setMonth(until.getMonth() + months)
  const validUntil = new Date(until)

  // 1) cupão automático (50% por omissão, usos limitados, válido durante a assinatura)
  let code: string | null = null
  try {
    for (let attempt = 0; attempt < 3 && !code; attempt++) {
      const candidate = genCouponCode()
      const dup = await client.from('coupons').select('id').eq('code', candidate).maybeSingle()
      if (dup.data) continue // colisão improvável — tenta outro
      const ins = await client.from('coupons').insert({
        code: candidate, discount_percent: discountPct, max_uses: couponUses, uses: 0,
        valid_until: validUntil.toISOString(), status: 1,
      } as never)
      if (!ins.error) code = candidate
    }
  } catch { code = null }

  // 2) grant com quota + cupão
  try {
    await client.from('prem_grants').insert({
      user_id: userId,
      payment_id: paymentId || null,
      plan,
      course_quota: quota,
      courses_used: 0,
      coupon_code: code,
      coupon_uses_total: code ? couponUses : 0,
      coupon_uses_left: code ? couponUses : 0,
      status: 'active',
      expires_at: until.toISOString(),
    } as never)
  } catch { /* grant é o benefício principal — falha não deve parar o VIP */ }

  // 3) estado VIP (cosméticos/emblema) marcado como assinatura — a loja usa 'shop'
  const pr = await client.from('profiles').select('vip_until').eq('id', userId).maybeSingle()
  const cur = (pr.data as unknown as { vip_until?: string | null } | null)?.vip_until
  const base = cur && new Date(cur).getTime() > Date.now() ? new Date(cur) : new Date()
  const vipUntil = new Date(base)
  vipUntil.setMonth(vipUntil.getMonth() + months)
  await client.from('profiles').update({ vip_until: vipUntil.toISOString(), vip_source: 'premium' } as never).eq('id', userId)

  // notificação in-app (com e-mail/push quando activos)
  client.from('notifications').insert({
    user_id: userId,
    title: 'Premium activo',
    message: `Assinatura Premium activa até ${until.toLocaleDateString('pt-PT')}. Tens ${quota} curso${quota === 1 ? '' : 's'} à escolha${code ? ` e o cupão ${code} (${couponUses} usos, -${discountPct}%)` : ''}.`,
    type: 'success',
    link: 'premium',
  } as never).then(() => {}, () => {})
  return true
}

/** v2.26: garante que um pagamento premium aprovado cria o grant (idempotente na coluna prem_plan). */
export async function ensureVipForPayment(paymentId: string): Promise<void> {
  try {
    const pr = await db().from('payments').select('user_id, prem_plan, status').eq('id', paymentId).maybeSingle()
    const pay = pr.data as unknown as { user_id: string; prem_plan: string | null; status: string } | null
    if (pay?.prem_plan && pay.status === 'approved') await grantPremium(pay.user_id, pay.prem_plan, paymentId)
  } catch { /* silencioso */ }
}

// ══════════════════════════════════════════════════════════════
// v2.33 — Certificados com taxa (250 MT por omissão)
//   A emissão passa a SERVIDOR-side: a política RLS "cert_admin"
//   bloqueava o INSERT client-side (os certificados automáticos
//   antigos nunca chegaram a ser criados). O certificado é emitido
//   quando o pagamento da taxa é aprovado — ou logo que o curso é
//   concluído, quando cert_fee = 0.
// ══════════════════════════════════════════════════════════════

/** Taxa do certificado em MT (site_settings cert_fee — 0 = grátis). */
export async function certFeeAmount(): Promise<number> {
  try {
    const r = await db().from('site_settings').select('value').eq('key', 'cert_fee').maybeSingle()
    const n = Number((r.data as Record<string, unknown> | null)?.value)
    return !isNaN(n) && n >= 0 ? n : 250
  } catch { return 250 }
}

/** Serial legível: CARS-XXXXXX-2026-XXXXXX (idêntico ao formato antigo). */
function genCertSerial(courseId: string): string {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (n: number) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
  return `CARS-${courseId.slice(0, 6).toUpperCase()}-${new Date().getFullYear()}-${pick(6)}`
}

/**
 * v2.130 — REGRA DOS TESTES PARA O CERTIFICADO (regra: «se curso tem testes, deve
 * ser obrigatório fazê-los e ter média acima de 8 pontos/valores; se não houver
 * pode solicitar mesmo assim»). As pontuações são percentagens (0–100), por isso
 * «8 valores em 10» = média > 80%. Cursos SEM testes ficam sempre elegíveis.
 */
export const CERT_TEST_MIN_AVG = 80

export interface CertTestRule {
  hasTests: boolean
  met: boolean
  /** média das melhores tentativas, 0–100 (arredondada) */
  avg: number
  /** testes ainda sem nenhuma tentativa */
  missing: number
  total: number
}

/**
 * Verifica a regra dos testes de um curso para um estudante: quando o curso tem
 * testes (quizzes), TODOS têm de ter pelo menos uma tentativa e a média das
 * MELHORES tentativas tem de ficar acima de 80% (8 valores em 10).
 * Erro de BD ⇒ tratado como «sem testes» para nunca bloquear por falha técnica.
 */
export async function courseTestRule(userId: string, courseId: string): Promise<CertTestRule> {
  const none: CertTestRule = { hasTests: false, met: true, avg: 0, missing: 0, total: 0 }
  try {
    const qz = await db().from('quizzes').select('id').eq('course_id', courseId).limit(500)
    const ids = (((qz.data as unknown as { id: string }[]) || [])).map((q) => q.id)
    if (!ids.length) return none
    const at = await db().from('quiz_attempts').select('quiz_id, score').eq('user_id', userId).in('quiz_id', ids).limit(2000)
    const best: Record<string, number> = {}
    for (const a of (((at.data as unknown as { quiz_id: string; score: number }[]) || []))) {
      const s = Number(a.score || 0)
      if (best[a.quiz_id] === undefined || s > best[a.quiz_id]) best[a.quiz_id] = s
    }
    const vals = ids.map((id) => best[id]).filter((v) => typeof v === 'number')
    const avg = vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0
    const missing = ids.filter((id) => best[id] === undefined).length
    return { hasTests: true, met: missing === 0 && avg > CERT_TEST_MIN_AVG, avg: Math.round(avg), missing, total: ids.length }
  } catch { return none }
}

/** Mensagem única (servidor) — a UI mostra o equivalente traduzido. */
export const CERT_TEST_RULE_MSG = 'Este curso tem testes: faz TODOS os testes com média acima de 80% (8 valores em 10) para receber o certificado'

// ══════════════════════════════════════════════════════════════
// v2.136 (AA — roadmap): NOTA FINAL PONDERADA POR TIPO DE TESTE
// A média simples (courseTestRule) decide a ELEGIBILIDADE; a nota que fica
// no certificado é PONDERADA: exercício da aula ×1, periódico ×2, final ×3
// (um «final» pesa tanto como três exercícios — reflecte o peso real de cada
// avaliação no percurso). Falta de coluna/BD antiga nunca bloqueia a emissão.
// ══════════════════════════════════════════════════════════════
export const CERT_GRADE_WEIGHTS: Record<string, number> = { exercise: 1, periodic: 2, final: 3 }

/** Média ponderada das MELHORES tentativas do curso (0–100, 1 decimal).
 *  Devolve null quando o curso não tem testes (nada a ponderar) ou em erro —
 *  a emissão do certificado nunca deve falhar por causa da nota. */
export async function weightedCourseGrade(userId: string, courseId: string): Promise<number | null> {
  try {
    const qz = await db().from('quizzes').select('id, kind').eq('course_id', courseId).limit(500)
    const rows = ((qz.data as unknown as { id: string; kind?: string }[]) || [])
    if (!rows.length) return null
    const at = await db().from('quiz_attempts').select('quiz_id, score').eq('user_id', userId).in('quiz_id', rows.map((q) => q.id)).limit(2000)
    const best: Record<string, number> = {}
    for (const a of (((at.data as unknown as { quiz_id: string; score: number }[]) || []))) {
      const s = Number(a.score || 0)
      if (best[a.quiz_id] === undefined || s > best[a.quiz_id]) best[a.quiz_id] = s
    }
    let sum = 0, wsum = 0
    for (const q of rows) {
      const s = best[q.id]
      if (typeof s !== 'number') continue // teste sem tentativa não pontua (regra dos testes já exige todas)
      const w = CERT_GRADE_WEIGHTS[String(q.kind || 'exercise')] || 1
      sum += s * w
      wsum += w
    }
    if (!wsum) return null
    return Math.round((sum / wsum) * 10) / 10
  } catch { return null }
}

/** Emite o certificado de um estudante num curso concluído (idempotente). */
export async function issueCertificate(userId: string, courseId: string): Promise<{ ok: boolean; already?: boolean; serial?: string; error?: string }> {
  const client = db()
  try {
    const ex = await client.from('certificates').select('serial').eq('user_id', userId).eq('course_id', courseId).maybeSingle()
    const existing = ex.data as unknown as { serial: string } | null
    if (existing) return { ok: true, already: true, serial: existing.serial }
  } catch { /* continua — tabela pode estar em falta */ }
  const serial = genCertSerial(courseId)
  // v2.126: SNAPSHOT do título na emissão — apagar o curso depois já não apaga
  // o nome do certificado (regra: «sem nome de curso»). Sem a coluna na BD ao
  // vivo (schema antigo), o insert repete sem ela — nunca bloqueia a emissão.
  let title: string | null = null
  try {
    const t = await client.from('courses').select('title').eq('id', courseId).maybeSingle()
    title = (t.data as unknown as { title?: string } | null)?.title || null
  } catch { /* sem título */ }
  let ins = title
    ? await client.from('certificates').insert({ user_id: userId, course_id: courseId, serial, course_title: title } as never)
    : await client.from('certificates').insert({ user_id: userId, course_id: courseId, serial } as never)
  if (ins.error && title) {
    ins = await client.from('certificates').insert({ user_id: userId, course_id: courseId, serial } as never)
  }
  if (ins.error) return { ok: false, error: 'Falha ao emitir certificado' }
  // v2.136 (AA): SNAPSHOT da nota final ponderada (exercise ×1, periodic ×2,
  // final ×3) na emissão — verificação pública, PDF e cartão mostram sempre a
  // nota de quando o certificado saiu. best-effort: BD antiga sem a coluna
  // devolve erro silencioso e a emissão continua.
  try {
    const grade = await weightedCourseGrade(userId, courseId)
    if (grade != null) {
      const upd = await client.from('certificates').update({ final_grade: grade } as never).eq('serial', serial)
      if (upd.error) { /* coluna ausente — certificado fica sem nota */ }
    }
  } catch { /* nota é best-effort */ }
  // notificação in-app + e-mail/push quando activos
  client.from('notifications').insert({
    user_id: userId,
    title: 'Certificado emitido',
    message: 'O teu certificado já está disponível no perfil — secção Certificados.',
    type: 'success',
    link: 'profile',
  } as never).then(() => {}, () => {})
  // v2.101: sem anúncio no Discord — evento INDIVIDUAL (regra: só notícias públicas)
  return { ok: true, serial }
}

/** v2.33: garante a emissão do certificado quando o pagamento da taxa fica aprovado. */
export async function ensureCertificateForPayment(paymentId: string): Promise<void> {
  try {
    const pr = await db().from('payments').select('user_id, course_id, path_id, pay_kind, status').eq('id', paymentId).maybeSingle()
    const pay = pr.data as unknown as { user_id: string; course_id: string | null; path_id: string | null; pay_kind: string | null; status: string } | null
    if (pay?.status === 'approved' && pay.pay_kind === 'certificate') {
      if (pay.course_id) {
        // v2.130: defesa extra — o checkout já bloqueia, mas um pagamento antigo
        // ou webhook não pode emitir certificado a quem não cumpre a regra dos testes
        const rule = await courseTestRule(pay.user_id, pay.course_id).catch(() => ({ hasTests: false, met: true }) as CertTestRule)
        if (rule.met) await issueCertificate(pay.user_id, pay.course_id)
      }
      else if (pay.path_id) await issuePathCertificate(pay.user_id, pay.path_id)
    }
  } catch { /* silencioso */ }
}

// ══════════════════════════════════════════════════════════════
// v2.35 — Certificados de TRILHA (learning path certificates)
//   Ao concluir TODOS os cursos publicados de uma trilha, o
//   estudante pode pedir o certificado da trilha (taxa
//   path_cert_fee em site_settings — 0 = grátis). A emissão é
//   server-side e idempotente, com serial verificação em /verify.
// ══════════════════════════════════════════════════════════════

/** Taxa do certificado de trilha em MT (site_settings path_cert_fee — 0 = grátis). */
export async function pathCertFeeAmount(): Promise<number> {
  try {
    const r = await db().from('site_settings').select('value').eq('key', 'path_cert_fee').maybeSingle()
    const n = Number((r.data as Record<string, unknown> | null)?.value)
    return !isNaN(n) && n >= 0 ? n : 250
  } catch { return 250 }
}

/** Verifica se o estudante concluiu todos os cursos publicados da trilha. */
async function pathCompletionFor(userId: string, pathId: string): Promise<{ ok: boolean; error?: string }> {
  const client = db()
  const pr = await client.from('learning_paths').select('id, status').eq('id', pathId).maybeSingle()
  const path = pr.data as unknown as { id: string; status: string } | null
  if (!path) return { ok: false, error: 'Trilha não encontrada' }
  const items = await client.from('learning_path_items').select('course_id').eq('path_id', pathId).order('position')
  const courseIds = ((items.data as unknown as { course_id: string }[]) || []).map((i) => i.course_id)
  if (!courseIds.length) return { ok: false, error: 'A trilha não tem cursos' }
  const cs = await client.from('courses').select('id').in('id', courseIds).eq('status', 'published')
  const published = ((cs.data as unknown as { id: string }[]) || []).map((c) => c.id)
  if (!published.length) return { ok: false, error: 'A trilha não tem cursos publicados' }
  const enr = await client.from('enrollments').select('course_id, progress, is_completed').eq('student_id', userId).in('course_id', published)
  const rows = (enr.data as unknown as { course_id: string; progress: number; is_completed: boolean }[]) || []
  const missing = published.filter((cid) => {
    const e = rows.find((r) => r.course_id === cid)
    return !e || (Number(e.progress || 0) < 100 && !e.is_completed)
  })
  if (missing.length) return { ok: false, error: 'Completa todos os cursos da trilha para pedir o certificado' }
  return { ok: true }
}

/** Emite o certificado de trilha (idempotente — um por utilizador/trilha). */
export async function issuePathCertificate(userId: string, pathId: string): Promise<{ ok: boolean; already?: boolean; serial?: string; error?: string }> {
  const client = db()
  try {
    const ex = await client.from('path_certificates').select('serial').eq('user_id', userId).eq('path_id', pathId).maybeSingle()
    const existing = ex.data as unknown as { serial: string } | null
    if (existing) return { ok: true, already: true, serial: existing.serial }
  } catch { /* tabela pode estar em falta — continua */ }
  const check = await pathCompletionFor(userId, pathId).catch(() => ({ ok: false, error: 'Trilha indisponível' }))
  if (!check.ok) return { ok: false, error: check.error }
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const pick = (n: number) => Array.from({ length: n }, () => abc[Math.floor(Math.random() * abc.length)]).join('')
  const serial = `CARSP-${pathId.slice(0, 6).toUpperCase()}-${new Date().getFullYear()}-${pick(6)}`
  // v2.126: SNAPSHOT do título da trilha na emissão (mesma defesa dos cursos)
  let title = ''
  try {
    const pr = await client.from('learning_paths').select('title').eq('id', pathId).maybeSingle()
    title = String((pr.data as unknown as { title?: string } | null)?.title || '')
  } catch { /* sem título */ }
  let ins = title
    ? await client.from('path_certificates').insert({ user_id: userId, path_id: pathId, serial, path_title: title } as never)
    : await client.from('path_certificates').insert({ user_id: userId, path_id: pathId, serial } as never)
  if (ins.error && title) {
    ins = await client.from('path_certificates').insert({ user_id: userId, path_id: pathId, serial } as never)
  }
  if (ins.error) return { ok: false, error: 'Falha ao emitir certificado da trilha' }
  // (o título já foi buscado acima para o snapshot — notificação usa-o)
  client.from('notifications').insert({
    user_id: userId,
    title: 'Certificado de trilha emitido',
    message: `Concluíste a trilha${title ? ` "${title}"` : ''} — o certificado já está no perfil, secção Certificados.`,
    type: 'success',
    link: 'student/paths',
  } as never).then(() => {}, () => {})
  // v2.101: sem anúncio no Discord — evento INDIVIDUAL (regra: só notícias públicas)
  return { ok: true, serial }
}

/** Aprova um pagamento de curso e cria a inscrição (idempotente).
 *  v2.26: se o pagamento for de assinatura (prem_plan), cria o grant Premium em vez de inscrever. */
export async function approveCoursePayment(paymentId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const pr = await client.from('payments').select('*').eq('id', paymentId).maybeSingle()
  const pay = pr.data as unknown as (Row & { id: string; user_id: string; course_id: string | null; path_id?: string | null; status: string; prem_plan?: string | null; pay_kind?: string | null; coupon_code?: string | null }) | null
  if (!pay) return { ok: false, error: 'Pagamento não encontrado' }
  if (pay.status === 'approved') return { ok: true, already: true }
  const couponCode = String(pay.coupon_code || '').trim().toUpperCase()

  const upd = await client.from('payments').update({ status: 'approved', note: `${String(pay.note || '')} · Confirmado automaticamente`.trim().slice(0, 300) } as never).eq('id', paymentId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }

  // v2.46: cupão usado — incrementa o contador (era nunca incrementado;
  // só na 1.ª aprovação, o return 'already' acima já devolveu os repetidos)
  if (couponCode) {
    try {
      const c = await client.from('coupons').select('uses').eq('code', couponCode).maybeSingle()
      const uses = Number((c.data as unknown as { uses?: number } | null)?.uses || 0)
      await client.from('coupons').update({ uses: uses + 1 } as never).eq('code', couponCode)
    } catch { /* contador não bloqueia a aprovação */ }
  }

  // v2.26: assinatura Premium — grant com quota/cupão + VIP cosmético (sem inscrição em curso)
  if (pay.prem_plan) {
    await grantPremium(pay.user_id, pay.prem_plan, paymentId)
  } else if (pay.pay_kind === 'certificate') {
    // v2.33: taxa de certificado — emite o certificado (sem inscrição/comissões)
    // v2.35: certificado de TRILHA quando o pagamento traz path_id
    if (pay.course_id) await issueCertificate(pay.user_id, pay.course_id)
    else if (pay.path_id) await issuePathCertificate(pay.user_id, pay.path_id)
  } else if (pay.course_id) {
    // cria a inscrição se ainda não existir (auto-confirmação do fluxo automático)
    try {
      const ex = await client.from('enrollments').select('id').eq('course_id', pay.course_id).eq('student_id', pay.user_id).maybeSingle()
      if (!ex.data) {
        await client.from('enrollments').insert({ course_id: pay.course_id, student_id: pay.user_id, progress: 0, is_completed: false, status: 'active' } as never)
      }
    } catch { /* inscrição não bloqueia aprovação */ }
    // v2.31: repartição de receitas do curso (comissões plataforma/instituição/formador)
    await splitEarningsForPayment(paymentId)
  }

  // v2.22: emite a factura (idempotente — falha não bloqueia a aprovação)
  try {
    await client.rpc('issue_invoice', { p_payment_id: paymentId, p_donation_id: null })
  } catch { /* factura é emitida a seguir no fluxo manual se necessário */ }

  // e-mail de pagamento aprovado (mesmo template do fluxo manual)
  void notifyDataEvent('payments', 'update', { ...pay, status: 'approved' }).catch(() => {})
  return { ok: true }
}

/** Aprova uma doação (idempotente). */
export async function approveDonation(donationId: string): Promise<{ ok: boolean; error?: string; already?: boolean }> {
  const client = db()
  const dr = await client.from('donations').select('*').eq('id', donationId).maybeSingle()
  const don = dr.data as unknown as (Row & { id: string; status: string }) | null
  if (!don) return { ok: false, error: 'Doação não encontrada' }
  if (don.status === 'approved') return { ok: true, already: true }
  const upd = await client.from('donations').update({ status: 'approved' } as never).eq('id', donationId)
  if (upd.error) return { ok: false, error: 'Falha ao aprovar' }
  // v2.22: factura da doação (idempotente)
  try {
    await client.rpc('issue_invoice', { p_payment_id: null, p_donation_id: donationId })
  } catch { /* silencioso */ }
  void notifyDataEvent('donations', 'update', { ...don, status: 'approved' }).catch(() => {})
  return { ok: true }
}

/** v2.22: garante a factura de um pagamento já aprovado (fluxo manual do admin). */
export async function ensureInvoiceForPayment(paymentId: string): Promise<void> {
  try {
    await db().rpc('issue_invoice', { p_payment_id: paymentId, p_donation_id: null })
  } catch { /* silencioso — a factura pode ser emitida mais tarde */ }
}

/** v2.22: garante a factura de uma doação já aprovada (fluxo manual do admin). */
export async function ensureInvoiceForDonation(donationId: string): Promise<void> {
  try {
    await db().rpc('issue_invoice', { p_payment_id: null, p_donation_id: donationId })
  } catch { /* silencioso */ }
}

// ══════════════════════════════════════════════════════════════
// v2.31 — Repartição de receitas (comissões da plataforma)
//
// Regras pedidas pelo requisito (v2.34 — "taxas", não comissões):
//  · Cursos · formador INDEPENDENTE: a plataforma fica com 25% (verificado)
//    ou 30% (não verificado); o formador ganha o resto por inscrição.
//  · Cursos · formador DE INSTITUIÇÃO: taxa total também de 25/30% —
//    plataforma 15% (verificado) / 20% (não verificado) + instituição 10%;
//    o restante (75%/70%) é gerido pela própria instituição, que paga o
//    formador directamente.
//  · MATERIAIS: taxa fixa de 15% para a plataforma — o vendedor fica
//    com 85% (independente ou instituição).
//  · Tudo editável em site_settings (fee_*) pelo admin — os valores abaixo
//    são o fallback quando as chaves não existem.
// ══════════════════════════════════════════════════════════════

/** Contexto de taxas do formador: verificação (KYC) + instituição activa. */
async function splitContextFor(instructorId: string): Promise<{ verified: boolean; institutionId: string | null }> {
  let verified = false
  let institutionId: string | null = null
  try {
    const pr = await db().from('profiles').select('verified').eq('id', instructorId).maybeSingle()
    verified = Boolean((pr.data as Record<string, unknown> | null)?.verified)
  } catch { /* coluna em falta — assume não verificado */ }
  try {
    const mem = await db().from('institution_members').select('institution_id').eq('user_id', instructorId).eq('status', 'active').limit(1)
    institutionId = ((mem.data as unknown as { institution_id: string }[]) || [])[0]?.institution_id || null
  } catch { /* sem instituição */ }
  return { verified, institutionId }
}

/** Fallbacks das taxas (v2.34) — admin pode alterar em Definições. */
export const FEE_DEFAULTS = {
  fee_course_verified: 25,          // curso · independente verificado
  fee_course_unverified: 30,        // curso · independente não verificado
  fee_inst_platform_verified: 15,   // curso · instituição (plataforma, verificado)
  fee_inst_platform_unverified: 20, // curso · instituição (plataforma, não verificado)
  fee_institution: 10,              // curso · quota da instituição
  fee_materials: 15,                // materiais · taxa fixa da plataforma
}

/** Lê as taxas de site_settings (fallback FEE_DEFAULTS). */
export async function feeSettings(): Promise<Record<keyof typeof FEE_DEFAULTS, number>> {
  const out = { ...FEE_DEFAULTS } as Record<keyof typeof FEE_DEFAULTS, number>
  try {
    const r = await db().from('site_settings').select('key, value').in('key', Object.keys(FEE_DEFAULTS))
    for (const row of (r.data || []) as { key: string; value: unknown }[]) {
      const n = Number(row.value)
      if (!isNaN(n) && n >= 0 && n <= 100 && row.key in out) out[row.key as keyof typeof FEE_DEFAULTS] = n
    }
  } catch { /* usa os padrão */ }
  return out
}

/** Percentagens de taxa por tipo de formador e origem — fonte única da verdade (v2.34).
 *  kind 'course' → 25–30% (plataforma + instituição); kind 'material' → 15% fixo. */
export async function feePcts(kind: 'course' | 'material', verified: boolean, hasInstitution: boolean): Promise<{ platform: number; institution: number; instructor: number }> {
  const f = await feeSettings()
  if (kind === 'material') {
    const platform = Math.min(100, Math.round(f.fee_materials))
    return { platform, institution: 0, instructor: Math.max(0, 100 - platform) }
  }
  const platform = hasInstitution
    ? Math.round(verified ? f.fee_inst_platform_verified : f.fee_inst_platform_unverified)
    : Math.round(verified ? f.fee_course_verified : f.fee_course_unverified)
  const institution = hasInstitution ? Math.round(f.fee_institution) : 0
  const instructor = Math.max(0, 100 - platform - institution)
  return { platform, institution, instructor }
}

/** Compat v2.31–v2.33 (síncrona, sem settings): usada só em testes/defaults. */
export function commissionPcts(verified: boolean, hasInstitution: boolean): { platform: number; institution: number; instructor: number } {
  const platform = hasInstitution ? (verified ? 15 : 20) : (verified ? 25 : 30)
  const institution = hasInstitution ? 10 : 0
  const instructor = Math.max(0, 100 - platform - institution)
  return { platform, institution, instructor }
}

/** Insere uma linha idempotente no earnings_ledger. */
async function recordSplit(opts: {
  kind: 'course' | 'material'
  paymentId?: string | null
  purchaseId?: string | null
  courseId?: string | null
  materialId?: string | null
  instructorId: string
  institutionId: string | null
  gross: number
  currency: string
  verified: boolean
}): Promise<void> {
  // v2.34: taxa de cursos 25–30% (plataforma + instituição) · materiais 15% fixo
  const pcts = await feePcts(opts.kind, opts.verified, opts.kind === 'course' && !!opts.institutionId)
  const gross = round2(Number(opts.gross || 0))
  await db().from('earnings_ledger').insert({
    payment_id: opts.paymentId || null,
    purchase_id: opts.purchaseId || null,
    course_id: opts.courseId || null,
    material_id: opts.materialId || null,
    instructor_id: opts.instructorId,
    institution_id: opts.institutionId,
    kind: opts.kind,
    gross_amount: gross,
    currency: opts.currency || 'MZN',
    platform_pct: pcts.platform,
    platform_amount: round2((gross * pcts.platform) / 100),
    institution_pct: pcts.institution,
    institution_amount: round2((gross * pcts.institution) / 100),
    instructor_pct: pcts.instructor,
    instructor_amount: round2((gross * pcts.instructor) / 100),
    verified_at_split: opts.verified,
  } as never)
}

/** v2.31: repartição de uma inscrição paga (chamada na aprovação do pagamento). */
export async function splitEarningsForPayment(paymentId: string): Promise<void> {
  try {
    const client = db()
    const pr = await client.from('payments').select('id, course_id, amount, currency, status, prem_plan').eq('id', paymentId).maybeSingle()
    const pay = pr.data as unknown as (Row & { course_id: string | null; amount: number; currency: string; status: string; prem_plan?: string | null }) | null
    if (!pay || pay.status !== 'approved' || pay.prem_plan || !pay.course_id) return
    const ex = await client.from('earnings_ledger').select('id').eq('payment_id', paymentId).maybeSingle()
    if (ex.data) return // idempotente
    const cr = await client.from('courses').select('id, instructor_id').eq('id', String(pay.course_id)).maybeSingle()
    const course = cr.data as unknown as { id: string; instructor_id: string } | null
    if (!course) return
    const { verified, institutionId } = await splitContextFor(course.instructor_id)
    await recordSplit({
      kind: 'course', paymentId, courseId: course.id, instructorId: course.instructor_id,
      institutionId, gross: Number(pay.amount || 0), currency: String(pay.currency || 'MZN'), verified,
    })
  } catch { /* ledger nunca bloqueia a aprovação */ }
}

/** v2.31: repartição da compra de um material aprovada + aviso ao comprador. */
export async function splitEarningsForMaterialPurchase(purchaseId: string): Promise<void> {
  try {
    const client = db()
    const pr = await client.from('material_purchases').select('id, material_id, buyer_id, amount, currency, status').eq('id', purchaseId).maybeSingle()
    const pur = pr.data as unknown as (Row & { material_id: string; buyer_id: string; amount: number; currency: string; status: string }) | null
    if (!pur || pur.status !== 'approved') return
    const ex = await client.from('earnings_ledger').select('id').eq('purchase_id', purchaseId).maybeSingle()
    if (ex.data) return // idempotente
    const mr = await client.from('materials').select('id, seller_id, institution_id, title').eq('id', String(pur.material_id)).maybeSingle()
    const mat = mr.data as unknown as { id: string; seller_id: string; institution_id: string | null; title: string } | null
    if (!mat) return
    const { verified, institutionId } = await splitContextFor(mat.seller_id)
    await recordSplit({
      kind: 'material', purchaseId, materialId: mat.id, instructorId: mat.seller_id,
      institutionId: institutionId || mat.institution_id || null,
      gross: Number(pur.amount || 0), currency: String(pur.currency || 'MZN'), verified,
    })
    // contador de vendas + notificação ao comprador (descarregamento desbloqueado)
    const cur = await client.from('materials').select('sales_count').eq('id', mat.id).maybeSingle()
    const n = Number((cur.data as Record<string, unknown> | null)?.sales_count || 0)
    await client.from('materials').update({ sales_count: n + 1 } as never).eq('id', mat.id)
    await client.from('notifications').insert({
      user_id: pur.buyer_id,
      title: 'Material aprovado',
      message: `O teu pedido do material "${mat.title}" foi aprovado — já podes descarregar na página de materiais.`,
      type: 'success',
      link: 'student/materials',
    } as never).then(() => {}, () => {})
  } catch { /* silencioso */ }
}
