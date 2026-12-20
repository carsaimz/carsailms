// Carsai LMS — v3.2: HERÓI REFEITO DO ZERO — linguagem «Console».
//
// Composição NOVA (design antigo descartado — pedido do dono):
//   • canvas de tinta-escuro com grelha de blueprint a fio (carsai-ink + carsai-gridline)
//   • topo: marca + chip mono de versão | fundo: faixa de colaborações em mono
//   • esquerda: kicker mono [ ], título gigante (estático — regra do dono),
//     sub, CTAs e o PAINEL DE TERMINAL (lição real, temático: programação)
//   • direita: LOGOTIPO OFICIAL 3D no dock de vidro (carsai-dock) + chips
//     flutuantes mono — o 3D que o dono pediu, contido e atrás de nada
//   • telemóvel: tudo estático e leve — 3D nenhum (regra do dono)
// Regras (DESIGN.md): h1 sem efeito de texto; zero hex novo (carsai-ink lê
// a primária por color-mix); mobile sem 3D; motion respeita gates.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, ArrowDown, GraduationCap, Smartphone, Terminal, Code2, Sparkles } from 'lucide-react'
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

/** Painel de terminal do herói — lição REAL do produto (temático: programação).
 *  Estático (frequência: visto muitas vezes → sem teatro de digitação;
 *  só o caret pisca, assinatura de aula em curso). */
