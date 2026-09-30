// Carsai LMS — v2.27: ponte nativa (Cordova) — renderizada apenas no bundle da app
'use client'
import { useEffect } from 'react'
import { useApp } from '@/store/app'

type NavWithApp = Navigator & {
  app?: { exitApp?: () => void }
  splashscreen?: { hide?: () => void }
}

/** PT: Botão "voltar" do Android (sai na raiz, navega para trás no resto),
 *  esconde o splash nativo e refresca a sessão quando a app volta ao foco.
 *  EN: Android "back" button (exits at root, goes back elsewhere), hides the
 *  native splash and refreshes the session when the app resumes. */
export default function NativeBridge() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_APP_BUNDLE !== '1') return
    const nav = navigator as NavWithApp
    let ready = false

    // v2.70: sincroniza a barra de estado nativa com o tema (ícones claros no
    // tema escuro, escuros no claro — o cabeçalho usa bg-background)
    type StatusBarPlugin = {
      styleLightContent?: () => void
      styleDefault?: () => void
      backgroundColorByHexString?: (hex: string) => void
    }
    const syncStatusBar = () => {
      const bar = (window as unknown as { StatusBar?: StatusBarPlugin }).StatusBar
      if (!bar) return
      const dark = document.documentElement.classList.contains('dark')
      try {
        if (dark) {
          bar.styleLightContent?.()
          bar.backgroundColorByHexString?.('#1c1917')
        } else {
          bar.styleDefault?.()
          bar.backgroundColorByHexString?.('#ffffff')
        }
      } catch { /* plugin ausente */ }
    }
    // acompanha as trocas de tema (next-themes alterna .dark no <html>)
    const themeObs = new MutationObserver(syncStatusBar)
    themeObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    const onBack = (e: Event) => {
      e.preventDefault()
      const path = useApp.getState().route.path
      const atRoot = !path || path === 'home' || path === 'auth'
      if (atRoot) {
        if (nav.app?.exitApp) nav.app.exitApp()
        else window.history.back()
        return
      }
      window.history.back()
    }
    const onResume = () => { void useApp.getState().refreshSession() }
    const onReady = () => {
      if (ready) return
      ready = true
      document.addEventListener('backbutton', onBack, false)
      document.addEventListener('resume', onResume, false)
      try { nav.splashscreen?.hide?.() } catch { /* plugin ausente */ }
      syncStatusBar()
    }

    document.addEventListener('deviceready', onReady, false)
    // cordova.js pode já estar pronto quando este componente monta
    if (typeof window !== 'undefined' && (window as { cordova?: unknown }).cordova) onReady()

    return () => {
      document.removeEventListener('deviceready', onReady)
      document.removeEventListener('backbutton', onBack)
      document.removeEventListener('resume', onResume)
      themeObs.disconnect()
    }
  }, [])
  return null
}
