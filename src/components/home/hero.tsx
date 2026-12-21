// Carsai LMS — HERÓI · Sistema «SELO & ARCO» (novo, escrito do zero)
//
// O herói é um PORTAL: à esquerda, a folha de rosto editorial (sobretítulo
// com selo, título serif gigante com grifo vermelho, CTAs em pílulas);
// à direita, um nicho em ARCO sobre tinta com a marca num selo e fichas
// flutuantes de educação. Sem three.js, sem imagens externas — composição
// pura em CSS/SVG, leve no telemóvel (o nicho simplifica em ecrãs pequenos).
'use client'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Award, GraduationCap, Layers, Smartphone } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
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
  const dashKey = profile?.role === 'admin' ? 'h.goDashAdmin' : profile?.role === 'instructor' ? 'h.goDashInstructor' : 'h.goDashStudent'

  useEffect(() => {
    const id = window.setTimeout(() => setWebSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <section className="carsai-hero relative isolate flex flex-col overflow-hidden" aria-labelledby="home-hero-title">
      {/* arcos decorativos de fundo — decorativos, pointer-events none */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="carsai-swoosh -right-24 -top-28 h-96 w-96" />
        <span className="carsai-swoosh carsai-swoosh-2 -left-28 bottom-24 h-80 w-80" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-14 sm:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* ── folha de rosto ── */}
          <div className="lg:col-span-7">
            <Reveal3D preset="rise" delay={30}>
              <p className="eyebrow text-sm" data-testid="hero-eyebrow">
                {t('h.eyebrow')}
              </p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={80}>
              <h1 id="home-hero-title" className="carsai-h1-hero mt-5 max-w-[16ch]" data-testid="hero-highlight">
                {t('h.title')}
              </h1>
            </Reveal3D>
            <Reveal3D preset="rise" delay={130}>
              <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg sm:leading-9">{t('h.sub')}</p>
            </Reveal3D>
            <Reveal3D preset="rise" delay={180}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => navigate('courses')} className="gap-2 rounded-full text-base" data-testid="hero-courses">
                  {t('h.cta1')} <ArrowRight className="h-4 w-4" />
                </Button>
                {profile ? (
                  <Button size="lg" variant="outline" onClick={() => navigateToArea(profile.role)} data-testid="hero-go-dashboard"
                    className="gap-2 rounded-full text-base">
                    <GraduationCap className="h-4 w-4" /> {t(dashKey)}
                  </Button>
                ) : (
                  <Button size="lg" variant="outline" onClick={() => useApp.getState().navigate('auth', { tab: 'register' })}
                    className="gap-2 rounded-full text-base">
                    <GraduationCap className="h-4 w-4" /> {t('h.cta2')}
                  </Button>
                )}
                {webSite && (
                  <Button size="lg" variant="ghost" onClick={() => router.push('/download-app')} data-testid="hero-appdl"
                    className="gap-2 rounded-full text-base text-muted-foreground hover:text-foreground">
                    <Smartphone className="h-4 w-4" /> {t('h.appBtn')}
                  </Button>
                )}
              </div>
            </Reveal3D>
          </div>

          {/* ── PORTAL: nicho em arco sobre tinta ── */}
          <Reveal3D preset="rise" delay={140} className="relative mx-auto w-full max-w-[26rem] lg:col-span-5" testid="hero-biglogo">
            <div className="carsai-stage relative overflow-hidden px-6 pb-8 pt-12">
              {/* a marca num selo */}
              <div className="relative z-10 mx-auto grid h-24 w-24 place-items-center rounded-full border-[3px] border-primary bg-transparent shadow-[0_0_0_8px_color-mix(in_oklab,var(--primary)_16%,transparent)]">
                <img src="/logo.png" alt="Carsai LMS" width={48} height={48} className="h-12 w-12 object-contain" />
              </div>
              <p className="font-display relative z-10 mt-5 text-center text-2xl font-bold tracking-tight text-[color:var(--ink-text)]">
                {t('h.title')}
              </p>
              {/* fichas flutuantes de educação (decorativas, sempre legíveis sobre tinta) */}
              <div className="relative z-10 mt-7 space-y-2.5">
                <div className="carsai-pill carsai-pill--dark carsai-breathe w-fit" style={{ animationDelay: '0.2s' }}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/90 text-primary-foreground"><Layers className="h-3 w-3" /></span>
                  <span className="font-medium">{t('h.statsCourses')}</span>
                </div>
                <div className="carsai-pill carsai-pill--dark carsai-breathe ml-6 w-fit" style={{ animationDelay: '0.8s' }}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/90 text-primary-foreground"><GraduationCap className="h-3 w-3" /></span>
                  <span className="font-medium">{t('h.statsStudents')}</span>
                </div>
                <div className="carsai-pill carsai-pill--dark carsai-breathe ml-2 w-fit" style={{ animationDelay: '1.4s' }}>
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/90 text-primary-foreground"><Award className="h-3 w-3" /></span>
                  <span className="font-medium">{t('h.statsCert')}</span>
                </div>
              </div>
            </div>
          </Reveal3D>
        </div>

        {/* ── base do herói: colaborações + versão ── */}
        <Reveal3D preset="rise" delay={240} className="pb-1 pt-10">
          <div className="flex items-center gap-5 border-t border-border pt-6">
            <span className="eyebrow shrink-0">{t('h.collabs')}</span>
            {collabs.length > 0 ? (
              <div className="min-w-0 flex-1">
                <LogoMarquee items={collabs} speedSec={36} testid="hero-collabs" staticBelow={6} />
              </div>
            ) : (
              <span className="flex-1 text-sm text-muted-foreground">{t('h.featured')} · {t('h.whyTitle')}</span>
            )}
            <span className="carsai-pill shrink-0 text-xs" data-testid="hero-version">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              v{APP_VERSION}
            </span>
          </div>
        </Reveal3D>
      </div>
    </section>
  )
}
