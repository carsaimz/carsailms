// Carsai LMS — v3.1 (reestruturação): ÚLTIMOS POSTS — entrada 3D em escada
//
// Mesmos dados (blog_list, 3 mais recentes), mesma miniatura (thumbnail do
// editor); a entrada passa a Reveal3D com stagger — aparecem ao chegar ao
// ecrã e desfazem-se ao sair.
'use client'
import React from 'react'
import { ArrowRight } from 'lucide-react'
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
    <section className="max-w-7xl mx-auto px-4 pb-16 carsai-pattern-bg" data-testid="home-posts">
      <div className="flex items-end justify-between mb-8">
        <Reveal3D preset="right">
          <div>
            <span className="carsai-eyebrow">{t('h.postsSub')}</span>
            <h2 className="carsai-h2 carsai-display font-bold mt-1.5">{t('h.posts')}</h2>
            <div className="carsai-rule mt-3" aria-hidden />
          </div>
        </Reveal3D>
        <Button variant="ghost" onClick={() => navigate('blog')} className="gap-1.5 hidden sm:flex">
          {t('c.viewAll')} <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((p, i) => (
          <Reveal3D key={p.id} preset="rise" delay={(i % 3) * 110} className="h-full [&>*]:h-full">
            <Card className="cursor-pointer overflow-hidden py-0 carsai-card-lift hover:shadow-lg transition-shadow"
              onClick={() => navigate(`post/${p.slug || p.id}`)} data-testid="home-post-card">
              <div className="aspect-video overflow-hidden">
                {/* miniatura do post (thumbnail_base64, a que o editor grava) ou capa antiga */}
                <B64Image src={p.thumbnail_base64 || p.cover_base64} alt={p.title} seed={p.id} className="w-full h-full object-cover" />
              </div>
              <CardContent className="p-5">
                <p className="text-xs text-muted-foreground">{p.author_name} · {fmtDate(p.created_at)}</p>
                <h3 className="font-semibold mt-1.5 line-clamp-2 carsai-mt">{p.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1 carsai-mt">{p.excerpt}</p>
              </CardContent>
            </Card>
          </Reveal3D>
        ))}
      </div>
      {/* "ler mais" no telemóvel — mesmo padrão dos cursos em destaque */}
      <Reveal3D preset="zoom" className="mt-8 flex justify-center sm:hidden">
        <Button variant="outline" onClick={() => navigate('blog')} className="gap-1.5 px-8"
          data-testid="home-more-posts">
          {t('h.morePosts')} <ArrowRight className="w-4 h-4" />
        </Button>
      </Reveal3D>
    </section>
  )
}
