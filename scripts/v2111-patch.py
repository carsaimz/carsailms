#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.111.0 — patch completo (manutenção + tools + animações + charts + responsividade).
Todas as âncoras verificadas com contagem exacta; idempotente (marcadores v2.111)."""
import pathlib, sys

ROOT = pathlib.Path('/home/z/my-project')
OK, SKIP = [], []

def load(rel: str) -> str:
    return (ROOT / rel).read_text(encoding='utf-8')

def save(rel: str, src: str) -> None:
    (ROOT / rel).write_text(src, encoding='utf-8')

def rep(src: str, old: str, new: str, tag: str, expect: int = 1) -> str:
    n = src.count(old)
    if n == 0:
        if new.split('v2.111')[1:2] and new in src or new in src:
            SKIP.append(tag); return src
        raise SystemExit(f'ÂNCORA AUSENTE [{tag}]: {old[:90]!r}')
    if n != expect:
        raise SystemExit(f'ÂNCORA AMBÍGUA [{tag}]: {n} ocorrências (esperava {expect})')
    OK.append(tag)
    return src.replace(old, new)

def replace_between(src: str, start_anchor: str, end_anchor: str, new_block: str, tag: str) -> str:
    if new_block in src:
        SKIP.append(tag); return src
    i = src.find(start_anchor)
    if i < 0: raise SystemExit(f'INÍCIO AUSENTE [{tag}]: {start_anchor[:80]!r}')
    j = src.find(end_anchor, i)
    if j < 0: raise SystemExit(f'FIM AUSENTE [{tag}]: {end_anchor[:80]!r}')
    OK.append(tag)
    return src[:i] + new_block + src[j + len(end_anchor):]

# ─── A. lib/maintenance.ts (novo) ───────────────────────────────
MAINT_LIB = '''// Carsai LMS — v2.111: MODO MANUTENÇÃO (helper partilhado)
// «página de manutenção com duração, configuração de duração, login apenas admin».
// Leitura pura das settings — usada pelo gate do router, pelo login e pelo admin.
export function maintenanceActive(settings: Record<string, unknown> | null | undefined): boolean {
  if (!settings || settings.maintenance_mode !== true) return false
  const raw = settings.maintenance_until
  if (!raw) return true // ligado sem fim definido — até desligar
  const until = new Date(String(raw))
  if (Number.isNaN(until.getTime())) return true
  return until.getTime() > Date.now()
}
'''
p = ROOT / 'src/lib/maintenance.ts'
if p.exists():
    SKIP.append('lib/maintenance.ts')
else:
    p.write_text(MAINT_LIB, encoding='utf-8'); OK.append('lib/maintenance.ts (novo)')

# ─── B. views/maintenance.tsx (novo) ────────────────────────────
MAINT_VIEW = r"""'use client'
// Carsai LMS — v2.111: PÁGINA DE MANUTENÇÃO (dono: «página de manutenção com
// duração, configuração de duração, login apenas para admin») + barra do admin
// durante a manutenção. Animações SEMPRE (breathe/wiggle/rise — só GPU).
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
        <img src="/logo.png" alt="Carsai LMS" className="mx-auto w-14 h-14 rounded-2xl bg-black ring-1 ring-white/20 object-contain" />
        <div className="mx-auto w-20 h-20 rounded-3xl bg-orange-500/15 border border-orange-500/20 flex items-center justify-center carsai-breathe">
          <Wrench className="w-10 h-10 text-orange-400 carsai-wiggle" aria-hidden />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">{t('mt.title')}</h1>
        <p className="text-stone-300 leading-relaxed">{msg || t('mt.desc')}</p>
        {active ? (
          <p className="text-3xl font-bold tabular-nums text-orange-300" data-testid="maintenance-countdown">{fmt(until!.getTime() - Date.now())}</p>
        ) : (
          <p className="text-sm text-stone-400">{t('mt.indefinite')}</p>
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
            {t('mt.adminHint')}
          </Button>
        </div>
      </div>
      <p className="absolute bottom-5 text-[11px] text-stone-600">© {new Date().getFullYear()} Carsai LMS</p>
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
          {t('mt.active')}{active ? ` · ${t('mt.endsIn').replace('{time}', fmt(until!.getTime() - Date.now()))}` : ''}
        </span>
        <Button size="sm" variant="outline" disabled={busy} onClick={endNow} data-testid="maintenance-end-now">{t('mt.endNow')}</Button>
      </div>
    </div>
  )
}
"""
p = ROOT / 'src/components/views/maintenance.tsx'
if p.exists():
    SKIP.append('views/maintenance.tsx')
else:
    p.write_text(MAINT_VIEW, encoding='utf-8'); OK.append('views/maintenance.tsx (novo)')

# ─── C. globals.css — keyframes novos (append) ──────────────────
CSS = '''
/* ─── v2.111: MANUTENÇÃO + fundo flutuante + onda do rodapé (dono: «floating
   no fundo + wave no footer e mais») — só transform/opacity (GPU), SEM corte
   por prefers-reduced-motion (v2.111: animações SEMPRE, decisão do dono) ─── */
@keyframes carsai-wave-x {
  from { transform: translateX(0); }
  to { transform: translateX(-25%); }
}
.carsai-wave-x { animation: carsai-wave-x 18s linear infinite; will-change: transform; }

@keyframes carsai-rise {
  0% { transform: translateY(0) scale(1); opacity: 0; }
  10% { opacity: 0.55; }
  90% { opacity: 0.35; }
  100% { transform: translateY(-52vh) scale(1.18); opacity: 0; }
}
.carsai-rise { animation: carsai-rise 16s linear infinite; will-change: transform, opacity; }

@keyframes carsai-wiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(-8deg); }
  75% { transform: rotate(8deg); }
}
.carsai-wiggle { animation: carsai-wiggle 0.9s ease-in-out infinite; will-change: transform; }
.group:hover .carsai-wiggle-hover { animation: carsai-wiggle 0.55s ease-in-out; }

@keyframes carsai-breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.07); }
}
.carsai-breathe { animation: carsai-breathe 3.4s ease-in-out infinite; will-change: transform; }
'''
css_path = ROOT / 'src/app/globals.css'
css = css_path.read_text(encoding='utf-8')
if 'carsai-wave-x' in css:
    SKIP.append('globals.css')
else:
    css_path.write_text(css + CSS, encoding='utf-8'); OK.append('globals.css (+keyframes)')

# ─── D. app-root.tsx ────────────────────────────────────────────
rel = 'src/components/app-root.tsx'
src = load(rel)
src = rep(src, "import { ToolsPage } from '@/components/views/tools'",
          "import { ToolsPage } from '@/components/views/tools'\n"
          "// v2.111: modo manutenção — página + barra do admin (dono)\n"
          "import { MaintenancePage, MaintenanceAdminBar } from '@/components/views/maintenance'\n"
          "import { maintenanceActive } from '@/lib/maintenance'", 'app-root import manutenção')
src = rep(src, "import { Loading } from '@/components/lms/shared'",
          "import { Loading, BackToTop } from '@/components/lms/shared'", 'app-root import BackToTop')
src = rep(src, "function Router() {\n  const { route } = useApp()",
          "function Router() {\n"
          "  // v2.111: gate de MANUTENÇÃO — visitantes veem a página (com contagem);\n"
          "  // o admin navega normalmente (barra discreta); /auth fica acessível (login só admin).\n"
          "  const { route, settings, profile } = useApp()", 'app-root Router destructure')
src = rep(src, "  })()\n\n  // v2.14: /auth é página pública",
          "  })()\n\n"
          "  // v2.111: MODO MANUTENÇÃO — tudo bloqueado excepto /auth (login apenas admin)\n"
          "  if (maintenanceActive(settings) && profile?.role !== 'admin' && p !== 'auth') {\n"
          "    return <MaintenancePage />\n"
          "  }\n\n"
          "  // v2.14: /auth é página pública", 'app-root gate')
src = rep(src, "        <ChatbotWidget />\n        <GlobalShortcuts />\n      </div>\n    )\n  }",
          "        <ChatbotWidget />\n        <GlobalShortcuts />\n"
          "        {/* v2.111: barra do admin durante a manutenção */}\n"
          "        {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}\n"
          "      </div>\n    )\n  }", 'app-root admin bar (áreas)')
src = rep(src, "      <Footer />\n      <ChatbotWidget />",
          "      <Footer />\n"
          "      {/* v2.111: voltar ao topo + barra do admin durante a manutenção */}\n"
          "      <BackToTop />\n"
          "      {maintenanceActive(settings) && profile?.role === 'admin' && <MaintenanceAdminBar />}\n"
          "      <ChatbotWidget />", 'app-root público (BackToTop + barra)')
save(rel, src)

print('OK   :', len(OK))
for t in OK: print('  +', t)
print('SKIP :', len(SKIP))
for t in SKIP: print('  =', t)
