// Carsai Academy — v2.18: Clientes de pagamento (SDKs via REST, sem dependências)
// Métodos AUTOMÁTICOS (confirmação por API/webhook):
//   • Stripe — Checkout Sessions (cartão internacional)
//   • PayPal — Orders v2 (PayPal / cartão)
//   • M-Pesa — Vodacom OpenAPI C2B (push para o telefone)
//   • e-Mola — Movam/e-Mola C2B (endpoint compatível, configurável)
// Métodos MANUAIS (transferência + comprovativo): continuam em settings.payment_methods
// Doações: mesmos métodos + links de apoio (Buy Me a Coffee, Ko-fi, GitHub Sponsors, Patreon).
// Nenhum segredo sai do servidor: o cliente vê apenas os flags pm_*_enabled.
import 'server-only'
import crypto from 'crypto'
import { db } from '@/lib/server-db'

export type ProviderId = 'stripe' | 'paypal' | 'mpesa' | 'emola'

export interface ProviderConfig {
  id: ProviderId
  name: string
  description: string
  currency: string
  enabled: boolean
  configured: boolean
  mode: 'test' | 'sandbox' | 'live' | string
}

interface SettingsMap { [key: string]: unknown }

/** Lê as definições do site (uma leitura por pedido — cache curto em memória). */
export async function loadPaymentSettings(): Promise<SettingsMap> {
  try {
    const { data } = await db().from('site_settings').select('key, value')
    const map: SettingsMap = {}
    for (const row of ((data || []) as unknown as { key: string; value: unknown }[])) map[row.key] = row.value
    return map
  } catch {
    return {}
  }
}

const bool = (v: unknown) => v === true || v === 'true' || v === 1 || v === '1'
const str = (v: unknown) => (v == null ? '' : String(v)).trim()

/** Estado dos provedores para o cliente (sem segredos). */
export function providerStatus(s: SettingsMap): ProviderConfig[] {
  const stripe = { key: str(s.pm_stripe_secret_key), mode: str(s.pm_stripe_mode) || 'live' }
  const paypal = { id: str(s.pm_paypal_client_id), secret: str(s.pm_paypal_secret), mode: str(s.pm_paypal_mode) || 'sandbox' }
  const mpesa = { key: str(s.pm_mpesa_api_key), pk: str(s.pm_mpesa_public_key), sp: str(s.pm_mpesa_spcode), mode: str(s.pm_mpesa_env) || 'live' }
  const emola = { key: str(s.pm_emola_api_key), wallet: str(s.pm_emola_wallet), base: str(s.pm_emola_base_url) }
  return [
    { id: 'stripe', name: 'Stripe', description: 'Cartão de crédito/débito internacional', currency: str(s.pm_stripe_currency) || 'USD', enabled: bool(s.pm_stripe_enabled), configured: !!stripe.key, mode: stripe.mode },
    { id: 'paypal', name: 'PayPal', description: 'PayPal ou cartão (conta PayPal)', currency: str(s.pm_paypal_currency) || 'USD', enabled: bool(s.pm_paypal_enabled), configured: !!(paypal.id && paypal.secret), mode: paypal.mode },
    { id: 'mpesa', name: 'M-Pesa', description: 'Vodacom M-Pesa — push para o telefone', currency: 'MZN', enabled: bool(s.pm_mpesa_enabled), configured: !!(mpesa.key && mpesa.pk && mpesa.sp), mode: mpesa.mode },
    { id: 'emola', name: 'e-Mola', description: 'Movitel e-Mola — pagamento por carteira', currency: 'MZN', enabled: bool(s.pm_emola_enabled), configured: !!(emola.key && emola.base), mode: 'live' },
  ]
}

export interface CheckoutInput {
  provider: ProviderId
  amount: number // valor na moeda do provedor
  currency: string
  description: string
  kind: 'course' | 'donation'
  refId: string // payments.id | donations.id
  origin: string // https://carsailms.vercel.app
}

export interface CheckoutResult {
  ok: boolean
  // redirect (stripe/paypal) | instrução (mpesa/emola: "confirma no telefone")
  redirectUrl?: string
  instruction?: string
  providerRef?: string
  error?: string
}

