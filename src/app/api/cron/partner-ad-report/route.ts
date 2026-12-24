// Carsai Academy — v2.62 (Lote Q-2): relatório de anúncios ao PARCEIRO
// Diário (ontem, 06:00 UTC) e semanal (últimos 7 dias, segundas 07:00 UTC
// com ?mode=weekly). v2.67 (V-1): MENSAL (mês anterior completo, dia 1 às
// 07:30 UTC com ?mode=monthly) — e-mail com resumo do mês (tabela por
// anúncio + totais) e notificação interna com deep-link para o relatório
// imprimível. Para cada parceiro activo com anúncios: impressões,
// cliques e CTR do período a partir dos baldes diários (ad_stats_daily),
// top 3 anúncios e alerta de meta atingida. Entrega: notificação interna
// (dedupe por período), Web Push best-effort e e-mail só com SMTP activo
// (senão status honesto smtp_not_configured). ?preview=<userId> mostra o
// relatório de UM parceiro sem gravar/enviar (exige sessão de admin).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail } from '@/lib/mailer'
import { sendPushAll } from '@/lib/push-send'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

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

function isoWeekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7)
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

type AdRow = { id: string; name: string; impressions_goal: number | null }
type DailyRow = { ad_id: string; day: string; impressions: number; clicks: number }

function composeReport(perAd: { name: string; impressions: number; clicks: number; ctr: number }[], totals: { impressions: number; clicks: number; ctr: number }, goalsHit: string[], periodLabel: string): { title: string; lines: string[] } {
  const title = `📊 Relatório de anúncios (${periodLabel})`
  const lines: string[] = []
  lines.push(`👁️ <b>${totals.impressions}</b> impressões · 🖱️ <b>${totals.clicks}</b> cliques · CTR <b>${String(totals.ctr).replace('.', ',')}%</b>`)
  for (const a of perAd.slice(0, 3)) {
    lines.push(`📢 <b>${a.name}</b> — ${a.impressions} impressões · ${a.clicks} cliques · CTR ${String(a.ctr).replace('.', ',')}%`)
  }
  if (perAd.length > 3) lines.push(`…e mais ${perAd.length - 3} anúncio(s) no painel`)
  for (const g of goalsHit.slice(0, 3)) lines.push(`🎯 <b>Meta atingida</b>: “${g}” — campanha concluída, a meta pode ser renovada no editor`)
  return { title, lines }
}

