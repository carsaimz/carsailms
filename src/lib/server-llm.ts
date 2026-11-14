// Carsai LMS — o CÉREBRO do CarsaiBot corre NO SERVIDOR (backend).
// Módulo server-only — nunca importado de componentes client.
//
// O provedor «local» do chatbot roda um modelo GGUF leve (LFM2.5-230M Heretic,
// Q4_K_M ≈ 146 MB) com llama.cpp nativo (node-llama-cpp) dentro do backend:
// o utilizador NÃO descarrega nada, e nenhuma API externa de IA é chamada —
// o admin só configura o modelo (por omissão o GGUF oficial do LFM2.5-230M
// Heretic na HuggingFace) e o backend o descarrega UMA vez para /tmp, mantendo-o
// enquanto a instância estiver quente (download retoma/salta quando o ficheiro
// já existe com o tamanho certo).
//
// • Sem GPU: os binários pré-compilados do llama.cpp correm em CPU — um modelo
//   de 230M responde em segundos mesmo assim.
// • Fila de 1: cada instância gera UMA resposta de cada vez (o resto espera) —
//   a carga do servidor fica limitada por construção.
// • Tectos: max_tokens curtos (240), temperature 0.1 + top_k 50 (recomendação
//   oficial da Liquid AI para o LFM2.5) e timeout de geração — nenhum pedido
//   pode prender a função.
// • Estado em globalThis: modelo + contexto sobrevivem a invocações quentes
//   (lambda reuse) e são recriados de forma transparente após reciclagem.
// • Os binários nativos viajam como dependências opcionais do pacote — nada é
//   commitado no repositório; o modelo também nunca (GitHub bloqueia >100 MB).
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'

import type { ChatMsg } from './ai-provider'

export const DEFAULT_MODEL_URI = 'hf:mradermacher/LFM2.5-230M-heretic-GGUF:Q4_K_M'
const MODELS_DIR = path.join(os.tmpdir(), 'carsai-llm')
const N_CTX = 4096
const MAX_TOKENS = 240
const GEN_TIMEOUT_MS = 50_000

export type LlmStatus = 'idle' | 'downloading' | 'loading' | 'ready' | 'error'

interface LlmRuntime {
  llama: unknown // Llama (tipado por baixo — o pacote é ESM dinâmico)
  model: unknown // LlamaModel
  ctx: unknown // LlamaContext
  modelUri: string
  nCtx: number
  loadedAt: number
}

interface LlmState {
  status: LlmStatus
  progress: number // 0-100 durante download
  error: string | null
  runtime: LlmRuntime | null
  pendingUri: string | null
  chain: Promise<unknown> // serializa ensure/generate por instância
}

const g = globalThis as typeof globalThis & { __carsaiLlm?: LlmState }

function state(): LlmState {
  if (!g.__carsaiLlm) {
    g.__carsaiLlm = { status: 'idle', progress: 0, error: null, runtime: null, pendingUri: null, chain: Promise.resolve() }
  }
  return g.__carsaiLlm
}

/** Config legível: o admin pode colar um URI «hf:utilizador/repo:quant», um
 *  URL https directo a um .gguf, ou «repo:quant» simples — vazio = o modelo oficial. */