// ─────────────────────────────────────────────────────────────
// Stripe — Checkout Session (form-encoded REST, sem SDK)
// ─────────────────────────────────────────────────────────────
async function stripeCheckout(s: SettingsMap, input: CheckoutInput): Promise<CheckoutResult> {
  const key = str(s.pm_stripe_secret_key)
  if (!key) return { ok: false, error: 'Stripe não configurado (pm_stripe_secret_key)' }
  const body = new URLSearchParams()
  body.set('mode', 'payment')
  body.set('success_url', `${input.origin}/student/payments?confirm=${input.refId}&kind=${input.kind}&provider=stripe&session_id={CHECKOUT_SESSION_ID}`)
  body.set('cancel_url', `${input.origin}/${input.kind === 'donation' ? 'donate' : 'student/payments'}?canceled=1`)
  body.set('client_reference_id', input.refId)
  body.set('metadata[kind]', input.kind)
  body.set('metadata[ref]', input.refId)
  body.set('line_items[0][quantity]', '1')
  body.set('line_items[0][price_data][currency]', input.currency.toLowerCase())
  body.set('line_items[0][price_data][unit_amount]', String(Math.max(1, Math.round(input.amount * 100))))
  body.set('line_items[0][price_data][product_data][name]', input.description.slice(0, 120))
  try {
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
    const j = (await r.json()) as { url?: string; id?: string; error?: { message?: string } }
    if (!r.ok || !j.url) return { ok: false, error: j.error?.message || `Stripe HTTP ${r.status}` }
    return { ok: true, redirectUrl: j.url, providerRef: j.id }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Stripe indisponível' }
  }
}

/** Verifica se uma Checkout Session foi paga (usado no retorno e no webhook). */
export async function stripeSessionPaid(sessionId: string): Promise<{ paid: boolean; ref: string | null; error?: string }> {
  const s = await loadPaymentSettings()
  const key = str(s.pm_stripe_secret_key)
  if (!key) return { paid: false, ref: null, error: 'Stripe não configurado' }
  try {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${key}` },
    })
    const j = (await r.json()) as { payment_status?: string; client_reference_id?: string; metadata?: { ref?: string } }
    if (!r.ok) return { paid: false, ref: null, error: `Stripe HTTP ${r.status}` }
    return { paid: j.payment_status === 'paid', ref: j.metadata?.ref || j.client_reference_id || null }
  } catch (e) {
    return { paid: false, ref: null, error: e instanceof Error ? e.message : 'Stripe indisponível' }
  }
}

// ─────────────────────────────────────────────────────────────
// PayPal — Orders v2
// ─────────────────────────────────────────────────────────────
async function paypalToken(s: SettingsMap): Promise<string | null> {
  const id = str(s.pm_paypal_client_id)
  const secret = str(s.pm_paypal_secret)
  if (!id || !secret) return null
  const base = str(s.pm_paypal_mode) === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'
  try {
    const r = await fetch(`${base}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    })
    const j = (await r.json()) as { access_token?: string }
    return j.access_token || null
  } catch { return null }
}

