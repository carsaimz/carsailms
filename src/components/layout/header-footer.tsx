// Carsai LMS — Chrome público · Sistema «SELO & ARCO» (front-end novo, escrito do zero)
// Anatomia inteiramente nova face a qualquer versão anterior:
//   · HEADER de dois pisos — faixa de TINTA no topo (lema + idioma + tema) e,
//     por baixo, a barra de papel com wordmark serif e navegação editorial.
//   · GAVETA pública agrupada em SECÇÕES (Explorar / Comunidade / Plataforma /
//     Legal) com CARTÃO DE MEMBRO — nada de lista única.
//   · RODAPÉ em tinta com DIVISÓRIA DE ARCOS (assinatura geométrica da casa;
//     nenhuma onda, nenhum degradê) + colunas com sobretítulos.
// Toda a informação, rotas, testids e comportamentos da plataforma preservados.
'use client'
import React, { useState, useEffect } from 'react'
import {
  Menu, X, Bell, User, LogOut, LayoutDashboard, Search, FlaskConical, MessageSquare, Facebook, Instagram, Youtube, Github, Linkedin, Twitter,
  Home, BookOpen, Route, Crown, Wrench, MessageSquareQuote, Handshake, Heart, Info, Mail, ScrollText, ShieldCheck, Newspaper, GraduationCap, Trophy, BadgeCheck, MessageCircleQuestion, MessagesSquare, ChevronDown, Megaphone, Scale, Cookie, Phone, Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { ThemeToggle } from '@/components/theme-toggle'
import { CommandPalette } from '@/components/command-palette'
import { useI18n, LANGS } from '@/lib/i18n'
import { LangFlag } from '@/components/lms/lang-flag'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { isWebsite } from '@/lib/app-shell'
import { cn } from '@/lib/utils'
import { UserAvatar, TagChip } from '@/components/lms/shared'
import type { ShopItem } from '@/lib/types'

export function BrandMark({ variant = 'black', className = 'w-9 h-9' }: { variant?: 'black' | 'red'; className?: string }) {
  /** Marca oficial: prioridade ao logo personalizado do admin; preto no papel,
   *  vermelho sobre tinta (sempre legível nos dois modos). */
  const { settings } = useApp()
  const custom = settings.logo_base64 as string | null
  if (custom) return <img src={custom} alt="Carsai LMS" className={cn('object-contain', className)} />
  if (variant === 'red') return <img src="/logo.png" alt="Carsai LMS" className={cn('object-contain', className)} />
  return (
    <>
      <img src="/logo-black.png" alt="Carsai LMS" className={cn('object-contain dark:hidden', className)} />
      <img src="/logo.png" alt="Carsai LMS" className={cn('object-contain hidden dark:block', className)} />
    </>
  )
}

/** Wordmark da casa: marca dentro de um anel-selo + nome em serif editorial. */
export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useApp()
  const name = (settings.site_name as string) || 'Carsai LMS'
  const tagline = (settings.site_tagline as string) || ''
  return (
    <button
      onClick={() => useApp.getState().navigate('home')}
      className="group flex items-center gap-3 cursor-pointer text-left"
      aria-label={name}
    >
      <span className={cn('grid h-10 w-10 place-items-center rounded-full border-2 border-primary/70 bg-card transition-transform group-hover:scale-105', light && 'border-primary bg-transparent')}>
        <BrandMark variant={light ? 'red' : 'black'} className="h-6 w-6" />
      </span>
      <span className="leading-tight">
        <span className={cn('font-display block text-[1.05rem] font-bold tracking-tight', light ? 'text-[color:var(--ink-text)]' : '')}>{name}</span>
        {tagline ? <span className={cn('hidden text-[10.5px] sm:block', light ? 'text-[color:var(--ink-muted)]' : 'text-muted-foreground')}>{tagline}</span> : null}
      </span>
    </button>
  )
}

