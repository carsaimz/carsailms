// Carsai Academy — v2.153 (BV): ÚLTIMO RECURSO — erro no PRÓPRIO root layout.
// Padrão oficial do App Router: global-error.tsx define o SEU <html>/<body>
// (o layout raiz não chega a renderizar) e por isso não tem providers,
// fontes nem tema — mantém-se mínimo, bilingue (PT/EN) e sem dependências
// pesadas (nada de DICTS aqui: este ficheiro só carrega quando tudo o resto falhou).
'use client'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="pt">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#F7F3EC', color: '#201D19' }}>
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
          <div style={{ maxWidth: 420, textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: 16, background: 'rgba(240,106,78,.12)', border: '1px solid rgba(240,106,78,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#C14E36', fontSize: 24, fontWeight: 700 }}>!</div>
            <h1 style={{ marginTop: 16, fontSize: 22, fontWeight: 700 }}>Algo correu mal · Something went wrong</h1>
            <p style={{ marginTop: 8, color: '#52525b', lineHeight: 1.6 }}>
              Ocorreu um erro crítico na aplicação. Tenta recarregar · A critical error occurred. Try reloading.
            </p>
            {error?.digest ? <p style={{ marginTop: 8, fontSize: 12, color: '#a1a1aa', fontFamily: 'monospace' }}>#{error.digest}</p> : null}
            {/* botões EMPILHADOS (regra permanente: botão abaixo do botão) */}
            <div style={{ marginTop: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button type="button" onClick={reset} style={{ height: 44, borderRadius: 10, background: '#ea580c', color: '#fff', fontWeight: 600, border: 'none', cursor: 'pointer' }}>
                Tentar de novo · Try again
              </button>
              <a href="/" style={{ height: 44, lineHeight: '44px', borderRadius: 10, border: '1px solid #e4e4e7', fontWeight: 600, textDecoration: 'none', color: '#18181b' }}>
                Voltar ao início · Back home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
