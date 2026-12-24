// Carsai Academy — v2.108: PACING GLOBAL das intersticiais (pedido do produto:
// «para usuários não premium e visitantes, os anúncios do tipo interstitial
// e que cobrem a página devem aparecer em cada 10 (visitantes) - 15 (não
// visitantes) cliques/páginas. O resto de anúncios que não atrapalha, mantém»).
//
// Conta MUDANÇAS DE PÁGINA (route changes do router SPA) no localStorage e
// dispara quando o contador atinge o limite: 10 páginas para VISITANTES,
// 15 para SESSÃO INICIADA (não-premium — VIP nunca vê anúncios, regra v2.60).
// Puramente local (sem rede, sem BD) e à prova de falhas de storage.
'use client'

const PACING_KEY = 'carsai:ad:pacing:v1'

const VISITOR_EVERY = 10  // páginas entre intersticiais (visitante)
const USER_EVERY = 15     // páginas entre intersticiais (sessão iniciada)

function readCount(): number {
  try {
    const raw = window.localStorage.getItem(PACING_KEY)
    if (!raw) return 0
    const j = JSON.parse(raw) as { n?: number }
    return Number.isFinite(j?.n) ? Math.max(0, Math.round(Number(j.n))) : 0
  } catch { return 0 }
}

function writeCount(n: number): void {
  try { window.localStorage.setItem(PACING_KEY, JSON.stringify({ n: Math.max(0, Math.round(n)) })) } catch { /* storage indisponível */ }
}

/** Registra uma mudança de página (chamado pelo router a cada navegação). */
export function noteAdPageView(): void {
  if (typeof window === 'undefined') return
  writeCount(readCount() + 1)
}

/** Limite de páginas entre intersticiais para o estado de sessão actual. */
export function adPacingThreshold(loggedIn: boolean): number {
  return loggedIn ? USER_EVERY : VISITOR_EVERY
}

/** A intersticial deve abrir nesta página? (contador ≥ limite) */
export function adPacingDue(loggedIn: boolean): boolean {
  if (typeof window === 'undefined') return false
  return readCount() >= adPacingThreshold(loggedIn)
}

/** Consome o intervalo — chamado QUANDO a intersticial abre (reinicia a contagem). */
export function adPacingConsume(): void {
  writeCount(0)
}
