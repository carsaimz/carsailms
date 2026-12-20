// Carsai LMS — v3.2: HERÓI EDITORIAL (linguagem Console descartada).
//
// Composição (correção do dono: «profissional e avançado», «dignidade,
// não decoração», plataforma aberta a TODO tipo de curso):
//   • canvas claro e calmo (carsai-hero) — luzes suaves da própria paleta,
//     sem grelha de blueprint, sem tinta-de-console
//   • topo: marca + pílula de versão — texto normal, sem mono/caixa-alta
//   • corpo: título gigante ESTÁTICO (regra do dono), sub, CTAs; ícones
//     de educação (formatura) — nada de terminais ou símbolos de código
//   • direita: LOGOTIPO OFICIAL 3D no palco de vidro (carsai-stage) +
//     cartões flutuantes de EDUCAÇÃO UNIVERSAL (aula, certificado, turma)
//   • telemóvel: cartão editorial com imagem real — 3D nenhum (regra)
// Regras (DESIGN.md): h1 sem efeito de texto; zero hex novo; mobile leve;
// motion respeita gates; UMA entrada orquestrada (não efeitos dispersos).
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowDown, GraduationCap, Smartphone } from 'lucide-react'
import { FluidBackdrop } from '@/components/lms/fluid-backdrop'
import { Reveal3D, Scrub, Perspective, Tilt, Float } from '@/components/motion'
import { HeroScene } from './hero-scene'
import { Logo3D } from './logo-3d'
import { LogoMarquee, type BrandLogo } from '@/components/lms/logo-marquee'
import { isWebsite } from '@/lib/app-shell'
import { APP_VERSION } from '@/lib/version'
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
    <section ref={heroRef} className="carsai-hero-full carsai-hero carsai-ease relative isolate flex flex-col overflow-hidden" aria-labelledby="home-hero-title">
      <FluidBackdrop tone="ember" />
      {/* elementos de educação universal que seguem/afastam do cursor —
          só desktop, por baixo do conteúdo, pointer-events transparente */}
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0 pointer-events-none" y={[0, 64]} opacity={[1, 0.35]}>
        <HeroScene sectionRef={heroRef} />
      </Scrub>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-16 sm:px-8 lg:py-20">
        {/* ── topo: marca + versão (pílula calma) ── */}
        <Reveal3D preset="drop" className="flex flex-wrap items-center justify-between gap-4" testid="hero-logo">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-card ring-1 ring-border shadow-sm">
              <img src="/logo.png" alt="Carsai LMS" width={36} height={36} className="h-9 w-9 object-contain" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-foreground/80 hidden sm:block">Carsai LMS</span>
          </div>
          <span className="carsai-pill text-xs" data-testid="hero-version">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            v{APP_VERSION}
          </span>
        </Reveal3D>

        {/* ── corpo: split 12 colunas ── */}
        <div className="my-auto grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div className="lg:col-span-7">
            <Reveal3D preset="rise" delay={60}>
              <p className="carsai-label text-base sm:text-lg" data-testid="hero-eyebrow">{t('h.eyebrow')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={110}>
              <h1 id="home-hero-title" className="mt-4 max-w-[16ch] text-[clamp(2.5rem,6.8vw,4.6rem)] font-bold leading-[1.04] tracking-[-.045em]" data-testid="hero-highlight">
                {t('h.title')}
              </h1>
            </Reveal3D>
            <Reveal3D preset="rise" delay={160}>
              <div aria-hidden className="mt-6 h-[3px] w-16 rounded-full bg-gradient-to-r from-primary to-chart-1" />
            </Reveal3D>
            <Reveal3D preset="rise" delay={200}>
              <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{t('h.sub')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={250}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base shadow-lg shadow-primary/25" data-testid="hero-courses">
                  {t('h.cta1')} <ArrowRight className="h-4 w-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard"
                    className="gap-2 text-base">
                    <GraduationCap className="h-4 w-4 text-primary" /> {t(dashKey)}
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}
                    className="gap-2 text-base">
                    <GraduationCap className="h-4 w-4 text-primary" /> {t('h.cta2')}
                  </Button>
                )}
                {webSite && (
                  <Button size="lg" variant="ghost" onClick={() => router.push('/download-app')} data-testid="hero-appdl"
                    className="gap-2 text-base text-muted-foreground hover:text-foreground">
                    <Smartphone className="h-4 w-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal3D>
          </div>

          {/* ── direita: logotipo oficial 3D no palco + cartões de educação ── */}
          <Reveal3D preset="zoom" delay={180} className="relative mx-auto w-full max-w-[30rem] lg:col-span-5" testid="hero-biglogo">
            <Perspective amount={1400}>
              <Scrub refOverride={heroRef} metric="exit" rotY={[0, -9]} scale={[1, .94]} opacity={[1, .4]} className="relative">
                <div aria-hidden className="absolute -inset-10 rounded-[3rem] bg-primary/12 blur-3xl" />
                {/* palco de vidro — o pedestal que ancora o 3D */}
                <div className="carsai-stage relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
                  {/* TELEMÓVEL/TABLET: cartão editorial leve — imagem estática,
                      zero 3D (regra do dono: mobile minimalista). Some no desktop. */}
                  <Tilt max={4.5} scale={1.006} glare={false} className="relative rounded-2xl lg:hidden">
                    <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-xl">
                      <img src="/home/hero-stage.png" alt="Composição de aprendizagem — livros, cursos digitais e certificação na plataforma Carsai LMS" width={1024} height={1024}
                        className="aspect-square w-full rounded-xl object-cover" />
                      <div aria-hidden className="absolute inset-x-2 bottom-2 h-1/3 rounded-b-xl bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                        <div>
                          <span className="mb-2 block text-xs font-medium text-white/70">Carsai LMS</span>
                          <span className="text-lg font-semibold tracking-tight text-white sm:text-xl">{t('h.title')}</span>
                        </div>
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
                          <GraduationCap className="h-5 w-5" />
                        </span>
                      </div>
                    </div>
                  </Tilt>
                  {/* DESKTOP: LOGOTIPO OFICIAL EM 3D — extrusão real, gira
                      seguindo o cursor do herói (contido), flutua idle e
                      aterra com sombra. Gates aplicados dentro do Logo3D. */}
                  <Logo3D sectionRef={heroRef} className="relative mx-auto h-[21rem] w-[17rem] xl:h-[24rem] xl:w-[19rem]" testid="hero-logo-3d" />
                </div>
              </Scrub>
            </Perspective>
          </Reveal3D>
        </div>

        {/* ── fundo do herói: colaborações + indicador de scroll ── */}
        <Reveal3D preset="rise" delay={280} className="pb-2">
          <div className="flex items-center gap-5 border-t border-border/70 pt-5">
            <span className="carsai-label flex shrink-0 items-center gap-2 text-sm">
              <ArrowDown className="h-3.5 w-3.5 text-primary" /> {t('h.collabs')}
            </span>
            {collabs.length > 0 ? (
              <div className="min-w-0 flex-1">
                <LogoMarquee items={collabs} speedSec={36} testid="hero-collabs" staticBelow={6} />
              </div>
            ) : (
              <span className="carsai-label flex-1 text-sm">{t('h.featured')} · {t('h.whyTitle')}</span>
            )}
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
