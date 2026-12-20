// Carsai LMS — v3.1 (reestruturação): PÁGINA INICIAL — composição modular
//
// Nova ORDEM «VERMELHO & TINTA»: folha de rosto (herói) → banda de números
// → catálogo completo de cursos → manifesto do porquê → artigos → banda
// final de tinta → patrocinadores. Os dados continuam a carregar UMA vez
// aqui e descem por props; as marcas de anúncio ficam nos MESMOS pontos
// (topo e fundo) — regras de monetização intactas.
'use client'
import React, { useEffect, useState } from 'react'
import { AdSlot } from '@/components/lms/ad-slot'
import ExternalAdSlot from '@/components/lms/external-ad-slot'
import { api } from '@/lib/client'
import { fetchBrandLogos, type BrandLogo } from '@/components/lms/logo-marquee'
import { HomeHero } from './hero'
import { HomeStats as HomeStatsSection } from './stats'
import { HomeFeatured } from './featured'
import { HomePosts } from './posts'
import { HomeWhy } from './why'
import { HomeCta } from './cta'
import { SponsorsStrip } from './sponsors'
import type { CourseFull, HomePost, HomeStats } from './types'

export function HomePage() {
  const [courses, setCourses] = useState<CourseFull[] | null>(null)
  const [stats, setStats] = useState<HomeStats | null>(null)
  const [posts, setPosts] = useState<HomePost[] | null>(null)
  const [collabs, setCollabs] = useState<BrandLogo[]>([])

  useEffect(() => {
    api.view<CourseFull[]>('courses_public').then((r) => setCourses(r.data || [])).catch(() => setCourses([]))
    api.view<HomeStats>('public_stats').then((r) => setStats(r.data)).catch(() => setStats(null))
    api.view<HomePost[]>('blog_list')
      .then((r) => setPosts((r.data || []).slice(0, 3)))
      .catch(() => setPosts([]))
    fetchBrandLogos('collab').then(setCollabs).catch(() => setCollabs([]))
  }, [])

  return (
    <div className="bg-background">
      <HomeHero collabs={collabs} />
      {/* anúncios após o herói — mesmos pontos de sempre */}
      <div className="max-w-7xl mx-auto px-4"><AdSlot placement="home_top" className="mt-8" /></div>
      <div className="max-w-7xl mx-auto px-4"><ExternalAdSlot placement="home_top" /></div>
      {/* banda de números em tinta — vermelho & preto */}
      <HomeStatsSection stats={stats} courses={courses || []} />
      {/* catálogo completo — fim do carrossel de 3 */}
      <HomeFeatured courses={courses} />
      {posts && posts.length > 0 && <HomePosts posts={posts} />}
      <HomeWhy />
      <HomeCta />
      {/* anúncios no fundo da home + patrocinadores antes do rodapé */}
      <div className="max-w-7xl mx-auto px-4 pb-10"><AdSlot placement="home_bottom" /></div>
      <div className="max-w-7xl mx-auto px-4 pb-10"><ExternalAdSlot placement="home_bottom" /></div>
      <SponsorsStrip />
    </div>
  )
}
