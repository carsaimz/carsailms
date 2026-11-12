// Carsai LMS — Cliente de API (browser)
'use client'
import { APP_BUNDLE, apiUrl, authHeaders, setAppSession } from './app-shell'

export interface Filter { op: 'eq' | 'neq' | 'in' | 'gte' | 'lte' | 'like' | 'ilike' | 'or'; col: string; val: unknown }

/** v2.27: se o servidor devolveu uma sessão nova (modo app), guarda-a */
function captureSession(json: unknown): void {
  const s = (json as { session?: unknown })?.session
  if (APP_BUNDLE && typeof s === 'string' && s.length > 10) setAppSession(s)
}

// v2.133.1: resposta tolerante partilhada — lê o corpo como TEXTO primeiro; se
// vier HTML/texto puro (ex.: «An error occurred…» do gateway quando a função
// rebenta ou excede o tempo), mostra esse conteúdo (ou o código HTTP) em vez de
// rebentar com «Unexpected token 'A' … is not valid JSON».
async function tolerantJson<T>(r: Response): Promise<T> {
  const raw = await r.text().catch(() => '')
  let json: Record<string, unknown>
  try { json = JSON.parse(raw) as Record<string, unknown> }
  catch { json = { error: (raw || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180) || `HTTP ${r.status}` } }
  if (!r.ok) throw new Error((json as { error?: string }).error || `HTTP ${r.status}`)
  return json as T
}

// ─── v2.158 (DG): cache de leitura da api.view (ver comentário no api.view) ───
const VIEW_TTL_MS = 8_000
const viewCache = new Map<string, { ts: number; p: Promise<{ data: unknown }> }>()
/** Qualquer mutação/troca de sessão invalida — simples e à prova de esquecimento. */
function invalidateViewCache(): void { viewCache.clear() }

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(apiUrl(url), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(body),
  })
  const json = await tolerantJson<Record<string, unknown>>(r)
  captureSession(json)
  // v2.158 (DG): mutações e trocas de sessão limpas a cache de leitura —
  // /api/data (todas as escritas) e /api/auth (login/logout/oauth…). O próprio
  // /api/views NÃO invalida (é o endpoint que a cache serve).
  if (url !== '/api/views') invalidateViewCache()
  return json as T
}

export interface DataReq {
  // v2.91: 'forum_report' / 'qa_report' — ops custom de denúncia (data route)
  // v2.119: 'revoke_enrollment' — revogar matrícula + apagar todo o progresso
  op: 'select' | 'insert' | 'update' | 'upsert' | 'delete' | 'forum_report' | 'qa_report' | 'revoke_enrollment'
  table: string
  filters?: Filter[]
  payload?: Record<string, unknown>
  order?: { col: string; ascending?: boolean }
  limit?: number
  range?: [number, number]
  single?: boolean
  count?: boolean
  conflict?: string // v2.76: alvo de conflito do upsert (ex.: 'lesson_id,user_id')
}

