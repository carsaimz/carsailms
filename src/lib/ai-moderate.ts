// Carsai Academy — v2.90: moderação IA de dúvidas (lesson_qa)
// ROADMAP "AI moderation of the Q&A — flag sensitive content before the
// instructor sees it". A pergunta é SEMPRE gravada primeiro (nunca se perde
// conteúdo por falha de IA); a classificação corre em seguida e, quando o
// veredito é sensível, a dúvida é ocultada (hidden=true) com a razão da IA
// guardada (mod_source='ai' + mod_reason) — o formador/admin pode reverter.
// Sem IA configurada/disponível → devolve null e a dúvida fica visível como
// sempre (fallback honesto).
import type { SupabaseClient } from '@supabase/supabase-js'
import { callProviderDetailed, getChatbotConfig, providerChain } from './ai-provider'

export interface QaVerdict {
  flagged: boolean
  category: string // ofensivo | assedio | sexual | violencia | ilegal | spam | outro
  reason: string   // explicação curta (≤200 chars) em português
}

// timeout duro dentro do pedido (Vercel) — melhor arriscar ficar visível do que
// pendurar a resposta do estudante
const MOD_TIMEOUT_MS = 12_000

function parseVerdict(raw: string): QaVerdict | null {
  if (!raw) return null
  const m = raw.match(/\{[\s\S]*\}/)
  if (!m) return null
  try {
    const j = JSON.parse(m[0]) as Record<string, unknown>
    const flagged = j.flagged === true || String(j.flagged) === 'true'
    const category = String(j.category || 'outro').toLowerCase().slice(0, 24)
    const reason = String(j.reason || '').trim().slice(0, 200)
    return { flagged, category, reason: reason || (flagged ? 'conteúdo sensível' : '') }
  } catch { return null }
}

/** Classifica o texto da dúvida com o provedor de IA configurado. */
export async function moderateQaText(question: string): Promise<QaVerdict | null> {
  const text = String(question || '').trim()
  if (text.length < 3) return null
  try {
    const cfg = await getChatbotConfig()
    // v2.166 (EJ): a moderação só corre com provedores de nuvem na cadeia —
    // sem nenhum (prioritário + fallbacks) fica desligada (a dúvida fica
    // visível, como sempre). Exige uma CHAVE configurada (BD) ou o caminho
    // sem chave do z.ai (SDK integrada).
    const chain = providerChain(cfg as Record<string, any>)
    const usable = chain.some((e) => e.api_key || (e.kind === 'zai' && !e.api_key))
    if (!usable) return null
    const messages = [
      {
        role: 'system' as const,
        content:
          'És um moderador de conteúdo de uma plataforma de cursos online (LMS). Analisa a dúvida de um estudante e responde APENAS com JSON válido, sem texto fora do JSON: {"flagged": boolean, "category": string, "reason": string}. flagged=true SOMENTE se a dúvida tiver conteúdo claramente impróprio para uma escola: ofensivo/ódio, assédio/bullying, sexual, violência, ilegal/fraude ou spam/publicidade. Críticas ao curso, erros ortográficos, frustração normal e temas sensíveis de ESTUDO (medicina, história, segurança) NÃO são flagged. category ∈ ofensivo|assedio|sexual|violencia|ilegal|spam|outro. reason: explicação curta (máx. 200 caracteres) escrita em PORTUGUÊS de Moçambique, tom neutro.',
      },
      { role: 'user' as const, content: text.slice(0, 2000) },
    ]
    const raced = await Promise.race([
      callProviderDetailed(cfg, messages),
      new Promise<{ text: null; error: string }>((resolve) => setTimeout(() => resolve({ text: null, error: 'timeout' }), MOD_TIMEOUT_MS)),
    ])
    if (!raced.text) return null
    return parseVerdict(raced.text)
  } catch { return null }
}

/** pós-insert de lesson_qa: classifica e oculta se sensível. Nunca lança. */
export async function moderateQaInsert(client: SupabaseClient, row: Record<string, unknown>): Promise<void> {
  try {
    const id = String(row.id || '')
    const question = String(row.question || '')
    if (!id || !question) return
    const verdict = await moderateQaText(question)
    if (!verdict || !verdict.flagged) return
    await client.from('lesson_qa').update({
      hidden: true,
      mod_source: 'ai',
      mod_reason: `[${verdict.category}] ${verdict.reason}`.slice(0, 260),
    }).eq('id', id)
  } catch { /* fallback honesto: dúvida fica visível */ }
}
