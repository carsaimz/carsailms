// Carsai LMS — v3.1: CENA DE FUNDO INTERACTIVA DO HERÓI (SÓ DESKTOP)
//
// Regra do dono para «site 3D interactivo»: os elementos vivem no FUNDO ou
// em pontos específicos — NUNCA sobre o conteúdo — e contam a história do
// próprio site. Como um site de cafeteria teria chávenas e café, aqui há
// uma janela do terminal do lab, um editor de lição e glifos de programação
// ({ }, </>, fn(), binário) que:
// • ACOMPANHAM (depth positivo) ou SE AFASTAM (depth negativo) do cursor —
//   UM listener no herói + UM rAF, escrita directa no DOM (zero re-render)
// • DESAPARECEM com a saída do herói (o pai usa Scrub) e flutuam «idle»
//   desincronizados (Float no terminal e no editor)
// • NÃO EXISTEM no telemóvel: o matchMedia (≥1024px + hover + pointer:fine)
//   decide; em mobile NENHUM DOM é renderizado — design leve e minimalista
// • pointer-events-none em tudo e por baixo do conteúdo (z-10 do herói):
//   nunca bloqueiam nem tapam texto — estão no fundo, como é devido.
// Paleta: só as cores do herói (laranja/rosa sobre pedra) — zero hex novo.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Float } from '@/components/motion'

type SceneEl = {
  /** px que persegue (positivo) ou foge (negativo) do cursor */
  depth: number
  /** graus de rotação por unidade de desvio horizontal */
  rot: number
  /** posição absoluta dentro do herói (margens/fundo — nunca sobre o texto) */
  cls: string
  float?: { amp: number; dur: number; delay: number; rot: number }
  node: React.ReactNode
}

// ── elementos temáticos (CSS puro, sem imagens novas) ──────────────────────

// terminal do lab — a mesma ferramenta que a plataforma oferece aos alunos
function TerminalCard() {
  return (
    <div className="w-48 rounded-xl bg-black/55 ring-1 ring-white/10 shadow-xl backdrop-blur-sm overflow-hidden text-left">
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-white/10">
        <span className="w-2 h-2 rounded-full bg-rose-500/70" aria-hidden />
        <span className="w-2 h-2 rounded-full bg-orange-400/70" aria-hidden />
        <span className="w-2 h-2 rounded-full bg-stone-500/70" aria-hidden />
        <span className="ml-2 text-[10px] font-mono text-stone-400">carsai-lab — zsh</span>
      </div>
      <div className="px-3 py-2.5 font-mono text-[10px] leading-relaxed text-stone-400">
        <p><span className="text-orange-400">$</span> carsai lab start</p>
        <p className="text-orange-300/80">✓ ambiente pronto</p>
        <p className="text-stone-500">→ a abrir lições…</p>
      </div>
    </div>
  )
}

// editor em miniatura — uma lição a ser escrita (barras na paleta do tema)
function EditorCard() {
  return (
    <div className="w-40 rounded-xl bg-black/55 ring-1 ring-white/10 shadow-xl backdrop-blur-sm overflow-hidden text-left">
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
        <span className="text-[10px] font-mono text-stone-400">licao-01.tsx</span>
        <span className="text-[10px] font-mono text-rose-400/80">{'</>'}</span>
      </div>
      <div className="px-3 py-3 space-y-1.5" aria-hidden>
        <div className="h-1.5 rounded-full bg-orange-400/50 w-3/4" />
        <div className="h-1.5 rounded-full bg-rose-400/40 w-1/2 ml-3" />
        <div className="h-1.5 rounded-full bg-stone-400/30 w-2/3 ml-3" />
        <div className="h-1.5 rounded-full bg-orange-400/30 w-1/3" />
      </div>
    </div>
  )
}

