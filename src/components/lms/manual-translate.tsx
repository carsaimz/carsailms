'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai Academy — v2.45: tradução instantânea de conteúdo manual
// v2.46: o requisito pediu "traduzir TUDO o que estiver em português
// enquanto outro idioma estiver seleccionado — não só o blog, mas
// pelo SITE INTEIRO. Ou seja, onde não foi traduzido."
//
// COMO FUNCIONA
// · Percorre os nós de TEXTO de TODO o documento (body) — já não
//   precisa de marcadores .carsai-mt.
// · SALTA as strings OFICIAIS do dicionário da língua activa
//   (prop `official` = valores de DICTS[lang]) — a UI traduzida
//   pelo t() NUNCA é re-traduzida pelo Google. Tudo o que sobra
//   (posts, títulos/descrições da BD, chaves em falta, texto PT
//   hardcoded) é traduzido em tempo real.
// · BATCH: POST translate_a/t?client=gtx&sl=pt&tl=X com vários q=
//   (~24 textos por pedido, testado: devolve 1 string por q na
//   mesma ordem; formato alternativo [[trad, lang], …] também
//   aceite). Fallback: 1 texto por pedido com translate_a/single.
// · MARCA: "Carsai Mozambique" é restaurado depois da tradução —
//   o Google devolvia "Carsai Msumbiji" (mesmo bug que o requisito
//   reportou no dicionário).
// · pt → restaura o original; cache por sessão; MutationObserver
//   para conteúdo assíncrono; fila serializada (restauro/troca de
//   língua nunca correm em paralelo com uma aplicação).
// ═══════════════════════════════════════════════════════════════
import { useEffect, useMemo } from 'react'

const CACHE_KEY = 'carsai_mt_cache_v2'
const MAX_NODES_PER_PASS = 300
const MAX_TEXT_LEN = 2000
const BATCH_SIZE = 24
const BATCH_CHARS = 4000
const CONCURRENCY = 2

type Cache = Record<string, string>
let cache: Cache = {}
try { cache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}') } catch { /* sessão privada */ }
const saveCache = () => { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)) } catch { /* quota */ } }

/** texto original por nó (não sobrevive a re-render do React — o observer repõe) */
const ORIG = new WeakMap<Text, string>()
/** nó → idioma em que já foi traduzido */
const DONE = new WeakMap<Text, string>()

const hasWord = (s: string) => /[\p{L}]{2,}/u.test(s)

/** "Carsai Mozambique" é marca — o Google tradizia "Msumbiji"/"Mosambique"… */
const BRAND_RE = /(Carsai|كارسي)[\s\u00a0]*(Msumbiji|Mussumbiji|Mosambique|Moçambique|Mozambik|莫桑比克|موزمبيق|موزمبيق)/gi
const fixBrand = (s: string): string => s.replace(BRAND_RE, (_m, prefix: string) => `${prefix} Mozambique`)

/** recolhe nós de texto traduzíveis de TODO o documento, saltando os oficiais */
function textNodesIn(root: Element, official: Set<string>): Text[] {
  const out: Text[] = []
  try {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = (n as Text).parentElement
        if (!p) return NodeFilter.FILTER_REJECT
        if (p.closest('script,style,code,pre,textarea,[notranslate],.notranslate,[translate="no"]')) return NodeFilter.FILTER_REJECT
        const v = n.nodeValue || ''
        if (!hasWord(v) || v.length > MAX_TEXT_LEN) return NodeFilter.FILTER_REJECT
        // string oficial da língua activa (t()) — o Google não toca
        if (official.has(v)) return NodeFilter.FILTER_REJECT
        return NodeFilter.FILTER_ACCEPT
      },
    })
    let c: Node | null
    while ((c = w.nextNode())) out.push(c as Text)
  } catch { /* DOM inesperado */ }
  return out
}

