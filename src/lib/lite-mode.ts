// Carsai Academy — v2.158 (DI): MODO LEVE — interruptor nas definições de aparência
// que desliga animações/efeitos pesados (a cena three.js do herói, transições,
// parallax) para o telemóvel ficar rápido em redes lentas («ser leve no mobile»).
// O tema init (layout, beforeInteractive) aplica a classe .lite cedo — sem flash.
'use client'
import { useEffect, useState } from 'react'

const KEY = 'carsai_lite_mode'
/** Evento interno: o toggle avisa os ouvintes (cena 3D, hook) ao vivo. */
export const LITE_EVENT = 'carsai:lite'

export function liteModeOn(): boolean {
  if (typeof window === 'undefined') return false
  try { return localStorage.getItem(KEY) === '1' } catch { return false }
}

export function applyLiteClass(): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('lite', liteModeOn())
}

export function setLiteMode(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch { /* ignore */ }
  applyLiteClass()
  window.dispatchEvent(new Event(LITE_EVENT))
}

/** Hook reactivo — lê no mount e segue o toggle (mesmo separador + storage). */
export function useLiteMode(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const read = () => setOn(liteModeOn())
    read()
    window.addEventListener(LITE_EVENT, read)
    window.addEventListener('storage', read)
    return () => {
      window.removeEventListener(LITE_EVENT, read)
      window.removeEventListener('storage', read)
    }
  }, [])
  const set = (v: boolean) => { setLiteMode(v); setOn(v) }
  return [on, set]
}
