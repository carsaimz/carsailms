// Carsai Academy — Hero Section 3D Minimalista (v3.1.0)
// Mantém 100svh, FluidBackdrop, blueprint, swooshes, dança de fontes com guarda
// reduced-motion/lite (sem reflow contínuo), LogoMarquee e todos os data-testid.
'use client'
import React, { useEffect, useRef } from 'react'
import { ArrowRight, Smartphone, Code2, Terminal, Server, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FluidBackdrop } from '@/components/lms/fluid-backdrop'
import { Reveal } from '@/components/lms/reveal'
import { Magnetic } from '@/components/lms/magnetic'
import { LogoMarquee, type BrandLogo } from '@/components/lms/logo-marquee'
import { ScrollTransformLayer } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'
import { useApp, navigateToArea } from '@/store/app'

export function HeroSection({
  collabs,
  webSite,
  onDownloadApp,
}: {
  collabs: BrandLogo[]
  webSite: boolean
  onDownloadApp: () => void
}) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const highlightRef = useRef<HTMLSpanElement>(null)
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const heroSizerRef = useRef<HTMLSpanElement>(null)

  const dashKey = profile?.role === 'admin' ? 'h.goDashAdmin' : profile?.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent'

  // Rotação de frases completas com dança de fontes — respeita reduced-motion e html.lite
  // e memoriza a altura máxima por fonte/largura para evitar reflow contínuo.
  useEffect(() => {
    const el = highlightRef.current
    if (!el) return
    const reduced =
      document.documentElement.classList.contains('lite') ||
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
    if (reduced) return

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
    let pos = words[0].length
    let font = 0
    let timer = 0
    let flips = 0
    let cachedMax = 0

    const measure = () => {
      const sz = heroSizerRef.current
      const box = heroTitleRef.current
      if (!sz || !box) return
      let max = 0
      for (const w of words) {
        sz.textContent = w
        max = Math.max(max, sz.offsetHeight)
      }
      if (max > cachedMax) {
        cachedMax = max
        box.style.minHeight = `${max}px`
      }
    }

    const onResize = () => {
      cachedMax = 0
      measure()
    }
    window.addEventListener('resize', onResize, { passive: true })

    const setFont = (i: number) => {
      const ff = `'${fonts[i]}', ui-sans-serif, system-ui, sans-serif`
      el.style.fontFamily = ff
      if (heroSizerRef.current) heroSizerRef.current.style.fontFamily = ff
      if (cachedMax === 0) measure()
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
    measure()
    timer = window.setTimeout(hold, 1800)
    return () => {
      clearTimeout(timer)
      clearInterval(flips)
      window.removeEventListener('resize', onResize)
    }
  }, [t])

  return (
    <section className="carsai-hero-full relative overflow-hidden bg-stone-950 text-white flex items-center carsai-stage-3d">
      <FluidBackdrop tone="ember" />
      <div className="carsai-blueprint" aria-hidden />
      <div className="carsai-halo" aria-hidden />
      <div className="carsai-swoosh w-[30rem] h-[26rem] -top-32 -right-36" aria-hidden />
      <div className="carsai-swoosh carsai-swoosh-2 w-[38rem] h-[30rem] -bottom-40 -left-44" aria-hidden />

      <div className="max-w-7xl mx-auto px-4 py-20 md:py-24 relative w-full">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-14">
          {/* Coluna principal de texto e CTAs */}
          <div className="max-w-2xl flex-1 min-w-0 w-full">
            <Reveal dir="down" className="flex items-center gap-3 mb-4" testid="hero-logo">
              <div className="relative shrink-0">
                <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-br from-primary/50 via-chart-1/20 to-transparent blur-md" aria-hidden />
                <img src="/logo.png" alt="Carsai Academy" width={56} height={56}
                  className="relative w-14 h-14 rounded-2xl bg-black ring-1 ring-white/20 shadow-lg object-contain" />
              </div>
              <div className="h-9 w-px bg-gradient-to-b from-primary/80 to-transparent shrink-0" aria-hidden />
              {collabs.length > 0 && (
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-widest text-stone-400 mb-1.5">{t('h.collabs')}</p>
                  <LogoMarquee items={collabs} dark speedSec={30} testid="hero-collabs" staticBelow={6} />
                </div>
              )}
            </Reveal>

            <Reveal dir="left" delay={40}>
              <span className="carsai-eyebrow" data-testid="hero-eyebrow">{t('h.eyebrow')}</span>
            </Reveal>

            <Reveal dir="left" delay={60}>
              <h1 ref={heroTitleRef} className="carsai-h1-hero relative font-extrabold tracking-tight mt-5">
                <span
                  ref={highlightRef}
                  data-testid="hero-highlight"
                  className="bg-clip-text text-transparent"
                  /* v3.0.0: sem o rosa #fb7185 — duotone da marca (vermelho→azul),
                     mais contido e cinematográfico (menos cores brilhantes) */
                  style={{ backgroundImage: 'linear-gradient(100deg, var(--primary), var(--chart-1) 88%)' }}
                >
                  {t('h.title')}
                  <span
                    aria-hidden
                    className="carsai-caret"
                    data-testid="hero-caret"
                    style={{ background: 'linear-gradient(90deg, var(--chart-1), var(--primary))' }}
                  />
                </span>
                <span ref={heroSizerRef} aria-hidden className="absolute inset-x-0 top-0 invisible pointer-events-none select-none" />
              </h1>
            </Reveal>

            <Reveal dir="right" delay={70}>
              <p className="mt-5 text-lg text-stone-300 leading-relaxed max-w-xl">{t('h.sub')}</p>
            </Reveal>

            <Reveal dir="up" delay={80}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic>
                  <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base shadow-lg shadow-primary/25">
                    {t('h.cta1')} <ArrowRight className="w-4 h-4" />
                  </Button>
                </Magnetic>
                {profile ? (
                  <Magnetic>
                    <Button size="lg" variant="outline" className="text-base border-white/25 bg-white/5 text-white hover:bg-white/12 hover:text-white backdrop-blur-sm"
                      onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard">
                      {t(dashKey)} <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Magnetic>
                ) : (
                  <Magnetic>
                    <Button size="lg" variant="outline" className="text-base border-white/25 bg-white/5 text-white hover:bg-white/12 hover:text-white backdrop-blur-sm"
                      onClick={() => navigate('auth', { tab: 'register' })}>
                      {t('h.cta2')}
                    </Button>
                  </Magnetic>
                )}
                {webSite && (
                  <Button size="lg" variant="outline" className="text-base border-white/20 bg-transparent text-white/90 hover:bg-white/10 hover:text-white gap-2"
                    onClick={onDownloadApp} data-testid="hero-appdl">
                    <Smartphone className="w-4 h-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal>
          </div>

          {/* Palco 3D do herói — escultura real gerada + anéis orbitais + chips flutuantes que se separam no scroll */}
          <Reveal dir="zoom" delay={80} className="w-full max-w-sm lg:max-w-md xl:max-w-lg shrink-0" testid="hero-biglogo">
            <ScrollTransformLayer
              translateY={-42}
              rotateX={8}
              rotateY={-10}
              scaleFrom={0.96}
              scaleTo={1.04}
              className="carsai-hero-3d-wrap aspect-square flex items-center justify-center"
            >
              {/* Aura da primária */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-6 rounded-full"
                style={{
                  background: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--primary) 34%, transparent), transparent 68%)',
                }}
              />
              {/* Anéis orbitais 3D */}
              <span className="carsai-orbit-ring hidden lg:block" aria-hidden />
              <span className="carsai-orbit-ring carsai-orbit-ring-2 hidden lg:block" aria-hidden />

              {/* Escultura 3D principal (sem placeholder — render de estúdio oficial) */}
              <div className="carsai-float-3d relative w-full h-full flex items-center justify-center">
                <img
                  src="/brand/hero-3d-sculpture.jpg"
                  alt="Carsai Academy"
                  width={560}
                  height={560}
                  className="carsai-hero-3d-media carsai-kenburns w-full h-full object-contain select-none"
                />
              </div>

              {/* Chips 3D educativos/tech que se afastam e giram ao fazer scroll */}
              <ScrollTransformLayer
                translateX={-44}
                translateY={-38}
                rotateZ={-10}
                className="hidden sm:block absolute top-8 -left-2 xl:-left-8"
              >
                <div className="carsai-glass-chip px-3 py-1.5 text-xs font-mono">
                  <Code2 className="w-3.5 h-3.5 text-primary" aria-hidden />
                  <span>&lt;/&gt;</span>
                </div>
              </ScrollTransformLayer>

              <ScrollTransformLayer
                translateX={48}
                translateY={-28}
                rotateZ={12}
                className="hidden sm:block absolute top-14 -right-2 xl:-right-8"
              >
                <div className="carsai-glass-chip px-3 py-1.5 text-xs font-mono">
                  <GraduationCap className="w-3.5 h-3.5 text-chart-1" aria-hidden />
                  <span>{t('n.courses')}</span>
                </div>
              </ScrollTransformLayer>

              <ScrollTransformLayer
                translateX={-40}
                translateY={42}
                rotateZ={8}
                className="hidden sm:block absolute bottom-12 -left-1 xl:-left-6"
              >
                <div className="carsai-glass-chip px-3 py-1.5 text-xs font-mono">
                  <Terminal className="w-3.5 h-3.5 text-primary" aria-hidden />
                  <span>{t('n.lab')}</span>
                </div>
              </ScrollTransformLayer>

              <ScrollTransformLayer
                translateX={44}
                translateY={44}
                rotateZ={-9}
                className="hidden sm:block absolute bottom-10 -right-1 xl:-right-6"
              >
                <div className="carsai-glass-chip px-3 py-1.5 text-xs font-mono">
                  <Server className="w-3.5 h-3.5 text-chart-1" aria-hidden />
                  <span>{t('n.paths')}</span>
                </div>
              </ScrollTransformLayer>
            </ScrollTransformLayer>
          </Reveal>
        </div>
      </div>

      {/* Transição suave para a secção seguinte */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
        style={{ background: 'linear-gradient(to bottom, transparent, color-mix(in srgb, var(--background) 18%, transparent))' }}
      />
    </section>
  )
}