async function paypalCheckout(s: SettingsMap, input: CheckoutInput): Promise<CheckoutResult> {
  const token = await paypalToken(s)
  if (!token) return { ok: false, error: 'PayPal não configurado (client id/secret)' }
  const base = str(s.pm_paypal_mode) === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'
  try {
    const r = await fetch(`${base}/v2/checkout/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: input.refId,
          custom_id: input.refId,
          description: input.description.slice(0, 127),
          amount: { currency_code: input.currency, value: input.amount.toFixed(2) },
        }],
        application_context: {
          brand_name: 'Carsai Academy',
          user_action: 'PAY_NOW',
          return_url: `${input.origin}/student/payments?confirm=${input.refId}&kind=${input.kind}&provider=paypal`,
          cancel_url: `${input.origin}/${input.kind === 'donation' ? 'donate' : 'student/payments'}?canceled=1`,
        },
      }),
    })
    const j = (await r.json()) as { id?: string; links?: { rel: string; href: string }[]; message?: string }
    const approve = j.links?.find((l) => l.rel === 'approve' || l.rel === 'payer-action')
    if (!r.ok || !approve) return { ok: false, error: j.message || `PayPal HTTP ${r.status}` }
    return { ok: true, redirectUrl: approve.href, providerRef: j.id }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'PayPal indisponível' }
  }
}

/** Captura uma ordem PayPal aprovada pelo utilizador (orderId na URL de retorno). */
export async function paypalCapture(orderId: string): Promise<{ paid: boolean; ref: string | null; error?: string }> {
  const s = await loadPaymentSettings()
  const t = await paypalToken(s)
  if (!t) return { paid: false, ref: null, error: 'PayPal não configurado' }
  const base = str(s.pm_paypal_mode) === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'
  try {
    const r = await fetch(`${base}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
    })
    const j = (await r.json()) as { status?: string; purchase_units?: { custom_id?: string; reference_id?: string }[] }
    const ref = j.purchase_units?.[0]?.custom_id || j.purchase_units?.[0]?.reference_id || null
    return { paid: j.status === 'COMPLETED', ref, error: j.status && j.status !== 'COMPLETED' ? `estado ${j.status}` : undefined }
  } catch (e) {
    return { paid: false, ref: null, error: e instanceof Error ? e.message : 'PayPal indisponível' }
  }
}

// ─────────────────────────────────────────────────────────────
// M-Pesa — Vodacom Mozambique OpenAPI (C2B, push de pagamento)
// pm_mpesa_api_key (API key), pm_mpesa_public_key (RSA public key do portal),
// pm_mpesa_spcode (service provider code), pm_mpesa_env (live|sandbox)
// ─────────────────────────────────────────────────────────────
function mpesaBase(env: string) {
  return env === 'sandbox' ? 'https://developer.mpesa.vm.co.mz' : 'https://api.mpesa.vm.co.mz'
}

async function mpesaToken(s: SettingsMap): Promise<string | null> {
  const apiKey = str(s.pm_mpesa_api_key)
  const publicKey = str(s.pm_mpesa_public_key)
  if (!apiKey || !publicKey) return null
  try {
    // a API key é encriptada com a public key RSA do portal (Bearer)
    const pem = publicKey.includes('BEGIN') ? publicKey : `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`
    const encrypted = crypto.publicEncrypt({ key: pem, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(apiKey)).toString('base64')
    const r = await fetch(`${mpesaBase(str(s.pm_mpesa_env) || 'live')}/ipg/v1x/access/token`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${encrypted}` },
    })
    const j = (await r.json()) as { output_ResponseToken?: string; output_ResponseDesc?: string }
    return j.output_ResponseToken || null
  } catch { return null }
}

async function mpesaCheckout(s: SettingsMap, input: CheckoutInput): Promise<CheckoutResult> {
  const token = await mpesaToken(s)
  const phone = str((input as CheckoutInput & { phone?: string }).phone)
  if (!token) return { ok: false, error: 'M-Pesa não configurado (api key/public key/sp code)' }
  if (!phone) return { ok: false, error: 'Número de telefone M-Pesa necessário' }
  const spCode = str(s.pm_mpesa_spcode)
  const msisdn = phone.replace(/[^\d]/g, '').replace(/^258/, '').slice(-9)
  try {
    const r = await fetch(`${mpesaBase(str(s.pm_mpesa_env) || 'live')}/ipg/v1x/c2bPayment/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', Origin: 'developer.mpesa.vm.co.mz' },
      body: JSON.stringify({
        input_TransactionReference: input.refId.slice(0, 20),
        input_CustomerMSISDN: `258${msisdn}`,
        input_Amount: String(Math.round(input.amount)),
        input_ThirdPartyReference: input.refId.slice(0, 20),
        input_ServiceProviderCode: spCode,
      }),
    })
    const j = (await r.json()) as { output_ResponseCode?: string; output_ResponseDesc?: string; output_TransactionID?: string }
    const ok = j.output_ResponseCode === 'INS-0'
    if (!ok) return { ok: false, error: j.output_ResponseDesc || `M-Pesa: ${j.output_ResponseCode || r.status}` }
    return { ok: true, instruction: `Pedido enviado para 258${msisdn} — confirma no telefone (PIN M-Pesa).`, providerRef: j.output_TransactionID || undefined }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'M-Pesa indisponível' }
  }
}

