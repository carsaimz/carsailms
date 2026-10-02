// Carsai LMS — v2.82.0: Página «Configurações» nas áreas autenticadas (pedido do
// dono: "não há página de configurações nas áreas autenticadas (além de
// administrativa)"). Uma página só para TODAS as áreas (student/instructor/
// partner/organisation/admin) — junta o que estava espalhado pelo cabeçalho:
//   • Aparência — modo claro/escuro/sistema + botão que abre a tela completa de
//     temas e fontes (AppearanceScreen) + resumo das escolhas atuais;
//   • Idioma — as 8 línguas do site (mesma lista do seletor do cabeçalho);
//   • Conta — atalhos para o perfil e notificações + terminar sessão;
//   • Sobre — versão da app e ligações legais (termos/privacidade/FAQ/premium).
'use client'
import React, { useState } from 'react'
import {
  Sun, Moon, Monitor, Check, ChevronRight, LogOut, User, Bell, Globe,
  Palette, Info, Languages, SlidersHorizontal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AppearanceScreen } from '@/components/appearance-screen'
import { useTheme, ACCENTS, FONTS, type ThemeMode } from '@/components/theme-provider'
import { useI18n, LANGS } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { APP_VERSION } from '@/lib/version'
import { cn } from '@/lib/utils'

/** Linha clicável das secções Conta/Sobre (seta à direita, como as listas do sistema) */
function LinkRow({ icon: Icon, label, hint, onClick, danger, testid }: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  hint?: string
  onClick: () => void
  danger?: boolean
  testid?: string
}) {
  return (
    <button onClick={onClick} data-testid={testid}
      className={cn('w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
        danger ? 'text-rose-600 hover:bg-rose-500/10' : 'hover:bg-secondary')}>
      <Icon className="w-4 h-4 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block font-medium truncate">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground truncate">{hint}</span>}
      </span>
      <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />
    </button>
  )
}

export function SettingsPage({ area }: { area: string }) {
  const { t, lang, setLang } = useI18n()
  const { mode, look, accent, font, setMode } = useTheme()
  const { navigate, logout, profile } = useApp()
  // tela completa de temas e fontes (a mesma do botão sol/lua do cabeçalho)
  const [customize, setCustomize] = useState(false)

  const notifPath = profile?.role === 'student' ? 'student/notifications'
    : profile?.role === 'instructor' ? 'instructor/notifications'
    : `${area}/notifications`
  const profilePath = `${area}/profile`

  const modes: { key: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'light', label: t('th.light'), Icon: Sun },
    { key: 'dark', label: t('th.dark'), Icon: Moon },
    { key: 'system', label: t('th.system'), Icon: Monitor },
  ]
  const accentLabel = ACCENTS.find((a) => a.key === accent)?.label || accent
  const fontLabel = FONTS.find((f) => f.key === font)?.label || font

  return (
    <div className="max-w-3xl mx-auto space-y-4" data-testid="settings-page">
      <div>
        <h1 className="text-2xl font-bold">{t('n.settings')}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t('st.hint')}</p>
      </div>

      {/* ── Aparência ── */}
      <Card data-testid="settings-appearance">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Palette className="w-4 h-4 text-primary" /> {t('st.appearance')}</CardTitle>
          <CardDescription>{t('st.appearanceHint')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* modo claro/escuro/sistema — os mesmos três da tela de personalização */}
          <div className="grid grid-cols-3 gap-2">
            {modes.map(({ key, label, Icon }) => (
              <button key={key} onClick={() => setMode(key)} data-testid={`settings-mode-${key}`}
                className={cn('flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-medium transition-colors',
                  mode === key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/40')}>
                <Icon className="w-5 h-5" /> {label}
              </button>
            ))}
          </div>
          {/* resumo das escolhas atuais (ambiente, destaque, fonte) */}
          <div className="flex flex-wrap gap-1.5 text-xs" data-testid="settings-appearance-summary">
            <span className="rounded-full border px-2.5 py-1 bg-secondary/60">{t('th.look')}: <b className="font-semibold">{t(`th.look_${look}`)}</b></span>
            <span className="rounded-full border px-2.5 py-1 bg-secondary/60">{t('th.accent')}: <b className="font-semibold">{accentLabel}</b></span>
            <span className="rounded-full border px-2.5 py-1 bg-secondary/60">{t('th.font')}: <b className="font-semibold">{fontLabel}</b></span>
          </div>
          <Button onClick={() => setCustomize(true)} data-testid="settings-open-appearance" className="w-full sm:w-auto">
            <SlidersHorizontal className="w-4 h-4 mr-2" /> {t('th.customize')}
          </Button>
        </CardContent>
      </Card>

      {/* ── Idioma ── */}
      <Card data-testid="settings-language">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Languages className="w-4 h-4 text-primary" /> {t('c.language')}</CardTitle>
          <CardDescription>{t('st.languageHint')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)} data-testid={`settings-lang-${l.code}`}
                className={cn('flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-sm transition-colors',
                  lang === l.code ? 'border-primary bg-primary/5 font-semibold' : 'border-border hover:border-muted-foreground/40')}>
                <span className="truncate">{l.native}</span>
                {lang === l.code && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── Conta ── */}
      <Card data-testid="settings-account">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><User className="w-4 h-4 text-primary" /> {t('st.account')}</CardTitle>
          <CardDescription>{t('st.accountHint')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          <LinkRow icon={User} label={t('n.profile')} hint={profile?.email} onClick={() => navigate(profilePath)} testid="settings-go-profile" />
          <LinkRow icon={Bell} label={t('n.notifications')} onClick={() => navigate(notifPath)} testid="settings-go-notifications" />
          <LinkRow icon={LogOut} label={t('c.logout')} onClick={() => logout()} danger testid="settings-logout" />
        </CardContent>
      </Card>

      {/* ── Sobre ── */}
      <Card data-testid="settings-about">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Info className="w-4 h-4 text-primary" /> {t('st.about')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <div className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm" data-testid="settings-version">
            <Globe className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span className="font-medium">{t('st.version')}</span>
            <span className="ml-auto text-muted-foreground">Carsai LMS v{APP_VERSION}</span>
          </div>
          <LinkRow icon={Info} label={t('n.terms')} onClick={() => navigate('terms')} testid="settings-terms" />
          <LinkRow icon={Info} label={t('n.privacy')} onClick={() => navigate('privacy')} testid="settings-privacy" />
          <LinkRow icon={Info} label={t('n.faq')} onClick={() => navigate('faq')} testid="settings-faq" />
        </CardContent>
      </Card>

      <AppearanceScreen open={customize} onOpenChange={setCustomize} />
    </div>
  )
}