const SCENE: SceneEl[] = [
  { depth: 20, rot: -5, cls: 'left-[4%] top-[8%]', float: { amp: 6, dur: 5.2, delay: 0.4, rot: 2 }, node: <TerminalCard /> },
  { depth: 10, rot: 3, cls: 'left-[35%] top-[5%]', node: <span className="font-mono text-[11px] tracking-[0.35em] text-orange-400/[0.13]">01011 10010 01101</span> },
  { depth: -26, rot: 4, cls: 'right-[7%] top-[8%]', node: <span className="font-mono text-7xl font-semibold text-orange-400/10">{'{ }'}</span> },
  { depth: -14, rot: -6, cls: 'left-[57%] top-[44%]', node: <span className="font-mono text-5xl text-rose-400/10">;</span> },
  { depth: 30, rot: 6, cls: 'left-[4%] bottom-[14%]', node: <span className="font-mono text-6xl text-rose-400/[0.12]">{'</>'}</span> },
  { depth: -32, rot: -4, cls: 'left-[42%] bottom-[5%]', float: { amp: 7, dur: 6, delay: 1.2, rot: -2 }, node: <EditorCard /> },
  { depth: 16, rot: 5, cls: 'right-[5%] bottom-[16%]', node: <span className="font-mono text-4xl text-orange-400/[0.12]">{'fn()'}</span> },
]

const DESKTOP_MQ = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'

export function HeroScene({ sectionRef }: { sectionRef: React.RefObject<HTMLElement | null> }) {
  // só desktop com cursor fino — telemóvel/tablet não renderizam DOM nenhum
  const [on, setOn] = useState(false)
  const [ready, setReady] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia?.(DESKTOP_MQ)
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const upd = () => setOn(mq.matches && !motion?.matches && !document.documentElement.classList.contains('lite'))
    upd()
    mq.addEventListener('change', upd)
    motion?.addEventListener('change', upd)
    const observer = new MutationObserver(upd)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => { mq.removeEventListener('change', upd); motion?.removeEventListener('change', upd); observer.disconnect() }
  }, [])

  // parallax com o cursor: UM listener no próprio herói + UM rAF
  // (os filhos ACOMPANHAM ou SE AFASTAM conforme a profundidade de cada um)
  useEffect(() => {
    if (!on) return
    const root = rootRef.current
    const section = sectionRef.current
    if (!root || !section) return
    const kids = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]'))
    let tx = 0, ty = 0   // alvo (−1..1 a partir do centro do herói)
    let cx = 0, cy = 0   // actual (suavizado — seguimento orgânico)
    let raf = 0
    const apply = () => {
      for (const k of kids) {
        const d = Number(k.dataset.depth || 0)
        const r = Number(k.dataset.rot || 0)
        k.style.transform = `translate3d(${(cx * d).toFixed(2)}px, ${(cy * d * 0.6).toFixed(2)}px, 0) rotate(${(cx * r).toFixed(2)}deg)`
      }
    }
    const settle = () => {
      cx += (tx - cx) * 0.075
      cy += (ty - cy) * 0.075
      apply()
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = window.requestAnimationFrame(settle)
      else raf = 0
    }
    const poke = () => { if (!raf) raf = window.requestAnimationFrame(settle) }
    const onMove = (e: MouseEvent) => {
      const r = section.getBoundingClientRect()
      if (!r.width || !r.height) return
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      poke()
    }
    const onLeave = () => { tx = 0; ty = 0; poke() }
    section.addEventListener('mousemove', onMove, { passive: true })
    section.addEventListener('mouseleave', onLeave, { passive: true })
    const t0 = window.setTimeout(() => setReady(true), 30)
    return () => {
      section.removeEventListener('mousemove', onMove)
      section.removeEventListener('mouseleave', onLeave)
      window.clearTimeout(t0)
      if (raf) window.cancelAnimationFrame(raf)
      for (const k of kids) k.style.transform = ''
    }
  }, [on, sectionRef])

  if (!on) return null
  return (
    <div ref={rootRef} aria-hidden
      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
      {SCENE.map((g, i) => (
        <div key={i} data-depth={g.depth} data-rot={g.rot}
          className={`absolute will-change-transform ${g.cls}`}>
          {g.float
            ? <Float amp={g.float.amp} dur={g.float.dur} delay={g.float.delay} rot={g.float.rot}>{g.node}</Float>
            : g.node}
        </div>
      ))}
    </div>
  )
}
