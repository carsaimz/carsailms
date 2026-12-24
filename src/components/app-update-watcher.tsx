// Carsai Academy — v2.117.0: VIGIA de actualizações da APP (global)
// PT: Nas apps (Electron/Android) verifica actualizações AO ABRIR (em segundo
//     plano, 8 s depois do arranque) e DEPOIS A CADA 30 MINUTOS (regra: «assim
//     que houver, deve notificar (através de um diálogo)… verificação periódica
//     (a cada 30 minutos) e mandar notificação temporária»).
//     — 1.ª detecção nesta sessão → DIÁLOGO com «Baixar agora» (in-app),
//       «Abrir na web» (fallback) e «Mais tarde»;
//     — detecções seguintes (o utilizador ainda não instalou) → TOAST temporário.
//     O diálogo não volta a abrir para a mesma versão (memorizado em
//     localStorage) — evita martelar quem adia a actualização.
// EN: In-app update watcher: checks 8 s after boot and every 30 minutes. First
//     detection per session → dialog with in-app download + web fallback;
//     later detections → temporary toast. Dialog shown once per version.
'use client'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Download, Globe, RefreshCw } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { APP_BUNDLE } from '@/lib/app-shell'
import { APP_VERSION } from '@/lib/version'
import {
  fetchAppVersion, fetchLatest, inAppDownload, newerThan, openWebDownload,
  shellInfo, shouldAutoCheck, type ShellInfo,
} from '@/lib/app-update'

const CHECK_FIRST_MS = 8_000          // 1.ª verificação: 8 s após abrir (segundo plano)
const CHECK_PERIOD_MS = 30 * 60_000   // periódica: cada 30 minutos
const DLG_KEY = 'carsai_update_dialog_version'

export default function AppUpdateWatcher() {
  const { t } = useI18n()
  const [avail, setAvail] = useState<null | { version: string; size?: number | null }>(null)
  const [busy, setBusy] = useState(false)
  const shellRef = useRef<ShellInfo>({ kind: 'other', version: null })
  const dlgShownRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!shouldAutoCheck()) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null
    const interval: ReturnType<typeof setInterval> | null = null

    const alreadyDialogged = (v: string) => {
      if (dlgShownRef.current.has(v)) return true
      try {
        const prev = window.localStorage.getItem(DLG_KEY)
        if (prev === v) { dlgShownRef.current.add(v); return true }
      } catch { /* storage indisponível */ }
      return false
    }
    const markDialogged = (v: string) => {
      dlgShownRef.current.add(v)
      try { window.localStorage.setItem(DLG_KEY, v) } catch { /* sem storage */ }
    }

    const check = (first: boolean) => {
      if (cancelled) return
      void (async () => {
        try {
          const shell = await shellInfo()
          if (cancelled) return
          shellRef.current = shell
          // sem versão de shell conhecida não há com que comparar (bundle web puro)
          const cur = shell.version || (APP_BUNDLE ? APP_VERSION : null)
          if (!cur) return
          const info = await fetchAppVersion()
          if (cancelled || !info) return
          const latest = fetchLatest(info, shell.kind)
          if (!latest || !newerThan(latest.version, cur)) return
          if (first || !alreadyDialogged(latest.version)) {
            if (!alreadyDialogged(latest.version)) markDialogged(latest.version)
            if (cancelled) return
            setAvail(latest.version ? { version: latest.version, size: latest.size ?? null } : null)
          } else {
            // notificação TEMPORÁRIA nas verificações seguintes (30/30 min)
            toast.info(t('upd.toast').replace('{v}', latest.version), { duration: 6000 })
          }
        } catch { /* sem rede — tenta de novo no próximo ciclo */ }
      })()
    }

    timer = setTimeout(() => check(true), CHECK_FIRST_MS)
    const iv = setInterval(() => check(false), CHECK_PERIOD_MS)
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
      void interval
      clearInterval(iv)
    }
  }, [t])

  /** download IN-APP; se a plataforma não permitir, cai para a web */
  const download = () => {
    setBusy(true)
    void (async () => {
      try {
        // v2.124: a VERSÃO da shell decide o caminho — app antiga (sem listener
        // nativo de downloads) baixa no browser do sistema; app nova usa o
        // DownloadManager do Android com progresso nas notificações
        const shell = shellRef.current.version ? shellRef.current : await shellInfo()
        shellRef.current = shell
        const ok = inAppDownload(shell.kind, shell.version)
        if (ok) {
          const key = shell.kind === 'android' ? 'upd.downloadStartedApp' : 'upd.downloadStarted'
          toast.success(t(key), { duration: 6000 })
        } else {
          openWebDownload()
        }
      } finally {
        setBusy(false)
        setAvail(null)
      }
    })()
  }

  if (!avail) return null
  return (
    <Dialog open onOpenChange={(o) => { if (!o) setAvail(null) }}>
      <DialogContent className="max-w-md" data-testid="app-update-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><RefreshCw className="w-4 h-4 text-orange-500" /> {t('upd.title')}</DialogTitle>
          <DialogDescription>
            {t('upd.desc').replace('{v}', avail.version)}
            {avail.size ? ` (${Math.max(1, Math.round((avail.size || 0) / 1024 / 1024))} MB)` : ''}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => setAvail(null)} data-testid="app-update-later">{t('upd.later')}</Button>
          <Button variant="outline" onClick={() => { openWebDownload(); setAvail(null) }} data-testid="app-update-web">
            <Globe className="w-4 h-4 mr-1.5" /> {t('upd.openWeb')}
          </Button>
          <Button className="bg-orange-600 hover:bg-orange-700" onClick={download} disabled={busy} data-testid="app-update-download">
            <Download className="w-4 h-4 mr-1.5" /> {t('upd.downloadNow')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
