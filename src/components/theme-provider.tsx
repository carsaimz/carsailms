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
// v2.80.0: coleção COMPLETA do xcoder (pedido do dono: "Pegou só 6? Porque não
// todos?") — +17 ambientes (dark, light, glass, glass-dark, bump, bling, moon,
// atticus, tomyris, menes, obsidian, ember, dusk, carbon, sandstone, blossom,
// legacy) e as paletas de oled/ocean/neon/sunset/mint passam a ser as autênticas.
// FONTE: gestor de fontes do xcoder portado (pedido: "pegasse fontes e seu
// layout de seleção, incluindo lógicas") — alvos «site» e «editores", +3 fontes
// mono do bundle (Fira Code, JetBrains Mono, Roboto Mono) e fontes PERSONALIZADAS
// do utilizador (ficheiro .ttf/.otf/.woff → IndexedDB + @font-face, ver
// src/lib/custom-fonts.ts).
// v2.81.0: VIP — parte dos ambientes e das fontes passa a ser EXCLUSIVA para
// membros VIP (pedido do dono: "selecione algumas fontes e temas só para VIP
// (pelo menos 2 podem ser free)"). 10 ambientes VIP + 28 livres, 4 fontes VIP
// + 8 livres (a Padrão e as personalizadas ficam sempre livres); o bloqueio é
// na seleção (appearance-screen/theme-toggle) e escolhas VIP guardadas são
// repostas quando o VIP expira. CORREÇÃO: oled/ocean/neon/sunset/mint estavam
// DUPLICADOS na lista (entrada antiga + autêntica da v2.80.0) — ficam só as
// autênticas (38 ambientes únicos, antes 43 cartões com chaves repetidas).
'use client'
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ThemeAccent = 'carsai' | 'ocean' | 'forest' | 'royal' | 'mono' | 'rose' | 'gold' | 'teal' | 'sky' | 'magenta'
export type ThemeLook = 'classic' | 'cream' | 'oled' | 'ocean' | 'forest' | 'cherry' | 'neon' | 'cyberpunk' | 'sunset' | 'candy' | 'coffee' | 'sand' | 'lavender' | 'mint' | 'slate' | 'xcoder' | 'aurora' | 'nord' | 'matcha' | 'mocha' | 'sakura' | 'dark' | 'light' | 'glass' | 'glass-dark' | 'bump' | 'bling' | 'moon' | 'atticus' | 'tomyris' | 'menes' | 'obsidian' | 'ember' | 'dusk' | 'carbon' | 'sandstone' | 'blossom' | 'legacy'
export type ThemeFont = 'default' | 'inter' | 'roboto' | 'poppins' | 'montserrat' | 'nunito' | 'opensans' | 'merriweather' | 'lora' | 'firacode' | 'jetbrains' | 'robotomono'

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
/** v2.81.0: `vip: true` = exclusivo para membros VIP (coroa no seletor; bloqueado para os restantes). */
export const LOOKS: { key: ThemeLook; lightSwatch: string; darkSwatch: string; vip?: boolean }[] = [
  { key: 'classic', lightSwatch: '#ffffff', darkSwatch: '#0f0f10' },
  { key: 'cream', lightSwatch: '#f7f1e3', darkSwatch: '#221c14' },
  { key: 'forest', lightSwatch: '#eef6ef', darkSwatch: '#0b1a10' },
  { key: 'cherry', lightSwatch: '#fbf0f1', darkSwatch: '#1e0d10' },
  { key: 'cyberpunk', lightSwatch: '#f2f7f2', darkSwatch: '#0c0f14', vip: true },
  { key: 'candy', lightSwatch: '#fdf0f7', darkSwatch: '#1c0d18' },
  { key: 'coffee', lightSwatch: '#f6f1ea', darkSwatch: '#181009' },
  { key: 'sand', lightSwatch: '#faf5ec', darkSwatch: '#1c180e' },
  { key: 'lavender', lightSwatch: '#f5f2fb', darkSwatch: '#161226' },
  { key: 'slate', lightSwatch: '#f3f5f8', darkSwatch: '#10141c' },
  // v2.79.0: temas do xcoder (Acode fork) — swatches tirados das próprias paletas
  { key: 'xcoder', lightSwatch: '#f0eff7', darkSwatch: '#2c2a3e' },
  { key: 'aurora', lightSwatch: '#ebf5f4', darkSwatch: '#112832', vip: true },
  { key: 'nord', lightSwatch: '#eceff4', darkSwatch: '#2e3440', vip: true },
  { key: 'matcha', lightSwatch: '#f0f6ee', darkSwatch: '#16221d' },
  { key: 'mocha', lightSwatch: '#f6f0ea', darkSwatch: '#2b201a' },
  { key: 'sakura', lightSwatch: '#f8eaf0', darkSwatch: '#1e161b' },
  // v2.80.0: coleção COMPLETA do xcoder (28 paletas reais — system/custom não
  // se aplicam: o Modo e o Destaque já fazem isso); oled/ocean/neon/sunset/mint
  // com as paletas AUTÊNTICAS (as aproximações antigas foram removidas na
  // v2.81.0 — estavam duplicadas nesta lista)
  { key: 'oled', lightSwatch: '#ffffff', darkSwatch: '#000000' },
  { key: 'ocean', lightSwatch: 'rgb(238, 238, 244)', darkSwatch: 'rgb(32, 32, 44)' },
  { key: 'neon', lightSwatch: 'rgb(240, 240, 242)', darkSwatch: 'rgb(15, 15, 17)', vip: true },
  { key: 'sunset', lightSwatch: 'rgb(255, 251, 247)', darkSwatch: 'rgb(36, 28, 20)' },
  { key: 'mint', lightSwatch: 'rgb(250, 253, 252)', darkSwatch: 'rgb(20, 36, 31)' },
  { key: 'dark', lightSwatch: 'rgb(239, 241, 243)', darkSwatch: 'rgb(35, 39, 42)' },
  { key: 'light', lightSwatch: 'rgb(255, 255, 255)', darkSwatch: 'rgb(28, 28, 28)' },
  { key: 'glass', lightSwatch: 'rgb(255, 255, 255)', darkSwatch: 'rgb(28, 28, 28)' },
  { key: 'glass-dark', lightSwatch: 'rgb(238, 238, 244)', darkSwatch: 'rgb(24, 24, 32)', vip: true },
  { key: 'bump', lightSwatch: 'rgb(237, 239, 245)', darkSwatch: 'rgb(36, 40, 52)' },
  { key: 'bling', lightSwatch: 'rgb(238, 235, 247)', darkSwatch: 'rgb(25, 20, 40)', vip: true },
  { key: 'moon', lightSwatch: 'rgb(236, 240, 246)', darkSwatch: 'rgb(26, 32, 42)', vip: true },
  { key: 'atticus', lightSwatch: 'rgb(242, 241, 239)', darkSwatch: 'rgb(38, 36, 33)' },
  { key: 'tomyris', lightSwatch: 'rgb(247, 235, 243)', darkSwatch: 'rgb(32, 18, 28)' },
  { key: 'menes', lightSwatch: 'rgb(237, 240, 245)', darkSwatch: 'rgb(28, 32, 40)' },
  { key: 'obsidian', lightSwatch: 'rgb(240, 240, 242)', darkSwatch: 'rgb(28, 27, 31)', vip: true },
  { key: 'ember', lightSwatch: 'rgb(246, 239, 236)', darkSwatch: 'rgb(32, 24, 20)' },
  { key: 'dusk', lightSwatch: 'rgb(237, 235, 247)', darkSwatch: 'rgb(20, 18, 35)' },
  { key: 'carbon', lightSwatch: 'rgb(240, 240, 242)', darkSwatch: 'rgb(22, 22, 24)' },
  { key: 'sandstone', lightSwatch: 'rgb(252, 248, 242)', darkSwatch: 'rgb(36, 30, 20)' },
  { key: 'blossom', lightSwatch: 'rgb(254, 250, 251)', darkSwatch: 'rgb(36, 20, 24)', vip: true },
  { key: 'legacy', lightSwatch: 'rgb(235, 235, 247)', darkSwatch: 'rgb(153, 153, 255)', vip: true },
]