function TerminalCard() {
  return (
    <div className="carsai-terminal relative max-w-lg overflow-hidden rounded-2xl" data-testid="hero-terminal">
      {/* barra da janela — três pontos de tráfego */}
      <div className="relative z-10 flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.65_0.2_25)]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.75_0.15_75)]" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.72_0.17_150)]" aria-hidden />
        <span className="ml-2 font-mono text-[11px] tracking-wider text-white/45">carsai://licao/01</span>
      </div>
      {/* corpo — snippet real de aula */}
      <div className="relative z-10 space-y-1.5 px-4 py-4 font-mono text-[12.5px] leading-relaxed sm:px-5">
        <p className="text-white/40">1 <span className="text-white/80">const</span> <span className="text-[oklch(0.82_0.14_40)]">aluno</span> = <span className="text-white/55">novo</span> <span className="text-[oklch(0.78_0.13_260)]">Estudante</span>()</p>
        <p className="text-white/40">2 <span className="text-[oklch(0.82_0.14_40)]">aluno</span>.<span className="text-white/80">inscrever</span>(<span className="text-[oklch(0.75_0.15_150)]">&quot;web-dev&quot;</span>)</p>
        <p className="text-white/40">3 <span className="text-white/80">await</span> <span className="text-[oklch(0.82_0.14_40)]">aluno</span>.<span className="text-white/80">concluir</span>(<span className="text-[oklch(0.78_0.13_75)]">&quot;html-basico&quot;</span>)</p>
        <p className="text-white/40">4 <span className="text-white/45">// ✓ certificado emitido</span></p>
        <p className="text-white/40">5 <span className="text-white/80">aluno</span>.<span className="text-white/80">nivel</span> <span className="text-white/55">=&gt;</span> <span className="text-[oklch(0.75_0.15_150)]">&quot;intermédio&quot;</span><span className="carsai-caret text-[oklch(0.82_0.14_40)]" aria-hidden /></p>
      </div>
    </div>
  )
}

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
    <section ref={heroRef} className="carsai-hero-full carsai-console carsai-ink relative isolate flex flex-col overflow-hidden text-white" aria-labelledby="home-hero-title">
      <FluidBackdrop tone="ember" />
      {/* grelha de blueprint a fio — assinatura Console */}
      <div aria-hidden className="carsai-gridline absolute inset-0" />
      <Scrub refOverride={heroRef} metric="exit" className="absolute inset-0 pointer-events-none" y={[0, 64]} opacity={[1, 0.35]}>
        <HeroScene sectionRef={heroRef} />
      </Scrub>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-16 sm:px-8 lg:py-20">
        {/* ── topo: marca + versão (mono) ── */}
        <Reveal3D preset="drop" className="flex flex-wrap items-center justify-between gap-4" testid="hero-logo">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 ring-1 ring-white/15">
              <img src="/logo.png" alt="Carsai LMS" width={36} height={36} className="h-9 w-9 object-contain" />
            </div>
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-white/55 hidden sm:block">Carsai LMS</span>
          </div>
          <span className="carsai-chip font-mono text-[11px]">
            <span className="h-1.5 w-1.5 rounded-full bg-[oklch(0.72_0.17_150)]" aria-hidden />
            v{APP_VERSION}
          </span>
        </Reveal3D>

        {/* ── corpo: split 12 colunas ── */}
        <div className="my-auto grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          <div className="lg:col-span-7">
            <Reveal3D preset="left" delay={60}>
              <span className="carsai-kicker carsai-kicker--dark font-mono text-[11px] sm:text-xs" data-testid="hero-eyebrow">{t('h.eyebrow')}</span>
            </Reveal3D>
            <Reveal3D preset="rise" delay={100}>
              <h1 id="home-hero-title" className="mt-6 max-w-[15ch] text-[clamp(2.6rem,7.2vw,4.9rem)] font-bold leading-[1.02] tracking-[-.05em]" data-testid="hero-highlight">
                {t('h.title')}
                <span aria-hidden className="mt-6 block h-[3px] w-20 rounded-full bg-gradient-to-r from-primary to-chart-1" />
              </h1>
            </Reveal3D>
            <Reveal3D preset="rise" delay={140}>
              <p className="mt-6 max-w-xl text-base leading-7 text-white/60 sm:text-lg sm:leading-8">{t('h.sub')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={190}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 text-base shadow-lg shadow-primary/25" data-testid="hero-courses">
                  {t('h.cta1')} <ArrowRight className="h-4 w-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard"
                    className="gap-2 border-white/20 bg-white/[.04] text-base text-white hover:bg-white/10 hover:text-white">
                    <Terminal className="h-4 w-4 text-primary" /> {t(dashKey)}
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}
                    className="gap-2 border-white/20 bg-white/[.04] text-base text-white hover:bg-white/10 hover:text-white">
                    <Terminal className="h-4 w-4 text-primary" /> {t('h.cta2')}
                  </Button>
                )}
                {webSite && (
                  <Button size="lg" variant="ghost" onClick={() => router.push('/download-app')} data-testid="hero-appdl"
                    className="gap-2 text-base text-white/60 hover:bg-white/10 hover:text-white">
                    <Smartphone className="h-4 w-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal3D>
            {/* painel de terminal — a lição real do produto */}
            <Reveal3D preset="rise" delay={240} className="mt-10 hidden sm:block">
              <TerminalCard />
            </Reveal3D>
          </div>

          {/* ── direita: logotipo oficial 3D no dock ── */}
          <Reveal3D preset="zoom" delay={180} className="relative mx-auto w-full max-w-[30rem] lg:col-span-5" testid="hero-biglogo">
            <Perspective amount={1400}>
              <Scrub refOverride={heroRef} metric="exit" rotY={[0, -9]} scale={[1, .94]} opacity={[1, .4]} className="relative">
                <div aria-hidden className="absolute -inset-10 rounded-[3rem] bg-primary/15 blur-3xl" />
                {/* dock de vidro — o pedestal que ancora o 3D */}
                <div className="carsai-dock relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
                  <div aria-hidden className="carsai-gridline absolute inset-0 opacity-60" />
                  {/* TELEMÓVEL/TABLET: cartão editorial leve — imagem estática,
                      zero 3D (regra do dono: mobile minimalista). Some no desktop. */}
                  <Tilt max={4.5} scale={1.006} glare={false} className="relative rounded-2xl lg:hidden">
                    <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-2 shadow-2xl shadow-black/50">
                      <img src="/home/hero-stage.png" alt="Livros, aprendizagem digital e programação numa composição para Carsai LMS" width={1024} height={1024}
                        className="aspect-square w-full rounded-xl object-cover" />
                      <div aria-hidden className="absolute inset-x-2 bottom-2 h-1/3 rounded-b-xl bg-gradient-to-t from-black/70 to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                        <div>
                          <span className="mb-2 block font-mono text-[10px] font-semibold uppercase tracking-[.2em] text-white/65">Carsai LMS</span>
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
                  {/* reflexo do dock */}
                  <div aria-hidden className="pointer-events-none absolute inset-x-10 -bottom-px h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                </div>
                {/* chips flutuantes mono — temáticos (lab + código) */}
                <Float amp={5} dur={6.2} className="absolute -left-3 top-[12%] sm:-left-6">
                  <div className="carsai-chip font-mono text-[11px] shadow-xl backdrop-blur">
                    <Terminal className="h-3.5 w-3.5 text-primary" /> ~/carsai-lab
                  </div>
                </Float>
                <Float amp={6} dur={7.1} delay={.7} rot={2} className="absolute -right-2 top-[46%] sm:-right-5">
                  <div className="carsai-chip font-mono text-[11px] shadow-xl backdrop-blur">
                    <Code2 className="h-3.5 w-3.5 text-primary" /> {'</>'}
                  </div>
                </Float>
                <Float amp={4} dur={5.6} delay={1.3} className="absolute -bottom-4 left-[18%] hidden sm:block">
                  <div className="carsai-chip font-mono text-[11px] shadow-xl backdrop-blur">
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> lvl&nbsp;↑
                  </div>
                </Float>
              </Scrub>
            </Perspective>
          </Reveal3D>
        </div>

        {/* ── fundo do herói: colaborações em mono + indicador de scroll ── */}
        <Reveal3D preset="rise" delay={280} className="pb-2">
          <div className="flex items-center gap-5 border-t border-white/10 pt-5">
            <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[.18em] text-white/45">
              <ArrowDown className="h-3.5 w-3.5 text-primary" /> {t('h.collabs')}
            </span>
            {collabs.length > 0 ? (
              <div className="min-w-0 flex-1">
                <LogoMarquee items={collabs} dark speedSec={36} testid="hero-collabs" staticBelow={6} />
              </div>
            ) : (
              <span className="flex-1 font-mono text-[11px] tracking-wider text-white/35">{t('h.featured')} · {t('h.whyTitle')}</span>
            )}
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
