// Carsai LMS — Alternador de tema (claro/escuro/sistema + cor de destaque + ambiente)
// v2.18: secção "Ambiente" — temas que mudam também o fundo da aplicação.
// v2.79.0: item «Personalizar aparência» abre a tela completa (appearance-screen) —
// modo + 21 ambientes + destaque + FONTE do texto, num só lugar.
'use client'
import React, { useState } from 'react'
import { Sun, Moon, Monitor, Check, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTheme, ACCENTS, LOOKS, type ThemeMode } from '@/components/theme-provider'
import { AppearanceScreen } from '@/components/appearance-screen'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n()
  const { mode, accent, look, setMode, setAccent, setLook } = useTheme()
  // v2.79.0: tela completa de personalização
  const [customize, setCustomize] = useState(false)

  const modes: { key: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'light', label: t('th.light'), Icon: Sun },
    { key: 'dark', label: t('th.dark'), Icon: Moon },
    { key: 'system', label: t('th.system'), Icon: Monitor },
  ]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={compact ? 'icon' : 'sm'} aria-label={t('th.title')} title={t('th.title')}>
          <Sun className="w-5 h-5 dark:hidden" />
          <Moon className="w-5 h-5 hidden dark:block" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>{t('th.title')}</DropdownMenuLabel>
        {modes.map(({ key, label, Icon }) => (
          <DropdownMenuItem key={key} onClick={() => setMode(key)} className={cn(mode === key && 'bg-secondary')}>
            <Icon className="w-4 h-4 mr-2" /> {label}
            {mode === key && <Check className="w-4 h-4 ml-auto text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t('th.accent')}</DropdownMenuLabel>
        <div className="grid grid-cols-5 gap-1.5 px-2 pb-2 pt-0.5" data-testid="theme-accents">
          {ACCENTS.map((a) => (
            <button key={a.key} onClick={() => setAccent(a.key)} title={a.label} aria-label={a.label}
              className={cn('h-7 rounded-lg border-2 flex items-center justify-center transition-transform hover:scale-105',
                accent === a.key ? 'border-foreground/70' : 'border-transparent')}>
              <span className="w-4 h-4 rounded-full" style={{ backgroundColor: a.swatch }} />
            </button>
          ))}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t('th.look')}</DropdownMenuLabel>
        <div className="grid grid-cols-6 gap-1.5 px-2 pb-2 pt-0.5" data-testid="theme-looks">
          {LOOKS.map((l) => (
            <button key={l.key} onClick={() => setLook(l.key)} title={t(`th.look_${l.key}`)} aria-label={t(`th.look_${l.key}`)}
              className={cn('h-7 rounded-lg border-2 overflow-hidden transition-transform hover:scale-105',
                look === l.key ? 'border-foreground/70' : 'border-transparent')}>
              <span className="flex h-full w-full">
                <span className="h-full w-1/2" style={{ backgroundColor: l.lightSwatch }} />
                <span className="h-full w-1/2" style={{ backgroundColor: l.darkSwatch }} />
              </span>
            </button>
          ))}
        </div>
        <DropdownMenuSeparator />
        {/* v2.79.0: abre a tela de personalização completa (visual inteiro + fonte) */}
        <DropdownMenuItem onSelect={() => setTimeout(() => setCustomize(true), 10)} data-testid="theme-customize">
          <Settings2 className="w-4 h-4 mr-2" /> {t('th.customize')}
        </DropdownMenuItem>
      </DropdownMenuContent>
      <AppearanceScreen open={customize} onOpenChange={setCustomize} />
    </DropdownMenu>
  )
}