export async function POST(req: NextRequest) {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const client = db()
  const now = Date.now()
  const url = new URL(req.url)
  const rawMode = url.searchParams.get('mode') || 'daily'
  const mode = rawMode === 'weekly' || rawMode === 'monthly' ? rawMode : 'daily'
  const base = url.origin.replace(/\/$/, '')

  // janela: diário = ontem (1 dia); semanal = últimos 7 dias completos;
  // v2.67 (V-1): mensal = o mês anterior COMPLETO (UTC, delimitado)
  const days = mode === 'weekly' ? 7 : 1
  const dayStart = new Date(now - days * 86_400_000)
  const since = mode === 'monthly'
    ? new Date(Date.UTC(dayStart.getUTCFullYear(), dayStart.getUTCMonth() - 1, 1))
    : new Date(Date.UTC(dayStart.getUTCFullYear(), dayStart.getUTCMonth(), dayStart.getUTCDate()))
  const until = mode === 'monthly'
    ? new Date(Date.UTC(dayStart.getUTCFullYear(), dayStart.getUTCMonth(), 0)) // último dia do mês anterior
    : null
  const periodKey = mode === 'monthly'
    ? `${since.getUTCFullYear()}-${String(since.getUTCMonth() + 1).padStart(2, '0')}`
    : mode === 'weekly' ? isoWeekKey(new Date(now)) : since.toISOString().slice(0, 10)
  const periodLabel = mode === 'monthly'
    ? since.toLocaleDateString('pt-PT', { timeZone: 'UTC', month: 'long', year: 'numeric' })
    : mode === 'weekly' ? `semana ${periodKey}` : since.toLocaleDateString('pt-PT', { timeZone: 'UTC' })

  const smtp = await getSmtpConfig()
  const smtpOk = isSmtpConfigured(smtp)

  // ── pré-visualização (admin): mesmo conteúdo, sem gravar nem enviar ──
  const previewUid = url.searchParams.get('preview')
  if (previewUid) {
    const jar = await cookies()
    const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
    if (!session?.t) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const su = await verifySupabaseToken(session.t)
    if (su?.profile?.role !== 'admin') return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
    const rep = await buildPartnerReport(client, previewUid, since.toISOString().slice(0, 10), until ? until.toISOString().slice(0, 10) : null)
    if (!rep) return NextResponse.json({ ok: true, preview: true, mode, period: periodKey, has_ads: false })
    return NextResponse.json({ ok: true, preview: true, mode, period: periodKey, has_ads: true, totals: rep.totals, goals_hit: rep.goalsHit, lines: composeReport(rep.perAd, rep.totals, rep.goalsHit, periodLabel).lines })
  }

  // parceiros activos com conta associada (cap 200 por corrida)
  const { data: partnerRows } = await client.from('partners').select('id, name, user_id, contact_email').eq('status', 'active').not('user_id', 'is', null).limit(200)
  const partners = ((partnerRows || []) as { id: string; name: string; user_id: string | null; contact_email: string | null }[]).filter((p) => p.user_id)
  if (!partners.length) return NextResponse.json({ ok: true, recipients: 0, status: 'no_partners' })

  const { data: profiles } = await client.from('profiles').select('id, email, full_name').limit(500)
  const emailOf = new Map<string, string>(((profiles || []) as { id: string; email: string; full_name: string }[]).map((p) => [String(p.id), String(p.email || '')]))

  // v2.63 (R-1): preferência do parceiro em user_prefs.ad_report_freq —
  // 'daily' recebe diário+semanal+mensal · 'weekly' semanal+mensal ·
  // v2.67 (V-1): 'monthly' SÓ o mensal · 'off' nenhum.
  // Sem linha segue o comportamento anterior (tudo) — compatível.
  const { data: adPrefsRows } = await client.from('user_prefs').select('user_id, ad_report_freq').limit(2000)
  const adFreqOf = new Map<string, string>(((adPrefsRows || []) as { user_id: string; ad_report_freq: string }[]).map((r) => [String(r.user_id), String(r.ad_report_freq || 'daily')]))

  let notified = 0, emailed = 0, emailsFailed = 0, pushed = 0, skipped = 0
  for (const p of partners) {
    const uid = String(p.user_id)
    // v2.63 (R-1) + v2.67 (V-1): respeitar a preferência de frequência
    const freq = adFreqOf.get(uid) || 'daily'
    if (freq === 'off') { skipped++; continue }
    if (mode === 'daily' && freq !== 'daily') { skipped++; continue }
    if (mode === 'weekly' && freq === 'monthly') { skipped++; continue }
    const rep = await buildPartnerReport(client, uid, since.toISOString().slice(0, 10), until ? until.toISOString().slice(0, 10) : null)
    if (!rep || !rep.perAd.length) continue // sem anúncios — nada a reportar

    const { title, lines } = composeReport(rep.perAd, rep.totals, rep.goalsHit, periodLabel)
    const message = lines.join('\n')

    // 1) notificação interna (dedupe por parceiro+período)
    const ins = await client.from('notifications').upsert(
      { user_id: uid, title, message, link: 'partner/ads', type: 'ads', dedupe_key: `adreport_${p.id}_${mode}_${periodKey}` },
      { onConflict: 'dedupe_key', ignoreDuplicates: true },
    ).select('id')
    if (!Array.isArray(ins.data) || !ins.data.length) continue // já enviado neste período
    notified++

    // 2) push best-effort
    try {
      const push = await sendPushAll(client, [uid], title, rep.totals.impressions > 0 ? `${rep.totals.impressions} impressões · CTR ${String(rep.totals.ctr).replace('.', ',')}%` : 'Relatório de anúncios disponível', `${base}/partner/ads`)
      pushed += push.sent
    } catch { /* push tolerante */ }

    // 3) e-mail (SMTP activo) — para o e-mail da conta ou o do parceiro.
    // v2.67 (V-1): no MENSAL o e-mail traz a tabela completa do mês.
    const to = emailOf.get(uid) || String(p.contact_email || '')
    if (smtpOk && to) {
      try {
        const monthlyTable = mode === 'monthly'
          ? `<table style="width:100%;border-collapse:collapse;font-size:13px" cellpadding="6"><thead><tr style="background:#f4f4f5;text-align:left"><th>Anúncio</th><th>Impressões</th><th>Cliques</th><th>CTR</th></tr></thead><tbody>${rep.perAd.map((a) => `<tr style="border-top:1px solid #e4e4e7"><td>${a.name}</td><td>${a.impressions}</td><td>${a.clicks}</td><td>${String(a.ctr).replace('.', ',')}%</td></tr>`).join('')}<tr style="border-top:2px solid #18181b;font-weight:bold"><td>Total</td><td>${rep.totals.impressions}</td><td>${rep.totals.clicks}</td><td>${String(rep.totals.ctr).replace('.', ',')}%</td></tr></tbody></table><p style="color:#71717a;font-size:12px">Valor simulado (CPM 50 MT): ${rep.totals.impressions > 0 ? (rep.totals.impressions / 1000 * 50).toLocaleString('pt-PT', { maximumFractionDigits: 2 }) : '0'} MT — nada é cobrado.</p>`
          : ''
        const html = brandedEmail(title, `<p>Olá,</p><p>Resumo dos seus anúncios na plataforma (${periodLabel}):</p><ul>${lines.map((l) => `<li>${l}</li>`).join('')}</ul>${monthlyTable}<p>${mode === 'monthly' ? 'Imprima o relatório do mês em PDF na ' : 'Veja o painel completo na '}Área do Parceiro → Anúncios.</p>`, smtp as never)
        const r = await sendMail({ to, subject: `[Carsai Academy] ${title}`, html })
        if (r && r.ok) emailed++; else emailsFailed++
      } catch { emailsFailed++ }
    }
  }

  return NextResponse.json({ ok: true, mode, period: periodKey, recipients: partners.length, notified, emailed, emails_failed: emailsFailed, pushed, skipped_prefs: skipped, status: smtpOk ? 'sent' : 'smtp_not_configured' })
}

