// Carsai Academy — v2.51 (Lote T-1): registo global do service worker
// Activa o offline shell (cache das páginas visitadas + /offline.html) e o
// push (v2.35) em todas as plataformas sem depender do card do perfil.
'use client'
import { useEffect } from 'react'

export default function SwRegister() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    // evita conflito com apps nativas Cordova (WebView sem SW fiável)
    if ((window as unknown as { CORDOVA?: boolean }).CORDOVA) return
    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => { /* silencioso */ })
    }
    if (document.readyState === 'complete') register()
    else {
      window.addEventListener('load', register, { once: true })
      return () => window.removeEventListener('load', register)
    }
  }, [])
  return null
}
