// Carsai Academy — v2.173 (EQ): ANÚNCIO DE NOVIDADES DO PRODUTO (manual/one-off).
// v2.175 (ES): os anúncios AUTOMÁTICOS foram desligados (pedido do produto:
// «não precisa lançar anúncios sempre, eu mesmo faço isso no blog») — o cron
// diário (vercel.json) e o workflow «announce» foram removidos; esta rota
// continua disponível como ferramenta MANUAL (curl com CRON_SECRET ou sessão
// de admin). Anuncia em 3 canais, com idempotência total por versão guardada
// em site_settings:
//   1. BLOG     — publica um post (slug estável; cria só se ainda não existir);
//   2. IN-APP   — notificação «novidades» para todas as contas activas (cap 2000);
//   3. E-MAIL   — fan-out NO IDIOMA de cada utilizador (template do laboratório),
//      respeita preferences.email_off, corre em LOTES DE 250 por invocação
//      (serverless + SMTP seguro) e retoma do offset guardado — corridas
//      seguintes terminam a lista sem duplicar ninguém.
// Auth: CRON_SECRET (Bearer) ou sessão de admin — igual ao release-announce.
// Disparo: apenas MANUAL (curl) — sem cron, sem workflow.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { sessionFromRequest, decodeSession, SESSION_COOKIE } from '@/lib/session'
import { getSmtpConfig, isSmtpConfigured, sendMail, brandedEmail, type SmtpConfig } from '@/lib/mailer'
import { MAIL, mailFill, normalizeMailLang, type MailLang } from '@/lib/mail-strings'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

// ── Conteúdo do anúncio (mudar aqui para anunciar a próxima novidade) ──────
// v2.174.0 (ER): o mesmo post (slug estável) é ACTUALIZADO com o terminal
// Alpine REAL — a nova versão re-dispara in-app + e-mail e refresca o blog.
const VERSION = '2.174.0'
const SLUG = 'laboratorio-carsai-lms'
const LINK_PATH = '/lab'
const POST_TITLE = 'Novidade: terminal Alpine REAL na app + Laboratório de prática'
const POST_EXCERPT = 'O Laboratório ganhou um terminal Alpine Linux REAL dentro da app Android (proot, sem root, instalação opcional num toque) — ao lado do editor CodeMirror, do terminal simulado e das ferramentas. E a plataforma continua com o novo visual institucional.'
const POST_HTML = `<h2>Terminal Alpine Linux REAL — dentro da app</h2>
<p>Quem usa a <strong>aplicação Android do Carsai Academy</strong> já pode instalar um <strong>terminal Alpine Linux verdadeiro</strong> no Laboratório, com um toque: a app descarrega e prepara o sistema (≈4 MB) e abre um terminal real por <strong>proot</strong> — a mesma arquitectura do XCoder, sem root e isolada na área privada da app.</p>
<ul>
<li><strong>Comandos verdadeiros</strong> — apk, gcc, python, node, grep, sed…: instala pacotes de verdade com <code>apk add</code> e pratica exactamente o que vais usar no mundo real;</li>
<li><strong>Instalação opcional</strong> — o modo simulado continua disponível para todos (também no navegador); o terminal real é uma escolha, não um requisito;</li>
<li><strong>Seguro e reversível</strong> — tudo corre isolado dentro da app, nada toca no telemóvel fora da área privada, e podes remover o sistema instalado a qualquer momento.</li>
</ul>
<h2>Como experimentar</h2>
<p>Abre o <strong>Laboratório → Terminal Alpine</strong> dentro da app Android e escolhe o modo <strong>Real</strong>: a app pede a instalação (uma vez só) e abre a sessão. No navegador, o modo <strong>Simulado</strong> continua a funcionar em qualquer dispositivo.</p>
<h2>Chegou o Laboratório</h2>
<p>Além do terminal, o <strong>Laboratório de prática</strong> traz:</p>
<ul>
<li><strong>Editor de código CodeMirror</strong> (HTML/CSS/JS) com pré-visualização ao vivo, execução automática, exemplos prontos (cumprimentar, contador, relógio) e download do experimento em .html;</li>
<li><strong>Terminal Alpine Linux simulado</strong> — ls, cd, cat, grep, apk add, neofetch e mais de 30 comandos num sistema de ficheiros seguro em memória;</li>
<li><strong>Ferramentas do dia-a-dia</strong> — formatador de JSON, testador de expressões regulares, Base64, conversor de cores (HEX/RGB/HSL) e gerador de UUID.</li>
</ul>
<h2>A plataforma redesenhada</h2>
<p>O redesign institucional trouxe uma identidade mais limpa e tecnológica: novo sistema de cores (papel académico claro / tinta tecnológica escura), tipografia de display serifa nos títulos, painéis premium com borda de gradiente, cantos mais suaves, botões e cards refinados, e responsividade fluida em todas as secções. Também removemos os temas sazonais secretos — o site mantém agora um visual consistente o ano todo.</p>
<h2>Como abrir</h2>
<p>O Laboratório está no menu <strong>Mais</strong> do site e, para estudantes, na barra lateral (Formação → Laboratório). O editor e o terminal simulado correm 100% no navegador — nada é enviado para o servidor. O terminal real vive na app Android: <strong>actualiza a app para a última versão</strong> e o botão aparece lá.</p>`

