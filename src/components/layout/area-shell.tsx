// Carsai LMS — Shell por área · Sistema «SELO & ARCO» (front-end novo, do zero)
// Anatomia inteiramente nova face a qualquer versão anterior:
//   · SIDEBAR SEMPRE EM TINTA (preto quente no claro E no escuro) com texto
//     creme — alto contraste garantido por construção; o conteúdo vive no papel.
//   · Identidade da área por SELO circular com tinta própria (vermelho=admin,
//     dourado=formador, verde=estudante, azul-ardósia=organização, turquesa=parceiro)
//     aplicada SÓ no selo e no ponto de estado — o resto é a identidade da casa.
//   · Navegação em PÍLULAS com barra vermelha no activo; grupos com sobretítulos.
//   · Header de papel com título em serif — nenhum gradiente-glow.
// Toda a lógica preservada (mini, offcanvas, notificações, offline, VIP, por-área).
'use client'
import React, { useState, useEffect } from 'react'
import {
  ShieldCheck, Presentation, BookOpen, Globe, LogOut, Bell, ChevronDown, Menu, X,
  Building2, Handshake, WifiOff, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useI18n, LANGS } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { BrandMark } from '@/components/layout/header-footer'
import { UserAvatar, TagChip } from '@/components/lms/shared'
import { LangFlag } from '@/components/lms/lang-flag'
import type { ShopItem } from '@/lib/types'

export type AreaKey = 'admin' | 'instructor' | 'student' | 'organisation' | 'partner'

export interface AreaNavItem {
  key: string
  path: string
  icon: React.ComponentType<{ className?: string }>
  group?: string
}

interface AreaTheme {
  titleKey: string
  AreaIcon: React.ComponentType<{ className?: string }>
  /** tinta do SELO da área (usada só no selo e no ponto de estado) */
  sealText: string
  sealBorder: string
  dot: string
}

const THEMES: Record<AreaKey, AreaTheme> = {
  admin: {
    titleKey: 'n.adminArea',
    AreaIcon: ShieldCheck,
    sealText: 'text-[color:var(--primary)]',
    sealBorder: 'border-[color:var(--primary)]',
    dot: 'bg-[color:var(--primary)]',
  },
  instructor: {
    titleKey: 'n.instructorArea',
    AreaIcon: Presentation,
    sealText: 'text-[color:var(--gold)]',
    sealBorder: 'border-[color:var(--gold)]',
    dot: 'bg-[color:var(--gold)]',
  },
  student: {
    titleKey: 'n.studentsArea',
    AreaIcon: BookOpen,
    sealText: 'text-[color:var(--forest)]',
    sealBorder: 'border-[color:var(--forest)]',
    dot: 'bg-[color:var(--forest)]',
  },
  organisation: {
    titleKey: 'n.orgArea',
    AreaIcon: Building2,
    sealText: 'text-sky-700 dark:text-sky-400',
    sealBorder: 'border-sky-700/60 dark:border-sky-400/70',
    dot: 'bg-sky-700 dark:bg-sky-400',
  },
  partner: {
    titleKey: 'n.partnerArea',
    AreaIcon: Handshake,
    sealText: 'text-teal-700 dark:text-teal-400',
    sealBorder: 'border-teal-700/60 dark:border-teal-400/70',
    dot: 'bg-teal-700 dark:bg-teal-400',
  },
}

