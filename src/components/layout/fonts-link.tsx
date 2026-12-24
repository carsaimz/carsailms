// Carsai Academy — v2.158 (DC): folha de estilos das fontes SEM bloquear o render.
// O layout pedia 11 famílias (escolhedor de fontes do produto) num <link
// rel="stylesheet"> — no telemóvel isso podia bloquear o primeiro paint por
// segundos. Padrão clássico: preload do CSS + folha com media="print" que
// troca para "all" quando chega (não bloqueia nada), com fallback <noscript>.
// EN: the 11-family font stylesheet no longer blocks first paint — preload +
// print-media swap when loaded, noscript fallback.
'use client'
export function FontsLink({ href }: { href: string }) {
  return (
    <>
      <link rel="preload" as="style" href={href} />
      <link
        rel="stylesheet"
        href={href}
        media="print"
        data-testid="fonts-css"
        onLoad={(e) => { (e.currentTarget as HTMLLinkElement).media = 'all' }}
      />
      <noscript>
        <link rel="stylesheet" href={href} />
      </noscript>
    </>
  )
}