// ── limites ──
const MAX_INAPP = 2000
const CHUNK = 500
const EMAIL_BATCH = 250

const K_BLOG = 'lab_blog_version'
const K_INAPP = 'lab_inapp_version'
const K_EMAIL_V = 'lab_email_version'
const K_EMAIL_OFF = 'lab_email_offset'

async function authorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET
  if (!secret) return true
  if ((req.headers.get('authorization') || '') === `Bearer ${secret}`) return true
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return false
  const su = await verifySupabaseToken(session.t)
  return su?.profile?.role === 'admin'
}

async function getSetting(client: ReturnType<typeof db>, key: string): Promise<string> {
  const { data } = await client.from('site_settings').select('value').eq('key', key).maybeSingle()
  return String((data as { value?: unknown } | null)?.value ?? '')
}
async function setSetting(client: ReturnType<typeof db>, key: string, value: string) {
  await client.from('site_settings').upsert({ key, value } as never)
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!(await authorized(req))) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  const client = db()
  const report: Record<string, unknown> = { version: VERSION }

  try {
    // ── 1. BLOG ──────────────────────────────────────────────────────────
    // v2.174 (ER): o post (slug estável) é ACTUALIZADO quando a versão muda —
    // o anúncio da versão anterior criou-o; esta versão refresca o conteúdo.
    if (await getSetting(client, K_BLOG) !== VERSION) {
      const { data: existing } = await client.from('posts').select('id').eq('slug', SLUG).maybeSingle()
      const postRow = {
        title: POST_TITLE, slug: SLUG, excerpt: POST_EXCERPT,
        content: POST_HTML, status: 'published', category: 'Novidades',
      }
      if (existing) {
        const upd = await client.from('posts').update({ ...postRow, updated_at: new Date().toISOString() } as never)
          .eq('id', String((existing as { id: string }).id))
        report.blog = upd.error ? `error: ${upd.error.message}` : 'updated'
        if (!upd.error) await setSetting(client, K_BLOG, VERSION)
      } else {
        const { data: admin } = await client.from('profiles').select('id')
          .eq('role', 'admin').order('created_at', { ascending: true }).limit(1).maybeSingle()
        const authorId = String((admin as { id?: string } | null)?.id || '')
        if (!authorId) {
          report.blog = 'no-admin-profile'
        } else {
          const ins = await client.from('posts').insert({
            author_id: authorId, ...postRow,
            created_at: new Date().toISOString(),
          } as never)
          report.blog = ins.error ? `error: ${ins.error.message}` : 'published'
          if (!ins.error) await setSetting(client, K_BLOG, VERSION)
        }
      }
    } else report.blog = 'already-announced'

    // ── 2. IN-APP (uma notificação por utilizador activo) ───────────────
    if (await getSetting(client, K_INAPP) !== VERSION) {
      const { data: people, error } = await client.from('profiles').select('id, status').limit(MAX_INAPP)
      if (error) report.inapp = `error: ${error.message}`
      else {
        const ids = ((people || []) as { id: string; status?: string }[])
          .filter((p) => String(p.status || '') !== 'suspended').map((p) => p.id)
        let n = 0
        for (let i = 0; i < Math.min(ids.length, MAX_INAPP); i += CHUNK) {
          const rows = ids.slice(i, i + CHUNK).map((uid) => ({
            user_id: uid, title: 'Novidade: Terminal Alpine real na app 🧪',
            message: 'O Laboratório agora tem um terminal Alpine Linux REAL dentro da app Android — instala num toque e pratica comandos verdadeiros. Abre o Laboratório para experimentar.',
            type: 'info', link: 'lab',
          }))
          const r = await client.from('notifications').insert(rows as never)
          if (!r.error) n += rows.length
        }
        await setSetting(client, K_INAPP, VERSION)
        report.inapp = n
      }
    } else report.inapp = 'already-announced'

    // ── 3. E-MAIL (idioma de cada utilizador; lotes retomáveis) ─────────
    const cfg = await getSmtpConfig()
    if (!isSmtpConfigured(cfg)) {
      report.email = 'smtp_not_configured'
    } else if (await getSetting(client, K_EMAIL_V) === VERSION) {
      report.email = 'already-announced'
    } else {
      const offset = Math.max(0, Number(await getSetting(client, K_EMAIL_OFF)) || 0)
      const { data: people, error } = await client.from('profiles')
        .select('id, email, full_name, status, preferences, created_at')
        .order('created_at', { ascending: true })
        .range(offset, offset + EMAIL_BATCH - 1)
      if (error) report.email = `error: ${error.message}`
      else {
        const rows = (people || []) as { id: string; email: string; full_name?: string; status?: string; preferences?: unknown }[]
        const siteRow = await client.from('site_settings').select('value').eq('key', 'site_name').maybeSingle()
        const site = String((siteRow.data as { value?: unknown } | null)?.value ?? '') || 'Carsai Academy'
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app'
        const smtpCfg = cfg as SmtpConfig
        let sent = 0, failed = 0, skipped = 0
        for (const p of rows) {
          if (String(p.status || '') === 'suspended' || !p.email) { skipped++; continue }
          const prefs = (p.preferences && typeof p.preferences === 'object') ? p.preferences as Record<string, unknown> : {}
          if (Boolean(prefs.email_off)) { skipped++; continue }
          const lang = normalizeMailLang(prefs.language) as MailLang
          const m = MAIL[lang] || MAIL.pt
          const name = String(p.full_name || '').split(' ')[0] || ''
          const url = `${base}${LINK_PATH}`
          const html = brandedEmail(mailFill(m.lb_title, { site }), `
            <p style="margin:0 0 14px 0;">${m.hi}, <strong>${name}</strong></p>
            ${h2x(mailFill(m.lb_h2, { site }))}
            ${px(mailFill(m.lb_b1, { site }))}
            <ul style="margin:0 0 16px 0;padding:0 0 0 18px;">
              <li style="margin:0 0 8px 0;">${mailFill(m.lb_li1, { site })}</li>
              <li style="margin:0 0 8px 0;">${mailFill(m.lb_li2, { site })}</li>
              <li style="margin:0 0 8px 0;">${mailFill(m.lb_li3, { site })}</li>
              <li style="margin:0 0 8px 0;">${mailFill(m.lb_li4, { site })}</li>
            </ul>
            ${px(mailFill(m.lb_b2, { site }))}
            <a href="${url}" style="display:inline-block;background:#dc2626;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:10px;">${m.lb_cta} →</a>
          `, smtpCfg, site, lang)
          const res = await sendMail({ to: p.email, subject: mailFill(m.s_lab, { site }), html })
          if (res.ok) sent++; else failed++
        }
        const nextOffset = offset + rows.length
        const { count } = await client.from('profiles').select('id', { count: 'exact', head: true })
        const total = count || 0
        if (rows.length < EMAIL_BATCH || nextOffset >= total) {
          await setSetting(client, K_EMAIL_V, VERSION)
          await setSetting(client, K_EMAIL_OFF, '0')
        } else {
          await setSetting(client, K_EMAIL_OFF, String(nextOffset))
        }
        report.email = { sent, failed, skipped, batch: rows.length, offset, nextOffset, total }
      }
    }
    return NextResponse.json({ ok: true, ...report })
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : 'Erro' }, { status: 200 })
  }
}

// v2.173: os crons agendados da Vercel enviam APENAS GET — o mesmo handler
// serve os dois verbos (o anúncio não lê o corpo; a idempotência torna as
// corridas repetidas seguras).
export const GET = POST

// helpers locais de marcação (o mailer não exporta h2/p para rotas)
function h2x(text: string): string {
  return `<h2 style="margin:0 0 14px 0;font-size:18px;line-height:1.3;color:#111111;">${text}</h2>`
}
function px(text: string): string {
  return `<p style="margin:0 0 14px 0;line-height:1.6;color:#333333;">${text}</p>`
}
