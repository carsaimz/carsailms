// Carsai LMS — Temas: modo claro/escuro/sistema + cor de destaque (accent)
// v2.18: "look" — ambientes completos que mudam o fundo (clássico, creme, OLED,
// oceano, floresta, cereja) em combinação com o modo claro/escuro e o accent.
// v2.43: +5 ambientes IMERSIVOS (néon, cyberpunk, pôr-do-sol, candy, café) que
// mudam TAMBÉM os textos e superfícies — pedido do dono ("mudar ambiente todo,
// desde fundo até textos").
// v2.47 (lote R): +5 accents (rosa, dourado, teal, céu, magenta) e +4 ambientes
// (areia, lavanda, menta, ardósia) — pedido "mais temas".
'use client'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeAccent = 'carsai' | 'ocean' | 'forest' | 'royal' | 'mono' | 'rose' | 'gold' | 'teal' | 'sky' | 'magenta'
export type ThemeLook = 'classic' | 'cream' | 'oled' | 'ocean' | 'forest' | 'cherry' | 'neon' | 'cyberpunk' | 'sunset' | 'candy' | 'coffee' | 'sand' | 'lavender' | 'mint' | 'slate'

export const ACCENTS: { key: ThemeAccent; label: string; swatch: string }[] = [
  { key: 'carsai', label: 'Carsai Red', swatch: '#dc2626' },
  { key: 'ocean', label: 'Ocean Blue', swatch: '#2563eb' },
  { key: 'forest', label: 'Forest Green', swatch: '#16a34a' },
  { key: 'royal', label: 'Royal Purple', swatch: '#7c3aed' },
  { key: 'mono', label: 'Mono', swatch: '#18181b' },
  { key: 'rose', label: 'Rose', swatch: '#e11d48' },
  { key: 'gold', label: 'Gold', swatch: '#d97706' },
  { key: 'teal', label: 'Teal', swatch: '#0d9488' },
  { key: 'sky', label: 'Sky', swatch: '#0284c7' },
  { key: 'magenta', label: 'Magenta', swatch: '#c026d3' },
]

/** Ambientes completos — mudam o fundo para além do claro/escuro (i18n via th.look*) */
export const LOOKS: { key: ThemeLook; lightSwatch: string; darkSwatch: string }[] = [
  { key: 'classic', lightSwatch: '#ffffff', darkSwatch: '#0f0f10' },
  { key: 'cream', lightSwatch: '#f7f1e3', darkSwatch: '#221c14' },
  { key: 'oled', lightSwatch: '#ffffff', darkSwatch: '#000000' },
  { key: 'ocean', lightSwatch: '#eef6fb', darkSwatch: '#0a1626' },
  { key: 'forest', lightSwatch: '#eef6ef', darkSwatch: '#0b1a10' },
  { key: 'cherry', lightSwatch: '#fbf0f1', darkSwatch: '#1e0d10' },
  { key: 'neon', lightSwatch: '#e8fbff', darkSwatch: '#07070f' },
  { key: 'cyberpunk', lightSwatch: '#f2f7f2', darkSwatch: '#0c0f14' },
  { key: 'sunset', lightSwatch: '#fdf3ec', darkSwatch: '#1a0f14' },
  { key: 'candy', lightSwatch: '#fdf0f7', darkSwatch: '#1c0d18' },
  { key: 'coffee', lightSwatch: '#f6f1ea', darkSwatch: '#181009' },
  { key: 'sand', lightSwatch: '#faf5ec', darkSwatch: '#1c180e' },
  { key: 'lavender', lightSwatch: '#f5f2fb', darkSwatch: '#161226' },
  { key: 'mint', lightSwatch: '#effaf4', darkSwatch: '#0c1c14' },
  { key: 'slate', lightSwatch: '#f3f5f8', darkSwatch: '#10141c' },
]

interface ThemeCtx {
  mode: ThemeMode
  accent: ThemeAccent
  look: ThemeLook
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  setAccent: (a: ThemeAccent) => void
  setLook: (l: ThemeLook) => void
}

const Ctx = createContext<ThemeCtx>({ mode: 'system', accent: 'carsai', look: 'classic', resolved: 'light', setMode: () => {}, setAccent: () => {}, setLook: () => {} })

const MODE_KEY = 'carsai_theme_mode'
const ACCENT_KEY = 'carsai_theme_accent'
const LOOK_KEY = 'carsai_theme_look'

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [accent, setAccentState] = useState<ThemeAccent>('carsai')
  const [look, setLookState] = useState<ThemeLook>('classic')
  const [resolved, setResolved] = useState<'light' | 'dark'>('light')

  const apply = useCallback((m: ThemeMode, a: ThemeAccent, l: ThemeLook) => {
    const isDark = m === 'dark' || (m === 'system' && systemDark())
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
    if (a === 'carsai') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', a)
    if (l === 'classic') root.removeAttribute('data-look')
    else root.setAttribute('data-look', l)
    setResolved(isDark ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    const savedMode = (localStorage.getItem(MODE_KEY) as ThemeMode) || 'system'
    const savedAccent = (localStorage.getItem(ACCENT_KEY) as ThemeAccent) || 'carsai'
    const savedLook = (localStorage.getItem(LOOK_KEY) as ThemeLook) || 'classic'
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setModeState(savedMode)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setAccentState(savedAccent)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setLookState(savedLook)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- aplicação do tema guardado
    apply(savedMode, savedAccent, savedLook)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if ((localStorage.getItem(MODE_KEY) as ThemeMode) === 'system' || !localStorage.getItem(MODE_KEY)) apply('system', savedAccent, savedLook) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [apply])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem(MODE_KEY, m)
    apply(m, accent, look)
  }, [accent, look, apply])

  const setAccent = useCallback((a: ThemeAccent) => {
    setAccentState(a)
    localStorage.setItem(ACCENT_KEY, a)
    apply(mode, a, look)
  }, [mode, look, apply])

  const setLook = useCallback((l: ThemeLook) => {
    setLookState(l)
    localStorage.setItem(LOOK_KEY, l)
    apply(mode, accent, l)
  }, [mode, accent, apply])

  return <Ctx.Provider value={{ mode, accent, look, resolved, setMode, setAccent, setLook }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)