export const api = {
  data: <T = unknown>(req: DataReq) => post<{ data: T; count?: number | null }>('/api/data', req),
  /** v2.39: API social — @username, amizades e grupos (regras validadas no servidor) */
  social: <T = unknown>(action: string, payload: Record<string, unknown> = {}) =>
    post<{ data: T }>('/api/social', { action, ...payload }),
  /** v2.15: diagnóstico do chatbot (admin) — tenta a cadeia de provedores e devolve cada tentativa */
  chatTest: (): Promise<ChatTestResult> => post<ChatTestResult>('/api/chat-test', {}),
  /** v2.11: gestão de base de dados (admin) — tables/browse/delete/export/update/insert/sql
   *  v2.26: + clear_logs (limpar logs) e apply_schema (reparar schema sem SQL Editor) */
  adminDb: <T = unknown>(action: 'tables' | 'browse' | 'delete' | 'export' | 'update' | 'insert' | 'sql' | 'backup' | 'clear_logs' | 'apply_schema' | 'schema_info', payload: Record<string, unknown> = {}) =>
    post<{ data: T }>('/api/admin-db', { action, ...payload }),
  /** v2.12: validação de cupom em tempo real · v2.50 — S-6: também para TRILHAS (pathId) */
  couponCheck: (code: string, courseId?: string, pathId?: string) =>
    post<{ valid: boolean; reason?: string; discount_percent?: number; base_amount?: number; final_amount?: number; currency?: string; is_free?: boolean }>('/api/coupon', { code, ...(courseId ? { course_id: courseId } : {}), ...(pathId ? { path_id: pathId } : {}) }),
  /** v2.23: elegibilidade de bolsas por mérito (pré-visualização; admin pode testar outro utilizador) */
  meritCheck: (courseId: string, userId?: string) =>
    post<{ eligible: boolean; kind?: 'percent' | 'free' | null; percent?: number; rule_name?: string | null; stats?: { points: number; streak: number; completed: number }; base_amount?: number; final_amount?: number; currency?: string; error?: string }>('/api/merit', { course_id: courseId, ...(userId ? { user_id: userId } : {}) }),
  /** v2.12: geração assistida de perguntas por IA (formador/admin) — v2.130 envia
   *  course_id para a IA ler a descrição do curso + títulos/descrições das aulas */
  quizGen: (payload: { topic: string; difficulty: string; kind: string; count: number; course_id?: string }) =>
    post<{ questions: { question_type: 'multiple_choice' | 'short_answer'; question_text: string; options: { id: string; text: string }[] | null; correct_answer: string; points: number }[] }>('/api/quiz-gen', payload),
  // v2.39: voz TTS/STT passou a ser 100% NATIVA no widget (speechSynthesis +
  // SpeechRecognition + plugin cordova) — os métodos tts/stt do servidor foram
  // removidos (falhavam sem provedor de IA e gastavam tokens).
  /** v2.13: geração de descrições de curso por IA (formador/admin) */
  contentGen: (payload: { kind: 'short' | 'full'; topic: string; lang?: string }) =>
    post<{ text: string }>('/api/content-gen', payload),
  /** v2.13: base de conhecimento RAG (admin/formador) */
  knowledge: {
    status: async <T = unknown>(): Promise<T> => {
      const r = await fetch(apiUrl('/api/knowledge'), { headers: authHeaders() })
      const j = await r.json().catch(() => ({ error: `HTTP ${r.status}` }))
      if (!r.ok) throw new Error((j as { error?: string }).error || `HTTP ${r.status}`)
      return j as unknown as T
    },
    index: (courseId?: string) => post<{ ok: boolean; indexed: number; capped: boolean; embeddings_used: boolean; embed_model?: string }>('/api/knowledge', { action: 'index', ...(courseId ? { course_id: courseId } : {}) }),
    remove: (courseId: string) => post<{ ok: boolean }>('/api/knowledge', { action: 'delete', course_id: courseId }),
    uploadFile: (fileName: string, mime: string, dataBase64: string, title?: string) =>
      post<{ ok: boolean; indexed: number; embeddings_used: boolean }>('/api/knowledge', { action: 'upload_file', file_name: fileName, mime, data_base64: dataBase64, title }),
    removeFile: (fileName: string) => post<{ ok: boolean }>('/api/knowledge', { action: 'delete_file', file_name: fileName }),
  },
  // v2.158 (DG): cache de LEITURA — dedupe de pedidos idênticos em 8 s. Montar
  // uma página no telemóvel disparava o MESMO view 2-4× (widgets de estatísticas,
  // listas, contadores) = viagens redundantes à BD em dados móveis. Agora
  // partilham a mesma promessa (in-flight ou resolvida); QUALQUER mutação
  // (post para /api/data) ou login/logout limpa tudo — nada fica velho.
  view: <T = unknown>(view: string, params: Record<string, unknown> = {}) => {
    const key = JSON.stringify([view, params])
    const hit = viewCache.get(key)
    if (hit && Date.now() - hit.ts < VIEW_TTL_MS) return hit.p as Promise<{ data: T }>
    const p = post<{ data: T }>('/api/views', { view, params }).catch((e) => {
      viewCache.delete(key) // falha nunca fica em cache
      throw e
    })
    viewCache.set(key, { ts: Date.now(), p })
    return p
  },
  auth: (action: 'login' | 'register' | 'logout' | 'forgot' | 'reset' | 'oauth' | 'mfa_status' | 'mfa_enroll' | 'mfa_verify' | 'mfa_login_verify' | 'mfa_cancel' | 'mfa_disable' | 'mfa_recovery_generate' | 'change_password' | 'logout_everywhere' | 'admin_set_password' | 'check-ref', payload: Record<string, unknown>) => {
    // v2.138 (AI): logout_everywhere também limpa a sessão local da app
    if (APP_BUNDLE && (action === 'logout' || action === 'logout_everywhere')) setAppSession(null)
    return post<AuthResponse>('/api/auth', { action, ...payload })
  },
  /** v2.138 (AH): exportar os meus dados — POST /api/export devolve JSON;
   *  descarregado como ficheiro via blob (web) ou link no browser da app */
  exportData: async (): Promise<void> => {
    const r = await fetch(apiUrl('/api/export'), { method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: '{}' })
    const j = await tolerantJson<Record<string, unknown>>(r) // valida erros (HTTP 429/401…) antes do blob
    const blob = new Blob([JSON.stringify(j, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `carsailms-meus-dados-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  },
  /** v2.20: provedores OAuth activados no Supabase — botões só aparecem quando activos
   *  v2.95: devolve TODOS os activos (Google, GitHub, Facebook, Apple… via Supabase
   *  third-party OAuth; «só quando activados» = automático pela consola Supabase)
   *  v2.27: authorize_base permite iniciar o fluxo na app nativa (bundle sem env) */
  authProviders: async (): Promise<{ providers: Record<string, boolean>; authorize_base: string }> => {
    try {
      const r = await fetch(apiUrl('/api/auth?providers=1'), { headers: authHeaders() })
      const j = (await r.json()) as { providers?: Record<string, boolean>; authorize_base?: string }
      return { providers: j.providers || {}, authorize_base: j.authorize_base || '' }
    } catch { return { providers: {}, authorize_base: '' } }
  },
  me: async () => {
    // v2.133.1: parser tolerante — erro do gateway aparece legível, nunca
    // «Unexpected token …» (o chamador já tem try/catch e mantém a cache)
    const r = await fetch(apiUrl('/api/auth'), { headers: authHeaders() })
    const j = await tolerantJson<{ profile: ProfileLite | null; session?: string }>(r)
    // v2.27: sessão expirada/renovada — sincroniza o storage da app
    if (APP_BUNDLE) {
      if (typeof j.session === 'string' && j.session.length > 10) setAppSession(j.session)
      else if (!j.profile && getAppSessionSilent()) setAppSession(null)
    }
    return j
  },
  settings: async () => {
    // v2.133.1: parser tolerante (mesma razão de me())
    const r = await fetch(apiUrl('/api/settings'), { headers: authHeaders() })
    return tolerantJson<{ settings: Record<string, unknown>; notConfigured?: boolean }>(r)
  },
  saveSettings: (settings: Record<string, unknown>) =>
    // v2.133.1: parser tolerante — «Guardar» mostra o erro real do servidor
    // (ex.: valor demasiado grande) em vez de «Unexpected token … is not valid JSON»
    fetch(apiUrl('/api/settings'), { method: 'PUT', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(settings) }).then((r) => tolerantJson<{ ok: true }>(r)),
  chat: (messages: { role: 'user' | 'assistant'; content: string }[], page?: { route: string; params?: Record<string, string>; title?: string; excerpt?: string }, lang?: string) =>
    post<{ reply: string; provider?: string }>('/api/chat', { messages, page, lang }),
  /** v2.163 (EE): contexto compacto do sistema para a IA LOCAL do widget — o
   *  servidor NÃO chama IA nenhuma; devolve apenas o system prompt (BD/RAG/
   *  página/links) e o sinal de escalada quando o utilizador pediu um humano. */
  chatContext: (messages: { role: 'user' | 'assistant'; content: string }[], page?: { route: string; params?: Record<string, string>; title?: string; excerpt?: string }, lang?: string) =>
    post<{ system: string; escalated?: boolean }>('/api/chat-context', { messages, page, lang }),
  /** v2.9: streaming token a token — chama onDelta por cada fragmento; devolve texto + motor usado. */
  chatStream: async (
    messages: { role: 'user' | 'assistant'; content: string }[],
    page: { route: string; params?: Record<string, string>; title?: string; excerpt?: string } | undefined,
    onDelta: (delta: string) => void,
    lang?: string,
  ): Promise<{ text: string; engine?: string }> => {
    const res = await fetch(apiUrl('/api/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ messages, page, stream: true, lang }),
    })
    const ct = res.headers.get('content-type') || ''
    if (!res.ok || !ct.includes('text/event-stream')) {
      // fallback: resposta JSON normal (ou erro)
      const json = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
      if (!res.ok) throw new Error((json as { error?: string }).error || `HTTP ${res.status}`)
      const reply = (json as { reply?: string }).reply || ''
      if (reply) onDelta(reply)
      return { text: reply, engine: (json as { provider?: string }).provider }
    }
    const reader = res.body?.getReader()
    if (!reader) throw new Error('Stream indisponível')
    const decoder = new TextDecoder()
    let buf = ''
    let full = ''
    let engine: string | undefined
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += decoder.decode(value, { stream: true })
      const lines = buf.split('\n')
      buf = lines.pop() || ''
      for (const line of lines) {
        const s = line.trim()
        if (!s.startsWith('data:')) continue
        try {
          const evt = JSON.parse(s.slice(5).trim()) as { t?: string; done?: boolean; error?: string; engine?: string; provider?: string }
          if (evt.error) throw new Error(evt.error)
          if (evt.t) { full += evt.t; onDelta(evt.t) }
          if (evt.done) engine = evt.engine || evt.provider
        } catch (e) { if (e instanceof SyntaxError) { /* linha parcial */ } else throw e }
      }
    }
    return { text: full, engine }
  },
  /** v2.18: checkout automático (Stripe/PayPal/M-Pesa/e-Mola) */
  paymentsCheckout: <T = { ok: boolean; payment_id?: string; donation_id?: string; redirect_url?: string | null; instruction?: string | null }>(payload: Record<string, unknown>) =>
    post<T>('/api/payments/checkout', payload),
  /** v2.18: confirmação no retorno do checkout (redirect flows) */
  paymentsConfirm: (payload: { provider: string; ref: string; kind?: 'course' | 'donation'; session_id?: string; token?: string }) =>
    post<{ ok: boolean; pending?: boolean; error?: string }>('/api/payments/confirm', payload),
  /** v2.46: inscrição a preço ZERO (curso gratuito ou cupão 100%) — servidor cria
   *  inscrição + pagamento 0 MT aprovado + factura a 0; idempotente */
  paymentsZeroEnroll: (payload: { course_id: string; coupon_code?: string }) =>
    post<{ ok: boolean; already?: boolean; coupon?: string | null; error?: string }>('/api/payments/zero-enroll', payload),
  /** v2.99: aprovação manual (admin/formador) pelo fluxo COMPLETO do servidor —
   *  aprovar um pagamento de certificado EMITE o certificado imediatamente */
  paymentsApprove: (payload: { payment_id: string; action: 'approve' | 'reject' }) =>
    post<{ ok: boolean; already?: boolean; error?: string }>('/api/payments/approve', payload),
  /** v2.99: emissão MANUAL de certificado (staff) — curso concluído, pago ou não */
  certIssue: (payload: { user_id: string; course_id: string }) =>
    post<{ ok: boolean; serial?: string; already?: boolean; error?: string }>('/api/certificates/issue', payload),
  /** v2.18: loja — comprar/equipar itens com pontos */
  shop: (action: 'purchase' | 'equip', itemId: string, on = true) =>
    post<{ ok: boolean; kind?: string; equipped?: boolean; vip_until?: string; error?: string }>('/api/shop', { action, item_id: itemId, on }),
  /** v2.53 — V-3: comprar um pacote de cosméticos com desconto */
  shopBundle: (bundleId: string) =>
    post<{ ok: boolean; bundle?: boolean; granted?: number; error?: string }>('/api/shop', { action: 'purchase_bundle', bundle_id: bundleId }),
  /** v2.31: descarrego seguro de ficheiros (material comprado / documento KYC) */
  file: (kind: 'material' | 'kyc', id: string, field?: 'doc' | 'id_front' | 'id_back' | 'cert' | 'cv' | 'photo') =>
    post<{ file_base64: string; file_name: string; title?: string }>('/api/file', { kind, id, field }),
  /** v2.35: push Web (VAPID) — gerar chaves / estado (admin) */
  push: (action: 'generate_vapid' | 'status') =>
    post<{ ok: boolean; public_key?: string; vapid?: boolean; fcm?: boolean; subscriptions?: number; error?: string }>('/api/push', { action }),
  /** v2.35: centro de notificações (registo push, leitura) — com sessão */
  notifications: <T = { ok: boolean }>(action: string, payload: Record<string, unknown> = {}) =>
    post<T>('/api/notifications', { action, ...payload }),
  /** v2.22: matrícula em lote (admin/formador) */
  enrollBulk: (courseId: string, emailsText: string, sendInvite: boolean) =>
    post<{
      results: { email: string; name: string; status: 'enrolled' | 'created' | 'already' | 'failed'; detail?: string; setup_link?: string; temp_password?: string; emailed?: boolean }[]
      summary: { enrolled: number; created: number; already: number; failed: number; emailed: number }
      course: { id: string; title: string }
    }>('/api/enroll-bulk', { course_id: courseId, emails_text: emailsText, send_invite: sendInvite }),
  installer: (action: string, payload: Record<string, unknown> = {}) =>
    post<{ ok: boolean; error?: string; [key: string]: unknown }>('/api/installer', { action, ...payload }),
}

/** Lê a sessão sem criar dependência circular com app-shell (app bundle) */
function getAppSessionSilent(): string | null {
  try { return window.localStorage.getItem('carsai_app_session') } catch { return null }
}

export interface ChatTestResult {
  provider: string
  model: string | null
  hasKey: boolean
  attempts: { target: string; ok: boolean; ms: number; error?: string; detail?: string }[]
  working: string | null
  localFallback: string
}

export interface ProfileLite {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'instructor' | 'student'
  avatar_base64?: string | null
  bio?: string | null
  phone?: string | null
  status?: string
  verified?: boolean
  preferences?: Record<string, unknown>
  // v2.39: @username público (perfis /u/<username>, menções, amizades)
  username?: string | null
  vip_until?: string | null
  // v2.144 (AY): entrada do membro — usada na carteirinha digital («membro desde»)
  created_at?: string | null
}

/** Resposta da API de autenticação (inclui o 2.º passo MFA da v2.24) */
export interface AuthResponse {
  profile?: ProfileLite
  error?: string
  message?: string
  ok?: boolean
  needsConfirm?: boolean
  // v2.24: MFA TOTP
  mfa_required?: boolean
  mfa_token?: string  // v2.27: pré-sessão AAL1 da app nativa (sem cookies cross-origin)
  enrolled?: boolean
  factor_id?: string
  qr_code?: string
  secret?: string
  // v2.138 (AG/AI): códigos de recuperação + sessões
  codes?: string[]
  left?: number
  recovery_left?: number
  recovery_used?: boolean
  // v2.27: sessão assinada devolvida à app nativa (Bearer)
  session?: string
  // v2.155 (CA): validação do código de referência (check-ref)
  valid?: boolean
  name?: string
}

export function fmtMoney(n: number, currency = 'MZN') {
  return new Intl.NumberFormat('pt-PT', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n || 0)
}

/** v2.34: número legível (1,2 mil · 3,4 M) para impressões/cliques */
export function fmtNum(n: number): string {
  const v = Number(n || 0)
  if (v >= 1_000_000) return `${(v / 1_000_000).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} M`
  if (v >= 1_000) return `${(v / 1_000).toLocaleString('pt-PT', { maximumFractionDigits: 1 })} mil`
  return v.toLocaleString('pt-PT')
}

/** v2.33: conversão MZN→USD — a taxa usd_mzn_rate (1 USD = X MT) é definida
 *  pelo admin; o valor cobrado por Stripe/PayPal é sempre convertido no
 *  servidor, esta função serve só para MOSTRAR o equivalente ao utilizador. */
export function toUsd(mzn: number, rate: number): number {
  if (!rate || rate <= 0) return 0
  return Math.round((mzn / rate) * 100) / 100
}

/** Formata USD: $12.34 */
export function fmtUsd(usd: number): string {
  return `$${(usd || 0).toFixed(2)}`
}

export function fmtDate(d?: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fmtDateTime(d?: string | null) {
  if (!d) return '—'
  return new Date(d).toLocaleString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** Converte ficheiro para base64 redimensionando (máx 800px) */
export function fileToBase64(file: File, maxW = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.type === 'application/pdf') {
      const r = new FileReader()
      r.onload = () => resolve(r.result as string)
      r.onerror = reject
      r.readAsDataURL(file)
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const scale = Math.min(1, maxW / img.width)
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = reject
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/** v2.31: ficheiro qualquer (pdf/docx/epub/zip…) → base64 sem compressão */
export function rawFileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = reject
    r.readAsDataURL(file)
  })
}

export function youtubeEmbed(url: string): string {
  if (!url) return ''
  if (url.includes('youtube.com/embed/')) return url
  if (url.includes('youtu.be/')) return `https://www.youtube.com/embed/${url.split('youtu.be/')[1]?.split('?')[0]}`
  const m = url.match(/[?&]v=([\w-]+)/)
  if (m) return `https://www.youtube.com/embed/${m[1]}`
  if (url.includes('vimeo.com/')) return `https://player.vimeo.com/video/${url.split('vimeo.com/')[1]?.split('?')[0]}`
  return url
}
