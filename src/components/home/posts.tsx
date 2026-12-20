'use client'
import React from 'react'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate } from '@/lib/client'
import { B64Image } from '@/components/lms/shared'
import type { HomePost } from './types'

export function HomePosts({ posts }: { posts: HomePost[] }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  return (
    <section className="border-y bg-muted/25 py-16 sm:py-20" data-testid="home-posts" aria-labelledby="home-posts-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-8 flex items-end justify-between gap-4 sm:mb-10">
          <div>
            <span className="carsai-eyebrow">{t('h.postsSub')}</span>
            <h2 id="home-posts-title" className="carsai-h2 carsai-display mt-2 font-bold">{t('h.posts')}</h2>
            <div className="carsai-rule mt-3" aria-hidden />
          </div>
          <Button variant="ghost" onClick={() => navigate('blog')} className="hidden gap-2 sm:inline-flex">
            {t('c.viewAll')} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <Reveal3D key={post.id} preset="rise" delay={index * 55} once className="h-full [&>*]:h-full">
              <Card className="group h-full cursor-pointer overflow-hidden rounded-2xl border bg-card py-0 shadow-sm transition-shadow duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-lg"
                onClick={() => navigate(`post/${post.slug || post.id}`)} data-testid="home-post-card">
                <div className="aspect-[16/10] overflow-hidden bg-muted">
                  <B64Image src={post.thumbnail_base64 || post.cover_base64} alt={post.title} seed={post.id}
                    className="h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.025]" />
                </div>
                <CardContent className="p-5 sm:p-6">
                  <p className="flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />{post.author_name} · {fmtDate(post.created_at)}</p>
                  <h3 className="carsai-mt mt-3 line-clamp-2 text-lg font-semibold leading-snug tracking-tight">{post.title}</h3>
                  <p className="carsai-mt mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
                </CardContent>
              </Card>
            </Reveal3D>
          ))}
        </div>
        <div className="mt-7 flex justify-center sm:hidden">
          <Button variant="outline" onClick={() => navigate('blog')} className="gap-2 px-7" data-testid="home-more-posts">
            {t('h.morePosts')} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
