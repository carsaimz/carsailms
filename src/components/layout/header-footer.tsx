// Carsai LMS — Cabeçalho e rodapé públicos
'use client'
import React, { useState, useEffect } from 'react'
import { Menu, X, Bell, User, LogOut, LayoutDashboard, Globe, ChevronDown, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useI18n, LANGS } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { cn } from '@/lib/utils'

export function BrandMark({ variant = 'black', className = 'w-9 h-9' }: { variant?: 'black' | 'red'; className?: string }) {
  /** Logo oficial da marca: preto em fundos claros, vermelho em fundos escuros.
   *  Prioridade: logo personalizado do admin (logo_base64) → ficheiro de marca. */
  const { settings } = useApp()
  const custom = settings.logo_base64 as string | null
  const src = custom || (variant === 'red' ? '/logo.png' : '/logo-black.png')
  return <img src={src} alt="Carsai LMS" className={cn('object-contain', className)} />
}

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useApp()
  const name = (settings.site_name as string) || 'Carsai LMS'
  return (
    <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => useApp.getState().navigate('home')}>
      <BrandMark variant={light ? 'red' : 'black'} className="h-9 w-auto" />
      <div className="leading-tight">
        <span className={cn('font-bold text-lg tracking-tight', light ? 'text-white' : '')}>{name}</span>
        <p className={cn('text-[10px] text-muted-foreground hidden sm:block')}>{(settings.site_tagline as string) || ''}</p>
      </div>
    </div>
  )
}

export function Header() {
  const { t, lang, setLang } = useI18n()
  const { profile, navigate, route, logout, settings } = useApp()
  const [open, setOpen] = useState(false)
  const [notifCount, setNotifCount] = useState(0)

  const go = (path: string) => { setOpen(false); navigate(path) }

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
    const iv = setInterval(load, 30000)
    return () => { alive = false; clearInterval(iv) }
  }, [profile])

  const nav = [
    { key: 'n.home', path: 'home' },
    { key: 'n.courses', path: 'courses' },
    { key: 'n.blog', path: 'blog' },
    { key: 'n.about', path: 'about' },
    { key: 'n.contact', path: 'contact' },
  ]

  const dashPath = profile?.role === 'admin' ? 'admin/dashboard' : profile?.role === 'instructor' ? 'instructor/dashboard' : 'student/dashboard'

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1" aria-label="Principal">
          {nav.map((n) => (
            <button key={n.path} onClick={() => go(n.path)}
              className={cn('px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-secondary',
                route.path === n.path ? 'text-primary' : 'text-foreground/80')}>
              {t(n.key)}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t('c.language')}>
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline uppercase text-xs font-semibold">{lang}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto">
              {LANGS.map((l) => (
                <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)}
                  className={cn(lang === l.code && 'bg-secondary')}>
                  {l.native} <span className="ml-auto text-xs text-muted-foreground">{l.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {profile ? (
            <>
              <Button variant="ghost" size="icon" className="relative" onClick={() => navigate(profile.role === 'student' ? 'student/notifications' : 'admin/notifications', {})}
                aria-label={t('n.notifications')}>
                <Bell className="w-5 h-5" />
                {notifCount > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center font-bold">{notifCount > 9 ? '9+' : notifCount}</span>}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center text-white text-sm font-bold uppercase">
                      {profile.full_name?.charAt(0) || 'U'}
                    </div>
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
                  <DropdownMenuItem onClick={() => navigate(dashPath)}>
                    <LayoutDashboard className="w-4 h-4 mr-2" /> {t('n.dashboard')}
                  </DropdownMenuItem>
                  {profile.role === 'student' && (
                    <DropdownMenuItem onClick={() => navigate('student/messages')}>
                      <MessageSquare className="w-4 h-4 mr-2" /> {t('n.messages')}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => navigate('profile')}>
                    <User className="w-4 h-4 mr-2" /> {t('n.profile')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-rose-600 focus:text-rose-600">
                    <LogOut className="w-4 h-4 mr-2" /> {t('c.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('auth', { tab: 'login' })}>{t('c.login')}</Button>
              <Button size="sm" onClick={() => navigate('auth', { tab: 'register' })}>{t('c.register')}</Button>
            </div>
          )}

          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t bg-background px-4 py-3 space-y-1">
          {nav.map((n) => (
            <button key={n.path} onClick={() => go(n.path)}
              className={cn('block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-secondary',
                route.path === n.path && 'text-primary')}>
              {t(n.key)}
            </button>
          ))}
          {profile ? (
            <Button className="w-full mt-2" onClick={() => navigate(dashPath)}>
              <LayoutDashboard className="w-4 h-4 mr-2" /> {t('n.dashboard')}
            </Button>
          ) : (
            <div className="flex gap-2 mt-2">
              <Button variant="outline" className="flex-1" onClick={() => navigate('auth', { tab: 'login' })}>{t('c.login')}</Button>
              <Button className="flex-1" onClick={() => navigate('auth', { tab: 'register' })}>{t('c.register')}</Button>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export function Footer() {
  const { t } = useI18n()
  const { navigate, settings, demoMode } = useApp()
  const payments = (settings.payment_methods as { name: string }[]) || []
  return (
    <footer className="mt-auto border-t bg-stone-950 text-stone-300">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="red" className="h-10 w-auto" />
            <span className="font-bold text-lg text-white">{(settings.site_name as string) || 'Carsai LMS'}</span>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed">{(settings.site_description as string) || t('ab.text').slice(0, 120)}</p>
          <div className="flex gap-2 text-sm">
            {settings.facebook ? <a href={String(settings.facebook)} target="_blank" rel="noreferrer" className="hover:text-orange-400">Facebook</a> : null}
            {settings.instagram ? <a href={String(settings.instagram)} target="_blank" rel="noreferrer" className="hover:text-orange-400">Instagram</a> : null}
            {settings.youtube ? <a href={String(settings.youtube)} target="_blank" rel="noreferrer" className="hover:text-orange-400">YouTube</a> : null}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">{t('n.courses')}</h4>
          <ul className="space-y-2 text-sm">
            <li><button className="hover:text-orange-400" onClick={() => navigate('courses')}>{t('co.browseTitle')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('become-instructor')}>{t('n.becomeInstructor')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('blog')}>{t('n.blog')}</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">{t('n.support')}</h4>
          <ul className="space-y-2 text-sm">
            <li><button className="hover:text-orange-400" onClick={() => navigate('contact')}>{t('n.contact')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('terms')}>{t('n.terms')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('privacy')}>{t('n.privacy')}</button></li>
            <li><span className="text-stone-400">{String(settings.contact_email || 'geral@carsai.co.mz')}</span></li>
            <li><span className="text-stone-400">{String(settings.contact_phone || '+258 84 000 0000')}</span></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">{t('ad.paymentMethods')}</h4>
          <ul className="space-y-2 text-sm">
            {payments.map((p) => <li key={p.name} className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-orange-500" />{p.name}</li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Carsai Mozambique (carsaimz). Todos os direitos reservados.</p>
          <p className="flex items-center gap-2">
            {demoMode && <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-medium">Modo Demo</span>}
            <span>Carsai LMS v2.2.0</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
