// Carsai LMS — v3.1 (reestruturação): HERÓI 3D
//
// «Design profissional, minimalista e 3D, com elementos que acompanham, se
// afastam, giram, se transformam, aparecem ou desaparecem com o scroll»:
// • camadas de fundo (grelha/halo/swooshes) partem em velocidades diferentes
//   à saída do herói — AFASTAM-SE entre si (Scrub metric='exit')
// • o conteúdo sobe e desvanece; o palco 3D roda em Y e encolhe
// • o palco (imagem gerada para o projecto + chips temáticos) inclina com o
//   cursor (Tilt) e os chips flutuam desincronizados (Float)
// • texto/chips com Reveal3D: entram por direcções diferentes ao carregar e
//   DESFAZEM-SE quando o ecrã os deixa (aparecer/desaparecer)
//
// Mantém INTACTO o comportamento de marca: máquina de escrever com frases
// completas + dança de fontes a ⅓s (com medidor anti-salto), slider de
// colaboradores, CTAs (cursos/dashboard/registo/app), herói 100svh,
// FluidBackdrop + cores por variáveis de tema (zero hex novo).
'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Smartphone, Terminal, GraduationCap, BookOpen, Code2 } from 'lucide-react'
import { FluidBackdrop } from '@/components/lms/fluid-backdrop'
import { Reveal3D, Scrub, Perspective, Tilt, Float } from '@/components/motion'
import { HeroScene } from './hero-scene'
import { LogoMarquee, type BrandLogo } from '@/components/lms/logo-marquee'
import { isWebsite } from '@/lib/app-shell'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp, navigateToArea } from '@/store/app'

