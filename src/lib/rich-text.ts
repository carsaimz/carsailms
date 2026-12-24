// Carsai Academy — v2.92: utilitários de texto rico (Quill) — puros, sem DOM,
// reutilizáveis no cliente (fórum) e no servidor (espelho Discord).
// O HTML do editor é sempre: sanitizado no cliente ao renderizar (RichTextView,
// DOMPurify) e convertido a texto simples onde só se quer o conteúdo (snippets,
// Discord, validação de vazio).

// HTML → texto simples (sem DOM — regex + entidades comuns)
export function htmlToText(html: string): string {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|blockquote|pre)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// Vazio «de verdade»: o Quill devolve '<p><br></p>' (ou só tags) quando vazio
export function isRichEmpty(html: string): boolean {
  return htmlToText(html).length === 0
}
