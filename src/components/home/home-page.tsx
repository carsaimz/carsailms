// Carsai LMS — PÁGINA INICIAL · Sistema «SELO & ARCO» (novo)
// Nova RITMO da página: portal (herói) → anúncios → números em tinta →
// catálogo completo → pilares em arco → artigos → portal final de tinta →
// patrocinadores. Os dados continuam a carregar UMA vez aqui e descem por
// props; os pontos de anúncio (topo/fundo) preservados — monetização intacta.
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
      <div className="mx-auto max-w-7xl px-4"><AdSlot placement="home_top" className="mt-8" /></div>
      <div className="mx-auto max-w-7xl px-4"><ExternalAdSlot placement="home_top" /></div>
      <HomeStatsSection stats={stats} courses={courses || []} />
      <HomeFeatured courses={courses} />
      <HomeWhy />
      {posts && posts.length > 0 && <HomePosts posts={posts} />}
      <HomeCta />
      <div className="mx-auto max-w-7xl px-4 pb-10"><AdSlot placement="home_bottom" /></div>
      <div className="mx-auto max-w-7xl px-4 pb-10"><ExternalAdSlot placement="home_bottom" /></div>
      <SponsorsStrip />
    </div>
  )
}
