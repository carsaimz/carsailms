// Carsai Academy — v2.167 (EK): E-MAILS DE INATIVIDADE «7 EM 7 DIAS» (cron diário)
// Enquanto a conta não entra, recebe um e-mail de reengajamento A CADA 7 DIAS
// (no 7.º, 14.º, 21.º … até 90 dias — depois a cadência pára). No idioma de
// cada utilizador (preferences.language); o assunto/corpo mostram os dias.
// ── Como se mede a actividade ─────────────────────────────────────
// O heartbeat em GET /api/auth grava preferences.last_seen_at (throttle 1 h,
// em segundo plano). Sem last_seen_at (conta nunca vista desde o registo),
// usa-se profiles.created_at como referência.
// ── Anti-repetição ────────────────────────────────────────────────
// preferences.inactivity_last_email guarda a data do ÚLTIMO e-mail enviado —
// novo e-mail só depois de ≥6,5 dias (tolerância para o cron uma vez por dia).
// Se a conta voltar a entrar, o heartbeat APAGA o marcador — a contagem de 7 em
// 7 dias recomeça do zero. Dados antigos (inactivity_notified = {"7": iso, …})
// são MIGRADOS: o selo mais recente vira o last_email de partida.
// ── Configuração (Admin → Configurações → E-mail → Inactividade) ──
// inactivity_enabled (false por omissão)
// Sem SMTP activo, o cron devolve status smtp_not_configured (honesto).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { normalizeMailLang, MAIL, type MailLang } from '@/lib/mail-strings'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const DAY = 86_400_000
const MAX_EMAILS_PER_RUN = 150
const FIRST_AT_DAYS = 7 // 1.º e-mail aos 7 dias de inatividade
const STOP_AFTER_DAYS = 90 // a cadência pára depois dos 90 dias
const MIN_GAP_MS = Math.floor(6.5 * DAY) // gap mínimo entre dois e-mails

async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  const hdr = req.headers.get('authorization') || ''
  if (hdr === `Bearer ${secret}`) return true
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

type ProfileRow = {
  id: string; email: string; full_name: string; role: string; status: string
  preferences?: Record<string, unknown> | null; created_at: string
}

