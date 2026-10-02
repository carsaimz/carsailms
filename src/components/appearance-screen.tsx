// Carsai LMS — v2.79.0: Tela «Personalizar aparência» (pedido do dono: "uma tela de
// personalização de temas (visual inteiro), desde cor de letras, fonte, etc.").
// Junta TUDO num só ecrã: modo claro/escuro/sistema, ambiente (21 temas — incluindo
// os 6 trazidos do carsaimz/xcoder, fork do Acode), cor de destaque e FONTE do texto.
// Aberta a partir do seletor de tema no cabeçalho (theme-toggle) — vale para toda a app.
'use client'
import React from 'react'
import { Sun, Moon, Monitor, Check, Palette } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useTheme, ACCENTS, LOOKS, FONTS, type ThemeMode, type ThemeFont } from '@/components/theme-provider'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{children}</h3>
}

export function AppearanceScreen({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useI18n()
  const { mode, accent, look, font, setMode, setAccent, setLook, setFont } = useTheme()

  const modes: { key: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'light', label: t('th.light'), Icon: Sun },
    { key: 'dark', label: t('th.dark'), Icon: Moon },
    { key: 'system', label: t('th.system'), Icon: Monitor },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="appearance-screen">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Palette className="w-5 h-5 text-primary" /> {t('th.customize')}</DialogTitle>
          <DialogDescription>{t('th.customizeHint')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Modo */}
          <section className="space-y-2">
            <SectionTitle>{t('th.title')}</SectionTitle>
            <div className="grid grid-cols-3 gap-2">
              {modes.map(({ key, label, Icon }) => (
                <button key={key} onClick={() => setMode(key)} data-testid={`appearance-mode-${key}`}
                  className={cn('flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-sm font-medium transition-colors',
                    mode === key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/40')}>
                  <Icon className="w-5 h-5" /> {label}
                </button>
              ))}
            </div>
          </section>

          {/* Ambiente — 21 temas (15 próprios + 6 do xcoder/Acode) */}
          <section className="space-y-2">
            <SectionTitle>{t('th.look')}</SectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" data-testid="appearance-looks">
              {LOOKS.map((l) => (
                <button key={l.key} onClick={() => setLook(l.key)} title={t(`th.look_${l.key}`)} data-testid={`appearance-look-${l.key}`}
                  className={cn('rounded-xl border-2 p-2.5 text-left transition-colors',
                    look === l.key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/40')}>
                  <span className="flex h-8 w-full rounded-md overflow-hidden border border-black/10">
                    <span className="h-full w-1/2" style={{ backgroundColor: l.lightSwatch }} />
                    <span className="h-full w-1/2" style={{ backgroundColor: l.darkSwatch }} />
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 text-xs font-medium">
                    <span className="truncate">{t(`th.look_${l.key}`)}</span>
                    {look === l.key && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Cor de destaque */}
          <section className="space-y-2">
            <SectionTitle>{t('th.accent')}</SectionTitle>
            <div className="grid grid-cols-5 gap-2" data-testid="appearance-accents">
              {ACCENTS.map((a) => (
                <button key={a.key} onClick={() => setAccent(a.key)} title={a.label} aria-label={a.label} data-testid={`appearance-accent-${a.key}`}
                  className={cn('flex flex-col items-center gap-1 rounded-xl border-2 p-2 transition-transform hover:scale-105',
                    accent === a.key ? 'border-foreground/70' : 'border-transparent')}>
                  <span className="w-7 h-7 rounded-full border border-black/10" style={{ backgroundColor: a.swatch }} />
                  <span className="text-[10px] leading-tight text-muted-foreground truncate w-full text-center">{a.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Fonte — cada opção desenhada NA PRÓPRIA fonte */}
          <section className="space-y-2">
            <SectionTitle>{t('th.font')}</SectionTitle>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" data-testid="appearance-fonts">
              {FONTS.map((f) => (
                <button key={f.key} onClick={() => setFont(f.key)} data-testid={`appearance-font-${f.key}`}
                  className={cn('rounded-xl border-2 p-3 text-left transition-colors',
                    font === f.key ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/40')}>
                  <span className="flex items-center gap-2">
                    <span className="text-xl leading-none" style={{ fontFamily: f.stack }}>Aa</span>
                    <span className="text-xs font-medium truncate">
                      {f.key === 'default' ? t('th.fontDefault') : f.label}
                    </span>
                    {font === f.key && <Check className="w-3.5 h-3.5 shrink-0 text-primary ml-auto" />}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{t('th.fontHint')}</p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// v2.79.0: os nomes das fontes são marca própria — exportado para testes/uso futuro
export type { ThemeFont }
