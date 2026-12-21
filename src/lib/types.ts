// Carsai LMS — Tipos de base de dados (Supabase / Postgres)
export type Role = 'admin' | 'instructor' | 'student'

// v2.91: categorias do fórum da comunidade (fixas, validadas no servidor
// no insert; o texto visível é i18n — forum.cat.*)
export const FORUM_CATEGORIES = ['general', 'courses', 'questions', 'suggestions', 'offtopic'] as const
export type ForumCategory = (typeof FORUM_CATEGORIES)[number]

export type CourseStatus = 'draft' | 'pending' | 'published' | 'rejected'
export type LessonType = 'video' | 'text' | 'pdf' | 'quiz' | 'assignment' | 'live'
export type PaymentStatus = 'pending' | 'approved' | 'rejected'
export type TicketStatus = 'open' | 'answered' | 'closed'

export interface Profile {
  id: string
  full_name: string
  email: string
  phone?: string | null
  avatar_base64?: string | null
  role: Role
  bio?: string | null
  status: 'active' | 'suspended'
  fcm_token?: string | null
  preferences?: Record<string, unknown>
  // v2.39: @username público + VIP
  username?: string | null
  // v2.18: cosméticos equipados + VIP (loja)
  equipped_tag_id?: string | null
  equipped_frame_id?: string | null
  // v2.40: capa (banner) do perfil — loja (equipped_cover_id) ou upload próprio (VIP/verificado)
  equipped_cover_id?: string | null
  cover_url?: string | null
  vip_until?: string | null
  // v2.31: formador verificado (KYC)
  verified?: boolean
  verified_at?: string | null
  verification_doc?: string | null
  created_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  icon?: string | null
  status: number
  created_at: string
}

export interface Course {
  id: string
  instructor_id: string
  category_id?: string | null
  title: string
  slug: string
  description?: string | null
  short_description?: string | null
  thumbnail_base64?: string | null
  price: number
  discount_price?: number | null
  currency: string
  level: 'beginner' | 'intermediate' | 'advanced'
  language: string
  duration?: number | null
  is_featured: boolean
  is_free: boolean
  // v2.65 (T-5): opt-in do formador/admin — /verify/<serial> mostra carga
  // horária e nota final do estudante (média dos quizzes)
  show_grades_on_verify?: boolean | null
  // v2.116.3 (roadmap): motivo do certificado ESCOLHIDO pelo admin/formador —
  // '' ou ausente = automático (categoria + título); ver CERT_MOTIFS
  certificate_motif?: string | null
  // v2.140 (AO): drip content — intervalo em DIAS entre aulas (0 = desligado):
  // a aula de índice N abre N × drip_days dias depois da inscrição
  drip_days?: number | null
  // v2.169 (EM): TIPO DE CURSO — separação clara entre os dois formatos:
  //   • 'standard' (omissão/legado): aulas fixas (vídeo/texto/pdf/quiz/trabalho),
  //     o estudante avança no seu ritmo — aulas «ao vivo» são RECUSADAS;
  //   • 'live': TODAS as aulas são sessões agendadas (lesson_type 'live' com
  //     scheduled_at) — datas/horas marcadas, progresso conta as sessões.
  course_type?: 'standard' | 'live' | null
  status: CourseStatus
  created_at: string
  // agregados (join calculado)
  total_students?: number
  total_lessons?: number
  rating?: number
  instructor_name?: string
  category_name?: string
}

export interface Lesson {
  id: string
  course_id: string
  title: string
  description?: string | null
  lesson_type: LessonType
  content?: string | null
  video_url?: string | null
  pdf_base64?: string | null
  quiz_id?: string | null
  duration?: number | null
  is_free: boolean
  // v2.40: prévia ÚNICA do curso (escolhida no editor; fallback = primeira aula)
  is_preview?: boolean
  sort_order: number
  status: number
  // v2.18: legendas do player — [{lang,label,src}] (src = URL ou base64 VTT)
  subtitles?: { lang: string; label: string; src: string }[] | null
  // v2.21: aula ao vivo — quando começa e onde entra (Meet/Zoom/Teams/Jitsi)
  scheduled_at?: string | null
  live_url?: string | null
  // v2.56 (Y-1): módulo do curso — etiqueta de texto livre que agrupa aulas
  module_name?: string | null
  created_at: string
}

