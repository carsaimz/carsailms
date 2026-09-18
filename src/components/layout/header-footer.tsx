// Carsai LMS — Cabeçalho e rodapé públicos
'use client'
import React, { useState, useEffect } from 'react'
import { Menu, X, Bell, User, LogOut, LayoutDashboard, Globe, ChevronDown, MessageSquare, Facebook, Instagram, Youtube, Github, Linkedin, Twitter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { CommandPalette } from '@/components/command-palette'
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
   *  Prioridade: logo personalizado do admin (logo_base64) → ficheiro de marca.
   *  No tema escuro usa sempre a versão vermelha (legível em fundos escuros). */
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
    { key: 'n.tools', path: 'tools' },
    { key: 'n.testimonials', path: 'testimonials' },
    { key: 'n.partners', path: 'partners' },
    { key: 'n.donate', path: 'donate' },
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
          <CommandPalette />
          <ThemeToggle />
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
          <div className="pt-2 border-t mt-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{t('th.title')}</span>
            <ThemeToggle compact />
          </div>
        </div>
      )}
    </header>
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
]

export function Footer() {
  const { t } = useI18n()
  const { navigate, settings } = useApp()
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
          <div className="flex flex-wrap gap-1.5">
            {SOCIALS.map(({ key, label, Icon }) => {
              let url = (settings[key] as string | undefined) || SOCIAL_DEFAULTS[key]
              if (!url) return null
              if (key === 'whatsapp' && !url.startsWith('http')) url = `https://wa.me/${url.replace(/[^\d]/g, '')}`
              return (
                <a key={key} href={url} target="_blank" rel="noreferrer" aria-label={label} title={label}
                  className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-orange-500 hover:border-orange-500 hover:text-white transition-colors">
                  <Icon className="w-[18px] h-[18px]" />
                </a>
              )
            })}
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
          <h4 className="font-semibold text-white mb-3">{t('n.platform')}</h4>
          <ul className="space-y-2 text-sm">
            <li><button className="hover:text-orange-400" onClick={() => navigate('testimonials')}>{t('n.testimonials')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('partners')}>{t('n.partners')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('donate')}>{t('n.donate')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('blog')}>{t('n.blog')}</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white mb-3">{t('n.support')}</h4>
          <ul className="space-y-2 text-sm">
            <li><button className="hover:text-orange-400" onClick={() => navigate('contact')}>{t('n.contact')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('terms')}>{t('n.terms')}</button></li>
            <li><button className="hover:text-orange-400" onClick={() => navigate('privacy')}>{t('n.privacy')}</button></li>
            <li><span className="text-stone-400">{String(settings.contact_email || 'carsaimozambique@gmail.com')}</span></li>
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
          <p>© {new Date().getFullYear()} {String(settings.site_name || 'Carsai LMS')}. {t('f.rights')}</p>
          <p className="flex items-center gap-2">
            <span>Carsai LMS v2.12.0</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
