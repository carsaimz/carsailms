// Carsai Academy — ponte nativa — v2.139: Capacitor @capacitor/app (a era Cordova
// acabou: `deviceready`/`backbutton` DOM nunca disparam no Capacitor e o
// listener antigo MORRIA antes de registar o voltar — o botão ficava à mercê
// do comportamento nativo por omissão).
'use client'
import { useEffect } from 'react'
import { useApp, getAppHistoryDepth } from '@/store/app'

type NavWithSplash = Navigator & {
  splashscreen?: { hide?: () => void }
}

/** PT: Botão "voltar" do Android — v2.139 (AM): listener DETERMINÍSTICO do
 *  Capacitor (registrar um listener backButton assume o controlo completo do
 *  comportamento nativo). Regras:
 *    1. na raiz (home/auth) → exitApp() — fechar a app de verdade;
 *    2. com navegação desta sessão para desfazer (getAppHistoryDepth() > 0) →
 *       history.back() — o popstate do router actualiza a UI;
 *    3. sem histórico desta sessão (chegou por deep link em arranque a frio) →
 *       navigate('home') — primeiro volta ao início, o toque seguinte sai.
 *  Além disso: appStateChange refresca a sessão ao voltar ao foco, a barra de
 *  estado acompanha o tema e o splash é escondido quando a UI arranca.
 *  EN: Android back button — deterministic Capacitor listener: exit at root,
 *  history.back() when in-session navigation exists, navigate home when the
 *  app was cold-started by a deep link. Also: session refresh on resume,
 *  theme-synced status bar, splash hide on boot. */
export default function NativeBridge() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_APP_BUNDLE !== '1') return
    const nav = navigator as NavWithSplash
    let cancelled = false
    let removeListeners: (() => void) | null = null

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

    // v2.139 (AM): listeners @capacitor/app — import a pedido (zero custo web)
    const install = async () => {
      try {
        const { App } = await import('@capacitor/app')
        if (cancelled) return
        const back = await App.addListener('backButton', () => {
          const { route, navigate } = useApp.getState()
          const path = route?.path || 'home'
          const atRoot = path === 'home' || path === 'auth'
          if (atRoot) {
            // na raiz não há «para trás» — fechar a app (o que o utilizador
            // esperava e nunca acontecia: «não volta e nem fecha app»)
            void App.exitApp()
            return
          }
          if (getAppHistoryDepth() > 0) {
            // há navegação desta sessão — desfazer a última (popstate → router)
            window.history.back()
            return
          }
          // cold start por deep link: não há histórico — primeiro volta à home,
          // o toque seguinte (na raiz) sai
          navigate('home')
        })
        const state = await App.addListener('appStateChange', ({ isActive }) => {
          // resume: revalida a sessão (padrão offline-first — a cache pinta já,
          // a rede corrige; falhanço de rede NUNCA desloga quem tem cache)
          if (isActive) void useApp.getState().refreshSession()
        })
        removeListeners = () => {
          void back.remove()
          void state.remove()
        }
      } catch { /* plugin ausente (web/desktop) — silencioso */ }
    }
    void install()

    try { nav.splashscreen?.hide?.() } catch { /* splash já auto-escondido */ }
    syncStatusBar()

    return () => {
      cancelled = true
      removeListeners?.()
      themeObs.disconnect()
    }
  }, [])
  return null
}