export type QuizKind = 'exercise' | 'periodic' | 'final'

export interface Quiz {
  id: string
  lesson_id?: string | null
  course_id: string
  title: string
  passing_score: number
  time_limit?: number | null
  // v2.117 (roadmap): tipo de teste — exercício da aula, periódico (após a
  // aula after_lesson_id) ou final (curso 100% concluído)
  kind?: QuizKind | null
  after_lesson_id?: string | null
  created_at: string
}

export interface QuizQuestion {
  id: string
  quiz_id: string
  question_type: 'multiple_choice' | 'short_answer'
  question_text: string
  options?: { id: string; text: string }[] | null
  correct_answer: string
  points: number
  sort_order: number
}

export interface QuizAttempt {
  id: string
  quiz_id: string
  lesson_id?: string | null
  user_id: string
  answers?: { question_id: string; answer_text: string; is_correct?: boolean }[] | null
  score: number
  status: 'in_progress' | 'submitted' | 'graded'
  feedback?: string | null
  created_at: string
}

export interface Enrollment {
  id: string
  course_id: string
  student_id: string
  progress: number
  is_completed: boolean
  status: 'active' | 'cancelled' | 'completed'
  created_at: string
  completed_at?: string | null
  // agregados
  course_title?: string
  course_thumbnail?: string | null
  student_name?: string
  total_lessons?: number
  completed_lessons?: number
}

export interface LessonProgress {
  id: string
  enrollment_id: string
  lesson_id: string
  user_id: string
  course_id: string
  is_completed: boolean
  completed_at?: string | null
}

export interface Payment {
  id: string
  user_id: string
  course_id: string
  method: string
  reference?: string | null
  proof_base64?: string | null
  amount: number
  currency: string
  status: PaymentStatus
  note?: string | null
  // v2.18: provedor automático + referência de checkout
  provider?: string | null
  checkout_ref?: string | null
  // v2.23/2.33: assinatura (prem_plan) e tipo de pagamento (curso/certificado)
  prem_plan?: 'monthly' | 'yearly' | null
  pay_kind?: 'course' | 'premium' | 'certificate' | string | null
  coupon_code?: string | null
  created_at: string
  // agregados
  user_name?: string
  course_title?: string
}

export interface Coupon {
  id: string
  code: string
  discount_percent: number
  max_uses: number
  uses: number
  valid_until?: string | null
  status: number
  course_id?: string | null
  category_id?: string | null
  // v2.50 — S-6: cupões também para trilhas (desconto no certificado)
  path_id?: string | null
  path_title?: string
  course_title?: string
  category_name?: string
  created_at: string
}

export interface Certificate {
  id: string
  user_id: string
  course_id: string
  serial: string
  issued_at: string
  student_name?: string
  course_title?: string
}

// v2.35: certificado de trilha (learning path certificate)
export interface PathCertificate {
  id: string
  user_id: string
  path_id: string
  serial: string
  issued_at: string
  path_title?: string
}

export interface Review {
  id: string
  course_id: string
  user_id: string
  rating: number
  comment?: string | null
  created_at: string
  user_name?: string
}

export interface Post {
  id: string
  author_id: string
  title: string
  slug: string
  excerpt?: string | null
  content?: string | null
  cover_base64?: string | null
  // v2.43: miniatura própria do post (carregada no editor; a capa antiga raramente existe)
  thumbnail_base64?: string | null
  category?: string | null
  status: 'draft' | 'published'
  created_at: string
  author_name?: string
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  body: string
  created_at: string
  user_name?: string
  post_title?: string
}

export interface Notification {
  id: string
  user_id: string | null
  title: string
  message: string
  link?: string | null
  type?: string
  read_at?: string | null
  created_at: string
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  body: string
  read_at?: string | null
  created_at: string
  sender_name?: string
  // v2.60 (Lote O): citação (reply_to → messages.id) + anexos (data-URL — sem storage)
  reply_to?: string | null
  attachment_url?: string | null
  attachment_name?: string | null
  attachment_type?: string | null
  attachment_size?: number | null
}

export interface Conversation {
  id: string
  participant1: string
  participant2: string
  updated_at: string
  // agregados
  other_name?: string
  other_role?: string
  last_message?: string
}

