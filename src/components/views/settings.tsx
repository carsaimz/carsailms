// Carsai LMS — v2.82.0: Página «Configurações» nas áreas autenticadas (pedido do
// regra: "não há página de configurações nas áreas autenticadas (além de
// administrativa)"). Uma página só para TODAS as áreas (student/instructor/
// partner/organisation/admin) — junta o que estava espalhado pelo cabeçalho:
//   • Aparência — modo claro/escuro/sistema + botão que abre a tela completa de
//     temas e fontes (AppearanceScreen) + resumo das escolhas atuais;
//   • Idioma — as 8 línguas do site (mesma lista do seletor do cabeçalho);
//   • Conta — atalhos para o perfil e notificações + terminar sessão;
//   • Sobre — versão da app e ligações legais (termos/privacidade/FAQ/premium).
'use client'
import React, { useEffect, useState } from 'react'
import {
  Sun, Moon, Monitor, Check, ChevronRight, LogOut, User, Bell, Globe,
  Palette, Info, Languages, SlidersHorizontal, RefreshCw, Download,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { AppearanceScreen } from '@/components/appearance-screen'
import { useTheme, ACCENTS, FONTS, type ThemeMode } from '@/components/theme-provider'
import { useI18n, LANGS } from '@/lib/i18n'
import { LangFlag } from '@/components/lms/lang-flag'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { APP_VERSION } from '@/lib/version'
import { APP_BUNDLE, API_BASE } from '@/lib/app-shell'
// v2.117: download da actualização DENTRO do app (fallback: web)
import { inAppDownload, openWebDownload, shellInfo, type ShellKind, type ChangelogEntry } from '@/lib/app-update'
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

  // ── v2.136 (AE — roadmap): preferências de NOTIFICAÇÃO do utilizador ──
  // email_off/push_off vivem em profiles.preferences e são respeitados no
  // SERVIDOR (mailer fan-out, sendPushAll, digests e cron de inatividade).
  // O sino in-app continua SEMPRE — só os canais externos são opcionais.
  const [emailOff, setEmailOff] = useState<boolean>(Boolean((profile?.preferences as Record<string, unknown> | undefined)?.email_off))
  const [pushOff, setPushOff] = useState<boolean>(Boolean((profile?.preferences as Record<string, unknown> | undefined)?.push_off))
  const [notifBusy, setNotifBusy] = useState(false)
  const saveNotifPref = async (key: 'email_off' | 'push_off', value: boolean) => {
    if (!profile?.id || notifBusy) return
    setNotifBusy(true)
    // optimista — reverte se a gravação falhar
    if (key === 'email_off') setEmailOff(value)
    else setPushOff(value)
    try {
      const prefs = { ...((profile.preferences && typeof profile.preferences === 'object') ? profile.preferences as Record<string, unknown> : {}), [key]: value }
      await api.data({ op: 'update', table: 'profiles', filters: [{ op: 'eq', col: 'id', val: profile.id }], payload: { preferences: prefs } })
      toast.success(t('c.saved'))
    } catch {
      if (key === 'email_off') setEmailOff(!value)
      else setPushOff(!value)
      toast.error(t('c.error'))
    } finally {
      setNotifBusy(false)
    }
  }

  // ── v2.104: VERIFICAÇÃO DE ATUALIZAÇÕES (SÓ na app — Regra: «funcionalidades
  //    possíveis apenas no APP») — pergunta a última release do GitHub e
  //    oferece o download DIRECTO do APK no browser do sistema ──
  const [upBusy, setUpBusy] = useState(false)
  const [upState, setUpState] = useState<'idle' | 'uptodate' | 'available' | 'error'>('idle')
  const [upVersion, setUpVersion] = useState<string | null>(null)
  const [upUrl, setUpUrl] = useState<string | null>(null)
  // v2.130: «novidades» — changelog que vem na resposta de /api/app-version
  const [upLog, setUpLog] = useState<ChangelogEntry[]>([])
  // v2.117: plataforma da shell — define o kind do download in-app
  const [shellKind, setShellKind] = useState<ShellKind>('other')
  const [shellVer, setShellVer] = useState<string | null>(null)
  useEffect(() => { void shellInfo().then((s) => { setShellKind(s.kind); setShellVer(s.version) }) }, [])
  /** semver X.Y.Z: verdade se a > b */
  const newerThan = (a: string, b: string) => {
    const pa = a.replace(/^v/i, '').split('.').map(Number)
    const pb = b.replace(/^v/i, '').split('.').map(Number)
    for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0)
    return false
  }
  const checkUpdate = async () => {
    if (upBusy) return
    setUpBusy(true)
    try {
      const res = await fetch(`${API_BASE}/api/app-version`, { headers: { Accept: 'application/json' } })
      const j = (await res.json()) as { version?: string | null; apk?: string | null; changelog?: ChangelogEntry[] }
      if (!j.version) throw new Error('sem versão')
      setUpVersion(j.version)
      setUpUrl(j.apk || null)
      setUpLog(Array.isArray(j.changelog) ? j.changelog.slice(0, 3) : [])
      if (newerThan(j.version, APP_VERSION) && j.apk) {
        setUpState('available')
        toast.success(`${t('st.upAvailable')} — v${j.version}`)
      } else {
        setUpState('uptodate')
        toast.success(t('st.upToDate'))
      }
    } catch {
      setUpState('error')
      toast.error(t('st.upFail'))
    } finally {
      setUpBusy(false)
    }
  }
  /** v2.117: download DENTRO do app — Electron guarda em Downloads e abre a
   *  pasta; Android ≥ 2.124 passa ao DownloadManager (progresso nas
   *  notificações); Android antigo (≤ 2.123, sem listener nativo) baixa no
   *  browser do sistema. Só quando impossível abre a web. */
  const downloadUpdate = () => {
    if (!upUrl) return
    const ok = inAppDownload(shellKind, shellVer)
    if (ok) { toast.success(t(shellKind === 'android' ? 'upd.downloadStartedApp' : 'upd.downloadStarted')); return }
    const web = openWebDownload()
    if (!web) toast.error(t('st.upFail'))
  }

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
                {/* v2.109: bandeiras nos idiomas (pedido do produto) */}
                <LangFlag code={l.code} className="w-5 h-3.5 shrink-0 rounded-[2px]" />
                <span className="truncate">{l.native}</span>
                {lang === l.code && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ── v2.136 (AE): Notificações — canais externos ligados/desligados ── */}
      <Card data-testid="settings-notifications">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Bell className="w-4 h-4 text-primary" /> {t('n.notifications')}</CardTitle>
          <CardDescription>{t('st.notifHint')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border p-3" data-testid="settings-notif-email">
            <div className="min-w-0">
              <p className="text-sm font-medium">{t('st.notifEmail')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('st.notifEmailHint')}</p>
            </div>
            <Switch checked={!emailOff} disabled={notifBusy} onCheckedChange={(v) => void saveNotifPref('email_off', !v)} aria-label={t('st.notifEmail')} />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border p-3" data-testid="settings-notif-push">
            <div className="min-w-0">
              <p className="text-sm font-medium">{t('st.notifPush')}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t('st.notifPushHint')}</p>
            </div>
            <Switch checked={!pushOff} disabled={notifBusy} onCheckedChange={(v) => void saveNotifPref('push_off', !v)} aria-label={t('st.notifPush')} />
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

      {/* ── v2.104: Atualização (SÓ na app instalada) ── */}
      {APP_BUNDLE && (
        <Card data-testid="settings-update">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><RefreshCw className="w-4 h-4 text-primary" /> {t('st.upTitle')}</CardTitle>
            <CardDescription>{t('st.upHint')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {upState === 'available' && upVersion ? (
              <div className="space-y-2" data-testid="settings-update-available">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-orange-500/10 px-3 py-2.5 text-sm">
                  <span className="font-medium">{t('st.upAvailable')} — v{upVersion}</span>
                  <span className="flex gap-1.5">
                    <Button size="sm" onClick={downloadUpdate} data-testid="settings-update-download">
                      <Download className="w-4 h-4 mr-1.5" /> {t('st.upDownload')}
                    </Button>
                    {/* v2.117: fallback explícito — abrir na web quando o in-app falhar */}
                    <Button size="sm" variant="ghost" onClick={() => openWebDownload()} data-testid="settings-update-web">
                      <Globe className="w-4 h-4 mr-1.5" /> {t('upd.openWeb')}
                    </Button>
                  </span>
                </div>
                {/* v2.130: changelog da actualização — o que muda nesta versão */}
                {upLog.length > 0 && (
                  <div className="rounded-xl border bg-muted/30 px-3 py-2.5 max-h-60 overflow-y-auto" data-testid="settings-update-changelog">
                    <p className="font-semibold text-[11px] uppercase tracking-wide text-muted-foreground mb-1.5">{t('upd.whatsNew')}</p>
                    {upLog.map((e) => (
                      <div key={e.version} className="mb-2 last:mb-0">
                        <p className="text-xs font-bold">v{e.version}{e.date ? ` — ${e.date}` : ''}{e.title ? ` · ${e.title}` : ''}</p>
                        <p className="text-xs text-muted-foreground whitespace-pre-line mt-0.5">{e.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button onClick={checkUpdate} disabled={upBusy} data-testid="settings-update-check"
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary">
                <RefreshCw className={cn('w-4 h-4 shrink-0', upBusy && 'animate-spin')} />
                <span className="min-w-0 flex-1 font-medium">{t('st.upCheck')}</span>
                {upState === 'uptodate' && <Check className="w-4 h-4 shrink-0 text-emerald-600" />}
              </button>
            )}
          </CardContent>
        </Card>
      )}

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
