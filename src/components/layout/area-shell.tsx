// Carsai Academy — v2.11: Shell próprio por área (admin / formador / estudante)
// Cada área tem o SEU header e a sua sidebar (offcanvas no mobile) — não partilha
// o header/rodapé públicos. Identidade visual distinta por área.
'use client'
import React, { useState, useEffect, useRef } from 'react'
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
import { Page3DBackdrop } from '@/components/lms/page-3d'
import { LangFlag } from '@/components/lms/lang-flag'
import type { ShopItem } from '@/lib/types'

export type AreaKey = 'admin' | 'instructor' | 'student' | 'organisation' | 'partner'

export interface AreaNavItem {
  key: string
  path: string
  icon: React.ComponentType<{ className?: string }>
  // v2.145 (BB): categoria do item na sidebar — os itens agrupam-se por
  // secção (Principal, Cursos, Comunidade, Financeiro, Conta, …). Itens sem
  // grupo ficam na primeira secção, SEM cabeçalho (áreas pequenas).
  group?: string
}

interface AreaTheme {
  titleKey: string
  AreaIcon: React.ComponentType<{ className?: string }>
  chip: string            // identificador da área no header
  active: string          // item activo da sidebar
  activeDot: string       // indicador lateral do item activo
  avatar: string          // gradiente do avatar/bloco do utilizador
  glow: string            // barra superior do header (identidade da área)
}

