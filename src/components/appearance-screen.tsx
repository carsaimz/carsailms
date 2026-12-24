// Carsai Academy — v2.79.0: Tela «Personalizar aparência» (Requisito: "uma tela de
// personalização de temas (visual inteiro), desde cor de letras, fonte, etc.").
// Junta TUDO num só ecrã: modo claro/escuro/sistema, ambiente (21 temas — incluindo
// os 6 trazidos do carsaimz/xcoder, fork do Acode), cor de destaque e FONTE do texto.
// Aberta a partir do seletor de tema no cabeçalho (theme-toggle) — vale para toda a app.
// v2.80.0 (Requisito: "Pegou só 6? Porque não todos?" / "pegasse fontes e seu
// layout de seleção (incluindo lógicas)"):
//   • Ambiente — coleção COMPLETA do xcoder (38 ambientes) + busca por nome;
//   • Fonte — port do FONT MANAGER do xcoder (pages/fontManager): lista com BUSCA,
//     linha de PRÉ-VISUALIZAÇÃO na própria fonte, subtítulos (padrão/integrada/
//     personalizada/aplicada), BADGES dos alvos aplicados, diálogo de DESTINO
//     (site / editores / todos) como o chooseApplyTarget, ADICIONAR fonte própria
//     (.ttf/.otf/.woff → IndexedDB + @font-face) e APAGAR com restauro dos alvos.
// v2.81.0: VIP (Requisito: "selecione algumas fontes e temas só para VIP
// (pelo menos 2 podem ser free)") — ambientes/fontes marcados vip:true ficam
// EXCLUSIVOS para membros VIP: coroa + selo VIP nos cartões, clique de não-VIP
// abre o diálogo «Tornar-se VIP» (→ /premium); ao abrir a tela, escolhas VIP
// guardadas de quem já não é VIP voltam ao padrão (toast). useVipState() lê o
// mesmo estado da loja/perfil (my_cosmetics → vip_until).
'use client'
import React, { useMemo, useRef, useState } from 'react'
import { Sun, Moon, Monitor, Check, Palette, Search, Plus, Trash2, Type, Crown, Zap } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useLiteMode } from '@/lib/lite-mode'
import { Button } from '@/components/ui/button'
import { useTheme, ACCENTS, LOOKS, FONTS, isVipLook, isVipFont, type ThemeMode, type ThemeLook, type ThemeFont, type FontChoice, fontStackFor } from '@/components/theme-provider'
import { listCustomFonts, addCustomFont, deleteCustomFont, isAllowedFontFile, type CustomFontMeta } from '@/lib/custom-fonts'
import { api } from '@/lib/client'
import type { MyCosmetics } from '@/lib/types'
import { useApp } from '@/store/app'
import { useI18n } from '@/lib/i18n'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{children}</h3>
}

/** v2.81.0: estado VIP do utilizador corrente — mesma régua da loja/perfil
 *  (my_cosmetics → vip_until válido). null = a carregar; false inclui
 *  visitantes sem sessão. Só consulta quando `active` (menu/tela abertos). */
export function useVipState(active: boolean): boolean | null {
  const { profile } = useApp()
  const [isVip, setIsVip] = useState<boolean | null>(null)
  React.useEffect(() => {
    if (!active) return
    if (!profile) { setIsVip(false); return }
    let on = true
    api.view<MyCosmetics>('my_cosmetics')
      .then((r) => {
        if (!on) return
        const mine = (r.data || null) as MyCosmetics | null
        setIsVip(!!mine?.vip_until && new Date(mine.vip_until) > new Date())
      })
      .catch(() => { if (on) setIsVip(false) })
    return () => { on = false }
  }, [active, profile])
  return isVip
}

/** Selo VIP dos cartões/linhas exclusivos (gradiente âmbar como o badge do perfil). */
function VipChip() {
  return <span className="ml-auto shrink-0 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 px-1.5 py-px text-[9px] font-bold leading-4 text-black">VIP</span>
}

/** Badge dos alvos aplicados (port dos font-manager-badge do xcoder: App/Editor/Terminal) */
function TargetBadge({ label }: { label: string }) {
  return <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">{label}</span>
}

