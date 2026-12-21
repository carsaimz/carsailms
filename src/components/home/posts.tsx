// Carsai LMS — ARTIGOS · cartões editoriais (novo)
// Cada artigo é um cartão de papel com data em selo, título em serif com
// sublinhado varrido e excerpt — em grelha, em vez das linhas do design antigo.
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { Reveal3D } from '@/components/motion'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { fmtDate } from '@/lib/client'
import { B64Image } from '@/components/lms/shared'
import { SectionHead } from './section-head'
import type { HomePost } from './types'

export function HomePosts({ posts }: { posts: HomePost[] }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  return (
    <section className="py-16 sm:py-20" data-testid="home-posts" aria-labelledby="home-posts-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="home-posts-title" title={t('h.posts')} allLabel={t('c.viewAll')} onAll={() => navigate('blog')} />
        <div className="mt-9 grid gap-6 md:grid-cols-3">
          {posts.map((post, index) => (
            <Reveal3D key={post.id} preset="rise" delay={index * 60} once className="h-full [&>*]:h-full">
              <button onClick={() => navigate(`post/${post.slug || post.id}`)} data-testid="home-post-row"
                className="carsai-surface carsai-surface-hover group flex h-full w-full flex-col overflow-hidden text-left">
                {(post.thumbnail_base64 || post.cover_base64) && (
                  <div className="relative aspect-[16/8] overflow-hidden bg-muted">
                    <B64Image src={post.thumbnail_base64 || post.cover_base64} alt={post.title} seed={post.id}
                      className="h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <p className="eyebrow text-[11px]">{fmtDate(post.created_at)}</p>
                  <h3 className="carsai-underline mt-2 line-clamp-2 text-lg font-bold leading-snug tracking-tight">{post.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
                  <span className="mt-auto flex items-center gap-2 pt-4 text-sm font-medium text-primary">
                    {post.author_name}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1" aria-hidden />
                  </span>
                </div>
              </button>
            </Reveal3D>
          ))}
        </div>
        <div className="mt-8 flex justify-center sm:hidden">
          <Button variant="outline" onClick={() => navigate('blog')} className="gap-2 rounded-full px-7" data-testid="home-more-posts">
            {t('h.morePosts')} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
