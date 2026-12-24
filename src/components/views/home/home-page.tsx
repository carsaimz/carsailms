// Carsai Academy — Página inicial reestruturada, modular e 3D (v3.1.0)
'use client'
import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ScrollProgressRail, Scroll3DCompanions } from '@/components/lms/scroll-3d-stage'
import { fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot'
import { isWebsite } from '@/lib/app-shell'
import { api } from '@/lib/client'
import type { Course, Post } from '@/lib/types'
import { HeroSection } from './hero-section'
import { StatsBand } from './stats-band'
import { Ecosystem3DSection } from './ecosystem-3d'
import { FeaturedCoursesSection } from './featured-courses'
import { LatestPostsSection } from './latest-posts'
import { WhySection } from './why-section'
import { CtaBand } from './cta-band'
import { SponsorsStrip } from './sponsors-strip'

type CourseFull = Course & {
  instructor_name?: string; category_name?: string; total_students?: number
  total_lessons?: number; rating?: number; reviews_count?: number
}

export function HomePage() {
  const router = useRouter()
  const [courses, setCourses] = useState<CourseFull[] | null>(null)
  const [stats, setStats] = useState<{ published_courses: number; students: number; certificates: number } | null>(null)
  const [posts, setPosts] = useState<(Post & { author_name?: string; comments_count?: number })[] | null>(null)
  const [collabs, setCollabs] = useState<BrandLogo[]>([])
  const [webSite, setWebSite] = useState(false)

  useEffect(() => {
    const id = window.setTimeout(() => setWebSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    api.view<CourseFull[]>('courses_public').then((r) => setCourses(r.data || [])).catch(() => setCourses([]))
    api.view<{ published_courses: number; students: number; certificates: number }>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null))
    api.view<(Post & { author_name?: string; comments_count?: number })[]>('blog_list')
      .then((r) => setPosts((r.data || []).slice(0, 3)))
      .catch(() => setPosts([]))
    fetchBrandLogos('collab').then(setCollabs).catch(() => setCollabs([]))
  }, [])

  const goDownloads = useCallback(() => { router.push('/download-app') }, [router])
  const instructorsCount = new Set((courses || []).map((c) => c.instructor_name).filter(Boolean)).size

  return (
    <div className="relative">
      {/* Progresso hairline no topo + elementos 3D educativos/tech no scroll */}
      <ScrollProgressRail />
      <Scroll3DCompanions />

      {/* 1. Hero 100svh com escultura 3D e chips orbitais */}
      <HeroSection collabs={collabs} webSite={webSite} onDownloadApp={goDownloads} />

      {/* Anúncio topo (quando activo) */}
      <div className="max-w-7xl mx-auto px-4"><AdSlot placement="home_top" className="mt-8" /></div>
      <div className="max-w-7xl mx-auto px-4"><ExternalAdSlot placement="home_top" /></div>

      {/* 2. Estatísticas reais com inclinação 3D */}
      <StatsBand stats={stats} instructorsCount={instructorsCount} />

      {/* 3. Cursos em destaque */}
      <FeaturedCoursesSection courses={courses} />

      {/* 4. Ecossistema 3D (Desenvolvimento Web, Sistemas & Academia Digital) */}
      <Ecosystem3DSection />

      {/* 5. Últimos posts do blog */}
      <div className="pt-14">
        <LatestPostsSection posts={posts} />
      </div>

      {/* 6. Porquê o Carsai Academy? */}
      <WhySection />

      {/* 7. CTA final */}
      <CtaBand />

      {/* Anúncios de fundo + patrocinadores */}
      <div className="max-w-7xl mx-auto px-4 pb-10"><AdSlot placement="home_bottom" /></div>
      <div className="max-w-7xl mx-auto px-4 pb-10"><ExternalAdSlot placement="home_bottom" /></div>
      <SponsorsStrip />
    </div>
  )
}
