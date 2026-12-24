// Carsai Academy — v2.166 (EJ): catálogo de provedores de IA do chatbot.
// Módulo PURO (sem importações de servidor) — usado pelo admin (cliente) e
// pelo ai-provider (servidor). Cada provedor traz endpoint e modelo POR
// OMISSÃO, ambos editáveis por entrada na lista de provedores da BD.

export interface ProviderKindInfo {
  kind: string
  label: string
  baseUrl: string
  model: string
}

export const PROVIDER_KINDS: ProviderKindInfo[] = [
  { kind: 'zai', label: 'Z.ai (GLM)', baseUrl: 'https://api.z.ai/api/paas/v4', model: 'glm-4.5-flash' },
  { kind: 'openai', label: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { kind: 'groq', label: 'Groq', baseUrl: 'https://api.groq.com/openai/v1', model: 'llama-3.3-70b-versatile' },
  { kind: 'openrouter', label: 'OpenRouter', baseUrl: 'https://api.openrouter.ai/api/v1', model: 'openai/gpt-4o-mini' },
  { kind: 'gemini', label: 'Google Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.0-flash' },
  { kind: 'custom', label: 'Custom (OpenAI-compatível)', baseUrl: '', model: 'gpt-4o-mini' },
]

const KIND_MAP = new Map(PROVIDER_KINDS.map((k) => [k.kind, k]))

/** Info por omissão de um tipo (custom desconhecido cai no «custom»). */
export function providerKindInfo(kind: string): ProviderKindInfo {
  return KIND_MAP.get(kind) || KIND_MAP.get('custom')!
}

/** Entrada de provedor como vive na BD (site_settings.chatbot_providers). */
export interface ProviderEntry {
  id: string
  kind: string
  label: string
  base_url: string
  api_key: string
  model: string
  enabled: boolean
}

/** Endpoint efectivo de uma entrada (o da entrada, ou o por omissão do tipo). */
export function entryEndpoint(e: Pick<ProviderEntry, 'kind' | 'base_url'>): string {
  return (e.base_url || providerKindInfo(e.kind).baseUrl).replace(/\/+$/, '')
}

/** Modelo efectivo de uma entrada (o da entrada, ou o por omissão do tipo). */
export function entryModel(e: Pick<ProviderEntry, 'kind' | 'model'>): string {
  return e.model || providerKindInfo(e.kind).model
}

/** Rótulo efectivo de uma entrada. */
export function entryLabel(e: Pick<ProviderEntry, 'kind' | 'label'>): string {
  return e.label || providerKindInfo(e.kind).label
}
