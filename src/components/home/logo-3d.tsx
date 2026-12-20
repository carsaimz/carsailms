// Carsai LMS — v3.1: LOGOTIPO OFICIAL EM 3D — peça central do palco do herói
//
// O dono pediu: «leve logotipo oficial e transforme em 3D para utilizar como
// um dos elementos 3D, pode adicionar animações como de girar seguindo mouse».
// Cumpre as regras do próprio dono para 3D: elemento ESPECÍFICO (nunca sobre
// conteúdo), relacionado com o propósito do site (a marca), e SÓ onde há rato.
//
// Como é feito (padrão de craft do projecto — zero bibliotecas novas):
// • EXTRUSÃO em camadas: N cópias do logotipo empilhadas em translateZ
//   (preserve-3d) com brilho a escurecer — a espessura lê-se quando roda
//   (3D transforms reais em CSS, sem canvas/WebGL — fica leve)
// • GIRA seguindo o rato do HERÓI inteiro (não só em cima do logo): 1
//   listener + 1 rAF no padrão do Tilt/HeroScene, escrita directa no DOM
//   (zero re-render), lerp 0.12 = seguimento com "peso" que interrompe e
//   retoma suavemente (o retarget parte sempre do valor ACTUAL no ecrã)
// • rotação CONTIDA (12°) — mesma linguagem de «profundidade contida» do
//   redesign editorial (Tilt 4.5°, Scrub rotY -9°)
// • FLUTUA «idle» desincronizado (WAAPI, GPU) — vivo mesmo sem rato
// • SOMBRA no chão que acompanha a rotação — aterra o objecto no espaço
// • MESMA discipline de gating do redesign: só corre com rato fino ≥1024px,
//   respeita prefers-reduced-motion e o MODO LEVE (ao vivo, via MutationObserver)
//   — no telemóvel/lite NENHUM DOM é renderizado
// • pointer-events-none em tudo: o palco nunca bloqueia os CTAs nem o texto
// • Paleta: só as cores do herói (laranja/rosa sobre pedra) — zero hex novo
'use client'
import React, { useEffect, useRef, useState } from 'react'

const DESKTOP_MQ = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const REDUCE_MQ = '(prefers-reduced-motion: reduce)'

// profundidade da extrusão: 10 camadas × 1.6px ≈ 16px de espessura
const LAYERS = 10
const LAYER_STEP = 1.6