/** v2.79.0: fontes do texto — 'default' = pilha do sistema (como sempre foi).
 *  v2.80.0: +3 fontes mono do bundle do xcoder (Fira Code, JetBrains Mono,
 *  Roboto Mono) — ideais para os editores de conteúdo; fontes PERSONALIZADAS
 *  (upload do utilizador) não estão aqui: têm registo próprio em
 *  src/lib/custom-fonts.ts e entram na lista dinamicamente. */
/** v2.81.0: `vip: true` = fonte exclusiva para membros VIP; as PERSONALIZADAS
 *  (fora desta lista) e a Padrão são sempre livres. */
export const FONTS: { key: ThemeFont; label: string; stack: string; vip?: boolean }[] = [
  { key: 'default', label: 'System', stack: "ui-sans-serif, system-ui, sans-serif" },
  { key: 'inter', label: 'Inter', stack: "'Inter', sans-serif" },
  { key: 'roboto', label: 'Roboto', stack: "'Roboto', sans-serif" },
  { key: 'poppins', label: 'Poppins', stack: "'Poppins', sans-serif" },
  { key: 'montserrat', label: 'Montserrat', stack: "'Montserrat', sans-serif", vip: true },
  { key: 'nunito', label: 'Nunito', stack: "'Nunito', sans-serif" },
  { key: 'opensans', label: 'Open Sans', stack: "'Open Sans', sans-serif" },
  { key: 'merriweather', label: 'Merriweather', stack: "'Merriweather', serif", vip: true },
  { key: 'lora', label: 'Lora', stack: "'Lora', serif" },
  { key: 'firacode', label: 'Fira Code', stack: "'Fira Code', ui-monospace, monospace", vip: true },
  { key: 'jetbrains', label: 'JetBrains Mono', stack: "'JetBrains Mono', ui-monospace, monospace", vip: true },
  { key: 'robotomono', label: 'Roboto Mono', stack: "'Roboto Mono', ui-monospace, monospace" },
]