/** Assunto + parágrafos do e-mail de inatividade, no idioma do destinatário. */
function inactivityCopy(lang: MailLang, name: string, days: number):
  { subject: string; title: string; body: string; cta: string } {
  const L: Record<MailLang, { subject: string; title: string; body: string; cta: string }> = {
    pt: { subject: `Sentimos a tua falta — ${days} dias sem entrar`, title: `${days} dias sem estudar`, body: `Olá ${name || ''}, notámos que não entras na plataforma há ${days} dias. Os teus cursos continuam à tua espera — retoma de onde paraste e mantém a tua sequência de estudo.`, cta: 'Continuar a aprender' },
    en: { subject: `We miss you — ${days} days away`, title: `${days} days without studying`, body: `Hi ${name || ''}, we noticed you haven't signed in for ${days} days. Your courses are waiting — pick up where you left off and keep your study streak going.`, cta: 'Continue learning' },
    es: { subject: `Te echamos de menos — ${days} días sin entrar`, title: `${days} días sin estudiar`, body: `Hola ${name || ''}, hemos notado que no entras en la plataforma desde hace ${days} días. Tus cursos te esperan: retoma donde lo dejaste y mantén tu racha de estudio.`, cta: 'Continuar aprendiendo' },
    fr: { subject: `Tu nous manques — ${days} jours sans te connecter`, title: `${days} jours sans étudier`, body: `Bonjour ${name || ''}, nous avons remarqué que tu n'es pas connecté(e) depuis ${days} jours. Tes cours t'attendent : reprends là où tu t'es arrêté(e) et garde ta série d'étude.`, cta: 'Continuer à apprendre' },
    de: { subject: `Wir vermissen dich — ${days} Tage nicht eingeloggt`, title: `${days} Tage ohne Lernen`, body: `Hallo ${name || ''}, uns ist aufgefallen, dass du seit ${days} Tagen nicht mehr eingeloggt warst. Deine Kurse warten — mach dort weiter, wo du aufgehört hast, und halte deine Lernserie.`, cta: 'Weiterlernen' },
    ar: { subject: `نفتقدك — ${days} يوماً دون دخول`, title: `${days} يوماً دون دراسة`, body: `مرحباً ${name || ''}، لاحظنا أنك لم تدخل المنصة منذ ${days} يوماً. دوراتك في انتظارك — تابع من حيث توقفت وحافظ على سلسلة دراستك.`, cta: 'متابعة التعلم' },
    sw: { subject: `Tunakukumbuka — siku ${days} bila kuingia`, title: `Siku ${days} bila kusoma`, body: `Habari ${name || ''}, tumegundua hujaingia jukwaa kwa siku ${days}. Kozi zako zinakusubiri — endelea ulipofikia na uendelee na mfululizo wako wa kusoma.`, cta: 'Endelea kujifunza' },
    zh: { subject: `我们想念你 — 已有 ${days} 天未登录`, title: `已有 ${days} 天没有学习`, body: `${name || ''} 你好，我们注意到你已经 ${days} 天没有登录平台了。你的课程还在等你——从上次停下的地方继续，保持学习节奏。`, cta: '继续学习' },
  }
  return L[lang] || L.pt
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const client = db()
  const url = new URL(req.url)
  const base = url.origin.replace(/\/$/, '')

  // config (mesma fonte de verdade do admin)
  const { data: srows } = await client.from('site_settings').select('key,value').in('key', ['inactivity_enabled', 'site_name'])
  const smap = new Map<string, unknown>()
  for (const r of ((srows || []) as { key: string; value: unknown }[])) smap.set(r.key, r.value)
  const enabled = smap.get('inactivity_enabled') === true || smap.get('inactivity_enabled') === 'true'
  if (!enabled) return NextResponse.json({ ok: true, status: 'disabled', sent: 0 })
  const siteName = String(smap.get('site_name') || 'Carsai Academy')

  const smtp = await getSmtpConfig()
  if (!isSmtpConfigured(smtp)) return NextResponse.json({ ok: true, status: 'smtp_not_configured', sent: 0 })

  // perfis activos com e-mail — admins nunca recebem (gestores, não «clientes»)
  const { data: profiles } = await client
    .from('profiles')
    .select('id, email, full_name, role, status, preferences, created_at')
    .neq('role', 'admin').eq('status', 'active').not('email', 'is', null)
    .limit(1000)
  const people = ((profiles || []) as ProfileRow[]).filter((p) => p.email)
  if (!people.length) return NextResponse.json({ ok: true, status: 'no_profiles', sent: 0 })

  const now = Date.now()
  let sent = 0, failed = 0, considered = 0
  const smtpCfg = smtp!

  for (const p of people) {
    if (sent >= MAX_EMAILS_PER_RUN) break
    const prefs = (p.preferences && typeof p.preferences === 'object') ? { ...p.preferences } as Record<string, unknown> : {}
    // v2.136 (AE): quem desligou «E-mail de notificações» nas Configurações
    // também não recebe o reengajamento — a escolha do utilizador manda.
    if (Boolean(prefs.email_off)) continue
    const lastSeen = typeof prefs.last_seen_at === 'string' && Date.parse(prefs.last_seen_at) > 0 ? Date.parse(prefs.last_seen_at) : Date.parse(p.created_at || '') || 0
    const inactiveDays = Math.floor((now - lastSeen) / DAY)
    if (inactiveDays < FIRST_AT_DAYS || inactiveDays > STOP_AFTER_DAYS) continue

    // v2.167 (EK): cadência 7-em-7-dias — gap mínimo de 6,5 dias desde o último
    // e-mail. Migração: selos antigos (inactivity_notified "7"/"14"/…) tornam-se
    // o last_email de partida (o mais recente deles).
    let lastEmail = typeof prefs.inactivity_last_email === 'string' && Date.parse(prefs.inactivity_last_email) > 0 ? Date.parse(prefs.inactivity_last_email) : 0
    if (!lastEmail) {
      const legacy = (prefs.inactivity_notified && typeof prefs.inactivity_notified === 'object') ? prefs.inactivity_notified as Record<string, string> : null
      if (legacy) for (const v of Object.values(legacy)) { const ts = Date.parse(String(v)); if (Number.isFinite(ts) && ts > lastEmail) lastEmail = ts }
    }
    if (lastEmail && now - lastEmail < MIN_GAP_MS) continue
    considered++

    const lang = normalizeMailLang(String((prefs as { language?: string }).language || 'pt'))
    const copy = inactivityCopy(lang, p.full_name, inactiveDays)
    const html = brandedEmail(copy.title, `<p>${copy.body}</p><p style="text-align:center;margin:24px 0;"><a href="${base}/courses" style="display:inline-block;background:#ea580c;color:#fff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:8px;">${copy.cta} →</a></p>`, smtpCfg, siteName, lang)
    try {
      const r = await sendMail({ to: p.email, subject: `${siteName} — ${copy.subject}`, html })
      if (!r.ok) { failed++; continue }
      sent++
    } catch { failed++; continue }

    // regista o último envio (próximo e-mail: 7 dias depois)
    prefs.inactivity_last_email = new Date().toISOString()
    await client.from('profiles').update({ preferences: prefs }).eq('id', p.id)
  }

  return NextResponse.json({ ok: true, status: 'done', considered, sent, failed, capped: sent >= MAX_EMAILS_PER_RUN })
}

// GET ≡ POST (utilidade: testar no navegador com sessão de admin)
export async function GET(req: NextRequest) { return POST(req) }
