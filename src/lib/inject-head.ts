// Carsai Academy — v2.134: injecção de HTML no <head> (cliente) — extraída de
// analytics-scripts.tsx para ser partilhada com AdsNetworkScripts (rede de
// monetização). Cria elementos <script> REAIS (innerHTML não executa scripts);
// meta/link/otros nós entram por importNode.
// v2.137: REGISTO DE injecções — (1) dedupe: o mesmo snippet nunca corre 2× na
// mesma carga da página (a revalidação das settings substituía o objecto e
// re-disparava o efeito de injecção — Monetag/GA duplicados); (2) o login SPA
// pergunta se já correu alguma injecção de terceiros nesta carga
// (wasHeadInjection) e, se sim, recarrega a página ao abrir sessão — a nova
// sessão (VIP/admin) nunca herda scripts injectados no estado de visitante.
const injectedKeys = new Set<string>()

/** Já correu alguma injecção de snippet de terceiros nesta carga da página? */
export function wasHeadInjection(): boolean {
  return injectedKeys.size > 0
}

function firstRun(key: string): boolean {
  if (injectedKeys.has(key)) return false
  injectedKeys.add(key)
  return true
}

export function injectHtml(html: string, head: HTMLHeadElement = document.head): void {
  const code = String(html || '')
  if (!code.trim()) return
  if (!firstRun(`h:${code}`)) return // mesmo snippet já injectado nesta carga
  const doc = new DOMParser().parseFromString(`<head>${code}</head>`, 'text/html')
  for (const node of Array.from(doc.head.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.COMMENT_NODE) {
      if (node.textContent?.trim()) continue // texto solto não faz sentido no head
      continue
    }
    if (node.nodeName.toLowerCase() === 'script') {
      const old = node as HTMLScriptElement
      const s = document.createElement('script')
      for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value)
      s.text = old.text
      head.appendChild(s)
    } else {
      try { head.appendChild(document.importNode(node, true)) } catch { /* nó inválido — ignora */ }
    }
  }
}

/** JS cru (sem tags) → <script> no head, com o mesmo dedupe do injectHtml. */
export function injectScriptCode(code: string, head: HTMLHeadElement = document.head): void {
  const c = String(code || '').trim()
  if (!c) return
  if (!firstRun(`s:${c}`)) return
  const s = document.createElement('script')
  s.text = c
  head.appendChild(s)
}
