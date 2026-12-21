// Carsai LMS — v2.68 (W-3): FAQ completo e PESQUISÁVEL (/faq)
// 21 perguntas × 7 categorias (conta, cursos, pagamentos, certificados,
// comunidade, parceiros, técnica) × 8 idiomas — conteúdo em faq-data.ts.
// Pesquisa cliente (diacríticos ignorados) + filtros por categoria +
// acordeão com respostas — zero pedidos ao servidor (estático, rápido).
// v2.142 (AT): FAQPage JSON-LD (schema.org) injectado no <head> com o FAQ do
// idioma activo — respostas elegíveis para resultados ricos no Google.
// v3.2 «SELO & ARCO»: cabeçalho editorial centrado, acordeões rounded-2xl e
// categorias em pílulas — o balcão de perguntas da casa.
'use client'
import React, { useEffect, useMemo, useState } from 'react'
import { Search, HelpCircle, BookOpen, Wallet, Award, Users, Megaphone, Smartphone, MessageCircleQuestion } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { FAQ_ITEMS, FAQ_CATS, type FaqItem } from '@/lib/i18n/faq-data'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { cn } from '@/lib/utils'

// pesquisa sem acentos: "certificado" apanha "certificação", "verificación", …
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const CAT_ICON: Record<FaqItem['cat'], React.ComponentType<{ className?: string }>> = {
  account: HelpCircle, courses: BookOpen, payments: Wallet, certs: Award,
  community: Users, partner: Megaphone, tech: Smartphone,
}

export function FaqPage() {
  const { t, lang } = useI18n()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<'all' | FaqItem['cat']>('all')

  // v2.142 (AT): FAQPage JSON-LD — repõe/actualiza o <script> no <head> sempre
  // que o idioma muda; removido no unmount (o FAQ é uma vista SPA partilhada).
  useEffect(() => {
    const ID = 'ld-faqpage'
    const ld = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((it) => ({
        '@type': 'Question',
        name: it.q[lang] || it.q.pt,
        acceptedAnswer: { '@type': 'Answer', text: it.a[lang] || it.a.pt },
      })),
    }
    let el = document.getElementById(ID) as HTMLScriptElement | null
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = ID
      document.head.appendChild(el)
    }
    el.textContent = JSON.stringify(ld)
    return () => { el?.remove() }
  }, [lang])

  const items = useMemo(() => {
    const needle = norm(q.trim())
    return FAQ_ITEMS.filter((it) => (cat === 'all' || it.cat === cat))
      .filter((it) => {
        if (!needle) return true
        const blob = `${it.q[lang] || it.q.pt} ${it.a[lang] || it.a.pt}`
        return norm(blob).includes(needle)
      })
  }, [q, cat, lang])

  const counts = useMemo(() => {
    const m: Record<string, number> = {}
    for (const it of FAQ_ITEMS) m[it.cat] = (m[it.cat] || 0) + 1
    return m
  }, [])

  return (
    <div className="carsai-page-in max-w-3xl mx-auto px-4 py-12" data-testid="faq-page">
      {/* cabeçalho editorial centrado */}
      <div className="text-center max-w-xl mx-auto">
        <p className="eyebrow justify-center">Carsai LMS</p>
        <span className="seal-outline mx-auto mt-4 w-12 h-12">
          <MessageCircleQuestion className="w-6 h-6" />
        </span>
        <h1 className="carsai-h2 mt-4">{t('faq.title')}</h1>
        <p className="text-muted-foreground mt-2">{t('faq.sub')}</p>
      </div>

      {/* pesquisa */}
      <div className="relative mt-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={t('faq.search')}
          aria-label={t('faq.search')} data-testid="faq-search"
          className="w-full h-12 rounded-xl border bg-card pl-11 pr-4 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* categorias — pílulas */}
      <div className="flex flex-wrap gap-2 mt-4" role="tablist" aria-label={t('faq.cats')}>
        <button
          type="button" role="tab" aria-selected={cat === 'all'} onClick={() => setCat('all')}
          data-testid="faq-cat-all"
          className={cn('h-9 px-3.5 rounded-full text-xs font-medium border transition-colors',
            cat === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground hover:border-primary/40')}
        >
          {t('faq.all')} ({FAQ_ITEMS.length})
        </button>
        {FAQ_CATS.map(({ key }) => {
          const Icon = CAT_ICON[key]
          const on = cat === key
          return (
            <button
              key={key} type="button" role="tab" aria-selected={on} onClick={() => setCat(on ? 'all' : key)}
              data-testid={`faq-cat-${key}`}
              className={cn('h-9 px-3.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-colors',
                on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-muted-foreground hover:border-primary/40')}
            >
              <Icon className="w-3.5 h-3.5" /> {t(`faq.cat.${key}`)} ({counts[key] || 0})
            </button>
          )
        })}
      </div>

      {/* resultados */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 gap-3 text-muted-foreground text-center" data-testid="faq-empty">
          <span className="seal-outline w-14 h-14"><HelpCircle className="w-6 h-6" /></span>
          <p className="mt-1 text-sm">{t('faq.none')}</p>
          <p className="text-xs">{t('faq.noneHint')}</p>
        </div>
      ) : (
        <Accordion type="single" collapsible className="mt-6 space-y-2.5" data-testid="faq-list">
          {items.map((it) => (
            <AccordionItem key={it.id} value={it.id} className="carsai-surface border rounded-2xl px-4" data-testid={`faq-item-${it.id}`}>
              <AccordionTrigger className="text-sm font-medium text-left hover:no-underline py-4">
                {it.q[lang] || it.q.pt}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">
                {it.a[lang] || it.a.pt}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

      {/* CTA de apoio */}
      <div className="carsai-surface mt-10 p-5 text-center">
        <p className="eyebrow justify-center">{t('faq.moreT')}</p>
        <p className="text-sm text-muted-foreground mt-2">{t('faq.moreB')}</p>
      </div>
    </div>
  )
}
