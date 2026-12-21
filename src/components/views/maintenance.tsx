'use client'
// Carsai LMS — v2.111: PÁGINA DE MANUTENÇÃO (regra: «página de manutenção com
// duração, configuração de duração, login apenas para admin») + barra do admin
// durante a manutenção. Animações SEMPRE (breathe/wiggle/rise — só GPU).
// v2.116.3: chaves i18n próprias `maint.*` — antes usavam `mt.*` e Colidiam com
// o MÓDULO MATERIAIS («mt.title» = «Materiais» → a página de manutenção mostrava
// «Materiais» como título; bug reportado pelo requisito no ar).
// v3.2 «SELO & ARCO»: ecrã de TINTA centrado com o SELO da marca e o ARCO
// (portal) atrás — a escola fechada, mas com a porta entreaberta ao admin.
import React, { useEffect, useState } from 'react'
import { Wrench, Mail, KeyRound } from 'lucide-react'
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
    <div className="carsai-pattern-bg min-h-screen relative overflow-hidden flex flex-col items-center justify-center px-4 text-center text-[color:var(--ink-text)]"
      style={{ background: 'var(--ink)' }} data-testid="maintenance-page">
      {/* ARCO — portal fechado por detrás do aviso (assinatura da casa) */}
      <div className="carsai-swoosh -bottom-40 left-1/2 h-[26rem] w-[44rem] -translate-x-1/2" aria-hidden />
      <div className="carsai-swoosh carsai-swoosh-2 -bottom-24 left-1/2 h-[17rem] w-[30rem] -translate-x-1/2" aria-hidden />
      {/* v2.111: círculos a subir no fundo — «floating no fundo» */}
      {BUBBLES.map((b, i) => (
        <span key={i} aria-hidden
          className="carsai-rise absolute -bottom-12 rounded-full border border-white/10 bg-white/5"
          style={{ left: b.left, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }} />
      ))}
      <div className="relative carsai-page-in max-w-md space-y-5 py-16">
        <img src="/logo.png" alt="Carsai LMS" className="mx-auto w-16 h-16 rounded-full bg-black ring-2 ring-white/15 object-contain p-2" />
        <p className="eyebrow justify-center text-[color:var(--ink-muted)]">Carsai LMS</p>
        {/* SELO — carimbo da oficina em respiração */}
        <div className="mx-auto w-20 h-20 rounded-full bg-white/5 border border-white/15 flex items-center justify-center carsai-breathe">
          <Wrench className="w-9 h-9 text-[color:var(--gold)] carsai-wiggle" aria-hidden />
        </div>
        <h1 className="carsai-h2">{t('maint.title')}</h1>
        <p className="leading-relaxed text-[color:var(--ink-muted)]">{msg || t('maint.desc')}</p>
        {active ? (
          <p className="stat-num tnum text-4xl text-[color:var(--gold)]" data-testid="maintenance-countdown">{fmt(until!.getTime() - Date.now())}</p>
        ) : (
          <p className="text-sm text-[color:var(--ink-muted)]">{t('maint.indefinite')}</p>
        )}
        {email && (
          <p className="text-sm text-[color:var(--ink-muted)] flex items-center justify-center gap-1.5">
            <Mail className="w-4 h-4" aria-hidden /> {email}
          </p>
        )}
        <div>
          {/* v2.111: durante a manutenção só o admin entra — atalho para o login */}
          <Button size="sm" variant="outline"
            className="bg-transparent border-white/20 text-[color:var(--ink-text)] hover:bg-white/10 hover:text-[color:var(--ink-text)]"
            onClick={() => navigate('auth', { tab: 'login' })} data-testid="maintenance-login">
            <KeyRound className="w-4 h-4 mr-1.5" /> {t('maint.adminHint')}
          </Button>
        </div>
      </div>
      <p className="absolute bottom-5 text-[11px] text-[color:var(--ink-muted)]">© {new Date().getFullYear()} Carsai LMS</p>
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
      <div className="carsai-panel-ink flex items-center gap-2.5 px-3.5 py-2.5 text-sm shadow-lg">
        <Wrench className="w-4 h-4 text-[color:var(--gold)] carsai-wiggle shrink-0" aria-hidden />
        <span className="text-[color:var(--ink-muted)] max-w-[44vw] truncate">
          {t('maint.active')}{active ? ` · ${t('maint.endsIn').replace('{time}', fmt(until!.getTime() - Date.now()))}` : ''}
        </span>
        <Button size="sm" variant="outline" disabled={busy} onClick={endNow}
          className="border-white/25 bg-transparent text-[color:var(--ink-text)] hover:bg-white/10 hover:text-[color:var(--ink-text)]"
          data-testid="maintenance-end-now">{t('maint.endNow')}</Button>
      </div>
    </div>
  )
}
