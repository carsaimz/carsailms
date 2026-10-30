// Carsai LMS — v2.156 (CD): cena 3D INTERACTIVA do herói (three.js)
//
// Requisito do produto: «usar tree.js [three.js] para animações interactivas
// em certas partes e páginas» + «limitar animações pesadas para apenas
// desktop». Esta cena é o 1.º uso: o herói da home ganha um enxame 3D de
// formas nas cores da marca que REAGE ao ponteiro (o grupo roda suavemente
// para onde o rato vai, as formas inclinam-se) — só é CARREGADA e montada
// em desktop (≥1024px; quem decide é o HomePage com matchMedia + import
// dinâmico, por isso o bundle do telemóvel nunca baixa o three.js).
//
// Cuidados de performance (é fundo decorativo, nunca pode custar caro):
// · alpha transparente — o fundo escuro do herói continua a ser CSS;
// · DPR limitado a 1.75; geometrias primitivas (sem texturas/modelos);
// · antialias ligado só aqui (poucos vértices, custo desprezável);
// · pausa total quando o herói sai do ecrã (IntersectionObserver) ou o
//   separador fica escondido (visibilitychange) — zero trabalho escondido;
// · prefers-reduced-motion → desenha UM frame estático (sem loop);
// · dispose() completo no unmount (geometrias, materiais, renderer).
'use client'
import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function HeroScene({ className = '' }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch { return /* WebGL indisponível — o herói fica como está */ }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
    renderer.setSize(host.clientWidth || 1, host.clientHeight || 1)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, (host.clientWidth || 1) / (host.clientHeight || 1), 0.1, 60)
    camera.position.set(0, 0, 11)

    scene.add(new THREE.AmbientLight(0xffffff, 0.55))
    const dir = new THREE.DirectionalLight(0xffffff, 1.1)
    dir.position.set(4, 6, 6)
    scene.add(dir)
    const glow = new THREE.PointLight(0xf97316, 24, 30)
    glow.position.set(-5, -2, 4)
    scene.add(glow)

    // enxame da marca: laranja #f97316, rosa #f43f5e e branco-osso — primitivas
    // variadas (icosaedro, toro, caixa, octaedro e nó toroidal … caixa normal) com
    // emissão suave para não dependente da luz
    const palette = [0xf97316, 0xf43f5e, 0xfdba74, 0xe11d48, 0xfff7ed]
    const geos = [
      new THREE.IcosahedronGeometry(0.52, 0),
      new THREE.TorusGeometry(0.42, 0.16, 12, 28),
      new THREE.BoxGeometry(0.72, 0.72, 0.72),
      new THREE.OctahedronGeometry(0.5, 0),
      new THREE.TorusKnotGeometry(0.3, 0.1, 64, 10),
    ]
    const group = new THREE.Group()
    const items: { mesh: THREE.Mesh; speed: number; phase: number; y0: number; spin: number }[] = []
    const R = 8
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        metalness: 0.25,
        roughness: 0.35,
        emissive: new THREE.Color(palette[i % palette.length]).multiplyScalar(0.18),
        transparent: true,
        opacity: 0.85,
      })
      const mesh = new THREE.Mesh(geos[i % geos.length], mat)
      const a = (i / 16) * Math.PI * 2
      const rr = 3.2 + (i % 4) * 1.35
      mesh.position.set(Math.cos(a) * rr * 1.35, Math.sin(a * 1.7) * 2.6, Math.sin(a) * rr - 2)
      const speed = 0.5 + ((i * 37) % 10) / 12
      items.push({ mesh, speed, phase: a * 2.3, y0: mesh.position.y, spin: 0.15 + ((i * 13) % 7) / 22 })
      group.add(mesh)
    }
    scene.add(group)

    // INTERACTIVA: o ponteiro guia o grupo (lerp suave) e inclina as formas —
    // ouve window (o canvas é pointer-events-none, o conteúdo do herói
    // continua clicável por cima)
    const target = { x: 0, y: 0 }
    const onPointer = (e: PointerEvent) => {
      target.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      target.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let onScreen = true
    const io = new IntersectionObserver((es) => {
      onScreen = es[0]?.isIntersecting ?? true
      kick()
    }, { threshold: 0.05 })
    io.observe(host)
    const onVis = () => kick() // kick() já respeita document.hidden
    document.addEventListener('visibilitychange', onVis)

    const resize = () => {
      const w = host.clientWidth || 1
      const h = host.clientHeight || 1
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let t = 0
    const frame = () => {
      raf = 0
      if (!onScreen || document.hidden) return // pausa — retomado pelo IO/visibilidade
      t += 0.016
      group.rotation.y += ((target.x * 0.45 - group.rotation.y) * 0.045) + 0.0012
      group.rotation.x += ((target.y * 0.3 - group.rotation.x) * 0.045)
      for (const it of items) {
        it.mesh.position.y = it.y0 + Math.sin(t * it.speed + it.phase) * 0.42
        it.mesh.rotation.x += 0.0105 * it.spin
        it.mesh.rotation.y += 0.0135 * it.spin
      }
      renderer.render(scene, camera)
      raf = requestAnimationFrame(frame)
    }
    const kick = () => { if (!raf && onScreen && !document.hidden && !reduce) raf = requestAnimationFrame(frame) }

    // frame estático quando reduced-motion (um render, sem loop)
    renderer.render(scene, camera)
    kick()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVis)
      io.disconnect(); ro.disconnect()
      for (const it of items) (it.mesh.material as THREE.Material).dispose()
      for (const g of geos) g.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={hostRef} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true" />
}
