// Carsai Academy — v2.29: Embed nativo do Jitsi Meet para aulas ao vivo
// O formador não precisa de link externo: cada aula ganha uma sala Jitsi própria
// (CarsaiAcademy-<id da aula>) que formador e estudantes abrem EMBUTIDA na plataforma.
// Links meet.jit.si também são embutidos; Meet/Zoom/Teams continuam a abrir fora.
'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ExternalLink, Loader2, Radio, ShieldAlert } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

const JITSI_SCRIPT_URL = 'https://meet.jit.si/external_api.js'
let jitsiScriptPromise: Promise<boolean> | null = null

interface JitsiApiLike {
  dispose: () => void
  addListener?: (evt: string, fn: () => void) => void
}

/** Carrega o external_api.js do Jitsi uma única vez por página */
function loadJitsiScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  const w = window as unknown as { JitsiMeetExternalAPI?: unknown }
  if (w.JitsiMeetExternalAPI) return Promise.resolve(true)
  if (!jitsiScriptPromise) {
    jitsiScriptPromise = new Promise<boolean>((resolve) => {
      const s = document.createElement('script')
      s.src = JITSI_SCRIPT_URL
      s.async = true
      s.onload = () => resolve(true)
      s.onerror = () => { jitsiScriptPromise = null; resolve(false) }
      document.head.appendChild(s)
    })
  }
  return jitsiScriptPromise
}

/**
 * Sala Jitsi de uma aula ao vivo:
 *  - live_url de meet.jit.si → embute essa sala
 *  - sem live_url → sala automática e estável derivada do id da aula
 *  - outros provedores (Meet/Zoom/Teams) → null (abrem em nova janela)
 */
export function jitsiRoomFor(lessonId: string, liveUrl?: string | null): string | null {
  const url = (liveUrl || '').trim()
  if (url) {
    const m = url.match(/meet\.jit\.si\/([^/?#]+)/i)
    if (m) return decodeURIComponent(m[1])
    return null
  }
  return `CarsaiAcademy-${lessonId.replace(/[^a-zA-Z0-9]/g, '')}`
}

/** Mapa do locale da plataforma → locale do Jitsi Meet */
const JITSI_LANG: Record<string, string> = {
  pt: 'pt', en: 'en', es: 'es', fr: 'fr', de: 'de', ar: 'ar', sw: 'en', zh: 'zhCN',
}

/** Frame interno: monta a API do Jitsi num div e limpa ao desmontar */
function JitsiFrame({ room, displayName }: { room: string; displayName?: string | null }) {
  const { lang } = useI18n()
  const hostRef = useRef<HTMLDivElement | null>(null)
  const apiRef = useRef<JitsiApiLike | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let dead = false
    loadJitsiScript().then((ok) => {
      if (dead || !ok || !hostRef.current) { if (!dead) setStatus('error'); return }
      const Ctor = (window as unknown as { JitsiMeetExternalAPI?: new (domain: string, opts: Record<string, unknown>) => JitsiApiLike }).JitsiMeetExternalAPI
      if (!Ctor || !hostRef.current) { setStatus('error'); return }
      try {
        apiRef.current = new Ctor('meet.jit.si', {
          roomName: room,
          parentNode: hostRef.current,
          width: '100%',
          height: '100%',
          lang: JITSI_LANG[lang] || 'en',
          userInfo: displayName ? { displayName } : undefined,
          configOverwrite: {
            prejoinConfig: { enabled: false },
            startWithAudioMuted: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            DEFAULT_REMOTE_DISPLAY_NAME: '',
          },
        })
        setStatus('ready')
      } catch { setStatus('error') }
    })
    return () => {
      dead = true
      try { apiRef.current?.dispose() } catch { /* ignore */ }
      apiRef.current = null
    }
  }, [room])

  return (
    <div className="space-y-2">
      {status !== 'ready' && (
        <div className="h-72 flex flex-col items-center justify-center gap-3 text-muted-foreground rounded-xl bg-secondary/40">
          {status === 'loading'
            ? <Loader2 className="w-8 h-8 animate-spin text-primary" />
            : <ShieldAlert className="w-8 h-8 text-rose-500" />}
        </div>
      )}
      <div ref={hostRef} className={status === 'ready' ? 'w-full h-[62vh] rounded-xl overflow-hidden bg-black' : 'hidden'} data-testid="jitsi-embed" />
      {/* textos de estado fora do frame (o Jitsi não gosta de re-renders durante a montagem) */}
      <JitsiStatusText status={status} room={room} />
    </div>
  )
}

/** Textos de estado fora do frame (o Jitsi não gosta de re-renders durante a montagem) */
function JitsiStatusText({ status, room }: { status: 'loading' | 'ready' | 'error'; room: string }) {
  const { t } = useI18n()
  const openExternal = () => window.open(`https://meet.jit.si/${encodeURIComponent(room)}`, '_blank', 'noopener')
  if (status === 'loading') return <p className="text-xs text-muted-foreground text-center">{t('live.embedLoading')}</p>
  if (status === 'error') {
    return (
      <div className="flex flex-col items-center gap-2 pt-1">
        <p className="text-sm text-center text-muted-foreground max-w-xs">{t('live.embedError')}</p>
        <Button variant="outline" size="sm" onClick={openExternal}><ExternalLink className="w-4 h-4 mr-1.5" /> {t('live.embedOpenNew')}</Button>
      </div>
    )
  }
  return (
    <p className="text-xs text-muted-foreground text-center">
      {t('live.embedHint')}{' '}
      <button className="text-orange-600 hover:underline inline-flex items-center gap-1" onClick={openExternal}>
        {t('live.embedOpenNew')} <ExternalLink className="w-3 h-3" />
      </button>
    </p>
  )
}

/** Diálogo com a sala Jitsi embutida (formador e estudantes) */
export function JitsiDialog({ open, onClose, room, displayName, title }: {
  open: boolean
  onClose: () => void
  room: string | null
  displayName?: string | null
  title?: string
}) {
  const { t } = useI18n()
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
      <DialogContent className="max-w-4xl" data-testid="jitsi-dialog">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-rose-500" /> {title || t('live.embedTitle')}
          </DialogTitle>
        </DialogHeader>
        {open && room ? <JitsiFrame key={room} room={room} displayName={displayName} /> : null}
      </DialogContent>
    </Dialog>
  )
}
