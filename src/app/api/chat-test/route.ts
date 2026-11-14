// Carsai LMS — v2.15 Diagnóstico do chatbot (só admin)
// Tenta a cadeia de provedores NA MESMA ORDEM do /api/chat e devolve o resultado
// de cada tentativa (alvo, latência, erro HTTP). Assim o admin vê imediatamente
// porque é que o bot não está a usar IA real (v2.37: já não há motor local).
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { defaultModelFor, envProviderChain } from '@/lib/ai-provider'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface Attempt { target: string; ok: boolean; ms: number; error?: string; detail?: string }

const TEST_QUESTION = 'Diz apenas: OK'

async function getConfig(): Promise<Record<string, unknown>> {
  try {
    const res = await db().from('site_settings').select('*').then((r: any) => r)
    const cfg: Record<string, unknown> = {}
    for (const row of (res.data || []) as { key: string; value: unknown }[]) cfg[row.key] = row.value
    return cfg
  } catch { return {} }
}

async function tryOpenAICompat(label: string, base: string, key: string, model: string): Promise<Attempt> {
  const t0 = Date.now()
  try {
    const resp = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(key ? { Authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: TEST_QUESTION }],
        max_tokens: 16, temperature: 0,
      }),
      signal: AbortSignal.timeout(25_000),
    })
    const ms = Date.now() - t0
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '')
      let detail = txt.slice(0, 180)
      try { detail = String(JSON.parse(txt)?.error?.message || detail) } catch { /* corpo bruto */ }
      return { target: label, ok: false, ms, error: `HTTP ${resp.status}`, detail }
    }
    const json = await resp.json()
    const content = json?.choices?.[0]?.message?.content || ''
    if (!content) return { target: label, ok: false, ms, error: 'resposta vazia' }
    return { target: label, ok: true, ms, detail: content.slice(0, 80) }
  } catch (e) {
    return { target: label, ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message.slice(0, 120) : 'erro' }
  }
}