/** Consulta o estado de uma transacção M-Pesa (usado no confirm). */
export async function mpesaStatus(providerRef: string): Promise<{ paid: boolean; error?: string }> {
  const s = await loadPaymentSettings()
  const token = await mpesaToken(s)
  if (!token) return { paid: false, error: 'M-Pesa não configurado' }
  try {
    const base = mpesaBase(str(s.pm_mpesa_env) || 'live')
    const spCode = str(s.pm_mpesa_spcode)
    const r = await fetch(`${base}/ipg/v1x/queryTransactionStatus/?input_TransactionID=${encodeURIComponent(providerRef)}&input_ServiceProviderCode=${encodeURIComponent(spCode)}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    const j = (await r.json()) as { output_ResponseCode?: string; output_ResponseDesc?: string }
    return { paid: j.output_ResponseCode === 'INS-0', error: j.output_ResponseDesc }
  } catch (e) {
    return { paid: false, error: e instanceof Error ? e.message : 'M-Pesa indisponível' }
  }
}

// ─────────────────────────────────────────────────────────────
// e-Mola — Movam (Movitel). API privada documentada ao parceiro:
// pm_emola_base_url (ex.: https://api.movam.co.mz/emola/api/v1),
// pm_emola_api_key, pm_emola_wallet (número da carteira da loja)
// ─────────────────────────────────────────────────────────────
async function emolaCheckout(s: SettingsMap, input: CheckoutInput): Promise<CheckoutResult> {
  const base = str(s.pm_emola_base_url).replace(/\/$/, '')
  const key = str(s.pm_emola_api_key)
  const wallet = str(s.pm_emola_wallet)
  const phone = str((input as CheckoutInput & { phone?: string }).phone)
  if (!base || !key || !wallet) return { ok: false, error: 'e-Mola não configurado (base url/api key/wallet)' }
  if (!phone) return { ok: false, error: 'Número de carteira e-Mola necessário' }
  const msisdn = phone.replace(/[^\d]/g, '').replace(/^258/, '').slice(-9)
  try {
    const r = await fetch(`${base}/payment/push`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        wallet, customer: `258${msisdn}`, amount: Math.round(input.amount),
        reference: input.refId.slice(0, 30), description: input.description.slice(0, 80), callbackUrl: `${input.origin}/api/payments/webhook/emola`,
      }),
    })
    const j = (await r.json()) as { status?: string; message?: string; transaction_id?: string }
    const ok = j.status === 'success' || j.status === 'pending' || r.ok
    if (!ok) return { ok: false, error: j.message || `e-Mola HTTP ${r.status}` }
    return { ok: true, instruction: `Pedido enviado para a carteira e-Mola 258${msisdn} — confirma no telefone.`, providerRef: j.transaction_id || undefined }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'e-Mola indisponível' }
  }
}

/** Ponto de entrada único do checkout automático. */
export async function createCheckout(input: CheckoutInput, extra: { phone?: string }): Promise<CheckoutResult> {
  const s = await loadPaymentSettings()
  const withPhone = { ...input, phone: extra.phone } as CheckoutInput & { phone?: string }
  switch (input.provider) {
    case 'stripe': return stripeCheckout(s, input)
    case 'paypal': return paypalCheckout(s, input)
    case 'mpesa': return mpesaCheckout(s, withPhone)
    case 'emola': return emolaCheckout(s, withPhone)
    default: return { ok: false, error: 'Provedor desconhecido' }
  }
}

/** Links de apoio/doação (Buy Me a Coffee & companhia) — configurados no admin. */
export const SUPPORT_LINK_KEYS = [
  { key: 'pm_buymeacoffee_url', label: 'Buy Me a Coffee' },
  { key: 'pm_kofi_url', label: 'Ko-fi' },
  { key: 'pm_github_sponsors_url', label: 'GitHub Sponsors' },
  { key: 'pm_patreon_url', label: 'Patreon' },
] as const