export function resolveModelUri(raw?: string | null): string {
  const v = String(raw || '').trim()
  if (!v) return DEFAULT_MODEL_URI
  if (v.startsWith('hf:') || /^https:\/\//i.test(v)) return v
  // «repo:quant» simples → prefixo hf: (nunca http — só https chega aqui)
  if (/^[\w.-]+\/[\w.-]+:[\w.-]+$/.test(v)) return `hf:${v}`
  throw new Error(`model source inválida: só «hf:repo/quant» ou URL https a um .gguf`)
}

/** Estado corrente (diagnóstico admin — /api/chat-test e o painel). */
export function llmStatus(): { status: LlmStatus; progress: number; error: string | null; modelUri: string | null; ready: boolean; memoryMB: number | null } {
  const s = state()
  return {
    status: s.status,
    progress: s.progress,
    error: s.error,
    modelUri: s.runtime?.modelUri ?? s.pendingUri,
    ready: s.status === 'ready' && !!s.runtime,
    memoryMB: typeof process !== 'undefined' && process.memoryUsage ? Math.round(process.memoryUsage().rss / 1048576) : null,
  }
}

async function ensureRuntime(modelUri: string, nCtx = N_CTX): Promise<LlmRuntime> {
  const s = state()
  const rt = s.runtime
  if (rt && rt.modelUri === modelUri && rt.nCtx === nCtx && s.status === 'ready') return rt

  s.pendingUri = modelUri
  s.status = 'downloading'
  s.progress = 0
  s.error = null

  const { getLlama, createModelDownloader } = await import('node-llama-cpp')

  fs.mkdirSync(MODELS_DIR, { recursive: true })
  const downloader = await createModelDownloader({
    modelUri,
    dirPath: MODELS_DIR,
    showCliProgress: false,
    onProgress: (st: { totalSize: number; downloadedSize: number }) => {
      const total = Math.max(1, st?.totalSize || 0)
      s.progress = Math.min(99, Math.floor(((st?.downloadedSize || 0) / total) * 100))
    },
  })
  try {
    // skipExisting (omissão) salta o download quando o ficheiro já existe com o tamanho certo
    const modelPath = await downloader.download()
    s.status = 'loading'
    // v2.165 (EI): serverless é CPU-only — gpu:false salta a sonda CUDA/Vulkan
    // e build:'never' garante um erro CLARO se o pré-compilado faltar, em vez
    // de o runtime tentar compilar o llama.cpp dentro do lambda (impossível)
    const llama = await getLlama({ gpu: false, build: 'never' })
    const model = await llama.loadModel({ modelPath, gpuLayers: 0 })
    const ctx = await model.createContext({
      contextSize: nCtx,
      threads: Math.max(1, Math.min(4, os.cpus()?.length || 1)),
    })
    s.runtime = { llama, model, ctx, modelUri, nCtx, loadedAt: Date.now() }
    s.status = 'ready'
    s.progress = 100
    s.pendingUri = null
    return s.runtime
  } catch (e) {
    s.status = 'error'
    s.error = e instanceof Error ? e.message.slice(0, 300) : String(e)
    s.pendingUri = null
    try { await downloader.cancel?.() } catch { /* já parou */ }
    throw e
  }
}

/** Corre na fila da instância (uma geração de cada vez — a carga fica limitada). */
function queued<T>(fn: () => Promise<T>): Promise<T> {
  const s = state()
  const run = s.chain.then(fn, fn)
  s.chain = run.then(() => undefined, () => undefined)
  return run
}

function toHistory(messages: ChatMsg[]): { system: string; history: { type: 'user' | 'model'; text: string }[]; last: string } {
  const sys = messages.find((m) => m.role === 'system')?.content || ''
  const rest = messages.filter((m) => m.role !== 'system')
  const last = rest.length ? rest[rest.length - 1] : ({ role: 'user', content: '' } as ChatMsg)
  const mid = rest.slice(0, Math.max(0, rest.length - 1))
  return {
    system: sys,
    history: mid.map((m) => ({ type: m.role === 'assistant' ? 'model' : 'user', text: String(m.content).slice(0, 4000) })),
    last: String(last?.content || ''),
  }
}

/** Uma geração completa. Streaming por onToken; devolve o texto final. */
export async function llmGenerate(opts: {
  messages: ChatMsg[]
  modelUri?: string | null
  nCtx?: number
  maxTokens?: number
  onToken?: (t: string) => void
  signal?: AbortSignal
}): Promise<string> {
  const uri = resolveModelUri(opts.modelUri)
  return queued(async () => {
    const s = state()
    const rt = await ensureRuntime(uri, opts.nCtx)
    const { LlamaChatSession } = await import('node-llama-cpp')

    const { system, history, last } = toHistory(opts.messages)
    // o histórico pré-existente entra como histórico da sessão; só o último
    // turno é gerado — assim o system prompt (BD/RAG/página) não é re-gerado
    const sequence = (rt.ctx as { getSequence: () => unknown }).getSequence()
    const session = new LlamaChatSession({ contextSequence: sequence as never, systemPrompt: system })
    try {
      if (history.length) {
        session.setChatHistory(history.map((h) => (h.type === 'model' ? { type: 'model' as const, response: [h.text] } : { type: 'user' as const, text: h.text })) as never)
      }
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(new Error('timeout de geração')), GEN_TIMEOUT_MS)
      let acc = ''
      try {
        const full = await session.prompt(last, {
          maxTokens: opts.maxTokens ?? MAX_TOKENS,
          temperature: 0.1,
          topK: 50,
          onTextChunk: (chunk: string) => {
            acc += chunk
            try { opts.onToken?.(chunk) } catch { /* UI opcional */ }
          },
          signal: opts.signal || ctl.signal,
        } as never)
        return String(full || acc || '').trim()
      } finally {
        clearTimeout(timer)
      }
    } finally {
      try { session.dispose() } catch { /* sequência é do contexto */ }
    }
  })
}

/** Saca o modelo da memória (diagnóstico/admin) — o ficheiro em /tmp fica. */
export async function llmDispose(): Promise<void> {
  await queued(async () => {
    const s = state()
    const rt = s.runtime as { model?: { dispose: () => void } } | null
    if (rt?.model) { try { rt.model.dispose() } catch { /* ignore */ } }
    s.runtime = null
    s.status = 'idle'
    s.progress = 0
  })
}
