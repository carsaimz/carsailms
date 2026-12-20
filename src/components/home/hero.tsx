// Carsai LMS — v3.2: HERÓI «VERMELHO & TINTA» — composição de catálogo.
//
// Cara NOVA: o herói deixa de ser um palco de luzes e passa a ser uma
// FOLHA DE ROSTO de catálogo — régua vermelha no topo (carsai-hero),
// pauta vertical discreta, título gigante à esquerda com filete de tinta,
// CTAs rectos; à direita o LOGOTIPO OFICIAL 3D sobre palco de TINTA
// (carsai-stage) com cartões de educação universal.
// Fundo sem blobs radiais e sem fluido — estrutura, não decoração.
// Telemóvel: cartão editorial com imagem real — 3D nenhum (regra).
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, GraduationCap, Smartphone } from 'lucide-react'
import { Reveal3D, Perspective, Tilt } from '@/components/motion'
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
    <section ref={heroRef} className="carsai-hero-full carsai-hero relative isolate flex flex-col overflow-hidden" aria-labelledby="home-hero-title">
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-14 sm:px-8 lg:py-16">
        {/* ── topo: marca + versão — linha de catálogo com fio ── */}
        <Reveal3D preset="drop" className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4" testid="hero-logo">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-[4px] bg-card ring-1 ring-border">
              <img src="/logo.png" alt="Carsai LMS" width={32} height={32} className="h-8 w-8 object-contain" />
            </div>
            <span className="carsai-label text-sm">Carsai LMS</span>
          </div>
          <span className="carsai-pill text-xs" data-testid="hero-version">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
            v{APP_VERSION}
          </span>
        </Reveal3D>

        {/* ── corpo: folha de rosto — título à esquerda, 3D à direita ── */}
        <div className="my-auto grid items-center gap-10 py-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal3D preset="rise" delay={50}>
              <p className="carsai-label flex items-center gap-3 text-sm" data-testid="hero-eyebrow">
                <span aria-hidden className="inline-block h-2.5 w-2.5 bg-primary" />
                {t('h.eyebrow')}
              </p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={100}>
              <h1 id="home-hero-title" className="carsai-h1-hero mt-5 max-w-[17ch] font-bold" data-testid="hero-highlight">
                {t('h.title')}
              </h1>
            </Reveal3D>
            <Reveal3D preset="rise" delay={150}>
              {/* filete de tinta — a régua do catálogo sob o título */}
              <div aria-hidden className="mt-7 flex items-center">
                <span className="h-[3px] w-14 bg-primary" />
                <span className="h-[3px] flex-1 max-w-[7rem] bg-foreground/80" />
              </div>
            </Reveal3D>
            <Reveal3D preset="rise" delay={190}>
              <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">{t('h.sub')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 rounded-[4px] text-base" data-testid="hero-courses">
                  {t('h.cta1')} <ArrowRight className="h-4 w-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard"
                    className="gap-2 rounded-[4px] text-base">
                    <GraduationCap className="h-4 w-4 text-primary" /> {t(dashKey)}
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}
                    className="gap-2 rounded-[4px] text-base">
                    <GraduationCap className="h-4 w-4 text-primary" /> {t('h.cta2')}
                  </Button>
                )}
                {webSite && (
                  <Button size="lg" variant="ghost" onClick={() => router.push('/download-app')} data-testid="hero-appdl"
                    className="gap-2 rounded-[4px] text-base text-muted-foreground hover:text-foreground">
                    <Smartphone className="h-4 w-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal3D>
          </div>

          {/* ── direita: logotipo oficial 3D sobre palco de TINTA ── */}
          <Reveal3D preset="zoom" delay={160} className="relative mx-auto w-full max-w-[28rem] lg:col-span-5" testid="hero-biglogo">
            <Perspective amount={1400}>
              <div aria-hidden className="absolute -inset-6 rounded-[4px] border border-primary/15" />
              <div className="carsai-stage relative overflow-hidden rounded-[6px] p-5 sm:p-7">
                {/* TELEMÓVEL/TABLET: cartão editorial leve — imagem estática,
                    zero 3D (regra: mobile minimalista). Some no desktop. */}
                <Tilt max={4} scale={1.004} glare={false} className="relative rounded-[4px] lg:hidden">
                  <div className="relative overflow-hidden rounded-[4px] border border-white/10 bg-black/30 p-2 shadow-xl">
                    <img src="/home/hero-stage.png" alt="Composição de aprendizagem — livros, cursos digitais e certificação na plataforma Carsai LMS" width={1024} height={1024}
                      className="aspect-square w-full rounded-[3px] object-cover" />
                    <div aria-hidden className="absolute inset-x-2 bottom-2 h-1/3 rounded-b-[3px] bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                      <div>
                        <span className="mb-2 block text-xs font-medium text-white/70">Carsai LMS</span>
                        <span className="text-lg font-semibold tracking-tight text-white sm:text-xl">{t('h.title')}</span>
                      </div>
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] bg-primary text-primary-foreground shadow-lg">
                        <GraduationCap className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                </Tilt>
                {/* DESKTOP: LOGOTIPO OFICIAL EM 3D — extrusão real no palco
                    escuro (gates aplicados dentro do Logo3D) */}
                <Logo3D sectionRef={heroRef} className="relative mx-auto h-[20rem] w-[16rem] xl:h-[23rem] xl:w-[18rem]" testid="hero-logo-3d" />
              </div>
            </Perspective>
          </Reveal3D>
        </div>

        {/* ── fundo do herói: colaborações + indicador de scroll ── */}
        <Reveal3D preset="rise" delay={260} className="pb-2">
          <div className="flex items-center gap-5 border-t border-border/70 pt-5">
            <span className="carsai-label flex shrink-0 items-center gap-2 text-sm">
              {t('h.collabs')}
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
