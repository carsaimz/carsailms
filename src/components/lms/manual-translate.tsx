'use client'
// ═══════════════════════════════════════════════════════════════
// Carsai LMS — v2.45: tradução INSTANTÂNEA de conteúdo manual
// (pedido do dono: "Google tradutor personalizado, sem recarregar,
// mudança instantânea — para posts e partes com informações manuais")
//
// COMO FUNCIONA
// · Os contentores com texto manual (posts, descrições de cursos/trilhas…)
//   são marcados com a classe `carsai-mt`.
// · Quando o idioma escolhido NÃO é pt, este componente percorre apenas os nós
//   de TEXTO desses contentores e traduz-nos em tempo real com o endpoint
//   público do Google Translate (translate_a/single — o mesmo motor do widget
//   antigo), preservando o HTML (só o texto muda). Nada recarrega.
// · O dicionário da plataforma (t()) NÃO é tocado — a UI continua com as
//   traduções oficiais; só o conteúdo manual é traduzido.
// · Ao voltar a pt, o texto original é restaurado.
// · Cache em memória + sessão; falha de rede → fica o texto original (silencioso).
// ═══════════════════════════════════════════════════════════════
import { useEffect } from 'react'

const CACHE_KEY = 'carsai_mt_cache_v1'
const MAX_NODES_PER_PASS = 200
const CONCURRENCY = 4

type Cache = Record<string, string>
let cache: Cache = {}
try { cache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}') } catch { /* sessão privada */ }
const saveCache = () => { try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache)) } catch { /* quota */ } }

/** texto original por nó (não sobrevive a re-render do React — o observer repõe) */
const ORIG = new WeakMap<Text, string>()
/** nó → idioma em que já foi traduzido */
const DONE = new WeakMap<Text, string>()

const hasWord = (s: string) => /[\p{L}]{2,}/u.test(s)

/** recolhe nós de texto traduzíveis dentro de um contentor */
function textNodesIn(root: Element): Text[] {
  const out: Text[] = []
  try {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = (n as Text).parentElement
        if (!p || p.closest('script,style,code,pre,[notranslate],.notranslate')) return NodeFilter.FILTER_REJECT
        return hasWord(n.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
      },
    })
    let c: Node | null
    while ((c = w.nextNode())) out.push(c as Text)
  } catch { /* DOM inesperado */ }
  return out
}

/** 1 pedido por texto (o endpoint aceita um q); devolve null se falhar */
async function googleTranslate(text: string, lang: string): Promise<string | null> {
  const key = `${lang}:${text}`
  if (key in cache) return cache[key]
  const enc = encodeURIComponent(text)
  const urls = [
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${enc}`,
    // fallback legado (clientes antigos do Google Translate)
    `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=${lang}&q=${enc}`,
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
      }
      if (typeof out === 'string' && out.trim()) { cache[key] = out; saveCache(); return out }
    } catch { /* tenta o próximo */ }
  }
  return null
}

/** aplica/restaura a tradução em todos os contentores marcados */
async function apply(lang: string) {
  const containers = Array.from(document.querySelectorAll<HTMLElement>('.carsai-mt'))
  if (containers.length === 0) return

  // pt → restaura originais
  if (!lang || lang === 'pt') {
    for (const el of containers) {
      for (const node of textNodesIn(el)) {
        const o = ORIG.get(node)
        if (o !== undefined && node.nodeValue !== o) node.nodeValue = o
      }
    }
    return
  }

  // constroi fila de nós pendentes (originais guardados à 1.ª vez)
  const queue: Text[] = []
  for (const el of containers) {
    for (const node of textNodesIn(el)) {
      if (DONE.get(node) === lang) continue
      if (!ORIG.has(node)) ORIG.set(node, node.nodeValue || '')
      queue.push(node)
      if (queue.length >= MAX_NODES_PER_PASS) break
    }
    if (queue.length >= MAX_NODES_PER_PASS) break
  }
  if (queue.length === 0) return

  // worker com concorrência limitada
  let i = 0
  const worker = async () => {
    while (i < queue.length) {
      const node = queue[i++]
      const original = ORIG.get(node) ?? ''
      const tr = await googleTranslate(original, lang)
      if (tr && tr !== original && DONE.get(node) !== 'pt') {
        node.nodeValue = tr
        DONE.set(node, lang)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))
}

export default function ManualTranslateBridge({ lang }: { lang: string }) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    let stopped = false

    // 1.ª passagem + observer para conteúdo que chega depois (posts carregados por fetch…)
    void apply(lang)
    const mo = new MutationObserver(() => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => { if (!stopped) void apply(lang) }, 500)
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
      mo.disconnect()
      // restaura o texto original ao desmontar/trocar (evita mistura de línguas)
      void apply('pt')
    }
  }, [lang])

  return null
}