/** v2.80.0: fonte de UM alvo — 'default', chave integrada ou id de fonte personalizada */
export type FontChoice = ThemeFont | (string & {})

/** Pilha CSS de uma escolha de fonte (integrada → stack fixo; personalizada → nome @font-face). */
export function fontStackFor(choice: FontChoice): string {
  const builtin = FONTS.find((f) => f.key === choice)
  if (builtin) return builtin.stack
  return `"${choice}", ui-sans-serif, system-ui, sans-serif`
}

/** v2.81.0: o ambiente é exclusivo VIP? */
export function isVipLook(l: ThemeLook): boolean {
  return !!LOOKS.find((x) => x.key === l)?.vip
}

/** v2.81.0: a fonte é exclusiva VIP? (personalizadas e Padrão → sempre false) */
export function isVipFont(f: FontChoice): boolean {
  return !!FONTS.find((x) => x.key === f)?.vip
}

interface ThemeCtx {
  mode: ThemeMode
  accent: ThemeAccent
  look: ThemeLook
  font: FontChoice
  /** v2.80.0: fonte dos editores de conteúdo (textarea/contenteditable) — alvo «Editores» do gestor de fontes do xcoder */
  editorFont: FontChoice
  resolved: 'light' | 'dark'
  setMode: (m: ThemeMode) => void
  setAccent: (a: ThemeAccent) => void
  setLook: (l: ThemeLook) => void
  setFont: (f: FontChoice) => void
  setEditorFont: (f: FontChoice) => void
}

const Ctx = createContext<ThemeCtx>({ mode: 'system', accent: 'carsai', look: 'classic', font: 'default', editorFont: 'default', resolved: 'light', setMode: () => {}, setAccent: () => {}, setLook: () => {}, setFont: () => {}, setEditorFont: () => {} })

const MODE_KEY = 'carsai_theme_mode'
const ACCENT_KEY = 'carsai_theme_accent'
const LOOK_KEY = 'carsai_theme_look'
const FONT_KEY = 'carsai_theme_font'
const EDITOR_FONT_KEY = 'carsai_editor_font'

/** v2.80.0: aplica a fonte de um alvo ao <html> — integrada via data-atribute
 *  (CSS estático), personalizada via variável inline com @font-face já injetado. */
function applyFontToRoot(choice: FontChoice, editor: boolean) {
  const root = document.documentElement
  const isBuiltin = FONTS.some((f) => f.key === choice)
  if (editor) {
    if (choice === 'default') {
      root.removeAttribute('data-editor-font')
      root.style.removeProperty('--font-editor-custom')
      return
    }
    if (isBuiltin) {
      // integrada: a pilha vive no CSS estático (html[data-editor-font="..."])
      root.setAttribute('data-editor-font', choice)
      root.style.removeProperty('--font-editor-custom')
    } else {
      // personalizada: pilha inline (@font-face injetado por custom-fonts.ts)
      root.setAttribute('data-editor-font', 'custom')
      root.style.setProperty('--font-editor-custom', fontStackFor(choice))
    }
  } else {
    if (choice === 'default') {
      root.removeAttribute('data-font')
      root.style.removeProperty('--font-app')
      return
    }
    if (isBuiltin) {
      root.setAttribute('data-font', choice)
      root.style.removeProperty('--font-app')
    } else {
      // fonte personalizada: o CSS estático não a conhece — pilha inline (@font-face injetado por custom-fonts.ts)
      root.removeAttribute('data-font')
      root.style.setProperty('--font-app', fontStackFor(choice))
    }
  }
}

function systemDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system')
  const [accent, setAccentState] = useState<ThemeAccent>('carsai')
  const [look, setLookState] = useState<ThemeLook>('classic')
  const [font, setFontState] = useState<FontChoice>('default')
  const [editorFont, setEditorFontState] = useState<FontChoice>('default')
  const [resolved, setResolved] = useState<'light' | 'dark'>('light')

  const apply = useCallback((m: ThemeMode, a: ThemeAccent, l: ThemeLook, f: FontChoice, ef: FontChoice = 'default') => {
    const isDark = m === 'dark' || (m === 'system' && systemDark())
    const root = document.documentElement
    root.classList.toggle('dark', isDark)
    root.style.colorScheme = isDark ? 'dark' : 'light'
    if (a === 'carsai') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', a)
    if (l === 'classic') root.removeAttribute('data-look')
    else root.setAttribute('data-look', l)
    // v2.79.0: fonte do texto no <html> — 'default' remove o atributo (pilha do sistema)
    // v2.80.0: alvos separados «site» e «editores» (gestor de fontes do xcoder)
    applyFontToRoot(f, false)
    applyFontToRoot(ef, true)
    setResolved(isDark ? 'dark' : 'light')
  }, [])

  useEffect(() => {
    const savedMode = (localStorage.getItem(MODE_KEY) as ThemeMode) || 'system'
    const savedAccent = (localStorage.getItem(ACCENT_KEY) as ThemeAccent) || 'carsai'
    const savedLook = (localStorage.getItem(LOOK_KEY) as ThemeLook) || 'classic'
    const savedFont = (localStorage.getItem(FONT_KEY) as FontChoice) || 'default'
    const savedEditorFont = (localStorage.getItem(EDITOR_FONT_KEY) as FontChoice) || 'default'
    setModeState(savedMode)

    setAccentState(savedAccent)

    setLookState(savedLook)

    setFontState(savedFont)

    setEditorFontState(savedEditorFont)

    apply(savedMode, savedAccent, savedLook, savedFont, savedEditorFont)
    // v2.80.0: fontes personalizadas (IndexedDB → @font-face) — re-aplicar depois
    // de carregadas para o caso de uma delas ser a fonte ativa
    import('@/lib/custom-fonts').then((m) => m.ensureCustomFonts()).then(() => {
      apply(savedMode, savedAccent, savedLook, savedFont, savedEditorFont)
    }).catch(() => {})
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => { if ((localStorage.getItem(MODE_KEY) as ThemeMode) === 'system' || !localStorage.getItem(MODE_KEY)) apply('system', savedAccent, savedLook, savedFont, savedEditorFont) }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [apply])

  const setMode = useCallback((m: ThemeMode) => {
    setModeState(m)
    localStorage.setItem(MODE_KEY, m)
    apply(m, accent, look, font, editorFont)
  }, [accent, look, font, editorFont, apply])

  const setAccent = useCallback((a: ThemeAccent) => {
    setAccentState(a)
    localStorage.setItem(ACCENT_KEY, a)
    apply(mode, a, look, font, editorFont)
  }, [mode, look, font, editorFont, apply])

  const setLook = useCallback((l: ThemeLook) => {
    setLookState(l)
    localStorage.setItem(LOOK_KEY, l)
    apply(mode, accent, l, font, editorFont)
  }, [mode, accent, font, editorFont, apply])

  // v2.79.0: guarda e aplica a fonte escolhida
  // v2.80.0: aceita também ids de fontes personalizadas + alvo «editores»
  const setFont = useCallback((f: FontChoice) => {
    setFontState(f)
    localStorage.setItem(FONT_KEY, f)
    apply(mode, accent, look, f, editorFont)
  }, [mode, accent, look, editorFont, apply])

  const setEditorFont = useCallback((f: FontChoice) => {
    setEditorFontState(f)
    localStorage.setItem(EDITOR_FONT_KEY, f)
    apply(mode, accent, look, font, f)
  }, [mode, accent, look, font, apply])

  return <Ctx.Provider value={{ mode, accent, look, font, editorFont, resolved, setMode, setAccent, setLook, setFont, setEditorFont }}>{children}</Ctx.Provider>
}

export const useTheme = () => useContext(Ctx)