/** 1 texto por pedido (fallback do batch) — devolve null se falhar */
async function googleSingle(text: string, lang: string): Promise<string | null> {
  const key = `${lang}:${text}`
  if (key in cache) return cache[key]
  const enc = encodeURIComponent(text)
  const urls = [
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=pt&tl=${lang}&dt=t&q=${enc}`,
    // fallback legado (clientes antigos do Google Translate)
    `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=pt&tl=${lang}&q=${enc}`,
  ]
  for (const url of urls) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) })
      if (!r.ok) continue
      const j = await r.json()
      // formato single: [[[ "trad","orig",… ],…], …] · formato t: [[ "trad", "orig" ], …] ou ["trad"]
      let out = ''
      if (Array.isArray(j?.[0])) {
        out = (j[0] as unknown[]).map((seg) => (Array.isArray(seg) ? seg[0] : seg) || '').join('')
      } else if (typeof j === 'string') out = j
      else if (Array.isArray(j) && typeof j[0] === 'string') out = j[0]
      if (typeof out === 'string' && out.trim()) {
        const fixed = fixBrand(out)
        cache[key] = fixed; saveCache(); return fixed
      }
    } catch { /* tenta o próximo */ }
  }
  return null
}

/** batch: N textos → N traduções (null quando falha) */
async function googleBatch(texts: string[], lang: string): Promise<(string | null)[]> {
  const out: (string | null)[] = new Array(texts.length).fill(null)
  // agrupa em pedidos por tamanho (cache resolve os repetidos antes)
  const chunks: { idx: number[]; texts: string[] }[] = []
  let cur: { idx: number[]; texts: string[] } = { idx: [], texts: [] }
  let chars = 0
  texts.forEach((t, i) => {
    if (cur.texts.length >= BATCH_SIZE || chars + t.length > BATCH_CHARS) {
      if (cur.texts.length) chunks.push(cur)
      cur = { idx: [], texts: [] }; chars = 0
    }
    cur.idx.push(i); cur.texts.push(t); chars += t.length
  })
  if (cur.texts.length) chunks.push(cur)

  let done = 0
  const worker = async () => {
    while (done < chunks.length) {
      const ch = chunks[done++]
      if (!ch) break
      try {
        const body = new URLSearchParams()
        ch.texts.forEach((t) => body.append('q', t))
        const r = await fetch(`https://translate.googleapis.com/translate_a/t?client=gtx&sl=pt&tl=${lang}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: body.toString(),
          signal: AbortSignal.timeout(12000),
        })
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        const j = await r.json()
        let translations: (string | null)[] | null = null
        if (Array.isArray(j) && j.length === ch.texts.length) {
          // ["t1","t2",…] (sl=pt) · [["t1","pt"],…] (sl=auto) — ambos aceites
          translations = (j as unknown[]).map((it) =>
            Array.isArray(it) ? (typeof it[0] === 'string' ? it[0] : null) : (typeof it === 'string' ? it : null),
          )
        }
        if (translations) {
          ch.idx.forEach((origIdx, k) => { out[origIdx] = translations![k] })
        } else {
          // formato inesperado — fallback 1-por-1
          for (let k = 0; k < ch.texts.length; k++) out[ch.idx[k]] = await googleSingle(ch.texts[k], lang)
        }
      } catch {
        for (let k = 0; k < ch.texts.length; k++) out[ch.idx[k]] = await googleSingle(ch.texts[k], lang)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, chunks.length) }, worker))
  return out
}

/** aplica/restaura a tradução no documento inteiro */
async function apply(lang: string, official: Set<string>) {
  if (!lang || lang === 'pt' || official.size === 0) {
    // pt (ou sem dicionário) → restaura originais
    for (const node of textNodesIn(document.body, official)) {
      const o = ORIG.get(node)
      if (o !== undefined && node.nodeValue !== o) node.nodeValue = o
    }
    return
  }

  // constroi fila de nós pendentes (originais guardados à 1.ª vez)
  const queue: Text[] = []
  for (const node of textNodesIn(document.body, official)) {
    if (DONE.get(node) === lang) continue
    if (!ORIG.has(node)) ORIG.set(node, node.nodeValue || '')
    queue.push(node)
    if (queue.length >= MAX_NODES_PER_PASS) break
  }
  if (queue.length === 0) return

  // resolve em cache antes de ir à rede
  const pending: Text[] = []
  const texts: string[] = []
  for (const node of queue) {
    const original = ORIG.get(node) ?? ''
    const key = `${lang}:${original}`
    if (key in cache) {
      const tr = cache[key]
      if (tr && tr !== original) { node.nodeValue = tr; DONE.set(node, lang) }
    } else { pending.push(node); texts.push(original) }
  }
  if (!pending.length) return

  const results = await googleBatch(texts, lang)
  for (let k = 0; k < pending.length; k++) {
    const node = pending[k]
    const original = texts[k]
    const tr = results[k]
    if (tr && tr !== original) {
      const fixed = fixBrand(tr)
      cache[`${lang}:${original}`] = fixed
      if (fixed !== original) { node.nodeValue = fixed; DONE.set(node, lang) }
    }
  }
  saveCache()
}

export default function ManualTranslateBridge({ lang, official }: { lang: string; official: string[] }) {
  const officialSet = useMemo(() => new Set(official || []), [official])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let stopped = false
    // fila serializada — o restauro (pt/troca) nunca corre com uma aplicação a meio
    let chain: Promise<void> = Promise.resolve()
    const enqueue = (fn: () => Promise<void>) => {
      chain = chain.then(fn).catch(() => { /* silencioso */ })
    }

    // 1.ª passagem + observer para conteúdo que chega depois (posts carregados por fetch…)
    enqueue(() => apply(lang, officialSet))
    const mo = new MutationObserver(() => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => { if (!stopped && !document.hidden) enqueue(() => apply(lang, officialSet)) }, 500)
    })
    mo.observe(document.body, { childList: true, subtree: true })

    // volta do fundo da app — traduz o que ficou pendente
    const onVis = () => { if (!document.hidden && !stopped) enqueue(() => apply(lang, officialSet)) }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVis)
      mo.disconnect()
      // restaura o texto original ao desmontar/trocar (evita mistura de línguas)
      enqueue(() => apply('pt', officialSet))
    }
  }, [lang, officialSet])

  return null
}
