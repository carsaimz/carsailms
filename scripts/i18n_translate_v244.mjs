// Carsai LMS — v2.44 (lote T): tradutor das chaves i18n em falta
// Lê scripts/i18n_unique_v244.json (valores PT únicos) e produz, em lotes,
// traduções EN/ES/FR/DE/AR/SW/ZH via z-ai-web-dev-sdk.
// Protocolo de saída LINHA-A-LINHA (mais robusto que JSON):
//   ### <índice>
//   en: <tradução numa linha>
//   es: ...
// Retomável: cada lote validado é anexado a scripts/i18n_translations_v244.jsonl
import { readFileSync, appendFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import ZAI from 'z-ai-web-dev-sdk'

const ROOT = path.resolve(import.meta.dirname || '.', '..')
const VALUES = JSON.parse(readFileSync(path.join(ROOT, 'scripts/i18n_unique_v244.json'), 'utf8'))
const OUT = path.join(ROOT, 'scripts/i18n_translations_v244.jsonl')
const BATCH = 16
const LANGS = ['en', 'es', 'fr', 'de', 'ar', 'sw', 'zh']

const done = new Set()
if (existsSync(OUT)) {
  for (const line of readFileSync(OUT, 'utf8').split('\n')) {
    if (!line.trim()) continue
    try { done.add(JSON.parse(line).pt) } catch { /* linha parcial — ignora */ }
  }
}
const pending = VALUES.filter((v) => !done.has(v))
console.log(`total=${VALUES.length} feitos=${done.size} pendentes=${pending.length}`)

const system = [
  'You are a professional localisation engineer for an online learning platform (LMS) based in Mozambique.',
  'Source language: European Portuguese (pt). Target languages: en (English), es (Spanish), fr (French), de (German), ar (Modern Standard Arabic), sw (Swahili as used in East African tech products), zh (Simplified Chinese).',
  'Rules:',
  '1. Translate UI strings naturally and concisely, as real product UI text (not word-for-word).',
  '2. PRESERVE exactly every {placeholder} like {name}, {count}, {days}. Never translate, rename or remove them.',
  '3. PRESERVE HTML tags (e.g. <b>, <br/>), URLs and e-mails exactly as-is.',
  '4. Keep brand names unchanged: M-Pesa, e-Mola, M-Kesh, Carsai, WhatsApp, Facebook, Google, Firebase, Stripe, PayPal, YouTube, GitHub, TikTok, Telegram, Discord.',
  '5. Friendly-formal product tone ("tu" form for es/fr informal product voice is fine; clear modern wording for ar/sw/zh).',
  '6. Currency amounts and numbers keep the same format.',
  '7. OUTPUT PROTOCOL — no JSON, no markdown fences, exactly this shape for each input item:',
  '### <index>',
  'en: <translation>',
  'es: <translation>',
  'fr: <translation>',
  'de: <translation>',
  'ar: <translation>',
  'sw: <translation>',
  'zh: <translation>',
  'Each translation must stay on ONE line (replace any line break inside the text by a space). Start every index block with ### followed by the item index.',
].join('\n')

const phCount = (s) => (String(s).match(/\{[a-zA-Z_0-9]+\}/g) || []).length
const tagCount = (s) => (String(s).match(/<\/?[a-zA-Z][^>]*>/g) || []).length

function parseResponse(text, expected) {
  const out = new Map()
  if (!text) return out
  let idx = -1
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const h = line.match(/^#{2,3}\s*(\d+)\s*$/)
    if (h) { idx = parseInt(h[1], 10); continue }
    const m = line.match(/^(en|es|fr|de|ar|sw|zh)\s*:\s*(.+)$/i)
    if (m && idx >= 0) {
      const lang = m[1].toLowerCase()
      if (!out.has(idx)) out.set(idx, {})
      const obj = out.get(idx)
      if (!obj[lang]) obj[lang] = m[2].trim()
    }
  }
  // valida
  const ok = []
  for (const [i, t] of out) {
    const item = expected[i]
    if (!item) continue
    if (!LANGS.every((l) => t[l] && t[l].trim())) continue
    if (phCount(item) !== phCount(t.en) || phCount(item) !== phCount(t.sw)) continue
    if (tagCount(item) !== tagCount(t.en)) continue
    ok.push({ pt: item, t })
  }
  return ok
}

async function main() {
  // v2.44: orçamento de tempo — termina de forma limpa para ser retomado
  const budget = parseInt(process.env.STOP_AFTER_SEC || '0', 10)
  const t0 = Date.now()
  const zai = await ZAI.create()
  let saved = 0
  for (let start = 0; start < pending.length; start += BATCH) {
    if (budget && (Date.now() - t0) / 1000 > budget) {
      console.log(`\npausa orçamental @${start} — retomar com novo run (${saved} gravados)`)
      break
    }
    const items = pending.slice(start, start + BATCH)
    const payload = items.map((v, i) => `### ${i}\n${v}`).join('\n')
    let got = []
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const completion = await zai.chat.completions.create({
          messages: [
            { role: 'assistant', content: system },
            { role: 'user', content: `Translate these ${items.length} UI strings (indices 0..${items.length - 1}).\n\n${payload}` },
          ],
          thinking: { type: 'disabled' },
        })
        got = parseResponse(completion.choices[0]?.message?.content, items)
        if (got.length === items.length) break
        console.error(`lote @${start} tentativa ${attempt}: ${got.length}/${items.length} válidas`)
      } catch (e) {
        console.error(`lote @${start} tentativa ${attempt}: ${e.message}`)
        await new Promise((r) => setTimeout(r, 1200 * attempt))
      }
    }
    const byPt = new Map(got.map((g) => [g.pt, g.t]))
    for (const item of items) {
      const t = byPt.get(item) || null
      // falhas NÃO são gravadas como feitas — o próximo run volta a tentar
      if (t) { appendFileSync(OUT, JSON.stringify({ pt: item, t }) + '\n'); saved++ }
    }
    process.stdout.write(`\r${Math.min(start + BATCH, pending.length)}/${pending.length}`)
  }
  console.log(`\nconcluído — ${saved} novos registos neste run`)
}

main().catch((e) => { console.error('FATAL', e); process.exit(1) })
