// Carsai LMS — Configurações do site (site_settings)
import { NextRequest, NextResponse, after } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken, getAdminClient } from '@/lib/server-db'
import { purgeLegacyPartsOnceInBackground, purgeStatus } from '@/lib/settings-purge'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
// v2.116.2: a purga em lotes das ~480 MB de partes legado pode demorar —
// dá tempo à função (a purga corre em segundo plano, via after())
export const maxDuration = 60

const SENSITIVE = ['smtp_password', 'smtp_user', 'api_secret',
  // v2.19: chave de servidor FCM nunca sai do servidor
  'push_fcm_key',
  // v2.115: token GitHub (acesso de leitura ao repo privado) usado pelo
  // servidor para servir os release assets em streaming — nunca sai do servidor
  'github_asset_token',
  // v2.35: chave privada VAPID (Web Push) nunca sai do servidor
  'push_vapid_private',
  // v2.97: conta de serviço FCM (HTTP v1) contém uma private_key — nunca sai do servidor
  'fcm_service_account',
  // v2.18: segredos dos provedores de pagamento nunca saem do servidor
  'pm_stripe_secret_key', 'pm_paypal_client_id_secret', 'pm_paypal_secret', 'pm_mpesa_api_key', 'pm_mpesa_public_key', 'pm_emola_api_key',
  // v2.38: webhook do Discord nunca sai do servidor (o convite é público)
  'discord_webhook_url',
  // v2.85: token do bot integrado nunca sai do servidor (app id/chave pública são públicos)
  'discord_bot_token']
const PUBLIC_DEFAULTS: Record<string, unknown> = {
  site_name: 'Carsai LMS', site_tagline: 'Aprende hoje, lidera amanhã', primary_color: '#f97316',
  contact_email: 'carsaimozambique@gmail.com', support_email: 'carimosaidempinda@gmail.com', contact_phone: '', whatsapp: '', address: '', currency: 'MZN',
  payment_methods: [], facebook: '', instagram: '', youtube: '',
  github: '', linkedin: '', twitter: '', tiktok: '', telegram: '',
  installed: false,
  chatbot_enabled: true, site_description: '', logo_base64: null, become_instructor_info: '',
  // v2.169 (EM): temas sazonais secretos (Natal/Ramadan/Eid/Ano Novo) — públicos
  // e LIGADOS por omissão; o admin pode desligar em Configurações
  seasonal_themes: true,
  // v2.166 (EJ): MULTI-PROVEDORES — lista (com chaves dentro) e o prioritário;
  // para não-admin as chaves são removidas em GET (ver abaixo)
  chatbot_providers: [], chatbot_active_provider: '',
  terms_content: '', privacy_content: '',
  donation_goal: 0, donation_info: '',
  // v2.18: provedores automáticos desligados por omissão (flags públicos; segredos ficam no servidor)
  pm_stripe_enabled: false, pm_paypal_enabled: false, pm_mpesa_enabled: false, pm_emola_enabled: false,
  pm_stripe_currency: 'USD', pm_paypal_currency: 'USD',
  // v2.22: dados de facturação (públicos — aparecem na factura impressa)
  bill_org_name: '', bill_nif: '', bill_address: '', bill_footer_note: '',
  // v2.23: IVA nas facturas (preço com imposto incluído) — taxa 0 = sem IVA
  bill_tax_name: 'IVA', bill_tax_rate: 0,
  // v2.23: assinatura Premium (v2.26: benefícios — quota de cursos + cupão automático)
  prem_enabled: false, prem_price_monthly: 500, prem_price_yearly: 4500,
  prem_quota_courses: 4, prem_coupon_uses: 4, prem_coupon_discount: 50,
  // v2.33: certificado pago (250 MT — 0 = grátis) e conversão MZN→USD
  cert_fee: 250, usd_mzn_rate: 64,
  wd_min_verified: 2500, wd_min_unverified: 5000,
  // v2.34: taxas da plataforma (cursos 25–30% · materiais 15%)
  fee_course_verified: 25, fee_course_unverified: 30,
  fee_inst_platform_verified: 15, fee_inst_platform_unverified: 20,
  fee_institution: 10, fee_materials: 15,
  // v2.35: taxa do certificado de trilha + chave pública VAPID (Web Push — pública por natureza)
  path_cert_fee: 250,
  push_vapid_public: '',
  // v2.38: convite da comunidade Discord (público — rodapé e página da comunidade)
  discord_invite_url: '',
  // v2.44: scripts de terceiros (Google Analytics/Tag, Firebase…) injectados no <head>
  custom_head_html: '',
  // v2.95: configuração web do Firebase (FCM) na BD — pública por natureza
  // (as chaves NEXT_PUBLIC do Firebase são identificadores, não segredos).
  // Nomes sem «api_key»/«_pk»/«secret» de propósito: a rota tira chaves que
  // parecem segredos, e estas NÃO são segredos — precisam de chegar ao cliente.
  // Ordem de resolução: BD → env NEXT_PUBLIC_FIREBASE_* (src/lib/firebase.ts).
  fb_apikey: '', fb_project_id: '', fb_sender_id: '', fb_app_id: '',
  fb_storage_bucket: '', fb_vapid: '',
  // v2.134: MONETIZAÇÃO — redes externas de anúncios (Monetag, AdSense, AdMob…).
  // IDs da AdMob são identificadores públicos (entram no APK, não são segredos);
  // os snippets vão injectados no site e NUNCA aparecem a premium (VIP) nem a admin.
  ads_networks_enabled: false,
  ads_network_head_html: '',
  ads_ads_txt: '',
  ads_admob_app_id: '',
  ads_admob_banner_unit_id: '',
  ads_admob_interstitial_unit_id: '',
  // v2.135: MONETIZAÇÃO AVANÇADA — mais campos de integração e anúncios em
  // PONTOS ESPECÍFICOS (em vez do padrão da rede que injeta em qualquer lugar).
  // Todas as chaves são código/cfg público de renderização (nunca segredos).
  // ads_html_tags: tags HTML extra (meta/link/…), servidas pelo SERVIDOR no head.
  // ads_js_code: script JS de anúncios executado no cliente (nunca VIP/admin).
  // ads_integrations: lista de integrações nomeadas (Unity Ads, LevelPlay…) —
  //   [{ id, name, enabled, code }], code executado no cliente quando activa.
  // ads_slots: anúncios em pontos concretos do site —
  //   [{ id, placement, kind: 'html'|'js'|'iframe', enabled, code }] renderizados
  //   pelo componente ExternalAdSlot no ponto certo (home, cursos, aula, fórum…).
  ads_html_tags: '',
  ads_js_code: '',
  ads_integrations: [],
  ads_slots: [],
  // v2.135: E-MAILS DE INATIVIDADE — cron diário avisa contas sem actividade
  // (heartbeat em /api/auth grava preferences.last_seen_at). Padrão 7/14/30/60/90.
  inactivity_enabled: false,
  inactivity_thresholds: [7, 14, 30, 60, 90],
  // v2.156 (CJ): AVISO GLOBAL — mensagem do admin em todas as páginas, com
  // prazo opcional (ISO/dd-mm; vazio = sem prazo). Públicos por natureza.
  site_banner_msg: '', site_banner_until: '',
}

