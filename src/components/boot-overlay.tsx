// Carsai Academy — v2.94.0: overlay de arranque — cobre a página INTEIRA até a
// base de dados responder (Requisito: «tela de loading overlay que cobre
// página inteira até carregar banco de dados, em todos idiomas»).
// PT: Mostra o logo da marca (object-contain — nunca esticado) + texto
//     traduzido nos 8 idiomas + spinner. Depois de sessionLoaded faz fade-out
//     de 300 ms e desmonta. Com rede lenta troca a mensagem após 4 s.
// EN: Brand logo (object-contain — never stretched) + translated text +
//     spinner. Fades out once sessionLoaded and unmounts. On slow networks
//     the message changes after 4 s.
'use client'
import React, { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { useApp } from '@/store/app'

export function BootOverlay() {
  const { t } = useI18n()
  const sessionLoaded = useApp((s) => s.sessionLoaded)
  const [slow, setSlow] = useState(false)
  const [gone, setGone] = useState(false)
  // v2.158 (DF): rede/BD pendurada NUNCA mura o utilizador — aos 10 s o overlay
  // sai de qualquer forma (a UI segue reactiva: quando a sessão chegar, pinta).
  const [force, setForce] = useState(false)

  // rede lenta: mensagem «ainda a carregar» após 4 s (setState só no timer —
  // anti set-state-in-effect, padrão do projecto)
  useEffect(() => {
    if (sessionLoaded) return
    const iv = window.setTimeout(() => setSlow(true), 4000)
    const fs = window.setTimeout(() => setForce(true), 10000)
    return () => { window.clearTimeout(iv); window.clearTimeout(fs) }
  }, [sessionLoaded])

  // fade-out de 300 ms e desmontagem depois da transição
  useEffect(() => {
    if (!sessionLoaded && !force) return
    const to = window.setTimeout(() => setGone(true), 350)
    return () => window.clearTimeout(to)
  }, [sessionLoaded, force])

  if (gone) return null
  const leaving = sessionLoaded || force
  return (
    <div
      data-testid="boot-overlay"
      aria-hidden={leaving || undefined}
      className={`fixed inset-0 z-[9999999] flex flex-col items-center justify-center gap-5 bg-background transition-opacity duration-300 ${leaving ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <img src="/logo.png" alt="Carsai Academy" className="w-24 h-24 object-contain select-none" draggable={false} />
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin text-primary" aria-hidden />
        <p className="text-sm" data-testid="boot-loading-text">{slow ? t('boot.slow') : t('boot.loading')}</p>
      </div>
    </div>
  )
}
