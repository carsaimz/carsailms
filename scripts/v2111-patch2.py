#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""v2.111.0 — patch 2/3: lib/maintenance.ts reescrito + public.tsx (gate login +
bolhas) + admin.tsx (cartão de manutenção nas configurações)."""
import pathlib

ROOT = pathlib.Path('/home/z/my-project')
OK, SKIP = [], []

def load(rel): return (ROOT / rel).read_text(encoding='utf-8')
def save(rel, src): (ROOT / rel).write_text(src, encoding='utf-8')

def rep(src, old, new, tag, expect=1):
    n = src.count(old)
    if n == 0:
        if new in src: SKIP.append(tag); return src
        raise SystemExit(f'ÂNCORA AUSENTE [{tag}]: {old[:90]!r}')
    if n != expect:
        raise SystemExit(f'ÂNCORA AMBÍGUA [{tag}]: {n} (esperava {expect})')
    OK.append(tag); return src.replace(old, new)

# ─── lib/maintenance.ts (reescrita determinística) ──────────────
(ROOT / 'src/lib/maintenance.ts').write_text(
"// Carsai LMS — v2.111: MODO MANUTENÇÃO (helper partilhado)\n"
"// «página de manutenção com duração, configuração de duração, login apenas admin».\n"
"// Leitura pura das settings — usada pelo gate do router, pelo login e pelo admin.\n"
"export function maintenanceActive(settings: Record<string, unknown> | null | undefined): boolean {\n"
"  if (!settings || settings.maintenance_mode !== true) return false\n"
"  const raw = settings.maintenance_until\n"
"  if (!raw) return true // ligado sem fim definido — até desligar\n"
"  const until = new Date(String(raw))\n"
"  if (Number.isNaN(until.getTime())) return true\n"
"  return until.getTime() > Date.now()\n"
"}\n", encoding='utf-8')
OK.append('lib/maintenance.ts (reescrito)')

# ─── public.tsx ─────────────────────────────────────────────────
rel = 'src/components/views/public.tsx'
src = load(rel)
src = rep(src, "import { Reveal, FloatIcon } from '@/components/lms/reveal'",
          "import { Reveal, FloatIcon } from '@/components/lms/reveal'\n"
          "import { maintenanceActive } from '@/lib/maintenance'", 'public import manutenção')

GATE = (
"      if (!p) throw new Error(t('au.noSession'))\n"
"      // v2.111: MODO MANUTENÇÃO — login apenas para admin (dono)\n"
"      if (p.role !== 'admin' && maintenanceActive(useApp.getState().settings)) {\n"
"        try { await useApp.getState().logout() } catch { /* ignore */ }\n"
"        setError(t('mt.loginBlocked'))\n"
"        return\n"
"      }\n"
"      useApp.setState({ profile: p })\n")
src = rep(src, "      if (!p) throw new Error(t('au.noSession'))\n      useApp.setState({ profile: p })\n",
          GATE, 'public gate login ×2', expect=2)

BUBBLES = (
"""          <FloatIcon Icon={Globe} className="top-[9%] left-[47%] w-4 h-4 text-stone-300/20 hidden md:block" delaySec={1} durSec={20} />
          {/* v2.111: BOLHAS a subir no fundo (dono: «floating no fundo e mais») — só transform/opacity */}
          {[
            { l: '12%', s: 34, d: 17, delay: 0 },
            { l: '32%', s: 18, d: 13, delay: 4 },
            { l: '52%', s: 26, d: 19, delay: 8 },
            { l: '74%', s: 16, d: 14, delay: 2 },
            { l: '90%', s: 40, d: 21, delay: 6 },
          ].map((b, i) => (
            <span key={i} aria-hidden
              className="carsai-rise absolute -bottom-12 rounded-full border border-white/10 bg-white/5"
              style={{ left: b.l, width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s` }} />
          ))}
""")
src = rep(src, '          <FloatIcon Icon={Globe} className="top-[9%] left-[47%] w-4 h-4 text-stone-300/20 hidden md:block" delaySec={1} durSec={20} />\n',
          BUBBLES, 'public bolhas herói')
save(rel, src)

# ─── admin.tsx — cartão de manutenção ───────────────────────────
rel = 'src/components/views/admin.tsx'
src = load(rel)
if "'Wrench'" not in src and 'Wrench' not in src.split("from 'lucide-react'")[0]:
    # insere import próprio logo a seguir ao 1.º import (2 imports do mesmo módulo são válidos)
    lines = src.split('\n')
    for i, ln in enumerate(lines):
        if ln.startswith('import '):
            lines.insert(i + 1, "import { Wrench } from 'lucide-react'")
            break
    src = '\n'.join(lines); OK.append('admin import Wrench')
else:
    SKIP.append('admin import Wrench')

src = rep(src, "  const methods = (form.payment_methods as { name: string; details: string; icon?: string; currency?: string }[]) || []",
          "  const methods = (form.payment_methods as { name: string; details: string; icon?: string; currency?: string }[]) || []\n"
          "  // v2.111: manutenção — datetime-local precisa de hora LOCAL (AAAA-MM-DDTHH:MM)\n"
          "  const toLocalInput = (v: unknown) => {\n"
          "    if (!v) return ''\n"
          "    const d = new Date(String(v))\n"
          "    if (Number.isNaN(d.getTime())) return ''\n"
          "    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)\n"
          "  }", 'admin toLocalInput')

MAINT_CARD = r"""            {/* v2.111: MODO MANUTENÇÃO — página com duração configurável (dono) */}
            <div className="rounded-xl border border-dashed p-4 space-y-3 bg-secondary/20" data-testid="maintenance-settings">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Wrench className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm">{t('set.maint')}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t('set.maintDesc')}</p>
                  </div>
                </div>
                <Switch checked={form.maintenance_mode === true} onCheckedChange={(v) => upd('maintenance_mode', v)} data-testid="maintenance-switch" />
              </div>
              {form.maintenance_mode === true && (
                <>
                  <div>
                    <Label className="text-xs">{t('set.maintQuick')}</Label>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {[30, 60, 120, 240, 480, 1440].map((min) => (
                        <Button key={min} type="button" size="sm" variant="outline"
                          onClick={() => upd('maintenance_until', new Date(Date.now() + min * 60000).toISOString())}
                          data-testid={`maintenance-quick-${min}`}>
                          {min < 60 ? `${min} min` : `${min / 60} h`}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">{t('set.maintUntil')}</Label>
                    <Input type="datetime-local" className="mt-1.5" data-testid="maintenance-until"
                      value={toLocalInput(form.maintenance_until)}
                      onChange={(e) => upd('maintenance_until', e.target.value ? new Date(e.target.value).toISOString() : '')} />
                    <p className="text-[11px] text-muted-foreground mt-1">
                      {String(form.maintenance_until || '')
                        ? (new Date(String(form.maintenance_until)).getTime() > Date.now()
                          ? t('set.maintEndsAt').replace('{time}', fmtDateTime(form.maintenance_until as string))
                          : t('set.maintExpired'))
                        : t('set.maintNoEnd')}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs">{t('set.maintMsg')}</Label>
                    <Textarea rows={2} className="mt-1.5" value={String(form.maintenance_message || '')}
                      onChange={(e) => upd('maintenance_message', e.target.value)} placeholder={t('set.maintMsgPh')} />
                  </div>
                  <Button type="button" size="sm" variant="outline" className="w-full"
                    onClick={() => { upd('maintenance_mode', false); upd('maintenance_until', '') }}
                    data-testid="maintenance-end">{t('set.maintEndNow')}</Button>
                </>
              )}
            </div>
"""
anchor = "            </div>\n            <Button onClick={save} disabled={busy} className=\"w-full\"><SaveIcon /> {t('c.save')}</Button>"
src = rep(src, anchor, "            </div>\n" + MAINT_CARD + "            <Button onClick={save} disabled={busy} className=\"w-full\"><SaveIcon /> {t('c.save')}</Button>",
           'admin cartão manutenção')
save(rel, src)

print('OK   :', len(OK))
for t in OK: print('  +', t)
print('SKIP :', len(SKIP))
for t in SKIP: print('  =', t)