/** Composição por parceiro: totais do período, por anúncio e metas atingidas. */
async function buildPartnerReport(
  client: ReturnType<typeof db>, uid: string, sinceDay: string, untilDay: string | null = null,
): Promise<{ perAd: { name: string; impressions: number; clicks: number; ctr: number }[]; totals: { impressions: number; clicks: number; ctr: number }; goalsHit: string[] } | null> {
  const { data: adRows } = await client.from('ads').select('id, name, impressions_goal').eq('created_by', uid).limit(200)
  const ads = ((adRows || []) as AdRow[])
  if (!ads.length) return null
  const ids = ads.map((a) => a.id)
  let dailyQuery = client.from('ad_stats_daily').select('ad_id, day, impressions, clicks').in('ad_id', ids.slice(0, 200)).gte('day', sinceDay)
  // v2.67 (V-1): o mês é delimitado — sem lte, o relatório mensal do dia 1
  // incluiria (vazio, mas por rigor) os baldes futuros e o próprio mês corrente
  if (untilDay) dailyQuery = dailyQuery.lte('day', untilDay)
  const { data: dailyRows } = await dailyQuery
  const acc = new Map<string, { impressions: number; clicks: number }>()
  for (const r of ((dailyRows || []) as DailyRow[])) {
    const k = String(r.ad_id)
    const cur = acc.get(k) || { impressions: 0, clicks: 0 }
    cur.impressions += Number(r.impressions) || 0
    cur.clicks += Number(r.clicks) || 0
    acc.set(k, cur)
  }
  let ti = 0, tc = 0
  const perAd = ads.map((a) => {
    const v = acc.get(a.id) || { impressions: 0, clicks: 0 }
    ti += v.impressions; tc += v.clicks
    return { name: a.name, impressions: v.impressions, clicks: v.clicks, ctr: v.impressions > 0 ? Math.round((v.clicks / v.impressions) * 1000) / 10 : 0 }
  }).sort((x, y) => y.impressions - x.impressions || y.clicks - x.clicks)
  const totals = { impressions: ti, clicks: tc, ctr: ti > 0 ? Math.round((tc / ti) * 1000) / 10 : 0 }
  const goalsHit = ads.filter((a) => Number(a.impressions_goal || 0) > 0 && (acc.get(a.id)?.impressions || 0) >= Number(a.impressions_goal)).map((a) => a.name)
  return { perAd, totals, goalsHit }
}

export async function GET(req: NextRequest) {
  return POST(req)
}
