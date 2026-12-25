// Carsai Academy — v3.0.0: Aura cinematográfica que segue o cursor (Canvas 2D)
//
// Pedido do dono: «Preciso de mais animações (que sigam cursor, scroll, zoom…)
// pode usar Canvas… Menos decorações, menos cores brilhantes, mais animações
// limpas, do tipo cinematográfica, académica».
//
// O que é: uma luz de projectora muito suave (halo) que persegue o cursor com
// atraso elástico + pó de sala de cinema — partículas minúsculas monocromáticas
// que a luz levanta à passagem do cursor e que se desfodem lentamente. Nada de
// cores berrantes: no tema escuro a luz é branca-quente (screen); no tema claro
// é uma sombra quente ténue (multiply), como luz de vela sobre papel.
//
// Engenharia (Emil Kowalski — animations-that-feel-right):
// • UM canvas fixo para toda a app, pointer-events-none, z-45 (acima do conteúdo,
//   abaixo do header z-50, drawers, popovers Radix z-50)
// • halo pré-renderizado num sprite offscreen (1× por tema/tamanho) — drawImage
//   escalado por frame; NUNCA cria gradientes por frame
// • apenas rAF quando há trabalho (cursor dentro, partículas vivas); dorme em
//   tab escondida e quando tudo morreu — zero custo em repouso
// • lerp 0.14 → a luz «chega sempre um instante depois» (cinema, não tracking)
// • gates: só com ponteiro fino (hover:hover + pointer:fine), desktop-largura,
//   sem prefers-reduced-motion, sem html.lite (modo leve), sem React re-render
'use client'
import React, { useEffect, useRef } from 'react'

type Dust = { x: number; y: number; vx: number; vy: number; r: number; born: number; life: number; a: number }

export function CursorAura() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    // ── gates: aqui é onde a animação GANHA o direito de existir ──
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches ?? false
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
    const lite = document.documentElement.classList.contains('lite')
    if (!fine || reduced || lite || window.innerWidth < 1024) return

    const root = document.documentElement
    let dark = root.classList.contains('dark')
    // observa mudança de tema sem re-render
    const themeObs = new MutationObserver(() => { dark = root.classList.contains('dark'); buildSprite() })
    themeObs.observe(root, { attributes: true, attributeFilter: ['class'] })

    // ── sprite do halo (pré-render 1×) ──
    const sprite = document.createElement('canvas')
    const S = 512 // tamanho lógico do sprite
    function buildSprite() {
      sprite.width = S; sprite.height = S
      const g = sprite.getContext('2d')
      if (!g) return
      g.clearRect(0, 0, S, S)
      const rg = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2)
      if (dark) {
        // luz de projectora: branco-quente, centro 7% → zero a 100%
        rg.addColorStop(0, 'rgba(255,246,235,0.085)')
        rg.addColorStop(0.45, 'rgba(255,240,224,0.038)')
        rg.addColorStop(1, 'rgba(255,240,224,0)')
      } else {
        // sombra quente ténue sobre papel (multiply desenha a escurecer)
        rg.addColorStop(0, 'rgba(146,72,46,0.062)')
        rg.addColorStop(0.5, 'rgba(146,72,46,0.028)')
        rg.addColorStop(1, 'rgba(146,72,46,0)')
      }
      g.fillStyle = rg
      g.fillRect(0, 0, S, S)
    }
    buildSprite()

    // ── estado ──
    const R = 230 // raio do halo em px
    let tx = -1e4, ty = -1e4 // alvo (cursor)
    let x = tx, y = ty // posição suavizada
    let px = -1e4, py = -1e4 // último cursor (para velocidade)
    let vx = 0, vy = 0
    let alive = false // algo a desenhar?
    let raf = 0
    let idleAt = 0
    const dust: Dust[] = []
    let dpr = 1

    function resize() {
      dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas!.width = Math.round(window.innerWidth * dpr)
      canvas!.height = Math.round(window.innerHeight * dpr)
    }
    resize()

    const onMove = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY
      vx = tx - px; vy = ty - py
      px = tx; py = ty
      idleAt = performance.now()
      // pó: só quando o cursor se move de verdade; quantidade por velocidade
      const speed = Math.hypot(vx, vy)
      if (speed > 4 && dust.length < 90) {
        const n = Math.min(2, Math.floor(speed / 22) + 1)
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2
          dust.push({
            x: tx + (Math.random() - 0.5) * 14,
            y: ty + (Math.random() - 0.5) * 14,
            vx: -vx * 0.045 + Math.cos(a) * 0.22,
            vy: -vy * 0.045 + Math.sin(a) * 0.22 - 0.16, // pó sobe levemente
            r: 0.8 + Math.random() * 1.5,
            born: performance.now(),
            life: 850 + Math.random() * 650,
            a: dark ? 0.30 + Math.random() * 0.22 : 0.20 + Math.random() * 0.14,
          })
        }
      }
      if (!alive) { alive = true; x = tx; y = ty; tick() }
    }
    const onLeave = () => { tx = -1e4; ty = -1e4 }
    const onVis = () => {
      if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0 } alive = false }
      else { idleAt = performance.now(); if (!alive && tx > -9000) { alive = true; tick() } }
    }

    let last = 0
    function tick() {
      if (document.hidden) { raf = 0; return }
      raf = requestAnimationFrame(tick)
      const now = performance.now()
      if (now - last < 1000 / 120) return // cap 120fps
      last = now
      const c = ctx!
      const w = canvas!.width, h = canvas!.height

      // lerp elástico — a luz persegue, nunca cola
      x += (tx - x) * 0.14
      y += (ty - y) * 0.14
      const idle = now - idleAt > 1600 && tx > -9000
      const gone = tx < -9000

      c.clearRect(0, 0, w, h)
      c.globalCompositeOperation = dark ? 'screen' : 'multiply'
      c.globalAlpha = 1

      // halo (sprite escalado)
      const k = idle ? 0.55 : 1 // em repouso a luz respira para dentro
      const size = R * 2 * dpr * k
      c.globalAlpha = idle ? 0.72 : 1
      c.drawImage(sprite, (x * dpr) - size / 2, (y * dpr) - size / 2, size, size)
      c.globalAlpha = 1

      // pó
      const ink = dark ? '255,236,214' : '62,44,34'
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]
        const age = now - p.born
        if (age > p.life) { dust.splice(i, 1); continue }
        const t = age / p.life
        // física simples: arrasto + deriva
        p.x += p.vx; p.y += p.vy
        p.vx *= 0.96; p.vy *= 0.96; p.vy -= 0.004
        const a = p.a * (1 - t) * (t < 0.12 ? t / 0.12 : 1)
        c.fillStyle = `rgba(${ink},${a.toFixed(3)})`
        c.beginPath()
        c.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, Math.PI * 2)
        c.fill()
      }
      c.globalCompositeOperation = 'source-over'

      // dorme quando não há luz nem pó
      if (gone && dust.length === 0) { alive = false; raf = 0 }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVis)

    return () => {
      themeObs.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="carsai-cursor-aura"
      data-testid="cursor-aura"
    />
  )
}