export interface Ticket {
  id: string
  user_id: string
  subject: string
  category?: string | null
  priority: 'low' | 'medium' | 'high'
  status: TicketStatus
  created_at: string
  user_name?: string
}

export interface TicketReply {
  id: string
  ticket_id: string
  user_id: string
  body: string
  is_admin: boolean
  created_at: string
  user_name?: string
}

export interface ActivityLog {
  id: string
  user_id?: string | null
  user_name?: string
  action: string
  details?: string | null
  created_at: string
}

export interface SiteSettings {
  [key: string]: unknown
}

/** v2.36: critério de rubrica (avaliação por critérios nos trabalhos) */
export interface RubricCriterion { id: string; label: string; max: number }
/** v2.36: pontuação gravada por critério (snapshot da correcção) */
export interface RubricScore { id: string; label: string; max: number; score: number }

export interface Assignment {
  id: string
  course_id: string
  lesson_id?: string | null
  title: string
  description?: string | null
  due_date?: string | null
  // v2.117 (roadmap): duração — abre em (null = disponível logo)
  opens_at?: string | null
  created_at: string
  course_title?: string
  // v2.36: rubrica opcional (avaliação por critérios)
  rubric?: RubricCriterion[] | null
  // agregados
  submissions_count?: number
  pending_count?: number
  my_status?: 'none' | 'submitted' | 'graded'
  my_grade?: number | null
  my_feedback?: string | null
  my_submission_id?: string | null
}

export interface AssignmentSubmission {
  id: string
  assignment_id: string
  user_id: string
  body?: string | null
  file_base64?: string | null
  grade?: number | null
  feedback?: string | null
  // v2.36: pontos por critério (snapshot gravado no momento da correcção)
  rubric_scores?: RubricScore[] | null
  status: 'submitted' | 'graded'
  created_at: string
  // v2.21: auditoria de correcção
  graded_at?: string | null
  updated_at?: string | null
  user_name?: string
  avatar_base64?: string | null
}

export interface Invoice {
  id: string
  user_id: string
  payment_id?: string | null
  number: string
  amount: number
  currency: string
  status: 'paid' | 'pending' | 'cancelled'
  created_at: string
  user_name?: string
  course_title?: string
  method?: string
}

// Estatísticas do dashboard
export interface AdminStats {
  total_users: number
  total_students: number
  total_instructors: number
  total_courses: number
  published_courses: number
  total_enrollments: number
  total_revenue: number
  pending_payments: number
  open_tickets: number
  total_posts: number
  enrollments_by_month?: { month: string; count: number }[]
  revenue_by_month?: { month: string; amount: number }[]
  top_courses?: { title: string; students: number }[]
}

export interface InstructorStats {
  total_courses: number
  total_students: number
  total_earnings: number
  avg_rating: number
  pending_reviews: number
  enrollments_by_month?: { month: string; count: number }[]
  students_by_course?: { title: string; students: number }[]
}

export interface StudentStats {
  enrolled_courses: number
  completed_courses: number
  certificates: number
  pending_payments: number
  avg_progress: number
}

// ─── v2.18: Loja, cosméticos e anúncios ──────────────────────
export type ShopKind = 'tag' | 'frame' | 'vip' | 'cover'
export type ShopRarity = 'common' | 'rare' | 'epic' | 'legendary'
// v2.26: cosméticos avançados — formas, animações e GIFs
export type ShopShape = 'pill' | 'rounded' | 'square' | 'hexagon' | 'shield' | 'ring'
export type ShopAnimation = 'none' | 'shine' | 'pulse' | 'rainbow' | 'bounce' | 'float' | 'glow'
/** v2.40: capa (banner) de perfil — imagem (media_url) ou gradiente da loja */
export type ProfileCover = { media_url?: string | null; color_from: string; color_to: string }

export interface ShopItem {
  id: string
  kind: ShopKind
  name: string
  description?: string | null
  icon: string
  color_from: string
  color_to: string
  rarity: ShopRarity
  price_points: number
  duration_days?: number | null
  vip_only: boolean
  is_active: boolean
  // v2.26
  shape?: ShopShape | null
  animation?: ShopAnimation | null
  media_url?: string | null
  text_color?: string | null
  // v2.29: categoria do cosmético (alimenta os filtros por aba da loja)
  category?: string | null
  // v2.51 — B-2: edições limitadas e sazonais (inventário real)
  stock_total?: number | null
  limited_until?: string | null
  collection?: string | null
  sold_count?: number
  created_at?: string
}

