import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Carsai Academy — configuração Capacitor (Android APK/AAB) — v2.87.0
 * App ID: com.carsaimz.lms
 *
 * PT: Estratégia app REAL — o APK contém a UI COMPLETA da plataforma (export
 *     estático gerado por scripts/build-app-export.mjs para www/; mesmos
 *     ecrãs, mesmos dados via API de produção com sessão Bearer). O Capacitor
 *     serve os assets no servidor local na RAIZ de https://localhost — sem o
 *     caminho /www/ do WebViewAssetLoader do Cordova, que 404ava todos os
 *     assets (_next/…) e abria a app «sem CSS e sem cliques» (v2.27–v2.43 e
 *     v2.84–v2.86.2). Se a UI não hidratar (WebView muito antigo), o watchdog
 *     injetado no export mostra «Abrir versão web» — a navegação para
 *     carsailms.vercel.app fica DENTRO da app (allowNavigation).
 * EN: Real-app strategy — the APK bundles the COMPLETE UI (static export; data
 *     flows to the production API with a Bearer session). Capacitor serves the
 *     assets at the ROOT of https://localhost. A hydration watchdog offers an
 *     in-app web fallback if the UI ever fails to boot.
 */
const config: CapacitorConfig = {
  appId: 'com.carsaimz.lms',
  appName: 'Carsai Academy',
  webDir: 'www',
  version: '3.0.0',
  android: {
    allowMixedContent: false,
    backgroundColor: '#1c1917',
  },
  server: {
    // Servidor local do Capacitor (assets embutidos) com scheme https —
    // o origin https://localhost já está na lista CORS da API de produção.
    androidScheme: 'https',
    cleartext: false,
    // Fallback de emergência do watchdog («Abrir versão web»): mantém a
    // navegação para a plataforma online dentro da WebView da app.
    allowNavigation: ['carsailms.vercel.app'],
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#1c1917',
      androidSplashResourceName: 'splash',
      showSpinner: false,
      // v2.94.0: era CENTER_CROP — escala a preencher e CORTA a imagem em ecrãs
      // altos (logo «esticado»). FIT_CENTER mantém a proporção e letterboxa no
      // backgroundColor da marca; os drawables port/land têm já a proporção certa.
      androidScaleType: 'FIT_CENTER',
    },
  },
}

export default config
