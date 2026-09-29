// Carsai LMS — v2.66: Páginas de documentação (/docs)
// Hub com 9 guias completos: pública (plataforma), estudante, formador,
// institucional, patrocinador, parceiro (anúncios), doações, ferramentas e
// funcionalidades — tudo o que a plataforma tem a oferecer, por audiência.
// Conteúdo por secções numeradas (padrão das páginas legais): chaves
// docs.<tab>.card / .cardd (hub) e docs.<tab>.tN / .bN (secções) ×8 línguas.
// Deep-link: /docs?tab=student — a sidebar mantém a navegação em qualquer tab.
'use client'
import React from 'react'
import {
  BookOpen, Globe2, GraduationCap, Presentation, Building2, HeartHandshake,
  Megaphone, Heart, Wrench, Sparkles, ArrowLeft, ArrowRight,
} from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const DOCS_TABS = [
  { key: 'platform', n: 3, Icon: Globe2, ring: 'bg-orange-500/10 text-orange-600' },
  { key: 'student', n: 4, Icon: GraduationCap, ring: 'bg-sky-500/10 text-sky-600' },
  { key: 'instructor', n: 4, Icon: Presentation, ring: 'bg-violet-500/10 text-violet-600' },
  { key: 'institutional', n: 3, Icon: Building2, ring: 'bg-emerald-500/10 text-emerald-600' },
  { key: 'sponsor', n: 3, Icon: HeartHandshake, ring: 'bg-rose-500/10 text-rose-600' },
  { key: 'partner', n: 4, Icon: Megaphone, ring: 'bg-amber-500/10 text-amber-600' },
  { key: 'donations', n: 3, Icon: Heart, ring: 'bg-red-500/10 text-red-600' },
  { key: 'tools', n: 3, Icon: Wrench, ring: 'bg-teal-500/10 text-teal-600' },
  { key: 'features', n: 4, Icon: Sparkles, ring: 'bg-indigo-500/10 text-indigo-600' },
] as const

export function DocsPage({ tab }: { tab?: string }) {
  const { t } = useI18n()
  const { navigate } = useApp()
  const active = DOCS_TABS.find((x) => x.key === tab)

  // ─── Sidebar (tabs) — reutilizada no hub e nas páginas ──
  const nav = (
    <nav className="space-y-1" aria-label={t('docs.title')} data-testid="docs-nav">
      {DOCS_TABS.map(({ key, Icon, ring }) => {
        const on = active?.key === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => navigate('docs', { tab: key })}
            data-testid={`docs-nav-${key}`}
            className={cn(
              'w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-left transition-colors',
              on ? 'bg-orange-500/10 text-orange-600 font-semibold' : 'text-muted-foreground hover:bg-secondary',
            )}
          >
            <span className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0', on ? 'bg-orange-500/15 text-orange-600' : ring)}>
              <Icon className="w-3.5 h-3.5" />
            </span>
            <span className="truncate">{t(`docs.${key}.card`)}</span>
          </button>
        )
      })}
    </nav>
  )

  // ─── Hub (/docs) ──
  if (!active) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12" data-testid="docs-hub">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">{t('docs.title')}</h1>
            <p className="text-muted-foreground mt-1">{t('docs.sub')}</p>
          </div>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DOCS_TABS.map(({ key, Icon, ring }) => (
            <button
              key={key}
              type="button"
              onClick={() => navigate('docs', { tab: key })}
              data-testid={`docs-card-${key}`}
              className="text-left rounded-2xl border bg-card p-4 hover:shadow-md hover:border-orange-500/40 transition-all group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', ring)}>
                  <Icon className="w-5 h-5" />
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="font-semibold text-sm mt-3">{t(`docs.${key}.card`)}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t(`docs.${key}.cardd`)}</p>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ─── Página de documentação (/docs?tab=X) ──
  const { key, n } = active
  return (
    <div className="max-w-6xl mx-auto px-4 py-12" data-testid={`docs-page-${key}`}>
      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* sidebar (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <Button variant="ghost" size="sm" className="mb-3 -ml-2" onClick={() => navigate('docs')} data-testid="docs-back">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('docs.hubBack')}
            </Button>
            {nav}
          </div>
        </aside>
        {/* conteúdo */}
        <div className="min-w-0">
          <div className="lg:hidden mb-5">{nav}</div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-orange-500/10 text-orange-600 flex items-center justify-center shrink-0">
              <active.Icon className="w-5 h-5" />
            </span>
            {t(`docs.${key}.card`)}
          </h1>
          <p className="text-muted-foreground mt-2">{t(`docs.${key}.cardd`)}</p>
          <div className="mt-8 space-y-7">
            {Array.from({ length: n }, (_, i) => i + 1).map((i) => (
              <section key={i} data-testid={`docs-${key}-sec-${i}`}>
                <h2 className="text-lg font-semibold flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-orange-500/10 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i}</span>
                  <span className="pt-0.5">{t(`docs.${key}.t${i}`)}</span>
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground mt-2.5">{t(`docs.${key}.b${i}`)}</p>
              </section>
            ))}
          </div>
          {/* ligação suave para a secção seguinte/em baixo */}
          <div className="mt-10 rounded-2xl border bg-secondary/40 p-5">
            <p className="font-semibold text-sm">{t('docs.moreT')}</p>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t('docs.moreB')}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Button variant="outline" size="sm" onClick={() => navigate('contact')}>{t('n.contact')}</Button>
              <Button variant="outline" size="sm" onClick={() => navigate('donate')}>{t('n.donate')}</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
