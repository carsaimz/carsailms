// Carsai Academy — v2.134: extracção de <meta> e <link> de snippets HTML do admin.
// Servidor (layout.tsx): verificação de posse do site junto de redes de
// monetização/SEO (Monetag, AdSense, Search Console…) — os crawlers de
// verificação NÃO executam JavaScript, por isso as meta/link têm de sair no
// HTML da resposta. Os <script> continuam a ser injectados no cliente
// (AnalyticsScripts / AdsNetworkScripts) — é ali que ganham execução.
import React from 'react'

const VOID_TAG = /<(meta|link)\b([^>]*?)\/?>/gi
const ATTR = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g

/** Devolve nós React <meta>/<link> a partir de um snippet colado pelo admin. */
export function headTagsFromHtml(html: unknown, keyPrefix = 'ht'): React.ReactNode[] {
  if (typeof html !== 'string' || !html.trim()) return []
  const out: React.ReactNode[] = []
  let m: RegExpExecArray | null
  VOID_TAG.lastIndex = 0
  let i = 0
  while ((m = VOID_TAG.exec(html))) {
    const tag = m[1].toLowerCase()
    const attrsRaw = m[2] || ''
    const attrs: Record<string, string> = {}
    let a: RegExpExecArray | null
    ATTR.lastIndex = 0
    while ((a = ATTR.exec(attrsRaw))) attrs[a[1].toLowerCase()] = a[2]
    // exige pelo menos um atributo identificador — evita lixo no head
    if (!Object.keys(attrs).length) continue
    out.push(React.createElement(tag, { key: `${keyPrefix}-${i++}`, ...attrs }))
    if (out.length >= 40) break // defesa: snippets absurdos não enchem o head
  }
  return out
}
