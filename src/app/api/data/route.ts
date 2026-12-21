// Carsai LMS — API de dados genérica com políticas de acesso por role
// Todas as operações CRUD passam por aqui para garantia de segurança centralizada.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, DbNotConfiguredError, validateCoupon, bestMeritFor } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { notifyDataEvent, getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { awardForMutation } from '@/lib/points'
import { ensureInvoiceForPayment, ensureInvoiceForDonation, ensureVipForPayment, ensureCertificateForPayment, certFeeAmount, issueCertificate, issuePathCertificate, pathCertFeeAmount, splitEarningsForPayment, splitEarningsForMaterialPurchase, courseTestRule, CERT_TEST_RULE_MSG } from '@/lib/payments-approve'
import { withdrawableBalanceFor, minWithdrawalAmount, payoutKindLabel, round2 } from '@/lib/withdrawals'
// v2.90: moderação IA de dúvidas (Q&A) — sinaliza sensível antes de o formador ver
import { moderateQaInsert } from '@/lib/ai-moderate'
// v2.169 (EM): auto-reparação da coluna courses.course_type (1.ª escrita cria-a)
import { healCourseTypeColumn } from '@/lib/sql-heal'
import type { Profile } from '@/lib/types'
import { FORUM_CATEGORIES } from '@/lib/types'
import { validateBinaryPayload } from '@/lib/base64-file'

export const dynamic = 'force-dynamic'

// v2.60 (O-2): 'reorder_modules' — op custom no table 'lessons' para reordenar
// módulos inteiros (move todas as aulas em conjunto, recalcula sort_order)
// v2.61 (Lote P): 'ad_stats'/'ad_report'/'ad_reports_list' (table 'ads') e
// 'copy_enrollments' (table 'enrollments') — ops custom com resposta própria
// v2.62 (Lote Q): 'ad_report_action' — moderação de denúncias (desactivar/
// apagar/ignorar) com auditoria e notificação (in-app + email) ao parceiro
// v2.119: 'revoke_enrollment' (table 'enrollments') — revoga a matrícula e
// apaga TODO o progresso do aluno no curso (dúvidas e anotações incluídas)
type Op = 'select' | 'insert' | 'update' | 'upsert' | 'delete' | 'reorder_modules' | 'ad_stats' | 'ad_report' | 'ad_reports_list' | 'ad_report_action' | 'copy_enrollments' | 'revoke_enrollment' | 'forum_report' | 'qa_report'
type Filter = { op: 'eq' | 'neq' | 'in' | 'gte' | 'lte' | 'like' | 'ilike' | 'or'; col?: string; val: unknown }
interface DataReq {
  op: Op; table: string; filters?: Filter[]; payload?: Record<string, unknown>
  order?: { col: string; ascending?: boolean }; limit?: number; range?: [number, number]
  single?: boolean; count?: boolean
  conflict?: string // v2.76: alvo de conflito do upsert (ex.: 'lesson_id,user_id')
}

// v2.76: alvos de conflito por omissão para upserts — índices únicos que NÃO são a PK.
// Sem isto, o upsert do PostgREST conflige com a PK (id) e tenta INSERT → viola o
// índice único (ex.: lesson_progress_lesson_id_user_id_key ao «Marcar como concluída»).
const UPSERT_CONFLICTS: Record<string, string> = { lesson_progress: 'lesson_id,user_id' }

// Campos permitidos por tabela (sanitização de payload)
const ALLOWED: Record<string, string[]> = {
  profiles: ['id', 'full_name', 'email', 'phone', 'avatar_base64', 'role', 'bio', 'status', 'fcm_token', 'preferences', 'vip_until', 'vip_source', 'equipped_tag_id', 'equipped_frame_id', 'verified', 'verified_at', 'verification_doc', 'username'],
  categories: ['id', 'name', 'slug', 'description', 'icon', 'status'],
  // v2.116.3 (roadmap): certificate_motif — motivo do certificado ESCOLHIDO pelo
  // admin/formador ('' = automático por categoria+título; ids válidos em CERT_MOTIFS)
  // v2.169 (EM): course_type — 'standard' (aulas fixas, sem live) | 'live' (só
  // aulas agendadas); ver live-course.ts
  courses: ['id', 'instructor_id', 'category_id', 'title', 'slug', 'description', 'short_description', 'thumbnail_base64', 'price', 'discount_price', 'currency', 'level', 'language', 'duration', 'is_featured', 'is_free', 'status', 'show_grades_on_verify', 'certificate_motif', 'drip_days', 'course_type'],
  // v2.56 (Y-1): module_name (módulos nas aulas) + is_preview (correcção: a
  // flag da prévia única ficava de fora da lista e era descartada no save)
  lessons: ['id', 'course_id', 'title', 'description', 'lesson_type', 'content', 'video_url', 'pdf_base64', 'quiz_id', 'duration', 'is_free', 'is_preview', 'sort_order', 'status', 'subtitles', 'scheduled_at', 'live_url', 'module_name'],
  // v2.117 (roadmap): kind (exercício/periódico/final) + after_lesson_id — testes
  // ligados ao curso e às aulas; opens_at = duração dos trabalhos («de dia 1 até dia 15»)
  quizzes: ['id', 'lesson_id', 'course_id', 'title', 'passing_score', 'time_limit', 'kind', 'after_lesson_id'],
  quiz_questions: ['id', 'quiz_id', 'question_type', 'question_text', 'options', 'correct_answer', 'points', 'sort_order'],
  quiz_attempts: ['id', 'quiz_id', 'lesson_id', 'user_id', 'answers', 'score', 'status', 'feedback'],
  enrollments: ['id', 'course_id', 'student_id', 'progress', 'is_completed', 'status', 'completed_at'],
  lesson_progress: ['id', 'enrollment_id', 'lesson_id', 'user_id', 'course_id', 'is_completed', 'completed_at', 'time_spent'],
  payments: ['id', 'user_id', 'course_id', 'path_id', 'method', 'reference', 'proof_base64', 'amount', 'currency', 'status', 'note', 'coupon_code', 'prem_plan', 'pay_kind'],
  // v2.23: bolsas por mérito (leitura pública, escrita admin)
  merit_rules: ['id', 'name', 'description', 'kind', 'percent', 'min_points', 'min_streak', 'min_courses', 'scope', 'course_id', 'status', 'starts_at', 'ends_at', 'created_by'],
  // v2.26: benefícios premium (leitura própria/admin, escrita só servidor) e favoritos
  prem_grants: ['id', 'user_id', 'payment_id', 'plan', 'course_quota', 'courses_used', 'coupon_code', 'coupon_uses_total', 'coupon_uses_left', 'status', 'expires_at', 'created_at'],
  course_wishlist: ['id', 'user_id', 'course_id', 'created_at'],
  shop_items: ['id', 'kind', 'name', 'description', 'icon', 'color_from', 'color_to', 'rarity', 'price_points', 'duration_days', 'vip_only', 'is_active', 'shape', 'animation', 'media_url', 'text_color', 'category', 'stock_total', 'limited_until', 'collection', 'gift_trigger'],
  // v2.53 — V-3: pacotes de cosméticos (escrita admin, leitura pública)
  shop_bundles: ['id', 'name', 'description', 'icon', 'item_ids', 'price_points', 'is_active', 'created_at'],
  // v2.50 — S-6: cupões também para trilhas (path_id — desconto no certificado da trilha)
  coupons: ['id', 'code', 'discount_percent', 'max_uses', 'uses', 'valid_until', 'status', 'course_id', 'category_id', 'path_id'],
  // v2.50 — S-1/S-2: Q&A por aula + caderno do estudante (notas privadas)
  lesson_qa: ['id', 'lesson_id', 'course_id', 'user_id', 'question', 'answer', 'answered_by', 'answered_at', 'hidden', 'mod_source', 'mod_reason'],
  lesson_notes: ['id', 'user_id', 'lesson_id', 'course_id', 'content', 'updated_at'],
  // v2.52 — U-3: avaliação rápida por aula (👍/👎 — um voto por utilizador)
  lesson_ratings: ['id', 'lesson_id', 'course_id', 'user_id', 'value', 'created_at', 'updated_at'],
  certificates: ['id', 'user_id', 'course_id', 'serial', 'issued_at'],
  // v2.35: certificados de trilha + relatórios de erro (leitura/gestão admin)
  path_certificates: ['id', 'user_id', 'path_id', 'serial', 'issued_at'],
  error_reports: ['id', 'user_id', 'path', 'message', 'stack', 'user_agent', 'status', 'created_at'],
  reviews: ['id', 'course_id', 'user_id', 'rating', 'comment'],
  posts: ['id', 'author_id', 'title', 'slug', 'excerpt', 'content', 'cover_base64', 'status', 'thumbnail_base64', 'category'],
  comments: ['id', 'post_id', 'user_id', 'body'],
  notifications: ['id', 'user_id', 'title', 'message', 'link', 'type', 'read_at', 'created_by', 'emailed_at', 'pushed_at'],
  conversations: ['id', 'participant1', 'participant2', 'updated_at'],
  // v2.60 (Lote O): citação (reply_to) + anexos (data-URL base64 — sem bucket de storage)
  messages: ['id', 'conversation_id', 'sender_id', 'body', 'read_at', 'reply_to', 'attachment_url', 'attachment_name', 'attachment_type', 'attachment_size'],
  tickets: ['id', 'user_id', 'subject', 'category', 'priority', 'status'],
  ticket_replies: ['id', 'ticket_id', 'user_id', 'body', 'is_admin'],
  activity_logs: ['id', 'user_id', 'user_name', 'action', 'details'],
  // v2.36: rubrica por critérios nos trabalhos
  // v2.117: opens_at — trabalho abre em (janela de entrega: opens_at → due_date)
  assignments: ['id', 'course_id', 'lesson_id', 'title', 'description', 'due_date', 'opens_at', 'rubric'],
  assignment_submissions: ['id', 'assignment_id', 'user_id', 'body', 'file_base64', 'grade', 'feedback', 'rubric_scores', 'status', 'graded_at', 'updated_at'],
  invoices: ['id', 'user_id', 'payment_id', 'donation_id', 'kind', 'number', 'seq', 'amount', 'currency', 'status', 'invoice_meta'],
  site_settings: ['key', 'value'],
  testimonials: ['id', 'user_id', 'name', 'role', 'avatar_base64', 'rating', 'content', 'course_id', 'status'],
  // v2.34: parceiros com conta associada + plano (admin associa no PartnersAdmin)
  partners: ['id', 'name', 'kind', 'logo_base64', 'website', 'description', 'sort_order', 'status', 'user_id', 'plan', 'contact_email'],
  donations: ['id', 'donor_name', 'email', 'amount', 'currency', 'method', 'reference', 'proof_base64', 'message', 'anonymous', 'status'],
  partner_applications: ['id', 'org_name', 'contact_name', 'email', 'phone', 'kind', 'message', 'status'],
  badges: ['id', 'code', 'name', 'description', 'icon', 'points_required', 'auto_award'],
  user_badges: ['id', 'user_id', 'badge_id', 'awarded_at'],
  user_points: ['user_id', 'points', 'points_delta'],
  points_ledger: ['id', 'user_id', 'action', 'ref_id', 'points', 'created_at'],
  question_bank: ['id', 'owner_id', 'category_id', 'difficulty', 'question_type', 'question_text', 'options', 'correct_answer', 'points', 'tags'],
  study_streaks: ['user_id', 'current_streak', 'longest_streak', 'last_study_date'],
  // v2.53 — V-2: meta semanal de estudo (uma linha por estudante)
  study_goals: ['user_id', 'weekly_target', 'updated_at'],
  user_prefs: ['user_id', 'digest_freq', 'ad_report_freq'],
  // v2.17: trilhas de aprendizagem (v2.22: sequential = pré-requisitos rígidos)
  learning_paths: ['id', 'title', 'slug', 'short_description', 'description', 'thumbnail_base64', 'level', 'status', 'is_featured', 'created_by', 'sequential'],
  learning_path_items: ['id', 'path_id', 'course_id', 'position'],
  learning_path_enrollments: ['id', 'path_id', 'user_id', 'enrolled_at'],
  // v2.18: loja e cosméticos (campos avançados na linha v2.26)
  shop_purchases: ['id', 'user_id', 'item_id', 'price_paid', 'created_at'],
  user_cosmetics: ['id', 'user_id', 'item_id', 'equipped', 'created_at'],
  // v2.34: ads com autor e moderação (parceiros submetem, admin aprova)
  // v2.60: format (banner/interstitial/native)
  // v2.62 (Q-3): impressions_goal — meta de impressões da campanha
  // v2.63 (R-3): variants — criativos alternativos para teste A/B
  // (variant_stats NÃO é escrita por clientes — só pelo tracking no servidor)
  // v2.64 (S): segmentação idioma/país + cap da intersticial + A/B multi
  // (ab_weight/winner_variant — o vencedor só o requisito/admin declaram)
  ads: ['id', 'name', 'placement', 'kind', 'format', 'content', 'link_url', 'is_active', 'priority', 'starts_at', 'ends_at', 'impressions', 'clicks', 'impressions_goal', 'created_by', 'status', 'variants', 'target_langs', 'target_countries', 'target_device', 'target_categories', 'frequency_cap', 'ab_weight', 'winner_variant', 'close_after'],
  // v2.68 (W-2): equipa do projecto — leitura pública, escrita só admin
  // v2.150 (BP): user_id — conta associada ao membro (como partners.user_id)
  team_members: ['id', 'name', 'role_title', 'bio', 'photo_base64', 'email', 'website', 'linkedin', 'github', 'x_url', 'instagram', 'user_id', 'sort_order', 'is_active'],
  // v2.38: logotipos de colaboradores (herói) e patrocinadores (rodapé)
  brand_logos: ['id', 'kind', 'name', 'logo_base64', 'link_url', 'sort_order', 'is_active'],
  // v2.91: fórum da comunidade — tópicos e respostas (moderação: pinned/
  // locked/hidden + mod_source/mod_reason; contagem via trigger na BD)
  forum_threads: ['id', 'category', 'author_id', 'title', 'body', 'pinned', 'locked', 'hidden', 'mod_source', 'mod_reason', 'created_at'],
  forum_replies: ['id', 'thread_id', 'author_id', 'body', 'hidden', 'mod_source', 'mod_reason', 'created_at'],
  // v2.31: verificação KYC · instituições · materiais · comissões
  // v2.34: KYC completo — identidade (frente/verso), certificado, CV, foto de passe
  kyc_submissions: ['id', 'user_id', 'full_name', 'doc_type', 'institution_name', 'doc_base64', 'doc_name', 'note', 'status', 'review_note', 'reviewed_by', 'reviewed_at', 'id_type', 'id_number', 'nationality', 'birth_date', 'profession', 'id_front_base64', 'id_front_name', 'id_back_base64', 'id_back_name', 'cert_base64', 'cert_name', 'cv_base64', 'cv_name', 'photo_base64', 'photo_name'],
  institutions: ['id', 'name', 'slug', 'description', 'logo_base64', 'website', 'contact_email', 'owner_id', 'verified', 'status'],
  institution_members: ['id', 'institution_id', 'user_id', 'member_role', 'payout_note', 'status', 'joined_at'],
  materials: ['id', 'seller_id', 'institution_id', 'title', 'description', 'material_type', 'price', 'currency', 'cover_base64', 'file_base64', 'file_name', 'status', 'review_note', 'reviewed_by'],
  material_purchases: ['id', 'material_id', 'buyer_id', 'amount', 'currency', 'method', 'reference', 'proof_base64', 'status', 'note', 'reviewed_at'],
  earnings_ledger: ['id', 'payment_id', 'purchase_id', 'course_id', 'material_id', 'instructor_id', 'institution_id', 'kind', 'gross_amount', 'currency', 'platform_pct', 'platform_amount', 'institution_pct', 'institution_amount', 'instructor_pct', 'instructor_amount', 'verified_at_split'],
  // v2.32: saques — métodos de pagamento do formador + pedidos de saque
  payout_methods: ['id', 'user_id', 'kind', 'mode', 'label', 'holder_name', 'account', 'is_default'],
  withdrawals: ['id', 'user_id', 'amount', 'currency', 'method_id', 'method_kind', 'method_mode', 'method_details', 'status', 'note', 'admin_note', 'reference', 'reviewed_by', 'reviewed_at', 'paid_at'],
}

const SENSITIVE_SETTINGS = ['chatbot_api_key', 'smtp_password', 'smtp_user', 'api_secret', 'push_fcm_key']

// Blobs privados nunca devem viajar numa listagem CRUD genérica. Os fluxos de
// revisão/download usam endpoints autorizados e colunas explícitas.
const HIDDEN_RESPONSE_FIELDS: Record<string, string[]> = {
  kyc_submissions: ['doc_base64', 'id_front_base64', 'id_back_base64', 'cert_base64', 'cv_base64', 'photo_base64'],
  payments: ['proof_base64'],
  donations: ['proof_base64'],
  material_purchases: ['proof_base64'],
  materials: ['file_base64'],
  assignment_submissions: ['file_base64'],
  lessons: ['pdf_base64'],
  messages: ['attachment_url'],
}

