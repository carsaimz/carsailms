// Carsai Academy — Cabeçalho e rodapé públicos
// v2.14/2.15: header minimalista (logo + navegação + menu) — avatar (agora com foto),
// pesquisa, tema, idiomas e notificações vivem na sidebar offcanvas pública (à direita).
// v2.25: sidebar com ícones em todas as opções + mais opções (termos/privacidade/versão).
'use client'
import React, { useState, useEffect, useRef } from 'react'
import {
  Menu, X, Bell, User, LogOut, LayoutDashboard, Search, FlaskConical, MessageSquare, Facebook, Instagram, Youtube, Github, Linkedin, Twitter,
  Home, BookOpen, Route, Crown, Wrench, MessageSquareQuote, Handshake, Heart, Info, Mail, ScrollText, ShieldCheck, Newspaper, GraduationCap, Trophy, BadgeCheck, MessageCircleQuestion, MessagesSquare, ChevronDown, Megaphone, Scale, Cookie, Phone,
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
  /** Logo oficial da marca: preto em fundos claros, vermelho em fundos escuros.
   *  Prioridade: logo personalizado do admin (logo_base64) → ficheiro de marca.
   *  No tema escuro usa sempre a versão vermelha (legível em fundos escuros).
   *  v2.170 (EN): limpo — sem sobreposições sazonais em cima do logo. */
  const { settings } = useApp()
  const custom = settings.logo_base64 as string | null
  if (custom) return <img src={custom} alt="Carsai Academy" className={cn('object-contain', className)} />
  if (variant === 'red') return <img src="/logo.png" alt="Carsai Academy" className={cn('object-contain', className)} />
  return (
    <>
      <img src="/logo-black.png" alt="Carsai Academy" className={cn('object-contain dark:hidden', className)} />
      <img src="/logo.png" alt="Carsai Academy" className={cn('object-contain hidden dark:block', className)} />
    </>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useApp()
  const name = (settings.site_name as string) || 'Carsai Academy'
  return (
    <button
      type="button"
      className="flex items-center gap-2.5 cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring rounded-lg"
      onClick={() => useApp.getState().navigate('home')}
    >
      <BrandMark variant={light ? 'red' : 'black'} className="h-9 w-auto" />
      <div className="leading-tight">
        <span className={cn('font-bold text-lg tracking-tight', light ? 'text-white' : '')}>{name}</span>
        <p className={cn('text-[10px] text-muted-foreground hidden sm:block')}>{(settings.site_tagline as string) || ''}</p>
      </div>
    </button>
  )
}

export function Header() {
  const { t, lang, setLang } = useI18n()
  const { profile, navigate, route, logout, cosmetics } = useApp()
  const [open, setOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const sidebarRef = useRef<HTMLElement>(null)
  // v2.18: moldura/tag equipada + VIP (loja)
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
    // v2.158 (DE): sem tick quando a página/app está escondida — poupa bateria e
    // dados no telemóvel; ao voltar ao foco o próximo intervalo refresca.
    const iv = setInterval(() => { if (!document.hidden) void load() }, 30000)
    return () => { alive = false; clearInterval(iv) }
  }, [profile])

  // offcanvas aberto: bloqueia scroll, focus management + Escape fecha
  useEffect(() => {
    const aside = sidebarRef.current
    if (aside) aside.inert = !open
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    const triggerBtn = menuBtnRef.current
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    const firstBtn = aside?.querySelector<HTMLElement>('button, a, [tabindex]:not([tabindex="-1"])')
    firstBtn?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      ;(triggerBtn || prevFocus)?.focus?.()
    }
  }, [open])

  // v2.25: ícones em todas as opções da sidebar + mais opções
  // v2.110.1: header desktop mais limpo (regra: «Diminua opções no header público
  // no modo desktop») — só os 5 essenciais ficam visíveis; as restantes 9 vivem
  // no menu «Mais» e continuam TODAS na sidebar offcanvas.
  const nav = [
    { key: 'n.home', path: 'home' },
    { key: 'n.courses', path: 'courses' },
    { key: 'n.paths', path: 'paths' },
    { key: 'n.premium', path: 'premium' },
    { key: 'n.ranking', path: 'ranking' },
  ]
  const moreNav = [
    // v2.91: fórum da comunidade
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
  const sideNav = [
    { key: 'n.home', path: 'home', Icon: Home },
    { key: 'n.courses', path: 'courses', Icon: BookOpen },
    { key: 'n.paths', path: 'paths', Icon: Route },
    { key: 'n.premium', path: 'premium', Icon: Crown },
    { key: 'n.ranking', path: 'ranking', Icon: Trophy },
    // v2.91: fórum da comunidade
    { key: 'n.forum', path: 'forum', Icon: MessagesSquare },
    { key: 'n.verify', path: 'verify', Icon: BadgeCheck },
    { key: 'n.tools', path: 'tools', Icon: Wrench },
    { key: 'n.lab', path: 'lab', Icon: FlaskConical },
    { key: 'n.testimonials', path: 'testimonials', Icon: MessageSquareQuote },
    { key: 'n.partners', path: 'partners', Icon: Handshake },
    { key: 'n.donate', path: 'donate', Icon: Heart },
    { key: 'n.blog', path: 'blog', Icon: Newspaper },
    { key: 'n.becomeInstructor', path: 'become-instructor', Icon: GraduationCap },
    { key: 'n.faq', path: 'faq', Icon: MessageCircleQuestion },
    { key: 'n.about', path: 'about', Icon: Info },
    { key: 'n.contact', path: 'contact', Icon: Mail },
    { key: 'n.terms', path: 'terms', Icon: ScrollText },
    { key: 'n.privacy', path: 'privacy', Icon: ShieldCheck },
    { key: 'n.dmca', path: 'dmca', Icon: Scale },
    { key: 'n.cookies', path: 'cookies', Icon: Cookie },
  ]

  const dashPath = profile?.role === 'admin' ? 'admin/dashboard' : profile?.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard'
  // v2.34: perfil por área
  const profilePath = profile?.role === 'admin' ? 'admin/profile' : profile?.role === 'instructor' ? 'instructor/profile' : 'student/profile'
  const notifPath = profile?.role === 'student' ? 'student/notifications' : 'admin/notifications'

  // ── bloco de conta (dentro da sidebar) ──
  const accountBlock = profile ? (
    <div>
      <div className="flex items-center gap-3">
        <UserAvatar src={profile.avatar_base64} name={profile.full_name} className="w-10 h-10 text-sm" frame={frame || null} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-sm truncate">{profile.full_name}</p>
            {isVip && <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span>}
          </div>
          <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
        </div>
      </div>
      {tag && <div className="mt-2"><TagChip tag={tag} /></div>}
      <div className="grid grid-cols-2 gap-2 mt-3">
        <Button size="sm" variant="outline" onClick={() => go(dashPath)} className="justify-start">
          <LayoutDashboard className="w-4 h-4 mr-1.5 shrink-0" /> <span className="truncate">{t('n.dashboard')}</span>
        </Button>
        <Button size="sm" variant="outline" onClick={() => go(notifPath)} className="justify-start relative">
          <Bell className="w-4 h-4 mr-1.5 shrink-0" /> <span className="truncate">{t('n.notifications')}</span>
          {notifCount > 0 && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold">{notifCount > 9 ? '9+' : notifCount}</span>}
        </Button>
        <Button size="sm" variant="outline" onClick={() => go(profilePath)} className="justify-start">
          <User className="w-4 h-4 mr-1.5 shrink-0" /> <span className="truncate">{t('n.profile')}</span>
        </Button>
        <Button size="sm" variant="outline" onClick={() => { setOpen(false); logout() }} className="justify-start text-rose-600 hover:text-rose-600">
          <LogOut className="w-4 h-4 mr-1.5 shrink-0" /> <span className="truncate">{t('c.logout')}</span>
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      <Button onClick={() => go('auth', { tab: 'login' })} data-testid="side-login">{t('c.login')}</Button>
      <Button variant="outline" onClick={() => go('auth', { tab: 'register' })} data-testid="side-register">{t('c.register')}</Button>
    </div>
  )

  // ── conteúdo da sidebar offcanvas pública ──
  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b flex items-center justify-between shrink-0">
        <BrandMark variant="black" className="h-8 w-auto" />
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label={t('c.close')}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {/* pesquisa (⌘K) */}
        <div className="px-4 pt-4">
          <button
            onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent('carsai:open-search')) }}
            className="w-full flex items-center gap-2 rounded-xl border bg-secondary/40 px-3.5 py-2.5 text-sm text-muted-foreground hover:bg-secondary transition-colors"
            data-testid="side-search"
          >
            <Search className="w-4 h-4" />
            {t('cp.search')}
            <kbd className="pointer-events-none ml-auto h-4.5 select-none inline-flex items-center gap-0.5 rounded border bg-background px-1 font-mono text-[10px] font-medium">⌘K</kbd>
          </button>
        </div>

        {/* conta */}
        <div className="px-4 py-4 border-b mt-4">
          {accountBlock}
        </div>

        {/* navegação do site */}
        <nav className="px-3 py-3 space-y-1" aria-label={t('navg.main')}>
          {sideNav.map((n) => (
            <button key={n.path} onClick={() => go(n.path)}
              className={cn('flex w-full items-center gap-3 text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:bg-secondary',
                route.path === n.path && 'bg-secondary text-primary')}
              aria-current={route.path === n.path ? 'page' : undefined}>
              <n.Icon className="w-[18px] h-[18px] shrink-0 text-muted-foreground" />
              <span className="truncate">{t(n.key)}</span>
            </button>
          ))}
          {profile && (
            <button onClick={() => go('student/messages')}
              className="flex w-full items-center gap-3 text-left px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-secondary">
              <MessageSquare className="w-[18px] h-[18px] shrink-0 text-muted-foreground" />
              <span className="truncate">{t('n.messages')}</span>
            </button>
          )}
        </nav>
      </div>

      {/* personalizar: tema + idiomas */}
      <div className="border-t px-4 py-3.5 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{t('th.title')}</span>
          <ThemeToggle compact />
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1.5">{t('c.language')}</p>
          {/* v2.109: DROPDOWN com o idioma activo + bandeira (pedido do produto:
              «ao invés de ter todos idiomas ali, vamos colocar dropdown
              (mostrando idioma ativo e sua bandeira)») — a grelha de 8 botões
              foi substituída por um selector compacto. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="w-full flex items-center gap-2 rounded-xl border bg-secondary/40 px-3 py-2.5 text-sm font-medium hover:bg-secondary transition-colors"
                data-testid="public-lang-btn"
                aria-label={t('c.language')}
              >
                <LangFlag code={lang} className="w-5 h-3.5 shrink-0 rounded-[2px]" />
                <span className="truncate">{LANGS.find((l) => l.code === lang)?.native || lang}</span>
                <ChevronDown className="w-4 h-4 ml-auto text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto w-56">
              {LANGS.map((l) => (
                <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)}
                  className={cn(lang === l.code && 'bg-secondary')}
                  data-testid={`public-lang-${l.code}`}>
                  <LangFlag code={l.code} className="w-5 h-3.5 shrink-0 rounded-[2px]" />
                  <span className="truncate">{l.native}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <p className="text-[10px] text-center text-muted-foreground/70">Carsai Academy v3.0.0</p>
      </div>
    </div>
  )

  return (
    <>
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        {/* hairline institucional da marca — ligado às variáveis do tema */}
        <div aria-hidden className="h-[2px] w-full bg-gradient-to-r from-primary via-chart-1 to-primary opacity-85" />
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Logo />

          <nav className="hidden lg:flex items-center gap-1" aria-label={t('navg.main')}>
            {nav.map((n) => (
              <button key={n.path} onClick={() => go(n.path)}
                data-active={route.path === n.path}
                className={cn('carsai-navlink px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-secondary',
                  route.path === n.path ? 'text-primary' : 'text-foreground/80')}>
                {t(n.key)}
              </button>
            ))}
            {/* v2.110.1: menu «Mais» agrupa as opções secundárias — header desktop enxuto */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-active={moreActive}
                  className={cn('carsai-navlink px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-secondary inline-flex items-center gap-1',
                    moreActive ? 'text-primary' : 'text-foreground/80')}
                  data-testid="public-more-btn">
                  {t('n.more')}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 max-h-80 overflow-y-auto">
                {moreNav.map((n) => (
                  <DropdownMenuItem key={n.path} onClick={() => go(n.path)}
                    className={cn(route.path === n.path && 'bg-secondary')}
                    data-testid={`public-more-${n.path}`}>
                    <n.Icon className="w-4 h-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{t(n.key)}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>

          <div className="flex items-center gap-1.5">
            {/* pesquisa vive no ⌘K e na sidebar — header limpo */}
            <CommandPalette buttonless />
            <Button ref={menuBtnRef} variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Menu" aria-expanded={open} aria-controls="public-sidebar-drawer" data-testid="public-menu-btn">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* overlay + sidebar offcanvas pública (direita) — FORA do <header>:
          o backdrop-blur do header torna-o containing block dos fixed descendentes */}
      <div
        className={cn('fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0 pointer-events-none')}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="public-sidebar-drawer"
        ref={sidebarRef}
        aria-label="Menu"
        aria-hidden={!open}
        data-testid="public-sidebar"
        className={cn('fixed inset-y-0 right-0 z-50 w-80 max-w-[88vw] bg-background/95 backdrop-blur-xl border-l shadow-2xl flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]',
          open ? 'translate-x-0' : 'translate-x-full')}
      >
        {sidebar}
      </aside>
    </>
  )
}

/** Redes sociais da marca (ícones). WhatsApp/TikTok/Telegram usam SVG próprio (não existem em lucide).
 *  Por omissão usa o username "carsaimz" (usado apenas nas redes sociais) — o admin pode substituir nas Configurações. */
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
    // v2.38: comunidade no Discord — só aparece quando o admin define o convite (Definições → Discord)
    key: 'discord', label: 'Discord', Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03ZM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z"/></svg>
    ),
  },
]