// v2.60: formatos de anúncio estilo AdSense — banner (faixa horizontal),
// interstitial (overlay de ecrã inteiro, 1×/sessão) e native (cartão in-feed)
export type AdFormat = 'banner' | 'interstitial' | 'native'

export interface Ad {
  id: string
  name: string
  placement: string
  kind: 'html' | 'js' | 'text' | 'image' | 'video'
  // v2.60: formato de exibição (anúncios antigos sem format → 'banner')
  format?: AdFormat | null
  content: string
  link_url?: string | null
  is_active: boolean
  priority: number
  starts_at?: string | null
  ends_at?: string | null
  impressions: number
  clicks: number
  // v2.62 (Lote Q-3): meta de impressões da campanha (null = sem meta) —
  // ao atingir, o anúncio deixa de ser servido e o parceiro recebe alerta
  impressions_goal?: number | null
  // v2.63 (R-3): teste A/B — criativos alternativos (B…) do mesmo anúncio;
  // a variante A é o content/link_url da própria linha
  // v2.64 (S-4): cada variante tem peso de rotação (sem peso = 1)
  variants?: { content: string; link_url?: string | null; weight?: number | null }[] | null
  // contagens por variante mantidas pelo servidor ({"0":{imp,clk},"1":{…}})
  variant_stats?: Record<string, { imp: number; clk: number }> | null
  // v2.64 (Lote S): segmentação por idioma/país ('pt,en' / 'MZ,PT'; vazio = todos)
  target_langs?: string | null
  target_countries?: string | null
  // v2.65 (T-1): segmentação por dispositivo — '' = todos, 'native' = só na
  // app Android (Cordova), 'web' = só no navegador
  target_device?: string | null
  // v2.66 (U-3): segmentação por categoria — nomes separados por vírgula
  // (case-insensitive); vazio = todas as páginas
  target_categories?: string | null
  // v2.64 (S-2): máximo de intersticiais por utilizador/dia (0 = sem limite)
  frequency_cap?: number | null
  // v2.64 (S-4): peso relativo do criativo A na rotação + vencedor declarado
  // (índice 0 = A, 1 = B, …; null = teste a decorrer)
  ab_weight?: number | null
  winner_variant?: number | null
  // v2.68 (W-1): segundos até o botão de fechar da intersticial aparecer
  // (0 = fechar de imediato; predefinição 10; editor permite 5–15)
  close_after?: number | null
  created_at?: string
}

export interface MyCosmetics {
  items: ShopItem[]
  equipped_tag_id: string | null
  equipped_frame_id: string | null
  equipped_cover_id?: string | null
  // v2.40: capa própria (upload) — presente só para VIP/verificados
  cover_url?: string | null
  vip_until: string | null
}

// ─── v2.31: Verificação KYC · Instituições · Materiais · Comissões ──

// verificação do formador (KYC — certificados/diplomas)
export type KycDocType = 'bi' | 'certificado' | 'licenciatura' | 'mestrado' | 'doutoramento' | 'profissional'
export type KycIdType = 'bi' | 'passaporte' | 'carta_conducao' | 'outro'
export interface KycSubmission {
  id: string
  user_id: string
  full_name: string
  doc_type: KycDocType
  institution_name?: string | null
  doc_name?: string | null
  note?: string | null
  status: 'pending' | 'approved' | 'rejected'
  review_note?: string | null
  reviewed_by?: string | null
  reviewed_at?: string | null
  created_at: string
  // v2.34: KYC completo
  id_type?: KycIdType | string | null
  id_number?: string | null
  nationality?: string | null
  birth_date?: string | null
  profession?: string | null
  // agregados (bandeiras — os base64 nunca saem nas listagens)
  has_doc?: boolean
  has_id_front?: boolean
  has_id_back?: boolean
  has_cert?: boolean
  has_cv?: boolean
  has_photo?: boolean
  // agregados
  user_email?: string
  user_role?: string
}

