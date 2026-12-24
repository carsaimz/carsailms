// Carsai Academy — v2.167 (EK): diálogo «use a aplicação» — em ALGUMAS visitas ao
// site (regra do produto: «pode, em algumas vezes, aparecer») sugere abrir ou
// baixar a app, com a opção de continuar no navegador. Regras:
//   • só no SITE (nunca dentro da app nativa/Electron — isWebsite());
//   • no máximo 1× por 72 h; «continuar no navegador» silencia por 7 dias;
//   • aparece uns 4 s depois de a página abrir (nunca na primeira impressão);
//   • ~50% das visitas elegíveis (o «algumas vezes» do produto);
//   • botões EMPILHADOS verticalmente (regra de sempre) e vantagens à vista.
//   • «Abrir a aplicação» tenta o deep link carsailms://open (Android);
//     se 1,8 s depois a página ainda estiver à frente, mostra a dica de baixar.
'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Smartphone, WifiOff, BellRing, Zap, MonitorSmartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useI18n } from '@/lib/i18n'
import { isWebsite } from '@/lib/app-shell'
import { useApp } from '@/store/app'

const LAST_KEY = 'carsai:app-promo:last'
const SKIP_KEY = 'carsai:app-promo:skip'
const SHOW_AFTER_MS = 4_000
const COOLDOWN_MS = 72 * 3600_000
const SKIP_DAYS_MS = 7 * 24 * 3600_000

export function AppPromoDialog() {
  const { t } = useI18n()
  const { route } = useApp()
  const router = useRouter()
  const [shown, setShown] = useState(false)
  const [openTried, setOpenTried] = useState(false)

  useEffect(() => {
    if (!isWebsite()) return
    if (/download-app/i.test(window.location.pathname || '')) return
    try {
      const now = Date.now()
      const skipUntil = Number(localStorage.getItem(SKIP_KEY) || 0)
      if (skipUntil > now) return
      const last = Number(localStorage.getItem(LAST_KEY) || 0)
      if (now - last < COOLDOWN_MS) return
      if (Math.random() >= 0.5) return // «em algumas vezes» — não em todas
      const to = setTimeout(() => {
        setShown(true)
        try { localStorage.setItem(LAST_KEY, String(Date.now())) } catch { /* ignore */ }
      }, SHOW_AFTER_MS)
      return () => clearTimeout(to)
    } catch { /* storage indisponível */ }
  }, [])

  const skipForDays = useCallback((ms: number) => {
    try { localStorage.setItem(SKIP_KEY, String(Date.now() + ms)) } catch { /* ignore */ }
    setShown(false)
  }, [])

  const openApp = useCallback(() => {
    setOpenTried(true)
    try {
      const before = Date.now()
      window.location.href = 'carsailms://open'
      window.setTimeout(() => {
        // se a app abriu, a página perde o foco/oculta-se — se continua à frente
        // 1,8 s depois, nada abriu: a dica de baixar fica à vista
        if (!document.hidden && Date.now() - before >= 1_700) setOpenTried(true)
      }, 1_800)
    } catch { /* navegador bloqueou o esquema — segue a dica */ }
  }, [])

  const goDownload = useCallback(() => {
    try { localStorage.setItem(LAST_KEY, String(Date.now())) } catch { /* ignore */ }
    router.push('/download-app')
  }, [router])

  if (!shown) return null
  const onDownloadPage = route?.path === 'download-app'
  if (onDownloadPage) return null

  const advs: { Icon: React.ComponentType<{ className?: string }>; key: string }[] = [
    { Icon: WifiOff, key: 'ap.adv1' },
    { Icon: BellRing, key: 'ap.adv2' },
    { Icon: Zap, key: 'ap.adv3' },
    { Icon: MonitorSmartphone, key: 'ap.adv4' },
  ]

  return (
    <Dialog open={shown} onOpenChange={(o) => { if (!o) skipForDays(SKIP_DAYS_MS) }}>
      <DialogContent className="max-w-md" data-testid="app-promo">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Smartphone className="w-5 h-5 text-orange-600 shrink-0" /> {t('ap.title')}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-1">{t('ap.sub')}</p>
        <ul className="space-y-1.5 py-1">
          {advs.map(({ Icon, key }) => (
            <li key={key} className="flex items-start gap-2 text-sm">
              <Icon className="w-4 h-4 mt-0.5 text-orange-600 shrink-0" />
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
        {/* botões EMPILHADOS (regra) */}
        <div className="flex flex-col gap-2 pt-1">
          <Button onClick={openApp} size="lg" className="w-full" data-testid="app-promo-open">
            <Smartphone className="w-4 h-4 mr-2" /> {t('ap.open')}
          </Button>
          <Button onClick={goDownload} variant="outline" size="lg" className="w-full" data-testid="app-promo-download">
            {t('ap.download')}
          </Button>
          <Button onClick={() => skipForDays(SKIP_DAYS_MS)} variant="ghost" size="lg" className="w-full" data-testid="app-promo-continue">
            {t('ap.continue')}
          </Button>
        </div>
        {openTried && <p className="text-xs text-amber-600 text-center">{t('ap.fail')}</p>}
      </DialogContent>
    </Dialog>
  )
}