function hideSensitiveResponseFields(table: string, rows: Record<string, unknown>[] | null): Record<string, unknown>[] | null {
  if (!rows) return rows
  const fields = HIDDEN_RESPONSE_FIELDS[table]
  if (!fields?.length) return rows
  return rows.map((row) => {
    const clean = { ...row }
    for (const field of fields) delete clean[field]
    return clean
  })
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

async function logActivity(userId: string | null, name: string, action: string, details: string) {
  try {
    db().from('activity_logs').insert({ user_id: userId, user_name: name, action, details, created_at: new Date().toISOString() } as never).then(() => {})
  } catch { /* ignore */ }
}

// ── v2.145 (BC): registos de actividade COMPLETOS ───────────────────────────
// PT: toda a mutação importante executada pela rota genérica fica registada em
//     activity_logs (CRUD de cursos, aulas, testes, inscrições, pagamentos,
//     certificados, utilizadores, configurações, …). Tabelas de ALTA
//     frequência (heartbeat de aula, mensagens, leituras de notificações,
//     streaks, votos) ficam FORA — têm registos próprios noutros sítios e
//     inundariam a auditoria. O detalhe mostra a identidade da linha (título/
//     nome/serial) e, nas edições, os campos alterados.
// EN: every important mutation through the generic route lands in
//     activity_logs; high-frequency tables are excluded by design.
const LOG_IDENTITY_COLS = ['title', 'name', 'full_name', 'subject', 'code', 'serial', 'question', 'slug', 'donor_name']
/** Tabelas cujas mutações GENERICAS ficam registadas (as custom ops já registam as suas). */
const LOG_TABLES = new Set([
  'courses', 'lessons', 'quizzes', 'quiz_questions', 'assignments', 'enrollments',
  'payments', 'certificates', 'path_certificates', 'profiles', 'categories',
  'coupons', 'shop_items', 'shop_bundles', 'merit_rules', 'posts', 'comments',
  'reviews', 'testimonials', 'partners', 'donations', 'partner_applications',
  'badges', 'user_badges', 'ads', 'materials', 'material_purchases',
  'learning_paths', 'learning_path_items', 'learning_path_enrollments',
  'site_settings', 'team_members', 'kyc_submissions', 'institution_members',
  'withdrawals', 'invoices', 'error_reports', 'tickets', 'ticket_replies', 'lesson_qa',
])
/** Identidade curta da linha para o detalhe (primeiro campo de identidade presente). */
function logIdentity(row: Record<string, unknown> | null | undefined): string {
  if (!row) return ''
  for (const c of LOG_IDENTITY_COLS) {
    const v = row[c]
    if (v != null && String(v).trim()) return String(v).trim().slice(0, 80)
  }
  return row.id ? `#${String(row.id).slice(0, 8)}` : ''
}
const LOG_OP_LABEL: Record<string, string> = { insert: 'criado', update: 'actualizado', upsert: 'guardado', delete: 'eliminado' }

/** Registo automático de mutação — chamar APÓS uma escrita bem sucedida. */
function logMutation(
  table: string, op: 'insert' | 'update' | 'upsert' | 'delete',
  row: Record<string, unknown> | null, prev: Record<string, unknown> | null | undefined,
  user: Profile | null, uid: string | null,
) {
  try {
    if (!LOG_TABLES.has(table)) return
    const label = LOG_OP_LABEL[op] || op
    const ident = logIdentity(row || prev)
    let details = ident ? `${ident}` : ''
    if (op === 'update' || op === 'upsert') {
      // transição de estado relevante (aprovações, publicações, suspensões…)
      const st = row?.status ?? row?.state
      const prevSt = prev?.status ?? prev?.state
      if (st != null && String(st) !== String(prevSt ?? '')) {
        details = `${details ? `${details} — ` : ''}${String(prevSt || '—')} → ${String(st)}`
      } else if (prev && row) {
        // campos alterados (máx. 6) — dá contexto sem guardar o conteúdo inteiro
        const changed = Object.keys(row)
          .filter((k) => k !== 'id' && k !== 'updated_at' && k in prev && JSON.stringify(row[k]) !== JSON.stringify(prev[k]))
          .slice(0, 6)
        if (changed.length) details = `${details ? `${details} — ` : ''}campos: ${changed.join(', ')}`
      }
    }
    logActivity(uid, user?.full_name || '', `${table}.${label}`, details.slice(0, 240))
  } catch { /* auditoria nunca bloqueia a operação */ }
}

async function isCourseOwner(user: Profile | null, courseId: unknown): Promise<boolean> {
  if (!user) return false
  const { data } = await db().from('courses').select('instructor_id').eq('id', String(courseId)).maybeSingle()
  return !!data && (data as Record<string, unknown>).instructor_id === user.id
}

// ── v2.32: saques — saldo levantável e mínimo partilhados em src/lib/withdrawals.ts

// ── v2.7: slug garantido para conteúdo público (páginas SSR /c/[slug]) ──
function slugifyText(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
}

const SLUG_TABLES = new Set(['courses', 'posts', 'categories', 'learning_paths'])

// ── v2.50 — S-1: notificações do Q&A por aula (best-effort) ──
async function qaNotifyInstructor(courseId: string, lessonId: string, studentId: string, studentName: string, question: string) {
  try {
    const { data: c } = await db().from('courses').select('instructor_id, title').eq('id', courseId).maybeSingle()
    const course = (c || null) as Record<string, unknown> | null
    const instructor = String(course?.instructor_id || '')
    if (!instructor || instructor === studentId) return
    let lessonTitle = ''
    try {
      const { data: l } = await db().from('lessons').select('title').eq('id', lessonId).maybeSingle()
      lessonTitle = String((l as Record<string, unknown> | null)?.title || '')
    } catch { /* opcional */ }
    await db().from('notifications').insert({
      user_id: instructor, title: 'Nova dúvida numa aula',
      message: `${studentName} perguntou${lessonTitle ? ` em “${lessonTitle}”` : ''}: ${question.slice(0, 140)}`,
      link: `/instructor/lessons?course=${courseId}&lesson=${lessonId}`, type: 'info', created_by: studentId,
      created_at: new Date().toISOString(),
    } as never)
  } catch { /* best-effort — nunca bloqueia a pergunta */ }
}

async function qaNotifyStudent(studentId: string, courseId: string, lessonId: string, instructorName: string) {
  try {
    if (!studentId) return
    let lessonTitle = ''
    try {
      const { data: l } = await db().from('lessons').select('title').eq('id', lessonId).maybeSingle()
      lessonTitle = String((l as Record<string, unknown> | null)?.title || '')
    } catch { /* opcional */ }
    await db().from('notifications').insert({
      user_id: studentId, title: 'A tua dúvida tem resposta',
      message: `${instructorName} respondeu${lessonTitle ? ` à dúvida em “${lessonTitle}”` : ' à tua dúvida'}. Abre a aula para leres a resposta.`,
      link: `/student/learn?course=${courseId}&l=${lessonId}`, type: 'success',
      created_at: new Date().toISOString(),
    } as never)
  } catch { /* best-effort — nunca bloqueia a resposta */ }
}

/** Gera/normaliza slug e garante unicidade (sufixo -2, -3, …). */
async function ensureUniqueSlug(T: string, desired: string, sourceTitle: string, excludeId: string | null): Promise<string> {
  const prefix = T === 'courses' ? 'curso' : T === 'posts' ? 'post' : T === 'learning_paths' ? 'trilha' : T === 'institutions' ? 'instituicao' : 'cat'
  let slug = slugifyText(desired || sourceTitle)
  if (!slug) slug = `${prefix}-${Date.now().toString(36)}`
  let candidate = slug
  for (let i = 1; ; i++) {
    let q = db().from(T).select('id').eq('slug', candidate).limit(1)
    if (excludeId) q = q.neq('id', excludeId)
    const { data } = await q.maybeSingle()
    if (!data) return candidate
    candidate = `${slug}-${i + 1}`
  }
}

// ── v2.75: escrita tolerante a colunas em falta na BD (PGRST204) ──────
// Se o payload inclui uma coluna que ainda não existe na tabela (ex.:
// lessons.subtitles antes de correr «Reparar schema»), o PostgREST devolve
// "Could not find the 'x' column of 't' in the schema cache" e a operação
// falha. Em vez de bloquear o utilizador, repete a escrita SEM essa coluna
// (aviso no log; o payload original nunca é mutado). Depois de aplicar o
// schema, o campo volta a ser gravado normalmente.
const COL_MISSING_RE = /Could not find the ['"](\w+)['"] column/
const COL_MISSING_PG_RE = /column ["']?(\w+)["']? of relation ["']?\w+["']? does not exist/
async function tolerantWrite(
  label: string,
  payload: Record<string, unknown> | undefined,
  run: (p: Record<string, unknown> | undefined) => Promise<{ error: { message: string } | null; data: unknown }>,
): Promise<{ error: { message: string } | null; data: unknown }> {
  let pay = payload
  let last: { error: { message: string } | null; data: unknown } | null = null
  for (let i = 0; i < 5; i++) {
    const res = await run(pay)
    if (!res.error) return res
    last = res
    const m = COL_MISSING_RE.exec(res.error.message) || COL_MISSING_PG_RE.exec(res.error.message)
    if (!m || !pay || !(m[1] in pay)) return res
    // v2.169 (EM): a coluna courses.course_type AUTO-CRIA-SE na 1.ª escrita que a
    // usa (pg directo/Management API — mesmas vias do editor SQL). Assim a
    // separação padrão/ao vivo funciona logo no deploy, sem esperar pelo
    // «Reparar schema»; se a criação falhar, segue a degradação suave de sempre.
    if (label === 'courses' && m[1] === 'course_type') {
      if (await healCourseTypeColumn()) continue // coluna criada — repete COM ela
    }
    console.warn(`[data] ${label}: coluna "${m[1]}" não existe na BD — gravando sem ela (aplica «Reparar schema» para a criar)`)
    const rest: Record<string, unknown> = { ...pay }
    delete rest[m[1]]
    pay = rest
    if (!Object.keys(pay).length) return last
  }
  return last as { error: { message: string } | null; data: unknown }
}

// ── v2.39: menções @username em mensagens directas ────────────
// Analisa o corpo da mensagem, resolve usernames e notifica os mencionados
// que sejam participantes da conversa (best-effort — nunca falha o insert).
async function dmMentionNotify(conversationId: string, bodyText: string, senderId: string, senderName: string) {
  try {
    const names = [...new Set(
      [...bodyText.matchAll(/@([a-z0-9_-]{3,24})/gi)].map((m) => m[1].toLowerCase()),
    )]
    if (!names.length) return
    const { data: conv } = await db().from('conversations').select('participant1, participant2').eq('id', conversationId).maybeSingle()
    const c = conv as Record<string, unknown> | null
    if (!c) return
    const participants = [String(c.participant1), String(c.participant2)]
    const { data: ment } = await db().from('profiles').select('id, username').in('username', names)
    for (const m of ((ment || []) as Record<string, unknown>[])) {
      const mid = String(m.id)
      if (mid === senderId || !participants.includes(mid)) continue
      await db().from('notifications').insert({
        user_id: mid, title: 'Menção numa conversa',
        message: `${senderName} mencionou-te numa mensagem directa.`,
        link: `/student/messages?c=${conversationId}`, type: 'mention', created_by: senderId,
        created_at: new Date().toISOString(),
      } as never)
    }
  } catch { /* best-effort */ }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'data', 300, 60_000)
  if (limited) return limited
  try {
    return await handleData(req)
  } catch (e) {
    if (e instanceof DbNotConfiguredError) {
      const body = await req.json().catch(() => ({ op: 'select' }))
      if ((body as { op?: string })?.op === 'select') {
        return NextResponse.json({ data: [], count: 0, notConfigured: true })
      }
      return NextResponse.json({ error: 'Base de dados não configurada — executa o assistente de instalação (/wizard)' }, { status: 503 })
    }
    throw e
  }
}

/** v2.43: recálculo SERVER-SIDE do progresso da inscrição — chamado quando uma
 *  aula é marcada como concluída. Antes o cliente tentava actualizar
 *  enrollments directamente e o guard da API negava ("Sem permissão"), o erro
 *  aparecia ao estudante e o progresso ficava a 0% em todo o lado. */
async function recalcEnrollmentProgress(client: ReturnType<typeof db>, userId: string, courseId: string) {
  try {
    if (!userId || !courseId) return
    const [ls, prog, enr, crs] = await Promise.all([
      // v2.161 (DV): aulas ao vivo FORA do total — a agenda ao vivo é acessada
      // de forma independente (página própria) e já não conta para o progresso,
      // os 100% nem a regra do certificado; sem isto o 100% ficava inatingível.
      // v2.169 (EM): EXCEPTO em cursos do tipo «live» — aí TODAS as aulas são
      // sessões agendadas e contam para o progresso/certificado.
      client.from('lessons').select('id, lesson_type').eq('course_id', courseId),
      client.from('lesson_progress').select('lesson_id, is_completed').eq('user_id', userId).eq('course_id', courseId),
      client.from('enrollments').select('id').eq('student_id', userId).eq('course_id', courseId).maybeSingle(),
      client.from('courses').select('course_type').eq('id', courseId).maybeSingle(),
    ])
    const ctype = String((crs.data as unknown as { course_type?: string } | null)?.course_type || 'standard')
    const lessonRows = (((ls.data as unknown as { id: string; lesson_type?: string }[]) || []))
    const total = ctype === 'live'
      ? lessonRows.length
      : lessonRows.filter((l) => String(l.lesson_type || '') !== 'live').length
    const done = (((prog.data as unknown as { lesson_id: string; is_completed: boolean }[]) || []))
      .filter((p) => p.is_completed).length
    const pct = total ? Math.round((done / total) * 100) : 0
    const e = enr.data as unknown as { id: string } | null
    if (!e) return
    await client.from('enrollments').update({
      progress: pct,
      is_completed: pct >= 100,
      status: pct >= 100 ? 'completed' : 'active',
      completed_at: pct >= 100 ? new Date().toISOString() : null,
    } as never).eq('id', e.id)
  } catch { /* tolerante — nunca bloqueia a conclusão da aula */ }
}

async function handleData(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as DataReq | null
  if (!body?.op || !body?.table) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 })
  const user = await getSessionUser()
  const role = user?.role || 'guest'
  const isAdmin = role === 'admin'
  const isStaff = isAdmin || role === 'instructor'
  const uid = user?.id || null
  const T = body.table

  if (!ALLOWED[T]) return NextResponse.json({ error: 'Tabela não permitida' }, { status: 403 })
  const filters: Filter[] = Array.isArray(body.filters) ? body.filters : []
  let payload = body.payload ? Object.fromEntries(Object.entries(body.payload).filter(([k]) => ALLOWED[T].includes(k))) : undefined
  if (payload && (body.op === 'insert' || body.op === 'update' || body.op === 'upsert')) {
    const binary = validateBinaryPayload(payload)
    if (!binary.ok) return NextResponse.json({ error: binary.error }, { status: binary.status })
  }

  // ── Políticas por tabela ──────────────────────────────────────
  const deny = (msg: string) => NextResponse.json({ error: msg }, { status: 403 })

  // v2.34: autoridade de PARCEIRO — linha em partners associada à conta (status active)
  const partnerRowFor = async (): Promise<Record<string, unknown> | null> => {
    if (!uid) return null
    try {
      const r = await db().from('partners').select('id, plan, name, status').eq('user_id', uid).eq('status', 'active').maybeSingle()
      return (r.data as Record<string, unknown> | null) || null
    } catch { return null }
  }
  // v2.34: autoridade de INSTITUIÇÃO — dono activo de uma instituição
  const ownedInstitutionFor = async (): Promise<string | null> => {
    if (!uid) return null
    try {
      const r = await db().from('institution_members').select('institution_id').eq('user_id', uid).eq('member_role', 'owner').eq('status', 'active').limit(1)
      return ((r.data as unknown as { institution_id: string }[]) || [])[0]?.institution_id || null
    } catch { return null }
  }

  // v2.86: estado ANTES do update (courses/posts/withdrawals) — permite às notificações
  // detectar transições (ex.: publicado agora, aprovado agora) sem re-notificar
  let prevRow: Record<string, unknown> | null = null

  switch (T) {
    case 'categories':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    // v2.17: trilhas — gestão é do admin; leitura pública (itens idem)
    case 'learning_paths': case 'learning_path_items':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'learning_path_enrollments':
      if (body.op === 'select') {
        if (!isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload && payload.user_id && payload.user_id !== uid && !isAdmin) return deny('Sem permissão')
        if (payload) payload.user_id = uid
      } else if (!isAdmin) return deny('Apenas administradores')
      break
    // v2.18: loja e cosméticos — compra/equipar passa sempre por /api/shop
    // v2.68 (W-2): equipa do projecto — escreve só admin; leitura pública
    case 'team_members':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'shop_items':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'shop_purchases':
      if (body.op === 'select') {
        if (!isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (!isAdmin) return deny('Apenas administradores — compras passam pela Loja')
      break
    case 'user_cosmetics':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores — equipar passa pela Loja')
      break
    case 'ads': {
      // v2.60: tracking de anúncios (impressão/clique) — sessão OPCIONAL
      // (visitantes anónimos também contam); incremento +1 com tecto de
      // sanidade; devolve sempre OK e nunca bloqueia a renderização do anúncio
      // v2.63: ops especiais leem o payload RAW (o `payload` de escrita é
      // filtrado por ALLOWED — ad_id/reason/variant não são colunas e eram
      // descartados, o que rebentava a denúncia e o tracking de variantes)
      const rp = (body.payload || {}) as Record<string, unknown>
      const rawOp = String(body.op)
      if (rawOp === 'ad_impression' || rawOp === 'ad_click') {
        const col = rawOp === 'ad_click' ? 'clicks' : 'impressions'
        const adId = String(filters.find((f) => f.col === 'id')?.val || '')
        if (adId) {
          try {
            const cur = await db().from('ads').select(col).eq('id', adId).maybeSingle()
            const row = cur.data as Record<string, unknown> | null
            if (row && Number(row[col] || 0) < 10_000_000) {
              await db().from('ads').update({ [col]: Number(row[col] || 0) + 1 } as never).eq('id', adId)
            }
            // v2.61 (Lote P-1): série diária — +1 no balde do dia (painel do parceiro)
            const day = new Date().toISOString().slice(0, 10)
            const curD = await db().from('ad_stats_daily').select('impressions, clicks').eq('ad_id', adId).eq('day', day).maybeSingle()
            const drow = curD.data as Record<string, unknown> | null
            if (drow) {
              await db().from('ad_stats_daily').update({
                impressions: Number(drow.impressions || 0) + (col === 'impressions' ? 1 : 0),
                clicks: Number(drow.clicks || 0) + (col === 'clicks' ? 1 : 0),
              } as never).eq('ad_id', adId).eq('day', day)
            } else {
              await db().from('ad_stats_daily').insert({ ad_id: adId, day, impressions: col === 'impressions' ? 1 : 0, clicks: col === 'clicks' ? 1 : 0 } as never)
            }
            // v2.63 (R-3): contagem por variante em ads.variant_stats
            // v2.64 (S-4): A/B MULTI — índices 0..19 (cap de sanidade por variante 10M)
            const vIdx = Math.max(0, Math.min(19, Number(rp.variant ?? 0) || 0))
            const curV = await db().from('ads').select('variant_stats').eq('id', adId).maybeSingle()
            const vstats: Record<string, { imp: number; clk: number }> = { ...(((curV.data as { variant_stats?: Record<string, { imp: number; clk: number }> } | null)?.variant_stats) || {}) }
            const v0 = vstats[String(vIdx)] || { imp: 0, clk: 0 }
            vstats[String(vIdx)] = {
              imp: Math.min(10_000_000, v0.imp + (col === 'impressions' ? 1 : 0)),
              clk: Math.min(10_000_000, v0.clk + (col === 'clicks' ? 1 : 0)),
            }
            await db().from('ads').update({ variant_stats: vstats } as never).eq('id', adId)
          } catch { /* tracking tolerante — falha silenciosa */ }
        }
        return NextResponse.json({ data: null })
      }
      // v2.61 (Lote P-1): estatísticas diárias + CTR — parceiro vê as PRÓPRIAS,
      // admin vê todas; série dos últimos 14 dias + totais dos contadores
      // v2.62 (Lote Q-4): ranking por anúncio + período filtrável (payload.period
      // em dias: 7/30/0=todos) — devolve rows [{id,name,impressions,clicks,ctr}]
      if (rawOp === 'ad_stats') {
        if (!uid) return deny('Sessão necessária')
        const periodDays = Math.max(0, Math.min(365, Number(rp.period ?? 0) || 0))
        let q = db().from('ads').select('id, name, impressions, clicks, impressions_goal, is_active, status, starts_at, ends_at, variant_stats, winner_variant, target_categories')
        if (!isAdmin) {
          const partner = await partnerRowFor()
          if (!partner) return deny('Apenas parceiros e administradores')
          q = q.eq('created_by', uid)
        }
        const rows = (((await q).data as unknown as { id: string; name: string; impressions: number; clicks: number; impressions_goal?: number | null; is_active: boolean; status?: string; starts_at?: string | null; ends_at?: string | null; variant_stats?: Record<string, { imp: number; clk: number }> | null; winner_variant?: number | null; target_categories?: string | null }[]) || [])
        const ids = rows.map((r) => r.id)
        const impressions = rows.reduce((s, r) => s + (Number(r.impressions) || 0), 0)
        const clicks = rows.reduce((s, r) => s + (Number(r.clicks) || 0), 0)
        // ranking por anúncio — com período, usa os baldes diários; sem período
        // (todos), usa os contadores acumulados do próprio anúncio
        const rank: Record<string, { impressions: number; clicks: number }> = {}
        for (const r of rows) rank[r.id] = { impressions: Number(r.impressions) || 0, clicks: Number(r.clicks) || 0 }
        const series: { day: string; impressions: number; clicks: number }[] = []
        if (ids.length) {
          const sinceAll = new Date(Date.now() - 13 * 86_400_000).toISOString().slice(0, 10)
          const sinceRank = periodDays > 0 ? new Date(Date.now() - (periodDays - 1) * 86_400_000).toISOString().slice(0, 10) : null
          if (sinceRank) {
            const daily = await db().from('ad_stats_daily').select('ad_id, day, impressions, clicks').in('ad_id', ids.slice(0, 500)).gte('day', sinceRank)
            for (const r of ((daily.data as unknown as { ad_id: string; impressions: number; clicks: number }[]) || [])) {
              const acc = rank[String(r.ad_id)] || { impressions: 0, clicks: 0 }
              acc.impressions += Number(r.impressions) || 0
              acc.clicks += Number(r.clicks) || 0
              rank[String(r.ad_id)] = acc
            }
          }
          const daily = await db().from('ad_stats_daily').select('day, impressions, clicks').in('ad_id', ids.slice(0, 500)).gte('day', sinceAll)
          const byDay = new Map<string, { impressions: number; clicks: number }>()
          for (const r of ((daily.data as unknown as { day: string; impressions: number; clicks: number }[]) || [])) {
            const k = String(r.day).slice(0, 10)
            const acc = byDay.get(k) || { impressions: 0, clicks: 0 }
            acc.impressions += Number(r.impressions) || 0
            acc.clicks += Number(r.clicks) || 0
            byDay.set(k, acc)
          }
          for (let i = 13; i >= 0; i--) {
            const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10)
            const acc = byDay.get(d) || { impressions: 0, clicks: 0 }
            series.push({ day: d, ...acc })
          }
        }
        const perAd = rows.map((r) => ({
          id: r.id, name: r.name, is_active: !!r.is_active, status: String(r.status || ''),
          starts_at: r.starts_at || null, ends_at: r.ends_at || null,
          impressions_goal: Number(r.impressions_goal || 0) || null,
          // v2.67 (V-2): categorias-alvo visíveis no ranking do parceiro/admin
          target_categories: r.target_categories || null,
          impressions: Number(rank[r.id]?.impressions || 0),
          clicks: Number(rank[r.id]?.clicks || 0),
          ctr: Number(rank[r.id]?.impressions) > 0 ? Math.round((Number(rank[r.id]?.clicks) / Number(rank[r.id]?.impressions)) * 1000) / 10 : 0,
          // v2.63 (R-3): comparação A/B — imp/clk por variante + CTR de cada
          // v2.64 (S-4): até 20 variantes (0 = A, 1 = B, …) + vencedor declarado
          winner_variant: r.winner_variant ?? null,
          variants: r.variant_stats && Object.keys(r.variant_stats).length
            ? Object.entries(r.variant_stats).slice(0, 20).map(([k, v]) => ({
                variant: k, impressions: Number(v?.imp || 0), clicks: Number(v?.clk || 0),
                ctr: Number(v?.imp) > 0 ? Math.round((Number(v?.clk || 0) / Number(v?.imp)) * 1000) / 10 : 0,
              }))
            : [],
        })).sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
        // v2.65 (T-2): relatório mensal do parceiro — payload.month ('YYYY-MM')
        // devolve month { série diária do mês, totais, ranking por anúncio do
        // mês } a partir dos baldes ad_stats_daily; os campos de sempre ficam
        // intactos (o cartão de estatísticas/ranking não muda de comportamento)
        let month: { series: { day: string; impressions: number; clicks: number }[]; totals: { impressions: number; clicks: number; ctr: number }; perAd: { id: string; name: string; impressions: number; clicks: number; ctr: number }[] } | null = null
        const mReq = /^\d{4}-\d{2}$/.test(String(rp.month || '')) ? String(rp.month) : ''
        if (mReq && ids.length) {
          const y = Number(mReq.slice(0, 4)); const mo = Number(mReq.slice(5, 7))
          const start = `${mReq}-01`
          const end = new Date(Date.UTC(y, mo, 0)).toISOString().slice(0, 10) // último dia do mês
          const daily = await db().from('ad_stats_daily').select('ad_id, day, impressions, clicks').in('ad_id', ids.slice(0, 500)).gte('day', start).lte('day', end)
          const mByDay = new Map<string, { impressions: number; clicks: number }>()
          const mByAd = new Map<string, { impressions: number; clicks: number }>()
          for (const r of ((daily.data as unknown as { ad_id: string; day: string; impressions: number; clicks: number }[]) || [])) {
            const k = String(r.day).slice(0, 10)
            const acc = mByDay.get(k) || { impressions: 0, clicks: 0 }
            acc.impressions += Number(r.impressions) || 0; acc.clicks += Number(r.clicks) || 0
            mByDay.set(k, acc)
            const accA = mByAd.get(String(r.ad_id)) || { impressions: 0, clicks: 0 }
            accA.impressions += Number(r.impressions) || 0; accA.clicks += Number(r.clicks) || 0
            mByAd.set(String(r.ad_id), accA)
          }
          const mSeries: { day: string; impressions: number; clicks: number }[] = []
          const dim = new Date(Date.UTC(y, mo, 0)).getUTCDate()
          for (let d = 1; d <= dim; d++) {
            const k = `${mReq}-${String(d).padStart(2, '0')}`
            const acc = mByDay.get(k) || { impressions: 0, clicks: 0 }
            mSeries.push({ day: k, ...acc })
          }
          const mImp = mSeries.reduce((s, x) => s + x.impressions, 0)
          const mClk = mSeries.reduce((s, x) => s + x.clicks, 0)
          month = {
            series: mSeries,
            totals: { impressions: mImp, clicks: mClk, ctr: mImp > 0 ? Math.round((mClk / mImp) * 1000) / 10 : 0 },
            perAd: rows.map((r) => {
              const acc = mByAd.get(String(r.id)) || { impressions: 0, clicks: 0 }
              return { id: r.id, name: r.name, impressions: acc.impressions, clicks: acc.clicks, ctr: acc.impressions > 0 ? Math.round((acc.clicks / acc.impressions) * 1000) / 10 : 0 }
            }).sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks),
          }
        }
        return NextResponse.json({ data: { series, totals: { impressions, clicks, ctr: impressions > 0 ? Math.round((clicks / impressions) * 1000) / 10 : 0 }, ads: ids.length, perAd, period: periodDays, month } })
      }
      // v2.61 (Lote P-5): denúncia de anúncio (estilo AdSense) — sessão opcional
      // v2.63: lê o payload RAW (ad_id/reason/note eram descartados pelo filtro
      // ALLOWED — a denúncia devolvia sempre 400 "ad_id e reason válidos…")
      if (rawOp === 'ad_report') {
        const adId = String(rp.ad_id || '')
        const reason = String(rp.reason || '')
        const note = String(rp.note || '').slice(0, 300)
        if (!adId || !['inappropriate', 'misleading', 'spam', 'other'].includes(reason)) {
          return NextResponse.json({ error: 'ad_id e reason válidos são necessários' }, { status: 400 })
        }
        const exists = await db().from('ads').select('id').eq('id', adId).maybeSingle()
        if (!exists.data) return NextResponse.json({ error: 'Anúncio não encontrado' }, { status: 404 })
        // v2.84: verifica o ERRO do insert — antes devolvia ok:true mesmo
        // quando a escrita falhava (ex.: tabela em falta numa BD sem o schema
        // novo), e o utilizador via «Relatório enviado» sem nada ficar gravado
        const ins = await db().from('ad_reports').insert({ ad_id: adId, reporter_id: uid || null, reason, note: note || null } as never)
        if (ins.error) {
          console.error('ad_report insert falhou:', ins.error.message)
          return NextResponse.json({ error: 'Não foi possível registar a denúncia — verifica se o schema está actualizado (Configurações → Reparar schema)' }, { status: 500 })
        }
        return NextResponse.json({ data: { ok: true } })
      }
      // v2.61: lista de denúncias para moderação (admin)
      // v2.62 (Q-1): enriquecida — estado do anúncio + autor (para acções e
      // notificação do parceiro); ?payload.all=false devolve apenas abertas
      // v2.63 (R-4): filtros por estado e motivo + paginação com contador
      // (payload: { all?, status?: 'open'|'resolved', reason?, page?, page_size? })
      // — devolve { rows, total, page, page_size } em vez de array simples
      if (rawOp === 'ad_reports_list') {
        if (!isAdmin) return deny('Apenas administradores')
        const onlyOpen = payload?.all === false || String(rp.status || '') === 'open'
        const fStatus = String(rp.status || (onlyOpen ? 'open' : '')) // '' = todas
        const fReason = String(rp.reason || '') // '' = todos os motivos
        const pageNum = Math.max(0, Math.min(50, Number(rp.page ?? 0) || 0))
        const pageSize = Math.max(5, Math.min(60, Number(rp.page_size ?? 20) || 20))
        let rq = db().from('ad_reports').select('*', { count: 'exact' }).order('created_at', { ascending: false })
        if (fStatus === 'open' || fStatus === 'resolved') rq = rq.eq('status', fStatus)
        if (['inappropriate', 'misleading', 'spam', 'other'].includes(fReason)) rq = rq.eq('reason', fReason)
        rq = rq.range(pageNum * pageSize, pageNum * pageSize + pageSize - 1)
        const rep = await rq
        const rrows = ((rep.data as unknown as Record<string, unknown>[]) || [])
        const total = Number((rep.count as number | null) ?? rrows.length)
        const adIds = [...new Set(rrows.map((r) => String(r.ad_id)))]
        const adsById: Record<string, Record<string, unknown>> = {}
        if (adIds.length) {
          const nm = await db().from('ads').select('id, name, is_active, status, created_by').in('id', adIds)
          for (const r of ((nm.data as unknown as Record<string, unknown>[]) || [])) adsById[String(r.id)] = r
        }
        return NextResponse.json({ data: { total, page: pageNum, page_size: pageSize, rows: rrows.map((r) => {
          const a = adsById[String(r.ad_id)] || {}
          return { ...r, ad_name: String(a.name || '—'), ad_is_active: a.is_active === true, ad_status: String(a.status || ''), ad_created_by: a.created_by ? String(a.created_by) : null }
        }) } })
      }
      // v2.62 (Lote Q-1): acção de moderação sobre uma denúncia — admin decide:
      // deactivate (desactiva o anúncio), delete (apaga), dismiss (ignora).
      // Registra auditoria (status/action/resolved_*) e notifica o parceiro
      // autor (notificação in-app com dedupe + email best-effort via SMTP).
      if (rawOp === 'ad_report_action') {
        if (!isAdmin) return deny('Apenas administradores')
        // v2.63: payload RAW (report_id/action eram descartados pelo filtro ALLOWED)
        const reportId = String(rp.report_id || '')
        const action = String(rp.action || '')
        if (!reportId || !['deactivate', 'delete', 'dismiss'].includes(action)) {
          return NextResponse.json({ error: 'report_id e action (deactivate|delete|dismiss) são necessários' }, { status: 400 })
        }
        const rep = await db().from('ad_reports').select('*').eq('id', reportId).maybeSingle()
        const report = rep.data as Record<string, unknown> | null
        if (!report) return NextResponse.json({ error: 'Denúncia não encontrada' }, { status: 404 })
        if (String(report.status || 'open') !== 'open') {
          return NextResponse.json({ error: 'Denúncia já resolvida' }, { status: 409 })
        }
        const adId = String(report.ad_id)
        const adCur = await db().from('ads').select('id, name, created_by').eq('id', adId).maybeSingle()
        const ad = adCur.data as Record<string, unknown> | null
        if (!ad) return NextResponse.json({ error: 'Anúncio não encontrado' }, { status: 404 })
        // 1) auditoria — marca a denúncia como resolvida com a acção tomada
        await db().from('ad_reports').update({
          status: 'resolved', action, resolved_at: new Date().toISOString(), resolved_by: uid,
        } as never).eq('id', reportId)
        // 2) acção sobre o anúncio
        if (action === 'deactivate') {
          await db().from('ads').update({ is_active: false } as never).eq('id', adId)
        } else if (action === 'delete') {
          await db().from('ads').delete().eq('id', adId)
        }
        // 3) notificação ao parceiro (in-app, dedupe por denúncia) + email
        const partnerUid = ad.created_by ? String(ad.created_by) : null
        if (partnerUid) {
          const actLabel = action === 'deactivate' ? 'desactivado' : action === 'delete' ? 'apagado' : 'mantido (denúncia ignorada)'
          const title = 'Acção de moderação no teu anúncio'
          const message = `O anúncio “${String(ad.name)}” foi ${actLabel} após análise de uma denúncia${action !== 'dismiss' ? ' e já não é exibido' : ''}. Report n.º ${String(reportId).slice(0, 8)}.`
          try {
            await db().from('notifications').upsert(
              { user_id: partnerUid, title, message, link: 'partner/ads', type: 'ads', dedupe_key: `admod_${reportId}` },
              { onConflict: 'dedupe_key', ignoreDuplicates: true },
            )
          } catch { /* notificação best-effort */ }
          try {
            const cfg = await getSmtpConfig()
            if (isSmtpConfigured(cfg)) {
              const prof = await db().from('profiles').select('email, full_name').eq('id', partnerUid).maybeSingle()
              const pemail = String((prof.data as Record<string, unknown> | null)?.email || '')
              if (pemail) {
                const html = brandedEmail(title, `<p>Olá,</p><p>${message}</p><p>Pode rever os seus anúncios na Área do Parceiro.</p>`, cfg as never)
                void sendMail({ to: pemail, subject: `[Carsai LMS] ${title}`, html }).catch(() => {})
              }
            }
          } catch { /* email best-effort */ }
        }
        return NextResponse.json({ data: { ok: true, action } })
      }
      // v2.34: parceiros gerem os PRÓPRIOS anúncios (com moderação do admin) —
      // submissão fica pending; admin aprova (status approved + is_active)
      if (body.op === 'select') break
      if (isAdmin) break
      if (!uid) return deny('Sessão necessária')
      const partner = await partnerRowFor()
      if (!partner) return deny('Apenas administradores e parceiros')
      if (body.op === 'insert') {
        if (payload) {
          payload.created_by = uid
          payload.status = 'pending'
          payload.is_active = false
        }
        // limite do plano (anúncios activos) — free 1 · basic 5 · premium 15
        const plan = String(partner.plan || 'free')
        const limit = plan === 'premium' ? 15 : plan === 'basic' ? 5 : 1
        const mine = await db().from('ads').select('id, is_active, status').eq('created_by', uid)
        const active = ((mine.data as unknown as Record<string, unknown>[]) || []).filter((a) => a.is_active && a.status === 'approved').length
        if (active >= limit) return deny(`O teu plano (${plan}) permite ${limit} anúncio(s) activo(s) — desactiva um anúncio ou melhora o plano`)
        break
      }
      const adId = String(filters.find((f) => f.col === 'id')?.val || '')
      const adRow = adId ? await db().from('ads').select('created_by, status, is_active').eq('id', adId).maybeSingle() : null
      if (!adRow?.data || (adRow.data as Record<string, unknown>).created_by !== uid) return deny('Sem permissão sobre este anúncio')
      if (body.op === 'update' && payload) {
        // o parceiro controla apenas is_active nos próprios anúncios aprovados;
        // moderação (status/activação inicial), impressões e cliques são do admin
        for (const k of ['status', 'created_by', 'impressions', 'clicks']) delete payload[k]
        if ('is_active' in payload) {
          const row = adRow.data as Record<string, unknown>
          if (payload.is_active === true) {
            if (row.status !== 'approved') return deny('O anúncio ainda não foi aprovado pelo administrador')
            const plan = String(partner.plan || 'free')
            const limit = plan === 'premium' ? 15 : plan === 'basic' ? 5 : 1
            const mine = await db().from('ads').select('id').eq('created_by', uid).eq('is_active', true).eq('status', 'approved')
            const active = ((mine.data as unknown as { id: string }[]) || []).length
            if (active >= limit) return deny(`O teu plano (${plan}) permite ${limit} anúncio(s) activo(s)`)
          }
        }
      }
      break
    }
    case 'courses':
      if (body.op === 'insert') {
        if (!isStaff) return deny('Apenas instrutores e administradores')
        if (!isAdmin && payload) payload.instructor_id = uid
        if (isAdmin && payload && !payload.instructor_id) payload.instructor_id = uid
        // v2.169 (EM): tipo de curso no CREATE — normaliza ('standard' é a omissão)
        if (payload) payload.course_type = payload.course_type === 'live' ? 'live' : 'standard'
        // v2.178 (EM): garante a coluna ANTES da escrita (via RPC exec_sql com a
        // service key) — o formato escolhido chega à BD na 1.ª gravação; sem isto,
        // numa BD sem a coluna, o tipo perdia-se em silêncio e o curso ficava
        // «padrão» mesmo tendo sido criado como «ao vivo»
        await healCourseTypeColumn()
      } else if (body.op === 'update' || body.op === 'delete') {
        const id = filters.find((f) => f.col === 'id')?.val
        if (!isAdmin && !(await isCourseOwner(user, id))) return deny('Sem permissão sobre este curso')
        // v2.133: lê o estado actual ANTES do write — decide o status e alimenta
        // as notificações (prev) para TODOS os updates de cursos
        if (body.op === 'update' && payload && id) {
          try {
            const { data: before } = await db().from('courses').select('status').eq('id', String(id)).maybeSingle()
            prevRow = (before as Record<string, unknown> | null) || null
          } catch { /* best-effort */ }
        }
        // v2.169 (EM): TROCA de tipo de curso — o servidor garante a separação
        // clara: mudar para 'standard' exige ZERO aulas ao vivo; mudar para
        // 'live' exige que não existam aulas não-agendadas. Vale para admin.
        if (body.op === 'update' && payload && payload.course_type !== undefined) {
          const ct = payload.course_type === 'live' ? 'live' : 'standard'
          payload.course_type = ct
          // v2.178 (EM): a TROCA de formato também auto-cria a coluna primeiro —
          // regravar um curso existente como «ao vivo» tem de funcionar à primeira
          await healCourseTypeColumn()
          const cid = filters.find((f) => f.col === 'id')?.val
          if (cid) {
            try {
              const { data: crow } = await db().from('courses').select('course_type').eq('id', String(cid)).maybeSingle()
              const prevType = String((crow as Record<string, unknown> | null)?.course_type || 'standard')
              if (prevType !== ct) {
                const { data: lrows } = await db().from('lessons').select('lesson_type').eq('course_id', String(cid)).limit(1000)
                const types = (((lrows || []) as unknown as { lesson_type?: string }[]).map((l) => String(l.lesson_type || 'video')))
                if (ct === 'standard' && types.some((x) => x === 'live')) return deny('O curso tem aulas ao vivo — apague-as ou agende-as antes de mudar o tipo para padrão')
                if (ct === 'live' && types.some((x) => x !== 'live')) return deny('O curso tem aulas não agendadas — só pode mudar para «ao vivo» sem aulas fixas')
              }
            } catch { /* best-effort — coluna ainda sem migração */ }
          }
        } else if (body.op === 'update' && payload) {
          delete payload.course_type
        }
        if (!isAdmin && payload && 'status' in payload && payload.status === 'published') {
          // v2.133: editar curso JÁ publicado mantém-no publicado (não volta a
          // pendente) — os interessados são avisados da actualização; apenas a
          // PRIMEIRA publicação continua a exigir aprovação do admin → 'pending'
          if (String(prevRow?.status || '') !== 'published') {
            // instrutor submete para aprovação
            payload.status = 'pending'
          }
        }
      }
      break
    case 'lessons': case 'quizzes': case 'quiz_questions': case 'assignments': {
      // ── v2.60 (O-2): reordenar MÓDULOS inteiros ─────────────────
      // payload.course_id + payload.modules = module_name list na NOVA ordem.
      // Aulas sem módulo (null/'') ou com módulo fora da lista ficam SEMPRE no
      // fim. sort_order recalculado em sequência: cada módulo mantém a ordem
      // relativa das suas aulas; re-runs são idempotentes (só grava o que muda).
      if (body.op === 'reorder_modules') {
        const cid = body.payload?.course_id
        const mods = Array.isArray(body.payload?.modules)
          ? (body.payload!.modules as unknown[]).map((m) => String(m ?? '').trim()).filter(Boolean)
          : []
        if (!cid || mods.length === 0) return NextResponse.json({ error: 'course_id e modules necessários' }, { status: 400 })
        if (!isAdmin && !(await isCourseOwner(user, cid))) return deny('Sem permissão sobre este curso')
        const { data: lrows } = await db().from('lessons').select('id, module_name, sort_order').eq('course_id', String(cid)).order('sort_order')
        const list = ((lrows || []) as unknown as { id: string; module_name: string | null; sort_order: number | null }[])
        const rank = new Map<string, number>(mods.map((m, i) => [m, i]))
        const modRank = (m: string | null) => { const k = (m || '').trim(); return k && rank.has(k) ? (rank.get(k) as number) : Number.MAX_SAFE_INTEGER }
        const ordered = [...list].sort((a, b) => modRank(a.module_name) - modRank(b.module_name) || (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
        let moved = 0
        for (const [i, l] of ordered.entries()) {
          const so = i + 1
          if (Number(l.sort_order) !== so) {
            await db().from('lessons').update({ sort_order: so } as never).eq('id', l.id)
            moved++
          }
        }
        return NextResponse.json({ data: { count: moved, lessons: ordered.length, modules: mods.length } })
      }
      // v2.118: PRIVACIDADE das avaliações — o select de quizzes/perguntas para
      // formadores (não-admin) fica restrito aos cursos que ele POSSUI ou nos
      // quais está INSCRITO (formador-estudante continua a usar o player; o
      // formador nunca vê testes de colegas). Admin e estudantes não mudam.
      if (body.op === 'select') {
        if (!isAdmin && isStaff && (T === 'quizzes' || T === 'quiz_questions')) {
          const [owned, enrolled] = await Promise.all([
            db().from('courses').select('id').eq('instructor_id', String(uid)),
            db().from('enrollments').select('course_id').eq('student_id', String(uid)),
          ])
          const allowed = [...new Set([...(((owned.data as unknown as { id: string }[]) || []).map((r) => r.id)), ...(((enrolled.data as unknown as { course_id: string }[]) || []).map((r) => r.course_id))].map((x) => String(x)))]
          if (T === 'quizzes') filters.push({ op: 'in', col: 'course_id', val: allowed })
          else {
            const qrows = allowed.length ? await db().from('quizzes').select('id').in('course_id', allowed) : { data: [] as { id: string }[] }
            filters.push({ op: 'in', col: 'quiz_id', val: ((qrows.data as unknown as { id: string }[]) || []).map((r) => r.id) })
          }
        }
        break
      }
      // v2.28: o curso pode vir directo (course_id) ou por referência — quiz_id,
      // lesson_id ou o próprio id da linha (delete/update por id). Sem esta
      // resolução o formador era bloqueado ao editar perguntas/aulas existentes.
      let courseId: unknown = filters.find((f) => f.col === 'course_id')?.val ?? payload?.course_id
      if (!courseId) {
        const refId = filters.find((f) => f.col === 'quiz_id')?.val ?? payload?.quiz_id
          ?? filters.find((f) => f.col === 'lesson_id')?.val ?? payload?.lesson_id
        if (refId) {
          const { data: qz } = await db().from('quizzes').select('course_id').eq('id', String(refId)).maybeSingle()
          if (qz) courseId = (qz as Record<string, unknown>).course_id
        }
        if (!courseId && (body.op === 'update' || body.op === 'delete')) {
          const rowId = filters.find((f) => f.col === 'id')?.val
          if (rowId) {
            const { data: row } = await db().from(T).select('course_id').eq('id', String(rowId)).maybeSingle()
            if (row) courseId = (row as Record<string, unknown>).course_id
          }
        }
      }
      if (!isAdmin && !(await isCourseOwner(user, courseId))) return deny('Sem permissão sobre este curso')
      // v2.118: o DESTINO também tem de ser do formador — não pode mover/criar
      // um teste ou aula num curso alheio via payload.course_id (o cliente só
      // oferece cursos próprios; isto cobre a API directa)
      if (!isAdmin && payload?.course_id && String(payload.course_id) !== String(courseId ?? '')) {
        if (!(await isCourseOwner(user, payload.course_id))) return deny('Sem permissão sobre o curso de destino')
      }
      // v2.169 (EM): SEPARAÇÃO DOS TIPOS DE CURSO nas aulas — o tipo do curso
      // manda: «standard» recusa lesson_type live (aulas fixas, avance no ritmo);
      // «live» só aceita aulas agendadas (lesson_type live). Nova aula ao vivo
      // TEM de ter data/hora. Vale para admin também — é regra do produto.
      if (T === 'lessons' && (body.op === 'insert' || body.op === 'update') && payload) {
        const cid = String(courseId || payload.course_id || '')
        if (cid) {
          try {
            const { data: crow } = await db().from('courses').select('course_type').eq('id', cid).maybeSingle()
            const ctype = String((crow as Record<string, unknown> | null)?.course_type || 'standard')
            const lt = payload.lesson_type !== undefined && payload.lesson_type !== null ? String(payload.lesson_type) : null
            if (lt === 'live' && ctype === 'standard') {
              return deny('Este curso é padrão (aulas fixas) — não aceita aulas ao vivo')
            }
            if (lt && lt !== 'live' && ctype === 'live') {
              return deny('Curso ao vivo — as aulas são sessões agendadas (tipo «ao vivo»)')
            }
            if (body.op === 'insert' && lt === 'live' && !payload.scheduled_at) {
              return deny('Aula ao vivo precisa de data e hora (agendamento)')
            }
          } catch { /* best-effort — coluna course_type ainda sem migração */ }
        }
      }
      break
    }
    case 'quiz_attempts':
      if (body.op === 'insert') { if (!uid) return deny('Sessão necessária'); if (payload) payload.user_id = uid }
      else if (body.op === 'update') { if (!isStaff) return deny('Sem permissão') }
      break
    case 'enrollments':
      // v2.61 (Lote P-4): copiar matrículas ao duplicar curso (opt-in) — dono de
      // AMBOS os cursos; ignora pares já existentes; progresso inicia a zero
      if (body.op === 'copy_enrollments') {
        const fromC = String(body.payload?.from_course || '')
        const toC = String(body.payload?.to_course || '')
        if (!fromC || !toC || fromC === toC) return NextResponse.json({ error: 'from_course e to_course (distintos) são necessários' }, { status: 400 })
        if (!isAdmin && (!(await isCourseOwner(user, fromC)) || !(await isCourseOwner(user, toC)))) return deny('Sem permissão sobre os cursos')
        const { data: srcRows } = await db().from('enrollments').select('student_id').eq('course_id', fromC)
        const students = [...new Set(((srcRows || []) as unknown as { student_id: string }[]).map((r) => r.student_id))]
        if (!students.length) return NextResponse.json({ data: { count: 0, total: 0 } })
        const { data: dstRows } = await db().from('enrollments').select('student_id').eq('course_id', toC)
        const existing = new Set(((dstRows || []) as unknown as { student_id: string }[]).map((r) => r.student_id))
        const fresh = students.filter((s) => !existing.has(s))
        if (fresh.length) {
          const payloadRows = fresh.map((s) => ({ course_id: toC, student_id: s, progress: 0, is_completed: false, status: 'active' }))
          const { error: insErr } = await db().from('enrollments').insert(payloadRows as never)
          if (insErr) return NextResponse.json({ error: insErr.message }, { status: 400 })
        }
        return NextResponse.json({ data: { count: fresh.length, total: students.length } })
      }
      if (body.op === 'revoke_enrollment') {
        // v2.119: REVOGAR matrícula — admin (ou dono do curso) remove a matrícula
        // do aluno neste curso E TODO o progresso dele: aulas concluídas/tempo,
        // dúvidas (lesson_qa), anotações (lesson_notes), avaliações rápidas,
        // tentativas de testes, submissões de trabalhos e o certificado
        // (regra: «revogar matrícula e todo o progresso, incluindo dúvidas e anotações»)
        const courseId = String(body.payload?.course_id || '')
        const studentId = String(body.payload?.student_id || '')
        if (!courseId || !studentId) return NextResponse.json({ error: 'course_id e student_id são necessários' }, { status: 400 })
        if (!isAdmin && !(await isCourseOwner(user, courseId))) return deny('Sem permissão sobre este curso')
        const counts: Record<string, number> = {}
        // 1) a matrícula em si (se não existir, nada a revogar)
        const { data: enrDel, error: enrErr } = await db().from('enrollments')
          .delete().eq('course_id', courseId).eq('student_id', studentId).select('id')
        if (enrErr) return NextResponse.json({ error: enrErr.message }, { status: 400 })
        counts.enrollments = enrDel?.length || 0
        if (!counts.enrollments) return NextResponse.json({ error: 'Matrícula não encontrada' }, { status: 404 })
        // 2) progresso das aulas (conclusões + tempo de estudo acumulado)
        const { data: progDel } = await db().from('lesson_progress')
          .delete().eq('course_id', courseId).eq('user_id', studentId).select('id')
        counts.lesson_progress = progDel?.length || 0
        // 3) dúvidas · 4) anotações · 5) avaliações rápidas das aulas
        for (const table of ['lesson_qa', 'lesson_notes', 'lesson_ratings'] as const) {
          const { data: rows } = await db().from(table).delete()
            .eq('course_id', courseId).eq('user_id', studentId).select('id')
          counts[table] = rows?.length || 0
        }
        // 6) tentativas de testes do curso
        const { data: quizRows } = await db().from('quizzes').select('id').eq('course_id', courseId)
        const quizIds = ((quizRows || []) as unknown as { id: string }[]).map((r) => String(r.id))
        if (quizIds.length) {
          const { data: attDel } = await db().from('quiz_attempts').delete()
            .eq('user_id', studentId).in('quiz_id', quizIds).select('id')
          counts.quiz_attempts = attDel?.length || 0
        }
        // 7) submissões de trabalhos do curso
        const { data: asgRows } = await db().from('assignments').select('id').eq('course_id', courseId)
        const asgIds = ((asgRows || []) as unknown as { id: string }[]).map((r) => String(r.id))
        if (asgIds.length) {
          const { data: subDel } = await db().from('assignment_submissions').delete()
            .eq('user_id', studentId).in('assignment_id', asgIds).select('id')
          counts.assignment_submissions = subDel?.length || 0
        }
        // 8) certificado do curso (a matrícula deixou de existir — o certificado tb)
        const { data: certDel } = await db().from('certificates').delete()
          .eq('course_id', courseId).eq('user_id', studentId).select('id')
        counts.certificates = certDel?.length || 0
        // v2.120: AVISAR o estudante (regra: «revogação deve avisar estudante») —
        // notificação in-app best-effort no MESMO molde das outras do servidor
        // (qaNotify*); nunca bloqueia a revogação
        try {
          const [cRow, sRow] = await Promise.all([
            db().from('courses').select('title').eq('id', courseId).maybeSingle(),
            db().from('profiles').select('full_name').eq('id', uid).maybeSingle(),
          ])
          const courseTitle = String((cRow.data as Record<string, unknown> | null)?.title || 'o curso')
          const byName = String((sRow.data as Record<string, unknown> | null)?.full_name || '').trim()
          await db().from('notifications').insert({
            user_id: studentId,
            title: 'Matrícula revogada',
            message: `A tua matrícula no curso “${courseTitle}” foi revogada${byName ? ` por ${byName}` : ''} e o teu progresso nesse curso (aulas concluídas, dúvidas, anotações, testes, trabalhos e certificado) foi apagado. Se achas que foi um erro, fala com o formador ou com o suporte.`,
            link: '/courses', type: 'warning', created_by: uid,
            created_at: new Date().toISOString(),
          } as never)
        } catch { /* best-effort — a revogação continua */ }
        await logActivity(uid, user?.full_name || '', 'revoke_enrollment', JSON.stringify({ course_id: courseId, student_id: studentId, ...counts }))
        return NextResponse.json({ data: counts })
      }
      if (body.op === 'select') break
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload && !payload.student_id) payload.student_id = uid
        if (payload && payload.student_id !== uid && !isAdmin) return deny('Sem permissão')
        // v2.22: pré-requisitos rígidos — em trilhas sequenciais em que o aluno está
        // inscrito, o curso só se pode frequentar depois de concluir o anterior
        const targetStudent = String(payload?.student_id || uid || '')
        const targetCourse = String(payload?.course_id || '')
        if (targetCourse && targetStudent) {
          try {
            // v2.26: VIP da LOJA (vip_source 'shop' ou antigo null) mantém acesso total;
            // VIP de ASSINATURA passa a usar a quota de cursos do prem_grant
            const crsRow = !isStaff
              ? await db().from('courses').select('price, discount_price, is_free').eq('id', targetCourse).maybeSingle()
              : null
            const cr = (crsRow?.data as unknown as { price?: number; discount_price?: number | null; is_free?: boolean } | null) || null
            if (cr && !cr.is_free && Number(cr.discount_price ?? cr.price ?? 0) > 0) {
              const [pay, prof] = await Promise.all([
                db().from('payments').select('id').eq('course_id', targetCourse).eq('user_id', targetStudent).eq('status', 'approved').limit(1),
                db().from('profiles').select('vip_until, vip_source').eq('id', targetStudent).maybeSingle(),
              ])
              const hasPaid = (pay.data as unknown as { id: string }[] | null)?.length
              const vip = (prof.data as unknown as { vip_until?: string | null; vip_source?: string | null } | null)?.vip_until
              const isVip = vip ? new Date(vip).getTime() > Date.now() : false
              // (v2.26 «shopVip = loja/acesso total» foi REMOVIDO na v2.107: o requisito
              // definiu limite de cursos do VIP — ver bloco de fallback abaixo)
              // v2.107: o LIMITE passa a valer para TODOS os VIPs (regra: «passando
              // limite de cursos permitidos para usuário VIP — pois é 1 curso, mas
              // fiz 3»). Antes o VIP da loja/admin/legado saltava esta verificação
              // toda e podia inscrever-se ilimitadamente; agora: grant activo
              // consome quota; sem grant, fallback de 1 inscrição directa no total.
              if (!hasPaid) {
                const m = await bestMeritFor(db(), targetStudent, targetCourse)
                if (m.eligible && m.kind === 'free') {
                  // bolsa por mérito — inscrição grátis
                } else {
                  // v2.26: quota Premium activa com cursos restantes?
                  let usedQuota = false
                  try {
                    const g = await db().from('prem_grants')
                      .select('id, course_quota, courses_used')
                      .eq('user_id', targetStudent)
                      .eq('status', 'active')
                      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
                      .order('created_at', { ascending: false })
                      .limit(1)
                    const grant = (g.data as unknown as { id: string; course_quota: number; courses_used: number }[] | null)?.[0]
                    if (grant && grant.courses_used < grant.course_quota) {
                      const upd = await db().from('prem_grants')
                        .update({ courses_used: grant.courses_used + 1 } as never)
                        .eq('id', grant.id)
                      if (!upd.error) usedQuota = true
                    }
                  } catch { /* tabela pode não existir ainda */ }
                  if (!usedQuota) {
                    if (isVip) {
                      // v2.107 FALLBACK VIP sem grant activo — inscrições directas
                      // no total: conta inscrições em cursos pagos SEM pagamento
                      // aprovado.
                      // v2.108 (regra: «deve depender de limite de acordo com
                      // benefício de VIP — se no benefício é 2, então limite
                      // passa a ser 2 inscrições»): o limite passa a ser lido do
                      // benefício configurado (site_settings.prem_quota_courses,
                      // o MESMO valor que define a quota dos benefícios Premium
                      // criados por assinatura); sem configuração = 1.
                      const [enrAll, payAll, qSet] = await Promise.all([
                        db().from('enrollments').select('course_id').eq('student_id', targetStudent),
                        db().from('payments').select('course_id').eq('user_id', targetStudent).eq('status', 'approved'),
                        db().from('site_settings').select('value').eq('key', 'prem_quota_courses').maybeSingle(),
                      ])
                      const vipQuota = Math.max(1, Math.round(Number((qSet.data as unknown as { value: unknown } | null)?.value ?? 1)) || 1)
                      const paidSet = new Set(((payAll.data || []) as unknown as { course_id: string }[]).map((p) => p.course_id))
                      const enrIds = [...new Set(((enrAll.data || []) as unknown as { course_id: string }[]).map((e) => e.course_id))].filter(Boolean)
                      let vipUsed = 0
                      if (enrIds.length) {
                        const cs2 = await db().from('courses').select('id, price, discount_price, is_free').in('id', enrIds)
                        for (const c of ((cs2.data || []) as unknown as { id: string; price?: number; discount_price?: number | null; is_free?: boolean }[])) {
                          if (!c.is_free && Number(c.discount_price ?? c.price ?? 0) > 0 && !paidSet.has(c.id as string)) vipUsed++
                        }
                      }
                      if (vipUsed >= vipQuota) {
                        return deny(`Limite de ${vipQuota} inscrição(ões) directas do VIP atingido — paga este curso normalmente.`)
                      }
                      // inscrição directa do VIP dentro do benefício — permitida
                    } else {
                      return deny('Este curso é pago — completa o pagamento para te inscreveres')
                    }
                  }
                }
              }
            }
            // v2.22: pré-requisitos rígidos — em trilhas sequenciais em que o aluno está
            // inscrito, o curso só se pode frequentar depois de concluir o anterior
            const { data: pathRows } = await db().from('learning_path_items').select('path_id').eq('course_id', targetCourse)
            const pathIds = ((pathRows as unknown as { path_id: string }[]) || []).map((r) => r.path_id)
            if (pathIds.length) {
              const { data: seqPaths } = await db().from('learning_paths').select('id, status, sequential').in('id', pathIds)
              for (const p of (seqPaths as unknown as { id: string; status: string; sequential: boolean }[]) || []) {
                if (!p.sequential || p.status !== 'published') continue
                const pe = await db().from('learning_path_enrollments').select('id').eq('path_id', p.id).eq('user_id', targetStudent).maybeSingle()
                if (!pe.data) continue
                const { data: items } = await db().from('learning_path_items').select('course_id, position').eq('path_id', p.id).order('position')
                const ordered = ((items as unknown as { course_id: string }[]) || []).map((i) => i.course_id)
                const idx = ordered.indexOf(targetCourse)
                if (idx <= 0) continue
                const prev = ordered.slice(0, idx)
                const { data: prevEnr } = await db().from('enrollments').select('course_id, is_completed').eq('student_id', targetStudent).in('course_id', prev)
                const done = new Set((((prevEnr as unknown as { course_id: string; is_completed: boolean }[]) || [])).filter((e) => e.is_completed).map((e) => e.course_id))
                const missing = prev.filter((c) => !done.has(c))
                if (missing.length) {
                  return deny('Pré-requisito da trilha: conclui primeiro os cursos anteriores (faltam ' + missing.length + ')')
                }
              }
            }
          } catch { /* tabelas em falta — não bloqueia inscrições */ }
        }
      } else if (!isAdmin) return deny('Sem permissão')
      break
    case 'lesson_progress':
      if (body.op === 'select') break
      if (!uid) return deny('Sessão necessária')
      // v2.59 (N-2): heartbeat de tempo REAL de visualização — payload.time_spent =
      // SEGUNDOS a somar (30 em 30 s a partir do player, só com o separador visível).
      // Upsert por (lesson_id, user_id); o utilizador é sempre a sessão actual.
      if (body.op === 'update' && payload && typeof (payload as Record<string, unknown>).time_spent === 'number') {
        const hbLesson = String((payload as Record<string, unknown>).lesson_id || filters.find((f) => f.col === 'lesson_id')?.val || '')
        const hbCourse = String((payload as Record<string, unknown>).course_id || filters.find((f) => f.col === 'course_id')?.val || '')
        if (!hbLesson || !hbCourse) return deny('lesson_id e course_id necessários')
        const add = Math.max(0, Math.min(120, Math.round(Number((payload as Record<string, unknown>).time_spent))))
        const { data: hbRow } = await db().from('lesson_progress').select('id, time_spent').eq('user_id', uid).eq('lesson_id', hbLesson).maybeSingle()
        const cur = hbRow as Record<string, unknown> | null
        if (cur) await db().from('lesson_progress').update({ time_spent: Number(cur.time_spent || 0) + add } as never).eq('id', String(cur.id))
        else await db().from('lesson_progress').insert({ user_id: uid, lesson_id: hbLesson, course_id: hbCourse, time_spent: add } as never)
        return NextResponse.json({ data: { ok: true } })
      }
      if (payload && payload.user_id !== uid && !isStaff) return deny('Sem permissão')
      // v2.25: progressão sequencial — o estudante só conclui uma aula quando
      // TODAS as anteriores (por sort_order) estão concluídas; staff não é bloqueado.
      // v2.169 (EM): em cursos do TIPO «live» NÃO há travas sequenciais nem drip —
      // as sessões são portadas pelo próprio horário (o estudante marca as que
      // participou, por qualquer ordem; cursos ao vivo não usam liberação por dias).
      if ((body.op === 'upsert' || body.op === 'insert') && payload?.is_completed === true && !isStaff) {
        try {
          const lid = String(payload.lesson_id || '')
          const { data: ls } = await db().from('lessons').select('id, course_id, sort_order').eq('id', lid).maybeSingle()
          const row = ls as unknown as { id: string; course_id: string; sort_order: number } | null
          if (row?.course_id) {
            const { data: crsT } = await db().from('courses').select('course_type').eq('id', row.course_id).maybeSingle()
            const isLiveType = String((crsT as unknown as { course_type?: string } | null)?.course_type || 'standard') === 'live'
            if (!isLiveType) {
              const { data: sibs } = await db().from('lessons').select('id, sort_order').eq('course_id', row.course_id).order('sort_order')
              const list = (sibs as unknown as { id: string; sort_order: number }[]) || []
              const pos = list.findIndex((l) => l.id === lid)
              if (pos > 0) {
                const prevIds = list.slice(0, pos).map((l) => l.id)
                const { data: prog } = await db().from('lesson_progress').select('lesson_id, is_completed').eq('user_id', payload.user_id).in('lesson_id', prevIds)
                const doneIds = new Set((((prog as unknown as { lesson_id: string; is_completed: boolean }[]) || [])).filter((p) => p.is_completed).map((p) => p.lesson_id))
                const missing = prevIds.filter((id2) => !doneIds.has(id2))
                if (missing.length) return deny('Conclui as aulas anteriores primeiro (faltam ' + missing.length + ')')
              }
              // v2.140 (AO): DRIP CONTENT — cursos com drip_days > 0 abrem a aula
              // de índice N só N × drip_days dias depois da INSCRIÇÃO; o servidor
              // recusa a conclusão antecipada (o cliente também bloqueia o botão)
              const { data: crsD } = await db().from('courses').select('drip_days').eq('id', row.course_id).maybeSingle()
              const drip = Number((crsD as unknown as { drip_days?: number | null } | null)?.drip_days || 0)
              if (drip > 0) {
                const { data: enrD } = await db().from('enrollments').select('created_at').eq('student_id', payload.user_id).eq('course_id', row.course_id).maybeSingle()
                const enrolledAt = enrD ? new Date(String((enrD as unknown as { created_at: string }).created_at)) : null
                if (enrolledAt && !isNaN(enrolledAt.getTime())) {
                  const dripPos = list.findIndex((l) => l.id === lid)
                  if (dripPos > 0) {
                    const unlockAt = enrolledAt.getTime() + dripPos * drip * 86400000
                    if (Date.now() < unlockAt) {
                      const d = new Date(unlockAt)
                      const dd = String(d.getDate()).padStart(2, '0')
                      const mm = String(d.getMonth() + 1).padStart(2, '0')
                      return deny('Aula com liberação programada — disponível em ' + dd + '/' + mm + '/' + d.getFullYear())
                    }
                  }
                }
              }
            }
          }
        } catch { /* tabelas em falta — não bloqueia a progressão */ }
      }
      break
    case 'payments':
      if (body.op === 'select' && !isStaff) { filters.push({ op: 'eq', col: 'user_id', val: uid }); }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload) {
          payload.user_id = uid; payload.status = 'pending'
          const payKind = String(payload.pay_kind || 'course')
          // v2.23: assinatura Premium (manual) — o preço é definido no SERVIDOR
          const plan = String(payload.prem_plan || '')
          if (plan === 'monthly' || plan === 'yearly') {
            payload.prem_plan = plan
            payload.course_id = null
            payload.pay_kind = 'course'
            delete payload.coupon_code
            const s = await db().from('site_settings').select('key, value').in('key', ['prem_price_monthly', 'prem_price_yearly', 'prem_enabled'])
            const sMap: Record<string, number | boolean> = {}
            for (const row of (s.data || []) as { key: string; value: unknown }[]) {
              const v = typeof row.value === 'string' ? JSON.parse(row.value) : row.value
              sMap[row.key] = typeof v === 'string' ? Number(v) : (v as number | boolean)
            }
            if (sMap.prem_enabled === false) return deny('A assinatura Premium não está activa')
            payload.amount = Number(plan === 'monthly' ? sMap.prem_price_monthly : sMap.prem_price_yearly) || 0
            payload.note = `Premium (${plan === 'monthly' ? 'Mensal' : 'Anual'})${payload.note ? ` | ${String(payload.note).slice(0, 200)}` : ''}`
          } else if (payKind === 'certificate') {
            // v2.33: taxa de certificado — preço/validação no SERVIDOR:
            // curso concluído a 100%, certificado ainda não emitido, taxa > 0
            // v2.35: certificado de TRILHA quando vem path_id (todos os cursos concluídos)
            delete payload.prem_plan
            delete payload.coupon_code
            const pathId = String(payload.path_id || '')
            const courseId = String(payload.course_id || '')
            if (!courseId && !pathId) return deny('Curso ou trilha em falta para o certificado')
            if (pathId && !courseId) {
              const [pr, pe] = await Promise.all([
                db().from('learning_paths').select('id, title, status').eq('id', pathId).maybeSingle(),
                db().from('learning_path_enrollments').select('id').eq('path_id', pathId).eq('user_id', uid).maybeSingle(),
              ])
              const path = pr.data as Record<string, unknown> | null
              if (!path) return deny('Trilha não encontrada')
              if (!pe.data) return deny('Inscreve-te na trilha primeiro')
              const ex = await db().from('path_certificates').select('id').eq('user_id', uid).eq('path_id', pathId).maybeSingle()
              if (ex.data) return deny('O certificado desta trilha já foi emitido')
              const fee = await pathCertFeeAmount()
              if (fee <= 0) return deny('O certificado desta trilha é grátis — pede-o na página da trilha')
              payload.pay_kind = 'certificate'
              payload.amount = fee
              payload.currency = 'MZN'
              payload.note = `Taxa de certificado de trilha — ${String(path.title || '').slice(0, 120)}`
            } else {
              const [cr, en] = await Promise.all([
                db().from('courses').select('id, title, currency').eq('id', courseId).maybeSingle(),
                db().from('enrollments').select('progress, is_completed').eq('course_id', courseId).eq('student_id', uid).maybeSingle(),
              ])
              const course = cr.data as Record<string, unknown> | null
              const enr = en.data as Record<string, unknown> | null
              if (!course) return deny('Curso não encontrado')
              if (!enr || (Number(enr.progress || 0) < 100 && !enr.is_completed)) return deny('Completa o curso a 100% para pedir o certificado')
              const ex = await db().from('certificates').select('id').eq('user_id', uid).eq('course_id', courseId).maybeSingle()
              if (ex.data) return deny('O certificado deste curso já foi emitido')
              const fee = await certFeeAmount()
              if (fee <= 0) return deny('O certificado deste curso é grátis — pede-o directamente na aula')
              payload.pay_kind = 'certificate'
              payload.amount = fee
              payload.currency = String(course.currency || 'MZN')
              payload.note = `Taxa de certificado — ${String(course.title || '').slice(0, 120)}`
            }
          } else {
            delete payload.prem_plan
            payload.pay_kind = 'course'
            // v2.12: normaliza o cupom e valida contra o curso ANTES de aceitar o pagamento
            const code = String(payload.coupon_code || '').trim().toUpperCase().slice(0, 40)
            if (code) {
              const chk = await validateCoupon(db(), code, String(payload.course_id || ''))
              if (!chk.ok) return deny(chk.reason || 'Cupom inválido')
              payload.coupon_code = code
              const price = Number(payload.amount || 0)
              payload.amount = Math.max(0, Math.round((price * (100 - (chk.discount || 0))) / 100))
              payload.note = `Cupom ${code} (-${chk.discount}%)${payload.note ? ` | ${String(payload.note).slice(0, 200)}` : ''}`
            } else {
              delete payload.coupon_code
              // v2.23: bolsa por mérito automática (quando não há cupom) — desconto definido no servidor
              try {
                const m = await bestMeritFor(db(), uid, String(payload.course_id || ''))
                if (m.eligible) {
                  const pct = m.kind === 'free' ? 100 : Number(m.percent || 0)
                  const price = Number(payload.amount || 0)
                  payload.amount = Math.max(0, Math.round((price * (100 - pct)) / 100))
                  payload.note = `Bolsa de mérito: ${m.rule_name} (-${pct}%)${payload.note ? ` | ${String(payload.note).slice(0, 200)}` : ''}`
                }
              } catch { /* regras em falta — sem desconto */ }
            }
          }
        }
        await logActivity(uid, user?.full_name || '', 'payment.submitted', `Comprovativo enviado (${payload?.method})`)
      }
      if ((body.op === 'update' || body.op === 'delete') && !isAdmin) return deny('Apenas administradores')
      if (body.op === 'update' && payload?.status === 'approved' && isAdmin) {
        await logActivity(uid, user?.full_name || '', 'payment.approved', `Pagamento ${filters.find((f) => f.col === 'id')?.val || ''} aprovado`)
        // v2.22: emite a factura do pagamento aprovado manualmente (idempotente)
        const invPid = String(filters.find((f) => f.col === 'id')?.val || '')
        if (invPid) { void ensureInvoiceForPayment(invPid); void ensureVipForPayment(invPid); void splitEarningsForPayment(invPid); void ensureCertificateForPayment(invPid) }
        // v2.12: aprovação de pagamento com cupom consome 1 uso (só na transição pending→approved)
        const pid = String(filters.find((f) => f.col === 'id')?.val || '')
        if (pid) {
          const { data: pay } = await db().from('payments').select('status, coupon_code').eq('id', pid).maybeSingle()
          const row = pay as unknown as { status?: string; coupon_code?: string | null } | null
          if (row?.status === 'pending' && row.coupon_code) {
            await db().rpc('increment_coupon_use', { p_code: row.coupon_code })
          }
        }
      }
      break
    case 'coupons':
      if (body.op === 'insert' || body.op === 'update' || body.op === 'delete') { if (!isAdmin) return deny('Apenas administradores') }
      break
    // v2.23: bolsas por mérito — escrita só admin (leitura pública para badges)
    case 'merit_rules':
      if (body.op === 'insert') {
        if (!isAdmin) return deny('Apenas administradores')
        if (payload) payload.created_by = uid
      } else if (body.op === 'update' || body.op === 'delete') {
        if (!isAdmin) return deny('Apenas administradores')
      }
      break
    // v2.31: verificação KYC — formador submete (pend.), admin revê; ninguém edita o próprio estado
    case 'kyc_submissions':
      if (body.op === 'select') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert') {
        if (!uid || role !== 'instructor') return deny('Apenas formadores podem submeter verificação')
        if (payload) {
          payload.user_id = uid
          payload.full_name = user?.full_name || ''
          payload.status = 'pending'
          // v2.34: exigir o conjunto mínimo — documento de identidade (frente)
          // + foto tipo passe. Verso, certificado e CV são recomendados.
          const hasIdFront = Boolean(payload.id_front_base64 || payload.doc_base64)
          const hasPhoto = Boolean(payload.photo_base64)
          if (!hasIdFront || !hasPhoto) return deny('Anexa o documento de identidade (frente) e a foto tipo passe')
        }
        break
      }
      if (body.op === 'update') {
        if (!isAdmin) return deny('Apenas administradores revêm verificações')
        // v2.31: aprovar/rejeitar actualiza o estado de verificação do perfil
        const kid = String(filters.find((f) => f.col === 'id')?.val || '')
        if (kid && (payload?.status === 'approved' || payload?.status === 'rejected')) {
          const { data: kRow } = await db().from('kyc_submissions').select('user_id, doc_type, status').eq('id', kid).maybeSingle()
          const k = kRow as Record<string, unknown> | null
          if (k && k.status === 'pending') {
            if (payload.status === 'approved') {
              await db().from('profiles').update({
                verified: true, verified_at: new Date().toISOString(), verification_doc: String(k.doc_type || ''),
              } as never).eq('id', String(k.user_id))
              await db().from('notifications').insert({
                user_id: k.user_id, title: 'Conta verificada',
                message: 'A tua verificação foi aprovada — tens o selo de formador verificado, taxa de plataforma reduzida (25%) e podes vender materiais pagos.',
                type: 'success', link: 'instructor/verification',
              } as never).then(() => {}, () => {})
            } else if (payload.status === 'rejected') {
              await db().from('notifications').insert({
                user_id: k.user_id, title: 'Verificação recusada',
                message: `A tua submissão de verificação foi recusada.${payload.review_note ? ` Motivo: ${String(payload.review_note).slice(0, 300)}` : ''} Podes corrigir e voltar a submeter.`,
                type: 'warning', link: 'instructor/verification',
              } as never).then(() => {}, () => {})
            }
          }
        }
        if (payload) { payload.reviewed_by = uid; if (!payload.reviewed_at) payload.reviewed_at = new Date().toISOString() }
        break
      }
      return deny('Sem permissão')
    // v2.31: instituições — leitura pública; criação/edição pelo requisito ou admin
    case 'institutions':
      if (body.op === 'insert') {
        if (!isStaff) return deny('Apenas formadores podem criar instituições')
        if (payload) {
          payload.owner_id = uid
          if (!payload.slug && payload.name) payload.slug = await ensureUniqueSlug('institutions', String(payload.name), String(payload.name), null).catch(() => `inst-${Date.now().toString(36)}`)
        }
        break
      }
      if (body.op === 'update' || body.op === 'delete') {
        const instId = filters.find((f) => f.col === 'id')?.val
        if (!isAdmin) {
          const { data: inst } = await db().from('institutions').select('owner_id').eq('id', String(instId)).maybeSingle()
          if (!inst || (inst as Record<string, unknown>).owner_id !== uid) return deny('Apenas o requisito ou administradores')
        }
        if (body.op === 'update' && payload) delete payload.owner_id
      }
      break
    // v2.31: membros de instituição — dono gere pedidos; formador pede entrada/sai
    case 'institution_members':
      if (body.op === 'select') {
        if (!uid) return deny('Sessão necessária')
        break // join em /api/views filtra por permissão
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const instForJoin = String(payload?.institution_id || '')
        const { data: instRow } = await db().from('institutions').select('owner_id').eq('id', instForJoin).maybeSingle()
        const owner = (instRow as Record<string, unknown> | null)?.owner_id
        const isOwner = owner === uid || isAdmin
        if (payload) {
          payload.user_id = uid
          payload.status = isOwner ? 'active' : 'pending'
          if (isOwner && payload.member_role !== 'instructor') payload.member_role = 'owner'
          if (!isOwner) payload.member_role = 'instructor'
          if (isOwner) payload.joined_at = new Date().toISOString()
        }
        break
      }
      if (body.op === 'update' || body.op === 'delete') {
        if (!uid) return deny('Sessão necessária')
        const mid = filters.find((f) => f.col === 'id')?.val
        const { data: mRow } = await db().from('institution_members').select('institution_id, user_id').eq('id', String(mid)).maybeSingle()
        const m = mRow as Record<string, unknown> | null
        if (!m) return deny('Membro não encontrado')
        const { data: instRow2 } = await db().from('institutions').select('owner_id').eq('id', String(m.institution_id)).maybeSingle()
        const isOwner2 = (instRow2 as Record<string, unknown> | null)?.owner_id === uid || isAdmin
        const isSelf = m.user_id === uid
        if (!isOwner2 && !(isSelf && body.op === 'update' && payload?.status === 'left')) return deny('Sem permissão')
        if (isSelf && !isOwner2 && payload) { for (const k of Object.keys(payload)) if (k !== 'status') delete payload[k] }
      }
      break
    // v2.31: materiais — leitura de publicados; venda/edição pelo vendedor (verificado)
    case 'materials':
      if (body.op === 'select') {
        // file_base64 nunca sai por aqui — descarrega via /api/file
        if (payload) delete payload.file_base64
        break
      }
      if (body.op === 'insert') {
        if (role !== 'instructor' && !isAdmin) return deny('Apenas formadores e instituições podem submeter materiais')
        if (payload) {
          payload.seller_id = uid
          if (!isAdmin) {
            // limitação de não verificados: só podem publicar materiais gratuitos
            const me = await db().from('profiles').select('verified').eq('id', uid as string).maybeSingle()
            const verified = Boolean((me.data as Record<string, unknown> | null)?.verified)
            if (!verified && Number(payload.price || 0) > 0) return deny('Formadores não verificados só podem publicar materiais gratuitos — submete a verificação')
            payload.status = 'pending' // não verificado ou envio normal → aprovação do admin
          }
          // instituição do formador (se pertencer a uma activa)
          try {
            const mem = await db().from('institution_members').select('institution_id').eq('user_id', uid as string).eq('status', 'active').limit(1)
            const instId = ((mem.data as unknown as { institution_id: string }[]) || [])[0]?.institution_id
            if (instId) payload.institution_id = instId
          } catch { /* tabela pode não existir */ }
        }
        break
      }
      if (body.op === 'update' || body.op === 'delete') {
        const matId = filters.find((f) => f.col === 'id')?.val
        if (!isAdmin) {
          const { data: mRow } = await db().from('materials').select('seller_id, status').eq('id', String(matId)).maybeSingle()
          const mRow2 = mRow as Record<string, unknown> | null
          if (!mRow2 || mRow2.seller_id !== uid) return deny('Sem permissão sobre este material')
          if (payload) { delete payload.status; delete payload.review_note; delete payload.reviewed_by; delete payload.sales_count }
        }
      }
      break
    // v2.31: compras de materiais — como pagamentos: cria pendente, admin aprova
    case 'material_purchases':
      if (body.op === 'select') {
        if (!isStaff) filters.push({ op: 'eq', col: 'buyer_id', val: uid })
        break
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const matId = String(payload?.material_id || '')
        const { data: matRow } = await db().from('materials').select('price, currency, status, seller_id, title').eq('id', matId).maybeSingle()
        const mat = matRow as Record<string, unknown> | null
        if (!mat || mat.status !== 'published') return deny('Material não disponível')
        if (mat.seller_id === uid) return deny('Não podes comprar o teu próprio material')
        if (payload) {
          payload.buyer_id = uid
          payload.amount = Number(mat.price || 0) // preço definido no SERVIDOR
          payload.currency = String(mat.currency || 'MZN')
          payload.status = 'pending'
        }
        await logActivity(uid, user?.full_name || '', 'material.purchase', `Comprovativo de material enviado (${payload?.method})`)
        break
      }
      if (body.op === 'update') {
        if (!isAdmin) return deny('Apenas administradores')
        if (payload?.status === 'approved') {
          const pid = String(filters.find((f) => f.col === 'id')?.val || '')
          if (pid) void splitEarningsForMaterialPurchase(pid)
          await logActivity(uid, user?.full_name || '', 'material.approved', `Compra de material ${pid} aprovada`)
        }
        break
      }
      return deny('Sem permissão')
    // v2.31: comissões — leitura própria (formador/dono de instituição) ou admin; escrita só servidor
    case 'earnings_ledger':
      if (body.op !== 'select') return deny('A repartição é calculada automaticamente pelo servidor')
      break // join/filtro fino em /api/views (earnings_full / my_earnings)
    // v2.32: métodos de pagamento para saques — o requisito gere os seus
    case 'payout_methods': {
      if (!uid) return deny('Sessão necessária')
      if (body.op === 'select') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert') {
        if (role !== 'instructor' && !isAdmin) return deny('Apenas formadores podem registar métodos de saque')
        if (payload) {
          payload.user_id = uid
          const kind = String(payload.kind || 'mpesa')
          payload.mode = kind === 'bank' || kind === 'other' ? 'manual' : 'auto'
        }
        break
      }
      // update/delete: dono ou admin (não pode mudar user_id/mode directamente)
      if (body.op === 'update' || body.op === 'delete') {
        const pmId = filters.find((f) => f.col === 'id')?.val
        const { data: pmRow } = await db().from('payout_methods').select('user_id').eq('id', String(pmId)).maybeSingle()
        const pm = pmRow as Record<string, unknown> | null
        if (!pm || (pm.user_id !== uid && !isAdmin)) return deny('Sem permissão sobre este método')
        if (payload) { delete payload.user_id; delete payload.mode }
      }
      break
    }
    // v2.32: saques — formador pede (validação de saldo no SERVIDOR); admin gere o estado
    case 'withdrawals': {
      if (!uid) return deny('Sessão necessária')
      if (body.op === 'select') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert') {
        if (role !== 'instructor' && !isAdmin) return deny('Apenas formadores podem pedir saques')
        if (payload) {
          const amount = round2(Number(payload.amount || 0))
          const mid = String(payload.method_id || '')
          const { data: pmRow } = await db().from('payout_methods').select('kind, mode, label, holder_name, account').eq('id', mid).eq('user_id', uid).maybeSingle()
          const pm = pmRow as Record<string, unknown> | null
          if (!pm) return deny('Escolhe um método de pagamento teu')
          if (amount <= 0) return deny('Montante inválido')
          const minWd = await minWithdrawalAmount(uid)
          if (amount < minWd) return deny(`Montante mínimo: ${minWd} MT`)
          const bal = await withdrawableBalanceFor(uid)
          if (amount > bal.available) return deny(`Saldo insuficiente — disponível: ${bal.available} MT`)
          payload.user_id = uid
          payload.amount = amount
          payload.currency = 'MZN'
          payload.method_kind = String(pm.kind || 'mpesa')
          payload.method_mode = String(pm.mode || 'auto')
          payload.method_details = [payoutKindLabel(String(pm.kind || '')), String(pm.label || ''), String(pm.holder_name || ''), String(pm.account || '')].filter(Boolean).join(' · ')
          payload.status = 'pending'
        }
        await logActivity(uid, user?.full_name || '', 'withdrawal.request', `Pedido de saque de ${payload?.amount} MT (${payload?.method_kind})`)
        break
      }
      if (body.op === 'update') {
        if (!isAdmin) return deny('Apenas administradores aprovam saques')
        const wdId = String(filters.find((f) => f.col === 'id')?.val || '')
        if (payload) {
          const st = String(payload.status || '')
          const keep: Record<string, unknown> = {}
          if (['approved', 'paid', 'rejected'].includes(st)) keep.status = st
          if (payload.admin_note != null) keep.admin_note = String(payload.admin_note).slice(0, 300)
          if (payload.reference != null) keep.reference = String(payload.reference).slice(0, 120)
          keep.reviewed_by = uid
          keep.reviewed_at = new Date().toISOString()
          if (st === 'paid') keep.paid_at = new Date().toISOString()
          for (const k of Object.keys(payload)) delete payload[k]
          Object.assign(payload, keep)
          // notificação ao formador sobre a decisão
          if (st) {
            try {
              const cur = await db().from('withdrawals').select('user_id, amount, currency, status').eq('id', wdId).maybeSingle()
              const wd = cur.data as Record<string, unknown> | null
              // v2.86: estado anterior para o e-mail/Discord (transição, não repetição)
              if (wd) prevRow = { status: wd.status }
              if (wd) {
                const titles: Record<string, string> = { approved: 'Saque aprovado', paid: 'Saque pago', rejected: 'Saque recusado' }
                const msgs: Record<string, string> = {
                  approved: `O teu saque de ${wd.amount} ${wd.currency} foi aprovado — pagamento em processamento.`,
                  paid: `O teu saque de ${wd.amount} ${wd.currency} foi pago${payload.reference ? ` (ref. ${payload.reference})` : ''}.`,
                  rejected: `O teu saque de ${wd.amount} ${wd.currency} foi recusado${payload.admin_note ? `: ${payload.admin_note}` : ''}. O valor voltou para o teu saldo.`,
                }
                db().from('notifications').insert({
                  user_id: wd.user_id, title: titles[st] || 'Saque', message: msgs[st] || '',
                  type: st === 'rejected' ? 'error' : 'success', link: 'instructor/withdrawals',
                } as never).then(() => {}, () => {})
              }
            } catch { /* notificação não bloqueia */ }
            await logActivity(uid, user?.full_name || '', 'withdrawal.review', `Saque ${wdId} → ${st}`)
          }
        }
        break
      }
      return deny('Sem permissão')
    }
    // v2.26: benefícios premium — leitura própria; escrita apenas pelo servidor
    case 'prem_grants':
      if (body.op === 'select') {
        if (!isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      return deny('Os benefícios Premium são atribuídos automaticamente ao aprovar a assinatura')
    // v2.26: favoritos — cada utilizador gere os seus
    case 'course_wishlist':
      if (body.op === 'select') {
        if (!isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert' || body.op === 'delete') {
        if (!uid) return deny('Sessão necessária')
        if (payload) payload.user_id = uid
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      return deny('Sem permissão')
    case 'certificates':
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        // v2.33: certificados GRÁTIS (cert_fee = 0) — emissão validada no servidor
        // (a política RLS "cert_admin" bloqueava o INSERT do cliente, por isso os
        // certificados automáticos antigos nunca chegaram a ser criados)
        if (!isAdmin) {
          const courseId = String(payload?.course_id || '')
          if (!courseId) return deny('Curso em falta')
          const fee = await certFeeAmount()
          if (fee > 0) return deny('O certificado tem taxa — usa “Obter certificado” no curso')
          const enr = await db().from('enrollments').select('progress, is_completed').eq('course_id', courseId).eq('student_id', uid).maybeSingle()
          const enr2 = enr.data as Record<string, unknown> | null
          if (!enr2 || (Number(enr2.progress || 0) < 100 && !enr2.is_completed)) return deny('Completa o curso a 100% para receber o certificado')
          // v2.130: regra dos testes — curso com testes exige todos feitos + média > 80% (8 valores)
          const rule = await courseTestRule(uid, courseId).catch(() => null)
          if (rule && !rule.met) return deny(CERT_TEST_RULE_MSG)
          const ex = await db().from('certificates').select('id').eq('user_id', uid).eq('course_id', courseId).maybeSingle()
          if (ex.data) return deny('Certificado já emitido')
          if (payload) {
            payload.user_id = uid
            payload.pay_kind = undefined
            await issueCertificate(uid, courseId) // serial + notificação no servidor
            return NextResponse.json({ data: { ok: true } })
          }
        }
      }
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
      break
    // v2.35: certificados de trilha — emissão grátis (path_cert_fee = 0) via servidor;
    // leitura: próprios + admin
    case 'path_certificates':
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (!isAdmin) {
          const pathId = String(payload?.path_id || '')
          if (!pathId) return deny('Trilha em falta')
          const fee = await pathCertFeeAmount()
          if (fee > 0) return deny('O certificado da trilha tem taxa — usa “Obter certificado” na trilha')
          const r = await issuePathCertificate(uid, pathId)
          if (!r.ok) return deny(r.error || 'Não foi possível emitir o certificado')
          return NextResponse.json({ data: { ok: true, serial: r.serial } })
        }
      }
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
      if (body.op === 'update' || body.op === 'delete') { if (!isAdmin) return deny('Apenas administradores') }
      break
    // v2.35: relatórios de erro — o cliente não insere (só /api/errors);
    // o admin lê, marca como resolvido e limpa
    case 'error_reports':
      if (body.op === 'insert') return deny('Os relatórios de erro são registados apenas pela API')
      if (!isAdmin) return deny('Apenas administradores')
      break
    case 'reviews':
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload) payload.user_id = uid
      } else if (body.op === 'delete') {
        const id = filters.find((f) => f.col === 'id')?.val
        if (!isAdmin && payload?.user_id !== uid) {
          const { data } = await db().from('reviews').select('user_id').eq('id', String(id)).maybeSingle()
          if (!data || (data as Record<string, unknown>).user_id !== uid) return deny('Sem permissão')
        }
      }
      break
    case 'posts':
      if (body.op === 'insert') {
        if (isStaff) {
          if (payload) payload.author_id = uid
          break
        }
        // v2.34: parceiros escrevem no blog — entra como rascunho (admin publica)
        if (uid && (await partnerRowFor())) {
          if (payload) { payload.author_id = uid; payload.status = 'draft' }
          break
        }
        return deny('Apenas autores autorizados')
      } else if (body.op === 'update' || body.op === 'delete') {
        const id = filters.find((f) => f.col === 'id')?.val
        if (!isAdmin) {
          const { data } = await db().from('posts').select('author_id').eq('id', String(id)).maybeSingle()
          if (!data || (data as Record<string, unknown>).author_id !== uid) return deny('Sem permissão')
          // parceiro não publica sozinho — só o admin publica (status)
          if (payload && !isStaff) { delete (payload as Record<string, unknown>).status }
        }
        // v2.86: estado anterior quando o status muda (notificação ao autor)
        if (body.op === 'update' && payload && 'status' in payload && id) {
          try {
            const { data: before } = await db().from('posts').select('status').eq('id', String(id)).maybeSingle()
            prevRow = (before as Record<string, unknown> | null) || null
          } catch { /* best-effort */ }
        }
      }
      break
    case 'comments':
      if (body.op === 'insert') { if (!uid) return deny('Sessão necessária'); if (payload) payload.user_id = uid }
      else if (body.op === 'delete') {
        if (!isAdmin) {
          const id = filters.find((f) => f.col === 'id')?.val
          const { data } = await db().from('comments').select('user_id').eq('id', String(id)).maybeSingle()
          if (!data || (data as Record<string, unknown>).user_id !== uid) return deny('Sem permissão')
        }
      }
      break
    // ── v2.50 — S-1: Q&A por aula ────────────────────────────────
    // Estudante inscrito pergunta (autor da pergunta sempre user_id = uid);
    // responder é do formador DONO do curso (ou admin); autor apaga a própria
    // pergunta enquanto sem resposta.
    case 'lesson_qa': {
      // v2.91: denúncia por utilizador — oculta com mod_source='user_report'
      if (body.op === 'qa_report') {
        if (!uid) return deny('Sessão necessária')
        const limitedR = guard(req, 'content_report', 8, 300_000)
        if (limitedR) return limitedR
        const p = (body.payload || {}) as Record<string, unknown>
        const id = String(p.id || filters.find((f) => f.col === 'id')?.val || '')
        const reason = String(p.reason || '').trim().slice(0, 200)
        if (!id) return deny('Dúvida em falta')
        const cur = await db().from('lesson_qa').select('id, hidden').eq('id', id).maybeSingle()
        const row = (cur.data || null) as Record<string, unknown> | null
        if (!row) return NextResponse.json({ error: 'Dúvida não encontrada' }, { status: 404 })
        if (!row.hidden) {
          await db().from('lesson_qa').update({
            hidden: true, mod_source: 'user_report',
            mod_reason: reason ? `[denúncia] ${reason}` : '[denúncia] Denunciado por um utilizador',
          } as never).eq('id', id)
        }
        return NextResponse.json({ data: { ok: true } })
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload) {
          payload.user_id = uid
          payload.answer = null
          payload.answered_by = null
          payload.answered_at = null
        }
        const qCourse = String(payload?.course_id || '')
        const qLesson = String(payload?.lesson_id || '')
        if (!qCourse || !qLesson) return deny('Aula em falta')
        const qEn = await db().from('enrollments').select('id').eq('course_id', qCourse).eq('student_id', uid).maybeSingle()
        if (!qEn.data && !isAdmin && !(await isCourseOwner(user, qCourse))) return deny('Inscreve-te no curso para colocar dúvidas')
        break
      }
      if (body.op === 'update') {
        if (!uid) return deny('Sessão necessária')
        const qId = filters.find((f) => f.col === 'id')?.val
        const qRow = await db().from('lesson_qa').select('course_id, user_id').eq('id', String(qId)).maybeSingle()
        const qData = (qRow.data || null) as Record<string, unknown> | null
        if (!qData) return deny('Dúvida não encontrada')
        if (!isAdmin && !(await isCourseOwner(user, String(qData.course_id)))) return deny('Só o formador do curso responde')
        // v2.51: moderação (ocultar/mostrar) — só altera hidden, não marca como resposta
        const keys = payload ? Object.keys(payload as Record<string, unknown>) : []
        const isModerationOnly = keys.length > 0 && keys.every((k) => k === 'hidden')
        if (payload && !isModerationOnly) { payload.answered_by = uid; payload.answered_at = new Date().toISOString() }
        break
      }
      if (body.op === 'delete') {
        if (isAdmin) break
        if (!uid) return deny('Sessão necessária')
        const dId = filters.find((f) => f.col === 'id')?.val
        const dRow = await db().from('lesson_qa').select('course_id, user_id, answered_at').eq('id', String(dId)).maybeSingle()
        const dData = (dRow.data || null) as Record<string, unknown> | null
        if (!dData) break
        const ownCourse = await isCourseOwner(user, String(dData.course_id))
        if (!(String(dData.user_id) === uid && !dData.answered_at) && !ownCourse) return deny('Sem permissão')
        break
      }
      break
    }
    // ── v2.91: fórum da comunidade — tópicos + respostas ─────────
    // Leitura pública (ocultos só para admin — as vistas tratam a regra
    // fina «oculto visível ao autor»); escrever exige sessão; moderar é
    // só admin; apagar é admin OU o próprio autor.
    case 'forum_threads': {
      // denúncia por utilizador — oculta com mod_source='user_report' (idempotente)
      if (body.op === 'forum_report') {
        if (!uid) return deny('Sessão necessária')
        const limitedR = guard(req, 'content_report', 8, 300_000)
        if (limitedR) return limitedR
        const p = (body.payload || {}) as Record<string, unknown>
        const id = String(p.id || filters.find((f) => f.col === 'id')?.val || '')
        const reason = String(p.reason || '').trim().slice(0, 200)
        if (!id) return deny('Tópico em falta')
        const cur = await db().from('forum_threads').select('id, hidden').eq('id', id).maybeSingle()
        const row = (cur.data || null) as Record<string, unknown> | null
        if (!row) return NextResponse.json({ error: 'Tópico não encontrado' }, { status: 404 })
        if (!row.hidden) {
          await db().from('forum_threads').update({
            hidden: true, mod_source: 'user_report',
            mod_reason: reason ? `[denúncia] ${reason}` : '[denúncia] Denunciado por um utilizador',
          } as never).eq('id', id)
        }
        return NextResponse.json({ data: { ok: true } })
      }
      if (body.op === 'select') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'hidden', val: false })
        break
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const limitedN = guard(req, 'forum_post', 10, 300_000)
        if (limitedN) return limitedN
        if (payload) {
          payload.author_id = uid
          payload.pinned = false
          payload.locked = false
          payload.hidden = false
          payload.replies_count = 0
          payload.last_activity_at = new Date().toISOString()
          const cat = String(payload.category || 'general')
          if (!(FORUM_CATEGORIES as readonly string[]).includes(cat)) payload.category = 'general'
          const title = String(payload.title || '').trim()
          if (title.length < 3 || title.length > 200) return deny('Título inválido (3–200 caracteres)')
          if (String(payload.body || '').trim().length < 1) return deny('Escreve o conteúdo do tópico')
          if (String(payload.body).length > 20000) return deny('Texto demasiado longo (máx. 20000 caracteres)')
        }
        break
      }
      if (body.op === 'update') {
        if (!isAdmin) return deny('Apenas administradores')
        break
      }
      if (body.op === 'delete') {
        if (isAdmin) break
        if (!uid) return deny('Sessão necessária')
        const dId = filters.find((f) => f.col === 'id')?.val
        const dRow = await db().from('forum_threads').select('author_id').eq('id', String(dId)).maybeSingle()
        const dData = (dRow.data || null) as Record<string, unknown> | null
        if (!dData || String(dData.author_id) !== uid) return deny('Sem permissão')
        break
      }
      break
    }
    case 'forum_replies': {
      if (body.op === 'select') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'hidden', val: false })
        break
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const limitedR2 = guard(req, 'forum_post', 10, 300_000)
        if (limitedR2) return limitedR2
        const tId = String(payload?.thread_id || '')
        if (!tId) return deny('Tópico em falta')
        const tRow = await db().from('forum_threads').select('locked, hidden').eq('id', tId).maybeSingle()
        const tData = (tRow.data || null) as Record<string, unknown> | null
        if (!tData || !!tData.hidden) return deny('Tópico não encontrado')
        if (tData.locked && !isAdmin) return deny('Tópico bloqueado — novas respostas desactivadas')
        if (payload) {
          payload.author_id = uid
          payload.hidden = false
          if (String(payload.body || '').trim().length < 1) return deny('Resposta vazia')
          if (String(payload.body).length > 4000) return deny('Resposta demasiado longa (máx. 4000 caracteres)')
        }
        break
      }
      if (body.op === 'update') {
        if (!isAdmin) return deny('Apenas administradores')
        break
      }
      if (body.op === 'delete') {
        if (isAdmin) break
        if (!uid) return deny('Sessão necessária')
        const dId = filters.find((f) => f.col === 'id')?.val
        const dRow = await db().from('forum_replies').select('author_id').eq('id', String(dId)).maybeSingle()
        const dData = (dRow.data || null) as Record<string, unknown> | null
        if (!dData || String(dData.author_id) !== uid) return deny('Sem permissão')
        break
      }
      break
    }
    // ── v2.50 — S-2: caderno do estudante — notas PRIVADAS ──────
    case 'lesson_notes':
      if (!uid) return deny('Sessão necessária')
      if (body.op === 'select') {
        filters.push({ op: 'eq', col: 'user_id', val: uid })
      } else {
        if (payload) payload.user_id = uid
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
      }
      break
    // ── v2.52 — U-3: avaliação rápida por aula (👍/👎) ───────────
    // Um voto por (aula, utilizador): insert cria, update troca o valor,
    // delete remove o voto próprio. Inserção exige inscrição no curso
    // (igual ao Q&A). O agregado vai nos relatórios do formador.
    case 'lesson_ratings': {
      if (!uid) return deny('Sessão necessária')
      if (body.op === 'insert') {
        if (payload) {
          payload.user_id = uid
          const v = Number(payload.value)
          if (v !== 1 && v !== -1) return deny('Voto inválido')
          payload.value = v
        }
        const rCourse = String(payload?.course_id || '')
        if (!rCourse) return deny('Curso em falta')
        const rEn = await db().from('enrollments').select('id').eq('course_id', rCourse).eq('student_id', uid).maybeSingle()
        if (!rEn.data && !isAdmin && !(await isCourseOwner(user, rCourse))) return deny('Inscreve-te no curso para avaliar as aulas')
        break
      }
      // update/delete: só a PRÓPRIA linha (user_id enforced server-side)
      if (body.op === 'update' || body.op === 'delete') {
        if (payload && body.op === 'update') {
          const v = Number((payload as Record<string, unknown>).value)
          if (v !== 1 && v !== -1) return deny('Voto inválido')
          ;(payload as Record<string, unknown>).value = v
          ;(payload as Record<string, unknown>).user_id = uid
        }
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
      }
      break
    }
    // ── v2.54 — W-4: preferências do utilizador (digest) ─────────
    // Uma linha por utilizador (user_id PK): só o próprio escreve.
    // ics_token NUNCA é aceite do cliente — só a BD gera (via /api/ics?info=1).
    case 'user_prefs': {
      if (!uid) return deny('Sessão necessária')
      const VALID_FREQ = ['weekly', 'monthly', 'off']
      // v2.63 (R-1): preferência do relatório de anúncios do parceiro
      const VALID_AD_FREQ = ['daily', 'weekly', 'off']
      if (body.op === 'select') {
        // cada um lê apenas as próprias preferências
        filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'insert' || body.op === 'upsert') {
        if (!payload) return deny('Preferência em falta')
        payload.user_id = uid
        // v2.63: só escreve cada preferência se vier no pedido — o upsert de
        // ad_report_freq já NÃO rebenta o digest_freq existente (e vice-versa)
        if (payload.digest_freq !== undefined) {
          const f = String(payload.digest_freq || 'weekly')
          if (!VALID_FREQ.includes(f)) return deny('Preferência de digest inválida')
          payload.digest_freq = f
        }
        if (payload.ad_report_freq !== undefined) {
          const af = String(payload.ad_report_freq || 'daily')
          if (!VALID_AD_FREQ.includes(af)) return deny('Preferência de relatório inválida')
          payload.ad_report_freq = af
        }
        delete payload.ics_token
        break
      }
      if (body.op === 'update') {
        if (payload) {
          if (payload.digest_freq !== undefined) {
            const f = String(payload.digest_freq || '')
            if (!VALID_FREQ.includes(f)) return deny('Preferência de digest inválida')
            payload.digest_freq = f
          }
          if (payload.ad_report_freq !== undefined) {
            const af = String(payload.ad_report_freq || '')
            if (!VALID_AD_FREQ.includes(af)) return deny('Preferência de relatório inválida')
            payload.ad_report_freq = af
          }
          delete payload.ics_token
        }
        filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'delete') { filters.push({ op: 'eq', col: 'user_id', val: uid }); break }
      return deny('Operação não suportada')
    }
    // ── v2.53 — V-2: meta semanal de estudo ─────────────────────
    // Uma linha por estudante (user_id é PK): upsert cria/troca o
    // objectivo (1–70 aulas/semana). Ninguém toca na linha dos outros.
    case 'study_goals': {
      if (!uid) return deny('Sessão necessária')
      if (body.op === 'insert' || body.op === 'upsert') {
        if (payload) {
          payload.user_id = uid
          const v = Math.round(Number(payload.weekly_target))
          if (!Number.isFinite(v) || v < 1 || v > 70) return deny('Meta inválida (1–70 aulas por semana)')
          payload.weekly_target = v
        } else return deny('Meta em falta')
        break
      }
      if (body.op === 'update') {
        if (payload) {
          const v = Math.round(Number((payload as Record<string, unknown>).weekly_target))
          if (!Number.isFinite(v) || v < 1 || v > 70) return deny('Meta inválida (1–70 aulas por semana)')
          ;(payload as Record<string, unknown>).weekly_target = v
        }
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      if (body.op === 'delete') {
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        break
      }
      break
    }
    // ── v2.53 — V-3: pacotes de cosméticos ────────────────────
    // Leitura pública; escrita (insert/update/delete) só admin.
    case 'shop_bundles': {
      if (body.op !== 'select' && !isAdmin) return deny('Sem permissão')
      if (payload && (body.op === 'insert' || body.op === 'update')) {
        const ids = (payload as Record<string, unknown>).item_ids
        if (ids !== undefined && !Array.isArray(ids)) return deny('item_ids tem de ser uma lista')
        const pp = Number((payload as Record<string, unknown>).price_points)
        if ((payload as Record<string, unknown>).price_points !== undefined && (!Number.isFinite(pp) || pp < 0)) return deny('Preço inválido')
      }
      break
    }
    case 'notifications':
      if (body.op === 'select') {
        if (!uid) { filters.push({ op: 'eq', col: 'user_id', val: null }); }
        else filters.push({ op: 'or', val: `user_id.eq.${uid},user_id.eq.null` })
      }
      // v2.19: envio centralizado em /api/notifications; update apenas nas próprias
      // v2.34: dono de instituição comunica com membros e alunos dos cursos dos membros
      if (body.op === 'insert' && !isStaff) {
        const target = String(payload?.user_id || '')
        if (!target) return deny('Sem permissão')
        const instId = await ownedInstitutionFor()
        if (!instId) return deny('Sem permissão')
        // alvo 1: membro activo da instituição
        let orgOk = false
        try {
          const m = await db().from('institution_members').select('id').eq('institution_id', instId).eq('user_id', target).eq('status', 'active').limit(1)
          orgOk = !!((m.data as unknown as { id: string }[]) || []).length
        } catch { orgOk = false }
        // alvo 2: aluno inscrito num curso de um membro da instituição
        if (!orgOk) {
          try {
            const mems = await db().from('institution_members').select('user_id').eq('institution_id', instId).eq('status', 'active')
            const ids = ((mems.data as unknown as { user_id: string }[]) || []).map((m) => m.user_id)
            if (ids.length) {
              const crs = await db().from('courses').select('id').in('instructor_id', ids)
              const cids = ((crs.data as unknown as { id: string }[]) || []).map((c) => c.id)
              if (cids.length) {
                const enr = await db().from('enrollments').select('id').eq('student_id', target).in('course_id', cids).limit(1)
                orgOk = !!((enr.data as unknown as { id: string }[]) || []).length
              }
            }
          } catch { orgOk = false }
        }
        if (!orgOk) return deny('Sem permissão para notificar este utilizador')
        if (payload) payload.created_by = uid
        break
      }
      if (body.op === 'insert' && isStaff) {
        if (payload) payload.created_by = uid
        break
      }
      if (body.op === 'update') {
        if (!uid) return deny('Sessão necessária')
        if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
        if (payload) { for (const k of Object.keys(payload)) if (k !== 'read_at') delete payload[k] }
      }
      if (body.op === 'delete' && !isAdmin) return deny('Sem permissão')
      break
    // v2.19: mensagens — estudante só conversa com formadores dos cursos inscritos,
    // formador só com alunos inscritos nos seus cursos;
    // v2.57: a administração TAMBÉM inicia conversas (com qualquer utilizador) —
    // o requisito-formador não pode ficar bloqueado pela porta de inscrição
    case 'conversations':
      if (body.op === 'select' && !isStaff) {
        // apenas conversas onde participa
        // (implementado em /api/views para join; aqui filtro básico)
      }
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const other = payload?.participant1 === uid ? payload?.participant2 : payload?.participant1
        if (!other || (payload?.participant1 !== uid && payload?.participant2 !== uid)) return deny('Sem permissão')
        if (payload) { payload.participant1 = uid; payload.participant2 = other; payload.updated_at = new Date().toISOString() }
        if (role === 'admin') {
          // equipa de moderação: confia-se nela para conversar com qualquer utilizador
        } else if (role === 'student') {
          // v2.39: AMIGOS aceites podem conversar directamente
          const { data: fr } = await db().from('friendships').select('status, requester_id, addressee_id')
            .or(`and(requester_id.eq.${uid},addressee_id.eq.${String(other)}),and(requester_id.eq.${String(other)},addressee_id.eq.${uid})`)
          const isFriend = !!(fr || []).find((f) => (f as Record<string, unknown>).status === 'accepted')
          if (!isFriend) {
            // formadores dos cursos em que o estudante está inscrito
            const { data: enr } = await db().from('enrollments').select('course_id').eq('student_id', uid as string)
            const courseIds = ((enr || []) as Record<string, unknown>[]).map((e) => String(e.course_id))
            if (!courseIds.length) return deny('Inscreve-te num curso, adiciona o formador como amigo, ou ele a ti, para conversarem')
            const { data: crs } = await db().from('courses').select('instructor_id').in('id', courseIds)
            const instructorIds = new Set(((crs || []) as Record<string, unknown>[]).map((c) => String(c.instructor_id)))
            const { data: otherP } = await db().from('profiles').select('role').eq('id', String(other)).maybeSingle()
            const otherRole = String((otherP as Record<string, unknown> | null)?.role || '')
            if (otherRole === 'student' || !instructorIds.has(String(other))) return deny('Só podes conversar com formadores dos teus cursos ou com amigos')
          }
        } else if (role === 'instructor') {
          // v2.39: amigos também; caso contrário, apenas alunos inscritos nos cursos do formador
          const { data: fr } = await db().from('friendships').select('status, requester_id, addressee_id')
            .or(`and(requester_id.eq.${uid},addressee_id.eq.${String(other)}),and(requester_id.eq.${String(other)},addressee_id.eq.${uid})`)
          const isFriend = !!(fr || []).find((f) => (f as Record<string, unknown>).status === 'accepted')
          if (!isFriend) {
            const { data: crs } = await db().from('courses').select('id').eq('instructor_id', uid as string)
            const courseIds = ((crs || []) as Record<string, unknown>[]).map((c) => String(c.id))
            if (!courseIds.length) return deny('Cria um curso primeiro — ou adiciona amigos para conversares')
            const { data: enr } = await db().from('enrollments').select('student_id').in('course_id', courseIds).eq('student_id', String(other))
            if (!enr || enr.length === 0) return deny('Só podes conversar com alunos dos teus cursos ou com amigos')
          }
        } else {
          return deny('Sem permissão')
        }
      }
      if (body.op === 'delete' && !isAdmin) return deny('Apenas administradores')
      break
    case 'messages':
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        const convId = payload?.conversation_id
        const { data: conv } = await db().from('conversations').select('*').eq('id', String(convId)).maybeSingle()
        const c = conv as Record<string, unknown> | null
        // v2.19: apenas participantes enviam (admin lê, não conversa)
        if (!c || (c.participant1 !== uid && c.participant2 !== uid)) return deny('Sem permissão')
        if (payload) {
          payload.sender_id = uid
          // v2.60 (Lote O): anexos + citação — validação server-side
          const aUrl = typeof payload.attachment_url === 'string' ? payload.attachment_url : ''
          const bodyText = String(payload.body ?? '').trim()
          // corpo vazio SÓ quando há anexo (coluna body é NOT NULL → '')
          if (!bodyText && !aUrl) return deny('Mensagem vazia')
          if (aUrl) {
            if (!aUrl.startsWith('data:') || aUrl.length > 2_000_000) return deny('Anexo inválido')
            const nm = typeof payload.attachment_name === 'string' ? payload.attachment_name : ''
            if (nm.length > 200) return deny('Nome do ficheiro demasiado longo')
            payload.attachment_name = nm
            const sz = payload.attachment_size === undefined || payload.attachment_size === null ? NaN : Number(payload.attachment_size)
            if (Number.isInteger(sz) && sz >= 0 && sz <= 1_900_000) payload.attachment_size = sz
            else if (Number.isNaN(sz)) payload.attachment_size = null
            else return deny('Anexo inválido')
            const ty = typeof payload.attachment_type === 'string' ? payload.attachment_type.slice(0, 120) : ''
            payload.attachment_type = ty || null
            payload.body = bodyText
          } else {
            delete payload.attachment_url
            delete payload.attachment_name
            delete payload.attachment_type
            delete payload.attachment_size
          }
          // citação: a mensagem citada tem de pertencer à MESMA conversa
          const rt = payload.reply_to ? String(payload.reply_to) : ''
          if (rt) {
            const { data: ref } = await db().from('messages').select('id, conversation_id').eq('id', rt).maybeSingle()
            const refRow = ref as Record<string, unknown> | null
            if (!refRow || String(refRow.conversation_id) !== String(convId)) return deny('Mensagem citada inválida')
          } else delete payload.reply_to
        }
        await db().from('conversations').update({ updated_at: new Date().toISOString() } as never).eq('id', String(convId)).then(() => {})
      } else if (body.op === 'select' && !isStaff) {
        // busca conversas do utilizador para filtrar mensagens
        const { data: convs } = await db().from('conversations').select('*')
          .or(uid ? `participant1.eq.${uid},participant2.eq.${uid}` : 'participant1.eq.none')
          .then((r) => r) as unknown as { data: Record<string, unknown>[] }
        const ids = (convs || []).map((c) => c.id as string)
        if (!filters.some((f) => f.col === 'conversation_id')) {
          filters.push({ op: 'in', col: 'conversation_id', val: ids.length ? ids : ['none'] })
        }
      }
      // v2.19: moderação — apenas admin apaga mensagens
      if (body.op === 'delete' && !isAdmin) return deny('Apenas administradores (moderação)')
      // v2.59 (N-1): marcar como LIDAS — o servidor FORÇA os filtros: só mensagens
      // RECEBIDAS (sender ≠ eu) de conversas EM QUE PARTICIPO, apenas a coluna read_at
      if (body.op === 'update') {
        if (!uid) return deny('Sessão necessária')
        const stamp = new Date().toISOString()
        const convId = filters.find((f) => f.col === 'conversation_id')?.val
        let mq = db().from('messages').update({ read_at: stamp } as never).neq('sender_id', uid).or('read_at.is.null')
        if (convId) {
          const { data: conv } = await db().from('conversations').select('participant1, participant2').eq('id', String(convId)).maybeSingle()
          const c = conv as Record<string, unknown> | null
          if (!c || (c.participant1 !== uid && c.participant2 !== uid)) return deny('Sem permissão')
          mq = mq.eq('conversation_id', String(convId))
        } else {
          const { data: mine } = await db().from('conversations').select('id').or(`participant1.eq.${uid},participant2.eq.${uid}`)
          const ids = ((mine || []) as Record<string, unknown>[]).map((x) => String(x.id))
          mq = mq.in('conversation_id', ids.length ? ids : ['none'])
        }
        const { data: done, error } = await mq.select('id')
        if (error) return deny(error.message)
        return NextResponse.json({ data: { ok: true, count: ((done || []) as unknown[]).length } })
      }
      break
    case 'tickets':
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
      if (body.op === 'insert') {
        // v2.145 (BD): formulário de contacto PÚBLICO — um visitante SEM sessão
        // pode abrir um ticket da categoria «Contacto» (o corpo da mensagem
        // chega à equipa via ticket_replies + e-mail); com sessão, o dono é o
        // utilizador autenticado (comportamento anterior mantido)
        if (!uid) {
          if (String(payload?.category || '') !== 'Contacto') return deny('Sessão necessária')
          if (payload) { payload.user_id = null; payload.status = 'open'; payload.priority = 'medium' }
        } else if (payload) payload.user_id = uid
      }
      if (body.op === 'update' && !isStaff) {
        // estudante pode fechar apenas o seu ticket
        filters.push({ op: 'eq', col: 'user_id', val: uid })
        if (payload && payload.status !== 'closed') return deny('Sem permissão')
      }
      if (body.op === 'delete' && !isAdmin) return deny('Sem permissão')
      break
    case 'ticket_replies':
      if (body.op === 'select' && !isStaff) {
        const { data: myTickets } = await db().from('tickets').select('id').eq('user_id', uid as string).then((r) => r) as unknown as { data: Record<string, unknown>[] }
        const ids = (myTickets || []).map((t) => t.id as string)
        filters.push({ op: 'in', col: 'ticket_id', val: ids.length ? ids : ['none'] })
      }
      if (body.op === 'insert') {
        if (uid) { if (payload) payload.is_admin = isAdmin }
        else {
          // v2.145 (BD): corpo do formulário de contacto público — um visitante
          // sem sessão só acrescenta a mensagem a um ticket ANÓNIMO (user_id
          // nulo, categoria «Contacto») criado no mesmo envio
          const { data: tkAnon } = await db().from('tickets').select('id').eq('id', String(payload?.ticket_id || '')).is('user_id', null).maybeSingle()
          if (!tkAnon) return deny('Sessão necessária')
          if (payload) { payload.user_id = null; payload.is_admin = false }
        }
      }
      break
    case 'activity_logs':
      if (body.op !== 'select' || !isAdmin) return deny('Apenas administradores')
      break
    case 'assignment_submissions': {
      // v2.21: entrega/reentrega do próprio trabalho; correcção apenas pelo formador dono do curso ou admin
      if (body.op === 'insert') {
        if (!uid) return deny('Sessão necessária')
        if (payload) { payload.user_id = uid; payload.status = 'submitted'; payload.grade = null; delete payload.feedback }
        const aid = String(payload?.assignment_id || '')
        // v2.117 (roadmap): DURAÇÃO do trabalho — valida a janela [opens_at, due_date]
        // no SERVIDOR (o cliente também bloqueia, mas nunca se confia só no cliente)
        const { data: asg } = await db().from('assignments').select('course_id, opens_at, due_date').eq('id', aid).maybeSingle()
        if (!asg) return deny('Trabalho não encontrado')
        const asgRow = asg as Record<string, unknown>
        const nowMs = Date.now()
        if (asgRow.opens_at && nowMs < new Date(String(asgRow.opens_at)).getTime()) return deny('Este trabalho ainda não está aberto — abre em ' + new Date(String(asgRow.opens_at)).toLocaleString('pt-PT'))
        if (asgRow.due_date && nowMs > new Date(String(asgRow.due_date)).getTime()) return deny('Este trabalho está encerrado — o prazo terminou')
        const asgCourse = String(asgRow.course_id || '')
        if (role === 'student') {
          const { data: enr } = await db().from('enrollments').select('id').eq('course_id', asgCourse).eq('student_id', uid as string).limit(1)
          if (!enr || enr.length === 0) return deny('Inscreve-te no curso para entregares este trabalho')
        } else if (!isStaff) return deny('Sem permissão')
      }
      if (body.op === 'select' && role === 'student') filters.push({ op: 'eq', col: 'user_id', val: uid })
      if (body.op === 'update') {
        const sid = String(filters.find((f) => f.col === 'id')?.val || '')
        const { data: sub } = await db().from('assignment_submissions').select('user_id, status, assignment_id').eq('id', sid).maybeSingle()
        const row = sub as Record<string, unknown> | null
        if (!row) return deny('Entrega não encontrada')
        if (isStaff) {
          // dono do curso do trabalho (ou admin)
          if (!isAdmin) {
            const { data: asg } = await db().from('assignments').select('course_id').eq('id', String(row.assignment_id)).maybeSingle()
            if (!asg || !(await isCourseOwner(user, String((asg as Record<string, unknown>).course_id)))) return deny('Sem permissão')
          }
          if (payload) { payload.status = 'graded'; payload.graded_at = new Date().toISOString() }
        } else {
          // reentrega: só o autor e enquanto não estiver corrigida
          if (row.user_id !== uid) return deny('Sem permissão')
          if (row.status === 'graded') return deny('Trabalho já corrigido — fala com o formador')
          // v2.117: reentrega também respeita a janela do trabalho (só quando
          // o payload muda o conteúdo — a correcção do formador não passa aqui)
          if (payload && (payload.body !== undefined || payload.file_base64 !== undefined)) {
            const { data: asg2 } = await db().from('assignments').select('opens_at, due_date').eq('id', String(row.assignment_id)).maybeSingle()
            const w2 = (asg2 || {}) as Record<string, unknown>
            const now2 = Date.now()
            if (w2.opens_at && now2 < new Date(String(w2.opens_at)).getTime()) return deny('Este trabalho ainda não está aberto — abre em ' + new Date(String(w2.opens_at)).toLocaleString('pt-PT'))
            if (w2.due_date && now2 > new Date(String(w2.due_date)).getTime()) return deny('Este trabalho está encerrado — o prazo terminou')
          }
          if (payload) { delete payload.grade; delete payload.feedback; delete payload.status; delete payload.user_id; payload.updated_at = new Date().toISOString() }
        }
      }
      if (body.op === 'delete' && !isAdmin) return deny('Sem permissão')
      break
    }
    case 'question_bank': {
      // v2.9: banco de perguntas — cada formador gere só as suas; admin vê tudo
      // v2.118: banco PARTILHADO — o select devolve as perguntas de TODOS os
      // formadores (é o que permite reutilizar; apagar/editar continua só do
      // autor — o cliente esconde o botão de apagar das perguntas alheias)
      if (body.op === 'insert') {
        if (!isStaff) return deny('Apenas instrutores e administradores')
        if (payload) payload.owner_id = uid
      } else if (body.op === 'select') {
        if (!isStaff) return deny('Apenas instrutores e administradores')
      } else {
        if (!isStaff) return deny('Apenas instrutores e administradores')
        if (!isAdmin) {
          const id = filters.find((f) => f.col === 'id')?.val
          const { data } = await db().from('question_bank').select('owner_id').eq('id', String(id)).maybeSingle()
          if (!data || (data as Record<string, unknown>).owner_id !== uid) return deny('Sem permissão')
        }
      }
      break
    }
    case 'study_streaks':
      // leitura do próprio streak (admin vê tudo) — escrita só via RPC touch_streak
      if (body.op !== 'select' || !uid) return deny('Sem permissão')
      if (!isAdmin) filters.push({ op: 'eq', col: 'user_id', val: uid })
      break
    case 'invoices':
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'site_settings':
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'testimonials':
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'status', val: 'approved' })
      if (body.op === 'insert') {
        // público pode submeter (fica pendente); utilizador autenticado fica associado
        if (payload) { payload.status = 'pending'; if (uid && !payload.user_id) payload.user_id = uid }
      }
      if ((body.op === 'update' || body.op === 'delete') && !isAdmin) return deny('Apenas administradores')
      break
    case 'partners':
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'status', val: 'active' })
      if (body.op !== 'select' && !isAdmin) return deny('Apenas administradores')
      break
    case 'donations':
      if (body.op === 'select' && !isStaff) filters.push({ op: 'eq', col: 'status', val: 'confirmed' })
      if (body.op === 'insert') {
        if (payload) payload.status = 'pending'
        await logActivity(uid, String(payload?.donor_name || 'Anónimo'), 'donation.submitted', `Doação de ${payload?.amount} ${payload?.currency || 'MZN'} (${payload?.method || '—'})`)
      }
      if ((body.op === 'update' || body.op === 'delete') && !isAdmin) return deny('Apenas administradores')
      // v2.22: factura da doação aprovada manualmente (idempotente)
      if (body.op === 'update' && payload?.status === 'approved' && isAdmin) {
        const invDid = String(filters.find((f) => f.col === 'id')?.val || '')
        if (invDid) void ensureInvoiceForDonation(invDid)
      }
      break
    case 'partner_applications':
      if (body.op === 'insert') { if (payload) payload.status = 'new' }
      else if (!isAdmin) return deny('Apenas administradores')
      break
    case 'badges':
      if (body.op === 'select') break
      if (!isAdmin) return deny('Apenas administradores')
      break
    case 'user_badges':
      if (body.op === 'select') break
      // inserção/apagação: admin (concessão manual) — o sistema usa RPC service-role
      if (!isAdmin) return deny('Apenas administradores')
      break
    case 'user_points': {
      if (body.op === 'select') break
      // v2.16: ajuste manual de pontos pelo admin (delta + ou −) via RPC idempotente
      if (body.op === 'update' && isAdmin) {
        const target = String(payload?.user_id || filters.find((f) => f.col === 'user_id')?.val || '')
        const delta = Math.round(Number(payload?.points_delta))
        if (!target || !Number.isFinite(delta) || delta === 0) {
          return NextResponse.json({ error: 'Ajuste inválido' }, { status: 400 })
        }
        await db().rpc('add_points', { p_user: target, p_action: 'manual', p_ref: `admin-${Date.now()}`, p_points: delta })
        await db().rpc('check_badges', { p_user: target })
        await logActivity(uid, user?.full_name || '', 'points.adjusted', `${target} ${delta > 0 ? '+' : ''}${delta}`)
        const { data: up } = await db().from('user_points').select('points').eq('user_id', target).maybeSingle()
        return NextResponse.json({ data: { user_id: target, points: (up as Record<string, unknown> | null)?.points ?? 0 } })
      }
      return deny('Pontos são calculados pelo sistema')
    }
    case 'points_ledger':
      if (body.op !== 'select') return deny('Apenas leitura')
      if (!isStaff) filters.push({ op: 'eq', col: 'user_id', val: uid })
      break
    case 'profiles':
      if (body.op === 'update') {
        const targetId = filters.find((f) => f.col === 'id')?.val
        if (targetId !== uid && !isAdmin) {
          // instrutor pode atualizar nada de outros; apenas self ou admin
          return deny('Sem permissão')
        }
        if (!isAdmin && payload) {
          // não-admin não pode mudar role/status nem conceder VIP/cosméticos a si próprio
          delete payload.role; delete payload.status; delete payload.vip_until; delete payload.equipped_tag_id; delete payload.equipped_frame_id
        }
      }
      if (body.op === 'delete' && !isAdmin) return deny('Apenas administradores')
      if (body.op === 'insert' && !isAdmin) return deny('Apenas administradores')
      break
  }

  // ── Executar ──────────────────────────────────────────────────
  try {
    const client = db()

    // v2.7: slug automático — no insert gera a partir do título se ausente;
    // no update só normaliza quando o slug vem no payload (nunca reescreve por conta própria)
    if (payload && (body.op === 'insert' || (body.op === 'update' && 'slug' in payload)) && SLUG_TABLES.has(T)) {
      payload.slug = await ensureUniqueSlug(
        T,
        String(payload.slug || ''),
        String(payload.title || payload.name || ''),
        body.op === 'update' ? String(filters.find((f) => f.col === 'id')?.val || '') || null : null,
      )
    }
     
    let q: any = client.from(T)

    if (body.op === 'select') {
      q = q.select('*', { count: body.count ? 'exact' : undefined })
      for (const f of filters) {
        if (f.op === 'or') q = q.or(f.val as string)
        else q = q[f.op](f.col as string, f.val)
      }
      if (body.order) q = q.order(body.order.col, { ascending: body.order.ascending !== false })
      if (body.range) q = q.range(body.range[0], body.range[1])
      else if (body.limit) q = q.limit(body.limit)
      let res
      if (body.single) res = await q.maybeSingle()
      else res = await q.then ? await q : await q
      let rows = res.data as Record<string, unknown>[] | Record<string, unknown> | null
      // sanitizar settings sensíveis para não-admins
      if (T === 'site_settings' && !isAdmin) {
        const list = Array.isArray(rows) ? rows : rows ? [rows] : []
        rows = (list as Record<string, unknown>[]).filter((r) => !SENSITIVE_SETTINGS.includes(String(r.key)))
      }
      if (T === 'profiles' && !isStaff && Array.isArray(rows)) {
        rows = rows.map((r) => ({ id: r.id, full_name: r.full_name, avatar_base64: r.avatar_base64, role: r.role }))
      }
      const responseList = Array.isArray(rows) ? rows : rows ? [rows] : null
      const sanitizedList = hideSensitiveResponseFields(T, responseList)
      rows = Array.isArray(rows) ? sanitizedList : sanitizedList?.[0] || null
      return NextResponse.json({ data: rows, count: res.count ?? null })
    }

    // mutações
    // v2.115: site_settings não é escombreira (esteve em 93% da quota de 500 MB
    // com binários base64) — valores >600 KB nunca entram por esta rota
    if (T === 'site_settings' && payload && JSON.stringify(payload).length > 600_000) {
      return NextResponse.json({ error: 'Valor demasiado grande para site_settings (>600 KB) — use GitHub Releases/Storage' }, { status: 413 })
    }
    if (body.op === 'insert' && payload) {
      // v2.75: tolerante a coluna em falta na BD (repete sem ela em vez de falhar)
      const res = await tolerantWrite(T, payload, async (p) => (await client.from(T).insert(p as Record<string, unknown>).select().single()) as { error: { message: string } | null; data: unknown })
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 400 })
      // notificações automáticas (pagamentos, certificados, tickets, doações, …) — nunca falha
      await notifyDataEvent(T, 'insert', res.data as Record<string, unknown> | null, { uid })
      // v2.145 (BC): registo de actividade automático (auditoria completa)
      logMutation(T, 'insert', res.data as Record<string, unknown> | null, null, user, uid)
      // v2.39: menções @username em mensagens directas → notificações
      if (T === 'messages' && res.data) {
        const row = res.data as Record<string, unknown>
        void dmMentionNotify(String(row.conversation_id || ''), String(row.body || ''), uid || '', user?.full_name || '')
      }
      // v2.8: gamificação — pontos por lição/quiz/inscrição/certificado/review
      await awardForMutation(client, T, 'insert', payload, res.data as Record<string, unknown> | null, uid)
      // v2.50 — S-1: nova dúvida → notifica o formador do curso
      if (T === 'lesson_qa' && res.data) {
        const row = res.data as Record<string, unknown>
        void qaNotifyInstructor(String(row.course_id || ''), String(row.lesson_id || ''), uid || '', user?.full_name || 'Um estudante', String(row.question || '')).catch(() => {})
        // v2.90: moderação IA — sinaliza conteúdo sensível ANTES de o formador ver
        // (a dúvida já está gravada; a IA oculta com razão se for o caso; falha = fica visível)
        await moderateQaInsert(client, row)
      }
      // v2.43: recalcula o progresso da inscrição no servidor
      if (T === 'lesson_progress' && (payload as Record<string, unknown>)?.is_completed === true && res.data) {
        const row = res.data as Record<string, unknown>
        await recalcEnrollmentProgress(client, String(row.user_id || (payload as Record<string, unknown>).user_id || uid || ''), String(row.course_id || (payload as Record<string, unknown>).course_id || ''))
      }
      return NextResponse.json({ data: res.data })
    }
    if (body.op === 'upsert' && payload) {
      // v2.75: tolerante a coluna em falta na BD (repete sem ela em vez de falhar)
      // v2.76: alvo de conflito — upsert SEM onConflict conflige com a PK (id);
      // lesson_progress tem índice único (lesson_id,user_id) e o heartbeat já cria a
      // linha ao abrir a aula → "duplicate key … lesson_progress_lesson_id_user_id_key".
      // Usa o conflito explícito do cliente (body.conflict) ou o padrão por tabela.
      const conflict = (typeof body.conflict === 'string' && body.conflict.trim()) || UPSERT_CONFLICTS[T] || ''
      const res = await tolerantWrite(T, payload, async (p) => (await (conflict
        ? client.from(T).upsert(p as Record<string, unknown>, { onConflict: conflict })
        : client.from(T).upsert(p as Record<string, unknown>)
      ).select().single()) as { error: { message: string } | null; data: unknown })
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 400 })
      await notifyDataEvent(T, 'update', res.data as Record<string, unknown> | null, { prev: prevRow, uid })
      // v2.145 (BC): registo de actividade automático (auditoria completa)
      logMutation(T, 'upsert', res.data as Record<string, unknown> | null, prevRow, user, uid)
      // v2.8: gamificação — lições concluídas via upsert (sala de aula)
      await awardForMutation(client, T, 'insert', payload, res.data as Record<string, unknown> | null, uid)
      // v2.43: recalcula o progresso da inscrição no servidor (antes o cliente
      // tentava actualizar enrollments e levava "Sem permissão" — o progresso
 // ficava 0% em todo o lado excepto na sala de aula)
      if (T === 'lesson_progress' && (payload as Record<string, unknown>)?.is_completed === true && res.data) {
        const row = res.data as Record<string, unknown>
        await recalcEnrollmentProgress(client, String(row.user_id || (payload as Record<string, unknown>).user_id || uid || ''), String(row.course_id || (payload as Record<string, unknown>).course_id || ''))
      }
      return NextResponse.json({ data: res.data })
    }
    // v2.19 FIX: delete não precisa de payload — antes, TODOS os deletes da UI
    // caíam em "Pedido mal formado" (payload undefined). Update mantém exigência.
    if ((body.op === 'update' && payload !== undefined) || body.op === 'delete') {
      // v2.75: tolerante a coluna em falta na BD — reconstrói o builder em cada tentativa
      const res = await tolerantWrite(T, payload, async (p) => {
        let mq: any = client.from(T)
        mq = body.op === 'update' ? mq.update(p as Record<string, unknown>) : mq.delete()
        for (const f of filters) {
          if (f.op === 'or') continue
          mq = mq[f.op](f.col, f.val)
        }
        // update pode corresponder a 0 linhas (ex.: desligar a aula anterior de
        // um teste novo ainda sem aula) — maybeSingle devolve data:null nesse
        // caso; .single() falhava com «Cannot coerce the result to a single
        // JSON object» (PGRST116) e abortava operações legítimas
        return (body.op === 'update' ? await mq.select().maybeSingle() : await mq) as { error: { message: string } | null; data: unknown }
      })
      if (res.error) return NextResponse.json({ error: res.error.message }, { status: 400 })
      if (body.op === 'update') {
        await notifyDataEvent(T, 'update', res.data as Record<string, unknown> | null, { prev: prevRow, uid })
        // v2.145 (BC): registo de actividade automático (auditoria completa)
        logMutation(T, 'update', res.data as Record<string, unknown> | null, prevRow, user, uid)
        // v2.8: gamificação — conclusão de curso (is_completed)
        await awardForMutation(client, T, 'update', payload, res.data as Record<string, unknown> | null, uid)
        // v2.50 — S-1: resposta à dúvida → notifica o autor da pergunta
        if (T === 'lesson_qa' && res.data) {
          const row = res.data as Record<string, unknown>
          void qaNotifyStudent(String(row.user_id || ''), String(row.course_id || ''), String(row.lesson_id || ''), user?.full_name || 'O formador').catch(() => {})
        }
      } else {
        // v2.145 (BC): auditoria dos DELETEs — a identidade vem dos filtros
        // (prevRow só existe em alguns fluxos custom)
        const delId = String(filters.find((f) => f.col === 'id')?.val || '')
        logMutation(T, 'delete', delId ? { id: delId } : null, prevRow, user, uid)
      }
      return NextResponse.json({ data: res.data })
    }
    return NextResponse.json({ error: 'Pedido mal formado' }, { status: 400 })
  } catch (e) {
    if (e instanceof DbNotConfiguredError) throw e
    const msg = e instanceof Error ? e.message : 'Erro no servidor'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