// instituições — formadores podem ser independentes ou pertencer a uma
export interface Institution {
  id: string
  name: string
  slug: string
  description?: string | null
  logo_base64?: string | null
  website?: string | null
  contact_email?: string | null
  owner_id: string
  verified: boolean
  status: 'active' | 'suspended'
  created_at: string
  // agregados
  members_count?: number
  owner_name?: string
}

export interface InstitutionMember {
  id: string
  institution_id: string
  user_id: string
  member_role: 'owner' | 'instructor'
  payout_note?: string | null
  status: 'pending' | 'active' | 'rejected' | 'left'
  joined_at?: string | null
  created_at: string
  // agregados
  user_name?: string
  user_email?: string
  user_verified?: boolean
  institution_name?: string
}

// marketplace de materiais (livros, manuais, …) — preço em MT (MZN)
export type MaterialType = 'book' | 'manual' | 'slides' | 'exercises' | 'other'
export interface Material {
  id: string
  seller_id: string
  institution_id?: string | null
  title: string
  description?: string | null
  material_type: MaterialType
  price: number
  currency: string
  cover_base64?: string | null
  file_name?: string | null
  status: 'draft' | 'pending' | 'published' | 'rejected'
  review_note?: string | null
  sales_count: number
  created_at: string
  updated_at?: string | null
  // agregados
  seller_name?: string
  seller_verified?: boolean
  institution_name?: string | null
  my_purchase_id?: string | null
  my_purchase_status?: 'pending' | 'approved' | 'rejected' | null
}

export interface MaterialPurchase {
  id: string
  material_id: string
  buyer_id: string
  amount: number
  currency: string
  method: string
  reference?: string | null
  proof_base64?: string | null
  status: 'pending' | 'approved' | 'rejected'
  note?: string | null
  created_at: string
  reviewed_at?: string | null
  // agregados
  material_title?: string
  buyer_name?: string
  buyer_email?: string
  seller_name?: string
}

// repartição de receitas — plataforma 20/25% (independente) · 10(+5)%+10% instituição
export interface EarningEntry {
  id: string
  payment_id?: string | null
  purchase_id?: string | null
  course_id?: string | null
  material_id?: string | null
  instructor_id: string
  institution_id?: string | null
  kind: 'course' | 'material'
  gross_amount: number
  currency: string
  platform_pct: number
  platform_amount: number
  institution_pct: number
  institution_amount: number
  instructor_pct: number
  instructor_amount: number
  verified_at_split: boolean
  created_at: string
  // agregados
  course_title?: string
  material_title?: string
  instructor_name?: string
  institution_name?: string | null
}

// v2.32 — Saques: métodos de pagamento do formador (auto = carteiras móveis,
// manual = banco/outro) e pedidos de saque aprovados pelo administrador.
export interface PayoutMethod {
  id: string
  user_id: string
  kind: 'mpesa' | 'emola' | 'mkesh' | 'bank' | 'other'
  mode: 'auto' | 'manual'
  label: string
  holder_name: string
  account: string
  is_default: boolean
  created_at: string
}

export interface Withdrawal {
  id: string
  user_id: string
  amount: number
  currency: string
  method_id?: string | null
  method_kind: string
  method_mode: 'auto' | 'manual'
  method_details: string
  status: 'pending' | 'approved' | 'paid' | 'rejected'
  note?: string | null
  admin_note?: string | null
  reference?: string | null
  reviewed_by?: string | null
  reviewed_at?: string | null
  paid_at?: string | null
  created_at: string
  // agregados (withdrawals_admin)
  user_name?: string
  user_email?: string
}

// wd_overview — saldo líquido + métodos + histórico numa só resposta
export interface WithdrawOverview {
  summary: {
    net_total: number       // líquido creditado (formador + instituições próprias)
    instructor_total: number
    institution_total: number
    reserved: number        // pendentes + aprovados
    paid_total: number
    available: number       // levantável agora
    min_amount: number
    currency: 'MZN'
  }
  methods: PayoutMethod[]
  withdrawals: Withdrawal[]
}

/** Moldura/cosmético equipado (loja) — contrato de dados partilhado */
export type AvatarFrame = { color_from: string; color_to: string; shape?: string | null; animation?: string | null; media_url?: string | null }
