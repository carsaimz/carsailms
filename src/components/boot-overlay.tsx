// Carsai LMS — v2.94.0: overlay de arranque — cobre a página INTEIRA até a
// base de dados responder (pedido do dono: «tela de loading overlay que cobre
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

  // rede lenta: mensagem «ainda a carregar» após 4 s (setState só no timer —
  // anti set-state-in-effect, padrão do projecto)
  useEffect(() => {
    if (sessionLoaded) return
    const iv = window.setTimeout(() => setSlow(true), 4000)
    return () => window.clearTimeout(iv)
  }, [sessionLoaded])

  // fade-out de 300 ms e desmontagem depois da transição
  useEffect(() => {
    if (!sessionLoaded) return
    const to = window.setTimeout(() => setGone(true), 350)
    return () => window.clearTimeout(to)
  }, [sessionLoaded])

  if (gone) return null
  return (
    <div
      data-testid="boot-overlay"
      aria-hidden={sessionLoaded || undefined}
      className={`fixed inset-0 z-[9999999] flex flex-col items-center justify-center gap-5 bg-background transition-opacity duration-300 ${sessionLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <img src="/logo.png" alt="Carsai LMS" className="w-24 h-24 object-contain select-none" draggable={false} />
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin text-primary" aria-hidden />
        <p className="text-sm" data-testid="boot-loading-text">{slow ? t('boot.slow') : t('boot.loading')}</p>
      </div>
    </div>
  )
}