async function tryGemini(label: string, key: string, model: string): Promise<Attempt> {
  const t0 = Date.now()
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model || 'gemini-2.0-flash'}:generateContent?key=${key}`
    const resp = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: TEST_QUESTION }] }] }),
      signal: AbortSignal.timeout(25_000),
    })
    const ms = Date.now() - t0
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '')
      let detail = txt.slice(0, 180)
      try { detail = String(JSON.parse(txt)?.error?.message || detail) } catch { /* corpo bruto */ }
      return { target: label, ok: false, ms, error: `HTTP ${resp.status}`, detail }
    }
    const json = await resp.json()
    const content = json?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    if (!content) return { target: label, ok: false, ms, error: 'resposta vazia' }
    return { target: label, ok: true, ms, detail: content.slice(0, 80) }
  } catch (e) {
    return { target: label, ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message.slice(0, 120) : 'erro' }
  }
}

async function tryZaiSdk(label: string, model: string): Promise<Attempt> {
  const t0 = Date.now()
  try {
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()
    const completion = await zai.chat.completions.create({
      messages: [{ role: 'user', content: TEST_QUESTION }] as never,
      ...(model && model !== 'glm-4.5-flash' ? { model } : {}),
    } as never)
    const ms = Date.now() - t0
    const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
    if (!content) return { target: label, ok: false, ms, error: 'resposta vazia' }
    return { target: label, ok: true, ms, detail: content.slice(0, 80) }
  } catch (e) {
    return { target: label, ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message.slice(0, 120) : 'erro' }
  }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'chat-test', 5, 5 * 60_000)
  if (limited) return limited

  // só admin
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão ausente' }, { status: 401 })
  const user = await verifySupabaseToken(session.t)
  if (!user || user.profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Acesso restrito ao administrador' }, { status: 403 })
  }

  const cfg = await getConfig()
  const provider = String(cfg.chatbot_provider || 'zai')
  const apiKey = String(cfg.chatbot_api_key || '')
  const model = String(cfg.chatbot_model || '')
  const attempts: Attempt[] = []

  if (provider === 'zai') {
    attempts.push(await tryZaiSdk('Z.ai SDK (integrado)', model))
    const envBase = (process.env.ZAI_BASE_URL || '').replace(/\/$/, '')
    if (envBase) {
      attempts.push(await tryOpenAICompat('Z.ai env (ZAI_BASE_URL)', envBase, process.env.ZAI_API_KEY || process.env.ZAI_TOKEN || '', model || 'glm-4.5-flash'))
    } else {
      attempts.push({ target: 'Z.ai env (ZAI_BASE_URL)', ok: false, ms: 0, error: 'não configurado' })
    }
    if (apiKey) {
      attempts.push(await tryOpenAICompat('Z.ai API (key do painel)', 'https://api.z.ai/api/paas/v4', apiKey, model || 'glm-4.5-flash'))
    } else {
      attempts.push({ target: 'Z.ai API (key do painel)', ok: false, ms: 0, error: 'sem chatbot_api_key' })
    }
  } else if (provider === 'local') {
    // v2.164 (EG): diagnóstico do modelo local — estado do download/montagem
    // e uma geração mínima real (também aquece o modelo na instância)
    const t0 = Date.now()
    try {
      const { llmGenerate, llmStatus, resolveModelUri } = await import('@/lib/server-llm')
      const uri = resolveModelUri(String(cfg.chatbot_local_url || ''))
      const st = llmStatus()
      // v2.165 (EI): este sonda é APENAS informativa — só conta como «a funcionar»
      // quando o modelo já está montado (ready). Antes marcava ok com status idle
      // e o painel dizia «Ligação a funcionar» mesmo com o modelo avariado.
      attempts.push({
        target: `modelo local (${st.status})`,
        ok: st.ready,
        ms: Date.now() - t0,
        detail: `${uri.slice(0, 64)}${st.ready ? ' · pronto' : st.progress ? ` · ${st.progress}%` : ''}${st.error ? ` · ${st.error.slice(0, 80)}` : ''}`,
      })
      const txt = await llmGenerate({ messages: [{ role: 'user', content: TEST_QUESTION }], modelUri: uri, maxTokens: 16 })
      attempts.push({ target: 'modelo local (geração)', ok: Boolean(txt), ms: Date.now() - t0, detail: (txt || 'resposta vazia').slice(0, 80) })
    } catch (e) {
      attempts.push({ target: 'modelo local', ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message.slice(0, 160) : 'falhou' })
    }
  } else if (provider === 'gemini') {
    if (apiKey) attempts.push(await tryGemini('Google Gemini', apiKey, model || 'gemini-2.0-flash'))
    else attempts.push({ target: 'Google Gemini', ok: false, ms: 0, error: 'sem chatbot_api_key' })
  } else {
    const bases: Record<string, string> = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', openrouter: 'https://openrouter.ai/api/v1' }
    const base = provider === 'custom' ? String(cfg.chatbot_base_url || '') : bases[provider]
    // v2.30: mesmo modelo por omissão do callProvider (Groq/OpenRouter não têm gpt-4o-mini)
    const effModel = model || defaultModelFor(provider)
    if (base) {
      attempts.push(await tryOpenAICompat(`${provider}${provider === 'custom' ? ' (base_url)' : ''}`, base, apiKey, effModel))
    } else {
      attempts.push({ target: provider, ok: false, ms: 0, error: 'sem base URL' })
    }
  }

  const okTarget = attempts.find((a) => a.ok)
  return NextResponse.json({
    provider,
    model: model || null,
    hasKey: Boolean(apiKey),
    attempts,
    working: okTarget ? okTarget.target : null,
    // v2.37: o /api/chat NÃO tem mais resposta local — sem provedor devolve 503 'no_provider'
    localFallback: null as string | null,
    envChain: envProviderChain(),
  })
}
