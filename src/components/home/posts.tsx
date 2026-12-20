// Carsai LMS — v3.2: ARTIGOS — linhas editoriais.
//
// Cada artigo é uma LINHA editorial: data e autor numa etiqueta calma,
// título grande com sublinhado varrido, excerpt e a imagem pequena à
// direita. Fim do índice contornado (01/02…) — a ordem lê-se pela
// disposição, não por numeração decorativa. Hover acende o título.
'use client'
import React from 'react'
import { ArrowRight, CalendarDays } from 'lucide-react'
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
    <section className="bg-muted/25 py-16 sm:py-20" data-testid="home-posts" aria-labelledby="home-posts-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHead id="home-posts-title" title={t('h.posts')} allLabel={t('c.viewAll')} onAll={() => navigate('blog')} />
        <div className="mt-2">
          {posts.map((post, index) => (
            <Reveal3D key={post.id} preset="rise" delay={index * 45} once>
              <button onClick={() => navigate(`post/${post.slug || post.id}`)} data-testid="home-post-row"
                className="group grid w-full grid-cols-[1fr] items-center gap-x-5 gap-y-3 border-b border-border/70 py-6 text-left sm:grid-cols-[1fr_auto] sm:gap-x-8">
                <div className="min-w-0">
                  <p className="carsai-label flex items-center gap-2 text-sm">
                    <CalendarDays className="h-3.5 w-3.5 text-primary/70" aria-hidden />
                    {post.author_name} · {fmtDate(post.created_at)}
                  </p>
                  <h3 className="carsai-underline mt-1.5 line-clamp-2 text-lg font-semibold leading-snug tracking-tight sm:text-xl">{post.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted-foreground">{post.excerpt}</p>
                </div>
                {post.thumbnail_base64 || post.cover_base64 ? (
                  <div className="hidden w-36 shrink-0 overflow-hidden rounded-xl sm:block">
                    <B64Image src={post.thumbnail_base64 || post.cover_base64} alt={post.title} seed={post.id}
                      className="aspect-[16/10] h-full w-full object-cover transition-transform duration-300 [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.04]" />
                  </div>
                ) : (
                  <ArrowRight className="hidden h-5 w-5 shrink-0 text-muted-foreground/40 transition-all duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-1 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary sm:block" aria-hidden />
                )}
              </button>
            </Reveal3D>
          ))}
        </div>
        <div className="mt-6 flex justify-center sm:hidden">
          <Button variant="outline" onClick={() => navigate('blog')} className="gap-2 px-7" data-testid="home-more-posts">
            {t('h.morePosts')} <span aria-hidden className="text-primary">→</span>
          </Button>
        </div>
      </div>
    </section>
  )
}