export function Logo3D({
  sectionRef,
  className = '',
  maxDeg = 12,
  testid,
}: {
  /** secção do herói — o rato sobre TODO o herói faz o logo girar */
  sectionRef: React.RefObject<HTMLElement | null>
  className?: string
  /** inclinação máxima em graus (contida — mesma linguagem do redesign) */
  maxDeg?: number
  testid?: string
}) {
  // dois níveis de gate: «desktop» decide se o componente existe (≥1024px com
  // rato fino); «active» decide se ANIMA (sem reduced-motion e sem modo leve).
  // Em desktop reduzido/lite renderiza-se a versão estática (logo fixo) — a
  // coluna nunca fica vazia. No telemóvel NENHUM DOM é renderizado.
  const [desktop, setDesktop] = useState(false)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)   // rotação com o rato
  const floatRef = useRef<HTMLDivElement>(null)   // flutuação idle (WAAPI)
  const shadowRef = useRef<HTMLDivElement>(null)  // sombra no chão

  useEffect(() => {
    const mq = window.matchMedia?.(DESKTOP_MQ)
    const motion = window.matchMedia?.(REDUCE_MQ)
    if (!mq) return
    const upd = () => {
      const lite = document.documentElement.classList.contains('lite')
      setDesktop(mq.matches)
      setActive(mq.matches && !motion?.matches && !lite)
    }
    upd()
    mq.addEventListener('change', upd)
    motion?.addEventListener('change', upd)
    const observer = new MutationObserver(upd)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => { mq.removeEventListener('change', upd); motion?.removeEventListener('change', upd); observer.disconnect() }
  }, [])

  // flutuação idle: WAAPI infinito alternado — GPU, zero re-render
  useEffect(() => {
    if (!active) return
    const el = floatRef.current
    if (!el || typeof el.animate !== 'function') return
    const an = el.animate(
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: 'translate3d(0, -9px, 0)' },
      ],
      { duration: 5600, delay: 900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    )
    return () => { try { an.cancel() } catch { /* já cancelado */ } }
  }, [active])

  // rotação que segue o rato do herói — 1 listener + 1 rAF, escrita directa
  useEffect(() => {
    if (!active) return
    const stage = stageRef.current
    const shadow = shadowRef.current
    const section = sectionRef.current
    if (!stage || !section) return
    let tx = 0, ty = 0   // alvo (−1..1 a partir do centro do herói)
    let cx = 0, cy = 0   // actual (lerp — seguimento com peso, interrompível)
    let raf = 0
    const apply = () => {
      stage.style.transform = `rotateX(${(-cy * maxDeg).toFixed(2)}deg) rotateY(${(cx * maxDeg).toFixed(2)}deg)`
      if (shadow) {
        // a sombra desloca-se NO SENTIDO CONTRÁRIO da rotação — a luz «fixa»
        // (mantém o -50% de centrado dentro do calc — o transform do JS
        // substitui o de CSS, por isso o centrado tem de viver aqui)
        shadow.style.transform = `translate3d(calc(-50% + ${(cx * -10).toFixed(2)}px), ${(cy * 4).toFixed(2)}px, 0) scale(${(1 - Math.abs(cy) * 0.06).toFixed(3)})`
      }
    }
    const settle = () => {
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      apply()
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = window.requestAnimationFrame(settle)
      else raf = 0
    }
    const poke = () => { if (!raf) raf = window.requestAnimationFrame(settle) }
    const onMove = (e: MouseEvent) => {
      if (window.matchMedia?.(REDUCE_MQ)?.matches || document.documentElement.classList.contains('lite')) return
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
      stage.style.transform = ''
      // a sombra volta ao estado INICIAL (com o centrado) — não a '', que
      // perderia o translate -50% até ao próximo re-render do React
      if (shadow) shadow.style.transform = 'translate3d(calc(-50% + 0px), 0px, 0) scale(1)'
    }
  }, [active, sectionRef, maxDeg])

  // telemóvel (<1024px ou sem rato fino): NENHUM DOM — o cartão editorial do
  // herói cobre o ecrã pequeno (design leve, regra do dono)
  if (!desktop) return null

  const stageOpacity = active ? `transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}` : 'opacity-100'

  return (
    <div className={`relative ${className}`} data-testid={testid}>
      {/* sombra no chão — aterra o objecto; acompanha a rotação com atraso.
          Na versão estática (reduced-motion/lite) fica fixa e discreta. */}
      <div
        ref={shadowRef}
        aria-hidden
        className="absolute left-1/2 top-full h-10 w-3/4 rounded-full bg-black/60 blur-2xl"
        style={{ transform: 'translate3d(calc(-50% + 0px), 0px, 0) scale(1)' }}
      />
      {/* palco 3D: rotação com o rato (preserve-3d) → flutuação → extrusão.
          O wrapper com perspective é o pai imediato da rotação — o CSS aplica
          a perspectiva só aos filhos directos, por isso vive aqui dentro. */}
      <div className="h-full w-full" style={{ perspective: active ? '1100px' : undefined }}>
        <div
          ref={stageRef}
          className={`relative h-full w-full ${stageOpacity}`}
          style={{ transformStyle: active ? 'preserve-3d' : undefined, willChange: active ? 'transform' : undefined }}
        >
          <div ref={floatRef} className="absolute inset-0" style={{ transformStyle: active ? 'preserve-3d' : undefined }}>
            {/* camadas de EXTRUSÃO — só na versão animada (active) */}
            {active && Array.from({ length: LAYERS }, (_, i) => {
              const z = -(i + 1) * LAYER_STEP
              const shade = 1 - ((i + 1) / (LAYERS + 3)) * 0.72
              return (
                <img
                  key={i}
                  src="/brand/logo.png"
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain select-none"
                  style={{ transform: `translateZ(${z}px)`, filter: `brightness(${shade.toFixed(2)}) saturate(1.1)`, opacity: 0.92 }}
                />
              )
            })}
            {/* face frontal — o logotipo oficial */}
            <img
              src="/brand/logo.png"
              alt="Carsai LMS — aprendizagem, programação e sistemas"
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain select-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
              style={{ transform: 'translateZ(0px)' }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
