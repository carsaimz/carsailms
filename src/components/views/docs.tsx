// Carsai LMS — v2.66/v2.67: Páginas de documentação (/docs)
// Hub com 10 guias completos: pública (plataforma), estudante, formador,
// institucional, patrocinador, parceiro (anúncios), doações, ferramentas,
// funcionalidades e GUia POR CURSO (v2.67 V-4 — gerado do catálogo) —
// tudo o que a plataforma tem a oferecer, por audiência.
// v2.67: corpos com várias linhas (\n) são renderizados como PASSOS
// numerados — tutoriais passo-a-passo em cada guia (pedido do produto:
// "tutoriais ou instruções para cada tipo de utilizador e área").
// v2.67 (V-5): TOUR GUIADO na primeira visita ao hub — 5 passos que
// realçam os cartões principais (guardado em localStorage).
// Conteúdo por secções numeradas: chaves docs.<tab>.card / .cardd (hub)
// e docs.<tab>.tN / .bN (secções) ×8 línguas. Deep-link: /docs?tab=student.
// v3.2 «SELO & ARCO»: hub em cartões com TOPO EM ARCO (a porta para cada guia),
// navegação lateral em cartão de papel e secções pautadas.
'use client'
import React, { useState, useEffect, useRef } from 'react'
import {
  BookOpen, Globe2, GraduationCap, Presentation, Building2, HeartHandshake,
  Megaphone, Heart, Wrench, Sparkles, Library, ArrowLeft, ArrowRight,
  Clock, Users, Award, Star, ChevronDown, Loader2, Search,
} from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api, fmtMoney } from '@/lib/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const DOCS_TABS = [
  // v2.68 (Lote W): guias aprofundadas — cada área agora com tutorial completo
  // (plataforma 12 · estudante 13 · formador 14 · institucional 8 ·
  // patrocinador 8 · parceiro 12 · doações 6 · ferramentas 10 ·
  // funcionalidades 12 · cursos 2) — 97 secções no total.
  // v3.2: tintas da casa (vermelhão, dourado, verde-floresta) em vez de arco-íris.
  { key: 'platform', n: 12, Icon: Globe2, ring: 'bg-[color:var(--primary)]/10 text-[color:var(--primary)]' },
  { key: 'student', n: 13, Icon: GraduationCap, ring: 'bg-[color:var(--gold)]/15 text-[color:var(--gold)]' },
  { key: 'instructor', n: 14, Icon: Presentation, ring: 'bg-[color:var(--forest)]/12 text-[color:var(--forest)]' },
  { key: 'institutional', n: 8, Icon: Building2, ring: 'bg-[color:var(--primary)]/10 text-[color:var(--primary)]' },
  { key: 'sponsor', n: 8, Icon: HeartHandshake, ring: 'bg-[color:var(--gold)]/15 text-[color:var(--gold)]' },
  { key: 'partner', n: 12, Icon: Megaphone, ring: 'bg-[color:var(--forest)]/12 text-[color:var(--forest)]' },
  { key: 'donations', n: 6, Icon: Heart, ring: 'bg-[color:var(--primary)]/10 text-[color:var(--primary)]' },
  { key: 'tools', n: 10, Icon: Wrench, ring: 'bg-[color:var(--gold)]/15 text-[color:var(--gold)]' },
  { key: 'features', n: 12, Icon: Sparkles, ring: 'bg-[color:var(--forest)]/12 text-[color:var(--forest)]' },
  { key: 'courses', n: 2, Icon: Library, ring: 'bg-[color:var(--primary)]/10 text-[color:var(--primary)]' },
] as const

// v2.67 (V-5): ordem do tour guiado — índices em DOCS_TABS
const TOUR_STEPS = [0, 1, 2, 5, 8]
const TOUR_KEY = 'docs_tour_done'

// v2.67 (V-4): curso do catálogo para o guia por curso
type CourseDoc = {
  id: string; title: string; short_description?: string | null
  description?: string | null; duration?: number | null; level?: string | null
  is_free?: boolean; price?: number | null; discount_price?: number | null; currency?: string | null
  total_students?: number; total_lessons?: number; rating?: number
  category_name?: string | null; instructor_name?: string | null
  created_at?: string | null
}

// v2.69 — X-2: pesquisa sem acentos (mesma técnica da FAQ)
const normText = (s: string) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// corpo com passos: uma linha = parágrafo; várias linhas = passos numerados
function DocsBody({ text }: { text: string }) {
  const lines = (text || '').split('\n').map((s) => s.trim()).filter(Boolean)
  if (lines.length <= 1) {
    return <p className="text-sm leading-relaxed text-muted-foreground mt-2.5">{text}</p>
  }
  return (
    <ol className="mt-2.5 space-y-1.5">
      {lines.map((l, i) => (
        <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
          <span className="w-5 h-5 rounded-full bg-[color:var(--primary)]/10 text-[color:var(--primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tnum">{i + 1}</span>
          <span>{l}</span>
        </li>
      ))}
    </ol>
  )
}

