// Carsai Academy — Command Palette (⌘K / Ctrl+K): pesquisa global e navegação rápida
// v2.50 — Backlog: PESQUISA GLOBAL UNIFICADA — cursos + trilhas + posts + aulas
// (títulos + conteúdo via knowledge_chunks), tudo numa só caixa. Sem texto,
// mantém o comportamento antigo (páginas + últimos cursos publicados).
// v2.55 — Lote X-3: o ⌘K procura TAMBÉM dentro das notas do caderno do
// próprio utilizador (lesson_notes com filtro server-side user_id + ilike);
// salto directo para a aula da nota.
'use client'
import React, { useEffect, useState } from 'react'
import {
  BookOpen, Info, Mail, Award, Handshake, Heart, Wrench, Home, Search, Route, BookMarked,
  LayoutDashboard, LogIn, UserPlus, GraduationCap, MessageSquare, FileText, ScrollText, ArrowRight, Sparkles, Crown, Trophy, BadgeCheck,
  Loader2, Newspaper, PlayCircle, Notebook,
} from 'lucide-react'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command'
import { useApp } from '@/store/app'
import { useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'

interface GlobalResults {
  courses: { id: string; title: string; slug?: string | null; short_description?: string | null; is_free?: boolean; price?: number; level?: string }[]
  paths: { id: string; title: string; slug?: string | null; short_description?: string | null }[]
  posts: { id: string; title: string; slug?: string | null; excerpt?: string | null }[]
  lessons: { lesson_id: string | null; title: string; course_id: string | null; course_title: string; snippet: string }[]
}
// v2.55 — X-3: notas do caderno do utilizador (RLS: só as suas)
interface NoteHit { id: string; lesson_id: string; course_id: string; content: string; updated_at: string }
const EMPTY: GlobalResults = { courses: [], paths: [], posts: [], lessons: [] }

export function CommandPalette({ buttonless = false }: { buttonless?: boolean } = {}) {
  const { t } = useI18n()
  const navigate = useApp((s) => s.navigate)
  const profile = useApp((s) => s.profile)
  const [open, setOpen] = useState(false)
  const [courses, setCourses] = useState<CourseLite[]>([])
  // v2.50: pesquisa global (com debounce de 300 ms)
  const [q, setQ] = useState('')
  const [results, setResults] = useState<GlobalResults | null>(null)
  const [searching, setSearching] = useState(false)
  // v2.55 — X-3: resultados nas notas do utilizador
  const [notes, setNotes] = useState<NoteHit[]>([])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    // v2.14: abre por evento (botão de pesquisa na sidebar pública)
    const openByEvent = () => setOpen(true)
    document.addEventListener('keydown', down)
    window.addEventListener('carsai:open-search', openByEvent)
    return () => {
      document.removeEventListener('keydown', down)
      window.removeEventListener('carsai:open-search', openByEvent)
    }
  }, [])

  // carrega cursos publicados quando abre (banco real; falha silenciosa)
  useEffect(() => {
    if (!open || courses.length) return
    api.data<CourseLite[]>({ op: 'select', table: 'courses', filters: [{ op: 'eq', col: 'status', val: 'published' }], order: { col: 'created_at', ascending: false }, limit: 30 })
      .then((r) => setCourses(r.data || []))
      .catch(() => {})
  }, [open, courses.length])

  // v2.50: pesquisa global com debounce — cursos, trilhas, posts e aulas
  // (setState diferido dentro do timeout — evita renders em cascata no efeito)
  // v2.55 — X-3: em paralelo, notas do próprio utilizador (server força
  // user_id na tabela lesson_notes; falha é silenciosa)
  useEffect(() => {
    const term = q.trim()
    const id = setTimeout(() => {
      if (!open || term.length < 2) { setResults(null); setNotes([]); setSearching(false); return }
      setSearching(true)
      const globalQ = api.view<GlobalResults>('global_search', { q: term }).then((r) => r.data || EMPTY).catch(() => EMPTY)
      const notesQ = profile
        ? api.data<NoteHit[]>({ op: 'select', table: 'lesson_notes', filters: [{ op: 'ilike', col: 'content', val: `%${term}%` }], order: { col: 'updated_at', ascending: false }, limit: 6 }).then((r) => (r.data || []) as NoteHit[]).catch(() => [])
        : Promise.resolve([] as NoteHit[])
      Promise.all([globalQ, notesQ])
        .then(([g, n]) => { setResults(g); setNotes(n) })
        .finally(() => setSearching(false))
    }, term.length >= 2 ? 300 : 0)
    return () => clearTimeout(id)
  }, [q, open, profile])

  // fecha ao navegar (pushState interno, voltar/avançar do browser e links antigos #/)
  useEffect(() => {
    const close = () => setOpen(false)
    window.addEventListener('popstate', close)
    window.addEventListener('hashchange', close)
    window.addEventListener('carsai:navigate', close)
    return () => {
      window.removeEventListener('popstate', close)
      window.removeEventListener('hashchange', close)
      window.removeEventListener('carsai:navigate', close)
    }
  }, [])

  const go = (path: string, params?: Record<string, string>) => { setOpen(false); navigate(path, params) }
  const courseIcon = <BookOpen className="w-4 h-4 text-muted-foreground" />
  const hasResults = !!results && (results.courses.length > 0 || results.paths.length > 0 || results.posts.length > 0 || results.lessons.length > 0)

  const nav = [
    { key: 'n.home', path: 'home', Icon: Home },
    { key: 'n.courses', path: 'courses', Icon: BookOpen },
    { key: 'n.paths', path: 'paths', Icon: Route },
    { key: 'n.premium', path: 'premium', Icon: Crown },
    { key: 'n.ranking', path: 'ranking', Icon: Trophy },
    { key: 'n.verify', path: 'verify', Icon: BadgeCheck },
    { key: 'n.tools', path: 'tools', Icon: Wrench },
    { key: 'n.testimonials', path: 'testimonials', Icon: MessageSquare },
    { key: 'n.partners', path: 'partners', Icon: Handshake },
    { key: 'n.donate', path: 'donate', Icon: Heart },
    { key: 'n.blog', path: 'blog', Icon: FileText },
    { key: 'n.about', path: 'about', Icon: Info },
    { key: 'n.contact', path: 'contact', Icon: Mail },
    { key: 'n.terms', path: 'terms', Icon: ScrollText },
    { key: 'n.privacy', path: 'privacy', Icon: ScrollText },
  ]

  return (
    <>
      {!buttonless && (
        <>
          <button
            onClick={() => setOpen(true)}
            className="hidden md:flex items-center gap-2 rounded-lg border bg-secondary/40 px-3 py-1.5 text-xs text-muted-foreground hover:bg-secondary transition-colors"
            aria-label={t('cp.open')}
            data-testid="command-palette-btn"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{t('cp.search')}</span>
            <kbd className="pointer-events-none hidden lg:inline-flex h-4.5 select-none items-center gap-0.5 rounded border bg-background px-1 font-mono text-[10px] font-medium">⌘K</kbd>
          </button>
          <button onClick={() => setOpen(true)} className="md:hidden p-2" aria-label={t('cp.open')}>
            <Search className="w-5 h-5" />
          </button>
        </>
      )}

      <CommandDialog open={open} onOpenChange={setOpen}>
        {/* v2.50: caixa de pesquisa — controlada para disparar a pesquisa global */}
        <CommandInput placeholder={t('cp.placeholder')} value={q} onValueChange={setQ} data-testid="global-search-input" />
        <CommandList>
          <CommandEmpty>
            {q.trim().length >= 2 && !searching && !hasResults ? t('cp.noResults') : q.trim().length >= 2 && searching ? t('cp.searching') : t('cp.noResults')}
          </CommandEmpty>

          {/* ── resultados da pesquisa global (≥2 caracteres) ── */}
          {results?.courses && results.courses.length > 0 && (
            <CommandGroup heading={t('cp.courses')}>
              {results.courses.map((c) => (
                <CommandItem key={c.id} value={c.title} onSelect={() => go('course', { id: c.id })} className="gap-2" data-testid="gs-course">
                  {courseIcon}
                  <span className="truncate">{c.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{c.is_free ? t('co.free') : ''}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {results?.paths && results.paths.length > 0 && (
            <CommandGroup heading={t('cp.paths')}>
              {results.paths.map((p) => (
                <CommandItem key={p.id} value={p.title} onSelect={() => go('path', { id: p.id })} className="gap-2" data-testid="gs-path">
                  <Route className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate">{p.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {results?.lessons && results.lessons.length > 0 && (
            <CommandGroup heading={t('cp.lessons')}>
              {results.lessons.map((l, i) => (
                <CommandItem key={`${l.lesson_id}-${i}`} value={`${l.title} ${l.course_title}`} onSelect={() => l.lesson_id && l.course_id && profile && go('student/learn', { course: l.course_id, l: l.lesson_id })} className="gap-2" data-testid="gs-lesson">
                  <PlayCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{l.title}</span>
                    {l.snippet
                      ? <span className="block text-xs text-muted-foreground truncate">{l.snippet}</span>
                      : l.course_title && <span className="block text-xs text-muted-foreground truncate">{l.course_title}</span>}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {/* v2.55 — X-3: as MINHAS notas do caderno que contêm o termo */}
          {notes.length > 0 && (
            <CommandGroup heading={t('cp.notes')}>
              {notes.map((n) => {
                const idx = n.content.toLowerCase().indexOf(q.trim().toLowerCase())
                const start = Math.max(0, (idx < 0 ? 0 : idx) - 40)
                const snippet = `${start > 0 ? '…' : ''}${n.content.slice(start, start + 120).replace(/\s+/g, ' ').trim()}…`
                return (
                  <CommandItem key={n.id} value={snippet} onSelect={() => go('student/learn', { course: n.course_id, l: n.lesson_id })} className="gap-2" data-testid="gs-note">
                    <Notebook className="w-4 h-4 text-sky-500 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-muted-foreground truncate">{snippet}</span>
                    </span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          )}
          {results?.posts && results.posts.length > 0 && (
            <CommandGroup heading={t('cp.posts')}>
              {results.posts.map((p) => (
                <CommandItem key={p.id} value={p.title} onSelect={() => go('post', { id: p.id })} className="gap-2" data-testid="gs-post">
                  <Newspaper className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate">{p.title}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}

          {/* ── estado por omissão (sem pesquisa): cursos recentes + páginas ── */}
          {q.trim().length < 2 && courses.length > 0 && (
            <CommandGroup heading={t('cp.courses')}>
              {courses.slice(0, 10).map((c) => (
                <CommandItem key={c.id} value={c.title} onSelect={() => go('course', { id: c.id })} className="gap-2">
                  {courseIcon}
                  <span className="truncate">{c.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{c.is_free ? t('co.free') : `${c.discount_price ?? c.price} ${c.currency}`}</span>
                </CommandItem>
              ))}
              <CommandItem value={t('cp.allCourses')} onSelect={() => go('courses')} className="gap-2 text-primary">
                <ArrowRight className="w-4 h-4" /> {t('cp.allCourses')}
              </CommandItem>
            </CommandGroup>
          )}

          {q.trim().length >= 2 && searching && (
            <div className="py-3 text-center"><Loader2 className="w-4 h-4 animate-spin inline-block text-muted-foreground" /></div>
          )}

          {q.trim().length < 2 && (
            <>
              <CommandSeparator />
              <CommandGroup heading={t('cp.pages')}>
                {nav.map(({ key, path, Icon }) => (
                  <CommandItem key={path} value={`${t(key)} ${path}`} onSelect={() => go(path)} className="gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    {t(key)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          )}

          <CommandSeparator />
          <CommandGroup heading={t('cp.account')}>
            {/* v2.9: perguntar directamente ao CarsaiBot (abre o widget) */}
            <CommandItem value={`${t('cp.askBot')} CarsaiBot IA`} onSelect={() => { setOpen(false); window.dispatchEvent(new CustomEvent('carsai:open-chat')) }} className="gap-2 text-orange-600">
              <Sparkles className="w-4 h-4" /> {t('cp.askBot')}
            </CommandItem>
            {profile ? (
              <CommandItem value={t('n.dashboard')} onSelect={() => go(profile.role === 'admin' ? 'admin/dashboard' : profile.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard')} className="gap-2">
                <LayoutDashboard className="w-4 h-4 text-muted-foreground" /> {t('n.dashboard')}
              </CommandItem>
            ) : (
              <>
                <CommandItem value={t('c.login')} onSelect={() => go('auth', { tab: 'login' })} className="gap-2">
                  <LogIn className="w-4 h-4 text-muted-foreground" /> {t('c.login')}
                </CommandItem>
                <CommandItem value={t('c.register')} onSelect={() => go('auth', { tab: 'register' })} className="gap-2">
                  <UserPlus className="w-4 h-4 text-muted-foreground" /> {t('c.register')}
                </CommandItem>
              </>
            )}
            {profile?.role === 'student' && (
              <>
                <CommandItem value={t('n.myCourses')} onSelect={() => go('student/dashboard')} className="gap-2">
                  <GraduationCap className="w-4 h-4 text-muted-foreground" /> {t('n.myCourses')}
                </CommandItem>
                <CommandItem value={t('n.certificates')} onSelect={() => go('student/certificates')} className="gap-2">
                  <Award className="w-4 h-4 text-muted-foreground" /> {t('n.certificates')}
                </CommandItem>
                {/* v2.31: materiais */}
                <CommandItem value={t('mt.title')} onSelect={() => go('student/materials')} className="gap-2">
                  <BookMarked className="w-4 h-4 text-muted-foreground" /> {t('mt.title')}
                </CommandItem>
              </>
            )}
            {profile?.role === 'instructor' && (
              <>
                <CommandItem value={t('mt.title')} onSelect={() => go('instructor/materials')} className="gap-2">
                  <BookMarked className="w-4 h-4 text-muted-foreground" /> {t('mt.title')}
                </CommandItem>
                <CommandItem value={t('ky.title')} onSelect={() => go('instructor/verification')} className="gap-2">
                  <BadgeCheck className="w-4 h-4 text-muted-foreground" /> {t('ky.title')}
                </CommandItem>
              </>
            )}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  )
}

interface CourseLite { id: string; title: string; is_free: boolean; price: number; discount_price?: number | null; currency: string }
