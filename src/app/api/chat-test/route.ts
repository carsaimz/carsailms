// Carsai Academy — v2.15 Diagnóstico do chatbot (só admin)
// v2.166 (EJ): MULTI-PROVEDORES — testa CADA provedor configurado (todos em
// lote, ou um por id para o botão «Testar» de cada linha). Cada tentativa mostra
// latência e erro real; «working» só aparece quando um provedor respondeu.
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { db, verifySupabaseToken } from '@/lib/server-db'
import { SESSION_COOKIE, decodeSession, sessionFromRequest } from '@/lib/session'
import { guard } from '@/lib/rate-limit'
import { resolveProviderList } from '@/lib/ai-provider'
import { entryEndpoint, entryModel, entryLabel, type ProviderEntry } from '@/lib/ai-catalog'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface Attempt { id?: string; target: string; ok: boolean; ms: number; error?: string; detail?: string }

const TEST_QUESTION = 'Diz apenas: OK'

async function getConfig(): Promise<Record<string, unknown>> {
  try {
    const res = await db().from('site_settings').select('*').then((r: any) => r)
    const cfg: Record<string, unknown> = {}
    for (const row of (res.data || []) as { key: string; value: unknown }[]) cfg[row.key] = row.value
    return cfg
  } catch { return {} }
}

/** Uma tentativa real contra uma entrada (mesma chamada do chat, sem stream). */
async function tryEntry(entry: ProviderEntry): Promise<Attempt> {
  const t0 = Date.now()
  const label = entryLabel(entry)
  try {
    if (!entry.enabled) return { id: entry.id, target: label, ok: false, ms: 0, error: 'inactivo' }
    // z.ai sem chave → SDK integrada (caminho de custo zero, igual ao chat)
    if (entry.kind === 'zai' && !entry.api_key) {
      const ZAI = (await import('z-ai-web-dev-sdk')).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: [{ role: 'user', content: TEST_QUESTION }] as never,
      } as never)
      const ms = Date.now() - t0
      const content = (completion as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message?.content
      if (!content) return { id: entry.id, target: label, ok: false, ms, error: 'resposta vazia' }
      return { id: entry.id, target: label, ok: true, ms, detail: content.slice(0, 80) }
    }
    if (!entry.api_key) return { id: entry.id, target: label, ok: false, ms: 0, error: 'sem chave da API' }
    if (entry.kind === 'gemini') {
      const url = `${entryEndpoint(entry)}/models/${entryModel(entry)}:generateContent?key=${entry.api_key}`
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
        return { id: entry.id, target: label, ok: false, ms, error: `HTTP ${resp.status}`, detail }
      }
      const json = await resp.json()
      const content = json?.candidates?.[0]?.content?.parts?.[0]?.text || ''
      if (!content) return { id: entry.id, target: label, ok: false, ms, error: 'resposta vazia' }
      return { id: entry.id, target: label, ok: true, ms, detail: content.slice(0, 80) }
    }
    if (entry.kind === 'custom' && !entry.base_url) return { id: entry.id, target: label, ok: false, ms: 0, error: 'falta o endpoint (base URL)' }
    const resp = await fetch(`${entryEndpoint(entry)}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${entry.api_key}` },
      body: JSON.stringify({
        model: entryModel(entry),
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
      return { id: entry.id, target: label, ok: false, ms, error: `HTTP ${resp.status}`, detail }
    }
    const json = await resp.json()
    const content = json?.choices?.[0]?.message?.content || ''
    if (!content) return { id: entry.id, target: label, ok: false, ms, error: 'resposta vazia' }
    return { id: entry.id, target: label, ok: true, ms, detail: content.slice(0, 80) }
  } catch (e) {
    return { id: entry.id, target: label, ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message.slice(0, 120) : 'erro' }
  }
}

export async function POST(req: NextRequest) {
  const limited = guard(req, 'chat-test', 20, 5 * 60_000)
  if (limited) return limited

  // só admin
  const jar = await cookies()
  const session = (await sessionFromRequest()) ?? decodeSession(jar.get(SESSION_COOKIE)?.value)
  if (!session?.t) return NextResponse.json({ error: 'Sessão ausente' }, { status: 401 })
  const user = await verifySupabaseToken(session.t)
  if (!user || user.profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Acesso restrito ao administrador' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({})) as { provider_id?: string }
  const cfg = await getConfig()
  const { active, entries } = resolveProviderList(cfg as Record<string, any>)
  const activeId = active?.id || ''

  // v2.166 (EJ): sem provider_id testa TODAS as entradas; com provider_id testa
  // só aquela (o botão «Testar» de cada linha — mesmo inactiva/sem chave, o
  // erro real aparece)
  const targets = body.provider_id
    ? entries.filter((e) => e.id === body.provider_id)
    : entries

  const attempts: Attempt[] = []
  for (const entry of targets) {
    const a = await tryEntry(entry)
    attempts.push(entry.id === activeId ? { ...a, target: `${a.target} ★` } : a)
  }

  const okTarget = attempts.find((a) => a.ok)
  return NextResponse.json({
    // lista para o editor do painel (sem chaves — só se há chave preenchida)
    providers: entries.map((e) => ({ id: e.id, kind: e.kind, label: entryLabel(e), enabled: e.enabled, hasKey: Boolean(e.api_key) })),
    activeProvider: activeId,
    attempts,
    // «a funcionar» = um provedor respondeu DE VERDADE (nunca só por estar configurado)
    working: okTarget ? okTarget.target : null,
  })
}
