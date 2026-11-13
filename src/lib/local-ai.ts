// Carsai LMS — v2.163 (EE): IA LOCAL no dispositivo para o CarsaiBot
//
// Pedido do produto: «Que tal adicionar modelo de IA leve? Como Modelo
// LFM2.5-230M Heretic Q4_K_M». Resposta à pergunta «será que não vai
// sobrecarregar servidor?» — NÃO: o modelo corre 100% NO APARELHO do
// utilizador, dentro do browser/WebView, via llama.cpp compilado para
// WebAssembly (wllama). O servidor nunca gera um token — só devolve o
// contexto compacto (BD/RAG/página/links) por /api/chat-context.
//
// • Modelo: mradermacher/LFM2.5-230M-heretic-GGUF — quantização Q4_K_M
//   (153 407 008 bytes ≈ 146 MB). Multilingue (pt/es/fr/de/ar/zh/…),
//   contextos até 32k — corremos com n_ctx 4096 para manter a memória baixa.
// • O ficheiro NÃO vive no repositório (GitHub bloqueia >100 MB e o repo é
//   o produto): descarrega UMA vez do HuggingFace CDN e o CacheManager do
//   wllama guarda-o no browser (Cache API) — visitas seguintes não descarregam.
// • Os binários WASM do wllama vêm do CDN (pinned à versão exacta do
//   pacote) — zero bytes de wasm no bundle da plataforma.
// • Sem COOP/COEP na plataforma → build single-thread (universal). Num 230M
//   isso chega: respostas curtas em segundos, mesmo em telemóveis médios.
// • Parâmetros de geração = recomendação oficial da Liquid AI (LFM2.5):
//   temperature 0.1, top_k 50. cache_prompt ligado — o system prompt é
//   reutilizado entre turnos (respostas muito mais rápidas).
// • Import DINÂMICO do wllama: o módulo só é avaliado quando o utilizador
//   activa a IA local (o bundle inicial fica mais leve e o SSR nunca o toca).
import type { Wllama } from '@wllama/wllama'

const WLLAMA_VERSION = '3.13.0'
const WASM_URL = `https://cdn.jsdelivr.net/npm/@wllama/wllama@${WLLAMA_VERSION}/esm/wasm/wllama.wasm`
const MODEL_REPO = 'mradermacher/LFM2.5-230M-heretic-GGUF'
const MODEL_QUANT = 'Q4_K_M'
const N_CTX = 4096
const MAX_TOKENS = 240

export interface LocalProgress { pct: number; stage: 'download' | 'load' | 'ready' }

let instance: Wllama | null = null
let ensurePromise: Promise<void> | null = null

/** Suporte do aparelho: WebAssembly + fetch + workers (browser/WebView moderno). */
export function isLocalAiSupported(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return (
      typeof WebAssembly === 'object' &&
      typeof fetch === 'function' &&
      typeof Worker === 'function' &&
      typeof Blob === 'function' &&
      typeof URL.createObjectURL === 'function'
    )
  } catch { return false }
}

/** O modelo já está pronto (descarregado e montado na memória)? */
export function isLocalModelReady(): boolean {
  try { return !!instance?.isModelLoaded() } catch { return false }
}

/**
 * Descarrega (uma vez) e monta o modelo — idempotente e à prova de corridas.
 * onProgress recebe pct 0–100 (descarregamento 0–92, montagem em memória 93–99,
 * pronto 100). signal aborta o descarregamento (WllamaAbortError).
 */
export async function ensureLocalModel(
  onProgress?: (p: LocalProgress) => void,
  signal?: AbortSignal,
): Promise<void> {
  if (isLocalModelReady()) return
  if (ensurePromise) return ensurePromise
  ensurePromise = (async () => {
    // import dinâmico — fora do bundle inicial; webpack não processa a URL
    const { Wllama: WllamaClass } = await import('@wllama/wllama')
    let reported = -1
    const emit = (pct: number, stage: LocalProgress['stage']) => {
      if (pct <= reported) return // progresso nunca recua
      reported = pct
      try { onProgress?.({ pct, stage }) } catch { /* UI opcional */ }
    }
    const w = new WllamaClass(
      { default: WASM_URL },
      { allowOffline: true, suppressNativeLog: true, parallelDownloads: 3 },
    ) as unknown as Wllama
    try {
      await w.loadModelFromHF(
        { repo: MODEL_REPO, quant: MODEL_QUANT },
        {
          n_ctx: N_CTX,
          progressCallback: (opts: { loaded: number; total: number }) => {
            const total = Math.max(1, opts?.total || 0)
            const pct = Math.min(92, Math.floor(((opts?.loaded || 0) / total) * 92))
            emit(pct, 'download')
          },
          signal,
        },
      )
      instance = w
      emit(100, 'ready')
    } catch (e) {
      try { await w.exit() } catch { /* nunca carregou */ }
      throw e
    }
  })().catch((e) => {
    ensurePromise = null // permite nova tentativa (falha de rede/memória)
    throw e
  })
  return ensurePromise
}

/**
 * Uma conversa completa com o modelo LOCAL. Responde com o texto final e
 * transmite os tokens por onToken em tempo real (streaming no widget).
 */
export async function localChat(opts: {
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
  signal?: AbortSignal
  onToken?: (t: string) => void
  maxTokens?: number
}): Promise<string> {
  if (!instance?.isModelLoaded()) throw new Error('local model not loaded')
  let acc = ''
  // wllama v3: UM único objecto — stream: true + onData no mesmo parâmetro
  // (sobrecarga ChatCompletionParams & StreamParams<Chunk> → Promise<void>)
  await instance.createChatCompletion({
    messages: opts.messages,
    stream: true,
    max_tokens: opts.maxTokens ?? MAX_TOKENS,
    temperature: 0.1, // recomendação oficial LiquidAI (LFM2.5)
    top_k: 50,
    cache_prompt: true, // KV do system prompt reutilizado entre turnos
    abortSignal: opts.signal,
    onData: (chunk: { choices?: { delta?: { content?: string | null } }[] }) => {
      const d = chunk?.choices?.[0]?.delta?.content || ''
      if (d) { acc += d; try { opts.onToken?.(d) } catch { /* ignore */ } }
    },
  })
  return acc.trim()
}

/** Liberta a memória do modelo (o cache do browser mantém o ficheiro). */
export async function unloadLocalModel(): Promise<void> {
  const w = instance
  instance = null
  ensurePromise = null
  if (w) { try { await w.exit() } catch { /* já saiu */ } }
}
