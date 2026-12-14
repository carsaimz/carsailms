// Carsai LMS — v3.1 (reestruturação): MOTOR DE SCROLL partilhado
//
// Filosofia (a que o site inteiro já segue desde v2.110):
// • UM ÚNICO par scroll/resize listeners + UM ÚNICO ciclo rAF para TODA a app
//   — cada componente animado subscreve uma função; nada de listeners por elemento
// • só transform + opacity (compositado na GPU, zero layout/paint) — o site
//   não pode ficar lento
// • recálculo SÓ quando há scroll/resize (o rAF não corre em idle — o loop
//   adormece entre eventos, custo ~zero quando a página está parada)
//
// O dono pediu (v3.1): «elementos que acompanham, se afastam, giram, se
// transformam, aparecem ou desaparecem com o scroll» — este motor é a base
// de todos esses efeitos (Scrub/Parallax na home 3D).

type FrameCb = () => void

const subs = new Set<FrameCb>()
let raf = 0
let attached = false

function tick() {
  raf = 0
  for (const s of subs) {
    try { s() } catch { /* um subscritor com erro nunca derruba o loop */ }
  }
}

function schedule() {
  if (!raf && subs.size > 0 && typeof window !== 'undefined') raf = window.requestAnimationFrame(tick)
}

function wake() { schedule() }

/**
 * Subscreve uma função que corre 1× por frame de scroll/resize.
 * Devolve a função de cancelamento.
 */
export function frameLoop(cb: FrameCb): () => void {
  if (typeof window === 'undefined') return () => {}
  subs.add(cb)
  schedule()
  if (!attached) {
    attached = true
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake, { passive: true })
  }
  return () => { subs.delete(cb) }
}

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

export function lerp(a: number, b: number, p: number): number {
  return a + (b - a) * p
}

/**
 * Progresso de um elemento através do viewport, 0→1:
 *  0   → o topo do elemento está na borda INFERIOR do ecrã (a chegar)
 *  0.5 → elemento centrado no ecrã
 *  1   → o fundo do elemento passou a borda SUPERIOR (a sair)
 * É a métrica única de todos os Scrubs: cada propriedade interpola
 * entre um valor inicial (p=0) e final (p=1).
 */
export function elementProgress(el: HTMLElement): number {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight || 1
  return clamp01((vh - r.top) / (vh + r.height))
}

/**
 * Progresso de SAÍDA de um elemento, 0→1:
 *  0 → o elemento ainda não começou a sair (topo ainda visível)
 *  1 → o elemento saiu completamente por cima
 * Para heróis de ecrã inteiro é a métrica certa: ao carregar a página
 * (scroll=0) vale 0 — as camadas partem do estado inicial e só se
 * transformam quando o utilizador realmente rola para fora.
 */
export function exitProgress(el: HTMLElement): number {
  const r = el.getBoundingClientRect()
  if (r.height <= 0) return 0
  return clamp01(-r.top / r.height)
}
