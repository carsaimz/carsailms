// Carsai LMS — Command Palette (⌘K / Ctrl+K): pesquisa global e navegação rápida
// Pesquisa cursos publicados (banco real) + navegação pelas páginas da plataforma.
'use client'
import React, { useEffect, useState } from 'react'
import {
  BookOpen, Info, Mail, Award, Handshake, Heart, Wrench, Home, Search, Route, BookMarked,
  LayoutDashboard, LogIn, UserPlus, GraduationCap, MessageSquare, FileText, ScrollText, ArrowRight, Sparkles, Crown, Trophy, BadgeCheck,
} from 'lucide-react'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from '@/components/ui/command'
import { useApp } from '@/store/app'
import { useI18n } from '@/lib/i18n'
import { api } from '@/lib/client'

interface CourseLite { id: string; title: string; is_free: boolean; price: number; discount_price?: number | null; currency: string }

export function CommandPalette({ buttonless = false }: { buttonless?: boolean } = {}) {
  const { t } = useI18n()
  const navigate = useApp((s) => s.navigate)
  const profile = useApp((s) => s.profile)
  const [open, setOpen] = useState(false)
  const [courses, setCourses] = useState<CourseLite[]>([])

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
        <CommandInput placeholder={t('cp.placeholder')} />
        <CommandList>
          <CommandEmpty>{t('cp.noResults')}</CommandEmpty>

          {courses.length > 0 && (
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

          <CommandSeparator />
          <CommandGroup heading={t('cp.pages')}>
            {nav.map(({ key, path, Icon }) => (
              <CommandItem key={path} value={`${t(key)} ${path}`} onSelect={() => go(path)} className="gap-2">
                <Icon className="w-4 h-4 text-muted-foreground" />
                {t(key)}
              </CommandItem>
            ))}
          </CommandGroup>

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