// ─── v2.156 (CJ): AVISO GLOBAL ──────────────────────────────
// O admin escreve a mensagem nas Configurações (site_banner_msg) com prazo
// opcional (site_banner_until); a faixa aparece no TOPO de todas as páginas
// (públicas e áreas). O fecho fica guardado POR MENSAGEM no localStorage —
// uma mensagem nova volta a aparecer. SSR-safe: nada de faixa fantasma.
export function SiteBanner() {
  const { t } = useI18n()
  const { settings } = useApp()
  const [dismissed, setDismissed] = useState<string | null>(null) // null = a carregar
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
    <div className="bg-primary text-primary-foreground text-sm relative z-40" data-testid="site-banner" role="status">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-3">
        <Megaphone className="w-4 h-4 shrink-0" aria-hidden />
        <p className="flex-1 min-w-0 break-words">{msg}</p>
        <button
          onClick={() => { try { localStorage.setItem('carsai:banner-dismissed', msg) } catch { /* ignore */ }; setDismissed(msg) }}
          className="p-1 rounded hover:bg-white/15 shrink-0" aria-label={t('c.close')} data-testid="site-banner-close">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export function Footer() {
  const { t } = useI18n()
  const { navigate, settings } = useApp()
  const payments = (settings.payment_methods as { name: string }[]) || []
  // v2.142: /status e /press são rotas reais do SITE (SSR) — fora do bundle nativo.
  // No site navegam normalmente (relativo); na app nativa/desktop abrem o site
  // online no navegador (absoluto + _blank). setState diferido — react-hooks v7
  // proíbe setState síncrono no corpo do effect (cascatas de renders).
  const [onSite, setOnSite] = useState(true)
  useEffect(() => {
    const id = window.setTimeout(() => setOnSite(isWebsite()), 0)
    return () => window.clearTimeout(id)
  }, [])
  const siteBase = onSite ? '' : (process.env.NEXT_PUBLIC_SITE_URL || 'https://carsailms.vercel.app')
  const extProps = onSite ? {} : { target: '_blank', rel: 'noreferrer' as const }
  // v3.0.0 fusão: categorias do rodapé do redesign — colunas curtas (título maiúsculo
  // com tracking + links), montadas fora do JSX para o mapa renderizar linhas
  // horizontais no mobile (grelha de 2 colunas, categoria a categoria).
  // Blog de-duplicado (vivia em Cursos E Plataforma); /press e /status continuam a
  // navegar para rotas reais do site (siteBase + extProps na app nativa).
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
        // v2.66: documentação completa da plataforma
        { label: t('docs.title'), to: () => navigate('docs') },
        // v2.142: imprensa & media kit (rota real /press — no site; na app abre online)
        { label: t('n.press'), href: `${siteBase}/press` },
        // v2.142: estado público da plataforma (rota real /status)
        { label: t('n.status'), href: `${siteBase}/status` },
      ],
    },
    {
      title: t('n.support'),
      links: [
        { label: t('n.contact'), to: () => navigate('contact') },
        { label: t('n.terms'), to: () => navigate('terms') },
        { label: t('n.privacy'), to: () => navigate('privacy') },
        // v2.164 (EH): estrutura legal completa — DMCA + Cookies
        { label: t('n.dmca'), to: () => navigate('dmca') },
        { label: t('n.cookies'), to: () => navigate('cookies') },
      ],
    },
  ]
  return (
    <footer className="carsai-wave-footer mt-auto bg-stone-950 text-stone-300 carsai-pattern-bg pt-14 md:pt-18 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)]">
      {/* v3.1.0: onda dupla orgânica com profundidade 3D sutil — recorte da cor
          da página (--background) + crista translúcida da primária do tema.
          100% SVG estático (zero custo JS/GPU, zero cores fixas fora do tema). */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 md:h-20 overflow-hidden" aria-hidden="true">
        <svg className="carsai-wave-layer" viewBox="0 0 1440 80" preserveAspectRatio="none">
          <path
            fill="color-mix(in oklab, var(--primary) 26%, transparent)"
            d="M0,0H1440V32C1260,64,1080,74,900,56C720,38,540,14,360,28C180,42,90,62,0,46Z"
          />
          <path
            fill="var(--background)"
            d="M0,0H1440V18C1260,48,1080,58,900,44C720,30,540,8,360,22C180,36,90,50,0,34Z"
          />
          <path
            fill="none"
            stroke="color-mix(in oklab, var(--primary) 50%, transparent)"
            strokeWidth="1.5"
            d="M0,34C90,50,180,36,360,22C540,8,720,30,900,44C1080,58,1260,48,1440,18"
          />
        </svg>
      </div>
      {/* halo sutil no topo do rodapé para dar profundidade 3D */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44"
        style={{
          background: 'radial-gradient(60% 100% at 50% 0%, color-mix(in srgb, var(--primary) 16%, transparent), transparent 72%)',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark variant="red" className="h-10 w-auto" />
              <span className="font-bold text-lg text-white">{(settings.site_name as string) || 'Carsai Academy'}</span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">{(settings.site_description as string) || t('f.desc')}</p>
            <div className="flex flex-wrap gap-1.5">
              {SOCIALS.map(({ key, label, Icon }) => {
                let url = (settings[key] as string | undefined) || SOCIAL_DEFAULTS[key]
                // v2.38: o Discord usa discord_invite_url e só aparece se estiver configurado (sem predefinição)
                if (key === 'discord') url = (settings.discord_invite_url as string | undefined) || ''
                if (!url) return null
                if (key === 'whatsapp' && !url.startsWith('http')) url = `https://wa.me/${url.replace(/[^\d]/g, '')}`
                return (
                  <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}
                    className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors">
                    <Icon className="w-[18px] h-[18px]" />
                  </a>
                )
              })}
            </div>
          </div>
          {FOOTER_CATS.map((cat) => (
            <div key={cat.title}>
              <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">{cat.title}</h4>
              <ul className="space-y-2 text-sm">
                {cat.links.map((l) => (
                  <li key={l.label}>
                    {l.href
                      ? <a className="hover:text-primary cursor-pointer transition-colors" href={l.href} {...extProps}>{l.label}</a>
                      : <button className="hover:text-primary text-left transition-colors" onClick={l.to}>{l.label}</button>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* v3.0.0 fusão: banda inferior do redesign — contacto e métodos de pagamento em
            LINHAS HORIZONTAIS sob o divisor (contacto com ícones; pagamentos como fichas
            que correm em linha e quebram por palavras, nunca uma lista empilhada). */}
        <div className="mt-10 pt-8 border-t border-stone-800 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">{t('ad.contactInfo')}</h4>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden />
                <span className="text-stone-400 break-all">{String(settings.contact_email || 'carsaimozambique@gmail.com')}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden />
                <span className="text-stone-400">{String(settings.contact_phone || '+258 84 000 0000')}</span>
              </p>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white text-sm uppercase tracking-wider mb-3">{t('ad.paymentMethods')}</h4>
            <div className="flex flex-wrap gap-2">
              {payments.map((p) => (
                <span key={p.name} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-stone-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden />{p.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-stone-800">
        <div className="relative max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
            <p>© {new Date().getFullYear()} {String(settings.site_name || 'Carsai Academy')}. {t('f.rights')}</p>
            <p className="flex items-center gap-2">
              <span>Carsai Academy v3.0.0</span>
            </p>
          </div>
          {/* v2.25: nota oficial — os projectos Carsai não são empresas */}
          <p className="text-[11px] text-stone-600 text-center sm:text-left">{t('f.projectNote')}</p>
        </div>
      </div>
    </footer>
  )
}
