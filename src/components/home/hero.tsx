// Carsai LMS — home refresh: hero editorial com profundidade 3D contida.
// v3.1: no DESKTOP o palco passa a ser o LOGOTIPO OFICIAL em extrusão 3D
// (Logo3D) que gira seguindo o cursor do herói — pedido do dono. No telemóvel
// mantém-se o cartão editorial leve (imagem estática) — 3D nunca no mobile.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, BookOpen, Code2, GraduationCap, Smartphone, Terminal } from 'lucide-react'
import { FluidBackdrop } from '@/components/lms/fluid-backdrop'
import { Reveal3D, Scrub, Perspective, Tilt, Float } from '@/components/motion'
import { HeroScene } from './hero-scene'
import { Logo3D } from './logo-3d'
import { LogoMarquee, type BrandLogo } from '@/components/lms/logo-marquee'
import { isWebsite } from '@/lib/app-shell'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp, navigateToArea } from '@/store/app'

export function HomeHero({ collabs }: { collabs: BrandLogo[] }) {
  const { t } = useI18n()
  const { navigate, profile } = useApp()
  const router = useRouter()
  const [webSite, setWebSite] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const dashKey = profile?.role === 'admin' ? 'h.goDashAdmin' : profile?.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent'

  useEffect(() => {
    const id = window.setTimeout(() => setWebSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <section ref={heroRef} className="carsai-hero-full relative isolate overflow-hidden bg-stone-950 text-white flex items-center" aria-labelledby="home-hero-title">
      <FluidBackdrop tone="ember" />
      <div aria-hidden className="carsai-blueprint absolute inset-0 opacity-60" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_45%,color-mix(in_oklab,var(--primary)_24%,transparent),transparent_38%)]" />
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0 pointer-events-none" y={[0, 64]} opacity={[1, 0.38]}>
        <HeroScene sectionRef={heroRef} />
      </Scrub>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_.98fr] xl:gap-16">
          <div className="max-w-2xl">
            <Reveal3D preset="drop" className="flex items-center gap-3 mb-7" testid="hero-logo">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 ring-1 ring-white/15 shadow-xl shadow-black/20">
                <img src="/logo.png" alt="Carsai LMS" width={40} height={40} className="h-10 w-10 object-contain" />
              </div>
              {collabs.length > 0 && (
                <div className="min-w-0 border-l border-white/15 pl-4">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[.2em] text-white/55">{t('h.collabs')}</p>
                  <LogoMarquee items={collabs} dark speedSec={36} testid="hero-collabs" staticBelow={6} />
                </div>
              )}
            </Reveal3D>

            <Reveal3D preset="left" delay={60}>
              <span className="carsai-eyebrow text-white/80" data-testid="hero-eyebrow">{t('h.eyebrow')}</span>
            </Reveal3D>
            <Reveal3D preset="rise" delay={100}>
              <h1 id="home-hero-title" className="mt-5 max-w-[14ch] text-4xl font-semibold leading-[1.04] tracking-[-.045em] sm:text-5xl lg:text-6xl xl:text-7xl" data-testid="hero-highlight">
                {t('h.title')}
                <span aria-hidden className="mt-4 block h-1 w-16 rounded-full bg-primary" />
              </h1>
            </Reveal3D>
            <Reveal3D preset="rise" delay={140}>
              <p className="mt-6 max-w-xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8">{t('h.sub')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={190}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base shadow-lg shadow-primary/20" data-testid="hero-courses">
                  {t('h.cta1')} <ArrowRight className="h-4 w-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard"
                    className="gap-2 border-white/25 bg-white/[.04] text-base text-white hover:bg-white/10 hover:text-white">
                    {t(dashKey)} <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}
                    className="border-white/25 bg-white/[.04] text-base text-white hover:bg-white/10 hover:text-white">
                    {t('h.cta2')}
                  </Button>
                )}
                {webSite && (
                  <Button size="lg" variant="ghost" onClick={() => router.push('/download-app')} data-testid="hero-appdl"
                    className="gap-2 text-base text-white/75 hover:bg-white/10 hover:text-white">
                    <Smartphone className="h-4 w-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal3D>
            <Reveal3D preset="rise" delay={240}>
              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-white/55">
                <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" />{t('h.featured')}</span>
                <span className="hidden h-4 w-px bg-white/20 sm:block" aria-hidden />
                <span className="inline-flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" />{t('h.whyTitle')}</span>
              </div>
            </Reveal3D>
          </div>

          <Reveal3D preset="zoom" delay={180} className="relative mx-auto w-full max-w-[34rem]" testid="hero-biglogo">
            <Perspective amount={1400}>
              <Scrub refOverride={heroRef} metric="exit" rotY={[0, -9]} scale={[1, .94]} opacity={[1, .4]} className="relative">
                <div className="absolute -inset-8 rounded-[2.5rem] bg-primary/15 blur-3xl" aria-hidden />
                {/* TELEMÓVEL/TABLET: cartão editorial leve — imagem estática,
                    zero 3D (regra do dono: mobile minimalista). Some no desktop. */}
                <Tilt max={4.5} scale={1.006} glare={false} className="relative rounded-[2rem] lg:hidden">
                  <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/5 p-2 shadow-2xl shadow-black/50">
                    <img src="/home/hero-stage.png" alt="Livros, aprendizagem digital e programação numa composição para Carsai LMS" width={1024} height={1024}
                      className="aspect-square w-full rounded-[1.55rem] object-cover" />
                    <div aria-hidden className="absolute inset-x-2 bottom-2 h-1/3 rounded-b-[1.55rem] bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                      <div>
                        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Carsai LMS</span>
                        <span className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{t('h.title')}</span>
                      </div>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
                        <GraduationCap className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </Tilt>
                {/* DESKTOP: LOGOTIPO OFICIAL EM 3D — extrusão real (10 camadas
                    translateZ), gira seguindo o cursor do herói inteiro (contido,
                    12°), flutua idle e aterra com sombra no chão. O próprio
                    componente aplica os gates (rato fino ≥1024 + reduced-motion
                    + modo leve, ao vivo) e devolve NULO onde não deve existir. */}
                <Logo3D sectionRef={heroRef} className="mx-auto h-[24rem] w-[19rem] xl:h-[27rem] xl:w-[21.5rem]" testid="hero-logo-3d" />
                <Float amp={5} dur={6.2} className="absolute -left-3 top-[15%] sm:-left-7">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-stone-950/90 px-3 py-2.5 text-xs text-stone-200 shadow-xl backdrop-blur">
                    <Terminal className="h-4 w-4 text-primary" /><span className="font-mono">~/carsai-lab</span>
                  </div>
                </Float>
                <Float amp={6} dur={7.1} delay={.7} rot={2} className="absolute -right-2 top-[44%] sm:-right-7">
                  <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-stone-950/90 px-3 py-2.5 text-xs text-stone-200 shadow-xl backdrop-blur">
                    <Code2 className="h-4 w-4 text-primary" /><span className="font-mono">{'</>'}</span>
                  </div>
                </Float>
              </Scrub>
            </Perspective>
          </Reveal3D>
        </div>
      </div>
    </section>
  )
}
