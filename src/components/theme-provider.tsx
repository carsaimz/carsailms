// Carsai LMS — Temas: modo claro/escuro/sistema + cor de destaque (accent)
'use client'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeAccent = 'carsai' | 'ocean' | 'forest' | 'royal' | 'mono'

export const ACCENTS: { key: ThemeAccent; label: string; swatch: string }[] = [
  { key: 'carsai', label: 'Carsai Red', swatch: '#dc2626' },
  { key: 'ocean', label: 'Ocean Blue', swatch: '#2563eb' },
  { key: 'forest', label: 'Forest Green', swatch: '#16a34a' },
  { key: 'royal', label: 'Royal Purple', swatch: '#7c3aed' },
  { key: 'mono', label: 'Mono', swatch: '#18181b' },
]

interface ThemeCtx {
  mode: ThemeMode
  accent: ThemeAccent
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  setAccent: (a: ThemeAccent) => void
}

const Ctx = createContext<ThemeCtx>({ mode: 'system', accent: 'carsai', resolved: 'light', setMode: () => {}, setAccent: () => {} })

const MODE_KEY = 'carsai_theme_mode'
const ACCENT_KEY = 'carsai_theme_accent'

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [accent, setAccentState] = useState<ThemeAccent>('carsai')
  const [resolved, setResolved] = useState<'light' | 'dark'>('light')

  const apply = useCallback((m: ThemeMode, a: ThemeAccent) => {
    const isDark = m === 'dark' || (m === 'system' && systemDark())
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
    if (a === 'carsai') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', a)
    setResolved(isDark ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    const savedMode = (localStorage.getItem(MODE_KEY) as ThemeMode) || 'system'
    const savedAccent = (localStorage.getItem(ACCENT_KEY) as ThemeAccent) || 'carsai'
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setModeState(savedMode)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setAccentState(savedAccent)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    apply(savedMode, savedAccent)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if ((localStorage.getItem(MODE_KEY) as ThemeMode) === 'system' || !localStorage.getItem(MODE_KEY)) apply('system', savedAccent) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [apply])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem(MODE_KEY, m)
    apply(m, accent)
  }, [accent, apply])

  const setAccent = useCallback((a: ThemeAccent) => {
    setAccentState(a)
    localStorage.setItem(ACCENT_KEY, a)
    apply(mode, a)
  }, [mode, apply])

  return <Ctx.Provider value={{ mode, accent, resolved, setMode, setAccent }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)