async function isAdminUser() {
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session) return false
  if (session.t) {
    const su = await verifySupabaseToken(session.t)
    return su?.profile?.role === 'admin'
  }
  return false
}

// v2.116.1/2 — PURGA REAL das partes base64 legado (app_*_part_*, ~480 MB).
// ──────────────────────────────────────────────────────────────────────────
// A «purga» da v2.115 NUNCA chegou à BD: o db-migrate falhou (sem credenciais
// no repo) e a auto-limpeza da /api/app-release-upload usava o cliente ANON —
// o RLS do Supabase bloqueia DELETE anónimo (legacy_parts_removed: 0 em TODAS
// as publicações — confirmado nos logs do android-build). Com a tabela ainda
// gigante, o select('*') deste GET falhava/estourava o tempo limite e as
// rows=[ ] faziam o site mostrar SÓ os defaults («nem números, nem métodos de
// pagamento, nem VIP…» — relato do produto) — e um Guardar no admin com o form
// vazio sobrescreveu as configurações reais com defaults.
// v2.116.2: a purga corre em SEGUNDO PLANO (after) e em LOTES de 20 chaves —
// o DELETE único de ~480 MB da v2.116.1 morria no statement_timeout (~8 s) do
// pooler do Supabase. Estado observável no header X-Settings-Purge.
async function kickPurge(): Promise<string> {
  purgeLegacyPartsOnceInBackground()
  const st = purgeStatus()
  return `${st.state} found=${st.found} deleted=${st.deleted} errors=${st.errors.length}`
}

