// Carsai Academy — Últimos Posts do Blog (v3.1.0, acessível por teclado + 3D tilt)
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Reveal } from '@/components/lms/reveal'
import { B64Image } from '@/components/lms/shared'
import { Tilt3DCard } from '@/components/lms/scroll-3d-stage'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate } from '@/lib/client'
import type { Post } from '@/lib/types'

export function LatestPostsSection({
  posts,
}: {
  posts: (Post & { author_name?: string; comments_count?: number })[] | null
}) {
  const { t } = useI18n()
  const { navigate } = useApp()

  if (!posts || posts.length === 0) return null

  return (
    <section className="max-w-7xl mx-auto px-4 pb-16 carsai-pattern-bg carsai-stage-3d" data-testid="home-posts">
      <div className="flex items-end justify-between mb-8">
        <Reveal dir="right">
          <div>
            <span className="carsai-eyebrow">{t('h.postsSub')}</span>
            <h2 className="carsai-h2 carsai-display font-bold mt-1.5">{t('h.posts')}</h2>
            <div className="carsai-rule mt-3" aria-hidden />
          </div>
        </Reveal>
        <Button variant="ghost" onClick={() => navigate('blog')} className="gap-1.5 hidden sm:flex">
          {t('c.viewAll')} <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((p, i) => {
          const openPost = () => navigate(`post/${p.slug || p.id}`)
          return (
            <Reveal key={p.id} dir="up" delay={(i % 3) * 100} className="h-full [&>*]:h-full">
              <Tilt3DCard intensity={4} className="h-full rounded-xl">
                <Card
                  role="button"
                  tabIndex={0}
                  onClick={openPost}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      openPost()
                    }
                  }}
                  className="h-full cursor-pointer overflow-hidden py-0 carsai-card-lift hover:shadow-lg transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  data-testid="home-post-card"
                >
                  <div className="aspect-video overflow-hidden">
                    <B64Image
                      src={p.thumbnail_base64 || p.cover_base64}
                      alt={p.title}
                      seed={p.id}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-5">
                    <p className="text-xs text-muted-foreground">{p.author_name} · {fmtDate(p.created_at)}</p>
                    <h3 className="font-semibold mt-1.5 line-clamp-2 carsai-mt">{p.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1 carsai-mt">{p.excerpt}</p>
                  </CardContent>
                </Card>
              </Tilt3DCard>
            </Reveal>
          )
        })}
      </div>

      <Reveal dir="zoom" className="mt-8 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('blog')} className="gap-1.5 px-8"
          data-testid="home-more-posts">
          {t('h.morePosts')} <ArrowRight className="w-4 h-4" />
        </Button>
      </Reveal>
    </section>
  )
}
