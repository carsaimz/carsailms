// Teste real do cérebro local (LFM2.5-230M Heretic Q4_K_M) no sandbox —
// o MESMO fluxo do src/lib/server-llm.ts: createModelDownloader (hf: repo:quant)
// → loadModel → createContext → LlamaChatSession (system + histórico + prompt).
import os from 'node:os'
import fs from 'node:fs'
import path from 'node:path'
import { createModelDownloader, getLlama, LlamaChatSession } from 'node-llama-cpp'

const MODEL_URI = 'hf:mradermacher/LFM2.5-230M-heretic-GGUF:Q4_K_M'
const DIR = path.join(os.tmpdir(), 'carsai-llm-test')
fs.mkdirSync(DIR, { recursive: true })

const t0 = Date.now()
console.log('[1] downloader…', MODEL_URI)
const downloader = await createModelDownloader({ modelUri: MODEL_URI, dirPath: DIR, showCliProgress: false })
const modelPath = await downloader.download()
console.log('    ficheiro:', modelPath, Math.round(fs.statSync(modelPath).size / 1048576), 'MB —', Math.round((Date.now() - t0) / 1000) + 's')

const t1 = Date.now()
const llama = await getLlama()
const model = await llama.loadModel({ modelPath, gpuLayers: 0 })
console.log('[2] modelo montado —', Math.round((Date.now() - t1) / 1000) + 's', '| tamanho ctx:', model.trainContextSize)

const t2 = Date.now()
const ctx = await model.createContext({ contextSize: 4096, threads: Math.max(1, Math.min(4, os.cpus().length)) })
console.log('[3] contexto 4096 —', Math.round((Date.now() - t2) / 1000) + 's')

const session = new LlamaChatSession({ contextSequence: ctx.getSequence(), systemPrompt: 'És o CarsaiBot, o assistente virtual do Carsai LMS. Responde curto e útil, no idioma do utilizador. Usa [Clique aqui](URL) para links.' })
session.setChatHistory([
  { type: 'user', text: 'Oi, qual é o nome desta plataforma?' },
  { type: 'model', response: ['A plataforma chama-se Carsai LMS.'] },
])
const t3 = Date.now()
let toks = 0
const reply = await session.prompt('Quantas lições tenho no curso «Introdução ao Computador»? Eu sou estudante e o meu curso tem 12 lições, 3 já concluídas. Responde em português com o número.', {
  maxTokens: 120,
  temperature: 0.1,
  topK: 50,
  onTextChunk: () => { toks++ },
})
const dt = (Date.now() - t3) / 1000
console.log('[4] resposta em', dt.toFixed(1) + 's', '≈', Math.round(toks / dt), 'chunks/s:')
console.log('---')
console.log(reply)
console.log('---')
session.dispose()
process.exit(0)