export function HomeHero({ collabs }: { collabs: BrandLogo[] }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const router = useRouter() // CTA «baixar aplicativo» → /download-app (rota Next real)
  // v2.20: com sessão iniciada, CTA de conta passa a "Ir para a área do …"
  const dashKey = profile?.role === 'admin' ? 'h.goDashAdmin' : profile?.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent'
  // v2.114.0: CTA «baixar aplicativo» só no SITE (regra) — após o mount para
  // nunca divergir da hidratação (setState diferido, react-hooks v7)
  const [webSite, setWebSite] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setWebSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])
  const goDownloads = useCallback(() => { router.push('/download-app') }, [router])

  // referência da secção do herói — métrica de saída de todas as camadas Scrub
  const heroRef = useRef<HTMLElement>(null)

  // v2.112: rotação de FRASES COMPLETAS (a máquina de escrever apaga/reescreve
  // a frase inteira) + dança de fontes a ⅓ s (v2.109). v2.143: medidor
  // invisível fixa o min-height do h1 na maior frase × fonte activa — o herói
  // nunca muda de altura. Escrita directa no DOM (zero re-render).
  const highlightRef = useRef<HTMLSpanElement>(null)
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const heroSizerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = highlightRef.current
    if (!el) return
    const extra = (t('h.phrases') || '').split('|').map((w) => w.trim()).filter(Boolean)
    const words = [t('h.title'), ...extra]
    const fonts = [
      'Inter', 'Roboto', 'Poppins', 'Montserrat', 'Nunito', 'Open Sans',
      'Merriweather', 'Lora', 'Fira Code', 'JetBrains Mono', 'Roboto Mono',
      'SignatureFont',
    ]
    const tn = el.firstChild && el.firstChild.nodeType === 3 ? (el.firstChild as Text) : null
    if (!tn) return
    let word = 0
    let pos = 0
    let font = 0
    let timer = 0
    let flips = 0
    const measure = () => {
      const sz = heroSizerRef.current
      const box = heroTitleRef.current
      if (!sz || !box) return
      let max = 0
      for (const w of words) {
        sz.textContent = w
        max = Math.max(max, sz.offsetHeight)
      }
      if (max > 0) box.style.minHeight = `${max}px`
    }
    const onResize = () => measure()
    window.addEventListener('resize', onResize, { passive: true })
    const setFont = (i: number) => {
      const ff = `'${fonts[i]}', ui-sans-serif, system-ui, sans-serif`
      el.style.fontFamily = ff
      if (heroSizerRef.current) heroSizerRef.current.style.fontFamily = ff
      measure()
    }
    const hold = () => {
      flips = window.setInterval(() => {
        font = (font + 1) % fonts.length
        setFont(font)
      }, 333)
      timer = window.setTimeout(() => { clearInterval(flips); erase() }, 2800)
    }
    const erase = () => {
      pos -= 1
      tn.nodeValue = words[word].slice(0, Math.max(0, pos))
      if (pos > 0) {
        timer = window.setTimeout(erase, 32)
      } else {
        word = (word + 1) % words.length
        font = (font + 1) % fonts.length
        setFont(font)
        timer = window.setTimeout(type, 360)
      }
    }
    const type = () => {
      pos += 1
      tn.nodeValue = words[word].slice(0, pos)
      if (pos < words[word].length) {
        timer = window.setTimeout(type, 68)
      } else {
        hold()
      }
    }
    setFont(0)
    pos = words[0].length
    timer = window.setTimeout(hold, 1800)
    return () => { clearTimeout(timer); clearInterval(flips); window.removeEventListener('resize', onResize) }
  }, [t])

  return (
    <section ref={heroRef} className="carsai-hero-full relative overflow-hidden bg-stone-950 text-white flex items-center">
      <FluidBackdrop tone="ember" />
      {/* ── camadas de scroll — cada uma a um ritmo próprio; à saída do herói
          AFASTAM-SE entre si (uma sobe, outra desce, o halo cresce e apaga).
          metric='exit': ao carregar (scroll=0) estão todas no estado inicial. ── */}
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0" y={[0, 70]} opacity={[1, 0.2]}>
        <div className="carsai-blueprint h-full w-full" aria-hidden />
      </Scrub>
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0" scale={[1, 1.3]} opacity={[1, 0]}>
        <div className="carsai-halo h-full w-full" aria-hidden />
      </Scrub>
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0" y={[0, 120]} rotZ={[0, 8]} opacity={[0.9, 0]}>
        <div className="carsai-swoosh w-[30rem] h-[26rem] -top-32 -right-36" aria-hidden />
      </Scrub>
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0" y={[0, -100]} rotZ={[0, -6]} opacity={[0.9, 0]}>
        <div className="carsai-swoosh carsai-swoosh-2 w-[38rem] h-[30rem] -bottom-40 -left-44" aria-hidden />
      </Scrub>

      {/* ── cena de fundo interactiva (SÓ desktop): terminal do lab, editor de
          lição e glifos de programação ACOMPANHAM ou SE AFASTAM do cursor e
          DESAPARECEM com a saída do herói. No telemóvel não renderiza DOM
          nenhum — design leve. Fica POR BAIXO do conteúdo (z-10) e com
          pointer-events-none: nunca tapa nem bloqueia nada. ── */}
      <Scrub refOverride={heroRef} metric="exit" y={[0, -60]} opacity={[1, 0]} className="absolute inset-0">
        <HeroScene sectionRef={heroRef} />
      </Scrub>

      {/* ── conteúdo: sobe + desvanece ao rolar para fora («desaparece») ── */}
      <Scrub refOverride={heroRef} metric="exit" y={[0, -90]} opacity={[1, 0]} className="relative w-full z-10">
        <div className="max-w-7xl mx-auto px-4 py-20 md:py-24">
          <div className="flex items-center gap-10 lg:gap-16">
            <div className="max-w-2xl flex-1 min-w-0">
              {/* logótipo da marca no herói + slider de colaboradores ao lado
                  da linha divisória — entram de cima */}
              <Reveal3D preset="drop" className="flex items-center gap-3 mb-2" testid="hero-logo">
                <div className="relative shrink-0">
                  <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-br from-rose-600/50 via-rose-700/20 to-transparent blur-md" aria-hidden />
                  <img src="/logo.png" alt="Carsai LMS" width={56} height={56}
                    className="relative w-14 h-14 rounded-2xl bg-black ring-1 ring-white/20 shadow-lg object-contain" />
                </div>
                <div className="h-9 w-px bg-gradient-to-b from-rose-500/70 to-transparent shrink-0" aria-hidden />
                {collabs.length > 0 && (
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-widest text-stone-400 mb-1.5">{t('h.collabs')}</p>
                    <LogoMarquee items={collabs} dark speedSec={30} testid="hero-collabs" staticBelow={6} />
                  </div>
                )}
              </Reveal3D>
              <Reveal3D preset="left" delay={90}>
                <span className="carsai-eyebrow" data-testid="hero-eyebrow">{t('h.eyebrow')}</span>
              </Reveal3D>
              <Reveal3D preset="left" delay={110}>
                <h1 ref={heroTitleRef} className="carsai-h1-hero relative font-extrabold tracking-tight mt-5">
                  <span ref={highlightRef} data-testid="hero-highlight" className="bg-gradient-to-r from-orange-400 to-rose-400 bg-clip-text text-transparent">
                    {t('h.title')}
                    <span aria-hidden className="carsai-caret" data-testid="hero-caret" style={{ background: 'linear-gradient(90deg,#fb923c,#fb7185)' }} />
                  </span>
                  <span ref={heroSizerRef} aria-hidden className="absolute inset-x-0 top-0 invisible pointer-events-none select-none" />
                </h1>
              </Reveal3D>
              <Reveal3D preset="right" delay={230}>
                <p className="mt-5 text-lg text-stone-300 leading-relaxed">{t('h.sub')}</p>
              </Reveal3D>
              <Reveal3D preset="rise" delay={350}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base">
                    {t('h.cta1')} <ArrowRight className="w-4 h-4" />
                  </Button>
                  {profile ? (
                    <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard">
                      {t(dashKey)} <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}>
                      {t('h.cta2')}
                    </Button>
                  )}
                  {/* v2.114.0: descarregar a app — só no site (regra) */}
                  {webSite && (
                    <Button size="lg" variant="outline" className="text-base border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white gap-2"
                      onClick={goDownloads} data-testid="hero-appdl">
                      <Smartphone className="w-4 h-4" /> {t('h.appBtn')}
                    </Button>
                  )}
                </div>
              </Reveal3D>
            </div>

            {/* ── PALCO 3D (desktop): imagem gerada para o projecto (educação +
                programação) num cartão que inclina com o cursor e roda/encolhe
                à saída do herói; chips temáticos orbitam e flutuam soltos ── */}
            <Reveal3D preset="zoom" delay={420} className="hidden lg:block shrink-0" testid="hero-biglogo">
              <Perspective amount={1200}>
                <Scrub refOverride={heroRef} metric="exit" rotY={[0, -16]} scale={[1, 0.86]} opacity={[1, 0]} className="relative">
                  <div className="relative">
                    <div className="absolute -inset-10 rounded-[3rem] bg-gradient-to-br from-orange-500/25 via-rose-600/20 to-transparent blur-3xl" aria-hidden />
                    <Tilt max={9} className="relative block rounded-[2.5rem]">
                      <div aria-hidden className="relative">
                        <img src="/home/hero-stage.png" alt="Aprendizagem, programação e sistemas — Carsai LMS" width={480} height={480}
                          className="w-[20rem] xl:w-[24rem] rounded-[2.5rem] object-cover ring-1 ring-white/15 shadow-2xl" />
                        {/* chips 3D em órbita — terminal do lab, código, capelo, livros */}
                        <Float amp={7} dur={4.6} className="absolute -top-5 -left-9">
                          <div className="flex items-center gap-2 rounded-xl bg-black/75 ring-1 ring-white/15 px-3 py-2 text-xs text-stone-200 shadow-lg backdrop-blur font-mono">
                            <Terminal className="w-3.5 h-3.5 text-orange-400" /> ~/carsai-lab
                          </div>
                        </Float>
                        <Float amp={9} dur={5.4} delay={0.8} rot={3} className="absolute top-1/3 lg:-right-4 xl:-right-6 min-[1400px]:-right-11">
                          <div className="flex items-center gap-2 rounded-xl bg-black/75 ring-1 ring-white/15 px-3 py-2 text-xs text-stone-200 shadow-lg backdrop-blur font-mono">
                            <Code2 className="w-3.5 h-3.5 text-rose-400" /> {'</>'}
                          </div>
                        </Float>
                        <Float amp={8} dur={6.2} delay={1.6} className="absolute -bottom-6 left-8">
                          <div className="flex items-center gap-2 rounded-xl bg-black/75 ring-1 ring-white/15 px-3 py-2 text-xs text-stone-200 shadow-lg backdrop-blur">
                            <GraduationCap className="w-3.5 h-3.5 text-orange-400" />
                          </div>
                        </Float>
                        <Float amp={6} dur={5.8} delay={2.2} rot={-3} className="absolute -bottom-9 right-12">
                          <div className="flex items-center gap-2 rounded-xl bg-black/75 ring-1 ring-white/15 px-3 py-2 text-xs text-stone-200 shadow-lg backdrop-blur">
                            <BookOpen className="w-3.5 h-3.5 text-rose-400" />
                          </div>
                        </Float>
                      </div>
                    </Tilt>
                  </div>
                </Scrub>
              </Perspective>
            </Reveal3D>
          </div>
        </div>
      </Scrub>
    </section>
  )
}