const THEMES: Record<AreaKey, AreaTheme> = {
  admin: {
    titleKey: 'n.adminArea',
    AreaIcon: ShieldCheck,
    chip: 'bg-rose-600/10 text-rose-600 border-rose-600/20',
    active: 'bg-rose-600/10 text-rose-600',
    activeDot: 'bg-rose-600',
    avatar: 'from-rose-600 to-red-700',
    glow: 'from-rose-600 via-red-600 to-orange-500',
  },
  instructor: {
    titleKey: 'n.instructorArea',
    AreaIcon: Presentation,
    chip: 'bg-violet-500/10 text-violet-600 border-violet-500/20',
    active: 'bg-violet-500/10 text-violet-600',
    activeDot: 'bg-violet-500',
    avatar: 'from-violet-500 to-indigo-600',
    glow: 'from-violet-500 via-indigo-500 to-blue-500',
  },
  student: {
    titleKey: 'n.studentsArea',
    AreaIcon: BookOpen,
    chip: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
    active: 'bg-orange-500/10 text-orange-600',
    activeDot: 'bg-orange-500',
    avatar: 'from-orange-500 to-rose-600',
    glow: 'from-orange-500 via-rose-500 to-rose-600',
  },
  // v2.34: área da instituição (/organisation/*)
  organisation: {
    titleKey: 'n.orgArea',
    AreaIcon: Building2,
    chip: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
    active: 'bg-teal-500/10 text-teal-600',
    activeDot: 'bg-teal-500',
    avatar: 'from-teal-500 to-cyan-600',
    glow: 'from-teal-500 via-cyan-500 to-sky-500',
  },
  // v2.34: área do parceiro (/partner/*)
  partner: {
    titleKey: 'n.partnerArea',
    AreaIcon: Handshake,
    chip: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    active: 'bg-emerald-500/10 text-emerald-600',
    activeDot: 'bg-emerald-500',
    avatar: 'from-emerald-500 to-green-600',
    glow: 'from-emerald-500 via-green-500 to-lime-500',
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
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const mobileAsideRef = useRef<HTMLElement>(null)
  // v2.167 (EK): sidebar FIXA no desktop — rola sozinha (independente do
  // conteúdo) e pode ENCOLHER para só-ícones. O estado sobrevive à sessão.
  const [mini, setMini] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => {
      try { setMini(localStorage.getItem('carsai:area-sidebar-mini') === '1') } catch { /* storage indisponível */ }
    }, 0)
    return () => window.clearTimeout(id)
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
  // v2.18: moldura/tag equipadas + VIP (loja)
  const frame = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_frame_id) as ShopItem | undefined
  const tag = (cosmetics?.items || []).find((i) => i.id === cosmetics?.equipped_tag_id) as ShopItem | undefined
  // v2.72 (Z): aviso de sem ligação — guia para as aulas guardadas offline
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    const upd = () => setOffline(!navigator.onLine)
    const id = window.setTimeout(upd, 0)
    window.addEventListener('online', upd)
    window.addEventListener('offline', upd)
    return () => { window.clearTimeout(id); window.removeEventListener('online', upd); window.removeEventListener('offline', upd) }
  }, [])
  const isVip = cosmetics?.vip_until ? new Date(cosmetics.vip_until) > new Date() : false

  // navega e fecha o offcanvas (handler-based, sem setState em efeito)
  const go = (path: string) => { setOpen(false); navigate(path) }

  // offcanvas aberto: bloqueia scroll do body, gere inert/focus + tecla Escape
  useEffect(() => {
    const aside = mobileAsideRef.current
    if (aside) aside.inert = !open
    if (!open) return
    const prevFocus = document.activeElement as HTMLElement | null
    const triggerBtn = menuBtnRef.current
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    aside?.querySelector<HTMLElement>('button, a')?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      ;(triggerBtn || prevFocus)?.focus?.()
    }
  }, [open])

  // contador de notificações não lidas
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

  // v2.19: cada área tem a sua página de notificações (incl. formador)
  const notifPath = profile?.role === 'student' ? 'student/notifications'
    : profile?.role === 'instructor' ? 'instructor/notifications'
    : 'admin/notifications'

  // v2.34: perfil POR ÁREA — /student/profile, /instructor/profile, …
  const profilePath = `${area}/profile`

  // v2.145 (BB): secções da sidebar — cada mudança de grupo abre uma categoria
  // com cabeçalho; itens sem grupo partilham a primeira secção SEM cabeçalho
  // (áreas pequenas ficam como eram). A ordem do array respeitada.
  const sections: { group: string | null; items: AreaNavItem[] }[] = []
  for (const it of items) {
    const g = it.group || null
    const last = sections[sections.length - 1]
    if (last && (last.group || null) === g) last.items.push(it)
    else sections.push({ group: g, items: [it] })
  }

  const sidebar = (miniMode: boolean) => (
    <>
      {/* identidade: marca + área + botão encolher (só desktop) */}
      <div className={cn('border-b', miniMode ? 'p-3 flex flex-col items-center gap-2' : 'p-5')}>
        <div className={cn('flex items-center w-full', miniMode ? 'justify-center' : 'justify-between gap-2')}>
          <button className="flex items-center gap-2.5 min-w-0" onClick={() => go('home')} aria-label={t('n.backToSite')} title={t('n.backToSite')}>
            <BrandMark variant="red" className={cn('h-8 w-auto', miniMode ? 'max-w-11' : '')} />
          </button>
          <Button variant="ghost" size="icon" className="hidden lg:inline-flex shrink-0 text-muted-foreground"
            onClick={toggleMini} aria-label={miniMode ? t('n.expandSidebar') : t('n.collapseSidebar')}
            title={miniMode ? t('n.expandSidebar') : t('n.collapseSidebar')} data-testid="sidebar-collapse">
            {miniMode ? <PanelLeftOpen className="w-4.5 h-4.5" /> : <PanelLeftClose className="w-4.5 h-4.5" />}
          </Button>
        </div>
        <div className={cn('inline-flex items-center gap-1.5 rounded-full border text-xs font-semibold', theme.chip,
          miniMode ? 'px-2 py-1' : 'mt-3 px-2.5 py-1')}>
          <theme.AreaIcon className="w-3.5 h-3.5 shrink-0" />
          {!miniMode && t(theme.titleKey)}
        </div>
      </div>

      {/* utilizador */}
      {profile && (
        <div className={cn('border-b', miniMode ? 'py-3 flex justify-center' : 'px-5 py-4')}>
          <div className={cn('flex items-center', miniMode ? 'justify-center' : 'gap-3')}>
            <UserAvatar src={profile.avatar_base64} name={profile.full_name} rounded="rounded-xl" frame={frame || null}
              className={cn('w-10 h-10 text-sm', !profile.avatar_base64 && theme.avatar)} />
            {!miniMode && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-semibold text-sm truncate">{profile.full_name}</p>
                  {isVip && <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span>}
                </div>
                <p className="text-xs text-muted-foreground truncate">{profile.email}</p>
              </div>
            )}
          </div>
          {miniMode ? (isVip ? <span className="mt-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-0.5 text-[9px] font-bold text-black">VIP</span> : null)
            : tag && <div className="mt-2"><TagChip tag={tag} /></div>}
        </div>
      )}

      {/* navegação da área — v2.145 (BB): itens AGRUPADOS por categoria */}
      <nav className={cn('flex-1 p-3 space-y-1 overflow-y-auto overflow-x-hidden', miniMode && 'px-2')} aria-label={t(theme.titleKey)}>
        {sections.map((sec, si) => (
          <div key={sec.group || `sec-${si}`} className="space-y-1">
            {sec.group && !miniMode && (
              <p className="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 select-none">
                {t(sec.group)}
              </p>
            )}
            {sec.group && miniMode && si > 0 && <div className="mx-2 my-2 border-t" aria-hidden="true" />}
            {sec.items.map((it) => {
              const isActive = current === it.path
              return (
                <button key={it.path} onClick={() => go(it.path)} aria-current={isActive ? 'page' : undefined}
                  aria-label={miniMode ? t(it.key) : undefined}
                  title={miniMode ? t(it.key) : undefined}
                  className={cn('relative flex items-center rounded-xl text-sm font-medium transition-colors',
                    miniMode ? 'w-full justify-center px-0 py-2.5' : 'w-full gap-3 px-3 py-2.5',
                    isActive ? theme.active : 'text-foreground/70 hover:bg-secondary')}>
                  {isActive && <span className={cn('absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-full', theme.activeDot)} />}
                  <it.icon className="w-[18px] h-[18px] shrink-0" />
                  {!miniMode && <span className="truncate">{t(it.key)}</span>}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      {/* rodapé da sidebar */}
      <div className={cn('border-t space-y-1', miniMode ? 'p-2' : 'p-3')}>
        <button onClick={() => go('home')} title={t('n.backToSite')} aria-label={miniMode ? t('n.backToSite') : undefined}
          className={cn('flex items-center rounded-xl text-sm text-foreground/70 hover:bg-secondary', miniMode ? 'w-full justify-center px-0 py-2.5' : 'w-full gap-3 px-3 py-2.5')}>
          <Globe className="w-[18px] h-[18px] shrink-0" /> {!miniMode && t('n.backToSite')}
        </button>
        <button onClick={logout} title={t('c.logout')} aria-label={miniMode ? t('c.logout') : undefined}
          className={cn('flex items-center rounded-xl text-sm text-rose-600 hover:bg-rose-500/10', miniMode ? 'w-full justify-center px-0 py-2.5' : 'w-full gap-3 px-3 py-2.5')}>
          <LogOut className="w-[18px] h-[18px] shrink-0" /> {!miniMode && t('c.logout')}
        </button>
      </div>
    </>
  )

  return (
    // v2.167 (EK): no desktop a janela NÃO rola a página inteira — o header fica
    // no topo, a sidebar tem rolagem PRÓPRIA (independente) e só o conteúdo
    // principal rola. Abaixo de lg tudo continua como era (página + offcanvas).
    <div className="min-h-screen flex flex-col lg:h-screen lg:overflow-hidden">
      {/* ── Header da área (não partilha o header público) ── */}
      {/* v3.0.0 (bug do dono: «header some ao abrir sidebar/dropdown»): o header
          tinha z-30 e o overlay do drawer offcanvas z-40 — ao abrir a sidebar no
          telemóvel o overlay pintava POR CIMA do header (preto 50% + dim), e o
          header «desaparecia». Igual ao header público: header z-50, overlay
          z-40 (por baixo do header), drawer z-50 (por cima do overlay, à
          esquerda). Dropdowns Radix continuam por cima (portal z-50 depois do
          header na árvore). */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg pt-[env(safe-area-inset-top)]">
        <div className={cn('h-0.5 bg-gradient-to-r', theme.glow)} />
        <div className="px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* hamburger (offcanvas) — apenas mobile */}
            <Button ref={menuBtnRef} variant="ghost" size="icon" className="lg:hidden shrink-0" onClick={() => setOpen(true)} aria-label={t('n.myArea')} aria-expanded={open} aria-controls="area-sidebar-drawer">
              <Menu className="w-5 h-5" />
            </Button>
            <div className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold shrink-0', theme.chip)}>
              <theme.AreaIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(theme.titleKey)}</span>
            </div>
            {profile && (
              <span className="hidden md:inline text-sm font-medium truncate">{profile.full_name}</span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* v2.76.3: botão de pesquisa removido das áreas autenticadas (pedido do produto) — o site público mantém a sua pesquisa (header-footer, CommandPalette buttonless) */}
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t('c.language')} data-testid="area-lang-btn">
                  {/* v2.109: bandeira do idioma activo em vez do ícone de globo
                      (Requisito: «ao invés de ficar emoji 🌍, deve ficar
                      bandeira do idioma ativo») */}
                  <LangFlag code={lang} className="w-5 h-3.5 rounded-[2px]" />
                  <span className="hidden sm:inline uppercase text-xs font-semibold">{lang}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
                {LANGS.map((l) => (
                  <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)}
                    className={cn(lang === l.code && 'bg-secondary')}>
                    <LangFlag code={l.code} className="w-5 h-3.5 shrink-0 rounded-[2px]" />
                    {l.native} <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {profile && (
              <>
                <Button variant="ghost" size="icon" className="relative" onClick={() => go(notifPath)}
                  aria-label={t('n.notifications')}>
                  <Bell className="w-5 h-5" />
                  {notifCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold">
                      {notifCount > 9 ? '9+' : notifCount}
                    </span>
                  )}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2 px-2" aria-label={profile.full_name}>
                      <UserAvatar src={profile.avatar_base64} name={profile.full_name} className={cn('w-8 h-8 text-sm', !profile.avatar_base64 && theme.avatar)} frame={frame || null} />
                      <span className="hidden md:inline text-sm font-medium max-w-28 truncate">{profile.full_name}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <p className="font-medium truncate">{profile.full_name}</p>
                      <p className="text-xs text-muted-foreground font-normal truncate">{profile.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {/* v2.82.0: Configurações acessível a partir do menu da conta (pedido do produto) */}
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
                    <DropdownMenuItem onClick={logout} className="text-rose-600 focus:text-rose-600">
                      <LogOut className="w-4 h-4 mr-2" /> {t('c.logout')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </header>

      {/* v2.72 (Z): faixa de sem ligação — as aulas guardadas continuam legíveis */}
      {offline && (
        <div className="bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs px-4 py-2 flex items-center gap-2 border-b" role="status">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t('off.banner')}</span>
        </div>
      )}

      <div className="flex flex-1 min-h-[calc(100vh-4rem)] lg:min-h-0">
        {/* ── Sidebar desktop (FIXA — rola sozinha; encolhe para só-ícones) ── */}
        <aside aria-label={t(theme.titleKey)}
          className={cn('hidden lg:flex flex-col border-r bg-card/50 shrink-0 overflow-y-auto overflow-x-hidden transition-[width] duration-200',
            mini ? 'w-[68px]' : 'w-64')}>
          {sidebar(mini)}
        </aside>

        {/* ── Sidebar offcanvas (mobile) ── */}
        <div className={cn('fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-200',
          open ? 'opacity-100' : 'opacity-0 pointer-events-none')}
          onClick={() => setOpen(false)} aria-hidden="true" />
        <aside id="area-sidebar-drawer" ref={mobileAsideRef} aria-label={t(theme.titleKey)} aria-hidden={!open}
          className={cn('fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-background/95 backdrop-blur-xl border-r flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:hidden pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]',
            open ? 'translate-x-0' : '-translate-x-full')}>
          <Button variant="ghost" size="icon"
            className="absolute top-[calc(env(safe-area-inset-top)+12px)] right-3"
            onClick={() => setOpen(false)} aria-label={t('c.close')}>
            <X className="w-5 h-5" />
          </Button>
          {sidebar(false)}
        </aside>

        {/* ── Conteúdo (ÚNICO que rola no desktop) ── */}
        {/* v3.0.0 fusão EM GRANDE ESCALA: textura capulana no fundo de TODAS
            as áreas autenticadas — .carsai-texture-bg pinta no próprio
            elemento, sem pseudo-elemento, nunca mexe no scroll nem no sticky. */}
        <main className="relative flex-1 min-w-0 bg-muted/20 carsai-texture-bg lg:overflow-y-auto">
          <Page3DBackdrop className="carsai-area-backdrop" />
          <div className="relative z-10 p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
