'use client'
// Carsai Academy — v2.111: PÁGINA DE MANUTENÇÃO (regra: «página de manutenção com
// duração, configuração de duração, login apenas para admin») + barra do admin
// durante a manutenção. Animações SEMPRE (breathe/wiggle/rise — só GPU).
// v2.116.3: chaves i18n próprias `maint.*` — antes usavam `mt.*` e Colidiam com
// o MÓDULO MATERIAIS («mt.title» = «Materiais» → a página de manutenção mostrava
// «Materiais» como título; bug reportado pelo requisito no ar).
import React, { useEffect, useState } from 'react'
import { Wrench, Mail } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'
import { api } from '@/lib/client'
import { Button } from '@/components/ui/button'
import { maintenanceActive } from '@/lib/maintenance'

const BUBBLES = [
  { left: '10%', size: 34, dur: 17, delay: 0 },
  { left: '30%', size: 18, dur: 13, delay: 4 },
  { left: '50%', size: 26, dur: 19, delay: 8 },
  { left: '72%', size: 16, dur: 14, delay: 2 },
  { left: '88%', size: 40, dur: 21, delay: 6 },
]

function fmt(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function MaintenancePage() {
  const { t } = useI18n()
  const { settings, navigate } = useApp()
  const [, setTick] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setTick((x) => x + 1), 1000)
    return () => clearInterval(iv)
  }, [])
  const raw = settings.maintenance_until as string | undefined
  const until = raw ? new Date(raw) : null
  const active = !!until && !Number.isNaN(until.getTime()) && until.getTime() > Date.now()
  const msg = String(settings.maintenance_message || '')
  const email = String(settings.contact_email || '')
  return (
    <div className="min-h-screen relative overflow-hidden bg-stone-950 text-white flex flex-col items-center justify-center px-4 text-center" data-testid="maintenance-page">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.22),transparent_60%)]" aria-hidden />
      {/* v2.111: bolhas a subir no fundo — «floating no fundo» */}
      {BUBBLES.map((b, i) => (
        <span key={i} aria-hidden
          className="carsai-rise absolute -bottom-12 rounded-full border border-white/10 bg-white/5"
          style={{ left: b.left, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} />
      ))}
      <div className="relative carsai-page-in max-w-md space-y-5 py-16">
        <img src="/logo.png" alt="Carsai Academy" className="mx-auto w-14 h-14 rounded-2xl bg-black ring-1 ring-white/20 object-contain" />
        <div className="mx-auto w-20 h-20 rounded-3xl bg-orange-500/15 border border-orange-500/20 flex items-center justify-center carsai-breathe">
          <Wrench className="w-10 h-10 text-orange-400 carsai-wiggle" aria-hidden />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">{t('maint.title')}</h1>
        <p className="text-stone-300 leading-relaxed">{msg || t('maint.desc')}</p>
        {active ? (
          <p className="text-3xl font-bold tabular-nums text-orange-300" data-testid="maintenance-countdown">{fmt(until!.getTime() - Date.now())}</p>
        ) : (
          <p className="text-sm text-stone-400">{t('maint.indefinite')}</p>
        )}
        {email && (
          <p className="text-sm text-stone-400 flex items-center justify-center gap-1.5">
            <Mail className="w-4 h-4" aria-hidden /> {email}
          </p>
        )}
        <div>
          {/* v2.111: durante a manutenção só o admin entra — atalho para o login */}
          <Button size="sm" variant="outline" className="bg-transparent text-stone-200 border-white/20 hover:bg-white/10"
            onClick={() => navigate('auth', { tab: 'login' })} data-testid="maintenance-login">
            {t('maint.adminHint')}
          </Button>
        </div>
      </div>
      <p className="absolute bottom-5 text-[11px] text-stone-600">© {new Date().getFullYear()} Carsai Academy</p>
    </div>
  )
}

/** v2.111: barra discreta do ADMIN durante a manutenção (terminar já) */
export function MaintenanceAdminBar() {
  const { t } = useI18n()
  const { settings, loadSettings } = useApp()
  const [busy, setBusy] = useState(false)
  const [, setTick] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setTick((x) => x + 1), 30_000)
    return () => clearInterval(iv)
  }, [])
  if (!maintenanceActive(settings)) return null
  const endNow = async () => {
    setBusy(true)
    try {
      await api.saveSettings({ maintenance_mode: false, maintenance_until: '' })
      await loadSettings()
    } catch { /* ignore */ } finally { setBusy(false) }
  }
  const raw = settings.maintenance_until as string | undefined
  const until = raw ? new Date(raw) : null
  const active = !!until && !Number.isNaN(until.getTime()) && until.getTime() > Date.now()
  return (
    <div className="carsai-pop fixed bottom-4 right-4 z-50" data-testid="maintenance-admin-bar">
      <div className="flex items-center gap-2.5 rounded-2xl border bg-background/95 shadow-lg backdrop-blur px-3.5 py-2.5 text-sm">
        <Wrench className="w-4 h-4 text-amber-600 carsai-wiggle shrink-0" aria-hidden />
        <span className="text-muted-foreground max-w-[44vw] truncate">
          {t('maint.active')}{active ? ` · ${t('maint.endsIn').replace('{time}', fmt(until!.getTime() - Date.now()))}` : ''}
        </span>
        <Button size="sm" variant="outline" disabled={busy} onClick={endNow} data-testid="maintenance-end-now">{t('maint.endNow')}</Button>
      </div>
    </div>
  )
}
