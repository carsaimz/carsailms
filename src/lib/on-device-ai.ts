// Carsai LMS — v2.14: IA no dispositivo (on-device AI) para o CarsaiBot
// Corre um modelo de linguagem PEQUENO no browser/webview via transformers.js,
// carregado por CDN (fora do bundle Next) com WebGPU se disponível, senão WASM.
//
// Modelos (o mais leve que existe hoje para chat real):
//  - multi: Qwen2.5-0.5B-Instruct (q4f16 ≈ 350 MB) — multilingue real (pt/es/fr/de/ar/zh/…)
//  - small: SmolLM2-135M-Instruct  (q4    ≈ 100 MB) — muito leve, melhor em inglês
// Nota honesta: não existem modelos neuronais de chat a 20 MB; abaixo de ~100 MB
// só há classificadores. O CarsaiBrain local (src/lib/carsai-brain.ts) cobre os
// 8 idiomas da plataforma sem qualquer download; estes modelos acrescentam
// conversação livre quando o utilizador os activa (descarregam 1× e ficam em cache).

const CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5'

export type OnDeviceKey = 'small' | 'multi'

export const ON_DEVICE_MODELS: Record<OnDeviceKey, { id: string; label: string; size: string; langs: string }> = {
  small: { id: 'HuggingFaceTB/SmolLM2-135M-Instruct', label: 'SmolLM2 135M', size: '~100 MB', langs: 'en' },
  multi: { id: 'onnx-community/Qwen2.5-0.5B-Instruct', label: 'Qwen2.5 0.5B', size: '~350 MB', langs: 'multi' },
}

export interface OdProgress { status: string; file?: string; progress?: number }
export type ProgressCb = (p: OdProgress) => void


let modPromise: Promise<any> | null = null
let loaded: { key: OnDeviceKey; pipe: any; mod: any } | null = null
let loadingKey: OnDeviceKey | null = null

function dynamicImport(url: string): Promise<any> {
  // import dinâmico fora do bundler (webpack não processa esta expressão)
  const runner = new Function('u', 'return import(u)') as (u: string) => Promise<any>
  return runner(url)
}

async function getMod(): Promise<any> {
  if (!modPromise) {
    modPromise = dynamicImport(CDN).then((mod: any) => {
      try {
        mod.env.allowLocalModels = false
        if (mod.env?.backends?.onnx?.wasm) mod.env.backends.onnx.wasm.proxy = false
      } catch { /* configuração opcional */ }
      return mod
    })
  }
  return modPromise
}

export function deviceSupported(): boolean {
  if (typeof window === 'undefined') return false
  // WebGPU (rápido) ou WASM (universal) — precisa de fetch para o CDN e IndexedDB
  const hasFetch = typeof fetch === 'function'
  const hasWorker = typeof Worker !== 'undefined'
  return hasFetch && hasWorker
}

export function webgpuAvailable(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator
}

export function onDeviceReady(): boolean {
  return !!loaded
}

export function onDeviceKey(): OnDeviceKey | null {
  return loaded?.key || null
}

/** Descarrega/prepara o modelo (idempotente; cache do browser evita 2.º download). */
export async function loadOnDevice(key: OnDeviceKey, onProgress?: ProgressCb): Promise<void> {
  if (loaded?.key === key) return
  if (loadingKey === key) return // já em curso
  const mod = await getMod()
  const model = ON_DEVICE_MODELS[key]
  loadingKey = key
  try {
    const webgpu = webgpuAvailable()
    const pipe = await mod.pipeline('text-generation', model.id, {
      dtype: webgpu ? 'q4f16' : 'q4',
      device: webgpu ? 'webgpu' : 'wasm',
      progress_callback: (p: OdProgress) => onProgress?.(p),
    })
    loaded = { key, pipe, mod }
  } finally {
    loadingKey = null
  }
}

/** Descarta o modelo da memória (o cache do browser mantém os ficheiros). */
export function resetOnDevice(): void {
  try { loaded?.pipe?.dispose?.() } catch { /* opcional */ }
  loaded = null
}

/**
 * Gera uma resposta no dispositivo. mensagens: [{role:'system'|'user'|'assistant',content}]
 * onDelta recebe os tokens em tempo real (TextStreamer).
 */
export async function generateOnDevice(
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[],
  onDelta?: (t: string) => void,
): Promise<string> {
  if (!loaded) throw new Error('on-device model not loaded')
  const { pipe, mod } = loaded
  const streamer = new mod.TextStreamer(pipe.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (t: string) => { if (t) onDelta?.(t) },
  })
  const out: any = await pipe(messages as any, {
    max_new_tokens: 220,
    do_sample: true,
    temperature: 0.7,
    top_p: 0.9,
    repetition_penalty: 1.15,
    streamer,
  })
  const choice = out?.[0]?.generated_text
  const last = Array.isArray(choice) ? choice[choice.length - 1]?.content : choice
  return String(last || '').trim()
}

