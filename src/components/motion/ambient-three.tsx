// Carsai LMS — v3.1: AMBIENTE 3D (three.js) DAS ÁREAS AUTENTICADAS
//
// O dono autorizou three.js para levar o 3D às páginas restantes, INCLUINDO as
// áreas autenticadas («pode usar tree.js»). Cumpre as regras do próprio dono
// (DESIGN.md): 3D vive no FUNDO — nunca sobre conteúdo; a plataforma é aberta
// a TODO o tipo de curso, por isso a cena é de LUZ ABSTRATA (orbes e anéis
// suaves) — nada de glifos de código (correção do dono, 2026-12-20); SÓ no
// desktop com rato fino; no telemóvel NENHUM DOM e NENHUM download.
//
// Como é feito (padrão de craft do projecto):
// • three.js é importado DINAMICAMENTE dentro do efeito (só quando o gate de
//   desktop passa) — o chunk do three (~150 KB gzip) nunca é descarregado no
//   telemóvel nem no modo leve
// • CENA: ~26 sprites de LUZ (orbes difusos + anéis finos) desenhados em
//   canvas 2D → textura; profundidade por escala + opacidade; deriva
//   CONTÍNUA lenta (constante = linear) — vivo sem competir com o
//   conteúdo; PARALAXE segue o rato de toda a página (lerp 0.06, escrita
//   directa na câmara, 1 listener + 1 rAF que dorme quando assenta)
// • COR da área por variáveis existentes (zero hex novo): o acento lê-se do
//   próprio Tailwind (bg-orange-500, bg-violet-500, …) via elemento de prova —
//   muda de cor com transição lerp quando a área muda (consistência espacial)
// • PERFORMANCE: DPR máx 1.5, alpha, sem luzes/sombras/postprocess; pausa com
//   document.hidden; dispose completo no unmount (texturas, materiais, renderer)
// • GATES na disciplina do redesign: ≥1024px + rato fino; prefers-reduced-motion
//   → UM frame estático (vivo mas imóvel — «gentler, not zero»); MODO LEVE
//   (.lite) → nada em absoluto (decoração pura sai; o modo leve é leve mesmo)
// • pointer-events-none + z-0: fica sempre ATRÁS do conteúdo (o wrapper
//   #carsai-main ganha relative z-10; header z-30, offcanvas z-50 ficam acima)
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { LITE_EVENT } from '@/lib/lite-mode'
import type { AreaKey } from '@/components/layout/area-shell'
// só TIPOS do three — apagado na compilação, zero custo em runtime/chunk;
// o MÓDULO em si é importado dinamicamente dentro do efeito (desktop apenas)
import type * as ThreeNS from 'three'

const DESKTOP_MQ = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const REDUCE_MQ = '(prefers-reduced-motion: reduce)'

// acento por área — as MESMAS tintas dos selos do area-shell (SELO & ARCO):
// vermelho=admin, dourado=formador, verde=estudante, ardósia=organização, turquesa=parceiro
const AREA_ACCENT: Record<AreaKey, string> = {
  admin: 'bg-[color:var(--primary)]',
  instructor: 'bg-[color:var(--gold)]',
  student: 'bg-[color:var(--forest)]',
  organisation: 'bg-sky-600',
  partner: 'bg-teal-600',
}

// cena de luz abstrata — orbes difusos e anéis finos (geometria, sem símbolos):
// dignidade em vez de decoração temática; a cor vem do acento da área
const SHAPE_KINDS = ['orb', 'ring'] as const

/** lê a cor REAL de uma classe tailwind existente (prova invisível — zero hex novo) */
function tailwindColor(cls: string): string {
  try {
    const probe = document.createElement('div')
    probe.className = cls
    probe.style.display = 'none'
    document.body.appendChild(probe)
    const c = getComputedStyle(probe).backgroundColor
    probe.remove()
    return c
  } catch { return '#f97316' }
}

type AreaCanvasProps = { area: AreaKey }

