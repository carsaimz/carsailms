// Carsai LMS — Temas: modo claro/escuro/sistema + cor de destaque (accent)
// v2.18: "look" — ambientes completos que mudam o fundo (clássico, creme, OLED,
// oceano, floresta, cereja) em combinação com o modo claro/escuro e o accent.
// v2.43: +5 ambientes IMERSIVOS (néon, cyberpunk, pôr-do-sol, candy, café) que
// mudam TAMBÉM os textos e superfícies — pedido do dono ("mudar ambiente todo,
// desde fundo até textos").
// v2.47 (lote R): +5 accents (rosa, dourado, teal, céu, magenta) e +4 ambientes
// (areia, lavanda, menta, ardósia) — pedido "mais temas".
// v2.79.0: FONTE do texto escolhível (data-font no <html>, Google Fonts) + 6 temas
// completos trazidos do carsaimz/xcoder (fork do Acode): xcoder, aurora, nord,
// matcha, mocha e sakura — paletas fiéis ao preInstalled.js (visual inteiro:
// fundo, cartas, letras e destaque) + tela «Personalizar aparência».
'use client'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeAccent = 'carsai' | 'ocean' | 'forest' | 'royal' | 'mono' | 'rose' | 'gold' | 'teal' | 'sky' | 'magenta'
export type ThemeLook = 'classic' | 'cream' | 'oled' | 'ocean' | 'forest' | 'cherry' | 'neon' | 'cyberpunk' | 'sunset' | 'candy' | 'coffee' | 'sand' | 'lavender' | 'mint' | 'slate' | 'xcoder' | 'aurora' | 'nord' | 'matcha' | 'mocha' | 'sakura'
export type ThemeFont = 'default' | 'inter' | 'roboto' | 'poppins' | 'montserrat' | 'nunito' | 'opensans' | 'merriweather' | 'lora'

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
  // v2.79.0: temas do xcoder (Acode fork) — swatches tirados das próprias paletas
  { key: 'xcoder', lightSwatch: '#f0eff7', darkSwatch: '#2c2a3e' },
  { key: 'aurora', lightSwatch: '#ebf5f4', darkSwatch: '#112832' },
  { key: 'nord', lightSwatch: '#eceff4', darkSwatch: '#2e3440' },
  { key: 'matcha', lightSwatch: '#f0f6ee', darkSwatch: '#16221d' },
  { key: 'mocha', lightSwatch: '#f6f0ea', darkSwatch: '#2b201a' },
  { key: 'sakura', lightSwatch: '#f8eaf0', darkSwatch: '#1e161b' },
]

/** v2.79.0: fontes do texto — 'default' = pilha do sistema (como sempre foi). */
export const FONTS: { key: ThemeFont; label: string; stack: string }[] = [
  { key: 'default', label: 'System', stack: "ui-sans-serif, system-ui, sans-serif" },
  { key: 'inter', label: 'Inter', stack: "'Inter', sans-serif" },
  { key: 'roboto', label: 'Roboto', stack: "'Roboto', sans-serif" },
  { key: 'poppins', label: 'Poppins', stack: "'Poppins', sans-serif" },
  { key: 'montserrat', label: 'Montserrat', stack: "'Montserrat', sans-serif" },
  { key: 'nunito', label: 'Nunito', stack: "'Nunito', sans-serif" },
  { key: 'opensans', label: 'Open Sans', stack: "'Open Sans', sans-serif" },
  { key: 'merriweather', label: 'Merriweather', stack: "'Merriweather', serif" },
  { key: 'lora', label: 'Lora', stack: "'Lora', serif" },
]

interface ThemeCtx {
  mode: ThemeMode
  accent: ThemeAccent
  look: ThemeLook
  font: ThemeFont
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  setAccent: (a: ThemeAccent) => void
  setLook: (l: ThemeLook) => void
  setFont: (f: ThemeFont) => void
}

const Ctx = createContext<ThemeCtx>({ mode: 'system', accent: 'carsai', look: 'classic', font: 'default', resolved: 'light', setMode: () => {}, setAccent: () => {}, setLook: () => {}, setFont: () => {} })

const MODE_KEY = 'carsai_theme_mode'
const ACCENT_KEY = 'carsai_theme_accent'
const LOOK_KEY = 'carsai_theme_look'
const FONT_KEY = 'carsai_theme_font'

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [accent, setAccentState] = useState<ThemeAccent>('carsai')
  const [look, setLookState] = useState<ThemeLook>('classic')
  const [font, setFontState] = useState<ThemeFont>('default')
  const [resolved, setResolved] = useState<'light' | 'dark'>('light')

  const apply = useCallback((m: ThemeMode, a: ThemeAccent, l: ThemeLook, f: ThemeFont) => {
    const isDark = m === 'dark' || (m === 'system' && systemDark())
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
    if (a === 'carsai') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', a)
    if (l === 'classic') root.removeAttribute('data-look')
    else root.setAttribute('data-look', l)
    // v2.79.0: fonte do texto no <html> — 'default' remove o atributo (pilha do sistema)
    if (f === 'default') root.removeAttribute('data-font')
    else root.setAttribute('data-font', f)
    setResolved(isDark ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    const savedMode = (localStorage.getItem(MODE_KEY) as ThemeMode) || 'system'
    const savedAccent = (localStorage.getItem(ACCENT_KEY) as ThemeAccent) || 'carsai'
    const savedLook = (localStorage.getItem(LOOK_KEY) as ThemeLook) || 'classic'
    const savedFont = (localStorage.getItem(FONT_KEY) as ThemeFont) || 'default'
    // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura pós-hidratação do localStorage
    setModeState(savedMode)

    setAccentState(savedAccent)

    setLookState(savedLook)

    setFontState(savedFont)

    apply(savedMode, savedAccent, savedLook, savedFont)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if ((localStorage.getItem(MODE_KEY) as ThemeMode) === 'system' || !localStorage.getItem(MODE_KEY)) apply('system', savedAccent, savedLook, savedFont) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [apply])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem(MODE_KEY, m)
    apply(m, accent, look, font)
  }, [accent, look, font, apply])

  const setAccent = useCallback((a: ThemeAccent) => {
    setAccentState(a)
    localStorage.setItem(ACCENT_KEY, a)
    apply(mode, a, look, font)
  }, [mode, look, font, apply])

  const setLook = useCallback((l: ThemeLook) => {
    setLookState(l)
    localStorage.setItem(LOOK_KEY, l)
    apply(mode, accent, l, font)
  }, [mode, accent, font, apply])

  // v2.79.0: guarda e aplica a fonte escolhida
  const setFont = useCallback((f: ThemeFont) => {
    setFontState(f)
    localStorage.setItem(FONT_KEY, f)
    apply(mode, accent, look, f)
  }, [mode, accent, look, apply])

  return <Ctx.Provider value={{ mode, accent, look, font, resolved, setMode, setAccent, setLook, setFont }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)