export function DocsPage({ tab }: { tab?: string }) {
  const { t, lang } = useI18n()
  const { navigate } = useApp()
  const active = DOCS_TABS.find((x) => x.key === tab)
  // v2.67 (V-5): tour guiado do hub
  const [tour, setTour] = useState(-1)
  // v2.69 — X-2: pesquisa no hub (títulos + corpos de TODAS as secções)
  const [q, setQ] = useState('')
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  // v2.69 — X-2: ao entrar numa página de guia, rola até à âncora pedida
  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => {
      try {
        const anchor = sessionStorage.getItem('docs_anchor')
        const hash = window.location.hash?.replace('#', '')
        const target = anchor || (hash && hash.startsWith('docs-sec-') ? hash : '')
        if (target) {
          document.getElementById(target)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
          sessionStorage.removeItem('docs_anchor')
          if (hash) history.replaceState(null, '', window.location.pathname)
        }
      } catch { /* sem storage */ }
    }, 60)
    return () => clearTimeout(id)
  }, [active])
  useEffect(() => {
    if (active) return
    // dentro de timeout: evita mismatch de hidratação e o lint de setState directo
    const id = setTimeout(() => {
      try { if (!localStorage.getItem(TOUR_KEY)) setTour(0) } catch { /* sem storage */ }
    }, 0)
    return () => clearTimeout(id)
  }, [active])
  useEffect(() => {
    if (tour < 0 || tour >= TOUR_STEPS.length) return
    cardRefs.current[TOUR_STEPS[tour]]?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [tour])
  const endTour = () => { setTour(-1); try { localStorage.setItem(TOUR_KEY, '1') } catch { /* sem storage */ } }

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
              on ? 'bg-[color:var(--primary)]/10 text-[color:var(--primary)] font-semibold' : 'text-muted-foreground hover:bg-secondary',
            )}
          >
            <span className={cn('w-7 h-7 rounded-full flex items-center justify-center shrink-0', on ? 'bg-[color:var(--primary)] text-[color:var(--primary-foreground)]' : ring)}>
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
    // v2.69 — X-2: resultados da pesquisa (gerados a partir do dicionário activo)
    const nq = normText(q.trim())
    const results: { key: string; i: number; title: string; snippet: string }[] = []
    if (nq.length >= 2) {
      for (const { key, n } of DOCS_TABS) {
        for (let i = 1; i <= n; i++) {
          const title = t(`docs.${key}.t${i}`)
          const body = t(`docs.${key}.b${i}`)
          const tHit = normText(title).includes(nq)
          const bIdx = normText(body).indexOf(nq)
          if (tHit || bIdx >= 0) {
            const plain = body.replace(/\n/g, ' · ')
            const snippet = bIdx >= 0 ? `${bIdx > 40 ? '…' : ''}${plain.slice(Math.max(0, bIdx - 40), bIdx + nq.length + 60)}…` : plain.slice(0, 140)
            results.push({ key, i, title, snippet: snippet || plain.slice(0, 140) })
          }
          if (results.length >= 40) break
        }
        if (results.length >= 40) break
      }
    }
    return (
      <div className="carsai-page-in max-w-6xl mx-auto px-4 py-12" data-testid="docs-hub">
        <div className="max-w-2xl">
          <p className="eyebrow">Carsai LMS</p>
          <h1 className="carsai-h2 mt-2 flex items-center gap-3">
            <span className="seal w-11 h-11 shrink-0"><BookOpen className="w-5.5 h-5.5" /></span>
            {t('docs.title')}
          </h1>
          <p className="text-muted-foreground mt-2">{t('docs.sub')}</p>
        </div>
        {/* v2.69 — X-2: pesquisa da documentação (títulos e corpos, sem acentos) */}
        <div className="mt-6 relative max-w-xl">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/60" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('docs.searchPh')}
            aria-label={t('docs.searchPh')}
            data-testid="docs-search"
            className="w-full rounded-xl border bg-card pl-10 pr-3 py-3 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
          />
        </div>
        {nq.length >= 2 && (
          <div className="mt-4 rounded-2xl border bg-card divide-y overflow-hidden" data-testid="docs-search-results">
            {results.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">{t('docs.searchEmpty')}</p>
            ) : results.map((r) => (
              <button
                key={`${r.key}-${r.i}`}
                type="button"
                onClick={() => {
                  try { sessionStorage.setItem('docs_anchor', `docs-sec-${r.key}-${r.i}`) } catch { /* sem storage */ }
                  navigate('docs', { tab: r.key })
                }}
                data-testid={`docs-search-hit-${r.key}-${r.i}`}
                className="w-full text-left p-3.5 hover:bg-secondary/60 transition-colors flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-[color:var(--primary)]/10 text-[color:var(--primary)] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tnum">{r.i}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{r.title}</span>
                  <span className="block text-xs text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">{r.snippet}</span>
                  <span className="eyebrow text-[10px] mt-1">{t(`docs.${r.key}.card`)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOCS_TABS.map(({ key, Icon, ring }, idx) => (
            <button
              key={key}
              ref={(el) => { cardRefs.current[idx] = el }}
              type="button"
              onClick={() => navigate('docs', { tab: key })}
              data-testid={`docs-card-${key}`}
              className={cn(
                'text-left arch-card p-5 pt-6 hover:-translate-y-0.5 hover:shadow-lg transition-all group carsai-card-lift',
                // v2.67 (V-5): destaque do passo actual do tour (destaque FUNCIONAL)
                tour >= 0 && TOUR_STEPS[tour] === idx && 'ring-2 ring-[color:var(--primary)] shadow-lg border-[color:var(--primary)]/50 scale-[1.02]',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={cn('w-9 h-9 rounded-full flex items-center justify-center shrink-0', ring)}>
                  <Icon className="w-5 h-5" />
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-[color:var(--primary)] group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="font-semibold text-sm mt-3">{t(`docs.${key}.card`)}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{t(`docs.${key}.cardd`)}</p>
            </button>
          ))}
        </div>
        {/* v2.67 (V-5): cartão flutuante do tour guiado */}
        {tour >= 0 && tour < TOUR_STEPS.length && (
          <div className="carsai-panel fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,26rem)] p-4" data-testid="docs-tour">
            <p className="eyebrow text-[10px]">
              {t('docs.tourStep').replace('{n}', String(tour + 1)).replace('{total}', String(TOUR_STEPS.length))}
            </p>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{t(`docs.tour${TOUR_STEPS[tour]}`)}</p>
            <div className="flex items-center justify-between mt-3">
              <Button variant="ghost" size="sm" className="rounded-full" onClick={endTour} data-testid="docs-tour-skip">{t('docs.tourSkip')}</Button>
              <Button size="sm" className="rounded-full" onClick={() => (tour + 1 >= TOUR_STEPS.length ? endTour() : setTour(tour + 1))} data-testid="docs-tour-next">
                {tour + 1 >= TOUR_STEPS.length ? t('docs.tourFinish') : t('docs.tourNext')}
              </Button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ─── Página de documentação (/docs?tab=X) ──
  const { key, n } = active
  return (
    <div className="carsai-page-in max-w-6xl mx-auto px-4 py-12" data-testid={`docs-page-${key}`}>
      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        {/* sidebar (desktop) — cartão de papel */}
        <aside className="hidden lg:block">
          <div className="paper-card sticky top-24 p-3">
            <Button variant="ghost" size="sm" className="mb-2 -ml-1 rounded-full" onClick={() => navigate('docs')} data-testid="docs-back">
              <ArrowLeft className="w-4 h-4 mr-1.5" /> {t('docs.hubBack')}
            </Button>
            {nav}
          </div>
        </aside>
        {/* conteúdo */}
        <div className="min-w-0">
          <div className="paper-card lg:hidden mb-5 p-3">{nav}</div>
          <p className="eyebrow">Carsai LMS · {t('docs.title')}</p>
          <h1 className="carsai-h2 mt-2 flex items-center gap-3">
            <span className="seal w-11 h-11 shrink-0">
              <active.Icon className="w-5 h-5" />
            </span>
            {t(`docs.${key}.card`)}
          </h1>
          <p className="text-muted-foreground mt-2">{t(`docs.${key}.cardd`)}</p>
          <div className="mt-8 space-y-8">
            {Array.from({ length: n }, (_, i) => i + 1).map((i) => (
              <section key={i} id={`docs-sec-${key}-${i}`} className="border-b pb-6 last:border-0" data-testid={`docs-${key}-sec-${i}`}>
                <h2 className="text-lg font-semibold flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[color:var(--primary)]/10 text-[color:var(--primary)] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tnum">{i}</span>
                  <span className="pt-0.5">{t(`docs.${key}.t${i}`)}</span>
                </h2>
                <DocsBody text={t(`docs.${key}.b${i}`)} />
              </section>
            ))}
          </div>
          {/* v2.67 (V-4): guia por curso — lista viva gerada do catálogo */}
          {key === 'courses' && <DocsCourseGuide />}
          {/* ligação suave para a secção seguinte/em baixo */}
          <div className="carsai-surface mt-10 p-5">
            <p className="eyebrow">{t('docs.moreT')}</p>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{t('docs.moreB')}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate('contact')}>{t('n.contact')}</Button>
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => navigate('donate')}>{t('n.donate')}</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── v2.67 (V-4): guia por curso — gerado do catálogo público ──
function DocsCourseGuide() {
  const { t, lang } = useI18n()
  const { navigate } = useApp()
  const [courses, setCourses] = useState<CourseDoc[] | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  useEffect(() => {
    api.view<CourseDoc[]>('courses_public').then((r) => setCourses(r.data || [])).catch(() => setCourses([]))
  }, [])
  if (courses === null) {
    return <div className="mt-8 flex items-center justify-center py-8 text-muted-foreground"><Loader2 className="w-5 h-5 animate-spin" /></div>
  }
  if (!courses.length) {
    return <p className="mt-8 text-sm text-muted-foreground" data-testid="docs-courses-empty">{t('docs.courses.empty')}</p>
  }
  const price = (c: CourseDoc) => {
    if (c.is_free) return t('co.free')
    const v = Number(c.discount_price ?? c.price ?? 0)
    return v > 0 ? fmtMoney(v, c.currency || 'MZN') : t('co.free')
  }
  return (
    <div className="mt-8 space-y-3" data-testid="docs-courses">
      {courses.map((c) => {
        const on = openId === c.id
        return (
          <div key={c.id} className="carsai-surface overflow-hidden" data-testid="docs-course-card">
            <button type="button" className="w-full text-left p-4 flex items-start gap-3" onClick={() => setOpenId(on ? null : c.id)} data-testid={`docs-course-toggle-${c.id}`}>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{c.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{c.short_description || c.description || ''}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px] text-muted-foreground">
                  {c.category_name && <Badge variant="secondary" className="text-[9px] rounded-full">{c.category_name}</Badge>}
                  <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" />{Number(c.duration || 0) > 0 ? `${c.duration}h` : '—'}</span>
                  <span className="inline-flex items-center gap-1"><BookOpen className="w-3 h-3" />{t('docs.courses.lessons').replace('{n}', String(c.total_lessons ?? 0))}</span>
                  <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" />{String(c.total_students ?? 0)}</span>
                  {typeof c.rating === 'number' && c.rating > 0 && <span className="inline-flex items-center gap-1"><Star className="w-3 h-3 text-[color:var(--gold)]" />{String(Math.round(c.rating * 10) / 10)}</span>}
                  <Badge variant="secondary" className="text-[9px] rounded-full">{price(c)}</Badge>
                  <Badge variant="secondary" className="text-[9px] rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"><Award className="w-2.5 h-2.5 mr-0.5" />{t('docs.courses.cert')}</Badge>
                </div>
              </div>
              <ChevronDown className={cn('w-4 h-4 text-muted-foreground shrink-0 transition-transform mt-1', on && 'rotate-180')} />
            </button>
            {on && (
              <div className="px-4 pb-4 border-t pt-3 bg-secondary/30" data-testid={`docs-course-detail-${c.id}`}>
                <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{c.description || c.short_description || '—'}</p>
                <div className="divide-y rounded-xl border bg-card mt-3 text-xs overflow-hidden">
                  <p className="flex items-center justify-between gap-3 px-3 py-1.5"><span className="text-muted-foreground">{t('docs.courses.instructor')}</span><b className="text-foreground truncate">{c.instructor_name || '—'}</b></p>
                  <p className="flex items-center justify-between gap-3 px-3 py-1.5"><span className="text-muted-foreground">{t('co.level')}</span><b className="text-foreground truncate">{c.level ? t(`lv.${c.level}`) : '—'}</b></p>
                  <p className="flex items-center justify-between gap-3 px-3 py-1.5"><span className="text-muted-foreground">{t('docs.courses.durationL')}</span><b className="text-foreground tnum">{Number(c.duration || 0) > 0 ? `${c.duration}h` : '—'}</b></p>
                  <p className="flex items-center justify-between gap-3 px-3 py-1.5"><span className="text-muted-foreground">{t('docs.courses.certL')}</span><b className="text-foreground">{t('docs.courses.certYes')}</b></p>
                </div>
                <Button size="sm" className="mt-3 rounded-full" onClick={() => navigate(`course/${c.id}`)} data-testid={`docs-course-open-${c.id}`}>
                  {t('docs.courses.open')} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