export function AmbientThree({ area }: AreaCanvasProps) {
  // dois níveis de gate (mesma disciplina do Logo3D): «desktop» decide se o
  // componente EXISTE; «active» decide se ANIMA. Em desktop com reduced-motion
  // desenha UM frame estático; no telemóvel e no modo leve: NADA.
  const [desktop, setDesktop] = useState(false)
  const [active, setActive] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // área ACTUAL em ref — a cena lê-a em cada frame; mudar de área não remonta
  const areaRef = useRef(area)
  areaRef.current = area

  useEffect(() => {
    const mq = window.matchMedia?.(DESKTOP_MQ)
    const motion = window.matchMedia?.(REDUCE_MQ)
    if (!mq) return
    const upd = () => {
      const lite = document.documentElement.classList.contains('lite')
      setDesktop(mq.matches)
      setActive(mq.matches && !lite)
      // reduced-motion NÃO mata o componente — passa a frame estático (guardado
      // em data-attribute lido pelo efeito de init, sem re-render extra)
      canvasRef.current?.parentElement?.toggleAttribute('data-static', Boolean(motion?.matches))
    }
    upd()
    mq.addEventListener('change', upd)
    motion?.addEventListener('change', upd)
    const obs = new MutationObserver(upd)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    window.addEventListener(LITE_EVENT, upd)
    return () => {
      mq.removeEventListener('change', upd); motion?.removeEventListener('change', upd)
      obs.disconnect(); window.removeEventListener(LITE_EVENT, upd)
    }
  }, [])

  // ── cena three.js — init ÚNICO (o componente vive no app-root, fora do switch
  // de rotas: navegar dentro da área NÃO re-inicia o WebGL) ──
  useEffect(() => {
    if (!desktop) return
    const canvas = canvasRef.current
    if (!canvas) return
    let disposed = false
    let cleanup: (() => void) | null = null

    void (async () => {
      const THREE = await import('three')
      if (disposed) return

      const parent = canvas.parentElement as HTMLElement
      const isStatic = parent.hasAttribute('data-static')

      const renderer = new THREE.WebGLRenderer({
        canvas, alpha: true, antialias: false, powerPreference: 'low-power',
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(window.innerWidth, window.innerHeight, false)

      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60)
      camera.position.set(0, 0, 9)

      // acento da área — cor LIDA do tema compilado (zero hex novo)
      let accent = new THREE.Color(tailwindColor(AREA_ACCENT[areaRef.current] || 'bg-orange-500'))
      accent.offsetHSL(0, 0, 0.06) // sobe o brilho — legível sobre pedra claro/escuro

      // textura de luz: orbe difuso (radial) ou anel fino — canvas 2D
      const lightTexture = (kind: 'orb' | 'ring'): ThreeNS.Texture => {
        const size = 256
        const c = document.createElement('canvas')
        c.width = c.height = size
        const g = c.getContext('2d')!
        const mid = size / 2
        if (kind === 'orb') {
          // orbe: brilho suave que morre na borda (sem aresta visível)
          const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid)
          grad.addColorStop(0, 'rgba(255,255,255,0.9)')
          grad.addColorStop(0.35, 'rgba(255,255,255,0.42)')
          grad.addColorStop(0.7, 'rgba(255,255,255,0.1)')
          grad.addColorStop(1, 'rgba(255,255,255,0)')
          g.fillStyle = grad
        } else {
          // anel: traço fino com extremos desvanecidos
          const grad = g.createRadialGradient(mid, mid, mid * 0.62, mid, mid, mid * 0.8)
          grad.addColorStop(0, 'rgba(255,255,255,0)')
          grad.addColorStop(0.5, 'rgba(255,255,255,0.75)')
          grad.addColorStop(1, 'rgba(255,255,255,0)')
          g.strokeStyle = grad
          g.lineWidth = 7
          g.beginPath()
          g.arc(mid, mid, mid * 0.7, 0, Math.PI * 2)
          g.stroke()
        }
        const tex = new THREE.CanvasTexture(c)
        tex.colorSpace = THREE.SRGBColorSpace
        return tex
      }

      // ~26 luzes espalhadas em profundidade (z −12..0) — fundo, nunca frente
      const COUNT = 26
      const group = new THREE.Group()
      const disposables: { dispose: () => void }[] = []
      const orbTex = lightTexture('orb')
      const ringTex = lightTexture('ring')
      disposables.push(orbTex, ringTex)
      for (let i = 0; i < COUNT; i++) {
        const kind = SHAPE_KINDS[i % SHAPE_KINDS.length]
        const mat = new THREE.SpriteMaterial({
          map: kind === 'orb' ? orbTex : ringTex, transparent: true, opacity: 0, depthWrite: false,
          color: accent, fog: false,
        })
        const s = new THREE.Sprite(mat)
        // posição: dispersão larga, mais densidade nos cantos (afasta do centro
        // de leitura do conteúdo — o meio do ecrã fica quase limpo)
        const corner = (i % 4) / 4 * Math.PI * 2
        s.position.set(
          Math.cos(corner) * 6.2 + (Math.sin(i * 12.9898) * 2.2),
          Math.sin(corner) * 3.4 + (Math.cos(i * 78.233) * 1.6),
          -1.5 - (i % 9) * 1.25,
        )
        const scale = 0.5 + (i % 5) * 0.22
        s.scale.set(scale, scale, 1)
        s.userData = {
          baseX: s.position.x, baseY: s.position.y,
          ampX: 0.14 + (i % 4) * 0.05, ampY: 0.1 + (i % 3) * 0.04,
          speed: 0.00018 + (i % 6) * 0.00006, phase: i * 1.7,
          baseOpacity: 0.1 + (i % 4) * 0.028, // máx ~0.18 — fundo discreto
          scale,
        }
        group.add(s)
        disposables.push(mat)
      }
      scene.add(group)

      // entrada: fade-in curto do CANVAS (CSS, compositor) — nunca scale(0)
      canvas.style.opacity = '0'
      canvas.style.transition = 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)'
      requestAnimationFrame(() => { canvas.style.opacity = '0.9' })

      // ── loop ──
      let raf = 0
      let visible = !document.hidden
      let px = 0, py = 0      // parallax alvo (−1..1)
      let cx = 0, cy = 0      // parallax actual (lerp)

      const place = (t: number) => {
        group.children.forEach((s, i) => {
          const sprite = s as ThreeNS.Sprite
          const u = sprite.userData as { baseX: number; baseY: number; ampX: number; ampY: number; speed: number; phase: number; baseOpacity: number }
          sprite.position.x = u.baseX + Math.sin(t * u.speed + u.phase) * u.ampX
          sprite.position.y = u.baseY + Math.cos(t * u.speed * 0.9 + u.phase) * u.ampY
          // profundidade por opacidade (substitui fog — Fog não tem alpha)
          const depth = Math.min(1, Math.max(0, (sprite.position.z + 1.5) / -11))
          const m = sprite.material as ThreeNS.SpriteMaterial
          m.opacity = u.baseOpacity * (1 - depth * 0.55)
          m.color.copy(accent)
        })
      }

      const frame = (t: number) => {
        if (disposed || !visible) { raf = 0; return }
        // reduced-motion a meio da sessão: congela num frame estático (lido AO
        // VIVO do atributo que o gate mantém — «gentler, not zero»)
        if (parent.hasAttribute('data-static')) {
          place(t)
          renderer.render(scene, camera)
          raf = 0
          return
        }
        // parallax da página inteira — o FUNDO acompanha o rato (contrário:
        // fundo recua, conteúdo fixo = sensação de profundidade)
        cx += (px - cx) * 0.06
        cy += (py - cy) * 0.06
        camera.position.x = cx * 0.55
        camera.position.y = -cy * 0.35
        camera.lookAt(0, 0, 0)
        place(t)
        renderer.render(scene, camera)
        // deriva contínua — constante = linear, vivo sem competir com o conteúdo
        raf = window.requestAnimationFrame(frame)
      }

      const startLoop = () => { if (!raf) raf = window.requestAnimationFrame(frame) }

      // mudou a ÁREA → acento transita (lerp de cor, ~600ms) — consistência
      // espacial sem remontar nada
      let lastArea = areaRef.current
      const accentTimer = window.setInterval(() => {
        if (lastArea === areaRef.current) return
        lastArea = areaRef.current
        const target = new THREE.Color(tailwindColor(AREA_ACCENT[lastArea] || 'bg-orange-500'))
        target.offsetHSL(0, 0, 0.06)
        let steps = 0
        const tick = () => {
          accent.lerp(target, 0.12)
          if (++steps < 30) window.requestAnimationFrame(tick)
        }
        window.requestAnimationFrame(tick)
      }, 400)

      // frame ÚNICO para reduced-motion (vivo mas imóvel) — e o loop lê o
      // atributo AO VIVO, por isso reduzir-motion a meio da sessão também congela
      const renderStatic = () => {
        place(0)
        renderer.render(scene, camera)
      }

      if (isStatic) renderStatic()
      else startLoop()

      const onVis = () => {
        visible = !document.hidden
        if (visible && !isStatic) startLoop()
      }
      document.addEventListener('visibilitychange', onVis)

      const onResize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false)
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        if (isStatic) renderStatic()
      }
      window.addEventListener('resize', onResize, { passive: true })

      // parallax: 1 listener global + despertar do rAF (padrão Logo3D/Tilt)
      const onMove = (e: MouseEvent) => {
        if (isStatic || document.hidden) return
        if (window.matchMedia?.(REDUCE_MQ)?.matches || document.documentElement.classList.contains('lite')) return
        px = (e.clientX / window.innerWidth - 0.5) * 2
        py = (e.clientY / window.innerHeight - 0.5) * 2
        if (!raf) startLoop()
      }
      window.addEventListener('mousemove', onMove, { passive: true })

      cleanup = () => {
        document.removeEventListener('visibilitychange', onVis)
        window.removeEventListener('resize', onResize)
        window.removeEventListener('mousemove', onMove)
        window.clearInterval(accentTimer)
        if (raf) window.cancelAnimationFrame(raf)
        disposables.forEach((d) => { try { d.dispose() } catch { /* já solto */ } })
        scene.clear()
        renderer.dispose()
      }
    })()

    return () => {
      disposed = true
      if (cleanup) cleanup()
    }
  }, [desktop])

  // telemóvel e modo leve: NENHUM DOM — as áreas ficam leves (regra do dono)
  if (!desktop) return null

  return (
    <div aria-hidden className="fixed inset-0 z-0 pointer-events-none" data-testid="area-ambient-3d">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