export async function GET(req: NextRequest) {
  const limited = guard(req, 'settings', 120, 60_000)
  if (limited) return limited
  try {
    const admin = await isAdminUser()
    // v2.116.1: cura própria — apaga as partes legado (com a tabela gigante, o
    // select('*') era o próprio bug: falhava em silêncio). v2.116.2: em
    // SEGUNDO PLANO (after) — a resposta nunca fica refém da purga.
    after(async () => { await kickPurge() })
    const purgeHeader = `kicked; ${purgeStatus().state}`
    const res = await db().from('site_settings').select('key,value').then((r: any) => r)
    if (res.error) console.error('[settings] select site_settings:', res.error.message)
    const rows = (res.data || []) as { key: string; value: unknown }[]
    const settings: Record<string, unknown> = { ...PUBLIC_DEFAULTS }
    for (const row of rows) {
      if (!admin && SENSITIVE.includes(row.key)) continue
      settings[row.key] = row.value
    }
    if (!admin) {
      // remove qualquer segredo que escape por engano (defesa em profundidade)
      for (const k of Object.keys(settings)) if (/(secret|api_key|_pk$)/.test(k)) delete settings[k]
      // v2.166 (EJ): as chaves das APIs vivem DENTRO do JSON de chatbot_providers —
      // o cliente não-admin recebe as entradas SEM a chave (só se há chave)
      if (Array.isArray(settings.chatbot_providers)) {
        settings.chatbot_providers = settings.chatbot_providers.map((p: Record<string, unknown>) => {
          const { api_key, ...rest } = p || {}
          return { ...rest, has_key: Boolean(api_key) }
        })
      }
    }
    const resp = NextResponse.json({ settings, notConfigured: false })
    resp.headers.set('X-Settings-Purge', purgeHeader)
    return resp
  } catch (e) {
    console.error('[settings] GET falhou:', e instanceof Error ? e.message : e)
    const notConfigured = e instanceof Error && e.message.startsWith('DB_NOT_CONFIGURED')
    const resp = NextResponse.json({ settings: PUBLIC_DEFAULTS, notConfigured })
    resp.headers.set('X-Settings-Purge', `error-path; ${purgeStatus().state}`)
    return resp
  }
}

export async function PUT(req: NextRequest) {
  const limited = guard(req, 'settings_put', 30, 60_000)
  if (limited) return limited
  if (!(await isAdminUser())) return NextResponse.json({ error: 'Apenas administradores' }, { status: 403 })
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })

  const admin = getAdminClient()
  if (!admin) return NextResponse.json({ error: 'Base de dados não configurada' }, { status: 503 })
  try {
    // v2.115: site_settings NÃO é escombreira (esteve em 93% da quota de 500 MB
    // com binários base64). Nenhuma configuração legítima passa de ~600 KB —
    // ficheiros grandes pertencem ao GitHub Releases/Storage, nunca à BD.
    const MAX_VALUE = 600_000
    const rows: { key: string; value: unknown }[] = []
    for (const [key, value] of Object.entries(body)) {
      // v2.116.1: `installed` é BANDEIRA DO INSTALADOR — o form do admin nunca
      // a escreve (um Guardar com o form vazio chegou a rebentar com ela).
      if (key === 'installed') continue
      const serialized = JSON.stringify(value ?? '')
      if (serialized.length > MAX_VALUE) {
        return NextResponse.json(
          { error: `«${key}» demasiado grande (${Math.round(serialized.length / 1024)} KB > ${MAX_VALUE / 1024} KB) — guarde ficheiros no GitHub Releases/Storage, não na base de dados` },
          { status: 413 },
        )
      }
      rows.push({ key, value: value ?? '' })
    }
    // v2.133.1: UPSERT EM LOTE — antes gravava CHAVE A CHAVE (dezenas de queries
    // sequenciais por Guardar: num formulário lento podia estourar o tempo da
    // função e o gateway devolvia texto puro, que o cliente mostrava como
    // «Unexpected token 'A' … is not valid JSON» em vez do erro real). Uma
    // única query é atómica (grava tudo ou nada) e centenas de vezes mais
    // rápida; se o lote único falhar (payload muito grande), reparte em blocos.
    const upsertRows = async (list: typeof rows): Promise<{ error: { message: string } | null }> => {
      const r = await admin.from('site_settings').upsert(list)
      return { error: r.error ? { message: r.error.message } : null }
    }
    let result = await upsertRows(rows)
    if (result.error && rows.length > 1) {
      for (let i = 0; i < rows.length; i += 25) {
        result = await upsertRows(rows.slice(i, i + 25))
        if (result.error) break
      }
    }
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Erro' }, { status: 500 })
  }
}