export function Header() {
  const { t, lang, setLang } = useI18n()
  const { profile, navigate, route, logout, cosmetics, settings } = useApp()
  const [open, setOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const frame = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_frame_id) as ShopItem | undefined
  const tag = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_tag_id) as ShopItem | undefined
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false

  const go = (path: string, params?: Record<string, string>) => { setOpen(false); navigate(path, params) }

  useEffect(() => {
    if (!profile) return
    let alive = true
    const load = async () => {
      try {
        const { data } = await api.view<{ read_at?: string | null; user_id?: string | null }[]>('notifications_for_me')
        if (alive) setNotifCount((data || []).filter((n) => !n.read_at && n.user_id).length)
      } catch { /* ignore */ }
    }
    load()
    const iv = setInterval(() => { if (!document.hidden) void load() }, 30000)
    return () => { alive = false; clearInterval(iv) }
  }, [profile])

  // gaveta aberta: bloqueia scroll + Escape fecha
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

  // ── navegação (mesma informação, nova organização editorial) ──
  const nav = [
    { key: 'n.home', path: 'home' },
    { key: 'n.courses', path: 'courses' },
    { key: 'n.paths', path: 'paths' },
    { key: 'n.premium', path: 'premium' },
    { key: 'n.ranking', path: 'ranking' },
  ]
  const moreNav = [
    { key: 'n.forum', path: 'forum', Icon: MessagesSquare },
    { key: 'n.verify', path: 'verify', Icon: BadgeCheck },
    { key: 'n.tools', path: 'tools', Icon: Wrench },
    { key: 'n.lab', path: 'lab', Icon: FlaskConical },
    { key: 'n.testimonials', path: 'testimonials', Icon: MessageSquareQuote },
    { key: 'n.partners', path: 'partners', Icon: Handshake },
    { key: 'n.donate', path: 'donate', Icon: Heart },
    { key: 'n.faq', path: 'faq', Icon: MessageCircleQuestion },
    { key: 'n.about', path: 'about', Icon: Info },
    { key: 'n.contact', path: 'contact', Icon: Mail },
  ]
  const moreActive = moreNav.some((n) => route.path === n.path)

  // gaveta: secções agrupadas (o mesmo conjunto de rotas, nova hierarquia)
  const drawerSections: { title: string; items: { key: string; path: string; Icon: React.ComponentType<{ className?: string }> }[] }[] = [
    {
      title: 'n.courses',
      items: [
        { key: 'n.home', path: 'home', Icon: Home },
        { key: 'n.courses', path: 'courses', Icon: BookOpen },
        { key: 'n.paths', path: 'paths', Icon: Route },
        { key: 'n.premium', path: 'premium', Icon: Crown },
        { key: 'n.ranking', path: 'ranking', Icon: Trophy },
        { key: 'n.blog', path: 'blog', Icon: Newspaper },
        { key: 'n.becomeInstructor', path: 'become-instructor', Icon: GraduationCap },
      ],
    },
    {
      title: 'navg.community',
      items: [
        { key: 'n.forum', path: 'forum', Icon: MessagesSquare },
        { key: 'n.testimonials', path: 'testimonials', Icon: MessageSquareQuote },
        { key: 'n.partners', path: 'partners', Icon: Handshake },
        { key: 'n.donate', path: 'donate', Icon: Heart },
        { key: 'n.tools', path: 'tools', Icon: Wrench },
        { key: 'n.lab', path: 'lab', Icon: FlaskConical },
      ],
    },
    {
      title: 'n.platform',
      items: [
        { key: 'n.verify', path: 'verify', Icon: BadgeCheck },
        { key: 'n.faq', path: 'faq', Icon: MessageCircleQuestion },
        { key: 'n.about', path: 'about', Icon: Info },
        { key: 'n.contact', path: 'contact', Icon: Mail },
      ],
    },
    {
      title: 'n.legal',
      items: [
        { key: 'n.terms', path: 'terms', Icon: ScrollText },
        { key: 'n.privacy', path: 'privacy', Icon: ShieldCheck },
        { key: 'n.dmca', path: 'dmca', Icon: Scale },
        { key: 'n.cookies', path: 'cookies', Icon: Cookie },
      ],
    },
  ]

  const dashPath = profile?.role === 'admin' ? 'admin/dashboard' : profile?.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard'
  const profilePath = profile?.role === 'admin' ? 'admin/profile' : profile?.role === 'instructor' ? 'instructor/profile' : 'student/profile'
  const notifPath = profile?.role === 'student' ? 'student/notifications' : 'admin/notifications'
  const tagline = (settings.site_tagline as string) || ''

  // ── CARTÃO DE MEMBRO (gaveta) ──
  const memberCard = profile ? (
    <div className="relative overflow-hidden rounded-2xl border border-primary/25 bg-card p-4 shadow-[var(--shadow-card)]">
      <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-primary" />
      <div className="flex items-center gap-3">
        <UserAvatar src={profile.avatar_base64} name={profile.full_name} className="h-11 w-11 text-sm" frame={frame || null} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold">{profile.full_name}</p>
            {isVip && <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span>}
          </div>
          <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
        </div>
      </div>
      {tag && <div className="mt-3"><TagChip tag={tag} /></div>}
      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <Button size="sm" variant="secondary" className="justify-start rounded-full" onClick={() => go(dashPath)}>
          <LayoutDashboard className="mr-1.5 h-3.5 w-3.5 shrink-0" /> <span className="truncate">{t('n.dashboard')}</span>
        </Button>
        <Button size="sm" variant="secondary" className="relative justify-start rounded-full" onClick={() => go(notifPath)}>
          <Bell className="mr-1.5 h-3.5 w-3.5 shrink-0" /> <span className="truncate">{t('n.notifications')}</span>
          {notifCount > 0 && <span className="absolute -top-1 right-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{notifCount > 9 ? '9+' : notifCount}</span>}
        </Button>
        <Button size="sm" variant="secondary" className="justify-start rounded-full" onClick={() => go(profilePath)}>
          <User className="mr-1.5 h-3.5 w-3.5 shrink-0" /> <span className="truncate">{t('n.profile')}</span>
        </Button>
        <Button size="sm" variant="secondary" className="justify-start rounded-full text-destructive hover:text-destructive" onClick={() => { setOpen(false); logout() }}>
          <LogOut className="mr-1.5 h-3.5 w-3.5 shrink-0" /> <span className="truncate">{t('c.logout')}</span>
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      <Button onClick={() => go('auth', { tab: 'login' })} className="rounded-full" data-testid="side-login">{t('c.login')}</Button>
      <Button variant="outline" onClick={() => go('auth', { tab: 'register' })} className="rounded-full" data-testid="side-register">{t('c.register')}</Button>
    </div>
  )

  // ── conteúdo da gaveta ──
  const drawer = (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b px-5 py-4">
        <Logo />
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label={t('c.close')}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="px-4 pt-4">
          <button
            onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent('carsai:open-search')) }}
            className="flex w-full items-center gap-2 rounded-full border bg-secondary/50 px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-secondary"
            data-testid="side-search"
          >
            <Search className="h-4 w-4" />
            {t('cp.search')}
            <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center rounded-md border bg-background px-1.5 font-mono text-[10px] font-medium">⌘K</kbd>
          </button>
        </div>

        <div className="px-4 pt-4">{memberCard}</div>

        <nav className="px-4 py-4" aria-label="Principal">
          {drawerSections.map((sec) => (
            <div key={sec.title} className="mb-4 last:mb-0">
              <p className="eyebrow mb-1.5 px-1">{t(sec.title)}</p>
              <div className="space-y-0.5">
                {sec.items.map((n) => (
                  <button key={n.path} onClick={() => go(n.path)}
                    className={cn('flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors',
                      route.path === n.path ? 'bg-primary/10 text-primary' : 'hover:bg-secondary')}
                    aria-current={route.path === n.path ? 'page' : undefined}>
                    <n.Icon className={cn('h-[17px] w-[17px] shrink-0', route.path === n.path ? 'text-primary' : 'text-muted-foreground')} />
                    <span className="truncate">{t(n.key)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {profile && (
            <button onClick={() => go('student/messages')}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-secondary">
              <MessageSquare className="h-[17px] w-[17px] shrink-0 text-muted-foreground" />
              <span className="truncate">{t('n.messages')}</span>
            </button>
          )}
        </nav>
      </div>

      <div className="shrink-0 space-y-3 border-t px-4 py-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{t('th.title')}</span>
          <ThemeToggle compact />
        </div>
        <div>
          <p className="mb-1.5 text-xs text-muted-foreground">{t('c.language')}</p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex w-full items-center gap-2 rounded-full border bg-secondary/50 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-secondary"
                data-testid="public-lang-btn"
                aria-label={t('c.language')}
              >
                <LangFlag code={lang} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                <span className="truncate">{LANGS.find((l) => l.code === lang)?.native || lang}</span>
                <ChevronDown className="ml-auto h-4 w-4 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 w-56 overflow-y-auto">
              {LANGS.map((l) => (
                <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)}
                  className={cn(lang === l.code && 'bg-secondary')}
                  data-testid={`public-lang-${l.code}`}>
                  <LangFlag code={l.code} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                  <span className="truncate">{l.native}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-center text-[10px] text-muted-foreground/70">Carsai LMS v3.0.0</p>
      </div>
    </div>
  )

  return (
    <>
      {/* PISO 1 — faixa de tinta com lema + ajustes (nova anatomia do cabeçalho) */}
      <div className="bg-[color:var(--ink)] pt-[env(safe-area-inset-top)] text-[color:var(--ink-text)]">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4">
          <p className="flex min-w-0 items-center gap-2 text-[11px] font-medium tracking-wide text-[color:var(--ink-muted)]">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
            <span className="truncate">{tagline || 'Carsai LMS'}</span>
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[color:var(--ink-muted)] transition-colors hover:text-[color:var(--ink-text)]" aria-label={t('c.language')}>
                  <LangFlag code={lang} className="h-3 w-4.5 rounded-[2px]" />
                  {lang}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 w-56 overflow-y-auto">
                {LANGS.map((l) => (
                  <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)} className={cn(lang === l.code && 'bg-secondary')}>
                    <LangFlag code={l.code} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                    <span className="truncate">{l.native}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* PISO 2 — barra de papel: wordmark serif + navegação editorial + CTA */}
      <header className="sticky top-0 z-50 border-b bg-background/90 pt-[max(0px,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-4 px-4">
          <Logo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            {nav.map((n) => (
              <button key={n.path} onClick={() => go(n.path)}
                data-active={route.path === n.path}
                className={cn('carsai-navlink rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:bg-secondary',
                  route.path === n.path ? 'text-primary' : 'text-foreground/80')}>
                {t(n.key)}
              </button>
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-active={moreActive}
                  className={cn('carsai-navlink inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium transition-colors hover:bg-secondary',
                    moreActive ? 'text-primary' : 'text-foreground/80')}
                  data-testid="public-more-btn">
                  {t('n.more')}
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-80 w-56 overflow-y-auto">
                {moreNav.map((n) => (
                  <DropdownMenuItem key={n.path} onClick={() => go(n.path)}
                    className={cn(route.path === n.path && 'bg-secondary')}
                    data-testid={`public-more-${n.path}`}>
                    <n.Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(n.key)}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="flex items-center gap-1.5">
            {/* pesquisa vive no ⌘K e na gaveta — barra limpa */}
            <CommandPalette buttonless />
            {profile ? (
              <Button size="sm" className="hidden rounded-full sm:inline-flex" onClick={() => go(dashPath)} data-testid="public-area-btn">
                <LayoutDashboard className="mr-1.5 h-3.5 w-3.5" /> {t('n.dashboard')}
              </Button>
            ) : (
              <Button size="sm" className="hidden rounded-full sm:inline-flex" onClick={() => go('auth', { tab: 'login' })} data-testid="header-login">
                {t('c.login')}
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open} aria-controls="public-sidebar" data-testid="public-menu-btn">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* overlay + gaveta (FORA do header: o backdrop-blur é containing block dos fixed descendentes) */}
      <div
        className={cn('fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 motion-reduce:transition-none', open ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="public-sidebar"
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open}
        data-testid="public-sidebar"
        className={cn('fixed inset-y-0 right-0 z-50 flex w-[23rem] max-w-[88vw] flex-col border-l bg-background shadow-2xl shadow-black/25 transition-transform duration-200 motion-reduce:transition-none pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]',
          open ? 'translate-x-0' : 'translate-x-full')}
      >
        {drawer}
      </aside>
    </>
  )
}

/** Redes sociais da marca (ícones). WhatsApp/TikTok/Telegram/Discord usam SVG próprio (não existem em lucide). */
export const SOCIAL_DEFAULTS: Record<string, string> = {
  facebook: 'https://facebook.com/carsaimz',
  instagram: 'https://instagram.com/carsaimz',
  youtube: 'https://youtube.com/@carsaimz',
  github: 'https://github.com/carsaimz',
  linkedin: 'https://linkedin.com/company/carsaimz',
  twitter: 'https://x.com/carsaimz',
  tiktok: 'https://tiktok.com/@carsaimz',
  telegram: 'https://t.me/carsaimz',
}
export const SOCIALS: { key: string; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'github', label: 'GitHub', Icon: Github },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
  { key: 'twitter', label: 'X (Twitter)', Icon: Twitter },
  {
    key: 'whatsapp', label: 'WhatsApp', Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
    ),
  },
  {
    key: 'tiktok', label: 'TikTok', Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>
    ),
  },
  {
    key: 'telegram', label: 'Telegram', Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
    ),
  },
  {
    key: 'discord', label: 'Discord', Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z"/></svg>
    ),
  },
]

// ─── AVISO GLOBAL (admin → site_banner_msg, com prazo e fecho por mensagem) ───
export function SiteBanner() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [dismissed, setDismissed] = useState<string | null>(null)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try { setDismissed(localStorage.getItem('carsai:banner-dismissed') || '') } catch { setDismissed('') }
    }, 0)
    return () => window.clearTimeout(id)
  }, [])
  const msg = String(settings.site_banner_msg || '').trim()
  const until = String(settings.site_banner_until || '').trim()
  const expired = until ? new Date(until).getTime() < Date.now() : false
  if (dismissed === null || !msg || expired || dismissed === msg) return null
  return (
    <div className="relative z-40 bg-primary text-primary-foreground" data-testid="site-banner" role="status">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 text-sm">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15" aria-hidden>
          <Megaphone className="h-3.5 w-3.5" />
        </span>
        <p className="min-w-0 flex-1 break-words">{msg}</p>
        <button
          onClick={() => { try { localStorage.setItem('carsai:banner-dismissed', msg) } catch { /* ignore */ }; setDismissed(msg) }}
          className="shrink-0 rounded-full p-1.5 transition-colors hover:bg-white/15" aria-label={t('c.close')} data-testid="site-banner-close">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

export function Footer() {
  const { t } = useI18n()
  const { navigate, settings } = useApp()
  const payments = (settings.payment_methods as { name: string }[]) || []
  // /press e /status são rotas reais do SITE — na app nativa/desktop abrem online
  const [onSite, setOnSite] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setOnSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])
  const siteBase = onSite ? '' : (process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app')
  const extProps = onSite ? {} : { target: '_blank', rel: 'noreferrer' as const }

  const FOOTER_CATS: { title: string; links: { label: string; to?: () => void; href?: string }[] }[] = [
    {
      title: t('n.courses'),
      links: [
        { label: t('co.browseTitle'), to: () => navigate('courses') },
        { label: t('n.becomeInstructor'), to: () => navigate('become-instructor') },
        { label: t('n.blog'), to: () => navigate('blog') },
      ],
    },
    {
      title: t('navg.community'),
      links: [
        { label: t('n.forum'), to: () => navigate('forum') },
        { label: t('n.testimonials'), to: () => navigate('testimonials') },
        { label: t('n.partners'), to: () => navigate('partners') },
        { label: t('n.donate'), to: () => navigate('donate') },
      ],
    },
    {
      title: t('n.platform'),
      links: [
        { label: t('docs.title'), to: () => navigate('docs') },
        { label: t('n.press'), href: `${siteBase}/press` },
        { label: t('n.status'), href: `${siteBase}/status` },
      ],
    },
    {
      title: t('n.support'),
      links: [
        { label: t('n.contact'), to: () => navigate('contact') },
        { label: t('n.terms'), to: () => navigate('terms') },
        { label: t('n.privacy'), to: () => navigate('privacy') },
        { label: t('n.dmca'), to: () => navigate('dmca') },
        { label: t('n.cookies'), to: () => navigate('cookies') },
      ],
    },
  ]

  return (
    // RODAPÉ SEMPRE EM TINTA (carsai-footer) — divisória de ARCOS no topo:
    // três portais desenhados a traço, a assinatura da casa em vez de ondas.
    <footer className="carsai-footer relative mt-auto overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 md:h-20" aria-hidden>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path fill="var(--background)" d="M0,0h1440v18c-90,52-210,62-360,40C930,36,810,20,720,20s-210,16-360,38C210,80,90,70,0,18Z" />
          <path fill="none" stroke="var(--primary)" strokeWidth="2" d="M240,64a84,84 0 0 1 168,0 M936,56a72,72 0 0 1 144,0" opacity="0.65" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-24 md:pt-28">
        {/* linha de identidade: wordmark serif grande + declaração + redes */}
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md space-y-5">
            <div className="flex items-center gap-3.5">
              <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-primary bg-transparent">
                <BrandMark variant="red" className="h-8 w-8" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-[color:var(--ink-text)]">{(settings.site_name as string) || 'Carsai LMS'}</p>
                <p className="text-xs text-[color:var(--ink-muted)]">{(settings.site_tagline as string) || ''}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[color:var(--ink-muted)]">{(settings.site_description as string) || t('f.desc')}</p>
            <div className="flex flex-wrap gap-1.5">
              {SOCIALS.map(({ key, label, Icon }) => {
                let url = (settings[key] as string | undefined) || SOCIAL_DEFAULTS[key]
                if (key === 'discord') url = (settings.discord_invite_url as string | undefined) || ''
                if (!url) return null
                if (key === 'whatsapp' && !url.startsWith('http')) url = `https://wa.me/${url.replace(/[^\d]/g, '')}`
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/12 bg-white/6 text-[color:var(--ink-muted)] transition-all hover:border-primary/50 hover:text-primary">
                    <Icon className="h-[17px] w-[17px]" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* colunas com sobretítulos vermelhos */}
          <div className="grid grid-cols-2 gap-x-10 gap-y-9 sm:grid-cols-4 md:w-[55%]">
            {FOOTER_CATS.map((cat) => (
              <div key={cat.title}>
                <h4 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">
                  <span aria-hidden className="h-0.5 w-3 rounded-full bg-primary" />
                  {cat.title}
                </h4>
                <ul className="space-y-2.5 text-sm">
                  {cat.links.map((l) => (
                    <li key={l.label}>
                      {l.href
                        ? <a className="carsai-underline cursor-pointer text-[color:var(--ink-muted)] transition-colors hover:text-[color:var(--ink-text)]" href={l.href} {...extProps}>{l.label}</a>
                        : <button className="carsai-underline text-left text-[color:var(--ink-muted)] transition-colors hover:text-[color:var(--ink-text)]" onClick={l.to}>{l.label}</button>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* banda de contacto + pagamentos */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-white/10 pt-9 md:grid-cols-2">
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('ad.contactInfo')}</h4>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="break-all text-[color:var(--ink-muted)]">{String(settings.contact_email || 'carsaimozambique@gmail.com')}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="text-[color:var(--ink-muted)]">{String(settings.contact_phone || '+258 84 000 0000')}</span>
              </p>
            </div>
          </div>
          <div>
            <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[color:var(--ink-muted)]">{t('ad.paymentMethods')}</h4>
            <div className="flex flex-wrap gap-2">
              {payments.map((p) => (
                <span key={p.name} className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-xs text-[color:var(--ink-muted)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />{p.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* barra final: © + versão + nota oficial */}
      <div className="border-t border-white/10">
        <div className="relative mx-auto max-w-7xl px-4 py-5">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-[color:var(--ink-muted)]">© {new Date().getFullYear()} {String(settings.site_name || 'Carsai LMS')}. {t('f.rights')}</p>
            <span className="carsai-pill carsai-pill--dark text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
              Carsai LMS v3.0.0
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[color:var(--ink-muted)] opacity-70 text-center sm:text-left">{t('f.projectNote')}</p>
        </div>
      </div>
    </footer>
  )
}