export function AreaShell({ area, items, children }: {
  area: AreaKey
  items: AreaNavItem[]
  children: React.ReactNode
}) {
  const { t, lang, setLang } = useI18n()
  const { route, navigate, profile, logout, cosmetics } = useApp()
  const [open, setOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)
  const [mini, setMini] = useState(false)
  useEffect(() => {
    try { setMini(localStorage.getItem('carsai:area-sidebar-mini') === '1') } catch { /* storage indisponível */ }
  }, [])
  const toggleMini = () => {
    setMini((m) => {
      const next = !m
      try { localStorage.setItem('carsai:area-sidebar-mini', next ? '1' : '0') } catch { /* ignore */ }
      return next
    })
  }
  const theme = THEMES[area]
  const current = route.path
  const frame = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_frame_id) as ShopItem | undefined
  const tag = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_tag_id) as ShopItem | undefined
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    const upd = () => setOffline(!navigator.onLine)
    upd()
    window.addEventListener('online', upd)
    window.addEventListener('offline', upd)
    return () => { window.removeEventListener('online', upd); window.removeEventListener('offline', upd) }
  }, [])
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false

  const go = (path: string) => { setOpen(false); navigate(path) }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [open])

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

  const notifPath = profile?.role === 'student' ? 'student/notifications'
    : profile?.role === 'instructor' ? 'instructor/notifications'
    : 'admin/notifications'
  const profilePath = `${area}/profile`

  const sections: { group: string | null; items: AreaNavItem[] }[] = []
  for (const it of items) {
    const g = it.group || null
    const last = sections[sections.length - 1]
    if (last && (last.group || null) === g) last.items.push(it)
    else sections.push({ group: g, items: [it] })
  }

  // ── item de navegação: pílula sobre tinta; activo = creme translúcido + barra vermelha
  const navItem = (it: AreaNavItem, miniMode: boolean) => {
    const isActive = current === it.path
    return (
      <button key={it.path} onClick={() => go(it.path)} aria-current={isActive ? 'page' : undefined}
        title={miniMode ? t(it.key) : undefined}
        className={cn('group/nav relative flex items-center rounded-full text-sm transition-colors',
          miniMode ? 'h-10 w-full justify-center' : 'h-10 w-full gap-3 px-3.5',
          isActive
            ? 'bg-white/12 text-sidebar-accent-foreground font-semibold'
            : 'text-sidebar-foreground/70 hover:bg-white/6 hover:text-sidebar-foreground')}>
        {isActive && (
          <span aria-hidden className="absolute left-1 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-primary" />
        )}
        <it.icon className={cn('h-[18px] w-[18px] shrink-0 transition-colors', isActive ? 'text-primary' : 'text-sidebar-foreground/60 [@media(hover:hover)_and_(pointer:fine)]:group-hover/nav:text-sidebar-foreground')} />
        {!miniMode && <span className="truncate">{t(it.key)}</span>}
      </button>
    )
  }

  // ── SELO da área (círculo com ícone) + nome, sobre tinta
  const areaSeal = (miniMode: boolean) => (
    <span className={cn('inline-flex items-center gap-2.5', miniMode && 'justify-center')}>
      <span aria-hidden className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 bg-transparent', theme.sealBorder, theme.sealText)}>
        <theme.AreaIcon className="h-3.5 w-3.5" />
      </span>
      {!miniMode && (
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-sidebar-foreground">{t(theme.titleKey)}</span>
          <span className="block truncate text-[11px] text-sidebar-foreground/55">{profile?.full_name}</span>
        </span>
      )}
    </span>
  )

  const sidebar = (miniMode: boolean) => (
    <>
      {/* topo: marca + botão encolher (só desktop) */}
      <div className={cn('flex items-center gap-3 border-b border-sidebar-border/70', miniMode ? 'flex-col p-3' : 'justify-between p-4')}>
        <button className="flex min-w-0 items-center" onClick={() => go('home')} aria-label={t('n.backToSite')} title={t('n.backToSite')}>
          <BrandMark variant="red" className={cn('h-9 w-auto', miniMode ? 'max-w-10' : '')} />
        </button>
        <Button variant="ghost" size="icon"
          className="hidden shrink-0 text-sidebar-foreground/60 hover:bg-white/8 hover:text-sidebar-foreground lg:inline-flex"
          onClick={toggleMini} aria-label={miniMode ? t('n.expandSidebar') : t('n.collapseSidebar')}
          title={miniMode ? t('n.expandSidebar') : t('n.collapseSidebar')} data-testid="sidebar-collapse">
          {miniMode ? <PanelLeftOpen className="h-4.5 w-4.5" /> : <PanelLeftClose className="h-4.5 w-4.5" />}
        </Button>
      </div>

      {/* membro + selo da área */}
      <div className={cn('border-b border-sidebar-border/70', miniMode ? 'flex flex-col items-center gap-2 py-3' : 'space-y-3 px-4 py-4')}>
        {profile && (
          <div className={cn('flex items-center', miniMode ? 'justify-center' : 'w-full gap-3')}>
            <UserAvatar src={profile.avatar_base64} name={profile.full_name} rounded="rounded-full" frame={frame || null}
              className={cn('h-10 w-10 text-sm', !profile.avatar_base64 && 'bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--brand-deep)] text-primary-foreground')} />
            {!miniMode && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="truncate text-sm font-semibold text-sidebar-foreground">{profile.full_name}</p>
                  {isVip && <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span>}
                </div>
                <p className="truncate text-xs text-sidebar-foreground/55">{profile.email}</p>
              </div>
            )}
          </div>
        )}
        {miniMode
          ? (isVip ? <span className="rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span> : null)
          : (tag ? <TagChip tag={tag} /> : null)}
        {!miniMode && <div className="w-full border-t border-sidebar-border/60 pt-3">{areaSeal(false)}</div>}
        {miniMode && areaSeal(true)}
      </div>

      {/* navegação em grupos com sobretítulo */}
      <nav className={cn('flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden', miniMode ? 'px-2 py-3' : 'px-3 py-3')} aria-label={t(theme.titleKey)}>
        {sections.map((sec, si) => (
          <div key={sec.group || `sec-${si}`} className="space-y-0.5">
            {sec.group && !miniMode && (
              <p className="flex select-none items-center gap-2 px-3.5 pb-1 pt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-sidebar-foreground/45 first:pt-1">
                {t(sec.group)}
              </p>
            )}
            {sec.group && miniMode && si > 0 && <div className="mx-2 my-2 border-t border-sidebar-border/60" aria-hidden="true" />}
            {sec.items.map((it) => navItem(it, miniMode))}
          </div>
        ))}
      </nav>

      {/* rodapé da sidebar */}
      <div className={cn('space-y-0.5 border-t border-sidebar-border/70', miniMode ? 'p-2' : 'p-3')}>
        <button onClick={() => go('home')} title={t('n.backToSite')}
          className={cn('flex items-center rounded-full text-sm text-sidebar-foreground/70 transition-colors hover:bg-white/6 hover:text-sidebar-foreground', miniMode ? 'h-10 w-full justify-center' : 'h-10 w-full gap-3 px-3.5')}>
          <Globe className="h-[18px] w-[18px] shrink-0" /> {!miniMode && t('n.backToSite')}
        </button>
        <button onClick={logout} title={t('c.logout')}
          className={cn('flex items-center rounded-full text-sm text-red-400 transition-colors hover:bg-red-500/12', miniMode ? 'h-10 w-full justify-center' : 'h-10 w-full gap-3 px-3.5')}>
          <LogOut className="h-[18px] w-[18px] shrink-0" /> {!miniMode && t('c.logout')}
        </button>
      </div>
    </>
  )

  return (
    // desktop: a janela não rola — sidebar rola sozinha, só o conteúdo rola
    <div className="carsai-ease flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      {/* ── Header de papel: selo + título serif da área ── */}
      <header className="sticky top-0 z-30 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" onClick={() => setOpen(true)} aria-label={t('n.myArea')} aria-expanded={open} aria-controls="area-sidebar-mobile">
              <Menu className="h-5 w-5" />
            </Button>
            <span aria-hidden className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 bg-transparent', theme.sealBorder, theme.sealText)}>
              <theme.AreaIcon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="font-display block truncate text-[15px] font-bold leading-tight">{t(theme.titleKey)}</span>
              <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
                <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', theme.dot)} />
                {profile?.full_name}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t('c.language')} data-testid="area-lang-btn">
                  <LangFlag code={lang} className="h-3.5 w-5 rounded-[2px]" />
                  <span className="hidden font-semibold uppercase sm:inline">{lang}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
                {LANGS.map((l) => (
                  <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)}
                    className={cn(lang === l.code && 'bg-secondary')}>
                    <LangFlag code={l.code} className="h-3.5 w-5 shrink-0 rounded-[2px]" />
                    {l.native} <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {profile && (
              <>
                <Button variant="ghost" size="icon" className="relative" onClick={() => go(notifPath)}
                  aria-label={t('n.notifications')}>
                  <Bell className="h-5 w-5" />
                  {notifCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2 px-2" aria-label={profile.full_name}>
                      <UserAvatar src={profile.avatar_base64} name={profile.full_name}
                        className={cn('h-8 w-8 text-sm', !profile.avatar_base64 && 'bg-gradient-to-br from-[color:var(--primary)] to-[color:var(--brand-deep)] text-primary-foreground')} frame={frame || null} />
                      <span className="hidden max-w-28 truncate text-sm font-medium md:inline">{profile.full_name}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <p className="truncate font-medium">{profile.full_name}</p>
                      <p className="truncate text-xs font-normal text-muted-foreground">{profile.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => go(`${area}/settings`)}>
                      {t('n.settings')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => go(profilePath)}>
                      {t('n.profile')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => go('home')}>
                      {t('n.backToSite')}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                      <LogOut className="mr-2 h-4 w-4" /> {t('c.logout')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </header>

      {/* faixa de sem ligação */}
      {offline && (
        <div className="flex items-center gap-2 border-b border-border/60 bg-[color:var(--gold)]/12 px-4 py-2 text-xs text-[color:var(--gold)] dark:text-[color:var(--gold)]" role="status">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{t('off.banner')}</span>
        </div>
      )}

      <div className="flex flex-1 min-h-[calc(100vh-4rem)] lg:min-h-0">
        {/* ── Sidebar desktop: SEMPRE tinta, rola sozinha, encolhe ── */}
        <aside aria-label={t(theme.titleKey)}
          className="hidden shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex"
          style={{ width: mini ? '72px' : '17rem' }}>
          {sidebar(mini)}
        </aside>

        {/* ── Offcanvas (mobile) — também em tinta ── */}
        <div className={cn('fixed inset-0 z-40 bg-black/55 transition-opacity duration-200 lg:hidden motion-reduce:transition-none',
          open ? 'opacity-100' : 'pointer-events-none opacity-0')}
          onClick={() => setOpen(false)} aria-hidden="true" />
        <aside id="area-sidebar-mobile" aria-label={t(theme.titleKey)} aria-hidden={!open} inert={!open}
          className={cn('fixed inset-y-0 left-0 z-50 flex w-[19rem] max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 lg:hidden motion-reduce:transition-none pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]',
            open ? 'translate-x-0' : '-translate-x-full')}>
          <Button variant="ghost" size="icon"
            className="absolute right-3 top-[calc(env(safe-area-inset-top)+12px)] text-sidebar-foreground/70 hover:bg-white/8"
            onClick={() => setOpen(false)} aria-label={t('c.close')}>
            <X className="h-5 w-5" />
          </Button>
          {sidebar(false)}
        </aside>

        {/* ── Conteúdo no papel (único que rola no desktop) ── */}
        <main className="carsai-texture-bg min-w-0 flex-1 lg:overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
