// Carsai LMS — v2.134: injecção de HTML no <head> (cliente) — extraída de
// analytics-scripts.tsx para ser partilhada com AdsNetworkScripts (rede de
// monetização). Cria elementos <script> REAIS (innerHTML não executa scripts);
// meta/link/otros nós entram por importNode.
export function injectHtml(html: string, head: HTMLHeadElement = document.head): void {
  const doc = new DOMParser().parseFromString(`<head>${html}</head>`, 'text/html')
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