export function AppearanceScreen({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useI18n()
  const { mode, accent, look, font, editorFont, setMode, setAccent, setLook, setFont, setEditorFont } = useTheme()

  const [lookQuery, setLookQuery] = useState('')
  const [fontQuery, setFontQuery] = useState('')
  // gestor de fontes (xcoder fontManager)
  const [customs, setCustoms] = useState<CustomFontMeta[]>([])
  const [targetDialog, setTargetDialog] = useState<{ choice: FontChoice; isDefault: boolean } | null>(null)
  const [nameDialog, setNameDialog] = useState<{ file: File; name: string } | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CustomFontMeta | null>(null)
  // v2.158 (DI): modo leve — desliga animações/efeitos pesados no telemóvel
  const [lite, setLite] = useLiteMode()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  // v2.81.0: VIP — estado do utilizador + diálogo de upsell para itens exclusivos
  const isVip = useVipState(open)
  const [vipDialog, setVipDialog] = useState<{ kind: 'look' | 'font'; name: string } | null>(null)

  const refreshCustoms = React.useCallback(() => setCustoms(listCustomFonts()), [])
  React.useEffect(() => { if (open) refreshCustoms() }, [open, refreshCustoms])

  /** v2.81.0: VIP expirou (ou sessão terminou) → escolhas exclusivas guardadas
   *  voltam ao padrão gratuito (mesma lógica do restauro do deleteFont). */
  React.useEffect(() => {
    if (!open || isVip === null || isVip) return
    let needs = false
    if (isVipLook(look)) { setLook('classic'); needs = true }
    if (isVipFont(font)) { setFont('default'); needs = true }
    if (isVipFont(editorFont)) { setEditorFont('default'); needs = true }
    if (needs) toast.info(t('th.vipResetToast'))
  }, [open, isVip, look, font, editorFont, setLook, setFont, setEditorFont, t])

  /** v2.81.0: escolha de ambiente — exclusivos VIP bloqueados para não-VIP */
  const chooseLook = (key: ThemeLook, vipOnly?: boolean) => {
    if (vipOnly && isVip === false) { setVipDialog({ kind: 'look', name: t(`th.look_${key}`) }); return }
    setLook(key)
  }

  /** v2.81.0: CTA do diálogo VIP — fecha e leva à página premium */
  const goPremium = () => {
    setVipDialog(null)
    onOpenChange(false)
    useApp.getState().navigate('premium')
  }

  const modes: { key: ThemeMode; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'light', label: t('th.light'), Icon: Sun },
    { key: 'dark', label: t('th.dark'), Icon: Moon },
    { key: 'system', label: t('th.system'), Icon: Monitor },
  ]

  const filteredLooks = useMemo(() => {
    const q = lookQuery.trim().toLowerCase()
    if (!q) return LOOKS
    return LOOKS.filter((l) => t(`th.look_${l.key}`).toLowerCase().includes(q) || l.key.includes(q))
  }, [lookQuery, t])

  /** lista completa de fontes = linha padrão + integradas + personalizadas (como o renderFonts do xcoder)
   *  v2.84: guardas Array.isArray — no dev com cache Turbopack velho chegou a
   *  rebentar com «Cannot read properties of undefined (reading 'filter')» */
  const fontRows = useMemo(() => {
    const builtin = (Array.isArray(FONTS) ? FONTS : []).filter((f) => f.key !== 'default').map((f) => ({
      choice: f.key as FontChoice, name: f.label, stack: f.stack, custom: undefined as CustomFontMeta | undefined,
    }))
    const customRows = (Array.isArray(customs) ? customs : []).map((c) => ({
      choice: c.id as FontChoice, name: c.name, stack: fontStackFor(c.id), custom: c,
    }))
    const all = [...builtin, ...customRows]
    const q = fontQuery.trim().toLowerCase()
    return q ? all.filter((f) => f.name.toLowerCase().includes(q)) : all
  }, [customs, fontQuery])

  const isSite = (c: FontChoice) => font === c
  const isEditor = (c: FontChoice) => editorFont === c

  /** v2.81.0: abre o diálogo de destino — fontes VIP bloqueadas para não-VIP */
  const openTargetDialog = (choice: FontChoice, isDefault: boolean) => {
    if (!isDefault && isVip === false && isVipFont(choice)) {
      setVipDialog({ kind: 'font', name: fontRows.find((r) => r.choice === choice)?.name || choice })
      return
    }
    setTargetDialog({ choice, isDefault })
  }

  /** aplica ao destino escolhido (port do applyFontToTarget do xcoder) */
  const applyChoice = (choice: FontChoice, target: 'site' | 'editor' | 'all') => {
    const label = choice === 'default' ? t('th.fontDefault') : fontRows.find((r) => r.choice === choice)?.name || choice
    if (target === 'site') { setFont(choice); toast.success(`«${label}» ${t('th.toastAppliedSite')}`) }
    else if (target === 'editor') { setEditorFont(choice); toast.success(`«${label}» ${t('th.toastAppliedEditor')}`) }
    else { setFont(choice); setEditorFont(choice); toast.success(`«${label}» ${t('th.toastAppliedAll')}`) }
    setTargetDialog(null)
  }

  /** restaurar padrões (port dos resets do xcoder para a linha «Padrão») */
  const resetChoice = (target: 'site' | 'editor' | 'all') => {
    if (target === 'site') { setFont('default'); toast.success(t('th.toastResetSite')) }
    else if (target === 'editor') { setEditorFont('default'); toast.success(t('th.toastResetEditor')) }
    else { setFont('default'); setEditorFont('default'); toast.success(t('th.toastResetAll')) }
    setTargetDialog(null)
  }

  const onPickFile = (file: File | undefined) => {
    if (!file) return
    if (!isAllowedFontFile(file)) { toast.error(t('th.fontInvalid')); return }
    const guess = file.name.replace(/\.(ttf|otf|woff2?|ttc)$/i, '')
    setNameDialog({ file, name: guess })
  }

  const confirmAddFont = async () => {
    if (!nameDialog) return
    try {
      const meta = await addCustomFont(nameDialog.name, nameDialog.file)
      refreshCustoms()
      setNameDialog(null)
      toast.success(`«${meta.name}» ${t('th.fontAdded')}`)
    } catch (e) {
      const code = e instanceof Error ? e.message : ''
      if (code === 'exists') toast.error(t('th.fontExists'))
      else if (code === 'empty-name') toast.error(t('th.fontNameRequired'))
      else toast.error(t('th.fontAddFailed'))
    }
  }

  /** apagar fonte personalizada (port do deleteFont do xcoder: se estava em uso,
   *  os alvos voltam ao padrão antes de remover) */
  const confirmDeleteFont = async () => {
    if (!deleteTarget) return
    const usedBySite = isSite(deleteTarget.id)
    const usedByEditor = isEditor(deleteTarget.id)
    try {
      await deleteCustomFont(deleteTarget.id)
      if (usedBySite) setFont('default')
      if (usedByEditor) setEditorFont('default')
      refreshCustoms()
      const restored = [usedBySite ? t('th.badgeSite') : null, usedByEditor ? t('th.badgeEditor') : null].filter(Boolean)
      toast.success(`«${deleteTarget.name}» ${t('th.fontDeleted')}${restored.length ? ` — ${t('th.toastRestored')}: ${restored.join(', ')}` : ''}`)
    } catch {
      toast.error(t('th.fontDeleteFailed'))
    }
    setDeleteTarget(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* v2.82.0: responsivo no telemóvel — p menor, 90dvh (barra do navegador) e
          p-4 no mobile; o overflow real vinha do min-content das pré-visualizações
          de fonte (nowrap) — resolvido com min-w-0 no item da grade abaixo */}
      <DialogContent className="max-w-2xl max-h-[90dvh] p-4 sm:p-6 overflow-y-auto" data-testid="appearance-screen">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Palette className="w-5 h-5 text-primary" /> {t('th.customize')}</DialogTitle>
          <DialogDescription>{t('th.customizeHint')}</DialogDescription>
        </DialogHeader>

        {/* v2.82.0: min-w-0 — sem isto, o min-content das linhas de fonte (texto
            nowrap do preview) obrigava a grade do dialog a 584px e nada encolhia
            no telemóvel (modo/ambiente/destaque cortados fora do ecrã) */}
        <div className="space-y-6 min-w-0">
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

          {/* v2.158 (DI): MODO LEVE — telemóveis e redes lentas */}
          <section className="space-y-2">
            <SectionTitle>{t('th.lite')}</SectionTitle>
            <div className="flex items-start justify-between gap-3 rounded-xl border p-3" data-testid="appearance-lite-row">
              <div className="min-w-0 flex items-start gap-2.5">
                <Zap className={`mt-0.5 h-4 w-4 shrink-0 ${lite ? 'text-primary' : 'text-muted-foreground/50'}`} aria-hidden />
                <p className="text-[13px] leading-snug text-muted-foreground">{t('th.liteHint')}</p>
              </div>
              <Switch checked={lite} onCheckedChange={(v) => setLite(v)} aria-label={t('th.lite')} data-testid="appearance-lite-switch" />
            </div>
          </section>

          {/* Ambiente — coleção COMPLETA do xcoder (38) com busca (layout de seleção do themeSetting) */}
          <section className="space-y-2">
            <SectionTitle>{t('th.look')}</SectionTitle>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={lookQuery} onChange={(e) => setLookQuery(e.target.value)} placeholder={t('th.lookSearch')}
                data-testid="appearance-look-search" className="pl-8 h-9" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" data-testid="appearance-looks">
              {filteredLooks.map((l) => (
                <button key={l.key} onClick={() => chooseLook(l.key, l.vip)} title={t(`th.look_${l.key}`)} data-testid={`appearance-look-${l.key}`}
                  className={cn('rounded-xl border-2 p-2.5 text-left transition-colors',
                    look === l.key ? 'border-primary bg-primary/5' : l.vip ? 'border-amber-400/40 hover:border-amber-400/70' : 'border-border hover:border-muted-foreground/40')}>
                  <span className="flex h-8 w-full rounded-md overflow-hidden border border-black/10">
                    <span className="h-full w-1/2" style={{ backgroundColor: l.lightSwatch }} />
                    <span className="h-full w-1/2" style={{ backgroundColor: l.darkSwatch }} />
                  </span>
                  <span className="mt-1.5 flex items-center gap-1 text-xs font-medium">
                    {l.vip && <Crown className="h-3 w-3 shrink-0 text-amber-500" />}
                    <span className="truncate">{t(`th.look_${l.key}`)}</span>
                    {l.vip && <VipChip />}
                    {look === l.key && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
                  </span>
                </button>
              ))}
              {!filteredLooks.length && <p className="col-span-full py-4 text-center text-sm text-muted-foreground">{t('th.noResults')}</p>}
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
                  {/* v2.82.0: etiqueta só a partir de sm — no telemóvel 5 colunas
                      de ~50px reduziam cada nome a 2–3 letras */}
                  <span className="hidden sm:block text-[10px] leading-tight text-muted-foreground truncate w-full text-center">{a.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Fonte — GESTOR DE FONTES do xcoder: busca + lista com pré-visualização ao vivo,
              subtítulos, badges dos alvos, diálogo de destino, adicionar e apagar */}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <SectionTitle>{t('th.font')}</SectionTitle>
              <Button variant="outline" size="sm" className="h-8 shrink-0" data-testid="appearance-font-add"
                onClick={() => fileInputRef.current?.click()}>
                <Plus className="mr-1 h-3.5 w-3.5" /> {t('th.fontAdd')}
              </Button>
              <input ref={fileInputRef} type="file" accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
                className="hidden" data-testid="appearance-font-file"
                onChange={(e) => { onPickFile(e.target.files?.[0]); e.currentTarget.value = '' }} />
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={fontQuery} onChange={(e) => setFontQuery(e.target.value)} placeholder={t('th.fontSearch')}
                data-testid="appearance-font-search" className="pl-8 h-9" />
            </div>

            <div className="rounded-xl border" data-testid="appearance-fonts">
              {/* linha «Padrão» — sempre em cima (como a FontItem default do xcoder) */}
              <FontRow
                name={t('th.fontDefault')}
                stack={FONTS[0].stack}
                subtitle={t('th.fontSubDefault')}
                preview={t('th.fontPreview')}
                selected={false}
                badges={[
                  ...(font === 'default' ? [t('th.badgeSite')] : []),
                  ...(editorFont === 'default' ? [t('th.badgeEditor')] : []),
                ]}
                onSelect={() => setTargetDialog({ choice: 'default', isDefault: true })}
                testid="appearance-font-default"
              />
              {fontRows.map((r) => (
                <FontRow
                  key={r.choice}
                  name={r.name}
                  stack={r.stack}
                  subtitle={isVipFont(r.choice) && isVip === false ? t('th.fontSubVip') : isSite(r.choice) || isEditor(r.choice) ? t('th.fontSubApplied') : r.custom ? t('th.fontSubCustom') : t('th.fontSubBuiltin')}
                  preview={t('th.fontPreview')}
                  selected={isSite(r.choice) || isEditor(r.choice)}
                  vip={isVipFont(r.choice)}
                  badges={[
                    ...(isSite(r.choice) ? [t('th.badgeSite')] : []),
                    ...(isEditor(r.choice) ? [t('th.badgeEditor')] : []),
                  ]}
                  onSelect={() => openTargetDialog(r.choice, false)}
                  onDelete={r.custom ? () => setDeleteTarget(r.custom!) : undefined}
                  testid={`appearance-font-${r.choice}`}
                />
              ))}
              {!fontRows.length && <p className="px-3 py-4 text-center text-sm text-muted-foreground">{t('th.noResults')}</p>}
            </div>
            <p className="text-xs text-muted-foreground">{t('th.fontHint')}</p>
          </section>
        </div>

        {/* Diálogo de DESTINO — port do chooseApplyTarget do xcoder (App/Editor/Terminal/All → Site/Editores/Todos) */}
        <Dialog open={!!targetDialog} onOpenChange={(v) => !v && setTargetDialog(null)}>
          <DialogContent className="max-w-sm" data-testid="appearance-target-dialog">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Type className="h-4 w-4 text-primary" />
                {targetDialog?.isDefault ? t('th.fontDefault') : `«${fontRows.find((r) => r.choice === targetDialog?.choice)?.name || targetDialog?.choice}»`}
              </DialogTitle>
              <DialogDescription>{targetDialog?.isDefault ? t('th.fontResetHint') : t('th.fontApplyHint')}</DialogDescription>
            </DialogHeader>
            <div className="grid gap-2">
              {targetDialog?.isDefault ? (
                <>
                  <OptionRow label={t('th.fontResetSite')} onClick={() => resetChoice('site')} testid="appearance-apply-site" />
                  <OptionRow label={t('th.fontResetEditor')} onClick={() => resetChoice('editor')} testid="appearance-apply-editor" />
                  <OptionRow label={t('th.fontResetAll')} onClick={() => resetChoice('all')} testid="appearance-apply-all" />
                </>
              ) : (
                <>
                  <OptionRow label={t('th.fontTargetSite')} onClick={() => applyChoice(targetDialog!.choice, 'site')} testid="appearance-apply-site" />
                  <OptionRow label={t('th.fontTargetEditor')} onClick={() => applyChoice(targetDialog!.choice, 'editor')} testid="appearance-apply-editor" />
                  <OptionRow label={t('th.fontTargetAll')} onClick={() => applyChoice(targetDialog!.choice, 'all')} testid="appearance-apply-all" />
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Nome da nova fonte (port do prompt + validação do addNewFont do xcoder) */}
        <Dialog open={!!nameDialog} onOpenChange={(v) => !v && setNameDialog(null)}>
          <DialogContent className="max-w-sm" data-testid="appearance-font-name-dialog">
            <DialogHeader>
              <DialogTitle>{t('th.fontNameTitle')}</DialogTitle>
              <DialogDescription>{nameDialog?.file.name}</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Input value={nameDialog?.name || ''} onChange={(e) => setNameDialog((p) => (p ? { ...p, name: e.target.value } : p))}
                placeholder={t('th.fontNamePh')} data-testid="appearance-font-name" maxLength={40} autoFocus />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setNameDialog(null)}>{t('c.cancel')}</Button>
                <Button size="sm" onClick={confirmAddFont} disabled={!nameDialog?.name.trim()} data-testid="appearance-font-save">{t('c.save')}</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Confirmação de apagar (port do confirm do deleteFont do xcoder) */}
        <AlertDialog open={!!deleteTarget} onOpenChange={(v) => !v && setDeleteTarget(null)}>
          <AlertDialogContent data-testid="appearance-font-delete-dialog">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2"><Trash2 className="h-4 w-4 text-destructive" /> {t('th.fontDeleteTitle')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('th.fontDeleteConfirm')} «{deleteTarget?.name}»?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-wrap gap-2">
              <AlertDialogCancel>{t('c.cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteFont} data-testid="appearance-font-delete-confirm"
                className="bg-destructive text-white hover:bg-destructive/90">{t('c.delete')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* v2.81.0: item exclusivo VIP — upsell para quem não é VIP (→ /premium) */}
        <Dialog open={!!vipDialog} onOpenChange={(v) => !v && setVipDialog(null)}>
          <DialogContent className="max-w-sm" data-testid="appearance-vip-dialog">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-500" /> {t('th.vipCta')}
              </DialogTitle>
              <DialogDescription>
                {(vipDialog?.kind === 'font' ? t('th.vipFontLockHint') : t('th.vipLookLockHint')).replace('{name}', vipDialog?.name || '')}
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">{t('th.vipCtaHint')}</p>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setVipDialog(null)} data-testid="appearance-vip-later">{t('c.cancel')}</Button>
              <Button size="sm" onClick={goPremium} data-testid="appearance-vip-cta"
                className="bg-gradient-to-r from-amber-400 to-yellow-500 text-black hover:from-amber-500 hover:to-yellow-600">
                <Crown className="mr-1 h-3.5 w-3.5" /> {t('th.vipCta')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  )
}

/** Linha da lista de fontes — port do FontItem do xcoder: ícone, nome, subtítulo,
 *  pré-visualização NA PRÓPRIA fonte, badges dos alvos e ação de apagar.
 *  v2.81.0: fontes VIP mostram o selo exclusivo. */
function FontRow({ name, stack, subtitle, preview, selected, badges, vip, onSelect, onDelete, testid }: {
  name: string
  stack: string
  subtitle: string
  preview: string
  selected: boolean
  badges: string[]
  vip?: boolean
  onSelect: () => void
  onDelete?: () => void
  testid: string
}) {
  return (
    <div role="button" tabIndex={0} onClick={onSelect} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect() }}
      data-testid={testid}
      className={cn('flex w-full items-start gap-3 border-b px-3 py-2.5 text-left transition-colors last:border-b-0 cursor-pointer',
        selected ? 'bg-primary/5' : 'hover:bg-muted/50')}>
      <Type className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {vip && <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" />}
          <span className="truncate text-sm font-semibold">{name}</span>
          {selected && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
        </div>
        <div className="text-xs text-muted-foreground">{subtitle}</div>
        <div className="mt-1 truncate text-[13px] text-foreground/80" style={{ fontFamily: stack }}>
          {preview}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-1 pt-0.5">
        {vip && <VipChip />}
        {badges.map((b) => <TargetBadge key={b} label={b} />)}
        {onDelete && (
          <button role="button" tabIndex={0} aria-label={`delete ${name}`} data-testid={`${testid}-delete`}
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); onDelete() } }}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

/** Opção do diálogo de destino — fileiras inteiras clicáveis como o select() do xcoder */
function OptionRow({ label, onClick, testid }: { label: string; onClick: () => void; testid: string }) {
  return (
    <button onClick={onClick} data-testid={testid}
      className="rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5">
      {label}
    </button>
  )
}

// v2.79.0: os nomes das fontes são marca própria — exportado para testes/uso futuro
export type { ThemeFont }
